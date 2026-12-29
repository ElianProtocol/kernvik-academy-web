const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const code=fs.readFileSync(require.resolve('../assets/work.js'),'utf8'),start=code.indexOf('function english(A,S,save){'),end=code.indexOf('\nlet scenarios;',start);
class Node{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.attrs={};this._text='';this.value='';this.className=''}
 set textContent(v){this._text=String(v);this.children=[]}get textContent(){return this._text+this.children.map(n=>n.textContent).join(' ')}
 set innerHTML(v){this.children=[];const root=new Node('div');root.id='en-body';this.append(root)}
 append(...nodes){this.children.push(...nodes)}replaceChildren(){this.children=[];this._text=''}
 setAttribute(k,v){this.attrs[k]=v}querySelector(q){return walk(this).find(n=>q==='#en-body'&&n.id==='en-body')||null}
}
const walk=n=>[n,...n.children.flatMap(walk)],day=i=>({title:'Day '+i,rule:['Rule text '+i,'Rule other'],words:[['one','один'],['two','два'],['three','три'],['four','четыре']],quiz:['Question','Answer','B','C','Explanation'],phrases:[['Example','Пример'],['Other','Другое'],['Third','Третье']],say:'Say aloud'});
function harness(){
 const A=new Node('main'),S={meta:{english:{}}},location={hash:'#english'},window={scrollTo(){},removeEventListener(){},addEventListener(){}};
 const el=(p,t,v,fn)=>{const a=new Node(t);if(v!=null)a.textContent=v;if(typeof fn==='function')a.onclick=fn;p.append(a);return a};
 const env={window,location,el,beginner:{lessons:Array.from({length:30},(_,i)=>day(i)),audio:[]},englishData:Array.from({length:6},(_,i)=>({intro:['IT '+i,'rule','text','example'],words:[['word','meaning','sample','translation']],quiz:[['prompt','answer','bad','other','why']]})),englishLab:{topics:[],cases:[]},englishReading53:false};
 vm.runInNewContext(code.slice(start,end)+'\nwindow.english=english;',env);const render=()=>window.english(A,S,()=>{throw Error('must not save on navigation')});
 const click=t=>{const n=walk(A).find(x=>x.tagName==='BUTTON'&&x._text===t);assert.ok(n,t);n.onclick()};return {A,S,location,render,click}
}
test('actual A0 and IT lesson buttons use canonical routes, including back and next, without writing progress',()=>{
 const h=harness(),before=JSON.stringify(h.S);h.render();h.click('2. Day 1   0/8');assert.equal(h.location.hash,'#english/day1');
 h.render();assert.equal(h.A.querySelector('#en-body').dataset.unit,'day1');h.click('Все уроки');assert.equal(h.location.hash,'#english');
 h.render();h.click('Английский для ИБ · 500 терминов и разборы');assert.equal(h.location.hash,'#english/it');
 h.render();h.click('2. IT 1');assert.equal(h.location.hash,'#english/it1');h.render();assert.equal(h.A.querySelector('#en-body').dataset.unit,'it1');
 h.click('Следующий урок →');assert.equal(h.location.hash,'#english/it2');h.render();h.click('← Назад');assert.equal(h.location.hash,'#english/it');assert.equal(JSON.stringify(h.S),before)
});
test('IT foundation keeps old references but uses canonical lessons and a worked real-PC example without fake grading',()=>{
 const study=fs.readFileSync(require.resolve('../assets/study38.js'),'utf8');
 const branch=study.slice(study.indexOf("if(id.startsWith('read-')&&lesson(idx))"),study.indexOf("if(id==='fix')"));
 assert.match(branch,/if\(available\)link\(expanded,'Открыть полную главу',canonical\);else/);
 assert.match(branch,/el\(model,'code',l\.practice\[1\]\[0\]\)/);
 assert.match(branch,/el\(model,'p',l\.practice\[2\]\)/);
 assert.match(branch,/link\(r,'Основной урок и проверка знаний','sysadmin\/lesson-'\+i,true\)/);
 assert.doesNotMatch(branch,/saAnswerMatches|grade\(|el\(practice,'input'|d\.done/);
 assert.match(study,/done=i=>!!v\.done\?\.\[i\]\|\|canonicalStats\?\.complete/);
 const window={};vm.runInNewContext(study,{window});
 const routes=Array.from({length:75},(_,i)=>window.KV38.canonical(i));
 assert.equal(new Set(routes).size,75);assert(routes.every(r=>/^sysadmin\/lesson-\d+$/.test(r)));assert.equal(routes[0],'sysadmin/lesson-0');assert.equal(routes[74],'sysadmin/lesson-34');assert.equal(window.KV38.canonical(-1),null);assert.equal(window.KV38.canonical(75),null);
});
