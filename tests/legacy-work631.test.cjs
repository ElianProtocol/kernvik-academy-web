'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../assets/work.js'),'utf8'),window={addEventListener(){}};
vm.runInNewContext(source,{window,document:{addEventListener(){}}});const api=window.KVWork;
function fixture(kind,raw){
 const key='kv-'+kind+'-v1:owner',map=new Map([['kv-cloud-session-v1',JSON.stringify({user:{id:'owner'}})]]);if(raw!==undefined)map.set(key,raw);let writes=0,broken=false;
 const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>{writes++;if(broken)throw Error('quota');map.set(k,v)}};
 const open=()=>api.legacyDraft(storage,'owner',kind);
 return {key,map,storage,open,writes:()=>writes,fail:()=>broken=true,switchUser:(id,pending=false)=>map.set('kv-cloud-session-v1',JSON.stringify({user:{id},migrationPending:pending}))};
}
const shift=()=>({ratings:{},jobs:[{name:'fixture',stage:0,note:'draft'}],minutes:60,days:{}});
const soc=()=>({0:{selected:[0],action:'1',note:'draft',sent:false}});
test('read-only defaults and malformed data never create/reset persisted records',()=>{
 for(const kind of ['shift','soc']){const f=fixture(kind);assert(f.open().value());assert.equal(f.writes(),0);
  for(const raw of ['{','null','[]','{"ratings":[]}','{"0":{"selected":null}}']){const g=fixture(kind,raw),a=g.open();assert.equal(a.value(),null);assert(!a.commit(()=>{}));assert.equal(g.map.get(g.key),raw);assert.equal(g.writes(),0)}}
});
test('stale tab, owner switch and migration cannot overwrite previous legacy draft',()=>{
 for(const kind of ['shift','soc']){const f=fixture(kind,JSON.stringify(kind==='shift'?shift():soc())),a=f.open(),b=f.open();const mutate=d=>kind==='shift'?d.jobs[0].note='first':d[0].note='first';assert(a.commit(mutate));const raw=f.map.get(f.key);assert(!b.commit(d=>kind==='shift'?d.jobs[0].note='stale':d[0].note='stale'));assert.equal(f.map.get(f.key),raw);const c=f.open();f.switchUser('other');assert(!c.commit(mutate));assert.equal(f.map.get(f.key),raw);f.switchUser('owner',true);assert(!f.open().value());assert.equal(f.map.get(f.key),raw)}
});
test('write failure retains old object and raw; repeated successful edits preserve unknown fields',()=>{
 for(const kind of ['shift','soc']){const v=kind==='shift'?shift():soc();if(kind==='shift')v.extra='old';else v[0].extra='old';const f=fixture(kind,JSON.stringify(v)),a=f.open();const mutate=d=>kind==='shift'?d.jobs[0].note='new':d[0].note='new';assert(a.commit(mutate));assert(a.commit(mutate));const before=JSON.stringify(a.value()),raw=f.map.get(f.key);f.fail();assert(!a.commit(d=>kind==='shift'?d.jobs[0].note='lost':d[0].note='lost'));assert.equal(JSON.stringify(a.value()),before);assert.equal(f.map.get(f.key),raw);assert.equal(kind==='shift'?a.value().extra:a.value()[0].extra,'old')}
});
test('existing marks are unchanged and invalid mutations never overwrite raw',()=>{
 const f=fixture('soc',JSON.stringify({0:{...soc()[0],sent:true,passed:true}}));const a=f.open(),before=f.map.get(f.key);assert(!a.commit(d=>d[0].selected=null));assert.equal(f.map.get(f.key),before);assert.equal(a.value()[0].passed,true);
});
test('legacy UI commits only before feedback/navigation; plan mount does not write',()=>{
 assert.match(source,/if\(persist\(true\)\)open\(i\)/);assert.match(source,/if\(persist\(false,true\)\)open\(i\)/);
 assert.match(source,/if\(box.isConnected|!box.isConnected/);assert.match(source,/if\(save\(d=>\{d.ratings\[q.key\]/);
 assert.match(source,/pick.onchange=\(\)=>\{if\(!save\(d=>\{d.minutes=\+pick.value\}\)\)pick.value=data.minutes;draw\(\)\};draw\(\)/);
 assert.doesNotMatch(source,/items.replaceChildren\(\);data.minutes/);
});
