/* MIZAN service worker — v18 (simplified, anti-stuck)
   Network-first without timeouts or preload races; cached shell only
   as offline fallback. No forced reloads. Data (IndexedDB) untouched. */
const CACHE = "mizan-v24-current-delete-1";
const ASSETS = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg", "./icon-192.png", "./icon-512.png", "./current-ledger.js", "./current-xlsx.js", "./current-ui.js", "./statement-report-2.js", "./statement-assets-0.bin", "./statement-assets-1.bin", "./statement-assets-2.bin", "./statement-assets-3.bin", "./statement-assets-4.bin", "./statement-assets-5.bin"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(ASSETS.map((u) => new Request(u, {cache:"reload"}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith("mizan-") && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (!url.href.startsWith(self.registration.scope) || url.pathname.endsWith("/sw.js")) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(e.request, {cache:"no-cache"});
      if (res && res.ok) cache.put(e.request, res.clone()).catch(()=>{});
      return res;
    } catch (err) {
      const hit = await cache.match(e.request, {ignoreSearch:true}) ||
                  (e.request.mode === "navigate" && (await cache.match("./index.html") || await cache.match("./")));
      if (hit) return hit;
      throw err;
    }
  })());
});
