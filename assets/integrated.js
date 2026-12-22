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
function closeMenu(){document.querySelector('#sidebar')?.classList.remove('open');backdrop?.setAttribute('hidden','');bar?.querySelector('[data-menu]')?.setAttribute('aria-expanded','false')}
function showMenu(){const sidebar=document.querySelector('#sidebar');if(sidebar.classList.contains('open'))return closeMenu();sidebar.classList.add('open');backdrop.hidden=false;bar.querySelector('[data-menu]').setAttribute('aria-expanded','true')}
function makePlayer(){dialog=document.createElement('dialog');dialog.className='kv-player-dialog';dialog.setAttribute('aria-labelledby','kv-player-title');dialog.innerHTML='<header><div><p>Видеоплеер</p><h2 id="kv-player-title"></h2></div><button type="button" class="ghost" aria-label="Закрыть плеер">✕</button></header><div class="kv-player-slot"></div><footer><p>Если ролик недоступен во встроенном плеере, открой оригинал.</p><div class="kv-player-actions"><a class="btn" target="_blank" rel="noopener noreferrer">Открыть на платформе ↗</a><button type="button" class="primary kv-player-mark">✓ Просмотрено</button></div></footer>';document.body.append(dialog);dialog.querySelector('header button').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',()=>{dialog.querySelector('.kv-player-slot').replaceChildren();dialog.querySelector('.kv-player-mark').onclick=null;try{lastFocus?.focus({preventScroll:true})}catch{}lastFocus=null});}
function play(raw,title,mark,focus){const url=embedURL(raw);if(!url||!navigator.onLine)return false;if(!dialog)makePlayer();lastFocus=focus||document.activeElement;dialog.querySelector('h2').textContent=title;dialog.querySelector('footer a').href=raw;const btn=dialog.querySelector('.kv-player-mark');btn.hidden=typeof mark!=='function';btn.onclick=()=>{mark?.();dialog.close()};const player=document.createElement('iframe');player.title=title;player.referrerPolicy='strict-origin-when-cross-origin';player.allow='encrypted-media; picture-in-picture; fullscreen';player.allowFullscreen=true;player.src=url;dialog.querySelector('.kv-player-slot').replaceChildren(player);if(!dialog.open)dialog.showModal();return true;}
function expandMedia(parsed,data){
 if(!Array.isArray(data?.videos))return;
 const sections=[...parsed.querySelectorAll('.section .items')];
 const entries=()=>[...parsed.querySelectorAll('.entry')];
 const original=entries();
 if(!original.length)return;
 const valid=id=>/^[a-f0-9]{32}$/.test(id);
 const rutube=id=>'https://rutube.ru/video/'+id+'/';
 const byId=new Map(original.map(c=>[Number(c.dataset.id),c]));
 const added=new Map();
 for(const [id,g,title,desc,channel,time] of data.videos){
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
 for(const [index,id,relation] of data.alt||[]){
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
 const stats=parsed.querySelectorAll('.stats b');
 if(stats.length>=2){
  stats[0].textContent=entries().length;
  stats[0].nextElementSibling.textContent='выпусков · '+(entries().length-9)+' видео и 9 аудио';
  stats[1].textContent=entries().filter(c=>c.dataset.new==='1').length;
 }
}
let supplement;
function mount(){if(frame)return;const parsed=new DOMParser().parseFromString(source,'text/html');expandMedia(parsed,supplement);const allowed=new Set(['assets/pwa.js','assets/sync-core.js','assets/cloud-sync.js']);for(const old of parsed.querySelectorAll('script')){const src=old.getAttribute('src');if(src&&!allowed.has(src))throw Error('Неожиданный скрипт видеотеки');if(src==='assets/pwa.js'){old.remove();continue}const script=parsed.createElement('script');if(src)script.src=new URL(src,location.href).href;else{const url=URL.createObjectURL(new Blob([old.textContent.replace('cards.length-archived','cards.filter(c=>!seen[c.dataset.id]&&!c.hasAttribute("data-local-copy")).length').replace('const match=(view===', 'const match=!c.hasAttribute("data-excluded")&&(view!=="queue"||!c.hasAttribute("data-local-copy"))&&(view===')],{type:'text/javascript'}));urls.push(url);script.src=url;}old.replaceWith(script);}
const css=parsed.createElement('link');css.rel='stylesheet';css.href=asset('library.css');parsed.head.append(css);for(const node of parsed.querySelectorAll('link[rel="stylesheet"]')){if(!node.getAttribute('href').startsWith('https:'))node.href=new URL(node.getAttribute('href'),location.href).href;}
const bridge=parsed.createElement('script');bridge.src=asset('library.js');parsed.body.append(bridge);
frame=document.createElement('iframe');frame.title='Видеотека KERNVIK';frame.allow='fullscreen';frame.srcdoc='<!doctype html>'+parsed.documentElement.outerHTML;frame.addEventListener('load',()=>{urls.forEach(URL.revokeObjectURL);urls=[];try{window.KVIntegrated.theme();if(!frame.contentWindow.KVProgress)library.dataset.error='true'}catch{library.dataset.error='true'}});library.append(frame);}
function route(r){currentRoute=r;
 document.body.classList.toggle('reading20',r==='lesson');
 const toggle=document.getElementById('fold20');
 if(toggle)toggle.setAttribute('aria-expanded',String(!document.body.classList.contains('fold20')));const open=r==='watchlist';document.body.classList.toggle('kv-library-active',open);library.hidden=!open;closeMenu();const active=({lesson:'theory',lab:'theory',videos:'watchlist'})[r]||r;for(const link of bar.querySelectorAll('a')){const yes=link.hash==='#'+active;link.classList.toggle('active',yes);if(yes)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');}
 if(open){document.querySelector('#crumb').textContent='Видеотека';try{mount()}catch{library.dataset.error='true'}window.KVIntegrated.theme();}else {if(dialog?.open)dialog.close();document.querySelector('#kv-file-player[open]')?.close()}}
function theme(){try{if(frame)frame.contentDocument.documentElement.dataset.theme=document.documentElement.dataset.theme||'dark'}catch{}}
function setup(raw,media){source=raw;supplement=media;KVWork.init(media);KVDstu.init(media);document.body.classList.add('kv-academy-shell');const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href=asset('integrated.css');document.head.append(sheet);
library=document.createElement('section');library.id='kv-integrated-library';library.hidden=true;library.innerHTML='<p class="kv-library-error">Не удалось загрузить видеотеку. <button type="button">Повторить</button></p>';library.querySelector('button').onclick=()=>{frame?.remove();frame=null;delete library.dataset.error;mount()};document.querySelector('.main').append(library);
const fold=document.createElement('button');fold.id='fold20';fold.className='ghost';fold.textContent='☰';fold.title='Свернуть или раскрыть меню';fold.setAttribute('aria-label',fold.title);fold.setAttribute('aria-controls','sidebar');
 document.body.classList.toggle('fold20',localStorage.getItem('kv-fold20')==='1');
 fold.onclick=()=>{const hide=document.body.classList.toggle('fold20');localStorage.setItem('kv-fold20',hide?'1':'0');fold.setAttribute('aria-expanded',String(!hide))};
 document.getElementById('crumb').before(fold);
 bar=document.createElement('nav');bar.className='kv-mobile-nav';bar.setAttribute('aria-label','Быстрая навигация');for(const [id,label] of [['home','Главная'],['map','Карта'],['theory','Теория'],['watchlist','Видео']]){const a=document.createElement('a');a.href='#'+id;a.innerHTML=icons[id]+'<span>'+label+'</span>';bar.append(a);}const menu=document.createElement('button');menu.type='button';menu.dataset.menu='';menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-controls','sidebar');menu.innerHTML=icons.menu+'<span>Меню</span>';menu.onclick=showMenu;bar.append(menu);document.body.append(bar);
backdrop=document.createElement('button');backdrop.className='kv-menu-backdrop';backdrop.type='button';backdrop.setAttribute('aria-label','Закрыть меню');backdrop.hidden=true;backdrop.onclick=closeMenu;document.body.append(backdrop);
for(const [id,label,name] of [['searchBtn','Поиск','search'],['themeBtn','Переключить тему','theme']]){const b=document.getElementById(id);b.setAttribute('aria-label',label);b.innerHTML=icons[name]+'<span>'+ (name==='search'?'Поиск':'Тема')+'</span>'}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});document.querySelector('#sidebar').addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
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
 A.innerHTML=pageTitle('Академия 2.3 · Курс ИБ','Повторение и аналитика','Карточки, результаты проверок и время из учебного календаря.')+memNav()+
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
function overview20(){
 renderHome();
 const today=todayKey(),last=C.lessons.find(l=>l.id===S.last),n=last&&!lessonDone(last)?last:nextLesson();
 const sum=days=>Object.entries(S.calendar.entries).reduce((a,[k,v])=>a+(dayDelta(today,k)>=0&&dayDelta(today,k)<days?Number(v.minutes)||0:0),0);
 const d=document.createElement('div');d.className='dash20';
 const count=C.lessons.filter(lessonDone).length,weak=memStats().weak;
 const tile=(id,title,sub)=>'<a href="#'+id+'"><strong>'+title+'</strong><small>'+sub+'</small></a>';
 d.innerHTML=`<section class="lead20"><div><div class="eyebrow">KERNVIK 2.3 · ${new Date().toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'})}</div>
 <h1>${esc(n.title)}</h1><p>${esc(n.goal)}</p><div class="actions">${link('lesson/'+n.id,count===C.lessons.length?'Повторить урок':n===last?'Продолжить урок':'Начать урок',true)}${link('map','Карта курса')}</div></div>
 <a href="#map" class="dial20" aria-label="Прогресс курса ИБ ${pct()}%"><span><b>${pct()}%</b>Курс ИБ</span></a></section>
 <div class="strip20">${tile('theory','Уроки ИБ',count+' из '+C.lessons.length)}${tile('calendar','За 7 дней',timeLabel(sum(7)))}${tile('calendar','За 30 дней',timeLabel(sum(30)))}${tile('ready','Офлайн','Копия и загрузки')}</div>
 <h2>План на сегодня</h2><div class="tasks20">
 ${tile('lesson/'+n.id,'01 · Теория',esc(n.title))}
 ${tile('lab/'+labOf(n.module).id,'02 · Практика',esc(labOf(n.module).title))}
 ${tile('insights','03 · Повторение','В очереди · '+memDue().length+' / Слабые · '+weak)}</div>
 <div class="actions">${link('insights','Аналитика ИБ')}${link('calendar','Записать время')}<small>Сегодня в журнале · ${timeLabel(sum(1))}</small></div>
 <h2>Быстрый доступ</h2><div class="tasks20">
 ${tile('studio','Лаборатории','Офлайн-практикум')}${tile('dstu','Магистратура','ДГТУ · 2027')}${tile('english','Английский','С нуля и для ИБ')}${tile('soc','Виртуальный SOC','Разобрать события')}
 ${tile('work','На работе','Короткие занятия')}${tile('notes','Конспекты','Личные записи')}${tile('watchlist','Видеотека','Видео и загрузки')}</div>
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
function patchAcademy(code){code=expandPractice(code)
 .replace('function renderHome()',()=>[rank21,spread21,insights21,overview20].join('\n')+'\nfunction renderHome()')
 .replace("['calendar','Календарь','notes'],['profile'", "['calendar','Календарь','notes']]],['Мой прогресс',[['profile'")
 .replace("['inventory','Инвентарь','tool'],['theory'", "['inventory','Инвентарь','tool']]],['Курс ИБ',[['theory'")
 .replace("['home','Обзор']", "['home','Обзор'],['studio','Лаборатории','lab'],['dstu','Магистратура ДГТУ 2027','book'],['ready','Без интернета','exam'],['soc','Виртуальный SOC','lab'],['english','Английский','book'],['work','На работе','book']")
 .replace(/function memDue\(\)\{[^\n]*?\}/, 'function memDue(){return spread21(memPool().filter(q=>memCard(q).due<=todayKey()))}')
 .replace("['memory','План на сегодня','home']", "['insights','Аналитика ИБ','map'],['memory','План на сегодня','home']")
 .replace("['memory','Сегодня']", "['insights','Аналитика'],['memory','Сегодня']")
 .replace("['adaptive','exam','errors']", "['adaptive','exam','errors','weekly']")
 .replace("errors:'Ошибки'", "errors:'Ошибки',weekly:'Проверка недели'")
 .replace('home:renderHome,','home:overview20,studio:id=>KVWork.studio(A,S,save,id),insights:insights21,dstu:()=>KVDstu.render(A,S,save),ready:()=>KVWork.ready(A,exportProgress),soc:()=>KVWork.soc(A),english:()=>KVWork.english(A,S,save),work:()=>KVWork.work({A,C,S,MEM_BANK,memStats,memEnroll,labOf,nextLesson,lessonDone,labDone,examDone}),');if(code.includes('function render(){const [r,id]=location.hash')){code=code.replace('function noteTitle(k){','function noteTitle(k){if(k.startsWith("vault:"))return window.KVNotes?.title(+k.slice(6))||k;').replace('notes:renderNotes,', 'notes:window.KVNotes?()=>window.KVNotes.render({A,C,S,save,lessonDone,moduleDone,labDone,examDone,lessonsOf,labOf,renderNotes,download,exportProgress,bindCommon,esc,noteTitle}):renderNotes,').replaceAll('href="watchlist.html"','href="#watchlist"').replace('class="navlink" href="#watchlist"', "class=\"navlink ${active==='watchlist'?'active':''}\" href=\"#watchlist\"").replace('fn(id);bindCommon();updateSide();window.scrollTo(0,0)',"KVDstu.stop();KVWork.stop();if(route!=='watchlist'){fn(id);bindCommon();}updateSide();window.KVIntegrated.route(route);window.scrollTo(0,0)").replace('if(!enabled||document.hidden||time-last<33)return','if(!enabled||document.hidden||document.body.classList.contains("kv-library-active")||document.querySelector(".kv-player-dialog[open]")||time-last<(innerWidth<821?65:33))return');}if(code.includes('function bindLessonVideos(){'))code=code.replace("const opening=player.hidden;", "if(window.KVIntegrated.embedURL(video.url)&&navigator.onLine){window.KVIntegrated.play(video.url,video.title,()=>{const check=[...section.querySelectorAll('[data-lv-check]')].find(x=>x.dataset.lvCheck===video.id);if(check&&!check.checked){check.checked=true;check.dispatchEvent(new Event('change',{bubbles:true}));}},button);return;}const opening=player.hidden;");return code;}
window.KVIntegrated={reviewItems,patchAcademy,setup,route,theme,play,embedURL,go:r=>{location.hash=r},guard:root=>window.KVGuardSearch?.(root)};
})();
