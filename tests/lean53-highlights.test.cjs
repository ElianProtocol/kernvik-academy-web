const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('compact reading finds saved exact highlights after paragraph reordering without rewriting progress',()=>{
 const window={};vm.runInNewContext(fs.readFileSync(require.resolve('../assets/study38.js'),'utf8'),{window});
 const {highlightTarget53}=window.KV38,a={textContent:'intro'},b={textContent:'an old quote here'},c={textContent:'new scaffold'};
 const saved=[1,'old quote',2],before=JSON.stringify(saved);
 assert.equal(highlightTarget53([a,b,c],saved[0],saved[1]),b);
 assert.equal(highlightTarget53([b,c,a],saved[0],saved[1]),b);
 assert.equal(highlightTarget53([b,c,{textContent:'old quote'}],saved[0],saved[1]),null);
 assert.equal(highlightTarget53([a,c],saved[0],saved[1]),null);
 assert.equal(JSON.stringify(saved),before);
});
test('six month study plan starts January 2027 and rolls after January; no December data writes',()=>{
 const window={};vm.runInNewContext(fs.readFileSync(require.resolve('../assets/study38.js'),'utf8'),{window});
 const months=now=>Array.from(window.KV38.planMonths53(now),x=>[x.getFullYear(),x.getMonth()+1]);
 assert.deepEqual(months(new Date(2026,11,26)),[[2027,1],[2027,2],[2027,3],[2027,4],[2027,5],[2027,6]]);
 assert.deepEqual(months(new Date(2027,0,31)),[[2027,1],[2027,2],[2027,3],[2027,4],[2027,5],[2027,6]]);
 assert.deepEqual(months(new Date(2027,11,27)),[[2027,12],[2028,1],[2028,2],[2028,3],[2028,4],[2028,5]]);
});
test('settings reset aborts before confirmation in stale tab and leaves progress untouched',()=>{
 let clicked,prompts=0,stopped=0,alerts=0;
 const window={KVProgress:{writable:()=>true,freshFor:()=>false}},document={body:{classList:{toggle(){}}}};
 const location={hash:'#settings'},S={lessons:{1:{pass:true}},meta:{other:{keep:true}}};
 const A={querySelector:s=>s==='#resetProgress'?{addEventListener:(event,fn,capture)=>{assert.equal(event,'click');assert.equal(capture,true);clicked=fn}}:null};
 vm.runInNewContext(fs.readFileSync(require.resolve('../assets/study38.js'),'utf8'),{window,document,location,prompt:()=>{prompts++;return 'СБРОС'},alert:()=>alerts++});
 window.KV38.decorate({A,S},'settings');const before=JSON.stringify(S);
 clicked({stopImmediatePropagation(){stopped++}});
 assert.equal(stopped,1);assert.equal(prompts,0);assert.equal(alerts,1);assert.equal(JSON.stringify(S),before);
});
test('settings reset also rejects a concurrent change during the typed confirmation',()=>{
 let clicked,checks=0,stopped=0,alerts=0,storageReads=0;
 const window={KVProgress:{writable:()=>true,freshFor:()=>++checks===1}},document={body:{classList:{toggle(){}}}};
 const location={hash:'#settings'},S={lessons:{1:{pass:true}},meta:{other:{keep:true}}};
 const A={querySelector:s=>s==='#resetProgress'?{addEventListener:(event,fn)=>{clicked=fn}}:null};
 vm.runInNewContext(fs.readFileSync(require.resolve('../assets/study38.js'),'utf8'),{window,document,location,prompt:()=> 'СБРОС',alert:()=>alerts++,localStorage:{getItem(){storageReads++;throw Error('must not snapshot stale data')}}});
 window.KV38.decorate({A,S},'settings');const before=JSON.stringify(S);clicked({stopImmediatePropagation(){stopped++}});
 assert.equal(checks,2);assert.equal(stopped,1);assert.equal(alerts,1);assert.equal(storageReads,0);assert.equal(JSON.stringify(S),before);
});
