const CACHE='pmh-shell-v5';
const ROOT=new URL('./',self.registration.scope).href;
self.addEventListener('install',event=>{
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then(cache=>cache.add(new Request(ROOT,{cache:'reload'}))));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin)return;
  // Admin must always use the network and must never be served from the customer cache.
  if(request.mode==='navigate'&&url.pathname.endsWith('/admin.html')){
    event.respondWith(fetch(request));
    return;
  }
  // Customer menu: show the cached shell immediately, then refresh it for the next visit.
  if(request.mode==='navigate'&&(url.href===ROOT||url.pathname.endsWith('/index.html'))){
    event.respondWith(caches.open(CACHE).then(cache=>cache.match(ROOT).then(cached=>{
      const update=fetch(request).then(response=>{
        if(response.ok)cache.put(ROOT,response.clone());
        return response;
      }).catch(()=>cached||Response.error());
      return cached||update;
    }).catch(()=>cache.match(ROOT))));
  }
});
