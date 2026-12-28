const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=n=>fs.readFileSync(require.resolve('../assets/'+n),'utf8');
class Node{
 constructor(tag){this.tagName=tag;this.children=[];this.attrs={};this.events={};this.dataset={};this.className='';this._text='';this.value='';this.isConnected=true;this.open=false}
 set textContent(v){this._text=String(v);this.children=[]}get textContent(){return this._text+this.children.map(n=>n.textContent).join(' ')}
 set innerHTML(v){this.replaceChildren();const a=new Node('div');a.id='en-body';this.append(a)}
 append(...nodes){for(const x of nodes){const n=typeof x==='string'?new Node('span'):x;if(typeof x==='string')n.textContent=x;n.remove();n.parent=this;this.children.push(n)}}
 prepend(n){n.remove();n.parent=this;this.children.unshift(n)}after(n){n.remove();n.parent=this.parent;this.parent.children.splice(this.parent.children.indexOf(this)+1,0,n)}
 replaceChildren(){for(const n of this.children)n.parent=null;this.children=[];this._text=''}remove(){if(this.parent){this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null}}
 setAttribute(k,v){this.attrs[k]=String(v)}addEventListener(k,f){this.events[k]=f}scrollIntoView(){}focus(){}
 querySelectorAll(q){return this.children.flatMap(n=>[(q[0]==='.'?n.className.split(' ').includes(q.slice(1)):q[0]==='#'?n.id===q.slice(1):q.split(',').includes(n.tagName))?n:null,...n.querySelectorAll(q)].filter(Boolean))}querySelector(q){return this.querySelectorAll(q)[0]||null}
}
const date=i=>new Date(Date.UTC(2027,0,1+i)).toISOString().slice(0,10);
function fixture(target){
 const S={meta:{}},A=new Node('main'),ctx={A,S,save(){throw Error('must not save on navigation')}};
 const next={kind:'lesson',title:'Fixture lesson',route:target,available:true},station={id:'test',title:'Fixture station',total:1,covered:0,lessons:[],practice:[],next};
 const path={available:true,phases:[{id:'base',title:'Fixture',kind:'base',stages:[station],total:1,covered:0}],current:{phaseId:'base',stageId:'test',...next},total:1,covered:0};
 const days=Array.from({length:181},(_,i)=>({date:date(i),week:Math.floor(i/7),month:date(i).slice(0,7),kind:'study',title:'Fixture',blocks:[],total:45,minimum:0,minimumBlocks:[],actual:null,next,stageId:'test'}));
 const plan={available:true,days,months:[],currentDate:date(0),todayInRange:true,totals:{}};
 const media={sysadmin30:{modules:[['A','Description',[0]],['B','Description',[1]],['C','Description',[17,18]]]}};
 const window={KVProtected:true,location:{hash:'#home'},document:{createElement:t=>new Node(t)},KVPath62Core:{model:()=>path},KVPlan63Core:{model:()=>plan}};
 for(const f of ['path62.js','plan63.js'])vm.runInNewContext(src(f),{window,Date,Intl});window.KVPath62.init(media);window.KVPlan63.init(media);
 return {window,ctx,S,A};
}
const UI=[['KVPath62','path62','.p62-next','.p62-return','#path62/test'],['KVPlan63','plan63/2027-01-01','.p63-continue','.p63-return','#plan63/2027-01-01']];
function open(target,config){
 const [api,entry,next,bar,back]=config,{window,ctx,S,A}=fixture(target),view=window[api];
 window.location.hash='#'+entry;view.render(ctx,entry.split('/')[1]||'');const button=A.querySelector(next);assert.equal(button.href,'#'+target);button.events.click({button:0});
 return {S,go(path,present=true){window.location.hash='#'+path;A.replaceChildren();view.decorate(ctx,path);assert.equal(A.querySelector(bar)?.querySelector('a').href,present?back:undefined,path)}};
}
for(const config of UI){
 test(config[0]+' retains exact return through corresponding SA module/lab, not unrelated lessons or labs',()=>{
  const h=open('sysadmin/lesson-17',config),before=JSON.stringify(h.S);
  for(const path of ['sysadmin/lesson-17','sysadmin/track-2','sysadmin/lab-2','sysadmin/lesson-17'])h.go(path);
  h.go('sysadmin/lab-1',false);h.go('sysadmin/lab-2',false);assert.equal(JSON.stringify(h.S),before);
  const other=open('sysadmin/lesson-17',config);other.go('sysadmin/lesson-17');other.go('sysadmin/lesson-18',false);other.go('sysadmin/lesson-17',false);
 });
 test(config[0]+' retains origin through DSTU exact-topic reading, cards, practice and tested question IDs',()=>{
  const h=open('dstu/lesson/12',config),before=JSON.stringify(h.S);
  for(const path of ['dstu/lesson/12','dstu/read/12/0','dstu/read/12/1','dstu/read/12/all','dstu/lesson/12/practice','dstu/cards/12','dstu/labs/2/12','dstu/lesson/12'])h.go(path);
  assert.equal(JSON.stringify(h.S),before);
  h.S.meta.dstu27={run:{kind:'topic',q:[[120,[0,1]],[1060,[0,1]]]}};h.go('dstu/run');
  h.S.meta.dstu27={history:[{kind:'topic'}],review:[[120,0],[1060,0]]};h.go('dstu/result');h.go('dstu/lesson/12');
  h.go('dstu/read/13/0',false);h.go('dstu/read/12/0',false);
  const wrong=open('dstu/lesson/12',config);wrong.go('dstu/lesson/12');wrong.S.meta.dstu27={run:{kind:'topic',q:[[130,[0,1]]]}};wrong.go('dstu/run',false);
  const exam=open('dstu/lesson/12',config);exam.go('dstu/lesson/12');exam.S.meta.dstu27={history:[{kind:'exam'}],review:[[120,0]]};exam.go('dstu/result',false);
 });
}
test('IT English quiz result All Lessons changes the canonical hash instead of leaving lesson URL stale',()=>{
 const code=src('work.js'),start=code.indexOf('function english(A,S,save){'),end=code.indexOf('\nlet scenarios;',start);
 const A=new Node('main'),S={meta:{english:{}}},location={hash:'#english/it0'},window={scrollTo(){},removeEventListener(){},addEventListener(){}};
 const el=(p,t,v,fn)=>{const a=new Node(t);if(v!=null)a.textContent=v;if(typeof fn==='function')a.onclick=fn;p.append(a);return a};
 let writes=0;const lesson={intro:['IT title','rule','text','example'],words:[['word','meaning','sample','translation']],quiz:[['prompt','answer','bad','other','why']]};
 const env={window,location,el,beginner:{lessons:[],audio:[]},englishData:[lesson],englishLab:{topics:[],cases:[]},englishReading53:false,commitSection(S,save,key,fn){fn(S.meta[key]);writes++;return true}};
 vm.runInNewContext(code.slice(start,end)+'\nwindow.english=english;',env);const render=()=>window.english(A,S,()=>false),click=t=>{const b=A.querySelectorAll('button').find(n=>n._text===t);assert.ok(b,t);b.onclick()};
 render();click('Проверить правило · 0/3');click('answer');click('Результат');assert.equal(writes,1);click('Все уроки');assert.equal(location.hash,'#english/it');render();assert.match(A.textContent,/Английский для ИБ/);assert.equal(writes,1);
});
