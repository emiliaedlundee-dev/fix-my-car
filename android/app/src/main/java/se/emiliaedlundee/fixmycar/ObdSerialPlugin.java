package se.emiliaedlundee.fixmycar;

import android.Manifest;
import android.annotation.SuppressLint;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothManager;
import android.bluetooth.BluetoothSocket;
import android.content.Context;
import android.os.Build;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.lang.reflect.Method;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Talks to an ELM327-type OBD2 reader over classic Bluetooth (serial port profile).
 * The reader must first be paired in the phone's Bluetooth settings, so the app
 * only lists paired devices and never scans (no location permission needed).
 */
@CapacitorPlugin(
    name = "ObdSerial",
    permissions = { @Permission(strings = { Manifest.permission.BLUETOOTH_CONNECT }, alias = "connect") }
)
public class ObdSerialPlugin extends Plugin {
    private static final UUID SPP = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB");
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private BluetoothSocket socket;
    private InputStream in;
    private OutputStream out;

    private BluetoothAdapter adapter() {
        BluetoothManager m = (BluetoothManager) getContext().getSystemService(Context.BLUETOOTH_SERVICE);
        return m == null ? null : m.getAdapter();
    }

    private boolean needsPermission() {
        return Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && getPermissionState("connect") != PermissionState.GRANTED;
    }

    @PluginMethod
    public void state(PluginCall call) {
        BluetoothAdapter a = adapter();
        JSObject r = new JSObject();
        r.put("available", a != null);
        r.put("enabled", a != null && a.isEnabled());
        r.put("connected", socket != null && socket.isConnected());
        call.resolve(r);
    }

    @PluginMethod
    public void paired(PluginCall call) {
        if (needsPermission()) { requestPermissionForAlias("connect", call, "pairedAfterPermission"); return; }
        listPaired(call);
    }

    @PermissionCallback
    private void pairedAfterPermission(PluginCall call) {
        if (needsPermission()) { call.reject("Bluetooth permission was not given", "PERMISSION"); return; }
        listPaired(call);
    }

    @SuppressLint("MissingPermission")
    private void listPaired(PluginCall call) {
        BluetoothAdapter a = adapter();
        if (a == null) { call.reject("This phone has no Bluetooth", "NO_BT"); return; }
        if (!a.isEnabled()) { call.reject("Bluetooth is off", "BT_OFF"); return; }
        JSArray list = new JSArray();
        for (BluetoothDevice d : a.getBondedDevices()) {
            if (d.getType() == BluetoothDevice.DEVICE_TYPE_LE) continue;
            JSObject o = new JSObject();
            o.put("name", d.getName() == null ? "" : d.getName());
            o.put("address", d.getAddress());
            list.put(o);
        }
        JSObject r = new JSObject();
        r.put("devices", list);
        call.resolve(r);
    }

    @SuppressLint("MissingPermission")
    @PluginMethod
    public void connect(PluginCall call) {
        if (needsPermission()) { call.reject("Bluetooth permission was not given", "PERMISSION"); return; }
        String address = call.getString("address");
        BluetoothAdapter a = adapter();
        if (a == null || address == null) { call.reject("No device", "NO_DEVICE"); return; }
        io.execute(() -> {
            close();
            try {
                a.cancelDiscovery();
                BluetoothDevice d = a.getRemoteDevice(address);
                BluetoothSocket s = null;
                Exception last = null;
                for (int attempt = 0; attempt < 3 && s == null; attempt++) {
                    BluetoothSocket t = null;
                    try {
                        if (attempt == 0) t = d.createRfcommSocketToServiceRecord(SPP);
                        else if (attempt == 1) t = d.createInsecureRfcommSocketToServiceRecord(SPP);
                        else {
                            Method m = d.getClass().getMethod("createRfcommSocket", int.class);
                            t = (BluetoothSocket) m.invoke(d, 1);
                        }
                        t.connect();
                        s = t;
                    } catch (Exception e) {
                        last = e;
                        try { if (t != null) t.close(); } catch (Exception ignored) { }
                    }
                }
                if (s == null) { call.reject("Could not connect: " + (last == null ? "" : last.getMessage()), "CONNECT"); return; }
                socket = s;
                in = s.getInputStream();
                out = s.getOutputStream();
                call.resolve();
            } catch (Exception e) {
                call.reject("Could not connect: " + e.getMessage(), "CONNECT");
            }
        });
    }

    /** Sends one command (a CR is added) and reads until the reader's ">" prompt or the timeout. */
    @PluginMethod
    public void send(PluginCall call) {
        String cmd = call.getString("cmd", "");
        int timeout = call.getInt("timeout", 5000);
        io.execute(() -> {
            if (socket == null || in == null || out == null) { call.reject("Not connected", "NOT_CONNECTED"); return; }
            try {
                while (in.available() > 0) in.read();
                out.write((cmd + "\r").getBytes(StandardCharsets.US_ASCII));
                out.flush();
                ByteArrayOutputStream buf = new ByteArrayOutputStream();
                long end = System.currentTimeMillis() + timeout;
                boolean prompt = false;
                while (System.currentTimeMillis() < end) {
                    if (in.available() > 0) {
                        int b = in.read();
                        if (b < 0) break;
                        if (b == '>') { prompt = true; break; }
                        buf.write(b);
                    } else {
                        Thread.sleep(10);
                    }
                }
                JSObject r = new JSObject();
                r.put("text", buf.toString("US-ASCII"));
                r.put("prompt", prompt);
                call.resolve(r);
            } catch (Exception e) {
                close();
                call.reject("Connection lost: " + e.getMessage(), "LOST");
            }
        });
    }

    @PluginMethod
    public void disconnect(PluginCall call) {
        io.execute(() -> { close(); call.resolve(); });
    }

    private void close() {
        try { if (socket != null) socket.close(); } catch (Exception ignored) { }
        socket = null; in = null; out = null;
    }

    @Override
    protected void handleOnDestroy() {
        close();
        io.shutdownNow();
    }
}
