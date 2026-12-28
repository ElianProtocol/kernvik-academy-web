const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {createHash,webcrypto}=require('node:crypto');
// Test the production template independently of release manifest regeneration.
const template=fs.readFileSync(require.resolve('../tools/sw.template.js'),'utf8');
const scope='https://academy.test/site/',url=scope+'index.html',valid='verified fixture',wrong='wrong release';
const prefix='kernvik-private-shell-',current=prefix+'fixture',old=prefix+'old',older=prefix+'older';
const digest=createHash('sha256').update(valid).digest('hex');
function worker(){
 const maps=new Map(),events={},fetched=[];let online=true,readError=new Set(),openError=new Set(),hashError=new Set(),keyError=false,writeError=new Set(),deleteError=new Set(),net=valid,claimed=false;
 function get(name){if(!maps.has(name))maps.set(name,new Map());return maps.get(name)};
 const caches={open:async name=>{if(openError.has(name))throw Error('cache open');const map=get(name);return {match:async u=>{if(readError.has(name))throw Error('cache read');if(hashError.has(name)&&map.has(u))return {ok:true,clone(){return this},arrayBuffer(){throw Error('read body')}};return map.get(u)?.clone()},put:async(u,r)=>{if(writeError.has(name))throw Error('cache put');map.set(u,r.clone())}}},keys:async()=>{if(keyError)throw Error('cache keys');return [...maps.keys()]},delete:async name=>{if(deleteError.has(name))throw Error('cache delete');return maps.delete(name)}};
 const self={registration:{scope},clients:{claim:async()=>{claimed=true},matchAll:async()=>[]},addEventListener:(name,fn)=>{(events[name]??=[]).push(fn)}};
 const fetch=async u=>{fetched.push(String(u));if(!online)throw Error('offline');return new Response(net)};
 vm.runInNewContext(template.replace('__VERSION__','fixture').replace('__FILES__',JSON.stringify(['index.html'])).replace('__HASHES__',JSON.stringify([digest])),{self,caches,fetch,URL,Request,Response,crypto:webcrypto,Uint8Array,Set,Array,Promise,Error});
 const dispatch=async(name,data={})=>{const wait=[];for(const f of events[name])f({...data,waitUntil:p=>wait.push(p)});await Promise.all(wait)};
 const fetchAsset=async()=>{let response;await dispatch('fetch',{request:{url,method:'GET',mode:'navigate'},respondWith:p=>{response=p}});return response};
 const check=async repair=>{let reply;await dispatch('message',{data:{type:'KV_CHECK',repair},ports:[{postMessage:v=>{reply=v}}]});return reply};
 return {maps,get,fetched,readError,openError,hashError,writeError,deleteError,keyError:()=>{keyError=true},offline:()=>{online=false},wrongNetwork:()=>{net=wrong},claimed:()=>claimed,dispatch,fetchAsset,check,seed:(name,body=valid)=>get(name).set(url,new Response(body))};
}
test('a current cache open, match or body-read error falls through to hash-verified network',async()=>{
 for(const fault of ['openError','readError','hashError']){const w=worker();w.seed(current);w[fault].add(current);const r=await w.fetchAsset();assert.equal(r.status,200);assert.equal(await r.text(),valid);assert.deepEqual(w.fetched,[url])}
});
test('failed prior cache lookup still permits older verified fallback offline; wrong bytes rejected',async()=>{
 const w=worker();w.seed(current,wrong);w.seed(older);w.seed(old);w.readError.add(old);w.offline();let r=await w.fetchAsset();assert.equal(await r.text(),valid);assert.deepEqual(w.fetched,[]);
 const bad=worker();bad.seed(current,wrong);bad.seed(older,wrong);bad.seed(old);bad.hashError.add(old);bad.wrongNetwork();r=await bad.fetchAsset();assert.equal(r.status,503);assert.deepEqual(bad.fetched,[url]);
});
test('cache enumeration and write failures do not cause verified network response to fail',async()=>{
 const w=worker();w.seed(current,wrong);w.keyError();w.writeError.add(current);const r=await w.fetchAsset();assert.equal(await r.text(),valid);assert.deepEqual(w.fetched,[url]);assert.equal(await w.get(current).get(url).text(),wrong);
 const offline=worker();offline.openError.add(current);offline.keyError();offline.offline();assert.equal((await offline.fetchAsset()).status,503);
});
test('staging install reuses a readable verified cache, skips unreadable old cache, and preserves unrelated data on write failure',async()=>{
 const w=worker();w.seed(older);w.seed(old);w.readError.add(old);w.seed('unrelated','do not delete');await w.dispatch('install');assert.equal(await w.get(current).get(url).text(),valid);assert.deepEqual(w.fetched,[]);await w.dispatch('activate');assert(w.claimed());assert.equal(await w.get('unrelated').get(url).text(),'do not delete');
 const bad=worker();bad.seed(old);bad.seed('unrelated','keep');bad.writeError.add(current);await assert.rejects(bad.dispatch('install'),/cache put/);assert(!bad.maps.has(current));assert(bad.maps.has(old));assert(bad.maps.has('unrelated'));
});
test('activation cleanup failure is nonfatal and readiness returns a negative confirmation when storage cannot be opened',async()=>{
 const w=worker();w.seed(older);w.seed(old);w.seed(current);w.deleteError.add(older);await w.dispatch('activate');assert(w.claimed());assert(w.maps.has(older));
 w.openError.add(current);const status=await w.check(true);assert.equal(status.count,0);assert.equal(status.total,1);assert.equal(status.fixed,0);assert.deepEqual(w.fetched,[]);
});
test('repair reports success only if verified bytes were stored and readable, no false readiness after write failure',async()=>{
 const w=worker();w.seed(current,wrong);w.readError.add(current);let r=await w.check(false);assert.equal(r.count,0);assert.deepEqual(w.fetched,[]);r=await w.check(true);assert.equal(r.count,0);assert.equal(r.fixed,0);assert.equal(await w.get(current).get(url).clone().text(),valid);w.readError.clear();assert.equal((await w.check(false)).count,1);
 w.seed(current,wrong);r=await w.check(true);assert.equal(r.count,1);assert.equal(r.fixed,1);
 const bad=worker();bad.seed(current,wrong);bad.writeError.add(current);r=await bad.check(true);assert.equal(r.count,0);assert.equal(r.fixed,0);
});

const source=fs.readFileSync(require.resolve('../assets/library.js'),'utf8'),code=source.slice(source.indexOf('const validBookmarks632='),source.indexOf('window.KVOffline54Library='));
function devices(){const c={};vm.createContext(c);vm.runInContext(code+'\nthis.api={validBookmarks632,validPlaylists632,readDevice632,writeDevice632,deviceError632}',c);const map=new Map();let failing=false,active=true;const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>{if(failing)throw Error('quota');map.set(k,v)}};return {...c.api,storage,map,owner:()=>active,quota:()=>{failing=true},switchOwner:()=>{active=false}}}
const variants=[['bookmarks',[],[[1,'A']],[[2,'B']],'validBookmarks632'],['playlists',[{name:'★ Избранное',ids:[]}],[{name:'★ Избранное',ids:[]},{name:'A',ids:[]}],[{name:'★ Избранное',ids:[]},{name:'B',ids:[]}],'validPlaylists632']];
for(const [kind,fallback,a,b,rule] of variants){
 test(`${kind}: stale tab cannot overwrite successful save; fresh tab can deliberately edit`,()=>{
  const d=devices(),key=kind,v=d[rule],l=d.readDevice632(d.storage,key,fallback,v),r=d.readDevice632(d.storage,key,fallback,v);
  const saved=d.writeDevice632(d.storage,key,l,a,v,d.owner);assert(saved.ok);assert.equal(d.map.get(key),JSON.stringify(a));assert.equal(d.writeDevice632(d.storage,key,r,b,v,d.owner).reason,'stale');assert.equal(d.map.get(key),JSON.stringify(a));
  const fresh=d.readDevice632(d.storage,key,fallback,v);assert(d.writeDevice632(d.storage,key,fresh,b,v,d.owner).ok);assert.equal(d.map.get(key),JSON.stringify(b));
 });
 test(`${kind}: quota and owner changes reject save without mutating snapshot or disk`,()=>{
  const d=devices(),key=kind,v=d[rule];d.map.set(key,JSON.stringify(a));const s=d.readDevice632(d.storage,key,fallback,v);d.quota();assert.equal(d.writeDevice632(d.storage,key,s,b,v,d.owner).reason,'storage');assert.equal(JSON.stringify(s.value),JSON.stringify(a));assert.equal(d.map.get(key),JSON.stringify(a));d.switchOwner();assert.equal(d.writeDevice632(d.storage,key,s,b,v,d.owner).reason,'owner');assert.equal(d.map.get(key),JSON.stringify(a));
 });
 test(`${kind}: malformed JSON or wrong shape remains on disk`,()=>{
  const d=devices(),key=kind,v=d[rule];for(const raw of ['{broken','{"data":true}',kind==='bookmarks'?'[[2,{}]]':'[null]']){d.map.set(key,raw);const s=d.readDevice632(d.storage,key,fallback,v);assert.equal(s.reason,'invalid');assert.equal(d.writeDevice632(d.storage,key,s,a,v,d.owner).reason,'invalid');assert.equal(d.map.get(key),raw)}
 });
}
test('UI uses detached state and only clears bookmark text / inserts playlist choice after successful save',()=>{
 assert.match(source,/if\(commitMarks\(next\)\)field\.value=''/);
 assert.match(source,/if\(!result\.ok\)\{markStatus632\.textContent=.*?return false\}/);
 assert.match(source,/if\(!persist38\(\[\.\.\.lists38,\{name,ids:\[\]\}\]\)\)return;collection38\.add/);
 assert.match(source,/if\(!persist38\(lists38\.map\(.*?\)\)\)return false;\s*refreshOffline\(\)/);
});
