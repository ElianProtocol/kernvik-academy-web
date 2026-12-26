const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
class Element{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.attributes={};this.textContent='';this.className='';this.classList={toggle(){}};this.dataset={};this.isConnected=true}
 append(x){x.parent=this;this.children.push(x)}
 prepend(x){x.parent=this;this.children.unshift(x)}
 after(x){x.parent=this.parent;this.parent.children.splice(this.parent.children.indexOf(this)+1,0,x)}
 replaceChildren(){this.children=[]}
 setAttribute(k,v){this.attributes[k]=String(v)}
 getAttribute(k){return this.attributes[k]??null}
 focus(){}
 add(x){this.append(x)}
 querySelector(s){
  if(s===':scope > h2,:scope > h1')return this.children.find(x=>['H1','H2'].includes(x.tagName));
  return walk(this).find(x=>s==='#en-body'?x.id==='en-body':s.startsWith('.')?x.className.split(' ').includes(s.slice(1)):false)||null
 }
}
const walk=n=>[n,...n.children.flatMap(walk)],visible=n=>n.tagName==='DETAILS'&&!n.open?[n,...n.children.slice(0,1)]:[n,...n.children.flatMap(visible)];
const window={},location={hash:'#english/day0'};
vm.runInNewContext(fs.readFileSync(require.resolve('../assets/guide45.js'),'utf8'),{window,location,document:{createElement:t=>new Element(t)},Option:function(text,value){this.textContent=text;this.value=value}});
const {make,show,valid,hasReading53}=window.KV45;
const mk=(id)=>['Explanation '+id,'Example '+id,'Prompt '+id,'Model '+id];
const theory={revision:1,lessons:Object.fromEntries([['s',130,0],['i',38,1],['e',30,0],['g',24,0]].flatMap(([p,n,offset])=>Array.from({length:n},(_,i)=>[p+(i+offset),mk(p+(i+offset))]))),subnet:['a','b','c'],tech:Array.from({length:20},(_,i)=>mk('t'+i)),gaps:Object.fromEntries(Array.from({length:30},(_,i)=>[i,mk(i)])),translations:Array.from({length:24},()=>Array(10).fill('a')),related:Array.from({length:38},()=>[0,1,2]),neighbours:Array.from({length:130},()=>[0,1,2,3])};
const beginner=Array.from({length:30},(_,i)=>({title:'Lesson '+i,rule:['Rule '+i,'More '+i],quiz:['Quiz '+i,'Answer '+i,'Bad '+i,'Wrong '+i,'Reason '+i],words:Array.from({length:4},(_,j)=>['Word '+i+'-'+j,'Translation '+i+'-'+j]),phrases:[['Sentence '+i,'Translation sentence '+i]],say:'Say '+i}));
const topics=Array.from({length:23},(_,t)=>['Topic '+t,Array.from({length:t===22?3:5},(_,g)=>[Array.from({length:4},(_,i)=>['Term '+t+'-'+g+'-'+i,'Meaning '+t+'-'+g+'-'+i]),'Line '+t+'-'+g,'Translated '+t+'-'+g])]);
const map=Array.from({length:50},(_,i)=>[i%20,Math.floor(i/20)]);
for(let t=20;t<23;t++)for(let g=0;g<(t===22?3:5);g++)map.push([t,g]);
for(let t=0;t<20;t++)for(let g=0;g<5;g++)if(!map.some(x=>x[0]===t&&x[1]===g))map.push([t,g]);
const ref=i=>map[i]||null;
const media={theory45:theory,beginner:{lessons:beginner},englishLab:{topics},sysadmin30:{lessons:[]},english:Array.from({length:6},(_,i)=>({intro:['English '+i,'Grammar '+i,'Extra '+i,'Example '+i],words:[['Word IT '+i,'Meaning IT '+i,'Line IT '+i,'Translation IT '+i]],quiz:[['Question IT '+i,'Answer IT '+i,'No','Wrong','Reason']]}))};
const safe=a=>JSON.parse(JSON.stringify(a));
test('A0 current only, all 30 stable lessons link four neighbors and no neighbor quiz or word',()=>{
 for(let i=0;i<30;i++){
  const d=make(media,{},'e',i);
  assert.equal(d.tables.length,1);assert.equal(d.tables[0][0],beginner[i].title);
  assert.equal(d.relatedLinks.length,4);assert.ok(d.relatedLinks.every(x=>x.path!=='english/day'+i&&/^english\/day\d+$/.test(x.path)));
  assert.equal(d.cases.length,1);assert.ok(d.topicChecks.some(x=>x[0]===beginner[i].quiz[0]));
  for(const n of [0,1,2,3,4].map(n=>Math.floor(i/5)*5+n).filter(n=>n!==i)){
   assert.equal(d.topicChecks.some(x=>x[0]===beginner[n].quiz[0]),false);assert.equal(d.cards.some(x=>x[0]===beginner[n].words[0][0]),false)
  }
 }
});
test('all 113 technical guided groups preserve each of 452 terms exactly once in current tables and link remaining groups',()=>{
 const seen=new Set();
 for(let i=0;i<113;i++){
  const [t,g]=ref(i),d=make(media,null,'t',i,null,ref);
  assert.equal(d.tables.length,1);assert.equal(d.topicChecks.length,4);
  for(const [term] of d.tables[0][1]){assert.ok(!seen.has(term));seen.add(term)}
  assert.ok(d.relatedLinks.some(x=>x.path==='english/terms'+t));assert.equal(d.relatedLinks.length,topics[t][1].length);
  for(const x of d.relatedLinks.filter(x=>x.path.startsWith('campus/'))){const j=+x.path.split('-')[1]-270;assert.equal(ref(j)[0],t);assert.notEqual(ref(j)[1],g)}
 }
 assert.equal(seen.size,452);
});
test('IT grammar links canonical A0 with lesson full text and unique practice still available; old offline fallback retains rule',()=>{
 for(let i=0;i<6;i++){
  const d=make(media,null,'et',i);assert.ok(d.relatedLinks.length);assert.equal(d.parts[1][1],'Extra '+i);assert.ok(d.topicTasks.some(x=>x[0].includes('Line IT '+i)));assert.ok(d.topicChecks.some(x=>x[0]==='Question IT '+i))
 }
 window.KVWork={basicOK:()=>false};const d=make(media,null,'et',0);assert.equal(d.relatedLinks.length,0);assert.equal(d.parts[0][1],'Grammar 0');delete window.KVWork;
});
test('entry point default is focused; optional text and all original exercises available; progress input never modified',()=>{
 const A=new Element('main'),root=new Element('div');root.id='en-body';root.dataset.unit='it0';A.append(root);root.append(new Element('h2'));
 location.hash='#english/it0';const before=safe(media),S=Object.freeze({meta:Object.freeze({english:Object.freeze({})})});show({A,C:{},S,save:()=>{throw Error('must not save')}},media);
 const guide=walk(root).find(x=>x.className.includes('guide45 panel39'));assert.ok(guide);
 assert.ok(visible(guide).some(x=>x.href==='#english/day2'));assert.equal(visible(guide).some(x=>x.textContent==='Extra 0'),false);
 const details=walk(guide).find(x=>x.tagName==='DETAILS'&&x.children[0].textContent.startsWith('Подробно'));assert.ok(details);details.open=true;assert.ok(visible(guide).some(x=>x.textContent==='Extra 0'));
 const tabs=walk(guide).filter(x=>x.attributes.role==='tab');assert.equal(tabs[0].textContent,'Основное');assert.equal(tabs[0].attributes['aria-selected'],'true');
 const practice=tabs.find(x=>x.textContent.startsWith('Практика по теме'));practice.onclick();assert.equal(practice.attributes['aria-selected'],'true');
 assert.equal(visible(guide).some(x=>x.textContent==='Translation IT 0'),false);assert.deepEqual(safe(media),before);
});
test('per-lesson validated enrichment does not require full bank; missing or corrupt pack preserves fallback',()=>{
 const x={foundation:'Foundation',flow:[['A','B'],['C','D']],walkthrough:[['Step 1','Model'],['Step 2','Model']],checkpoint:[['Q','A'],['R','B']],misconception:['Wrong','Right']};
 assert.equal(valid(theory),true);
 assert.equal(hasReading53({...media,sysadmin46:{revision:1,lessons:{s3:x}}},'s',3),true);
 assert.equal(hasReading53({...media,sysadmin46:{revision:1,lessons:{s3:x}}},'s',4),false);
 assert.equal(hasReading53({...media,sysadmin46:{revision:1,lessons:{s3:{...x,flow:[['x']]}}}},'s',3),false);
 assert.equal(hasReading53({...media,theory45:null,sysadmin46:{revision:1,lessons:{s3:x}}},'s',3),false);
});
