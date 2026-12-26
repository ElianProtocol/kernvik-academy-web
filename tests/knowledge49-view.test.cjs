const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const coreSource=fs.readFileSync(require.resolve('../assets/knowledge49-core.js'),'utf8'),viewSource=fs.readFileSync(require.resolve('../assets/knowledge49.js'),'utf8');
class Element{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.attrs={};this.style={};this.className='';this._text='';this.value='';this.hidden=false;this.isConnected=true;this.parent=null;this.events={};this.classList={contains:n=>this.classes().includes(n),toggle:(n,on)=>{const a=new Set(this.classes());if(on??!a.has(n))a.add(n);else a.delete(n);this.className=[...a].join(' ');this.attrs.class=this.className}};this.clientWidth=tag==='svg'?320:0;this.clientHeight=tag==='svg'?400:0}
 classes(){return (this.attrs.class??this.className).split(' ').filter(Boolean)}
 get textContent(){return this._text+this.children.map(n=>n.textContent).join(' ')}
 set textContent(v){this._text=String(v);this.children=[]}
 append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}}
 replaceChildren(...nodes){this._text='';this.children=[];this.append(...nodes)}
 setAttribute(k,v){this.attrs[k]=String(v);if(k==='class')this.className=String(v)}
 getAttribute(k){return this.attrs[k]??null}
 addEventListener(k,f){this.events[k]=f}
 focus(){this.focused=true}
 scrollIntoView(){}
 contains(node){return node===this||this.children.some(c=>c.contains(node))}
 getBoundingClientRect(){return {left:0,top:0,width:this.clientWidth||320,height:this.clientHeight||400}}
 setPointerCapture(){} releasePointerCapture(){}
 closest(selector){for(let n=this;n;n=n.parent)if(selector==='[data-skill]'&&n.getAttribute('data-skill')!==null||selector==='[data-edge]'&&n.getAttribute('data-edge')!==null)return n;return null}
}
const el=t=>new Element(t),walk=(n,fn)=>[...(fn(n)?[n]:[]),...n.children.flatMap(c=>walk(c,fn))],find=(n,fn)=>walk(n,fn)[0],cls=(n,c)=>walk(n,x=>x.classes().includes(c));
const getButton=(n,prefix)=>find(n,x=>x.tagName==='BUTTON'&&x.textContent.startsWith(prefix));
function context(){
 const window={addEventListener(){},removeEventListener(){}},doc={createElement:el,createElementNS:(_,t)=>el(t),activeElement:null},location={hash:'#knowledge49'};
 const env={window,document:doc,location};vm.runInNewContext(coreSource,env);vm.runInNewContext(viewSource,env);return {window,location,api:window.KVKnowledge49,core:window.KVKnowledge49Core}
}
function fixture(core){
 const skills=[{id:'ip',title:'IP',group:'Сети',description:'Адрес',prerequisites:[]},{id:'mask',title:'Маски',group:'Сети',description:'Префиксы',prerequisites:['ip']},{id:'soc',title:'SOC',group:'ИБ',description:'Обработка событий',prerequisites:['ip']},{id:'linux',title:'Linux',group:'ОС',description:'Права',prerequisites:[]}];
 const lessons=Object.fromEntries(core.expected.map(k=>[k,['linux']]));lessons.s0=['ip','mask'];lessons.s1=['ip'];lessons.i1=['ip','mask'];lessons.i2=['ip','soc'];return {revision:1,skills,lessons}
}
function page(ctx,id){const A=el('main'),S={lessons:{1:{pass:false},2:{attempts:1,pass:false}},meta:{sysadmin:{0:{read:true,practice:true,q0:true,q1:true,q2:true}}}},C={lessons:Array.from({length:38},(_,i)=>({id:i+1,title:'ИБ '+(i+1)}))};ctx.api.init({knowledge49:fixture(ctx.core),sysadmin30:{lessons:Array.from({length:130},(_,i)=>({title:'Сисадмин '+(i+1)}))}});const before=JSON.stringify(S);ctx.api.render({A,S,C,lessonDone:l=>S.lessons[l.id]?.pass,save(){throw Error('must not save')}},id);return {A,S,before}}
test('165-node clustered layout is deterministic, finite, and fits a 320px graph viewport',()=>{
 const {api}=context(),skills=Array.from({length:165},(_,i)=>({id:'s'+i,title:'Concept '+i,group:'Group '+i%10,description:'Synthetic concept',prerequisites:i?[('s'+(i-1)),...(i>10?['s'+(i-10)]:[])]:[],status:['learned','ready','blocked'][i%3]}));
 const a=api.layout(skills),b=api.layout(skills);assert.equal(a.nodes.length,165);assert.equal(a.clusters.length,10);assert.equal(a.edges.length,318);assert.deepEqual(a.nodes.map(n=>[n.x,n.y]),b.nodes.map(n=>[n.x,n.y]));
 const fit=api.fitTransform(a.nodes,320,400);assert.ok(fit.k>0);
 for(const n of a.nodes){assert.ok(Number.isFinite(n.x)&&Number.isFinite(n.y));assert.ok(fit.x+(n.x-n.r)*fit.k>=0);assert.ok(fit.x+(n.x+n.r)*fit.k<=320);assert.ok(fit.y+(n.y-n.r)*fit.k>=0);assert.ok(fit.y+(n.y+n.r)*fit.k<=400)}
 const z=api.zoomTransform(fit,fit.k*1.2,{x:160,y:200});assert.ok(z.k>fit.k);assert.ok(Math.abs((160-fit.x)/fit.k-(160-z.x)/z.k)<1e-8)
});
test('filters and stable lesson links preserve read-only status semantics',()=>{
 const {api,core}=context(),model=core.analyze(fixture(core),['s0']);
 assert.equal(model.lessons.i1.state,'shared');assert.equal(model.lessons.i2.state,'partial');assert.equal(model.lessons.s0.state,'direct');
 assert.deepEqual(model.skills.filter(s=>api.matches(s,'','', 'remaining')).map(s=>s.id),['soc','linux']);
 assert.equal(api.matches(model.skills[0],'Адрес','Сети','learned'),true);assert.equal(api.matches(model.skills[0],'Linux','','all'),false);
 assert.equal(api.lessonPath('s0'),'sysadmin/lesson-0');assert.equal(api.lessonPath('i38'),'lesson/38');assert.equal(api.lessonPath('https://outside'),null)
});
test('entry point draws a selectable graph and shows direct, shared and partial evidence from both courses',()=>{
 const ctx=context(),{A,S,before}=page(ctx,'skill-ip'),nodes=cls(A,'k49-node'),detail=cls(A,'k49-detail')[0];
 assert.equal(nodes.length,4);assert.equal(cls(A,'k49-edge').length,2);
 assert.equal(nodes.find(n=>n.getAttribute('data-skill')==='ip').getAttribute('aria-pressed'),'true');
 assert.match(detail.textContent,/Откуда получено покрытие/);
 const links=walk(detail,n=>n.tagName==='A');assert.ok(links.some(a=>a.href==='#sysadmin/lesson-0'&&a.textContent.includes('Пройден напрямую')));
 assert.ok(links.some(a=>a.href==='#lesson/1'&&a.textContent.includes('Темы покрыты')));
 assert.ok(links.some(a=>a.href==='#lesson/2'&&a.textContent.includes('Частично покрыто')));
 getButton(detail,'Только связи').onclick();assert.equal(nodes.find(n=>n.getAttribute('data-skill')==='linux').style.display,'none');
 assert.match(cls(A,'k49-live')[0].textContent,/3 из 4/);
 getButton(A,'Показать всю карту').onclick();assert.equal(nodes.find(n=>n.getAttribute('data-skill')==='linux').style.display,'');
 const svg=find(A,n=>n.tagName==='SVG'&&n.getAttribute('role')==='group'),edge=cls(A,'k49-edge')[0];
 svg.events.pointerdown({pointerId:1,pointerType:'touch',clientX:40,clientY:40,target:edge});svg.events.pointerup({pointerId:1});assert.match(detail.textContent,/Связь навыков/);
 const soc=nodes.find(n=>n.getAttribute('data-skill')==='soc');
 svg.events.keydown({target:soc,key:'Enter',preventDefault(){}});assert.equal(soc.getAttribute('aria-pressed'),'true');assert.match(detail.textContent,/SOC/);
 const scale=cls(A,'k49-scale')[0].textContent;getButton(A,'+').onclick();assert.notEqual(cls(A,'k49-scale')[0].textContent,scale);
 const prior=parseInt(cls(A,'k49-scale')[0].textContent,10);
 svg.events.pointerdown({pointerId:2,pointerType:'touch',clientX:80,clientY:100,target:svg});
 svg.events.pointerdown({pointerId:3,pointerType:'touch',clientX:180,clientY:100,target:svg});
 svg.events.pointermove({pointerId:3,clientX:230,clientY:100,target:svg});
 svg.events.pointerup({pointerId:2});svg.events.pointerup({pointerId:3});
 assert.ok(parseInt(cls(A,'k49-scale')[0].textContent,10)>prior,'pinch should zoom');
 const layer=svg.children.find(n=>n.tagName==='G'),beforePan=layer.getAttribute('transform');
 svg.events.pointerdown({pointerId:4,pointerType:'touch',clientX:100,clientY:100,target:svg});
 svg.events.pointermove({pointerId:4,clientX:160,clientY:130,target:svg});svg.events.pointerup({pointerId:4});
 assert.notEqual(layer.getAttribute('transform'),beforePan,'drag should pan');
 const select=walk(A,n=>n.tagName==='SELECT')[0];select.value='remaining';select.onchange();assert.equal(nodes.find(n=>n.getAttribute('data-skill')==='ip').style.display,'none');
 assert.equal(JSON.stringify(S),before);
});
test('gap view is filterable; old offline cache without graph mapping is safe',()=>{
 const ctx=context(),{A,S,before}=page(ctx,'gaps');assert.equal(cls(A,'k49-node').length,0);assert.match(A.textContent,/Пробелы по урокам/);
 const selects=walk(A,n=>n.tagName==='SELECT');selects[0].value='i';selects[1].value='partial';selects[1].onchange();
 const cards=cls(A,'k49-gap');assert.equal(cards.length,1);assert.match(cards[0].textContent,/ИБ 2/);assert.match(cards[0].textContent,/SOC/);
 assert.equal(JSON.stringify(S),before);
 ctx.api.init({});ctx.api.render({A,S,C:{lessons:[]},save(){throw Error('no write')}},'');assert.match(A.textContent,/Карта знаний пока не сохранена/);assert.equal(cls(A,'k49-node').length,0);assert.equal(JSON.stringify(S),before)
});

test('captions are in screen pixels and skip collisions with each other, nodes and toolbar',()=>{
 const {api}=context(),obstacles=[{x:34,y:34,w:20,h:20},{x:200,y:150,w:100,h:50}];
 const candidates=Array.from({length:40},(_,i)=>({x:44+(i%8)*32,y:44+Math.floor(i/8)*29,r:10,width:100,text:'Label '+i}));
 const placed=api.labelPositions(candidates,obstacles,320,220),overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 assert.ok(placed.length>0&&placed.length<candidates.length);
 for(let i=0;i<placed.length;i++){const a=placed[i].box;assert.ok(a.x>=4&&a.y>=4&&a.x+a.w<=316&&a.y+a.h<=216);assert.ok(obstacles.every(b=>!overlap(a,b)));assert.ok(placed.slice(i+1).every(b=>!overlap(a,b.box)))}
});
test('visual preferences change real node and edge geometry, filter groups, reset, and never write learning progress',()=>{
 const ctx=context(),prefs=new Map();ctx.window.localStorage={getItem:k=>prefs.get(k)||null,setItem:(k,v)=>prefs.set(k,v)};
 const {A,S,before}=page(ctx,''),nodes=cls(A,'k49-node'),edge=cls(A,'k49-edge-visible')[0],svg=find(A,n=>n.tagName==='SVG'&&n.getAttribute('role')==='group');
 const initial=nodes.map(n=>n.getAttribute('transform')),edgeInitial=edge.getAttribute('d');
 const spacing=find(A,n=>n.type==='range');spacing.value='250';spacing.oninput();assert.notDeepEqual(nodes.map(n=>n.getAttribute('transform')),initial);assert.notEqual(edge.getAttribute('d'),edgeInitial);
 const selects=walk(A,n=>n.tagName==='SELECT');selects[2].value='focus';selects[2].onchange();assert.equal(cls(A,'k49-skill-caption').length,0);
 selects[3].value='none';selects[3].onchange();assert.equal(svg.getAttribute('data-edge-mode'),'none');
 const persisted=JSON.parse([...prefs.values()][0]);assert.deepEqual(persisted,{spacing:2.5,labels:'focus',edges:'none'});
 getButton(A,'Развернуть карту').onclick();assert.equal(cls(A,'k49-expanded').length,1);getButton(A,'Свернуть карту').onclick();assert.equal(cls(A,'k49-expanded').length,0);
 const group=cls(A,'k49-group-btn').find(x=>x.textContent==='ИБ');group.onclick();assert.equal(group.getAttribute('aria-pressed'),'true');assert.equal(nodes.filter(n=>n.style.display!=='none').length,1);
 group.onclick();assert.equal(nodes.filter(n=>n.style.display!=='none').length,4);
 getButton(A,'Сбросить настройки').onclick();assert.deepEqual(nodes.map(n=>n.getAttribute('transform')),initial);assert.equal(edge.getAttribute('d'),edgeInitial);assert.deepEqual(JSON.parse([...prefs.values()][0]),{spacing:1.3,labels:'auto',edges:'auto'});
 assert.equal(JSON.stringify(S),before);
 assert.deepEqual(JSON.parse(JSON.stringify(ctx.api.settings({spacing:100,labels:'invalid',edges:'invalid'}))),{spacing:3,labels:'auto',edges:'auto'});
});
