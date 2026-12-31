// AutoDiagnos: screens for reading the car with a Bluetooth OBD2 reader. Logic in obd.js.
(function () {
const F = () => window.FMC;
const O = () => window.FMC_OBD;
const L = (en, sv) => F().L3(en, sv);
const E = s => F().esc(s);
const svgI = p => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const CHEV = '<path d="M9 5l7 7-7 7"/>';
const MON = {
 misfire: ["Misfire", "Feltändning"], fuel: ["Fuel system", "Bränslesystem"], components: ["Components", "Komponenter"],
 catalyst: ["Catalytic converter", "Katalysator"], heated_catalyst: ["Heated catalyst", "Uppvärmd katalysator"], evap: ["Fuel vapour system (EVAP)", "Bränsleångsystem (EVAP)"],
 secondary_air: ["Secondary air", "Sekundärluft"], o2: ["Oxygen sensors", "Lambdasonder"], o2_heater: ["Oxygen sensor heaters", "Lambdasondernas värme"], egr: ["EGR / valve timing", "EGR / ventilstyrning"],
 nmhc: ["NMHC catalyst", "NMHC-katalysator"], nox: ["NOx / SCR", "NOx / SCR"], boost: ["Boost pressure", "Laddtryck"], exhaust_sensor: ["Exhaust gas sensor", "Avgasgivare"], pm_filter: ["Particulate filter", "Partikelfilter"],
};
const ERRTXT = {
 "UNABLE TO CONNECT": ["The reader could not talk to the car. Check that the ignition is on (or the engine running) and that the reader sits firmly in the socket.", "Läsaren kunde inte prata med bilen. Kontrollera att tändningen är på (eller motorn går) och att läsaren sitter ordentligt i uttaget."],
 "NO DATA": ["The car did not answer. Turn the ignition on and try again.", "Bilen svarade inte. Slå på tändningen och försök igen."],
 PERMISSION: ["The app needs permission to use Bluetooth. Allow it when the phone asks, or in the phone's settings for the app.", "Appen behöver tillåtelse att använda Bluetooth. Tillåt det när telefonen frågar, eller i telefonens inställningar för appen."],
 BT_OFF: ["Bluetooth is off. Turn it on and try again.", "Bluetooth är avstängt. Slå på det och försök igen."],
};
const errText = e => { const k = Object.keys(ERRTXT).find(k => String(e).includes(k)); return k ? L(...ERRTXT[k]) : L("Something went wrong: ", "Något gick fel: ") + E(String(e).slice(0, 160)); };

function codeRow(c, kind) {
 const idx = window.FMC_DIAG_IDX ? window.FMC_DIAG_IDX() : null;
 const r = idx && idx.find(x => x[0] === c);
 const t = r ? (F().lang() === "sv" && r[2] ? r[2] : r[1]) : L("Look up the code", "Slå upp koden");
 return `<button class="job" data-mx="diag" data-a="code" data-c="${c}"><span class="dsev s${r ? r[3] : 1}" aria-hidden="true"></span><span class="jt"><b>${c}</b><span class="meta">${E(kind)} · ${E(t)}</span></span>${svgI(CHEV)}</button>`;
}
function vObd() {
 if (!O().native) return `<div class="wrap"><h1 class="h1">${L("Read the car", "Läs av bilen")}</h1>
  <p class="lead">${L("Reading the car with a Bluetooth OBD2 reader works in the Fix My Car app for Android.", "Att läsa av bilen med en OBD2-läsare via Bluetooth fungerar i Fix My Car-appen för Android.")}</p>
  <div class="card"><p>${L("If you already have the codes from a reader or a workshop, you can look them up here.", "Om du redan har koderna från en läsare eller en verkstad kan du slå upp dem här.")}</p><button class="btn" data-mx="diag" data-a="codes">${L("Look up a fault code", "Slå upp en felkod")}</button></div></div>`;
 const S = O().S;
 let b = "";
 if (S.state === "idle" || S.state === "error") {
  b = `${S.state === "error" ? `<div class="dsevb s2"><p>${errText(S.err)}</p></div>` : ""}
  <div class="card"><h3>${L("Before you start", "Innan du börjar")}</h3><ol class="dlist">
   <li>${L("Plug the reader into the car's OBD2 socket. It is usually under the dashboard near the steering wheel.", "Sätt läsaren i bilens OBD2-uttag. Det sitter oftast under instrumentbrädan nära ratten.")}</li>
   <li>${L("Turn the ignition on. You do not need to start the engine.", "Slå på tändningen. Du behöver inte starta motorn.")}</li>
   <li>${L("Classic Bluetooth readers: pair the reader in the phone's Bluetooth settings first. The PIN code is often 1234 or 0000.", "Läsare med vanlig Bluetooth: parkoppla läsaren i telefonens Bluetooth-inställningar först. PIN-koden är ofta 1234 eller 0000.")}</li>
  </ol></div>
  <div class="jobs"><button class="job" data-mx="obd" data-a="classic"><span class="jt"><b>${L("Paired reader (classic Bluetooth)", "Parkopplad läsare (vanlig Bluetooth)")}</b><span class="meta">${L("Most cheap ELM327 readers", "De flesta billiga ELM327-läsare")}</span></span>${svgI(CHEV)}</button>
  <button class="job" data-mx="obd" data-a="ble"><span class="jt"><b>${L("Bluetooth LE reader", "Bluetooth LE-läsare")}</b><span class="meta">${L("Search for readers nearby", "Sök efter läsare i närheten")}</span></span>${svgI(CHEV)}</button></div>
  <p class="muted small">${L("Works with ELM327-compatible readers. Wi-Fi readers are not supported. Not every reader on the market has been tested, so some may not work.", "Fungerar med ELM327-kompatibla läsare. Wi-Fi-läsare stöds inte. Alla läsare på marknaden är inte testade, så vissa kanske inte fungerar.")}</p>
  ${S.devices ? `<h2 class="h2 sm">${L("Paired devices", "Parkopplade enheter")}</h2>${S.devices.length ? `<div class="jobs">${S.devices.map((d, i) => `<button class="job" data-mx="obd" data-a="dev" data-i="${i}"><span class="jt"><b>${E(d.name || d.address)}</b><span class="meta">${E(d.address)}</span></span>${svgI(CHEV)}</button>`).join("")}</div>` : `<p class="muted">${L("No paired devices. Pair the reader in the phone's Bluetooth settings first.", "Inga parkopplade enheter. Parkoppla läsaren i telefonens Bluetooth-inställningar först.")}</p>`}` : ""}`;
 } else if (S.state === "busy") {
  b = `<div class="card"><p><strong>${E(S.msg || L("Working…", "Arbetar…"))}</strong></p><p class="muted small">${L("This can take up to a minute the first time.", "Det kan ta upp till en minut första gången.")}</p></div>`;
 } else if (S.state === "ready") {
  const st = S.status, c = S.codes;
  if (S.confirm) b = vConfirm();
  else b = `<p class="muted small">${L("Connected to", "Ansluten till")} ${E(S.link.dev ? S.link.dev.name : "")}${S.volt ? " · " + E(S.volt) : ""}</p>
  ${S.cleared ? `<div class="dsevb s1"><p>${L("The codes were cleared. If a fault is still there, the code will come back, sometimes only after a few days of driving.", "Koderna raderades. Om ett fel finns kvar kommer koden tillbaka, ibland först efter några dagars körning.")}</p></div>` : ""}
  ${st ? `<div class="facts"><div><small>${L("Engine light", "Motorlampa")}</small><b>${st.mil ? L("On", "Tänd") : L("Off", "Släckt")}</b></div><div><small>${L("Stored codes", "Lagrade koder")}</small><b>${st.count}</b></div></div>` : ""}
  ${c ? (c.stored.length + c.pending.length + c.permanent.length ? `<h2 class="h2">${L("Fault codes", "Felkoder")}</h2><div class="jobs">${c.stored.map(x => codeRow(x, L("Stored", "Lagrad"))).join("")}${c.pending.filter(x => !c.stored.includes(x)).map(x => codeRow(x, L("Pending", "Väntande"))).join("")}${c.permanent.filter(x => !c.stored.includes(x)).map(x => codeRow(x, L("Permanent", "Permanent"))).join("")}</div>
   <p class="muted small">${L("Pending means the car has seen the fault once but not confirmed it yet. Permanent codes go away by themselves when the car has confirmed the repair.", "Väntande betyder att bilen har sett felet en gång men inte bekräftat det än. Permanenta koder försvinner av sig själva när bilen har bekräftat reparationen.")}</p>`
   : `<div class="dsevb s1"><strong>${L("No fault codes found", "Inga felkoder hittades")}</strong><p>${L("The engine and emission systems report no faults. Other systems, such as ABS or airbags, often need a more advanced reader.", "Motorns och avgasreningens system rapporterar inga fel. Andra system, som ABS eller krockkuddar, kräver ofta en mer avancerad läsare.")}</p></div>`) : ""}
  ${c && S.toOrder ? `<p class="muted small">${L("Added to the open work order.", "Tillagda i den öppna arbetsordern.")}</p>` : ""}
  ${c ? `<p class="muted small">${window.FMC_HIST && window.FMC_HIST.hasCar() ? L("Saved in the history of your car under My car.", "Sparat i bilens historik under Min bil.") : L("Add your car under My car on the start page to save readings in its history.", "Lägg till din bil under Min bil på startsidan för att spara avläsningar i dess historik.")}</p>` : ""}
  <div class="note">${L("<strong>A fault code points to a system or problem area.</strong> It does not prove which part is broken.", "<strong>En felkod pekar på ett system eller problemområde.</strong> Den bevisar inte vilken del som är trasig.")}</div>
  ${st && st.monitors.length ? `<details class="card"><summary>${L("Readiness for emission testing", "Beredskap för avgaskontroll")} (${st.monitors.filter(m => m.ok).length}/${st.monitors.length} ${L("ready", "klara")})</summary><p class="small">${L("After a repair or a battery change the car's self tests must run again. A test that is not ready can mean the car fails the emission test at the MOT (besiktning). Drive normally for a few days.", "Efter en reparation eller ett batteribyte måste bilens självtester köras igen. Ett test som inte är klart kan ge underkänt på avgaskontrollen vid besiktningen. Kör som vanligt några dagar.")}</p><ul class="dlist">${st.monitors.map(m => `<li>${m.ok ? "✓" : "○"} ${E(L(...(MON[m.n] || [m.n, m.n])))}: ${m.ok ? L("ready", "klar") : L("not ready", "inte klar")}</li>`).join("")}</ul></details>` : ""}
  ${S.live ? `<div class="facts"><div><small>${L("Coolant", "Kylvätska")}</small><b>${S.live.coolant == null ? "–" : S.live.coolant + " °C"}</b></div><div><small>${L("Engine speed", "Varvtal")}</small><b>${S.live.rpm == null ? "–" : S.live.rpm + " rpm"}</b></div></div>` : ""}
  <div class="yn"><button class="btn" data-mx="obd" data-a="read">${L("Read again", "Läs igen")}</button><button class="btn ghost" data-mx="obd" data-a="live">${L("Live values", "Mätvärden")}</button></div>
  ${c && (c.stored.length || c.pending.length) ? `<button class="btn ghost" data-mx="obd" data-a="ask">${L("Clear fault codes…", "Radera felkoder…")}</button>` : ""}
  <button class="link" data-mx="obd" data-a="close">${L("Disconnect", "Koppla från")}</button>`;
 }
 const log = O().S.log.length ? `<details class="card"><summary>${L("Technical log (for troubleshooting)", "Teknisk logg (för felsökning)")}</summary><pre class="dlog">${E(O().S.log.slice(-60).join("\n"))}</pre></details>` : "";
 return `<div class="wrap"><h1 class="h1">${L("Read the car", "Läs av bilen")}</h1>${b}${log}<p class="disc">${L("General guidance only. You do any work at your own risk. If you are unsure, take the car to a workshop.", "Endast allmän vägledning. Du gör allt arbete på egen risk. Om du är osäker, lämna bilen till en verkstad.")}</p></div>`;
}
function vConfirm() {
 return `<div class="dsevb s2"><strong>${L("Before you clear the codes", "Innan du raderar koderna")}</strong><ul class="dlist">
  <li>${L("Only clear codes after the fault has been repaired. Clearing does not fix anything.", "Radera bara koder när felet är åtgärdat. Att radera lagar ingenting.")}</li>
  <li>${L("The engine light and the stored information about the fault (freeze frame) are erased. A workshop may need that information.", "Motorlampan och den sparade informationen om felet (frysbild) raderas. En verkstad kan behöva den informationen.")}</li>
  <li>${L("The car's self tests are reset. Until they have run again, which can take several days of driving, the car can fail the emission test at the MOT (besiktning).", "Bilens självtester nollställs. Tills de har körts igen, vilket kan ta flera dagars körning, kan bilen bli underkänd på avgaskontrollen vid besiktningen.")}</li>
  <li>${L("Turn the engine off, keep the ignition on, and stand still.", "Stäng av motorn, låt tändningen vara på och stå still.")}</li></ul>
  <label class="dchk"><input type="checkbox" id="obdok"> ${L("I understand and the fault has been fixed", "Jag förstår och felet är åtgärdat")}</label></div>
  <div class="yn"><button class="btn" data-mx="obd" data-a="clear">${L("Clear codes", "Radera koder")}</button><button class="btn ghost" data-mx="obd" data-a="cancel">${L("Cancel", "Avbryt")}</button></div>`;
}

async function run(msg, fn) {
 const S = O().S;
 S.state = "busy"; S.msg = msg; S.err = ""; F().show();
 const live = () => !!(S.link && S.link.ready);
 try { await fn(); S.state = live() ? "ready" : "idle"; } catch (e) { S.err = (e && (e.code || e.message)) || String(e); S.state = live() ? "ready" : "error"; }
 if (F().route() === "obd") F().show();
}
async function connect(link, dev) {
 const S = O().S;
 await run(L("Connecting to the reader…", "Ansluter till läsaren…"), async () => {
  link.ready = false; S.link = link; S.log = []; S.codes = null; S.status = null; S.live = null; S.cleared = false;
  await link.open(dev);
  S.msg = L("Talking to the car…", "Pratar med bilen…"); F().show();
  await O().init(); link.ready = true;
  S.msg = L("Reading fault codes…", "Läser felkoder…"); F().show();
  await O().readAll();
 });
 if (S.state === "error" && S.link) { try { await S.link.close(); } catch (e) {} S.link = null; }
}

(window.FMCX = window.FMCX || []).push({
 id: "obd",
 routes: { obd: { view: vObd, title: () => L("Read the car", "Läs av bilen"), parent: "diag" } },
 after(r) { if (r === "obd" && window.FMC_DIAG_LOAD && !window.FMC_DIAG_IDX()) window.FMC_DIAG_LOAD().then(() => { if (F().route() === "obd") F().show(); }); },
 click(t) {
  const a = t.dataset.a, S = O().S;
  if (a === "open") F().go("obd");
  else if (a === "classic") run(L("Looking for paired devices…", "Letar efter parkopplade enheter…"), async () => { S.devices = await O().classic.list(); })
  else if (a === "dev") connect(O().classic, S.devices[+t.dataset.i]);
  else if (a === "ble") connect(O().ble);
  else if (a === "read") run(L("Reading fault codes…", "Läser felkoder…"), async () => { S.cleared = false; await O().readAll(); });
  else if (a === "live") run(L("Reading values…", "Läser värden…"), () => O().readLive());
  else if (a === "ask") { S.confirm = true; F().show(); }
  else if (a === "cancel") { S.confirm = false; F().show(); }
  else if (a === "clear") {
   const ok = document.getElementById("obdok");
   if (!ok || !ok.checked) { ok && ok.focus(); ok && ok.parentElement.classList.add("need"); return; }
   S.confirm = false;
   run(L("Clearing codes…", "Raderar koder…"), async () => { const r = await O().cmd("04", 8000); if (O().PARSE.errorIn(r) && !/44/.test(r)) throw new Error(O().PARSE.errorIn(r)); S.cleared = true; await O().readAll(); S.cleared = true; });
  }
  else if (a === "close") { (async () => { if (S.link) { S.link.ready = false; await S.link.close(); } S.link = null; S.state = "idle"; S.codes = null; S.status = null; S.live = null; F().show(); })(); }
 },
});
})();
