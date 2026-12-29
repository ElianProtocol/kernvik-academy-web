const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../assets/plan63.js'),'utf8');
const css=fs.readFileSync(require.resolve('../assets/plan63.css'),'utf8');
class Node{
 constructor(tag){this.tagName=tag;this.children=[];this.attrs={};this.events={};this.dataset={};this.className='';this._text='';this.open=false;this.isConnected=true}
 set textContent(v){this._text=String(v);this.children=[]}get textContent(){return this._text+this.children.map(n=>n.textContent).join(' ')}
 append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}}
 prepend(...nodes){for(const n of nodes)n.parent=this;this.children.unshift(...nodes)}
 replaceChildren(){for(const n of this.children)n.disconnect();this.children=[];this._text=''}
 disconnect(){this.isConnected=false;for(const n of this.children)n.disconnect()}
 setAttribute(k,v){this.attrs[k]=String(v)}addEventListener(k,f){this.events[k]=f}scrollIntoView(options){this.scrolled=options||true}focus(options){this.focused=options||true}
 querySelectorAll(q){return this.children.flatMap(n=>[(q[0]==='.'?n.className.split(' ').includes(q.slice(1)):n.tagName===q)?n:null,...n.querySelectorAll(q)].filter(Boolean))}querySelector(q){return this.querySelectorAll(q)[0]||null}
}
const date=i=>new Date(Date.UTC(2027,0,1+i)).toISOString().slice(0,10);
function fixture(){
 const next={kind:'theory',title:'Fixture lesson',route:'sysadmin/lesson-1',minutes:30,state:'remaining',description:'Fixture task',offline:true};
 const days=Array.from({length:181},(_,i)=>{const rest=i%7===2;return {date:date(i),week:Math.floor(i/7),month:date(i).slice(0,7),kind:rest?'rest':'study',title:rest?'Fixture rest':'Fixture',blocks:rest?[]:[next],total:rest?0:30,minimum:rest?0:10,minimumBlocks:rest?[]:[{...next,minutes:10}],actual:rest?null:'remaining',next:rest?null:next,lessonId:rest?null:'s1',stageId:'foundation'}});
 const months=Array.from({length:6},(_,i)=>{const id='2027-0'+(i+1);return {id,days:days.filter(d=>d.month===id).length,lessonCount:12,total:1200,focus:'Fixture focus',objective:'Fixture goal',coveredLessons:2,dstuTopics:4,englishDays:12,thesisDays:4,practiceDays:4}});
 const A=new Node('main'),S={meta:{fixture:true}},ctx={A,S,save(){throw Error('read-only plan attempted to save')}};
 const model={available:true,days,months,currentDate:date(45),todayInRange:true,totals:{lessons:95,coveredLessons:2,minutes:20000}};
 const frames=[],window={KVProtected:true,requestAnimationFrame:fn=>frames.push(fn),location:{hash:'#plan63'},document:{createElement:t=>new Node(t)},KVPlan63Core:{model:()=>model},KVProgress:{writable:()=>true}};
 vm.runInNewContext(source,{window,Date,Intl});window.KVPlan63.init({});return {window,model,A,S,ctx,frames,flush(){while(frames.length)frames.shift()()}};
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

// Date navigation uses real anchor hash changes: the shell replaces the DOM and
// scrolls to the top synchronously, then the day view restores relevant focus.
function select(h,a,e={button:0}){const target=a.href.slice(1);a.events.click?.(e);h.window.location.hash='#'+target;h.window.KVPlan63.render(h.ctx,target.split('/')[1]);h.flush();return h.A.querySelector('.p63-day')}
test('week/day/month selections focus the chosen day after the shell render; initial/deep links are left alone',()=>{
 const h=fixture(),{window,A,ctx,S}=h,before=JSON.stringify(S);window.KVPlan63.render(ctx);assert.equal(h.frames.length,0);
 const a=A.querySelectorAll('.p63-daylink').find(a=>a.dataset.date!==h.model.currentDate),d=select(h,a);assert.equal(d.dataset.date,a.dataset.date);assert(d.scrolled);assert(d.querySelector('h2').focused);assert.equal(d.querySelector('h2').attrs.tabindex,'-1');
 const month=A.querySelectorAll('.p63-month').at(-1);const june=select(h,month);assert.equal(june.dataset.date,'2027-06-01');assert(june.scrolled);assert(june.querySelector('h2').focused);
 const week=A.querySelector('.p63-next-week'),afterWeek=select(h,week);assert(afterWeek.scrolled);assert(afterWeek.querySelector('h2').focused);
 window.KVPlan63.render(ctx,afterWeek.dataset.date);assert.equal(h.frames.length,0);assert(!A.querySelector('.p63-day').querySelector('h2').focused);
 window.location.hash='#plan63/2027-02-01';window.KVPlan63.render(ctx,'2027-02-01');assert.equal(h.frames.length,0);assert.equal(JSON.stringify(S),before);
});
test('previous/next retain their new navigation control focus for repeated keyboard activation, with heading fallback at the ends',()=>{
 const h=fixture(),{window,A,ctx}=h;window.location.hash='#plan63/2027-06-28';window.KVPlan63.render(ctx,'2027-06-28');
 let day=select(h,A.querySelector('.p63-next'));assert.equal(day.dataset.date,'2027-06-29');assert(A.querySelector('.p63-date-nav').scrolled);assert(A.querySelector('.p63-next').focused);assert(!day.querySelector('h2').focused);
 day=select(h,A.querySelector('.p63-next'));assert.equal(day.dataset.date,'2027-06-30');assert.equal(A.querySelector('.p63-next'),null);assert(day.querySelector('h2').focused);
 day=select(h,A.querySelector('.p63-prev'));assert.equal(day.dataset.date,'2027-06-29');assert(A.querySelector('.p63-prev').focused);
});
test('modified clicks, stale date intents and stale animation frames never steal focus or mutate progress',()=>{
 const h=fixture(),{window,A,ctx,S}=h,before=JSON.stringify(S);window.KVPlan63.render(ctx);
 const a=A.querySelector('.p63-next'),target=a.href.slice('#plan63/'.length);a.events.click?.({button:0,ctrlKey:true});window.location.hash=a.href;window.KVPlan63.render(ctx,target);assert.equal(h.frames.length,0);
 const next=A.querySelector('.p63-next');next.events.click?.({button:0});window.location.hash='#settings';window.KVPlan63.decorate(ctx,'settings');window.location.hash=next.href;window.KVPlan63.render(ctx,next.dataset.date);assert.equal(h.frames.length,0);
 const pending=A.querySelector('.p63-next');pending.events.click?.({button:0});window.location.hash=pending.href;window.KVPlan63.render(ctx,pending.dataset.date);const detached=A.querySelector('.p63-day');assert.equal(h.frames.length,1);window.KVPlan63.render(ctx,pending.dataset.date);h.flush();assert(!detached.scrolled&&!detached.querySelector('h2').focused);assert(!A.querySelector('.p63-day').querySelector('h2').focused);assert.equal(JSON.stringify(S),before);
});

test('real PC guide is presented as instructions and preserves exact date return',()=>{
 const {window,model,A,ctx,S}=fixture(),before=JSON.stringify(S),day=model.days[1];const b={kind:'practice',title:'Real check',route:'real60/linux-terminal',minutes:60,state:'planned',description:'Use your own test files.',requiresPC:true,offline:true};Object.assign(day,{kind:'pc',title:'PC day',blocks:[b],minimumBlocks:[b],next:b,total:60,minimum:60});
 window.location.hash='#plan63/'+day.date;window.KVPlan63.render(ctx,day.date);const next=A.querySelector('.p63-continue');assert.equal(next.href,'#real60/linux-terminal');assert.match(next.textContent,/Открыть инструкцию/);assert.match(A.querySelector('.p63-day').textContent,/Реальный ПК/);next.events.click({button:0});for(const a of A.querySelectorAll('a'))assert(!/^#(?:study|homelab|exam49|portfolio50|interview50|workshift50)/.test(a.href));A.replaceChildren();window.location.hash=next.href;window.KVPlan63.decorate(ctx,'real60/linux-terminal');assert.equal(A.querySelector('.p63-return').querySelector('a').href,'#plan63/'+day.date);assert.equal(JSON.stringify(S),before);
});
