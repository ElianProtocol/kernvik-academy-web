const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');const {webcrypto}=require('node:crypto');
const root=path.resolve(__dirname,'..'),src=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const files=JSON.parse(src.match(/const FILES=(\[.*?\]), HASHES=/)[1]);
const version=src.match(/const VERSION='([^']+)'/)[1];
const prefix='kernvik-private-shell-',scope='https://academy.test/kernvik-academy-web/';
function env(bad=false){
 const maps=new Map(),events={},fetched=[],clients=[];let skipped=false,claimed=false,online=true;
 const cache=name=>{if(!maps.has(name))maps.set(name,new Map());const m=maps.get(name);return {match:async u=>m.get(String(u))?.clone(),put:async(u,r)=>m.set(String(u),r.clone())}};
 const caches={open:async n=>cache(n),keys:async()=>[...maps.keys()],delete:async n=>maps.delete(n)};
 const self={registration:{scope},clients:{claim:async()=>{claimed=true},matchAll:async()=>clients},skipWaiting:async()=>{skipped=true},addEventListener:(name,fn)=>{(events[name]??=[]).push(fn)}};
 async function fetch(url){fetched.push(String(url));if(!online)throw Error('offline');const file=new URL(url).pathname.slice(new URL(scope).pathname.length);return new Response(bad&&file==='index.html'?'corrupt':fs.readFileSync(path.join(root,file)))}
 vm.runInNewContext(src,{self,caches,fetch,URL,Request,Response,crypto:webcrypto,Uint8Array,Set,Array,Promise,Error});
 async function dispatch(name,data={}){const pending=[];for(const f of events[name])f({...data,waitUntil:p=>pending.push(p)});return Promise.all(pending)}
 async function fetchAsset(url,mode='same-origin'){let response;await dispatch('fetch',{request:{url,method:'GET',mode},respondWith:p=>{response=p}});return response}
 return {maps,cache,caches,fetched,clients,dispatch,fetchAsset,offline:()=>{online=false},skipped:()=>skipped,claimed:()=>claimed};
}
test('hash-valid files are reused; changed assets fetched; previous shell retained',async()=>{
 const x=env();const previous=prefix+'old';
 await x.cache('termux-data').put('sentinel',new Response('saved video'));
 for(const f of files){if(f!=='index.html')await x.cache(previous).put(scope+f,new Response(fs.readFileSync(path.join(root,f))))}
 await x.dispatch('install');assert.equal(x.skipped(),false);assert.deepEqual(x.fetched,[scope+'index.html']);
 assert.equal(x.maps.get(prefix+version).size,files.length);
 await x.dispatch('activate');assert.equal(x.claimed(),true);assert.ok(x.maps.has(previous));assert.ok(x.maps.has('termux-data'));
});
test('failed integrity check never activates and never deletes existing user data',async()=>{
 const x=env(true);await x.cache(prefix+'old').put(scope+'index.html',new Response('outdated'));
 await x.cache('termux-data').put('sentinel',new Response('saved video'));
 await assert.rejects(x.dispatch('install'),/Incomplete shell/);
 assert.equal(x.skipped(),false);assert.equal(x.maps.has(prefix+version),false);assert.ok(x.maps.has(prefix+'old'));assert.ok(x.maps.has('termux-data'));
});
test('offline check detects corrupt shell asset and repairs only that asset',async()=>{
 const x=env();await x.dispatch('install');const url=scope+'assets/pro39.js';
 await x.cache(prefix+version).put(url,new Response('damaged'));x.fetched.length=0;
 let reply;const check=repair=>x.dispatch('message',{data:{type:'KV_CHECK',repair},ports:[{postMessage(v){reply=v}}]});
 await check(false);assert.equal(reply.count,files.length-1);assert.equal(x.fetched.length,0);
 await check(true);assert.equal(reply.count,files.length);assert.equal(reply.fixed,1);assert.deepEqual(x.fetched,[url]);
});

test('update waits for explicit activation and refuses while another Academy tab is open',async()=>{
 const x=env();await x.dispatch('install');assert.equal(x.skipped(),false);
 x.clients.push({id:'student',url:scope+'#learn'},{id:'other',url:scope+'#notes'},{id:'other-site',url:'https://academy.test/else'},{id:'inline-lab',url:scope+'assets/dstu-frame.html',frameType:'nested'});
 let reply;const activate=()=>x.dispatch('message',{source:{id:'student'},data:{type:'ACTIVATE'},ports:[{postMessage(v){reply=v}}]});
 await activate();assert.equal(reply.ok,false);assert.equal(reply.reason,'other-tabs');assert.equal(x.skipped(),false);
 x.clients.splice(1,1);await activate();assert.equal(reply.ok,true);assert.equal(x.skipped(),true);
});
test('offline fetch repairs only with a matching previous asset; rejects mismatched bytes',async()=>{
 const x=env(),url=scope+'assets/pro39.js',other=scope+'assets/pwa.js';
 await x.dispatch('install');
 await x.cache(prefix+'old').put(url,new Response(fs.readFileSync(path.join(root,'assets/pro39.js'))));
 await x.cache(prefix+'old').put(other,new Response('wrong release'));
 await x.cache(prefix+version).put(url,new Response('damaged'));
 await x.cache(prefix+version).put(other,new Response('damaged'));
 x.offline();
 const result=await x.fetchAsset(url+'?cache-bust=1');
 assert.equal(result.status,200);assert.equal(await result.text(),fs.readFileSync(path.join(root,'assets/pro39.js'),'utf8'));
 assert.equal(await (await x.cache(prefix+version).match(url)).text(),fs.readFileSync(path.join(root,'assets/pro39.js'),'utf8'));
 assert.equal((await x.fetchAsset(other)).status,503);
});
test('missing shell asset is fetched only if its digest matches',async()=>{
 const x=env(true);await assert.rejects(x.dispatch('install'));
 const result=await x.fetchAsset(scope+'index.html','navigate');
 assert.equal(result.status,503);assert.equal(await x.cache(prefix+version).match(scope+'index.html'),undefined);
});
