const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const E=require('../assets/career-engine.js');
class N{constructor(tag){this.tagName=tag;this.children=[];this.textContent='';this.isConnected=true;this.style={};this.classList={toggle(){}}}
 append(n){this.children.push(n)}add(n){this.append(n)}replaceChildren(){for(const c of this.children)c.isConnected=false;this.children=[]}setAttribute(){}}
const all=n=>[n,...n.children.flatMap(all)],node=(A,t,s)=>all(A).find(n=>n.tagName===t&&n.textContent===s);
function setup(id,S={meta:{other:{keep:1}}}){
 const storage=new Map([['kv-cloud-session-v1',JSON.stringify({user:{id:'test'}})]]);
 const window={KVCareerEngine:E,KVProgress:{freshFor:()=>true,writable:()=>true}},document={createElement:t=>new N(t),createElementNS:(ns,t)=>new N(t)},localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,String(v))};
 const KV37={jobs:()=>Array.from({length:100},(_,i)=>['id','job '+i,'','','','career/task'])},KV38={faults:Array.from({length:100},(_,i)=>['fault '+i])};
 const vmctx={window,document,localStorage,KV37,KV38,Option:function(t,v){const n=new N('option');n.textContent=t;n.value=v;return n},confirm:()=>true,alert(){}};
 const work=fs.readFileSync(require.resolve('../assets/work.js'),'utf8');vm.runInNewContext(work.slice(work.indexOf('function commitSection'),work.indexOf('function shell'))+'\nwindow.KVWork={commitSection}',vmctx);
 vm.runInNewContext(fs.readFileSync(require.resolve('../assets/campus44.js'),'utf8'),vmctx);
 window.KV44.init({simulations47:{campus:{projects:Array.from({length:10},(_,i)=>['Project '+i,'Kind','Task','Artifact','Test','homelab'])}}});
 if(id==='lab-00'){const n=E.network(); n.nodes[0].gateway='10.40.10.1';n.nodes[1].gateway='10.40.20.1';n.nodes[1].vlan=n.links[1].vlan=20;n.nodes[2].gateway='10.40.10.1';n.links.push({a:'SW1',b:'R1',mode:'trunk',vlan:10});n.dns='10.40.10.20';n.nat=n.web=n.dhcp=true;storage.set('kv44:test:net0',JSON.stringify(n))}
 const A=new N('root');let pass=false,calls=0;
 window.KV44.render({A,S,save(){calls++;return pass}},id);
 return {A,S,window,storage,allow(){pass=true},calls:()=>calls}
}
test('project draft and confirmation rollback but keep input, explicit retry succeeds and old finished only cleared after confirmed edit',()=>{
 const S={meta:{other:{keep:1},campus44:{projects:{0:{0:'old',finished:true}},en:{2:true}}}},before=JSON.stringify(S),e=setup('project-0',S),a=all(e.A).filter(n=>n.tagName==='textarea');
 a[0].value='new input that is long enough';a[0].onchange();
 assert.equal(JSON.stringify(S),before);assert.equal(a[0].value,'new input that is long enough');assert.equal(e.calls(),1);
 e.allow();node(e.A,'button','Сохранить черновик').onclick();assert.equal(S.meta.campus44.projects[0].finished,false);assert.equal(S.meta.campus44.en[2],true);
 for(let i=0;i<4;i++)a[i].value='A sufficiently long report '+i;
 e.window.KVProgress.freshFor=()=>false;node(e.A,'button','Подтверждаю проверку').onclick();assert.equal(e.calls(),2);assert.equal(S.meta.campus44.projects[0].finished,false);assert.equal(a[3].value,'A sufficiently long report 3');
 e.window.KVProgress.freshFor=()=>true;node(e.A,'button','Подтверждаю проверку').onclick();assert.equal(S.meta.campus44.projects[0].finished,true);assert.equal(S.meta.other.keep,1)
});
test('mail response remains in textarea, only confirmed save gets supervisor feedback, detached view blocked',()=>{
 const e=setup('career'),a=all(e.A).find(n=>n.tagName==='textarea'),b=node(e.A,'button','Ответить в симуляторе');a.value='Check logs, then contact service owner in 15 minutes.';b.onclick();
 assert.equal(e.S.meta.campus44,undefined);assert.equal(e.calls(),1);assert.equal(a.value,'Check logs, then contact service owner in 15 minutes.');assert(all(e.A).some(n=>String(n.textContent).includes('ответ остался в форме')));
 e.allow();b.onclick();assert.equal(e.S.meta.campus44.mail[0],a.value);assert.equal(e.calls(),2);
 e.A.children[0].isConnected=false;a.value='changed';b.onclick();assert.equal(e.calls(),2);assert.notEqual(e.S.meta.campus44.mail[0],'changed')
});
test('network correct solved model can retry after failed save and cannot claim a recorded credit',()=>{
 const e=setup('lab-00'),b=node(e.A,'button','Проверить сеть');assert(b);b.onclick();
 assert.equal(e.calls(),1);assert.equal(e.S.meta.campus44,undefined);assert(all(e.A).some(n=>String(n.textContent).includes('Зачёт не записан')));
 e.allow();b.onclick();assert.equal(e.calls(),2);assert.equal(e.S.meta.campus44.lab[0],true);assert(all(e.A).some(n=>String(n.textContent).includes('✓ Зачёт модели')))
});
