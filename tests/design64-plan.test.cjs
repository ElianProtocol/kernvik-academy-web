const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../assets/plan63.js'),'utf8');
const css=fs.readFileSync(require.resolve('../assets/plan63.css'),'utf8');
class Node{
 constructor(tag){this.tagName=tag;this.children=[];this.attrs={};this.events={};this.dataset={};this.className='';this._text='';this.open=false;this.isConnected=true}
 set textContent(v){this._text=String(v);this.children=[]}get textContent(){return this._text+this.children.map(n=>n.textContent).join(' ')}
 append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}}
 replaceChildren(){this.children=[];this._text=''}
 setAttribute(k,v){this.attrs[k]=String(v)}addEventListener(k,f){this.events[k]=f}scrollIntoView(){this.scrolled=true}focus(){this.focused=true}
 querySelectorAll(q){return this.children.flatMap(n=>[(q[0]==='.'?n.className.split(' ').includes(q.slice(1)):n.tagName===q)?n:null,...n.querySelectorAll(q)].filter(Boolean))}querySelector(q){return this.querySelectorAll(q)[0]||null}
}
const date=i=>new Date(Date.UTC(2027,0,1+i)).toISOString().slice(0,10);
function fixture(){
 const next={kind:'theory',title:'Fixture lesson',route:'sysadmin/lesson-1',minutes:30,state:'remaining',description:'Fixture task',offline:true};
 const days=Array.from({length:181},(_,i)=>{const rest=i%7===2;return {date:date(i),week:Math.floor(i/7),month:date(i).slice(0,7),kind:rest?'rest':'study',title:rest?'Fixture rest':'Fixture',blocks:rest?[]:[next],total:rest?0:30,minimum:rest?0:10,minimumBlocks:rest?[]:[{...next,minutes:10}],actual:rest?null:'remaining',next:rest?null:next,lessonId:rest?null:'s1',stageId:'foundation'}});
 const months=Array.from({length:6},(_,i)=>{const id='2027-0'+(i+1);return {id,days:days.filter(d=>d.month===id).length,lessonCount:12,total:1200,focus:'Fixture focus',objective:'Fixture goal',coveredLessons:2,dstuTopics:4,englishDays:12,thesisDays:4,practiceDays:4}});
 const A=new Node('main'),S={meta:{fixture:true}},ctx={A,S,save(){throw Error('read-only plan attempted to save')}};
 const model={available:true,days,months,currentDate:date(45),todayInRange:true,totals:{lessons:95,coveredLessons:2,minutes:20000}};
 const window={KVProtected:true,location:{hash:'#plan63'},document:{createElement:t=>new Node(t)},KVPlan63Core:{model:()=>model},KVProgress:{writable:()=>true}};
 vm.runInNewContext(source,{window,Date,Intl});window.KVPlan63.init({});return {window,model,A,S,ctx};
}
test('default route presents current day and its action before full calendar and long overview; navigation opens calendar rail',()=>{
 const {window,model,A,ctx}=fixture();window.KVPlan63.render(ctx);const p=A.querySelector('.plan63'),layout=p.querySelector('.p63-layout'),main=layout.querySelector('.p63-main'),rail=layout.querySelector('.p63-rail'),day=main.querySelector('.p63-day');
 assert.equal(day.dataset.date,model.currentDate);assert.deepEqual(layout.children,[main,rail]);assert.equal(main.children[0].className,'p63-date-nav');
 assert(day.children.indexOf(day.querySelector('.p63-first'))<day.children.indexOf(day.querySelector('.p63-day-metrics')));
 assert.equal(day.querySelector('.p63-continue').href,'#sysadmin/lesson-1');assert.equal(p.querySelector('.p63-overview').open,false);assert.equal(p.querySelector('.p63-month-picker').open,false);assert.equal(p.querySelector('.p63-minimum').open,false);
 p.querySelector('.p63-calendar-jump').onclick();assert(rail.scrolled);assert(rail.querySelector('a').focused);
 assert.match(p.querySelector('.p63-overview').textContent,/Календарь фактических занятий/);assert.match(p.querySelector('.p63-overview').textContent,/не гарантирует квалификацию/);
});
test('all 181 exact dates render; prev/next remain in-range, six months reachable and progress never mutates',()=>{
 const {window,model,A,ctx,S}=fixture(),before=JSON.stringify(S);for(let i=0;i<181;i++){
  const d=model.days[i];window.location.hash='#plan63/'+d.date;window.KVPlan63.render(ctx,d.date);const p=A.querySelector('.plan63');assert.equal(p.querySelector('.p63-day').dataset.date,d.date);
  assert.equal(p.querySelector('.p63-prev')?.href,i>0?'#plan63/'+date(i-1):undefined);assert.equal(p.querySelector('.p63-next')?.href,i<180?'#plan63/'+date(i+1):undefined);assert.equal(p.querySelector('.p63-today').href,'#plan63/'+model.currentDate);
  const selected=p.querySelectorAll('.p63-daylink').filter(a=>a.attrs['aria-current']==='date');assert.equal(selected.length,1);assert.equal(selected[0].dataset.date,d.date);
  const months=p.querySelectorAll('.p63-month');assert.equal(months.length,6);assert.equal(months.filter(a=>a.attrs['aria-current']==='true').length,1);assert.equal(months.find(a=>a.attrs['aria-current']==='true').dataset.month,d.month);
  if(d.kind==='rest'){assert(p.querySelector('.p63-rest-note'));assert.equal(p.querySelector('.p63-continue'),null)}else{assert.equal(p.querySelector('.p63-continue').href,'#sysadmin/lesson-1');assert.equal(p.querySelectorAll('.p63-block').length,2)}
 }
 assert.equal(JSON.stringify(S),before);
});
test('locked progress, invalid date and unavailable plan preserve explicit warnings outside collapsed summaries',()=>{
 const {window,model,A,ctx}=fixture();window.KVProgress.writable=()=>false;window.KVPlan63.render(ctx,'2027-02-31');assert.equal(A.querySelector('.p63-hero').querySelector('.p63-note').attrs.role,'alert');assert.match(A.querySelector('.plan63').textContent,/Эта дата вне плана/);assert.equal(A.querySelector('.p63-day').dataset.date,model.currentDate);
 model.available=false;window.KVPlan63.render(ctx);assert.match(A.querySelector('.p63-hero').textContent,/Прежние курсы и результаты сохранены/);assert.equal(A.querySelector('.p63-layout'),null);assert.equal(A.querySelector('.p63-hero').querySelector('a').href,'#ready');
});
test('layout adapts to actual content width and keeps clear native focus/touch rules',()=>{
 assert.match(css,/container-type:inline-size/);assert.match(css,/@container\(min-width:860px\)[\s\S]*?\.p63-layout/);assert.match(css,/@container\(max-width:470px\)/);assert.match(css,/\.p63-date-nav \.btn[^}]*min-height:44px/);assert.match(css,/focus-visible/);assert.match(css,/prefers-reduced-motion/);
});
