'use strict';
const VERSION='b0ee7a136f16d004', PREFIX='kernvik-private-shell-', CACHE=PREFIX+VERSION;
const ROOT=new URL(self.registration.scope);
const FILES=["index.html", "watchlist.html", "manifest.webmanifest", "assets/cloud-sync.js", "assets/dstu-formula.js", "assets/dstu-frame.html", "assets/dstu-labs.js", "assets/dstu-sql.js", "assets/dstu.css", "assets/dstu.js", "assets/gate.css", "assets/gate.js", "assets/icon-192.png", "assets/icon-512.png", "assets/integrated.css", "assets/integrated.js", "assets/library.css", "assets/library.js", "assets/notes.css", "assets/notes.js", "assets/private-cache.js", "assets/pwa.css", "assets/pwa.js", "assets/sql-js-LICENSE.txt", "assets/sql-wasm.js", "assets/sql-wasm.wasm", "assets/sync-core.js", "assets/sync.css", "assets/work.js"], HASHES=["e4e9e264ff724989db5a0383655e33d8864e88c086af7fb184801c8e2f1a6617", "e4e9e264ff724989db5a0383655e33d8864e88c086af7fb184801c8e2f1a6617", "7e23b5fc08ba3c85316280f93ec249eb51938e1c9c5b6f9f6aa9a38cb2eb1ad9", "27134a99c196fc3afd9aa59f5202903e3f9a1dd184d165e3d0c72cec03ecccfd", "ff6466ba13f695e884ef05c1a349b798f0be9179229fc27e6f7897b9774b7d7e", "667f232123ed63bb959f73ad1b012f8eb4e9adae9e77f9665c4453814fb44dfc", "2a04a3b308be2e0f7fdc3ec8df98dca8b0e8e33deec340f778c56ebed8f512c7", "ea39257b9be1cfd1ac931f3fed532cf52b070dea8b1513be6d74eaa224a5394a", "146a95737bb56cc881117a72dd9b33028e270b354608c80978d6997097f2268f", "b7f61bdfbfa633e558ccf2a1c6f36a0351544f319eb1ac2e12ebb5c7ba924dee", "5da51c48a07d045969b3e5cd050ee15ff701e4b003d251c13d7636d3fbb5d10e", "7a4d4b315b8fc8f5c6ac11ad54d49cf6f656b5fbd6bcd6754c455be8a8a049dd", "7e3a4f2e7e31617bd1b721c3a4fe045bc6f76a1c5f4f15172a101c86affda924", "26eb3a4432f7b94d1dba9b369c9f6dc166dfe91f3c7e046c8dce35208bda2d04", "9c2f42f910e14f787e522a07ce58335da6477d6894054bf0fc668a732273efba", "a0ecea87477164c1d7eda5aec1f0ad4c50b22fd49237eddb5f4d0cda0f40b914", "1e2f6e0cf7768da3a954dcb36845536a0ebb9673b2ad30d4fdad4d05929467f8", "f242f916762e8f69b096c95089d609c3e9b6eaf8462c11bb09aa6c5397660b6b", "dd3624916f5a8f21276d11c7dd1d1d17966b683405ddc76ac59a3be8373753c2", "2e9908270de8b15d6343f82f59b8e486968dce0447fa3c7d76d5bd8d56d7d0ac", "774a724575da97a6474a5cc5c59633b45611f6c411c8b8c3afcc00153787b79d", "e04aebd40d89fe9e0a0bdd7b3555435e40264d73e6290e3b6ebdbea74eb5c56f", "aac54922e4b29a34a37ea98a39e6a0ae490f6ca5e3ac5bf42f04ffbaa8bd3f25", "60a3f6e4d7b29b4321359e683b36cf198d24f58e24582070f56e6fa89d5ee2be", "d6a9cc234ef1104c49d5c3756bc5c85e312213e9d072fdcdb4523089a51d0fcd", "6918fd54c1192011b85af0365a819411285bb5579b9ae6a7308778a1750a2765", "05fb0427d9061da3011d92b9854d266610cfe92de769fd6df7a6c1cca0ffd34b", "a50a30d939ba4838de0137f704e3359b02686a45066652e1bcfa8f290fbf8a97", "b2c92252247c45a31c04f7be8236d8cb471f6489470ec56d3059413479fb80dc"];
async function intact(r,i){
 if(!r?.ok)return false;
 const bytes=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')===HASHES[i];
}
const URLS=FILES.map(path=>new URL(path,ROOT).href);
const KNOWN=new Set(URLS);
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(URLS.map(url=>new Request(url,{cache:'no-store'})));if(!(await Promise.all(URLS.map(async(url,i)=>intact(await cache.match(url),i)))).every(Boolean))throw Error('Incomplete shell');await self.skipWaiting()} )()));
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
  let fixed=0;
  const hits=await Promise.all(URLS.map(async(url,i)=>{
   try{
    if(await intact(await cache.match(url),i))return true;
    if(event.data.repair!==true)return false;
    const fresh=await fetch(url,{cache:'no-store',redirect:'error'});
    if(!await intact(fresh.clone(),i))return false;
    await cache.put(url,fresh);fixed++;return true;
   }catch{return false}
  }));
  event.ports[0].postMessage({fixed,total:hits.length,count:hits.filter(Boolean).length,version:VERSION});
 })());
});
