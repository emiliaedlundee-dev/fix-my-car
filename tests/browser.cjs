// Browser smoke test: serve the repo on port 8765, then `node tests/browser.cjs`
const {chromium}=require('playwright');
const BASE=process.env.BASE||'http://localhost:8765';
(async()=>{const b=await chromium.launch();const errs=[];
for(const lang of ["sv","en","ar"]){
const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>errs.push(lang+": "+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(lang+" console: "+m.text())});
await p.addInitScript(l=>{localStorage.setItem('fixcar.lang',l)},lang);
await p.goto((process.env.BASE||'http://localhost:8765')+'/');await p.waitForTimeout(800);
await p.click('.dhome:not(.mycar)');await p.waitForTimeout(300);
await p.click('[data-a="codes"]');await p.waitForTimeout(1500);
const n=await p.$$eval('#dres .job',x=>x.length);console.log(lang,'popular rows',n);
await p.fill('#dq','p0420');await p.waitForTimeout(300);
await p.press('#dq','Enter');await p.waitForTimeout(1500);
console.log(lang,'route',await p.evaluate(()=>location.hash),(await p.textContent('.dtitle'))?.slice(0,60));
if(lang==="sv")await p.screenshot({path:'tests/p0420.png',fullPage:true});
await p.goBack?.();
await p.goto((process.env.BASE||'http://localhost:8765')+'/#codes');await p.waitForTimeout(800);
await p.fill('#dq','P1234');await p.waitForTimeout(300);console.log(lang,'maker:',(await p.textContent('#dres')).slice(0,80));
await p.fill('#dq','oxygen');await p.waitForTimeout(300);console.log(lang,'word hits',await p.$$eval('#dres .job',x=>x.length));
}
// all codes in a few groups
const p=await b.newPage();p.on('pageerror',e=>errs.push("all: "+e.message));await p.goto((process.env.BASE||'http://localhost:8765')+'/');await p.waitForTimeout(500);
const idx=await p.evaluate(()=>fetch('dtc/index.json').then(r=>r.json()));
let cnt=0;for(const r of idx.filter((_,i)=>i%40===0)){await p.evaluate(c=>{sessionStorage.setItem('fixcar.dtc',c)},r[0]);}
console.log('index',idx.length);
// walk every symptom path in Swedish and English
for(const lang of ["sv","en"]){const q=await b.newPage({viewport:{width:390,height:844}});q.on('pageerror',e=>errs.push("sym "+lang+": "+e.message));
await q.addInitScript(l=>{localStorage.setItem('fixcar.lang',l)},lang);await q.goto(BASE+'/');await q.waitForTimeout(500);
const paths=await q.evaluate(()=>{const out=[];const w=(n,p)=>{if(n.q){w(n.y,p+"y");w(n.n,p+"n")}else out.push(p)};window.FMC_SYM.SYM.forEach((s,i)=>w(s.t,i+":"));return out});
let ok=0;for(const pth of paths){const [i,ans]=pth.split(":");await q.evaluate(()=>{location.hash="#symptoms"});await q.waitForTimeout(80);
await q.click(`[data-a="pick"][data-i="${i}"]`);for(const a of ans){await q.click(`[data-mx="sym"][data-a="${a}"]`)}
const t=await q.textContent('.wrap');if(t.includes(lang==="sv"?"ingen diagnos":"not a diagnosis"))ok++;else errs.push("no result "+lang+" "+pth)}
console.log(lang,'symptom paths',ok,'/',paths.length);await q.close()}// every troubleshooting guide opens in sv and en
for(const lang of ["sv","en"]){const q=await b.newPage();q.on('pageerror',e=>errs.push("tg "+lang+": "+e.message));
await q.addInitScript(l=>{try{localStorage.setItem('fixcar.lang',l)}catch(e){}},lang);await q.goto(BASE+'/#checks');await q.waitForTimeout(500);
const ids=await q.$$eval('[data-mx="tg"][data-a="open"]',x=>x.map(e=>e.dataset.id));let n=0;
for(const id of ids){await q.evaluate(()=>{location.hash="#checks"});await q.waitForTimeout(60);await q.click(`[data-a="open"][data-id="${id}"]`);await q.waitForTimeout(80);const t=await q.textContent('.wrap');if(t.includes(lang==="sv"?"egen risk":"own risk")&&(await q.$$('.steps li')).length>=3)n++;else errs.push("tg page "+id)}
console.log(lang,'troubleshooting guides',n,'/',ids.length);await q.close()}
// MOT check list: tick an item, set the due date, survive a reload
{const q=await b.newPage({viewport:{width:390,height:844}});q.on('pageerror',e=>errs.push("mot: "+e.message));
await q.addInitScript(()=>{try{localStorage.setItem('fixcar.lang','sv')}catch(e){}});
await q.goto(BASE+'/#mot');await q.waitForTimeout(500);
await q.check('[data-a="tick"][data-id="horn"]');await q.waitForTimeout(100);
await q.fill('#mym','2026-03');await q.dispatchEvent('#mym','change');await q.waitForTimeout(150);
await q.goto('about:blank');await q.goto(BASE+'/#mot');await q.waitForTimeout(500);
const t=await q.textContent('.wrap');console.log('mot:',/maj 2027/.test(t),await q.isChecked('[data-id="horn"]'));
if(!/maj 2027/.test(t)||!(await q.isChecked('[data-id="horn"]')))errs.push("mot state lost");
await q.screenshot({path:'tests/mot.png',fullPage:true});await q.close()}
// Workshop: locked without a subscription, works with one (simulated)
{const q=await b.newPage({viewport:{width:390,height:844}});q.on('pageerror',e=>errs.push("shop: "+e.message));
await q.addInitScript(()=>{try{localStorage.setItem('fixcar.lang','sv')}catch(e){}});
await q.goto(BASE+'/#shop');await q.waitForTimeout(400);
if(!/Verkstadsversionen finns i/.test(await q.textContent('.wrap')))errs.push("shop not locked on web");
await q.addInitScript(()=>{window.FMC_PRO={native:true,active:()=>true,price:()=>"149 kr",check:async()=>true,buy:async()=>"ok",restore:async()=>true,manage(){}}});
await q.goto('about:blank');await q.goto(BASE+'/#shop');await q.waitForTimeout(400);
await q.click('[data-a="new"]');await q.fill('#nname','Anna Andersson');await q.fill('#nreg','abc123');await q.fill('#ndesc','Volvo V70 2008');await q.fill('#nissue','Motorlampan lyser');await q.click('[data-a="create"]');await q.waitForTimeout(150);
await q.fill('#ocodes','P0420');await q.fill('#owork','Bytt lambdasond bak');await q.click('[data-a="saveorder"]');await q.waitForTimeout(100);
await q.click('[data-a="report"]');await q.waitForTimeout(900);
const r=await q.textContent('.report');console.log('shop report:',/#1/.test(r),/P0420/.test(r),/Anna/.test(r));
if(!(/P0420/.test(r)&&/Anna Andersson/.test(r)&&/Bytt lambdasond/.test(r)&&/Catalyst|Katalysator/.test(r)))errs.push("shop report incomplete");
await q.screenshot({path:'tests/shop.png',fullPage:true});await q.close()}
// every new screen in all six languages, on a phone and a wide screen
for(const lang of ["sv","en","es","de","fr","ar"]){for(const w of [390,1280]){const q=await b.newPage({viewport:{width:w,height:900}});q.on('pageerror',e=>errs.push("all "+lang+": "+e.message));
await q.addInitScript(l=>{try{localStorage.setItem('fixcar.lang',l);sessionStorage.setItem('fixcar.dtc','P0300')}catch(e){}},lang);
for(const r of ["home","diag","codes","code","symptoms","checks","mot","obd","garage","shop"]){await q.goto(BASE+'/#'+r);await q.waitForTimeout(r==="code"?900:250);
 const t=(await q.textContent('#app,main,body')).trim();if(t.length<40)errs.push("empty "+lang+" "+r);
 const over=await q.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);if(over)errs.push("too wide "+lang+" "+r+" "+w)}
await q.close()}}
console.log('all screens checked in 6 languages');
// My car: save a car, add history and a reminder, survive a reload
{const q=await b.newPage({viewport:{width:390,height:844}});q.on('pageerror',e=>errs.push("garage: "+e.message));
await q.addInitScript(()=>{try{if(!localStorage.getItem('fixcar.lang')){localStorage.setItem('fixcar.lang','sv');localStorage.setItem('fixcar',JSON.stringify({brand:"Volvo",mod:"V70",year:"2008"}))}}catch(e){}});
await q.goto(BASE+'/');await q.waitForTimeout(600);
await q.click('.dhome.mycar');await q.click('[data-a="addsel"]');await q.waitForTimeout(200);
await q.fill('#greg','abc123');await q.fill('#gkm','250000');await q.click('[data-a="savecar"]');
await q.click('[data-a="addlog"]');await q.fill('#gtext','Bytte bromsklossar fram');await q.fill('#gcodes','p0420');await q.click('[data-a="savelog"]');
await q.click('[data-a="addrem"]');await q.fill('#rtitle','Oljebyte');await q.fill('#rkm','250500');await q.click('[data-a="saverem"]');
await q.goto('about:blank');await q.goto(BASE+'/');await q.waitForTimeout(600);
const home=await q.textContent('.dhome.mycar');console.log('garage home:',home.trim().slice(0,60));
if(!/påminnelse/.test(home))errs.push("reminder not shown on home");
await q.click('.dhome.mycar');await q.waitForTimeout(200);const t=await q.textContent('.wrap');
if(!(t.includes("ABC123")&&t.includes("Bytte bromsklossar")&&t.includes("P0420")&&t.includes("Oljebyte")))errs.push("garage data lost after reload");
await q.screenshot({path:'tests/garage.png',fullPage:true});
// the OBD reader saves into the current car
await q.close()}
// OBD2 reader flow with a simulated reader (as in the Android app)
{const q=await b.newPage({viewport:{width:390,height:844}});q.on('pageerror',e=>errs.push("obd: "+e.message));
await q.addInitScript(()=>{localStorage.setItem('fixcar.lang','sv');
 const R={ATZ:"ELM327 v1.5",ATDPN:"A6",ATRV:"12.4V","0100":"SEARCHING...\r41 00 BE 3E B8 11","0101":"41 01 82 07 65 04","03":"43 02 04 20 01 71","07":"47 00","0A":"4A 00","04":"44","0105":"41 05 7B","010C":"41 0C 1A F8","010D":"41 0D 00"};
 window.__sent=[];
 const serial={paired:async()=>({devices:[{name:"OBDII",address:"00:11:22:33:44:55"}]}),connect:async()=>{},disconnect:async()=>{},
  send:async({cmd})=>{window.__sent.push(cmd);if(cmd==="04"){R["03"]="43 00";R["0101"]="41 01 00 07 65 25"}return{text:(R[cmd]||"OK")+"\r\r",prompt:true}}};
 window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>"android",registerPlugin:n=>n==="ObdSerial"?serial:{}};});
await q.goto(BASE+'/#obd');await q.waitForTimeout(600);
await q.click('[data-a="classic"]');await q.waitForTimeout(300);await q.click('[data-a="dev"]');await q.waitForTimeout(1500);
const codes=await q.$$eval('[data-a="code"]',x=>x.map(e=>e.dataset.c));console.log('obd codes',codes.join(","));
if(codes.join()!=="P0420,P0171")errs.push("obd codes "+codes);
await q.click('[data-a="ask"]');await q.click('[data-a="clear"]');
if((await q.evaluate(()=>window.__sent.includes("04"))))errs.push("cleared without confirmation");
await q.check('#obdok');await q.click('[data-a="clear"]');await q.waitForTimeout(1000);
const after=await q.$$eval('[data-a="code"]',x=>x.length);console.log('obd after clear',after,await q.evaluate(()=>window.__sent.includes("04")));
if(after!==0)errs.push("codes left after clear");
await q.screenshot({path:'tests/obd.png',fullPage:true});await q.close()}
console.log('errors',errs.length,errs.slice(0,5));await b.close();if(errs.length)process.exit(1)})();
