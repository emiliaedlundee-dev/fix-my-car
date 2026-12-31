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
  const FALLBACK_PRICE = "59 kr";
  // Workshop subscription (Play Console > Monetize > Subscriptions): product id and its base plan id.
  const PRO_ID = "workshop";
  const PRO_PLAN = "monthly";
  const PRO_FALLBACK = "149 kr";
  // -------------------------------------------------------------------------

  const AdMob = Cap.registerPlugin("AdMob");
  const Store = Cap.registerPlugin("NativePurchases");
  const KEY = "fixcar.noads";

  // Texts for the "Remove ads" bar and dialog. Other languages come from the
  // language pack (LP[code].native) and fall back to English.
  const N = {
    en: { bar: "Remove ads for {p} ›", h: "Remove ads", txt: "Pay {p} once and the ads are gone for good, including in future updates. It also helps us add more cars and repair guides.", buy: "Buy for {p}", rest: "Restore purchase", priv: "Ad privacy settings", close: "Close", opening: "Opening Google Play…", pending: "Payment is pending. The ads disappear when it is done.", thanks: "Thank you! The ads are gone.", failed: "The purchase was not completed.", checking: "Checking…", restored: "Purchase restored. The ads are gone.", none: "No purchase found on this Google account." },
    sv: { bar: "Ta bort reklamen för {p} ›", h: "Ta bort reklam", txt: "Betala {p} en gång så försvinner reklamen för alltid, även i framtida uppdateringar. Du hjälper oss också att lägga till fler bilar och guider.", buy: "Köp för {p}", rest: "Återställ köp", priv: "Integritetsval för reklam", close: "Stäng", opening: "Öppnar Google Play…", pending: "Betalningen behandlas. Reklamen försvinner när den är klar.", thanks: "Tack! Nu är reklamen borta.", failed: "Köpet genomfördes inte.", checking: "Kontrollerar…", restored: "Köpet är återställt. Reklamen är borta.", none: "Hittade inget köp på det här Google-kontot." }
  };
  const lang = () => {
    const h = document.documentElement.lang;
    if (h) return h;
    try { const v = localStorage.getItem("fixcar.lang"); if (v) return v; } catch (e) {}
    return (navigator.language || "en").toLowerCase().slice(0, 2);
  };
  const t = k => {
    const l = lang();
    const d = N[l] || (typeof LP !== "undefined" && LP[l] && LP[l].native) || N.en;
    return (d[k] || N.en[k]).replace("{p}", price);
  };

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
    bar.textContent = t("bar");
    $("h2").textContent = t("h");
    $(".txt").textContent = t("txt");
    $(".buy").textContent = t("buy");
    $(".rest").textContent = t("rest");
    $(".priv").textContent = t("priv");
    $(".priv").style.display = privacyNeeded ? "block" : "none";
    $(".close").textContent = t("close");
  };
  const msg = s => { $(".msg").textContent = s || ""; };
  const open = () => { draw(); msg(""); dlg.classList.add("open"); };
  const close = () => dlg.classList.remove("open");

  bar.addEventListener("click", open);
  $(".close").addEventListener("click", close);
  dlg.addEventListener("click", e => { if (e.target === dlg) close(); });
  window.addEventListener("hashchange", () => { if (dlg.classList.contains("open")) close(); });
  // The app redraws text when the language changes; keep ours in step.
  document.addEventListener("fmc-lang", () => setTimeout(draw, 50));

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

  // ---- Workshop subscription ------------------------------------------------
  const PRO_KEY = "fixcar.pro";
  let proPrice = PRO_FALLBACK;
  const setPro = v => { try { v ? localStorage.setItem(PRO_KEY, "1") : localStorage.removeItem(PRO_KEY); } catch (e) {} };
  const hasPro = () => { try { return localStorage.getItem(PRO_KEY) === "1"; } catch (e) { return false; } };
  const proOwned = list => (list || []).some(p => p.productIdentifier === PRO_ID && (p.purchaseState === "PURCHASED" || p.purchaseState === "1" || p.purchaseState === 1));
  async function checkPro() {
    try { const r = await Store.getPurchases({ productType: "subs" }); const on = proOwned(r.purchases); setPro(on); return on; }
    catch (e) { return hasPro(); } // offline: trust what we saved
  }
  window.FMC_PRO = {
    native: true,
    active: hasPro,
    price: () => proPrice,
    check: checkPro,
    async buy() {
      const tr = await Store.purchaseProduct({ productIdentifier: PRO_ID, planIdentifier: PRO_PLAN, productType: "subs" });
      if (tr && (tr.purchaseState === "PENDING" || tr.purchaseState === "2")) return "pending";
      await checkPro(); if (hasPro()) await removeAds();
      return hasPro() ? "ok" : "failed";
    },
    async restore() { try { await Store.restorePurchases(); } catch (e) {} const on = await checkPro(); if (on) await removeAds(); return on; },
    manage() { window.open("https://play.google.com/store/account/subscriptions?sku=" + PRO_ID + "&package=se.emiliaedlundee.fixmycar", "_blank"); },
  };
  async function loadProPrice() {
    try {
      const r = await Store.getProducts({ productIdentifiers: [PRO_ID], productType: "subs" });
      const p = (r.products || []).find(x => x.identifier === PRO_PLAN) || (r.products || [])[0];
      if (p && p.priceString) proPrice = p.priceString;
    } catch (e) {}
  }

  async function checkPurchases() {
    try {
      const r = await Store.getPurchases({ productType: "inapp" });
      if (owned(r.purchases)) { await removeAds(); return true; }
      if (await checkPro()) { await removeAds(); return true; } // workshop subscribers get no ads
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
    if (busy) return; busy = true; msg(t("opening"));
    try {
      const tr = await Store.purchaseProduct({ productIdentifier: PRODUCT_ID, productType: "inapp" });
      if (tr && (tr.purchaseState === "PENDING" || tr.purchaseState === "2")) {
        msg(t("pending"));
      } else {
        await removeAds(); msg(t("thanks")); setTimeout(close, 1500);
      }
    } catch (e) {
      msg(t("failed"));
    }
    busy = false;
  });

  $(".rest").addEventListener("click", async () => {
    if (busy) return; busy = true; msg(t("checking"));
    try { await Store.restorePurchases(); } catch (e) {}
    if (await checkPurchases()) { msg(t("restored")); setTimeout(close, 1500); }
    else msg(t("none"));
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
    loadProPrice();
    document.dispatchEvent(new Event("fmc-pro"));
    if (!paid) startAds();
  }

  if (document.readyState === "complete") start();
  else window.addEventListener("load", start);
})();
