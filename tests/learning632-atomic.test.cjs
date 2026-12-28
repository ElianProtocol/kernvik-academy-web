'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),test=require('node:test'),assert=require('node:assert/strict');
const load=n=>fs.readFileSync(require.resolve('../assets/'+n),'utf8');
function learning(fail=''){
 const window={KVProgress:{freshFor:()=>fail!=='stale',writable:()=>fail!=='locked'}};
 vm.runInNewContext(load('integrated.js'),{window,URL});
 return window.KVIntegrated
}
const data=()=>({lessons:{1:{pass:true,attempts:1}},exams:{},labs:{1:{checks:[0],done:false}},memory:{enrolled:{1:true},checks:{},cards:{}},activity:{},notes:{'lesson:1':'original report'}});
test('failed legacy lesson grades and lab writes roll back all touched state, keep prior results/notes, fail closed for stale owner',()=>{
 for(const why of ['stale','locked','false','undefined','throw']){
  const api=learning(why),S=data(),before=JSON.stringify(S),prior={...S};let mutations=0,saves=0;
  const ok=api.commitLegacyLearning632(S,['lessons','memory','activity'],()=>{
   mutations++;S.lessons[2]={pass:true};S.memory.enrolled[2]=true;S.activity.today=['lesson:2']
  },()=>{saves++;if(why==='throw')throw Error('quota');return why==='undefined'?undefined:false});
  assert.equal(ok,false,why);assert.equal(JSON.stringify(S),before,why);
  for(const k of Object.keys(prior))assert.equal(S[k],prior[k],k);
  assert.equal(saves,['stale','locked'].includes(why)?0:1);assert.equal(mutations,saves)
 }
 const S=data(),before=JSON.stringify(S);
 assert.equal(learning().commitLegacyLearning632(S,['labs','activity'],()=>{S.labs[1].done=true;S.activity.today=['lab:1']},()=>false),false);
 assert.equal(JSON.stringify(S),before)
});
test('successful legacy learning transaction commits only selected detached namespaces and does not change note objects',()=>{
 const api=learning(),S=data(),previous=S.lessons,notes=S.notes;let saves=0;
 const ok=api.commitLegacyLearning632(S,['lessons','memory','activity'],()=>{S.lessons[2]={pass:true};S.memory.enrolled[2]=true;S.activity.today=['lesson:2']},()=>{saves++;return true});
 assert.equal(ok,true);assert.equal(saves,1);assert.equal(previous[2],undefined);assert.equal(S.lessons[2].pass,true);assert.equal(S.lessons[1].attempts,1);assert.equal(S.notes,notes);
 assert.equal(api.commitLegacyLearning632(S,['notes'],()=>{},()=>true),false)
});
test('actual signed runtime patches quiz/lab all-or-nothing and preserves protected source', {skip:!process.env.KV_SIGNED_TEST_ROOT},()=>{
 const raw=fs.readFileSync(path.join(process.env.KV_SIGNED_TEST_ROOT,'private-audit47/scripts/academy-1.js'),'utf8'),api=learning();
 const out=api.patchAcademy(raw);new vm.Script(out);
 assert.match(out,/commitLegacyLearning632\(S,\[key,'memory','activity'\]/);
 assert.match(out,/submitted=ok;saveFailed=!ok;updateSide\(\);paint\(\);if\(ok\)/);
 assert.match(out,/commitLegacyLearning632\(S,\['labs','activity'\]/);
 assert.match(out,/Критерий не сохранён/);
 assert.throws(()=>api.patchLegacyLearning632(raw.replace('let answers={},submitted=false;','let answers={},submitted=true;')),/Несовместимый обработчик/);
 assert.equal(api.patchLegacyLearning632('function unrelated(){}'),'function unrelated(){}');
});
function examHarness(fail=''){
 const w={KVProgress:{writable:()=>fail!=='locked'},console};w.window=w;vm.runInNewContext(load('exam49.js'),w);
 const a={id:'a'.repeat(24),role:'sa',answers:{q:[1]}};
 const r={role:'sa',percent:100,earned:24,max:24,pass:true,domains:Array.from({length:6},()=>({title:'Synthetic topic',earned:4,max:4})),missed:[],critical:[]};
 const S={meta:{exam49:{version:1,attempts:{[a.id]:a},active:{sa:a.id},results:{other:{pass:true}}},other:{key:'keep'}}};
 let writes=0;const ctx={S,save:()=>{writes++;if(fail==='throw')throw Error('quota');return fail==='undefined'?undefined:fail!=='false'}};
 return {api:w.KVExam49,S,a,r,ctx,writes:()=>writes};
}
test('qualification submission never leaves a provisional result or removes active draft on unconfirmed save',()=>{
 for(const f of ['false','undefined','throw','locked']){
  const {api,S,a,r,ctx,writes}=examHarness(f),before=JSON.stringify(S);
  assert.equal(api.submitResult632(ctx,a,r),false,f);assert.equal(JSON.stringify(S),before,f);assert.equal(writes(),1);
  assert.equal(S.meta.exam49.active.sa,a.id);assert.equal(Object.hasOwn(S.meta.exam49.results,a.id),false);assert.equal(S.meta.exam49.attempts[a.id],a)
 }
});
test('qualification successful retry commits exactly once and preserves adjacent prior result',()=>{
 const {api,S,a,r,ctx}=examHarness('false');assert.equal(api.submitResult632(ctx,a,r),false);
 let saves=0;ctx.save=()=>{saves++;return true};
 assert.equal(api.submitResult632(ctx,a,r),true);assert.equal(saves,1);assert.equal(S.meta.exam49.results[a.id],r);assert.equal(S.meta.exam49.active.sa,undefined);
 assert.equal(S.meta.exam49.results.other.pass,true);assert.equal(S.meta.other.key,'keep');
 assert.equal(api.submitResult632(ctx,a,r),false);assert.equal(saves,1)
});
