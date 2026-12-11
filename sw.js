// Bei Änderungen am App-Code Versionsnummer erhöhen.
const VERSION='v1';
const PREFIX='l4l-'+self.registration.scope+'-';
const CACHE=PREFIX+VERSION;
const ASSETS=['./','./index.html','./style.css','./app.js','./database.js','./reflection.js','./schedule.js','./schedule.json','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})));await self.skipWaiting()})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{
  const req=event.request;const url=new URL(req.url);const scope=self.registration.scope;
  if(req.method!=='GET'||!url.href.startsWith(scope))return;
  const schedule=new URL('schedule.json',scope).href;
  if(url.href===schedule){event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{const response=await fetch(req,{cache:'no-store'});if(!response.ok)throw new Error('Plan offline');await cache.put(schedule,response.clone());return response}catch{const old=await cache.match(schedule);if(!old)return new Response('Offline',{status:503});const headers=new Headers(old.headers);headers.set('X-L4L-Cached','1');return new Response(await old.arrayBuffer(),{status:200,headers})}
  })());return;}
  if(req.mode==='navigate'){event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(new URL('index.html',scope).href)||fetch(req)})());return;}
  if(ASSETS.some(path=>new URL(path,scope).href===url.href))event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(req)||fetch(req)})());
});
