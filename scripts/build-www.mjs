// Copies the web app (the same files GitHub Pages shows) into www/ for the Android app.
// The website files stay where they are; www/ is made fresh each time and is not saved in git.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const OUT = "www";
const SKIP_DIRS = new Set(["www", "android", "node_modules", "scripts", "store", "assets", ".git", ".github", "tests"]);
const WEB_FILE = /\.(html|js|css|json|webmanifest|png|jpe?g|webp|svg|ico)$/i;
const SKIP_FILES = new Set(["package.json", "package-lock.json", "capacitor.config.json"]);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);
for (const e of readdirSync(".", { withFileTypes: true })) {
  if (e.name.startsWith(".")) continue;
  if (e.isDirectory()) {
    if (!SKIP_DIRS.has(e.name)) cpSync(e.name, `${OUT}/${e.name}`, { recursive: true });
  } else if (WEB_FILE.test(e.name) && !SKIP_FILES.has(e.name)) {
    cpSync(e.name, `${OUT}/${e.name}`);
  }
}

// Inside the Android app all files are already on the phone, so the offline
// service worker is not needed (and could show old versions after an update).
for (const f of readdirSync(OUT)) {
  if (!f.endsWith(".html")) continue;
  const p = `${OUT}/${f}`;
  const html = readFileSync(p, "utf8").replace(/"serviceWorker" in navigator/g, "false");
  writeFileSync(p, html);
}
rmSync(`${OUT}/sw.js`, { force: true });

// Ads and the "Remove ads" purchase (native.js) are only for the Android app.
// capacitor.js (from @capacitor/core) gives Capacitor.registerPlugin, which native.js and the
// Bluetooth OBD2 reader (obd.js) need. Android's own bridge does not include it, and without it
// ads, purchases and Bluetooth silently do nothing. It must load before every other script.
cpSync("node_modules/@capacitor/core/dist/capacitor.js", `${OUT}/capacitor.js`);
const idx = `${OUT}/index.html`;
let html = readFileSync(idx, "utf8");
const first = html.indexOf("<script src=");
if (first < 0) throw new Error("no script tag in index.html");
html = html.slice(0, first) + '<script src="capacitor.js"></script>\n' + html.slice(first);
html = html.replace("</body>", '<script src="native.js"></script>\n</body>');
writeFileSync(idx, html);
for (const need of ["capacitor.js", "native.js"]) if (!existsSync(`${OUT}/${need}`)) throw new Error(need + " missing");

if (!existsSync(`${OUT}/index.html`)) throw new Error("index.html missing");
console.log("www/ ready:", readdirSync(OUT).join(", "));
