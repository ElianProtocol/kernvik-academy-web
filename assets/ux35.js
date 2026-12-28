/* Academy 3.5: additive UI. Existing learning and video storage is never migrated. */
(()=>{'use strict';
const owner=()=>{try{return JSON.parse(localStorage.getItem('kv-cloud-session-v1')||'null')?.user?.id||null}catch{return null}};
const key=()=>owner()?'kv-ux35:'+owner():null;
const read=()=>{try{return JSON.parse(localStorage.getItem(key())||'{}')||{}}catch{return {}}};
function set(patch){const k=key();if(!k)return false;try{localStorage.setItem(k,JSON.stringify({...read(),...patch}));return true}catch{return false}}
const el=(host,tag,label,cls)=>{const n=document.createElement(tag);if(label!=null)n.textContent=label;if(cls)n.className=cls;host.append(n);return n};
const link=(host,label,route,primary=false)=>{const n=el(host,'a',label,'btn'+(primary?' primary':''));n.href='#'+route;return n};
const button=(host,label,fn)=>{const n=el(host,'button',label,'ghost');n.type='button';n.onclick=fn;return n};
const allowedRoute=r=>/^(lesson\/\d+|lab\/\d+|sysadmin\/(?:lesson|lab)-\d+|study\/(?:read|case)-\d+|campus\/(?:en|lab)-\d+|english\/[\w-]+|homelab\/[\w-]+|cdc\/[\w-]+|dstu\/read\/[\w/-]+|(?:foundation51|socskills51|readiness50|repeat50|interview50|portfolio50|workshift50)(?:\/[\w-]{1,80})?)$/.test(r);
// The last *opened learning activity* survives browsing overview/role pages.
const actionableRoute=r=>allowedRoute(r)&&(/^(?:lesson\/\d+|lab\/\d+|sysadmin\/(?:lesson|lab)-\d+|study\/(?:read|case)-\d+|campus\/(?:en|lab)-\d+|english\/(?:day|it|terms)\d+|homelab\/lab-\d+|cdc\/(?:case|shift)-\d+|dstu\/read\/\d+(?:\/(?:\d+|all))?|interview50\/(?:soc|sa)-\d+|portfolio50\/pf50-\d+|workshift50\/(?:shift|case)-[\w-]{1,70}|socskills51\/[a-z][\w-]*-\d+)$/).test(r);
const recordRoute=r=>{if(actionableRoute(r)&&read().last!==r)set({last:r})};
function metrics(S,C,lessonDone,labDone,labOf){
 const calendar=Object.values(S.calendar?.entries||{}),mins=calendar.reduce((n,x)=>n+Math.max(0,Number(x?.minutes)||0),0);
 const theory=C.lessons.filter(lessonDone).length;
 const sys=KVWork.sysStats(S);
 const lab=C.modules.filter(m=>{try{return labDone(labOf(m.id))}catch{return false}}).length;
 const hl=window.KVHomelab?.stats(S)?.labs||0,cdc=window.KVCDC?.stats(S)?.done||0;
 return {mins,theory,sys,lab,hl,cdc};
}
function focus(on){
 document.body.classList.toggle('kv35-focus',on);
 const b=document.getElementById('kv35-focus');
 if(b){b.setAttribute('aria-pressed',String(on));const label=b.querySelector('span');if(label)label.textContent=on?'Обычный режим':'Фокус';else b.textContent=on?'Обычный режим':'Фокус'}
 window.KVIntegrated?.syncFocusControl(on);
 const setting=document.querySelector('.settings53-focus');if(setting){setting.setAttribute('aria-pressed',String(on));setting.textContent=on?'Фокус: включён':'Фокус: выключен'}
}
function toolbar(){
 if(document.getElementById('kv35-focus'))return;
 const host=document.querySelector('.topbar .top-actions');if(!host)return;
 const b=button(host,'Фокус',()=>{const on=!document.body.classList.contains('kv35-focus');focus(on);set({focus:on})});
 b.id='kv35-focus';b.title='Режим концентрации';b.setAttribute('aria-label','Переключить режим концентрации');b.innerHTML=window.KVIntegrated?.iconForRoute('focus')||'';el(b,'span','Фокус');focus(read().focus===true);
}
function connection(a){
 a.textContent=(navigator.onLine?'В сети':'Без сети')+'  ·  Проверить копию →';
 a.classList.toggle('disconnected',!navigator.onLine);
}
function refreshConnection(){
 const a=document.querySelector('.kv35-network');if(a)connection(a);
 const panel=document.querySelector('.kv35-storage');if(panel)diagnostics(panel).catch(()=>{});
 const info=document.querySelector('[data-settings53-network]');if(info)info.textContent=navigator.onLine?'Сеть доступна. Готовность копии не проверена.':'Сеть недоступна. Готовность копии не проверена.';
}
window.addEventListener('online',refreshConnection);
window.addEventListener('offline',refreshConnection);
function constellation(host){
 const canvas=el(host,'canvas');canvas.setAttribute('aria-hidden','true');
 canvas.width=760;canvas.height=460;
 const g=canvas.getContext('2d');if(!g)return;
 g.scale(2,2);g.translate(190,115);
 const circle=(x,y,r,color,fill=false)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.strokeStyle=g.fillStyle=color;fill?g.fill():g.stroke()};
 const glow=g.createRadialGradient(0,0,2,0,0,110);
 glow.addColorStop(0,'#53e4de55');glow.addColorStop(1,'#5897ff00');circle(0,0,110,glow,true);
 for(const r of [56,65,91,107])circle(0,0,r,'#82dfff35');
 for(let i=0;i<3;i++){
  g.save();g.rotate([-.34,.54,-1.34][i]);const a=165-i*32,b=46+i*9;
  g.beginPath();g.ellipse(0,0,a,b,0,0,Math.PI*2);g.strokeStyle=['#86f9e390','#8faaff85','#7ddcff70'][i];g.stroke();
  for(const t of [.4+i,3.55+i*.23,5.9-i*.54]){
   const x=a*Math.cos(t),y=b*Math.sin(t);
   circle(x,y,9,'#94faff20',true);circle(x,y,4,'#102b46',true);circle(x,y,3,i===1?'#afbfff':'#86fdea',true);
  }g.restore();
 }
 const paint=g.createLinearGradient(-40,-40,35,38);paint.addColorStop(0,'#97fff1');paint.addColorStop(1,'#719fff');
 g.beginPath();g.moveTo(0,-42);g.lineTo(35,-28);g.bezierCurveTo(35,12,30,26,0,44);g.bezierCurveTo(-30,26,-35,12,-35,-28);g.closePath();
 g.fillStyle='#102947';g.fill();g.lineWidth=3;g.strokeStyle=paint;g.stroke();
 g.beginPath();g.moveTo(-15,0);g.lineTo(-4,11);g.lineTo(16,-12);g.lineWidth=6;g.lineCap=g.lineJoin='round';g.stroke();
}
function home(ctx){
 const {A,S,C,lessonDone,labDone,labOf,nextLesson}=ctx;
 const root=A.querySelector('.academy-home'),header=root?.querySelector('.academy-welcome');
 if(!root||!header||root.querySelector('.kv35-dashboard'))return;
 const m=metrics(S,C,lessonDone,labDone,labOf),panel=document.createElement('section');panel.className='kv35-dashboard';
 const hero=el(panel,'div',null,'kv35-hero');const left=el(hero,'div');
 const last=read().last;
 const next=C.lessons.find(l=>l.id===S.last&&!lessonDone(l))||nextLesson();
 const resume=actionableRoute(last||'')&&(!last.startsWith('sysadmin/')||m.sys.ready);
 const path=resume?last:next?.id!=null?'lesson/'+next.id:'ib';
 const [track,unit='']=path.split('/');
 const course={ib:'Информационная безопасность',lesson:'Информационная безопасность',lab:'Практика ИБ',sysadmin:'Системное администрирование',english:'Английский',homelab:'Homelab',cdc:'Cyber Defense Center',dstu:'Магистратура ДГТУ',study:'IT-фундамент',campus:'Учебный кампус',foundation51:'Рабочая база без воды',socskills51:'Практикум SOC L1',readiness50:'Готовность к профессии',repeat50:'Адаптивное повторение',interview50:'Собеседования',portfolio50:'Учебное портфолио',workshift50:'Учебная рабочая смена'}[track];
 const title=track==='lesson'?C.lessons.find(l=>String(l.id)===unit)?.title:track==='study'&&unit.startsWith('read-')?window.KV38?.lesson(+unit.slice(5))?.title:null;
 const number=unit.match(/^(lesson-|lab-|case-|day|it|read-|en-|)(\d+)$/);
 const detail=number&&({lesson:'Урок',lab:'Лабораторная','lesson-':'Урок','lab-':'Лабораторная','case-':'Практическое задание',day:'День',it:'Технический урок','read-':'Урок','en-':'Английский'})[number[1]||track];
 el(left,'small','KERNVIK ACADEMY  /  '+(window.KVRelease?.version||''),'kv35-kicker');
 el(left,'h1',title||course);
 el(left,'p',title?course:detail?detail+' '+(+number[2]+(['sysadmin','study','campus','english'].includes(track)?1:0)):resume?'Последний открытый раздел':'Выбери тему для занятий');
 const actions=el(left,'div',null,'kv35-actions');
 link(actions,resume?'Продолжить →':'К обучению →',path,true);
 link(actions,'Стажировка','shift');link(actions,'Мой маршрут','hub');
 const badge=link(left,'','ready');badge.className='kv35-network';badge.setAttribute('aria-live','polite');connection(badge);
 constellation(hero);
 const grid=el(panel,'div',null,'kv35-metrics');
 for(const [name,value,path] of [['Учебное время',Math.floor(m.mins/60)+' ч '+m.mins%60+' мин','calendar'],['Уроки ИБ',m.theory+' / '+C.lessons.length,'ib'],['Сисадминство',m.sys.ready?m.sys.done+' / '+m.sys.total:'Нет копии','sysadmin'],['Практика ИБ',m.lab+' / '+C.modules.length,'practice'],['Homelab',m.hl+' / 30','homelab'],['Дела SOC',m.cdc+' / 50','cdc']]){
  const a=el(grid,'a',null,'kv35-metric');a.href='#'+path;el(a,'small',name);el(a,'strong',value);
  const [done,total]=value.split(' / ').map(Number);
  if(total){const bar=el(a,'progress');bar.max=total;bar.value=done;bar.setAttribute('aria-label',name)}
 }
 const row=el(panel,'div',null,'kv35-shortcuts');
 for(const [title,sub,path] of [['Рабочая база без воды','Обязательные навыки по порядку','foundation51'],['Готовность к профессии','SOC L1 и Junior SysAdmin','readiness50'],['Адаптивное повторение','Карточки и история повторений','repeat50'],['Моя база знаний','Закладки и конспекты','knowledge'],['Граф знаний','Пробелы и общий зачёт','knowledge49']]){
  const a=el(row,'a',null,'kv35-shortcut');a.href='#'+path;el(a,'strong',title);el(a,'small',sub);
 }
 header.replaceWith(panel);KV36.home(root,S,panel,row);KV37.home(root,S);
 const tracks=root.querySelector('.academy-tracks');
 if(tracks){el(panel,'h2','Направления','kv35-section');tracks.after(row)}
}
// Assemble the existing home modules only after the other decorators have run.
function refineHome(A,ctx){
 const root=A.querySelector('.academy-home');if(!root||root.dataset.layout48)return;root.dataset.layout48='1';
 const dashboard=root.querySelector('.kv35-dashboard'),tracks=root.querySelector('.academy-tracks'),metrics=dashboard?.querySelector('.kv35-metrics'),shortcuts=root.querySelector('.kv35-shortcuts'),pins=root.querySelector('.short39'),widget=root.querySelector('.widget37'),shared=root.querySelector('.academy-shared'),edit=root.querySelector('.edit39');
 const heading=dashboard?.querySelector('.kv35-section')||document.createElement('h2');heading.className='kv-home-heading';heading.textContent='Курсы и направления';
 if(tracks){root.append(heading,tracks)}
 function block(title,node,cls){
  if(!node||node.hidden)return;const section=el(root,'section',null,'kv-home-block '+(cls||''));el(section,'h2',title,'kv-home-heading');section.append(node);return section
 }
 if(metrics){if(metrics.hidden)metrics.remove();else block('Твой прогресс',metrics,'kv35-dashboard kv-home-progress')}
 if(shared?.hidden&&shortcuts?.hidden){if(pins)pins.hidden=true}
 block('Закреплённое',pins,'kv-home-pins');block('Быстрые действия',shortcuts);block('Стажировка и инфраструктура',widget);
 if(shared){
  const grid=shared.querySelector('.academy-quick');if(grid){
   const links=[...grid.querySelectorAll('a[href]')],used=new Set();
   const h=shared.querySelector('h2');if(h)h.textContent='Все разделы';
   for(const [title,ids] of [['Путь к профессии',['foundation51','socskills51','readiness50','repeat50','interview50','portfolio50','workshift50']],['Практика',['infra49','exam49','cdc','homelab','career','company']],['Материалы',['dstu','watchlist','knowledge','notes']],['Организация',['calendar','ready','search','settings']]]){
    const list=links.filter(a=>ids.includes(a.hash.slice(1)));if(!list.length)continue;
    const section=el(shared,'section',null,'kv-home-tool-group');el(section,'h3',title);const g=el(section,'div',null,'academy-quick');list.forEach(a=>{used.add(a);g.append(a)})
   }
   const extra=links.filter(a=>!used.has(a));if(extra.length){const section=el(shared,'section',null,'kv-home-tool-group');el(section,'h3','Другие разделы');const g=el(section,'div',null,'academy-quick');extra.forEach(a=>g.append(a))}
   grid.remove()
  }
  root.append(shared)
 }
 if(edit)root.append(edit);
 const actions=dashboard?.querySelector('.kv35-actions');if(actions){
  [...actions.querySelectorAll('a')].forEach(a=>{
   const route=a.hash.slice(1);
   if(actionableRoute(route)){a.classList.add('primary');return}
   a.classList.remove('primary');
   if(route==='study')return;
   if((route==='shift'&&widget&&!widget.hidden)||(route==='hub'&&shortcuts&&!shortcuts.hidden))a.remove()
  })
 }
 root.querySelectorAll('.kv35-metric,.kv35-shortcut,.pin39,.academy-quick a,.widget37 a').forEach(a=>window.KVIntegrated?.decorateRouteIcon(a,a.hash));
 const today=window.KVToday54?.render?.(ctx,root);if(today&&dashboard)dashboard.after(today);window.KVPath62?.organizeHome?window.KVPath62.organizeHome(ctx,root):window.KVCampaign61?.organizeHome(ctx,root)
}
async function diagnostics(host){
 const result=host.querySelector('[data-kv35-status]');result.textContent='Проверяем…';
 const start=performance.now();let info=null;
 try{const id=owner();if(id)info=await KVPrivateCache.details(id)}catch{}
 const budget=await navigator.storage?.estimate?.().catch(()=>null);
 const persisted=await navigator.storage?.persisted?.().catch(()=>null);
 const bytes=n=>Number.isFinite(n)?(n/1048576).toFixed(1)+' МБ':'Нет данных';
 const local=(()=>{try{const a=JSON.parse(localStorage.getItem('kernvik:local-video:v1')||'[]');return Array.isArray(a)?a.length:0}catch{return 0}})();
 result.replaceChildren();
 const rows=[['Сеть',navigator.onLine?'В сети':'Офлайн'],['Офлайн-копия',info?bytes(info.bytes)+' · '+new Date(info.created).toLocaleDateString('ru-RU'):'Не подтверждена'],['Данные браузера',budget?bytes(budget.usage)+' / '+bytes(budget.quota):'Нет оценки'],['Постоянное хранение',persisted===true?'Разрешено':persisted===false?'Не разрешено':'Не поддерживается'],['Локальные отметки видео',String(local)],['Оболочка PWA',navigator.serviceWorker?.controller?'Активна':'Не активна'],['Проверка',Math.round(performance.now()-start)+' мс']];
 for(const [name,value] of rows){const row=el(result,'div',null,'kv35-diag-row');el(row,'span',name);el(row,'strong',value)}
}
function storage(ctx){
 const {A,exportProgress}=ctx;if(A.querySelector('.kv35-storage'))return;
 const panel=el(A,'section',null,'card kv35-storage');link(panel,'Центр резервных копий','hub/backup');el(panel,'h2','Диагностика устройства');
 el(panel,'p','Проверка не удаляет прогресс, кэш или файлы Termux. Отметки видео не являются подтверждением наличия файлов.','muted');
 const out=el(panel,'div');out.dataset.kv35Status='';out.setAttribute('role','status');
 const actions=el(panel,'div',null,'kv35-actions');button(actions,'Обновить состояние',()=>diagnostics(panel));
 button(actions,'Сохранить резервную копию прогресса',()=>exportProgress());
 link(actions,'Открыть настройки импорта','settings');
 button(actions,'Открыть синхронизацию',()=>{const b=document.querySelector('.kv-account-button');b?.click()});
 diagnostics(panel).catch(()=>{out.textContent='Не удалось проверить хранилище.'});
}

// Settings is a view over the existing controls and storage. The signed
// reset/import/export and theme callbacks stay attached to their own nodes.
function settings53(ctx){
 const {A,S,save}=ctx;if(A.querySelector('.settings53'))return;
 const ids=['darkTheme','lightTheme','exportProgress','importProgress','resetProgress'];
 const original=Object.fromEntries(ids.map(id=>[id,A.querySelector('#'+id)]));
 if(ids.some(id=>!original[id]))return; // preserve the legacy screen if its contract changes
 const root=document.createElement('section');root.className='settings53';root.setAttribute('aria-label','Настройки академии');
 const hero=el(root,'header',null,'settings53-hero');el(hero,'small','KERNVIK · ЛИЧНЫЕ НАСТРОЙКИ','settings53-kicker');
 el(hero,'h1','Настройки');el(hero,'p','Оформление, обучение, устройство и защита твоего прогресса.');
 const version=el(hero,'span',window.KVRelease?.version?'Версия '+window.KVRelease.version:'Версия сайта','settings53-version');version.setAttribute('data-kv-release','settings');
 const grid=el(root,'div',null,'settings53-grid');
 function card(title,desc,icon){
  const c=el(grid,'section',null,'card settings53-card'),h=el(c,'div',null,'settings53-card-head'),badge=el(h,'span',null,'settings53-icon');
  badge.setAttribute('aria-hidden','true');badge.innerHTML=window.KVIntegrated?.iconForRoute(icon)||'';
  const t=el(h,'div');el(t,'h2',title);el(t,'p',desc);return c
 }
 const row=p=>el(p,'div',null,'settings53-actions');
 const message=(p,text='')=>{const n=el(p,'p',text,'settings53-status');n.setAttribute('role','status');return n};
 function prefText(p,title,text){const n=el(p,'div',null,'settings53-note');el(n,'strong',title);el(n,'p',text);return n}
 const look=card('Внешний вид','Базовая тема и фокус на этом устройстве; акцент и порядок курсов — в профиле обучения.','settings');
 const themeState=message(look),themes=row(look);
 function refreshTheme(){
  const theme=document.documentElement.dataset.theme||S.theme||'dark';
  original.darkTheme.setAttribute('aria-pressed',String(theme==='dark'));original.lightTheme.setAttribute('aria-pressed',String(theme==='light'));
  themeState.textContent='Базовая тема: '+(theme==='light'?'светлая':'тёмная')+(window.KVProgress?.writable?.()===false?' · сохранение не подтверждено':'')
 }
 // This listener observes the legacy callback. It does not replace or invoke it itself.
 for(const id of ['darkTheme','lightTheme']){
  original[id].addEventListener('click',ev=>{try{const api=window.KVProgress;if(api?.freshFor?.(S)===false||api?.writable?.()===false){ev.stopImmediatePropagation();themeState.textContent='Не удалось подтвердить актуальность прогресса. Обнови страницу или сохрани копию.'}}catch{ev.stopImmediatePropagation();themeState.textContent='Не удалось проверить сохранение.'}},true);
  original[id].addEventListener('click',refreshTheme)
 }
 const focusRow=row(look),focusButton=button(focusRow,'Режим концентрации',()=>{
  const existing=document.getElementById('kv35-focus');if(existing)existing.click();refreshFocus()
 });
 focusButton.classList.add('settings53-focus');
 function refreshFocus(){const on=document.body.classList.contains('kv35-focus');focusButton.setAttribute('aria-pressed',String(on));focusButton.textContent=on?'Фокус: включён':'Фокус: выключен';focusButton.disabled=!document.getElementById('kv35-focus')}
 refreshFocus();refreshTheme();
 link(row(look),'Акцент и порядок курсов','hub/style');link(row(look),'Темы и быстрый доступ','pro/style');
 const learning=card('Обучение','Параметры читалки и учебного дня сохраняются вместе с прогрессом и могут синхронизироваться.','theory');
 const prefStatus=message(learning);
 const opts={size:[['0','16 px'],['1','19 px'],['2','22 px'],['3','25 px']],spacing:[['0','1,45'],['1','1,75'],['2','2,00']]};
 const current=()=>S.meta?.learn38||{};
 function canWrite(){try{return typeof save==='function'&&window.KVProgress?.writable?.()===true&&window.KVProgress?.freshFor?.(S)===true}catch{return false}}
 function writePreference(k,value){
  if(!['size','spacing','eco','light'].includes(k)||!canWrite()){prefStatus.textContent='Не удалось подтвердить актуальность прогресса. Обнови страницу или сначала сохрани копию.';return false}
  const before=S.meta,prev=before?.learn38;
  if((before!=null&&(typeof before!=='object'||Array.isArray(before)))||(prev!=null&&(typeof prev!=='object'||Array.isArray(prev)))){prefStatus.textContent='Настройки требуют проверки. Данные не изменены.';return false}
  // Preserve all nested study records and settings; do not overwrite newer progress.
  const next={...(prev||{}),[k]:value};
  try{S.meta={...(before||{}),learn38:next};const result=save();
   if(result===false||window.KVProgress.writable()!==true)throw Error('save');
   if(k==='eco')document.body.classList.toggle('eco38',value);prefStatus.textContent='Настройка сохранена.';return true
  }catch{S.meta=before;prefStatus.textContent='Сохранение не подтверждено. Скачай резервную копию перед перезапуском.';return false}
 }
 function choose(k,label){
  const l=el(learning,'label',label,'settings53-field'),sel=el(l,'select');sel.setAttribute('aria-label',label);
  for(const [value,name] of opts[k]){const opt=el(sel,'option',name);opt.value=value}
  const value=()=>opts[k].some(([n])=>Number(n)===current()[k])?String(current()[k]):'1';
  sel.value=value();sel.disabled=!(typeof window.KVProgress?.freshFor==='function'&&typeof window.KVProgress?.writable==='function');
  sel.onchange=()=>{const v=sel.value;if(!opts[k].some(([n])=>n===v)||!writePreference(k,Number(v)))sel.value=value()};return sel
 }
 choose('size','Размер текста читалки');choose('spacing','Межстрочный интервал');
 function toggle(k,title){
  const c=button(row(learning),title,()=>{writePreference(k,!current()[k]);refresh()});
  function refresh(){const on=current()[k]===true;c.setAttribute('aria-pressed',String(on));c.textContent=title+': '+(on?'вкл.':'выкл.');c.disabled=!(typeof window.KVProgress?.freshFor==='function'&&typeof window.KVProgress?.writable==='function')}
  refresh()
 }
 toggle('eco','Экономия батареи');toggle('light','Короткий учебный день');
 prefText(learning,'Основное и подробное','В учебных разделах начни с основного разбора. Схемы и дополнительную теорию раскрывай по необходимости.');
 link(row(learning),'Настроить учебный день','study');link(row(learning),'Готовность к профессии','readiness50');
 const account=card('Аккаунт и синхронизация','Локальный прогресс и облачная синхронизация.','profile');
 const cloudStatus=message(account);
 function accountState(){
  const st=window.KVCloud?.state?.();
  cloudStatus.textContent=window.KVProgress?.writable?.()===false?'Запись прогресса не подтверждена. Сохрани резервную копию.':st?.conflict?'Обнаружены разные версии. Проверь их перед выбором.':st?.failed?'Нужно проверить синхронизацию.':st?.busy?'Идёт синхронизация.':'Открой управление, чтобы проверить состояние.';
 }
 accountState();button(row(account),'Управление аккаунтом и синхронизацией',()=>{const b=document.querySelector('.kv-account-button');if(b)b.click();else cloudStatus.textContent='Управление пока недоступно. После загрузки страницы повтори.'});
 prefText(account,'Важно','При конфликте сравни версии и сохрани нужную копию. Настройки не запрашивают пароль и не заменяют окно аккаунта.');
 const offline=card('Без интернета и устройство','Подготовь курсы и видео до отключения сети.','ready');
 const net=message(offline,navigator.onLine?'Сеть доступна. Готовность копии не проверена.':'Сеть недоступна. Готовность копии не проверена.');net.dataset.settings53Network='';
 const steps=el(offline,'ol',null,'settings53-steps');
 ['С интернетом обнови защищённую учебную копию.','Проверь файлы оболочки и расшифровку курсов по паролю.','Включи авиарежим и открой нужный урок и скачанное видео на этом устройстве.'].forEach(x=>el(steps,'li',x));
 const oa=row(offline);link(oa,'Офлайн-копия','ready',true);link(oa,'Проверка перед работой','study/offline');link(row(offline),'Диагностика и автокопии','pro/device');link(row(offline),'Видеотека и загрузки','watchlist');
 el(offline,'p','Отметки скачивания и наличие оболочки не подтверждают наличие видеофайлов или доступность каждого урока.','settings53-hint');
 const backup=card('Прогресс и резервные копии','Переноси и восстанавливай результаты без изменения учебных материалов.','knowledge');
 const backupRow=row(backup);
 prefText(backup,'JSON содержит личные учебные записи','Сохрани текущий JSON перед импортом: импорт заменяет прогресс. Файл не содержит скачанные видео или зашифрованные курсы.');
 link(row(backup),'Проверить JSON и открыть копии','hub/backup');link(row(backup),'История локальных копий','study/offline');link(row(backup),'Автоматические снимки','pro/device');
 const danger=card('Сброс прогресса','Необратимое действие. Не используй его для исправления оформления или офлайн-копии.','settings');danger.classList.add('settings53-danger');
 const collapse=el(danger,'details',null,'settings53-danger-box');el(collapse,'summary','Расширенные действия · полный сброс');
 el(collapse,'p','Сброс удаляет учебные результаты, заметки и отметки в этом браузере; изменения могут синхронизироваться и затронуть другие устройства. Сначала скачай резервную копию. Будет запрошено слово СБРОС, создан локальный снимок и показано подтверждение.');const resetRow=row(collapse);
 const about=el(root,'footer',null,'settings53-about');el(about,'strong','KERNVIK Security Academy');el(about,'p','Учебная среда. Виртуальные задания не запускают команды и не проверяют реальную инфраструктуру автоматически. Проверяй наличие офлайн-материалов перед поездкой.');
 if(window.KVRelease?.version)el(about,'small','Версия '+window.KVRelease.version);
 // Move only after the new layout is built: all existing listeners survive.
 themes.append(original.darkTheme,original.lightTheme);
 backupRow.append(original.exportProgress,original.importProgress);
 resetRow.append(original.resetProgress);
 A.replaceChildren(root)
}

function afterRender(ctx,route){
 try{KV36.theme(ctx.S);KV37.decorate(ctx.A,ctx.S,route);toolbar();recordRoute(location.hash.slice(1));if(route==='home')home(ctx);if(route==='ready')storage(ctx);KV38.decorate(ctx,route);KV44.decorate(ctx,route);KV38.attachReader?.(ctx,route);KV39.decorate(ctx,route);if(route==='settings')settings53(ctx);if(route==='home')refineHome(ctx.A,ctx);window.KVIntegrated?.updateBreadcrumb()}catch(e){console.warn('Academy 3.5 UI:',e)}
 try{window.KVMastery54?.decorate?.(ctx,route)}catch(e){console.warn('Academy mastery UI:',e)}
 try{window.KVToday54?.decorate?.(ctx,route)}catch(e){console.warn('Academy daily session UI:',e)}
 try{window.KVCampaign61?.decorate(ctx,route)}catch(e){console.warn('Academy campaign UI:',e)}
 try{window.KVPath62?.decorate(ctx,route)}catch(e){console.warn('Academy path UI:',e)}
 try{window.KVPlan63?.decorate(ctx,route)}catch(e){console.warn('Academy half-year plan UI:',e)}
}
window.KVUX35={afterRender,allowedRoute,actionableRoute};
})();
