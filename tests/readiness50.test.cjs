const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=name=>fs.readFileSync(require.resolve('../assets/'+name),'utf8');
class Element{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.attrs={};this.style={};this.className='';this._text='';this.classList={add:n=>this.className+=' '+n}}
 set textContent(v){this._text=String(v);this.children=[]}
 get textContent(){return this._text+this.children.map(n=>n.textContent).join(' ')}
 append(...nodes){for(const n of nodes)this.children.push(n)}
 replaceChildren(...nodes){this._text='';this.children=[];this.append(...nodes)}
 setAttribute(k,v){this.attrs[k]=String(v)}
 getAttribute(k){return this.attrs[k]??null}
}
const el=t=>new Element(t),walk=(n,fn)=>[...(fn(n)?[n]:[]),...n.children.flatMap(x=>walk(x,fn))];
function context(){
 const window={},document={createElement:el,createElementNS:(_,t)=>el(t)},env={window,document};
 for(const n of ['knowledge49-core.js','exam49.js','readiness50.js'])vm.runInNewContext(source(n),env);
 return {window,core:window.KVKnowledge49Core,exam:window.KVExam49,api:window.KVReadiness50}
}
function mapping(core){
 const skills=[{id:'ip',title:'IP',group:'Сети',description:'Адрес',prerequisites:[]},{id:'mask',title:'Маски',group:'Сети',description:'Префиксы',prerequisites:['ip']},{id:'soc',title:'SOC',group:'ИБ',description:'Триаж',prerequisites:['ip']},{id:'linux',title:'Linux',group:'ОС',description:'Права',prerequisites:[]}];
 const lessons=Object.fromEntries(core.expected.map(k=>[k,['linux']]));lessons.s0=['ip','mask'];lessons.s1=['ip'];lessons.i1=['ip','mask'];lessons.i2=['ip','soc'];return {revision:1,skills,lessons}
}
function examBank(){
 const roles={};for(const role of ['soc','sa']){
  const domains=Array.from({length:6},(_,i)=>({id:'group-'+String.fromCharCode(97+i),title:'Тема '+(i+1),review:role==='soc'?'lesson/'+(i+1):'sysadmin/lesson-'+i}));
  const questions=Array.from({length:30},(_,i)=>({id:role+'-'+String(i+1).padStart(2,'0'),domain:domains[Math.floor(i/5)].id,stem:'Prompt '+i,context:'',options:['a','b','c','d'],choose:1,correct:[0],explanation:'Explanation',critical:i%5===0,review:domains[Math.floor(i/5)].review}));roles[role]={title:role,domains,questions}
 }
 return {revision:1,roles}
}
function savedAttempt(exam,bank,role,id,correct,submittedAt){
 const a=exam.makeAttempt(role,bank,()=>0,()=>id,()=>1);for(const q of a.ids)a.answers[q]=[correct?0:1];
 const r={...exam.scoreAttempt(a,bank),submittedAt};return {a,r}
}
test('role skills count once and distinguish same-course vs exclusively cross-course evidence',()=>{
 const {api,core}=context(),m=mapping(core),model=core.analyze(m,['s0']),soc=api.roleProfile(m,model,'soc'),sa=api.roleProfile(m,model,'sa');
 assert.equal(soc.total,4);assert.equal(soc.direct,0);assert.equal(soc.shared,2);assert.equal(soc.remaining,2);assert.equal(soc.covered,2);assert.equal(soc.percent,50);assert.equal(soc.lessons.direct,0);assert.equal(soc.lessons.shared,1);
 assert.equal(sa.total,3);assert.equal(sa.direct,2);assert.equal(sa.shared,0);assert.equal(sa.remaining,1);
 assert.equal(api.matchingLesson(m,model,soc,'soc'),'i2');assert.ok(soc.recommended.some(s=>s.id==='soc'));
 const both=api.roleProfile(m,core.analyze(m,['s0','i2']),'soc');assert.equal(both.direct,2);assert.equal(both.shared,1);assert.equal(both.direct+both.shared+both.remaining,both.total);
 assert.equal(api.roleProfile(m,model,'constructor'),null);
});
test('only latest submitted exam can display verified result; tampered or absent bank is unverified',()=>{
 const {api,exam}=context(),bank=examBank();assert.equal(exam.valid(bank),true);
 const pass=savedAttempt(exam,bank,'soc','aaaaaaaaaaaaaaaaaaaaaaaa',true,1),fail=savedAttempt(exam,bank,'soc','bbbbbbbbbbbbbbbbbbbbbbbb',false,2);
 const S={meta:{exam49:{version:1,attempts:{[pass.a.id]:pass.a,[fail.a.id]:fail.a},results:{[pass.a.id]:pass.r,[fail.a.id]:fail.r}}}};
 const verified=api.examSummary(S,'soc',bank,exam);assert.equal(verified.status,'verified');assert.equal(verified.id,fail.a.id);assert.equal(verified.pass,false);assert.equal(verified.percent,0);
 assert.equal(api.examSummary(S,'soc',null,exam).status,'unverified');
 S.meta.exam49.results[fail.a.id].pass=true;assert.equal(api.examSummary(S,'soc',bank,exam).status,'unverified');
 assert.equal(api.examSummary(S,'sa',bank,exam).status,'empty');
});
function stubNew(ctx){
 const valid=x=>x?.fixture===true;
 ctx.window.KVInterview50={valid,summary:()=>({revision:1,roles:{soc:{completed:2,total:12,attempted:3,score:75,checked:6,criteria:8},sa:{completed:0,total:12,attempted:0,score:null}}})};
 ctx.window.KVWorkshift50={valid,stats:()=>({completed:1,total:8,resolved:3,cases:32,score:72,inProgress:1,roles:{soc:{resolved:2,cases:16,score:80},sa:{resolved:1,cases:16,score:64}}})};
 ctx.window.KVPortfolio50={valid,summary:()=>({completed:2,started:3,total:10,byRole:{soc:{completed:1,started:2,total:4},sa:{completed:0,started:0,total:4},both:{completed:1,started:1,total:2}}})};
 const m={interview50:{fixture:true},workshift50:{fixture:true},portfolio50:{fixture:true}};return m
}
test('new evidence uses module contracts, handles missing and rejects impossible counts',()=>{
 const ctx=context(),m=stubNew(ctx),{api,window}=ctx;api.init(m);
 assert.equal(api.interviewSummary({},'soc').score,75);assert.equal(api.interviewSummary({},'sa').score,null);
 assert.equal(api.shiftSummary({},'soc').own.resolved,2);assert.equal(api.shiftSummary({},'soc').completed,1);
 assert.equal(api.portfolioSummary({},'soc').own.completed,1);assert.equal(api.portfolioSummary({},'soc').both.completed,1);
 window.KVInterview50.summary=()=>({roles:{soc:{completed:100,total:12,attempted:100,score:100}}});assert.equal(api.interviewSummary({},'soc'),null);
 window.KVPortfolio50.summary=()=>({available:true,stateValid:false,completed:0,started:0,total:10});assert.equal(api.portfolioSummary({},'soc'),null);
 api.init({});assert.equal(api.shiftSummary({},'soc'),null);assert.equal(api.portfolioSummary({},'soc'),null);
});
test('entry point renders skill coverage and separately labeled exam, interview, shift, portfolio without writes',()=>{
 const ctx=context(),{api,core,exam}=ctx,m={...stubNew(ctx),knowledge49:mapping(core),exam49:examBank(),sysadmin30:{lessons:Array.from({length:130},(_,i)=>({title:'Учебный урок '+i}))}};
 const a=savedAttempt(exam,m.exam49,'soc','aaaaaaaaaaaaaaaaaaaaaaaa',true,100),S={meta:{sysadmin:{0:{read:true,practice:true,q0:true,q1:true,q2:true}},exam49:{version:1,attempts:{[a.a.id]:a.a},results:{[a.a.id]:a.r}}},lessons:{}},C={lessons:Array.from({length:38},(_,i)=>({id:i+1,title:'ИБ урок '+(i+1)}))},A=el('main'),rootCtx={A,C,S,lessonDone:()=>false,save(){throw Error('must not save')}},before=JSON.stringify(S);
 api.init(m);api.render(rootCtx,'');
 assert.match(A.textContent,/SOC L1/);assert.match(A.textContent,/Junior SysAdmin/);assert.match(A.textContent,/Учебный профиль, а не прогноз трудоустройства/);
 const required=['#readiness50/soc','#readiness50/sa','#knowledge49','#repeat50','#exam49','#interview50','#workshift50','#portfolio50'];for(const href of required)assert.ok(walk(A,n=>n.tagName==='A'&&n.href===href).length,href);
 api.render(rootCtx,'soc');assert.match(A.textContent,/100% · учебный зачёт/);assert.match(A.textContent,/Самооценка по критериям/);assert.match(A.textContent,/Самостоятельный чек-лист/);assert.match(A.textContent,/2 \/ 16 заявок трека/);assert.match(A.textContent,/Только через другой курс/);assert.ok(walk(A,n=>n.tagName==='A'&&n.href==='#lesson/2').length);
 assert.equal(JSON.stringify(S),before);
 api.init({});api.render(rootCtx,'sa');assert.match(A.textContent,/Карта навыков недоступна/);assert.match(A.textContent,/Отдельные учебные доказательства/);assert.equal(JSON.stringify(S),before);
});

test('inconsistent submission timestamps or bank revisions are not verified',()=>{
 const {api,exam}=context(),bank=examBank(),x=savedAttempt(exam,bank,'soc','aaaaaaaaaaaaaaaaaaaaaaaa',true,1),S={meta:{exam49:{version:1,attempts:{[x.a.id]:x.a},results:{[x.a.id]:x.r}}}};
 x.a.startedAt=10;assert.equal(api.examSummary(S,'soc',bank,exam).status,'unverified');
 x.a.startedAt=1;x.r.revision=99;assert.equal(api.examSummary(S,'soc',bank,exam).status,'unverified');
 x.r.revision=1;x.r.submittedAt=Date.now()+172800000;assert.equal(api.examSummary(S,'soc',bank,exam).status,'unverified');
});
