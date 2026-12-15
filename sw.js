'use strict';
const prefix='korgi-run-'+self.registration.scope+'-';
const cacheName=prefix+'1-b587dc342085e612';
const home=new URL('index.html',self.registration.scope).href;
const files=[home,'./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>
    cache.addAll(files.map(url=>new Request(url,{cache:'reload'})))
  ).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>
    Promise.all(keys.filter(key=>key.startsWith(prefix)&&key!==cacheName).map(key=>caches.delete(key)))
  ).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return;
  const url=new URL(request.url);
  url.search='';
  const path=url.href===self.registration.scope?home:url.href;
  event.respondWith(caches.open(cacheName).then(cache=>cache.match(path)).then(hit=>hit||fetch(request)));
});
