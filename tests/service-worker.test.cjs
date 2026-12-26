const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');const {webcrypto}=require('node:crypto');
const root=path.resolve(__dirname,'..'),src=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const files=JSON.parse(src.match(/const FILES=(\[.*?\]), HASHES=/)[1]);
const version=src.match(/const VERSION='([^']+)'/)[1];
const prefix='kernvik-private-shell-',scope='https://academy.test/';
function env(bad=false){
 const maps=new Map(),events={},fetched=[];let skipped=false,claimed=false;
 const cache=name=>{if(!maps.has(name))maps.set(name,new Map());const m=maps.get(name);return {match:async u=>m.get(String(u))?.clone(),put:async(u,r)=>m.set(String(u),r.clone())}};
 const caches={open:async n=>cache(n),keys:async()=>[...maps.keys()],delete:async n=>maps.delete(n)};
 const self={registration:{scope},clients:{claim:async()=>{claimed=true}},skipWaiting:async()=>{skipped=true},addEventListener:(name,fn)=>{(events[name]??=[]).push(fn)}};
 async function fetch(url){fetched.push(String(url));const file=new URL(url).pathname.slice(1);return new Response(bad&&file==='index.html'?'corrupt':fs.readFileSync(path.join(root,file)))}
 vm.runInNewContext(src,{self,caches,fetch,URL,Request,Response,crypto:webcrypto,Uint8Array,Set,Array,Promise,Error});
 async function dispatch(name,data={}){const pending=[];for(const f of events[name])f({...data,waitUntil:p=>pending.push(p)});return Promise.all(pending)}
 return {maps,cache,caches,fetched,dispatch,skipped:()=>skipped,claimed:()=>claimed};
}
test('hash-valid files are reused; changed assets fetched; previous shell retained',async()=>{
 const x=env();const previous=prefix+'old';
 await x.cache('termux-data').put('sentinel',new Response('saved video'));
 for(const f of files){if(f!=='index.html')await x.cache(previous).put(scope+f,new Response(fs.readFileSync(path.join(root,f))))}
 await x.dispatch('install');assert.equal(x.skipped(),true);assert.deepEqual(x.fetched,[scope+'index.html']);
 assert.equal(x.maps.get(prefix+version).size,files.length);
 await x.dispatch('activate');assert.equal(x.claimed(),true);assert.ok(x.maps.has(previous));assert.ok(x.maps.has('termux-data'));
});
test('failed integrity check never activates and never deletes existing user data',async()=>{
 const x=env(true);await x.cache(prefix+'old').put(scope+'index.html',new Response('outdated'));
 await x.cache('termux-data').put('sentinel',new Response('saved video'));
 await assert.rejects(x.dispatch('install'),/Incomplete shell/);
 assert.equal(x.skipped(),false);assert.equal(x.maps.has(prefix+version),false);assert.ok(x.maps.has(prefix+'old'));assert.ok(x.maps.has('termux-data'));
});
