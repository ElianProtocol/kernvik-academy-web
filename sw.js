'use strict';
const VERSION='9243648c4c14e97d', PREFIX='kernvik-private-shell-', CACHE=PREFIX+VERSION;
const ROOT=new URL(self.registration.scope);
const FILES=["index.html", "watchlist.html", "manifest.webmanifest", "assets/career-engine.js", "assets/career.css", "assets/career.js", "assets/cdc.css", "assets/cdc.js", "assets/cloud-sync.js", "assets/dstu-formula.js", "assets/dstu-frame.html", "assets/dstu-labs.js", "assets/dstu-sql.js", "assets/dstu.css", "assets/dstu.js", "assets/gate.css", "assets/gate.js", "assets/homelab.css", "assets/homelab.js", "assets/icon-192.png", "assets/icon-512.png", "assets/integrated.css", "assets/integrated.js", "assets/library.css", "assets/library.js", "assets/notes.css", "assets/notes.js", "assets/private-cache.js", "assets/pwa.css", "assets/pwa.js", "assets/sql-js-LICENSE.txt", "assets/sql-wasm.js", "assets/sql-wasm.wasm", "assets/sync-core.js", "assets/sync.css", "assets/work.js"], HASHES=["a0168744843f5809518daedc7aef6e6076206faa3f07e48966fb671e87fee389", "a0168744843f5809518daedc7aef6e6076206faa3f07e48966fb671e87fee389", "7e23b5fc08ba3c85316280f93ec249eb51938e1c9c5b6f9f6aa9a38cb2eb1ad9", "e6b7fd815592fed88dabb1fda637434de9f563e953561b06e494970775125dca", "0761efdb8036be73c039b697fd213695bfaf307ffa34b4b7b95b7902f4020274", "2ff6a7344ebaf5fc5d6fced554b55ada9d91032cc7218da7a5798f6add510890", "d724bdf513439861ad7648251b78c624e36672234a8064681ac37212c42e62e8", "7d8d1eddeeea2f77e01aa8991bb3db8cdd8ad371b197466c118988fb1b657f59", "2fccc7c2254a0717630f383e10037edf50c13849406ad4d397b2e06ccb53f647", "ff6466ba13f695e884ef05c1a349b798f0be9179229fc27e6f7897b9774b7d7e", "667f232123ed63bb959f73ad1b012f8eb4e9adae9e77f9665c4453814fb44dfc", "2a04a3b308be2e0f7fdc3ec8df98dca8b0e8e33deec340f778c56ebed8f512c7", "ea39257b9be1cfd1ac931f3fed532cf52b070dea8b1513be6d74eaa224a5394a", "146a95737bb56cc881117a72dd9b33028e270b354608c80978d6997097f2268f", "b7f61bdfbfa633e558ccf2a1c6f36a0351544f319eb1ac2e12ebb5c7ba924dee", "5da51c48a07d045969b3e5cd050ee15ff701e4b003d251c13d7636d3fbb5d10e", "ffb6caabe0ab58b0df1c5a3530fdcaa22e627d893d61973906d34eac050e9585", "ba83586daea342406d90a77575e039714f6044521bdfd3403b71a6f143fbbff3", "8cab417b11b9f05387420d0d80579c608c191323731a32b233305623f0b9fa62", "7e3a4f2e7e31617bd1b721c3a4fe045bc6f76a1c5f4f15172a101c86affda924", "26eb3a4432f7b94d1dba9b369c9f6dc166dfe91f3c7e046c8dce35208bda2d04", "b754b797657cb83820b03f0176dca72b4e61c3992083280018778abea10f1eb7", "aa7386cccb557622b13cbc0e0c0852f84e4fea8f05ac0c052204154cf7c6ad68", "97ccc3b330c0a3614dc2dd0540b901549cc8d129bd5eff94e558f8abad9e10e3", "dcc2c4bf7bae199c3b5a8e8947d084533086e554ae3da1fd049bc038b025bbd0", "dd3624916f5a8f21276d11c7dd1d1d17966b683405ddc76ac59a3be8373753c2", "9c793897dc8f07955feae38af04ce2f8aa26c055699d0b86d97365ed971ca0f8", "774a724575da97a6474a5cc5c59633b45611f6c411c8b8c3afcc00153787b79d", "e04aebd40d89fe9e0a0bdd7b3555435e40264d73e6290e3b6ebdbea74eb5c56f", "aac54922e4b29a34a37ea98a39e6a0ae490f6ca5e3ac5bf42f04ffbaa8bd3f25", "60a3f6e4d7b29b4321359e683b36cf198d24f58e24582070f56e6fa89d5ee2be", "d6a9cc234ef1104c49d5c3756bc5c85e312213e9d072fdcdb4523089a51d0fcd", "6918fd54c1192011b85af0365a819411285bb5579b9ae6a7308778a1750a2765", "c469ceb00cdd75bf685a77880fefd260c28eaccf3cb5effbb24040ac54fc956c", "a50a30d939ba4838de0137f704e3359b02686a45066652e1bcfa8f290fbf8a97", "a3ce6f48e95e4a8105c0302569bc70b5ba5c60d7142406752a74fb770d43b498"];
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
