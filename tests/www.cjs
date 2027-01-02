// Checks the Android copy of the app (www/, made by scripts/build-www.mjs): the Capacitor bridge must give
// registerPlugin to native.js (ads, purchases) and obd.js (Bluetooth). Serve www/ on port 8766 first.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const q=await b.newPage();const errs=[];q.on('pageerror',e=>errs.push(e.message));
await q.addInitScript(()=>{window.androidBridge={postMessage(){}};});
await q.goto((process.env.WWW||'http://localhost:8766')+'/');await q.waitForTimeout(1500);
const r=await q.evaluate(()=>({reg:typeof (window.Capacitor&&window.Capacitor.registerPlugin),native:!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()),pro:!!window.FMC_PRO,obd:!!(window.FMC_OBD&&window.FMC_OBD.native)}));
console.log('www',JSON.stringify(r),errs);
await b.close();if(r.reg!=="function"||!r.native||!r.pro||!r.obd)process.exit(1)})();
