const cacheName='nutri-core-v7-'+self.registration.scope;
const files=['./','./index.html','./icon.png','./app.webmanifest','./reader-3.1.9.js','./reader-3.1.9.wasm'].map(path=>new URL(path,self.registration.scope).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const req=event.request, url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 const key=files.find(f=>new URL(f).pathname===url.pathname);
 if(!key)return;
 event.respondWith((async()=>{
   if(key.endsWith('.wasm')||key.endsWith('.js')){
     const hit=await caches.match(key,{cacheName});if(hit)return hit
   }
   try {
     const response=await fetch(req,{cache:'no-store'});
     if(response.ok&&!response.redirected){
       try{const cache=await caches.open(cacheName);await cache.put(key,response.clone())}catch{}
     }
     return response
   } catch {
     const cache=await caches.open(cacheName);
     return (await cache.match(key))||Response.error()
   }
 })());
});
