const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const shift=fs.readFileSync(require.resolve('../assets/shift37.js'),'utf8'),campus=fs.readFileSync(require.resolve('../assets/campus44.js'),'utf8');
test('legacy config historical credit survives later fault and current healthy is distinct',()=>{
 const window={KVSimulations:{valid:()=>true}};
 vm.runInNewContext(shift.replace('return {jobs,render,home,index,decorate,','return {configStats,jobs,render,home,index,decorate,'),{window});
 const data={simulations47:{shift:{configs:Array.from({length:20},(_,i)=>[0,'host'+i]),staff:Array(50),tips:[]}}};
 window.KV37.init(data);
 const v={solved:{0:true,1:true,99:true},fault:{1:true}};
 assert.deepEqual(JSON.parse(JSON.stringify(window.KV37.configStats(v))),{ever:2,healthy:1,total:20});
 assert.equal(v.solved[1],true); assert.equal(v.fault[1],true);
 assert.match(shift,/if\(good\)d\.solved\[idx\]=true;else schedule/);
 assert.match(shift,/showStats\(\);if\(configTiles\[idx\]\)/);
 assert.match(shift,/90 реальных секунд/);assert.match(shift,/офлайн-перерыве/);
});
test('campus preserves historical IDs, distinguishes variants and only claims model checks',()=>{
 assert.match(campus,/50 учебных вариантов/);assert.match(campus,/160 работ из существующих разделов/);
 assert.match(campus,/ICMP-достижимость подтверждена/);assert.match(campus,/не захват пакетов/);
 assert.doesNotMatch(campus,/ARP → шлюз → DNS → TCP SYN/);
 assert.match(campus,/draft\.lab\[i\]=true/);assert.match(campus,/Зачёт останется/);
});
