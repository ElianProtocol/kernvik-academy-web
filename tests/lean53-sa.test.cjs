const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const work=fs.readFileSync(require.resolve('../assets/work.js'),'utf8');
const guide=fs.readFileSync(require.resolve('../assets/guide45.js'),'utf8');
class Element{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.attributes={};this.textContent='';this.className='';this.dataset={};this.open=false;this.classList={add:n=>this.className=[...new Set([...this.className.split(' ').filter(Boolean),n])].join(' ')}}
 set innerHTML(v){this.children=[];if(v.includes('id="en-body"')){const child=new Element('div');child.id='en-body';this.append(child)}}
 querySelector(selector){return selector==='#en-body'?all(this,n=>n.id==='en-body')[0]:null}
 append(x){this.children.push(x);return x}
 replaceChildren(){this.children=[]}
 setAttribute(k,v){this.attributes[k]=String(v)}
 removeAttribute(k){delete this.attributes[k]}
}
const all=(n,fn)=>[...(fn(n)?[n]:[]),...n.children.flatMap(x=>all(x,fn))];
const byText=(n,t)=>all(n,x=>x.textContent===t);
const find=(n,cls)=>all(n,x=>x.className.split(' ').includes(cls))[0];
const deepVisible=(n,t)=>n.textContent===t||n.children.some(x=>x.tagName==='DETAILS'&&!x.open?x.children[0]?.textContent===t:deepVisible(x,t));
const model=()=>{
 const basic=i=>({title:'Учебный '+i,goal:'Цель '+i,theory:['Старый текст '+i,'Старое пояснение '+i,'Старый пример '+i],practice:['Старое задание '+i,['old-answer'],'Старый отзыв'],quiz:Array.from({length:3},(_,j)=>['Вопрос '+j,'Верно '+j,'Нет '+j,'Ошибка '+j,'Пояснение '+j]),independent:['Старая практика '+i,'Старое решение']});
 const expanded=i=>({title:'Учебный '+i,intro:'Вводка '+i,terms:Array.from({length:5},(_,k)=>['Термин '+k,'Смысл '+k]),error:['Риск '+i,'Исправление '+i],practice:['Задание '+i,['new-answer'],'Отзыв'],independent:['Практика '+i,'Решение'],refs:['i1','d0']});
 const modules=[8,15,18,12,15,8,10,8,10,10,10,6].map((n,i,arr)=>['Модуль '+i,'Описание',Array.from({length:n},(_,k)=>arr.slice(0,i).reduce((a,b)=>a+b,0)+k)]);
 const entry=i=>({title:'Учебный '+i,foundation:'Основа '+i,flow:[['A','B'],['C','D']],walkthrough:[['1','Первый шаг'],['2','Второй шаг']],checkpoint:[['Q','A'],['R','B']],misconception:['Ошибка','Исправление']});
 const l={};for(const [p,n,a] of [['s',130,0],['i',38,1],['e',30,0],['g',24,0]])for(let i=a;i<a+n;i++)l[p+i]=['Ввод','Пример','Вопрос','Ответ'];
 const theory45={revision:1,lessons:l,subnet:['a','b','c'],tech:Array.from({length:20},()=>['a','b','c','d']),gaps:Object.fromEntries(Array.from({length:30},(_,i)=>[i,['a','b','c','d']])),translations:Array.from({length:24},()=>Array(10).fill('a')),related:Array.from({length:38},()=>[0,1,2]),neighbours:Array.from({length:130},()=>[0,1,2,3])};
 return {sysadmin:{revision:1,modules:Array.from({length:9},()=>['База','Описание']),lessons:Array.from({length:36},(_,i)=>basic(i))},sysadmin30:{revision:2,modules,lessons:Array.from({length:130},(_,i)=>expanded(i)),labs:Array.from({length:12},(_,i)=>({title:'Lab '+i,case:'Учебная ситуация',home:'Дома',guide:Array(6).fill('Шаг'),steps:Array.from({length:4},()=>['Проверка',['ok'],'Ответ'])}))},theory45,sysadmin46:{revision:1,lessons:{s0:entry(0),s36:entry(36)}},dstu27:{textbook:[{title:'Справочник ДГТУ',sections:[['Раздел',['Полный текст ДГТУ']]]}]}};
};
function harness(media,flags={}){
 const window={addEventListener(){},removeEventListener(){},scrollTo(){},COURSE:{lessons:[{id:1,title:'Справочник ИБ',sections:[{title:'Раздел',text:'Полный текст ИБ'}]}]}};
 const ctx={window,location:{hash:'#english/it0'},document:{createElement:t=>new Element(t)},localStorage:{getItem:k=>{assert.equal(k,'kv-cloud-session-v1');return '{"user":{"id":"fixture"}}'}}};
 vm.createContext(ctx);vm.runInContext(guide,ctx);if(flags.noGuide)delete window.KV45;
 vm.runInContext(work,ctx);
 window.KVWork.init(media);
 const A=new Element('main'),S={meta:{sysadmin:{0:{read:true,practice:true,q0:true,q1:true},36:{r0:true}},english:{'basic0_0':1}}};
 let saves=0;
 const render=i=>window.KVWork.sysadmin(A,S,()=>{saves++;return true},'lesson-'+i);
 return {window,A,S,render,saves:()=>saves};
}
test('real SA exported route uses compact reading only for the validated lesson; no progression writes',()=>{
 const h=harness(model()),before=JSON.stringify(h.S);
 h.render(0);const r=find(h.A,'sa-reading');
 assert.equal(r.children[0].textContent,'Основное');
 assert.ok(deepVisible(r,'Цель 0'));
 assert.equal(deepVisible(r,'Старый текст 0'),false);assert.equal(deepVisible(r,'Вводка 0'),false);
 const legacy=all(r,n=>n.tagName==='DETAILS'&&n.children[0]?.textContent==='Подробно')[0];
 assert.ok(legacy);legacy.open=true;
 assert.ok(deepVisible(r,'Старый текст 0'));assert.ok(deepVisible(r,'Старый пример 0'));
 assert.ok(deepVisible(r,'Вводка 0'));assert.ok(deepVisible(r,'Смысл 0'));
 assert.ok(byText(h.A,'Базовая проверка · 3 вопроса').length);
 assert.ok(byText(h.A,'Расширенная проверка · 15 вопросов').length);
 assert.ok(byText(h.A,'Старое задание 0').length);assert.ok(byText(h.A,'Задание 0').length);
 assert.equal(JSON.stringify(h.S),before);assert.equal(h.saves(),0);
 h.render(36);assert.equal(find(h.A,'sa-reading').children[0].textContent,'Основное');
 assert.ok(byText(h.A,'Проверка знаний · 15 вопросов').length);
 h.render(1);const fallback=find(h.A,'sa-reading');assert.equal(fallback.children[0].textContent,'Теория');assert.ok(deepVisible(fallback,'Старый текст 1'));
 assert.equal(JSON.stringify(h.S),before);assert.equal(h.saves(),0);
});
test('canonical offline links replace duplicate embedded chapters, fallback still renders every chapter',()=>{
 const h=harness(model());h.render(0);
 let r=find(h.A,'sa-reading');
 assert.ok(all(r,n=>n.tagName==='A'&&n.href==='#lesson/1').length);
 assert.ok(all(r,n=>n.tagName==='A'&&n.href==='#dstu/read/0/0').length);
 assert.equal(byText(r,'Полный текст ИБ').length,0);
 assert.equal(byText(r,'Полный текст ДГТУ').length,0);
 h.render(1);r=find(h.A,'sa-reading');
 assert.ok(byText(r,'Полный текст ИБ').length);assert.ok(byText(r,'Полный текст ДГТУ').length);
});
test('missing/invalid guide and old offline data never hide the original reading',()=>{
 for(const bad of ['missing','invalid','wrong-version','no-guide','old-cache']){
  const media=model();
  if(bad==='missing')delete media.sysadmin46;
  if(bad==='invalid')media.sysadmin46.lessons.s0.flow=[['A']];
  if(bad==='wrong-version')media.theory45.revision=2;
  if(bad==='old-cache')delete media.sysadmin30;
  const h=harness(media,{noGuide:bad==='no-guide'});h.render(0);
  const r=find(h.A,'sa-reading');assert.equal(r.children[0].textContent,'Теория',bad);
  assert.ok(deepVisible(r,'Старый текст 0'),bad);assert.equal(h.saves(),0,bad);
 }
});
test('theory and explicit grade write only their stable keys; retired marks remain unchanged',()=>{
 const h=harness(model());h.S.meta.sysadmin[0].practice30=true;
 const {practice,practice30}=h.S.meta.sysadmin[0];h.S.meta.sysLab30={0:{0:true}};h.S.meta.sysDrills30={subnets:5};h.render(0);
 assert.equal(all(h.A,n=>n.tagName==='FORM'||n.tagName==='INPUT').length,0);
 assert.equal(h.window.KVWork.sysStats(h.S).complete(0),false);
 byText(h.A,'Верно 2')[0].onclick();
 assert.equal(h.S.meta.sysadmin[0].q2,true);assert.equal(h.window.KVWork.sysStats(h.S).complete(0),true);
 assert.equal(h.S.meta.sysadmin[0].practice,practice);assert.equal(h.S.meta.sysadmin[0].practice30,practice30);
 assert.deepEqual(h.S.meta.sysLab30,{0:{0:true}});assert.deepEqual(h.S.meta.sysDrills30,{subnets:5});
 assert.equal(h.S.meta.english.basic0_0,1);assert.equal(h.saves(),1);
});
test('retired simulation no longer blocks legacy and expanded lesson completion and never writes marks',()=>{
 for(const old of [true,false]){
  const media=model();if(old)delete media.sysadmin30;
  const h=harness(media);h.S.meta.sysadmin[0]={read:true,q0:true,q1:true,q2:true};
  h.S.meta.sysadmin[36]={read:true,...Object.fromEntries(Array.from({length:15},(_,j)=>['q'+j,true]))};
  const before=JSON.stringify(h.S);
  assert(h.window.KVWork.sysStats(h.S).complete(0));
  if(!old){assert(h.window.KVWork.sysStats(h.S).complete(36));assert.equal(h.window.KVWork.sysStats(h.S).keys(36).length,16)}
  h.render(0);assert.ok(byText(h.A,'✓ Урок завершён. Прогресс сохранён.').length);
  assert.equal(all(h.A,n=>n.tagName==='FORM').length,0);assert.equal(JSON.stringify(h.S),before);assert.equal(h.saves(),0);
 }
});
test('all expanded and fallback routes exclude active simulators, keep worked examples, links and theory',()=>{
 const media=model(),retired=/#sysadmin\/(?:lab-|labs|drills|subnets|permissions)|#(?:career|company|homelab|train60|practice56)/;
 for(const old of [false,true]){
  const m=structuredClone(media);if(old)delete m.sysadmin30;const h=harness(m);
  const routes=['','map','labs','drills','subnets','permissions','lab-0',...Array.from({length:old?9:12},(_,i)=>(old?'module-':'track-')+i),...Array.from({length:old?36:130},(_,i)=>'lesson-'+i)];
  const before=JSON.stringify(h.S);
  for(const id of routes){
   h.window.KVWork.sysadmin(h.A,h.S,()=>assert.fail('read-only render'),id);
   assert.equal(all(h.A,n=>n.tagName==='FORM'||n.tagName==='INPUT').length,0,id);
   assert.equal(all(h.A,n=>n.tagName==='A'&&retired.test(n.href)).length,0,id);
   if(id.startsWith('lesson-')){assert.ok(find(h.A,'sa-reading'),id);assert.ok(byText(h.A,'Разобранные примеры').length,id);}
  }
  assert.equal(JSON.stringify(h.S),before);assert.equal(h.saves(),0);
 }
});

test('legacy IT English context and quiz remain visible; only duplicate grammar folds with validated A0',()=>{
 const media=model();
 media.english=Array.from({length:6},(_,i)=>({intro:['English '+i,'Grammar '+i,'Rule text '+i,'IT example '+i],words:Array.from({length:8},(_,j)=>['Word '+j,'Meaning '+j]),quiz:Array.from({length:3},(_,j)=>['Question '+j,'Answer '+j,'No '+j,'Wrong '+j,'Reason '+j])}));
 media.beginner={lessons:Array.from({length:30},(_,i)=>({title:'Day '+i,words:Array(4).fill(['a','b']),phrases:Array(3).fill(['a','b']),quiz:Array(5).fill('a'),rule:['Rule','Text'],say:'Say'})),audio:Array(236).fill('SUQz'+'A'.repeat(2001))};
 for(const fallback of [false,true]){
  const m=structuredClone(media);if(fallback)delete m.beginner;
  const h=harness(m),before=JSON.stringify(h.S);
  h.window.KVWork.english(h.A,h.S,()=>assert.fail('read-only view'));
  const r=h.A.querySelector('#en-body');assert.ok(deepVisible(r,'IT example 0'));
  assert.ok(byText(r,'Проверить правило · 0/3').length);assert.ok(byText(r,'Слова урока').length);
  assert.equal(deepVisible(r,'Rule text 0'),fallback);
  if(!fallback){const detail=all(r,n=>n.tagName==='DETAILS'&&n.children[0]?.textContent==='Подробно')[0];assert.ok(detail);detail.open=true;assert.ok(deepVisible(r,'Rule text 0'))}
  assert.equal(JSON.stringify(h.S),before);
 }
});
