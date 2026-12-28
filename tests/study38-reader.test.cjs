const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const path=require('node:path');const source=name=>fs.readFileSync(fs.existsSync(path.join(__dirname,name))?path.join(__dirname,name):require.resolve('../assets/'+name),'utf8');
class Element{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.attrs={};this.style={};this.dataset={};this._text='';this.className='';this.value='';this.isConnected=true;this.open=false;this.events={};this.classList={contains:k=>this.className.split(' ').includes(k),toggle(){}}}
 set textContent(s){this._text=String(s);this.children=[]}get textContent(){return this._text+this.children.map(n=>n.textContent).join(' ')}
 append(...nodes){for(const x of nodes){x.parentElement=this;this.children.push(x)}}prepend(n){n.parentElement=this;this.children.unshift(n)}replaceChildren(){this.children=[];this._text=''}
 setAttribute(k,v){this.attrs[k]=String(v)}getAttribute(k){return this.attrs[k]??null}
 contains(n){return n===this||this.children.some(c=>c.contains(n))}
 matches(s){return s.startsWith('.')?this.className.split(' ').includes(s.slice(1)):s.startsWith('#')?this.id===s.slice(1):s==='[data-reader57="skip"]'?this.attrs['data-reader57']==='skip':s===this.tagName.toLowerCase()}
 closest(q){for(let n=this;n;n=n.parentElement)if(q.split(',').some(s=>n.matches(s)))return n;return null}
 querySelectorAll(q){return all(this).slice(1).filter(n=>q.split(',').some(s=>n.matches(s)))}
 querySelector(q){return this.querySelectorAll(q)[0]||null}
 getClientRects(){return this.hidden?[]:[{}]}getBoundingClientRect(){return this.rect||{top:70,bottom:220,height:150}}
 addEventListener(k,f){this.events[k]=f}removeEventListener(k){delete this.events[k]}
 add(x){this.append(x)}
}
const all=n=>[n,...n.children.flatMap(all)],mk=(tag,text='')=>{const n=new Element(tag);n.textContent=text;return n};
function setup(){
 const A=mk('main'),host=mk('section');host.className='reading';A.append(host);const body=mk('body');body.append(A);
 const p=mk('p','Current expanded foundation paragraph'),quiz=mk('div');quiz.id='quiz';const answer=mk('p','Private grading answer should not be read');quiz.append(answer);host.append(p,quiz);
 const events={},writes=[],store=new Map([['kv-cloud-session-v1',JSON.stringify({user:{id:'owner'}})],['kv-position38:owner:lesson/1','0.4']]);
 const observers=[],docEvents={},location={hash:'#lesson/1'},document={body,documentElement:{scrollHeight:1600},createElement:t=>mk(t),createTextNode:t=>mk('span',t),addEventListener(k,f){docEvents[k]=f},removeEventListener(k){delete docEvents[k]}};
 const window={addEventListener:(k,f)=>events[k]=f,removeEventListener:k=>delete events[k],KVProgress:{freshFor:()=>true,writable:()=>true},speechSynthesis:{cancel(){}}};
 class MutationObserver{constructor(fn){this.fn=fn;observers.push(this)}observe(){}disconnect(){}}
 const env={window,document,location,TextEncoder,MutationObserver,Option:function(t,v){const n=mk('option',t);n.value=v;return n},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>{writes.push(k);store.set(k,String(v))}},scrollY:300,innerHeight:500,scrollTo(){},getSelection:()=>null};
 vm.runInNewContext(source('study38.js'),env);const api=window.KV38;api.init({});
 return {api,A,host,p,answer,events,docEvents,window,document,observers,writes,store,env,ctx:{A,C:{lessons:[]},S:{meta:{learn38:{size:2,spacing:1}}},save(){}}}
}
test('reader entry applies preferences after expanded guide, dynamically discovers new theory, never styles quiz answers',()=>{
 const t=setup();t.api.attachReader(t.ctx,'lesson');assert.equal(t.p.style.fontSize,'22px');assert.equal(t.answer.style.fontSize,undefined);
 const panel=mk('div');panel.setAttribute('data-reader57','text');const extra=mk('p','More explanatory paragraph after tab selection');panel.append(extra);t.host.append(panel);t.observers[0].fn([{target:panel}]);
 assert.equal(extra.style.fontSize,'22px');panel.setAttribute('data-reader57','skip');const model=mk('p','A model answer in practice mode');panel.replaceChildren();panel.append(model);t.observers[0].fn([{target:panel}]);assert.equal(model.style.fontSize,undefined);
 assert.ok(t.api.readerTexts57(t.host).includes(t.p));assert.ok(!t.api.readerTexts57(t.host).includes(model));
});
test('programmatic initial scrolling never overwrites legacy location; deliberate scroll stores non-plaintext anchor',()=>{
 const t=setup();t.api.attachReader(t.ctx,'lesson');t.events.scroll();assert.equal(t.writes.length,0);assert.equal(t.store.get('kv-position38:owner:lesson/1'),'0.4');
 t.events.wheel({type:'wheel',isTrusted:true,target:t.p});t.events.scroll();
 const key='kv-position57:owner:lesson/1',raw=t.store.get(key),p=JSON.parse(raw);assert.equal(t.api.validPosition57(p),true);assert.ok(!raw.includes('foundation'));assert.equal(t.api.positionTarget57([t.answer,t.p],p),t.p);assert.ok(t.store.has('kv-position38:owner:lesson/1'));
 const before=t.writes.length;t.env.location.hash='#lesson/2';t.events.scroll();assert.equal(t.writes.length,before)
});
test('hashed paragraph is restored after reorder, malformed anchor rejected, legacy quote recovery stays non-destructive',()=>{
 const t=setup(),a=mk('p','Unique readable paragraph with wording'),b=mk('p','Different text for fixture');
 const pos={revision:1,anchor:t.api.anchor57(a),index:0,offset:.3};
 assert.equal(t.api.positionTarget57([b,a],pos),a);assert.equal(t.api.positionTarget57([b],pos),null);
 assert.equal(t.api.validPosition57({...pos,offset:2}),false);assert.equal(t.api.validPosition57({...pos,quote:'private'}),false);
 assert.equal(t.api.highlightTarget53([b,a],0,'readable paragraph'),a)
});

test('reader preferences and card mutations are confirmed before changing live state',()=>{
 const t=setup(),before=JSON.stringify(t.ctx.S),S=t.ctx.S;let saves=0,mode=false;t.ctx.save=()=>{saves++;return mode};
 t.api.attachReader(t.ctx,'lesson');const size=all(t.host).find(n=>n.tagName==='SELECT');
 size.value='3';size.onchange();assert.equal(JSON.stringify(S),before);assert.equal(t.p.style.fontSize,'22px');assert.equal(saves,1);
 t.window.KVProgress.freshFor=()=>false;size.value='3';size.onchange();assert.equal(saves,1);assert.equal(JSON.stringify(S),before);
 t.window.KVProgress.freshFor=()=>true;mode=true;size.value='3';size.onchange();assert.equal(S.meta.learn38.size,3);assert.equal(t.p.style.fontSize,'25px');
 const selection={isCollapsed:false,anchorNode:t.p,focusNode:t.p,toString:()=> 'Current expanded foundation paragraph'};
 t.env.getSelection=()=>selection;t.env.prompt=()=> 'Fixture card';t.docEvents.selectionchange();
 const card=all(t.host).find(n=>n.tagName==='BUTTON'&&n.textContent==='В карточки');
 mode=false;const old=JSON.stringify(S);card.onclick();assert.equal(JSON.stringify(S),old);
 mode=true;card.onclick();assert.equal(S.meta.learn38.cards.length,1);assert.equal(S.meta.learn38.cards[0].q,'Fixture card');
});
test('failed reader highlight removes its newly inserted DOM marker and preserves previous data',()=>{
 const t=setup(),before=JSON.stringify(t.ctx.S);let mode=false;t.ctx.save=()=>mode;t.api.attachReader(t.ctx,'lesson');
 const original=t.p.textContent,selection={isCollapsed:false,anchorNode:t.p,focusNode:t.p,toString:()=>original};
 t.env.getSelection=()=>selection;t.docEvents.selectionchange();
 t.env.NodeFilter={SHOW_TEXT:4};t.document.createTreeWalker=()=>{let once=false;return{nextNode(){if(once)return null;once=true;return {data:original,parentElement:t.p}}}};
 t.env.Range=class{setStart(){}setEnd(){}surroundContents(m){m.textContent=original;t.p._text='';t.p.append(m);m.parentNode=t.p}};
 t.p.replaceChild=(n,old)=>{t.p.children.splice(t.p.children.indexOf(old),1,n);n.parentElement=t.p;old.parentNode=null};
 const highlight=all(t.host).find(n=>n.tagName==='BUTTON'&&n.textContent==='Жёлтый');
 highlight.onclick();assert.equal(JSON.stringify(t.ctx.S),before);assert.equal(t.p.textContent,original);assert.equal(t.p.querySelectorAll('mark').length,0);
 mode=true;highlight.onclick();assert.equal(t.ctx.S.meta.learn38.highlights['lesson/1'].length,1);assert.equal(t.p.querySelectorAll('mark').length,1);
});
