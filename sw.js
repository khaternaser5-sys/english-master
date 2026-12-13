const CACHE = "ema-v78";
const CDN_CACHE = "ema-cdn-v1";
const SHELL = ["./", "./index.html", "./app-data.js?v=78", "./app.js?v=78", "./manifest.json", "./icon.svg", "./icon-maskable.svg"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).catch(()=>{}).then(() => self.skipWaiting()));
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

function put(key, res){
  if(res && res.ok){ const copy=res.clone(); caches.open(CACHE).then((c)=>c.put(key, copy)).catch(()=>{}); }
  return res;
}

// stale-while-revalidate: الفتحة الجديدة من الكاش فورًا، والتحديث في الخلفية
function swr(req, key){
  return caches.match(key||req).then((hit)=>{
    const net = fetch(req, {cache:"no-store"}).then((res)=>put(key||req, res)).catch(()=>hit);
    return hit || net;
  });
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (/(^|\.)gstatic\.com$/.test(url.hostname) || /(^|\.)jsdelivr\.net$/.test(url.hostname)) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CDN_CACHE).then((c) => c.put(req, copy)).catch(()=>{});
      return res;
    }).catch(() => hit)));
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (req.mode === "navigate") { e.respondWith(swr(req, "./index.html")); return; }
  // ملفات بإصدار (?v=) ثابتة — كاش أولًا
  if (url.search.indexOf("v=") !== -1) { e.respondWith(swr(req)); return; }
  if (/\.(js|css|json|webmanifest)$/.test(url.pathname) || url.pathname.endsWith("/")) { e.respondWith(swr(req)); return; }
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy)).catch(()=>{});
      return res;
    }).catch(() => hit))
  );
});
