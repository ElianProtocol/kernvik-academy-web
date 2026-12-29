const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=n=>fs.readFileSync(require.resolve('../assets/'+n),'utf8');
class Node{
 constructor(tag){this.tagName=tag;this.children=[];this.attrs={};this.events={};this.dataset={};this.className='';this._text='';this.open=false;this.isConnected=true}
 set textContent(v){this._text=String(v);this.children=[]}get textContent(){return this._text+this.children.map(n=>n.textContent).join(' ')}
 append(...nodes){for(const x of nodes){const n=typeof x==='string'?new Node('span'):x;if(typeof x==='string')n.textContent=x;n.remove();n.parent=this;this.children.push(n)}}
 prepend(n){n.remove();n.parent=this;this.children.unshift(n)}after(n){n.remove();n.parent=this.parent;this.parent.children.splice(this.parent.children.indexOf(this)+1,0,n)}
 remove(){if(this.parent){this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null}}
 replaceChildren(){for(const n of this.children)n.parent=null;this.children=[];this._text=''}
 setAttribute(k,v){this.attrs[k]=String(v)}addEventListener(k,f){this.events[k]=f}scrollIntoView(){}focus(){}
 querySelectorAll(q){return this.children.flatMap(n=>[(q[0]==='.'?n.className.split(' ').includes(q.slice(1)):q[0]==='#'?n.id===q.slice(1):n.tagName===q)?n:null,...n.querySelectorAll(q)].filter(Boolean))}querySelector(q){return this.querySelectorAll(q)[0]||null}
}
function fixture({unavailable=false,blocked=false,complete=false}={}){
 const stage={id:'s-test',title:'Fixture stage',objective:'Fixture goal retained',result:'Fixture expected result',total:3,covered:2,direct:1,shared:1,remaining:1,lessons:[{title:'Fixture lesson',route:'sysadmin/lesson-17',available:true,state:'remaining'}],references:[],practice:[],checks:['Fixture check'],next:{kind:'lesson',title:'Fixture lesson',route:'sysadmin/lesson-17',available:true}};
 const second={...stage,id:'s-next',title:'Other fixture stage',next:{kind:'complete'},lessons:[]};
 const extra={...stage,id:'s-extra',title:'Extra fixture stage',next:{kind:'complete'},lessons:[]};
 const phases=[{id:'base',title:'Core',kind:'base',stages:[stage,second],total:3,covered:2},{id:'extra',title:'Extra',kind:'extra',stages:[extra],total:3,covered:0}];
 const current=complete?{kind:'complete'}:{phaseId:'base',stageId:'s-test',...stage.next};const model=unavailable?{available:false}:{available:true,phases,current,total:3,covered:2,direct:1,shared:1,remaining:1};
 const A=new Node('main'),host=new Node('section'),old=new Node('a');old.href='#legacy';host.append(old);A.append(host);
 const S={meta:{}},ctx={A,S,save(){throw Error('must not save on navigation')}};
 const window={KVProtected:true,KVProgress:{writable:()=>!blocked},location:{hash:'#home'},document:{createElement:t=>new Node(t)},KVPath62Core:{model:()=>model},KVCampaign61:{model:()=>({en:[],dstu:[],xp:0,rank:{level:1,title:'Fixture'}})}};
 for(const name of ['path62.js','plan63.js'])vm.runInNewContext(src(name),{window,Date,Intl});window.KVPath62.init({});window.KVPlan63.init({});return {window,A,host,old,ctx,S,stage}
}
test('Learning home presents next action before optional mission detail; course cards remain visible',()=>{
 const {window,A,host,old,ctx,S,stage}=fixture(),before=JSON.stringify(S);window.KVPath62.organizeHome(ctx,host);window.KVPlan63.decorate(ctx,'home');
 const home=host.querySelector('.path62-home'),hero=home.querySelector('.p62-hero'),mission=home.querySelector('.p62-current'),next=mission.querySelector('.p62-next'),info=mission.querySelector('.p62-mission-info'),actions=mission.querySelector('.p62-actions');
 assert.equal(home.children[0],hero);assert.equal(home.children[1],mission);assert.ok(home.querySelector('.p63-shortcut'));assert.equal(next.href,'#sysadmin/lesson-17');assert.equal(next.events.click instanceof Function || typeof next.events.click==='function',true);assert.ok(next.className.split(' ').includes('primary'));assert.ok(mission.children.indexOf(actions)<mission.children.indexOf(info));assert.equal(info.open,false);assert.match(info.textContent,/Fixture goal retained/);assert.match(info.textContent,/Fixture expected result/);assert.equal(mission.querySelector('h2').textContent,stage.next.title);
 assert.equal(hero.querySelector('progress').value,2);assert.equal(hero.querySelector('progress').max,3);assert.match(hero.textContent,/1 прямых/);assert.match(hero.textContent,/1 по связям/);
 const links=home.querySelectorAll('a').map(a=>a.href);for(const target of ['#path62/s-test','#path62','#plan63','#repeat50/5','#ready'])assert.ok(links.includes(target),target);
 assert.ok(!links.includes('#campaign61/awards'));assert.equal(home.querySelector('.p62-xp'),null);assert.equal(host.querySelector('.p62-directory'),null);assert.equal(host.children[0],home);assert.equal(host.children[1],old);assert.equal(old.href,'#legacy');assert.equal(JSON.stringify(S),before);
 window.KVPath62.organizeHome(ctx,host);assert.equal(host.querySelectorAll('.path62-home').length,1);
});
test('Main map retains collapsed stations, lesson actions and optional route opening',()=>{
 const {window,A,ctx,S}=fixture(),before=JSON.stringify(S);window.location.hash='#path62';window.KVPath62.render(ctx);
 const details=A.querySelectorAll('.p62-station');assert.equal(details.length,3);assert.ok(details.every(d=>!d.open));details[0].open=true;details[0].events.toggle();assert.ok(details[0].querySelector('.p62-station-body'));assert.ok(details[0].querySelectorAll('a').some(a=>a.href==='#sysadmin/lesson-17'));assert.match(details[0].textContent,/Fixture check/);const pc=details[0].querySelector('.p62-more-practice');assert.ok(pc&&!pc.open);assert.match(pc.textContent,/на ПК/);assert.equal(pc.querySelectorAll('a').length,0);details[1].open=true;details[1].events.toggle();assert.equal(details[0].open,false);assert.equal(details[1].open,true);
 window.location.hash='#path62/s-extra';window.KVPath62.render(ctx,'s-extra');assert.equal(A.querySelector('.p62-extra-list').open,true);assert.equal(A.querySelectorAll('.p62-station').filter(d=>d.open).length,1);assert.equal(A.querySelectorAll('.p62-station').find(d=>d.open).dataset.stageId,'s-extra');assert.equal(JSON.stringify(S),before);
});
test('Missing or blocked progress copy and completed course retain explicit routes',()=>{
 for(const opts of [{unavailable:true},{blocked:true},{complete:true}]){const {window,A,ctx,host}=fixture(opts);window.KVPath62.organizeHome(ctx,host);const home=A.querySelector('.path62-home');const links=home.querySelectorAll('a').map(a=>a.href);if(opts.unavailable){assert.ok(links.includes('#ready'));assert.ok(links.includes('#sysadmin'));assert.equal(home.querySelector('.p62-next'),null)}else if(opts.blocked){assert.equal(home.querySelector('.p62-warning').attrs.role,'status');assert.ok(links.includes('#sysadmin/lesson-17'))}else{assert.ok(links.includes('#repeat50'));assert.match(home.querySelector('.p62-current').textContent,/Проверь освоенные этапы/)}}
});
