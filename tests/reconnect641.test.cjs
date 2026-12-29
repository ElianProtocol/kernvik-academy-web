'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const gate=fs.readFileSync(require.resolve('../assets/gate.js'),'utf8'),pwa=fs.readFileSync(require.resolve('../assets/pwa.js'),'utf8'),cloud=fs.readFileSync(require.resolve('../assets/cloud-sync.js'),'utf8');
const KEY='kv-cloud-session-v1',owner={id:'fixture',email:'fixture@example.invalid'},offline={user:owner,reauth:true},active={user:owner,access_token:'fixture-access',refresh_token:'fixture-refresh',expires_at:Math.floor(Date.now()/1000)+3600};
function events(){const all=new Map();return {addEventListener:(k,fn)=>all.set(k,[...(all.get(k)||[]),fn]),emit:(k,e)=>all.get(k)?.forEach(f=>f(e))}}
function node(){return {...events(),children:[],style:{},dataset:{},hidden:false,value:'',classList:{toggle(){}},setAttribute(){},getAttribute(){return null},querySelectorAll:()=>[],append(...items){items.forEach(n=>{n.parent=this;this.children.push(n)})},prepend(n){n.parent=this;this.children.unshift(n)},remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)},replaceWith(n){this.children=n.children},after(){}}}
function gateEnv(initial=offline){
 let stored=initial,guard,consent=false,reloads=0,prompts=0,requests=0;
 const els=new Map(),get=k=>{if(!els.has(k))els.set(k,node());return els.get(k)},body=node(),stream=events();
 const doc={querySelector:s=>s==='.kv-status'?null:get(s),querySelectorAll:()=>[],createElement:node,body,head:node(),documentElement:node(),importNode:n=>n,getElementById:id=>body.children.find(n=>n.id===id)};
 const ctx={...stream,document:doc,navigator:{onLine:false},location:{pathname:'/academy/',reload:()=>reloads++},localStorage:{getItem:k=>k===KEY&&stored?JSON.stringify(stored):null,setItem:(k,v)=>{if(k===KEY)stored=JSON.parse(v)}},confirm:()=>{prompts++;return consent},fetch:async()=>{requests++;return {ok:false,status:401}},AbortController,setTimeout,clearTimeout,KVPrivateCache:{},MutationObserver:class{observe(){}},DOMParser:class{parseFromString(){return doc}},KVIntegrated:{setup:(p,m,f)=>guard=f}};
 ctx.window=ctx;
 vm.runInNewContext(gate.replace(/resume\(\);\s*\}\)\(\);\s*$/,'window.testAPI={loadPage,requireReauth,writeSession,recoveryAuth};})();'),ctx);
 const mount=()=>ctx.testAPI.loadPage({owner:owner.id,payload:{pages:{academy:'fixture'},media:{}},allowReauth:initial===offline});
 return {ctx,mount,guard:()=>guard(),emit:stream.emit,set:s=>stored=s,consent:v=>consent=v,stats:()=>({reloads,prompts,requests}),notice:()=>doc.getElementById('kv-offline-reconnect')};
}
test('genuine offline mount survives reconnect without authentication requests or page reload; reconnect is explicit',async()=>{
 const t=gateEnv();await t.mount();assert.equal(t.guard(),owner.id);t.ctx.navigator.onLine=true;t.emit('online');
 assert.deepEqual(t.stats(),{reloads:0,prompts:0,requests:0});assert(t.notice());const first=t.notice();t.emit('online');assert.equal(t.notice(),first);t.ctx.navigator.onLine=false;t.emit('offline');assert.equal(t.notice(),undefined);t.ctx.KVPrivateReconnect();assert.equal(t.stats().prompts,0);t.ctx.navigator.onLine=true;t.emit('online');assert(t.notice());
 const button=t.notice().children.find(n=>n.type==='button');button.onclick();assert.equal(t.stats().reloads,0);assert.equal(t.stats().prompts,1);
 t.consent(true);button.onclick();assert.equal(t.stats().reloads,1);assert.equal(t.stats().prompts,2);
});
test('offline mount never masks a logout, invalid session, owner change or migration',async()=>{
 for(const next of [null,{...offline,user:{id:'other'}},{...offline,migrationPending:true},{...offline,access_token:'unexpected'}]){
  const t=gateEnv();await t.mount();t.set(next);assert.equal(t.guard(),null);t.ctx.navigator.onLine=true;t.emit('online');assert.equal(t.stats().reloads,1);
 }
 const t=gateEnv();await t.mount();t.emit('storage',{key:KEY,oldValue:JSON.stringify(offline),newValue:null});assert.equal(t.stats().reloads,1);
 const same=gateEnv();await same.mount();same.set(active);same.emit('storage',{key:KEY,oldValue:JSON.stringify(offline),newValue:JSON.stringify(active)});assert.equal(same.ctx.KVOfflineOnly,false);same.set(offline);assert.equal(same.guard(),null);
});
test('ordinary online mount must not acquire offline authorization on revocation',async()=>{
 const t=gateEnv(active);await t.mount();t.ctx.testAPI.requireReauth(active);assert.equal(t.guard(),null);assert.equal(t.stats().reloads,1);
});
test('confirmed same-owner sign-in clears offline-only mount authorization',async()=>{
 const t=gateEnv();await t.mount();t.ctx.testAPI.writeSession(active);assert.equal(t.ctx.KVOfflineOnly,false);assert.equal(t.guard(),owner.id);t.set(offline);assert.equal(t.guard(),null);
});
test('cloud reconnect delegates confirmation to the protected parent rather than reloading it directly',()=>{
 const start=cloud.indexOf("$('.kv-now').onclick="),end=cloud.indexOf(';offlineRefresh.onclick=',start);let asks=0,reloads=0,cycles=0;
 const el={},ctx={navigator:{onLine:true},$:()=>el,offlineReauth:()=>true,protectedHost:()=>({KVPrivateReconnect:()=>asks++}),reloadProtected:()=>reloads++,cycle:()=>cycles++};
 vm.runInNewContext(cloud.slice(start,end),ctx);el.onclick();assert.equal(asks,1);assert.equal(reloads,0);assert.equal(cycles,0);
});
test('worker activation/reload requires confirmation, including a change requested by another tab',async()=>{
 let consent=false,prompts=0,posts=0,reloads=0;const ev=events(),sw={...events(),controller:{},register:async()=>({waiting:{postMessage(){posts++}},update:async()=>{},...events()})};
 const elements=[],doc={...events(),body:node(),createElement:()=>{const n=node();elements.push(n);return n}};
 const ctx={window:ev,document:doc,navigator:{serviceWorker:sw,onLine:true},location:{protocol:'https:',origin:'https://fixture.invalid',reload:()=>reloads++},confirm:()=>{prompts++;return consent},setTimeout:()=>1,clearTimeout(){},MessageChannel:class{port1={close(){}};port2={}}};
 vm.runInNewContext(pwa,ctx);await Promise.resolve();const button=elements[2];
 button.emit('click');assert.equal(prompts,1);assert.equal(posts,0);assert.equal(reloads,0);
 sw.controller={};sw.emit('controllerchange');assert.equal(reloads,0);button.emit('click');assert.equal(reloads,0);
 consent=true;button.emit('click');assert.equal(reloads,1);
});

test('confirmed waiting worker requests activation exactly once and then reloads on controllerchange',async()=>{
 let posts=0,reloads=0,prompts=0;const ev=events(),sw={...events(),controller:{},register:async()=>({waiting:{postMessage(){posts++}},update:async()=>{},...events()})};
 const elements=[],doc={...events(),body:node(),createElement:()=>{const n=node();elements.push(n);return n}};
 const ctx={window:ev,document:doc,navigator:{serviceWorker:sw,onLine:true},location:{protocol:'https:',origin:'https://fixture.invalid',reload:()=>reloads++},confirm:()=>{prompts++;return true},setTimeout:()=>1,clearTimeout(){},MessageChannel:class{port1={close(){}};port2={}}};
 vm.runInNewContext(pwa,ctx);await Promise.resolve();const button=elements[2];
 button.emit('click');button.emit('click');assert.equal(prompts,1);assert.equal(posts,1);assert.equal(reloads,0);
 sw.controller={};sw.emit('controllerchange');assert.equal(reloads,1);
});
test('a protected REST 401 marks only the matching active bearer session; transient or stale denials do not lock',async()=>{
 const code=cloud.slice(cloud.indexOf('async function request('),cloud.indexOf('function saveSession('));
 async function run(status,other,withToken=true){
  let current=active,reloads=0,writes=0;
  const ctx={URL:'https://fixture.invalid',API:'fixture',SESSION:KEY,conflict:{},navigator:{},AbortController,setTimeout,clearTimeout,protectedHost:()=>({}),session:()=>current,store:(k,v)=>{writes++;current=v},reloadProtected:()=>reloads++,fetch:async()=>{if(other)current=other;return {ok:false,status,json:async()=>({})}}};
  vm.runInNewContext(code,ctx);
  await assert.rejects(ctx.request('/rest/v1/learning_progress',withToken?{token:active.access_token}:{}),e=>e.status===status);
  return {current,reloads,writes};
 }
 const denied=await run(401);assert.equal(denied.current.reauth,true);assert.equal(denied.current.access_token,undefined);assert.equal(denied.reloads,1);assert.equal(denied.writes,1);
 for(const args of [[503],[403],[401,{...active,access_token:'other-fixture'}],[401,{...active,user:{id:'other'},access_token:'other-fixture'}],[401,null,false]]){
  const r=await run(...args);assert.equal(r.reloads,0);assert.equal(r.writes,0);assert.equal(r.current.reauth,undefined);
 }
});
for(const status of [401,403])test('mounted offline-copy refresh locks on primary course HTTP '+status,async()=>{
 const t=gateEnv();await t.mount();t.ctx.navigator.onLine=true;
 t.ctx.fetch=async url=>url.includes('grant_type=password')?{ok:true,text:async()=>JSON.stringify(active)}:{ok:false,status};
 await assert.rejects(t.ctx.KVPrivateRefreshOffline('fixture-only-password'),e=>e.http===status);
 assert.equal(t.guard(),null);assert.equal(t.stats().reloads,1);
});
