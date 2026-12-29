/* Chapter navigation is a DOM-only enhancement of the authorized lesson.
   It never changes grading, content data, route hashes or saved progress. */
(function(root){'use strict';
 const state=new WeakMap(),observers=new WeakMap(),focusState=new WeakMap();
 const heading=(container)=>container?.querySelector(':scope > h2,:scope > h3,:scope > summary');
 const excludes='.chapter65-nav,.chapter65-jumps,.readbar38,.tools25,.study64-tools,[data-reader57="skip"],.visual59,.v59-gallery,.visual65,.v65-gallery,.tabs45,.body45,.recall47,.sa-question,.sa-flash,.quiz,.mem-lesson-add,.dguide,.dex,.lv-section,.mastery54-lesson,form';
 const make=(doc,tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
 function routeHost(A,path){
  if(/^lesson\/\d+$/.test(path))return {host:A.querySelector('.reading'),kind:'ib'};
  if(/^sysadmin\/lesson-\d+$/.test(path))return {host:A.querySelector('.sa-page:has(.sa-reading)'),kind:'sa'};
  if(/^english(?:\/(?:day|it)\d+)?$/.test(path)){const host=A.querySelector('#en-body');return {host,kind:'en'};}
  if(/^dstu\/read\/\d+(?:\/(?:all|\d+))?$/.test(path))return {host:A.querySelector('#booktext'),kind:'book'};
  if(/^dstu\/lesson\/\d+$/.test(path))return {host:A.querySelector('#dstu'),kind:'dstu'};
  if(/^campus\/en-\d+$/.test(path))return {host:A.querySelector('.campus44 > .panel39'),kind:'campus'};
  if(/^study\/read-\d+$/.test(path))return {host:A.querySelector('.reader38'),kind:'study'};
  return {};
 }
 // Split plain prose only at a real sentence boundary with a sufficiently
 // long preceding block; keep punctuation, whitespace and textContent exact.
 // Never split code, existing inline markup, enumerations or short paragraphs.
 function pieces(s){
  if(typeof s!=='string'||s.length<440)return [s];
  const boundaries=[];const re=/[.!?…][»”"]?\s+(?=[А-ЯЁA-Z])/gu;let m;
  while((m=re.exec(s))){
   const end=m.index+m[0].length,prior=s.slice(Math.max(0,m.index-12),m.index+1);
   if(/(?:^|[\s(])(?:[A-ZА-ЯЁ]|\d+|т\.\s?[едкн]|им|рис|см|г|стр|руб|мин|сек)\.$/iu.test(prior))continue;
   boundaries.push(end)
  }
  let start=0,out=[];
  for(const end of boundaries){if(end-start>=220&&s.length-end>=140){out.push(s.slice(start,end));start=end}}
  if(!out.length)return [s];out.push(s.slice(start));return out
 }
 function split(host){
  for(const p of host.querySelectorAll('p')){
   if(p.closest(excludes)||p.children.length||p.childNodes.length!==1||p.firstChild.nodeType!==3||p.classList.contains('muted')||p.classList.contains('chapter65-prose'))continue;
   // Only the actual explanatory text, not instructions or examples which
   // may contain command syntax. Preserve each paragraph as a single node.
   if(!p.closest('.study-chapter,.foundation45,.guide45,.sa-source,.sa-reading,.bookpart,.dshort,.reader38,#en-body,.campus44 .panel39 > p.text39'))continue;
   const chunks=pieces(p.textContent);if(chunks.length<2)continue;
   p.classList.add('chapter65-prose');p.replaceChildren(...chunks.map(s=>make(p.ownerDocument,'span','chapter65-paragraph-piece',s)))
  }
 }
 function entries(host,kind){
  const list=[],seen=new Set();
  function add(target,label,part=''){
   if(!target||seen.has(target))return;
   const text=String(label||heading(target)?.textContent||'').trim().replace(/\s+/gu,' ').slice(0,200);
   if(!text)return;
   seen.add(target);list.push({target,title:text,part})
  }
  const guide=host.querySelector('.guide45');
  if(guide&&!guide.matches('a')){
   const intro=guide.querySelector('.foundation45')||guide.querySelector('.guide45-heading');
   if(intro)add(intro,'Основы темы','theory');
   if(kind==='campus')for(const h of guide.querySelectorAll(':scope > h3'))add(h,h.textContent,'theory')
   for(const node of guide.querySelectorAll(':scope > details,:scope > .foundation45 > details')){
    if(node.matches('.visual59,.visual65')){add(node,'Иллюстрации и схемы','theory');continue}
    const h=heading(node);if(!h||!/^Подробно/.test(h.textContent))continue;
    const topics=[...node.querySelectorAll(':scope > h3')];
    if(topics.length){for(const topic of topics)add(topic,topic.textContent,'theory')}else add(node,h.textContent,'theory')
   }
  }
  if(kind==='ib'){
   for(const n of host.querySelectorAll('.study-chapter'))add(n,heading(n)?.textContent,n.closest('.review-block')?'extra':'theory');
   for(const n of host.querySelectorAll(':scope > .example,:scope > .task,:scope > .quiz'))add(n,null,'practice')
  }else if(kind==='sa'){
   const reading=host.querySelector('.sa-reading');
   for(const n of reading?.querySelectorAll(':scope > .sa-source')||[]){
    const hs=n.querySelectorAll(':scope > h3');
    if(hs.length){if(hs[0]?.previousElementSibling?.matches('p,dl'))add(n,'Краткая теория и словарь','extra');for(const h of hs)add(h,h.textContent,'extra')}else add(n,null,'extra')
   }
   for(const n of host.querySelectorAll(':scope > .sa-section:not(.sa-header):not(.sa-reading):not(.kv49-lesson-status)'))add(n,null,'practice');
  }else if(kind==='en'){
   for(const n of host.querySelectorAll(':scope > h3,:scope > details.en-case,:scope > details:not([class])'))add(n,n.matches('h3')?n.textContent:null,'theory')
  }else if(kind==='campus'){
   const rule=host.querySelector(':scope > p.text39');if(rule)add(rule,'Правило и лексика','theory')
  }else if(kind==='study'){
   for(const n of host.querySelectorAll(':scope > h3'))add(n,n.textContent,'theory')
  }else if(kind==='dstu'){
   for(const n of host.querySelectorAll('.dshort,.bookintro'))add(n,null,'theory');
   const all=[...host.querySelectorAll(':scope > .card')];
   for(const n of all.slice(1))add(n,null,'practice')
  }else if(kind==='book'){
   for(const n of host.querySelectorAll(':scope > .bookpart'))add(n,null,'theory');
  }
  return list.sort((a,b)=>a.target===b.target?0:a.target.compareDocumentPosition(b.target)&4?-1:1);
 }
 function jump(target,nav){
  if(!target?.isConnected)return false;
  const focused=focusState.get(target.closest('.reading'));
  if(focused?.active&&focused.chapters.includes(target))focused.choose(target);
  // A chapter may live in the detailed reading disclosure. Open just its
  // ancestors, allowing legacy disclosure state listeners to synchronize.
  for(let p=target.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
  if(target.tagName==='DETAILS')target.open=true;
  const h=target.matches('h2,h3,h4,summary')?target:heading(target)||target;
  if(!h.hasAttribute('tabindex'))h.tabIndex=-1;
  h.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'auto'});
  if(nav)for(const b of nav.querySelectorAll('button[data-chapter65-index]')){if(b._chapter65Target===target)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current')}
  return true
 }
 function chapterFocus(host,list,nav){
  // Scope the opt-in mode to the actual static, main IB chapters; all
  // guide, review, practice, note and quiz sections are left untouched.
  const chapters=list.map(x=>x.target).filter(n=>n.matches('.study-chapter')&&n.parentElement===host);
  if(chapters.length<2)return null;
  const doc=host.ownerDocument,bar=make(doc,'section','chapter65-mode');bar.setAttribute('data-reader57','skip');
  const controls=make(doc,'div','chapter65-mode-controls'),status=make(doc,'p','chapter65-mode-status');
  const whole=make(doc,'button','chapter65-mode-button','Весь урок'),one=make(doc,'button','chapter65-mode-button','Читать по пунктам');
  whole.type=one.type='button';controls.setAttribute('role','group');controls.setAttribute('aria-label','Режим основных глав');
  controls.append(whole,one);bar.append(controls,status);
  const pager=[];
  const f={active:false,chapters,idx:0,choose(target){
   const i=chapters.indexOf(target);if(i<0)return;this.idx=i;
   if(this.active)render()
  }};
  function render(){
   const active=f.active;
   host.classList.toggle('chapter65-focused',active);
   whole.setAttribute('aria-pressed',String(!active));one.setAttribute('aria-pressed',String(active));
   status.textContent=active?'Основной пункт '+(f.idx+1)+' из '+chapters.length+' · дополнительные главы и практика доступны как раньше.':'Основные главы целиком. Можно читать по одному пункту.';
   chapters.forEach((c,i)=>c.classList.toggle('chapter65-folded',active&&i!==f.idx));
  }
  function select(index){
   if(index<0||index>=chapters.length)return;
   f.choose(chapters[index]);jump(chapters[index],nav)
  }
  whole.onclick=()=>{f.active=false;render()};
  one.onclick=()=>{f.active=true;render();select(f.idx)};
  // Follow the existing signed lesson sidebar anchors too. The listener is
  // attached to the disposable lesson-layout, never document/global state.
  const region=host.closest('.lesson-layout')||host.parentElement;
  const handle=e=>{if(!f.active)return;const a=e.target.closest?.('a[data-scroll]');if(!a)return;const target=chapters.find(c=>c.id===a.getAttribute('data-scroll'));if(target)f.choose(target)};
  region?.addEventListener('click',handle,true);
  chapters.forEach((section,i)=>{
   const row=make(doc,'div','chapter65-page-controls');row.setAttribute('data-reader57','skip');
   const prev=make(doc,'button','chapter65-page-button','← Назад'),next=make(doc,'button','chapter65-page-button','Далее →');
   prev.type=next.type='button';prev.disabled=i===0;next.disabled=i===chapters.length-1;
   prev.onclick=()=>select(i-1);next.onclick=()=>select(i+1);
   row.append(prev,make(doc,'span','chapter65-page-count',(i+1)+' / '+chapters.length),next);section.append(row);pager.push(row)
  });
  chapters[0].before(bar);focusState.set(host,f);render();
  return ()=>{region?.removeEventListener('click',handle,true);f.active=false;render();bar.remove();for(const n of pager)n.remove();focusState.delete(host)}
 }
 function paint(host,kind){
  if(!host?.isConnected||root.KVProtected!==true||root.KVRecoveryLimited===true)return;
  if(kind==='en'&&!/^(?:day|it)\d+$/.test(host.dataset.unit||''))return;
  const list=entries(host,kind);
  split(host);
  if(list.length<2)return;
  const old=state.get(host);if(old&&old.nav.isConnected&&old.list.length===list.length&&old.list.every((x,i)=>x.target===list[i].target&&x.title===list[i].title))return;
  if(old){old.clearFocus?.();old.nav.remove();for(const n of old.jumps)n.remove()}
  const doc=host.ownerDocument,nav=make(doc,'details','chapter65-nav');nav.setAttribute('data-reader57','skip');
  const summary=make(doc,'summary','chapter65-summary');summary.append(make(doc,'span','chapter65-summary-label',kind==='book'?'Пункты в полном тексте':'Содержание урока'),make(doc,'span','chapter65-count',list.length+' пунктов'));nav.append(summary);
  const menu=make(doc,'nav','chapter65-menu');menu.setAttribute('aria-label','Пункты урока');nav.append(menu);
  const labels={theory:'Изучить',extra:'Углубление',practice:'Закрепить'};
  let last='';
  list.forEach(({target,title,part},i)=>{
   if(part!==last){last=part;menu.append(make(doc,'div','chapter65-group',labels[part]||'Пункты'))}
   target.classList.add('chapter65-target');if(target.matches('h3'))target.dataset.chapter65Step=String(i+1).padStart(2,'0');
   const button=make(doc,'button','chapter65-link');button.type='button';button.setAttribute('data-chapter65-index',String(i));button._chapter65Target=target;
   button.append(make(doc,'span','chapter65-number',String(i+1).padStart(2,'0')),make(doc,'span','chapter65-label',title));
   button.onclick=()=>jump(target,nav);menu.append(button)
  });
  const jumps=[];
  // Existing lesson content cards remain visible and interactive. A small
  // next-point link saves scrolling to find the following named chapter.
  list.forEach(({target,part},i)=>{
   if(!target.matches('.study-chapter,.bookpart')||i===list.length-1||part==='extra'&&list[i+1].part==='practice')return;
   const row=make(doc,'div','chapter65-jumps');row.setAttribute('data-reader57','skip');
   const next=make(doc,'button','chapter65-next','Далее: '+list[i+1].title+' →');next.type='button';next.onclick=()=>jump(list[i+1].target,nav);
   row.append(next);target.append(row);jumps.push(row)
  });
  if(kind==='book'){
   // The book already has a canonical, persisted section TOC. No duplicate
   // TOC; add reading-only navigation in the full-text variant only.
   const before=host.querySelector(':scope > .bookpart');before?.before(nav)
  }else if(kind==='sa'){
   const a=host.querySelector('.sa-reading');a?.before(nav)
  }else if(kind==='en'){
   const title=host.querySelector(':scope > h2');title?.after(nav)
  }else{
   const intro=host.querySelector(':scope > h2,:scope > h1');
   if(intro)intro.after(nav);
   else if(kind==='dstu')host.querySelector('.dshort')?.before(nav);
   else{const readbar=host.querySelector(':scope > .readbar38');if(readbar)readbar.after(nav);else host.prepend(nav)}
  }
  const clearFocus=kind==='ib'?chapterFocus(host,list,nav):null;
  state.set(host,{nav,list,jumps,clearFocus})
 }
 function mount(A,route){
  if(!A)return false;
  const path=String(root.location?.hash||route||'').replace(/^#/,'');
  const {host,kind}=routeHost(A,path);if(!host)return false;
  paint(host,kind);
  // English has legitimate same-route lesson view replacement; topic content
  // and guide injection can be rendered later. Observe only this host; remove
  // contacts when detached and coalesce batches, including our own DOM work.
  if(kind==='en'&&!observers.has(host)&&typeof root.MutationObserver==='function'){
   let pending=false;
   const observer=new root.MutationObserver(()=>{
    if(!host.isConnected){observer.disconnect();observers.delete(host);return}
    if(pending)return;pending=true;
    queueMicrotask(()=>{pending=false;if(host.isConnected&&routeHost(A,String(root.location.hash).replace(/^#/, '')).host===host)paint(host,kind)})
   });observer.observe(host,{childList:true,attributes:true,attributeFilter:['data-unit']});
   observers.set(host,observer)
  }
  return true
 }
 root.KVChapter65=Object.freeze({mount,pieces});
 if(typeof module!=='undefined')module.exports={pieces}
})(typeof window==='undefined'?globalThis:window);
