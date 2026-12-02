const CACHE='pmh-shell-v3';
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
  // Never cache or replace the admin route with the customer menu.
  if(request.mode==='navigate'&&url.pathname.endsWith('/admin.html')){
    event.respondWith(fetch(request));
    return;
  }
  // Keep an offline fallback only for the customer home page.
  if(request.mode==='navigate'&&(url.href===ROOT||url.pathname.endsWith('/index.html'))){
    event.respondWith(fetch(request).then(response=>{
      if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(ROOT,copy));}
      return response;
    }).catch(()=>caches.match(ROOT)));
  }
});
