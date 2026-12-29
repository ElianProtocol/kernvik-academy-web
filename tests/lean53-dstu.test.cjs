const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=name=>fs.readFileSync(require.resolve('../assets/'+name),'utf8');
const range=n=>Array.from({length:n},(_,i)=>i);
const groups=[[10,50],[32,41],[33,34,35,36],[57,59]];
function bank(){
 const starts=[0,16,29,45,60],boundaries=[0,6,11,16,23,29,38,45,53,60,67,75];
 const lessons=range(75).map(i=>['Synthetic topic '+i,'BASE-'+i+'-END',range(10).map(j=>['TERM-'+i+'-'+j+'-END','MEANING-'+i+'-'+j+'-END'])]);
 const tasks=starts.flatMap((t,m)=>range(50).map(j=>[t,'TASK-'+m+'-'+j+'-END',['a','b','c','d'],'TASK-WHY-'+m+'-'+j]));
 const notes=range(75).map(i=>['NOTE-'+i+'-END',range(3).map(j=>['WORK-'+i+'-'+j+'-END','STEP-'+i+'-'+j+'-END','OUTPUT-'+i+'-'+j+'-END']),range(5).map(j=>['QUESTION-'+i+'-'+j+'-END','CORRECT-'+i+'-'+j,'WRONG-'+i+'-'+j,'WHY-'+i+'-'+j+'-END'])]);
 const chapters=range(11).map(i=>[boundaries[i],boundaries[i+1],'Synthetic chapter '+i,'CHAPTER-'+i+'-END',range(6).map(j=>'SCENARIO-'+i+'-'+j+'-END')]);
 const labs={hints:range(7).map(i=>'hint'+i),schema:'CREATE TABLE example(x);',grid:range(5).map(()=>[1,2,3]),formulas:range(6).map(i=>'='+i),js:range(6).map(i=>['sample'+i,'return '+i]),sql:range(8).map(i=>['sample'+i,'SELECT '+i]),tables:range(2).map(i=>[['a','b','c'],[[i,1,2]]])};
 const textbook=lessons.map(([title],i)=>({title,words:1000,sections:range(4).map(j=>['SECTION-'+i+'-'+j+'-END',['PARAGRAPH-'+i+'-'+j+'-END',['CODE-'+i+'-'+j+'-END']]])}));
 return {lessons,tasks,study:{revision:1,notes,chapters,labs},textbook};
}
function env(data=bank(),options={}){
 const location={hash:'#dstu'};
 let saves=0,mode=options.mode||'ok',fresh=options.fresh!==false;
 const root={innerHTML:'',contains:()=>true,isConnected:true,
  querySelector(sel){return {setAttribute(){},style:{setProperty(){}},scrollIntoView(){},closest(){return this},textContent:'',open:false}},
  querySelectorAll(){return []}};
 const A={innerHTML:'',querySelector:s=>{assert.equal(s,'#dstu');return root}};
 const document={createElement:()=>({}),head:{append(){}}};
 const window={addEventListener(){},scrollTo(){},KVProgress:{writable:()=>mode!=='locked',freshFor:()=>fresh}};
 const box={window,document,location,clearInterval(){},setInterval(){},requestAnimationFrame:cb=>cb(),confirm:()=>true};
 vm.runInNewContext(source('dstu-labs.js'),box);
 box.KVLabs=window.KVLabs;
 vm.runInNewContext(source('dstu.js'),box);
 const api=window.KVDstu;
 const d={known:{'3':true},read:{'4':true},bad:{'5':true},stats:{'4':[8,10]},history:[],days:{},best:{'4':90},solved:{'23':true},bookmarks:{'10':2},pages:{'10':{'2':true}},lastBook:10};
 const S={meta:options.empty?{}:{dstu27:d}};
 api.init({dstu27:data});
 function render(hash){
  location.hash=hash;api.render(A,S,()=>{saves++;if(mode==='throw')throw Error('quota');return mode==='ok'});return root.innerHTML
 }
 function click(act){root.onclick({target:{closest:()=>({dataset:{act}})}})}
 return {api,data,S,get d(){return S.meta.dstu27},root,location,render,click,saves:()=>saves,setMode:v=>{mode=v},setFresh:v=>{fresh=v}};
}
const count=(html,token)=>html.split(token).length-1;
test('public render presents every lesson compactly without cloning chapter content, and links related topics',()=>{
 const e=env();assert.equal(e.api.valid(e.data),true);assert.equal(e.api.readable(e.data),true);
 const before=JSON.stringify(e.S);
 for(let i=0;i<75;i++){
  const h=e.render('#dstu/lesson/'+i);
  assert.match(h,/Короткий маршрут/);
  assert.equal(count(h,'BASE-'+i+'-END'),1);
  assert.equal(count(h,'NOTE-'+i+'-END'),1);
  for(const j of range(3))assert.equal(count(h,'WORK-'+i+'-'+j+'-END'),1);
  for(const j of range(10))assert.equal(count(h,'MEANING-'+i+'-'+j+'-END'),1);
  for(const j of range(5))assert.ok(h.includes('QUESTION-'+i+'-'+j+'-END'));
  assert.ok(h.includes('#dstu/read/'+i+'/all'));
  assert.ok(!h.includes('PARAGRAPH-'));
  const group=groups.find(g=>g.includes(i));
  for(const j of group?.filter(j=>j!==i)||[])assert.ok(h.includes('#dstu/lesson/'+j));
  if(!group)assert.doesNotMatch(h,/class="drelated"/);
  const c=e.data.study.chapters.findIndex(([a,b])=>i>=a&&i<b);
  for(const j of range(6))assert.ok(h.includes('SCENARIO-'+c+'-'+j+'-END'));
  assert.ok(!h.includes('NOTE-'+((i+1)%75)+'-END'));
 }
 assert.equal(JSON.stringify(e.S),before);
 assert.equal(e.saves(),0);
});
test('all 75 exact all-text deep links retain each unique paragraph and code block; no content removed',()=>{
 const e=env(),before=JSON.stringify(e.S);
 for(let i=0;i<75;i++){
  const h=e.render('#dstu/read/'+i+'/all');
  for(const j of range(4)){
   assert.equal(count(h,'PARAGRAPH-'+i+'-'+j+'-END'),1);
   assert.equal(count(h,'CODE-'+i+'-'+j+'-END'),1);
   assert.ok(h.includes('#dstu/read/'+i+'/'+j));
  }
  assert.ok(h.includes('#dstu/lesson/'+i));
 }
 assert.equal(JSON.stringify(e.S),before);
 assert.equal(e.saves(),0);
 const h=e.render('#dstu/read/50/3');
 assert.match(h,/PARAGRAPH-50-3-END/);
 assert.doesNotMatch(h,/PARAGRAPH-50-0-END/);
 assert.equal(e.d.bookmarks[50],3);
 assert.equal(e.d.pages[50][3],true);
 assert.equal(e.saves(),1);
});
test('stable practice route, quiz ids and old saved fields are unchanged; overview keeps 2027 caution',()=>{
 const e=env(),h=e.render('#dstu/lesson/0/practice');
 assert.ok(h.includes('QUESTION-0-4-END'));
 e.click('quiz');
 assert.equal(e.location.hash,'#dstu/run');
 const q=e.d.run.q.map(([id])=>id);
 assert.equal(q.length,20);
 for(const id of range(10))assert.ok(q.includes(id));
 for(const id of range(5).map(j=>1000+j))assert.ok(q.includes(id));
 assert.equal(q.filter(id=>id>=750&&id<800).length,5);
 assert.equal(new Set(q).size,q.length);
 assert.equal(e.d.best['4'],90);
 assert.equal(e.d.known['3'],true);
 assert.equal(e.d.solved['23'],true);
 assert.equal(e.d.bookmarks['10'],2);
 assert.match(e.render('#dstu/run'),/Тест по теме/);
 assert.match(e.render('#dstu'),/ещё не опубликованы/);
 assert.match(e.render('#dstu/topics'),/Программа · 1 \/ 75/);
});
test('old cached bundle still opens lesson and reader fallback without dropping saved state',()=>{
 const b=bank();delete b.textbook;delete b.study;
 const e=env(b),before=JSON.stringify(e.S);
 assert.match(e.render('#dstu/lesson/10'),/Открыта базовая копия/);
 assert.match(e.render('#dstu/read/10/all'),/нет полного учебника/);
 assert.equal(JSON.stringify(e.S),before);
 assert.equal(e.saves(),0);
});
test('first read-only overview, lesson and lab list never initialize live DGTU progress or block later writers',()=>{
 const e=env(bank(),{empty:true}),before=e.S.meta;
 for(const route of ['#dstu','#dstu/lesson/0','#dstu/labs','#dstu/topics','#dstu/tests','#dstu/read/0/all']){
  assert.ok(e.render(route).length>0);assert.equal(e.S.meta,before);assert.equal(Object.hasOwn(e.S.meta,'dstu27'),false);assert.equal(e.saves(),0)
 }
 e.render('#dstu/lesson/0');e.click('read');assert.equal(e.S.meta.dstu27.read[0],true);assert.equal(e.saves(),1)
});
test('failed or stale DGTU save restores exact prior live progress and never navigates or falsely reports success',()=>{
 for(const mode of ['false','throw','locked','stale']){
  const e=env(bank(),{mode:mode==='stale'?'ok':mode,fresh:mode!=='stale'}),before=e.S.meta,raw=JSON.stringify(e.S);
  e.render('#dstu/lesson/0');e.click('quiz');
  assert.equal(e.S.meta,before);assert.equal(JSON.stringify(e.S),raw);assert.equal(e.location.hash,'#dstu/lesson/0');assert.match(e.root.innerHTML,/Сохранение последнего действия не подтверждено/);
  assert.equal(e.saves(),mode==='false'||mode==='throw'?1:0);
  e.click('quiz');assert.equal(JSON.stringify(e.S),raw)
 }
});
test('failed automatic bookmark on explicit reader navigation leaves original state and shows failure instead of saved bookmark',()=>{
 const e=env(bank(),{empty:true,mode:'false'}),before=e.S.meta;
 const h=e.render('#dstu/read/50/3');
 assert.match(h,/Сохранение последнего действия не подтверждено/);assert.equal(e.S.meta,before);assert.equal(Object.hasOwn(e.S.meta,'dstu27'),false);assert.equal(e.saves(),1)
});
test('a successful detached DGTU commit supports consecutive actions without mutating earlier confirmed records',()=>{
 const e=env(bank(),{empty:true});e.render('#dstu/lesson/0');e.click('read');const first=e.S.meta.dstu27;assert.equal(first.read[0],true);
 e.click('read');assert.equal(e.S.meta.dstu27.read[0],false);assert.equal(first.read[0],true);assert.equal(e.saves(),2);
});
test('DGTU theory and ordinary recall remain without simulator navigation',()=>{
 const e=env(bank()),before=JSON.stringify(e.S);
 for(let i=0;i<75;i++){
  const h=e.render('#dstu/lesson/'+i);
  assert(!h.includes('href="#dstu/labs'),i);assert.match(h,/Карточки/);assert.match(h,/Закрепление/);assert.match(h,/Тест ·/);
 }
 assert(!e.render('#dstu').includes('href="#dstu/labs'));
 assert.equal(JSON.stringify(e.S),before);
});
