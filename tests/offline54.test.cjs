const {test}=require('node:test'),assert=require('node:assert/strict'),M=require('../assets/offline54.js'),fs=require('fs');
require('../assets/termux55.js');const {createHmac}=require('node:crypto');
const v1='A1234567890',v2='B1234567890',v3='C1234567890',v4='D1234567890',v5='E1234567890',v6='F1234567890',rt='a'.repeat(32),raw='file-'+'b'.repeat(64),ticket='x'.repeat(32),owner='owner-a';
const storage=()=>{const map=new Map([['kv-cloud-session-v1',JSON.stringify({user:{id:owner}})]]);return {map,getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)}};
const catalog=M.catalogList([{id:v1,title:'Video One',track:'ib',mirror:rt},{id:v2,title:'Video Two',track:'ib'},{id:v3,title:'Video Three unique long title',track:'sysadmin'},{id:v4,title:'Video Four',track:'ib'},{id:v5,title:'Video Five',track:'ib'},{id:v6,title:'Video Six',track:'ib'}]);
test('bounded owner-scoped state keeps only IDs, verification codes/time and not content/passwords',()=>{
 const s=storage(),raw={revision:1,lessons:['lesson/1','lesson/999','sysadmin/lesson-129','lesson/1'],videos:[v1,v1,'bad'],password:'ignore',checked:{at:Date.now(),lessons:[{id:'lesson/1',status:'ready',title:'private'}],videos:[{id:v1,status:'termux',ticket:'secret'}],shell:'ok',unlinked:2}};
 assert(M.store(s,owner,raw));const stored=JSON.parse(s.getItem(M.key(owner)));assert.deepEqual(stored.lessons,['lesson/1','sysadmin/lesson-129']);assert.deepEqual(stored.videos,[v1]);assert.equal(stored.password,undefined);assert.equal(stored.checked.videos[0].ticket,undefined);
 assert.equal(M.state({revision:2,lessons:['lesson/1']}).lessons.length,0);
 s.setItem('kv-cloud-session-v1',JSON.stringify({user:{id:'other'}}));assert(!M.store(s,owner,{revision:1,lessons:[]}));assert.deepEqual(M.load(s,owner),stored);assert.equal(s.map.size,2);
});
test('selected bank status distinguishes signed base / old SA / missing Dstu and catalog mismatch',()=>{
 assert.equal(M.lessonStatus('lesson/1',{theory45:true,theory46:true}),'ready');assert.equal(M.lessonStatus('lesson/1',{theory45:true}),'partial');
 assert.equal(M.lessonStatus('sysadmin/lesson-35',{sysadmin:true}),'partial');assert.equal(M.lessonStatus('sysadmin/lesson-36',{sysadmin:true}),'missing');
 assert.equal(M.lessonStatus('sysadmin/lesson-129',{sysadmin30:true,sysadmin46:true}),'ready');
 assert.equal(M.lessonStatus('dstu/read/74/0',{dstu:true}),'ready');assert.equal(M.lessonStatus('dstu/read/74/0',null),'missing');
 assert.equal(M.lessonStatus('lesson/1',{theory45:true,theory46:true},false),'catalog');
 assert.equal(M.lessonStatus('english/day29',{beginner:true}),'audio');assert.equal(M.lessonStatus('english/it5',{english:6}),'ready');assert.equal(M.lessonStatus('english/terms22',{words:500}),'aggregate');assert.equal(M.lessonStatus('english/terms22',{words:499}),'unknown');
 assert.deepEqual(M.state({revision:1,lessons:['english/day29','english/day30','english/it5','english/it6','english/terms22','english/terms23']}).lessons,['english/day29','english/it5','english/terms22']);
});
test('Termux associations only exact IDs/mirrors/explicit prior links; same-name candidate not a confirmed link',()=>{
 const result={[rt]:ticket,[raw]:'t'.repeat(32),_metadata:{[raw]:['Video Three unique long title.mp4',99]}};
 const scan=M.associate(result,catalog,{});assert.equal(scan.found.get(v1),ticket);assert(!scan.found.has(v3));assert(scan.candidates.has(v3));assert.equal(scan.unlinked,1);
 const manual=M.associate(result,catalog,{[raw]:v3});assert.equal(manual.found.get(v3),'t'.repeat(32));assert.equal(manual.unlinked,0);
});
function response(status=206,length='32',range=null){
 let reads=0,cancels=0;const r={status,headers:{get:k=>k.toLowerCase()==='content-length'?length:k.toLowerCase()==='content-range'?range:null},body:{getReader:()=>({read:async()=>{reads++;return {done:false,value:new Uint8Array(32)}},cancel:async()=>{cancels++}}),cancel:async()=>{cancels++}},counts:()=>[reads,cancels]};return r
}
test('read-only prefix checks existing 206 bridge, never read full/oversized/wrong-offset or invalid-ID stream',async()=>{
 for(const [status,length,range,ok] of [[206,'32',null,true],[206,'32','bytes 0-31/100',true],[200,'1000000',null,false],[206,'1000000',null,false],[206,'32','bytes 1-32/100',false]]){
  const r=response(status,length,range);let requests=0;
  assert.equal(await M.prefix(async(u,opts)=>{requests++;assert.equal(u,'http://127.0.0.1:38671/play/'+ticket);assert.equal(opts.headers.Range,'bytes=0-31');assert.equal(opts.credentials,'omit');return r},ticket),ok);
  assert.equal(requests,1);assert.deepEqual(r.counts(),[ok?1:0,1]);
 }
 assert.equal(await M.prefix(()=>assert.fail('invalid ticket fetch'),'../secret'),false)
});
test('only explicit local checks; manual prefix, Termux prefix, unlinked, queued, marked, unavailable catalog and no false readiness',async()=>{
 const s=storage();s.setItem('kv-tablet-key-v1','k'.repeat(24));s.setItem('kv-queue22:'+owner,JSON.stringify({ids:[v4]}));s.setItem('kernvik:local-video:v1',JSON.stringify([v5]));
 const calls=[],result=await M.checkVideos({ids:[v1,v2,v3,v4,v5,v6,'G1234567890'],catalog,storage:s,owner,manual:async()=>({[v2]:'manual'}),active:()=>true,fetcher:async(u,opts)=>{calls.push([u,opts]);if(u.includes('/pair/')){const proof=createHmac('sha256','k'.repeat(24)).update(new URL(u).pathname).digest('hex');return new Response(proof,{status:200,headers:{'Content-Length':'64'}})}return u.endsWith('/videos')?{ok:true,json:async()=>({[rt]:ticket,[raw]:'z'.repeat(32),_metadata:{[raw]:['Video Three unique long title.mp4']}})}:response()}});
 assert.deepEqual(result.results.map(x=>x.status),['termux','manual','unlinked','queued','marked','missing','catalog']);assert.equal(result.unlinked,1);assert.equal(calls.length,3);assert.equal(calls[0][1].headers.Authorization,undefined);assert.equal(calls[1][1].headers.Authorization,'Bearer '+'k'.repeat(24));assert.equal(calls[2][1].headers.Authorization,undefined);assert(!s.map.has(M.key(owner)));
 s.map.delete('kv-tablet-key-v1');const unknown=await M.checkVideos({ids:[v5,v6],catalog,storage:s,owner,manual:async()=>({}),active:()=>true,fetcher:()=>assert.fail('no token')});assert.deepEqual(unknown.results.map(x=>x.status),['marked','unknown']);
});
test('stale selection/account aborts before local requests or returned results',async()=>{
 const s=storage();let active=true;s.setItem('kv-tablet-key-v1','k'.repeat(24));const r=await M.checkVideos({ids:[v1],catalog,storage:s,owner,active:()=>active,manual:async()=>{active=false;return{}},fetcher:()=>assert.fail('stale')});assert.equal(r,null)
});
function mockDOM(){
 class Node{constructor(t,doc){this.tag=t;this.ownerDocument=doc;this.children=[];this.attributes={};this.text='';this.value='';this.isConnected=true}append(...xs){this.children.push(...xs)}replaceChildren(){this.children=[];this.text=''}set textContent(v){this.text=String(v);this.children=[]}get textContent(){return [this.text,...this.children.map(c=>c.textContent)].join(' ')}setAttribute(k,v){this.attributes[k]=v}}
 const doc={createElement:t=>new Node(t,doc)},host=new Node('section',doc);const all=(n,fn,out=[])=>{if(fn(n))out.push(n);for(const x of n.children)all(x,fn,out);return out};return{host,all:fn=>all(host,fn),find:fn=>all(host,fn)[0]}
}
test('entry opens without network or writes, selection persists only IDs, explicit password cleared and selected copy validated',async()=>{
 const s=storage(),{host,find,all}=mockDOM(),calls=[];
 M.render(host,{owner,storage:s,lessons:[{id:'lesson/1',title:'Private title'}],catalog:[...catalog.values()],checkShell:async()=>{calls.push('shell');return{count:1,total:1}},checkCopy:async pw=>{calls.push('copy');assert.equal(pw,'one-time-password');return{theory45:true,theory46:true}},manual:async()=>({}),fetcher:()=>assert.fail('No video selected')});
 assert.equal(s.map.size,1);assert.deepEqual(calls,[]);
 const select=find(n=>n.attributes['aria-label']==='Урок на смену');select.value='lesson/1';all(n=>n.tag==='button'&&n.text==='Добавить')[0].onclick();
 const input=find(n=>n.tag==='input');input.value='one-time-password';await find(n=>n.tag==='form').onsubmit({preventDefault(){}});
 assert.equal(input.value,'');assert.deepEqual(calls,['shell','copy']);assert.match(host.textContent,/Урок подтверждён в сохранённой копии/);
 const saved=s.getItem(M.key(owner));assert(!saved.includes('one-time-password'));assert(!saved.includes('Private title'));assert.deepEqual(JSON.parse(saved).checked.lessons,[{id:'lesson/1',status:'ready'}]);
});
test('work entry and library manual prefix are local, supported catalog and explicit exact deep links',()=>{
 const w=fs.readFileSync(require.resolve('../assets/work.js'),'utf8'),lib=fs.readFileSync(require.resolve('../assets/library.js'),'utf8'),i=fs.readFileSync(require.resolve('../assets/integrated.js'),'utf8');
 assert.match(w,/KVOffline54\.render\(shift/);assert.match(w,/checkCopy:pw=>KVCheckCopy\(pw\)/);assert.match(w,/if\(password\)\{\s+try\{\s+const v=await video/);
 assert.match(lib,/manualPrefix\(ids\)/);assert.match(lib,/file\.slice\(0,32\)\.arrayBuffer/);assert.match(lib,/ownerStill54/);assert.match(lib,/rows\.get\(id\)\?\.card/);
 assert.match(i,/function offlineCatalog54/);assert.match(i,/template\.innerHTML=source/);assert.match(i,/ready:\(\)=>KVWork\.ready\(A,exportProgress,\{C,S,lessonDone\}\)/);
});
