const cacheName='rupee-v1';
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(['./','./index.html','./coin.svg','./manifest.webmanifest'])));
self.onfetch=e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope)||u.search)return;
 e.respondWith(fetch(e.request).then(async r=>{
 if(r.ok)await (await caches.open(cacheName)).put(e.request,r.clone());
 return r
 }).catch(()=>caches.open(cacheName).then(c=>c.match(e.request))));
};