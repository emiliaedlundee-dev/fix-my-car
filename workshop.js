// Fix My Car for workshops: customers, work orders and a customer report.
// Needs the workshop subscription in the Android app (native.js sets window.FMC_PRO).
// All data is stored only on this phone, like My car. Customer details are personal data:
// they never leave the phone unless the workshop exports a backup or shares a report.
(function () {
const KEY = "fixcar.shop", BAK = "fixcar.shop.bak";
const F = () => window.FMC;
const L = (en, sv) => F().L3(en, sv);
const E = s => F().esc(s);
const svgI = p => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const CHEV = '<path d="M9 5l7 7-7 7"/>';
const CODE = /^[PBCU][0-3][0-9A-F]{3}$/;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
const num = v => { if (v === null || v === undefined || v === "") return null; const n = Math.round(Number(v)); return Number.isFinite(n) && n >= 0 && n < 10000000 ? n : null; };
const day = v => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "");
const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };

/* ---------- storage (pure, tested) ---------- */
const empty = () => ({ v: 1, shop: { name: "", phone: "" }, cust: [], orders: [] });
function sanitize(d) {
 const o = empty();
 if (!d || typeof d !== "object") return o;
 if (d.shop && typeof d.shop === "object") o.shop = { name: str(d.shop.name, 80), phone: str(d.shop.phone, 30) };
 (Array.isArray(d.cust) ? d.cust : []).slice(0, 5000).forEach(c => {
  if (!c || typeof c !== "object" || !str(c.name, 80).trim()) return;
  const x = { id: str(c.id, 20) || uid(), name: str(c.name, 80), phone: str(c.phone, 30), note: str(c.note, 500) };
  if (!o.cust.some(y => y.id === x.id)) o.cust.push(x);
 });
 const ids = new Set(o.cust.map(c => c.id));
 (Array.isArray(d.orders) ? d.orders : []).slice(0, 20000).forEach(w => {
  if (!w || typeof w !== "object" || !ids.has(w.cust)) return;
  const car = w.car && typeof w.car === "object" ? w.car : {};
  o.orders.push({ id: str(w.id, 20) || uid(), no: num(w.no) || 0, cust: w.cust, date: day(w.date) || today(), status: ["open", "done"].includes(w.status) ? w.status : "open",
   car: { reg: str(car.reg, 12).toUpperCase(), desc: str(car.desc, 80), km: num(car.km) }, issue: str(w.issue, 2000), codes: (Array.isArray(w.codes) ? w.codes : []).filter(c => CODE.test(c)).slice(0, 60), work: str(w.work, 4000), parts: str(w.parts, 2000), advice: str(w.advice, 2000) });
 });
 let n = Math.max(0, ...o.orders.map(w => w.no));
 o.orders.forEach(w => { if (!w.no) w.no = ++n; });
 return o;
}
function load(ls) { for (const k of [KEY, BAK]) { try { const r = ls.getItem(k); if (r) { const d = sanitize(JSON.parse(r)); if (d.cust.length || k === BAK) return d; } } catch (e) {} } return empty(); }
function store(ls, d) { try { const p = ls.getItem(KEY); if (p) ls.setItem(BAK, p); ls.setItem(KEY, JSON.stringify(d)); return true; } catch (e) { return false; } }
const LOGIC = { sanitize, load, store, empty, KEY, BAK };

const LS = (() => { try { return window.localStorage; } catch (e) { return null; } })();
let D = LS ? load(LS) : empty();
const persist = () => { if (LS) store(LS, D); };
let cur = { order: "", cust: "", edit: "", msg: "", q: "" };
const pro = () => window.FMC_PRO;
const active = () => !!(pro() && pro().active());

/* ---------- OBD2 hook: add read codes to the open work order ---------- */
window.FMC_SHOP = { openOrder: () => (active() && cur.order && D.orders.find(w => w.id === cur.order && w.status === "open")) || null,
 addCodes(codes) { const w = this.openOrder(); if (!w) return false; codes.forEach(c => { if (CODE.test(c) && !w.codes.includes(c)) w.codes.push(c); }); persist(); return true; } };

/* ---------- screens ---------- */
const field = (id, label, val, type, extra) => `<label class="gl">${E(label)}<input class="ginp" id="${id}" type="${type || "text"}" value="${E(val == null ? "" : val)}" ${extra || ""}></label>`;
const area = (id, label, val, rows) => `<label class="gl">${E(label)}<textarea class="ginp" id="${id}" rows="${rows || 3}">${E(val || "")}</textarea></label>`;
const val = id => { const el = document.getElementById(id); return el ? el.value.trim() : ""; };

function vIntro() {
 const p = pro();
 const feats = [["Customers and their cars", "Kunder och deras bilar"], ["Work orders with complaint, fault codes, work done and parts", "Arbetsordrar med felbeskrivning, felkoder, utfört arbete och delar"], ["Read fault codes straight into the work order with an OBD2 reader", "Läs felkoder direkt till arbetsordern med en OBD2-läsare"], ["A clear report for the customer with the codes explained", "En tydlig rapport till kunden där koderna förklaras"], ["No ads", "Ingen reklam"]];
 return `<div class="wrap"><h1 class="h1">${L("Fix My Car for workshops", "Fix My Car för verkstäder")}</h1><p class="lead">${L("For workshops and mechanics. Everything for private users stays free.", "För verkstäder och mekaniker. Allt för privatpersoner är fortfarande gratis.")}</p>
 <div class="card"><ul class="dlist">${feats.map(f => `<li>${E(L(f[0], f[1]))}</li>`).join("")}</ul></div>
 ${p ? `<div class="card"><h3>${E(p.price())} ${L("per month", "per månad")}</h3><p class="small">${L("Paid through Google Play. Renews every month until you cancel. You can cancel at any time in Google Play.", "Betalas via Google Play. Förnyas varje månad tills du säger upp. Du kan säga upp när du vill i Google Play.")}</p>
   <button class="btn" data-mx="shop" data-a="buy">${L("Subscribe", "Starta abonnemang")}</button><button class="btn ghost" data-mx="shop" data-a="restore">${L("Restore subscription", "Återställ abonnemang")}</button>${cur.msg ? `<p><strong>${E(cur.msg)}</strong></p>` : ""}</div>`
  : `<div class="card"><p>${L("The workshop version is available in the Fix My Car app for Android.", "Verkstadsversionen finns i Fix My Car-appen för Android.")}</p></div>`}
 <p class="muted small">${L("Customer details are stored only on this phone. As a workshop you are responsible for handling your customers' personal data correctly.", "Kunduppgifter sparas bara på den här telefonen. Som verkstad ansvarar du för att hantera kundernas personuppgifter på rätt sätt.")}</p></div>`;
}
function vShop() {
 if (!active()) return vIntro();
 const q = cur.q.toLowerCase();
 const custName = id => (D.cust.find(c => c.id === id) || {}).name || "";
 const list = D.orders.filter(w => !q || (w.car.reg + " " + custName(w.cust) + " " + w.car.desc + " " + w.no).toLowerCase().includes(q)).sort((a, b) => (a.status === b.status ? b.no - a.no : a.status === "open" ? -1 : 1)).slice(0, 100);
 return `<div class="wrap"><h1 class="h1">${E(D.shop.name || L("Workshop", "Verkstad"))}</h1>
 <div class="yn"><button class="btn" data-mx="shop" data-a="new">${L("New work order", "Ny arbetsorder")}</button><button class="btn ghost" data-mx="shop" data-a="settings">${L("Settings", "Inställningar")}</button></div>
 ${cur.edit === "settings" ? `<div class="card">${field("sname", L("Workshop name (shown on reports)", "Verkstadens namn (visas på rapporter)"), D.shop.name)}${field("sphone", L("Phone", "Telefon"), D.shop.phone, "tel")}<div class="yn"><button class="btn" data-mx="shop" data-a="savesettings">${L("Save", "Spara")}</button></div>
  <div class="yn"><button class="btn ghost" data-mx="shop" data-a="export">${L("Copy backup", "Kopiera säkerhetskopia")}</button><button class="btn ghost" data-mx="shop" data-a="manage">${L("Manage subscription", "Hantera abonnemang")}</button></div>
  <textarea id="simp" class="ginp" rows="2" placeholder="${E(L("Paste a backup here to restore it", "Klistra in en säkerhetskopia här för att återställa"))}"></textarea><button class="btn ghost" data-mx="shop" data-a="import">${L("Restore from backup", "Återställ från säkerhetskopia")}</button>${cur.msg ? `<p class="small"><strong>${E(cur.msg)}</strong></p>` : ""}</div>` : ""}
 ${cur.edit === "new" ? vNew() : ""}
 <form class="sbox inl" id="sform" role="search"><input id="sq" type="search" placeholder="${E(L("Search reg. number, customer or order no.", "Sök reg.nummer, kund eller ordernummer"))}" value="${E(cur.q)}" autocomplete="off"></form>
 ${list.length ? `<div class="jobs">${list.map(w => `<button class="job" data-mx="shop" data-a="order" data-id="${w.id}"><span class="dsev ${w.status === "open" ? "s2" : "s1"}" aria-hidden="true"></span><span class="jt"><b>#${w.no} ${E(w.car.reg || w.car.desc)}</b><span class="meta">${E(custName(w.cust))} · ${E(w.date)} · ${w.status === "open" ? L("Open", "Pågår") : L("Done", "Klar")}</span></span>${svgI(CHEV)}</button>`).join("")}</div>` : `<p class="muted">${L("No work orders yet.", "Inga arbetsordrar än.")}</p>`}</div>`;
}
function vNew() {
 return `<div class="card"><h3>${L("New work order", "Ny arbetsorder")}</h3>
 <label class="gl">${L("Customer", "Kund")}<select class="ginp" id="ncust"><option value="">${L("New customer", "Ny kund")}</option>${D.cust.map(c => `<option value="${c.id}">${E(c.name)}${c.phone ? " · " + E(c.phone) : ""}</option>`).join("")}</select></label>
 ${field("nname", L("Name (new customer)", "Namn (ny kund)"), "")}${field("nphone", L("Phone (new customer)", "Telefon (ny kund)"), "", "tel")}
 ${field("nreg", L("Registration number", "Registreringsnummer"), "", "text", 'autocapitalize="characters" maxlength="12"')}${field("ndesc", L("Car (make, model, year)", "Bil (märke, modell, år)"), "")}${field("nkm", L("Mileage (km)", "Mätarställning (km)"), "", "number", 'inputmode="numeric"')}
 ${area("nissue", L("What the customer says is wrong", "Vad kunden säger är fel"), "")}
 <div class="yn"><button class="btn" data-mx="shop" data-a="create">${L("Create", "Skapa")}</button><button class="btn ghost" data-mx="shop" data-a="cancel">${L("Cancel", "Avbryt")}</button></div></div>`;
}
function vOrder() {
 if (!active()) return vIntro();
 const w = D.orders.find(x => x.id === cur.order);
 if (!w) return vShop();
 const c = D.cust.find(x => x.id === w.cust) || {};
 return `<div class="wrap"><p class="lead">#${w.no} · ${E(w.date)} · ${w.status === "open" ? L("Open", "Pågår") : L("Done", "Klar")}</p><h1 class="h1">${E(w.car.reg || w.car.desc || L("Work order", "Arbetsorder"))}</h1>
 <div class="facts"><div><small>${L("Customer", "Kund")}</small><b>${E(c.name || "")}</b>${c.phone ? `<small>${E(c.phone)}</small>` : ""}</div><div><small>${L("Car", "Bil")}</small><b>${E(w.car.desc || "–")}</b>${w.car.km != null ? `<small>${w.car.km.toLocaleString("sv")} km</small>` : ""}</div></div>
 <h2 class="h2 sm">${L("Fault codes", "Felkoder")}</h2>
 ${w.codes.length ? `<p class="drel">${w.codes.map(x => `<button class="chip" data-mx="diag" data-a="code" data-c="${x}">${x}</button>`).join("")}</p>` : `<p class="muted small">${L("No codes yet.", "Inga koder än.")}</p>`}
 <div class="yn"><button class="btn ghost" data-mx="obd" data-a="open">${L("Read with OBD2 reader", "Läs med OBD2-läsare")}</button></div>
 ${field("ocodes", L("Add codes by hand", "Lägg till koder för hand"), "", "text", 'placeholder="P0420 P0171" autocapitalize="characters"')}
 ${area("oissue", L("Complaint", "Felbeskrivning"), w.issue)}${area("owork", L("Work done", "Utfört arbete"), w.work, 4)}${area("oparts", L("Parts used", "Använda delar"), w.parts)}${area("oadv", L("Advice to the customer", "Råd till kunden"), w.advice)}
 <div class="yn"><button class="btn" data-mx="shop" data-a="saveorder">${L("Save", "Spara")}</button><button class="btn ghost" data-mx="shop" data-a="status">${w.status === "open" ? L("Mark as done", "Markera som klar") : L("Reopen", "Öppna igen")}</button></div>
 <button class="btn ghost" data-mx="shop" data-a="report">${L("Customer report", "Kundrapport")}</button>
 ${cur.msg ? `<p><strong>${E(cur.msg)}</strong></p>` : ""}
 <button class="link" data-mx="shop" data-a="delorder">${L("Delete work order", "Ta bort arbetsordern")}</button></div>`;
}
function vReport() {
 if (!active()) return vIntro();
 const w = D.orders.find(x => x.id === cur.order); if (!w) return vShop();
 const c = D.cust.find(x => x.id === w.cust) || {};
 const idx = window.FMC_DIAG_IDX ? window.FMC_DIAG_IDX() : null;
 const title = code => { const r = idx && idx.find(x => x[0] === code); return r ? (F().lang() === "sv" && r[2] ? r[2] : r[1]) : ""; };
 const sec = (h, t) => (t ? `<h3>${E(h)}</h3><p class="rpre">${E(t)}</p>` : "");
 return `<div class="wrap report"><div class="card"><h2 class="h2">${E(D.shop.name || L("Workshop", "Verkstad"))}</h2>${D.shop.phone ? `<p>${E(D.shop.phone)}</p>` : ""}
 <p><strong>${L("Work order", "Arbetsorder")} #${w.no}</strong> · ${E(w.date)}</p>
 <p>${L("Customer", "Kund")}: ${E(c.name || "")}<br>${L("Car", "Bil")}: ${E([w.car.reg, w.car.desc].filter(Boolean).join(" · "))}${w.car.km != null ? " · " + w.car.km.toLocaleString("sv") + " km" : ""}</p>
 ${sec(L("Complaint", "Felbeskrivning"), w.issue)}
 ${w.codes.length ? `<h3>${L("Fault codes", "Felkoder")}</h3><ul class="dlist">${w.codes.map(x => `<li><b>${x}</b> ${E(title(x))}</li>`).join("")}</ul><p class="small">${L("A fault code points to a system or problem area. It does not on its own prove which part is broken.", "En felkod pekar på ett system eller problemområde. Den bevisar inte ensam vilken del som är trasig.")}</p>` : ""}
 ${sec(L("Work done", "Utfört arbete"), w.work)}${sec(L("Parts used", "Använda delar"), w.parts)}${sec(L("Advice", "Råd"), w.advice)}
 <p class="muted small">${L("Made with Fix My Car", "Skapad med Fix My Car")}</p></div>
 <div class="yn noprint">${window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() ? "" : `<button class="btn" data-mx="shop" data-a="print">${L("Print or save as PDF", "Skriv ut eller spara som PDF")}</button>`}<button class="btn ghost" data-mx="shop" data-a="copyrep">${L("Copy as text", "Kopiera som text")}</button></div>${cur.msg ? `<p class="noprint"><strong>${E(cur.msg)}</strong></p>` : ""}</div>`;
}
function reportText() { const el = document.querySelector(".report .card"); return el ? el.innerText : ""; }

(window.FMCX = window.FMCX || []).push({
 id: "shop",
 home: () => `<button class="link shopl" data-mx="shop" data-a="open">${L("For workshops", "För verkstäder")} ›</button>`,
 routes: {
  shop: { view: vShop, title: () => L("Workshop", "Verkstad"), parent: "home" },
  order: { view: vOrder, title: () => { const w = D.orders.find(x => x.id === cur.order); return w ? "#" + w.no : ""; }, parent: "shop" },
  report: { view: vReport, title: () => L("Customer report", "Kundrapport"), parent: "order" },
 },
 click(t) {
  const a = t.dataset.a, re = () => { const y = scrollY; F().show(); scrollTo(0, y); };
  const w = D.orders.find(x => x.id === cur.order);
  if (a === "open") { cur.msg = ""; F().go("shop"); }
  else if (a === "buy" && pro()) { cur.msg = L("Opening Google Play…", "Öppnar Google Play…"); re(); pro().buy().then(r => { cur.msg = r === "ok" ? L("Thank you! The workshop version is on.", "Tack! Verkstadsversionen är på.") : r === "pending" ? L("Payment is pending.", "Betalningen behandlas.") : L("The purchase was not completed.", "Köpet genomfördes inte."); re(); }, () => { cur.msg = L("The purchase was not completed.", "Köpet genomfördes inte."); re(); }); }
  else if (a === "restore" && pro()) { pro().restore().then(on => { cur.msg = on ? L("Subscription restored.", "Abonnemanget är återställt.") : L("No active subscription on this Google account.", "Inget aktivt abonnemang på det här Google-kontot."); re(); }); }
  else if (a === "manage" && pro()) pro().manage();
  else if (a === "settings") { cur.edit = cur.edit === "settings" ? "" : "settings"; cur.msg = ""; re(); }
  else if (a === "savesettings") { D.shop = { name: val("sname"), phone: val("sphone") }; D = sanitize(D); persist(); cur.edit = ""; re(); }
  else if (a === "new") { cur.edit = "new"; re(); }
  else if (a === "cancel") { cur.edit = ""; re(); }
  else if (a === "create") {
   let cid = val("ncust");
   if (!cid) { const name = val("nname"); if (!name) { document.getElementById("nname").focus(); return; } cid = uid(); D.cust.push({ id: cid, name, phone: val("nphone"), note: "" }); }
   const no = Math.max(0, ...D.orders.map(x => x.no)) + 1, id = uid();
   D.orders.push({ id, no, cust: cid, date: today(), status: "open", car: { reg: val("nreg"), desc: val("ndesc"), km: val("nkm") }, issue: val("nissue"), codes: [], work: "", parts: "", advice: "" });
   D = sanitize(D); persist(); cur = { ...cur, order: id, edit: "", msg: "" }; F().go("order");
  }
  else if (a === "order") { cur.order = t.dataset.id; cur.msg = ""; F().go("order"); }
  else if (a === "saveorder" && w) {
   val("ocodes").toUpperCase().split(/[\s,;]+/).filter(x => CODE.test(x)).forEach(x => { if (!w.codes.includes(x)) w.codes.push(x); });
   w.issue = val("oissue"); w.work = val("owork"); w.parts = val("oparts"); w.advice = val("oadv"); D = sanitize(D); persist(); cur.msg = L("Saved.", "Sparat."); re();
  }
  else if (a === "status" && w) { w.status = w.status === "open" ? "done" : "open"; persist(); re(); }
  else if (a === "delorder" && w) { if (!confirm(L("Delete this work order?", "Ta bort arbetsordern?"))) return; D.orders = D.orders.filter(x => x.id !== w.id); persist(); F().go("shop"); }
  else if (a === "report") { cur.msg = ""; if (window.FMC_DIAG_LOAD) window.FMC_DIAG_LOAD().then(() => { if (F().route() === "report") F().show(); }); F().go("report"); }
  else if (a === "print") window.print();
  else if (a === "copyrep") { (navigator.clipboard ? navigator.clipboard.writeText(reportText()) : Promise.reject()).then(() => { cur.msg = L("Copied.", "Kopierad."); re(); }, () => {}); }
  else if (a === "export") { const txt = JSON.stringify({ app: "Fix My Car", kind: "workshop", saved: new Date().toISOString(), data: D }); (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => { cur.msg = L("Copied. Keep it somewhere safe, it contains customer details.", "Kopierad. Spara den säkert, den innehåller kunduppgifter."); re(); }, () => { const el = document.getElementById("simp"); if (el) el.value = txt; }); }
  else if (a === "import") { try { const j = JSON.parse(val("simp")); const inc = sanitize(j && j.data ? j.data : j); if (!inc.cust.length) throw 0; const ids = new Set(D.cust.map(c => c.id)), oids = new Set(D.orders.map(o => o.id)); D.cust.push(...inc.cust.filter(c => !ids.has(c.id))); D.orders.push(...inc.orders.filter(o => !oids.has(o.id))); D = sanitize(D); persist(); cur.msg = L("Restored.", "Återställd."); } catch (e) { cur.msg = L("That did not look like a backup. Nothing was changed.", "Det där såg inte ut som en säkerhetskopia. Inget ändrades."); } re(); }
 },
 after(r) {
  if (r === "shop") { const f = document.getElementById("sform"), i = document.getElementById("sq"); if (f) f.addEventListener("submit", e => { e.preventDefault(); cur.q = i.value; F().show(); }); if (i) i.addEventListener("change", () => { cur.q = i.value; F().show(); }); }
 },
});
document.addEventListener("fmc-pro", () => { const r = F() && F().route(); if (r === "shop" || r === "order" || r === "report") F().show(); });
window.FMC_SHOP_LOGIC = LOGIC;
})();
