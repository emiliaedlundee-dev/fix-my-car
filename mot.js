// Besiktning (Swedish MOT) help: a check list to go through before the inspection, and when it is due.
// Rules from Transportstyrelsen (checked 2026-12-31): first inspection within 36 months of first registration,
// second within 24 months, then within 14 months. Tread: 1.6 mm summer, 3 mm winter tyres 1 Dec to 31 Mar in winter conditions.
(function () {
const F = () => window.FMC;
const L = (en, sv) => F().L3(en, sv);
const E = s => F().esc(s);
const KEY = "fixcar.mot";
const SRC = "https://www.transportstyrelsen.se/sv/vagtrafik/fordon/aga-kopa-eller-salja-fordon/fordonsbesiktning/besiktningsregler/personbil-och-lastbil-som-inte-overstiger-3500-kg-i-totalvikt";

// [id, [en, sv], [repair guide names], obd?]
const ITEMS = [
 ["lights", ["All lights work: dipped and main beam, brake lights, indicators, reversing light, rear fog light and number plate light. Ask someone to watch while you test.", "All belysning fungerar: halv- och helljus, bromsljus, blinkers, backljus, dimbakljus och skyltbelysning. Be någon titta medan du testar."], ["Headlight bulb", "Brake light and tail light bulb", "Indicator bulb", "Reversing light bulb", "Number plate light"]],
 ["aim", ["The headlights are not cloudy and point correctly (they should not dazzle oncoming traffic).", "Strålkastarna är inte grumliga och är rätt inställda (de ska inte blända mötande)."], ["Cloudy headlight restoration", "Headlight aiming"]],
 ["glass", ["No cracks or large chips in the windscreen, especially in front of the driver and in the wiper area.", "Inga sprickor eller stora stenskott i vindrutan, särskilt framför föraren och i torkarnas område."], ["Windscreen chip repair", "Windscreen replacement"]],
 ["wipers", ["Wipers wipe clean and the washers spray. Fill up the washer fluid.", "Torkarna torkar rent och spolarna sprutar. Fyll på spolarvätska."], ["Wiper blades", "Washer fluid", "Washer jets"]],
 ["horn", ["The horn works.", "Signalhornet fungerar."], ["Horn"]],
 ["tyres", ["Tyres: at least 1.6 mm tread on summer tyres. Winter tyres need at least 3 mm from 1 December to 31 March in winter road conditions. No cuts or bulges.", "Däck: minst 1,6 mm mönsterdjup på sommardäck. Vinterdäck ska ha minst 3 mm mellan 1 december och 31 mars vid vinterväglag. Inga skador eller bulor."], ["Check tyre tread", "Tyre pressure"]],
 ["brakes", ["The brakes feel normal, the car does not pull to one side, the handbrake holds and the brake fluid is between MIN and MAX.", "Bromsarna känns normala, bilen drar inte snett, handbromsen håller och bromsvätskan är mellan MIN och MAX."], ["Brake pads", "Brake discs", "Handbrake cable", "Brake fluid top-up"]],
 ["warn", ["No warning lights are on after starting, such as the engine, ABS or airbag light.", "Inga varningslampor lyser efter start, till exempel motor-, ABS- eller krockkuddelampan."], ["Read fault codes (warning lights)"], 1],
 ["ready", ["If you have cleared fault codes or changed the battery recently, drive normally for a few days first so the car's self tests are ready for the emission test. An OBD2 reader can show this.", "Om du nyligen har raderat felkoder eller bytt batteri, kör som vanligt några dagar först så att bilens självtester är klara för avgaskontrollen. En OBD2-läsare kan visa det."], [], 1],
 ["exhaust", ["The exhaust does not leak, is not unusually loud and hangs securely.", "Avgassystemet läcker inte, låter inte onormalt mycket och sitter fast ordentligt."], ["Exhaust rubber hangers", "Exhaust gasket", "Rear silencer"]],
 ["leaks", ["No oil, fuel, coolant or brake fluid drips under the car.", "Inga droppar av olja, bränsle, kylvätska eller bromsvätska under bilen."], ["Check engine oil level", "Valve cover gasket"]],
 ["steer", ["No knocks over bumps, no play in the steering and no torn rubber boots on driveshafts or steering.", "Inga knackningar över gupp, inget glapp i styrningen och inga trasiga gummidamasker på drivaxlar eller styrning."], ["Anti-roll bar links", "Track rod end", "Ball joint", "CV boot and driveshaft"]],
 ["belts", ["All seat belts lock when pulled hard and roll back. Seats are firmly fixed.", "Alla säkerhetsbälten låser vid ett hårt ryck och rullar tillbaka. Sätena sitter fast."], ["Seats and seat belts"]],
 ["mirrors", ["Mirrors are whole and firmly attached.", "Speglarna är hela och sitter fast."], ["Wing mirror glass", "Whole wing mirror"]],
 ["plates", ["Number plates are fixed and easy to read.", "Registreringsskyltarna sitter fast och är lätta att läsa."], ["Number plate"]],
 ["rust", ["No holes from rust in the body, sills or around the suspension mounts. Rust in load-bearing parts can fail the car.", "Inga rosthål i kaross, trösklar eller runt fjädringens infästningar. Rost i bärande delar kan ge underkänt."], ["Rust spots"]],
 ["doors", ["All doors, the bonnet and the boot open and close properly and lock.", "Alla dörrar, motorhuven och bakluckan går att öppna, stänga och låsa ordentligt."], ["Door handle", "Bonnet release cable"]],
];

/* ---------- due date (pure, tested) ---------- */
// ym: "YYYY-MM". kind: "first" (first registration, no inspection yet) or "last" (month of the last inspection), n: number of inspections done so far.
function addMonths(ym, m) { const [y, mo] = ym.split("-").map(Number); const t = y * 12 + (mo - 1) + m; return Math.floor(t / 12) + "-" + String(t % 12 + 1).padStart(2, "0"); }
function dueMonth(kind, ym, n) {
 if (!/^\d{4}-\d{2}$/.test(ym || "")) return "";
 if (kind === "first") return addMonths(ym, 36);
 return addMonths(ym, n <= 1 ? 24 : 14);
}

let S = {};
try { S = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { S = {}; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const carKey = () => { const g = window.FMC_GARAGE_CUR && window.FMC_GARAGE_CUR(); return g || "default"; };
const box = () => { const k = carKey(); if (!S[k] || typeof S[k] !== "object") S[k] = { done: {}, kind: "last", ym: "", n: 2 }; return S[k]; };
const jobIdx = names => { const P = F().PARTS; return names.map(n => P.findIndex(p => p.en.n === n)).filter(i => i >= 0); };
const MONTHS = { en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], sv: ["januari", "februari", "mars", "april", "maj", "juni", "juli", "augusti", "september", "oktober", "november", "december"] };
const fmt = ym => { const [y, m] = ym.split("-").map(Number); return (F().lang() === "sv" ? MONTHS.sv : MONTHS.en)[m - 1] + " " + y; };

function vMot() {
 const b = box(), done = ITEMS.filter(i => b.done[i[0]]).length;
 const due = dueMonth(b.kind, b.ym, b.n);
 const P = F().PARTS;
 return `<div class="wrap"><h1 class="h1">${L("Get ready for the MOT", "Inför besiktningen")}</h1><p class="lead">${L("Go through the list before the inspection (kontrollbesiktning). Fixing small things first can save a re-inspection.", "Gå igenom listan före kontrollbesiktningen. Att fixa småsaker först kan spara en efterkontroll.")}</p>
 <div class="card"><h3>${L("When is it due?", "När ska bilen besiktas?")}</h3>
  <label class="gl">${L("I know the month of", "Jag vet månaden för")}<select class="ginp" id="mkind"><option value="last"${b.kind === "last" ? " selected" : ""}>${L("the last inspection", "senaste besiktningen")}</option><option value="first"${b.kind === "first" ? " selected" : ""}>${L("first registration (never inspected)", "första registreringen (aldrig besiktad)")}</option></select></label>
  <label class="gl">${L("Month", "Månad")}<input class="ginp" id="mym" type="month" value="${E(b.ym)}"></label>
  ${b.kind === "last" ? `<label class="dchk"><input type="checkbox" id="mfirst"${b.n === 1 ? " checked" : ""}> ${L("That was the car's first inspection", "Det var bilens första besiktning")}</label>` : ""}
  ${due ? `<p><strong>${L("Inspect by the end of", "Besikta senast i slutet av")} ${E(fmt(due))}.</strong></p>` : ""}
  <p class="muted small">${L("Rule: first within 36 months of first registration, the second within 24 months, then within 14 months of the last one. You may inspect earlier. Always check the exact date with Transportstyrelsen.", "Regel: första gången inom 36 månader från första registreringen, andra gången inom 24 månader, sedan inom 14 månader från den senaste. Du får besikta tidigare. Kontrollera alltid exakt datum hos Transportstyrelsen.")} <a href="${SRC}" target="_blank" rel="noopener">Transportstyrelsen</a></p></div>
 <h2 class="h2">${L("Check list", "Checklista")} (${done}/${ITEMS.length})</h2>
 <ul class="mot">${ITEMS.map(([id, t, g, obd]) => { const j = jobIdx(g); return `<li class="${b.done[id] ? "ok" : ""}"><label class="dchk"><input type="checkbox" data-mx="mot" data-a="tick" data-id="${id}"${b.done[id] ? " checked" : ""}> <span>${E(L(t[0], t[1]))}</span></label>${j.length || obd ? `<p class="mlinks">${obd ? `<button class="chip" data-mx="obd" data-a="open">${L("Read the car", "Läs av bilen")}</button>` : ""}${j.map(i => `<button class="chip" data-mx="mot" data-a="job" data-i="${i}">${E(P[i].n)}</button>`).join("")}</p>` : ""}</li>`; }).join("")}</ul>
 <button class="link" data-mx="mot" data-a="reset">${L("Clear the ticks", "Rensa bockarna")}</button>
 <p class="disc">${L("The list covers common things and is not the inspector's full list. The inspection station decides what passes.", "Listan tar upp vanliga saker och är inte besiktningens fullständiga lista. Det är besiktningsstationen som avgör vad som godkänns.")}</p></div>`;
}

(window.FMCX = window.FMCX || []).push({
 id: "mot",
 routes: { mot: { view: vMot, title: () => L("MOT (besiktning)", "Besiktning"), parent: "diag" } },
 click(t, e) {
  const a = t.dataset.a, b = box();
  if (a === "open") F().go("mot");
  else if (a === "tick") { b.done[t.dataset.id] = t.checked; save(); const y = scrollY; F().show(); scrollTo(0, y); }
  else if (a === "job") F().openJob(t.dataset.i);
  else if (a === "reset") { b.done = {}; save(); F().show(); }
 },
 after(r) {
  if (r !== "mot") return;
  const b = box(), upd = () => { const k = document.getElementById("mkind"), m = document.getElementById("mym"), f = document.getElementById("mfirst"); b.kind = k.value; b.ym = m.value; b.n = f && f.checked ? 1 : 2; save(); const y = scrollY; F().show(); scrollTo(0, y); };
  ["mkind", "mym", "mfirst"].forEach(id => { const el = document.getElementById(id); if (el) el.addEventListener("change", upd); });
 },
});
window.FMC_MOT = { ITEMS, dueMonth, addMonths };
})();
