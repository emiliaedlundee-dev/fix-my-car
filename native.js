// Only used inside the Android app (not on the website).
// Shows a banner ad at the bottom, asks for ad consent (EU/GDPR), and sells
// a one-time "Remove ads" purchase that turns the ads off for good.
(function () {
  "use strict";
  const Cap = window.Capacitor;
  if (!Cap || !Cap.isNativePlatform || !Cap.isNativePlatform()) return;

  // ---- Settings -----------------------------------------------------------
  // Banner ad unit ID from AdMob. The AdMob app ID is in
  // android/app/src/main/res/values/strings.xml.
  // Google's test banner, for trying things out: ca-app-pub-3940256099942544/6300978111 (with TESTING = true).
  const BANNER_ID = "ca-app-pub-6157165052179019/8324722190";
  const TESTING = false;
  // The product ID you create in Play Console (Monetize > In-app products).
  const PRODUCT_ID = "remove_ads";
  const FALLBACK_PRICE = "19 kr";
  // -------------------------------------------------------------------------

  const AdMob = Cap.registerPlugin("AdMob");
  const Store = Cap.registerPlugin("NativePurchases");
  const KEY = "fixcar.noads";

  const L = ["sv", "en", "ar"];
  const lang = () => {
    const h = document.documentElement.lang;
    if (L.includes(h)) return h;
    try { const v = localStorage.getItem("fixcar.lang"); if (L.includes(v)) return v; } catch (e) {}
    const n = (navigator.language || "").toLowerCase().slice(0, 2);
    return L.includes(n) ? n : "en";
  };
  const t = (en, s, ar) => { const l = lang(); return l === "sv" ? s : l === "ar" && ar ? ar : en; };

  let price = FALLBACK_PRICE;
  let bannerOn = false;
  let privacyNeeded = false;
  let busy = false;

  const css = document.createElement("style");
  css.textContent = `
  :root{--adh:0px}
  body.ads{padding-bottom:calc(var(--adh) + 46px)}
  body.ads .sticky{bottom:calc(var(--adh) + 42px)}
  #noads{position:fixed;left:0;right:0;bottom:var(--adh);z-index:40;display:none;align-items:center;justify-content:center;gap:8px;height:42px;border:0;width:100%;background:#0a1228;color:#ffc93c;font:600 15px Barlow,system-ui,sans-serif;cursor:pointer}
  body.ads #noads{display:flex}
  #noadsd{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(5,10,25,.6);padding:20px}
  #noadsd.open{display:flex}
  #noadsd .card{background:var(--bg,#fff);color:var(--ink,#17191c);border-radius:16px;max-width:380px;width:100%;padding:22px;box-shadow:0 20px 60px rgba(0,0,0,.4);font:16px/1.5 Barlow,system-ui,sans-serif}
  #noadsd h2{margin:0 0 6px;font:700 28px/1.1 "Barlow Condensed",Barlow,sans-serif}
  #noadsd p{margin:0 0 16px}
  #noadsd button{display:block;width:100%;min-height:48px;margin-top:10px;border-radius:12px;border:0;font:700 17px Barlow,sans-serif;cursor:pointer}
  #noadsd .buy{background:#1f5fd1;color:#fff}
  #noadsd .sec{background:transparent;color:#1f5fd1;border:2px solid #1f5fd1}
  #noadsd .plain{background:transparent;color:inherit;font-weight:600}
  #noadsd .msg{min-height:1.5em;color:#1f5fd1;font-weight:600;margin:10px 0 0}`;
  document.head.appendChild(css);

  const bar = document.createElement("button");
  bar.id = "noads";
  const dlg = document.createElement("div");
  dlg.id = "noadsd";
  dlg.innerHTML = `<div class="card" role="dialog" aria-modal="true">
    <h2></h2><p class="txt"></p>
    <button class="buy"></button><button class="sec rest"></button>
    <button class="sec priv"></button><button class="plain close"></button>
    <p class="msg" aria-live="polite"></p></div>`;
  document.body.append(bar, dlg);
  const $ = s => dlg.querySelector(s);

  const draw = () => {
    bar.textContent = t(`Remove ads for ${price} ›`, `Ta bort reklamen för ${price} ›`, `إزالة الإعلانات مقابل ${price} ‹`);
    $("h2").textContent = t("Remove ads", "Ta bort reklam", "إزالة الإعلانات");
    $(".txt").textContent = t(
      `Pay ${price} once and the ads are gone for good, including in future updates. It also helps us add more cars and repair guides.`,
      `Betala ${price} en gång så försvinner reklamen för alltid, även i framtida uppdateringar. Du hjälper oss också att lägga till fler bilar och guider.`,
      `ادفع ${price} مرة واحدة فتختفي الإعلانات إلى الأبد، حتى في التحديثات القادمة. وتساعدنا أيضاً على إضافة المزيد من السيارات وأدلة الإصلاح.`);
    $(".buy").textContent = t(`Buy for ${price}`, `Köp för ${price}`, `اشترِ مقابل ${price}`);
    $(".rest").textContent = t("Restore purchase", "Återställ köp", "استعادة الشراء");
    $(".priv").textContent = t("Ad privacy settings", "Integritetsval för reklam", "إعدادات خصوصية الإعلانات");
    $(".priv").style.display = privacyNeeded ? "block" : "none";
    $(".close").textContent = t("Close", "Stäng", "إغلاق");
  };
  const msg = s => { $(".msg").textContent = s || ""; };
  const open = () => { draw(); msg(""); dlg.classList.add("open"); };
  const close = () => dlg.classList.remove("open");

  bar.addEventListener("click", open);
  $(".close").addEventListener("click", close);
  dlg.addEventListener("click", e => { if (e.target === dlg) close(); });
  window.addEventListener("hashchange", () => { if (dlg.classList.contains("open")) close(); });
  // The app redraws text when the language changes; keep ours in step.
  document.addEventListener("click", e => { if (e.target.closest && e.target.closest("[data-lang]")) setTimeout(draw, 50); });

  const hasNoAds = () => { try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; } };
  const setNoAds = v => { try { v ? localStorage.setItem(KEY, "1") : localStorage.removeItem(KEY); } catch (e) {} };

  const owned = list => (list || []).some(p => p.productIdentifier === PRODUCT_ID &&
    (p.purchaseState === "PURCHASED" || p.purchaseState === "1" || p.purchaseState === 1 || p.purchaseState === undefined));

  async function removeAds() {
    setNoAds(true);
    document.body.classList.remove("ads");
    document.documentElement.style.setProperty("--adh", "0px");
    if (bannerOn) { try { await AdMob.removeBanner(); } catch (e) {} bannerOn = false; }
  }

  async function checkPurchases() {
    try {
      const r = await Store.getPurchases({ productType: "inapp" });
      if (owned(r.purchases)) { await removeAds(); return true; }
      setNoAds(false); // e.g. refunded
      return false;
    } catch (e) {
      return hasNoAds(); // offline: trust what we saved
    }
  }

  async function loadPrice() {
    try {
      const r = await Store.getProducts({ productIdentifiers: [PRODUCT_ID], productType: "inapp" });
      const p = r.products && r.products[0];
      if (p && p.priceString) { price = p.priceString; draw(); }
    } catch (e) {}
  }

  $(".buy").addEventListener("click", async () => {
    if (busy) return; busy = true; msg(t("Opening Google Play…", "Öppnar Google Play…", "جارٍ فتح Google Play…"));
    try {
      const tr = await Store.purchaseProduct({ productIdentifier: PRODUCT_ID, productType: "inapp" });
      if (tr && (tr.purchaseState === "PENDING" || tr.purchaseState === "2")) {
        msg(t("Payment is pending. The ads disappear when it is done.", "Betalningen behandlas. Reklamen försvinner när den är klar.", "الدفع قيد المعالجة. ستختفي الإعلانات عند اكتماله."));
      } else {
        await removeAds(); msg(t("Thank you! The ads are gone.", "Tack! Nu är reklamen borta.", "شكراً! اختفت الإعلانات الآن.")); setTimeout(close, 1500);
      }
    } catch (e) {
      msg(t("The purchase was not completed.", "Köpet genomfördes inte.", "لم تكتمل عملية الشراء."));
    }
    busy = false;
  });

  $(".rest").addEventListener("click", async () => {
    if (busy) return; busy = true; msg(t("Checking…", "Kontrollerar…", "جارٍ التحقق…"));
    try { await Store.restorePurchases(); } catch (e) {}
    if (await checkPurchases()) { msg(t("Purchase restored. The ads are gone.", "Köpet är återställt. Reklamen är borta.", "تمت استعادة الشراء. اختفت الإعلانات.")); setTimeout(close, 1500); }
    else msg(t("No purchase found on this Google account.", "Hittade inget köp på det här Google-kontot.", "لم يتم العثور على أي شراء في حساب Google هذا."));
    busy = false;
  });

  $(".priv").addEventListener("click", async () => {
    try { await AdMob.showPrivacyOptionsForm(); } catch (e) {}
  });

  async function startAds() {
    let info;
    try {
      info = await AdMob.requestConsentInfo();
      if (info.isConsentFormAvailable && info.status === "REQUIRED") info = await AdMob.showConsentForm();
    } catch (e) { info = null; }
    privacyNeeded = !!(info && info.privacyOptionsRequirementStatus === "REQUIRED");
    draw();
    if (hasNoAds()) return;
    document.body.classList.add("ads"); // shows the "Remove ads" bar even if no ad loads
    if (!info || !info.canRequestAds) return;
    try {
      await AdMob.initialize();
      AdMob.addListener("bannerAdSizeChanged", s => {
        document.documentElement.style.setProperty("--adh", ((s && s.height) || 0) + "px");
      });
      await AdMob.showBanner({ adId: BANNER_ID, adSize: "ADAPTIVE_BANNER", position: "BOTTOM_CENTER", margin: 0, isTesting: TESTING });
      bannerOn = true;
      if (hasNoAds()) await removeAds(); // bought while the ad was loading
    } catch (e) {}
  }

  async function start() {
    draw();
    const paid = await checkPurchases();
    loadPrice();
    if (!paid) startAds();
  }

  if (document.readyState === "complete") start();
  else window.addEventListener("load", start);
})();
