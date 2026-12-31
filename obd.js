// AutoDiagnos: read the car with an ELM327-type OBD2 reader over Bluetooth (Android app only).
// Classic Bluetooth readers go through the app's own ObdSerial plugin (paired devices only),
// Bluetooth LE readers through @capacitor-community/bluetooth-le.
// The parsing functions are plain and tested in tests/data.test.mjs.
(function () {
/* ---------- pure ELM327 / OBD2 parsing ---------- */
const clean = t => String(t || "").replace(/\r/g, "\n").split("\n").map(s => s.trim().toUpperCase()).filter(s => s && !/^(SEARCHING|BUS INIT|OK$|>)/.test(s));
const ERRORS = ["NO DATA", "UNABLE TO CONNECT", "CAN ERROR", "BUS ERROR", "BUS BUSY", "STOPPED", "ERROR", "?", "FB ERROR", "DATA ERROR", "BUFFER FULL", "LV RESET"];
function errorIn(t) { const L = clean(t); for (const e of ERRORS) if (L.some(l => l === e || l.includes(e) && e.length > 2)) return e; return ""; }
const hexOnly = s => s.replace(/[^0-9A-F]/g, "");
// Turns a reply into one hex string per answering control unit (frame groups joined).
function frames(t) {
 const L = clean(t).filter(l => !ERRORS.includes(l));
 if (L.some(l => /^[0-9A-F]:/.test(l))) {
  const out = []; let cur = "";
  for (const l of L) {
   if (/^[0-9A-F]{3}$/.test(l)) { if (cur) out.push(cur); cur = ""; continue; }
   const m = l.match(/^([0-9A-F]):\s*(.*)$/);
   if (m) { if (m[1] === "0" && cur) { out.push(cur); cur = ""; } cur += hexOnly(m[2]); } else { if (cur) out.push(cur); cur = ""; out.push(hexOnly(l)); }
  }
  if (cur) out.push(cur);
  return out.filter(Boolean);
 }
 return L.map(hexOnly).filter(Boolean);
}
function decodeDTC(h) {
 const b1 = parseInt(h.slice(0, 2), 16), rest = h.slice(1, 4);
 return "PCBU"[b1 >> 6] + ((b1 >> 4) & 3) + rest;
}
// mode: "03" stored, "07" pending, "0A" permanent. can: true for CAN protocols (6 to 9).
function parseDTCs(t, mode, can) {
 const pre = (parseInt(mode, 16) + 0x40).toString(16).toUpperCase();
 const codes = [];
 for (const f of frames(t)) {
  if (!f.startsWith(pre)) continue;
  let body = f.slice(2);
  if (can) { const n = parseInt(body.slice(0, 2), 16); body = body.slice(2, 2 + n * 4); }
  for (let i = 0; i + 4 <= body.length; i += 4) {
   const w = body.slice(i, i + 4);
   if (w === "0000") continue;
   const c = decodeDTC(w);
   if (!codes.includes(c)) codes.push(c);
  }
 }
 return codes;
}
// Data bytes of the first control unit that answers a mode 01 PID.
function pidBytes(t, pid) {
 const pre = "41" + pid.toUpperCase();
 for (const f of frames(t)) if (f.startsWith(pre)) { const d = f.slice(pre.length); const b = []; for (let i = 0; i + 2 <= d.length; i += 2) b.push(parseInt(d.slice(i, i + 2), 16)); return b; }
 return null;
}
const SPARK = ["catalyst", "heated_catalyst", "evap", "secondary_air", "ac", "o2", "o2_heater", "egr"];
const DIESEL = ["nmhc", "nox", null, "boost", null, "exhaust_sensor", "pm_filter", "egr"];
function parseStatus(t) {
 const b = pidBytes(t, "01");
 if (!b || b.length < 4) return null;
 const [A, B, C, D] = b, diesel = !!(B & 8);
 const mon = [];
 [["misfire", 0], ["fuel", 1], ["components", 2]].forEach(([n, i]) => { if (B & (1 << i)) mon.push({ n, ok: !(B & (1 << (i + 4))) }); });
 (diesel ? DIESEL : SPARK).forEach((n, i) => { if (n && n !== "ac" && C & (1 << i)) mon.push({ n, ok: !(D & (1 << i)) }); });
 return { mil: !!(A & 0x80), count: A & 0x7f, diesel, monitors: mon };
}
const isCanProtocol = t => { const h = hexOnly(clean(t).join("")); const n = parseInt(h.slice(-1), 16); return n >= 6 && n <= 9; };
const PARSE = { clean, errorIn, frames, decodeDTC, parseDTCs, pidBytes, parseStatus, isCanProtocol };

/* ---------- transports ---------- */
const Cap = window.Capacitor;
const native = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform() && Cap.getPlatform && Cap.getPlatform() === "android");
const plug = n => (Cap && Cap.registerPlugin ? Cap.registerPlugin(n) : null);
let Serial = null, Ble = null;
if (native) { Serial = plug("ObdSerial"); Ble = plug("BluetoothLe"); }
const sleep = ms => new Promise(r => setTimeout(r, ms));

const classic = {
 kind: "classic",
 async list() { return (await Serial.paired()).devices || []; },
 async open(d) { await Serial.connect({ address: d.address }); this.dev = d; },
 async send(cmd, timeout) { return (await Serial.send({ cmd, timeout: timeout || 5000 })).text; },
 async close() { try { await Serial.disconnect(); } catch (e) {} },
};
const hexOf = s => [...s].map(c => c.charCodeAt(0).toString(16).padStart(2, "0")).join("");
const strOf = v => { if (typeof v !== "string") return ""; const h = v.replace(/[^0-9a-fA-F]/g, ""); let s = ""; for (let i = 0; i + 2 <= h.length; i += 2) s += String.fromCharCode(parseInt(h.slice(i, i + 2), 16)); return s; };
const ble = {
 kind: "ble", buf: "", waiters: [], subs: [],
 async open() {
  await Ble.initialize({ androidNeverForLocation: true });
  const d = await Ble.requestDevice({ optionalServices: ["0000fff0-0000-1000-8000-00805f9b34fb", "0000ffe0-0000-1000-8000-00805f9b34fb", "000018f0-0000-1000-8000-00805f9b34fb", "e7810a71-73ae-499d-8c15-faa9aef0c3f2"] });
  this.dev = { name: d.name || d.deviceId, id: d.deviceId };
  await Ble.connect({ deviceId: d.deviceId, timeout: 15000 });
  const svcs = (await Ble.getServices({ deviceId: d.deviceId })).services || [];
  let rx = null, tx = null;
  for (const s of svcs) for (const c of s.characteristics || []) {
   const p = c.properties || {};
   if (!rx && (p.notify || p.indicate) && !/^00002a/i.test(c.uuid)) rx = { s: s.uuid, c: c.uuid };
   if (!tx && (p.write || p.writeWithoutResponse) && !/^00002a/i.test(c.uuid)) tx = { s: s.uuid, c: c.uuid, nr: !p.write };
  }
  if (!rx || !tx) throw new Error("No serial service found on this device");
  this.rx = rx; this.tx = tx;
  this.subs.push(await Ble.addListener(`notification|${d.deviceId}|${rx.s}|${rx.c}`, ev => { this.buf += strOf(ev && ev.value); this.waiters.forEach(w => w()); }));
  await Ble.startNotifications({ deviceId: d.deviceId, service: rx.s, characteristic: rx.c });
 },
 async send(cmd, timeout) {
  this.buf = "";
  const value = hexOf(cmd + "\r");
  const o = { deviceId: this.dev.id, service: this.tx.s, characteristic: this.tx.c, value };
  await (this.tx.nr ? Ble.writeWithoutResponse(o) : Ble.write(o));
  const end = Date.now() + (timeout || 5000);
  while (!this.buf.includes(">") && Date.now() < end) await new Promise(r => { this.waiters = [r]; setTimeout(r, 100); });
  return this.buf.split(">")[0];
 },
 async close() { try { for (const s of this.subs) await s.remove(); this.subs = []; await Ble.disconnect({ deviceId: this.dev.id }); } catch (e) {} },
};

/* ---------- session ---------- */
const S = { link: null, state: "idle", err: "", log: [], can: false, proto: "", volt: "", status: null, codes: null, live: null, cleared: false, devices: null, confirm: false };
async function cmd(c, timeout) {
 const t = await S.link.send(c, timeout);
 S.log.push("> " + c, (t || "").trim() || "(no answer)");
 if (S.log.length > 200) S.log.splice(0, S.log.length - 200);
 return t;
}
async function init() {
 await cmd("ATZ", 4000); await sleep(500);
 for (const c of ["ATE0", "ATL0", "ATS1", "ATH0", "ATAT1", "ATSP0"]) await cmd(c, 2000);
 const r = await cmd("0100", 15000);
 const e = errorIn(r);
 if (e && !pidBytes(r, "00")) throw new Error(e);
 S.proto = (await cmd("ATDPN", 2000)).trim();
 S.can = isCanProtocol(S.proto);
 S.volt = clean(await cmd("ATRV", 2000)).join(" ");
}
async function readAll() {
 S.status = parseStatus(await cmd("0101", 5000));
 const c = { stored: parseDTCs(await cmd("03", 8000), "03", S.can), pending: parseDTCs(await cmd("07", 8000), "07", S.can), permanent: [] };
 const p = await cmd("0A", 8000); if (!errorIn(p)) c.permanent = parseDTCs(p, "0A", S.can);
 S.codes = c;
 const all = [...new Set([...c.stored, ...c.pending, ...c.permanent])];
 S.toOrder = !!(window.FMC_SHOP && window.FMC_SHOP.addCodes(all));
 if (window.FMC_HIST && window.FMC_HIST.addScan) window.FMC_HIST.addScan({ codes: c, mil: S.status && S.status.mil, reader: S.link.dev && S.link.dev.name });
 return all;
}
async function readLive() {
 const g = async pid => pidBytes(await cmd("01" + pid, 4000), pid);
 const t = await g("05"), r = await g("0C"), v = await g("0D");
 S.volt = clean(await cmd("ATRV", 2000)).join(" ");
 S.live = { coolant: t ? t[0] - 40 : null, rpm: r && r.length > 1 ? Math.round((r[0] * 256 + r[1]) / 4) : null, speed: v ? v[0] : null };
}

window.FMC_OBD = { PARSE, native, S, classic, ble, cmd, init, readAll, readLive, clean };
})();
