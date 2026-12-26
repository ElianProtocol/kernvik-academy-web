const test=require('node:test');
const assert=require('node:assert/strict');
const M=require('../assets/workshift50.js');
function bank(){
 const draft=idx=>({id:'s'+idx,title:'Shift '+idx,brief:'Synthetic mixed shift',duration:90,events:Array.from({length:8},(_,i)=>({
  id:'c'+i,title:'Case '+i,description:'Synthetic',learning:'Synthetic lesson',domain:i%2?'soc':'sysadmin',arrival:i<2?0:i*3,sla:i===0?10:50,risk:i===0?5:i===1?1:3,impact:i===0?3:1,
  evidence:[{id:'e1',label:'Evidence 1',result:'Fact 1',minutes:1},{id:'e2',label:'Evidence 2',result:'Fact 2',minutes:1}],
  decisions:[{id:'good',label:'Correct',feedback:'Restored',reason:'Confirmed',minutes:2,outcome:i%2?'escalated':'resolved'},{id:'bad',label:'Wrong',feedback:'Mistake',reason:'Unsupported',minutes:2,outcome:'incorrect'},{id:'bad2',label:'Wrong 2',feedback:'Worse',reason:'Unsupported',minutes:3,outcome:'incorrect'}]}))});
 return {revision:1,name:'Training',shifts:[draft(0),draft(1)]};
}
const step=(d,s,sh,k,c=null,a=null)=>M.change(d,s,sh,k,c,a).state;
const solve=(d,s,sh,c)=>{
 s=step(d,s,sh,'take',c);s=step(d,s,sh,'evidence',c,'e1');s=step(d,s,sh,'evidence',c,'e2');return step(d,s,sh,'decision',c,'good');
};
test('scenario bank requires mixed shifts of 8+ cases and valid evidence/decisions',()=>{
 const d=bank();assert.equal(M.valid(d),true);assert.equal(M.valid({...d,shifts:[d.shifts[0]]}),false);
 const invalid=bank();invalid.shifts[0].events[0].decisions[1].outcome='resolved';assert.equal(M.valid(invalid),false);
});
test('virtual time persists, future events are inaccessible, and no completion before all events',()=>{
 const d=bank();let s=M.initial();s=step(d,s,'s0','start');assert.equal(s.shifts.s0.time,0);
 assert.equal(M.queue(d.shifts[0],s.shifts.s0).length,2);
 assert.equal(M.change(d,s,'s0','take','c7').changed,false);
 assert.equal(M.change(d,s,'s0','finish').changed,false);
 s=step(d,s,'s0','take','c0');s=step(d,s,'s0','evidence','c0','e1');
 assert.equal(s.shifts.s0.time,1);assert.equal(M.stateValid(d,JSON.parse(JSON.stringify(s))),true);
 const restored=JSON.parse(JSON.stringify(s));assert.equal(restored.shifts.s0.time,1);assert.equal(restored.shifts.s0.cases.c0.evidence.e1,1);
});
test('priority, missing evidence, incorrect choices and SLA lateness have recorded consequences',()=>{
 const d=bank();let s=step(d,M.initial(),'s0','start');
 assert.equal(M.queue(d.shifts[0],s.shifts.s0)[0].id,'c0');
 s=step(d,s,'s0','take','c1');assert.equal(s.shifts.s0.cases.c1.priorityMiss,true);
 let r=M.change(d,s,'s0','decision','c1','good');assert.equal(r.ok,false);s=r.state;assert.equal(s.shifts.s0.cases.c1.missingCount,1);
 s=step(d,s,'s0','evidence','c1','e1');s=step(d,s,'s0','evidence','c1','e2');
 r=M.change(d,s,'s0','decision','c1','bad');assert.equal(r.ok,false);s=r.state;
 assert.equal(M.shiftSummary(d.shifts[0],s.shifts.s0).wrong,1);s=step(d,s,'s0','decision','c1','good');
 const grade=M.caseGrade(d.shifts[0].events[1],s.shifts.s0.cases.c1);assert.equal(grade.score,70);
 s=step(d,s,'s0','wait');s=step(d,s,'s0','wait');
 s=solve(d,s,'s0','c0');assert.ok(M.caseGrade(d.shifts[0].events[0],s.shifts.s0.cases.c0).late>0);
});
test('both shifts can finish; stats are independent across shift and role; bank absence preserves state',()=>{
 const d=bank();M.init({workshift50:d});let s=M.initial();
 for(const sh of d.shifts){s=step(d,s,sh.id,'start');while(M.shiftSummary(sh,s.shifts[sh.id]).remaining){const q=M.queue(sh,s.shifts[sh.id]);if(!q.length)s=step(d,s,sh.id,'wait');else s=solve(d,s,sh.id,q[0].id)}s=step(d,s,sh.id,'finish')}
 const S={meta:{workshift50:s}},summary=M.stats(S);
 assert.equal(summary.completed,2);assert.equal(summary.resolved,16);assert.equal(summary.roles.soc.resolved,8);assert.equal(summary.roles.sa.resolved,8);
 assert.equal(M.stateValid(d,JSON.parse(JSON.stringify(s))),true);assert.equal(M.change(d,s,'s0','decision','c0','good').changed,false);
});
function mockDOM(){
 const nodes=[];
 function el(tag){return {tag,children:[],textContent:'',className:'',append(...x){for(const node of x){if(node?.parent){const old=node.parent.children;old.splice(old.indexOf(node),1)}node.parent=this;this.children.push(node)}},replaceChildren(){this.children=[]},setAttribute(){}}}
 global.document={createElement(tag){const n=el(tag);nodes.push(n);return n}};return {nodes,A:el('main')};
}
test('entry point uses existing save adapter, contains no automatic start, and leaves old module progress untouched',()=>{
 const d=bank(),{A,nodes}=mockDOM(),S={meta:{company49:{legacy:true},shift37:{done:3},notes:{one:'keep'}},lessons:{1:{pass:true}}};let saves=0;
 M.init({});M.render({A,S,save(){saves++}},'');assert.equal(saves,0);assert.equal(S.meta.workshift50,undefined);
 M.init({workshift50:d});M.render({A,S,save(){saves++}},'shift-s0');assert.equal(saves,0);
 const start=nodes.find(x=>x.tag==='button'&&x.textContent==='Начать виртуальную смену');assert.ok(start);start.onclick();assert.equal(saves,1);
 M.render({A,S,save(){saves++}},'case-s0--c0');const take=nodes.find(x=>x.tag==='button'&&x.textContent==='Взять в работу');assert.ok(take);take.onclick();assert.equal(saves,2);
 assert.equal(S.meta.workshift50.shifts.s0.cases.c0.takenAt,0);assert.equal(S.meta.company49.legacy,true);assert.equal(S.meta.shift37.done,3);assert.equal(S.lessons[1].pass,true);
 delete global.document;
});
test('oversized global progress blocks write without truncating existing records or changing simulator state',()=>{
 const d=bank(),{A,nodes}=mockDOM(),old='я'.repeat(475100),S={meta:{knownNotes:old,company49:{keep:true}},lessons:{1:{pass:true}}};let saves=0;
 M.init({workshift50:d});M.render({A,S,save(){saves++}},'shift-s0');
 nodes.find(x=>x.tag==='button'&&x.textContent==='Начать виртуальную смену').onclick();
 assert.equal(saves,0);assert.equal(S.meta.workshift50,undefined);assert.equal(S.meta.knownNotes,old);assert.equal(S.meta.company49.keep,true);
 assert.ok(nodes.some(n=>typeof n.textContent==='string'&&n.textContent.includes('лимиту хранения')));delete global.document;
});
test('unknown saved schema cannot be written or replaced from render or transition',()=>{
 const d=bank(),{A,nodes}=mockDOM(),old={revision:99,shifts:{saved:true}},S={meta:{workshift50:old,company49:{keep:true}}};let saves=0;
 M.init({workshift50:d});M.render({A,S,save(){saves++}},'shift-s0');
 assert.equal(saves,0);assert.equal(S.meta.workshift50,old);
 assert.equal(M.change(d,old,'s0','start').state,old);assert.ok(nodes.some(n=>n.textContent==='Сохранённая смена требует проверки'));delete global.document;
});
test('stale detached action, double click and a replaced model cannot overwrite the current state',()=>{
 const d=bank(),{A,nodes}=mockDOM(),S={meta:{}};let saves=0;
 M.init({workshift50:d});const ctx={A,S,save(){saves++}};
 M.render(ctx,'shift-s0');const start=nodes.find(x=>x.tag==='button'&&x.textContent==='Начать виртуальную смену');start.onclick();
 const reached=S.meta.workshift50;start.onclick();assert.equal(saves,1);assert.equal(S.meta.workshift50,reached);
 M.render(ctx,'case-s0--c0');const take=nodes.filter(x=>x.tag==='button'&&x.textContent==='Взять в работу').at(-1);M.stop();take.onclick();assert.equal(saves,1);
 M.render(ctx,'case-s0--c0');const take2=nodes.filter(x=>x.tag==='button'&&x.textContent==='Взять в работу').at(-1);
 const replacement=JSON.parse(JSON.stringify(reached));replacement.shifts.s1={time:0,cases:{},journal:[],finishedAt:null};S.meta.workshift50=replacement;take2.onclick();
 assert.equal(saves,1);assert.equal(S.meta.workshift50,replacement);assert.ok(S.meta.workshift50.shifts.s1);delete global.document;
});
test('explicit save(false) and non-writable save leave previous state and unrelated progress unchanged',()=>{
 const d=bank(),{A,nodes}=mockDOM(),S={meta:{other:{keep:true}}};let saves=0;
 M.init({workshift50:d});M.render({A,S,save(){saves++;return false}},'shift-s0');nodes.find(x=>x.tag==='button'&&x.textContent==='Начать виртуальную смену').onclick();
 assert.equal(saves,1);assert.equal(S.meta.workshift50,undefined);assert.equal(S.meta.other.keep,true);
 const initial=step(d,M.initial(),'s0','start');S.meta.workshift50=initial;
 global.KVProgress={writable:()=>false};M.render({A,S,save(){saves++}},'case-s0--c0');
 nodes.filter(x=>x.tag==='button'&&x.textContent==='Взять в работу').at(-1).onclick();
 assert.equal(S.meta.workshift50,initial);assert.equal(initial.shifts.s0.cases.c0,undefined);delete global.KVProgress;delete global.document;
});
test('impossible imported action/evidence/close times and overlapping cases are rejected',()=>{
 const d=bank(),clone=x=>JSON.parse(JSON.stringify(x));let s=step(d,M.initial(),'s0','start');s=solve(d,s,'s0','c0');s=solve(d,s,'s0','c1');
 const badEvidence=clone(s);badEvidence.shifts.s0.cases.c0.evidence.e1=0;assert.equal(M.stateValid(d,badEvidence),false);
 const badAttempt=clone(s);badAttempt.shifts.s0.cases.c0.attempts[0].time=2;badAttempt.shifts.s0.cases.c0.closedAt=2;assert.equal(M.stateValid(d,badAttempt),false);
 const badClose=clone(s);badClose.shifts.s0.cases.c0.closedAt=3;badClose.shifts.s0.cases.c0.attempts[0].time=3;assert.equal(M.stateValid(d,badClose),false);
 const overlapping=clone(s),c=overlapping.shifts.s0.cases.c1;c.takenAt=0;c.evidence={e1:1,e2:2};c.attempts[0].time=4;c.closedAt=4;assert.equal(M.stateValid(d,overlapping),false);
 for(let i=2;i<8;i++){const sh=d.shifts[0];while(sh.events[i].arrival>s.shifts.s0.time)s=step(d,s,'s0','wait');s=solve(d,s,'s0','c'+i)}
 s=step(d,s,'s0','finish');assert.equal(M.stateValid(d,s),true);const badFinish=clone(s);badFinish.shifts.s0.finishedAt--;assert.equal(M.stateValid(d,badFinish),false);
});
test('stats distinguishes missing bank, initial state and invalid saved state',()=>{
 const d=bank();M.init({});assert.equal(M.stats({}).available,false);assert.equal(M.stats({}).stateValid,false);
 M.init({workshift50:d});assert.equal(M.stats({}).available,true);assert.equal(M.stats({}).stateValid,true);
 const old={revision:99,shifts:{}};assert.equal(M.stats({meta:{workshift50:old}}).stateValid,false);
});
test('progress journal stores references, not private-style scenario labels or feedback',()=>{
 const d=bank();let s=step(d,M.initial(),'s0','start');s=step(d,s,'s0','take','c0');s=step(d,s,'s0','evidence','c0','e1');s=step(d,s,'s0','evidence','c0','e2');s=step(d,s,'s0','decision','c0','bad');s=step(d,s,'s0','decision','c0','good');
 const raw=JSON.stringify(s);assert.ok(raw.includes('"caseId":"c0"'));for(const privateText of ['Case 0','Evidence 1','Fact 1','Restored','Confirmed','Unsupported'])assert.ok(!raw.includes(privateText));
});
test('freshFor rejects a stale full progress snapshot before any mutation or save',()=>{
 const d=bank(),{A,nodes}=mockDOM(),S={meta:{unrelated:{keep:true}}};let saves=0,checks=0;
 global.KVProgress={freshFor(candidate){assert.equal(candidate,S);checks++;return false}};
 M.init({workshift50:d});M.render({A,S,save(){saves++}},'shift-s0');nodes.find(x=>x.tag==='button'&&x.textContent==='Начать виртуальную смену').onclick();
 assert.equal(checks,1);assert.equal(saves,0);assert.equal(S.meta.workshift50,undefined);assert.equal(S.meta.unrelated.keep,true);
 assert.ok(nodes.some(n=>typeof n.textContent==='string'&&n.textContent.includes('другой вкладке')));delete global.KVProgress;delete global.document;
});
