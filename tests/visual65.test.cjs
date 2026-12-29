const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('node:vm');
const src=fs.readFileSync(require.resolve('../assets/visual65.js'),'utf8'),src59=fs.readFileSync(require.resolve('../assets/visual59.js'),'utf8');
class Node{
 constructor(tag,ns=null){this.tagName=tag.toUpperCase();this.ns=ns;this.attrs={};this.children=[];this.dataset={};this.className='';this._text='';this.open=false;this.hidden=false}
 set textContent(v){this._text=String(v);this.children=[]}get textContent(){return this._text+this.children.map(n=>n.textContent).join(' ')}
 append(...nodes){for(const x of nodes){x.parent=this;this.children.push(x)}}prepend(n){n.parent=this;this.children.unshift(n)}
 after(n){n.parent=this.parent;this.parent.children.splice(this.parent.children.indexOf(this)+1,0,n)}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null}
 setAttribute(k,v){this.attrs[k]=String(v)}getAttribute(k){return this.attrs[k]??null}
 querySelectorAll(q){return all(this).slice(1).filter(n=>q.split(',').some(s=>{s=s.trim().split(' ').at(-1);return s.startsWith('.')?(n.className+' '+(n.attrs.class||'')).split(' ').includes(s.slice(1)):n.tagName===s.toUpperCase()}))}
 querySelector(q){return this.querySelectorAll(q)[0]||null}
}
const all=n=>[n,...n.children.flatMap(all)],bank=lessons=>({version:1,lessons}),item=(kind)=>({title:'Учебный пример',kind,items:[['Сервер','Объяснение 1'],['Клиент','Объяснение 2']],caption:'Это только пример'});
function harness(protectedPage=true){const body=new Node('main'),host=new Node('section'),opening=new Node('p');host.append(opening);body.append(host);const window={KVProtected:protectedPage,document:{createElement:t=>new Node(t),createElementNS:(ns,t)=>new Node(t,ns),querySelectorAll:q=>body.querySelectorAll(q)}};vm.runInNewContext(src59,{window});vm.runInNewContext(src,{window});return {window,api:window.KVVisual65,body,host,opening}}
test('strict custom cards, allowed routes, bounded sizes and explicit edges',()=>{const {api}=harness();
 const t={...item('table'),columns:['Источник','Назначение'],rows:[['A','B']]};
 const c={...item('topology'),links:[[0,1,'Запрос']]};assert(api.valid(bank({i1:[c,t]})));
 for(const bad of [{...c,links:[[0,2,'Нет такого узла']]},{...c,links:[[0,1,'']]},{...c,links:[[-1,0,'Нет']]},{...c,body:'лишнее'},{...c,html:'<script>'},{...t,rows:[['A']]},{...t,columns:['A']},{...t,rows:[['A','B','C']]},{...item('terminal'),body:'x'.repeat(1801)},{...c,items:[['Сервер','x'.repeat(361)],['Клиент','ответ']]}])assert(!api.valid(bank({i1:[bad]})));
 assert(!api.valid(bank({s130:[c]})));assert(!api.valid(bank({i1:[]})));assert(!api.valid(bank({i1:[c,c,c]})));
});
test('authorized private bank, fallback only, no mutation or stale rendering',()=>{const t=harness(false),old=bank({i1:[item('flow')],s0:[item('stack')]}),custom=bank({i1:[item('terminal')]});
 assert.equal(t.api.init(old,custom),false);assert.equal(t.api.mount(t.host,'i1'),null);
 t.window.KVProtected=true;assert(t.api.init(old,custom));assert.equal(t.api.cards('i1')[0].kind,'terminal');assert.equal(t.api.cards('s0')[0].kind,'layers');assert.equal(old.lessons.s0[0].kind,'stack');
 const a=t.api.cards('i1');a[0].caption='changed';assert.notEqual(t.api.cards('i1')[0].caption,'changed');
 const pane=t.api.mount(t.host,'i1');assert.equal(t.host.children[1],pane);assert(pane.open);assert.equal(pane.getAttribute('data-reader57'),'skip');assert.equal(t.api.mount(t.host,'i1'),pane);assert.equal(pane.querySelectorAll('figure').length,1);pane.ontoggle();assert.equal(pane.querySelectorAll('figure').length,1);
 t.window.KVRecoveryLimited=true;assert.equal(t.api.mount(t.host,'i1'),null);assert.equal(t.api.cards('i1').length,0);assert.equal(t.api.init(old,custom),false);assert.equal(t.body.querySelector('.visual65'),null);
});
test('layouts differ structurally, explicit topology links only and no markup injection',()=>{const t=harness();
 const kinds=['topology','terminal','device','timeline','comparison','layers','decision','table','example'];const lesson={};for(let i=0;i<kinds.length;i++){let c=item(kinds[i]);if(c.kind==='topology')c.links=[[1,0,'Ответ']];if(c.kind==='terminal')c.body='$ test\noutput';if(c.kind==='table'){c.columns=['A','B'];c.rows=[['x','y']]}if(c.kind==='example')c.body='A is B';lesson['i'+(i+1)]=[c]}assert(t.api.init(null,bank(lesson)));
 const signatures=new Set();for(let i=0;i<kinds.length;i++){const pane=t.api.mount(t.host,'i'+(i+1));const fig=pane.querySelector('figure');assert(fig.className.includes('v65-'+kinds[i]));const art=fig.querySelector('.v65-art');signatures.add(JSON.stringify(all(art).map(n=>n.tagName)));assert(fig.querySelector('figcaption'));if(kinds[i]==='topology'){assert.equal(art.querySelectorAll('.v65-link-path').length,1);assert(art.textContent.includes('Ответ'))}if(kinds[i]==='decision')assert.equal(art.querySelectorAll('.v65-link-path').length,0)}
 assert(signatures.size>=7);
 const unsafe={...item('device'),title:'<script>alert(1)</script>',items:[['<img src=x onerror=alert(1)>','safe'],['Term','Text']]};assert(t.api.init(null,bank({i1:[unsafe]})));const pane=t.api.mount(t.host,'i1');assert(pane.textContent.includes('<script>'));assert.equal(pane.querySelectorAll('script').length,0);assert.equal(pane.querySelectorAll('img').length,0);
 const b=pane.querySelector('.v65-recall');assert(b);b.onclick();assert.equal(b.getAttribute('aria-expanded'),'false');assert(pane.querySelectorAll('.v65-detail').every(n=>n.hidden));b.onclick();assert(pane.querySelectorAll('.v65-detail').every(n=>!n.hidden));
});
