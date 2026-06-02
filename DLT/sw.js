// Service Worker：缓存应用外壳，支持离线打开（数据用页面内 localStorage 缓存）
const CACHE='lotto-v1';
const ASSETS=[
  './','./index.html','./manifest.webmanifest',
  './icons/icon-192.png','./icons/icon-512.png','./icons/icon-180.png','./icons/maskable-512.png'
];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  // 仅缓存本站同源静态资源；对 500彩票网/代理的抓取请求一律走网络，不缓存
  if(url.origin!==self.location.origin){ return; }
  e.respondWith(
    caches.match(e.request).then(cached=>cached||fetch(e.request).then(res=>{
      const copy=res.clone();
      if(res.ok&&e.request.method==='GET'){caches.open(CACHE).then(c=>c.put(e.request,copy));}
      return res;
    }).catch(()=>cached))
  );
});
