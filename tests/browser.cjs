// Browser smoke test: serve the repo on port 8765, then `node tests/browser.cjs`
const {chromium}=require('playwright');
const BASE=process.env.BASE||'http://localhost:8765';
(async()=>{const b=await chromium.launch();const errs=[];
for(const lang of ["sv","en","ar"]){
const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>errs.push(lang+": "+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(lang+" console: "+m.text())});
await p.addInitScript(l=>{localStorage.setItem('fixcar.lang',l)},lang);
await p.goto((process.env.BASE||'http://localhost:8765')+'/');await p.waitForTimeout(800);
await p.click('.dhome');await p.waitForTimeout(300);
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
console.log(lang,'symptom paths',ok,'/',paths.length);await q.close()}console.log('errors',errs.length,errs.slice(0,5));await b.close();if(errs.length)process.exit(1)})();
