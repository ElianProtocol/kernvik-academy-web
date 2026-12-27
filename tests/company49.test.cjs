const test=require('node:test');
const assert=require('node:assert/strict');
const M=require('../assets/company49.js');
function fixture(){
 const flags={base:'Base link',other:'Other setting'},initial={base:true,other:true},nodes=[],tickets=[];
 for(let i=0;i<8;i++){
  const flag='f'+i,n='n'+i,t='t'+i;
  flags[flag]='Flag '+i;initial[flag]=false;
  nodes.push({id:n,name:'Node '+i,platform:'Lab',description:'Synthetic',requires:i?['n'+(i-1)]:[],checks:[flag]});
  tickets.push({id:t,title:'Ticket '+i,role:'Operator',priority:'P2',request:'Synthetic',nodes:[n],requires:i?['t'+(i-1)]:[],checks:[flag],success:'Verified',
   evidence:[{id:'e1',label:'Evidence 1',result:'Result',explain:'Explanation'},{id:'e2',label:'Evidence 2',result:'Result',explain:'Explanation'}],
   actions:[{id:'fix',label:'Repair',changes:{[flag]:true},feedback:'Repaired'},{id:'bad',label:'Regress',changes:{f0:false},feedback:'Regressed'}]});
 }
 return {revision:1,name:'Synthetic',intro:'Synthetic',flags,initial,nodes,tickets};
}
const step=(d,s,t,k,v)=>M.transition(d,s,t,k,v).state;
function solve(d,s,i){
 const t='t'+i;s=step(d,s,t,'evidence','e1');s=step(d,s,t,'evidence','e2');
 s=step(d,s,t,'action','fix');return step(d,s,t,'verify');
}
test('validated connected model keeps dependent tickets locked until evidence+verification',()=>{
 const d=fixture();assert.equal(M.valid(d),true);let s=M.initial(d);
 assert.equal(M.status(d,s).tickets.t1.status,'locked');
 assert.equal(M.transition(d,s,'t1','action','fix').changed,false);
 s=step(d,s,'t0','action','fix');assert.equal(M.status(d,s).nodes.n0.status,'healthy');
 assert.equal(M.status(d,s).tickets.t1.status,'locked');
 assert.equal(M.transition(d,s,'t0','verify').ok,false);
 s=solve(d,s,0);assert.equal(M.status(d,s).tickets.t1.status,'open');
 for(let i=1;i<8;i++)s=solve(d,s,i);
 assert.equal(M.status(d,s).verified,8);assert.equal(M.status(d,s).healthy,8);
});
test('incorrect action propagates dependency regression; undo restores values but requires verification',()=>{
 const d=fixture();let s=M.initial(d);for(let i=0;i<8;i++)s=solve(d,s,i);
 const bad=M.transition(d,s,'t7','action','bad');assert.equal(bad.ok,true);s=bad.state;
 assert.equal(M.status(d,s).healthy,0);assert.equal(M.status(d,s).verified,0);
 assert.equal(M.status(d,s).tickets.t0.regression,true);assert.equal(Object.keys(s.everVerified).length,8);
 s=M.undo(d,s).state;assert.equal(M.status(d,s).healthy,8);assert.equal(M.status(d,s).verified,0);
 assert.equal(s.evidence.t0.e1,true);assert.ok(s.journal.some(e=>e.kind==='regression'));
});
test('checkpoint restores only simulation values/evidence/verified, retaining history and historical completion',()=>{
 const d=fixture();let s=solve(d,M.initial(d),0);s=M.checkpoint(d,s).state;
 s=solve(d,s,1);s=step(d,s,'t1','action','bad');
 const before=s.journal.length,restored=M.restore(d,s).state;
 assert.equal(restored.values.f0,true);assert.equal(restored.values.f1,false);assert.equal(M.status(d,restored).verified,1);
 assert.equal(restored.everVerified.t1,true);assert.equal(restored.journal.length,before+1);
 assert.equal(M.stateValid(d,JSON.parse(JSON.stringify(restored))),true);
});
test('conditional actions require evidence and a prior flag; invalid scenarios do not mutate state',()=>{
 const d=fixture();d.tickets[0].actions[0].requiresEvidence=true;d.tickets[0].actions[0].requires=['other'];
 let s=M.initial(d);assert.equal(M.transition(d,s,'t0','action','fix').changed,false);
 s=step(d,s,'t0','evidence','e1');s=step(d,s,'t0','evidence','e2');s.values.other=false;
 assert.equal(M.transition(d,s,'t0','action','fix').changed,false);
 const broken=fixture();broken.nodes[0].requires=['n7'];assert.equal(M.valid(broken),false);
 const old={revision:99};assert.equal(M.transition(d,old,'t0','evidence','e1').state,old);
});
function mockDOM(){
 const nodes=[];
 function el(tag){return {tag,children:[],textContent:'',className:'',append(...x){for(const node of x){if(node?.parent){const old=node.parent.children;old.splice(old.indexOf(node),1)}node.parent=this;this.children.push(node)}},replaceChildren(){this.children=[]},setAttribute(){}}}
 global.document={createElement(tag){const n=el(tag);nodes.push(n);return n}};global.KVProgress={writable:()=>true,freshFor:()=>true};return {nodes,A:el('main')};
}
test('render uses existing save adapter and preserves other progress without writing on open or missing media',()=>{
 const d=fixture(),{A,nodes}=mockDOM(),S={meta:{company31:{tickets:{legacy:true}},shift37:{done:3},notes:{one:'keep'}},lessons:{1:{pass:true}}};let saves=0;
 M.init({});M.render({A,S,save(){saves++;return true}},'');assert.equal(saves,0);assert.equal(S.meta.company49,undefined);
 M.init({infrastructure49:d});M.render({A,S,save(){saves++;return true}},'ticket-t0');assert.equal(saves,0);
 const b=nodes.find(x=>x.tag==='button'&&x.textContent==='Evidence 1');assert.ok(b);b.onclick();
 assert.equal(saves,1);assert.equal(S.meta.company49.evidence.t0.e1,true);
 assert.equal(S.meta.company31.tickets.legacy,true);assert.equal(S.meta.shift37.done,3);assert.equal(S.lessons[1].pass,true);
 delete global.document;delete global.KVProgress;
});
test('ticket work result snapshots current verification vs history and regression; no new state',()=>{
 const d=fixture();let s=solve(d,M.initial(d),0);const before=JSON.stringify(s);
 const result=M.ticketResult(d,s,'t0');assert.equal(result.currentVerified,true);assert.equal(result.everVerified,true);assert(result.observed.every(x=>x.collected));assert.equal(JSON.stringify(s),before);
 const report={symptom:'symptom',observed:'observation',changed:'change',postcheck:'postcheck',rollback:'remaining risk'};
 assert.match(M.workResultText(result,report),/Проверено в текущей модели/);assert.match(M.workResultText(result,report),/Самостоятельный отчёт/);assert.equal(M.workResultText(result,{...report,postcheck:''}),null);
 s=step(d,s,'t0','action','bad');const reg=M.ticketResult(d,s,'t0');assert.equal(reg.currentVerified,false);assert.equal(reg.everVerified,true);assert.match(M.workResultText(reg,report),/требуется повторная проверка/);
 assert.equal(M.ticketResult(d,{...s,revision:99},'t0'),null);
});
test('existing ticket route displays five local-only handoff fields, without progress writes',()=>{
 const d=fixture(),{A,nodes}=mockDOM(),S={meta:{company49:solve(d,M.initial(d),0)}};let saves=0;
 M.init({infrastructure49:d});M.render({A,S,save(){saves++;return true}},'ticket-t0');assert.equal(saves,0);
 assert.equal(nodes.filter(x=>x.tag==='textarea').length,5);const btn=nodes.find(x=>x.tag==='button'&&x.textContent.includes('отчёт TXT'));assert(btn);const before=JSON.stringify(S);for(const n of nodes.filter(x=>x.tag==='textarea'))n.value='';btn.onclick();assert.equal(JSON.stringify(S),before);assert.equal(saves,0);
 delete global.document;delete global.KVProgress;
});
test('read-only ticket evidence rejects incomplete imported predecessor confirmation',()=>{
 const d=fixture(),s=solve(d,solve(d,M.initial(d),0),1);delete s.evidence.t0.e1;
 assert(M.stateValid(d,s));const ev=M.ticketEvidence(d,s);
 assert.equal(ev.t0.currentVerified,false);assert.equal(ev.t1.currentVerified,false);assert.equal(ev.t1.reachable,false);
 assert.equal(M.ticketResult(d,s,'t1').currentVerified,false);assert.deepEqual(M.ticketResult(d,s,'t1').blocked,['Ticket 0']);
});
test('failed verification never leaves a false confirmed ticket; exact prior namespace and unrelated progress survive',()=>{
 const d=fixture();let prior=M.initial(d);prior=step(d,prior,'t0','evidence','e1');prior=step(d,prior,'t0','evidence','e2');prior=step(d,prior,'t0','action','fix');
 for(const failure of ['false','throw','locked','stale']){
  const {A,nodes}=mockDOM(),S={meta:{company49:prior,other:{keep:true}}};const oldMeta=S.meta,raw=JSON.stringify(S);let saves=0;
  if(failure==='locked')global.KVProgress.writable=()=>false;
  if(failure==='stale')global.KVProgress.freshFor=()=>false;
  M.init({infrastructure49:d});M.render({A,S,save(){saves++;if(failure==='throw')throw Error('quota');return false}},'ticket-t0');
  const button=nodes.find(x=>x.tag==='button'&&x.textContent==='Проверить и закрыть заявку');assert(button);button.onclick();
  assert.equal(S.meta,oldMeta);assert.equal(JSON.stringify(S),raw);assert.equal(M.status(d,S.meta.company49).verified,0);
  assert(nodes.some(x=>x.textContent.includes('Сохранение изменения не подтверждено')));
  assert.equal(saves,['false','throw'].includes(failure)?1:0);
  delete global.document;delete global.KVProgress;
 }
});
test('failed first write does not create a progress namespace, and detached stale controls cannot overwrite a newer verified view',()=>{
 const d=fixture(),{A,nodes}=mockDOM(),S={meta:{other:{keep:true}}},oldMeta=S.meta;let saves=0;
 M.init({infrastructure49:d});M.render({A,S,save(){saves++;return false}},'ticket-t0');
 const first=nodes.find(x=>x.tag==='button'&&x.textContent==='Evidence 1');first.onclick();assert.equal(S.meta,oldMeta);assert.equal(S.meta.company49,undefined);assert.equal(saves,1);
 M.render({A,S,save(){saves++;return true}},'ticket-t0');const fresh=nodes.filter(x=>x.tag==='button'&&x.textContent==='Evidence 1').at(-1);fresh.onclick();
 assert.equal(S.meta.company49.evidence.t0.e1,true);const saved=S.meta,priorCount=saves;first.onclick();assert.equal(S.meta,saved);assert.equal(saves,priorCount);
 delete global.document;delete global.KVProgress;
});
test('uncertain post-save freshness rolls back the live model; new evidence is not displayed as recorded',()=>{
 const d=fixture(),{A,nodes}=mockDOM(),S={meta:{other:true}},oldMeta=S.meta;let count=0;
 global.KVProgress.freshFor=()=>++count===1;
 M.init({infrastructure49:d});M.render({A,S,save(){return true}},'ticket-t0');
 nodes.find(x=>x.tag==='button'&&x.textContent==='Evidence 1').onclick();
 assert.equal(S.meta,oldMeta);assert.equal(S.meta.company49,undefined);assert(nodes.some(x=>x.textContent.includes('не подтверждено')));
 delete global.document;delete global.KVProgress;
});
