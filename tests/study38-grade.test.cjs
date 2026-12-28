const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const candidate=path.join(__dirname,'study38.js'),source=fs.readFileSync(fs.existsSync(candidate)?candidate:path.join(__dirname,'../assets/study38.js'),'utf8');
class Node{constructor(tag){this.tag=tag;this.children=[];this.text='';this.classList={add(){}}}append(...xs){this.children.push(...xs)}replaceChildren(){this.children=[]}set textContent(v){this.text=String(v);this.children=[]}get textContent(){return [this.text,...this.children.map(c=>c.textContent)].join(' ')}setAttribute(){}}
function fixture(){
 const A=new Node('main'),S={meta:{learn38:{cases:{1:{first:true,attempts:1,pass:true}},foo:'keep'},other:{a:1}}},document={createElement:t=>new Node(t)},window={KVProgress:{freshFor:()=>true,writable:()=>true},KVSimulations:{valid:()=>true}};
 const case0=['Case 0','Inspect 0','Evidence 0','Cause 0','Fix 0',0],faults=[case0,...Array.from({length:99},(_,i)=>['Case '+(i+1),'Inspect '+(i+1),'Evidence '+(i+1),'Cause '+(i+1),'Fix '+(i+1),0])];
 let saves=0,mode=true;
 const ctx={A,S,C:{lessons:[]},save(){saves++;if(mode instanceof Error)throw mode;return mode}};
 vm.runInNewContext(source,{window,document,TextEncoder,location:{hash:'#study/case-0'}});
 window.KV38.init({simulations47:{study:{faults}}});window.KV38.render(ctx,'case-0');
 const all=(n,t)=>n.text===t&&n.tag==='button'?n:n.children.map(x=>all(x,t)).find(Boolean);
 return {S,window,A,ctx,get saves(){return saves},click:t=>{const b=all(A,t);assert(b);b.onclick()},mode:x=>mode=x};
}
test('real diagnosis route does not mark progress on stale, failed or throwing save',()=>{
 const h=fixture(),before=JSON.stringify(h.S);h.click('Inspect 0');
 h.window.KVProgress.freshFor=()=>false;h.click('Cause 0');assert.equal(h.saves,0);assert.equal(JSON.stringify(h.S),before);
 h.window.KVProgress.freshFor=()=>true;h.mode(false);h.click('Cause 0');assert.equal(h.saves,1);assert.equal(JSON.stringify(h.S),before);
 h.mode(new Error('disk'));h.click('Cause 0');assert.equal(h.saves,2);assert.equal(JSON.stringify(h.S),before);
 assert.match(h.A.textContent,/Запись не подтверждена/);
 h.mode(true);h.click('Cause 0');assert.equal(h.saves,3);assert.equal(h.S.meta.learn38.cases[0].pass,true);assert.equal(h.S.meta.learn38.cases[0].attempts,1);assert.equal(h.S.meta.learn38.cases[1].pass,true);assert.equal(h.S.meta.learn38.foo,'keep');assert.equal(h.S.meta.other.a,1);
});
