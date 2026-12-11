const CACHE = "pesanin-v2";
const FILES = ["./src/lib/sound.js","./src/lib/drivers.js","./src/lib/vouchers.js","./src/data/generator.js","./src/components/foodSvg.js","./src/components/map.js","./src/lib/db.js","./src/pages/buyer.js","./src/pages/roles.js","./src/app.js","./", "./index.html", "./manifest.json", "./icons/icon-192.png", "./icons/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).catch(() => caches.match("./index.html")))
  );
});
