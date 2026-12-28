const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
class N{constructor(tag){this.tagName=tag;this.children=[];this.textContent='';this.isConnected=true}append(n){this.children.push(n)}replaceChildren(){this.children=[]}setAttribute(){}}
const all=n=>[n,...n.children.flatMap(all)];
function run(){
 const window={KVCareerEngine:{},KVProgress:{freshFor:()=>true,writable:()=>true}},document={createElement:t=>new N(t)},localStorage={getItem:()=>JSON.stringify({user:{id:'test'}})};
 const vmctx={window,document,localStorage};const work=fs.readFileSync(require.resolve('../assets/work.js'),'utf8');vm.runInNewContext(work.slice(work.indexOf('function commitSection'),work.indexOf('function shell'))+'\nwindow.KVWork={commitSection}',vmctx);
 vm.runInNewContext(fs.readFileSync(require.resolve('../assets/campus44.js'),'utf8'),vmctx);
 window.KV44.init({beginner:{lessons:[{title:'Day A0',rule:['one','two'],phrases:[['a','b'],['I am Sam.','Я Сэм.']]}]}});
 const A=new N('root'),S={meta:{other:{keep:1}}};let pass=false,calls=0;
 window.KV44.render({A,S,save(){calls++;return pass}},'en-0');
 for(const w of ['I','am','Sam.'])all(A).find(n=>n.tagName==='button'&&n.textContent===w).onclick();
 const check=all(A).find(n=>n.tagName==='button'&&n.textContent==='Проверить');
 check.onclick();assert.equal(calls,1);assert.deepEqual(S,{meta:{other:{keep:1}}});assert(all(A).some(n=>String(n.textContent).includes('сохранение не подтверждено')));
 pass=true;check.onclick();assert.equal(calls,2);assert.equal(S.meta.campus44.en[0],true);assert.equal(S.meta.other.keep,1);assert(all(A).some(n=>String(n.textContent).includes('✓ Верно')));
 window.KVProgress.freshFor=()=>false;check.onclick();assert.equal(calls,2)
}
test('campus correct answer can retry after failed save and does not create learner progress before confirmation',run);
