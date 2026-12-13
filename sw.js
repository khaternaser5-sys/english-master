const CACHE = "ema-v76";
const CDN_CACHE = "ema-cdn-v1";
const ASSETS = ["./", "./index.html", "./app-data.js", "./app-data-2.js", "./app.js", "./path.js", "./tests-data.js", "./tests.js", "./study.js", "./auth.js", "./manifest.json", "./icon.svg", "./icon-maskable.svg"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).catch(()=>{}).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== CDN_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(() => self.clients.matchAll({type:"window"}).then((cs)=>cs.forEach((c)=>c.postMessage({type:"ema-sw-updated",cache:CACHE}))))
      .catch(()=>{})
  );
});

function netFirst(req, key){
  return fetch(req, {cache:"no-store"}).then((res)=>{
    if(res && res.ok){ const copy=res.clone(); caches.open(CACHE).then((c)=>c.put(key||req, copy)).catch(()=>{}); }
    return res;
  }).catch(()=>caches.match(key||req).then((r)=>r||caches.match("./index.html")));
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (/(^|\.)gstatic\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CDN_CACHE).then((c) => c.put(req, copy)).catch(()=>{});
      return res;
    }).catch(() => hit)));
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (req.mode === "navigate") { e.respondWith(netFirst(req, "./index.html")); return; }
  if (/\.(js|css|json|webmanifest)$/.test(url.pathname) || url.pathname.endsWith("/")) { e.respondWith(netFirst(req)); return; }
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy)).catch(()=>{});
      return res;
    }).catch(() => hit))
  );
});
