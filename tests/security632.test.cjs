'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const M=require('../assets/migration.js'),T=require('../assets/today54.js'),O=require('../assets/offline54.js');
const owner='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',other='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',SESSION='kv-cloud-session-v1',CLEANUP='kv-private-logout-cleanup-v1';
const ss=id=>JSON.stringify({user:{id},access_token:'fixture',refresh_token:'refresh',expires_at:0});
function store(entries={}){const data=new Map(Object.entries(entries));return {get length(){return data.size},key:i=>[...data.keys()][i],getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k),data}}
const source=n=>fs.readFileSync(require.resolve('../assets/'+n+'.js'),'utf8');
test('migration preserves current daily preferences, pending time accounting and offline selection without stale readiness',async()=>{
 const p={role:'soc',minutes:30,stage:{id:'soc-base'},repeat:{status:'none',minutes:5},theory:{status:'covered',minutes:15},practice:{kind:'none',status:'none',minutes:10}};
 const session={...T.makeSession(p,Date.parse('2027-01-04T12:00:00Z')),finished:true,timeLog:{phase:'pending',mode:'new',minutes:25,target:25,before:null}};assert(T.validSession(session,'soc'));
 const off={revision:1,lessons:['lesson/1'],videos:[],checked:{at:Date.now(),lessons:[{id:'lesson/1',status:'ready'}],videos:[],shell:'ok',unlinked:null}};assert.equal(O.state(off).checked.shell,'ok');
 const k='kv-offline54:'+owner,t='kv-today54:'+owner,s='kv-today56:'+owner+':soc',otherKeys=['kv-offline54:'+other,'kv-today54:'+other,'kv-today56:'+other+':soc'];
 const src=store({[SESSION]:ss(owner),[k]:JSON.stringify(off),[t]:'{"role":"sa","minutes":45}',[s]:JSON.stringify(session),...Object.fromEntries(otherKeys.map(a=>[a,'{}']))});
 const entries=M.collect(src,owner);assert.deepEqual(entries.map(a=>a[0]),[k,t,s]);assert.equal(JSON.parse(entries[0][1]).checked,null);assert.equal(JSON.parse(src.getItem(k)).checked.shell,'ok');assert.equal(JSON.parse(entries[2][1]).timeLog.phase,'pending');
 const p2={format:M.FORMAT,owner,entries,snapshots:[]},dst=store({[SESSION]:ss(owner)}),adapter={list:async()=>[],insert:async()=>{}};
 const archive=await M.seal(p2,'safe-test-password');await M.apply(await M.unseal(archive,'safe-test-password',owner),owner,dst,adapter);assert.deepEqual(JSON.parse(dst.getItem(s)),session);assert.equal(JSON.parse(dst.getItem(k)).checked,null);
 // Even a prior archive containing a still-current checked timestamp cannot install it.
 const dst2=store({[SESSION]:ss(owner)});await M.apply({...p2,entries:[[k,JSON.stringify(off)]]},owner,dst2,adapter);assert.equal(JSON.parse(dst2.getItem(k)).checked,null);
 for(const entry of [[k,'{"revision":1,"lessons":["unknown"],"videos":[],"checked":null}'],[t,'{"role":"sa","minutes":999}'],[s,JSON.stringify({...session,role:'sa'})],[otherKeys[0],JSON.stringify(off)]])await assert.rejects(M.apply({...p2,entries:[entry]},owner,store({[SESSION]:ss(owner)}),adapter),/недопустим/i);
});
test('manual snapshots and private file export do not cross an owner change',()=>{
 const raw=source('study38'),code=raw.slice(raw.indexOf('const owner=()=>'),raw.indexOf('function index(add)'));
 const storage=store({[SESSION]:ss(owner)});let allowed=true,downloads=0;const ctx={localStorage:storage,window:{KVProgress:{exportAllowed:()=>allowed}},Date,document:{createElement:()=>({click(){downloads++}})},URL:{createObjectURL:()=> 'blob:fixture',revokeObjectURL(){}},Blob,setTimeout(){}};vm.runInNewContext(code,ctx);
 const S={notes:{x:'fixture-A'}};ctx.snapshot(S,owner);assert.equal(JSON.parse(storage.getItem('kv-backup38:'+owner))[0].s.notes.x,'fixture-A');ctx.file('backup',S,owner);assert.equal(downloads,1);
 storage.setItem(SESSION,ss(other));assert.throws(()=>ctx.snapshot(S,owner));ctx.file('backup',S,owner);assert.equal(storage.getItem('kv-backup38:'+other),null);assert.equal(downloads,1);
 storage.setItem(SESSION,ss(owner));allowed=false;assert.throws(()=>ctx.snapshot(S,owner));ctx.file('backup',S,owner);assert.equal(downloads,1);
});
test('logout removes credentials even when local copy cleanup fails, guarded retry never runs under new owner',async()=>{
 const raw=source('gate'),code=raw.slice(raw.indexOf('async function leave()'),raw.indexOf('window.KVPrivateLogout=leave'));
 const storage=store({[SESSION]:ss(owner)});let cleared=0,reloads=0,broken=true;const ctx={SESSION,CLEANUP,RECOVERY:'rec',MOUNTED:'mounted',localStorage:storage,session:()=>JSON.parse(storage.getItem(SESSION)||'null'),cleanupMark:v=>v?storage.setItem(CLEANUP,'1'):storage.removeItem(CLEANUP),cleanupPending:()=>storage.getItem(CLEANUP)==='1',lock:async(n,f)=>f(),CACHE:{clear:async()=>{cleared++;if(broken)throw Error('quota')}},navigator:{onLine:false},location:{reload:()=>reloads++}};
 vm.runInNewContext(code,ctx);await ctx.leave();assert.equal(storage.getItem(SESSION),null);assert.equal(storage.getItem(CLEANUP),'1');assert.equal(reloads,1);
 storage.setItem(SESSION,ss(other));assert.equal(await ctx.retryCleanup(),false);assert.equal(cleared,1);storage.removeItem(SESSION);assert.equal(await ctx.retryCleanup(),false);assert.equal(cleared,2);assert.equal(storage.getItem(CLEANUP),'1');broken=false;assert.equal(await ctx.retryCleanup(),true);assert.equal(cleared,3);assert.equal(storage.getItem(CLEANUP),null);
});
test('mounted offline-copy failure message is actionable and removed only after successful refresh',()=>{
 const raw=source('gate'),code=raw.slice(raw.indexOf('function showOfflineSaveWarning()'),raw.indexOf('async function loadPage('));
 let clicked=0;const make=()=>({children:[],style:{},setAttribute(k,v){this[k]=v},append(...nodes){this.children.push(...nodes)}});
 const body=make();body.prepend=x=>body.children.unshift(x);const document={body,createElement:make,querySelector:()=>({click(){clicked++}})};
 const ctx={document};vm.runInNewContext(code,ctx);ctx.showOfflineSaveWarning();const msg=body.children[0];assert.equal(msg.id,'kv-offline-save-warning');assert.equal(msg.role,'alert');assert.match(msg.children[0].textContent,/доступ без сети не подтверждён/);msg.children[1].onclick();assert.equal(clicked,1);
 assert.match(raw,/bundle\.offlineSaveFailed=true/);assert.match(raw,/if\(offlineSaveFailed\)showOfflineSaveWarning\(\)/);assert.match(raw,/await saveCopy\(next,pw,pack\.raw\);document\.getElementById\?\.\('kv-offline-save-warning'\)\?\.remove\(\)/);
});
