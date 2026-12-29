const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=n=>fs.readFileSync(require.resolve('../assets/'+n),'utf8');
const range=n=>Array.from({length:n},(_,i)=>i);
const day='2026-12-28',now=new Date(2026,11,28,12).getTime();
function env(){
 const window={KVProtected:true,KVPractice56:{evidence:ctx=>ctx.practice||{available:true,items:[]}},KVToday54:{calendarEntry:(S,day)=>({entry:S.calendar?.entries?.[day]}),preferences:()=>({role:'sa'})},KVDstu:{valid:b=>!!b},KVWork:{basicOK:b=>!!b?.lessons}};
 const context={window,URL,console};for(const n of ['knowledge49-core.js','repeat50.js','foundation51.js','exam49.js','campaign61.js'])vm.runInNewContext(src(n),{...context,document:{createElement(){throw Error('not UI test')}},location:{hash:''}});
 return window;
}
function stage(id,tier,ids,requires=[]){return {id,tier,title:id,objective:'Synthetic objective',lessons:ids,requires,checks:['One check','Another check'],practice:[{route:'homelab',title:'Lab',result:'Result'}],sources:['source-net']}}
function fixture(w){
 const lessons=Object.fromEntries(w.KVKnowledge49Core.expected.map(k=>[k,['linux']]));
 lessons.s0=['network'];lessons.i1=['network'];lessons.s1=['linux'];lessons.i2=['linux'];
 const skills=['linux','network'].map(id=>({id,title:id,group:'test',description:'Synthetic',prerequisites:[]}));
 const C={lessons:range(38).map(i=>({id:i+1,title:'IB '+(i+1)}))};
 const m={knowledge49:{revision:1,skills,lessons},sysadmin30:{lessons:range(130).map(i=>({title:'SA '+i}))},beginner:{lessons:range(30)},dstu27:{},foundation51:{revision:1,asOf:day,sources:[{id:'source-net',title:'Reference',scope:'Test',url:'https://learningnetwork.cisco.com/'}],roles:{sa:{title:'SysAdmin',stages:[stage('sa-first','must',['s0']),stage('sa-second','must',['s1'],['sa-first']),stage('sa-advanced','advanced',['s2']),stage('sa-extra','nice',['s3'])]},soc:{title:'SOC',stages:[stage('soc-first','must',['i1','i2']),stage('soc-advanced','advanced',['i3']),stage('soc-extra','nice',['i4'])]}}}};
 const S={lessons:{},meta:{sysadmin:{}},calendar:{entries:{}}};
 const ctx={C,S,lessonDone:l=>S.lessons[l.id]?.pass===true,save(){throw Error('Campaign must not save')}};
 return {C,m,S,ctx};
}
const completed=()=>({read:true,practice:true,q0:true,q1:true,q2:true});
const practice=(id,done,lesson='s0',type='historical-diagnosis')=>({id:'study:'+id,title:'Synthetic '+id,route:'study/case-'+id,done,lessons:[lesson],roles:['sa','soc'],type,reachable:true});
test('new campaign uses native direct completion and shared coverage without granting duplicate XP; pure on every read',()=>{
 const w=env(),{ctx,S,m}=fixture(w);S.meta.sysadmin[0]=completed();
 S.meta.sysadmin[1]={...completed(),q1:false};S.meta.english={};for(const i of range(8))S.meta.english['basic0_'+i]=1;
 S.meta.campus44={en:{0:true,30:true,382:true,383:true}};S.meta.dstu27={read:{0:true,1:true},best:{0:80,1:101}};
 const before=JSON.stringify(S),a=w.KVCampaign61.model(ctx,m,now),b=w.KVCampaign61.model(ctx,m,now);
 assert.equal(a.xp,40+20+16+25);assert.equal(a.xp,b.xp);assert.deepEqual([...a.sa],[0]);assert.equal(a.ib.length,0);
 assert.equal(a.paths.soc.rows[0].lessons[0].state,'shared');assert.equal(a.paths.soc.current.next.id,'i2');assert.equal(JSON.stringify(S),before);
});
test('linear missions prefer the earliest theory, then a linked reachable practice, then next stage',()=>{
 const w=env(),{ctx,S,m}=fixture(w);ctx.practice={available:true,items:[practice(1,false),practice(2,false,'s1')]};
 let a=w.KVCampaign61.model(ctx,m,now);assert.equal(a.paths.sa.current.next.id,'s0');
 S.meta.sysadmin[0]=completed();a=w.KVCampaign61.model(ctx,m,now);assert.equal(a.paths.sa.current.next.kind,'practice');assert.equal(a.paths.sa.current.next.id,'study:1');
 ctx.practice.items[0].done=true;a=w.KVCampaign61.model(ctx,m,now);assert.equal(a.paths.sa.current.next.id,'s1');assert.equal(a.xp,75);
 ctx.practice.items.push({...ctx.practice.items[0]});a=w.KVCampaign61.model(ctx,m,now);assert.equal(a.xp,75,'same practice ID cannot award twice');
});
test('incomplete older copy and malformed records do not fabricate results; future reviews and dates ignored',()=>{
 const w=env(),{ctx,S,m}=fixture(w);S.lessons[1]={pass:true,date:'2027-01-01'};S.meta.repeat50={revision:1,minutes:15,items:{'i1:q0':{due:'2027-01-04',last:'2027-01-01',stage:2,reviews:2,lapses:0,rating:'good'}}};
 ctx.practice={available:false,items:[]};
 const a=w.KVCampaign61.model(ctx,{},now);assert.equal(a.xp,40);assert.equal(a.spaced.length,0);assert.equal(a.activeDays,0);assert.equal(a.paths.sa,null);assert.equal(a.limited,true);assert.equal(a.lines.find(x=>x.id==='practice').count,null);
 const b=w.KVCampaign61.model(ctx,m,now);assert.equal(b.xp,40);
});
test('daily and weekly counts use unique days and explicit dated evidence; retries do not farm XP',()=>{
 const w=env(),{ctx,S,m}=fixture(w);S.lessons[1]={pass:true,date:day};S.calendar.entries[day]={minutes:20};
 S.meta.repeat50={revision:1,minutes:15,items:{'i1:q0':{due:'2027-01-04',last:day,stage:2,reviews:100,lapses:0,rating:'good'},'i1:q1':{due:'2026-12-29',last:day,stage:1,reviews:1,lapses:0,rating:'good'}}};
 const a=w.KVCampaign61.model(ctx,m,now);assert.equal(a.xp,48);assert.equal(a.activeDays,1);assert.equal(a.last.reviews,2);assert.equal(a.last.passes,1);assert.equal(a.weekMinutes,20);assert.equal(a.streak,1);
});
test('rank thresholds and max rank are stable; unknown data does not award badges',()=>{
 const w=env(),api=w.KVCampaign61;assert.equal(api.rankOf(249).remaining,1);assert.equal(api.rankOf(250).level,2);assert.equal(api.rankOf(18000).next,null);
 const {ctx,m}=fixture(w);ctx.practice={available:false};const a=api.model(ctx,m,now);assert.equal(a.badges.filter(b=>b.earned).length,0);assert.equal(a.badges.find(b=>b.id==='05').n,null);
});
test('both entrypoints retain historical campaign code; retired hash resolves to theory route without persistence',()=>{
 const html=fs.readFileSync(require.resolve('../index.html'),'utf8');assert.equal(html,fs.readFileSync(require.resolve('../watchlist.html'),'utf8'));assert(html.indexOf('assets/campaign61.js')<html.indexOf('assets/gate.js'));
 const window={};vm.runInNewContext(src('integrated.js'),{window,URL});const out=window.KVIntegrated.patchAcademy('const routes={home:renderHome,other:renderOther,}; const C=window.COURSE,A=1;');
 assert.match(out,/campaign61:id=>window\.KVCampaign61.render/);assert.equal(window.KVIntegrated.retiredRoute('#campaign61'),'path62');assert.equal(window.KVIntegrated.retiredRoute('#campaign61/awards'),'path62');assert.equal(window.KVIntegrated.retiredRoute('#path62'),null);assert.match(src('integrated.js'),/function render\(\)\{window\.KVIntegrated.normalizeStudyRoute\(\)/);
 assert.doesNotMatch(src('campaign61.js'),/localStorage|sessionStorage|indexedDB|fetch\(|\.save\(|setInterval\(/);
});
