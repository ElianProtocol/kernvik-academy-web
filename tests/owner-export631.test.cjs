'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=n=>fs.readFileSync(path.join(__dirname,'../assets',n+'.js'),'utf8');
const G=require('../assets/progress55.js');
function fixture(section='academy'){
 let owner='a';const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)};
 const g=G.create({storage,key:'p',section,decode:JSON.parse,owner:()=>owner}),s=g.boot({notes:{}});
 return {g,s,map,switchTo:v=>owner=v};
}
test('owned stale/quota draft remains exportable but changed owner or marker never exports',()=>{
 for(const section of ['academy','watchlist']){
  const {g,s,map,switchTo}=fixture(section);assert(g.canExport());s.notes.mine='private';assert(g.save(s));map.set('p','{"notes":{"other":"tab"}}');assert(!g.check());assert(g.canExport());switchTo('b');assert(!g.canExport());switchTo('a');assert(g.canExport());map.set('kv-cloud-v1:owner:'+section,'"b"');assert(!g.canExport());
 }
});
test('unowned existing records are not exportable before explicit owner adoption',()=>{
 const map=new Map([['p','{"notes":{"mine":"unknown"}}']]),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v))};
 const g=G.create({storage,key:'p',section:'academy',decode:JSON.parse,owner:()=> 'a'}),s=g.boot({notes:{}});assert.equal(g.reason(),'unowned');assert(!g.canExport());assert(g.adopt(s));assert(g.canExport());
});
test('actual signed export callbacks and recovery notice recheck owner at click', {skip:!process.env.KV_SIGNED_TEST_ROOT},()=>{
 const w={};vm.runInNewContext(src('integrated'),{window:w,URL});
 for(const [name,fn,section,key,live] of [['academy-1','patchAcademy','academy','KEY','S'],['watchlist-0','patchVideo31','watchlist','key','seen']]){
  const raw=fs.readFileSync(path.join(process.env.KV_SIGNED_TEST_ROOT,'private-audit47/scripts/'+name+'.js'),'utf8'),p=w.KVIntegrated[fn](raw);new vm.Script(p);
  assert.match(p,/exportAllowed:\(\)=>kvGuard55.canExport\(\)/);
  assert.match(p,/kvGuard55.reason\(\),kvGuard55.canExport\(\)\?\(\)=>\{if\(!kvGuard55.canExport\(\)\)return/);
  let downloads=0,notices=0,allowed=true;const el={};const env={kvGuard55:{canExport:()=>allowed},kvNotice55:()=>notices++,S:{notes:{private:'fixture'}},seen:{known:true},cards:[{dataset:{id:'known'},querySelector:()=>({getAttribute:()=> 'https://example.invalid/'})}],download:()=>downloads++,toast(){},document:{querySelector:()=>el,body:{appendChild(){}},createElement:()=>({click(){downloads++},remove(){}})},URL:{createObjectURL:()=> 'blob:fixture',revokeObjectURL(){}},Blob,setTimeout(){}};
  if(section==='academy'){const line=p.split('\n').find(x=>x.startsWith('function exportProgress()'));vm.runInNewContext(line+';exportProgress()',env);assert.equal(downloads,1);allowed=false;vm.runInNewContext(line+';exportProgress()',env)}
  else{const line=p.split('\n').find(x=>x.startsWith("document.querySelector('#export').onclick="));vm.runInNewContext(line,env);el.onclick();assert.equal(downloads,1);allowed=false;el.onclick()}
  assert.equal(downloads,1);assert.equal(notices,1);
 }
});
test('conflict backup cannot export after owner changes or marker mismatch',()=>{
 const code=src('cloud-sync').split('\n').find(x=>x.startsWith("$('.kv-backup').onclick="));
 const buttons={},state={owner:'a',owned:true,downloads:0};const ctx={$:k=>buttons[k]??=( {}),conflict:{id:'a',row:{payload:{cloud:true}}},sameUser:id=>state.owner===id,A:{exportAllowed:()=>state.owned,recovery:()=>'',draft:()=>({}),raw:()=>null},local:()=>({}),downloadCopy:()=>state.downloads++};
 vm.runInNewContext(code,ctx);buttons['.kv-backup'].onclick();buttons['.kv-backup-cloud'].onclick();assert.equal(state.downloads,2);state.owner='b';buttons['.kv-backup'].onclick();buttons['.kv-backup-cloud'].onclick();state.owner='a';state.owned=false;buttons['.kv-backup'].onclick();buttons['.kv-backup-cloud'].onclick();assert.equal(state.downloads,2);
});
test('vault checklist refuses stale or failed saves and restores exact prior namespace',()=>{
 let fresh=true,writable=true;const window={KVProgress:{freshFor:()=>fresh,writable:()=>writable}};vm.runInNewContext(src('notes'),{window});const api=window.KVNotes,s={meta:{existing:1}},prior=s.meta,k='vault-check:1:0';
 for(const fn of [()=>false,()=>{throw Error('quota')}]){assert(!api.commitCheck(s,fn,k,true));assert.equal(s.meta,prior);assert(!Object.hasOwn(s.meta,k))}
 fresh=false;assert(!api.commitCheck(s,()=>{throw Error('must not save')},k,true));fresh=true;writable=false;assert(!api.commitCheck(s,()=>{throw Error('must not save')},k,true));writable=true;assert(api.commitCheck(s,()=>true,k,true));assert.equal(s.meta[k],true);assert.equal(s.meta.existing,1);
});
test('encrypted migration export rechecks actual owner after asynchronous sealing',async()=>{
 const api=require('../assets/migration.js'),a='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',b='bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';let owner=a,can=true;const storage={getItem:k=>k==='kv-cloud-session-v1'?JSON.stringify({user:{id:owner}}):k==='kv-cloud-v1:owner:academy'?JSON.stringify(a):null};
 assert.equal(await api.sealForOwner(storage,a,{},'fixture',()=>can,async()=> 'encrypted'),'encrypted');
 await assert.rejects(api.sealForOwner(storage,a,{},'fixture',()=>can,async()=>{owner=b;return 'encrypted'}),/Аккаунт изменился/);
 owner=a;await assert.rejects(api.sealForOwner(storage,a,{},'fixture',()=>can,async()=>{can=false;return 'encrypted'}),/Аккаунт изменился/);
});
test('refresh response cannot silently replace the authenticated owner',async()=>{
 const raw=src('cloud-sync'),code=raw.slice(raw.indexOf('function protectedHost()'),raw.indexOf('function filters('));let writes=0;const ss={user:{id:'a'},refresh_token:'old',access_token:'expired',expires_at:0};const ctx={session:()=>ss,locked:async(n,f)=>f(),request:async()=>({user:{id:'b'},refresh_token:'new',access_token:'new'}),saveSession:()=>writes++,window:{KVProtected:true},Date,Error};vm.runInNewContext(code,ctx);await assert.rejects(ctx.token(),/Сессия изменена/);assert.equal(writes,0);
});
