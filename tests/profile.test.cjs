const test=require('node:test');
const assert=require('node:assert/strict');
const {merge}=require('../assets/sync-core.js');
test('unrelated work drafts, previous courses and marks merge offline',()=>{
 const base={lessons:{1:{pass:true}},meta:{shift37:{level:1}}};
 const a=structuredClone(base),b=structuredClone(base);
 a.meta.work39={drafts:{0:'A'}};b.meta.work39={drafts:{1:'B'}};b.meta.learn38={done:{4:20260}};
 const r=merge(base,a,b);assert.equal(r.conflicts.length,0);
 assert.equal(r.value.meta.work39.drafts[1],'B');assert.equal(r.value.meta.work39.drafts[0],'A');
 assert.equal(r.value.lessons[1].pass,true);assert.equal(r.value.meta.learn38.done[4],20260);
});
test('editing the same draft concurrently reports a conflict',()=>{
 const d=t=>({meta:{work39:{drafts:{1:t}}}});const r=merge(d('base'),d('tablet'),d('desktop'));
 assert.deepEqual(r.conflicts,['meta.work39.drafts.1']);assert.equal(r.value.meta.work39.drafts[1],'tablet');
});
