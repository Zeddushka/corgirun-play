'use strict';
const prefix='korgi-run-'+self.registration.scope+'-';
const build='16-2c5733c6f48f597e';
const cacheName=prefix+build;
const home=new URL('index.html',self.registration.scope).href;
const files={"index.html":"sha256-y9QgFcD0BDbBg3NC4qQG4OoUC4VA3sfodA1CCAuvrQg=","manifest.webmanifest":"sha256-icwWhn8kC0SvJxGqrZVxvwCZnxb3mb5n9MZy/KZEtSg=","icon-192.png":"sha256-fPUatY0xW56Ga9ZTX+41mj8DZ8LyUA7FaSpbdDRMRpE=","icon-512.png":"sha256-Y46FVH1aYeMOrIhpU9uWs3bEA6126NulywOrSsCnAvQ="};
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheName);
    try {
      // A stale or incomplete response must never replace a playable copy.
      await cache.addAll(Object.entries(files).map(([url,integrity])=>
        new Request(url,{cache:'reload',integrity})));
    } catch (error) {
      await caches.delete(cacheName);
      throw error;
    }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>
    Promise.all(keys.filter(key=>key.startsWith(prefix)&&key!==cacheName).map(key=>caches.delete(key)))
  ).then(()=>self.clients.claim()));
});
self.addEventListener('message',event=>{
  if(event.data==='korgi:version' && event.source) {
    event.source.postMessage({type:'korgi:version',build});
  }
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return;
  const url=new URL(request.url);
  url.search='';
  const path=url.href===self.registration.scope?home:url.href;
  event.respondWith(caches.open(cacheName).then(cache=>cache.match(path)).then(hit=>hit||fetch(request)));
});
