const CACHE = "ema-v92";
const CDN_CACHE = "ema-cdn-v1";
const SHELL = ["./", "./app-data.js?v=90", "./app.js?v=90", "./manifest.json", "./icon.svg", "./icon-maskable.svg"];

function store(key, res){
  if(!res || !res.ok || res.redirected) return res;
  const copy = res.clone();
  caches.open(CACHE).then((c) => c.put(key, copy)).catch(()=>{});
  return res;
}

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) =>
      Promise.all(SHELL.map((u) => fetch(u, {cache:"reload"}).then((r) => (r && r.ok && !r.redirected) ? c.put(u, r) : null).catch(() => null)))
    ).then(() => self.skipWaiting()).catch(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== CDN_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
      .catch(()=>{})
  );
});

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

  if (req.mode === "navigate") {
    // الصفحة من الكاش فورًا (مفيش شبكة أصلًا)، والتحديث في الخلفية
    e.respondWith((async function(){
      const key = new URL("./", self.location.href).href;
      let hit = null;
      try{ hit = await caches.match(key); }catch(err){}
      const net = fetch(req, {cache:"no-store"}).then((res) => {
        if(res && res.ok && !res.redirected){ const copy = res.clone(); caches.open(CACHE).then((c)=>c.put(key, copy)).catch(()=>{}); }
        return res;
      }).catch(() => null);
      if(hit) return hit;
      const fresh = await net;
      if(fresh) return fresh;
      return new Response("<!doctype html><meta charset=utf-8><p style=\"font-family:sans-serif;padding:24px\">محتاج نت عشان تفتح</p>", {status:200, headers:{"Content-Type":"text/html; charset=utf-8"}});
    })());
    return;
  }

  if (url.search.indexOf("v=") !== -1) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => store(req, res))));
    return;
  }
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy)).catch(()=>{});
      return res;
    }).catch(() => hit))
  );
});
