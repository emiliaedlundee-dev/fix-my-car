// Browser smoke test: serve the repo on port 8765, then `node tests/browser.cjs`
const {chromium}=require('playwright');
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
console.log('index',idx.length);console.log('errors',errs.length,errs.slice(0,5));await b.close();if(errs.length)process.exit(1)})();
