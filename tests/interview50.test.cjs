'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const I=require('../assets/interview50.js');
function fixture(){const roles={};for(const role of ['soc','sa'])roles[role]={title:role,questions:Array.from({length:32},(_,i)=>({id:role+'-'+String(i+1).padStart(2,'0'),domain:'Domain '+(i%4),prompt:'Question '+role+' '+i,scenario:'Context '+i,hint:'PRIVATE HINT '+i,answer:'PRIVATE EXAMPLE '+i,criteria:['Criterion A','Criterion B','Criterion C'],explanation:'PRIVATE EXPLANATION '+i,lessons:['s0','i38']}))};return{revision:1,roles}}
const clone=x=>JSON.parse(JSON.stringify(x));
function started(mode='text',revealed=false,reviewed=false,marks=[]){return{mode,revealed,reviewed,marks}}
const field=records=>({version:1,roles:{soc:records||{},sa:{}}});
test('validates private bank and exact stable lesson routes; rejects malformed or duplicated data',()=>{
 const b=fixture();assert(I.valid(b));assert.equal(I.routeFor('s0'),'sysadmin/lesson-0');assert.equal(I.routeFor('s129'),'sysadmin/lesson-129');assert.equal(I.routeFor('i1'),'lesson/1');assert.equal(I.routeFor('i38'),'lesson/38');for(const id of ['s130','s01','i0','i39','javascript:boom','s-1'])assert.equal(I.routeFor(id),null);
 const malformed=clone(b);malformed.roles.soc.questions[0].lessons=['s130'];assert(!I.valid(malformed));malformed.roles.soc.questions[0]=clone(b.roles.soc.questions[0]);malformed.roles.soc.questions[1].prompt=malformed.roles.soc.questions[0].prompt;assert(!I.valid(malformed));assert(!I.valid({revision:2,roles:b.roles}));assert(!I.valid(null));
});
test('summary is read-only, empty score null, explicit reviewed zero and denominator for reviewed items only',()=>{
 I.init({interview50:fixture()});const S={meta:{legacy:{kept:true}}},before=clone(S);let q=I.summary(S);assert.deepEqual(S,before);assert.equal(q.total,64);assert.equal(q.completed,0);assert.equal(q.score,null);
 S.meta.interview50=field({'soc-01':started('text'), 'soc-02':started('oral',true,true,[0,1]),'soc-03':started('oral',true,true,[])});q=I.summary(S);assert.equal(q.attempted,3);assert.equal(q.completed,2);assert.equal(q.score,33);assert.equal(q.criteria,6);assert.equal(q.roles.sa.score,null);assert.equal(q.roles.soc.checked,2);assert.deepEqual(S.meta.legacy,before.meta.legacy);
});
test('malformed same revision or unknown question IDs are rejected, not cleaned or overwritten',()=>{
 I.init({interview50:fixture()});for(const broken of [field({'soc-01':started('oral',false,true,[0])}),field({'soc-01':started('text',true,true,[0,0])}),field({'soc-99':started()}),field({'soc-01':{...started(),answer:'should not be stored'}}),{version:2,roles:{soc:{},sa:{}}}]){const S={meta:{legacy:99,interview50:broken}},prev=clone(S);assert.equal(I.summary(S),null);assert.deepEqual(S,prev)}
 I.init({});assert.equal(I.summary({meta:{}}),null);
});
function harness({S={meta:{existing:{id:123}},legacy:'keep'},bank=fixture(),save=()=>true,writable=true,freshFor=()=>true}={}){
 class Node{
  constructor(tag='div'){this.tag=tag;this.children=[];this.dataset={};this.attributes={};this.value='';this.checked=false;this._text='';this.classes=new Set();this.classList={add:k=>this.classes.add(k),remove:k=>this.classes.delete(k)};}
  append(...nodes){this.children.push(...nodes)} replaceChildren(...nodes){this.children=[...nodes];this._text=''} setAttribute(k,v){this.attributes[k]=v}
  set textContent(v){this._text=String(v);this.children=[]}get textContent(){return [this._text,...this.children.map(n=>n.textContent)].join(' ')}
  set innerHTML(_){assert.fail('never set untrusted HTML')} // DOM text insertion only
 }
 const A=new Node(),window={document:{createElement:t=>new Node(t)},KVProgress:{writable:()=>writable,freshFor},TextEncoder};window.window=window;vm.runInNewContext(fs.readFileSync(require.resolve('../assets/interview50.js'),'utf8'),window);const api=window.KVInterview50;api.init({interview50:bank});let saves=0;const ctx={A,S,save:()=>{saves++;return save()},C:{},lessonDone:()=>false};
 const all=(n,fn,out=[])=>{if(fn(n))out.push(n);for(const c of n.children)all(c,fn,out);return out};const find=(fn)=>all(A,fn)[0];const btn=t=>{const b=find(n=>n.tag==='button'&&n.textContent.trim()===t);assert(b,'missing button '+t);return b};const click=t=>btn(t).onclick();return{A,S,ctx,api,find,all:fn=>all(A,fn),click,btn,saves:()=>saves,render:id=>api.render(ctx,id)};
}
test('entry point: answer and hint hidden before own attempt, then opt-in reveal and explicit checklist; no text is saved',()=>{
 const h=harness();h.render('soc-01');assert.match(h.A.textContent,/Question soc 0/);assert.doesNotMatch(h.A.textContent,/PRIVATE HINT|PRIVATE EXAMPLE|Criterion A/);assert(h.find(n=>n.tag==='textarea'));assert.equal(h.saves(),0);
 h.click('Я написал свой ответ');assert.equal(h.saves(),0);assert.match(h.A.textContent,/Напиши самостоятельный ответ/);
 const ta=h.find(n=>n.tag==='textarea');ta.value='X'.repeat(1801);h.click('Я написал свой ответ');assert.equal(h.saves(),0);
 ta.value='<img src=x onerror=alert(1)> мой собственный ответ';h.click('Я написал свой ответ');assert.equal(h.saves(),1);assert.match(h.A.textContent,/мой собственный ответ/);assert(!JSON.stringify(h.S).includes('мой собственный ответ'));assert(!JSON.stringify(h.S).includes('<img'));assert.equal(h.all(n=>n.tag==='img').length,0);assert.doesNotMatch(h.A.textContent,/PRIVATE HINT|PRIVATE EXAMPLE/);
 h.click('Показать подсказку');assert.match(h.A.textContent,/PRIVATE HINT 0/);assert.doesNotMatch(h.A.textContent,/PRIVATE EXAMPLE/);h.click('Открыть эталон и сверить ответ');assert.match(h.A.textContent,/PRIVATE EXAMPLE 0/);assert.equal(h.api.summary(h.S).completed,0);const checks=h.all(n=>n.tag==='input');checks[0].checked=true;checks[0].onchange();checks[2].checked=true;checks[2].onchange();assert.equal(h.api.summary(h.S).completed,0);
 h.click('Сохранить самооценку');const s=h.api.summary(h.S);assert.equal(s.completed,1);assert.equal(s.score,67);assert.equal(s.attempted,1);assert.equal(h.S.meta.existing.id,123);assert.equal(h.S.legacy,'keep');assert.deepEqual(clone(h.S.meta.interview50.roles.soc['soc-01']),started('text',true,true,[0,2]));assert(!JSON.stringify(h.S).includes('мой собственный ответ'));assert(h.find(n=>n.href==='#sysadmin/lesson-0'));assert(h.find(n=>n.href==='#lesson/38'));
 h.render('soc-01');assert.match(h.A.textContent,/Текст в прогрессе не хранится/);assert.doesNotMatch(h.A.textContent,/мой собственный ответ/);assert.equal(h.api.summary(h.S).score,67);
});
test('oral attempt has no audio and explicit zero selfassessment; retry does not remove previous mark before new save',()=>{
 const h=harness();h.render('sa-01');h.click('Я проговорил ответ вслух');assert.equal(h.api.summary(h.S).attempted,1);assert.match(h.A.textContent,/Аудио не записывалось/);h.click('Открыть эталон и сверить ответ');h.click('Сохранить самооценку');assert.equal(h.api.summary(h.S).completed,1);assert.equal(h.api.summary(h.S).score,0);
 const old=clone(h.S);h.click('Ответить заново без эталона');assert.doesNotMatch(h.A.textContent,/PRIVATE EXAMPLE/);assert.deepEqual(clone(h.S),old);h.click('Я проговорил ответ вслух');h.click('Открыть эталон и сверить ответ');assert.deepEqual(clone(h.S),old);const c=h.all(n=>n.tag==='input')[1];c.checked=true;c.onchange();h.click('Сохранить самооценку');assert.equal(h.api.summary(h.S).score,33);assert.equal(h.api.summary(h.S).completed,1);
});
test('oversize progress and failed save reject writes without changing legacy progress',()=>{
 const large={meta:{existing:{id:123}},note:'я'.repeat(480000)};const h=harness({S:large});h.render('sa-01');const prev=clone(large);h.click('Я проговорил ответ вслух');assert.match(h.A.textContent,/лимиту/);assert.equal(h.saves(),0);assert.deepEqual(clone(large),prev);
 const f=harness({save:()=>false});f.render('soc-01');const before=clone(f.S);f.click('Я проговорил ответ вслух');assert.equal(f.saves(),1);assert.match(f.A.textContent,/Не удалось подтвердить сохранение/);assert.deepEqual(clone(f.S),before);
 const throwing=harness({S:{meta:null,legacy:true},save:()=>{throw Error('storage')}});throwing.render('soc-01');const old=clone(throwing.S);throwing.click('Я проговорил ответ вслух');assert.deepEqual(clone(throwing.S),old);
});
test('entry point missing bank, broken state and invalid route remain usable and never write',()=>{
 const missing=harness({bank:null});missing.render('soc-01');assert.match(missing.A.textContent,/банк пока недоступен/);assert.equal(missing.saves(),0);
 const broken=harness({S:{meta:{interview50:field({'soc-99':started()}),unrelated:42}}});const prev=clone(broken.S);broken.render('soc-01');assert.match(broken.A.textContent,/Неизвестный или повреждённый формат/);assert.deepEqual(clone(broken.S),prev);assert.equal(broken.saves(),0);
 const h=harness();h.render('bad-999');assert.match(h.A.textContent,/Вопрос не найден/);h.render('');assert.match(h.A.textContent,/Технические собеседования/);h.render('soc');assert.match(h.A.textContent,/Question soc 0/);assert.equal(h.saves(),0);
});

test('stale cross-tab progress rejects before mutating and keeps transient answer visible',()=>{
 let checks=0;const h=harness({freshFor:S=>{checks++;assert.equal(S.legacy,'keep');return false}});h.render('soc-01');const prev=clone(h.S),draft=h.find(n=>n.tag==='textarea');draft.value='My transient draft';h.click('Я написал свой ответ');assert.equal(checks,1);assert.equal(h.saves(),0);assert.deepEqual(clone(h.S),prev);assert.equal(h.find(n=>n.tag==='textarea').value,'My transient draft');assert.match(h.A.textContent,/Другой экран изменил прогресс, скопируй открытый ответ перед обновлением/);
});
