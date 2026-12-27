const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../assets/career.js'),'utf8');
function make(){
 const banks={};
 for(const [k,n] of [['ib',300],['sa',300],['en',100]])banks[k]=Array.from({length:n},(_,i)=>[k+'-'+String(i+1).padStart(3,'0'),'Topic',k+' question '+(i+1)+'?',k+' answer '+(i+1),'Сравни ответ с эталоном. Для полного объяснения открой урок «Fixture».','lesson/1',k!=='ib'&&i===5?'practice':'theory']);
 const tickets=Array.from({length:4},(_,i)=>({id:'ticket-'+i,steps:[[]]}));
 const career32={version:32,banks,shifts:Array.from({length:6},(_,i)=>['shift-0'+(i+1),'Shift','it','Fixture',['ticket-0','ticket-1','ticket-2'],'ticket-3']),networks:Array.from({length:4},(_,i)=>['net-0'+(i+1),'Network','Fixture']),terminals:Object.fromEntries(['linux','ps','cisco'].map(k=>[k,Array.from({length:10},(_,i)=>[k+'-'+String(i+1).padStart(2,'0'),'Task','Fixture','help','flag'])])),siem:Array.from({length:6},(_,i)=>({id:'log-0'+(i+1),title:'SIEM',description:'Fixture',hint:'Fixture',conclusion:'Fixture',code:'FAIL',secondCode:'PASS',group:'host',events:Array.from({length:18},(_,j)=>['e'+j,'00:00:00','win','FAIL','host','user','ip','info','Message']),evidence:Array.from({length:6},(_,j)=>'e'+j),options:[['A','Explanation'],['B','Explanation'],['C','Explanation']],correct:0}))};
 const C={lessons:[{id:1,quiz:[{q:'ib question 1?',options:['bad','ib answer 1'],correct:1,why:'Canonical explanation'},{q:'ib question 3?',options:['IB answer 3'],correct:0,why:'Case different'}]},{id:2,quiz:[{q:'ib question 4?',options:['ib answer 4'],correct:0,why:'Wrong path'}]}]};
 return {career32,C,company31:{tickets},review:[[['ib question 2','ib answer 2']]]}
}
function harness(){
 const f=make(),storage=new Map,win={},doc={createElement(tag){return new Node(tag)}};
 class Node{constructor(tag){this.tag=tag;this.children=[];this.attributes={};this.text='';this.value='';this.disabled=false}append(...xs){this.children.push(...xs)}replaceChildren(){this.children=[];this.text=''}set textContent(v){this.text=String(v);this.children=[]}get textContent(){return [this.text,...this.children.map(c=>c.textContent)].join(' ')}setAttribute(k,v){this.attributes[k]=v}}
 const root=new Node('main'),S={meta:{career32:{questions:{'ib-001':{seen:true,known:true},'ib-010':{seen:true,known:false}},terminalDone:{'ps-01':true}},other:{saved:true}}};
 let saves=0,saveResult;
 vm.runInNewContext(source.replace('window.KVCareer={valid,init','window.KVCareer={canonicalIB,duplicateFor,selectQuestions,learningRows,explanationFor,valid,init'),{window:win,document:doc,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},confirm:()=>true});
 const api=win.KVCareer;assert(api.valid(f.career32,f.company31));api.init(f);
 const all=(n,fn,out=[])=>{if(fn(n))out.push(n);for(const x of n.children)all(x,fn,out);return out};
 const attr=name=>all(root,n=>n.attributes['aria-label']===name)[0],button=t=>all(root,n=>n.tag==='button'&&n.text===t)[0],heading=()=>all(root,n=>n.tag==='h3').at(-1)?.text;
 return {f,api,root,S,storage,win,attr,button,heading,all:fn=>all(root,fn),saves:()=>saves,setSave:v=>saveResult=v,render:(id='interview-ib')=>api.render(root,S,()=>{saves++;if(saveResult instanceof Error)throw saveResult;return saveResult},id,{C:f.C,lessonDone:()=>false})}
}
test('exact canonical matching is case sensitive, scoped to linked lesson and answer, ignores only terminal question mark',()=>{
 const h=harness(),b=h.f.career32.banks.ib,index=h.api.canonicalIB(h.f.C,h.f.review);
 assert.equal(h.api.duplicateFor(b[0],index).why,'Canonical explanation');
 assert.equal(h.api.duplicateFor(b[1],index).path,'lesson/1');
 assert.equal(h.api.duplicateFor(b[2],index),null);assert.equal(h.api.duplicateFor(b[3],index),null);
 assert.deepEqual(Array.from(h.api.selectQuestions('ib',b,index,{},'', 'repeat'),q=>q[0]),['ib-001','ib-002']);
 assert.equal(h.api.learningRows('ib',b,index).length,298);
 assert.equal(h.api.learningRows('ib',b,h.api.canonicalIB(null,null)).length,300);
 assert.equal(h.api.learningRows('sa',h.f.career32.banks.sa,index)[0][0],'sa-006');
});
test('default route excludes repeats; repeat and direct ID preserve every card and old history without writes',()=>{
 const h=harness(),before=JSON.stringify(h.S);h.render();
 assert.equal(h.heading(),'ib question 3?');assert.match(h.root.textContent,/Основной набор — 298; повторение.*2\. Все 300/);
 const filter=h.attr('Режим');filter.value='repeat';filter.onchange();assert.equal(h.heading(),'ib question 1?');
 assert.match(h.root.textContent,/Повторение курса/);h.button('Показать эталон').onclick();assert.match(h.root.textContent,/Canonical explanation/);
 const jump=h.attr('Перейти к карточке');assert.equal(jump.children.length,301);jump.value='ib-300';jump.onchange();assert.equal(h.heading(),'ib question 300?');
 h.render('interview-ib-002');assert.equal(h.heading(),'ib question 2?');
 assert.equal(h.api.bank('ib').length,300);assert.equal(h.api.bank('sa').length,300);assert.equal(h.api.bank('en').length,100);
 assert.equal(h.saves(),0);assert.equal(JSON.stringify(h.S),before);
 h.render('interview-ib-300');h.button('Показать эталон').onclick();h.button('Знаю').onclick();
 assert.equal(h.saves(),1);assert.equal(h.S.meta.career32.questions['ib-001'].known,true);assert.equal(h.S.meta.career32.questions['ib-300'].known,true);
 assert.equal(h.S.meta.career32.terminalDone['ps-01'],true);assert.equal(h.S.meta.other.saved,true)
});
test('resumed full bank exam still uses old exact stored IDs including duplicates, all marks retained',()=>{
 const h=harness(),ids=Array.from({length:10},(_,i)=>'ib-'+String(i+1).padStart(3,'0'));
 h.storage.set('kv-career32:local:interview-ib',JSON.stringify({ids,pos:1,correct:1}));
 h.render();assert.equal(h.heading(),'ib question 2?');assert.equal(h.attr('Перейти к карточке').disabled,true);
 h.button('Показать эталон').onclick();h.button('Знаю').onclick();
 const saved=JSON.parse(h.storage.get('kv-career32:local:interview-ib'));
 assert.deepEqual(saved.ids,ids);assert.equal(saved.pos,2);assert.equal(saved.correct,2);
 assert.equal(h.S.meta.career32.questions['ib-001'].known,true);assert.equal(h.S.meta.career32.questions['ib-002'].known,true);
});
test('read-only focusStats distinguishes full history and repetition; missing source is not an inflated target',()=>{
 const h=harness(),f=h.f,C={lessons:[...f.C.lessons,...Array.from({length:36},(_,i)=>({id:i+3,quiz:[{q:'Other fixture',options:['Other answer'],correct:0}]}))]};
 h.api.init({...f,review:[...f.review,...Array.from({length:37},()=>[['Other fixture','Other answer']])]});
 const before=JSON.stringify(h.S),ib=h.api.focusStats(h.S,'ib',C);
 assert.equal(ib.available,true);assert.equal(ib.total,298);assert.equal(ib.repeatTotal,2);
 assert.equal(ib.known,0);assert.equal(ib.repeatKnown,1);assert.equal(ib.fullKnown,1);assert.equal(ib.fullTotal,300);
 assert.equal(Object.isFrozen(ib),true);assert.equal(Object.isFrozen(ib.ids),true);assert.equal(ib.ids.includes('ib-001'),false);
 const missing=h.api.focusStats(h.S,'ib',null);assert.equal(missing.available,false);assert.equal(missing.total,0);assert.equal(missing.fullKnown,1);
 const sa=h.api.focusStats(h.S,'sa',null);assert.equal(sa.available,true);assert.equal(sa.total,300);
 assert.equal(JSON.stringify(h.S),before);assert.equal(h.saves(),0)
});
test('legacy readiness and mentor use distinct stats, keep full bank history and full exam lookup',()=>{
 const shift=fs.readFileSync(require.resolve('../assets/shift37.js'),'utf8'),hub=fs.readFileSync(require.resolve('../assets/hub36.js'),'utf8');
 assert.match(shift,/KVCareer\.focusStats\(S,'ib',C\)/);assert.match(shift,/focus\.known\/focus\.total/);assert.doesNotMatch(shift,/st\.known\('ib'\)\/300/);assert.match(shift,/История банка ИБ/);
 assert.match(hub,/KVCareer\.focusStats\(S,role,C\)/);assert.match(hub,/focus\.known,focus\.total/);assert.match(hub,/История полного банка ИБ/);assert.match(hub,/const lookup=k=>bank\.find/);assert.match(hub,/shuffle\(focusBank\.filter/);
});

test('Career answer rejects stale or failed save; previous marks and local interview target remain',()=>{
 const h=harness(),ids=Array.from({length:10},(_,i)=>'ib-'+String(i+1).padStart(3,'0')),key='kv-career32:local:interview-ib';
 h.storage.set(key,JSON.stringify({ids,pos:9,correct:8}));const before=JSON.stringify(h.S),session=h.storage.get(key);
 h.win.KVProgress={freshFor:()=>false,writable:()=>true};h.render();h.button('Показать эталон').onclick();h.button('Знаю').onclick();
 assert.equal(h.saves(),0);assert.equal(JSON.stringify(h.S),before);assert.equal(h.storage.get(key),session);assert.match(h.root.textContent,/Изменение не сохранено/);
 h.win.KVProgress.freshFor=()=>true;h.setSave(false);h.button('Знаю').onclick();assert.equal(h.saves(),1);assert.equal(JSON.stringify(h.S),before);assert.equal(h.storage.get(key),session);
 h.setSave(new Error('disk'));h.button('Пропустить (не знаю)').onclick();assert.equal(h.saves(),2);assert.equal(JSON.stringify(h.S),before);assert.equal(h.storage.get(key),session);
 h.setSave(true);h.button('Знаю').onclick();assert.equal(h.saves(),3);assert.equal(h.S.meta.career32.questions['ib-010'].known,true);assert.equal(h.S.meta.career32.exam.ib.known,9);assert.equal(JSON.parse(h.storage.get(key)).pos,10);assert.match(h.root.textContent,/интервью завершено/);
});
