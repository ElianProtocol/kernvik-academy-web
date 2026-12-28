const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(require.resolve('../assets/integrated.js'),'utf8');
class Node{
 constructor(tag,cls='',id=''){this.tagName=tag;this.className=cls;this.id=id;this.children=[];this.attrs={};this.open=false}
 remove(){if(this.parent){this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null}}
 append(...nodes){for(const node of nodes){node.remove();node.parent=this;this.children.push(node)}}
 prepend(n){n.remove();n.parent=this;this.children.unshift(n)}
 before(n){n.remove();n.parent=this.parent;this.parent.children.splice(this.parent.children.indexOf(this),0,n)}
 querySelector(q){for(const n of this.children){if(q.startsWith('.')?n.className.split(' ').includes(q.slice(1)):q.startsWith('#')?n.id===q.slice(1):n.tagName===q)return n;const child=n.querySelector(q);if(child)return child}return null}
 contains(n){return this===n||this.children.some(c=>c.contains(n))}
 setAttribute(k,v){this.attrs[k]=v}
}
function fixture(hash){const window={};const location={hash};vm.runInNewContext(src.slice(src.indexOf('function createStudyTools64'),src.indexOf('function library25'))+'\nwindow.api={studyFlow64,placeStudyBar64}',{window,location,document:{createElement:t=>new Node(t)}});return {A:new Node('main'),api:window.api,location}}
test('lesson controls move as original nodes behind heading and into a closed disclosure, exact return remains first',()=>{
 const {A,api}=fixture('#lesson/1'),back=new Node('nav','p63-return'),header=new Node('h1'),tools=new Node('div','tools25'),tutor=new Node('details','tutor44'),layout=new Node('div','lesson-layout'),mastery=new Node('section','mastery54-lesson'),reading=new Node('div','reading'),status=new Node('section','kv49-lesson-status');
 const click=()=>42;tools.onclick=click;layout.append(mastery,reading);A.append(back,tools,tutor,header,status,layout);
 api.studyFlow64(A,'lesson');const panel=A.querySelector('.study64-tools'),body=panel.querySelector('.study64-tools-body');
 assert.equal(A.children[0],back);assert.equal(A.children[1],header);assert.equal(A.children[2],panel);assert.equal(A.children[3],layout);assert.equal(panel.open,false);assert.equal(panel.attrs['data-reader57'],'skip');assert.equal(body.querySelector('.tools25'),tools);assert.equal(tools.onclick,click);assert.equal(body.querySelector('.mastery54-lesson'),mastery);assert.equal(layout.children[0],reading);
 api.studyFlow64(A,'lesson');assert.equal(A.children.filter(n=>n.className==='study64-tools').length,1);assert.equal(body.children.length,4)
});
test('sysadmin lesson groups controls before reading, does not alter lab route; dynamic English bookmark goes beneath heading',()=>{
 const {A,api,location}=fixture('#sysadmin/lesson-3'),bar=new Node('div','tools25'),sa=new Node('div','sa-page'),header=new Node('section','sa-header'),reading=new Node('section','sa-reading');A.append(bar,sa);sa.append(header,reading);
 api.studyFlow64(A,'sysadmin');assert.equal(sa.children[0],header);assert.equal(sa.children[1].className,'study64-tools');assert.equal(sa.children[2],reading);assert.equal(A.querySelector('.tools25'),bar);
 location.hash='#sysadmin/lab-0';const B=new Node('main'),lab=new Node('div','tools25');B.append(lab);api.studyFlow64(B,'sysadmin');assert.equal(B.children[0],lab);
 const E=new Node('main'),section=new Node('section'),h=new Node('h1'),en=new Node('div','','en-body'),bookmark=new Node('div','tools25');E.append(section);section.append(h,en);api.placeStudyBar64(E,bookmark,'english');assert.equal(section.children[0],h);assert.equal(section.children[1].className,'study64-tools');assert.equal(section.children[2],en);assert.equal(E.querySelector('.tools25'),bookmark)
});
