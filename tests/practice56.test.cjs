const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=n=>fs.readFileSync(require.resolve('../assets/'+n),'utf8');
const readOnly=()=>{throw Error('unexpected write')};
const domainKeys=['dns','systemd','permissions','permissionsWindows','ad','backup'];
const sample=()=>({revision:1,domains:Object.fromEntries(domainKeys.map(k=>[k,[0,1].map(n=>['Fixture '+k+' '+n,['X','Y','Z'],n,'Fixture explanation'])]))});
function harness(){
 const window={KVCareer:{valid:c=>c?.fixture===true},KVHomelab:{valid:b=>b?.fixture===true},KVCDC:{valid:b=>b?.fixture===true,completed:(l,r)=>r.evidence?.length===3&&r.evidence.every(v=>l.evidence.includes(v))&&r.evidencePassed===true&&r.answers?.[0]==='incident'&&r.submitted===true&&r.reviewed===true},KVWorkshift50:{valid:b=>b?.fixture===true,stateValid:(b,s)=>s.bad!==true,caseGrade:()=>({score:75}),queue:(sh,r)=>sh.events.filter(l=>l.arrival<=r.time&&r.cases[l.id]?.closedAt==null)},KVWork:{saAnswerMatches:(input,answers)=>answers.includes(input)},localStorage:{setItem:readOnly},location:{hash:'#sysadmin/lesson-9'}};
 window.window=window;const ctxVM={window,URL};
 vm.runInNewContext(source('practice56.js'),ctxVM);
 const m={career32:{fixture:true,terminals:{linux:[['lin-06','Permissions'],['lin-08','Services'],['lin-99','Unmapped']]},networks:[['net-01','LAN']],siem:[{id:'log-01',title:'Failed logins',events:[['a'],['b'],['c']],evidence:['a','b','c']}]},homelab33:{fixture:true,labs:[{id:'lab-06',title:'Users',prereq:[]},{id:'lab-07',title:'ACL',prereq:['lab-06']}]},cdc34:{fixture:true,cases:[{id:'case-01',title:'Login',evidence:[0,1,2]}]},workshift50:{fixture:true,shifts:[{id:'morning',events:[{id:'unusual-login',title:'Login',domain:'soc',arrival:0},{id:'domain-dns',title:'DNS',domain:'sysadmin',arrival:20}]}]},sysadmin30:{lessons:Array.from({length:130},(_,i)=>({title:'Lesson '+i,terms:[['A','a'],['B','b'],['C','c']],practice:['Command',['id'],'feedback']}))}};
 m.practice56Challenges=sample();
 const S={meta:{}},ctx={S,C:{lessons:[]},save:readOnly};const api=window.KVPractice56;api.init(m);
 return {window,api,S,ctx,m}
}
const item=(v,id)=>v.items.find(x=>x.id===id);
test('exact routes and stable links; unknown IDs explicitly unresolved; no writes or inferred completion',()=>{
 const h=harness(),before=JSON.stringify(h.S),v=h.api.evidence(h.ctx);
 assert.equal(item(v,'terminal:lin-06').route,'career/terminal-linux-lin-06');
 assert.equal(item(v,'net:net-01').route,'career/net-01');
 assert.equal(item(v,'cdc:case-01').route,'cdc/case-01');
 assert.equal(item(v,'shift:morning:domain-dns').route,'workshift50/case-morning--domain-dns');
 assert.equal(item(v,'shift:morning:domain-dns').reachable,false);
 assert.equal(item(v,'homelab:lab-07').reachable,false);
 assert(v.unresolved.some(x=>x.id==='terminal:lin-99'));assert.equal(item(v,'terminal:lin-99').lessons.length,0);
 assert(v.items.every(x=>x.done===false));assert.equal(JSON.stringify(h.S),before);
});
test('existing completion evidence is distinct, completed tasks never selected and malformed state unknown',()=>{
 const h=harness();h.S.meta.career32={terminalDone:{'lin-06':true,'lin-08':'true'},networkDone:{'net-01':true},siem:{'log-01':{done:true,correlationExact52:true,triage:true,evidence:{a:true,b:true,c:true}}}};
 h.S.meta.homelab33={labs:{'lab-06':{steps:Object.fromEntries(Array.from({length:6},(_,i)=>[i,true])),quiz:{0:true,1:true},verified:true,evidence:'SECRET NOTE'}}};
 h.S.meta.cdc34={cases:{'case-01':{evidence:[0,1,2],evidencePassed:true,answers:{0:'incident'},submitted:true,reviewed:true,report:{facts:'SECRET REPORT'}}}};
 h.S.meta.workshift50={shifts:{morning:{time:20,cases:{'unusual-login':{closedAt:5}}}}};
 const before=JSON.stringify(h.S),v=h.api.evidence(h.ctx);
 assert.equal(item(v,'terminal:lin-06').done,true);assert.equal(item(v,'terminal:lin-08').done,null);
 assert.equal(item(v,'homelab:lab-06').type,'self-reported-homelab');assert.equal(item(v,'homelab:lab-06').done,true);assert.equal(item(v,'homelab:lab-07').reachable,true);
 assert.equal(item(v,'cdc:case-01').done,true);assert.equal(item(v,'shift:morning:unusual-login').score,75);
 assert(!JSON.stringify(v).includes('SECRET'));assert.equal(JSON.stringify(h.S),before);
 const next=h.api.next(h.ctx,'sa',{lessons:['s9']});assert.equal(next.id,'homelab:lab-07');assert.equal(next.done,false);
 assert.equal(h.api.next(h.ctx,'sa',{lessons:['s58']}),null);
 assert.equal(h.api.next(h.ctx,'sa',{lessons:['s85']}).id,'shift:morning:domain-dns');
 h.S.meta.workshift50.bad=true;assert.equal(h.api.next(h.ctx,'sa',{lessons:['s85']}),null);
});
test('SIEM historical done distinct from current evidence and wrong types fail closed',()=>{
 const h=harness();h.S.meta.career32={siem:{'log-01':{done:true,evidence:{a:true}}}};
 let v=h.api.evidence(h.ctx);assert.equal(item(v,'siem:log-01').done,true);assert.match(item(v,'siem:log-01').detail,/Исторический зачёт/);
 h.S.meta.career32='invalid';v=h.api.evidence(h.ctx);assert.equal(item(v,'terminal:lin-06').done,null);assert.equal(item(v,'siem:log-01').done,null);
});
test('two scenario variants for each core domain, deterministic and no new marks',()=>{
 const h=harness(),before=JSON.stringify(h.S);for(const id of ['s45','s58','s9','s15','s83','s22']){
  const q=h.api.challenges(id);assert.equal(q.length,2,id);for(const x of q){assert.equal(x.kind,'mc');assert.equal(x.options[x.correct],x.answer);assert(x.why);assert.equal(x.scenario,true)}
 }
 assert.equal(h.api.challenges('i1').length,0);assert.equal(h.api.challenges('s130').length,0);
 assert.equal(JSON.stringify(h.S),before);
});
test('model integration uses exact stage task evidence without auto-grading',()=>{
 const h=harness();vm.runInNewContext(source('mastery54.js'),{window:h.window,URL});const M=h.window.KVMastery54;M.init(h.m);
 h.S.meta.career32={terminalDone:{'lin-06':true}};
 const before=JSON.stringify(h.S),m=M.model(h.ctx);assert.equal(m.rows.s9.passed,false);assert.equal(m.rows.s9.relatedPracticeDone,1);assert(m.rows.s9.practices.some(x=>x.id==='terminal:lin-06'));
 const q=M.diagnostic(h.ctx,'s9');assert.equal(q.length,3);assert.equal(q[0].q,'Fixture permissions 0');assert.equal(q[1].q,'Fixture permissions 1');
 assert.equal(JSON.stringify(h.S),before);
});

test('strict private bank; older cache and malformed bank leave original diagnostic working',()=>{
 const h=harness();vm.runInNewContext(source('mastery54.js'),{window:h.window,URL});const M=h.window.KVMastery54;M.init(h.m);
 assert(h.api.validChallenges(h.m.practice56Challenges));
 for(const mutate of [b=>b.revision=2,b=>b.extra=42,b=>delete b.domains.ad,b=>b.domains.extra=[],b=>b.domains.dns.pop(),b=>b.domains.dns[0][2]=-1,b=>b.domains.dns[0][1]=['X','X','Y'],b=>b.domains.dns[0][0]='',b=>b.domains.dns[0][3]='x'.repeat(1001)]){
  const b=sample();mutate(b);h.m.practice56Challenges=b;assert.equal(h.api.validChallenges(b),false);assert.equal(h.api.challenges('s45').length,0);assert(M.diagnostic(h.ctx,'s9').length>=2);
 }
 delete h.m.practice56Challenges;assert.equal(h.api.challenges('s9').length,0);assert(M.diagnostic(h.ctx,'s9').length>=2);
});
test('actual private challenge bank validates without embedding private data', {skip:!process.env.KV_SIGNED_TEST_ROOT},()=>{
 const path=require('node:path'),h=harness(),root=process.env.KV_SIGNED_TEST_ROOT;
 h.m.practice56Challenges=JSON.parse(fs.readFileSync(path.join(root,'audit56-private/practice56Challenges.json'),'utf8'));
 assert(h.api.validChallenges(h.m.practice56Challenges));
 assert.equal(Object.values(h.m.practice56Challenges.domains).flat().length,12);
 for(const id of ['s45','s58','s9','s15','s83','s22']){const questions=h.api.challenges(id);assert.equal(questions.length,2);for(const q of questions)assert.equal(q.options[q.correct],q.answer)}
});
test('diagnosis evidence uses stored flags only, no false certainty for malformed records',()=>{
 const h=harness();h.window.KVSimulations={valid:b=>b?.fixture===true};h.m.simulations47={fixture:true,study:{faults:Array.from({length:100},(_,i)=>['Case '+i])}};h.S.meta.learn38={cases:{33:{pass:true},55:{pass:'true'}}};
 const before=JSON.stringify(h.S),v=h.api.evidence(h.ctx);assert.equal(v.items.filter(x=>x.type==='historical-diagnosis').length,100);assert.equal(item(v,'study:33').done,true);assert(item(v,'study:33').lessons.includes('i2'));assert.equal(item(v,'study:55').done,null);assert.equal(item(v,'study:59').route,'study/case-59');assert.equal(JSON.stringify(h.S),before);
});
test('actual private diagnosis and infrastructure banks, exact coverage and dependency/ever state', {skip:!process.env.KV_SIGNED_TEST_ROOT},()=>{
 const path=require('node:path'),h=harness(),root=process.env.KV_SIGNED_TEST_ROOT,load=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8'));
 for(const n of ['company49.js','private-simulations.js'])vm.runInNewContext(source(n),{window:h.window,URL});
 h.m.simulations47=load('audit52-root/after-simulations47.json');h.m.infrastructure49=load('audit51-root/after-infrastructure49.json');
 let v=h.api.evidence(h.ctx),d=h.m.infrastructure49,X=h.window.KVInfra49;
 assert.equal(v.items.filter(x=>x.type==='historical-diagnosis').length,100);assert.equal(v.items.filter(x=>x.type==='current-infrastructure').length,10);assert.equal(v.unresolved.filter(x=>/^(study|infra):/.test(x.id)).length,0);
 assert.equal(item(v,'infra:net-vlan').done,false);assert.equal(item(v,'infra:net-vlan').reachable,true);assert.equal(item(v,'infra:dns-name').reachable,false);
 const t=d.tickets[0];let st=X.initial(d);for(const e of t.evidence)st=X.transition(d,st,t.id,'evidence',e.id).state;
 for(const f of t.checks)st.values[f]=true;st=X.transition(d,st,t.id,'verify').state;
 assert.equal(st.everVerified[t.id],true);h.S.meta.company49=st;v=h.api.evidence(h.ctx);assert.equal(item(v,'infra:net-vlan').done,true);assert.equal(item(v,'infra:dns-name').reachable,true);
 st.values[t.checks[0]]=false;v=h.api.evidence(h.ctx);assert.equal(item(v,'infra:net-vlan').done,false);assert.equal(item(v,'infra:net-vlan').everVerified,true);assert.equal(item(v,'infra:dns-name').reachable,false);
 h.S.meta.company49={revision:99};assert.equal(item(h.api.evidence(h.ctx),'infra:net-vlan').done,null);
});
test('private gap bank validated independently and old cache retains original self-checks',()=>{
 const h=harness();vm.runInNewContext(source('mastery54.js'),{window:h.window,URL});const M=h.window.KVMastery54;M.init(h.m);
 const sampleGaps=()=>({revision:1,lessons:Object.fromEntries(['s69','s74','s114'].map((id,n)=>[id,['Fixture '+id,['X','Y','Z'],n,'Fixture explanation']]))});
 const before=JSON.stringify(h.S);
 assert.equal(h.api.challenges('s69').length,0);assert(M.diagnostic(h.ctx,'s69').length>=2);
 h.m.practice58Gaps=sampleGaps();assert(h.api.validGaps(h.m.practice58Gaps));
 for(const id of ['s69','s74','s114']){
  const q=h.api.challenges(id);assert.equal(q.length,1);assert.equal(q[0].options[q[0].correct],q[0].answer);assert.equal(q[0].scenario,true);assert.equal(M.diagnostic(h.ctx,id)[0].q,'Fixture '+id);
 }
 delete h.m.practice56Challenges;assert.equal(h.api.challenges('s69').length,1);assert.equal(h.api.challenges('s9').length,0);
 for(const mutate of [b=>b.revision=2,b=>delete b.lessons.s74,b=>b.lessons.extra=[],b=>b.lessons.s69[2]=3,b=>b.lessons.s74[1]=['X','X','Z'],b=>b.lessons.s114[3]='x'.repeat(1001)]){
  const b=sampleGaps();mutate(b);h.m.practice58Gaps=b;assert.equal(h.api.validGaps(b),false);assert.equal(h.api.challenges('s69').length,0);assert(M.diagnostic(h.ctx,'s69').length>=2)
 }
 assert.equal(JSON.stringify(h.S),before);assert(!h.api.evidence(h.ctx).items.some(x=>x.id.startsWith('gap:')));
});
test('actual private three gap questions match live lesson entry, no persisted evidence', {skip:!process.env.KV_SIGNED_TEST_ROOT},()=>{
 const path=require('node:path'),h=harness(),root=process.env.KV_SIGNED_TEST_ROOT,load=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8'));
 h.m.practice58Gaps=load('audit58-private/practice58Gaps.json');h.m.sysadmin30=load('audit52-root/after-sysadmin30.json');
 assert(h.api.validGaps(h.m.practice58Gaps));vm.runInNewContext(source('mastery54.js'),{window:h.window,URL});const M=h.window.KVMastery54;M.init(h.m);
 const before=JSON.stringify(h.S);
 for(const id of ['s69','s74','s114']){
  const [expected,opts,correct]=h.m.practice58Gaps.lessons[id];const q=h.api.challenges(id);assert.equal(q.length,1);assert.equal(q[0].q,expected);assert.equal(q[0].answer,opts[correct]);assert.equal(q[0].options[q[0].correct],opts[correct]);
  const ds=M.diagnostic(h.ctx,id);assert.equal(ds[0].q,expected);assert.equal(ds[0].options[ds[0].correct],opts[correct]);
 }
 assert.equal(JSON.stringify(h.S),before);
});
test('archived practice IDs and historical evidence remain available without simulator navigation',()=>{
 const h=harness();h.S.meta.career32={terminalDone:{'lin-06':true}};const before=JSON.stringify(h.S);
 const data=h.api.evidence(h.ctx),entry=item(data,'terminal:lin-06');
 assert.equal(entry.done,true);
 const env={window:{},URL};vm.runInNewContext(source('integrated.js'),env);
 assert.equal(env.window.KVIntegrated.retiredRoute('#'+entry.route),'path62');
 for(const route of ['lab/1','sysadmin/lab-3','studio/1','socskills51/ss51-01','workshift50/case-demo','study/case-1','train60/demo'])assert.ok(env.window.KVIntegrated.retiredRoute('#'+route),route);
 assert.equal(env.window.KVIntegrated.retiredRoute('#real60'),null);
 assert.equal(JSON.stringify(h.S),before);
});
