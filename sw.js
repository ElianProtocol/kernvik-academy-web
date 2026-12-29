'use strict';
const VERSION='cdcbd6717aa26f84', PREFIX='kernvik-private-shell-', CACHE=PREFIX+VERSION;
const ROOT=new URL(self.registration.scope);
const MIGRATION_CACHE='kernvik-private-simulation-migration-v1', MIGRATION_URL=new URL('__kv_simulations_migrated__',ROOT).href;
const FILES=["index.html", "watchlist.html", "manifest.webmanifest", "assets/campaign61.css", "assets/campaign61.js", "assets/campus44.js", "assets/career-engine.js", "assets/career.css", "assets/career.js", "assets/cdc.css", "assets/cdc.js", "assets/chapter65.css", "assets/chapter65.js", "assets/chrome64.css", "assets/cloud-sync.js", "assets/company49.css", "assets/company49.js", "assets/coreaudit51.js", "assets/credit49.css", "assets/dstu-formula.js", "assets/dstu-frame.html", "assets/dstu-labs.js", "assets/dstu-sql.js", "assets/dstu.css", "assets/dstu.js", "assets/exam49.css", "assets/exam49.js", "assets/foundation51.css", "assets/foundation51.js", "assets/gate.css", "assets/gate.js", "assets/glossary65.css", "assets/glossary65.js", "assets/guide45.js", "assets/homelab.css", "assets/homelab.js", "assets/hub36.js", "assets/icon-192.png", "assets/icon-512.png", "assets/integrated.css", "assets/integrated.js", "assets/interview50.css", "assets/interview50.js", "assets/knowledge49-core.js", "assets/knowledge49.css", "assets/knowledge49.js", "assets/learn60.css", "assets/learn60.js", "assets/library.css", "assets/library.js", "assets/library64.css", "assets/mastery54.css", "assets/mastery54.js", "assets/migration.js", "assets/notes.css", "assets/notes.js", "assets/offline54.js", "assets/path62-core.js", "assets/path62.css", "assets/path62.js", "assets/plan63-core.js", "assets/plan63.css", "assets/plan63.js", "assets/polish54.css", "assets/portfolio50.css", "assets/portfolio50.js", "assets/practice56.css", "assets/practice56.js", "assets/private-cache.js", "assets/private-simulations.js", "assets/pro39.css", "assets/pro39.js", "assets/progress55.js", "assets/pwa.css", "assets/pwa.js", "assets/readiness50.css", "assets/readiness50.js", "assets/reading64.css", "assets/release.js", "assets/repeat50.css", "assets/repeat50.js", "assets/shift37.js", "assets/socskills51.css", "assets/socskills51.js", "assets/sql-js-LICENSE.txt", "assets/sql-wasm.js", "assets/sql-wasm.wasm", "assets/study38.js", "assets/study64.css", "assets/sync-core.js", "assets/sync.css", "assets/termux55.js", "assets/today54.css", "assets/today54.js", "assets/train60.css", "assets/train60.js", "assets/ux35.css", "assets/ux35.js", "assets/visual59.css", "assets/visual59.js", "assets/visual65.css", "assets/visual65.js", "assets/work.js", "assets/workshift50.css", "assets/workshift50.js"], HASHES=["476787c3dd644b09799153d9a25425c3a1075718e239be9df587b904a475aed4", "476787c3dd644b09799153d9a25425c3a1075718e239be9df587b904a475aed4", "7e23b5fc08ba3c85316280f93ec249eb51938e1c9c5b6f9f6aa9a38cb2eb1ad9", "490aad3ee184483c1baea85a1034c692a7cafdfb861bbe62b087b2c7f4c82d72", "603436f2d91f8cde407ebf6b39e3e55e476fd27d0c17b3f9d6c5d06f3ff34f6e", "81a1686a61fe1e8e19431e12512a1075b8b9f063224bbcea41fcecb9d577b7e5", "e6b7fd815592fed88dabb1fda637434de9f563e953561b06e494970775125dca", "0761efdb8036be73c039b697fd213695bfaf307ffa34b4b7b95b7902f4020274", "7bd97b6083e5d2df35327aa0f8c55b3a4b46eaae055050b2c6abf0cc0e03f252", "1ddf0a4a3410c6420bac2d302dd8a3c049ceec98434673cb195b3f4378e91622", "b17032a7b9adafdef9d1120c08765ab9653cca377cc0d5c854b8a9074c07038e", "c830321cef9fa642daee4873d6caf3c9b39aaf627d54a3fd81c093031971a7d3", "049d3b25c2700a46d03ee14655f92e7df86c2c2a771649d05ea267d3860b82d0", "37da03b7385598cbfa5522f0c1dd3d6d1e13914403baeb1b5123d49dd15bcbb6", "a520f7fa2603c29739e93fbffe0f7fe8ae4b552993ab15901080f16a453090dd", "5fd796dfe2188c469c1aaa9e05c299f151fba7166ff2820c8f129be73ecdf64a", "e6e7bc1cba5a9efa9cd1568e1cca9109bf8c347323922aa627ace5910399450f", "1d0e2211ffe2eb420264e9f8abf18bd682b1651b2cceaa1f9983605f354e41e0", "29fc671f8a96ca2c1e844372bbedcb6b3950159c857d3283bf645854b47f74de", "ff6466ba13f695e884ef05c1a349b798f0be9179229fc27e6f7897b9774b7d7e", "667f232123ed63bb959f73ad1b012f8eb4e9adae9e77f9665c4453814fb44dfc", "2a04a3b308be2e0f7fdc3ec8df98dca8b0e8e33deec340f778c56ebed8f512c7", "ea39257b9be1cfd1ac931f3fed532cf52b070dea8b1513be6d74eaa224a5394a", "a4f83bc409e658a638581c6aa78b30bc4c017b9e492b48bf71f57b8238636c40", "7616daff690fcca86f1cee2bfdad9582c97effa832edfbf7780e3ab6e116828c", "ffa7108c2d367534c6914acf25a36ce2654fcbc40632babf19cd2ae1344f8086", "35c480769c654531b9c84f20fee7aa9f3f9e2847d91f0394104ac2fbd1bb0826", "7a18a8fddc90fd697a9bb17ef93d910a4a201b8fee52061e13df892c30445a64", "6e6df81b50d5d26f0594a51a1a15ece0e18e93867dea9e1620a0f4761de7ea45", "381291255e636206d1d915f428a8dc886ba4c37ac0c999a8ff8c451fe9956b3a", "bedf34c9e0932082b3cf13bc8f4a27b0656d3ee4d779877f2921cb5a3317fb79", "4ad092839c2a27a97de6f8ac4ca74a2719e57038755cffb3a40c66f6aa190931", "94756f2df7bdc8b1a6b299b601edff797bd4ebaa78d46fa88e636f4f7cb7d621", "bc2c7e018a4c89f23f3f56be6aab83534bdaeff3be7594beaa5a943dbcbcf326", "ba83586daea342406d90a77575e039714f6044521bdfd3403b71a6f143fbbff3", "4222e75250cf3ac35e998c00008408a7deb0f14e674ca6a6fc7af53a2cd1f932", "0f1fc0859936a399d53518794ed791e429ade28286df498f74272e0e2373f7eb", "7e3a4f2e7e31617bd1b721c3a4fe045bc6f76a1c5f4f15172a101c86affda924", "26eb3a4432f7b94d1dba9b369c9f6dc166dfe91f3c7e046c8dce35208bda2d04", "6c64373194ff40e1e62b90f6ca2bc9120efcb74e99817a51998cee76c8d96878", "4867e36b8e14bba3610fc35c6e0f6ad7712a5b67acb67e418342f635fea0f1af", "381a637f890b49f6a2c4220f15de1de71cdec3db9a6f44cc1f479fee3fcbf5d6", "ae019f49ed0f2fd5c37956ed52f444a5bc6fd0658d137f5868b19573030a2548", "4e34d468facfdc87590c913d7509ebc754fbbd0d94919e4476a89166296ab62f", "e6d79e80c2a947927d4fc0076c5ecdb409c562a3e11631635de494e11cdaa272", "ba13e3691b1f49e95294c47e109d5bbd4a5627ac153631c6c6eecbdede206a76", "f1a05cbab8e5a722c1679fb39dbd41511b75c9a91b050c604408cd7fdc78ae5f", "f9b048eb8c4601e461c9886c8d605b1d5478c56fa9ec0ae9cbaa4089b9d7980a", "a6c84f645c6924be3fa05619199c7f65c57e4c0346216018851544e7cda63c57", "5b49fdf9c644cdc69643fc0852b9931f522d5fca91eeb1b3904590911263c4f1", "bdbc96c9b65de8846b9581dc4e33aeb405f00ee9f53e01aa748f4fa63b5c65a9", "efdc2ab3e1f93729b668a4328e19843ef3aec1f814e8b120a2bfca17dac760f1", "e69ab1506908a2691aa76795d594aa626af1303ef1b27844478b99a8a6f6a46a", "8a57b0cdf7596aae2a1a80191557af4e7ad1d4fdd9d230b821747bcbe425a125", "dd3624916f5a8f21276d11c7dd1d1d17966b683405ddc76ac59a3be8373753c2", "f9379bf1eb07505fe067ba698d8caa26ad8cc8c1532ee102056709e2ef1fce33", "7497bcc2580868ad5fe470dc1511cba444599f23d97efe77dab27498d66e8e9e", "a3ad5f74bcf8698fcaa8fec311fb0aec4793a92d59c9dfdf71b69f19e96c8558", "df8ca274d84b94c1aa7ed33089f9abec9d868671f819382334d0fb6503d57428", "1556f4d22d776224822bbfa38f907f9c0967201050caa6d0a2c4f0c93e01009e", "2fc12ade796ee52889a92bff66cecddd43ed3c8c402c631ce20a3830e2b4c228", "c553043f3379e11c97518bff79429ab8c663166d4c3fc4d4eb9e95c7c323aafa", "9f97bbcd9fafa54fe500c2e9c93ca59d0d931793aa806cce15bc0dae3a509d6e", "5a1ca3a95e3d88ed865fa270ea0381b973a824c258a12b090691f55c701681ea", "dfcbcf54aaf0b16927549335a03b1fa0eb8bb3e029bf9ce5137f6da827c69415", "e40cd77585e55e6d3da58d9353e0df7e64b9149c731c4256d610134867e5c100", "7fad21e1e4d115a5acd3c486b9cc7ab00edf5034b31ecd769b0f979345f771c4", "7ffef95ee58282f8dec80cd22d08dbb45e02d4db766c13a19b591f7a5286c23a", "e0bbbdb1094c110ffc2fc20921ab63fa800c79c466ba342a56917856f6774c62", "4851b1a9f2d2f39d6410b390078438c75f8d7931eab73730b844f851aee086d5", "be852a167261e28e62a48bcaa18cff5d4f05d779ab74e822f0669db791312187", "2dc84e52b3e8c56eac3de3fcd02690cc30019b8c6cc899c38ddb3299ca4b3eea", "e7f6a1515c3fac04200a35cad9b47c773c9ac5729405120bb042e2da7119444e", "e04aebd40d89fe9e0a0bdd7b3555435e40264d73e6290e3b6ebdbea74eb5c56f", "d9ec07a53e465dcff9fda52850e7a2fea67313cfa98342e18dc955cc072e0da7", "b4d36b60c2bc72af28d8787fb3afe39cd3f05c4f54e2364b22ea0a3465567b8a", "863b51c0145a1cdc0b888dfef9441aacc909b6424ad881fa1d26c0f14b4af931", "2eafaec7121371460d8f9ffd9452c7139dbf137e61c45b482258cc80dcd1faba", "cb25c3374307ea1aee23376767e4a33b53ef2ef9df2ec5381608a6e0f36a1c80", "d8b794568960bf8f4e2164f334b8e4fdda63675887e52428ad233f05ad7a9da7", "dc0b989a2afaf6440e799cf9f3618db953c4e27219c11b12c1ad2cbeac77669f", "d71962dfeb51f48293c52d8b707a1b060c6697b9f04975435d29fd380358a163", "4f3c48eebe93c74f24adbfe1b172d0fa6bc9fe1bab2cb7e525b738b79374143b", "9a20f949dde87842a336ef27361285a87d7cb24f060d36527fef150f51177f5b", "60a3f6e4d7b29b4321359e683b36cf198d24f58e24582070f56e6fa89d5ee2be", "d6a9cc234ef1104c49d5c3756bc5c85e312213e9d072fdcdb4523089a51d0fcd", "6918fd54c1192011b85af0365a819411285bb5579b9ae6a7308778a1750a2765", "73f124478db9a2b81bccb2311b1f9d5ca1770d423b85052d93b8067048b05e2f", "6ddda0c2d8ae30a96e2593704819c4f2a54c88e5826e753784c99c40ecb321f0", "408fb1f14ac594dbbb2a3e7fa5dc3bf8a8b3028698d4e0daef128f0f225466c7", "a50a30d939ba4838de0137f704e3359b02686a45066652e1bcfa8f290fbf8a97", "607bb728bf4b13dfd8be4d3da9e7da86fd6c3650afc3ccc3e2c374b7fad24492", "4c38c6ddde47f1e6e2183c14342a454cc2bb95709c0db8e978fea6c61b98e4a7", "abcb059ed823c47b1435d25ef1af0f2319e573bc8cb402fb14b15d6bfdfe695d", "e07375cc8d734bd8a645b01279f6a126c61966e290c90a86a1c8b2cfbf7080ac", "16394134d6d37460bedff93248fe7857af21525222df33c669fde2e2ae9c806c", "4cb1662b5e7aa054c1db00042b602ff5077f1531c33d200b5f0432c425922119", "6b64e934aa3c06c37dd4ba5ab2c4a2bcaa95289e5b5dcc9186d311e46044676f", "10bf891dba1d51f6b71c7fbc1c21b0f3b12360806d9f521570315f656f6e9a33", "883ecc1474da0f680d401383f38a75fab464018bf9f56f3b0b32c875ccee1ab2", "ea242341969fe9adc3d009ad675d19f066776665f440f5bfd3b4585d1be8b095", "451f08ecaffb854eb637a49ec59667af40b247589bcc75d7c78ef1a03db3de10", "5f8a57526b1d803742f54cdf4dcca07b9d73c71365284a875e65382df86620f8", "2f5412559fe57c060f6b496bac7d072591e092b813847730475d0dc4ffc82089", "70b6fdf4c8fd6d7ffc006c26d4794529d43d623061e2bf10bf0eeff25b0edeea"];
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
async function verifiedCached(cache,url,i){
 try{const response=await cache.match(url);return response&&await intact(response.clone(),i)?response:null}catch{return null}
}
async function priorAsset(url,i,names){
 // Cache Storage may fail transiently. A failure reading one cache must not
 // prevent trying older verified assets or the network.
 if(!names)try{names=await previousCaches()}catch{names=[]}
 for(const name of names)try{
  const prior=await verifiedCached(await caches.open(name),url,i);
  if(prior)return prior;
 }catch{}
 return null;
}
// Update the public shell atomically. Reuse unchanged, hash-verified assets from the prior shell.
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{
  let old;try{old=await previousCaches()}catch{old=[]}
  for(let offset=0;offset<URLS.length;offset+=4){
   // Let every parallel write settle before deleting an incomplete staging cache.
   const batch=await Promise.allSettled(URLS.slice(offset,offset+4).map(async(url,j)=>{
    const i=offset+j;
    const prior=await priorAsset(url,i,old);
    if(prior){await cache.put(url,prior);return}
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
 let previous;try{previous=await previousCaches()}catch{previous=[]}
 const retained=new Set(previous.slice(0,1));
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
 await Promise.allSettled(previous.filter(k=>!retained.has(k)).map(k=>caches.delete(k)));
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
  let cache;
  try{cache=await caches.open(CACHE);const local=await verifiedCached(cache,key,i);if(local)return local}catch{}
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
  try{await cache?.put(key,response.clone())}catch{}
  return response;
 })());
});
self.addEventListener('message',event=>{
 if(event.data?.type!=='KV_CHECK'||!event.ports[0])return;
 event.waitUntil((async()=>{
  let cache;try{cache=await caches.open(CACHE)}catch{event.ports[0].postMessage({fixed:0,total:URLS.length,count:0,version:VERSION});return}
  let fixed=0;
  const hits=[];
  for(let offset=0;offset<URLS.length;offset+=4){
   const batch=await Promise.all(URLS.slice(offset,offset+4).map(async(url,j)=>{
   const i=offset+j;
   try{
    if(await verifiedCached(cache,url,i))return true;
    if(event.data.repair!==true)return false;
    const fresh=await fetch(url,{cache:'no-store',redirect:'error'});
    if(!await intact(fresh.clone(),i))return false;
    await cache.put(url,fresh);if(!await verifiedCached(cache,url,i))return false;fixed++;return true;
   }catch{return false}
  }));
   hits.push(...batch);
  }
  event.ports[0].postMessage({fixed,total:hits.length,count:hits.filter(Boolean).length,version:VERSION});
 })());
});
