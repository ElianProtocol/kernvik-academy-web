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
function overview20(){
 renderHome();
 const today=todayKey(),last=C.lessons.find(l=>l.id===S.last),n=last&&!lessonDone(last)?last:nextLesson();
 const sum=days=>Object.entries(S.calendar.entries).reduce((a,[k,v])=>a+(dayDelta(today,k)>=0&&dayDelta(today,k)<days?Number(v.minutes)||0:0),0);
 const d=document.createElement('div');d.className='dash20';
 const count=C.lessons.filter(lessonDone).length,weak=memStats().weak;
 const tile=(id,title,sub)=>'<a href="#'+id+'"><strong>'+title+'</strong><small>'+sub+'</small></a>';
 d.innerHTML=`<section class="lead20"><div><div class="eyebrow">KERNVIK 2.0 · ${new Date().toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'})}</div>
 <h1>${esc(n.title)}</h1><p>${esc(n.goal)}</p><div class="actions">${link('lesson/'+n.id,count===C.lessons.length?'Повторить урок':n===last?'Продолжить урок':'Начать урок',true)}${link('map','Карта курса')}</div></div>
 <a href="#map" class="dial20" aria-label="Прогресс курса ИБ ${pct()}%"><span><b>${pct()}%</b>Курс ИБ</span></a></section>
 <div class="strip20">${tile('theory','Уроки ИБ',count+' из '+C.lessons.length)}${tile('calendar','За 7 дней',timeLabel(sum(7)))}${tile('calendar','За 30 дней',timeLabel(sum(30)))}${tile('ready','Офлайн','Проверить копию')}</div>
 <h2>План на сегодня</h2><div class="tasks20">
 ${tile('lesson/'+n.id,'01 · Теория',esc(n.title))}
 ${tile('lab/'+labOf(n.module).id,'02 · Практика',esc(labOf(n.module).title))}
 ${tile('memory','03 · Повторение',weak?'Слабых мест — '+weak:'Открыть задания дня')}</div>
 <div class="actions">${link('calendar','Записать время')}<small>Сегодня в журнале · ${timeLabel(sum(1))}</small></div>
 <h2>Быстрый доступ</h2><div class="tasks20">
 ${tile('dstu','Магистратура','ДГТУ · 2027')}${tile('english','Английский','С нуля и для ИБ')}${tile('soc','Виртуальный SOC','Разобрать события')}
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
 .replace('function renderHome()',()=>overview20.toString()+'\nfunction renderHome()')
 .replace("['calendar','Календарь','notes'],['profile'", "['calendar','Календарь','notes']]],['Мой прогресс',[['profile'")
 .replace("['inventory','Инвентарь','tool'],['theory'", "['inventory','Инвентарь','tool']]],['Курс ИБ',[['theory'")
 .replace("['home','Обзор']", "['home','Обзор'],['dstu','Магистратура ДГТУ 2027','book'],['ready','Без интернета','exam'],['soc','Виртуальный SOC','lab'],['english','Английский','book'],['work','На работе','book']")
 .replace('home:renderHome,','home:overview20,dstu:()=>KVDstu.render(A,S,save),ready:()=>KVWork.ready(A),soc:()=>KVWork.soc(A),english:()=>KVWork.english(A,S,save),work:()=>KVWork.work({A,C,S,MEM_BANK,memStats,memEnroll,labOf,nextLesson,lessonDone,labDone,examDone}),');if(code.includes('function render(){const [r,id]=location.hash')){code=code.replace('function noteTitle(k){','function noteTitle(k){if(k.startsWith("vault:"))return window.KVNotes?.title(+k.slice(6))||k;').replace('notes:renderNotes,', 'notes:window.KVNotes?()=>window.KVNotes.render({A,C,S,save,lessonDone,moduleDone,labDone,examDone,lessonsOf,labOf,renderNotes,download,exportProgress,bindCommon,esc,noteTitle}):renderNotes,').replaceAll('href="watchlist.html"','href="#watchlist"').replace('class="navlink" href="#watchlist"', "class=\"navlink ${active==='watchlist'?'active':''}\" href=\"#watchlist\"").replace('fn(id);bindCommon();updateSide();window.scrollTo(0,0)',"KVDstu.stop();KVWork.stop();if(route!=='watchlist'){fn(id);bindCommon();}updateSide();window.KVIntegrated.route(route);window.scrollTo(0,0)").replace('if(!enabled||document.hidden||time-last<33)return','if(!enabled||document.hidden||document.body.classList.contains("kv-library-active")||document.querySelector(".kv-player-dialog[open]")||time-last<(innerWidth<821?65:33))return');}if(code.includes('function bindLessonVideos(){'))code=code.replace("const opening=player.hidden;", "if(window.KVIntegrated.embedURL(video.url)&&navigator.onLine){window.KVIntegrated.play(video.url,video.title,()=>{const check=[...section.querySelectorAll('[data-lv-check]')].find(x=>x.dataset.lvCheck===video.id);if(check&&!check.checked){check.checked=true;check.dispatchEvent(new Event('change',{bubbles:true}));}},button);return;}const opening=player.hidden;");return code;}
window.KVIntegrated={reviewItems,patchAcademy,setup,route,theme,play,embedURL,go:r=>{location.hash=r},guard:root=>window.KVGuardSearch?.(root)};
})();
