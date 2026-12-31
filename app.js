// Fix My Car app: screens, navigation, language and drawing.
{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const YEAR_MAX=Math.max(2026,new Date().getFullYear()+1);
const YEARS=Array.from({length:YEAR_MAX-1989},(_,i)=>String(YEAR_MAX-i));
// Search: light stemming so "bromsar", "torkare", "lampor" or "brakes" find "broms", "torkar", "lamp", "brake".
const SUFFIX=["arna","erna","orna","are","ar","er","or","en","et","na","es","s"];
const stem=w=>{for(const x of SUFFIX)if(w.endsWith(x)&&w.length-x.length>=4)return w.slice(0,-x.length);return w};
// Arabic: ignore vowel marks and unify letter variants, since people rarely type them.
const norm=s=>String(s).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي");
const matches=(p,q)=>{const c=CATS.find(x=>x.id===p.c);const hay=norm(p.en.n+" "+p.sv.n+" "+(p[LANG]&&LANG!=="sv"&&LANG!=="en"?p[LANG].n+" "+(c&&c[LANG]||""):"")+" "+p.q);return norm(q).split(/\s+/).filter(Boolean).every(w=>hay.includes(stem(w)))};

/* ---------- language ---------- */
let LANG="en";
const NAVL=(navigator.language||"").toLowerCase().slice(0,2);
try{const v=localStorage.getItem("fixcar.lang");LANG=LANGS.includes(v)?v:(LANGS.includes(NAVL)?NAVL:"en")}catch(e){LANG=(navigator.language||"").toLowerCase().startsWith("sv")?"sv":"en"}
const I18N={
en:{home:"Home",back:"Back",tagline:"Fix your own car, step by step.",sub:"Choose your car, tap what's broken and follow the guide or watch a video.",
search:"Search all repairs, e.g. brake pads",brandH:"Choose your car brand",models:"models",continueH:"Continue with your car",
risk:"<strong>All repairs are done at your own risk.</strong> The app gives general guidance and cannot see your car. If you are unsure or new to cars, take your car to a workshop.",
modelH:"Choose your model",yearH:"Which year and engine?",yearP:"This helps us find videos for your exact car.",older:"Older than 1990? Type the year under engine.",
engine:"Engine or details (optional)",fuelH:"Fuel",gearH:"Gearbox",FUEL:{petrol:"Petrol",diesel:"Diesel",hybrid:"Hybrid",ev:"Electric"},GEAR:{manual:"Manual",auto:"Automatic"},specH:"For your car",specP:"Notes that apply to your car. They are true for most cars of this brand and model, but not every year and engine. Always check your handbook.",offH:"This may not apply to your car",offP:"The general guide is below in case your car is different.",specMore:"Tell us your fuel and gearbox for more exact guides.",enginePh:"e.g. 1.6 diesel",cont:"Continue",skip:"Skip",change:"Change car",
areasH:"What needs fixing?",tapCar:"Tap a part of the car",jobs:"jobs",jobsIn:"Repairs",results:"Results for",
empty:"No repairs match that search. Try “bulb”, “filter” or “battery”.",
diff:"Difficulty",time:"Time",need:"You will need",whereH:"Where is it?",looks:"What it looks like",toolsH:"The tools explained",safety:"Safety",steps:"Step by step",tip:"Tip",
shop:"<strong>Workshop recommended.</strong> This job needs special tools or experience. Watch the video to understand it, but let a workshop do it unless you are experienced.",
pickModel:"Choose your model and year to get videos for your exact car.",yt:"Watch it on YouTube",ytAlt:"Opens YouTube with videos for {car}. Pick one that shows your exact car.",
sheetDisc:"Before you start, make sure the video shows the same model, year and engine as your car. Videos are made by other people and may contain mistakes. You do this work at your own risk, and if you are unsure or new to cars, take your car to a workshop.",
beforeH:"Before you start",beforeL:["Park on flat ground, handbrake on, engine off and cool.","Never get under a car held up only by a jack. Use axle stands.","Brakes, steering and tyres keep you alive. If you are unsure after a repair, have a workshop check it before you drive.","Wear gloves and eye protection, and recycle old oil and batteries.","Never touch airbags. They can go off and cause serious injury.","Electric and hybrid cars have high-voltage parts, often with orange cables. Do not touch them."],
disc:"<strong>Disclaimer:</strong> All information in this app and in the linked videos is general guidance only, and all work you carry out on your car is done entirely at your own risk. The videos are made by other people, not by this app. We cannot guarantee that the information or videos are correct, complete or suitable for your car, and we accept no responsibility for errors, injury, damage or costs that may result. Before you start any work, it is your responsibility to make sure the video and the parts match your car's exact brand, model, year and engine. If you are unsure, inexperienced or new to cars, always take your car to a workshop or qualified mechanic.",
about:"About",privacy:"Privacy policy",terms:"Terms and disclaimer",photo:"Photo",paint:"Colour",
LV:["","Easy","Medium","Hard","Workshop"],
body:{h:"Hatchback",d:"Saloon",e:"Estate",s:"SUV",v:"Van",p:"Pickup",c:"Coupé",m:"People carrier"}},
sv:{home:"Hem",back:"Tillbaka",tagline:"Laga din egen bil, steg för steg.",sub:"Välj din bil, tryck på det som är trasigt och följ guiden eller titta på en video.",
search:"Sök bland alla reparationer, t.ex. bromsbelägg",brandH:"Välj ditt bilmärke",models:"modeller",continueH:"Fortsätt med din bil",
risk:"<strong>Alla reparationer görs på egen risk.</strong> Appen ger allmänna råd och kan inte se din bil. Om du är osäker eller ovan vid bilar, lämna bilen till en verkstad.",
modelH:"Välj din modell",yearH:"Vilken årsmodell och motor?",yearP:"Det hjälper oss att hitta videor för exakt din bil.",older:"Äldre än 1990? Skriv året under motor.",
engine:"Motor eller detaljer (valfritt)",fuelH:"Drivmedel",gearH:"Växellåda",FUEL:{petrol:"Bensin",diesel:"Diesel",hybrid:"Hybrid",ev:"El"},GEAR:{manual:"Manuell",auto:"Automat"},specH:"För din bil",specP:"Tips som gäller din bil. De stämmer för de flesta bilar av det här märket och modellen, men inte alla årsmodeller och motorer. Kontrollera alltid instruktionsboken.",offH:"Det här gäller kanske inte din bil",offP:"Den allmänna guiden finns nedan om din bil skulle vara annorlunda.",specMore:"Ange drivmedel och växellåda för mer exakta guider.",enginePh:"t.ex. 1.6 diesel",cont:"Fortsätt",skip:"Hoppa över",change:"Byt bil",
areasH:"Vad behöver lagas?",tapCar:"Tryck på en del av bilen",jobs:"jobb",jobsIn:"Reparationer",results:"Resultat för",
empty:"Inga reparationer matchar sökningen. Prova ”lampa”, ”filter” eller ”batteri”.",
diff:"Svårighet",time:"Tid",need:"Du behöver",whereH:"Var sitter den?",looks:"Så här ser den ut",toolsH:"Verktygen förklarade",safety:"Säkerhet",steps:"Steg för steg",tip:"Tips",
shop:"<strong>Verkstad rekommenderas.</strong> Det här jobbet kräver specialverktyg eller erfarenhet. Titta gärna på videon för att förstå det, men låt en verkstad göra jobbet om du inte är van.",
pickModel:"Välj modell och årsmodell för att få videor för exakt din bil.",yt:"Titta på YouTube",ytAlt:"Öppnar YouTube med videor för {car}. Välj en som visar exakt din bil.",
sheetDisc:"Innan du börjar, kontrollera att videon visar samma modell, årsmodell och motor som din bil. Videor är gjorda av andra och kan innehålla fel. Du gör arbetet på egen risk, och om du är osäker eller ovan vid bilar, lämna bilen till en verkstad.",
beforeH:"Innan du börjar",beforeL:["Parkera på plan mark med handbromsen åtdragen och motorn avstängd och sval.","Gå aldrig under en bil som bara står på domkraften. Använd pallbockar.","Bromsar, styrning och däck håller dig vid liv. Om du är osäker efter en reparation, låt en verkstad kontrollera innan du kör.","Använd handskar och skyddsglasögon, och lämna gammal olja och gamla batterier till återvinning.","Rör aldrig krockkuddar. De kan utlösas och orsaka allvarliga skador.","El- och hybridbilar har delar med hög spänning, ofta med orange kablar. Rör dem inte."],
disc:"<strong>Ansvarsfriskrivning:</strong> All information i den här appen och i de länkade videorna är endast allmän vägledning, och allt arbete du utför på din bil sker helt på egen risk. Videorna är gjorda av andra personer, inte av den här appen. Vi kan inte garantera att informationen eller videorna är korrekta, fullständiga eller passar din bil, och vi tar inget ansvar för fel, skador eller kostnader som kan uppstå. Innan du börjar ett arbete är det ditt ansvar att kontrollera att videon och delarna stämmer med din bils exakta märke, modell, årsmodell och motor. Om du är osäker, oerfaren eller ovan vid bilar, lämna alltid bilen till en verkstad eller en kvalificerad mekaniker.",
about:"Om appen",privacy:"Integritetspolicy",terms:"Villkor och ansvarsfriskrivning",photo:"Foto",paint:"Färg",
LV:["","Lätt","Medel","Svår","Verkstad"],
body:{h:"Halvkombi",d:"Sedan",e:"Kombi",s:"SUV",v:"Skåpbil",p:"Pickup",c:"Coupé",m:"Familjebil (MPV)"}}};
/* Language packs (lang/<code>.js) are loaded only when that language is chosen. */
const LPV=1;
function packReady(l){const P=LP[l];if(!P||P.done)return;P.done=1;
 if(P.ui)I18N[l]=P.ui;
 if(P.where&&typeof WHERE!=="undefined")for(const k in P.where)if(WHERE[k])P.t[WHERE[k][1]]=P.where[k];
 const tm=P.time||{};const tT=t=>String(t||"").replace(/ to /g," "+(tm.to||"to")+" ").replace(/\bdays\b/g,tm.days||"days").replace(/\bh\b/g,tm.h||"h").replace(/\bmin\b/g,tm.min||"min").replace(/per side/g,tm.side||"per side").replace(/per pair/g,tm.pair||"per pair");
 PARTS.forEach(p=>{const a=P.parts[p.en.n];const d=typeof DET!=="undefined"&&DET[p.en.n];
  if(d&&P.det&&P.det[p.en.n])d[l]=P.det[p.en.n];
  p[l]=a?{n:a[0],tools:a[1],tip:a[2],s:a[3],t:tT(p.en.t),steps:d&&d[l]?d[l].split("|"):p.en.steps}:p.en});
 CATS.forEach(c=>{c[l]=(P.cats&&P.cats[c.id])||c.en});
}
function needPack(l,cb){
 if(l==="sv"||l==="en"||LP[l]){packReady(l);return cb()}
 const s=document.createElement("script");s.src="lang/"+l+".js?v="+LPV;
 s.onload=()=>{packReady(l);cb()};s.onerror=()=>cb();document.head.appendChild(s);
}
const langSel=()=>`<label class="lsel">${ic("globe")}<select class="lgs" aria-label="Language / Språk">${LANGS.map(l=>`<option value="${l}" lang="${l}"${l===LANG?" selected":""}>${LNAME[l]}</option>`).join("")}</select></label>`;
function setLang(l){if(!LANGS.includes(l))return;LANG=l;try{localStorage.setItem("fixcar.lang",LANG)}catch(x){}needPack(l,()=>{show();document.dispatchEvent(new Event("fmc-lang"))})}
document.addEventListener("change",e=>{if(e.target.classList&&e.target.classList.contains("lgs"))setLang(e.target.value)});
const T=k=>I18N[LANG]&&I18N[LANG][k]!==undefined?I18N[LANG][k]:I18N.en[k];
const applyData=()=>{FMC_LANG=LANG;PARTS.forEach(p=>Object.assign(p,p[LANG]||p.en));CATS.forEach(c=>c.n=c[LANG]||c.en);document.documentElement.lang=LANG;document.documentElement.dir=LP[LANG]&&LP[LANG].rtl?"rtl":"ltr"};

/* ---------- generations (e.g. BMW 3 Series E46) ---------- */
const gensOf=(b,m)=>(typeof GENS!=="undefined"&&GENS[b]&&GENS[b][m])||[];
const genEnd=g=>g[2]||YEAR_MAX;
const genYears=g=>g?Array.from({length:genEnd(g)-g[1]+1},(_,i)=>String(genEnd(g)-i)):YEARS;
const genLabel=g=>`${g[0]} · ${g[1]}–${g[2]||""}`;
/* ---------- state ---------- */
let st={brand:"",mod:"",gen:"",year:"",model:"",fuel:"",gear:"",cat:"brakes",job:-1,q:"",paint:""};
try{const s=JSON.parse(localStorage.getItem("fixcar")||"{}");
 if(BRANDS.includes(s.brand))st.brand=s.brand;
 if(st.brand&&typeof s.mod==="string"&&MODELS[st.brand].split(",").includes(s.mod))st.mod=s.mod;
 if(st.mod&&typeof s.gen==="string"&&gensOf(st.brand,st.mod).some(g=>g[0]===s.gen))st.gen=s.gen;
 if(/^(19[5-9]\d|20\d\d)$/.test(s.year||""))st.year=s.year;
 if(typeof s.model==="string")st.model=s.model.slice(0,60);
 if(["petrol","diesel","hybrid","ev"].includes(s.fuel))st.fuel=s.fuel;
 if(["manual","auto"].includes(s.gear))st.gear=s.gear;
 if(CATS.some(c=>c.id===s.cat))st.cat=s.cat;
 if(typeof s.paint==="string"&&/^(#[0-9a-f]{6})?$/.test(s.paint))st.paint=s.paint}catch(e){}
const save=()=>{try{localStorage.setItem("fixcar",JSON.stringify({brand:st.brand,mod:st.mod,gen:st.gen,year:st.year,model:st.model,fuel:st.fuel,gear:st.gear,cat:st.cat,paint:st.paint}))}catch(e){}};
const carName=()=>[st.brand,st.mod,st.gen,st.year,st.model.trim()].filter(Boolean).join(" ");
const carObj=()=>({brand:st.brand,mod:st.mod,gen:st.gen,year:st.year||String((genObj()||[])[1]||""),eng:st.model,fuel:st.fuel,gear:st.gear});
const genObj=()=>gensOf(st.brand,st.mod).find(g=>g[0]===st.gen);
const fuelOf=()=>typeof CARSPEC!=="undefined"&&st.brand?CARSPEC.profile(carObj()).fuel:st.fuel;
const FUELQ={diesel:"diesel",hybrid:"hybrid",ev:"electric"};
const yt=p=>{const n=carName(),f=FUELQ[fuelOf()];return "https://www.youtube.com/results?search_query="+encodeURIComponent(n+(f&&!n.toLowerCase().includes(f)?" "+f:"")+" "+p.q)};

/* ---------- photos (free-licensed, from Wikimedia Commons) ---------- */
let PHOTOS={};
fetch("photos/index.json").then(r=>r.ok?r.json():{}).then(d=>{PHOTOS={};for(const k in d||{})if(d[k]&&d[k].f)PHOTOS[k]=d[k];show()}).catch(()=>{});
const photo=(b,m)=>PHOTOS[b+"|"+m];
let PARTPH={};
fetch("parts/index.json").then(r=>r.ok?r.json():{}).then(d=>{PARTPH=d||{};if(route()==="job")show()}).catch(()=>{});
function realPhoto(p){
 const x=PARTPH[p.en.n];if(!x||!x.f)return "";const sv=LANG==="sv";
 return `<h4>${L3("What it looks like in real life","Så ser den ut i verkligheten")}</h4><figure class="rph"><img src="parts/${esc(x.f)}" alt="${esc(p.n)}" loading="lazy" decoding="async"><figcaption>${L3("Photo","Foto")}: <a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.a||"Wikimedia Commons")}</a>, ${esc(x.l)}. ${L3("Example photo, the part on your car may look a little different.","Exempelbild, delen på din bil kan se lite annorlunda ut.")}</figcaption></figure>`;
}
const BPIC={Toyota:"Corolla",Volkswagen:"Golf",Volvo:"XC60",Ford:"Focus",Honda:"Civic",BMW:"3 Series","Mercedes-Benz":"C-Class",Audi:"A4",Kia:"Sportage",Hyundai:"Tucson",Nissan:"Qashqai",Skoda:"Octavia",Peugeot:"208",Renault:"Clio",Mazda:"CX-5",Opel:"Astra",Tesla:"Model 3",Chevrolet:"Camaro",Jeep:"Wrangler",Dodge:"Challenger",Chrysler:"300C",Cadillac:"Escalade",Lancia:"Ypsilon",Seat:"Ibiza",Cupra:"Formentor",Fiat:"500",Saab:"9-3",RAM:"1500",GMC:"Sierra",Lincoln:"Navigator",Buick:"Enclave",Pontiac:"Firebird",Hummer:"H2"};
const brandPic=b=>photo(b,BPIC[b])||MODELS[b].split(",").map(m=>photo(b,m)).find(Boolean);

/* ---------- car drawing ---------- */
const shade=(h,a)=>{const n=parseInt(h.slice(1),16);const f=v=>Math.max(0,Math.min(255,Math.round(a<0?v*(1+a):v+(255-v)*a)));return "#"+[n>>16,n>>8&255,n&255].map(v=>f(v).toString(16).padStart(2,"0")).join("")};
const typeOf=(m,b=st.brand)=>TYPE[b+"|"+m]||TYPE[m]||"h";
let gid=0;
function carSVG(type,col,hot){
 const B=BODY[type],id="g"+(++gid);
 const [gx,gy]=B.g.slice(1).split(" ").map(Number);
 const path=B.t+" L766 312 L668 312 L668 300 A68 68 0 0 0 532 300 L532 312 L268 312 L268 300 A68 68 0 0 0 132 300 L132 312 L48 312 Q40 310 40 300 Z";
 const wheel=x=>`<circle cx="${x}" cy="300" r="57" fill="#16181b"/><circle cx="${x}" cy="300" r="48" fill="none" stroke="#2a2d32" stroke-width="5"/><circle cx="${x}" cy="300" r="37" fill="url(#${id}r)"/>`+[0,72,144,216,288].map(a=>`<rect x="${x-4}" y="266" width="8" height="30" rx="3" fill="#7b838c" transform="rotate(${a} ${x} 300)"/>`).join("")+`<circle cx="${x}" cy="300" r="10" fill="#4b5158"/>`;
 let h=`<defs><linearGradient id="${id}p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(col,.35)}"/><stop offset=".45" stop-color="${col}"/><stop offset="1" stop-color="${shade(col,-.45)}"/></linearGradient>
 <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe0ea"/><stop offset=".5" stop-color="#7f97a6"/><stop offset="1" stop-color="#2f3e48"/></linearGradient>
 <radialGradient id="${id}r" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#eef1f3"/><stop offset="1" stop-color="#8d959d"/></radialGradient>
 <clipPath id="${id}b"><path d="${path}"/></clipPath><clipPath id="${id}c"><path d="${B.g}"/></clipPath></defs>
 <ellipse cx="400" cy="352" rx="370" ry="16" fill="#000" opacity=".18"/>${wheel(200)}${wheel(600)}
 <path d="${path}" fill="url(#${id}p)" stroke="${shade(col,-.5)}" stroke-width="1.5"/>
 <g clip-path="url(#${id}b)">${B.d.map(x=>`<line x1="${x}" y1="${gy-4}" x2="${x+(x>500?6:-6)}" y2="312" stroke="${shade(col,-.55)}" stroke-width="2"/>`).join("")}
 <rect x="0" y="292" width="800" height="22" fill="${shade(col,-.6)}" opacity=".55"/><path d="M40 ${gy+8} L770 ${gy+4}" stroke="#fff" stroke-opacity=".35" stroke-width="3"/></g>
 <path d="${B.g}" fill="url(#${id}g)"/>
 <g clip-path="url(#${id}c)">${B.p.map(x=>`<rect x="${x-6}" y="40" width="12" height="200" fill="${shade(col,-.55)}"/>`).join("")}<path d="M${gx+40} ${gy} L${gx+120} 60" stroke="#fff" stroke-opacity=".35" stroke-width="16"/></g>
 <path d="M${gx+10} ${gy-2} l20 -16 l16 2 l0 14 Z" fill="${shade(col,-.3)}"/>
 <path d="M44 ${B.hy+10} Q50 ${B.hy-2} 102 ${B.hy-6} L106 ${B.hy+6} Q72 ${B.hy+16} 46 ${B.hy+18} Z" fill="#fff4cf" stroke="#8a8f96"/>
 <rect x="34" y="${B.hy+26}" width="26" height="30" rx="6" fill="#26292d"/>
 <rect x="746" y="${B.ty}" width="18" height="${type==="v"?70:26}" rx="5" fill="#d3312a"/>`;
 if(hot)h+=CATS.map((c,i)=>`<g class="hot" data-cat="${c.id}" tabindex="0" role="button" aria-label="${esc(c.n)}"><circle class="hit" cx="${c.x}" cy="${c.y}" r="30" fill="transparent"/><circle class="ring" cx="${c.x}" cy="${c.y}" r="16"/><circle class="d" cx="${c.x}" cy="${c.y}" r="16"/><text x="${c.x}" y="${c.y}">${i+1}</text></g>`).join("");
 return `<svg viewBox="0 0 800 380" role="img" aria-label="${esc(carName())}">${h}</svg>`;
}
const paintOf=()=>st.paint||PAINT[st.brand]||"#7d8fa1";

/* ---------- icons ---------- */
const I={
pin:'<path d="M12 21s-6-6.2-6-11a6 6 0 0 1 12 0c0 4.8-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',back:'<path d="M15 5l-7 7 7 7"/>',home:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>',chev:'<path d="M9 5l7 7-7 7"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',play:'<path d="M8 5v14l11-7z" fill="currentColor"/>',
brakes:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/><path d="M5 7a9 9 0 0 1 5-3"/>',elec:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',lights:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
wipers:'<path d="M4 18a10 10 0 0 1 16 0"/><path d="M12 18L7 8"/>',fluids:'<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',engine:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
cooling:'<path d="M12 3v12"/><circle cx="12" cy="17" r="3"/><path d="M9 14V5a3 3 0 0 1 6 0v9"/>',hvac:'<circle cx="12" cy="12" r="2"/><path d="M12 10c0-4 1-7 4-7s3 4-2 6M14 12c4 0 7 1 7 4s-4 3-6-2M12 14c0 4-1 7-4 7s-3-4 2-6M10 12c-4 0-7-1-7-4s4-3 6 2"/>',
susp:'<path d="M8 3h8M8 21h8M9 6l6 2-6 2 6 2-6 2 6 2-6 2"/>',clutch:'<circle cx="7" cy="5" r="2"/><circle cx="12" cy="5" r="2"/><circle cx="17" cy="5" r="2"/><path d="M7 7v12M12 7v12M17 7v5H7"/>',
fuel:'<path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h14M7 8h6"/><path d="M15 10h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V8l-3-3"/>',exhaust:'<path d="M2 14h12v4H2z"/><path d="M14 15h3"/><circle cx="19" cy="10" r="2"/><circle cx="21" cy="5" r="1.5"/>',
wheels:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v5M12 16v5M3 12h5M16 12h5"/>',body:'<path d="M4 4h10l6 6v10H4z"/><path d="M4 10h16M13 14h3"/>'};
const ic=(n,c="")=>`<svg class="ic ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]||""}</svg>`;
const lvl=l=>`<span class="lvl l${l}" aria-hidden="true">${[1,2,3,4].map(i=>`<i class="${i<=l?"f":""}"></i>`).join("")}</span>`;

/* ---------- navigation ---------- */
const ROUTES=["home","models","year","car","jobs","job","search"];
let depth=0;
const route=()=>{const h=location.hash.slice(1);return ROUTES.includes(h)?h:"home"};
const go=r=>{depth++;if(location.hash==="#"+r)show();else location.hash=r};
const parent={models:"home",year:"models",car:"year",jobs:"car",job:"jobs",search:"home"};
const goBack=()=>{if(depth>0){depth--;history.back()}else{const p=parent[route()]||"home";history.replaceState(null,"","#"+p);show()}};
const goHome=()=>{depth=0;history.replaceState(null,"","#home");show()};
window.addEventListener("hashchange",()=>show());

/* ---------- screens ---------- */
const footLinks=()=>`<nav class="links"><a href="about.html">${T("about")}</a><a href="privacy.html">${T("privacy")}</a><a href="terms.html">${T("terms")}</a></nav>`;
const photoBlock=(b,m,big)=>{const p=m&&photo(b,m);
 if(p)return `<figure class="ph${big?" big":""}"><img src="${esc(p.f)}" alt="${esc(b+" "+m)}" loading="lazy" decoding="async"><figcaption>${T("photo")}: <a href="${esc(p.u)}" target="_blank" rel="noopener">${esc(p.a||"Wikimedia Commons")}</a>, ${esc(p.l)}</figcaption></figure>`;
 return `<div class="draw${big?" big":""}">${carSVG(typeOf(m),PAINT[b]||"#7d8fa1",false)}</div>`};

function vHome(){
 const cont=st.brand&&st.mod?`<button class="cont" data-go="car"><span class="cimg">${photoBlock(st.brand,st.mod,false)}</span><span><small>${T("continueH")}</small><b>${esc(carName())}</b></span>${ic("chev","chev")}</button>`:"";
 return `<section class="hero">${langSel()}<div class="hin">
 <div class="hrow"><img class="logo" src="icon-192.png?v=12" alt="" width="64" height="64"><div><h1>Fix My Car</h1><p class="tag">${T("tagline")}</p></div></div>
 <p class="sub">${T("sub")}</p>
 <form class="sbox" id="sform" role="search">${ic("search")}<input id="q" type="search" placeholder="${esc(T("search"))}" aria-label="${esc(T("search"))}" value="${esc(st.q)}" autocomplete="off"></form>
 </div></section>
 <div class="wrap">${cont}
 ${MODS.map(m=>m.home?m.home():"").join("")}
 <h2 class="h2">${T("brandH")}</h2>
 <div class="brands">${BRANDS.map(b=>`<button class="brand${brandPic(b)?" hasimg":""}" data-brand="${esc(b)}" style="--bc:${PAINT[b]}">${brandPic(b)?`<span class="bimg"><img src="${esc(brandPic(b).f)}" alt="" loading="lazy" decoding="async"></span>`:`<span class="bdot"></span>`}<b>${esc(b)}</b><small>${MODELS[b].split(",").length} ${T("models")}</small></button>`).join("")}</div>
 <div class="risk">${T("risk")}</div>
 <h2 class="h2">${T("beforeH")}</h2><ul class="before">${T("beforeL").map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
 <p class="disc">${T("disc")}</p>${footLinks()}<p class="ver">Version 21 (test)</p></div>`;
}
function vModels(){
 const list=MODELS[st.brand].split(",").sort((a,b)=>a.localeCompare(b,"sv",{numeric:true}));
 return `<div class="wrap"><h1 class="h1">${esc(st.brand)}</h1><p class="lead">${T("modelH")}</p>
 <div class="models">${list.map(m=>`<button class="model${m===st.mod?" on":""}" data-mod="${esc(m)}">${photoBlock(st.brand,m,false)}<span class="mn"><b>${esc(m)}</b><small>${T("body")[typeOf(m)]}${gensOf(st.brand,m).length>1?` · ${gensOf(st.brand,m).length} ${L3("generations","generationer")}`:""}</small></span></button>`).join("")}</div></div>`;
}
function chips(){
 const auto=typeof CARSPEC!=="undefined"&&CARSPEC.isEV(st.brand,st.mod)&&!st.fuel?"ev":"";
 const f=Object.entries(T("FUEL")).map(([k,v])=>`<button class="chip${(st.fuel||auto)===k?" on":""}" data-fuel="${k}">${v}</button>`).join("");
 const g=Object.entries(T("GEAR")).map(([k,v])=>`<button class="chip${st.gear===k?" on":""}" data-gear="${k}">${v}</button>`).join("");
 return `<div class="chipg"><span>${T("fuelH")}</span><div class="chips">${f}</div></div><div class="chipg"><span>${T("gearH")}</span><div class="chips">${g}</div></div>`;
}
function vYear(){
 return `<div class="wrap"><div class="yhead">${photoBlock(st.brand,st.mod,false)}<div><h1 class="h1">${esc(st.brand+" "+st.mod)}</h1><p class="lead">${T("yearH")}</p></div></div>
 <p class="muted">${T("yearP")}</p>
 ${gensOf(st.brand,st.mod).length?`<h2 class="h2 sm">${L3("Which generation?","Vilken generation?")}</h2><p class="muted">${L3("The generation is often in your registration papers or handbook. Pick the year if you are not sure.","Generationen står ofta i registreringsbeviset eller i instruktionsboken. Välj året om du inte vet.")}</p>
 <div class="gens">${gensOf(st.brand,st.mod).map(g=>`<button class="chip gen${g[0]===st.gen?" on":""}" data-gen="${esc(g[0])}">${esc(genLabel(g))}</button>`).join("")}</div>
 <h2 class="h2 sm">${L3("Year","Årsmodell")}</h2>`:""}
 <div class="years">${genYears(genObj()).map(y=>`<button class="yr${y===st.year?" on":""}" data-year="${y}">${y}</button>`).join("")}</div>
 ${genObj()&&genObj()[1]>=1990||!genObj()?`<p class="muted">${T("older")}</p>`:""}
 ${chips()}
 <label class="fld"><span>${T("engine")}</span><input id="eng" value="${esc(st.model)}" placeholder="${esc(T("enginePh"))}" autocomplete="off" maxlength="60"></label>
 <div class="sticky"><button class="btn" data-go="car">${st.year?T("cont"):T("skip")} ${ic("chev")}</button></div></div>`;
}
function vCar(){
 const sw=["",'#e8ebee','#1c1e21','#a9b0b7','#b3202a','#1f4e8c','#2f6b45'];
 return `<div class="wrap"><div class="carhead">${photoBlock(st.brand,st.mod,true)}
 <div class="ctext"><h1 class="h1">${esc(carName()||st.brand)}</h1><p class="lead">${st.mod?T("body")[typeOf(st.mod)]:""}</p><button class="link" data-go="models">${T("change")}</button></div></div>
 <h2 class="h2">${T("areasH")}</h2>
 <div class="areas">${CATS.map((c,i)=>`<button class="area" data-cat="${c.id}">${ic(c.id,"aic")}<b>${esc(c.n)}</b><small>${PARTS.filter(p=>p.c===c.id).length} ${T("jobs")}</small></button>`).join("")}</div>
 <h2 class="h2">${T("tapCar")}</h2>
 <div class="diagram">${carSVG(typeOf(st.mod),paintOf(),true)}</div>
 <div class="paints" aria-label="${T("paint")}">${sw.map(v=>`<button class="sw${(st.paint||"")===v?" on":""}" data-paint="${v}" style="background:${v||PAINT[st.brand]}" aria-label="${T("paint")} ${v||st.brand}"></button>`).join("")}</div>
 ${typeof BAYZ!=="undefined"?`<h2 class="h2">${bayT("h")}</h2><div class="card">${(c=>bayMap([],"",-1,c.hide,c.extra,bayT("h")))(bayCar())}</div>`:""}
 <div class="risk">${T("risk")}</div></div>`;
}
const jobCard=(p,showCat)=>`<button class="job" data-job="${PARTS.indexOf(p)}"><span class="jt"><b>${esc(p.n)}</b><span class="meta">${lvl(p.l)} ${T("LV")[p.l]} · ${esc(p.t)}${showCat?` · ${esc(CATS.find(c=>c.id===p.c).n)}`:""}</span></span>${ic("chev","chev")}</button>`;
function vJobs(){
 const c=CATS.find(x=>x.id===st.cat);const list=PARTS.filter(p=>p.c===st.cat);
 return `<div class="wrap"><div class="jhead">${ic(c.id,"big")}<div><h1 class="h1">${esc(c.n)}</h1><p class="lead">${esc(carName())}</p></div></div>
 <div class="jobs">${list.map(p=>jobCard(p,false)).join("")}</div></div>`;
}
function vSearch(){
 const q=st.q.trim().toLowerCase();const list=q?PARTS.filter(p=>matches(p,q)):[];
 return `<div class="wrap"><form class="sbox inl" id="sform" role="search">${ic("search")}<input id="q" type="search" placeholder="${esc(T("search"))}" aria-label="${esc(T("search"))}" value="${esc(st.q)}" autocomplete="off"></form>
 <h1 class="h1 small">${T("results")} “${esc(st.q)}”</h1>
 <div class="jobs" id="sres">${list.length?list.map(p=>jobCard(p,true)).join(""):`<p class="muted">${T("empty")}</p>`}</div></div>`;
}
function whereSVG(k){
 const s=SPOTS[k];if(!s)return "";
 const svg=carSVG(typeOf(st.mod),paintOf(),false).replace("</svg>",`<g class="spot"><circle class="ring" cx="${s[0]}" cy="${s[1]}" r="26"/><circle class="ring r2" cx="${s[0]}" cy="${s[1]}" r="26"/><circle class="d" cx="${s[0]}" cy="${s[1]}" r="22"/><circle class="c" cx="${s[0]}" cy="${s[1]}" r="7"/></g></svg>`);
 return svg;
}
/* ---------- engine bay map ---------- */
const BAYT={en:{h:"Under the bonnet",tap:"Tap a dot to see which parts sit there.",here:"Parts here",none:"No jobs for your car here."},
 sv:{h:"Under motorhuven",tap:"Tryck på en prick för att se vilka delar som sitter där.",here:"Delar här",none:"Inga jobb för din bil här."}};
const bayT=k=>L3(BAYT.en[k],BAYT.sv[k]);
function bayCar(){const sv=LANG==="sv";return typeof CARSPEC!=="undefined"&&st.brand?CARSPEC.scene("",carObj(),"bay",[],sv):{hide:[],extra:[]}}
function bayJobs(z){
 const out=[];
 PARTS.forEach((p,i)=>{const k=typeof SKJ!=="undefined"&&SKJ[p.en.n];if(!k||k[0]!=="bay"||!k[1].some(id=>z[3].includes(id)))return;
  if(typeof CARSPEC!=="undefined"&&st.brand){const c=CARSPEC.scene(p.en.n,carObj(),k[0],k[1],LANG==="sv");if(c.key!=="bay")return;if(CARSPEC.notes(p.en.n,carObj()).off)return}
  out.push(i)});
 return out;
}
function bayZonesFor(){const h=new Set(bayCar().hide);return BAYZ.filter(z=>z[3].some(id=>!h.has(id))&&bayJobs(z).length)}
function bayList(id,cur){
 const z=BAYZ.find(x=>x[0]===id);if(!z)return `<p class="muted">${bayT("tap")}</p>`;
 const js=bayJobs(z);const sv=LANG==="sv";
 return `<h4>${esc(L3(z[4],z[5]))}</h4>`+(js.length?`<div class="bzl">${js.map(i=>`<button class="bzj${i===cur?" on":""}" data-job="${i}">${esc(PARTS[i].n)}${ic("chev","chev")}</button>`).join("")}</div>`:`<p class="muted">${bayT("none")}</p>`);
}
function bayMap(hl,act,cur,hide,extra,label){
 const sv=LANG==="sv";const zs=bayZonesFor();
 const dots=zs.map(z=>bayDot(z,BAYZ.indexOf(z),z[0]===act,L3(z[4],z[5]))).join("");
 return `<div class="baymap" data-cur="${cur}"><div class="skw">${sceneSVG("bay",hl,label,hide,extra,dots)}</div><p class="skcap">${esc(L3(SC.bay.lab[0],SC.bay.lab[1]))} ${bayT("tap")}</p><div class="bzout">${cur>=0?"":bayList(act,cur)}</div></div>`;
}
function whereBlock(p){
 const w=WHERE[p.en.n];if(!w)return "";const s=SPOTS[w[0]];const sv=LANG==="sv";
 const k=typeof SKJ!=="undefined"&&SKJ[p.en.n];
 const c=k&&typeof CARSPEC!=="undefined"&&st.brand?CARSPEC.scene(p.en.n,carObj(),k[0],k[1],sv):(k?{key:k[0],hl:k[1],hide:[],extra:[],pill:null,cap:null}:null);
 const pill=c&&c.pill?c.pill:(L3(s[2],s[3]));
 const bz=c&&c.key==="bay"&&typeof BAYZ!=="undefined"?(BAYZ.find(z=>c.hl.some(id=>z[3].includes(id)))||[""])[0]:"";
 const pic=c&&c.key==="bay"&&typeof BAYZ!=="undefined"?bayMap(c.hl,bz,PARTS.indexOf(p),c.hide,c.extra,p.n)+`<p class="skcap">${L3("The part is marked in yellow.","Delen är markerad med gult.")}</p>`:c?`<div class="skw">${sceneSVG(c.key,c.hl,p.n,c.hide,c.extra)}</div><p class="skcap">${esc(c.cap||(L3(SC[c.key].lab[0],SC[c.key].lab[1])))} ${L3("The part is marked in yellow.","Delen är markerad med gult.")}</p>`:`<div class="diagram">${whereSVG(w[0])}</div>`;
 const part=k&&PK[k[2]]?`<div class="lk"><div class="lkp">${partSVG(k[2],p.n)}</div><p>${esc(L3(w[1],w[2]))}</p></div>`:`<p>${esc(L3(w[1],w[2]))}</p>`;
 return `<div class="card where"><h3>${T("whereH")}</h3><p class="pill">${ic("pin")}${esc(pill)}</p>${pic}<h4>${T("looks")}</h4>${part}${realPhoto(p)}<p class="muted small">${L3("Simplified sketches. Your car may look different, so always compare with a video for your exact model.","Förenklade skisser. Din bil kan se annorlunda ut, så jämför alltid med videon för just din modell.")}</p></div>`;
}
function toolsBlock(p){
 const sv=LANG==="sv",txt=(p.en.tools+" "+p.sv.tools).toLowerCase();
 const hit=TOOLS.filter(t=>txt.includes(t[0])||txt.includes(t[1]));
 return hit.length?`<details class="card tools"><summary>${T("toolsH")}</summary><ul>${hit.map(t=>`<li>${esc(L3(t[2],t[3]))}</li>`).join("")}</ul></details>`:"";
}
function stepsOf(p){const d=typeof DET!=="undefined"&&DET[p.en.n];return d?(d[LANG]||d.en).split("|"):p.steps}
function specBlock(p){
 if(typeof CARSPEC==="undefined"||!st.brand)return{top:"",mid:""};
 const r=CARSPEC.notes(p.en.n,carObj()),sv=LANG==="sv"||LANG==="en"?LANG:"tr";
 const top=r.off?`<div class="off"><strong>${T("offH")}</strong><p>${esc((r.off[sv]||r.off.en))}</p><p class="small">${T("offP")}</p></div>`:"";
 const more=!r.p.fuel||(!r.p.gear&&p.c==="clutch")?`<button class="link" data-go="year">${T("specMore")}</button>`:"";
 const mid=r.list.length||more?`<div class="card spec"><h3>${ic("pin")} ${T("specH")}: ${esc(carName())}</h3>${r.list.length?`<ul>${r.list.map(n=>`<li>${esc(n[sv]||n.en)}</li>`).join("")}</ul><p class="muted small">${T("specP")}</p>`:""}${more}</div>`:"";
 return{top,mid};
}
function vJob(){
 const p=PARTS[st.job];if(!p)return vHome();const sp=specBlock(p);
 return `<div class="wrap jobv"><p class="lead">${esc(carName()||"")}</p><h1 class="h1">${esc(p.n)}</h1>
 <div class="facts"><div><small>${T("diff")}</small><b>${lvl(p.l)} ${T("LV")[p.l]}</b></div><div><small>${T("time")}</small><b>${esc(p.t)}</b></div></div>
 ${sp.top}
 ${p.l===4?`<div class="warn">${T("shop")}</div>`:""}
 ${p.s?`<div class="warn"><strong>${T("safety")}:</strong> ${esc(p.s)}</div>`:""}
 ${whereBlock(p)}
 <div class="card"><h3>${T("need")}</h3><p>${esc(p.tools)}</p></div>${toolsBlock(p)}
 ${sp.mid}
 <h2 class="h2">${T("steps")}</h2><ol class="steps">${stepsOf(p).map(x=>{const[m,h]=x.split("~");return `<li><span class="sm">${esc(m)}</span>${h?`<span class="hint">${esc(h)}</span>`:""}</li>`}).join("")}</ol>
 ${p.tip?`<div class="tipb"><strong>${T("tip")}:</strong> ${esc(p.tip)}</div>`:""}
 ${st.mod&&(st.year||st.gen||/\b19[0-8]\d\b/.test(st.model))?"":`<div class="note">${T("pickModel")}</div>`}
 <a class="btn yt" href="${yt(p)}" target="_blank" rel="noopener">${ic("play")} ${T("yt")}</a>
 <p class="muted c">${T("ytAlt").replace("{car}",esc(carName()))}</p>
 <p class="disc">${T("sheetDisc")}</p></div>`;
}
const VIEWS={home:vHome,models:vModels,year:vYear,car:vCar,jobs:vJobs,job:vJob,search:vSearch};
const TITLES={home:()=>"",models:()=>st.brand,year:()=>st.mod,car:()=>carName(),jobs:()=>(CATS.find(c=>c.id===st.cat)||{}).n,job:()=>(PARTS[st.job]||{}).n,search:()=>T("results")};
/* ---------- add-on modules (diag.js and others) register screens in window.FMCX ---------- */
const MODS=(window.FMCX||[]);
window.FMC={go,show:()=>show(),back:()=>goBack(),esc,ic,lvl,T,L3:(en,sv)=>L3(en,sv),lang:()=>LANG,st,save,carName,carObj,PARTS,CATS,openJob:i=>{st.job=+i;go("job")},route:()=>route()};
MODS.forEach(m=>{for(const r in m.routes||{}){const x=m.routes[r];ROUTES.push(r);VIEWS[r]=x.view;TITLES[r]=x.title||(()=>"");parent[r]=x.parent||"home"}});

function show(){
 let r=route();
 if((r==="models"||r==="year"||r==="car")&&!st.brand)r="home";
 if(r==="year"&&!st.mod)r="models";
 if(r==="job"&&!PARTS[st.job])r=st.brand?"car":"home";
 applyData();
 const top=r!=="home";
 $("bar").hidden=!top;
 $("btitle").textContent=TITLES[r]()||"";
 $("bback").setAttribute("aria-label",T("back"));$("bback").querySelector("span").textContent=T("back");
 $("bhome").setAttribute("aria-label",T("home"));
 $("view").innerHTML=VIEWS[r]();
 const bl=$("blang");if(bl)bl.innerHTML=langSel();
 document.querySelectorAll(".lgs").forEach(x=>x.value=LANG);
 $("view").className="view v-"+r;
 window.scrollTo(0,0);
 const f=$("sform");if(f)f.addEventListener("submit",e=>{e.preventDefault();const v=$("q").value.trim();st.q=v;if(v){if(route()==="search")show();else go("search")}});
 const eng=$("eng");if(eng)eng.addEventListener("input",e=>{st.model=e.target.value;save()});
 MODS.forEach(m=>m.after&&m.after(r));
}

document.addEventListener("click",e=>{
 const t=e.target.closest("[data-bz],[data-gen],[data-fuel],[data-gear],[data-brand],[data-mod],[data-year],[data-cat],[data-job],[data-go],[data-paint],[data-lang],#bback,#bhome");
 const mx=e.target.closest("[data-mx]");if(mx){const m=MODS.find(m=>m.id===mx.dataset.mx);if(m&&m.click){m.click(mx,e);return}}
 if(!t)return;
 if(t.id==="bback")return goBack();
 if(t.id==="bhome")return goHome();
 const d=t.dataset;
 if(d.bz){const m=t.closest(".baymap");if(m){const on=t.classList.contains("on")?"":d.bz;m.querySelectorAll(".bz").forEach(g=>g.classList.toggle("on",g.dataset.bz===on));m.querySelector(".bzout").innerHTML=bayList(on,+m.dataset.cur)}return}
 if(d.lang){setLang(d.lang);return}
 if(d.brand!==undefined){if(st.brand!==d.brand){st.mod="";st.gen="";st.year="";st.model="";st.fuel="";st.gear="";st.paint=""}st.brand=d.brand;save();go("models");return}
 if(d.mod!==undefined){if(st.mod!==d.mod){st.gen="";st.year="";st.model="";st.fuel="";st.gear=""}st.mod=d.mod;save();go("year");return}
 if(d.fuel!==undefined||d.gear!==undefined){const k=d.fuel!==undefined?"fuel":"gear";st[k]=st[k]===d[k]?"":d[k];save();const g=t.closest(".chipg");if(g)g.outerHTML=chips().split('</div></div>')[k==="fuel"?0:1]+'</div></div>';return}
 if(d.gen!==undefined){st.gen=st.gen===d.gen?"":d.gen;const g=genObj();if(g&&st.year&&!genYears(g).includes(st.year))st.year="";save();const y=window.scrollY;show();window.scrollTo(0,y);return}
 if(d.year!==undefined){st.year=st.year===d.year?"":d.year;if(st.year&&!st.gen){const m=gensOf(st.brand,st.mod).filter(g=>+st.year>=g[1]&&+st.year<=genEnd(g));if(m.length===1){st.gen=m[0][0];save();const y=window.scrollY;show();window.scrollTo(0,y);return}}save();document.querySelectorAll(".yr").forEach(b=>b.classList.toggle("on",b.dataset.year===st.year));const c=document.querySelector('.sticky [data-go="car"]');if(c)c.innerHTML=(st.year?T("cont"):T("skip"))+" "+ic("chev");return}
 if(d.cat!==undefined){st.cat=d.cat;save();go("jobs");return}
 if(d.job!==undefined){st.job=+d.job;go("job");return}
 if(d.paint!==undefined){st.paint=d.paint;save();const dg=document.querySelector(".diagram");if(dg)dg.innerHTML=carSVG(typeOf(st.mod),paintOf(),true);document.querySelectorAll(".sw").forEach(s=>s.classList.toggle("on",s.dataset.paint===st.paint));return}
 if(d.go){go(d.go)}
});
document.addEventListener("keydown",e=>{const h=e.target.closest&&e.target.closest(".hot,.bz");if(h&&(e.key==="Enter"||e.key===" ")){e.preventDefault();h.dispatchEvent(new MouseEvent("click",{bubbles:true}))}});
needPack(LANG,show);
}
