/* Private materials stay in memory; the library is mounted lazily in an isolated
   same-origin view, with its own existing progress adapter and CSS. */
(()=>{'use strict';
const svg=(d)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const icons={
 home:svg('<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/>'),
 map:svg('<circle cx="5" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="M5 7v5h14v5M12 12V5h7"/>'),
 theory:svg('<path d="M4 3h7a4 4 0 0 1 4 4v14a4 4 0 0 0-4-4H4zM15 7a4 4 0 0 1 4-4h2v14h-2a4 4 0 0 0-4 4"/>'),
 watchlist:svg('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>'),
 menu:svg('<path d="M4 6h16M4 12h16M4 18h16"/>'),
 search:svg('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>'),
 theme:svg('<path d="M20 15a8.5 8.5 0 0 1-11-11 8.5 8.5 0 1 0 11 11z"/>')
};
const asset=n=>new URL('assets/'+n,location.href).href;
function embedURL(raw){try{const u=new URL(raw);if(u.protocol!=='https:')return null;let id;if(['www.youtube.com','youtube.com','m.youtube.com'].includes(u.hostname)){if(u.pathname==='/watch')id=u.searchParams.get('v');else id=u.pathname.match(/^\/(?:shorts|embed)\/([\w-]{11})\/?$/)?.[1];}
else if(u.hostname==='youtu.be')id=u.pathname.slice(1);
if(id&&/^[\w-]{11}$/.test(id))return 'https://www.youtube-nocookie.com/embed/'+id+'?playsinline=1';
if(['rutube.ru','www.rutube.ru'].includes(u.hostname)){const m=u.pathname.match(/^\/(?:video|play\/embed)\/([a-f0-9]{32})\/?$/i);if(m)return 'https://rutube.ru/play/embed/'+m[1];}}catch{}return null;}
let library,frame,bar,backdrop,dialog,currentRoute,source,urls=[],lastFocus;
let menuReturn=null;
function menuItems(sidebar){return [...sidebar.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),[tabindex="0"]')].filter(el=>el.getClientRects().length>0)}
function closeMenu(restore=false){const sidebar=document.querySelector('#sidebar'),wasOpen=sidebar?.classList.contains('open');sidebar?.classList.remove('open');backdrop?.setAttribute('hidden','');bar?.querySelector('[data-menu]')?.setAttribute('aria-expanded','false');if(wasOpen&&restore&&menuReturn?.isConnected)menuReturn.focus({preventScroll:true});menuReturn=null}
function showMenu(){const sidebar=document.querySelector('#sidebar');if(!sidebar)return;if(sidebar.classList.contains('open'))return closeMenu(true);menuReturn=bar.querySelector('[data-menu]');sidebar.classList.add('open');backdrop.hidden=false;menuReturn.setAttribute('aria-expanded','true');menuItems(sidebar)[0]?.focus({preventScroll:true})}
function makePlayer(){dialog=document.createElement('dialog');dialog.className='kv-player-dialog';dialog.setAttribute('aria-labelledby','kv-player-title');dialog.innerHTML='<header><div><p>Видеоплеер</p><h2 id="kv-player-title"></h2></div><button type="button" class="ghost" aria-label="Закрыть плеер">✕</button></header><div class="kv-player-slot"></div><footer><p>Если ролик недоступен во встроенном плеере, открой оригинал.</p><div class="kv-player-actions"><a class="btn" target="_blank" rel="noopener noreferrer">Открыть на платформе ↗</a><button type="button" class="primary kv-player-mark">✓ Просмотрено</button></div></footer>';document.body.append(dialog);dialog.querySelector('header button').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',()=>{dialog.querySelector('.kv-player-slot').replaceChildren();dialog.querySelector('.kv-player-mark').onclick=null;try{lastFocus?.focus({preventScroll:true})}catch{}lastFocus=null});}
function play(raw,title,mark,focus){const url=embedURL(raw);if(!url||!navigator.onLine)return false;if(!dialog)makePlayer();lastFocus=focus||document.activeElement;dialog.querySelector('h2').textContent=title;dialog.querySelector('footer a').href=raw;const btn=dialog.querySelector('.kv-player-mark');btn.hidden=typeof mark!=='function';btn.onclick=()=>{mark?.();dialog.close()};const player=document.createElement('iframe');player.title=title;player.referrerPolicy='strict-origin-when-cross-origin';player.allow='encrypted-media; picture-in-picture; fullscreen';player.allowFullscreen=true;player.src=url;dialog.querySelector('.kv-player-slot').replaceChildren(player);if(!dialog.open)dialog.showModal();return true;}
function expandMedia(parsed,data){
 const oldVideos=Array.isArray(data?.videos)?data.videos:[];
 const sections=[...parsed.querySelectorAll('.section .items')];
 const entries=()=>[...parsed.querySelectorAll('.entry')];
 const original=entries();
 if(!original.length)return;
 const tabs=parsed.querySelector('.tabs');
 for(const [id,title,before] of [['all','Все видео','queue'],['recent','Недавние','sources']]){
  const b=parsed.createElement('button');b.type='button';b.className='tab';b.dataset.tab=id;b.setAttribute('role','tab');b.setAttribute('aria-selected','false');b.textContent=title;
  tabs.insertBefore(b,tabs.querySelector('[data-tab="'+before+'"]'));
 }
 const recent=parsed.createElement('section');recent.id='recentPanel';recent.hidden=true;parsed.querySelector('#sourcesPanel').after(recent);
 original.forEach(c=>c.dataset.track='ib');
 const valid=id=>/^[a-f0-9]{32}$/.test(id);
 const rutube=id=>'https://rutube.ru/video/'+id+'/';
 const byId=new Map(original.map(c=>[Number(c.dataset.id),c]));
 const added=new Map();
 for(const [id,g,title,desc,channel,time] of oldVideos){
  if(!valid(id)||!sections[g]||added.has(id))continue;
  const card=original[0].cloneNode(true);
  Object.assign(card.dataset,{id:'rt-'+id,group:sections[g].querySelector('.entry').dataset.group,star:'0',new:'1'});
  const meta=card.querySelector('.meta');meta.replaceChildren();
  for(const label of [channel,time,'Новинка']){const tag=parsed.createElement('span');tag.textContent=label;meta.append(tag)}
  card.querySelector('h3').textContent=title;
  card.querySelector('p').textContent=desc;
  const a=card.querySelector('.actions a');a.href=rutube(id);a.textContent='RUTUBE ↗';
  card.querySelector('[data-watch]').dataset.watch=card.dataset.id;
  sections[g].prepend(card);added.set(id,card);
 }
 // Move existing cards so the archive, export IDs and category filters stay intact.
 const alternatives=new Set();
 for(const [index,id,relation] of data?.alt||[]){
  const card=byId.get(index);if(!card)continue;
  const vk=/^-\d+_\d+$/.test(id);
  if(!vk&&!valid(id))continue;
  const a=parsed.createElement('a');a.target='_blank';a.rel='noopener noreferrer';
  a.href=vk?'https://vkvideo.ru/video'+id:rutube(id);
  const related=added.get(id);
  if(relation==='similar'){
   if(!related)continue;
   related.dataset.alternative='similar';
   card.dataset.related=id;
   alternatives.add(related);
  }else if(relation==='mirror'){
   card.dataset.alternative='mirror';
   alternatives.add(card);
  }
  a.textContent=relation==='similar'?'По теме на RUTUBE · '+related?.querySelector('h3').textContent:(vk?'Выпуск на VK Видео ↗':'Вероятная копия на RUTUBE ↗');
  a.className='kv-alt';card.querySelector('.actions').after(a);
  if(!vk&&relation==='mirror')card.dataset.mirror=id;
  if(vk)card.dataset.vk=id;
 }
 if(alternatives.size){
  const block=parsed.createElement('section');block.className='section kv-alternatives';
  const heading=parsed.createElement('h2');heading.textContent='Замены YouTube ';
  const number=parsed.createElement('small');number.dataset.sectionCount='';heading.append(number);
  const items=parsed.createElement('div');items.className='items';
  items.append(...alternatives);block.append(heading,items);
  sections[0].closest('.section').before(block);
 }
 if(KVWork.validVideos31(data?.saVideos31)){
  const catalog=parsed.querySelector('#catalog'),more=parsed.querySelector('#more');let anchor=sections.at(-1).closest('.section');
  for(const [g,name] of KVWork.videoGroups31.entries()){
   const section=parsed.createElement('section');section.className='section';
   const heading=parsed.createElement('h2');heading.textContent=name+' ';const number=parsed.createElement('small');number.dataset.sectionCount='';heading.append(number);
   const items=parsed.createElement('div');items.className='items';section.append(heading,items);
   if(more?.parentElement===catalog)catalog.insertBefore(section,more);else{anchor.after(section);anchor=section}
   for(const [id,group,title,channel,time] of data.saVideos31.filter(x=>x[1]===g)){
    const card=original[0].cloneNode(true);for(const n of card.querySelectorAll('.kv-alt'))n.remove();for(const key of Object.keys(card.dataset))delete card.dataset[key];
    Object.assign(card.dataset,{id:'sa-'+id,group:name,track:'sysadmin',star:items.children.length===0?'1':'0',new:'1'});card.classList.remove('done');card.hidden=false;card.setAttribute('data-track-excluded','');
    const meta=card.querySelector('.meta');meta.replaceChildren();for(const label of [channel,time]){const tag=parsed.createElement('span');tag.textContent=label;meta.append(tag)}
    card.querySelector('h3').textContent=title;card.querySelector('p').textContent='Системное администрирование · '+name;
    const a=card.querySelector('.actions a');a.href=rutube(id);a.textContent='RUTUBE ↗';card.querySelector('[data-watch]').dataset.watch=card.dataset.id;items.append(card);
   }
  }
 }
 const stats=parsed.querySelectorAll('.stats b');
 if(stats.length>=2){
  stats[0].textContent=entries().length;
  stats[0].nextElementSibling.textContent='выпусков · '+(entries().length-9)+' видео и 9 аудио';
  stats[1].textContent=entries().filter(c=>c.dataset.new==='1').length;
 }
}
function patchVideo31(code){return code
 .replace("['queue','archive','sources'].includes(next)","['all','queue','archive','recent','sources'].includes(next)")
 .replace("catalog.hidden=view==='sources';sourcesPanel.hidden=view!=='sources';","catalog.hidden=view==='sources'||view==='recent';sourcesPanel.hidden=view!=='sources';document.querySelector('#recentPanel').hidden=view!=='recent';")
 .replace("(view==='archive'?done:!done)","(view==='all'||(view==='archive'?done:!done))")
 .replace("window.KVProgress={section:'watchlist'","window.KVVideoView={render,view:()=>view};window.KVProgress={section:'watchlist'")
 .replace('const archived=cards.filter(c=>seen[c.dataset.id]).length;', 'const activeCards=cards.filter(c=>!c.hasAttribute("data-track-excluded"));const archived=activeCards.filter(c=>seen[c.dataset.id]).length;')
 .replace('cards.length-archived','activeCards.filter(c=>!seen[c.dataset.id]&&!c.hasAttribute("data-local-copy")).length')
 .replace("+' из '+cards.length","+' из '+activeCards.length")
 .replace('const match=(view===','const match=!c.hasAttribute("data-track-excluded")&&!c.hasAttribute("data-excluded")&&(view!=="queue"||!c.hasAttribute("data-local-copy"))&&(view===')
 .replace('for(const id of ids)if(Object.prototype.hasOwnProperty.call(obj,id)&&obj[id]===true)','for(const id of Object.keys(obj))if((ids.has(id)||/^sa-[a-f0-9]{32}$/.test(id))&&obj[id]===true)')
 .replaceAll("cards.find(c=>c.dataset.id===id).querySelector('a').getAttribute('href')","(cards.find(c=>c.dataset.id===id)?.querySelector('a')?.getAttribute('href')||'https://rutube.ru/video/'+id.slice(3)+'/')")
 }
let supplement;
function mount(){if(frame)return;const parsed=new DOMParser().parseFromString(source,'text/html');expandMedia(parsed,supplement);const allowed=new Set(['assets/pwa.js','assets/sync-core.js','assets/cloud-sync.js']);for(const old of parsed.querySelectorAll('script')){const src=old.getAttribute('src');if(src&&!allowed.has(src))throw Error('Неожиданный скрипт видеотеки');if(src==='assets/pwa.js'){old.remove();continue}const script=parsed.createElement('script');if(src)script.src=new URL(src,location.href).href;else{const url=URL.createObjectURL(new Blob([patchVideo31(old.textContent)],{type:'text/javascript'}));urls.push(url);script.src=url;}old.replaceWith(script);}
const css=parsed.createElement('link');css.rel='stylesheet';css.href=asset('library.css');parsed.head.append(css);for(const node of parsed.querySelectorAll('link[rel="stylesheet"]')){if(!node.getAttribute('href').startsWith('https:'))node.href=new URL(node.getAttribute('href'),location.href).href;}
const bridge=parsed.createElement('script');bridge.src=asset('library.js');parsed.body.append(bridge);
frame=document.createElement('iframe');frame.title='Видеотека KERNVIK';frame.allow='fullscreen';frame.srcdoc='<!doctype html>'+parsed.documentElement.outerHTML;frame.addEventListener('load',()=>{urls.forEach(URL.revokeObjectURL);urls=[];try{window.KVIntegrated.theme();if(!frame.contentWindow.KVProgress)library.dataset.error='true'}catch{library.dataset.error='true'}});library.append(frame);}
function route(r){currentRoute=r;if(window.KVProgress?.writable?.()===false)storageNotice(false);
 document.body.classList.toggle('reading20',r==='lesson');
 const toggle=document.getElementById('fold20');
 if(toggle)toggle.setAttribute('aria-expanded',String(!document.body.classList.contains('fold20')));const open=r==='watchlist';document.body.classList.toggle('kv-library-active',open);library.hidden=!open;closeMenu();const active=(['map','theory','practice','tools','studio','soc','exams','exam','work','skills','insights','memory','cards','adaptive','mistakes','mastery','lesson','lab'].includes(r)?'ib':r);for(const link of bar.querySelectorAll('a')){const yes=link.hash==='#'+active;link.classList.toggle('active',yes);if(yes)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');}
 if(open){document.querySelector('#crumb').textContent='Видеотека';try{mount();frame?.contentWindow.KVTrack31?.select(location.hash==='#watchlist/sysadmin'?'sysadmin':'ib')}catch{library.dataset.error='true'}window.KVIntegrated.theme();}else {if(dialog?.open)dialog.close();document.querySelector('#kv-file-player[open]')?.close()}}
function theme(){try{if(frame)frame.contentDocument.documentElement.dataset.theme=document.documentElement.dataset.theme||'dark'}catch{}}
function setup(raw,media){const ux=document.createElement("link");ux.rel="stylesheet";ux.href=asset("ux35.css");document.head.append(ux);const pro=document.createElement("link");pro.rel="stylesheet";pro.href=asset("pro39.css");document.head.append(pro);KV39.init(media);KV44.init(media);const progressLabel=document.getElementById('sidePct')?.previousElementSibling;if(progressLabel)progressLabel.textContent='Прогресс ИБ';source=raw;supplement=media;KV37.init(media);KV38.init(media);KVWork.init(media);KVDstu.init(media);KVCareer.init(media);KVHomelab.init(media);KVCDC.init(media);const cdc=document.createElement("link");cdc.rel="stylesheet";cdc.href=asset("cdc.css");document.head.append(cdc);const hl=document.createElement("link");hl.rel="stylesheet";hl.href=asset("homelab.css");document.head.append(hl);const care=document.createElement("link");care.rel="stylesheet";care.href=asset("career.css");document.head.append(care);document.body.classList.add('kv-academy-shell');const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href=asset('integrated.css');document.head.append(sheet);
library=document.createElement('section');library.id='kv-integrated-library';library.hidden=true;library.innerHTML='<p class="kv-library-error">Не удалось загрузить видеотеку. <button type="button">Повторить</button></p>';library.querySelector('button').onclick=()=>{frame?.remove();frame=null;delete library.dataset.error;mount()};document.querySelector('.main').append(library);
const fold=document.createElement('button');fold.id='fold20';fold.className='ghost';fold.textContent='☰';fold.title='Свернуть или раскрыть меню';fold.setAttribute('aria-label',fold.title);fold.setAttribute('aria-controls','sidebar');
 document.body.classList.toggle('fold20',localStorage.getItem('kv-fold20')==='1');
 fold.onclick=()=>{const hide=document.body.classList.toggle('fold20');localStorage.setItem('kv-fold20',hide?'1':'0');fold.setAttribute('aria-expanded',String(!hide))};
 document.getElementById('crumb').before(fold);
 bar=document.createElement('nav');bar.className='kv-mobile-nav';bar.setAttribute('aria-label','Быстрая навигация');for(const [id,label] of [['home','Главная'],['sysadmin','Сисадмин'],['ib','ИБ'],['english','Английский']]){const a=document.createElement('a');a.href='#'+id;a.innerHTML=(icons[id]||icons[({sysadmin:'map',ib:'theory',english:'theory'})[id]])+'<span>'+label+'</span>';bar.append(a);}const menu=document.createElement('button');menu.type='button';menu.dataset.menu='';menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-controls','sidebar');menu.innerHTML=icons.menu+'<span>Меню</span>';menu.onclick=showMenu;bar.append(menu);document.body.append(bar);
backdrop=document.createElement('button');backdrop.className='kv-menu-backdrop';backdrop.type='button';backdrop.setAttribute('aria-label','Закрыть меню');backdrop.hidden=true;backdrop.onclick=()=>closeMenu(true);document.body.append(backdrop);
for(const [id,label,name] of [['searchBtn','Поиск','search'],['themeBtn','Переключить тему','theme']]){const b=document.getElementById(id);b.setAttribute('aria-label',label);b.innerHTML=icons[name]+'<span>'+ (name==='search'?'Поиск':'Тема')+'</span>'}
document.addEventListener('keydown',e=>{const sidebar=document.querySelector('#sidebar');if(!sidebar?.classList.contains('open'))return;if(e.key==='Escape'){e.preventDefault();closeMenu(true);return}if(e.key==='Tab'){const items=menuItems(sidebar);if(!items.length){e.preventDefault();closeMenu(true);return}const first=items[0],last=items.at(-1),a=document.activeElement;if(e.shiftKey&&(a===first||!sidebar.contains(a))){e.preventDefault();last.focus()}else if(!e.shiftKey&&(a===last||!sidebar.contains(a))){e.preventDefault();first.focus()}}});document.querySelector('#sidebar').addEventListener('click',e=>{if(e.target.closest('a'))closeMenu(true)});window.addEventListener('resize',()=>{if(innerWidth>=821)closeMenu(false)});new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
document.addEventListener('click',e=>{const a=e.target.closest('a[href="watchlist.html"]');if(a){e.preventDefault();location.hash='watchlist';closeMenu()}});
}
// Add recall practice without changing graded quizzes or existing card keys.
function reviewItems(lesson){
 const pairs=supplement?.review?.[lesson.id-1];
 if(!Array.isArray(pairs)||pairs.length!==7||pairs.some(p=>!Array.isArray(p)||p.length!==2||p.some(x=>typeof x!=='string')))return lesson.quiz;
 return lesson.quiz.concat(pairs.map(([question,answer],i)=>{
  const correct=(lesson.id+i)%4;
  const options=[1,3,5].map(offset=>pairs[(i+offset)%pairs.length][1]);
  options.splice(correct,0,answer);
  return {q:question+'?',options,correct,why:'Урок '+lesson.id+' · '+lesson.title};
 }));
}
function expandPractice(code){
 return code
 .replace('l.quiz.forEach((q,i)=>{','window.KVIntegrated.reviewItems(l).forEach((q,i)=>{')
 .replace('const MEM_BANK=C.lessons.flatMap(l=>l.quiz.map','const MEM_BANK=C.lessons.flatMap(l=>window.KVIntegrated.reviewItems(l).map')
 .replace('r.total<=114','r.total<=380')
 .replace('114 карточек из контрольных вопросов курса.',"'+MEM_BANK.length+' карточек для самопроверки.")
 .replace("l.quiz.length+' карточки · '","window.KVIntegrated.reviewItems(l).length+' шт. · '")
 .replace('Три карточки с активным вспоминанием по этому уроку. Можно добавить их в очередь уже сейчас.',"Вспомни ответ вслух и проверь себя. В зачётном тесте по-прежнему три вопроса.")
 .replace('<button id="enrollLessonCards"',"<button id=\"studyLessonNow\" class=\"primary\">Пройти карточки · '+window.KVIntegrated.reviewItems(l).length+'</button><button id=\"enrollLessonCards\"")
 .replace("$('#quiz').before(memoryCard);",`$('#quiz').before(memoryCard);
 $('#studyLessonNow').onclick=()=>{memEnroll(l.id);memPendingCards={keys:MEM_BANK.filter(q=>q.lid===l.id).map(q=>q.key),label:l.title};location.hash='cards/review'};`);
}
function rank21(q){
 const c=memCard(q),r=S.memory.checks[q.key],late=Math.max(0,dayDelta(todayKey(),c.due));
 return late*8+(r?.lastOK===false?70:0)+(c.lastRating==='again'?45:c.lastRating==='hard'?25:0)+Math.min(15,c.lapses*3)+(c.reviews?10:0);
}
function spread21(list){
 const sorted=[...list].sort((a,b)=>rank21(b)-rank21(a)),out=[];
 while(sorted.length){
  const k=sorted.findIndex(q=>q.lid!==out.at(-1)?.lid&&rank21(q)>=rank21(sorted[0])-12);
  out.push(sorted.splice(Math.max(k,0),1)[0]);
 }
 return out;
}
function insights21(period){
 const today=todayKey(),days=period==='30'?30:7,deck=memPool(),due=memDue(),mode=MEM_MODES[memMode()];
 const reviewed=deck.filter(q=>memCard(q).last===today).length;
 const batch=due.slice(0,Math.max(0,mode.limit-reviewed));
 const overdue=due.filter(q=>memCard(q).due<today).length;
 const stats=memStats(deck);
 const runs=S.memory.runs;
 function report(offset){
  let total=0,right=0,minutes=0,active=0;
  for(let i=offset;i<offset+days;i++){
   const k=dayAdd(today,-i),min=Number(S.calendar.entries[k]?.minutes)||0;
   minutes+=min;if(min)active++;
   for(const r of runs)if(r.day===k){total+=r.total;right+=r.score}
  }
  return {total,right,minutes,active,pct:total?Math.round(right*100/total):null};
 }
 const a=report(0),b=report(days),pct21=x=>x.pct==null?'Нет тестов':x.pct+'%';
 const weekStart=dayAdd(today,-((new Date(today+'T12:00:00').getDay()+6)%7));
 const weekly=runs.filter(r=>r.kind==='weekly'&&r.day>=weekStart&&r.day<=today).at(-1);
 const selected=spread21(memShuffle(deck)).slice(0,12);
 const groups=C.lessons.map(l=>{
  const qs=deck.filter(q=>q.lid===l.id),checks=qs.map(q=>S.memory.checks[q.key]).filter(Boolean);
  return {l,qs,weak:memStats(qs).weak,total:checks.reduce((n,r)=>n+r.total,0),right:checks.reduce((n,r)=>n+r.correct,0)};
 }).filter(g=>g.qs.length).sort((x,y)=>y.weak-x.weak||(x.right/(x.total||1))-(y.right/(y.total||1)));
 const forecast=Array.from({length:7},(_,i)=>{
  const k=dayAdd(today,i),n=i?deck.filter(q=>memCard(q).due===k).length:due.length;
  return {k,n};
 });
 const max=Math.max(1,...forecast.map(x=>x.n));
 const first=batch[0];
 A.innerHTML=pageTitle('Академия 3.0 · Курс ИБ','Повторение и аналитика','Карточки, результаты проверок и время из учебного календаря.')+memNav()+
 `<div class="smart21"><section class="card">
 <div class="eyebrow">${esc(mode.name)} · до ${mode.limit} карточек в день</div>
 <h2>${batch.length?'Повторить сегодня · '+batch.length:due.length?'Лимит на сегодня выполнен':deck.length?'На сегодня всё':'Собери первую подборку'}</h2>
 <p>${first?'Начни с темы «'+esc(first.lesson)+'». Приоритет получают ошибки, трудные ответы и просроченные карточки.':deck.length?'Следующая проверка доступна ниже.':'Пройди тест урока или добавь тему в разделе карточек.'}</p>
 <div class="actions">${batch.length?link('cards/today','Начать повторение',true):link('cards',deck.length?'Все карточки':'Выбрать тему',true)}${link('memory','Изменить нагрузку')}${link('mistakes','Ошибки')}</div>
 <div class="numbers21">${[['В очереди',due.length],['Просрочено',overdue],['Сегодня пройдено',reviewed],['Закреплено',stats.strong+' / '+deck.length]].map(([k,v])=>'<div><b>'+v+'</b>'+k+'</div>').join('')}</div>
 <h3>Расписание на неделю</h3>
 <div class="bars21">${forecast.map(({k,n},i)=>'<div><b>'+n+'</b><meter min="0" max="'+max+'" value="'+n+'" aria-label="'+k+'"></meter><small>'+(i?k.slice(8)+'.'+k.slice(5,7):'Сегодня')+'</small></div>').join('')}</div>
 <small>Сегодня учтены все долги. Будущие даты изменятся после твоих ответов. Уверенный ответ увеличивает интервал до 30 дней, трудные карточки вернутся завтра.</small></section>
 <section class="card"><div class="eyebrow">С понедельника · ${fmtDay(weekStart)}</div><h2>Проверка недели</h2>
 <p>${weekly?'Последний результат за неделю — '+weekly.score+' из '+weekly.total+'. ':''}${selected.length?'Вопросов из твоей колоды — '+selected.length+'. Сначала разберём сложные темы. Ответы откроются после сдачи.':'Здесь появится проверка по добавленным темам.'}</p>
 ${selected.length?'<button id="week21" class="primary">'+(weekly?'Пройти ещё раз':'Начать проверку')+'</button>':''}</section>
 <section class="card"><h2>Динамика за ${days} дней</h2>
 <div class="actions">${link('insights/7','7 дней',days===7)}${link('insights/30','30 дней',days===30)}</div>
 <p class="muted">Сравнение с предыдущими ${days} днями. Время берётся из календаря, точность — из последних 200 проверок памяти.</p>
 ${[['Точность',pct21(a),pct21(b)],['Верно',a.right+' / '+a.total,b.right+' / '+b.total],['Занятия',timeLabel(a.minutes),timeLabel(b.minutes)],['Дней с записями',a.active,b.active]].map(([k,x,y])=>'<div class="line21"><span>'+k+'</span><b>'+x+'</b><small>Ранее · '+y+'</small></div>').join('')}
 <div class="actions">${link('calendar','Записать время')}${link('adaptive','Адаптивный тест')}</div></section>
 <section class="card"><h2>Темы за всё время</h2><p>Сначала темы с ошибками и забытыми карточками. Доля правильных ответов учитывает все записанные попытки по вопросам урока.</p>
 ${groups.map(g=>'<div class="line21"><a href="#lesson/'+g.l.id+'">'+esc(g.l.title)+'</a><b>'+(g.total?g.right+' / '+g.total:'Нет ответов')+'</b><button data-focus21="'+g.l.id+'">'+(g.weak?'Слабые · '+g.weak:'Повторить')+'</button></div>').join('')||link('theory','Выбрать урок')}</section></div>`;
 const button=A.querySelector('#week21');
 if(button)button.onclick=()=>{memTest={kind:'weekly',qs:selected.map(q=>({q,order:memShuffle(q.options.map((_,i)=>i))})),answers:{},index:0};memDrawTest();window.scrollTo(0,0)};
 A.querySelectorAll('[data-focus21]').forEach(btn=>btn.onclick=()=>{
  const g=groups.find(g=>g.l.id===+btn.dataset.focus21);
  memPendingCards={keys:spread21(g.qs.filter(q=>!g.weak||memStatus(q)==='weak')).map(q=>q.key),label:g.l.title};
  location.hash='cards/review';
 });
}
function steps24(){
 return [6,6,3,3,3].map((limit,i)=>{
  const v=S.meta?.studio23?.[i];
  return Number.isInteger(v)?Math.max(0,Math.min(limit,v)):0
 });
}
function bonus24(){return steps24().reduce((a,b)=>a+b,0)*10}
function badges24(){
 const s=steps24();
 return [
 ['kit24','◆','Практик','Выполнить первый шаг практикума',bonus24()/10,1],
 ['shell24','>_','Две консоли','Завершить Linux и PowerShell',s[0]+s[1],12],
 ['infra24','◇','Инфраструктура','Собрать ПК и настроить сеть',s[2]+s[3],6],
 ['events24','◎','По следам событий','Завершить разбор журнала SOC',s[4],3],
 ['master24','★','Мастер практикума','Выполнить все шаги лабораторий',bonus24()/10,21],
 ['base24','◈','Системная база','Закрыть сети, Linux и Windows',C.modules.slice(0,3).filter(moduleDone).length,3],
 ['blue24','✦','Синяя команда','Закрыть SIEM и расследование инцидентов',C.modules.filter(m=>[6,7].includes(m.id)&&moduleDone(m)).length,2]
 ];
}
function skills24(raw){
 const r=rankState(),st=steps24(),earned=badges24().filter(b=>b[4]>=b[5]).length;
 const routes=[
  ['Аналитик SOC',[1,2,3,4,6,7,9]],
  ['Безопасность веб-приложений',[1,2,4,5,8,9]],
  ['Автоматизация ИБ',[1,2,3,4,8,6,9]]
 ];
 const focus=Number.isInteger(S.meta.track24)&&routes[S.meta.track24]?S.meta.track24:0;
 const [track,order]=routes[focus];
 const short=['Сети','Linux','Windows и AD','Основы ИБ','Веб','SIEM и SOC','Расследования','Python','Портфолио'];
 const goals=['Определить путь пакета и адрес своей подсети','Читать журналы и проверять состояние служб','Разобраться в учётных записях и правах доступа','Подобрать меры защиты для конкретного риска','Объяснить, как защитить данные веб-приложения','Отличить событие от инцидента и проверить сигнал','Восстановить последовательность событий','Обработать журнал с помощью скрипта','Подготовить проект и объяснить свои решения'];
 const labs={1:[2,3,'Конструктор сети'],2:[0,6,'Терминал Linux'],3:[1,6,'PowerShell'],4:[3,3,'Сборка ПК'],6:[4,3,'Журнал SOC']};
 const nodes=C.modules.map(m=>{
  const id=m.id,p=labOf(id),lab=labs[id];
  const tasks=lessonsOf(id).map(l=>[l.title,lessonDone(l),'lesson/'+l.id,XP_VALUES.lesson]);
  tasks.push(['Практика · '+p.title,labDone(p),'lab/'+p.id,XP_VALUES.lab]);
  if(lab)tasks.push([lab[2]+' · '+st[lab[0]]+' / '+lab[1],st[lab[0]]===lab[1],'studio/'+lab[0],(lab[1]-st[lab[0]])*10]);
  tasks.push(['Экзамен модуля',examDone(m),'exam/'+id,XP_VALUES.exam]);
  const count=tasks.filter(t=>t[1]).length;
  return {id,title:m.title,tasks,count,done:count===tasks.length}
 });
 const path=order.map(i=>nodes.find(n=>n.id===i)).filter(Boolean);
 const next=path.find(n=>!n.done),completed=path.filter(n=>n.done).length;
 const picked=nodes.find(x=>x.id===Number(raw))||next||path.at(-1);
 const task=picked.tasks.find(t=>!t[1]);
 const card=n=>`<a href="#skills/${n.id}" class="node24 ${n.done?'won24':''}" ${n===picked?'aria-current="true"':''}><small>${n.done?'Освоено':n===next?'Следующий шаг':'Этап '+(order.indexOf(n.id)+1)}</small><b>${short[n.id-1]}</b><progress value="${n.count}" max="${n.tasks.length}"></progress><small>${n.count} из ${n.tasks.length}</small></a>`;
 const extra=nodes.filter(n=>!order.includes(n.id));
 A.innerHTML=`<section class="tree24"><div class="eyebrow">KERNVIK 4.5 · Курс ИБ</div><h1>Дерево навыков</h1>
 <section class="card rank24"><div><small>Игровой ранг</small><h2>${esc(r.cur.name)} · ${r.xp} XP</h2>${bar(r.progress)}<p>${r.next?'До ранга «'+esc(r.next.name)+'» ещё '+(r.next.min-r.xp)+' XP':'Высший ранг достигнут'}</p></div>
 <div><small>Серия · дней</small><b>${streakCount()}</b><small>Рекорд · ${longestStreak()}</small></div>
 <a href="#inventory"><small>Знаки 2.4</small><b>${earned} / 7</b><small>Инвентарь →</small></a></section>
 <div class="actions">${link('map','Миссии дня')}${link('achievements','Достижения')}${link('profile','Персонаж')}</div>
 <h2>Выбери маршрут</h2>
 <div class="paths24">${routes.map(([name],i)=>'<button data-track24="'+i+'" aria-pressed="'+(i===focus)+'">'+name+'</button>').join('')}</div>
 <p class="muted">Маршрут задаёт порядок занятий. Можно менять цель и открывать любую ветку без потери результатов.</p>
 <div class="card"><div class="eyebrow">${track} · ${completed} из ${path.length} навыков</div>
 <div class="branches24">${[path.slice(0,1),path.slice(1,path.findIndex(n=>n.id===4)),path.filter(n=>n.id===4),path.slice(path.findIndex(n=>n.id===4)+1,-1),path.slice(-1)].map(group=>'<div>'+group.map(card).join('')+'</div>').join('')}</div>
 <details ${extra.includes(picked)?'open':''}><summary>Дополнительные ветки · ${extra.length}</summary><div class="paths24">${extra.map(card).join('')}</div></details></div>
 <section class="card detail24" tabindex="-1"><small>Навык ${picked.id} / 9</small><h2>${esc(picked.title)}</h2><p>${goals[picked.id-1]}</p>
 ${task?link(task[2],'Продолжить · '+task[0],true):'<strong>Все задания навыка выполнены</strong>'}
 ${picked.tasks.map(([title,ok,href,xp])=>'<a class="step24" href="#'+href+'"><span>'+esc(title)+'</span><b>'+(ok?'Зачёт':'+'+xp+' XP')+'</b></a>').join('')}
 ${next&&next!==picked?link('skills/'+next.id,'К следующему навыку'):''}</section>
 <section class="card"><h2>Знаки мастерства</h2><p>Каждый шаг практикума приносит 10 XP один раз. Уже получено ${bonus24()} из 210 XP. Открытый знак можно выбрать в инвентаре.</p>
 ${badges24().map(([key,icon,name,desc,value,max])=>'<div class="step24"><span><strong>'+name+'</strong><br><small>'+desc+'</small></span><b>'+(value>=max?'Получен':value+' / '+max)+'</b></div>').join('')}
 ${link('inventory','Выбрать знак')}</section></section>`;
 A.querySelectorAll('[data-track24]').forEach(btn=>btn.onclick=()=>{
  S.meta.track24=Number(btn.dataset.track24);save();
  if(raw)location.hash='skills';else skills24()
 });
 if(raw){const detail=A.querySelector('.detail24');requestAnimationFrame(()=>{if(detail.isConnected){detail.focus({preventScroll:true});detail.scrollIntoView({block:'start'})}})}
}
function overview20(){
 renderHome();
 const today=todayKey(),last=C.lessons.find(l=>l.id===S.last),n=last&&!lessonDone(last)?last:nextLesson();
 const sum=days=>Object.entries(S.calendar.entries).reduce((a,[k,v])=>a+(dayDelta(today,k)>=0&&dayDelta(today,k)<days?Number(v.minutes)||0:0),0);
 const d=document.createElement('div');d.className='dash20';
 const count=C.lessons.filter(lessonDone).length,weak=memStats().weak;
 const tile=(id,title,sub)=>'<a href="#'+id+'"><strong>'+title+'</strong><small>'+sub+'</small></a>';
 d.innerHTML=`<section class="lead20"><div><div class="eyebrow">KERNVIK 4.5 · ${new Date().toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'})}</div>
 <h1>${esc(n.title)}</h1><p>${esc(n.goal)}</p><div class="actions">${link('lesson/'+n.id,count===C.lessons.length?'Повторить урок':n===last?'Продолжить урок':'Начать урок',true)}${link('map','Карта курса')}</div></div>
 <a href="#map" class="dial20" aria-label="Прогресс курса ИБ ${pct()}%"><span><b>${pct()}%</b>Курс ИБ</span></a></section>
 <div class="strip20">${tile('theory','Уроки ИБ',count+' из '+C.lessons.length)}${tile('calendar','За 7 дней',timeLabel(sum(7)))}${tile('calendar','За 30 дней',timeLabel(sum(30)))}${tile('ready','Офлайн','Копия и загрузки')}</div>
 <h2>План на сегодня</h2><div class="tasks20">
 ${tile('lesson/'+n.id,'01 · Теория',esc(n.title))}
 ${tile('lab/'+labOf(n.module).id,'02 · Практика',esc(labOf(n.module).title))}
 ${tile('insights','03 · Повторение','В очереди · '+memDue().length+' / Слабые · '+weak)}</div>
 <div class="actions">${link('insights','Аналитика ИБ')}${link('calendar','Записать время')}<small>Сегодня в журнале · ${timeLabel(sum(1))}</small></div>
 <h2>Быстрый доступ</h2><div class="tasks20">
 ${tile('hub','Мой маршрут','Наставник и экзамены')+tile('knowledge','Моя база','Записи и выделения')}${tile('skills','Дерево навыков',esc(rankState().cur.name)+' · '+calcXP()+' XP')}${tile('studio','Лаборатории','Офлайн-практикум')}${tile('dstu','Магистратура','ДГТУ · 2027')}${tile('english','Английский','С нуля и для ИБ')}${tile('soc','Виртуальный SOC','Разобрать события')}
 ${tile('cdc','Cyber Defense Center','50 расследований SOC L1')+tile('company/soc','Виртуальная IT-компания','Рабочая смена SOC')+tile('work','На работе','Короткие занятия')}${tile('notes','Конспекты','Личные записи')}${tile('watchlist','Видеотека','Видео и загрузки')}</div>
 <details><summary>До поступления · <span></span></summary><label>Дата на этом устройстве <input type="date"></label></details>`;
 d.querySelector('.dial20').style.setProperty('--arc',pct()+'%');
 const input=d.querySelector('input'),key='kv-deadline20:'+JSON.parse(localStorage.getItem('kv-cloud-session-v1'))?.user?.id;
 input.value=localStorage.getItem(key)||'';
 function deadline(){
  const days=dayDelta(input.value,today);
  d.querySelector('summary span').textContent=!input.value?'Указать дату':days===0?'Сегодня':days>0?'Осталось дней — '+days:'Дата прошла';
 }
 input.onchange=()=>{localStorage.setItem(key,input.value);deadline()};deadline();
 A.querySelector('.hero')?.remove();
 A.prepend(d);
}
function academyHomeSA(){
 const sys=KVWork.sysStats(S),en=S.meta.english||{},enDone=Array.from({length:30},(_,i)=>i).filter(i=>Array.from({length:8},(_,j)=>en['basic'+i+'_'+j]).every(x=>x===1)).length,ibDone=C.lessons.filter(lessonDone).length;
 const tile=(key,title,desc,done,total,count,action)=>`<a class="academy-track track-${key}" href="#${key}"><span class="track-symbol" aria-hidden="true">${key==='ib'?'ИБ':key==='sysadmin'?'IT':'EN'}</span><div class="track-content"><h2>${title}</h2><p>${desc}</p><small>${count} · ${done} из ${total} уроков</small><progress max="${total}" value="${done}" aria-label="Прогресс — ${title}"></progress><strong>${action} →</strong></div></a>`;
 A.innerHTML=`<div class="academy-home"><header class="academy-welcome"><div class="eyebrow">KERNVIK ACADEMY · 4.5</div><h1>Твои направления</h1><p>Выбери курс, чтобы продолжить обучение.</p></header><div class="academy-tracks">
 ${tile('sysadmin','Системное администрирование','Компьютеры, сети, Linux, Windows, серверы и практика поддержки.',sys.done,sys.total,sys.modules+' модулей',sys.ready?'Открыть курс':'Обновить копию')}
 ${tile('ib','Информационная безопасность','Техническая ИБ, защита инфраструктуры, SOC, расследования и повторение.',ibDone,C.lessons.length,'Теория и лаборатории','Открыть курс')}
 ${tile('english','Английский','Английский с нуля, аудио, базовая грамматика и профессиональная лексика.',enDone,30,'30 базовых уроков','Открыть курс')}
 </div><section class="card academy-shared"><h2>Учебные инструменты</h2><div class="academy-quick">
 ${[['cdc','Cyber Defense Center','50 расследований · SOC L1'],['homelab','Homelab','30 пошаговых лабораторных на ПК'],['career','Career Mode','Терминалы, собеседования и рабочие смены'],['company','Виртуальная IT-компания','18 заявок · 20 серверов'],['dstu','Магистратура ДГТУ 2027','75 тем'],['watchlist','Видеотека','Видео и загрузки'],['knowledge','Моя база знаний','Записи, закладки и выделения'],['calendar','Календарь','Время занятий'],['ready','Без интернета','Офлайн-копия и проверки'],['notes','Конспекты','Учебная библиотека'],['search','Глобальный поиск','По всем материалам'],['settings','Настройки','Прогресс и экспорт']].map(([id,title,sub])=>`<a href="#${id}"><strong>${title}</strong><small>${sub}</small></a>`).join('')}
 </div></section></div>`;
}
function groupMenu(active){
 const nav=document.querySelector('#nav');if(!nav)return;
 const remaining=new Map(Array.from(nav.querySelectorAll('a.navlink')).map(a=>[a.getAttribute('href').replace(/^#/,''),a]));
 nav.replaceChildren();const make=(parent,tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;parent.append(e);return e};
 const primary=make(nav,'div');primary.className='academy-nav-primary';
 for(const id of ['home','campus','pro','study','sysadmin','ib','english','shift','hub']){const a=remaining.get(id);if(!a)continue;remaining.delete(id);a.classList.add('academy-nav-track','nav-track-'+id);primary.append(a);if(id===active)a.setAttribute('aria-current','page')}
 function group(title,ids){const d=make(nav,'details');d.className='academy-nav-group';make(d,'summary',title);let selected=false;for(const id of ids){const a=remaining.get(id);if(!a)continue;remaining.delete(id);d.append(a);if(id===active){selected=true;a.setAttribute('aria-current','page')}}d.open=selected;if(d.querySelectorAll('a').length===0)d.remove()}
 group('Практика и карьера',['company','career','homelab','cdc']);
 group('ИБ · обучение и практика',['map','theory','practice','tools','studio','soc','exams','work','skills','insights','memory','cards','adaptive','mistakes','mastery']);
 group('Мой прогресс',['calendar','profile','bosses','achievements','inventory']);
 group('Материалы и подготовка',['dstu','watchlist','videos','knowledge','notes','resources','thesis']);
 group('Хранилище и настройки',['ready','settings']);
 if(remaining.size)group('Дополнительно',Array.from(remaining.keys()));
}

let detach25=()=>{},jump25='',query25='',filter25='Все',index25;
function library25({A,C,S,save,noteTitle,exportProgress,storage},page){
 detach25();detach25=()=>{};
 const db=()=>Array.isArray(S.meta.library25)?S.meta.library25:[];
 function commit(next){
  const before=S.meta.library25;
  S.meta.library25=next;save();
  if(!storage()){S.meta.library25=before;alert('Не удалось записать изменения. Проверь свободное место в браузере.');return false}
  return true
 }
 const make=(host,tag,text,fn)=>{
  const e=document.createElement(tag);if(text!=null)e.textContent=text;
  if(fn){e.type='button';e.onclick=fn}
  host.append(e);return e
 };
 const btn=(host,label,fn)=>make(host,'button',label,fn);
 function link25(host,title,path){
  const e=make(host,'a',title);e.href='#'+path;e.className='btn';return e
 }
 function edit(item,done){
  const modal=make(document.body,'dialog');modal.className='edit25';
  make(modal,'h2',item.kind);
  if(item.quote)make(modal,'blockquote',item.quote);
  function field(label,value,max,tag='input'){
   const el=make(make(modal,'label',label),tag);el.maxLength=max;el.value=value||'';return el
  }
  const title=field('Название',item.title,220),body=field('Моя запись',item.body,10000,'textarea'),tags=field('Метки через запятую',item.tags,180);
  const close=()=>modal.close();
  btn(modal,'Сохранить',()=>{
   if(!title.value.trim()){title.focus();return}
   const x={...item,id:item.id||crypto.randomUUID(),title:title.value.trim(),body:body.value,tags:tags.value.trim()};
   if(commit([x,...db().filter(y=>y.id!==x.id)])){close();done()}
  }).className='primary';
  btn(modal,'Отмена',close);
  modal.onclose=()=>modal.remove();modal.showModal()
 }
 const route=location.hash.slice(1);
 if(page!=='search'&&page!=='knowledge'){
  const english=page==='english';
  const selector=page==='sysadmin'&&route.startsWith('sysadmin/lesson-')?'.sa-reading':page==='lesson'?'.reading':page==='lab'?'#app':page==='dstu'&&route.startsWith('dstu/read/')?'#booktext':page==='dstu'&&route.startsWith('dstu/lesson/')?'#dstu':page==='notes'&&/^notes\/n\d+$/.test(route)?'.kn-reader article':english?'#en-body':null;
  if(!selector)return;
  let previous,englishKey='',bar,tools,current,stop=()=>{};
  const observe=new MutationObserver(attach);
  observe.observe(A,{subtree:true,childList:true});
  detach25=()=>{observe.disconnect();stop()};
  function attach(){
   const content=selector==='#app'?A:A.querySelector(selector);
   const sub=content?.dataset?.unit||'';
   if(previous===content&&sub===englishKey)return;
   stop();previous=content;englishKey=sub;
   if(!content||english&&!sub)return;
   const path=english?'english/'+sub:route;
   const title=(content.querySelector('h2')&&english?content.querySelector('h2'):(A.querySelector('.kn-reader h2,.reader h1')||A.querySelector('h1')))?.textContent||'Материал';
   bar=document.createElement('div');bar.className='tools25';A.prepend(bar);
   const note=make(bar,'small','Выдели фрагмент одного абзаца, чтобы сохранить цитату.');
   tools=make(document.body,'div');tools.className='float25';tools.hidden=true;
   const paragraphs=()=>Array.from(content.querySelectorAll('p,li,h2,h3,pre,td,.dintro,.dcall,.en-example strong')).filter(e=>!e.closest('.tools25,.kn-preview')&&e.textContent.trim());
   const target=(x,els)=>els[x.pos]?.textContent===x.anchor?els[x.pos]:els.find(e=>e.textContent===x.anchor);
   const marked=()=>db().filter(x=>x.path===path&&x.quote);
   const saved=()=>db().find(x=>x.path===path&&x.kind==='Закладка');
   const bookmark=btn(bar,'',()=>{
    const found=saved();
    if(found)edit(found,paint);
    else if(commit([{kind:'Закладка',title,path,id:crypto.randomUUID()},...db()]))paint()
   });
   link25(bar,'Моя база','knowledge');
   function paint(){
    bookmark.textContent=saved()?'В закладках · изменить':'В закладки';
    content.querySelectorAll('mark[data-ink25]').forEach(m=>{const p=m.parentNode;m.replaceWith(...m.childNodes);p.normalize()});
    const els=paragraphs();
    for(const x of marked()){
     const e=target(x,els);if(!e||e.textContent.slice(x.start,x.start+x.quote.length)!==x.quote)continue;
     const walker=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),nodes=[];
     while(walker.nextNode())nodes.push(walker.currentNode);
     let offset=0;
     for(const node of nodes){
      const start=Math.max(0,x.start-offset),end=Math.min(node.length,x.start+x.quote.length-offset);offset+=node.length;
      if(start>=end)continue;
      const r=new Range();r.setStart(node,start);r.setEnd(node,end);
      const ink=document.createElement('mark');ink.dataset.ink25=x.color;ink.title=x.body||'Открыть запись';
      ink.onclick=ev=>{ev.stopPropagation();edit(x,paint)};r.surroundContents(ink);
      if(jump25===x.id){jump25='';requestAnimationFrame(()=>ink.scrollIntoView({block:'center'}))}
     }
    }
   }
   function selection(){
    const s=window.getSelection();
    if(!s?.rangeCount||s.isCollapsed){tools.hidden=true;return}
    const r=s.getRangeAt(0),quote=r.toString();
    if(!content.contains(r.commonAncestorContainer)||!quote.trim()){tools.hidden=true;return}
    const els=paragraphs(),e=els.reverse().find(t=>t.contains(r.startContainer)&&t.contains(r.endContainer));
    if(!e||quote.length>1500||e.textContent.length>18000){tools.hidden=true;note.textContent='Выдели до 1500 символов в одном абзаце.';return}
    const pre=new Range();pre.selectNodeContents(e);pre.setEnd(r.startContainer,r.startOffset);
    current={kind:'Цитата',title,path,anchor:e.textContent,pos:els.reverse().indexOf(e),start:pre.toString().length,quote};
    tools.hidden=false
   }
   tools.onpointerdown=e=>e.preventDefault();
   for(const [color,label] of [['gold','Жёлтый'],['mint','Мятный'],['sky','Голубой']]){
    const b=btn(tools,label,()=>{
     const x=current;if(!x)return;
     const overlap=marked().some(y=>y.anchor===x.anchor&&y.pos===x.pos&&y.start<x.start+x.quote.length&&x.start<y.start+y.quote.length);
     window.getSelection().removeAllRanges();tools.hidden=true;
     if(overlap){note.textContent='Фрагмент уже выделен. Нажми на него, чтобы добавить комментарий.';return}
     if(commit([{...x,color,id:crypto.randomUUID()},...db()])){paint();note.textContent='Цитата сохранена. Нажми на неё для комментария.'}
    });b.dataset.ink25=color
   }
   btn(tools,'Отмена',()=>{window.getSelection().removeAllRanges();tools.hidden=true});
   document.addEventListener('selectionchange',selection);
   stop=()=>{document.removeEventListener('selectionchange',selection);bar.remove();tools.remove();current=null};
   paint()
  }
  attach();return
 }
 const search=page==='search';
 A.replaceChildren();const root=make(A,'section');root.className='hub25';
 make(root,'div','KERNVIK 3.0').className='eyebrow';
 make(root,'h1',search?'Поиск по академии':'Личная база знаний');
 const controls=make(root,'div');controls.className='actions';
 link25(controls,search?'Моя база':'По всей академии',search?'knowledge':'search');
 link25(controls,'Конспекты','notes');
 btn(controls,'Новая запись',()=>edit({kind:'Запись'},()=>{if(search)location.hash='knowledge';else{clear();draw()}})).className='primary';
 if(!search)btn(controls,'Экспорт прогресса',exportProgress);
 make(root,'p',search?'Ищи по заголовкам, тексту и меткам. Несколько слов можно вводить в любом порядке.':'Добавляй закладки в уроках. Выдели текст и выбери цвет. Нажми на подсветку, чтобы добавить комментарий.').className='muted';
 const box=make(root,'div');box.className='find25';
 const input=make(box,'input');input.type='search';input.id='query';input.placeholder='Тема, слово или метка';input.setAttribute('aria-label','Поиск по материалам');
 const select=make(box,'select');select.setAttribute('aria-label','Источник');
 const status=make(root,'p');status.setAttribute('role','status');
 const results=make(root,'div');
 const normal=v=>String(v||'').toLowerCase().replaceAll('ё','е');
 let bank=[],limit=20;
 function clear(){input.value='';select.value='Все';limit=20}
 function draw(){
  const mine=db().map(x=>({...x,text:[x.tags,x.quote,x.body].filter(Boolean).join(' · '),personal:true}));
  for(const [key,text] of Object.entries(S.notes||{}))if(typeof text==='string'&&text.trim()){
   const path=/^(lesson|lab):\d+$/.test(key)?key.replace(':','/'):/^vault:\d+$/.test(key)?'notes/n'+key.slice(6):'notes/mine';
   mine.push({kind:'Конспект',title:noteTitle(key),text,path})
  }
  const all=mine.concat(bank),prior=select.value||'Все';
  select.replaceChildren();for(const kind of new Set(['Все',...all.map(x=>x.kind)]))make(select,'option',kind);
  select.value=Array.from(select.options).some(o=>o.value===prior)?prior:'Все';
  const words=normal(input.value).trim().split(/\s+/).filter(Boolean);
  if(search){query25=input.value;filter25=select.value}
  const sourceFilter=select.value;const found=all.filter(x=>(sourceFilter==='Все'||x.kind===sourceFilter)&&words.every(w=>(x.norm||normal(x.title+' '+x.text)).includes(w)));
  if(words.length)found.sort((a,b)=>Number(normal(b.title).includes(words[0]))-Number(normal(a.title).includes(words[0])));
  status.textContent='Найдено · '+found.length+(found.length?'':' · Попробуй другое слово или источник');
  results.replaceChildren();
  for(const x of found.slice(0,limit)){
   const row=make(results,'article');row.className='card';
   make(row,'small',[x.kind,x.tags].filter(Boolean).join(' · '));
   make(row,'h2',x.title);
   const text=x.personal?[x.quote,x.body].filter(Boolean).join('\n'):x.text;
   if(text){
    const from=Math.max(0,normal(text).indexOf(words[0]||'')-64);
    make(row,'p',x.personal?text:(from?'…':'')+text.slice(from,from+250)+(from+250<text.length?'…':''))
   }
   if(x.path&&/^[a-z]+(\/[\w-]+)*$/.test(x.path)){
    const a=link25(row,'Открыть',x.path);a.onclick=()=>{jump25=x.id||'';if(x.kind==='Видео')window.KVVideo25=x.title}
   }
   if(x.personal){
    btn(row,'Изменить',()=>edit(db().find(y=>y.id===x.id),draw));
    btn(row,'Удалить',()=>{if(confirm('Удалить эту запись из базы? Исходный материал останется.')&&commit(db().filter(y=>y.id!==x.id)))draw()})
   }
  }
  if(found.length>limit)btn(results,'Показать ещё',()=>{limit+=20;draw()})
 }
 let pending25;
 function redraw(){cancelAnimationFrame(pending25);limit=20;if(root.isConnected)draw()}
 input.oninput=()=>{cancelAnimationFrame(pending25);pending25=requestAnimationFrame(redraw)};
 select.onchange=redraw;
 if(search){
  input.value=query25;
  status.textContent='Собираю поиск по офлайн-копии…';
  index25??=(async()=>{
   const list=[];
   function add(kind,title,path,values){
    const text=values.flat(Infinity).filter(x=>typeof x==='string').join(' ');
    list.push({kind,title,path,text,norm:normal(title+' '+text)})
   }
   KV39.index(add);KV44.index(add);KV37.index(add);KV38.index(add);
   for(const l of C.lessons)add('Курс ИБ',l.title,'lesson/'+l.id,[l.goal,l.sections.map(s=>[s.title,s.text]),l.example,l.task,l.quiz.map(q=>q.q)]);
   for(const p of C.labs)add('Практика',p.title,'lab/'+p.id,Object.values(p));
   const m=supplement||{};
   m.dstu27?.textbook?.forEach((t,i)=>t.sections.forEach(([h,v],j)=>add('ДГТУ',t.title+' · '+h,'dstu/read/'+i+'/'+j,v)));
   (m.sysadmin30?.lessons||m.sysadmin?.lessons)?.forEach((l,i)=>add('Сисадминство',l.title,'sysadmin/lesson-'+i,[l.goal,l.intro,l.terms,l.error,l.theory,l.practice[0],l.independent[0]]));
   if(KVCDC.valid(m.cdc34))m.cdc34.cases.forEach(c=>add('Cyber Defense Center',c.title,'cdc/'+c.id,[c.brief,c.assets,c.events.flat()]));
   if(KVHomelab.valid(m.homelab33))m.homelab33.labs.forEach(l=>add('Homelab',l.title,'homelab/'+l.id,[l.goal,l.artifact,l.steps.flat()]));
   if(KVCareer.valid(m.career32,m.company31)){const cr=m.career32;
     cr.shifts.forEach(x=>add('Career Mode',x[1],'career/'+x[0],[x[3]]));cr.networks.forEach(x=>add('Career Mode',x[1],'career/'+x[0],[x[2]]));cr.siem.forEach(x=>add('Career Mode',x.title,'career/'+x.id,[x.description]));for(const [mode,ts] of Object.entries(cr.terminals))ts.forEach(t=>add('Терминал',t[1],'career/terminal-'+mode,[t[2]]));}
   if(KVWork.validCompany31(m.company31))m.company31.tickets.forEach(t=>add('Виртуальная компания',t.title,'company/'+t.id,[t.impact,t.report,t.host]));
   m.sysadmin30?.labs?.forEach((l,i)=>add('Сисадминство · лаборатории',l.title,'sysadmin/lab-'+i,[l.case,l.guide,l.steps.map(s=>s[0])]));
   m.beginner?.lessons?.forEach((l,i)=>add('Английский',l.title,'english/day'+i,[l.rule,l.words,l.phrases,l.say]));
   m.english?.forEach((l,i)=>add('Английский для ИБ',l.intro[0],'english/it'+i,[l.intro,l.words]));
   m.englishLab?.topics?.forEach(([title,groups],i)=>add('Термины',title,'english/terms'+i,groups));
   m.glossary?.forEach(([name,meaning,id])=>add('Словарь ИБ',name,'lesson/'+id,[meaning]));
   m.soc?.forEach(([title,task,logs],i)=>add('Виртуальный SOC',title,'soc/'+i,[task,logs]));
   m.labs23?.forEach(([title,desc,steps],i)=>add('Лаборатории',title,'studio/'+i,[desc,steps]));
   KVLabs.names.forEach((name,i)=>add('Тренажёры',name,'dstu/labs/'+i,[m.dstu27?.study?.labs?.hints?.[i]]));
   const doc=new DOMParser().parseFromString(source,'text/html');
   doc.querySelectorAll('.entry h3').forEach(h=>add('Видео',h.textContent,'watchlist',[]));
   if(KVWork.validVideos31(supplement?.saVideos31))supplement.saVideos31.forEach(v=>add('Видео',v[2],'watchlist/sysadmin',[KVWork.videoGroups31[v[1]],v[3]]));
   for(const n of await KVNotes.catalog25())add('Библиотека',n.title,'notes/n'+n.id,[n.body]);
   return list
  })();
  index25.then(items=>{
   if(!root.isConnected)return;
   bank=items;
   if(filter25!=='Все')make(select,'option',filter25).selected=true;
   draw()
  }).catch(()=>{status.textContent='Не удалось собрать поиск. Проверь офлайн-копию.';index25=null});
 }else draw()
}

function correctCourse(course,pack=supplement?.coreCorrections47){
 // Only update existing quiz wording with an exact source match. Correct indices,
 // number/order of questions and existing progress keys are deliberately unchanged.
 if(pack?.revision!==1||!Array.isArray(pack.entries)||pack.entries.length>38||!Array.isArray(course?.lessons))return 0;
 let applied=0;const good=x=>typeof x==='string'&&x.trim()&&x.length<=2000;
 for(const row of pack.entries){
  if(!row||!Number.isInteger(row.id)||!Number.isInteger(row.index)||row.index<0||row.index>20||![row.expectedQuestion,row.expectedAnswer,row.question,row.answer,row.explanation].every(good))continue;
  const lesson=course.lessons.find(x=>x.id===row.id),quiz=lesson?.quiz?.[row.index];
  if(!quiz||!Array.isArray(quiz.options)||!Number.isInteger(quiz.correct)||quiz.q!==row.expectedQuestion||quiz.options[quiz.correct]!==row.expectedAnswer)continue;
  if(quiz.options.some((x,i)=>i!==quiz.correct&&x===row.answer))continue;
  quiz.q=row.question;quiz.options[quiz.correct]=row.answer;quiz.why=row.explanation;applied++;
 }
 return applied;
}
function patchAcademy(code){code=code.replace('const C=window.COURSE,','window.KVIntegrated.correctCourse(window.COURSE);const C=window.COURSE,');code=expandPractice(code)
 .replace('window.KVProgress={section:', 'window.KVProgress={writable:()=>storageOK,section:')
 .replace('catch(e){storageOK=false}updateSide();','catch(e){storageOK=false}window.KVIntegrated.storageNotice(storageOK);updateSide();')

 .replace("if(location.hash==='#search')renderSearch()", "if(location.hash==='#search')render()")
 .replace('search:renderSearch,','search:()=>{},knowledge:()=>{},')

 .replace('const calcXP=()=>C.lessons','const calcXP=()=>bonus24()+C.lessons')
 .replace("['first','◇','Первый шаг'", "...badges24(),['first','◇','Первый шаг'")
 .replace('function renderHome()',()=>[steps24,bonus24,badges24,skills24,rank21,spread21,insights21,overview20,academyHomeSA].join('\n')+'\nfunction renderHome()')
 .replace("['calendar','Календарь','notes'],['profile'", "['calendar','Календарь','notes']]],['Мой прогресс',[['profile'")
 .replace("['inventory','Инвентарь','tool'],['theory'", "['inventory','Инвентарь','tool']]],['Курс ИБ',[['theory'")
 .replace("['home','Обзор']", "['home','Обзор'],['campus','Академия','map'],['pro','Кабинет специалиста','profile'],['study','Учебный центр','book'],['shift','Стажировка','tool'],['hub','Мой маршрут','map'],['cdc','Cyber Defense Center','lab'],['homelab','Homelab','lab'],['career','Career Mode','tool'],['company','Виртуальная IT-компания','lab'],['sysadmin','Системное администрирование','tool'],['ib','Информационная безопасность','book'],['knowledge','Моя база','notes'],['skills','Дерево навыков','map'],['studio','Лаборатории','lab'],['dstu','Магистратура ДГТУ 2027','book'],['ready','Без интернета','exam'],['soc','Виртуальный SOC','lab'],['english','Английский','book'],['work','На работе','book']")
 .replace(/function memDue\(\)\{[^\n]*?\}/, 'function memDue(){return spread21(memPool().filter(q=>memCard(q).due<=todayKey()))}')
 .replace("['memory','План на сегодня','home']", "['insights','Аналитика ИБ','map'],['memory','План на сегодня','home']")
 .replace("['memory','Сегодня']", "['insights','Аналитика'],['memory','Сегодня']")
 .replace("['adaptive','exam','errors']", "['adaptive','exam','errors','weekly']")
 .replace("errors:'Ошибки'", "errors:'Ошибки',weekly:'Проверка недели'")
 .replace('S=v;theme(S.theme);render();', 'S=v;theme(S.theme);save();render();')
 .replace('nav(active);','nav(active);window.KVIntegrated.groupMenu(active);')
 .replace('home:renderHome,','home:academyHomeSA,campus:id=>KV44.render({A,C,S,save,lessonDone},id),pro:id=>KV39.render({A,C,S,save,lessonDone,achievementList,exportProgress,rank:rankState().cur.name,xp:calcXP()},id),study:id=>KV38.render({A,C,S,save,validated,exportProgress},id),shift:id=>KV37.render({A,C,S,save,lessonDone},id),hub:id=>KV36.render({A,C,S,save,lessonDone,exportProgress},id),cdc:id=>KVCDC.render(A,S,save,id),homelab:id=>KVHomelab.render(A,S,save,id),career:id=>KVCareer.render(A,S,save,id,{C,lessonDone}),company:id=>KVWork.company(A,S,save,id),ib:overview20,sysadmin:id=>KVWork.sysadmin(A,S,save,id),skills:skills24,studio:id=>KVWork.studio(A,S,save,id),insights:insights21,dstu:()=>KVDstu.render(A,S,save),ready:()=>KVWork.ready(A,exportProgress),soc:()=>KVWork.soc(A),english:()=>KVWork.english(A,S,save),work:()=>KVWork.work({A,C,S,MEM_BANK,memStats,memEnroll,labOf,nextLesson,lessonDone,labDone,examDone}),');if(code.includes('function render(){const [r,id]=location.hash')){code=code.replace('function noteTitle(k){','function noteTitle(k){if(k.startsWith("vault:"))return window.KVNotes?.title(+k.slice(6))||k;').replace('notes:renderNotes,', 'notes:window.KVNotes?()=>window.KVNotes.render({A,C,S,save,lessonDone,moduleDone,labDone,examDone,lessonsOf,labOf,renderNotes,download,exportProgress,bindCommon,esc,noteTitle}):renderNotes,').replaceAll('href="watchlist.html"','href="#watchlist"').replace('class="navlink" href="#watchlist"', "class=\"navlink ${active==='watchlist'?'active':''}\" href=\"#watchlist\"").replace('fn(id);bindCommon();updateSide();window.scrollTo(0,0)',"KVDstu.stop();KVWork.stop();if(route!=='watchlist'){fn(id);bindCommon();}updateSide();window.KVIntegrated.route(route);window.KVIntegrated.library25({A,C,S,save,noteTitle,exportProgress,storage:()=>storageOK},route);window.KVUX35?.afterRender({A,C,S,lessonDone,labDone,labOf,nextLesson,exportProgress,save},route);window.scrollTo(0,0)").replace('if(!enabled||document.hidden||time-last<33)return','if(!enabled||document.hidden||document.body.classList.contains("eco38")||document.body.classList.contains("reading39")||document.body.classList.contains("kv35-focus")||matchMedia("(prefers-reduced-motion: reduce)").matches||document.body.classList.contains("kv-library-active")||document.querySelector(".kv-player-dialog[open]")||time-last<(innerWidth<821?65:33))return');}if(code.includes('function bindLessonVideos(){'))code=code.replace("const opening=player.hidden;", "if(window.KVIntegrated.embedURL(video.url)&&navigator.onLine){window.KVIntegrated.play(video.url,video.title,()=>{const check=[...section.querySelectorAll('[data-lv-check]')].find(x=>x.dataset.lvCheck===video.id);if(check&&!check.checked){check.checked=true;check.dispatchEvent(new Event('change',{bubbles:true}));}},button);return;}const opening=player.hidden;");return code;}
function storageNotice(ok){
 let n=document.getElementById('kv-write-warning');
 if(ok){n?.remove();return}
 if(n)return;
 n=document.createElement('div');n.id='kv-write-warning';n.setAttribute('role','alert');
 n.textContent='Не удалось сохранить изменения. Не закрывай вкладку. Освободи место и повтори сохранение. ';
 const a=document.createElement('a');a.textContent='Экспорт прогресса';a.href='#settings';n.append(a);
 document.body.prepend(n)
}
window.KVIntegrated={correctCourse,expandMedia,patchVideo31,groupMenu,storageNotice,library25,reviewItems,patchAcademy,setup,route,theme,play,embedURL,go:r=>{location.hash=r},guard:root=>window.KVGuardSearch?.(root)};
})();
