'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const E=require('../assets/exam49.js');
function fixture(){
 const bank={revision:1,roles:{}};
 for(const role of ['soc','sa']){
  const domains=Array.from({length:6},(_,i)=>({id:'tag-'+String.fromCharCode(97+i),title:'Topic '+i,review:'study/base'}));
  const questions=Array.from({length:30},(_,i)=>({id:role+'-'+String(i+1).padStart(2,'0'),domain:domains[Math.floor(i/5)].id,stem:'Question '+i,context:'',options:['A','B','C','D'],correct:i%5===1?[1,2]:[0],choose:i%5===1?2:1,explanation:'Explanation '+i,critical:i===2,review:'study/base'}));
  bank.roles[role]={title:role,domains,questions}
 }return bank
}
const uid=()=> '0'.repeat(24);
function attempt(bank,role='soc'){return E.makeAttempt(role,bank,()=>0,uid,()=>10)}
test('schema and draw preserve four unique questions per domain and randomized option IDs',()=>{
 const b=fixture();assert(E.valid(b));for(const role of ['soc','sa']){const a=attempt(b,role);assert(E.validAttempt(a,b));assert.equal(a.ids.length,24);assert.equal(new Set(a.ids).size,24);for(const d of b.roles[role].domains){assert.equal(a.ids.filter(k=>b.roles[role].questions.find(q=>q.id===k).domain===d.id).length,4)}for(const order of Object.values(a.order))assert.deepEqual(order.slice().sort(),[0,1,2,3]);assert.equal(a.elapsedMs,0)}
});
test('old media without bank is rejected safely and malformed attempt cannot be scored',()=>{const b=fixture();assert(!E.valid(undefined));assert(!E.valid({revision:2,roles:b.roles}));const a=attempt(b);a.answers[a.ids[0]]=[0,0];assert(!E.validAttempt(a,b));assert.throws(()=>E.scoreAttempt(a,b));});
test('perfect result passes all domain and critical criteria; unanswered score is zero',()=>{
 const b=fixture(),a=attempt(b);let g=E.scoreAttempt(a,b);assert.equal(g.earned,0);assert.equal(g.pass,false);assert.equal(g.answered,0);
 for(const key of a.ids)a.answers[key]=b.roles.soc.questions.find(q=>q.id===key).correct.slice();
 g=E.scoreAttempt(a,b);assert.equal(g.earned,g.max);assert.equal(g.percent,100);assert.equal(g.answered,24);assert.equal(g.pass,true);assert.equal(g.critical.length,0);
});
test('choose-two partial credit and critical miss do not get a qualification pass',()=>{
 const b=fixture(),a=attempt(b);for(const key of a.ids)a.answers[key]=b.roles.soc.questions.find(q=>q.id===key).correct.slice();const q=b.roles.soc.questions.find(q=>a.ids.includes(q.id)&&q.choose===2);a.answers[q.id]=[q.correct[0],3];let g=E.scoreAttempt(a,b);assert.equal(g.byQuestion[q.id].earned,1);assert.equal(g.byQuestion[q.id].max,2);const critical=b.roles.soc.questions.find(q=>q.critical&&a.ids.includes(q.id));if(critical){a.answers[critical.id]=[];g=E.scoreAttempt(a,b);assert(g.critical.includes(critical.id));assert.equal(g.pass,false)}
});
test('weak topic prevents pass even when aggregate score is high',()=>{
 const b=fixture(),a=attempt(b);const weak=b.roles.soc.domains[5].id;for(const key of a.ids){const q=b.roles.soc.questions.find(q=>q.id===key);a.answers[key]=q.domain===weak?[]:q.correct.slice()}const g=E.scoreAttempt(a,b);assert(g.percent>=80);assert.equal(g.pass,false);assert.equal(g.domains.find(d=>d.id===weak).earned,0);
});
test('attempt serialized and restored retains options, answers, elapsed time and cursor',()=>{
 const b=fixture(),a=attempt(b);a.answers[a.ids[0]]=[0];a.cursor=4;a.elapsedMs=126500;const copy=JSON.parse(JSON.stringify(a));assert(E.validAttempt(copy,b));assert.deepEqual(copy,a);assert.deepEqual(E.scoreAttempt(copy,b),E.scoreAttempt(a,b));
});
test('UI hides answer key before explicit submission, pauses hidden time, and preserves unrelated progress',()=>{
 const vm=require('node:vm'),fs=require('node:fs'),crypto=require('node:crypto'),b=fixture();
 class Node{
  constructor(tag='div'){this.tagName=tag;this.children=[];this.dataset={};this.attributes={};this._text='';this.classes=new Set();this.classList={add:k=>this.classes.add(k),remove:k=>this.classes.delete(k),toggle:(k,v)=>v===undefined?(this.classes.has(k)?(this.classes.delete(k),false):(this.classes.add(k),true)):(v?this.classes.add(k):this.classes.delete(k),!!v)}}
  append(...nodes){this.children.push(...nodes)}
  replaceChildren(...nodes){this.children=[...nodes];this._text=''}
  setAttribute(k,v){this.attributes[k]=v}
  set textContent(v){this._text=String(v);this.children=[]}
  get textContent(){return this._text+this.children.map(n=>n.textContent).join(' ')}
 }
 const events=new Map(),add=(k,f)=>events.set(k,[...(events.get(k)||[]),f]),remove=(k,f)=>events.set(k,(events.get(k)||[]).filter(x=>x!==f)),dispatch=k=>(events.get(k)||[]).slice().forEach(f=>f());
 let now=0,saves=0;
 const document={hidden:false,createElement:t=>new Node(t),addEventListener:add,removeEventListener:remove};
 const w={document,crypto:crypto.webcrypto,performance:{now:()=>now},location:{hash:''},confirm:()=>true,setInterval:()=>1,clearInterval(){},addEventListener:add,removeEventListener:remove,KVProgress:{writable:()=>true}};w.window=w;
 vm.runInNewContext(fs.readFileSync(require.resolve('../assets/exam49.js'),'utf8'),w);
 const A=new Node(),S={meta:{legacyPass:{soc:true}},profile:{name:'Fixture'}},ctx={A,S,save:()=>{saves++;return true}};
 const find=(node,fn)=>fn(node)?node:node.children.map(n=>find(n,fn)).find(Boolean);
 const button=label=>find(A,n=>n.tagName==='button'&&n.textContent===label);
 w.KVExam49.init({exam49:b});w.KVExam49.render(ctx,'soc');button('Начать новую попытку').onclick();const a=Object.values(S.meta.exam49.attempts)[0];assert(a);
 w.KVExam49.render(ctx,'attempt-'+a.id);assert(!A.textContent.includes('Explanation'));assert(!A.textContent.includes('Верно:'));
 now=7000;find(A,n=>n.tagName==='button'&&n.dataset.answer!==undefined).onclick();assert.equal(a.elapsedMs,7000);
 document.hidden=true;dispatch('visibilitychange');now=17000;document.hidden=false;dispatch('visibilitychange');now=20000;button('Следующий →').onclick();assert.equal(a.elapsedMs,10000);
 assert(!A.textContent.includes('Explanation'));
 button('Сдать экзамен').onclick();assert(A.textContent.includes('Explanation'));assert(A.textContent.includes('Верно:'));assert(S.meta.exam49.results[a.id]);assert.equal(S.meta.legacyPass.soc,true);assert(saves>1);
 w.KVExam49.stop()
});
