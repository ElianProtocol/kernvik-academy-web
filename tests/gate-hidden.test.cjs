'use strict';
const test=require('node:test'), assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../assets/gate.js'),'utf8');
const KEY='kv-cloud-session-v1',A={id:'owner-a',email:'a@example.invalid'},B={id:'owner-b',email:'b@example.invalid'};
const digest='6a78db7d37f767c9a12c44814e4f273468c5d04f4e45d83fa407f83662e39190';
const session=(user=A,extra={})=>({user,access_token:'access',refresh_token:'refresh',expires_at:Math.floor(Date.now()/1000)+3600,...extra});
const freshMedia={label:'fresh',visual59:{complete:true},real60:{tools:Array(20).fill({})},train60:{complete:true},vaultAudit52:{valid:true},coreAudit51:{valid:true},foundation51:{valid:true},socskills51:{valid:true},interview50:{valid:true},portfolio50:{valid:true},workshift50:{valid:true},simulations47:{valid:true},english:Array.from({length:6},()=>({words:[]})),englishLab:{topics:[1]},soc:Array(6),glossary:Array(312),review:Array.from({length:38},()=>Array(7)),corePractice47:{revision:1,lessons:Object.fromEntries(Array.from({length:38},(_,k)=>['i'+(k+1),[['q','a'],['q2','a2']]]))}};
const payload=(media={label:'old',simulations47:{valid:true}})=>({format:'kernvik-protected-content',pages:{academy:'<html>fixture</html>',watchlist:'<html>fixture</html>'},media,vault:'fake-notes'});
function boot({initial=session(),online=true,selected=false,failImport=false,network='ok',cacheRaw=JSON.stringify(payload()),cacheLoad,prepare,capture=true,media=freshMedia}={}){
 const els=new Map(), listeners=new Map(), store=new Map(initial?[[KEY,JSON.stringify(initial)]]:[]), stats={fetches:[],saves:[],loads:0,clear:0,reloads:0,marks:[],opened:[],apply:0};
 let selectedFile=selected, cancel;
 function elt(){return {hidden:false,value:'',checked:true,type:'password',readOnly:false,disabled:false,textContent:'',classList:{toggle(){}},setAttribute(){},addEventListener(){},after(x){cancel=x},querySelector(q){return get(q)}}}
 function get(q){if(!els.has(q)){const e=elt();if(q==='input[type="file"]')Object.defineProperty(e,'value',{get:()=>selectedFile?'fixture.json':'',set:v=>{if(!v)selectedFile=false}});els.set(q,e)}return els.get(q)}
 const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 const CACHE={clear:async()=>stats.clear++,exists:async()=>true,load:async()=>{stats.loads++;return cacheLoad?cacheLoad(stats.loads):cacheRaw},save:async(owner,pw,raw)=>stats.saves.push({owner,pw,raw})};
 const v=()=>true;
 const context={window:null,document:{querySelector:get,querySelectorAll:()=>[],createElement:()=>elt()},localStorage,navigator:{onLine:online,locks:{request:async(n,f)=>f()},serviceWorker:{controller:{postMessage:m=>stats.marks.push(m.type)}}},location:{reload:()=>stats.reloads++,pathname:'/academy/'},confirm:()=>true,AbortController,TextEncoder,crypto:{subtle:{digest:async()=>Uint8Array.from(Buffer.from(digest,'hex')).buffer}},setTimeout,clearTimeout,console,
  KVPrivateCache:CACHE,KVLearn60:{valid:x=>x?.tools?.length===20},KVTrain60:{valid:x=>x?.complete===true,complete:x=>x?.complete===true},KVVisual59:{valid:x=>x?.complete===true,complete:x=>x?.complete===true},KVVisual65:{valid:x=>x?.valid===true},KVGlossary65:{valid:x=>x?.valid===true},KVCoreAudit51:{valid:x=>x?.valid===true},KVFoundation51:{valid:x=>x?.valid===true},KVSocSkills51:{valid:x=>x?.valid===true},KVInterview50:{valid:x=>x?.valid===true},KVPortfolio50:{valid:x=>x?.valid===true},KVWorkshift50:{valid:x=>x?.valid===true},KVSimulations:{valid:x=>x?.valid===true,prepare:prepare|| (async x=>x)},KV45:{valid:v,valid46:v,validSys46:v},KVCDC:{valid:v},KVHomelab:{valid:v},KVCareer:{valid:v},KVWork:{validCompany31:v,validVideos31:v,sysValid30:v,sysValid:v,valid23:v,basicOK:v},KVDstu:{valid:v,readable:v},KVNotes:{check:async()=>186,validAudit52:x=>x?.valid===true},
  KVMigration:{hasSelected:()=>selectedFile,renderImport(){},applySelected:async()=>{stats.apply++;if(failImport)throw Error('wrong archive');selectedFile=false;return {keys:1,snapshots:0}}},
  addEventListener:(name,f)=>listeners.set(name,[...(listeners.get(name)||[]),f]),
  fetch:async(url)=>{stats.fetches.push(url);if(network==='down')throw new TypeError('no network');let data;
    if(url.includes('grant_type=password'))data={user:A,access_token:'new-access',refresh_token:'new-refresh',expires_in:3600};
    else if(url.includes('/auth/v1/settings'))data={disable_signup:true};
    else if(url.includes('academy_media?'))data=[{bundle:media}];
    else if(url.includes('academy_vault?'))data=[{bundle:'fresh-notes'}];
    else if(url.includes('academy-content.json'))data=payload();
    else return {ok:false,status:401};
    return {ok:true,status:200,text:async()=>JSON.stringify(data)}
  }};
 context.window=context;vm.createContext(context);
 let code=src.replace(/resume\(\);\s*\}\)\(\);\s*$/,"window.__test={resume,loadPage,assertOwner,markOpened:()=>{opened=true}};\n})();");
 assert.notEqual(code,src,'test hooks');
 if(capture){code=code.replace('await loadPage(bundle)','await window.__capture(bundle)').replace('await loadPage({payload,owner:s.user.id,allowReauth})','await window.__capture({payload,owner:s.user.id,allowReauth})');}
 context.__capture=async b=>{context.__test.assertOwner(b.owner,{allowReauth:!!b.allowReauth});stats.opened.push(b)};
 vm.runInContext(code,context);
 return {context,get,stats,session:()=>JSON.parse(store.get(KEY)||'null'),setSession:s=>store.set(KEY,JSON.stringify(s)),resume:()=>context.__test.resume(),cancel:()=>cancel,selected:()=>selectedFile,event:(name,e)=>listeners.get(name)?.forEach(f=>f(e))};
}
const submit=()=>({preventDefault(){}});
test('payload cannot cross account switch before or while async pack preparation',async()=>{
 let t=boot({initial:session(B),capture:false});
 await assert.rejects(t.context.__test.loadPage({owner:A.id,payload:payload()}),/Сессия изменена/);
 t=boot({initial:session(A),capture:false});t.context.KVSimulations.prepare=async m=>{t.setSession(session(B));return m};
 await assert.rejects(t.context.__test.loadPage({owner:A.id,payload:payload()}),/Сессия изменена/);
});
test('storage logout event reloads even if same owner signs in before event runs',()=>{
 const t=boot();t.context.__test.markOpened();t.event('storage',{key:KEY,oldValue:JSON.stringify(session()),newValue:null});
 assert.equal(t.stats.reloads,1);
});
test('reauth marker with network reachable cannot unlock stale copy',async()=>{
 const t=boot({initial:{user:A,reauth:true}});await t.resume();t.get('#gate-offline-password').value='old password';
 assert.equal(t.get('#gate-unlock').hidden,false);await t.get('#gate-unlock').onsubmit(submit());
 assert.equal(t.stats.opened.length,0);assert(t.stats.fetches.some(x=>x.endsWith('/auth/v1/settings')));assert.equal(t.stats.saves.length,0);assert.equal(t.stats.clear,0);
});
test('reauth marker with Wi-Fi but unreachable server can unlock original encrypted copy',async()=>{
 const t=boot({initial:{user:A,reauth:true},network:'down'});await t.resume();t.get('#gate-offline-password').value='old password';
 await t.get('#gate-unlock').onsubmit(submit());assert.equal(t.stats.opened.length,1);assert.equal(t.stats.opened[0].payload.media.label,'old');assert.equal(t.stats.opened[0].allowReauth,true);assert.equal(t.stats.saves.length,0);assert.deepEqual(t.stats.marks,['KV_SIMULATIONS_MIGRATED']);
});
test('online unlock may display authenticated fresh content but never reseals it with offline password',async()=>{
 const t=boot();t.get('#gate-offline-password').value='old password';await t.get('#gate-unlock').onsubmit(submit());
 assert.equal(t.stats.opened.length,1);assert.equal(t.stats.opened[0].payload.media.label,'fresh');assert.equal(t.stats.saves.length,0);assert.equal(t.stats.marks.length,0);
});
test('failed archive import persists pending marker; resume cannot initialize progress; explicit cancel preserves cipher and archive',async()=>{
 const t=boot({initial:null,selected:true,failImport:true});t.get('#gate-email').value=A.email;t.get('#gate-password').value='account password';await t.get('#gate-form').onsubmit(submit());
 assert.equal(t.session().migrationPending,true);assert.equal(t.session().reauth,true);assert.equal(t.stats.apply,1);assert.equal(t.stats.opened.length,0);assert.equal(t.stats.clear,0);
 const oldCalls=t.stats.fetches.length;await t.resume();assert.equal(t.stats.fetches.length,oldCalls);assert.equal(t.get('#gate-unlock').hidden,true);assert.equal(t.cancel().hidden,false);
 await t.cancel().onclick();assert.equal(t.session().migrationPending,undefined);assert.equal(t.session().reauth,true);assert.equal(t.stats.clear,0);assert.equal(t.selected(),false);
});
test('successful import clears marker only after applying archive',async()=>{
 const t=boot({initial:null,selected:true});t.get('#gate-email').value=A.email;t.get('#gate-password').value='account password';await t.get('#gate-form').onsubmit(submit());
 assert.equal(t.stats.apply,1);assert.equal(t.session().migrationPending,undefined);assert.equal(t.stats.opened.length,1);assert.equal(t.stats.saves.length,1);
});
test('legacy migration does not overwrite encrypted copy updated concurrently',async()=>{
 const raw=JSON.stringify(payload({label:'old'}));const newer=JSON.stringify(payload({label:'newer',simulations47:{valid:true}}));
 const t=boot({initial:{user:A,reauth:true},online:false,cacheLoad:n=>n===1?raw:newer,prepare:async m=>({...m,simulations47:{valid:true}})});
 t.get('#gate-offline-password').value='old password';await t.get('#gate-unlock').onsubmit(submit());
 assert.equal(t.stats.opened.length,1);assert.equal(t.stats.saves.length,0);assert.equal(t.stats.marks.length,0);assert.equal(t.stats.loads,2);
});

test('incomplete 5.0 private modules never replace 4.9.1 encrypted material',async()=>{
 const t=boot({media:{...freshMedia,portfolio50:undefined}});await t.get('#gate-unlock').onsubmit(submit());assert.equal(t.stats.opened.length,1);assert.equal(t.stats.opened[0].payload.media.label,'old');assert.equal(t.stats.saves.length,0);assert.equal(t.stats.clear,0);
});
test('new private validators are required before encrypting fresh material',async()=>{
 const t=boot({initial:null});delete t.context.KVInterview50;t.get('#gate-email').value=A.email;t.get('#gate-password').value='fixture password';await t.get('#gate-form').onsubmit(submit());assert.equal(t.stats.saves.length,0);assert.equal(t.stats.clear,0);
});

test('missing or partial visual bank never replaces complete encrypted study material',async()=>{
 for(const visual59 of [undefined,{complete:false}]){const t=boot({media:{...freshMedia,visual59}});await t.get('#gate-unlock').onsubmit(submit());assert.equal(t.stats.opened.length,1);assert.equal(t.stats.opened[0].payload.media.label,'old');assert.equal(t.stats.saves.length,0);assert.equal(t.stats.clear,0)}
 const t=boot({initial:null});delete t.context.KVVisual59;t.get('#gate-email').value=A.email;t.get('#gate-password').value='fixture password';await t.get('#gate-form').onsubmit(submit());assert.equal(t.stats.saves.length,0);assert.equal(t.stats.clear,0);
});

test('missing or partial 6.0 banks retain old ciphertext and old course',async()=>{for(const fresh of [{...freshMedia,real60:undefined},{...freshMedia,real60:{tools:[{}]}},{...freshMedia,train60:undefined}]){const t=boot({media:fresh});await t.get('#gate-unlock').onsubmit(submit());assert.equal(t.stats.opened.length,1);assert.equal(t.stats.opened[0].payload.media.label,'old');assert.equal(t.stats.saves.length,0);assert.equal(t.stats.clear,0)}});

test('optional visual65 chapters: old copy remains usable, valid new media mounts, invalid bank never replaces encrypted material',async()=>{
 for(const bank of [undefined,{valid:true},{valid:false}]){
  const media={...freshMedia};if(bank!==undefined)media.visual65=bank;
  const t=boot({media});await t.get('#gate-unlock').onsubmit(submit());assert.equal(t.stats.opened.length,1);
  assert.equal(t.stats.opened[0].payload.media.label,bank?.valid===false?'old':'fresh');
  assert.equal(t.stats.saves.length,0);assert.equal(t.stats.clear,0);
 }
});

test('new private glossary is additive and present malformed bank cannot replace an encrypted copy',async()=>{
 for(const glossary65 of [undefined,{valid:true},{valid:false}]){
  const media={...freshMedia,visual65:{valid:true}};if(glossary65!==undefined)media.glossary65=glossary65;
  const t=boot({media});await t.get('#gate-unlock').onsubmit(submit());assert.equal(t.stats.opened.length,1);
  assert.equal(t.stats.opened[0].payload.media.label,glossary65?.valid===false?'old':'fresh');
  assert.equal(t.stats.saves.length,0);assert.equal(t.stats.clear,0);
 }
});
