// Keeps the app working offline: app files are cached on first visit.
const CACHE = "fix-my-car-v30";
const FILES = ["./", "index.html", "app.js", "data.js", "where.js", "detail.js", "sketch.js", "carspec.js", "garage.js", "checks.js", "mot.js", "workshop.js", "diag.js", "symptoms.js", "obd.js", "obdui.js", "dtc/index.json", "lang/ar.js", "lang/es.js", "lang/de.js", "lang/fr.js", "about.html", "privacy.html", "terms.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request))
  );
});
