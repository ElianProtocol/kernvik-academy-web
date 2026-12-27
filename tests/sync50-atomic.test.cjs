'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {merge}=require('../assets/sync-core');
const json=x=>JSON.parse(JSON.stringify(x));
const baseFor=(section,map,first={status:'draft',seq:0})=>({meta:{legacyPass:{soc:true},[section]:{revision:1,[map]:{r1:first}}},lessons:{1:{pass:true}}});
const clone=x=>JSON.parse(JSON.stringify(x));
test('disjoint stable 5.0 IDs merge independently without touching legacy data',()=>{
 for(const [section,map] of [['repeat50','items'],['portfolio50','projects'],['workshift50','shifts']]){
  const b=baseFor(section,map),l=clone(b),r=clone(b);
  l.meta[section][map].r2={status:'local',seq:1};
  r.meta[section][map].r3={status:'remote',seq:2};
  const m=merge(b,l,r);assert.deepEqual(m.conflicts,[]);assert.deepEqual(json(m.value.meta[section][map]),{r1:{status:'draft',seq:0},r2:{status:'local',seq:1},r3:{status:'remote',seq:2}});assert.equal(m.value.meta.legacyPass.soc,true);assert.equal(m.value.lessons[1].pass,true)
 }
});
test('simultaneous different field edits on same repeat schedule report one atomic record conflict',()=>{
 const b=baseFor('repeat50','items',{due:'2026-12-27',stage:1,reviews:1,rating:'good'}),l=clone(b),r=clone(b);
 l.meta.repeat50.items.r1.due='2026-12-30';l.meta.repeat50.items.r1.stage=2;
 r.meta.repeat50.items.r1.reviews=2;r.meta.repeat50.items.r1.rating='again';
 const m=merge(b,l,r);assert.deepEqual(m.conflicts,['meta.repeat50.items.r1']);assert.deepEqual(json(m.value.meta.repeat50.items.r1),l.meta.repeat50.items.r1)
});
test('portfolio report/finished flag and workshift clock/journal must not hybridize',()=>{
 for(const [section,map,old,left,right] of [
  ['portfolio50','projects',{finished:false,report:'draft'},{finished:false,report:'local edited'},{finished:true,report:'draft'}],
  ['workshift50','shifts',{time:0,cases:{},journal:[]},{time:12,cases:{},journal:[]},{time:0,cases:{},journal:[{at:0,mark:'remote'}]}]]){
  const b=baseFor(section,map,old),l=clone(b),r=clone(b);l.meta[section][map].r1=left;r.meta[section][map].r1=right;
  const m=merge(b,l,r);assert.deepEqual(m.conflicts,['meta.'+section+'.'+map+'.r1']);assert.deepEqual(json(m.value.meta[section][map].r1),left)
 }
});
test('identical edits, remote-only edits, and independent namespaces still merge without conflict',()=>{
 const b=baseFor('repeat50','items'),l=clone(b),r=clone(b);
 l.meta.repeat50.items.r1.seq=2;r.meta.repeat50.items.r1.seq=2;r.meta.portfolio50={revision:1,projects:{r3:{status:'done'}}};
 const m=merge(b,l,r);assert.deepEqual(m.conflicts,[]);assert.equal(m.value.meta.repeat50.items.r1.seq,2);assert.equal(m.value.meta.portfolio50.projects.r3.status,'done');
 const remote=merge(b,b,r);assert.deepEqual(remote.conflicts,[]);assert.equal(remote.value.meta.repeat50.items.r1.seq,2)
});
test('delete-vs-edit conflict does not resurrect or blend the divergent record',()=>{
 const b=baseFor('workshift50','shifts'),l=clone(b),r=clone(b);delete l.meta.workshift50.shifts.r1;r.meta.workshift50.shifts.r1.seq=5;
 const m=merge(b,l,r);assert.deepEqual(m.conflicts,['meta.workshift50.shifts.r1']);assert.equal(Object.hasOwn(m.value.meta.workshift50.shifts,'r1'),false);
});
test('interview records are atomic per role and question; disjoint question IDs merge',()=>{
 const b={meta:{interview50:{version:1,roles:{soc:{'soc-01':{mode:'oral',revealed:false,reviewed:false,marks:{}}},sa:{}}}}};const l=clone(b),r=clone(b);
 l.meta.interview50.roles.soc['soc-01'].revealed=true;r.meta.interview50.roles.soc['soc-01'].marks={safe:true};l.meta.interview50.roles.soc['soc-02']={reviewed:true};r.meta.interview50.roles.sa['sa-01']={reviewed:true};
 const m=merge(b,l,r);assert.deepEqual(m.conflicts,['meta.interview50.roles.soc.soc-01']);assert.deepEqual(json(m.value.meta.interview50.roles.soc['soc-01']),l.meta.interview50.roles.soc['soc-01']);assert(m.value.meta.interview50.roles.soc['soc-02'].reviewed);assert(m.value.meta.interview50.roles.sa['sa-01'].reviewed)
});
test('same new interview item collision does not create a combined attempt',()=>{
 const b={meta:{}},l={meta:{interview50:{version:1,roles:{soc:{'soc-01':{revealed:true}}}}}},r={meta:{interview50:{version:1,roles:{soc:{'soc-01':{reviewed:true}}}}}};
 const m=merge(b,l,r);assert.deepEqual(m.conflicts,['meta.interview50.roles.soc.soc-01']);assert.deepEqual(json(m.value.meta.interview50.roles.soc['soc-01']),{revealed:true})
});
test('5.1 SOC practice merges separate labs but never combines same-lab answer arrays from tabs',()=>{
 const b={meta:{socskills51:{revision:1,labs:{'ss51-01':{answers:[0,1],checkedAt:1}}}}},l=clone(b),r=clone(b);
 l.meta.socskills51.labs['ss51-01'].answers=[1,1];r.meta.socskills51.labs['ss51-01'].checkedAt=2;r.meta.socskills51.labs['ss51-02']={answers:[0],checkedAt:3};
 const m=merge(b,l,r);assert.deepEqual(m.conflicts,['meta.socskills51.labs.ss51-01']);assert.deepEqual(json(m.value.meta.socskills51.labs['ss51-01']),l.meta.socskills51.labs['ss51-01']);assert(m.value.meta.socskills51.labs['ss51-02'])
});
test('5.4 structured transfer attempts merge disjoint lab IDs and conflict atomically on same lab',()=>{
 const b={meta:{socskills51:{revision:1,labs:{'ss51-01':{answers:[0,1],checkedAt:1}}},socskills54:{revision:1,labs:{'ss51-01':{variant:0,checked:1,total:2,checkedAt:10}}}}};
 const l=clone(b),r=clone(b);l.meta.socskills54.labs['ss51-01']={variant:1,checked:2,total:2,checkedAt:20};
 r.meta.socskills54.labs['ss51-01']={variant:0,checked:0,total:2,checkedAt:30};
 r.meta.socskills54.labs['ss51-02']={variant:1,checked:2,total:2,checkedAt:32};
 const out=merge(b,l,r);
 assert.deepEqual(out.conflicts,['meta.socskills54.labs.ss51-01']);
 assert.deepEqual(json(out.value.meta.socskills54.labs['ss51-01']),l.meta.socskills54.labs['ss51-01']);
 assert.deepEqual(json(out.value.meta.socskills54.labs['ss51-02']),r.meta.socskills54.labs['ss51-02']);
 assert.deepEqual(json(out.value.meta.socskills51),b.meta.socskills51);
 // A 5.3 tab without the new namespace does not discard an independently added record.
 const old={meta:{legacy:1}},late=clone(old);late.meta.socskills54={revision:1,labs:{'ss51-01':{variant:1,checked:1,total:2,checkedAt:40}}};
 const older=clone(old);older.meta.legacy=2;const merged=merge(old,older,late);
 assert.deepEqual(merged.conflicts,[]);assert.deepEqual(json(merged.value.meta.socskills54),late.meta.socskills54);
});

test('legacy lesson/exam/lab and career question records never hybridize grading state',()=>{for(const section of ['lessons','exams','labs']){const b={[section]:{1:{pass:false,score:1,attempts:1,date:'a'}}},l=clone(b),r=clone(b);l[section][1].score=2;r[section][1].pass=true;r[section][2]={pass:true};const out=merge(b,l,r);assert.deepEqual(out.conflicts,[section+'.1']);assert.deepEqual(json(out.value[section][1]),l[section][1]);assert.equal(out.value[section][2].pass,true)}const b={meta:{career32:{questions:{q:{known:false,seen:true}}}}},l=clone(b),r=clone(b);l.meta.career32.questions.q.known=true;r.meta.career32.questions.q.seen=false;assert.deepEqual(merge(b,l,r).conflicts,['meta.career32.questions.q'])});
