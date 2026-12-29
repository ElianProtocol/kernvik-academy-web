const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=name=>fs.readFileSync(require.resolve('../assets/'+name),'utf8');
function searchApi(){
 const window={};vm.runInNewContext(source('integrated.js').replace('window.KVIntegrated={','window.KVIntegrated={buildSearch56,rankSearch56,'),{window});return window.KVIntegrated
}
const idA='a'.repeat(32),idB='b'.repeat(32);
test('authenticated search indexes theory, videos, local tools and notes; never indexes simulator routes or grading keys',async()=>{
 const api=searchApi(),C={lessons:[{id:1,title:'IP networks',goal:'Learn networks',sections:[{title:'Base',text:'intro'}],quiz:[{q:'Hidden prompt',options:['Hidden answer']}]},{id:2,title:'Fallback lesson',sections:[{text:'available under old cache'}]}],labs:[{id:1,title:'Lab exercise',steps:['Run observation'],solution:'Hidden solution',checks:['Hidden grading key']}]};
 const m={theory45:{lessons:{i1:['Concept','Example','Hidden prompt','Hidden answer']}},theory46:{lessons:{i1:{foundation:'Expanded IP explanation',flow:[['Unique flow','Meaning']],walkthrough:[['Step','Walkthrough-only concept']],misconception:['Myth','Correction'],checkpoint:[['Hidden checkpoint','Hidden checkpoint answer']]}}},sysadmin30:{lessons:[{title:'System administration',intro:'Old concept',practice:['Prompt','Hidden answer'],independent:['Independent','Hidden key']}],labs:[]},sysadmin46:{lessons:{s0:{foundation:'Expanded DNS only',flow:[['Path','Check']],walkthrough:[['Step','Example']],misconception:['Myth','Correction'],checkpoint:[['Hidden checkpoint','Hidden answer']]}}},career32:{terminals:{linux:[['lin-06','Linux check','Task description','Hidden hint','Hidden grader']]},shifts:[],networks:[],siem:[]},company31:{tickets:[]},real60:{tools:[{id:'wireshark',title:'Unique packet inspection tool',why:'Visible PC practice'}]}};
 const mods={KV45:{hasReading53:(m,t,i)=>!(t==='i'&&i===2)},KV39:{index:add=>add('Моя первая работа','Guide','pro/jobs-2',['Guide body'])},KV37:{index:add=>add('Шпаргалки','Tip','shift/tip-3',['Tip body'])},KV44:{index:()=>{throw Error('Missing optional pack')}},KVCareer:{valid:()=>true},KVLearn60:{valid:()=>true},KVNotes:{catalog25:async()=>[{id:1,title:'Note',body:'Study note'}]}};
 const rows=await api.buildSearch56(C,m,mods,()=>[{id:idA,title:'Same title',track:'ib'},{id:idB,title:'Same title',track:'sysadmin'},{id:'invalid',title:'Bad video',track:'ib'}]);
 assert.equal(api.rankSearch56(rows,'Walkthrough-only concept')[0].path,'lesson/1');
 assert.equal(api.rankSearch56(rows,'Expanded DNS only')[0].path,'sysadmin/lesson-0');
 assert.equal(api.rankSearch56(rows,'Fallback lesson')[0].path,'lesson/2');
 assert.equal(api.rankSearch56(rows,'Hidden').length,0);
 assert.deepEqual(Array.from(api.rankSearch56(rows,'same title','Видео'),x=>[x.videoId,x.path]),[[idA,'watchlist'],[idB,'watchlist/sysadmin']]);
 for(const q of ['Linux check','Guide body','Tip body','Lab exercise','Уровни и награды','Визуальные тренажёры'])assert.equal(api.rankSearch56(rows,q).length,0,q);
 assert.equal(api.rankSearch56(rows,'Unique packet inspection tool')[0].path,'real60/wireshark');
 assert.ok(rows.some(x=>x.path==='real60'));assert.ok(rows.every(x=>!api.retiredRoute(x.path)));
 assert.equal(api.rankSearch56(rows,'Study note')[0].path,'notes/n1');
});
test('malformed optional pack or broken validator preserves unrelated and core results; precise title ranking',async()=>{
 const api=searchApi(),C={lessons:[{id:1,title:'DNS lookup',sections:[{text:'old material'}]},{id:2,title:'Network',sections:[{text:'DNS'}]}]};
 const m={sysadmin30:{lessons:[null,{title:'Valid chapter',intro:'fallback',practice:null}]},beginner:{lessons:{}},englishLab:{topics:[null,['Valid topic',[]]]}};
 const mods={KV45:{hasReading53:()=>{throw Error('bad overlay')}},KVNotes:{catalog25:async()=>{throw Error('missing notes')}},KVCDC:{valid:()=>{throw Error('bad CDC')}}};
 const rows=await api.buildSearch56(C,m,mods,()=>{throw Error('bad catalog')});
 assert.equal(api.rankSearch56(rows,'DNS')[0].path,'lesson/1');
 assert.ok(api.rankSearch56(rows,'Valid chapter').some(x=>x.path==='sysadmin/lesson-1'));
 assert.ok(api.rankSearch56(rows,'Valid topic').some(x=>x.path==='english/terms1'));
 assert.equal(api.rankSearch56(rows,'old material')[0].path,'lesson/1');
});
test('search click bridge passes stable ID; video focuses ID and clears stale filters without auto marking; route handlers preserve canonical task keys',()=>{
 const integrated=source('integrated.js'),library=source('library.js'),career=source('career.js'),pro=source('pro39.js'),shift=source('shift37.js');
 assert.match(integrated,/window\.KVVideo54=videoId56\(x\.videoId\)/);
 const focus=library.slice(library.indexOf('function focusQueue22()'),library.indexOf('function checkActive('));
 assert.match(focus,/rows\.get\(id\)\?\.card/);assert.match(focus,/selectTrack\(card\?\.dataset\.track\|\|activeTrack,true\)/);assert.doesNotMatch(focus,/openVideo|commit\(|saved\.add|data-watch/);
 assert.match(career,/selectedTask\?taskId===selectedTask/);assert.match(career,/deviceGet\(key,E\.terminal\(mode\)\)/);
 assert.match(pro,/'pro\/jobs-'\+i/);assert.match(shift,/'shift\/tip-'\+i/);
});
test('actual terminal renderer opens exactly the requested completed/uncompleted task without writes',()=>{
 const window={},storage=new Map(),written=[];
 class Node{
  constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.attributes={};this.textContent='';this.value='';this.open=false;this.isConnected=true}
  append(...x){this.children.push(...x)}replaceChildren(){this.children=[]}setAttribute(k,v){this.attributes[k]=v}
  querySelector(q){return all(this).find(n=>n.tagName===q.toUpperCase())}focus(){this.focused=true}scrollIntoView(){this.scrolled=true}
 }
 const all=n=>[n,...n.children.flatMap(all)],A=new Node('main'),document={createElement:t=>new Node(t),getElementById:id=>all(A).find(x=>x.id===id)};
 window.KVCareerEngine={terminal:()=>({history:[]}),validTerm:()=>true,prompt:()=>'>',termCheck:()=>false};window.requestAnimationFrame=f=>f();
 const env={window,document,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>{written.push(k);storage.set(k,v)}}};
 vm.runInNewContext(source('career.js'),env);
 const banks=Object.fromEntries([['sa',300],['ib',300],['en',100]].map(([k,n])=>[k,Array.from({length:n},(_,i)=>[k+'-'+String(i+1).padStart(3,'0'),'Topic','Prompt','Answer','Why','lesson/1','practice'])]));
 const tickets=Array.from({length:4},(_,i)=>({id:'ticket-'+i,steps:[[]]}));
 const prefixes={linux:'lin',ps:'ps',cisco:'cis'};
 const career32={version:32,banks,shifts:Array.from({length:6},(_,i)=>['shift-0'+(i+1),'Shift','it','Fixture',['ticket-0','ticket-1','ticket-2'],'ticket-3']),networks:Array.from({length:4},(_,i)=>['net-0'+(i+1),'Network','Fixture']),terminals:Object.fromEntries(Object.entries(prefixes).map(([k,p])=>[k,Array.from({length:10},(_,i)=>[p+'-'+String(i+1).padStart(2,'0'),k+' Task '+(i+1),'Objective','help','flag'])])),siem:Array.from({length:6},(_,i)=>({id:'log-0'+(i+1),title:'SIEM',description:'Fixture',hint:'Fixture',conclusion:'Fixture',code:'FAIL',secondCode:'PASS',group:'host',events:Array.from({length:18},(_,j)=>['e'+j,'00:00:00','win','FAIL','host','user','ip','info','Message']),evidence:Array.from({length:6},(_,j)=>'e'+j),options:[['A','Explanation'],['B','Explanation'],['C','Explanation']],correct:0}))};
 const C={lessons:[]},S={meta:{career32:{terminalDone:{'lin-06':true}}}},before=JSON.stringify(S),api=window.KVCareer;assert.ok(api.valid(career32,{tickets}));api.init({career32,company31:{tickets}});
 storage.set('kv-career32:local:terminal-linux',JSON.stringify({history:[['>','old','history']]}));
 for(const [route,id] of [['terminal-linux-lin-06','lin-06'],['terminal-ps-ps-09','ps-09'],['terminal-cisco-cis-10','cis-10']]){
  api.render(A,S,()=>{throw Error('must not save')},route,{C,lessonDone:()=>false});
  const tasks=all(A).filter(x=>x.className==='career-task');
  assert.equal(tasks.length,10);assert.equal(tasks.filter(t=>t.open).length,1);const target=tasks.find(t=>t.open);assert.equal(target.id,'terminal-task-'+id);assert.ok(target.scrolled);assert.ok(target.querySelector('summary').focused)
 }
 api.render(A,S,()=>{throw Error('must not save')},'terminal-linux',{C,lessonDone:()=>false});assert.equal(all(A).find(x=>x.className==='career-task'&&x.open).id,'terminal-task-lin-01');
 assert.equal(JSON.stringify(S),before);assert.equal(written.length,0);assert.equal(JSON.parse(storage.get('kv-career32:local:terminal-linux')).history[0][1],'old');
});
