'use strict';
const VERSION='f9a48a9f5c73ec45', PREFIX='kernvik-private-shell-', CACHE=PREFIX+VERSION;
const ROOT=new URL(self.registration.scope);
const MIGRATION_CACHE='kernvik-private-simulation-migration-v1', MIGRATION_URL=new URL('__kv_simulations_migrated__',ROOT).href;
const FILES=["index.html", "watchlist.html", "manifest.webmanifest", "assets/campus44.js", "assets/career-engine.js", "assets/career.css", "assets/career.js", "assets/cdc.css", "assets/cdc.js", "assets/cloud-sync.js", "assets/company49.css", "assets/company49.js", "assets/credit49.css", "assets/dstu-formula.js", "assets/dstu-frame.html", "assets/dstu-labs.js", "assets/dstu-sql.js", "assets/dstu.css", "assets/dstu.js", "assets/exam49.css", "assets/exam49.js", "assets/gate.css", "assets/gate.js", "assets/guide45.js", "assets/homelab.css", "assets/homelab.js", "assets/hub36.js", "assets/icon-192.png", "assets/icon-512.png", "assets/integrated.css", "assets/integrated.js", "assets/interview50.css", "assets/interview50.js", "assets/knowledge49-core.js", "assets/knowledge49.css", "assets/knowledge49.js", "assets/library.css", "assets/library.js", "assets/migration.js", "assets/notes.css", "assets/notes.js", "assets/portfolio50.css", "assets/portfolio50.js", "assets/private-cache.js", "assets/private-simulations.js", "assets/pro39.css", "assets/pro39.js", "assets/pwa.css", "assets/pwa.js", "assets/readiness50.css", "assets/readiness50.js", "assets/release.js", "assets/repeat50.css", "assets/repeat50.js", "assets/shift37.js", "assets/sql-js-LICENSE.txt", "assets/sql-wasm.js", "assets/sql-wasm.wasm", "assets/study38.js", "assets/sync-core.js", "assets/sync.css", "assets/ux35.css", "assets/ux35.js", "assets/work.js", "assets/workshift50.css", "assets/workshift50.js"], HASHES=["73fdf1c352aacb3b75a414f22e76d70d3b46f0aedb9200d5e851676f83412287", "73fdf1c352aacb3b75a414f22e76d70d3b46f0aedb9200d5e851676f83412287", "7e23b5fc08ba3c85316280f93ec249eb51938e1c9c5b6f9f6aa9a38cb2eb1ad9", "3b2eae12bad4fc78e81e452f980e6084c5602c54b0cd59b250667f24c9c628d9", "e6b7fd815592fed88dabb1fda637434de9f563e953561b06e494970775125dca", "0761efdb8036be73c039b697fd213695bfaf307ffa34b4b7b95b7902f4020274", "5146d28511ab66f80764b41cb23ff2fd8ac80c60b666c8004b01e896267c22f4", "d724bdf513439861ad7648251b78c624e36672234a8064681ac37212c42e62e8", "d2a3a418159a4f688971ddc38fb66553faaa74893ae58638cc9722109e931f73", "296359ae5c778797050a4ba48199eb4bc824254a3a2fe6b642b6c89849956f91", "5fd796dfe2188c469c1aaa9e05c299f151fba7166ff2820c8f129be73ecdf64a", "ca34e4ca20d5497f00e32220e3d34ff238b70db261f62d514199a308c9e06f49", "29fc671f8a96ca2c1e844372bbedcb6b3950159c857d3283bf645854b47f74de", "ff6466ba13f695e884ef05c1a349b798f0be9179229fc27e6f7897b9774b7d7e", "667f232123ed63bb959f73ad1b012f8eb4e9adae9e77f9665c4453814fb44dfc", "2a04a3b308be2e0f7fdc3ec8df98dca8b0e8e33deec340f778c56ebed8f512c7", "ea39257b9be1cfd1ac931f3fed532cf52b070dea8b1513be6d74eaa224a5394a", "146a95737bb56cc881117a72dd9b33028e270b354608c80978d6997097f2268f", "b7f61bdfbfa633e558ccf2a1c6f36a0351544f319eb1ac2e12ebb5c7ba924dee", "ffa7108c2d367534c6914acf25a36ce2654fcbc40632babf19cd2ae1344f8086", "26691f33d0ab182eddc9b88420d769955a2ea72315c1d5d40ed2378cc0ad4337", "1f84d6b59abe9966e8ac686f0d7a363420b7dd326cca6745c430e10e9a68151f", "e3fb40b5bf9a52afdac8f79397bf3d75fd96eb5212a435925f0fb51e7e916e35", "4b43573f0ae3a9f3c0fdfddca42eee9b9ab607f03d0ec1e2ae5dbfaae08d4e85", "ba83586daea342406d90a77575e039714f6044521bdfd3403b71a6f143fbbff3", "96e9dc3499efbe2efb44cb3a952017c6f93b18e80c00722313013666f6d64568", "94551e16c282203cd7aac54fded296f7d785765f4cc4760b77083d1e2ed610c1", "7e3a4f2e7e31617bd1b721c3a4fe045bc6f76a1c5f4f15172a101c86affda924", "26eb3a4432f7b94d1dba9b369c9f6dc166dfe91f3c7e046c8dce35208bda2d04", "f3839a9730af910a86a56f96c99cc9700a836aa7977f66ed3e1a9a4fb70205c2", "ce01e440539db65f8eac3429b0f343f10f0b31e49dd9b8f6683d94f67addf1af", "381a637f890b49f6a2c4220f15de1de71cdec3db9a6f44cc1f479fee3fcbf5d6", "ae019f49ed0f2fd5c37956ed52f444a5bc6fd0658d137f5868b19573030a2548", "01fcd17d5501fd416a012759888f03e05e366b764829bdac5b392e5de317469a", "e6d79e80c2a947927d4fc0076c5ecdb409c562a3e11631635de494e11cdaa272", "2ea0c853aca9ae0a692176f590e90f563751590af8b186dc768a46a093406d06", "a6c84f645c6924be3fa05619199c7f65c57e4c0346216018851544e7cda63c57", "25ce6c01f757273609aa7c81abd7f81758fb55c8c4fbfa8002651adc7e559ef0", "c0fa32d74853270a34a915769af2e93fa5e256f6e7f96792bcf85bcddd17c4d7", "dd3624916f5a8f21276d11c7dd1d1d17966b683405ddc76ac59a3be8373753c2", "9c793897dc8f07955feae38af04ce2f8aa26c055699d0b86d97365ed971ca0f8", "dfcbcf54aaf0b16927549335a03b1fa0eb8bb3e029bf9ce5137f6da827c69415", "e40cd77585e55e6d3da58d9353e0df7e64b9149c731c4256d610134867e5c100", "774a724575da97a6474a5cc5c59633b45611f6c411c8b8c3afcc00153787b79d", "4851b1a9f2d2f39d6410b390078438c75f8d7931eab73730b844f851aee086d5", "12a7857dfa4c2d11d53c2281fe4dbd941cd0de3a46668cb2325f22f7b18ba86f", "1b6a2f09ba6faf66eda78f5e0b49135e58718c04dbdda1913b7e29c131ea164d", "e04aebd40d89fe9e0a0bdd7b3555435e40264d73e6290e3b6ebdbea74eb5c56f", "73a49215806f6ddc9ea272d03e6442155322453eff15a780ee22cec147a7f3ee", "b4d36b60c2bc72af28d8787fb3afe39cd3f05c4f54e2364b22ea0a3465567b8a", "554a128036a13472a4e4e5bae0c44b482f1f531660bb51955a68495a3a5696e9", "6818510a6cb94d92ac6dc4989f9884d03efba4ae0ff5fc41c10a79f9ae4ff510", "d8b794568960bf8f4e2164f334b8e4fdda63675887e52428ad233f05ad7a9da7", "24f45f5fa51a602df1e33f4f93b5603e4c1d7325434f7f43cdb1b4d2d35f0fd7", "63900ced1d294c2aca80a242085ebdb0fa2184045ff6029f6da9982bc289cac0", "60a3f6e4d7b29b4321359e683b36cf198d24f58e24582070f56e6fa89d5ee2be", "d6a9cc234ef1104c49d5c3756bc5c85e312213e9d072fdcdb4523089a51d0fcd", "6918fd54c1192011b85af0365a819411285bb5579b9ae6a7308778a1750a2765", "96b6b9db471e8a67b6cb16609286aec9efc429704828dfbf790238fb1ff23e93", "50bcca16d2604644ea5e3ea354b6403c543b6a2b322ef7678eaeece837207722", "a50a30d939ba4838de0137f704e3359b02686a45066652e1bcfa8f290fbf8a97", "e432490e812574e7a9400b2faf34a3a37c8b18d7ddf08772238704739fb9ea98", "b632b4fc2a542f52efc27256c262e53c176b04d0a97d547c1fa48e2be4df6b85", "ce766d70179c5e5e54aacd70a30c99529114205722d795f847184c6737d643cc", "ffdbfa2ab1bf444956b2032726e4afa7651c4f748fb1f34fbbbf46f2287edb8e", "8a06e3b8474b0bf59a95d05337f5955040b303dc92695e480d2859790127f1cb"];
// An older encrypted copy may still need one verified pre-4.7 simulation shell.
const LEGACY_SIMULATION_HASHES={
 study38:['f83e5009f4f7083653c0ef6d1b04facf06985920b2cf1bbc650320f8bdd285b0','59f1b522df40818c631dd6f98145f8718f631684b31c3ef712212bbc79d4c9cf'],
 shift37:['ef99d1414c8b152242b782140105e5b8e583b7a772b188d81e7a611a6d65074c','8744bffdb1b323659433f297da2d802a35534b2d267bbfc3c96a38ae46fd3142'],
 campus44:['2c4093663ab3aa22313b17fe7bb7b0566a93cf49d5586b60154adbd3ed28b4f4','9e6b775db3a8075b5246bcd5675427a6f9a53d018dc8bac3d566baf730f3fbcb'],
 pro39:['7e341d0e04736687a7119048d8b64c1cb81f7009bcf7299eafbed7db8d5aad7a','49f8257bd2f3266788ef3471740a9fdcbdf90617c2e701ebb1202964d2579c51','3401f28beaadcd8debb803b37ec8e717cde740c6684d748d576126280bb14c40'],
 hub36:['0556696f56e0cd0124d65ecbad9efd0ebcba59e061df3816ba64d880f863db94','373a6fb755aa3dfd9efa30c4e68f9e4ced340ce4587e130937c93a986fcfb1c4']
};
async function responseHash(r){
 if(!r?.ok)return null;
 const bytes=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}
async function intact(r,i){return await responseHash(r)===HASHES[i]}
async function simulationsMigrated(){
 try{
  if(!(await caches.keys()).includes(MIGRATION_CACHE))return false;
  const r=await (await caches.open(MIGRATION_CACHE)).match(MIGRATION_URL);
  return !!r&&await r.text()==='1';
 }catch{return false}
}
async function isLegacySimulationSource(name){
 const cache=await caches.open(name);
 for(const [key,allowed] of Object.entries(LEGACY_SIMULATION_HASHES)){
  const digest=await responseHash(await cache.match(new URL('assets/'+key+'.js',ROOT).href));
  if(!allowed.includes(digest))return false;
 }
 return true;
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
 const previous=await previousCaches(),retained=new Set(previous.slice(0,1));
 // The immediately prior shell is insufficient after 4.8 if an earlier
 // encrypted course copy has never been refreshed. Retain at most one complete,
 // hash-verified legacy source for KVSimulations.legacy(), even across upgrades.
 let uncertain=null;
 if(!await simulationsMigrated())for(const name of previous){
  try{if(await isLegacySimulationSource(name)){retained.add(name);uncertain=null;break}}
  catch{uncertain??=name}
 }
 // Avoid destroying the only candidate on a transient Cache Storage read error.
 if(uncertain)retained.add(uncertain);
 // Never touch user material/video caches or any other origin's application.
 await Promise.all(previous.filter(k=>!retained.has(k)).map(k=>caches.delete(k)));
 await self.clients.claim()
})()));
self.addEventListener('message',event=>{
 if(event.data?.type!=='KV_SIMULATIONS_MIGRATED')return;
 try{
  const origin=new URL(event.source.url);
  if(event.source.type!=='window'||origin.origin!==ROOT.origin||!origin.pathname.startsWith(ROOT.pathname))return;
 }catch{return}
 // Gate sends this only after writing a complete, validated encrypted offline copy.
 // The next activation may discard an extra pre-4.7 recovery shell.
 event.waitUntil((async()=>{try{await (await caches.open(MIGRATION_CACHE)).put(MIGRATION_URL,new Response('1'))}catch{}})());
});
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
