const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),E=require('../assets/career-engine.js');
const window={KVCareerEngine:E},localStorage={getItem:()=>JSON.stringify({user:{id:'test'}})};
vm.runInNewContext(fs.readFileSync(require.resolve('../assets/campus44.js'),'utf8').replace('return {render,index,decorate','return {unit,makeLab,render,index,decorate'),{window,localStorage});
const {makeLab,unit,techRef,englishTotal,init}=window.KV44;
const topics=Array.from({length:23},(_,t)=>['Topic '+t,Array.from({length:t===22?3:5},(_,g)=>[[['term '+t+'-'+g,'meaning '+t+'-'+g]],'line '+t+'-'+g,'translation '+t+'-'+g])]);
const verbs=Array.from({length:10},(_,i)=>['verb'+i,'past'+i,'part'+i,'ing'+i,'object'+i,'translation'+i]);
const patterns=Array.from({length:24},(_,i)=>['Pattern '+i,'Rule '+i,'pattern'+i+' $0 $3 $4']);
const media={englishLab:{topics},simulations47:{campus:{verbs,patterns,verbOverrides:{'6:3':'override'}}}};
init(media);
test('50 campus labs have solvable routing and service faults',()=>{
 for(let i=0;i<50;i++){
  const n=makeLab(i),[pc,other]=n.nodes,base='10.'+(40+Math.floor(i/10))+'.';
  const ok=()=>pc.addr===base+'10.11/24'&&n.dhcp&&n.web&&n.nat&&n.dns===base+'10.20'&&[pc,other].every(x=>E.ping(n,x.id,'SRV1').ok);
  assert.ok(!ok(),'initial '+i);
  switch(i%10){
   case 0:n.links.push({a:'PC1',b:'SW1',vlan:10,mode:'access'});break;
   case 1:case 2:case 6:pc.addr=base+'10.11/24';n.dhcp=true;break;
   case 3:pc.vlan=10;break;
   case 4:other.gateway=base+'20.1';break;
   case 5:n.links.push({a:'SW1',b:'R1',vlan:10,mode:'trunk'});break;
   case 7:n.dns=base+'10.20';break;
   case 8:n.nat=true;break;
   case 9:n.web=true;break;
  }
  assert.ok(ok(),'fixed '+i);
 }
});
test('grammar drills generate 240 distinct sentences',()=>{
 const lines=new Set();
 for(let i=30;i<270;i++){const line=unit(i)[2];assert.doesNotMatch(line,/undefined|\$\d/);lines.add(line)}
 assert.equal(lines.size,240);
});

test('all 113 technical groups have stable, unique routes; old first 50 are unchanged',()=>{
 assert.equal(englishTotal,383);const ids=new Set();
 for(let i=0;i<113;i++){const ref=techRef(i);assert.ok(ref);if(i<50)assert.deepEqual([...ref],[i%20,Math.floor(i/20)]);ids.add(ref.join(':'));assert.equal(unit(270+i)[2],'line '+ref.join('-'))}
 assert.equal(ids.size,113);
 assert.deepEqual([...techRef(50)],[20,0]);assert.deepEqual([...techRef(62)],[22,2]);assert.equal(techRef(113),null);assert.equal(unit(383),null);
});
test('private grammar content is optional on old cache; A0 and technical routes do not need it',()=>{
 assert.match(unit(36)[2],/override/);
 init({englishLab:{topics},beginner:{lessons:[{title:'Day A0',rule:['one','two'],phrases:[['a','b'],['phrase','translation']]}]}});
 assert.equal(unit(30),null);assert.equal(unit(0)[0],'Day A0');assert.equal(unit(320)[2],'line 20-0');assert.ok(unit(382));init(media)
});
test('displayed campus shortcuts replace retired IDs without mutating saved choices',()=>{
 const input=[4,5,7],old=JSON.stringify(input),api=window.KV44;
 assert.deepEqual([...api.menuChoices(input)],[4,5,7]);assert.deepEqual([...api.activeMenuChoices(input)],[16,17,15]);assert.equal(JSON.stringify(input),old);
 assert.deepEqual([...api.activeMenuChoices([16,9,15])],[16,17,15]);
});
