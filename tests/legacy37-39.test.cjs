const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
function source(name){const candidate=path.join(__dirname,name+'.js');return fs.readFileSync(fs.existsSync(candidate)?candidate:path.join(__dirname,'../assets',name+'.js'),'utf8')}
const helper=fs.readFileSync(fs.existsSync(path.join(__dirname,'../academy63/assets/work.js'))?path.join(__dirname,'../academy63/assets/work.js'):path.join(__dirname,'../assets/work.js'),'utf8').split('function commitSection')[1].split('function shell')[0];
class N{constructor(tag){this.tag=tag;this.children=[];this.text='';this.classList={toggle(){},add(){}};this.style={setProperty(){}};this.isConnected=true;}append(...xs){this.children.push(...xs)}replaceChildren(){this.children=[]}set textContent(v){this.text=String(v);this.children=[]}get textContent(){return [this.text,...this.children.map(c=>typeof c==='string'?c:c.textContent)].join(' ')}setAttribute(){}add(x){this.append(x)}remove(){}querySelector(){return null}querySelectorAll(){return []}}
const find=(n,f)=>typeof n!=='string'&&(f(n)?n:n.children.map(x=>find(x,f)).find(Boolean));
function fixture(name,meta){
 const S={meta},A=new N('main'),document={createElement:t=>new N(t),body:new N('body'),addEventListener(){}},window={KVProgress:{freshFor:()=>true,writable:()=>true},KVSimulations:{valid:()=>true},addEventListener(){}},questions=[['q1','topic','Question1','Answer1','Why1','lesson/1']],KVCareer={stats:()=>({state:{questions:{}},network:0,terminal:0,siem:0}),focusStats:()=>({available:true,ids:['q1'],total:1}),bank:()=>questions};
 let mode=false,writes=0;const KVWork={sysStats:()=>({done:0,total:130,labs:0})},ctx={A,S,C:{lessons:[]},lessonDone:()=>false,save(){writes++;if(mode instanceof Error)throw mode;return mode}};
 window.KVWork=KVWork;const c={window,document,KVWork,KVCareer,KVHomelab:{stats:()=>({labs:0})},KVCDC:{stats:()=>({done:0})},localStorage:{getItem:()=>null},clearInterval(){},setInterval(){},clearTimeout(){},setTimeout(){},Option:class extends N{constructor(t,v){super('option');this.text=t;this.value=v}}};
 vm.createContext(c);vm.runInContext('window.KVWork.commitSection=function commitSection'+helper,c);vm.runInContext(source(name),c);
 return {S,A,ctx,window,get writes(){return writes},mode:x=>mode=x,btn:t=>{const b=find(A,n=>n.tag==='button'&&n.text===t);assert(b,t);b.onclick.call(b)},field:()=>find(A,n=>n.tag==='textarea')};
}
test('pro jobs draft and completion stay detached after failed save; retry does not transport other rejected draft',()=>{
 const h=fixture('pro39',{work39:{done:{},drafts:{0:'old'},extra:'keep'},other:{a:1}});h.window.KV39.init({simulations47:{career:{guides:Array.from({length:8},(_,i)=>['Guide '+i,'sub','body','sample','exercise','home'])}}});h.window.KV39.render(h.ctx,'jobs-0');
 const before=JSON.stringify(h.S),field=h.field();field.value='new';h.btn('Готово');assert.equal(JSON.stringify(h.S),before);assert.equal(field.value,'new');assert.match(h.A.textContent,/Не сохранено/);
 h.mode(true);h.btn('Готово');assert.equal(h.S.meta.work39.drafts[0],'new');assert.equal(h.S.meta.work39.done[0],true);assert.equal(h.S.meta.work39.extra,'keep');
});
test('hub interview does not advance or mark career when failed; succeeds on retry',()=>{
 const h=fixture('hub36',{career32:{questions:{},extra:1},hub36:{role:'ib'}});h.window.KV36.render(h.ctx,'interview');h.btn('Сравнить с эталоном');const before=JSON.stringify(h.S);h.btn('Ответил уверенно');assert.equal(JSON.stringify(h.S),before);assert.match(h.A.textContent,/Не сохранено/);
 h.mode(true);h.btn('Ответил уверенно');assert.equal(h.S.meta.career32.questions.q1.known,true);assert.equal(h.S.meta.career32.extra,1);assert.match(h.A.textContent,/Уверенных ответов/);
});
test('shift ticket retains evidence and advances exactly once on successful retry',()=>{
 const h=fixture('shift37',{shift37:{tickets:{},extra:1}}),company31={tickets:Array.from({length:18},(_,i)=>({host:'host',title:'Ticket '+i,report:'report',priority:1,steps:[['question',[['Correct','why'],['Wrong','why']],0]]}))},cdc34={cases:Array.from({length:50},()=>({title:'case',brief:'brief',events:[],classification:'incident',severity:'low',response:[['opt'],0,'why']}))},sysadmin30={labs:Array.from({length:12},()=>({title:'lab',case:'case',steps:[['question',['cmd'],'why']]}))};
 h.window.KV37.init({company31,cdc34,sysadmin30,simulations47:{shift:{configs:Array.from({length:20},()=>[0,'host','title','key','a|b',0,'why']),staff:Array.from({length:50},()=>({id:'s',name:'staff'}))}}});
 h.window.KV37.render(h.ctx,'job-0');const before=JSON.stringify(h.S);h.btn('Correct');assert.equal(JSON.stringify(h.S),before);assert.match(h.A.textContent,/Не сохранено/);
 h.mode(true);h.btn('Correct');assert.equal(h.S.meta.shift37.tickets[0].done,true);assert.equal(h.S.meta.shift37.tickets[0].time,8);assert.equal(h.S.meta.shift37.tickets[0].finish,8);assert.equal(h.S.meta.shift37.extra,1);
});
