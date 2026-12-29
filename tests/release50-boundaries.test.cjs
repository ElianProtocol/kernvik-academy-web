'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const ownRoot=path.resolve(__dirname,'..');
const ROOT=fs.existsSync(path.join(ownRoot,'assets/gate.js'))?ownRoot:path.resolve(__dirname,'../../academy50');
const get=p=>fs.readFileSync(path.join(ROOT,p),'utf8'),asset=p=>get('assets/'+p);
const routes={repeat50:'KVRepeat50',interview50:'KVInterview50',portfolio50:'KVPortfolio50',workshift50:'KVWorkshift50',readiness50:'KVReadiness50'};
const privateFields=['real60','train60','visual59','interview50','portfolio50','workshift50','coreAudit51','foundation51','socskills51','vaultAudit52'];
const validators={...routes,real60:'KVLearn60',train60:'KVTrain60',visual59:'KVVisual59',coreAudit51:'KVCoreAudit51',foundation51:'KVFoundation51',socskills51:'KVSocSkills51'};
test('all five 5.0 modules are present in both byte-identical gate documents, before gate.js, with offline hash-verified assets',()=>{
 const index=get('index.html'),watchlist=get('watchlist.html');assert.equal(index,watchlist);
 const manifest=get('sw.js'),match=manifest.match(/const FILES=(\[.*?\]), HASHES=(\[.*?\]);/);assert(match,'generated shell manifest');const files=JSON.parse(match[1]),hashes=JSON.parse(match[2]);assert.equal(files.length,hashes.length);
 const scripts=[...index.matchAll(/<script\s+defer\s+src="([^"]+)"/g)].map(x=>x[1]);const gate=scripts.indexOf('assets/gate.js');assert(gate>=0);
 for(const key of Object.keys(routes)){
  const script='assets/'+key+'.js',css='assets/'+key+'.css';
  assert(scripts.indexOf(script)>=0&&scripts.indexOf(script)<gate,key+' loaded before gate');
  assert(asset(key+'.js').length>0);assert(asset(key+'.css').length>0);
  for(const name of [script,css]){const i=files.indexOf(name);assert(i>=0,name+' offline');assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT,name))).digest('hex'),hashes[i],name+' integrity')}
 }
 for(const name of ['index.html','watchlist.html','assets/gate.js','assets/integrated.js','assets/work.js','assets/sync-core.js']){const i=files.indexOf(name);assert(i>=0);assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT,name))).digest('hex'),hashes[i],name+' integrity')}
});
test('route installation, nested navigation, protected initializer and styling cover every 5.0 module',()=>{
 const source=asset('integrated.js'),env={window:{},document:{},location:{hash:'#home'}};vm.runInNewContext(source,env);
 const api=env.window.KVIntegrated;assert(api);const patched=api.patchAcademy('const routes={home:renderHome,other:()=>{}};');
 for(const [key,global] of Object.entries(routes)){
  assert(patched.includes(key+':id=>'+global+'.render('),key+' route handler');
  assert(source.includes('window.'+global),key+' protected init reference');
  assert(source.includes("'"+key+".css'"),key+' protected styling');
  assert.equal(api.pickRoute(Object.keys(routes),'#'+key+'/fixture'),key);
 }
});
function walk(dir,base=''){const out=[];for(const e of fs.readdirSync(dir,{withFileTypes:true})){if(['.git','node_modules'].includes(e.name))continue;const name=base+e.name;if(e.isDirectory())out.push(...walk(path.join(dir,e.name),name+'/'));else if(e.isFile())out.push(name)}return out}
test('private banks and credentials are not accidentally staged in the public tree',()=>{
 const files=walk(ROOT);
 for(const name of files){
  assert(!/(?:^|\/)[^/]*(?:interview50|portfolio50|workshift50|coreaudit51|foundation51|socskills51|vaultaudit52|visual59|visual65|glossary65|real60|train60|simulations47|exam49|academy-content|academy-data)[^/]*\.json$/i.test(name),'private data-shaped JSON must not be in public tree: '+name);
  assert(!/(?:^|\/)(?:\.env(?:\.[^/]+)?|[^/]+\.sql)$/i.test(name),'private or server data file in public tree: '+name);
  if(!name.startsWith('assets/')||!name.endsWith('.js'))continue;
  const s=get(name);assert(!/sb_secret_[A-Za-z0-9_-]{20,}/.test(s),'secret key pattern in '+name);
 }
 const gate=asset('gate.js');assert(gate.includes('/storage/v1/object/authenticated/academy-private/academy-content.json'));assert(gate.includes("h.Authorization='Bearer '+token"));
});
const HASH='6a78db7d37f767c9a12c44814e4f273468c5d04f4e45d83fa407f83662e39190';
const user={id:'fixture-owner',email:'fixture@example.invalid'};
const session={user,access_token:'fixture-access',refresh_token:'fixture-refresh',expires_at:Math.floor(Date.now()/1000)+3600};
function fixtureMedia(all=true){
 const m={english:Array.from({length:6},()=>({words:[],quiz:[]})),englishLab:{topics:[['Topic',[[[['word','definition']]]]]]},soc:Array.from({length:6},()=>[]),glossary:Array.from({length:312},()=>[]),review:Array.from({length:38},()=>Array(7).fill(null)),corePractice47:{revision:1,lessons:Object.fromEntries(Array.from({length:38},(_,k)=>['i'+(k+1),[['question','answer'],['question 2','answer 2']]]))}};
 if(all)for(const k of privateFields)m[k]={fixtureValid:true,...(k==='real60'?{tools:Array(20).fill({})}:{})};return m
}
const payload=media=>({format:'kernvik-protected-content',pages:{academy:'<html>fixture</html>',watchlist:'<html>fixture</html>'},media,vault:'fixture-vault'});
function mockGate({fresh=fixtureMedia(true),cached=fixtureMedia(false),missingValidator}={}){
 let saved=0,cleared=0,loads=0,stored=JSON.stringify(session);
 const elements=new Map(),node=()=>({hidden:true,value:'',type:'password',classList:{toggle(){}},setAttribute(){}}),get=s=>{if(!elements.has(s))elements.set(s,node());return elements.get(s)};
 const yes=()=>true,window={KVPrivateCache:{exists:async()=>true,load:async()=>{loads++;return JSON.stringify(payload(cached))},save:async()=>{saved++},clear:async()=>{cleared++}},addEventListener(){},KVNotes:{check:async()=>186,validAudit52:x=>x?.fixtureValid===true}};
 const context={window,document:{querySelector:get,querySelectorAll:()=>[]},localStorage:{getItem:k=>k==='kv-cloud-session-v1'?stored:null,setItem:(k,v)=>{if(k==='kv-cloud-session-v1')stored=v},removeItem:()=>{stored=null}},navigator:{onLine:true,locks:{request:async(n,f)=>f()}},fetch:async(url)=>({ok:true,status:200,text:async()=>{
  if(url.includes('grant_type=password'))return JSON.stringify({...session,expires_in:3600});
  if(url.includes('academy_media?'))return JSON.stringify([{bundle:fresh}]);
  if(url.includes('academy_vault?'))return JSON.stringify([{bundle:'fixture-vault'}]);
  if(url.includes('academy-content.json'))return JSON.stringify(payload(fresh));
  throw Error('unapproved fixture endpoint')
 }}),AbortController,setTimeout,clearTimeout,TextEncoder,crypto:{subtle:{digest:async()=>Uint8Array.from(Buffer.from(HASH,'hex')).buffer}},location:{reload(){}},confirm:()=>true,
 KV45:{valid:yes,valid46:yes,validSys46:yes,sys46Count:()=>130},KVCDC:{valid:yes},KVHomelab:{valid:yes},KVCareer:{valid:yes},KVWork:{validCompany31:yes,validVideos31:yes,sysValid30:yes,sysValid:yes,valid23:yes,basicOK:yes},KVDstu:{valid:yes,readable:yes},KVNotes:{check:async()=>186,validAudit52:x=>x?.fixtureValid===true}};
 for(const field of privateFields){if(field==='vaultAudit52')continue;const key=validators[field];if(key!==missingValidator)window[key]={valid:x=>x?.fixtureValid===true,complete:x=>x?.fixtureValid===true}}
 const src=asset('gate.js'),hooked=src.replace(/resume\(\);\s*\}\)\(\);\s*$/,"window.__test={content,markOpened:()=>{opened=true}};\n})();");assert.notEqual(hooked,src,'gate hook');vm.runInNewContext(hooked,context);
 return {window,stats:()=>({saved,cleared,loads})}
}
test('complete fresh pack accepts all fields; missing field or validator fails closed for cache update',async()=>{
 const good=mockGate();const pack=await good.window.__test.content(session);assert.equal(pack.notesFailed,false);assert.equal(pack.owner,user.id);
 for(const field of privateFields){const fresh=fixtureMedia(true);delete fresh[field];const bad=mockGate({fresh});assert.equal((await bad.window.__test.content(session)).notesFailed,true,field);await assert.rejects(bad.window.KVPrivateRefreshOffline('fixture password'));assert.deepEqual(bad.stats(),{saved:0,cleared:0,loads:0},'old ciphertext unchanged: '+field);}
 const missing=mockGate({missingValidator:'KVPortfolio50'});assert.equal((await missing.window.__test.content(session)).notesFailed,true);
});
test('old encrypted copy is still decrypted and reported as optional missing 5.0 content, without writing or clearing anything',async()=>{
 const old=mockGate({cached:fixtureMedia(false)});old.window.__test.markOpened();const d=await old.window.KVCheckCopy('fixture password');for(const k of privateFields)assert.equal(d[k],false,k);assert.equal(d.notes,186);assert.deepEqual(old.stats(),{saved:0,cleared:0,loads:1});
 const fresh=mockGate({cached:fixtureMedia(true)});fresh.window.__test.markOpened();const e=await fresh.window.KVCheckCopy('fixture password');for(const k of privateFields)assert.equal(e[k],true,k);assert.deepEqual(fresh.stats(),{saved:0,cleared:0,loads:1});
 const work=asset('work.js'),active=['real60','visual59','coreAudit51','foundation51','vaultAudit52'],retired=privateFields.filter(k=>!active.includes(k));
 const rowPattern=k=>new RegExp("row\\([^\\n]*data\\."+k+"[^\\n]*'update'\\)");
 for(const k of active)assert(rowPattern(k).test(work),'old cache optional update UI: '+k);
 for(const k of retired)assert(!rowPattern(k).test(work),'retired cache feature not advertised in active UI: '+k);
 // Retired private banks still pass through the cache validator above; absence
 // never writes or erases an existing copy merely to hide old feature cards.
});
