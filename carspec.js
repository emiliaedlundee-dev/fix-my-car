// Car-specific notes for the guides. The steps in detail.js are general; these notes
// say what is different on the user's own car (brand, model, year, fuel, gearbox).
// Rule: only well-known facts, worded "usually" or "many" where models differ.
// Never invent torque values or part numbers: point to the handbook instead.
const CARSPEC=(()=>{
const has=(s,list)=>list.includes(s);
const VAG=["Volkswagen","Audi","Skoda"];
const PREMIUM_DE=["BMW","Mercedes-Benz","Audi"];
const BOLTS=["Volkswagen","Audi","Skoda","BMW","Mercedes-Benz","Volvo","Peugeot","Renault","Opel","Lancia"];
const NUTS=["Toyota","Honda","Nissan","Mazda","Kia","Hyundai","Ford","Tesla","Chevrolet","Dodge","Cadillac","RAM","GMC","Lincoln","Buick","Pontiac","Hummer"];
const US=["Chevrolet","Jeep","Dodge","Chrysler","Cadillac","RAM","GMC","Lincoln","Buick","Pontiac","Hummer","Tesla"];
// Models sold only (or almost only) as fully electric cars.
const EV={Tesla:"*",Volkswagen:"ID.3,ID.4,ID.5,ID.7,ID. Buzz,e-Golf,e-Up",Volvo:"C40,EX30,EX40,EX90,ES90,EM90",Ford:"Mustang Mach-E",Honda:"e,e:Ny1",
 BMW:"i4,i5,i7,iX,iX1,iX2,iX3","Mercedes-Benz":"EQA,EQB,EQC,EQE,EQS,EQV",Audi:"Q4 e-tron,e-tron,e-tron GT,Q6 e-tron,Q8 e-tron,A6 e-tron",Kia:"EV3,EV4,EV6,EV9,PV5",
 Hyundai:"Ioniq 5,Ioniq 6,Ioniq 9,Inster",Nissan:"Leaf,Ariya,e-NV200",Skoda:"Enyaq,Elroq,Enyaq Coupe",Peugeot:"e-208,e-2008,iOn,e-308,e-3008,e-5008",
 Renault:"Zoe,Megane E-Tech,Twizy,5 E-Tech,4 E-Tech,Scenic E-Tech",Mazda:"6e",Opel:"Rocks-e",Chevrolet:"Bolt",Cadillac:"Lyriq,Optiq,Vistiq",GMC:"Hummer EV",Toyota:"bZ4X,C-HR+",
 Polestar:"*",BYD:"*",Smart:"ForTwo,ForFour,#1,#3,#5",Cupra:"Born,Tavascan",Fiat:"500e",Mini:"Aceman",Citroën:"ë-C3,ë-C4,Ami",Jaguar:"I-Pace",Porsche:"Taycan",Lexus:"RZ",Mitsubishi:"i-MiEV",Subaru:"Solterra",Dacia:"Spring",MG:"MG4,Marvel R,Cyberster,S5"};
// Models sold only as hybrids.
const HY={Toyota:"Prius,Prius+",Lexus:"CT,UX,NX,ES,LBX",Suzuki:"Across,Swace",Honda:"Insight,CR-Z",BMW:"i8",Chevrolet:"Volt"};
const inList=(o,b,m)=>!!o[b]&&(o[b]==="*"||o[b].split(",").includes(m));
// Models where some versions have air suspension.
const AIR={Tesla:"Model S,Model X",Audi:"A6,A6 Allroad,A7,A8,Q7,Q8,e-tron,Q8 e-tron,e-tron GT","Mercedes-Benz":"S-Class,E-Class,CLS,GLE,GLS,ML,GL,EQE,EQS,R-Class",
 BMW:"5 Series,7 Series,X5,X6,X7,iX,i7",Volvo:"XC90,XC60,V90,S90,V90 Cross Country,EX90",Volkswagen:"Touareg,Phaeton,ID. Buzz",Jeep:"Grand Cherokee",RAM:"1500",Lincoln:"Navigator",Cadillac:"Escalade"};
// Pickups with the spare wheel hung under the load bed.
const BEDSPARE={RAM:"1500,2500,3500",GMC:"Sierra,Canyon",Chevrolet:"Silverado,Colorado",Ford:"Ranger",Toyota:"Hilux",Nissan:"Navara",Jeep:"Gladiator",Dodge:"Dakota",Volkswagen:"Amarok"};
// EVs with rear drum brakes on many versions.
const DRUM_EV={Volkswagen:"ID.3,ID.4,ID.5",Skoda:"Enyaq,Enyaq Coupe"};

function detect(txt){
 const t=" "+(txt||"").toLowerCase()+" ";
 let fuel="";
 if(/\b(el|elbil|ev|bev|electric|elektrisk|kwh)\b/.test(t))fuel="ev";
 else if(/hybrid|phev|plug-?in|\bhev\b|\bt8\b|recharge/.test(t))fuel="hybrid";
 else if(/diesel|\b(tdi|hdi|bluehdi|dci|crdi|cdti|tdci|cdi|jtd|jtdm|multijet|d-?4d|dti|crd|i-?dtec|ctdi|tddi|sdi)\b|\bd[2-5]\b|\b\d{3}d\b|\bd\b|skyactiv-?d/.test(t))fuel="diesel";
 else if(/bensin|petrol|gasoline|\b(tsi|tfsi|fsi|gti|gdi|t-?gdi|mpi|tce|vti|thp|ecoboost|vtec|puretech|hemi|vvt-?i)\b|skyactiv-?g|\bt[2-8]\b|\b\d{3}i\b/.test(t))fuel="petrol";
 let gear="";
 if(/automat|\bauto\b|\b(dsg|cvt|dct|edc|eat\d|at)\b|s-?tronic|steptronic|tiptronic|powershift|multitronic|geartronic/.test(t))gear="auto";
 else if(/manuell|manual|\b(mt|stick)\b/.test(t))gear="manual";
 return{fuel,gear};
}
// car: {brand, mod, year, eng, fuel, gear} (fuel/gear chosen by the user, may be "")
function profile(car){
 const d=detect(car.eng);
 const b=car.brand,m=car.mod;
 const modelFuel=inList(EV,b,m)?"ev":inList(HY,b,m)?"hybrid":"";
 const fuel=car.fuel||d.fuel||modelFuel;
 const gear=fuel==="ev"?"auto":(car.gear||d.gear);
 // Cars older than the year list (1990) can have their year typed in the engine field, e.g. "1985 2.0".
 const ey=(String(car.eng||"").match(/\b(19[0-8]\d)\b/)||[])[1];
 return{b,m,y:+car.year||+ey||0,fuel,gear,modelFuel};
}

const R=[];// [job names or "*", test(p), en, sv]
const add=(jobs,test,en,sv)=>R.push([jobs,test,en,sv]);
const NOT=[];// jobs that do not exist on the car: [job names, test(p), en, sv]
const skip=(jobs,test,en,sv)=>NOT.push([jobs,test,en,sv]);

/* ---------- jobs that do not exist on some cars ---------- */
const ICE_ONLY=["Check engine oil level","Engine oil and oil filter","Engine air filter","Spark plugs","Ignition coil","Glow plugs (diesel)","Drive belt","Timing belt","Timing chain","Throttle body cleaning","Air flow sensor (MAF)","Oxygen (lambda) sensor","Crankshaft and camshaft sensors","EGR valve","Valve cover gasket","Fuel injectors","Turbo","Head gasket","Fuel cap","Fuel filter","Fuel pump","Fuel level sender","Exhaust rubber hangers","Heat shield rattle","Rear silencer","Exhaust gasket","Catalytic converter","Diesel particulate filter (DPF)","AdBlue top-up (diesel)","Alternator","Starter motor","Manual gearbox oil","Clutch fluid bleeding","Clutch slave and master cylinder","Clutch kit","Flywheel","Gear linkage and cables","Power steering pump","Power steering fluid"];
skip(ICE_ONLY,p=>p.fuel==="ev",
"Your car is electric, so it does not have this part. There is no petrol or diesel engine, exhaust, clutch or engine oil. Check the service schedule in your handbook to see what your car needs instead.",
"Din bil är en elbil och har inte den här delen. Den har ingen bensin- eller dieselmotor, inget avgassystem, ingen koppling och ingen motorolja. Se serviceschemat i instruktionsboken för vad just din bil behöver.");
skip(["Spark plugs","Ignition coil"],p=>p.fuel==="diesel",
"Your car is a diesel. Diesel engines have no spark plugs or ignition coils. They use glow plugs instead, see the guide “Glow plugs (diesel)”.",
"Din bil är en diesel. Dieselmotorer har inga tändstift eller tändspolar. De har glödstift i stället, se guiden ”Glödstift (diesel)”.");
skip(["Glow plugs (diesel)","AdBlue top-up (diesel)","Diesel particulate filter (DPF)"],p=>p.fuel==="petrol"||p.fuel==="hybrid",
"This is a diesel part. Your car runs on petrol, so it does not have it.",
"Det här är en dieseldel. Din bil går på bensin, så den har inte den här delen.");
skip(["Clutch fluid bleeding","Clutch slave and master cylinder","Clutch kit","Flywheel","Manual gearbox oil"],p=>p.gear==="auto"&&p.fuel!=="ev",
"Your car has an automatic gearbox, so it has no clutch pedal and this job does not apply. Automatic gearbox repairs are workshop jobs.",
"Din bil har automatlåda och ingen kopplingspedal, så det här jobbet gäller inte. Reparationer av automatlådor görs av en verkstad.");
skip(["Automatic gearbox oil"],p=>p.gear==="manual",
"Your car has a manual gearbox. See the guide “Manual gearbox oil” instead.",
"Din bil har manuell växellåda. Se guiden ”Olja i manuell växellåda” i stället.");
skip(["Alternator","Starter motor"],p=>p.fuel==="hybrid"&&p.b==="Toyota",
"Toyota full hybrids have no ordinary starter motor or alternator. The hybrid system starts the engine and charges the batteries. Faults here are workshop jobs because of the high voltage.",
"Toyotas elhybrider har ingen vanlig startmotor eller generator. Hybridsystemet startar motorn och laddar batterierna. Fel här är verkstadsjobb på grund av högspänningen.");
skip(["Electronic handbrake service mode"],p=>p.y&&p.y<2001,
"Your car is from before electronic parking brakes became common, so it almost certainly has an ordinary handbrake lever. See the guides “Handbrake cable” and “Brake pads”.",
"Din bil är från tiden innan elektriska parkeringsbromsar blev vanliga, så den har nästan säkert en vanlig handbromsspak. Se guiderna ”Handbromsvajer” och ”Bromsbelägg”.");

/* ---------- high voltage and lifting, for many jobs ---------- */
const BAY=["Car battery","Jump-start a flat battery","Clean battery terminals","Coolant top-up","Coolant change","Radiator hoses","Thermostat","Radiator","Radiator fan","Water pump","Expansion tank","Radiator cap and expansion tank cap","Air con recharge","Air con compressor","Air con condenser","Heater core","Brake fluid top-up","Brake fluid change (bleeding)","Washer pump","Headlight bulb","Whole headlight unit"];
add(BAY.concat(ICE_ONLY),p=>p.fuel==="hybrid",
"Your car is a hybrid. It has a high-voltage battery and orange cables: never touch, unplug or cut anything orange. Switch the car fully off first (not in READY mode), because the engine can start by itself while the car is on.",
"Din bil är en hybrid. Den har ett högspänningsbatteri och orangea kablar: rör, koppla ur eller klipp aldrig något orange. Stäng av bilen helt först (inte i READY-läge), eftersom motorn kan starta av sig själv när bilen är påslagen.");
add(BAY,p=>p.fuel==="ev",
"Your car is electric. It has a high-voltage battery and orange cables: never touch, unplug or cut anything orange. Switch the car fully off before you start.",
"Din bil är en elbil. Den har ett högspänningsbatteri och orangea kablar: rör, koppla ur eller klipp aldrig något orange. Stäng av bilen helt innan du börjar.");
const LIFT=["Brake pads","Brake discs","Brake caliper","Brake hose","Rear drum brake shoes","Handbrake cable","ABS sensor","Brake fluid change (bleeding)","Change a flat tyre","Swap summer and winter wheels","Rotate tyres","Anti-roll bar links","Shock absorbers","Coil springs","Strut top mount","Control arm","Ball joint","Track rod end","Suspension bushes","CV boot and driveshaft","Wheel bearing","Engine oil and oil filter"];
add(LIFT,p=>inList(AIR,p.b,p.m),
"Some versions of the {car} have air suspension. If yours does, switch on the jacking or tyre-change mode, or switch off automatic levelling, before you lift the car (see the handbook). Otherwise the car can move while it is on the jack. Air suspension parts are workshop jobs.",
"Vissa versioner av {car} har luftfjädring. Om din har det, slå på domkrafts- eller hjulbytesläget, eller stäng av nivåregleringen, innan du lyfter bilen (se instruktionsboken). Annars kan bilen röra sig när den står på domkraften. Delar till luftfjädringen är verkstadsjobb.");
add(LIFT,p=>p.b==="Tesla",
"Lift a Tesla only at the jacking points shown in Tesla's owner's manual, ideally with rubber jack pads, so you do not damage the battery pack under the floor.",
"Lyft bara en Tesla vid de lyftpunkter som visas i Teslas instruktionsbok, helst med gummiklossar, så att du inte skadar batteriet under golvet.");
add(LIFT,p=>p.fuel==="ev"&&p.b!=="Tesla",
"Electric cars have a large battery under the floor. Lift only at the jacking points marked in the handbook, never under the battery.",
"Elbilar har ett stort batteri under golvet. Lyft bara vid lyftpunkterna i instruktionsboken, aldrig under batteriet.");

/* ---------- brakes ---------- */
add(["Brake pads"],p=>p.b==="Tesla",
"Model 3 and Model Y have the electric parking brake built into the rear calipers. It must be put in service mode from the touchscreen before you touch the rear pistons. Follow Tesla's own instructions.",
"Model 3 och Model Y har den elektriska parkeringsbromsen inbyggd i de bakre bromsoken. Den måste ställas i serviceläge via pekskärmen innan du rör de bakre kolvarna. Följ Teslas egna instruktioner.");
add(["Brake pads","Brake discs","Brake caliper"],p=>p.b!=="Tesla"&&(!p.y||p.y>=2005),
"Rear brakes: if your car has a P button instead of a handbrake lever, it has an electric parking brake. Put it in service mode before you push the rear pistons back, see the guide “Electronic handbrake service mode”. If you have a lever, many rear pistons must be wound back (twisted), not pushed.",
"Bakbromsar: om din bil har en P-knapp i stället för handbromsspak har den elektrisk parkeringsbroms. Ställ den i serviceläge innan du trycker tillbaka de bakre kolvarna, se guiden ”Serviceläge för elektronisk handbroms”. Har du spak måste många bakre kolvar vridas tillbaka, inte tryckas.");
add(["Brake pads","Brake discs","Brake caliper"],p=>p.y&&p.y<2005,
"Rear brakes: on cars with a handbrake lever, many rear caliper pistons must be wound back (twisted while pushing) with a piston tool, not just pushed.",
"Bakbromsar: på bilar med handbromsspak måste många bakre bromsokskolvar vridas tillbaka med ett kolvverktyg, inte bara tryckas.");
add(["Brake pads"],p=>p.b==="BMW",
"Most BMWs have an electric pad-wear sensor: a thin wire clipped into one pad at the front, and often one at the back too. Fit a new sensor with new pads, or the warning light stays on.",
"De flesta BMW har en elektrisk slitagevarnare: en tunn kabel som sitter i ett av beläggen fram, och ofta en bak också. Sätt en ny givare med nya belägg, annars lyser varningslampan kvar.");
add(["Brake pads"],p=>p.b==="Mercedes-Benz"||p.b==="Audi",
"Many {brand} models have a pad-wear sensor wire on one front pad (often front left). Check for a wire, and fit a new sensor if it is worn through.",
"Många {brand}-modeller har en kabel för slitagevarning på ett av de främre beläggen (ofta vänster fram). Kontrollera om det finns en kabel och byt givaren om den är nött.");
add(["Brake pads","Brake discs"],p=>p.fuel==="ev"||p.fuel==="hybrid",
"Your car brakes a lot with the electric motor, so pads last long but discs often rust and calipers can stick from too little use. Check the discs and the sliders even when the pads look fine.",
"Din bil bromsar mycket med elmotorn, så beläggen håller länge men skivorna rostar ofta och bromsoken kan kärva av för lite användning. Kontrollera skivor och styrpinnar även när beläggen ser bra ut.");
add(["Rear drum brake shoes"],p=>inList(DRUM_EV,p.b,p.m),
"Many versions of the {car} have drum brakes at the back, so this guide fits your car.",
"Många versioner av {car} har trumbromsar bak, så den här guiden passar din bil.");
add(["Rear drum brake shoes"],p=>p.b==="Tesla"||PREMIUM_DE.includes(p.b)||p.b==="Volvo",
"{brand} cars almost always have disc brakes at the back. Check that your car really has drums before you buy parts.",
"{brand} har nästan alltid skivbromsar bak. Kontrollera att din bil verkligen har trummor innan du köper delar.");
add(["Electronic handbrake service mode"],p=>VAG.includes(p.b),
"On Volkswagen, Audi and Skoda the service mode is usually set with a diagnostic tool (for example VCDS or OBDeleven): it opens the rear calipers fully. Close them again with the tool when you are done.",
"På Volkswagen, Audi och Skoda ställs serviceläget oftast in med ett diagnosverktyg (till exempel VCDS eller OBDeleven): det öppnar de bakre bromsoken helt. Stäng dem igen med verktyget när du är klar.");
add(["Electronic handbrake service mode"],p=>p.b==="Tesla",
"On a Tesla the calipers are released for pad work from the touchscreen's service menu. Follow Tesla's owner's manual.",
"På en Tesla släpps bromsoken för beläggbyte via servicemenyn på pekskärmen. Följ Teslas instruktionsbok.");
add(["Handbrake cable"],p=>!p.y||p.y>=2005,
"If your car has a P button instead of a lever, it has an electric parking brake and usually no cable at all. Faults are found with a diagnostic tool.",
"Om din bil har en P-knapp i stället för spak har den elektrisk parkeringsbroms och oftast ingen vajer alls. Fel hittas med ett diagnosverktyg.");

/* ---------- battery and electrics ---------- */
add(["Car battery","Jump-start a flat battery","Clean battery terminals"],p=>p.fuel==="ev",
"Your electric car also has a small 12-volt battery that powers locks, lights and computers. Only that small battery is a home job. The big drive battery is for workshops only.",
"Din elbil har också ett litet 12-voltsbatteri som driver lås, lampor och datorer. Bara det lilla batteriet är ett hemmajobb. Det stora drivbatteriet är bara för verkstäder.");
add(["Car battery","Jump-start a flat battery"],p=>p.b==="Tesla",
"Newer Teslas use a lithium low-voltage battery instead of a lead-acid one. If it is flat the front boot (frunk) will not open by itself; the owner's manual shows how to open it with an external 12 V supply.",
"Nyare Teslor har ett litiumbatteri för lågspänning i stället för ett blybatteri. Om det är urladdat öppnas inte frunken av sig själv; instruktionsboken visar hur du öppnar den med extern 12 V.");
add(["Jump-start a flat battery"],p=>p.fuel==="ev"||p.fuel==="hybrid",
"Many manufacturers say an electric or hybrid car must not be used to jump-start another car. Check your handbook before you try.",
"Många tillverkare säger att en el- eller hybridbil inte får användas för att starta en annan bil. Kontrollera instruktionsboken först.");
add(["Car battery","Jump-start a flat battery"],p=>p.b==="BMW",
"On many BMWs (for example most 3, 5 and 7 Series) the battery sits in the boot under the floor. There are jump-start points under the bonnet, use those.",
"På många BMW (till exempel de flesta 3-, 5- och 7-serie) sitter batteriet i bagageutrymmet under golvet. Det finns startpunkter under motorhuven, använd dem.");
add(["Car battery"],p=>p.b==="BMW"&&(!p.y||p.y>=2005),
"Most BMWs from about 2005 must have a new battery registered with a scan tool, so the car knows it is new and charges it correctly. Without it the battery can wear out early.",
"De flesta BMW från ungefär 2005 behöver registrera det nya batteriet med ett diagnosverktyg, så att bilen vet att det är nytt och laddar rätt. Annars kan batteriet slitas ut i förtid.");
add(["Car battery"],p=>(!p.y||p.y>=2010)&&p.fuel!=="ev",
"If your car has start-stop (the engine switches off at red lights), it needs the same battery type as before, usually AGM or EFB. A normal battery wears out fast. Many such cars also need the new battery registered with a scan tool.",
"Om din bil har start-stopp (motorn stängs av vid rödljus) måste den ha samma batterityp som förut, oftast AGM eller EFB. Ett vanligt batteri slits ut snabbt. Många sådana bilar behöver också registrera det nya batteriet med ett diagnosverktyg.");
add(["Car battery","Jump-start a flat battery"],p=>p.b==="Audi"&&has(p.m,["A6","A6 Allroad","A7","A8"])&&(!p.y||p.y>=2005),
"On the {car} the battery is usually in the boot under the floor. Use the jump-start points under the bonnet.",
"På {car} sitter batteriet oftast i bagageutrymmet under golvet. Använd startpunkterna under motorhuven.");
add(["Car battery","Jump-start a flat battery"],p=>(p.b==="Chrysler"&&p.m==="300C")||(p.b==="Dodge"&&has(p.m,["Charger","Challenger","Magnum"])),
"On the {car} the battery is usually in the boot, with jump-start terminals under the bonnet.",
"På {car} sitter batteriet oftast i bagageutrymmet, med startpoler under motorhuven.");
add(["Car battery","Jump-start a flat battery"],p=>p.fuel==="hybrid",
"On many hybrids the 12-volt battery sits in the boot or under a rear seat, not in the engine bay. There is usually a jump-start terminal in the fuse box under the bonnet.",
"På många hybrider sitter 12-voltsbatteriet i bagageutrymmet eller under ett baksäte, inte i motorrummet. Det finns oftast en startpol i säkringsdosan under motorhuven.");
add(["Read fault codes (warning lights)"],p=>p.y&&p.y<1996,
"Your car is older than the standard OBD2 socket, so an ordinary cheap code reader will not work. Older cars use the brand's own system, so a workshop is the easiest way.",
"Din bil är äldre än standarduttaget OBD2, så en vanlig billig felkodsläsare fungerar inte. Äldre bilar har märkets eget system, så en verkstad är enklast.");
add(["Read fault codes (warning lights)"],p=>p.y>=1996&&p.y<2004&&!US.includes(p.b),
"In Europe the OBD2 socket became required on new petrol cars from 2001 and diesels from 2004. Your car may or may not have it, so look for the socket under the dashboard first.",
"I Europa blev OBD2-uttaget krav på nya bensinbilar från 2001 och dieselbilar från 2004. Din bil kanske har det, titta efter uttaget under instrumentbrädan först.");
add(["Read fault codes (warning lights)"],p=>p.y>=2004||(p.y>=1996&&US.includes(p.b)),
"Your car has a standard OBD2 socket, so an ordinary code reader works. It is usually under the dashboard on the driver's side.",
"Din bil har ett standarduttag för OBD2, så en vanlig felkodsläsare fungerar. Det sitter oftast under instrumentbrädan på förarsidan.");
add(["Read fault codes (warning lights)"],p=>p.fuel==="ev",
"Electric cars show only some faults to a cheap code reader. Battery and charging faults usually need the brand's own tools or a workshop.",
"Elbilar visar bara en del fel för en enkel felkodsläsare. Fel på batteri och laddning kräver oftast märkets egna verktyg eller en verkstad.");

/* ---------- lights and wipers ---------- */
add(["Headlight bulb"],p=>p.b==="Tesla",
"Tesla headlights are LED units without changeable bulbs. If a light fails, the whole unit is replaced, usually by a workshop.",
"Teslas strålkastare är LED-enheter utan lampor som går att byta. Om ljuset går sönder byts hela enheten, oftast på verkstad.");
add(["Headlight bulb"],p=>p.b!=="Tesla"&&(!p.y||p.y>=2015),
"Many newer cars have LED headlights with no bulbs to change. If yours are LED, the whole unit is replaced instead, see “Whole headlight unit”.",
"Många nyare bilar har LED-strålkastare utan lampor att byta. Har din LED byts hela enheten i stället, se ”Hel strålkastare”.");
add(["Headlight bulb"],p=>PREMIUM_DE.includes(p.b)||p.b==="Volvo",
"If your {brand} has xenon (HID) headlights, they run on very high voltage. Changing xenon bulbs is best left to a workshop.",
"Om din {brand} har xenonljus (HID) drivs de av mycket hög spänning. Byte av xenonlampor lämnas helst till en verkstad.");
add(["Wiper blades"],p=>VAG.includes(p.b),
"On Volkswagen, Audi and Skoda, first put the wipers in service position: switch the ignition off, then push the wiper stalk down once within a few seconds. The arms stand up so you can lift them. Do the same again afterwards.",
"På Volkswagen, Audi och Skoda ställer du först torkarna i serviceläge: slå av tändningen och tryck sedan ner torkarspaken en gång inom några sekunder. Armarna ställer sig upp så att du kan fälla ut dem. Gör samma sak efteråt.");
add(["Wiper blades"],p=>p.b==="Tesla",
"On a Tesla, turn on wiper service mode on the touchscreen (in the service menu) before you lift the arms, then turn it off afterwards.",
"På en Tesla slår du på serviceläget för torkarna på pekskärmen (i servicemenyn) innan du fäller ut armarna, och stänger av det efteråt.");
add(["Wiper blades"],p=>has(p.b,["BMW","Mercedes-Benz","Volvo","Ford","Peugeot","Renault","Opel"])&&(!p.y||p.y>=2005),
"On many {brand} models the wipers park under the bonnet edge and must be put in a service position before you can lift them. Your handbook shows how.",
"På många {brand}-modeller parkerar torkarna under motorhuvens kant och måste ställas i serviceläge innan du kan fälla ut dem. Instruktionsboken visar hur.");
add(["Cabin (pollen) filter"],p=>p.b==="Tesla",
"On Model 3 and Model Y the cabin filters sit behind a panel in the passenger footwell.",
"På Model 3 och Model Y sitter kupéfiltren bakom en panel vid passagerarens fötter.");

/* ---------- oil and fluids ---------- */
const OIL={
 Volkswagen:["a VW approval such as VW 502 00, 504 00, 507 00 or 508 00","ett VW-godkännande som VW 502 00, 504 00, 507 00 eller 508 00"],
 Audi:["a VW approval such as VW 502 00, 504 00, 507 00 or 508 00","ett VW-godkännande som VW 502 00, 504 00, 507 00 eller 508 00"],
 Skoda:["a VW approval such as VW 502 00, 504 00, 507 00 or 508 00","ett VW-godkännande som VW 502 00, 504 00, 507 00 eller 508 00"],
 BMW:["a BMW Longlife approval such as LL-01, LL-04 or LL-17FE+","ett BMW Longlife-godkännande som LL-01, LL-04 eller LL-17FE+"],
 "Mercedes-Benz":["an MB approval such as MB 229.5, 229.51, 229.52 or 229.71","ett MB-godkännande som MB 229.5, 229.51, 229.52 eller 229.71"],
 Renault:["a Renault approval such as RN0700, RN0710 or RN17","ett Renault-godkännande som RN0700, RN0710 eller RN17"],
 Opel:["a GM dexos approval (newer Opels with Peugeot engines use the Stellantis/PSA approval)","ett GM dexos-godkännande (nyare Opel med Peugeot-motor använder Stellantis/PSA-godkännande)"],
 Peugeot:["a PSA/Stellantis approval such as PSA B71 2290 or B71 2312","ett PSA/Stellantis-godkännande som PSA B71 2290 eller B71 2312"],
 Volvo:["a Volvo approval such as VCC RBS0-2AE","ett Volvo-godkännande som VCC RBS0-2AE"],
 Ford:["a Ford approval that starts with WSS-M2C","ett Ford-godkännande som börjar med WSS-M2C"],
 Chevrolet:["GM dexos1 (petrol) or dexos2","GM dexos1 (bensin) eller dexos2"],GMC:["GM dexos1","GM dexos1"],Cadillac:["GM dexos1","GM dexos1"],Buick:["GM dexos1","GM dexos1"]};
add(["Engine oil and oil filter","Check engine oil level"],p=>!!OIL[p.b],
"Oil for {brand}: buy oil that lists the approval in your handbook, usually written as {oil}. The right thickness (for example 5W-30) alone is not enough.",
"Olja till {brand}: köp olja som har godkännandet i instruktionsboken, oftast skrivet som {oilsv}. Rätt viskositet (till exempel 5W-30) räcker inte ensamt.");
add(["Engine oil and oil filter","Check engine oil level"],p=>!OIL[p.b]&&p.fuel!=="ev",
"Oil for {brand}: use the thickness (for example 0W-20 or 5W-30) and quality grade that your handbook gives.",
"Olja till {brand}: använd den viskositet (till exempel 0W-20 eller 5W-30) och kvalitetsklass som står i instruktionsboken.");
add(["Engine oil and oil filter","Check engine oil level"],p=>has(p.b,["Toyota","Honda","Nissan","Mazda","Kia","Hyundai"]),
"Many newer {brand} engines need thin oil such as 0W-20. Thicker oil than the handbook says is not better.",
"Många nyare {brand}-motorer ska ha tunn olja som 0W-20. Tjockare olja än instruktionsboken säger är inte bättre.");
add(["Check engine oil level"],p=>has(p.b,["BMW","Mercedes-Benz","Audi","Volvo"])&&(!p.y||p.y>=2010),
"Many newer {brand} models have no dipstick. The oil level is checked in the car's menu on the dashboard or centre screen instead. Look in the handbook under oil level.",
"Många nyare {brand}-modeller saknar oljesticka. Oljenivån kontrolleras i stället i bilens meny på instrumentet eller mittskärmen. Titta i instruktionsboken under oljenivå.");
add(["Engine oil and oil filter"],p=>has(p.b,["Volkswagen","Audi","Skoda","BMW","Mercedes-Benz","Volvo","Opel","Peugeot","Renault"]),
"{brand} engines often use a paper filter insert in a plastic housing on top of or beside the engine, instead of a screw-on metal can. Change the rubber O-rings that come with the new filter.",
"{brand}-motorer har ofta ett pappersfilter i ett plasthus ovanpå eller bredvid motorn, i stället för en metallburk som skruvas på. Byt gummiringarna som följer med det nya filtret.");
add(["Engine oil and oil filter"],p=>has(p.b,["Toyota","Honda","Nissan","Mazda","Kia","Hyundai","Ford"].concat(US)),
"{brand} engines usually have a screw-on metal oil filter (a can), often underneath the engine. An oil filter wrench helps.",
"{brand}-motorer har oftast ett oljefilter av metall som skruvas på (en burk), ofta på motorns undersida. En oljefilternyckel underlättar.");
add(["Automatic gearbox oil"],p=>VAG.includes(p.b),
"If your car has a DSG gearbox, the 6-speed type usually has a set oil-change interval in the service book. It needs a special filling method and is best done by a workshop.",
"Om din bil har DSG-låda har 6-växlade versionen oftast ett fast intervall för oljebyte i serviceboken. Den kräver en speciell påfyllning och görs helst på verkstad.");
const COOL={Volkswagen:"VW TL 774 (G12, G13 or G12evo)",Audi:"VW TL 774 (G12, G13 or G12evo)",Skoda:"VW TL 774 (G12, G13 or G12evo)","Mercedes-Benz":"MB 325.0 or 325.5",Toyota:"Toyota Super Long Life Coolant",Honda:"Honda Type 2 coolant",Ford:"Ford WSS-M97B44-D",Chevrolet:"Dex-Cool",GMC:"Dex-Cool",Cadillac:"Dex-Cool",Buick:"Dex-Cool"};
add(["Coolant top-up","Coolant change"],p=>!!COOL[p.b]&&p.fuel!=="ev",
"Coolant for {brand}: most of your brand's cars use {cool}. Check the handbook for your exact car. Never mix types, and do not go by colour.",
"Kylvätska till {brand}: de flesta av märkets bilar använder {cool}. Kontrollera instruktionsboken för exakt din bil. Blanda aldrig sorter och gå inte efter färgen.");
add(["Coolant top-up","Coolant change"],p=>p.fuel==="ev",
"Electric cars use coolant for the battery and motor. Use only the exact type in the handbook. Draining and bleeding the system is a workshop job.",
"Elbilar har kylvätska för batteri och motor. Använd bara exakt den sort som står i instruktionsboken. Tömning och luftning av systemet är ett verkstadsjobb.");
add(["Power steering fluid","Power steering pump"],p=>!p.y||p.y>=2010,
"Many newer cars have electric power steering with no fluid and no pump. If you cannot find a power steering reservoir, your car probably has electric steering.",
"Många nyare bilar har elektrisk servostyrning utan vätska och pump. Hittar du ingen behållare för servoolja har bilen troligen elservo.");

/* ---------- engine, fuel, exhaust ---------- */
add(["Spark plugs"],p=>p.fuel!=="diesel"&&p.fuel!=="ev",
"If your engine is a V6, the rear row of plugs often sits under the intake manifold, which makes the job much harder. Use exactly the plug type in the handbook, and do not bend or file the tip of iridium plugs.",
"Om din motor är en V6 sitter den bakre raden tändstift ofta under insugsröret, vilket gör jobbet mycket svårare. Använd exakt den tändstiftstyp som står i instruktionsboken, och böj eller fila aldrig spetsen på iridiumstift.");
add(["Timing belt","Timing chain"],p=>p.b==="BMW"||p.b==="Mercedes-Benz",
"Most {brand} engines have a timing chain, not a belt. Check which your engine has before you buy parts.",
"De flesta {brand}-motorer har kamkedja, inte kamrem. Kontrollera vilket din motor har innan du köper delar.");
add(["Timing belt","Timing chain"],p=>p.b!=="BMW"&&p.b!=="Mercedes-Benz",
"Whether there is a belt or a chain depends on the engine, not only on the model. The service book or a parts shop can tell you from your registration number.",
"Om det är rem eller kedja beror på motorn, inte bara på modellen. Serviceboken eller en reservdelsbutik kan säga det utifrån registreringsnumret.");
add(["Fuel filter"],p=>p.fuel==="diesel",
"On diesels the fuel filter is a normal service part. After changing it, the system usually has to be primed (pumped full) to get the air out, or the engine will not start. Follow a video for your exact engine.",
"På dieslar är bränslefiltret en vanlig servicedel. Efter bytet måste systemet oftast luftas (pumpas fullt) för att få ut luften, annars startar inte motorn. Följ en video för exakt din motor.");
add(["Fuel filter"],p=>p.fuel==="petrol"||p.fuel==="hybrid",
"Many modern petrol cars have the fuel filter inside the tank as part of the pump, and it is not changed at service. Check your service book.",
"Många moderna bensinbilar har bränslefiltret inne i tanken som en del av pumpen, och det byts inte vid service. Kontrollera serviceboken.");
add(["AdBlue top-up (diesel)"],p=>p.fuel!=="ev"&&p.y&&p.y<2014,
"Many diesels made before about 2015 have no AdBlue at all. If you cannot find a blue filler cap, check the handbook.",
"Många dieslar tillverkade före ungefär 2015 har ingen AdBlue alls. Hittar du inget blått påfyllningslock, kontrollera instruktionsboken.");
add(["AdBlue top-up (diesel)"],p=>p.fuel!=="ev"&&p.fuel!=="petrol",
"The AdBlue filler usually has a blue cap next to the diesel filler. On some models it is in the boot or under the bonnet.",
"Påfyllningen för AdBlue har oftast ett blått lock bredvid dieselpåfyllningen. På vissa modeller sitter den i bagageutrymmet eller under motorhuven.");
add(["Diesel particulate filter (DPF)"],p=>p.b==="Peugeot"&&p.fuel!=="petrol",
"Many Peugeot diesels use an extra additive fluid for the particulate filter, kept in a separate small tank. It is topped up by a workshop at service.",
"Många Peugeot-dieslar använder en extra tillsatsvätska för partikelfiltret, i en egen liten tank. Den fylls på av verkstaden vid service.");

/* ---------- wheels and tyres ---------- */
const WHEELS=["Change a flat tyre","Swap summer and winter wheels","Rotate tyres"];
add(WHEELS,p=>BOLTS.includes(p.b),
"{brand} usually uses wheel bolts that screw into the hub. When you take the wheel off, hang it back on carefully, and start every bolt by hand. If one bolt looks different, it is a locking bolt: the key is usually in the glovebox or with the jack.",
"{brand} har oftast hjulbultar som skruvas in i navet. När du tar av hjulet, häng tillbaka det försiktigt och skruva i varje bult för hand först. Om en bult ser annorlunda ut är det en låsbult: nyckeln ligger oftast i handskfacket eller med domkraften.");
add(WHEELS,p=>NUTS.includes(p.b),
"{brand} usually uses wheel nuts on studs that stick out of the hub. This makes it easy to hang the wheel on. Tighten in a cross pattern.",
"{brand} har oftast hjulmuttrar på pinnbultar som sticker ut från navet. Det gör det enkelt att hänga på hjulet. Dra åt i kors.");
add(WHEELS,()=>true,
"Tighten to the torque in your handbook with a torque wrench, and check again after 50 to 100 km.",
"Dra åt till det moment som står i instruktionsboken med momentnyckel, och efterdra efter 5 till 10 mil.");
add(["Change a flat tyre","Puncture repair kit"],p=>p.b==="BMW",
"Many BMWs have run-flat tyres and no spare wheel. With a run-flat you can usually drive slowly (often up to 80 km/h) to a tyre shop. Check the handbook for your car's limit.",
"Många BMW har run-flat-däck och inget reservhjul. Med run-flat kan du oftast köra försiktigt (ofta högst 80 km/h) till en däckverkstad. Kontrollera gränsen för din bil i instruktionsboken.");
add(["Change a flat tyre","Puncture repair kit"],p=>p.b==="Tesla",
"Teslas have no spare wheel. Use a puncture kit or call roadside assistance from the Tesla app.",
"Teslor har inget reservhjul. Använd ett däcklagningskit eller ring vägassistans via Tesla-appen.");
add(["Change a flat tyre"],p=>inList(BEDSPARE,p.b,p.m),
"On the {car} the spare wheel usually hangs under the load bed at the back. It is lowered with the jack handle through a small hole near the rear bumper or behind the tailgate. The handbook shows where.",
"På {car} hänger reservhjulet oftast under flaket baktill. Det sänks ner med domkraftsveven genom ett litet hål vid bakre stötfångaren eller bakom bakluckan. Instruktionsboken visar var.");
add(["Tyre pressure"],p=>VAG.includes(p.b)||p.b==="Mercedes-Benz",
"On {brand} the tyre pressure sticker is usually inside the fuel filler flap.",
"På {brand} sitter dekalen med däcktryck oftast på insidan av tanklocksluckan.");
add(["Tyre pressure"],p=>has(p.b,["Volvo","BMW","Toyota","Tesla","Honda","Nissan","Kia","Hyundai","Mazda"].concat(US)),
"On {brand} the tyre pressure sticker is usually on the driver's door pillar. Open the door and look at the frame.",
"På {brand} sitter dekalen med däcktryck oftast på stolpen vid förardörren. Öppna dörren och titta på karmen.");
add(["Tyre pressure","Tyre pressure warning reset"],p=>p.fuel==="ev",
"Electric cars are heavy and often use higher pressures than you might expect. Always use the pressure on the car's sticker.",
"Elbilar är tunga och har ofta högre tryck än man tror. Använd alltid trycket på bilens dekal.");
add(["Tyre pressure warning reset"],p=>p.y>=2015&&!US.includes(p.b),
"All new cars in the EU have had a tyre pressure warning since November 2014, so your car has one. Some systems use sensors in the wheels, others measure through the ABS. With sensors, new wheels may need their own sensors.",
"Alla nya bilar i EU har haft däcktrycksvarning sedan november 2014, så din bil har det. Vissa system har givare i hjulen, andra mäter via ABS. Med givare kan nya hjul behöva egna givare.");
add(["Tyre pressure warning reset"],p=>p.y&&p.y<2008&&!US.includes(p.b)&&!PREMIUM_DE.includes(p.b),
"Many cars from before 2008 have no tyre pressure warning at all. If no warning light comes on, your car may not have one.",
"Många bilar från före 2008 saknar däcktrycksvarning. Om ingen varningslampa tänds kanske din bil inte har det.");
add(["Tyre pressure warning reset"],p=>VAG.includes(p.b),
"On Volkswagen, Audi and Skoda the reset is usually in the car's menu (look for Tyres and Set or Store), or a button marked with a tyre symbol.",
"På Volkswagen, Audi och Skoda finns återställningen oftast i bilens meny (leta efter Däck och Spara eller Ställ in), eller på en knapp med en däcksymbol.");
add(["Swap summer and winter wheels"],p=>p.y>=2015&&!US.includes(p.b),
"Your car has tyre pressure warning. If your winter wheels have no sensors, the warning light may stay on. Ask the tyre shop.",
"Din bil har däcktrycksvarning. Om vinterhjulen saknar givare kan varningslampan lysa. Fråga däckverkstaden.");

/* ---------- fuel flap ---------- */
add(["Fuel flap"],p=>p.fuel==="ev",
"On your electric car this is the charge port flap. Many open electrically; do not force them. Check the handbook for a manual release.",
"På din elbil är det luckan till laddporten. Många öppnas elektriskt; bänd inte. Se instruktionsboken för nödöppning.");

/* ---------- sketches: draw the scene the way it looks on this car ---------- */
const BOOT_BATT=p=>(p.b==="BMW"&&has(p.m,["1 Series","3 Series","5 Series","6 Series","7 Series","3 Series Gran Turismo","6 Series Gran Turismo","M3","M5"])&&(!p.y||p.y>=2004))||
 (p.b==="Audi"&&has(p.m,["A6","A6 Allroad","A7","A8"])&&(!p.y||p.y>=2005))||
 (p.b==="Chrysler"&&p.m==="300C")||(p.b==="Dodge"&&has(p.m,["Charger","Challenger","Magnum"]))||(p.b==="Toyota"&&has(p.m,["Prius","Prius+"]));
const EV_BAY=["airbox","maf","throttle","engine","valvecover","coils","oilcap","injectors","egr","turbo","starter","clutchslave","alternator","belt","pspump","psfluid","dipstick","adblue","gearbox","thermostat"];
const EV_UNDER=["engine","sumpplug","gearbox","gbplug","exhaust","o2","cat","dpf","heatshield","hangers","silencer","exgasket","tank","fuelpump","fuelfilter","gearcables"];
function scene(job,car,key,hl,sv){
 const p=profile(car);let hide=[],extra=[],pill=null;
 if(job==="Car battery"&&key==="bay"&&BOOT_BATT(p)){
  return{key:"rear",hl:["tailgate"],hide,extra,pill:L3("In the boot","I bagageutrymmet"),cap:L3("On your car the battery is usually under the boot floor. There are jump-start points under the bonnet.","På din bil sitter batteriet oftast under golvet i bagageutrymmet. Under motorhuven finns startpunkter.")};
 }
 if(p.fuel==="ev"){
  if(key==="bay"){hide=EV_BAY.filter(x=>!hl.includes(x));extra=[["evbox",`<rect class="dash" x="120" y="86" width="190" height="100" rx="12"/><text class="tx" x="215" y="132">${L3("Electric car","Elbil")}</text><text class="tx" x="215" y="150">${L3("(no petrol or diesel engine)","(ingen bensin- eller dieselmotor)")}</text>`]]}
  if(key==="under"){hide=EV_UNDER.filter(x=>!hl.includes(x));extra=[["evpack",`<rect class="bg2" x="100" y="72" width="200" height="116" rx="10"/><text class="tx" x="200" y="126">${L3("Drive battery","Drivbatteri")}</text><text class="tx" x="200" y="144">${L3("(high voltage, do not touch)","(högspänning, rör inte)")}</text>`]]}
 }else{
  if(p.fuel==="petrol"||p.fuel==="hybrid")hide=hide.concat(["adblue","dpf"]);
  if(p.fuel==="diesel")hide.push("coils");
  if(p.gear==="auto")hide.push("clutchslave");
  hide=hide.filter(x=>!hl.includes(x));
 }
 return{key,hl,hide,extra,pill,cap:null};
}
function notes(job,car){
 const p=profile(car);
 const name=[p.b,p.m].filter(Boolean).join(" ");
 const fill=(s,ar)=>s.replace(/\{car\}/g,name||p.b).replace(/\{brand\}/g,p.b).replace(/\{oil\}/g,(ar?ART:String)((OIL[p.b]||["",""])[0])).replace(/\{oilsv\}/g,(OIL[p.b]||["",""])[1]).replace(/\{cool\}/g,COOL[p.b]||"");
 const hit=(jobs)=>jobs==="*"||jobs.includes(job);
 const off=NOT.find(r=>hit(r[0])&&r[1](p));
 const list=off?[]:R.filter(r=>hit(r[0])&&r[1](p)).map(r=>({en:fill(r[2]),sv:fill(r[3]),ar:fill(ART(r[2]),1)}));
 return{p,off:off?{en:fill(off[2]),sv:fill(off[3]),ar:fill(ART(off[2]),1)}:null,list};
}
return{notes,scene,profile,detect,isEV:(b,m)=>inList(EV,b,m)};
})();
