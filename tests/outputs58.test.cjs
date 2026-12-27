const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=name=>fs.readFileSync(require.resolve('../assets/'+name),'utf8');
class Node{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.attrs={};this.dataset={};this.className='';this._text='';this.value='';this.hidden=false;this.isConnected=true;this.style={};this.open=false;this.classList={contains:k=>this.className.split(' ').includes(k),add:k=>this.classList.toggle(k,true),remove:k=>this.classList.toggle(k,false),toggle:(k,on)=>{let a=new Set(this.className.split(' ').filter(Boolean));if(on??!a.has(k))a.add(k);else a.delete(k);this.className=[...a].join(' ')}}}
 set textContent(v){this._text=String(v);this.replaceChildren()}
 get textContent(){return this._text+this.children.map(n=>n.textContent).join(' ')}
 detach(n){if(n.parent)n.parent.children.splice(n.parent.children.indexOf(n),1);n.parent=null}
 append(...nodes){for(const n of nodes){this.detach(n);n.parent=this;n.isConnected=true;this.children.push(n)}}
 prepend(n){this.detach(n);n.parent=this;n.isConnected=true;this.children.unshift(n)}
 replaceChildren(...nodes){for(const n of this.children){n.parent=null;n.isConnected=false}this.children=[];this.append(...nodes)}
 after(n){if(!this.parent)return;let p=this.parent;p.detach(n);const i=p.children.indexOf(this);n.parent=p;n.isConnected=true;p.children.splice(i+1,0,n)}
 replaceWith(n){if(!this.parent)return;let p=this.parent;p.detach(n);const i=p.children.indexOf(this);p.children[i]=n;n.parent=p;this.parent=null;this.isConnected=false}
 remove(){if(this.parent)this.parent.detach(this);this.isConnected=false}
 setAttribute(k,v){this.attrs[k]=String(v)}
 getAttribute(k){return this.attrs[k]??null}
 get hash(){return this.href?.startsWith('#')?this.href:''}
 getContext(){return null}
 add(n){this.append(n)}
 querySelectorAll(q){
  const found=[];const terms=q.split(',').map(x=>x.trim());
  const match=(n,t)=>t==='a[href]'?n.tagName==='A'&&!!n.href:t.startsWith('.')?n.classList.contains(t.slice(1)):t.startsWith('#')?n.id===t.slice(1):t===n.tagName.toLowerCase();
  function visit(n){for(const c of n.children){if(terms.some(t=>match(c,t)))found.push(c);visit(c)}}visit(this);return found
 }
 querySelector(q){return this.querySelectorAll(q)[0]??null}
}
const el=t=>new Node(t),walk=(n,fn)=>[...(fn(n)?[n]:[]),...n.children.flatMap(x=>walk(x,fn))];
function fixtures(){
 const C={lessons:Array.from({length:38},(_,i)=>({id:i+1,title:'IB '+(i+1),quiz:Array.from({length:3},(_,j)=>({q:'Remember '+i+' '+j,options:['answer','distractor'],correct:0,why:'why'}))})),modules:[]};
 const sysadmin30={lessons:Array.from({length:130},(_,i)=>({title:'SA '+i,practice:['Practice '+i,['answer'],'why'],terms:[['word','meaning']]}))};
 const ids=[...Array.from({length:130},(_,i)=>'s'+i),...Array.from({length:38},(_,i)=>'i'+(i+1))];
 const mapping={revision:1,skills:['base','extra','third','other'].map(id=>({id,title:id,group:'Skills',description:'Synthetic concept '+id,prerequisites:[]})),lessons:Object.fromEntries(ids.map(id=>[id,['other']]))};
 mapping.lessons.i1=['base'];mapping.lessons.i2=['base','extra'];mapping.lessons.i3=['third'];mapping.lessons.i4=['base'];mapping.lessons.s0=['extra'];mapping.lessons.s1=['third'];
 const stage=(id,tier,lessons,p)=>({id,tier,title:id,objective:'Observable action',lessons,requires:[],checks:['Check one','Check two'],practice:[{route:p,title:'Practice '+id,result:'Demonstrate '+id}],sources:['ref']});
 const foundation51={revision:1,asOf:'2026-12-27',sources:[{id:'ref',title:'Official reference',url:'https://www.nist.gov/',scope:'Synthetic learning'}],roles:{
  soc:{title:'SOC',stages:[stage('soc-first','must',['i1','i2'],'career/network'),stage('soc-second','must',['i3'],'career/siem'),stage('soc-more','advanced',['i5'],'career/network'),stage('soc-later','nice',['i6'],'career/network')]},
  sa:{title:'SA',stages:[stage('sa-first','must',['s0'],'career/terminal'),stage('sa-second','must',['s1'],'career/network'),stage('sa-more','advanced',['s2'],'career/network'),stage('sa-later','nice',['s3'],'career/network')]}
 }};
 const S={last:2,lessons:{4:{pass:true,date:'2026-12-20'}},meta:{sysadmin:{},learn38:{}},memory:{},calendar:{entries:{}}};
 return {C,S,media:{sysadmin30,foundation51,knowledge49:mapping,career32:{ok:true},company31:{ok:true}}}
}
function setup(){
 const {C,S,media}=fixtures();const A=el('main'),body=el('body');body.append(A);
 const storage=new Map([['kv-cloud-session-v1',JSON.stringify({user:{id:'owner-a'}})],['kv-ux35:owner-a',JSON.stringify({last:'lesson/2'})]]);
 let writes=0,progressWrites=0,mastery=0;
 const localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>{writes++;storage.set(k,String(v))},removeItem:k=>{writes++;storage.delete(k)}};
 const document={createElement:el,body,getElementById:()=>null,querySelector:q=>body.querySelector(q)};
 const location={hash:'#home'},navigator={onLine:false};const KVWork={sysStats:()=>({ready:true,done:0,total:130})};
 const window={document,localStorage,location,confirm:()=>true,addEventListener(){},KVWork,KVCareer:{valid:c=>c?.ok===true},KVMastery54:{decorate(){mastery++}}};
 const ctx={A,C,S,lessonDone:l=>S.lessons[l.id]?.pass===true,labDone:()=>false,labOf:x=>x,nextLesson:()=>C.lessons[0],save(){progressWrites++},validated:()=>true,exportProgress(){}};
 const box={window,document,localStorage,location,navigator,URL,console,Option:function(t,v){const n=el('option');n.textContent=t;n.value=v;return n},KVWork,KV36:{home(){},theme(){}},KV37:{home(){},decorate(){}},KV39:{decorate(){}},KV44:{decorate(){}}};
 for(const n of ['knowledge49-core.js','foundation51.js','repeat50.js','today54.js','study38.js','ux35.js'])vm.runInNewContext(source(n),box);
 box.KV38=window.KV38;
 window.KV38.init(media);window.KVToday54.init(media);
 return {C,S,media,A,window,box,ctx,storage,location,writes:()=>writes,progressWrites:()=>progressWrites,mastery:()=>mastery};
}
const now=Date.parse('2026-12-27T12:00:00Z');
const links=n=>walk(n,x=>x.tagName==='A').map(x=>[x.textContent,x.href]);
const click=(panel,text)=>{const a=walk(panel,x=>(x.tagName==='A'||x.tagName==='BUTTON')&&x.textContent===text)[0];assert.ok(a,text);a.onclick?.({preventDefault(){}});return a};
const record=(e,role='soc')=>JSON.parse(e.storage.get('kv-today56:owner-a:'+role)||'null');
function cdcBank(){
 const mods=Array.from({length:5},(_,i)=>'module'+i),ids=Array.from({length:50},(_,i)=>'case-'+String(i+1).padStart(2,'0'));
 const cases=ids.map((id,i)=>({id,title:'Case '+i,brief:'Synthetic brief',assets:'Synthetic lab',module:mods[Math.floor(i/10)],evidence:[0,2,4],events:Array.from({length:6},(_,j)=>['09:0'+j+':00','src','host','action','SOURCE-ONLY-'+j]),classification:'incident',severity:'high',priority:'high',evidenceWhy:'Evidence rationale',verdictWhy:'Verdict rationale',severityWhy:'Severity rationale',response:[['next1','next2','next3'],0,'Response rationale'],report:'Example report'}));
 return {version:34,cases,modules:mods.map((id,i)=>({id,title:'Module '+i,desc:'Description',cases:ids.slice(i*10,i*10+10)})),shifts:Array.from({length:10},(_,i)=>({id:'shift-'+String(i+1).padStart(2,'0'),name:'Shift '+i,cases:ids.slice(i*5,i*5+5)})),guide:Array.from({length:9},(_,i)=>['Guide '+i,'Guide text']),refs:[['ref1','https://example.com'],['ref2','https://example.org']]};
}
function cdcSetup(){
 const e=setup(),d=cdcBank(),downloads=[];
 const doc=e.box.document;doc.addEventListener=()=>{};doc.hidden=false;
 const old=doc.createElement;doc.createElement=t=>{const n=old(t);n.click=()=>downloads.push(n.download);return n};
 e.box.URL=class extends URL{static createObjectURL(blob){downloads.push(blob.value);return 'blob:synthetic'}static revokeObjectURL(){}};
 e.box.Blob=class{constructor(parts){this.value=parts.join('')}};
 e.box.setTimeout=()=>1;e.box.clearTimeout=()=>{};
 vm.runInNewContext(source('cdc.js'),e.box);e.window.KVCDC.init({cdc34:d});
 return {...e,d,api:e.window.KVCDC,downloads}
}
const draft=()=>({rows:[{id:'E1',time:'09:00:00',fact:'Observed first event'},{id:'E3',time:'09:02:00',fact:'Observed third event'},{id:'E5',time:'09:04:00',fact:'Observed fifth event'}],disposition:'incident',severity:'high',impact:'One training host',unknown:'Identity not verified',owner:'l2',next:'Verify account owner',selfReview:true});
test('CDC handoff grades event IDs and timestamps/ordering, not free text, and does not invent UTC',()=>{
 const e=cdcSetup(),c=e.d.cases[0],x=draft(),g=e.api.handoffGrade(c,x);
 assert.equal(g.passed,true);assert.equal(g.evidenceCount,3);assert.equal(g.exactTimes,3);assert.equal(e.api.clockZone(c),'часовой пояс не указан');assert.equal(e.api.clockZone({...c,timezone:'UTC'}),'UTC');assert.equal(e.api.clockZone({...c,timezone:'+14:30'}),'часовой пояс не указан');
 let t=e.api.handoffText(c,x);assert.match(t,/дата не задана; часовой пояс не указан/);assert.match(t,/09:02:00 · E3 → Observed third event/);assert.match(t,/следующий владелец/i);assert.doesNotMatch(t,/SOURCE-ONLY/);
 x.rows.reverse();assert.equal(e.api.handoffGrade(c,x).chronological,false);assert.equal(e.api.handoffGrade(c,x).exactTimes,3);assert.match(e.api.handoffText(c,x),/ЧЕРНОВИК/);
 x.rows.reverse();x.rows[0].id='E2';assert.equal(e.api.handoffGrade(c,x).evidenceCount,2);assert.equal(e.api.handoffGrade(c,x).exactTimes,2);
 x.rows[0].id='E1';x.owner='unknown';assert.equal(e.api.handoffGrade(c,x).passed,true); // owner is declared, not automatically graded
 x.unknown='';assert.equal(e.api.handoffGrade(c,x).complete,false);assert.equal(e.api.handoffText(c,x),null);
 x.unknown='not verified';x.selfReview=false;assert.equal(e.api.handoffText(c,x),null)
});
test('actual CDC case renders optional local handoff and exports user-authored structure without changing completed report/grade',()=>{
 const e=cdcSetup(),c=e.d.cases[0],S=e.S;S.meta.cdc34={cases:{[c.id]:{evidence:[0,2,4],evidencePassed:true,answers:{0:'incident',1:'high',2:0},report:{facts:'Previous exact report',impact:'Previous impact text',next:'Previous action text'},reviewed:true,submitted:true}}};
 const before=JSON.stringify(S);assert.equal(e.api.completed(c,S.meta.cdc34.cases[c.id]),true);
 e.api.render(e.A,S,()=>{throw Error('new handoff must not save')},c.id);
 const box=e.A.querySelector('.cdc-handoff58');assert.ok(box);assert.match(e.A.textContent,/часовой пояс не указан/);
 const selects=box.querySelectorAll('select'),inputs=box.querySelectorAll('input'),texts=box.querySelectorAll('textarea');assert.equal(selects.length,6);assert.equal(texts.length,6);
 ['E1','E3','E5','incident','high','l2'].forEach((v,i)=>selects[i].value=v);
 ['09:00:00','09:02:00','09:04:00'].forEach((v,i)=>inputs[i].value=v);
 ['Fact one','Fact two','Fact three','Synthetic impact','Not established','Check owner'].forEach((v,i)=>texts[i].value=v);
 click(box,'Проверить структуру');const exportNode=walk(box,n=>n.tagName==='BUTTON'&&n.textContent==='Экспорт передачи (.txt)')[0];assert.equal(exportNode.disabled,true);
 inputs[3].checked=true;inputs[3].onchange();assert.equal(exportNode.disabled,false);
 click(box,'Экспорт передачи (.txt)');assert.equal(e.downloads[1],'case-01-soc-handoff.txt');assert.match(e.downloads[0],/E3 → Fact two/);assert.doesNotMatch(e.downloads[0],/SOURCE-ONLY|Previous exact report/);
 assert.equal(JSON.stringify(S),before);assert.equal(e.api.completed(c,S.meta.cdc34.cases[c.id]),true);
 texts[0].value='Modified';texts[0].oninput();assert.equal(exportNode.disabled,true);click(box,'Экспорт передачи (.txt)');assert.equal(e.downloads.length,2);
});
const W=require('../assets/workshift50.js');
function workBank(){const sh=i=>({id:'shift'+i,title:'Shift '+i,brief:'Synthetic',duration:90,events:Array.from({length:8},(_,n)=>({id:'c'+n,title:'Case '+n,description:'Description',learning:'Learning',domain:n%2?'soc':'sysadmin',arrival:n<2?0:n*3,sla:30,risk:n===0?5:3,impact:1,evidence:[{id:'e1',label:'Evidence 1',result:'Fact 1',minutes:1},{id:'e2',label:'Evidence 2',result:'Fact 2',minutes:1}],decisions:[{id:'good',label:'Correct action',feedback:'Restored',reason:'Confirmed',minutes:2,outcome:n%2?'escalated':'resolved'},{id:'bad',label:'Wrong action',feedback:'Mistake',reason:'Unsupported',minutes:2,outcome:'incorrect'},{id:'bad2',label:'Wrong other',feedback:'Worse',reason:'Unsupported',minutes:3,outcome:'incorrect'}]}))});return {revision:1,name:'Training',shifts:[sh(0),sh(1)]}}
test('closed virtual workshift exports only actual evidence IDs and selected decision; future/unfinished cases never export',()=>{
 const d=workBank();let s=W.change(d,W.initial(),'shift0','start').state;
 assert.equal(W.caseArtifact(d,s,'shift0','c0'),null);assert.equal(W.caseArtifact(d,s,'shift0','c7'),null);
 for(const [k,a] of [['take',null],['evidence','e2'],['evidence','e1'],['decision','good']])s=W.change(d,s,'shift0',k,'c0',a).state;
 const before=JSON.stringify(s),t=W.caseArtifact(d,s,'shift0','c0');assert.match(t,/виртуальные минуты/);assert.match(t,/\+1 мин · e2/);assert.match(t,/\+2 мин · e1/);assert.match(t,/good · Correct action/);assert.doesNotMatch(t,/Wrong action|Case 7/);assert.equal(JSON.stringify(s),before);
});
function finished(e,daysAgo=0){
 const api=e.window.KVToday54,p=api.plan(e.ctx,'soc',30),s=api.makeSession(p,Date.now()-daysAgo*86400000);
 s.marks=s.marks.map(x=>x==='pending'?'ack':x);s.finished=true;e.storage.set('kv-today56:owner-a:soc',JSON.stringify(s));
 return s;
}
function timeSetup(existing=null,daysAgo=0){
 const e=setup(),s=finished(e,daysAgo);if(existing)e.S.calendar.entries[s.day]=existing;
 let saves=0,stale=false,fail=false;
 e.window.TextEncoder=TextEncoder;e.window.KVProgress={writable:()=>true,freshFor:()=>!stale};
 e.ctx.save=()=>{saves++;return !fail};
 const panel=e.window.KVToday54.render(e.ctx,e.A);
 const input=()=>walk(panel,x=>x.tagName==='INPUT'&&x.getAttribute('aria-label')==='Фактические минуты')[0];
 const mode=()=>walk(panel,x=>x.tagName==='SELECT'&&x.getAttribute('aria-label')==='Как учесть введённые минуты')[0];
 return {...e,s,panel,input,mode,saves:()=>saves,stale:v=>stale=v,fail:v=>fail=v}
}
test('finished day offers blank actual minutes, explicit add/replace, preserves prior note/type and cannot double-add',()=>{
 const e=timeSetup({minutes:30,note:'Existing note',type:'practice'});
 assert.equal(e.input().value,'');assert.equal(e.saves(),0);assert.equal(e.S.calendar.entries[e.s.day].minutes,30);
 const oldBtn=walk(e.panel,n=>n.tagName==='BUTTON'&&n.textContent==='Записать время в календарь')[0];
 e.input().value='15';click(e.panel,'Записать время в календарь');assert.equal(e.saves(),0); // no explicit mode
 e.mode().value='add';e.mode().onchange();click(e.panel,'Записать время в календарь');
 assert.deepEqual(JSON.parse(JSON.stringify(e.S.calendar.entries[e.s.day])),{minutes:45,note:'Existing note',type:'practice'});
 assert.equal(record(e).timeLog.phase,'confirmed');assert.equal(e.saves(),1);
 oldBtn.onclick();assert.equal(e.saves(),1);assert.equal(e.input(),undefined);
 assert.equal(e.S.calendar.entries[e.s.day].minutes,45)
});
test('prior-day completed session records its explicitly displayed date only, replaces only minutes if chosen',()=>{
 const e=timeSetup({minutes:80,note:'Yesterday',type:'theory'},1);
 assert.match(e.panel.textContent,new RegExp(e.s.day));assert.equal(e.input().value,'');
 e.input().value='25';e.mode().value='replace';e.mode().onchange();click(e.panel,'Записать время в календарь');
 assert.deepEqual(JSON.parse(JSON.stringify(e.S.calendar.entries[e.s.day])),{minutes:25,note:'Yesterday',type:'theory'});
 assert.equal(Object.keys(e.S.calendar.entries).length,1);assert.equal(e.saves(),1)
});
test('new day entry is explicit; stale, failed and oversized writes do not replace old state or allow retry-add on uncertainty',()=>{
 let e=timeSetup(null);e.input().value='20';click(e.panel,'Записать время в календарь');
 assert.deepEqual(JSON.parse(JSON.stringify(e.S.calendar.entries[e.s.day])),{minutes:20,note:'',type:'mixed'});assert.equal(e.saves(),1);
 e=timeSetup({minutes:10,note:'keep',type:'review'});e.input().value='20';e.mode().value='add';e.mode().onchange();e.stale(true);click(e.panel,'Записать время в календарь');
 assert.equal(e.saves(),0);assert.equal(record(e).timeLog,undefined);assert.equal(e.S.calendar.entries[e.s.day].minutes,10);
 e.stale(false);e.input().value='20';e.mode().value='add';e.mode().onchange();e.fail(true);click(e.panel,'Записать время в календарь');
 assert.equal(e.saves(),1);assert.equal(e.S.calendar.entries[e.s.day].minutes,10);assert.equal(record(e).timeLog.phase,'pending');assert.equal(e.input(),undefined);assert.match(e.panel.textContent,/повторное добавление/);
 e=timeSetup(null);e.S.meta.large='x'.repeat(951000);e.input().value='20';click(e.panel,'Записать время в календарь');
 assert.equal(e.saves(),0);assert.equal(record(e).timeLog,undefined);assert.deepEqual(e.S.calendar.entries,{})
});
test('calendar owner switch or stale entry snapshot makes explicit action fail without modifying calendar',()=>{
 let e=timeSetup({minutes:30,note:'keep',type:'mixed'});e.input().value='10';e.mode().value='add';e.mode().onchange();
 e.S.calendar.entries[e.s.day]={minutes:35,note:'changed elsewhere',type:'review'};click(e.panel,'Записать время в календарь');assert.equal(e.saves(),0);assert.equal(record(e).timeLog,undefined);assert.equal(e.S.calendar.entries[e.s.day].minutes,35);
 e=timeSetup(null);const b=walk(e.panel,n=>n.tagName==='BUTTON'&&n.textContent==='Записать время в календарь')[0];e.input().value='10';e.storage.set('kv-cloud-session-v1',JSON.stringify({user:{id:'owner-b'}}));b.onclick();assert.equal(e.saves(),0);assert.deepEqual(e.S.calendar.entries,{});
});
test('successful calendar save with unconfirmed final local marker remains reserved and never adds twice',()=>{
 const e=timeSetup({minutes:30,note:'keep',type:'theory'}),orig=e.window.localStorage.setItem;
 e.window.localStorage.setItem=(k,v)=>{const x=JSON.parse(v);if(k.startsWith('kv-today56:')&&x.timeLog?.phase==='confirmed')throw Error('marker quota');orig(k,v)};
 e.input().value='20';e.mode().value='add';e.mode().onchange();click(e.panel,'Записать время в календарь');
 assert.equal(e.saves(),1);assert.equal(e.S.calendar.entries[e.s.day].minutes,50);assert.equal(record(e).timeLog.phase,'pending');assert.equal(e.input(),undefined);assert.match(e.panel.textContent,/повторное добавление/);
 e.window.KVToday54.render(e.ctx,e.A);assert.equal(e.input(),undefined);assert.equal(e.S.calendar.entries[e.s.day].minutes,50);assert.equal(e.saves(),1)
});

function homelabBank(){
 const ids=Array.from({length:30},(_,i)=>'lab-'+String(i+1).padStart(2,'0'));
 return {version:33,profiles:['light','basic','soc'].map(x=>[x,'Profile '+x,8,60,'Profile details']),topology:Array.from({length:5},()=>Array(7).fill('Node')),preflight:Array.from({length:6},(_,i)=>'Prep '+i),downloads:Array.from({length:10},(_,i)=>['download-'+i,'Tool','Details','https://example.com','light',ids[0]]),modules:Array.from({length:6},(_,i)=>({id:'module-'+(i+1),title:'Module '+i,desc:'Description',labs:ids.slice(i*5,i*5+5)})),labs:ids.map(id=>({id,title:'Lab '+id,goal:'Goal',artifact:'Artifact',rollback:'Rollback',minutes:15,profile:'light',prereq:[],steps:Array.from({length:6},()=>['Title','Where','Instruction','','Expected','Help']),quiz:[['Question 1',['correct','wrong','other'],0,'Reason'],['Question 2',['correct2','wrong2','other2'],0,'Reason 2']]}))};
}
function homelabSetup(){
 const e=setup();e.box.document.addEventListener=()=>{};e.box.setTimeout=()=>1;e.box.clearTimeout=()=>{};
 vm.runInNewContext(source('homelab.js'),e.box);e.window.KVHomelab.init({homelab33:homelabBank()});return {...e,api:e.window.KVHomelab};
}
test('Homelab failed save rolls back only its state, restores checkboxes, and correct answer remains retryable',()=>{
 const e=homelabSetup(),S=e.S;S.meta.homelab33={labs:{'lab-01':{steps:{0:true},evidence:'prior'}}};const old=S.meta.homelab33,prior=JSON.stringify(S),other=S.meta.sysadmin;let ok=false,calls=0;
 e.window.KVProgress={freshFor:()=>true,writable:()=>true};e.api.render(e.A,S,()=>{calls++;return ok},'lab-01');assert.equal(JSON.stringify(S),prior);
 const step=walk(e.A,n=>n.tagName==='INPUT'&&n.type==='checkbox')[1];step.checked=true;step.onchange();assert.equal(step.checked,false);assert.equal(S.meta.homelab33,old);assert.equal(JSON.stringify(S),prior);
 const answer=click(e.A,'correct');assert.notEqual(answer.disabled,true);assert.equal(S.meta.homelab33,old);assert.equal(JSON.stringify(S),prior);
 ok=true;answer.onclick();assert.equal(answer.disabled,true);assert.equal(S.meta.homelab33.labs['lab-01'].quiz[0],true);assert.equal(S.meta.homelab33.labs['lab-01'].evidence,'prior');assert.equal(S.meta.sysadmin,other);assert.equal(calls,3);
});
test('Homelab stale/blocked save does not call save or create metadata; thrown save also restores absent metadata',()=>{
 const e=homelabSetup(),S={};let calls=0,fresh=false,writable=true;
 e.window.KVProgress={freshFor:()=>fresh,writable:()=>writable};e.api.render(e.A,S,()=>{calls++;throw Error('storage')},'lab-01');
 const answer=click(e.A,'correct');assert.equal(calls,0);assert.deepEqual(S,{});assert.notEqual(answer.disabled,true);
 fresh=true;writable=false;answer.onclick();assert.equal(calls,0);assert.deepEqual(S,{});
 writable=true;answer.onclick();assert.equal(calls,1);assert.deepEqual(S,{});assert.notEqual(answer.disabled,true);
});
test('CDC correct answer and selected evidence roll back on failed save; retry succeeds without altering existing fields',()=>{
 const e=cdcSetup(),S=e.S;S.meta.cdc34={cases:{'case-01':{started:true,report:{facts:'prior report'}}}};const old=S.meta.cdc34,before=JSON.stringify(S);let ok=false,calls=0;
 e.window.KVProgress={freshFor:()=>true,writable:()=>true};e.api.render(e.A,S,()=>{calls++;return ok},'case-01');assert.equal(JSON.stringify(S),before);
 const ans=click(e.A,'Подтверждённый инцидент');assert.notEqual(ans.disabled,true);assert.equal(S.meta.cdc34,old);assert.equal(JSON.stringify(S),before);
 const evidence=walk(e.A,n=>n.tagName==='INPUT'&&n.type==='checkbox')[0];evidence.checked=true;evidence.onchange();assert.equal(S.meta.cdc34,old);assert.equal(JSON.stringify(S),before);assert.equal(walk(e.A,n=>n.tagName==='INPUT'&&n.type==='checkbox')[0].checked,false);
 ok=true;ans.onclick();assert.equal(ans.disabled,true);assert.equal(S.meta.cdc34.cases['case-01'].answers[0],'incident');assert.equal(S.meta.cdc34.cases['case-01'].report.facts,'prior report');assert.equal(calls,3);
});
test('CDC shift selection records priority and start atomically, rejects failed/stale write without navigation',()=>{
 const e=cdcSetup(),S=e.S;const before=JSON.stringify(S);let ok=false,fresh=true,calls=0;
 e.window.KVProgress={freshFor:()=>fresh,writable:()=>true};e.api.render(e.A,S,()=>{calls++;return ok},'shift-01');
 const btn=click(e.A,'Взять сигнал');assert.equal(JSON.stringify(S),before);assert.equal(e.location.hash,'#home');assert.equal(calls,1);
 fresh=false;btn.onclick();assert.equal(calls,1);assert.equal(JSON.stringify(S),before);assert.equal(e.location.hash,'#home');
 fresh=true;ok=true;btn.onclick();assert.equal(calls,2);assert.equal(S.meta.cdc34.shifts['shift-01'].choices['case-01'],true);assert.equal(S.meta.cdc34.cases['case-01'].started,true);assert.equal(e.location.hash,'cdc/case-01');
});
