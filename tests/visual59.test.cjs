const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../assets/visual59.js'),'utf8');
class Node{
 constructor(tag,ns=null){this.tagName=tag.toUpperCase();this.ns=ns;this.attrs={};this.children=[];this.dataset={};this.className='';this._text='';this.hidden=false;this.open=false}
 set textContent(v){this._text=String(v);this.children=[]}get textContent(){return this._text+this.children.map(n=>n.textContent).join(' ')}
 append(...nodes){for(const x of nodes){x.parent=this;this.children.push(x)}}prepend(n){n.parent=this;this.children.unshift(n)}
 after(n){n.parent=this.parent;this.parent.children.splice(this.parent.children.indexOf(this)+1,0,n)}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null}
 setAttribute(k,v){this.attrs[k]=String(v)}getAttribute(k){return this.attrs[k]??null}
 querySelectorAll(q){return all(this).slice(1).filter(n=>q.startsWith('.')?(n.className+' '+(n.attrs.class||'')).split(' ').includes(q.slice(1)):n.tagName===q.toUpperCase())}
 querySelector(q){return this.querySelectorAll(q)[0]||null}
}
const all=n=>[n,...n.children.flatMap(all)],kind=['flow','compare','stack','annotated','cycle','tree'];
const card=(kind,n=4)=>({title:'Учебный рисунок '+kind,kind,items:Array.from({length:n},(_,i)=>['Краткий элемент '+i,'Объяснение элемента '+i]),caption:'Учебная схема показывает связь элементов.'});
const bank=lessons=>({version:1,lessons});
function harness(protectedPage=true){
 const body=new Node('main'),host=new Node('section'),heading=new Node('h2'),start=new Node('button');heading.className='guide45-heading';heading.textContent='Основная тема';start.textContent='Практика';host.append(heading,start);body.append(host);
 const window={KVProtected:protectedPage,document:{createElement:t=>new Node(t),createElementNS:(ns,t)=>new Node(t,ns),querySelectorAll:q=>body.querySelectorAll(q)}};
 vm.runInNewContext(source,{window});
 return {api:window.KVVisual59,window,body,host,heading,start};
}
test('strict optional private schema with bounded IDs, shapes, text and exact completeness',()=>{
 const {api}=harness();
 assert.equal(api.valid(bank({i1:[card('flow')],s129:[],t112:[card('tree',2)]})),true);
 assert.equal(api.complete(bank({i1:[card('flow')]})),false);
 const lessons={};for(const [p,start,n] of [['i',1,38],['s',0,130],['d',0,75],['e',0,30],['et',0,6],['g',0,24],['t',0,113]])for(let i=0;i<n;i++)lessons[p+(start+i)]=[card('flow',2)];
 assert.equal(Object.keys(lessons).length,416);assert.equal(api.complete(bank(lessons)),true);
 const {t112,...withoutLast}=lessons;assert.equal(api.valid(bank(withoutLast)),true);assert.equal(api.complete(bank(withoutLast)),false);
 assert.equal(api.valid(bank({...lessons,t112:[]})),true);assert.equal(api.complete(bank({...lessons,t112:[]})),false);
 lessons.g23=[];assert.equal(api.valid(bank(lessons)),true);assert.equal(api.complete(bank(lessons)),false);
 for(const k of ['i0','i39','s130','d75','e30','et6','g24','t113','__proto__','bad'])assert.equal(api.valid(bank(Object.fromEntries([[k,[card('flow')]]]))),false,k);
 assert.equal(api.valid(bank({i1:[card('flow'),card('tree'),card('stack')]})),false);
 assert.equal(api.valid(bank({i1:[card('flow',1)]})),false);assert.equal(api.valid(bank({i1:[card('flow',7)]})),false);
 assert.equal(api.valid(bank({i1:[{...card('flow'),kind:'unknown'}]})),false);
 assert.equal(api.valid(bank({i1:[{...card('flow'),caption:'\n'}]})),false);
 assert.equal(api.valid(bank({i1:[{...card('flow'),title:'x'.repeat(101)}]})),false);
 assert.equal(api.valid(bank({i1:[{...card('flow'),extra:'bad'}]})),false);
});
test('mount only in authenticated authorized context; lazy visual gallery and reader scope idempotent',()=>{
 const t=harness(false),b=bank({i1:[card('flow'),card('compare')]});
 assert.equal(t.api.init(b),false);assert.equal(t.api.mount(t.host,'i1'),null);
 t.window.KVProtected=true;assert.equal(t.api.init(b),true);assert.equal(t.api.mount(t.host,'s1'),null);
 const gallery=t.api.mount(t.host,'i1');assert.ok(gallery);assert.equal(t.host.children[1],gallery);assert.equal(t.host.children[2],t.start);
 assert.equal(gallery.getAttribute('data-reader57'),'skip');assert.equal(gallery.tagName,'DETAILS');assert.equal(gallery.open,false);assert.equal(gallery.querySelectorAll('figure').length,0);
 gallery.open=true;gallery.ontoggle();assert.equal(gallery.querySelectorAll('figure').length,2);gallery.ontoggle();assert.equal(gallery.querySelectorAll('figure').length,2);assert.equal(t.api.mount(t.host,'i1'),gallery);
 const btn=all(gallery).find(n=>n.className==='v59-toggle'),explanations=all(gallery).filter(n=>n.id?.includes('-detail-'));
 assert.equal(btn.getAttribute('aria-expanded'),'true');btn.onclick();assert.equal(btn.getAttribute('aria-expanded'),'false');assert.ok(explanations.slice(0,4).every(n=>n.hidden));assert.ok(explanations.slice(4).every(n=>!n.hidden));btn.onclick();assert.ok(explanations.every(n=>!n.hidden));
 assert.equal(t.api.init(null),false);assert.equal(t.host.querySelector('.visual59'),null);assert.equal(t.api.mount(t.host,'i1'),null);
 t.window.KVRecoveryLimited=true;assert.equal(t.api.init(b),false);
});
test('all six kinds create distinct SVG visual structures, accessible captions and exact full labels without markup injection',()=>{
 const t=harness(),b=bank(Object.fromEntries(kind.map((k,i)=>['i'+(i+1),[card(k,i===0?6:4)]])));
 assert.ok(t.api.init(b));
 const signatures=new Set();
 kind.forEach((k,i)=>{
  const section=t.api.mount(t.host,'i'+(i+1));section.open=true;section.ontoggle();
  const figure=section.querySelector('figure'),drawing=all(figure).find(n=>n.getAttribute('role')==='img');
  assert.equal(drawing.ns,'http://www.w3.org/2000/svg');assert.equal(drawing.getAttribute('viewBox'),'0 0 480 320');assert.ok(drawing.querySelector('title'));assert.ok(drawing.querySelector('desc'));assert.ok(drawing.getAttribute('aria-labelledby'));
  const shapes=all(drawing).filter(n=>['RECT','PATH','ELLIPSE','CIRCLE'].includes(n.tagName)&&!(n.attrs.r==='0.8'));
  assert.ok(shapes.length>5,k);signatures.add(JSON.stringify(shapes.map(n=>[n.tagName,n.attrs.d,n.attrs.cx,n.attrs.cy,n.attrs.x,n.attrs.y])));
  assert.ok(figure.querySelector('figcaption').textContent.includes('связь'));assert.equal(figure.querySelectorAll('li').length,i===0?6:4);
 });
 assert.equal(signatures.size,6);
 const unsafe=card('annotated',2);unsafe.items[0]=['<script>alert(1)</script>','<img src=x onerror=alert(1)>'];
 assert.equal(t.api.init(bank({e0:[unsafe]})),true);const gallery=t.api.mount(t.host,'e0');gallery.open=true;gallery.ontoggle();
 assert.ok(gallery.textContent.includes('<script>'));assert.equal(gallery.querySelectorAll('script').length,0);assert.equal(gallery.querySelectorAll('img').length,0);
});
test('stale lazy section cannot render a reinitialized private bank',()=>{
 const t=harness(),first=bank({i1:[card('flow')]}),second=bank({i1:[card('tree')]});
 assert.ok(t.api.init(first));const old=t.api.mount(t.host,'i1');assert.ok(t.api.init(second));old.open=true;old.ontoggle();assert.equal(old.querySelectorAll('figure').length,0);const now=t.api.mount(t.host,'i1');now.open=true;now.ontoggle();assert.match(now.textContent,/Иерархия/)
});

test('annotated observations have a neutral unnumbered topic and evenly spaced undirected peer callouts',()=>{
 const t=harness();
 for(let n=2;n<=6;n++){
  assert.ok(t.api.init(bank({i1:[card('annotated',n)]})));const section=t.api.mount(t.host,'i1');section.open=true;section.ontoggle();
  const drawing=all(section).find(x=>x.getAttribute('role')==='img');const topics=drawing.querySelectorAll('.v59-topic');assert.equal(topics.length,1);assert.equal(topics[0].getAttribute('aria-hidden'),'true');assert.equal(topics[0].querySelectorAll('text').length,0);
  const numbers=drawing.querySelectorAll('.v59-orbit-number');assert.equal(numbers.length,n);assert.deepEqual(numbers.map(x=>x.textContent),Array.from({length:n},(_,i)=>String(i+1)));
  for(const [i,node] of numbers.entries()){const a=-Math.PI/2+i*Math.PI*2/n;assert.ok(Math.abs((Number(node.attrs.x)-240)/152-Math.cos(a))<.001);assert.ok(Math.abs((Number(node.attrs.y)-157)/100-Math.sin(a))<.001)}
  const spokes=drawing.querySelectorAll('.v59-dashed');assert.equal(spokes.length,n);assert.ok(spokes.every(x=>x.getAttribute('marker-end')===null));assert.equal(section.querySelectorAll('li').length,n);
 }
});
