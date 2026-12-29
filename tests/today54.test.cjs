const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=name=>fs.readFileSync(require.resolve('../assets/'+name),'utf8');
class Node{
 constructor(tag){this.tagName=tag.toUpperCase();this.events={};this.children=[];this.attrs={};this.dataset={};this.className='';this._text='';this.value='';this.hidden=false;this.isConnected=true;this.style={};this.open=false;this.classList={contains:k=>this.className.split(' ').includes(k),add:k=>this.classList.toggle(k,true),remove:k=>this.classList.toggle(k,false),toggle:(k,on)=>{let a=new Set(this.className.split(' ').filter(Boolean));if(on??!a.has(k))a.add(k);else a.delete(k);this.className=[...a].join(' ')}}}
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
 addEventListener(k,v){this.events[k]=v}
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
 const localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>{writes++;storage.set(k,String(v))}};
 const document={createElement:el,body,getElementById:()=>null,querySelector:q=>body.querySelector(q)};
 const location={hash:'#home'},navigator={onLine:false};const KVWork={sysStats:()=>({ready:true,done:0,total:130})};
 const window={document,localStorage,addEventListener(){},KVWork,KVCareer:{valid:c=>c?.ok===true},KVMastery54:{decorate(){mastery++}}};
 const ctx={A,C,S,lessonDone:l=>S.lessons[l.id]?.pass===true,labDone:()=>false,labOf:x=>x,nextLesson:()=>C.lessons[0],save(){progressWrites++},validated:()=>true,exportProgress(){}};
 const box={window,document,localStorage,location,navigator,URL,console,Option:function(t,v){const n=el('option');n.textContent=t;n.value=v;return n},KVWork,KV36:{home(){},theme(){}},KV37:{home(){},decorate(){}},KV39:{decorate(){}},KV44:{decorate(){}}};
 for(const n of ['knowledge49-core.js','foundation51.js','repeat50.js','today54.js','study38.js','ux35.js'])vm.runInNewContext(source(n),box);
 box.KV38=window.KV38;
 window.KV38.init(media);window.KVToday54.init(media);
 return {C,S,media,A,window,box,ctx,storage,location,writes:()=>writes,progressWrites:()=>progressWrites,mastery:()=>mastery};
}
const now=Date.parse('2026-12-27T12:00:00Z');
const links=n=>walk(n,x=>x.tagName==='A').map(x=>[x.textContent,x.href]);
test('real Repeat50 and Knowledge49 evidence drive a budgeted role gap without reassigning shared lessons',()=>{
 const e=setup(),api=e.window.KVToday54,before=JSON.stringify(e.S);
 for(const m of [15,30,45]){
  const p=api.plan(e.ctx,'soc',m,now);
  const due=e.window.KVRepeat50.plan(e.ctx,e.media,p.repeat.minutes,now);
  assert.equal(p.repeat.remaining,due.remaining);assert.equal(p.repeat.count,due.queue.length);
  assert.equal(p.theory.lesson.id,'i2');assert.equal(p.theory.state,'partial');assert.equal(p.theory.covered.shared,1);
  assert.equal(p.practice.stage,'soc-first');assert.equal(p.practice.route,'career/network');assert.equal(p.practice.available,true);
  assert.equal(p.repeat.minutes+p.theory.minutes+p.practice.minutes,m);
 }
 const sa=api.plan(e.ctx,'sa',30,now);assert.equal(sa.theory.lesson.id,'s0');assert.equal(sa.practice.route,'career/terminal');
 assert.equal(JSON.stringify(e.S),before);assert.equal(e.progressWrites(),0);assert.equal(e.writes(),0);
});
test('fully covered minimum rotates practical suggestions across calendar days, or prioritizes actual weak evidence',()=>{
 const e=setup(),api=e.window.KVToday54;
 for(const i of [1,2,3])e.S.lessons[i]={pass:true};
 let p=api.plan(e.ctx,'soc',30,now),q=api.plan(e.ctx,'soc',30,now+86400000);
 assert.equal(p.theory.status,'covered');assert.equal(p.theory.minutes,0);assert.notEqual(p.practice.stage,q.practice.stage);
 e.S.memory.checks={'3:0':{total:1,lastOK:false}};
 p=api.plan(e.ctx,'soc',30,now);q=api.plan(e.ctx,'soc',30,now+86400000);
 assert.equal(p.practice.stage,'soc-second');assert.equal(q.practice.stage,'soc-second');
 assert.match(p.practice.reason,/повторения/);
 assert.equal(e.progressWrites(),0);
});
test('invalid graph, missing curriculum and unavailable practice are unknown, not zero or completion',()=>{
 const e=setup(),api=e.window.KVToday54;
 const media={...e.media,knowledge49:null};
 api.init(media);assert.equal(api.plan(e.ctx,'soc',30,now).theory.status,'unknown');
 api.init({...e.media,career32:null});let p=api.plan(e.ctx,'soc',30,now);assert.equal(p.practice.available,false);
 api.init({});p=api.plan({C:{lessons:[]},S:{}},'soc',30,now);assert.equal(p.repeat.status,'unavailable');assert.equal(p.theory.status,'unavailable');
 const panel=api.render({C:{lessons:[]},S:{}},e.A);assert.ok(links(panel).some(([,x])=>x==='#ready'));assert.ok(!links(panel).some(([t])=>t==='Начать занятие →'));
});
test('one visible plan, explicit owner-scoped preference writes, and stale detached/cross-owner callbacks rejected',()=>{
 const e=setup(),api=e.window.KVToday54,before=JSON.stringify(e.S);
 const first=api.render(e.ctx,e.A),second=api.render(e.ctx,e.A);assert.equal(first,second);assert.equal(e.A.querySelectorAll('.today54').length,1);
 assert.equal(e.writes(),0);assert.equal(e.progressWrites(),0);
 const start=links(first).filter(([t])=>t==='Начать занятие →');assert.deepEqual(start,[['Начать занятие →','#repeat50/5']]);
 const [role,time]=first.querySelectorAll('select');role.value='sa';role.onchange();time.value='45';time.onchange();
 assert.deepEqual(JSON.parse(e.storage.get('kv-today54:owner-a')),{role:'sa',minutes:45});
 assert.match(first.textContent,/SA 0/);
 e.storage.set('kv-cloud-session-v1',JSON.stringify({user:{id:'owner-b'}}));const n=e.writes();role.value='soc';role.onchange();assert.equal(e.writes(),n);
 api.init(e.media);const b=api.render(e.ctx,e.A);assert.equal(b.querySelectorAll('select')[0].value,'soc');assert.equal(b.querySelectorAll('select')[1].value,'30');
 assert.equal(JSON.stringify(e.S),before);assert.equal(e.progressWrites(),0);
});
test('active home is theory path and calendar only; historical Study Center and resume remain compatible when called directly',()=>{
 const e=setup(),{A,window,ctx}=e,home=el('div'),welcome=el('header'),tracks=el('div');home.className='academy-home';welcome.className='academy-welcome';tracks.className='academy-tracks';home.append(welcome,tracks);A.append(home);
 const stage={id:'sa-first',title:'Foundation theory',total:1,covered:0,lessons:[],practice:[],next:{kind:'lesson',title:'Lesson',route:'lesson/2',available:true}};
 window.KVProtected=true;window.location=e.location;window.KVPath62Core={model:()=>({available:true,total:1,covered:0,phases:[{id:'base',title:'Foundation',kind:'base',stages:[stage],total:1,covered:0}],current:{phaseId:'base',stageId:'sa-first',...stage.next}})};
 for(const name of ['path62.js','plan63.js'])vm.runInNewContext(source(name),e.box);
 window.KVPath62.init(e.media);window.KVPlan63.init(e.media);
 window.KVUX35.afterRender(ctx,'home');
 assert.equal(A.querySelectorAll('.today54').length,0);
 assert.equal(A.querySelectorAll('.path62-home').length,1);
 assert.equal(A.querySelectorAll('.p63-shortcut').length,1);
 assert.ok(links(A).some(([t,r])=>t==='Продолжить обучение →'&&r==='#lesson/2'));
 assert.ok(links(A).some(([t,r])=>t==='План на сегодня'&&r==='#plan63'));
 assert.ok(links(A).some(([t,r])=>t==='Повторение'&&r==='#repeat50/5'));
 assert.ok(!links(A).some(([,r])=>/^#(?:study|career|homelab|exam49|workshift50|cdc|portfolio50|interview50)(?:\/|$)/.test(r)));
 assert.equal(e.mastery(),0);
 e.location.hash='#foundation51/soc';window.KVUX35.afterRender(ctx,'foundation51');assert.equal(JSON.parse(e.storage.get('kv-ux35:owner-a')).last,'lesson/2');
 e.location.hash='#study';window.KV38.render(ctx,'');
 assert.equal(A.querySelectorAll('.today54').length,1);
 assert.match(A.textContent,/Следующие шесть месяцев/);assert.match(A.textContent,/Прежний план IT-фундамента/);assert.ok(A.querySelector('.legacy-today54'));
 assert.ok(links(A).some(([t,r])=>t==='Входной тест · 8 вопросов'&&r==='#study/entry'));
 assert.equal(e.progressWrites(),0);
 for(const r of ['lesson/2','sysadmin/lesson-129','study/read-10','english/terms22','english/day29','cdc/case-01','homelab/lab-01','dstu/read/15/1','workshift50/case-morning--soc-01','socskills51/ss51-01','interview50/soc-01','portfolio50/pf50-01'])assert.equal(window.KVUX35.actionableRoute(r),true,r);
 for(const r of ['repeat50','foundation51/soc','homelab/plan','cdc/queue','interview50/soc','study','readiness50/sa'])assert.equal(window.KVUX35.actionableRoute(r),false,r)
});
