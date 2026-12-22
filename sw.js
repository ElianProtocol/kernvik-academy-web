'use strict';
const VERSION='2ea4c22e1c00ed96', PREFIX='kernvik-private-shell-', CACHE=PREFIX+VERSION;
const ROOT=new URL(self.registration.scope);
const FILES=["index.html", "watchlist.html", "manifest.webmanifest", "assets/cloud-sync.js", "assets/dstu-formula.js", "assets/dstu-frame.html", "assets/dstu-labs.js", "assets/dstu-sql.js", "assets/dstu.css", "assets/dstu.js", "assets/gate.css", "assets/gate.js", "assets/icon-192.png", "assets/icon-512.png", "assets/integrated.css", "assets/integrated.js", "assets/library.css", "assets/library.js", "assets/notes.css", "assets/notes.js", "assets/private-cache.js", "assets/pwa.css", "assets/pwa.js", "assets/sql-js-LICENSE.txt", "assets/sql-wasm.js", "assets/sql-wasm.wasm", "assets/sync-core.js", "assets/sync.css", "assets/work.js"];
const URLS=FILES.map(path=>new URL(path,ROOT).href);
const KNOWN=new Set(URLS);
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(URLS.map(url=>new Request(url,{cache:'no-store'})));await self.skipWaiting()} )()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{await Promise.all((await caches.keys()).filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim()})()));
self.addEventListener('message',event=>{if(event.data?.type==='ACTIVATE')event.waitUntil(self.skipWaiting())});
self.addEventListener('fetch',event=>{const req=event.request;if(req.method!=='GET')return;const url=new URL(req.url);if(url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname))return;
let key=url.href;
if(req.mode==='navigate'){if(url.pathname===ROOT.pathname)key=new URL('index.html',ROOT).href;else{url.search='';key=url.href;}}
if(!KNOWN.has(key))return;
event.respondWith((async()=>{const cache=await caches.open(CACHE);return (await cache.match(key))||fetch(req)})());
});
self.addEventListener('message',event=>{
 if(event.data?.type!=='KV_CHECK'||!event.ports[0])return;
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  const hits=await Promise.all(URLS.map(async url=>(await cache.match(url))?.ok));
  event.ports[0].postMessage({total:hits.length,count:hits.filter(Boolean).length,version:VERSION});
 })());
});
