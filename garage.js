// "Min bil": the user's cars, their history (codes, repairs, service, notes) and service reminders.
// Everything is stored only on this phone (localStorage), never sent anywhere.
// The data is checked on load, the previous version is kept as a backup on every save,
// and it can be exported and imported as a backup file or text.
(function () {
const KEY = "fixcar.garage", BAK = "fixcar.garage.bak";
const F = () => window.FMC;
const L = (en, sv) => F().L3(en, sv);
const E = s => F().esc(s);
const svgI = p => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const CHEV = '<path d="M9 5l7 7-7 7"/>';
const CAR = '<path d="M5 13l2-5h10l2 5"/><rect x="3" y="13" width="18" height="5" rx="1.5"/><circle cx="7.5" cy="18" r="1.5"/><circle cx="16.5" cy="18" r="1.5"/>';

/* ---------- storage (pure, tested) ---------- */
const TYPES = ["code", "repair", "service", "note", "scan"];
const FUELS = ["petrol", "diesel", "hybrid", "ev"];
const str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
const num = v => { if (v === null || v === undefined || v === "") return null; const n = Math.round(Number(v)); return Number.isFinite(n) && n >= 0 && n < 10000000 ? n : null; };
const day = v => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "");
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const CODE = /^[PBCU][0-3][0-9A-F]{3}$/;
function empty() { return { v: 1, cars: [], cur: "", log: [], rem: [] }; }
// Cleans data from storage or an import. Unknown or broken parts are dropped, never the whole thing.
function sanitize(d) {
 const o = empty();
 if (!d || typeof d !== "object") return o;
 (Array.isArray(d.cars) ? d.cars : []).slice(0, 50).forEach(c => {
  if (!c || typeof c !== "object") return;
  const car = { id: str(c.id, 20) || uid(), nick: str(c.nick, 40), brand: str(c.brand, 30), mod: str(c.mod, 40), gen: str(c.gen, 40), year: /^(19[5-9]\d|20\d\d)$/.test(c.year || "") ? c.year : "", eng: str(c.eng, 60), fuel: FUELS.includes(c.fuel) ? c.fuel : "", gear: ["manual", "auto"].includes(c.gear) ? c.gear : "", reg: str(c.reg, 12).toUpperCase().replace(/[^A-Z0-9ÅÄÖ -]/g, ""), km: num(c.km), add: day(c.add) };
  if ((car.brand || car.nick) && !o.cars.some(x => x.id === car.id)) o.cars.push(car);
 });
 const ids = new Set(o.cars.map(c => c.id));
 o.cur = ids.has(d.cur) ? d.cur : (o.cars[0] ? o.cars[0].id : "");
 (Array.isArray(d.log) ? d.log : []).slice(0, 5000).forEach(e => {
  if (!e || typeof e !== "object" || !ids.has(e.car) || !TYPES.includes(e.t)) return;
  o.log.push({ id: str(e.id, 20) || uid(), car: e.car, t: e.t, date: day(e.date) || today(), km: num(e.km), text: str(e.text, 2000), codes: (Array.isArray(e.codes) ? e.codes : []).filter(c => CODE.test(c)).slice(0, 50) });
 });
 (Array.isArray(d.rem) ? d.rem : []).slice(0, 500).forEach(r => {
  if (!r || typeof r !== "object" || !ids.has(r.car)) return;
  const x = { id: str(r.id, 20) || uid(), car: r.car, title: str(r.title, 100), date: day(r.date), km: num(r.km), done: !!r.done };
  if (x.title && (x.date || x.km != null)) o.rem.push(x);
 });
 return o;
}
function today() { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function load(ls) {
 for (const k of [KEY, BAK]) {
  try { const raw = ls.getItem(k); if (raw) { const d = sanitize(JSON.parse(raw)); if (d.cars.length || k === BAK) return d; } } catch (e) {}
 }
 return empty();
}
function store(ls, d) {
 try {
  const prev = ls.getItem(KEY);
  if (prev) ls.setItem(BAK, prev);
  ls.setItem(KEY, JSON.stringify(d));
  return true;
 } catch (e) { return false; }
}
// Reminder is due when the date is within 30 days, or the mileage within 1,000 km.
function due(r, car, now) {
 if (r.done) return false;
 const t = now || today();
 if (r.date) { const days = (Date.parse(r.date) - Date.parse(t)) / 864e5; if (days <= 30) return true; }
 if (r.km != null && car && car.km != null && r.km - car.km <= 1000) return true;
 return false;
}
function exportText(d) { return JSON.stringify({ app: "Fix My Car", kind: "garage", saved: new Date().toISOString(), data: d }, null, 1); }
function importText(t, cur) {
 const j = JSON.parse(t);
 const inc = sanitize(j && j.data ? j.data : j);
 if (!inc.cars.length) throw new Error("empty");
 const out = sanitize(cur);
 inc.cars.forEach(c => { if (!out.cars.some(x => x.id === c.id)) out.cars.push(c); });
 const seen = new Set(out.log.map(e => e.id));
 inc.log.forEach(e => { if (!seen.has(e.id)) out.log.push(e); });
 const rs = new Set(out.rem.map(r => r.id));
 inc.rem.forEach(r => { if (!rs.has(r.id)) out.rem.push(r); });
 if (!out.cur) out.cur = inc.cur;
 return sanitize(out);
}
const LOGIC = { sanitize, load, store, due, exportText, importText, empty, KEY, BAK };

/* ---------- state ---------- */
const LS = (() => { try { return window.localStorage; } catch (e) { return null; } })();
let G = LS ? load(LS) : empty();
let saveOk = true;
const persist = () => { saveOk = LS ? store(LS, G) : false; };
const car = id => G.cars.find(c => c.id === (id || G.cur));
const carTitle = c => c ? (c.nick || [c.brand, c.mod, c.year].filter(Boolean).join(" ")) : "";
let view = { car: "", edit: false, add: "", msg: "" };

/* ---------- history hook used by the OBD2 reader ---------- */
window.FMC_HIST = {
 addScan({ codes, mil, reader }) {
  const c = car(); if (!c) return false;
  const all = [...new Set([...(codes.stored || []), ...(codes.pending || []), ...(codes.permanent || [])])];
  const last = G.log.filter(e => e.car === c.id && e.t === "scan").pop();
  if (last && last.date === today() && last.codes.join() === all.join()) return true;
  G.log.push({ id: uid(), car: c.id, t: "scan", date: today(), km: c.km, text: (all.length ? "" : L("No fault codes", "Inga felkoder")) + (reader ? " · " + reader : ""), codes: all });
  persist(); return true;
 },
 addCode(code) { const c = car(); if (!c || !CODE.test(code)) return false; G.log.push({ id: uid(), car: c.id, t: "code", date: today(), km: c.km, text: "", codes: [code] }); persist(); return true; },
 hasCar: () => !!car(),
};

/* ---------- screens ---------- */
const TL = { code: ["Fault code", "Felkod"], repair: ["Repair", "Reparation"], service: ["Service", "Service"], note: ["Note", "Anteckning"], scan: ["Car read", "Avläsning"] };
const FL = { petrol: ["Petrol", "Bensin"], diesel: ["Diesel", "Diesel"], hybrid: ["Hybrid", "Hybrid"], ev: ["Electric", "El"] };
function home() {
 const c = car();
 const d = G.rem.filter(r => due(r, car(r.car)));
 if (!c && !d.length) return `<button class="dhome mycar" data-mx="gar" data-a="list"><span class="dhi">${svgI(CAR)}</span><span><b>${L("My car", "Min bil")}</b><small>${L("Save your car, its history and service reminders", "Spara din bil, dess historik och servicepåminnelser")}</small></span>${svgI(CHEV)}</button>`;
 return `<button class="dhome mycar" data-mx="gar" data-a="car" data-id="${c ? c.id : ""}"><span class="dhi">${svgI(CAR)}</span><span><b>${E(c ? carTitle(c) : L("My car", "Min bil"))}</b><small>${d.length ? `${d.length} ${L(d.length > 1 ? "reminders due" : "reminder due", d.length > 1 ? "påminnelser är nära" : "påminnelse är nära")}` : L("History and reminders", "Historik och påminnelser")}</small></span>${svgI(CHEV)}</button>`;
}
function vList() {
 return `<div class="wrap"><h1 class="h1">${L("My cars", "Mina bilar")}</h1><p class="lead">${L("Saved only on this phone.", "Sparas bara på den här telefonen.")}</p>
 ${saveOk ? "" : `<div class="dsevb s2"><p>${L("The phone did not let the app save. Export a backup so nothing is lost.", "Telefonen lät inte appen spara. Exportera en säkerhetskopia så att inget går förlorat.")}</p></div>`}
 ${G.cars.length ? `<div class="jobs">${G.cars.map(c => `<button class="job" data-mx="gar" data-a="car" data-id="${c.id}"><span class="jt"><b>${E(carTitle(c))}${c.id === G.cur ? " ✓" : ""}</b><span class="meta">${E([c.reg, c.km != null ? c.km.toLocaleString("sv") + " km" : ""].filter(Boolean).join(" · "))}</span></span>${svgI(CHEV)}</button>`).join("")}</div>` : `<p class="muted">${L("No cars saved yet.", "Inga sparade bilar än.")}</p>`}
 ${F().st.brand ? `<button class="btn" data-mx="gar" data-a="addsel">${L("Save the car I have chosen", "Spara bilen jag har valt")}: ${E(F().carName())}</button>` : `<button class="btn" data-go="home">${L("Choose a car to save", "Välj en bil att spara")}</button>`}
 <details class="card"><summary>${L("Backup", "Säkerhetskopia")}</summary>
  <p class="small">${L("Your data is only on this phone. If you change phone or clear the app data, it is gone. Keep a backup.", "Dina uppgifter finns bara på den här telefonen. Om du byter telefon eller rensar appens data försvinner de. Spara en säkerhetskopia.")}</p>
  <div class="yn"><button class="btn ghost" data-mx="gar" data-a="export">${L("Copy backup", "Kopiera säkerhetskopia")}</button><button class="btn ghost" data-mx="gar" data-a="dl">${L("Download file", "Ladda ner fil")}</button></div>
  <textarea id="gimp" class="ginp" rows="3" placeholder="${E(L("Paste a backup here to restore it", "Klistra in en säkerhetskopia här för att återställa"))}"></textarea>
  <button class="btn ghost" data-mx="gar" data-a="import">${L("Restore from backup", "Återställ från säkerhetskopia")}</button>
  ${view.msg ? `<p class="small"><strong>${E(view.msg)}</strong></p>` : ""}</details></div>`;
}
const field = (id, label, val, type, extra) => `<label class="gl">${E(label)}<input class="ginp" id="${id}" type="${type || "text"}" value="${E(val == null ? "" : val)}" ${extra || ""}></label>`;
function vCar() {
 const c = car(view.car);
 if (!c) return vList();
 const log = G.log.filter(e => e.car === c.id).sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id));
 const rem = G.rem.filter(r => r.car === c.id && !r.done).sort((a, b) => (a.date || "9").localeCompare(b.date || "9"));
 const edit = view.edit ? `<div class="card"><h3>${L("Car details", "Biluppgifter")}</h3>
  ${field("gnick", L("Name (optional)", "Namn (valfritt)"), c.nick)}
  ${field("greg", L("Registration number (optional, only saved on the phone)", "Registreringsnummer (valfritt, sparas bara i telefonen)"), c.reg, "text", 'autocapitalize="characters" maxlength="12"')}
  ${field("geng", L("Engine", "Motor"), c.eng, "text", 'placeholder="1.6 TDI"')}
  ${field("gyear", L("Year", "Årsmodell"), c.year, "number", 'inputmode="numeric" min="1950" max="2099"')}
  ${field("gkm", L("Mileage (km)", "Mätarställning (km)"), c.km, "number", 'inputmode="numeric" min="0"')}
  <label class="gl">${L("Fuel", "Drivmedel")}<select class="ginp" id="gfuel"><option value="">–</option>${FUELS.map(f => `<option value="${f}"${c.fuel === f ? " selected" : ""}>${E(L(...FL[f]))}</option>`).join("")}</select></label>
  <div class="yn"><button class="btn" data-mx="gar" data-a="savecar">${L("Save", "Spara")}</button><button class="btn ghost" data-mx="gar" data-a="cancel">${L("Cancel", "Avbryt")}</button></div>
  <button class="link" data-mx="gar" data-a="del">${L("Delete this car and its history", "Ta bort bilen och dess historik")}</button></div>` : "";
 const add = view.add === "log" ? `<div class="card"><h3>${L("Add to history", "Lägg till i historiken")}</h3>
  <label class="gl">${L("Type", "Typ")}<select class="ginp" id="gt">${["repair", "service", "code", "note"].map(t => `<option value="${t}">${E(L(...TL[t]))}</option>`).join("")}</select></label>
  ${field("gdate", L("Date", "Datum"), today(), "date")}${field("glkm", L("Mileage (km)", "Mätarställning (km)"), c.km, "number", 'inputmode="numeric"')}
  ${field("gcodes", L("Fault codes (optional)", "Felkoder (valfritt)"), "", "text", 'placeholder="P0420 P0171" autocapitalize="characters"')}
  <label class="gl">${L("What was done or noticed", "Vad som gjordes eller märktes")}<textarea class="ginp" id="gtext" rows="3"></textarea></label>
  <div class="yn"><button class="btn" data-mx="gar" data-a="savelog">${L("Save", "Spara")}</button><button class="btn ghost" data-mx="gar" data-a="cancel">${L("Cancel", "Avbryt")}</button></div></div>`
  : view.add === "rem" ? `<div class="card"><h3>${L("New reminder", "Ny påminnelse")}</h3>
  ${field("rtitle", L("What", "Vad"), "", "text", `placeholder="${E(L("Oil change", "Oljebyte"))}"`)}${field("rdate", L("Date (optional)", "Datum (valfritt)"), "", "date")}${field("rkm", L("At mileage (optional)", "Vid mätarställning (valfritt)"), "", "number", 'inputmode="numeric"')}
  <p class="muted small">${L("Reminders show in the app. The app does not send notifications yet.", "Påminnelser visas i appen. Appen skickar inga aviseringar än.")}</p>
  <div class="yn"><button class="btn" data-mx="gar" data-a="saverem">${L("Save", "Spara")}</button><button class="btn ghost" data-mx="gar" data-a="cancel">${L("Cancel", "Avbryt")}</button></div></div>` : "";
 return `<div class="wrap"><h1 class="h1">${E(carTitle(c))}</h1><p class="lead">${E([c.brand, c.mod, c.gen, c.year, c.eng, c.fuel ? L(...FL[c.fuel]) : ""].filter(Boolean).join(" · "))}</p>
 <div class="facts"><div><small>${L("Mileage", "Mätarställning")}</small><b>${c.km != null ? c.km.toLocaleString("sv") + " km" : "–"}</b></div><div><small>${L("Reg. number", "Reg.nummer")}</small><b>${E(c.reg || "–")}</b></div></div>
 ${view.edit ? edit : `<div class="yn"><button class="btn ghost" data-mx="gar" data-a="edit">${L("Edit details", "Ändra uppgifter")}</button>${c.brand ? `<button class="btn ghost" data-mx="gar" data-a="guides">${L("Guides for this car", "Guider för bilen")}</button>` : ""}</div>`}
 ${G.cur !== c.id ? `<button class="link" data-mx="gar" data-a="use" data-id="${c.id}">${L("Make this my current car", "Gör detta till min aktuella bil")}</button>` : `<p class="muted small">${L("Current car. Fault codes read with a reader are saved here.", "Aktuell bil. Felkoder som läses med en läsare sparas här.")}</p>`}
 <button class="btn ghost" data-mx="mot" data-a="open">${L("Get ready for the MOT (besiktning)", "Inför besiktningen")}</button>
 <h2 class="h2">${L("Reminders", "Påminnelser")}</h2>
 ${rem.length ? `<div class="jobs">${rem.map(r => `<div class="job grem${due(r, c) ? " due" : ""}"><span class="jt"><b>${E(r.title)}</b><span class="meta">${E([r.date, r.km != null ? r.km.toLocaleString("sv") + " km" : ""].filter(Boolean).join(" · "))}${due(r, c) ? " · " + L("due soon", "snart dags") : ""}</span></span><button class="chip" data-mx="gar" data-a="done" data-id="${r.id}">${L("Done", "Klar")}</button></div>`).join("")}</div>` : `<p class="muted small">${L("No reminders.", "Inga påminnelser.")}</p>`}
 ${view.add === "rem" ? add : `<button class="btn ghost" data-mx="gar" data-a="addrem">${L("Add reminder", "Lägg till påminnelse")}</button>`}
 <h2 class="h2">${L("History", "Historik")}</h2>
 ${view.add === "log" ? add : `<button class="btn ghost" data-mx="gar" data-a="addlog">${L("Add repair, service or note", "Lägg till reparation, service eller anteckning")}</button>`}
 ${log.length ? `<ul class="ghist">${log.map(e => `<li><span class="gdt">${E(e.date)}${e.km != null ? " · " + e.km.toLocaleString("sv") + " km" : ""}</span><b>${E(L(...TL[e.t]))}</b>${e.codes.length ? `<span class="drel">${e.codes.map(x => `<button class="chip" data-mx="diag" data-a="code" data-c="${x}">${x}</button>`).join("")}</span>` : ""}${e.text ? `<p>${E(e.text)}</p>` : ""}<button class="link small" data-mx="gar" data-a="dellog" data-id="${e.id}">${L("Remove", "Ta bort")}</button></li>`).join("")}</ul>` : `<p class="muted small">${L("Nothing saved yet.", "Inget sparat än.")}</p>`}
 </div>`;
}
const val = id => { const el = document.getElementById(id); return el ? el.value.trim() : ""; };

(window.FMCX = window.FMCX || []).push({
 id: "gar",
 home,
 routes: {
  garage: { view: vList, title: () => L("My cars", "Mina bilar"), parent: "home" },
  mycar: { view: vCar, title: () => carTitle(car(view.car)) || L("My car", "Min bil"), parent: "garage" },
 },
 click(t) {
  const a = t.dataset.a, re = () => { const y = scrollY; F().show(); scrollTo(0, y); };
  const c = car(view.car);
  if (a === "list") { view.msg = ""; F().go("garage"); }
  else if (a === "car") { if (!t.dataset.id) return F().go("garage"); view = { car: t.dataset.id, edit: false, add: "", msg: "" }; F().go("mycar"); }
  else if (a === "addsel") {
   const s = F().st, o = F().carObj();
   const n = { id: uid(), nick: "", brand: s.brand, mod: s.mod, gen: s.gen, year: s.year, eng: o.eng || "", fuel: s.fuel, gear: s.gear, reg: "", km: null, add: today() };
   G.cars.push(n); G = sanitize(G); if (!G.cur || G.cars.length === 1) G.cur = n.id; persist();
   view = { car: n.id, edit: true, add: "", msg: "" }; F().go("mycar");
  }
  else if (a === "edit") { view.edit = true; view.add = ""; re(); }
  else if (a === "cancel") { view.edit = false; view.add = ""; re(); }
  else if (a === "savecar" && c) {
   c.nick = val("gnick"); c.reg = val("greg"); c.eng = val("geng"); c.year = val("gyear"); const k = val("gkm"); c.km = k === "" ? null : Number(k); c.fuel = val("gfuel");
   G = sanitize(G); persist(); view.edit = false; re();
  }
  else if (a === "del" && c) {
   if (!confirm(L("Delete this car and all its history? This cannot be undone.", "Ta bort bilen och hela dess historik? Det går inte att ångra."))) return;
   G.cars = G.cars.filter(x => x.id !== c.id); G = sanitize(G); persist(); F().go("garage");
  }
  else if (a === "use") { G.cur = t.dataset.id; persist(); re(); }
  else if (a === "guides" && c) {
   const s = F().st; Object.assign(s, { brand: c.brand, mod: c.mod, gen: c.gen, year: c.year, model: c.eng, fuel: c.fuel, gear: c.gear }); F().save(); F().go("car");
  }
  else if (a === "addlog") { view.add = "log"; view.edit = false; re(); }
  else if (a === "addrem") { view.add = "rem"; view.edit = false; re(); }
  else if (a === "savelog" && c) {
   const codes = val("gcodes").toUpperCase().split(/[\s,;]+/).filter(x => CODE.test(x));
   const text = val("gtext");
   if (!text && !codes.length) { document.getElementById("gtext").focus(); return; }
   const km = val("glkm");
   G.log.push({ id: uid(), car: c.id, t: val("gt"), date: val("gdate") || today(), km: km === "" ? null : Number(km), text, codes });
   if (km !== "" && (c.km == null || Number(km) > c.km)) c.km = Number(km);
   G = sanitize(G); persist(); view.add = ""; re();
  }
  else if (a === "saverem" && c) {
   const title = val("rtitle"), date = val("rdate"), km = val("rkm");
   if (!title || (!date && km === "")) { document.getElementById(title ? "rdate" : "rtitle").focus(); return; }
   G.rem.push({ id: uid(), car: c.id, title, date, km: km === "" ? null : Number(km), done: false }); G = sanitize(G); persist(); view.add = ""; re();
  }
  else if (a === "done") { const r = G.rem.find(x => x.id === t.dataset.id); if (r) { r.done = true; persist(); re(); } }
  else if (a === "dellog") { if (!confirm(L("Remove this entry?", "Ta bort den här posten?"))) return; G.log = G.log.filter(x => x.id !== t.dataset.id); persist(); re(); }
  else if (a === "export") {
   const txt = exportText(G);
   (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => { view.msg = L("Copied. Paste it somewhere safe, for example an email to yourself.", "Kopierad. Klistra in den någonstans säkert, till exempel i ett mejl till dig själv."); re(); }, () => { const el = document.getElementById("gimp"); if (el) { el.value = txt; el.select(); } view.msg = ""; });
  }
  else if (a === "dl") {
   const u = URL.createObjectURL(new Blob([exportText(G)], { type: "application/json" }));
   const l = document.createElement("a"); l.href = u; l.download = "fix-my-car-backup-" + today() + ".json"; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000);
  }
  else if (a === "import") {
   try { G = importText(val("gimp"), G); persist(); view.msg = L("Restored. Your cars and history are back.", "Återställd. Dina bilar och din historik är tillbaka."); }
   catch (e) { view.msg = L("That did not look like a Fix My Car backup. Nothing was changed.", "Det där såg inte ut som en säkerhetskopia från Fix My Car. Inget ändrades."); }
   re();
  }
 },
});
window.FMC_GARAGE = LOGIC;
window.FMC_GARAGE_CUR = () => G.cur;
})();
