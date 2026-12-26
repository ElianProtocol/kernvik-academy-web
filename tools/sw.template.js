'use strict';
const VERSION='__VERSION__', PREFIX='kernvik-private-shell-', CACHE=PREFIX+VERSION;
const ROOT=new URL(self.registration.scope);
const FILES=__FILES__, HASHES=__HASHES__;
async function intact(r,i){
 if(!r?.ok)return false;
 const bytes=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')===HASHES[i];
}
const URLS=FILES.map(path=>new URL(path,ROOT).href);
const KNOWN=new Map(URLS.map((url,i)=>[url,i]));
const previousCaches=async()=> (await caches.keys()).filter(k=>k.startsWith(PREFIX)&&k!==CACHE).reverse();
async function priorAsset(url,i){
 for(const name of await previousCaches()){
  const prior=await (await caches.open(name)).match(url);
  if(prior&&await intact(prior.clone(),i))return prior;
 }
 return null;
}
// Update the public shell atomically. Reuse unchanged, hash-verified assets from the prior shell.
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 const old=await previousCaches();
 try{
  for(let offset=0;offset<URLS.length;offset+=4){
   // Let every parallel write settle before deleting an incomplete staging cache.
   const batch=await Promise.allSettled(URLS.slice(offset,offset+4).map(async(url,j)=>{
    const i=offset+j;
    for(const name of old){
     const prior=await (await caches.open(name)).match(url);
     if(prior&&await intact(prior.clone(),i)){await cache.put(url,prior);return}
    }
    const fresh=await fetch(url,{cache:'no-store',redirect:'error'});
    if(!await intact(fresh.clone(),i))throw Error('Incomplete shell: '+url);
    await cache.put(url,fresh);
   }));
   const rejected=batch.find(r=>r.status==='rejected');
   if(rejected)throw rejected.reason;
  }
  // Existing lesson tabs remain on the old complete shell until a safe activation.
 }catch(e){await caches.delete(CACHE);throw e}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const previous=(await caches.keys()).filter(k=>k.startsWith(PREFIX)&&k!==CACHE);
 // Retain one prior shell for recovery; never touch user material/video caches.
 await Promise.all(previous.slice(0,-1).map(k=>caches.delete(k)));
 await self.clients.claim()
})()));
self.addEventListener('message',event=>{
 if(event.data?.type!=='ACTIVATE')return;
 event.waitUntil((async()=>{
  // Force activation only when no other Academy tab can still be editing a lesson.
  const clients=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).filter(c=>{
   if(c.frameType==='nested')return false;
   const url=new URL(c.url);
   return url.origin===ROOT.origin&&url.pathname.startsWith(ROOT.pathname);
  });
  const reply=event.ports?.[0];
  if(clients.some(c=>c.id!==event.source?.id)){
   reply?.postMessage({ok:false,reason:'other-tabs'});
   return;
  }
  reply?.postMessage({ok:true});
  await self.skipWaiting();
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const url=new URL(req.url);if(url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname))return;
 url.search='';
 const key=req.mode==='navigate'&&url.pathname===ROOT.pathname?new URL('index.html',ROOT).href:url.href;
 const i=KNOWN.get(key);if(i===undefined)return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const local=await cache.match(key);
  if(local&&await intact(local.clone(),i))return local;
  // Never mix releases if the current entry is missing or damaged. An unchanged
  // asset from the preceding shell is safe only when its byte hash matches.
  let response=await priorAsset(key,i);
  if(!response){
   try{
    const fresh=await fetch(key,{cache:'no-store',redirect:'error'});
    if(await intact(fresh.clone(),i))response=fresh;
   }catch{}
  }
  if(!response)return new Response('Ресурс офлайн-копии повреждён или недоступен. Подключись к интернету и повтори проверку.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
  try{await cache.put(key,response.clone())}catch{}
  return response;
 })());
});
self.addEventListener('message',event=>{
 if(event.data?.type!=='KV_CHECK'||!event.ports[0])return;
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  let fixed=0;
  const hits=[];
  for(let offset=0;offset<URLS.length;offset+=4){
   const batch=await Promise.all(URLS.slice(offset,offset+4).map(async(url,j)=>{
   const i=offset+j;
   try{
    if(await intact(await cache.match(url),i))return true;
    if(event.data.repair!==true)return false;
    const fresh=await fetch(url,{cache:'no-store',redirect:'error'});
    if(!await intact(fresh.clone(),i))return false;
    await cache.put(url,fresh);fixed++;return true;
   }catch{return false}
  }));
   hits.push(...batch);
  }
  event.ports[0].postMessage({fixed,total:hits.length,count:hits.filter(Boolean).length,version:VERSION});
 })());
});
