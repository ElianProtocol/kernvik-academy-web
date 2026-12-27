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
function practice(e){
 e.media.career32={ok:true,terminals:{linux:[['lin-06','Permissions']]},networks:[['net-01','LAN']],siem:[]};
 vm.runInNewContext(source('practice56.js'),e.box);
 e.window.KVPractice56.init(e.media);
 e.window.KVToday54.init(e.media);e.window.KVRepeat50.init(e.media);
}
test('Start creates one exact anchored session; completing a lesson or practice never changes its target',()=>{
 const e=setup();practice(e);const api=e.window.KVToday54;
 let p=api.plan(e.ctx,'soc',30);
 assert.equal(p.practice.id,'net:net-01');assert.equal(p.practice.route,'career/net-01');
 const before=JSON.stringify(e.S),panel=api.render(e.ctx,e.A);
 assert.equal(record(e),null);assert.equal(JSON.stringify(e.S),before);
 assert.equal(click(panel,'Начать занятие →').href,'#repeat50/5');
 assert.equal(e.location.hash,'#repeat50/5');
 let s=record(e);assert.equal(s.stageId,'soc-first');assert.equal(s.lessonId,'i2');assert.equal(s.practiceId,'net:net-01');assert.equal(s.practiceRoute,'career/net-01');assert.deepEqual(s.marks,['pending','pending','pending']);
 assert.equal(JSON.stringify(e.S),before);assert.equal(e.progressWrites(),0);assert.ok(!JSON.stringify(s).includes('answer'));
 // Native lesson result arrives elsewhere; the dynamic plan would move on.
 e.S.lessons[2]={pass:true};assert.equal(api.plan(e.ctx,'soc',30).theory.lesson.id,'i3');
 e.S.meta.career32={networkDone:{'net-01':true}};
 const a=api.anchored(e.ctx,s);assert.equal(a.theory.lesson.id,'i2');assert.equal(a.theory.passed,true);
 assert.equal(a.practice.id,'net:net-01');assert.equal(a.practice.evidence,'done');
 const after=JSON.stringify(e.S);api.render(e.ctx,e.A);
 assert.equal(record(e).practiceId,'net:net-01');assert.match(panel.textContent,/Закреплённое задание/);
 click(panel,'Отметить шаг и дальше');assert.deepEqual(record(e).marks,['ack','pending','pending']);
 assert.ok(links(panel).some(([t,r])=>t==='Продолжить занятие →'&&r==='#lesson/2'));
 click(panel,'Отметить шаг и дальше');assert.deepEqual(record(e).marks,['ack','ack','pending']);
 assert.ok(links(panel).some(([t,r])=>t==='Продолжить занятие →'&&r==='#career/net-01'));
 click(panel,'Пропустить');assert.deepEqual(record(e).marks,['ack','ack','skip']);
 assert.equal(record(e).finished,false);click(panel,'Завершить занятие');
 assert.equal(record(e).finished,true);assert.match(panel.textContent,/Занятие закрыто/);
 assert.equal(JSON.stringify(e.S),after);assert.equal(e.progressWrites(),0);
 click(panel,'Составить новый план');assert.equal(record(e),null);
 assert.equal(JSON.stringify(e.S),after);assert.equal(e.progressWrites(),0)
});
test('exact candidates skip already completed practice on entirely covered stages, preserve unavailable anchor rather than retarget',()=>{
 const e=setup();practice(e);
 const api=e.window.KVToday54;let p=api.plan(e.ctx,'soc',30),s=api.makeSession(p);
 assert.equal(s.practiceId,'net:net-01');
 e.S.meta.career32={networkDone:{'net-01':true}};
 for(const i of [1,2,3])e.S.lessons[i]={pass:true};
 p=api.plan(e.ctx,'soc',30);
 assert.notEqual(p.practice.id,'net:net-01');
 // Simulate unavailable authenticated practice bank and verify no replacement.
 e.window.KVPractice56.init({});
 let a=api.anchored(e.ctx,s);
 assert.equal(a.practice.status,'anchored-unavailable');assert.equal(a.practice.id,'net:net-01');assert.equal(a.practice.route,undefined);
 assert.equal(e.progressWrites(),0)
});
test('unfinished prior-day session remains; completed prior day is replaced only on explicit start',()=>{
 const e=setup();practice(e);const api=e.window.KVToday54;
 let s=api.makeSession(api.plan(e.ctx,'soc',30),Date.now()-86400000);
 e.storage.set('kv-today56:owner-a:soc',JSON.stringify(s));const original=e.storage.get('kv-today56:owner-a:soc');
 const panel=api.render(e.ctx,e.A);assert.match(panel.textContent,/Незавершённое занятие за/);
 assert.equal(panel.querySelectorAll('select')[1].disabled,true);assert.equal(e.storage.get('kv-today56:owner-a:soc'),original);
 s={...s,marks:['ack','ack','ack'],finished:true};e.storage.set('kv-today56:owner-a:soc',JSON.stringify(s));
 api.render(e.ctx,e.A);assert.equal(record(e).day,s.day);assert.equal(panel.querySelectorAll('select')[1].disabled,false);
 click(panel,'Начать занятие →');assert.notEqual(record(e).day,s.day);assert.equal(record(e).finished,false)
});
test('stale preview, conflicting tab, invalid session and cross-owner handlers never overwrite stored records',()=>{
 const e=setup();practice(e);const api=e.window.KVToday54,panel=api.render(e.ctx,e.A);
 const start=walk(panel,x=>x.tagName==='A'&&x.textContent==='Начать занятие →')[0];
 const malformed='{"future":true}';e.storage.set('kv-today56:owner-a:soc',malformed);
 start.onclick({preventDefault(){}});assert.equal(e.storage.get('kv-today56:owner-a:soc'),malformed);
 assert.match(panel.textContent,/не прошёл проверку/);click(panel,'Сбросить только этот план');assert.equal(record(e),null);
 const fresh=walk(panel,x=>x.tagName==='A'&&x.textContent==='Начать занятие →')[0];
 e.storage.set('kv-cloud-session-v1',JSON.stringify({user:{id:'owner-b'}}));
 fresh.onclick({preventDefault(){}});assert.equal(e.storage.get('kv-today56:owner-b:soc'),undefined);assert.equal(record(e),null);
 api.init(e.media);api.render(e.ctx,e.A);click(panel,'Начать занятие →');
 assert.ok(e.storage.get('kv-today56:owner-b:soc'));assert.equal(record(e),null);assert.equal(e.progressWrites(),0)
});
test('actual repeat50 entry accepts validated temporary URL budgets and preserves original configured preference',()=>{
 const e=setup();practice(e);for(const i of [1,2,3,4,5])e.S.lessons[i]={pass:true,date:'2026-12-01'};
 e.S.meta.repeat50={revision:1,minutes:30,items:{}};
 const api=e.window.KVRepeat50,before=JSON.stringify(e.S);
 api.render(e.ctx,'5');assert.match(e.A.textContent,/Лимит закреплённого шага: 5 мин/);assert.match(e.A.textContent,/До 3 заданий/);
 assert.ok(!walk(e.A,x=>x.tagName==='BUTTON'&&x.textContent==='30 мин').length);
 api.render(e.ctx,'15');assert.match(e.A.textContent,/До 9 заданий/);
 api.render(e.ctx,'garbage');assert.match(e.A.textContent,/До 18 заданий/);assert.ok(walk(e.A,x=>x.tagName==='BUTTON'&&x.textContent==='30 мин').length);
 api.render(e.ctx,'');assert.match(e.A.textContent,/До 18 заданий/);assert.equal(JSON.stringify(e.S),before);assert.equal(e.progressWrites(),0)
});
test('home / Study Center resume uses same owner session and contextual return is read-only',()=>{
 const e=setup();practice(e);const api=e.window.KVToday54,panel=api.render(e.ctx,e.A);
 click(panel,'Начать занятие →');const r=record(e);
 e.location.hash='#study';e.window.KV38.render(e.ctx,'');
 assert.match(e.A.textContent,/Закреплено на сегодня/);assert.match(e.A.textContent,/Следующие шесть месяцев/);
 assert.ok(links(e.A).some(([t,p])=>t==='Продолжить занятие →'&&p==='#repeat50/5'));
 assert.equal(record(e).practiceId,r.practiceId);
 e.location.hash='#career/net-01';e.A.replaceChildren();api.decorate(e.ctx,'career');
 assert.ok(links(e.A).some(([t,p])=>t==='К чек-листу занятия'&&p==='#study/today-soc'));
 assert.equal(record(e).practiceId,r.practiceId);assert.equal(e.progressWrites(),0);
});
