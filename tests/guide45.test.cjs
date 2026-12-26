const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
class FakeElement{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.attributes={};this.textContent='';this.className='';this.dataset={};this.isConnected=true}
 append(child){child.parent=this;this.children.push(child);return child}
 prepend(child){child.parent=this;this.children.unshift(child)}
 after(child){const p=this.parent;child.parent=p;p.children.splice(p.children.indexOf(this)+1,0,child)}
 querySelector(selector){
  if(selector===':scope > h2,:scope > h1')return this.children.find(x=>['H1','H2'].includes(x.tagName));
  const find=x=>selector==='#en-body'?x.id==='en-body':selector==='[data-unit^=day]'?x.dataset?.unit?.startsWith('day'):selector==='.guide45'?x.className?.split(' ').includes('guide45'):false;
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
vm.runInNewContext(fs.readFileSync(require.resolve('../assets/guide45.js'),'utf8').replace('return {valid,valid46,validSys46,show,make}','return {valid,valid46,validSys46,show,make,draw,extended}'),{window,location,MutationObserver:Observer,document:{createElement:make},Option:function(text,value){this.textContent=text;this.value=value}});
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
test('sysadmin 4.6 extras use original s IDs and are optional for old course copies',()=>{const lesson={foundation:'explanation',flow:[['A','B'],['C','D']],walkthrough:[['1','first'],['2','second']],checkpoint:[['Q','A'],['R','B']],misconception:['mistake','correction']};const ids=[1,2,3,5,6,7,8,9,10,14,20,21,22,23,26,27,28,32,33,85];const lessons=Object.fromEntries(ids.map(i=>['s'+i,lesson]));assert.equal(window.KV45.validSys46({revision:1,lessons}),true);assert.equal(window.KV45.validSys46(undefined),false);assert.equal(extended({sysadmin46:{revision:1,lessons}},'s',4),null);assert.equal(extended({sysadmin46:{revision:1,lessons}},'s',20).foundation,'explanation');delete lessons.s32;assert.equal(window.KV45.validSys46({revision:1,lessons}),false)});
