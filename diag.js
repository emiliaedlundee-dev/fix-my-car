// AutoDiagnos in Fix My Car: fault codes (OBD2). Data: OBDex (CC0), see dtc/meta.json.
// Registers its screens with app.js through window.FMCX. Everything runs on the phone, no server.
(function () {
const F = () => window.FMC;
const L = (en, sv) => F().L3(en, sv);
const E = s => F().esc(s);
const isSv = () => F().lang() === "sv";
const svgI = p => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICON = {
 diag: '<path d="M3 12h4l2-5 4 10 2-5h6"/>',
 code: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10h4M7 14h10"/>',
 chev: '<path d="M9 5l7 7-7 7"/>',
 sym: '<path d="M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14"/><path d="M12 17h.01"/>',
 obd: '<path d="M7 7l10 10-5 5V2l5 5L7 17"/>',
 check: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>',
 mot: '<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 14l2 2 4-4"/>',
 search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
};

/* ---------- data ---------- */
let IDX = null, IDXP = null;
const GROUPS = {};
function loadIndex() {
 if (IDX) return Promise.resolve(IDX);
 if (!IDXP) IDXP = fetch("dtc/index.json?v=1").then(r => r.json()).then(d => (IDX = d)).catch(() => (IDX = []));
 return IDXP;
}
function loadGroup(code) {
 const g = code.slice(0, 3);
 if (GROUPS[g]) return Promise.resolve(GROUPS[g]);
 return fetch("dtc/g/" + g + ".json?v=1").then(r => (r.ok ? r.json() : [])).then(d => (GROUPS[g] = d)).catch(() => []);
}

/* ---------- code rules ---------- */
const CODE_RX = /^[PBCU][0-3][0-9A-F]{3}$/;
const normCode = s => String(s || "").toUpperCase().replace(/[^0-9A-Z]/g, "");
// SAE J2012: which ranges are generic (same on all cars) and which belong to the car maker.
function classify(c) {
 const sys = c[0], d1 = c[1], n = parseInt(c.slice(1), 16);
 if (sys === "P") {
  if (d1 === "0" || d1 === "2") return "generic";
  if (d1 === "1") return "maker";
  if (d1 === "3") return n < 0x3400 ? "maker" : "generic";
 }
 if (d1 === "0" || d1 === "3") return "generic";
 return "maker";
}
const SYS = { P: ["Engine and gearbox (powertrain)", "Motor och växellåda"], B: ["Body (airbags, seats, climate, lights)", "Kaross (krockkuddar, säten, klimat, belysning)"], C: ["Chassis (brakes, steering, suspension)", "Chassi (bromsar, styrning, fjädring)"], U: ["Network (communication between control units)", "Nätverk (kommunikation mellan styrenheter)"] };

/* ---------- severity ---------- */
const SEV = {
 3: { cls: "s3", h: ["Stop and get help", "Stanna och få hjälp"] },
 2: { cls: "s2", h: ["Drive carefully to a workshop", "Kör försiktigt till en verkstad"] },
 1: { cls: "s1", h: ["Usually OK to drive, get it checked soon", "Oftast går det att köra, men låt kontrollera snart"] },
};
const WHY = {
 oil: ["Stop as soon as it is safe and turn the engine off. Check the oil level. Do not drive on if the oil pressure light is on, the engine can be ruined within minutes.", "Stanna så snart det är säkert och stäng av motorn. Kontrollera oljenivån. Kör inte vidare om oljetryckslampan lyser, motorn kan förstöras på några minuter."],
 heat: ["Stop and turn the engine off so it does not overheat. Never open the radiator or expansion tank cap while the engine is hot.", "Stanna och stäng av motorn så att den inte överhettas. Öppna aldrig kylarlocket eller expansionskärlets lock när motorn är varm."],
 brake: ["The fault concerns the brakes. Do not drive on until the brakes have been checked.", "Felet gäller bromsarna. Kör inte vidare innan bromsarna är kontrollerade."],
 fuel_leak: ["Possible fuel leak or too high fuel pressure. Stop, turn the engine off and keep away from fire and sparks.", "Möjligt bränsleläckage eller för högt bränsletryck. Stanna, stäng av motorn och håll undan eld och gnistor."],
 hv: ["High voltage fault in a hybrid or electric car. Do not touch orange cables. Contact a workshop that works with electric cars.", "Högvoltsfel i en hybrid- eller elbil. Rör inte orange kablar. Kontakta en verkstad som arbetar med elbilar."],
 misfire: ["The engine misfires. Drive gently to a workshop. If the engine light flashes, slow down and stop, because unburnt fuel can destroy the catalytic converter.", "Motorn feltänder. Kör lugnt till en verkstad. Om motorlampan blinkar, sänk farten och stanna, eftersom oförbränt bränsle kan förstöra katalysatorn."],
 abs: ["The normal brakes usually still work, but ABS, traction or stability control may be off. Drive carefully, especially on slippery roads.", "De vanliga bromsarna fungerar oftast, men ABS, antispinn eller antisladd kan vara ur funktion. Kör försiktigt, särskilt på halt väglag."],
 srs: ["Airbags or seat belt tensioners may not work in a crash. Have it checked soon. Never work on airbags yourself.", "Krockkuddar eller bältessträckare kanske inte fungerar vid en krock. Låt kontrollera snart. Arbeta aldrig själv med krockkuddar."],
 steer: ["The steering may feel heavier or behave differently. Drive carefully and have it checked.", "Styrningen kan bli tyngre eller kännas annorlunda. Kör försiktigt och låt kontrollera."],
 trans: ["The gearbox may go into limp mode with fewer gears. Drive gently to a workshop.", "Växellådan kan gå i nödläge med färre växlar. Kör lugnt till en verkstad."],
 throttle: ["The car can lose power suddenly. Keep a safe distance and drive carefully to a workshop.", "Bilen kan plötsligt tappa kraft. Håll avstånd och kör försiktigt till en verkstad."],
 hybrid: ["A fault in the hybrid or electric drive. The car may lose power. Do not touch orange cables.", "Fel i hybrid- eller eldriften. Bilen kan tappa kraft. Rör inte orange kablar."],
 network: ["Control units cannot talk to each other, so several functions can be affected. Drive carefully and have it checked.", "Styrenheterna kan inte prata med varandra, så flera funktioner kan påverkas. Kör försiktigt och låt kontrollera."],
 limp: ["The car can go into limp mode with less power. Drive carefully to a workshop.", "Bilen kan gå i nödläge med mindre kraft. Kör försiktigt till en verkstad."],
 emissions: ["The car can usually be driven, but the fault affects the exhaust and can fail the MOT (besiktning). Have it fixed soon.", "Bilen går oftast att köra, men felet påverkar avgaserna och kan ge underkänt på besiktningen. Åtgärda det snart."],
 other: ["The car can usually be driven. Have it checked soon.", "Bilen går oftast att köra. Låt kontrollera det snart."],
};
const LIK = { high: ["Common", "Vanlig"], medium: ["Possible", "Möjlig"], low: ["Less common", "Mindre vanlig"] };
const DIFF = { easy: [1, "Easy"], medium: [2, "Medium"], hard: [3, "Hard"], shop_only: [4, "Workshop"] };

/* ---------- links to the app's own repair guides ---------- */
const GUIDE_MAP = [
 [/spark plug/i, ["Spark plugs"]], [/ignition coil|coil primary|coil secondary/i, ["Ignition coil"]], [/misfire/i, ["Spark plugs", "Ignition coil"]],
 [/o2 sensor|oxygen sensor|lambda|air.?fuel ratio sensor/i, ["Oxygen (lambda) sensor"]], [/catalyst/i, ["Catalytic converter", "Oxygen (lambda) sensor"]],
 [/mass air ?flow|\bmaf\b/i, ["Air flow sensor (MAF)", "Engine air filter"]], [/throttle/i, ["Throttle body cleaning"]], [/\begr\b|exhaust gas recirculation/i, ["EGR valve"]],
 [/crankshaft position|camshaft position/i, ["Crankshaft and camshaft sensors"]], [/coolant temperature/i, ["Coolant temperature sensor", "Thermostat"]], [/thermostat/i, ["Thermostat"]],
 [/fan/i, ["Radiator fan"]], [/glow plug/i, ["Glow plugs (diesel)"]], [/fuel pump/i, ["Fuel pump"]], [/fuel level/i, ["Fuel level sender"]],
 [/evap|fuel cap|gas cap|filler cap/i, ["Fuel cap"]], [/system voltage|battery voltage|charging|generator|alternator/i, ["Car battery", "Alternator"]],
 [/starter/i, ["Starter motor"]], [/wheel speed/i, ["ABS sensor"]], [/brake (light )?switch|brake pedal switch/i, ["Brake light switch"]],
 [/particulate/i, ["Diesel particulate filter (DPF)"]], [/injector/i, ["Fuel injectors"]], [/turbo|boost/i, ["Turbo"]],
 [/tire pressure|tyre pressure|tpms/i, ["Tyre pressure warning reset", "Tyre pressure"]], [/reductant|\bdef\b|scr /i, ["AdBlue top-up (diesel)"]],
 [/oil pressure|oil level/i, ["Check engine oil level"]], [/transmission fluid/i, ["Automatic gearbox oil"]], [/horn/i, ["Horn"]], [/wiper/i, ["Wiper motor"]],
 [/blower/i, ["Heater blower motor"]], [/refrigerant|a\/c|air condition/i, ["Air con recharge"]],
];
function guidesFor(e) {
 const txt = e.t.en + " " + e.comp.map(x => x.en).join(" ");
 const names = new Set();
 GUIDE_MAP.forEach(([rx, L]) => { if (rx.test(txt)) L.forEach(n => names.add(n)); });
 names.add("Read fault codes (warning lights)");
 const P = F().PARTS;
 return [...names].map(n => P.findIndex(p => p.en.n === n)).filter(i => i >= 0).slice(0, 5);
}

/* ---------- state ---------- */
let q = "", cur = "", showEn = false;
try { cur = sessionStorage.getItem("fixcar.dtc") || ""; } catch (e) {}
const setCur = c => { cur = c; showEn = false; try { sessionStorage.setItem("fixcar.dtc", c); } catch (e) {} };

/* ---------- text helpers ---------- */
// Swedish texts are machine translated. Other languages show English for now.
const tx = o => { if (!o) return ""; if (isSv() && o.sv && !showEn) return o.sv; return o.en; };
const mtNote = e => isSv() && (e.d.sv || e.t.sv) ? `<p class="muted small dmt">Texterna är översatta automatiskt från engelska och kan innehålla fel. <button class="link" data-mx="diag" data-a="en">${showEn ? "Visa svenska" : "Visa originalet på engelska"}</button></p>` : (isSv() ? `<p class="muted small">Svensk översättning saknas för den här koden, så texten visas på engelska.</p>` : "");

/* ---------- screens ---------- */
const searchBox = (ph) => `<form class="sbox inl" id="dform" role="search">${svgI(ICON.search)}<input id="dq" type="search" inputmode="text" autocapitalize="characters" placeholder="${E(ph)}" aria-label="${E(ph)}" value="${E(q)}" autocomplete="off"></form>`;
const phCode = () => L("Fault code or word, e.g. P0420 or oxygen sensor", "Felkod eller ord, t.ex. P0420 eller lambdasond");
const SYN = { oxygen: ["o2", "oxygen"], lambda: ["o2", "lambda"], lambdasond: ["o2", "lambdasond", "syresensor"], o2: ["o2"], katalysator: ["catalyst", "katalysator"], catalytic: ["catalyst"], feltändning: ["misfire", "feltändning"], abs: ["abs", "wheel speed"], egr: ["egr", "exhaust gas recirculation"], turbo: ["turbo", "boost"] };
const POP = ["P0420", "P0300", "P0171", "P0101", "P0442", "P0128", "P0401", "P0700"];

function home() {
 return `<button class="dhome" data-mx="diag" data-a="hub"><span class="dhi">${svgI(ICON.diag)}</span><span><b>${L("AutoDiagnos: find the fault", "AutoDiagnos: hitta felet")}</b><small>${L("Describe a problem or look up a fault code", "Beskriv ett problem eller slå upp en felkod")}</small></span>${svgI(ICON.chev)}</button>`;
}
function vHub() {
 return `<div class="wrap"><h1 class="h1">AutoDiagnos</h1><p class="lead">${L("Find and understand what is wrong with your car.", "Hitta och förstå vad som är fel på bilen.")}</p>
 <div class="areas dhub">
  <button class="area" data-mx="diag" data-a="codes">${svgI(ICON.code)}<b>${L("Fault codes", "Felkoder")}</b><small>${L("Type or search a code", "Skriv eller sök en kod")}</small></button>
  <button class="area" data-mx="obd" data-a="open">${svgI(ICON.obd)}<b>${L("Read the car", "Läs av bilen")}</b><small>${L("With a Bluetooth OBD2 reader", "Med en OBD2-läsare via Bluetooth")}</small></button>
  <button class="area" data-mx="sym" data-a="list">${svgI(ICON.sym)}<b>${L("Symptoms", "Symptom")}</b><small>${L("Describe what the car does", "Beskriv vad bilen gör")}</small></button>
  <button class="area" data-mx="mot" data-a="open">${svgI(ICON.mot)}<b>${L("MOT", "Besiktning")}</b><small>${L("Check list and due date", "Checklista och när den ska göras")}</small></button>
  <button class="area" data-mx="tg" data-a="list">${svgI(ICON.check)}<b>${L("Troubleshooting", "Felsökning")}</b><small>${L("Check before you replace", "Kontrollera innan du byter")}</small></button>
 </div>
 <div class="risk">${L("<strong>A fault code is a clue, not a verdict.</strong> It points to a system or problem area and does not prove which part is broken. If you are unsure, take the car to a workshop.", "<strong>En felkod är en ledtråd, inte ett facit.</strong> Den pekar på ett system eller problemområde och bevisar inte vilken del som är trasig. Om du är osäker, lämna bilen till en verkstad.")}</div></div>`;
}
function vCodes() {
 const nq = normCode(q);
 let body = `<p class="muted">${L("Loading the fault code list…", "Laddar felkodslistan…")}</p>`;
 if (IDX) {
  if (!q.trim()) {
   body = `<h2 class="h2 sm">${L("Common codes", "Vanliga koder")}</h2><div class="jobs">${POP.map(c => IDX.find(x => x[0] === c)).filter(Boolean).map(row).join("")}</div>
   <p class="muted small">${L(`${IDX.length.toLocaleString()} generic OBD2 codes. Source: OBDex, free to use (CC0).`, `${IDX.length.toLocaleString("sv")} generiska OBD2-koder. Källa: OBDex, fri att använda (CC0).`)}</p>`;
  } else {
   const words = q.toLowerCase().split(/\s+/).filter(Boolean).map(w => SYN[w] || [w]);
   const hit = IDX.filter(x => { if (x[0].startsWith(nq)) return true; const t = (x[1] + " " + x[2]).toLowerCase(); return words.every(ws => ws.some(w => t.includes(w))); }).slice(0, 60);
   const exact = CODE_RX.test(nq) && !IDX.some(x => x[0] === nq);
   body = (exact ? unknown(nq) : "") + (hit.length ? `<div class="jobs">${hit.map(row).join("")}</div>` : exact ? "" : `<p class="muted">${L("No codes match. Check the letters and digits, for example P0420.", "Inga koder matchar. Kontrollera bokstäver och siffror, till exempel P0420.")}</p>`);
  }
 }
 return `<div class="wrap"><h1 class="h1">${L("Fault codes", "Felkoder")}</h1><p class="lead">${L("Type the code your reader shows, or search with words.", "Skriv koden som din läsare visar, eller sök med ord.")}</p>${searchBox(phCode())}<div id="dres">${body}</div></div>`;
}
const row = x => `<button class="job" data-mx="diag" data-a="code" data-c="${x[0]}"><span class="dsev s${x[3]}" aria-hidden="true"></span><span class="jt"><b>${x[0]}</b><span class="meta">${E(x[1])}${isSv() && x[2] ? `<br><i>${E(x[2])}</i>` : ""}</span></span>${svgI(ICON.chev)}</button>`;
function unknown(c) {
 const k = classify(c), s = SYS[c[0]];
 return `<div class="card"><h3>${c}</h3><p>${E(L(s[0], s[1]))}.</p><p>${k === "maker" ? L("This is a <strong>manufacturer specific</strong> code. What it means depends on the make, and sometimes the model and year. It is not in the list of generic codes yet. Search for the code together with your car's make, or ask a workshop.", "Det här är en <strong>tillverkarspecifik</strong> kod. Vad den betyder beror på märket, ibland också på modell och årsmodell. Den finns inte i listan över generiska koder än. Sök på koden tillsammans med bilens märke, eller fråga en verkstad.") : L("This code is not in the list. Check that you typed it correctly.", "Koden finns inte i listan. Kontrollera att du skrev rätt.")}</p></div>`;
}
let ENTRY = null, savedNow = "";
function vCode() {
 const c = cur;
 if (!ENTRY || ENTRY.c !== c) {
  loadGroup(c).then(g => { ENTRY = g.find(x => x.c === c) || { c, none: 1 }; if (F().route() === "code") F().show(); });
  return `<div class="wrap"><h1 class="h1">${E(c)}</h1><p class="muted">${L("Loading…", "Laddar…")}</p></div>`;
 }
 const e = ENTRY;
 if (e.none) return `<div class="wrap"><h1 class="h1">${E(c)}</h1>${unknown(c)}</div>`;
 const s = SEV[e.sev], w = WHY[e.why] || WHY.other, sys = SYS[c[0]], d = DIFF[e.df];
 const causes = [...e.ca].sort((a, b) => ["high", "medium", "low"].indexOf(a.l) - ["high", "medium", "low"].indexOf(b.l));
 const circuit = /circuit|sensor|switch|solenoid|harness|wiring|connector/i.test(e.t.en);
 const steps = [
  L("Write down all fault codes and, if your reader shows it, the freeze frame data (speed, temperature and so on when the fault was set).", "Skriv upp alla felkoder och, om läsaren visar det, frysbilden (fart, temperatur med mera när felet sattes)."),
  e.rel.length ? L("Check whether any of the related codes below are also stored. Several codes together often point to a common cause.", "Kontrollera om någon av de relaterade koderna nedan också finns. Flera koder tillsammans pekar ofta på en gemensam orsak.") : null,
  circuit ? L("Look at the wiring and connectors of the part: loose plugs, corrosion, chafed or broken cables.", "Titta på delens kablage och kontakter: lösa kontakter, korrosion, skavda eller trasiga kablar.") : null,
  L("Go through the causes below, starting with the most common, and check the easiest things first.", "Gå igenom orsakerna nedan, börja med de vanligaste och kontrollera det enklaste först."),
  L("Only replace a part when the checks point to it. A code alone does not prove that the part is broken.", "Byt bara en del när kontrollerna pekar på den. En kod ensam bevisar inte att delen är trasig."),
  e.fl.drive_cycle_required ? L("After the repair, clear the code and drive normally for a few days. The car has to repeat its own test before the fault is confirmed as fixed.", "Efter reparationen, radera koden och kör som vanligt några dagar. Bilen måste göra om sitt eget test innan felet räknas som åtgärdat.") : L("After the repair, clear the code and test drive. If the code comes back, the cause is something else.", "Efter reparationen, radera koden och provkör. Om koden kommer tillbaka är orsaken något annat."),
 ].filter(Boolean);
 const g = guidesFor(e), P = F().PARTS;
 return `<div class="wrap dcode"><p class="lead">${E(L(sys[0], sys[1]))} · ${L(classify(c) === "generic" ? "Generic code" : "Manufacturer code", classify(c) === "generic" ? "Generisk kod" : "Tillverkarkod")}</p>
 <h1 class="h1">${E(c)}</h1><p class="dtitle">${E(e.t.en)}</p>${isSv() && e.t.sv ? `<p class="dtsv">Ungefär på svenska: ${E(e.t.sv)}</p>` : ""}
 <div class="dsevb ${s.cls}"><strong>${E(L(s.h[0], s.h[1]))}</strong><p>${E(L(w[0], w[1]))}</p><p class="small">${L("General advice based on the kind of code. If a warning light is red or flashing, the car behaves strangely or you are unsure, stop and contact a workshop.", "Allmänt råd utifrån vilken sorts kod det är. Om en varningslampa lyser rött eller blinkar, bilen beter sig konstigt eller du är osäker, stanna och kontakta en verkstad.")}</p></div>
 <div class="note">${L("<strong>A fault code points to a system or problem area.</strong> It does not prove which part is broken.", "<strong>En felkod pekar på ett system eller problemområde.</strong> Den bevisar inte vilken del som är trasig.")}</div>
 <div class="card"><h3>${L("What it means", "Vad det betyder")}</h3><p>${E(tx(e.d))}</p>${mtNote(e)}</div>
 ${causes.length ? `<div class="card"><h3>${L("Common causes", "Vanliga orsaker")}</h3><ul class="dlist">${causes.map(x => `<li><span class="dlk ${x.l}">${E(L(...(LIK[x.l] || LIK.medium)))}</span> ${E(tx(x))}</li>`).join("")}</ul></div>` : ""}
 ${e.sy.length ? `<div class="card"><h3>${L("What you may notice", "Det här kan du märka")}</h3><ul class="dlist">${e.sy.map(x => `<li>${E(tx(x))}</li>`).join("")}</ul></div>` : ""}
 ${e.comp.length ? `<div class="card"><h3>${L("Parts that can be involved", "Delar som kan vara berörda")}</h3><p class="dcomp">${e.comp.map(x => `<span>${E(tx(x))}</span>`).join("")}</p></div>` : ""}
 <h2 class="h2">${L("Troubleshoot step by step", "Felsök steg för steg")}</h2><ol class="steps">${steps.map(x => `<li><span class="sm">${E(x)}</span></li>`).join("")}</ol>
 <div class="facts"><div><small>${L("Repair difficulty", "Svårighet att laga")}</small><b>${d ? F().lvl(d[0]) + " " + E(F().T("LV")[d[0]]) : "–"}</b></div><div><small>${L("Do it yourself?", "Göra själv?")}</small><b>${e.diy && e.df !== "shop_only" ? L("Often possible", "Ofta möjligt") : L("Workshop recommended", "Verkstad rekommenderas")}</b></div></div>
 ${g.length ? `<h2 class="h2">${L("Repair guides in the app", "Reparationsguider i appen")}</h2><div class="jobs">${g.map(i => `<button class="job" data-mx="diag" data-a="job" data-i="${i}"><span class="jt"><b>${E(P[i].n)}</b><span class="meta">${F().lvl(P[i].l)} ${E(F().T("LV")[P[i].l])}</span></span>${svgI(ICON.chev)}</button>`).join("")}</div><p class="muted small">${L("Only fix what your checks point to.", "Laga bara det som dina kontroller pekar på.")}</p>` : ""}
 ${window.FMC_TG ? window.FMC_TG.block(g) : ""}
 <div class="card"><h3>${L("Repair cost", "Reparationskostnad")}</h3><p>${L("We do not show prices, because they vary a lot between cars and workshops and we have no reliable source. Ask a workshop for a quote.", "Vi visar inga priser, eftersom de skiljer sig mycket mellan bilar och verkstäder och vi saknar en pålitlig källa. Be en verkstad om en offert.")}</p></div>
 ${window.FMC_HIST && window.FMC_HIST.hasCar() ? `<button class="btn ghost" data-mx="diag" data-a="save">${savedNow === c ? L("Saved in My car ✓", "Sparad i Min bil ✓") : L("Save the code in my car's history", "Spara koden i bilens historik")}</button>` : ""}
 ${e.rel.length ? `<h2 class="h2 sm">${L("Related codes", "Relaterade koder")}</h2><p class="drel">${e.rel.map(r => `<button class="chip" data-mx="diag" data-a="code" data-c="${E(r)}">${E(r)}</button>`).join("")}</p>` : ""}
 <details class="card"><summary>${L("Sources", "Källor")} (${e.src.length})</summary><p class="small">${L("Text from OBDex, an open database of generic OBD2 codes (CC0), checked", "Text från OBDex, en öppen databas över generiska OBD2-koder (CC0), granskad")} ${E(e.rev || "")}. ${L("The severity advice is the app's own general rule.", "Råden om allvar är appens egen allmänna regel.")}</p><ul class="dsrc">${e.src.map(u => `<li><a href="${E(u)}" target="_blank" rel="noopener">${E(u.replace(/^https?:\/\//, "").slice(0, 70))}</a></li>`).join("")}</ul></details>
 <p class="disc">${L("All information is general guidance. You do any work at your own risk. If you are unsure, take the car to a workshop.", "All information är allmän vägledning. Du gör allt arbete på egen risk. Om du är osäker, lämna bilen till en verkstad.")}</p></div>`;
}

/* ---------- module ---------- */
(window.FMCX = window.FMCX || []).push({
 id: "diag",
 home,
 routes: {
  diag: { view: vHub, title: () => "AutoDiagnos", parent: "home" },
  codes: { view: vCodes, title: () => L("Fault codes", "Felkoder"), parent: "diag" },
  code: { view: vCode, title: () => cur, parent: "codes" },
 },
 click(t) {
  const a = t.dataset.a;
  if (a === "hub") F().go("diag");
  else if (a === "codes") F().go("codes");
  else if (a === "code") { setCur(t.dataset.c); F().go("code"); }
  else if (a === "job") F().openJob(t.dataset.i);
  else if (a === "save") { if (savedNow !== cur && window.FMC_HIST.addCode(cur)) savedNow = cur; const y = scrollY; F().show(); scrollTo(0, y); }
  else if (a === "en") { showEn = !showEn; const y = scrollY; F().show(); scrollTo(0, y); }
 },
 after(r) {
  if (r === "codes") {
   if (!IDX) loadIndex().then(() => { if (F().route() === "codes") F().show(); });
   const f = document.getElementById("dform"), i = document.getElementById("dq");
   if (f) f.addEventListener("submit", e => { e.preventDefault(); const n = normCode(i.value); if (CODE_RX.test(n) && IDX && IDX.some(x => x[0] === n)) { setCur(n); F().go("code"); } });
   if (i) i.addEventListener("input", () => { q = i.value; const out = document.getElementById("dres"); const tmp = document.createElement("div"); tmp.innerHTML = vCodes(); const nr = tmp.querySelector("#dres"); if (out && nr) out.innerHTML = nr.innerHTML; });
  }
 },
});
window.FMC_DIAG_IDX = () => IDX;
window.FMC_DIAG_LOAD = loadIndex;
window.FMC_DIAG = { classify, normCode, CODE_RX, guidesFor, WHY, SEV };
})();
