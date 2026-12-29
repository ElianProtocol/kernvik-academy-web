const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
class FakeElement{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.attributes={};this.textContent='';this.className='';this.classList={toggle:(name,on)=>{const a=new Set(this.className.split(' ').filter(Boolean));if(on)a.add(name);else a.delete(name);this.className=[...a].join(' ')}};this.dataset={};this.isConnected=true}
 append(child){child.parent=this;this.children.push(child);return child}
 prepend(child){child.parent=this;this.children.unshift(child)}
 after(child){const p=this.parent;child.parent=p;p.children.splice(p.children.indexOf(this)+1,0,child)}
 querySelector(selector){
  if(selector===':scope > h2,:scope > h1')return this.children.find(x=>['H1','H2'].includes(x.tagName));
  const find=x=>selector==='#en-body'?x.id==='en-body':selector==='[data-unit^=day]'?x.dataset?.unit?.startsWith('day'):selector.startsWith('.')?x.className?.split(' ').includes(selector.slice(1)):false;
  return all(this,find)[0]??null
 }
 replaceChildren(){this.children=[]}
 setAttribute(name,value){this.attributes[name]=String(value)}
 getAttribute(name){return this.attributes[name]??null}
 focus(){this.focused=true}
 add(opt){this.append(opt)}
}
const make=(tag)=>new FakeElement(tag),window={},location={hash:'#english'},observers=[];
class Observer{constructor(cb){this.cb=cb;observers.push(this)}observe(n,opts){this.node=n;this.opts=opts}disconnect(){this.node=null}}
vm.runInNewContext(fs.readFileSync(require.resolve('../assets/guide45.js'),'utf8').replace('return {valid,valid46,validSys46,sys46Count,show,make}','return {valid,valid46,validSys46,sys46Count,show,make,draw,extended,corePractice}'),{window,location,MutationObserver:Observer,document:{createElement:make},Option:function(text,value){this.textContent=text;this.value=value}});
const {draw,extended,show}=window.KV45;
const all=(n,fn)=>[...(fn(n)?[n]:[]),...(n.children??[]).flatMap(x=>all(x,fn))];
const attr=(n,k,v)=>all(n,x=>x.attributes?.[k]===v);
const cls=(n,k)=>all(n,x=>x.className?.split(' ').includes(k));
const fixture=()=>({subnet:true,parts:[['Цель','Теория']],visuals:[{title:'Путь',rows:[['Начало','Проверка'],['Результат','Ответ']],sequence:true}],cases:[['Пример 1','Объяснение 1'],['Пример 2','Объяснение 2']],tables:[['Термины',[['Термин','Определение']]]],cards:[['Что?','Ответ']],checks:[['Почему?','Ответ']],tasks:[['Задача','Решение']],mistakes:[['Ошибка','Как исправить']],shelves:[]});
test('diagrams and tables show by default; keyboard tab selection updates labels',()=>{
 const host=make('div');draw(host,fixture());
 const tabs=attr(host,'role','tab'),body=attr(host,'role','tabpanel')[0];
 assert.equal(tabs[0].getAttribute('aria-selected'),'true');
 assert.equal(body.getAttribute('aria-labelledby'),tabs[0].id);
 assert.equal(tabs[0].tabIndex,0);assert.equal(tabs[1].tabIndex,-1);
 assert.equal(cls(body,'sequence45')[0].children.length,2);
 assert.equal(all(body,n=>n.tagName==='CAPTION')[0].textContent,'Термины');
 tabs[0].onkeydown({key:'ArrowRight',preventDefault(){}});
 assert.equal(tabs[1].getAttribute('aria-selected'),'true');assert.equal(tabs[1].focused,true);
 assert.equal(tabs[0].tabIndex,-1);assert.equal(body.getAttribute('aria-labelledby'),tabs[1].id);
 assert.equal(cls(body,'slide45').length,1);
 const controls=cls(body,'slides45-controls')[0],counter=attr(body,'role','status')[0];
 assert.equal(counter.textContent,'Слайд 1 из 2');assert.equal(controls.children[0].disabled,true);
 controls.children[1].onclick();assert.equal(counter.textContent,'Слайд 2 из 2');
 assert.equal(controls.children[1].disabled,true);assert.equal(controls.children[0].focused,true);
 controls.children[0].onclick();assert.equal(counter.textContent,'Слайд 1 из 2');
 assert.equal(cls(body,'slides45').length,1);
 assert.equal(all(body,n=>n.tagName==='DETAILS').length,1);
 tabs[1].onkeydown({key:'End',preventDefault(){}});assert.equal(tabs.at(-1).getAttribute('aria-selected'),'true');
});
test('subnet aid distinguishes network and host bits without extra storage',()=>{
 const host=make('div');draw(host,fixture());
 const select=all(host,n=>n.tagName==='SELECT')[0];
 assert.equal(cls(host,'network45').length,4);assert.equal(cls(host,'host45').length,4);
 select.value='30';select.onchange();assert.equal(cls(host,'network45').length,6);
 assert.equal(cls(host,'host45').length,2);
 assert.match(attr(host,'role','status')[0].textContent,/Сеть .76/);
});
test('older private payload without added diagrams still renders',()=>{
 const host=make('div'),data=fixture();delete data.visuals;draw(host,data);
 assert.equal(attr(host,'role','tab').length,6);
 assert.equal(all(host,n=>n.tagName==='CAPTION').length,1);
});

test('optional private supplement is validated before rendering; legacy data unaffected',()=>{
 const extra={foundation:'Объяснение',flow:[['A','B'],['C','D']],walkthrough:[['Шаг 1','Пример'],['Шаг 2','Результат']],checkpoint:[['Что?','Так'],['Почему?','Потому']],misconception:['Ошибка','Исправление']};
 assert.equal(extended({theory46:{revision:1,lessons:{i1:extra}}},'i',1),extra);
 assert.equal(extended({theory46:{revision:1,lessons:{i1:{...extra,flow:[['A']]}}}},'i',1),null);
 assert.equal(extended({theory46:{revision:2,lessons:{i1:extra}}},'i',1),null);
 assert.equal(extended({theory46:{revision:1,lessons:{i1:extra}}},'s',1),null);
 const host=make('div');draw(host,{...fixture(),extra});
 assert.equal(cls(host,'foundation45').length,1);assert.equal(cls(host,'diagram45').length,2);
});
test('in-place legacy English day route refreshes guide without duplicate observers',()=>{
 const host=make('main'),root=make('div');root.id='en-body';host.append(root);
 const lessons={},mk=i=>['Тема '+i,'Пример '+i,'Вопрос','Ответ'];
 for(const [key,count,offset] of [['s',130,0],['i',38,1],['e',30,0],['g',24,0]])for(let i=offset;i<count+offset;i++)lessons[key+i]=mk(i);
 const en=i=>({title:'English '+i,quiz:['Вопрос','Ответ','Нет','Не так','Почему'],words:[['a','b']],phrases:[['I am','Я есть']],rule:['Правило','Объяснение'],say:'Скажи'});
 const m={theory45:{revision:1,lessons,subnet:['a','b','c'],tech:Array.from({length:20},()=>mk(0)),gaps:Object.fromEntries(Array.from({length:30},(_,i)=>[i,mk(i)])),translations:Array.from({length:24},()=>Array(10).fill('a')),related:Array.from({length:38},()=>[0,1,2]),neighbours:Array.from({length:130},()=>[0,1,2,3])},sysadmin30:{lessons:[]},beginner:{lessons:Array.from({length:30},(_,i)=>en(i))}};
 location.hash='#english';show({A:host,C:{}},m);assert.equal(observers.length,1);assert.equal(cls(root,'guide45').length,0);
 root.dataset.unit='day1';root.append(make('h2'));observers[0].cb();assert.equal(cls(root,'guide45').length,1);assert.ok(all(root,x=>x.textContent==='Тема 1').length);
 observers[0].cb();assert.equal(cls(root,'guide45').length,1);assert.equal(observers.length,1);
 root.replaceChildren();root.dataset.unit='day2';root.append(make('h2'));observers[0].cb();assert.equal(cls(root,'guide45').length,1);assert.ok(all(root,x=>x.textContent==='Тема 2').length);
 root.replaceChildren();delete root.dataset.unit;observers[0].cb();assert.equal(cls(root,'guide45').length,0);
});
test('all 38 stable IB IDs are required for new offline section status',()=>{const lesson={foundation:'explanation',flow:[['A','B'],['C','D']],walkthrough:[['1','first'],['2','second']],checkpoint:[['Q','A'],['R','B']],misconception:['mistake','correction']};const lessons=Object.fromEntries(Array.from({length:38},(_,k)=>['i'+(k+1),lesson]));assert.equal(window.KV45.valid46({revision:1,lessons}),true);delete lessons.i38;assert.equal(window.KV45.valid46({revision:1,lessons}),false);assert.equal(window.KV45.valid46(undefined),false)});
test('full sysadmin pack requires 130 stable IDs; earlier 20 remain usable',()=>{const lesson={foundation:'explanation',flow:[['A','B'],['C','D']],walkthrough:[['1','first'],['2','second']],checkpoint:[['Q','A'],['R','B']],misconception:['mistake','correction']};const ids=[1,2,3,5,6,7,8,9,10,14,20,21,22,23,26,27,28,32,33,85];const legacy=Object.fromEntries(ids.map(i=>['s'+i,lesson]));assert.equal(window.KV45.validSys46({revision:1,lessons:legacy}),false);assert.equal(window.KV45.sys46Count({revision:1,lessons:legacy}),20);assert.equal(extended({sysadmin46:{revision:1,lessons:legacy}},'s',20).foundation,'explanation');
 const lessons=Object.fromEntries(Array.from({length:130},(_,i)=>['s'+i,lesson]));assert.equal(window.KV45.validSys46({revision:1,lessons}),true);delete lessons.s32;assert.equal(window.KV45.validSys46({revision:1,lessons}),false);assert.equal(window.KV45.sys46Count({revision:1,lessons}),129);assert.equal(window.KV45.validSys46(undefined),false)});
test('practice isolates questions, requires an explicit reveal, keeps drafts per tab, and retries misses',()=>{
 const host=make('div'),data={...fixture(),topicTasks:[['Task A','Model A','Why A'],['Task B','Model B']],topicChecks:[['Check C','Model C']]};draw(host,data);
 const root=cls(host,'guide45')[0],panel=attr(host,'role','tabpanel')[0];
 const button=(label)=>all(panel,n=>n.tagName==='BUTTON'&&n.textContent===label)[0];
 cls(host,'recall47-start')[0].onclick();
 assert.ok(root.className.includes('practice-mode47'));
 assert.ok(all(panel,n=>n.textContent==='Task A').length);
 assert.equal(all(panel,n=>n.textContent==='Model A').length,0);
 assert.equal(button('Сравнить с образцом').disabled,true);
 const answer=all(panel,n=>n.tagName==='TEXTAREA')[0];answer.value='My answer';answer.oninput();
 assert.equal(button('Сравнить с образцом').disabled,false);
 attr(host,'role','tab')[0].onclick();
 attr(host,'role','tab').find(x=>x.textContent.startsWith('Практика по теме')).onclick();
 assert.equal(all(panel,n=>n.tagName==='TEXTAREA')[0].value,'My answer');
 button('Сравнить с образцом').onclick();
 assert.ok(all(panel,n=>n.textContent==='Model A').length);
 assert.equal(all(panel,n=>n.textContent==='Model B').length,0);
 button('Нужно повторить').onclick();
 assert.ok(all(panel,n=>n.textContent==='Task B').length);
 button('Ответил устно').onclick();button('Понял').onclick();
 assert.match(attr(panel,'role','status')[0].textContent,/понял 1 из 2, повторить 1/);
 button('Повторить сложные').onclick();
 assert.ok(all(panel,n=>n.textContent==='Task A').length);assert.equal(all(panel,n=>n.textContent==='Model A').length,0);
 attr(host,'role','tab').find(x=>x.textContent.startsWith('Самопроверка темы')).onclick();
 assert.ok(all(panel,n=>n.textContent==='Check C').length);assert.equal(all(panel,n=>n.textContent==='Model C').length,0);
});
test('private IB scenario overlay rejects malformed versions and never leaks other topic IDs',()=>{
 const {corePractice}=window.KV45,rows=[['Prompt A','Answer A'],['Prompt B','Answer B']];
 const data={corePractice47:{revision:1,lessons:{i1:rows,i2:[['Other question','Other answer'],['Other task','Other model']]}}};
 assert.equal(corePractice(data,'i',1),rows);
 assert.equal(corePractice(data,'s',1).length,0);
 assert.equal(corePractice({corePractice47:{revision:1,lessons:{i1:[['Prompt']]}}},'i',1).length,0);
 assert.equal(corePractice({corePractice47:{revision:2,lessons:{i1:rows}}},'i',1).length,0);
 assert.equal(corePractice({},'i',1).length,0)
});
test('added technical topic groups render without a legacy theory45.tech entry',()=>{
 const topics=Array.from({length:23},(_,t)=>['Topic '+t,Array.from({length:t===22?3:5},(_,g)=>[[['term '+t+'-'+g,'meaning '+t+'-'+g]],'line '+t+'-'+g,'translation '+t+'-'+g])]);
 const data=window.KV45.make({theory45:{lessons:{},tech:Array(20).fill(['a','b','c','d'])},sysadmin30:{lessons:[]},englishLab:{topics}},null,'t',62,()=>null,()=>[22,2]);
 assert.ok(data.parts.some(x=>x[0]==='Topic 22'&&x[1].includes('line 22-2')));
 assert.ok(data.topicTasks.some(x=>x[0].includes('line 22-2')));
 assert.ok(data.topicChecks.every(x=>x[0].includes('22-')));
 assert.equal(data.topicTasks.some(x=>x[0].includes('Topic 0')),false)
});
test('original technical English lessons receive their own current-topic practice',()=>{
 const l={intro:['Security English','Rule','Context','Sample'],words:[['term1','meaning1','statement1','translation1'],['term2','meaning2']],quiz:[['Question','Answer','Wrong','Other','Reason']]};
 const data=window.KV45.make({theory45:{lessons:{}},sysadmin30:{lessons:[]},english:[l]},null,'et',0,null);
 assert.ok(data.topicTasks.some(x=>x[0].includes('meaning1')));assert.ok(data.topicTasks.some(x=>x[0].includes('statement1')));
 assert.ok(data.topicChecks.some(x=>x[0].includes('term1')));assert.ok(data.topicChecks.some(x=>x[0]==='Question'));
 assert.ok(data.cases.some(x=>x[1]==='statement1 — translation1'))
});

test('5.1 guide keeps neighboring content as canonical lesson links, not duplicate exercise decks',()=>{
 const lessons=Array.from({length:130},(_,i)=>({title:'Admin '+i,practice:['Practice '+i,['Answer '+i],'Why '+i],terms:[['Term '+i,'Meaning '+i]],error:['Mistake '+i,'Fix '+i],independent:['Task '+i,'Result '+i],refs:[]}));
 const t={lessons:Object.fromEntries(lessons.map((_,i)=>['s'+i,['Theory '+i,'Example '+i,'Question '+i,'Response '+i]])),gaps:{},neighbours:Array.from({length:130},()=>[1,2,3,4])};
 const m={theory45:t,sysadmin30:{lessons,modules:[['','','unused'],['','',[0,1,2,3,4]]],labs:[null,{title:'Lab',case:'C',guide:['G'],steps:[['Q',['A'],'W']]}]},sysadmin:{lessons:[]}};
 // Modules contain arrays in the real pack; fixture mirrors that contract.
 m.sysadmin30.modules=[['','',[0,1,2,3,4]]];m.sysadmin30.labs=[{title:'Lab'}];
 const d=window.KV45.make(m,{lessons:[]},'s',0);
 assert.equal(d.relatedLinks.length,5);assert.ok(d.relatedLinks.some(x=>x.path==='sysadmin/lesson-1'));assert.ok(d.relatedLinks.some(x=>x.path==='sysadmin/lab-0'));
 assert.equal(d.tables.length,1);assert.equal(d.tables[0][0],'Admin 0');assert.ok(d.topicTasks.every(v=>!v[0].includes('Practice 1')));assert.ok(d.checks.every(v=>!v[0].includes('Question 2')));
 assert.equal(d.shelves.length,0);
});
test('theory-first guides replace duplicated technical practice with one native recall section',()=>{
 for(const type of ['i','s','d']){
  const host=make('div'),data={...fixture(),type,topicTasks:[['Task A','Model A'],['Task B','Model B']],topicChecks:[['Check','Answer'],['Task A','Model A']]};
  draw(host,data);
  const tabs=attr(host,'role','tab'),panel=attr(host,'role','tabpanel')[0];
  assert.equal(cls(host,'recall47-start').length,0);
  assert(!tabs.some(x=>/Практика по теме|Доп\. задания/.test(x.textContent)));
  const recall=tabs.filter(x=>x.textContent.startsWith('Самопроверка'));assert.equal(recall.length,1);recall[0].onclick();
  const prompts=all(panel,x=>x.tagName==='DETAILS');assert.equal(prompts.length,5);assert(prompts.every(d=>!d.open));
  assert.equal(all(panel,x=>x.tagName==='TEXTAREA'||x.tagName==='INPUT').length,0);
  assert.equal(all(panel,x=>x.textContent==='Model A').length,1);
 }
});
