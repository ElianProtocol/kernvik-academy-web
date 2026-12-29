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
 theme:svg('<path d="M20 15a8.5 8.5 0 0 1-11-11 8.5 8.5 0 1 0 11 11z"/>'),
 server:svg('<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01M11 6.5h6M11 17.5h6"/>'),
 shield:svg('<path d="M12 2 21 6v6c0 5-5 9-9 10-4-1-9-5-9-10V6zM8 12l3 3 5-6"/>'),
 language:svg('<path d="M4 3h16v13H9l-5 4zM8 11l2-5 2 5M8.7 9h2.6M15 7h3m-1.5 0v5"/>'),
 plan:svg('<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4m8-4v4M4 10h16M8 14l2 2 5-4"/>'),
 offline:svg('<path d="M4 17v4h16v-4M7 10l5 5 5-5M12 3v12"/>'),
 lab:svg('<path d="M9 3h6m-5 0v7l-6 10h16l-6-10V3M7 15h10"/>'),
 network:svg('<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5M5 17v-5h14v5"/>'),
 user:svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 3-7 8-7s8 2 8 7"/>'),
 briefcase:svg('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 13h18M10 12h4v3h-4z"/>'),
 cards:svg('<rect x="7" y="3" width="13" height="15" rx="2"/><path d="M16 21H4V6M10 8h7m-7 4h6"/>'),
 notes:svg('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>'),
 settings:svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>'),
 focus:svg('<path d="M9 3H3v6m12-6h6v6m0 6v6h-6m-6 0H3v-6"/><circle cx="12" cy="12" r="4"/>'),
 close:svg('<path d="m6 6 12 12M18 6 6 18"/>')
};
// Navigation labels and icons are presentation metadata only. All existing
// route strings and stored learning identifiers remain unchanged.
const navLabels={home:'Главная',path62:'Учебный путь',plan63:'План на полгода',campaign61:'Уровни и награды',atlas60:'Атлас схем',real60:'Реальная практика · инструменты',train60:'Визуальные тренажёры',knowledge49:'Граф знаний',infra49:'Единый IT-стенд',exam49:'Квалификационные экзамены',foundation51:'Рабочая база без воды',socskills51:'Практикум SOC L1',readiness50:'Готовность к профессии',repeat50:'Адаптивное повторение',interview50:'Собеседования',portfolio50:'Учебное портфолио',workshift50:'Учебные рабочие смены',study:'Сегодня и план','study/base':'IT-фундамент',campus:'Учебный кампус','campus/en':'Английский · практика','campus/net':'Сетевой полигон','campus/os':'Компьютерный стенд',watchlist:'Видеотека и загрузки',ready:'Без интернета',sysadmin:'Системное администрирование',ib:'Информационная безопасность',english:'Английский',dstu:'Магистратура ДГТУ',theory:'Теория ИБ',map:'Карта курса ИБ',practice:'Практика ИБ',tools:'Тренажёры',studio:'Лаборатории',soc:'Виртуальный SOC',cdc:'Cyber Defense Center',homelab:'Homelab',company:'Виртуальная IT-компания',career:'Career Mode',shift:'Стажировка',exams:'Экзамены',memory:'План повторения',cards:'Карточки',adaptive:'Адаптивные тесты',mistakes:'Журнал ошибок',mastery:'Усвоение знаний',skills:'Дерево навыков',insights:'Аналитика ИБ',videos:'Видео к урокам ИБ',knowledge:'Моя база знаний',notes:'Конспекты',resources:'Ресурсы',thesis:'Дипломный проект',hub:'Мой маршрут',pro:'Кабинет специалиста',work:'На работе',calendar:'Календарь',profile:'Персонаж ИБ (прежний)',bosses:'Боссы ИБ',achievements:'Достижения ИБ',inventory:'Инвентарь ИБ',settings:'Настройки',search:'Глобальный поиск'};
const navGroups=[
 ['quick','Быстрый доступ',['home','path62','plan63','knowledge49','study','watchlist','ready']],
 ['courses','Учёба',['atlas60','study/base','sysadmin','ib','english','campus/en','dstu','map','theory']],
 ['practice','Практика и стажировка',['real60','train60','campus','campus/os','campus/net','practice','studio','tools','soc','cdc','homelab','company','infra49','career','shift','exams','exam49']],
 ['career50','Путь к профессии',['foundation51','socskills51','readiness50','repeat50','interview50','portfolio50','workshift50']],
 ['review','Повторение и оценка',['memory','cards','adaptive','mistakes','mastery','skills','insights']],
 ['materials','Материалы',['videos','knowledge','notes','resources','thesis']],
 ['profile','Профиль и карьера',['campaign61','hub','pro','work','calendar','profile','bosses','achievements','inventory']],
 ['settings','Настройки и поиск',['settings','search']]
];
const primary54=['home','path62','plan63','repeat50'];
const newNav=['plan63','path62','campaign61','atlas60','real60','train60','knowledge49','infra49','exam49','foundation51','socskills51','readiness50','repeat50','interview50','portfolio50','workshift50','study/base','campus/en','campus/os','campus/net','search'];
const shortRoute=value=>String(value||'').replace(/^#/,'').replace(/\/+$/,'')||'home';
function routeCandidates(raw,fallback){
 const p=shortRoute(raw),head=p.split('/')[0],list=[p],put=(...x)=>list.push(...x.filter(Boolean));
 if(/^campus\/en(?:[-/]|$)/.test(p))put('campus/en','english','campus');
 if(/^campus\/(?:net|lab-)/.test(p))put('campus/net','campus');
 if(/^campus\/os(?:\/|$)/.test(p))put('campus/os','campus');
 if(/^study\/(?:base|read-)/.test(p))put('study/base','study');
 if(head==='lesson')put('theory','ib');if(head==='lab')put('practice','ib');if(head==='exam')put('exams','ib');
 put(head);
 if(['map','theory','practice','tools','studio','soc','exams','work','skills','insights','memory','cards','adaptive','mistakes','mastery','lesson','lab','exam','videos'].includes(head))put('ib');
 put(fallback);
 return [...new Set(list)]
}
function pickRoute(available,raw,fallback){
 const keys=new Set(available);return routeCandidates(raw,fallback).find(x=>keys.has(x))||null
}
function iconForRoute(raw){
 const p=shortRoute(raw),base=p.split('/')[0];
 const byRoute={'study/base':'theory','campus/en':'language','campus/net':'network','campus/os':'server','watchlist/sysadmin':'watchlist','career/ready':'briefcase','hub/portfolio':'briefcase','pro/jobs':'briefcase','pro/rack':'server','pro/device':'offline','study/cards':'cards','shift/repeat':'cards','shift/lab':'lab'};
 const byBase={home:'home',path62:'map',plan63:'plan',campaign61:'user',knowledge49:'network',infra49:'server',exam49:'cards',foundation51:'map',socskills51:'shield',readiness50:'briefcase',repeat50:'cards',interview50:'user',portfolio50:'notes',workshift50:'briefcase',study:'plan',campus:'map',watchlist:'watchlist',videos:'watchlist',ready:'offline',sysadmin:'server',ib:'shield',lesson:'shield',english:'language',dstu:'theory',theory:'theory',map:'map',practice:'lab',lab:'lab',tools:'lab',studio:'lab',soc:'shield',cdc:'shield',homelab:'network',company:'server',career:'briefcase',shift:'briefcase',exam:'cards',exams:'cards',memory:'cards',cards:'cards',adaptive:'cards',mistakes:'notes',mastery:'plan',skills:'map',insights:'plan',knowledge:'notes',notes:'notes',resources:'theory',thesis:'notes',hub:'map',pro:'user',work:'briefcase',calendar:'plan',profile:'user',bosses:'shield',achievements:'plan',inventory:'cards',settings:'settings',search:'search',focus:'focus'};
 return icons[byRoute[p]||byBase[base]||'theory']
}
function decorateRouteIcon(anchor,path){
 if(anchor.querySelector('.kv-route-icon'))return;
 const mark=document.createElement('span');mark.className='kv-route-icon';mark.setAttribute('aria-hidden','true');mark.innerHTML=iconForRoute(path);anchor.prepend(mark)
}
const asset=n=>new URL('assets/'+n,location.href).href;
function embedURL(raw){try{const u=new URL(raw);if(u.protocol!=='https:')return null;let id;if(['www.youtube.com','youtube.com','m.youtube.com'].includes(u.hostname)){if(u.pathname==='/watch')id=u.searchParams.get('v');else id=u.pathname.match(/^\/(?:shorts|embed)\/([\w-]{11})\/?$/)?.[1];}
else if(u.hostname==='youtu.be')id=u.pathname.slice(1);
if(id&&/^[\w-]{11}$/.test(id))return 'https://www.youtube-nocookie.com/embed/'+id+'?playsinline=1';
if(['rutube.ru','www.rutube.ru'].includes(u.hostname)){const m=u.pathname.match(/^\/(?:video|play\/embed)\/([a-f0-9]{32})\/?$/i);if(m)return 'https://rutube.ru/play/embed/'+m[1];}}catch{}return null;}
let library,frame,bar,backdrop,dialog,currentRoute,source,urls=[],lastFocus;
let menuReturn=null,drawerInert=[],pendingRouteFocus=false;
function menuItems(sidebar){return [...sidebar.querySelectorAll('a[href],button:not([disabled]),summary,select:not([disabled]),textarea:not([disabled]),input:not([disabled]),[tabindex="0"]')].filter(el=>el.getClientRects().length>0)}
function menuButtons(){return [document.getElementById('menuBtn'),bar?.querySelector('[data-menu]')].filter(Boolean)}
function closeMenu(restore=false){
 const sidebar=document.querySelector('#sidebar'),wasOpen=document.body.classList.contains('kv-drawer-open')||sidebar?.classList.contains('open');
 sidebar?.classList.remove('open');sidebar?.removeAttribute('role');sidebar?.removeAttribute('aria-modal');
 backdrop?.setAttribute('hidden','');document.body.classList.remove('kv-drawer-open');
 menuButtons().forEach(b=>b.setAttribute('aria-expanded','false'));
 drawerInert.forEach(([el,was])=>{if(was)el.setAttribute('inert','');else el.removeAttribute('inert')});drawerInert=[];
 if(wasOpen&&restore&&menuReturn?.isConnected)menuReturn.focus({preventScroll:true});menuReturn=null
}
function showMenu(trigger){
 const sidebar=document.querySelector('#sidebar');if(!sidebar)return;
 if(document.body.classList.contains('kv-drawer-open'))return closeMenu(true);
 if(innerWidth>=821)return;
 menuReturn=trigger||bar?.querySelector('[data-menu]');sidebar.classList.add('open');sidebar.setAttribute('role','dialog');sidebar.setAttribute('aria-modal','true');
 document.body.classList.add('kv-drawer-open');if(backdrop)backdrop.hidden=false;
 menuButtons().forEach(b=>b.setAttribute('aria-expanded','true'));
 drawerInert=[document.querySelector('.main'),bar].filter(Boolean).map(el=>[el,el.hasAttribute('inert')]);
 drawerInert.forEach(([el])=>el.setAttribute('inert',''));
 menuItems(sidebar)[0]?.focus({preventScroll:true})
}
function refreshMobile(path=location.hash){
 if(!bar)return;const links=[...bar.querySelectorAll('a')],winner=pickRoute(links.map(a=>shortRoute(a.hash)),path);
 let marked=false;
 links.forEach(a=>{const current=!marked&&shortRoute(a.hash)===winner;marked=marked||current;a.classList.toggle('active',current);if(current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 bar.querySelector('[data-menu]')?.classList.toggle('has-current',!marked)
}
function configureMobile(choices){
 if(!bar)return;const links=[...bar.querySelectorAll('a')];
 choices.forEach(([id,label],i)=>{const a=links[i+1];if(!a)return;a.href='#'+id;a.innerHTML=iconForRoute(id);const text=document.createElement('span');text.textContent=label;a.append(text);a.setAttribute('aria-label',navLabels[id]||label)});
 refreshMobile()
}
function updateBreadcrumb(path=location.hash){
 const p=shortRoute(path),base=p.split('/')[0],crumb=document.getElementById('crumb');if(!crumb)return;
 const chosen=pickRoute(Object.keys(navLabels),p),context=navLabels[chosen]||'Академия';
 const raw=base==='watchlist'?(p==='watchlist/sysadmin'?'Видеотека · системное администрирование':'Видеотека · информационная безопасность'):base==='home'?'Главная':base==='search'?'Глобальный поиск':document.querySelector('#app h1')?.textContent?.trim()||context;
 const title=String(raw).replace(/\s+/g,' ').slice(0,160);
 const parent=navGroups.find(g=>g[2].includes(chosen))?.[1]||'KERNVIK';
 const overline=title===context?parent:context,old=crumb.getAttribute('data-kv-title');
 if(old!==title+'|'+overline||!crumb.querySelector('.kv-crumb-title')){
  const small=document.createElement('span'),strong=document.createElement('strong');
  small.className='kv-crumb-context';small.textContent=overline;strong.className='kv-crumb-title';strong.textContent=title;
  crumb.replaceChildren(small,strong);crumb.setAttribute('data-kv-title',title+'|'+overline);crumb.setAttribute('title',overline+' · '+title)
 }
 document.title=title+' · KERNVIK Security Academy';
 if(pendingRouteFocus){pendingRouteFocus=false;const host=base==='watchlist'?library:document.getElementById('app');if(host){host.tabIndex=-1;host.focus({preventScroll:true})}}
}
function syncFocusControl(on){const b=document.querySelector('[data-drawer-action="focus"]');if(b){b.setAttribute('aria-pressed',String(on));b.querySelector('span').textContent=on?'Обычный режим':'Фокус'}}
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
// Read-only catalog from the already authenticated watchlist, without mounting it.
// Template content is inert; never execute the embedded scripts or load media.
function offlineCatalog54(){
 if(typeof source!=='string'||!source)return [];
 try{
  const template=document.createElement('template');template.innerHTML=source;
  const content=template.content,parsed={querySelector:q=>content.querySelector(q),querySelectorAll:q=>content.querySelectorAll(q),createElement:t=>document.createElement(t)};
  expandMedia(parsed,supplement);
  const rows=new Map();
  for(const card of content.querySelectorAll('.entry')){
   const a=card.querySelector('.actions a'),title=card.querySelector('h3')?.textContent?.trim();
   if(!a||!title||!embedURL(a.href))continue;
   const url=new URL(a.href),id=url.searchParams.get('v')||url.pathname.split('/').filter(Boolean).pop();
   if(!/^(?:[a-f0-9]{32}|[\w-]{11})$/i.test(id))continue;
   rows.set(id,{id,title:title.slice(0,300),track:card.dataset.track==='sysadmin'?'sysadmin':'ib',mirror:/^[a-f0-9]{32}$/i.test(card.dataset.mirror||'')?card.dataset.mirror:null});
  }
  return [...rows.values()].slice(0,1000);
 }catch{return []}
}
// Upgrade only the exact, digest-verified legacy progress adapters. Never rewrite a partial match.
function patchProgress55(code,section){
 const acad=section==='academy',key=acad?'KEY':'key',live=acad?'S':'seen',decode=acad?'window.KVProgress55.academyValue(JSON.parse(raw),validated)':'parent.KVProgress55.watchlistValue(JSON.parse(raw),ids)';
 const boot=acad?"let S=fresh(), storageOK=true;try{const v=localStorage.getItem(KEY);if(v)S=validated(JSON.parse(v));localStorage.setItem(KEY,JSON.stringify(S));}catch(e){storageOK=false;}":"try{seen=clean(JSON.parse(localStorage.getItem(key)||'{}'))}catch{storageOK=false}";
 const save=acad?"function save(){try{localStorage.setItem(KEY,JSON.stringify(S));storageOK=true}catch(e){storageOK=false}updateSide();if(storageOK)window.KVCloud?.changed()}":"function save(){try{localStorage.setItem(key,JSON.stringify(seen));storageOK=true}catch{storageOK=false}warn.hidden=storageOK;if(storageOK)window.KVCloud?.changed()}";
 const get=acad?"get:()=>{try{return syncSnapshot(validated(JSON.parse(localStorage.getItem(KEY))))}catch{return syncSnapshot(S)}}":"get:()=>{try{return clean(JSON.parse(localStorage.getItem(key)||'{}'))}catch{return seen}}";
 const apply=acad?"apply:v=>{const next=validated({...v,theme:S.theme,last:S.last});localStorage.setItem(KEY,JSON.stringify(next));S=next;const pos=window.scrollY;render();window.scrollTo(0,pos)}":"apply:v=>{const next=clean(v);localStorage.setItem(key,JSON.stringify(next));seen=next;render()}";
 const reload=acad?"reload:()=>{try{const next=validated(JSON.parse(localStorage.getItem(KEY)));if(!window.KVSyncCore.equal(next,S)){S=next;const pos=window.scrollY;render();window.scrollTo(0,pos)}}catch{}}":"reload:()=>{try{seen=clean(JSON.parse(localStorage.getItem(key)||'{}'));render()}catch{}}";
 if(![boot,save,get,apply,reload].every(x=>code.indexOf(x)>=0&&code.indexOf(x)===code.lastIndexOf(x))){if(code.includes(acad?'kernvik-academy-v1':'kernvik-watchlist-v1')&&code.includes('window.KVProgress={section:'))throw Error('Несовместимый адаптер сохранения прогресса');return code}
 const helper=acad?'window.KVProgress55':'parent.KVProgress55',fresh=acad?'fresh()':'{}',view=acad?'window':'parent';
 const prefix=acad?'let S=fresh(), storageOK=true;':'';
 const bootstrap=prefix+`const kvGuard55=${helper}.create({storage:localStorage,key:${key},section:'${section}',decode:raw=>${decode},owner:()=>{try{return JSON.parse(localStorage.getItem('kv-cloud-session-v1')||'null')?.user?.id||null}catch{return null}}});${live}=kvGuard55.boot(${fresh});storageOK=!kvGuard55.reason();function kvNotice55(){${helper}.notice(document,kvGuard55.reason(),kvGuard55.canExport()?()=>{if(!kvGuard55.canExport())return;const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(window.KVProgress?.pack?.(${live})||${live},null,2)],{type:'application/json'}));a.href=u;a.download='KERNVIK-${section}-draft.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}:null,()=>{${view}.location.hash='${acad?'home':'watchlist'}';${view}.location.reload()},kvGuard55.exportRaw()!==null?()=>{if(!confirm('Скачать исходные данные? Файл может содержать личные записи; храни его приватно.'))return;const raw=kvGuard55.exportRaw();if(raw===null)return;const a=document.createElement('a'),u=URL.createObjectURL(new Blob([raw],{type:'application/json'}));a.href=u;a.download='KERNVIK-${section}-original.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}:null,['unowned','unowned-corrupt'].includes(kvGuard55.reason())?()=>{if(!confirm('Подтверждаешь, что этот локальный прогресс принадлежит твоему аккаунту? Облачную версию нужно будет выбрать отдельно.'))return;if(kvGuard55.adopt(${live})){${view}.location.reload()}else alert('Не удалось подтвердить владельца. Исходные данные не изменены.')}:null)}if(!storageOK)setTimeout(kvNotice55,0);`;
 const savePatch=`function save(){storageOK=kvGuard55.save(${live});kvNotice55();${acad?'updateSide();':'warn.hidden=storageOK;'}if(storageOK)window.KVCloud?.changed();return storageOK}`;
 const api=acad?"window.KVProgress={section:'academy'":"window.KVProgress={section:'watchlist'";
 const freshCheck=acad?"syncSnapshot(window.KVProgress55.academyValue(JSON.parse(JSON.stringify(v)),validated))":"parent.KVProgress55.watchlistValue(v,ids)";
 const diskCheck=acad?'syncSnapshot(kvGuard55.disk())':'kvGuard55.disk()';
 const newApi=`window.KVProgress={exportAllowed:()=>kvGuard55.canExport(),writable:()=>storageOK&&!kvGuard55.reason(),syncCheck:()=>{const ok=kvGuard55.check();if(!ok){storageOK=false;kvNotice55()}return ok},recovery:()=>kvGuard55.reason(),needsChoice:()=>kvGuard55.needsChoice(),clearRecoveryChoice:()=>kvGuard55.clearChoice(),draft:()=>${acad?'syncSnapshot(S)':'clean(seen)'},raw:()=>kvGuard55.raw(),freshFor:v=>{try{if(!kvGuard55.check()){storageOK=false;kvNotice55();return false}return window.KVSyncCore.equal(${freshCheck},${diskCheck})}catch{return false}},section:'${section}'`;
 const newGet=acad?'get:()=>{const v=kvGuard55.disk();return syncSnapshot(v||S)}':'get:()=>kvGuard55.disk()||clean(seen)';
 const newApply=acad?"apply:(v,recover=false)=>{const next=window.KVProgress55.academyValue({...v,theme:S.theme,last:S.last},validated);if(!kvGuard55.apply(next,S,recover)){storageOK=false;kvNotice55();throw Error('Локальные данные изменились')}storageOK=true;S=next;kvNotice55();const pos=window.scrollY;render();window.scrollTo(0,pos);return true}" : "apply:(v,recover=false)=>{const next=parent.KVProgress55.watchlistValue(v,ids);if(!kvGuard55.apply(next,seen,recover)){storageOK=false;kvNotice55();throw Error('Локальные данные изменились')}storageOK=true;seen=next;kvNotice55();render();return true}";
 const newReload=acad?"reload:()=>{const r=kvGuard55.reload(S);if(!r){storageOK=false;kvNotice55();return false}storageOK=true;kvNotice55();if(!window.KVSyncCore.equal(r.value,S)){S=r.value;const pos=window.scrollY;render();window.scrollTo(0,pos)}return true}" : "reload:()=>{const r=kvGuard55.reload(seen);if(!r){storageOK=false;kvNotice55();return false}storageOK=true;seen=r.value;kvNotice55();render();return true}";
 if(code.indexOf(api)<0||code.indexOf(api)!==code.lastIndexOf(api))return code;
 let out=code.replace(boot,bootstrap).replace(save,savePatch).replace(api,newApi).replace(get,newGet).replace(apply,newApply).replace(reload,newReload);
 // Guard the original signed export handlers as well as the recovery notice.
 const exportStart=acad?"function exportProgress(){download(":"document.querySelector('#export').onclick=()=>{const data=";
 const exportSafe=acad?"function exportProgress(){if(!kvGuard55.canExport()){kvNotice55();return}download(":"document.querySelector('#export').onclick=()=>{if(!kvGuard55.canExport()){kvNotice55();return}const data=";
 if(out.indexOf(exportStart)<0||out.indexOf(exportStart)!==out.lastIndexOf(exportStart))throw Error('Несовместимый экспорт прогресса');
 out=out.replace(exportStart,exportSafe);
 // The explicit JSON import is also an optimistic write; never replace the live
 // draft before successful persistence. Missing-copy imports require a later cloud choice.
 if(acad){
  const a="const f=e.target.files[0];if(!f)return;try{const v=validated(JSON.parse(await f.text()));if(confirm('Заменить текущий прогресс данными из файла?')){S=v;theme(S.theme);render();toast('Прогресс импортирован')}}";
  const b="const f=e.target.files[0];if(!f)return;const expected55=kvGuard55.raw(),before55=JSON.stringify(S);try{const v=window.KVProgress55.academyValue(JSON.parse(await f.text()),validated);if(confirm('Заменить текущий прогресс данными из файла?')){if(!kvGuard55.restoreFromFile(v,S,expected55,before55)){kvNotice55();throw Error('Данные изменились или сохранение не подтверждено')}S=v;storageOK=true;document.documentElement.dataset.theme=S.theme;kvNotice55();updateSide();window.KVCloud?.changed();render();toast('Прогресс импортирован')}}";
  if(out.includes(a))out=out.replace(a,b);else throw Error('Несовместимый импорт прогресса');
  const toastStart="function toast(t){const el=$('#toast');";if(out.includes(toastStart))out=out.replace(toastStart,"function toast(t){if(!storageOK&&/^(?:Результат сохран[её]н|Имя сохранено|День сохран[её]н|Режим на сегодня сохран[её]н|Прогресс импортирован|Прогресс сброшен|Запись удалена)/.test(String(t)))t='Изменения не сохранены. Черновик остался на экране.';const el=$('#toast');");
 }else{
  const a="const file=ev.target.files[0];if(!file)return;try{const data=JSON.parse(await file.text());";
  const b="const file=ev.target.files[0];if(!file)return;const expected55=kvGuard55.raw(),before55=JSON.stringify(seen);try{const data=JSON.parse(await file.text());";
  const c="let n=0;for(const item of data.seen){if(!item||typeof item.url!=='string')continue;const id=byUrl.get(item.url);if(id&&!seen[id]){seen[id]=true;n++}}save();status.textContent='Импортировано новых отметок: '+n;render()";
  const d="let n=0;const next={...seen};for(const item of data.seen){if(!item||typeof item.url!=='string')continue;const id=byUrl.get(item.url);if(id&&!next[id]){next[id]=true;n++}}if((kvGuard55.missing()||kvGuard55.reason()==='unowned')&&!confirm('Восстановить локальные отметки из файла? Исходные данные будут заменены; облачную версию нужно будет выбрать отдельно.'))return;if(!kvGuard55.restoreFromFile(next,seen,expected55,before55)){kvNotice55();throw Error('Данные изменились или сохранение не подтверждено')}seen=next;storageOK=true;kvNotice55();window.KVCloud?.changed();status.textContent='Импортировано новых отметок: '+n;render()";
  if(out.includes(a)&&out.includes(c))out=out.replace(a,b).replace(c,d);else throw Error('Несовместимый импорт отметок');
 }
 return out
}
function patchVideo31(code){return patchProgress55(code,'watchlist')
 .replace('JSON.parse(await file.text())','await parent.KVIntegrated.readProgressImport(file)')
 .replace("['queue','archive','sources'].includes(next)","['all','queue','archive','recent','sources'].includes(next)")
 .replace("catalog.hidden=view==='sources';sourcesPanel.hidden=view!=='sources';","catalog.hidden=view==='sources'||view==='recent';sourcesPanel.hidden=view!=='sources';document.querySelector('#recentPanel').hidden=view!=='recent';")
 .replace("(view==='archive'?done:!done)","(view==='all'||(view==='archive'?done:!done))")
 .replace("window.KVProgress={writable:()=>storageOK&&!kvGuard55.reason(),syncCheck:()=>{const ok=kvGuard55.check();if(!ok){storageOK=false;kvNotice55()}return ok},recovery:","window.KVVideoView={render,view:()=>view};window.KVProgress={writable:()=>storageOK&&!kvGuard55.reason(),syncCheck:()=>{const ok=kvGuard55.check();if(!ok){storageOK=false;kvNotice55()}return ok},recovery:")
 .replace("window.KVProgress={section:'watchlist'","window.KVVideoView={render,view:()=>view};window.KVProgress={section:'watchlist'")
 .replace('const archived=cards.filter(c=>seen[c.dataset.id]).length;', 'const activeCards=cards.filter(c=>!c.hasAttribute("data-track-excluded"));const archived=activeCards.filter(c=>seen[c.dataset.id]).length;')
 .replace('cards.length-archived','activeCards.filter(c=>!seen[c.dataset.id]&&!c.hasAttribute("data-local-copy")).length')
 .replace("+' из '+cards.length","+' из '+activeCards.length")
 .replace('const match=(view===','const match=!c.hasAttribute("data-track-excluded")&&!c.hasAttribute("data-excluded")&&(view!=="queue"||!c.hasAttribute("data-local-copy"))&&(view===')
 .replace('for(const id of ids)if(Object.prototype.hasOwnProperty.call(obj,id)&&obj[id]===true)','for(const id of Object.keys(obj))if((ids.has(id)||/^sa-[a-f0-9]{32}$/.test(id))&&obj[id]===true)')
 .replaceAll("cards.find(c=>c.dataset.id===id).querySelector('a').getAttribute('href')","(cards.find(c=>c.dataset.id===id)?.querySelector('a')?.getAttribute('href')||'https://rutube.ru/video/'+id.slice(3)+'/')")
 }
let supplement;
function mount(){if(frame)return;const parsed=new DOMParser().parseFromString(source,'text/html');parsed.title=window.KVRelease?.watchlistTitle||'KERNVIK — Видеотека';expandMedia(parsed,supplement);const allowed=new Set(['assets/pwa.js','assets/sync-core.js','assets/cloud-sync.js']);for(const old of parsed.querySelectorAll('script')){const src=old.getAttribute('src');if(src&&!allowed.has(src))throw Error('Неожиданный скрипт видеотеки');if(src==='assets/pwa.js'){old.remove();continue}const script=parsed.createElement('script');if(src)script.src=new URL(src,location.href).href;else{const url=URL.createObjectURL(new Blob([patchVideo31(old.textContent)],{type:'text/javascript'}));urls.push(url);script.src=url;}old.replaceWith(script);}
const css=parsed.createElement('link');css.rel='stylesheet';css.href=asset('library.css');parsed.head.append(css);const quiet=parsed.createElement('link');quiet.rel='stylesheet';quiet.href=asset('library64.css');parsed.head.append(quiet);for(const node of parsed.querySelectorAll('link[rel="stylesheet"]')){if(!node.getAttribute('href').startsWith('https:'))node.href=new URL(node.getAttribute('href'),location.href).href;}
const bridge=parsed.createElement('script');bridge.src=asset('library.js');parsed.body.append(bridge);
frame=document.createElement('iframe');frame.title='Видеотека KERNVIK';frame.allow='fullscreen';frame.srcdoc='<!doctype html>'+parsed.documentElement.outerHTML;frame.addEventListener('load',()=>{urls.forEach(URL.revokeObjectURL);urls=[];try{window.KVIntegrated.theme();if(!frame.contentWindow.KVProgress)library.dataset.error='true'}catch{library.dataset.error='true'}});library.append(frame);}
function route(r){currentRoute=r;if(window.KVProgress?.writable?.()===false)storageNotice(false);
 document.body.classList.toggle('reading20',r==='lesson');
 const toggle=document.getElementById('fold20');
 if(toggle)toggle.setAttribute('aria-expanded',String(!document.body.classList.contains('fold20')));
 const open=r==='watchlist';document.body.classList.toggle('kv-library-active',open);library.hidden=!open;closeMenu();refreshMobile();
 if(open){try{mount();frame?.contentWindow.KVTrack31?.select(location.hash==='#watchlist/sysadmin'?'sysadmin':'ib')}catch{library.dataset.error='true'}window.KVIntegrated.theme();}else {if(dialog?.open)dialog.close();document.querySelector('#kv-file-player[open]')?.close()}updateBreadcrumb()
}
function theme(){try{if(frame)frame.contentDocument.documentElement.dataset.theme=document.documentElement.dataset.theme||'dark'}catch{}}
function setup(raw,media,portfolioOwner){const ux=document.createElement("link");ux.rel="stylesheet";ux.href=asset("ux35.css");document.head.append(ux);const pro=document.createElement("link");pro.rel="stylesheet";pro.href=asset("pro39.css");document.head.append(pro);KV39.init(media);KV44.init(media);window.KVKnowledge49?.init(media);window.KVInfra49?.init(media);window.KVExam49?.init(media);for(const mod of [window.KVRepeat50,window.KVInterview50,window.KVWorkshift50,window.KVReadiness50])mod?.init(media);window.KVPortfolio50?.init(media,portfolioOwner);window.KVFoundation51?.init(media);window.KVSocSkills51?.init(media);window.KVPractice56?.init?.(media);window.KVVisual59?.init(media?.visual59);window.KVVisual65?.init(media?.visual59,media?.visual65,media?.real60);window.KVGlossary65?.init(media?.glossary,media?.glossary65);window.KVLearn60?.init(media);window.KVTrain60?.init(media);window.KVToday54?.init?.(media);window.KVMastery54?.init?.(media);window.KVCampaign61?.init(media);window.KVPath62?.init(media);window.KVPlan63?.init(media);for(const n of ['knowledge49.css','credit49.css','company49.css','exam49.css','repeat50.css','interview50.css','portfolio50.css','workshift50.css','readiness50.css','foundation51.css','socskills51.css','practice56.css','visual59.css','learn60.css','train60.css','today54.css','mastery54.css','campaign61.css','path62.css','plan63.css']){const c=document.createElement('link');c.rel='stylesheet';c.href=asset(n);document.head.append(c)}const progressLabel=document.getElementById('sidePct')?.previousElementSibling;if(progressLabel)progressLabel.textContent='Прогресс ИБ';source=raw;supplement=media;KV37.init(media);KV38.init(media);KVWork.init(media);KVDstu.init(media);KVCareer.init(media);KVHomelab.init(media);KVCDC.init(media);const cdc=document.createElement("link");cdc.rel="stylesheet";cdc.href=asset("cdc.css");document.head.append(cdc);const hl=document.createElement("link");hl.rel="stylesheet";hl.href=asset("homelab.css");document.head.append(hl);const care=document.createElement("link");care.rel="stylesheet";care.href=asset("career.css");document.head.append(care);document.body.classList.add('kv-academy-shell');const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href=asset('integrated.css');document.head.append(sheet);const polish=document.createElement('link');polish.rel='stylesheet';polish.href=asset('polish54.css');document.head.append(polish);for(const name of ['study64.css','chrome64.css','reading64.css','chapter65.css','glossary65.css','visual65.css']){const style=document.createElement('link');style.rel='stylesheet';style.href=asset(name);document.head.append(style)}
library=document.createElement('section');library.id='kv-integrated-library';library.hidden=true;library.innerHTML='<p class="kv-library-error">Не удалось загрузить видеотеку. <button type="button">Повторить</button></p>';library.querySelector('button').onclick=()=>{frame?.remove();frame=null;delete library.dataset.error;mount()};document.querySelector('.main').append(library);
const fold=document.createElement('button');fold.id='fold20';fold.className='ghost';fold.innerHTML=icons.menu;fold.title='Свернуть или раскрыть меню';fold.setAttribute('aria-label',fold.title);fold.setAttribute('aria-controls','sidebar');
 document.body.classList.toggle('fold20',localStorage.getItem('kv-fold20')==='1');
 fold.onclick=()=>{const hide=document.body.classList.toggle('fold20');try{localStorage.setItem('kv-fold20',hide?'1':'0')}catch{}fold.setAttribute('aria-expanded',String(!hide))};
 document.getElementById('crumb').before(fold);
 const topMenu=document.getElementById('menuBtn'),sidebar=document.getElementById('sidebar');
 sidebar.setAttribute('aria-label','Навигация академии');
 if(topMenu){topMenu.innerHTML=icons.menu;topMenu.setAttribute('aria-controls','sidebar');topMenu.setAttribute('aria-expanded','false');topMenu.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();showMenu(topMenu)},true)}
 const drawerClose=document.createElement('button');drawerClose.type='button';drawerClose.className='ghost kv-drawer-close';drawerClose.innerHTML=icons.close;drawerClose.setAttribute('aria-label','Закрыть меню');drawerClose.onclick=()=>closeMenu(true);sidebar.querySelector('.brand')?.append(drawerClose);
 const drawerTools=document.createElement('div');drawerTools.className='kv-drawer-tools';sidebar.querySelector('.sidebottom')?.before(drawerTools);
 for(const [id,label,icon] of [['theme','Тема','theme'],['focus','Фокус','focus']]){
  const b=document.createElement('button');b.type='button';b.className='ghost';b.dataset.drawerAction=id;b.innerHTML=icons[icon]+'<span>'+label+'</span>';b.onclick=()=>document.getElementById(id==='theme'?'themeBtn':'kv35-focus')?.click();drawerTools.append(b)
 }
 bar=document.createElement('nav');bar.className='kv-mobile-nav';bar.setAttribute('aria-label','Быстрая навигация');for(const [id,label] of [['home','Главная'],['path62','Путь'],['plan63','План'],['repeat50','Повтор']]){const a=document.createElement('a');a.href='#'+id;a.innerHTML=iconForRoute(id);const text=document.createElement('span');text.textContent=label;a.append(text);a.setAttribute('aria-label',navLabels[id]);bar.append(a)}
 const menu=document.createElement('button');menu.type='button';menu.dataset.menu='';menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-controls','sidebar');menu.innerHTML=icons.menu+'<span>Меню</span>';menu.onclick=()=>showMenu(menu);bar.append(menu);document.body.append(bar);
 backdrop=document.createElement('button');backdrop.className='kv-menu-backdrop';backdrop.type='button';backdrop.tabIndex=-1;backdrop.setAttribute('aria-label','Закрыть меню');backdrop.hidden=true;backdrop.onclick=()=>closeMenu(true);document.body.append(backdrop);
 for(const [id,label,name] of [['searchBtn','Поиск','search'],['themeBtn','Переключить тему','theme']]){const b=document.getElementById(id);b.setAttribute('aria-label',label);b.innerHTML=icons[name]+'<span>'+ (name==='search'?'Поиск':'Тема')+'</span>'}
 document.addEventListener('keydown',e=>{if(!document.body.classList.contains('kv-drawer-open'))return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeMenu(true);return}if(e.key==='Tab'){const items=menuItems(sidebar);if(!items.length){e.preventDefault();closeMenu(true);return}const first=items[0],last=items.at(-1),a=document.activeElement;if(e.shiftKey&&(a===first||!sidebar.contains(a))){e.preventDefault();last.focus()}else if(!e.shiftKey&&(a===last||!sidebar.contains(a))){e.preventDefault();first.focus()}}},true);
 sidebar.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||!document.body.classList.contains('kv-drawer-open'))return;const same=shortRoute(a.hash)===shortRoute(location.hash);pendingRouteFocus=!same;closeMenu(same)});
 window.addEventListener('resize',()=>{if(innerWidth>=821)closeMenu(false)});new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 const viewport=window.visualViewport;
 if(viewport){const keyboard=()=>{const active=document.activeElement;document.body.classList.toggle('kv-keyboard-open',innerWidth<821&&!!active?.matches('input,textarea,[contenteditable=true]')&&innerHeight-viewport.height>120)};viewport.addEventListener('resize',keyboard);document.addEventListener('focusin',keyboard);document.addEventListener('focusout',()=>requestAnimationFrame(keyboard))}
 window.KVRelease?.apply(document);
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
 .replace('l.quiz.forEach((q,i)=>{','Array.from({length:Math.max(l.quiz.length,10)}).forEach((q,i)=>{')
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
 A.innerHTML=`<section class="tree24"><div class="eyebrow">KERNVIK · Курс ИБ</div><h1>Дерево навыков</h1>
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
  if(!window.KVIntegrated.commitMeta631(S,'track24',Number(btn.dataset.track24),save)){alert('Маршрут не сохранён. Проверь прогресс или обнови страницу.');return}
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
 d.innerHTML=`<section class="lead20"><div><div class="eyebrow">KERNVIK · ${new Date().toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'})}</div>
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
 A.innerHTML=`<div class="academy-home"><header class="academy-welcome"><div class="eyebrow">KERNVIK ACADEMY · ${window.KVRelease?.version||''}</div><h1>Твои направления</h1><p>Выбери курс, чтобы продолжить обучение.</p></header><div class="academy-tracks">
 ${tile('sysadmin','Системное администрирование','Компьютеры, сети, Linux, Windows, серверы и практика поддержки.',sys.done,sys.total,sys.modules+' модулей',sys.ready?'Открыть курс':'Обновить копию')}
 ${tile('ib','Информационная безопасность','Техническая ИБ, защита инфраструктуры, SOC, расследования и повторение.',ibDone,C.lessons.length,'Теория и лаборатории','Открыть курс')}
 ${tile('english','Английский','Английский с нуля, аудио, базовая грамматика и профессиональная лексика.',enDone,30,'30 базовых уроков','Открыть курс')}
 </div><section class="card academy-shared"><h2>Учебные инструменты</h2><div class="academy-quick">
 ${[['atlas60','Атлас схем','Все учебные иллюстрации по темам'],['real60','Реальная практика','Установка инструментов и задания на ПК'],['train60','Визуальные тренажёры','Топологии, диагностика и хронология'],['knowledge49','Граф знаний','Связи ИБ и сисадминства'],['infra49','Единый IT-стенд','Связанные практические задачи'],['exam49','Квалификационные экзамены','SOC L1 и Junior SysAdmin'],['foundation51','Рабочая база без воды','Порядок обучения до уровня junior'],['socskills51','Практикум SOC L1','Windows, KQL и облачные входы'],['readiness50','Готовность к профессии','Карта доказательств и пробелов'],['repeat50','Адаптивное повторение','План на 5, 15 или 30 минут'],['interview50','Собеседования','Технические вопросы и самопроверка'],['portfolio50','Портфолио','Учебные проекты и отчёты'],['workshift50','Учебные рабочие смены','Приоритет, SLA и разбор решений'],['cdc','Cyber Defense Center','50 расследований · SOC L1'],['homelab','Homelab','30 пошаговых лабораторных на ПК'],['career','Career Mode','Терминалы, собеседования и рабочие смены'],['company','Виртуальная IT-компания','18 заявок · 20 серверов'],['dstu','Магистратура ДГТУ 2027','75 тем'],['watchlist','Видеотека','Видео и загрузки'],['knowledge','Моя база знаний','Записи, закладки и выделения'],['calendar','Календарь','Время занятий'],['ready','Без интернета','Офлайн-копия и проверки'],['notes','Конспекты','Учебная библиотека'],['search','Глобальный поиск','По всем материалам'],['settings','Настройки','Прогресс и экспорт']].map(([id,title,sub])=>`<a href="#${id}"><strong>${title}</strong><small>${sub}</small></a>`).join('')}
 </div></section></div>`;
}
const navOpen=new Map();let lastNavPath='';
function groupMenu(active){
 const nav=document.querySelector('#nav');if(!nav)return;nav.setAttribute('aria-label','Разделы академии');
 const remaining=new Map(Array.from(nav.querySelectorAll('a.navlink')).map(a=>[shortRoute(a.getAttribute('href')),a]));
 for(const id of newNav)if(!remaining.has(id)){const a=document.createElement('a');a.className='navlink';a.href='#'+id;remaining.set(id,a)}
 const path=shortRoute(location.hash),chosen=pickRoute(remaining.keys(),path,active),changed=path!==lastNavPath;lastNavPath=path;
 nav.replaceChildren();const make=(parent,tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;parent.append(e);return e};
 function move(parent,id){
  const a=remaining.get(id);if(!a)return false;remaining.delete(id);
  const old=a.textContent.trim(),counter=a.querySelector('#memoryNavCount');a.classList.remove('active');a.removeAttribute('aria-current');
  a.replaceChildren();decorateRouteIcon(a,id);make(a,'span',navLabels[id]||old).className='kv-nav-label';
  if(counter)a.append(counter);a.classList.toggle('active',id===chosen);if(id===chosen)a.setAttribute('aria-current','page');parent.append(a);return true
 }
 function group(key,title,ids,primary=false,host=nav){
  if(!ids.some(id=>remaining.has(id)))return;
  const wrapper=make(host,primary?'div':'details');wrapper.className=primary?'academy-nav-primary':'academy-nav-group';
  if(primary)make(wrapper,'div',title).className='kv-nav-heading';
  else {wrapper.dataset.navGroup=key;make(wrapper,'summary',title);wrapper.open=ids.includes(chosen)||navOpen.get(key)===true;wrapper.addEventListener('toggle',()=>{if(wrapper.isConnected)navOpen.set(key,wrapper.open)})}
  const items=make(wrapper,'div');items.className='kv-nav-items';ids.forEach(id=>move(items,id))
 }
 group('main54','Учиться каждый день',primary54,true);
 if(remaining.size){
  const directory=make(nav,'details');directory.className='academy-nav-directory';directory.dataset.navGroup='directory54';
  const count=remaining.size,summary=make(directory,'summary','Все разделы · '+count);summary.className='kv-directory-heading';
  const currentInside=remaining.has(chosen);directory.open=currentInside||(!changed&&navOpen.get('directory54')===true);
  directory.addEventListener('toggle',()=>{if(directory.isConnected)navOpen.set('directory54',directory.open)});
  const list=make(directory,'div');list.className='kv-directory-items';
  navGroups.forEach(([key,title,ids])=>group(key,title,ids,false,list));
  if(remaining.size)group('other','Дополнительно',Array.from(remaining.keys()),false,list)
 }
}


// Search the current authenticated study material, not hidden grading keys.
// Each source is optional; a malformed bank cannot disable other sources.
const normalizeSearch56=v=>String(v||'').normalize('NFKC').toLowerCase().replaceAll('ё','е');
const searchRoute56=r=>typeof r==='string'&&/^[a-z][a-z0-9]*(?:\/[\w-]+){0,4}$/.test(r);
const videoId56=id=>typeof id==='string'&&/^(?:[a-f0-9]{32}|[\w-]{11})$/i.test(id);
function rankSearch56(items,query,kind='Все'){
 const words=normalizeSearch56(query).trim().split(/\s+/).filter(Boolean);
 function score(x){
  const title=normalizeSearch56(x.title),joined=words.join(' ');
  return (title===joined?100:0)+(title.startsWith(joined)?40:0)+(title.includes(joined)?20:0)+words.reduce((n,w)=>n+(title.includes(w)?8:0),0)
 }
 return items.filter(x=>(kind==='Все'||x.kind===kind)&&words.every(w=>(x.norm||normalizeSearch56(x.title+' '+x.text)).includes(w))).map((x,i)=>({x,i,n:words.length?score(x):0})).sort((a,b)=>b.n-a.n||a.i-b.i).map(v=>v.x)
}
async function buildSearch56(C,m,mods=window,catalog=offlineCatalog54){
 const list=[],seen=new Set(),rows=x=>Array.isArray(x)?x:[],attempt=fn=>{try{fn()}catch{}};
 const forRows=(xs,fn)=>rows(xs).forEach((x,i)=>attempt(()=>fn(x,i)));
 const check=(fn,...args)=>{if(typeof fn!=='function')return null;try{return fn(...args)===true}catch{return false}};
 const validId=n=>Number.isInteger(n)&&n>=0;
 function add(kind,title,path,values,meta={}){
  if(typeof kind!=='string'||typeof title!=='string'||!title.trim()||title.length>1000||!searchRoute56(path))return;
  const text=rows(values).flat(8).filter(x=>typeof x==='string').join(' ').slice(0,120000),key=JSON.stringify([kind,title,path,meta.videoId||'']);
  if(seen.has(key))return;seen.add(key);list.push({kind,title,path,text,norm:normalizeSearch56(title+' '+text),...(videoId56(meta.videoId)?{videoId:meta.videoId}:{}),...(meta.label?{label:meta.label}:{})})
 }
 const overlay=(type,i)=>{
  try{const x=(type==='i'?m?.theory46:m?.sysadmin46)?.lessons?.[type+i];
  // The actual guide must consider this private supplement renderable. Exclude checkpoint keys.
  if(!mods.KV45?.hasReading53?.(m,type,i)||!x)return [];
  return [x.foundation,x.flow,x.walkthrough,x.misconception]}catch{return []}
 };
 for(const mod of [mods.KV39,mods.KV44,mods.KV37,mods.KV38])attempt(()=>mod?.index?.(add));
 for(const [path,title,tags] of [
  ['plan63','План на полгода',['январь','июнь','2027','расписание','ежедневно','учебный план','календарь']],
  ['path62','Единый учебный путь',['маршрут','карта','порядок обучения','общая база','Junior SysAdmin','SOC L1']],
  ['campaign61','Уровни и награды',['уровни','XP','миссии','достижения','награды']],
  ['atlas60','Атлас схем',['иллюстрации','диаграммы','визуализация']],
  ['real60','Реальная практика',['Wireshark','установка','инструменты','Linux','Windows','лаборатория']],
  ['train60','Визуальные тренажёры',['топология','диагностика','хронология','SOC']],
  ['foundation51','Рабочая база без воды',['учебный план','порядок обучения','SOC L1','Junior SysAdmin','базовые навыки']],
  ['socskills51','Практикум SOC L1',['Sysmon','Windows Security','KQL','Entra','MFA','облачные журналы']],
  ['readiness50','Готовность к профессии',['SOC L1','Junior SysAdmin','компетенции','пробелы','доказательства']],
  ['repeat50','Адаптивное повторение',['план на день','активное воспроизведение','интервалы','ошибки']],
  ['interview50','Технические собеседования',['SOC L1','Junior SysAdmin','самопроверка','вопросы']],
  ['portfolio50','Учебное портфолио',['учебные проекты','отчёт','артефакты','экспорт']],
  ['workshift50','Учебная рабочая смена',['SOC L1','заявки','приоритет','SLA','эскалация']]
 ])add('Путь к профессии',title,path,tags);
 attempt(()=>{if(mods.KVVisual59?.valid?.(m?.visual59)){const lessons={...m.visual59.lessons,...(mods.KVVisual65?.valid?.(m?.visual65)?m.visual65.lessons:{})};for(const [k,cards] of Object.entries(lessons))forRows(cards,c=>add('Иллюстрации',c.title,'atlas60/'+k,[c.items,c.caption]));}});
 attempt(()=>{if(mods.KVLearn60?.valid?.(m?.real60))forRows(m.real60.tools,t=>add('Инструменты',t.title,'real60/'+t.id,[t.category,t.platform,t.why,t.requirements,t.install,t.steps]));});
 attempt(()=>{if(mods.KVTrain60?.valid?.(m?.train60))forRows(m.train60.cases,c=>add('Визуальная практика',c.title,'train60/'+c.id,[c.brief]));});
 const guide=(type,i)=>{const a=m?.theory45?.lessons?.[type+i];return Array.isArray(a)&&a.length===4?[a[0],a[1]]:[]};
 forRows(C?.lessons,l=>{if(validId(l?.id)&&l.id>=1&&l.id<=38)add('Курс ИБ',l.title,'lesson/'+l.id,[l.goal,rows(l.sections).map(x=>[x?.title,x?.text]),rows(l.summarySections).map(x=>[x?.title,x?.text]),l.example,l.task,rows(l.visual?.nodes).map(x=>[x?.title,x?.sub]),guide('i',l.id),overlay('i',l.id)])});
 forRows(C?.labs,p=>{if(validId(p?.id))add('Практика',p.title,'lab/'+p.id,[p.environment,p.steps,p.deliverable])});
 forRows(m?.dstu27?.textbook,(t,i)=>forRows(t?.sections,(section,j)=>{if(Array.isArray(section)&&typeof section[0]==='string')add('ДГТУ',t.title+' · '+section[0],'dstu/read/'+i+'/'+j,[section[1]])}));
 const saCurrent=check(mods.KVWork?.sysValid30,m?.sysadmin30,m?.sysadmin),saLegacy=check(mods.KVWork?.sysValid,m?.sysadmin);
 const saRows=saCurrent===true||saCurrent===null&&Array.isArray(m?.sysadmin30?.lessons)&&m.sysadmin30.lessons.length?m.sysadmin30?.lessons:saLegacy===false?[]:m?.sysadmin?.lessons;
 forRows(saRows,(l,i)=>{if(i<=129)add('Сисадминство',l?.title,'sysadmin/lesson-'+i,[l.goal,l.intro,l.terms,l.error,l.theory,rows(l.practice)[0],rows(l.independent)[0],guide('s',i),overlay('s',i)])});
 attempt(()=>{if(mods.KVCDC?.valid?.(m?.cdc34))forRows(m.cdc34.cases,c=>add('Cyber Defense Center',c.title,'cdc/'+c.id,[c.brief,c.assets,c.events]))});
 attempt(()=>{if(mods.KVHomelab?.valid?.(m?.homelab33))forRows(m.homelab33.labs,l=>add('Homelab',l.title,'homelab/'+l.id,[l.goal,l.artifact,rows(l.steps).map(s=>[s[0],s[1]])]))});
 attempt(()=>{if(!mods.KVCareer?.valid?.(m?.career32,m?.company31))return;const cr=m.career32;
  forRows(cr.shifts,x=>add('Career Mode',x[1],'career/'+x[0],[x[3]]));
  forRows(cr.networks,x=>add('Career Mode',x[1],'career/'+x[0],[x[2]]));
  forRows(cr.siem,x=>add('Career Mode',x.title,'career/'+x.id,[x.description]));
  for(const mode of ['linux','ps','cisco'])forRows(cr.terminals?.[mode],t=>{if(/^[a-z]+-\d{2}$/.test(t[0]))add('Терминал',t[1],'career/terminal-'+mode+'-'+t[0],[t[2]])});
 });
 attempt(()=>{if(mods.KVWork?.validCompany31?.(m?.company31))forRows(m.company31.tickets,t=>add('Виртуальная компания',t.title,'company/'+t.id,[t.impact,t.report,t.host]))});
 forRows(saCurrent===false?[]:m?.sysadmin30?.labs,(l,i)=>add('Сисадминство · лаборатории',l?.title,'sysadmin/lab-'+i,[l.case,l.guide,rows(l.steps).map(s=>s[0])]));
 forRows(check(mods.KVWork?.basicOK,m?.beginner)===false?[]:m?.beginner?.lessons,(l,i)=>{if(i<30)add('Английский',l?.title,'english/day'+i,[l.rule,l.words,l.phrases,l.say])});
 forRows(m?.english,(l,i)=>{if(i<6)add('Английский для ИБ',rows(l?.intro)[0],'english/it'+i,[l.intro,l.words])});
 // The English example is the hidden sentence used for word-order recall;
 // search the visible terminology and Russian prompt, not the answer.
 forRows(m?.englishLab?.topics,([title,groups],i)=>{if(i<23)add('Термины',title,'english/terms'+i,rows(groups).flatMap(g=>Array.isArray(g)?[g[0],g[2]]:[]))});
 // Canonical glossary targets are supplied by KV37.index; retain lesson references
 // under an honest label rather than claiming the lesson opens the exact term.
 forRows(m?.glossary,([name,meaning,id])=>{if(Number.isInteger(id)&&id>=1&&id<=38)add('Словарь ИБ',name,'lesson/'+id,[meaning],{label:'К уроку по термину'})});
 forRows(m?.soc,([title,task,logs],i)=>add('Виртуальный SOC',title,'soc/'+i,[task,logs]));
 forRows(check(mods.KVWork?.valid23,m?.labs23)===false?[]:m?.labs23,([title,desc],i)=>add('Лаборатории',title,'studio/'+i,[desc]));
 forRows(mods.KVLabs?.names,(name,i)=>add('Тренажёры',name,'dstu/labs/'+i,[]));
 attempt(()=>forRows(catalog(),v=>{if(videoId56(v?.id)&&['ib','sysadmin'].includes(v.track))add('Видео',v.title,v.track==='sysadmin'?'watchlist/sysadmin':'watchlist',[],{videoId:v.id})}));
 try{forRows(await mods.KVNotes?.catalog25?.(),n=>{if(validId(n?.id))add('Библиотека',n.title,'notes/n'+n.id,[n.body])})}catch{}
 return list
}

// Transaction for legacy scalar/array metadata controls. The signed adapter
// is the sole writer; a failing or stale save cannot leave optimistic marks.
function commitMeta631(S,key,value,save){
 const g=window.KVProgress,prior=S?.meta,had=!!S&&Object.hasOwn(S,'meta');
 if(!S||typeof save!=='function'||!['track24','library25'].includes(key)||prior!=null&&(typeof prior!=='object'||Array.isArray(prior)))return false;
 try{if(g?.writable?.()!==true||g?.freshFor?.(S)!==true)return false;S.meta={...(prior||{}),[key]:value};if(save()===true&&g.writable()===true)return true}catch{}
 if(had)S.meta=prior;else delete S.meta;return false
}
let detach25=()=>{},jump25='',query25='',filter25='Все',index25,index25Course,index25Media;
// Keep reading at the top without deleting, cloning or rebinding ancillary
// controls. Navigation back to the exact path/plan is intentionally left alone.
function createStudyTools64(A,anchor,label){
 if(!A||!anchor?.before)return null;
 let group=A.querySelector('.study64-tools');
 if(group)return group.querySelector('.study64-tools-body');
 group=document.createElement('details');group.className='study64-tools';group.setAttribute('data-reader57','skip');
 const summary=document.createElement('summary');summary.textContent=label;
 const body=document.createElement('div');body.className='study64-tools-body';group.append(summary,body);anchor.before(group);return body
}
function placeStudyBar64(A,bar,page){
 let anchor=null;
 if(page==='english')anchor=A.querySelector('#en-body');
 if(page==='dstu')anchor=A.querySelector('#booktext')||A.querySelector('#dstu h1')?.nextElementSibling;
 const body=anchor?createStudyTools64(A,anchor,'Закладки и заметки'):A.querySelector('.study64-tools-body');
 if(body)body.append(bar);else A.prepend(bar)
}
function studyFlow64(A,route){
 const path=location.hash.slice(1);
 if(!A||!(route==='lesson'&&/^lesson\/\d+$/.test(path)||route==='sysadmin'&&/^sysadmin\/lesson-\d+$/.test(path)))return;
 const anchor=A.querySelector(route==='lesson'?'.lesson-layout':'.sa-reading');if(!anchor)return;
 const selectors=['.g61-return','.tutor44','.full37','.tools25','.kv49-lesson-status','.mastery54-lesson'];
 const panels=selectors.map(selector=>A.querySelector(selector)).filter(Boolean);
 if(!panels.length)return;
 const body=createStudyTools64(A,anchor,'Инструменты урока и самопроверка');if(!body)return;
 for(const panel of panels)if(!body.contains(panel))body.append(panel)
}
function library25({A,C,S,save,noteTitle,exportProgress,storage},page){
 detach25();detach25=()=>{};
 const db=()=>Array.isArray(S.meta.library25)?S.meta.library25:[];
 function commit(next){
  if(!commitMeta631(S,'library25',next,save)){alert('Не удалось подтвердить сохранение. Проверь прогресс или свободное место; введённый текст не удалён.');return false}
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
   bar=document.createElement('div');bar.className='tools25';placeStudyBar64(A,bar,page);
   const note=make(bar,'small','Выдели фрагмент одного абзаца, чтобы сохранить цитату.');
   tools=make(document.body,'div');tools.className='float25';tools.hidden=true;
   const paragraphs=()=>{const entries=Array.from(content.querySelectorAll('p,li,h2,h3,pre,td,.dintro,.dcall,.en-example strong')).filter(e=>!e.closest('.tools25,.kn-preview,.chapter65-nav,.chapter65-jumps,.chapter65-mode,.chapter65-page-controls')&&e.textContent.trim());/* Additive diagrams must not shift positional anchors of unchanged lesson paragraphs. */return [...entries.filter(e=>!e.closest('.visual65')),...entries.filter(e=>e.closest('.visual65'))]};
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
   stop=()=>{document.removeEventListener('selectionchange',selection);const panel=bar.closest('.study64-tools');bar.remove();if(panel&&!panel.querySelector('.study64-tools-body')?.children.length)panel.remove();tools.remove();current=null};
   paint()
  }
  attach();return
 }
 const search=page==='search';
 A.replaceChildren();const root=make(A,'section');root.className='hub25';
 make(root,'div','KERNVIK '+(window.KVRelease?.version||'')).className='eyebrow';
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
 const normal=normalizeSearch56;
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
  const sourceFilter=select.value,found=rankSearch56(all,input.value,sourceFilter);
  status.textContent='Найдено · '+found.length+(found.length?'':' · Попробуй другое слово или источник');
  results.replaceChildren();
  for(const x of found.slice(0,limit)){
   const row=make(results,'article');row.className='card';
   make(row,'small',[x.kind,x.tags].filter(Boolean).join(' · '));
   make(row,'h2',x.title);
   const text=x.personal?[x.quote,x.body].filter(Boolean).join('\n'):x.text;
   if(text){
    const hits=words.map(w=>normal(text).indexOf(w)).filter(n=>n>=0),from=Math.max(0,(hits.length?Math.min(...hits):0)-64);
    make(row,'p',x.personal?text:(from?'…':'')+text.slice(from,from+250)+(from+250<text.length?'…':''))
   }
   if(x.path&&/^[a-z][a-z0-9]*(\/[\w-]+)*$/.test(x.path)){
    const a=link25(row,x.label||'Открыть',x.path);a.onclick=()=>{jump25=x.id||'';if(x.kind==='Видео'){window.KVVideo54=videoId56(x.videoId)?x.videoId:'';window.KVVideo25=x.title}}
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
  if(!index25||index25Course!==C||index25Media!==supplement){index25Course=C;index25Media=supplement;index25=buildSearch56(C,supplement||{})}
  const pendingIndex=index25;pendingIndex.then(items=>{
   if(!root.isConnected||pendingIndex!==index25)return;
   bank=items;
   if(filter25!=='Все')make(select,'option',filter25).selected=true;
   draw()
  }).catch(()=>{if(root.isConnected)status.textContent='Не удалось собрать поиск. Проверь офлайн-копию.';if(index25===pendingIndex)index25=null});
 }else draw()
}

function applyAudit51(course,pack=supplement?.coreAudit51){return window.KVCoreAudit51?.apply(course,pack)}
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
async function readProgressImport(file){
 // The ordinary progress export is localStorage-sized. Reject pathological or
 // prototype-bearing archives before the legacy application reads their fields.
 if(!file||!Number.isFinite(file.size)||file.size>32*1024*1024)throw Error('Файл прогресса слишком большой.');
 const value=JSON.parse(await file.text());if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Неверный формат прогресса.');
 const stack=[[value,0]];let keys=0;while(stack.length){const [node,depth]=stack.pop();if(depth>60)throw Error('Слишком сложная структура файла.');for(const k of Object.keys(node)){if(++keys>500000)throw Error('Слишком много записей в файле.');if(k==='__proto__'||k==='prototype'||k==='constructor')throw Error('Недопустимый ключ в файле прогресса.');const v=node[k];if(v&&typeof v==='object')stack.push([v,depth+1]);}}
 return value;
}
// Reading-mode view only: never mutates the verified course or progress. The six
// selected worked-example indices are structural IDs, not copied private content.
const lean53IBWorked=Object.freeze({4:8,9:8,16:7,24:7,28:7,34:7});
function lean53IBPlan(l){
 const full=l?.sections,deep=l?.deepCount,recap=l?.summarySections;
 // Only the verified layout is eligible: a detailed prefix followed by five
 // exact summary copies. Future/changed content falls back to the legacy view.
 if(!Number.isInteger(l?.id)||l.id<1||l.id>38||!Array.isArray(full)||!Number.isInteger(deep)||deep<1||deep+5!==full.length||!Array.isArray(recap)||recap.length!==5||!full.every(s=>typeof s?.title==='string'&&typeof s?.text==='string')||!recap.every((r,i)=>r?.title===full[deep+i].title&&r?.text===full[deep+i].text))return null;
 const example=lean53IBWorked[l.id]===full.length-1?full.length-1:null;
 return {deep,total:full.length,example};
}
function lean53IBChapter(s,i,esc){return `<section class="card flat study-chapter" id="section-${i}"><div class="eyebrow">Теория / ${String(i+1).padStart(2,'0')}</div><h2>${esc(s.title)}</h2><p>${esc(s.text)}</p></section>`}
function lean53IBReading(l,esc){
 const p=lean53IBPlan(l);if(!p)return l.sections.slice(0,l.deepCount||l.sections.length).map((s,i)=>lean53IBChapter(s,i,esc)).join('')+`<details class="card flat review-block"><summary>Краткий конспект для повторения</summary>${(l.summarySections||[]).map(s=>`<h3>${esc(s.title)}</h3><p>${esc(s.text)}</p>`).join('')}</details>`;
 const essential=l.sections.slice(0,p.deep).map((s,i)=>lean53IBChapter(s,i,esc)).join('');
 const supplemental=l.sections.slice(p.deep,p.example??p.total).map((s,j)=>lean53IBChapter(s,p.deep+j,esc)).join('');
 const example=p.example===null?'':lean53IBChapter(l.sections[p.example],p.example,esc);
 // The original recap is an exact copy of the tail; render that tail once,
 // in canonical order, and keep it available for detailed reading/repetition.
 return `<section class="card flat" data-lean53-ib-mode><div class="actions" role="group" aria-label="Режим чтения"><button type="button" class="primary" data-lean53-ib-basic aria-pressed="true" aria-controls="lean53-ib-more">Основное</button><button type="button" data-lean53-ib-full aria-pressed="false" aria-controls="lean53-ib-more">Подробно</button></div><p class="muted small" data-lean53-ib-status aria-live="polite">Основные объяснения и практический пример. Дополнительные главы доступны в подробном режиме. Контроль знаний одинаковый.</p></section>${essential}<details class="card flat review-block" id="lean53-ib-more"><summary>Дополнительные главы · краткий конспект для повторения</summary>${supplemental}</details>${example}`;
}
function lean53IBNav(l,esc){
 const link=(s,i)=>`<a href="#section-${i}" data-scroll="section-${i}">${esc(s.title)}</a>`,p=lean53IBPlan(l);
 if(!p)return l.sections.slice(0,l.deepCount||l.sections.length).map(link).join('');
 return l.sections.slice(0,p.deep).map(link).join('')+`<div data-lean53-ib-nav-more hidden>${l.sections.slice(p.deep,p.example??p.total).map((s,i)=>link(s,p.deep+i)).join('')}</div>`+(p.example===null?'':link(l.sections[p.example],p.example));
}
function bindLean53IB(A){
 const mode=A?.querySelector('[data-lean53-ib-mode]'),more=A?.querySelector('#lean53-ib-more');if(!mode||!more)return;
 const basic=mode.querySelector('[data-lean53-ib-basic]'),full=mode.querySelector('[data-lean53-ib-full]'),status=mode.querySelector('[data-lean53-ib-status]'),nav=A.querySelector('[data-lean53-ib-nav-more]');if(!basic||!full||!status||!nav)return;
 const sync=()=>{const open=more.open===true;basic.setAttribute('aria-pressed',String(!open));full.setAttribute('aria-pressed',String(open));basic.classList.toggle('primary',!open);full.classList.toggle('primary',open);nav.hidden=!open;status.textContent=open?'Все главы исходного урока доступны; повторяющийся конспект показан один раз. Контроль знаний одинаковый.':'Основные объяснения и практический пример. Дополнительные главы доступны в подробном режиме. Контроль знаний одинаковый.';};
 basic.onclick=()=>{more.open=false;sync()};full.onclick=()=>{more.open=true;sync()};more.addEventListener('toggle',sync);sync();
}
function patchLean53IB(code){
 // The exact signed renderLesson anchors must all occur once, and only inside
 // renderLesson. Never modify a partially matched template or unrelated route.
 const start='function renderLesson(id){const l=C.lessons.find(x=>x.id===+id);',at=code.indexOf(start);if(at<0||code.indexOf(start,at+1)>=0)return code;
 const end=code.indexOf('\nfunction ',at+start.length);if(end<0)return code;
 const body=code.slice(at,end);
 const a='${l.sections.slice(0,l.deepCount||l.sections.length).map((s,i)=>`<section class="card flat study-chapter" id="section-${i}"><div class="eyebrow">Теория / ${String(i+1).padStart(2,\'0\')}</div><h2>${esc(s.title)}</h2><p>${esc(s.text)}</p></section>`).join(\'\')}<details class="card flat review-block"><summary>Краткий конспект для повторения</summary>${(l.summarySections||[]).map(s=>`<h3>${esc(s.title)}</h3><p>${esc(s.text)}</p>`).join(\'\')}</details>';
 const b='${l.sections.slice(0,l.deepCount||l.sections.length).map((s,i)=>`<a href="#section-${i}" data-scroll="section-${i}">${esc(s.title)}</a>`).join(\'\')}';
 const c=";quizWidget(l.quiz,'lesson',l.id,3);";
 if(![a,b,c].every(x=>body.indexOf(x)>=0&&body.indexOf(x)===body.lastIndexOf(x)))return code;
 const changed=body.replace(a,'${window.KVIntegrated.lean53IBReading(l,esc)}').replace(b,'${window.KVIntegrated.lean53IBNav(l,esc)}').replace(c,';window.KVIntegrated.bindLean53IB(A);'+c.slice(1));return code.slice(0,at)+changed+code.slice(end);
}
function patchSettings53Reset(code){
 // Keep the existing destructive-action confirmation; recheck freshness and
 // re-enter the complete router so rebuilt settings UI sees the fresh state.
 const start='function renderSettings(){',at=code.indexOf(start);if(at<0||code.indexOf(start,at+1)>=0)return code;const end=code.indexOf('\nfunction ',at+start.length);if(end<0)return code;const body=code.slice(at,end),needle="save();renderSettings();toast('Прогресс сброшен')",guard="if(confirm('Удалить все сохранённые результаты и заметки?'))";
 if(body.indexOf(needle)<0||body.indexOf(needle)!==body.lastIndexOf(needle)||body.indexOf(guard+'{')<0||body.indexOf(guard)!==body.lastIndexOf(guard))return code;
 // The confirmation may stay open while another tab writes. Recheck the
 // exact live snapshot after consent, before replacing any learning state.
 const finalCheck="if(window.KVProgress?.writable?.()!==true||window.KVProgress?.freshFor?.(S)!==true){alert('Прогресс изменился или хранилище недоступно. Сброс отменён.');return}";
 if(body.indexOf('S=fresh();')<0||body.indexOf('S=fresh();')!==body.lastIndexOf('S=fresh();'))return code;
 return code.slice(0,at)+body.replace(guard+'{',guard+'{'+finalCheck).replace('S=fresh();','const previous55=S;S=fresh();').replace(needle,"if(save()===false){S=previous55;toast('Сброс не сохранён. Прежний прогресс оставлен.');return}render();toast('Прогресс сброшен')")+code.slice(end);
}
// Commit only the legacy learning namespaces touched by this action. The
// signed owner/CAS adapter remains the sole persistent writer.
function commitLegacyLearning632(S,keys,mutate,save){
 const g=window.KVProgress,allowed=['lessons','exams','labs','memory','activity'];
 if(!S||!Array.isArray(keys)||!keys.length||new Set(keys).size!==keys.length||keys.some(k=>!allowed.includes(k)||!S[k]||typeof S[k]!=='object'||Array.isArray(S[k]))||typeof mutate!=='function'||typeof save!=='function')return false;
 let prior;
 try{
  if(g?.writable?.()!==true||g?.freshFor?.(S)!==true)return false;
  prior=Object.fromEntries(keys.map(k=>[k,S[k]]));
  const detached=Object.fromEntries(keys.map(k=>[k,JSON.parse(JSON.stringify(prior[k]))]));
  Object.assign(S,detached);mutate();if(save()===true)return true;
 }catch{}
 if(prior)Object.assign(S,prior);return false
}
function patchLegacyLearning632(code){
 // The protected HTML is not edited. Patch these complete, unique anchors in
 // the verified legacy script before execution, never a partial match.
 if(!code.includes('function quizWidget(qs,kind,id,need)'))return code;
 const once=(source,from,to)=>{if(source.indexOf(from)<0||source.indexOf(from)!==source.lastIndexOf(from))throw Error('Несовместимый обработчик учебного зачёта');return source.replace(from,()=>to)};
 const fn=(source,signature,transform)=>{
  const at=source.indexOf(signature);if(at<0||at!==source.lastIndexOf(signature))throw Error('Несовместимый обработчик учебного зачёта');
  const end=source.indexOf('\nfunction ',at+signature.length);if(end<0)throw Error('Несовместимый обработчик учебного зачёта');
  return source.slice(0,at)+transform(source.slice(at,end))+source.slice(end)
 };
 code=fn(code,'function recordActivity(kind,id,before){',body=>once(body,"save();if(after.xp>before.xp||newModules.length||newAchievements.length)showReward(after,before,newModules,newAchievements);else toast('Результат сохранён')","return ()=>{if(after.xp>before.xp||newModules.length||newAchievements.length)showReward(after,before,newModules,newAchievements);else toast('Результат сохранён')}"));
 code=fn(code,'function quizWidget(qs,kind,id,need){',body=>{
  body=once(body,'let answers={},submitted=false;','let answers={},submitted=false,saveFailed=false;');
  body=once(body,'<div class="row" style="margin-top:16px"><span class="muted small" id="qcount">','<div role="status" class="warning">'+ '${saveFailed?"Результат не сохранён и не зачтён. Ответы оставлены; восстанови сохранение и попробуй снова.":""}'+'</div><div class="row" style="margin-top:16px"><span class="muted small" id="qcount">');
  body=once(body,"submitted=true;const score=qs.reduce((n,q,i)=>n+(answers[i]===q.correct),0);const record=kind==='lesson'?S.lessons:S.exams;const old=record[id]||{};const before=gameSnapshot();const passed=old.pass===true||score>=need;memRecordLegacy(qs,answers);record[id]={score:Math.max(old.score||0,score),total:qs.length,pass:passed,attempts:(old.attempts||0)+1,date:old.pass?old.date||new Date().toISOString():new Date().toISOString()};if(!old.pass&&score>=need){recordActivity(kind,id,before);paint()}else{save();paint();toast(score>=need?'Зачёт уже получен':'Результат сохранён')}","const score=qs.reduce((n,q,i)=>n+(answers[i]===q.correct),0);const key=kind==='lesson'?'lessons':'exams';let reward=null;const ok=window.KVIntegrated.commitLegacyLearning632(S,[key,'memory','activity'],()=>{const record=S[key],old=record[id]||{},before=gameSnapshot(),passed=old.pass===true||score>=need;memRecordLegacy(qs,answers);record[id]={score:Math.max(old.score||0,score),total:qs.length,pass:passed,attempts:(old.attempts||0)+1,date:old.pass?old.date||new Date().toISOString():new Date().toISOString()};if(!old.pass&&score>=need)reward=recordActivity(kind,id,before)},save);submitted=ok;saveFailed=!ok;updateSide();paint();if(ok){if(reward)reward();else toast(score>=need?'Зачёт уже получен':'Результат сохранён')}");
  return body
 });
 code=fn(code,'function renderLab(id){',body=>{
  body=once(body,"S.labs[p.id]={checks,done:S.labs[p.id]?.done===true&&checks.length===p.checks.length};save()","if(!window.KVIntegrated.commitLegacyLearning632(S,['labs'],()=>{S.labs[p.id]={checks,done:S.labs[p.id]?.done===true&&checks.length===p.checks.length}},save)){for(const box of $$('[data-labcheck]'))box.checked=(S.labs[p.id]?.checks||[]).includes(+box.dataset.labcheck);updateSide();toast('Критерий не сохранён. Прежняя отметка оставлена.')}");
  body=once(body,"const before=gameSnapshot();const first=!S.labs[p.id]?.done;S.labs[p.id]={checks,done:true,date:S.labs[p.id]?.date||new Date().toISOString()};if(first)recordActivity('lab',p.id,before);else{save();toast('Лабораторная уже отмечена')}renderLab(id);bindCommon()","let reward=null;const ok=window.KVIntegrated.commitLegacyLearning632(S,['labs','activity'],()=>{const before=gameSnapshot(),first=!S.labs[p.id]?.done;S.labs[p.id]={checks,done:true,date:S.labs[p.id]?.date||new Date().toISOString()};if(first)reward=recordActivity('lab',p.id,before)},save);if(!ok){updateSide();toast('Лабораторная не зачтена: сохранение не подтверждено. Отчёт оставлен.');return}if(reward)reward();else toast('Лабораторная уже отмечена');renderLab(id);bindCommon()");
  body=once(body,"S.labs[p.id]={checks:$$('[data-labcheck]:checked').map(i=>+i.dataset.labcheck),done:false};save();renderLab(id);bindCommon()","if(!window.KVIntegrated.commitLegacyLearning632(S,['labs'],()=>{S.labs[p.id]={checks:$$('[data-labcheck]:checked').map(i=>+i.dataset.labcheck),done:false}},save)){updateSide();toast('Снятие отметки не сохранено. Результат оставлен.');return}renderLab(id);bindCommon()");
  return body
 });
 return code
}
function patchAcademy(code){code=patchProgress55(patchLegacyLearning632(patchSettings53Reset(patchLean53IB(code))),'academy');code=code.replace('window.KVProgress55.academyValue(JSON.parse(await f.text()),validated)','window.KVProgress55.academyValue(await window.KVIntegrated.readProgressImport(f),validated)');code=code.replace('const C=window.COURSE,','window.KVIntegrated.correctCourse(window.COURSE);window.KVIntegrated.applyAudit51(window.COURSE);const C=window.COURSE,');code=expandPractice(code)
 .replace('window.KVProgress={section:', 'window.KVProgress={writable:()=>storageOK,freshFor:v=>{try{const raw=localStorage.getItem(KEY);return storageOK&&!!raw&&window.KVSyncCore.equal(syncSnapshot(validated(JSON.parse(raw))),syncSnapshot(validated(JSON.parse(JSON.stringify(v)))))}catch{return false}},section:')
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
 .replace("$('#menuBtn').onclick=()=>$('#sidebar').classList.toggle('open');","$('#menuBtn').onclick=e=>window.KVIntegrated.showMenu(e.currentTarget);")
 .replace("$('#sidebar').classList.remove('open');const fn=","window.KVIntegrated.closeMenu(false);const fn=")
 .replace("if(e.key==='Escape'){ $('#sidebar').classList.remove('open'); closeLevelUp(); }","if(e.key==='Escape'){window.KVIntegrated.closeMenu(true);closeLevelUp();}")
 .replace('home:renderHome,','home:academyHomeSA,plan63:id=>window.KVPlan63.render({A,C,S,lessonDone},id),path62:id=>window.KVPath62.render({A,C,S,lessonDone},id),campaign61:id=>window.KVCampaign61.render({A,C,S,lessonDone},id),atlas60:id=>window.KVLearn60.render({A,C,S,save,lessonDone},"atlas60"+(id?"/"+id:"")),real60:id=>window.KVLearn60.render({A,C,S,save,lessonDone},"real60"+(id?"/"+id:"")),train60:id=>window.KVTrain60.render({A,C,S,save,lessonDone},id),knowledge49:id=>KVKnowledge49.render({A,C,S,save,lessonDone},id),infra49:id=>KVInfra49.render({A,C,S,save,lessonDone},id),exam49:id=>KVExam49.render({A,C,S,save,lessonDone},id),readiness50:id=>KVReadiness50.render({A,C,S,save,lessonDone},id),repeat50:id=>KVRepeat50.render({A,C,S,save,lessonDone},id),interview50:id=>KVInterview50.render({A,C,S,save,lessonDone},id),portfolio50:id=>KVPortfolio50.render({A,C,S,save,lessonDone},id),workshift50:id=>KVWorkshift50.render({A,C,S,save,lessonDone},id),foundation51:id=>KVFoundation51.render({A,C,S,save,lessonDone},id),socskills51:id=>KVSocSkills51.render({A,C,S,save,lessonDone},id),campus:id=>KV44.render({A,C,S,save,lessonDone},id),pro:id=>KV39.render({A,C,S,save,lessonDone,achievementList,exportProgress,rank:rankState().cur.name,xp:calcXP()},id),study:id=>KV38.render({A,C,S,save,validated,exportProgress,lessonDone},id),shift:id=>KV37.render({A,C,S,save,lessonDone},id),hub:id=>KV36.render({A,C,S,save,lessonDone,exportProgress},id),cdc:id=>KVCDC.render(A,S,save,id),homelab:id=>KVHomelab.render(A,S,save,id),career:id=>KVCareer.render(A,S,save,id,{C,lessonDone}),company:id=>KVWork.company(A,S,save,id),ib:overview20,sysadmin:id=>KVWork.sysadmin(A,S,save,id),skills:skills24,studio:id=>KVWork.studio(A,S,save,id),insights:insights21,dstu:()=>KVDstu.render(A,S,save),ready:()=>KVWork.ready(A,exportProgress,{C,S,lessonDone}),soc:()=>KVWork.soc(A),english:()=>KVWork.english(A,S,save),work:()=>KVWork.work({A,C,S,MEM_BANK,memStats,memEnroll,labOf,nextLesson,lessonDone,labDone,examDone}),');if(code.includes('function render(){const [r,id]=location.hash')){code=code.replace('function noteTitle(k){','function noteTitle(k){if(k.startsWith("vault:"))return window.KVNotes?.title(+k.slice(6))||k;').replace('notes:renderNotes,', 'notes:window.KVNotes?()=>window.KVNotes.render({A,C,S,save,lessonDone,moduleDone,labDone,examDone,lessonsOf,labOf,renderNotes,download,exportProgress,bindCommon,esc,noteTitle}):renderNotes,').replaceAll('href="watchlist.html"','href="#watchlist"').replace('class="navlink" href="#watchlist"', "class=\"navlink ${active==='watchlist'?'active':''}\" href=\"#watchlist\"").replace('fn(id);bindCommon();updateSide();window.scrollTo(0,0)',"KVDstu.stop();KVWork.stop();window.KVExam49?.stop();for(const mod of [window.KVRepeat50,window.KVInterview50,window.KVPortfolio50,window.KVWorkshift50,window.KVReadiness50,window.KVFoundation51,window.KVSocSkills51])mod?.stop?.();if(route!=='watchlist'){fn(id);bindCommon();}updateSide();window.KVIntegrated.route(route);window.KVIntegrated.library25({A,C,S,save,noteTitle,exportProgress,storage:()=>storageOK},route);window.KVUX35?.afterRender({A,C,S,lessonDone,labDone,labOf,nextLesson,exportProgress,save},route);window.KVIntegrated.decorateKnowledge49({A,C,S,lessonDone,save},route);window.KVFoundation51?.decorate?.({A,C,S},route);window.KVIntegrated.decorateProfession50(A,route);window.KVIntegrated.studyFlow64(A,route);window.KVChapter65?.mount(A,route);window.KVGlossary65?.mount(A,route);window.KVIntegrated.updateBreadcrumb?.();window.scrollTo(0,0)").replace('if(!enabled||document.hidden||time-last<33)return','if(!enabled||document.hidden||document.body.classList.contains("eco38")||document.body.classList.contains("reading39")||document.body.classList.contains("kv35-focus")||matchMedia("(prefers-reduced-motion: reduce)").matches||document.body.classList.contains("kv-library-active")||document.querySelector(".kv-player-dialog[open]")||time-last<(innerWidth<821?65:33))return');}if(code.includes('function bindLessonVideos(){'))code=code.replace("const opening=player.hidden;", "if(window.KVIntegrated.embedURL(video.url)&&navigator.onLine){window.KVIntegrated.play(video.url,video.title,()=>{const check=[...section.querySelectorAll('[data-lv-check]')].find(x=>x.dataset.lvCheck===video.id);if(check&&!check.checked){check.checked=true;check.dispatchEvent(new Event('change',{bubbles:true}));}},button);return;}const opening=player.hidden;");return code;}
function lessonKey49(hash){const p=String(hash||'').replace(/^#/,'');let m=/^lesson\/(\d+)$/.exec(p);if(m&&+m[1]>=1&&+m[1]<=38)return 'i'+(+m[1]);m=/^sysadmin\/lesson-(\d+)$/.exec(p);if(m&&+m[1]>=0&&+m[1]<130)return 's'+(+m[1]);return null}
function creditText49(row,id){if(!row||row.state==='direct'||row.state==='remaining')return '';const cross=(row.sources||[]).some(k=>k[0]!==id[0]);const from=cross?'из другого курса':'из пройденных тем';return row.state==='shared'?'Теория зачтена '+from+' · контроль отдельно':'Связанные навыки '+row.learned+'/'+row.total+' · есть пробелы'}
function decorateKnowledge49(ctx,route,mapping=supplement?.knowledge49){
 const core=window.KVKnowledge49Core,A=ctx?.A;if(!A||!core||!['home','ib','theory','lesson','sysadmin','study','map','skills'].includes(route))return;
 const report=core.analyze(mapping,core.completed(ctx),core.weak(ctx));if(!report)return;
 const make=(host,tag,text,klass)=>{const e=document.createElement(tag);if(klass)e.className=klass;if(text!=null)e.textContent=text;host.append(e);return e};
 for(const a of A.querySelectorAll('a[href]')){const id=lessonKey49(a.hash);if(!id)continue;const row=report.lessons[id],label=creditText49(row,id);let tag=a.querySelector('.kv49-credit');if(!label){tag?.remove();continue}if(!tag)tag=make(a,'span',null,'kv49-credit');tag.className='kv49-credit '+(row.state==='shared'?'kv49-shared':'kv49-partial');tag.textContent=label;}
 if(route==='home'){
  for(const [path,key] of [['ib','i'],['sysadmin','s']]){const card=A.querySelector('a.academy-track[href="#'+path+'"] .track-content');if(!card)continue;const c=report.summary.courses[key],tag=card.querySelector('.kv49-course-credit')||make(card,'small',null,'kv49-course-credit');tag.textContent='Общий зачёт: '+(c.direct+c.shared)+' из '+c.total+' · '+c.shared+' по связанным знаниям';}
 }
 const lessonId=lessonKey49(location.hash),status=lessonId?report.lessons[lessonId]:null;
 if(lessonId&&status&&!A.querySelector('.kv49-lesson-status')){const label=creditText49(status,lessonId),panel=document.createElement('section');panel.className='card kv49-lesson-status';make(panel,'strong',label||('Связь с картой знаний · '+status.learned+'/'+status.total+' навыков'));make(panel,'p',status.state==='direct'?'Свой контроль урока пройден.':label?'Зачёт относится к общей теории. Практика, тесты и баллы своего курса не подменяются.':'Навыки будут засчитаны по результатам пройденного урока.');const link=make(panel,'a','Открыть связанные навыки','btn'),target=status.missing[0]||mapping.lessons[lessonId]?.[0];link.href=target?'#knowledge49/skill-'+encodeURIComponent(target):'#knowledge49';const heading=A.querySelector('h1');if(heading?.closest('.sa-header'))heading.closest('.sa-header').after(panel);else if(heading?.parentElement?.classList.contains('row'))heading.parentElement.after(panel);else if(heading)heading.after(panel);else A.prepend(panel)}
 if((route==='home'||route==='ib'||route==='theory'||route==='sysadmin')&&!lessonId&&!A.querySelector('.kv49-summary')){const panel=document.createElement('section');panel.className='card kv49-summary';const course=route==='sysadmin'?'s':route==='ib'||route==='theory'?'i':null,c=course?report.summary.courses[course]:null;make(panel,'h2',course?'Взаимный зачёт знаний':'Единая карта знаний');make(panel,'p',course?c.direct+' пройдено в курсе · '+c.shared+' зачтено по теории · '+c.partial+' частично':'Освоено '+report.summary.learned+' из '+report.summary.total+' общих и специальных навыков ('+report.summary.percent+'%). Осталось '+report.summary.remaining+'.');const meter=make(panel,'progress');meter.max=course?c.total:report.summary.total;meter.value=course?c.direct+c.shared:report.summary.learned;meter.setAttribute('aria-label',course?'Пройденные и теоретически зачтённые уроки':'Связанные навыки по результатам курсов');const a=make(panel,'a','Открыть граф знаний →','btn primary');a.href='#knowledge49';make(panel,'small','Прямой прогресс курса остаётся отдельным от перекрёстного зачёта.');const home=A.querySelector('.academy-home'),tracks=home?.querySelector('.academy-tracks'),heading=A.querySelector('h1');if(tracks)tracks.after(panel);else if(home)home.prepend(panel);else if(heading?.closest('.sa-header'))heading.closest('.sa-header').after(panel);else if(heading)heading.after(panel);else A.prepend(panel)}
}
const profession50=['foundation51','socskills51','readiness50','repeat50','interview50','portfolio50','workshift50'];
function decorateProfession50(A,route){
 const alternatives={career:profession50,memory:['repeat50'],shift:['workshift50'],exam49:['readiness50','interview50'],hub:['portfolio50']};
 const links=profession50.includes(route)?profession50:alternatives[route];if(!links||A.querySelector('.kv50-routebar'))return;
 const nav=document.createElement('nav');nav.className='kv50-routebar';nav.setAttribute('aria-label','Путь к профессии');
 if(!profession50.includes(route)){const title=document.createElement('small');title.textContent='Учебный маршрут · прежние результаты сохранены';nav.append(title)}
 for(const id of links){const a=document.createElement('a');a.href='#'+id;a.textContent=navLabels[id];a.className='btn'+(id===route?' primary':'');if(id===route)a.setAttribute('aria-current','page');nav.append(a)}
 A.prepend(nav)
}
function storageNotice(ok){
 let n=document.getElementById('kv-write-warning');
 if(ok){n?.remove();return}
 if(n)return;
 n=document.createElement('div');n.id='kv-write-warning';n.setAttribute('role','alert');
 n.textContent='Не удалось сохранить изменения. Не закрывай вкладку. Освободи место и повтори сохранение. ';
 const a=document.createElement('a');a.textContent='Экспорт прогресса';a.href='#settings';n.append(a);
 document.body.prepend(n)
}
window.KVIntegrated={studyFlow64,placeStudyBar64,commitLegacyLearning632,patchLegacyLearning632,commitMeta631,patchProgress55,offlineCatalog54,patchSettings53Reset,lean53IBPlan,lean53IBReading,lean53IBNav,bindLean53IB,patchLean53IB,applyAudit51,decorateProfession50,lessonKey49,creditText49,decorateKnowledge49,readProgressImport,routeCandidates,pickRoute,iconForRoute,decorateRouteIcon,refreshMobile,configureMobile,updateBreadcrumb,syncFocusControl,showMenu,closeMenu,correctCourse,expandMedia,patchVideo31,groupMenu,storageNotice,library25,reviewItems,patchAcademy,setup,route,theme,play,embedURL,go:r=>{location.hash=r},guard:root=>window.KVGuardSearch?.(root)};
})();
