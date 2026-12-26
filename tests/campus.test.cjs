const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),E=require('../assets/career-engine.js');
const window={KVCareerEngine:E};
vm.runInNewContext(fs.readFileSync(require.resolve('../assets/campus44.js'),'utf8').replace('return {render,index,decorate','return {unit,makeLab,render,index,decorate'),{window});
const {makeLab,unit}=window.KV44;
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
