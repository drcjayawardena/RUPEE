const cacheName='rupee-shell-v2'
const shell=['./','./index.html','./coin.svg','./manifest.webmanifest']
self.oninstall=e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(shell.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))
 await self.skipWaiting()
})())
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return
 const path='./'+url.pathname.slice(new URL(self.registration.scope).pathname.length)
 if(!shell.includes(path))return
 e.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  const key=path==='./index.html'?'./':path
  try{
   const response=await fetch(e.request,{cache:'no-cache'})
   if(response.ok&&!response.redirected)await cache.put(key,response.clone()).catch(()=>{})
   if(response.status>=500)return (await cache.match(key))||response
   return response
  }catch{
   return (await cache.match(key))||Response.error()
  }
 })())
}
