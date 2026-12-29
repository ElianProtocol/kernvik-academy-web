(()=>{
'use strict';
// Legacy course controls must never claim a mark that was not persisted.
function commitSection(S,save,key,mutate){
 const prior=S?.meta,hadMeta=!!S&&Object.hasOwn(S,'meta');
 if(!S||typeof save!=='function'||typeof mutate!=='function'||(prior!=null&&(typeof prior!=='object'||Array.isArray(prior))))return false;
 let had=false,old,draft;try{
  if(window.KVProgress?.freshFor?.(S)===false||window.KVProgress?.writable?.()===false)return false;
  had=!!prior&&Object.hasOwn(prior,key);old=prior?.[key];
  if(had&&(old==null||typeof old!=='object'||Array.isArray(old)))return false;
  draft=JSON.parse(JSON.stringify(old??{}));mutate(draft);
 }catch{return false}
 try{S.meta={...(prior||{}),[key]:draft};if(save()===true&&window.KVProgress?.writable?.()!==false)return true}catch{}
 if(hadMeta)S.meta=prior;else delete S.meta;return false
}
function shell(repair=false){
 return new Promise((resolve,reject)=>{
  const sw=navigator.serviceWorker?.controller;
  if(!sw)return reject();
  const ch=new MessageChannel();
  const timer=setTimeout(()=>{ch.port1.close();reject()},repair?60000:15000);
  ch.port1.onmessage=e=>{clearTimeout(timer);ch.port1.close();resolve(e.data)};
  sw.postMessage({type:'KV_CHECK',repair},[ch.port2]);
 });
}
async function video(progress){
 const key=localStorage.getItem('kv-tablet-key-v1');
 if(!key)return 'Подключи Termux в разделе «Видео → Офлайн».';
 const bridge=window.KVTermux55,active=()=>window.KVOffline54?.currentOwner(localStorage)===owner&&localStorage.getItem('kv-tablet-key-v1')===key;
 if(!bridge)throw Object.assign(Error('Termux proof unavailable'),{code:'TERMUX_PROOF'});
 const list=await bridge.request(fetch.bind(window),key,'videos',{timeoutMs:12000,active});
 if(!list.ok)throw Error();
 const tickets=Object.values(await list.json()).filter(t=>typeof t==='string'&&/^[\w-]{32}$/.test(t));
 if(!tickets.length)return 'Нет локальных файлов. Скачай ролик дома.';
 if(progress){
  let done=0,passed=0;
  for(const ticket of tickets){
   if(!active())break;
   try{
    if(await window.KVOffline54?.prefix(fetch.bind(window),ticket))passed++;
   }catch{}
   progress(++done,tickets.length);
   if(done>=3&&!passed)break;
  }
  return 'Читается начало — '+passed+' из '+tickets.length+'. Проверено — '+done+'. Полное воспроизведение проверь в плеере.';
 }
 if(!active()||!await window.KVOffline54?.prefix(fetch.bind(window),tickets[0]))throw Error();
 return tickets.length;
}
function readinessLabel({shellOk,progressOk,copyOpened,copyFound,coursesComplete,videoOk,updateAvailable}){
 if(!shellOk||!progressOk)return 'Готовность пока не подтверждена';
 if(!copyOpened)return copyFound?'Копия найдена · проверь пароль':'Готовность пока не подтверждена';
 if(!coursesComplete)return 'Копия открывается · обнови недостающие разделы';
 if(updateAvailable)return 'Уроки готовы · доступны новые главы и инструменты при обновлении';
 return videoOk?'Учебные проверки пройдены · проверен пример видео':'Уроки готовы · проверь локальные видео отдельно';
}
const offlineNotesComplete=count=>count===186;
function ready(A,backup,{C}={}){
 A.innerHTML=`<section class="card"><div class="eyebrow">Академия · Хранилище</div>
 <h1>Без интернета</h1><h2 role="status">Проверяем…</h2>
 <div id="kv-results"></div>
 <p>Для полной проверки введи пароль от офлайн-копии. Он используется только на этом устройстве.</p>
 <form autocomplete="off"><input type="password" aria-label="Пароль копии" placeholder="Пароль копии" autocomplete="off" required>
 <button class="primary">Проверить копию</button></form>
 <p class="muted">Чтобы сохранить свежие материалы, подключись к интернету и выбери «Обновить офлайн-копию».</p>
 <h3>Перед выходом</h3><p>Включи авиарежим и отключи Wi-Fi. Закрой академию, открой с иконки и войди по паролю. Открой урок и запусти нужное видео. После перезагрузки планшета может понадобиться снова запустить Termux.</p>
 <a href="#watchlist">Видеотека</a> · <a href="#theory">Теория</a></section>`;
 const release=window.KVRelease?.version;
 A.querySelector('.eyebrow').textContent='Академия'+(release?' '+release:'')+' · Хранилище';
 const form=A.querySelector('form'), field=form.querySelector('input'),status=A.querySelector('h2'),out=A.querySelector('#kv-results');
 let checkRun=0;
 const panel=el(A.querySelector('section'),'div');panel.className='offline22';
 form.before(panel);
 const size=n=>n<1048576?Math.ceil(n/1024)+' КБ':n<1073741824?(n/1048576).toFixed(1)+' МБ':(n/1073741824).toFixed(2)+' ГБ';
 const info=el(panel,'div'),actions=el(panel,'div');actions.className='actions';
 const message=el(panel,'p','');message.setAttribute('role','status');
 if(window.KVRecoveryLimited)el(panel,'p','Открыта проверенная предыдущая версия. Некоторые новые учебные разделы могут быть недоступны; прогресс и видео сохранены.');
 const button22=(name,action)=>el(actions,'button',name,async e=>{
  const b=e.currentTarget;b.disabled=true;
  try{await action()}catch{message.textContent='Действие не завершено. Проверь подключение и свободное место.'}finally{b.disabled=false}
 });
 async function refresh22(){
  const v=await KVPrivateCache.details(owner);
  const prior=await window.KVPrivateRecoveryInfo?.().catch(()=>null);recover.hidden=!prior;archiveCurrent.hidden=!v;archivePrevious.hidden=!prior;
  const budget=await navigator.storage?.estimate?.().catch(()=>null);
  const kept=await navigator.storage?.persisted?.().catch(()=>false);
  let q=0,count=0;
  try{q=JSON.parse(localStorage.getItem('kv-queue22:'+owner)||'{}').ids?.length||0;count=JSON.parse(localStorage.getItem('kernvik:local-video:v1')||'[]').length}catch{}
  info.replaceChildren();
  for(const [label,value] of [['Зашифрованная копия',v?size(v.bytes)+' · '+new Date(v.created).toLocaleString('ru-RU'):'Нет копии'],['Предыдущая копия',prior?size(prior.bytes)+' · '+new Date(prior.created).toLocaleString('ru-RU'):'Нет предыдущей копии'],['Хранилище сайта',budget?.quota?size(budget.usage)+' из '+size(budget.quota):'Нет оценки'],['Видео · отметки',count+' · в очереди '+q],['Хранение в браузере',kept?'Постоянное':'Обычное']]){
   const item=el(info,'div');el(item,'small',label);el(item,'strong',String(value));
  }
  keep.hidden=kept||!navigator.storage?.persist;
 }
 const open=el(actions,'a','Менеджер загрузок');open.href='#watchlist';open.className='btn primary';
 open.onclick=()=>{window.KVOpenQueue22=true};
 button22('Проверить видео Termux',async()=>{
  message.textContent='Подключаюсь к папке…';
  try{message.textContent=await video((n,total)=>{message.textContent='Проверено видео — '+n+' из '+total})}
  catch(e){message.textContent=e?.code==='TERMUX_PROOF'?(window.KVTermux55?.HELP||'Обнови загрузчик Termux и повтори --pair.'):'Нет доступа к папке. Проверь подключение Termux.'}
 });
 const keep=button22('Запросить постоянное хранение',async()=>{
  message.textContent=await navigator.storage.persist()?'Браузер разрешил постоянное хранение.':'Браузер не предоставил разрешение.';await refresh22();
 });
 button22('Экспорт прогресса',()=>{backup();message.textContent='Сохрани JSON в личной папке. Он может содержать заметки. Видео и уроки в него не входят.'});
 window.KVMigration?.renderExport(actions);
 button22('Восстановить файлы приложения',async()=>{
  if(!navigator.onLine){message.textContent='Для восстановления нужна сеть.';return}
  message.textContent='Проверяю файлы приложения…';
  const r=await shell(true);
  message.textContent='Восстановлено файлов — '+r.fixed+'. Исправны '+r.count+' из '+r.total+'.'+(r.total!==r.count?' Перезапусти академию с интернетом.':'');
 });
 const update=button22('Обновить офлайн-копию',async()=>{
  if(!navigator.onLine){message.textContent='Для обновления нужна сеть.';return}
  const pw=field.value;field.value='';
  if(!pw){message.textContent='Введи пароль в поле ниже и снова нажми обновление.';field.focus();return}
  message.textContent='Загружаю и проверяю учебные материалы…';
  try{await KVPrivateRefreshOffline(pw)}catch{message.textContent='Не удалось обновить материалы. Текущая и предыдущая копии не удалены. Проверь пароль, интернет и свободное место.';return}
  await refresh22();message.textContent='Копия обновлена. Проверяю сохранённые данные…';await check(pw);
  message.textContent='Проверка завершена. Новые материалы откроются после перезапуска Академии; сохрани изменения и нажми кнопку ниже.';
  reloadAfterRefresh.hidden=false;
 });
 const recover=button22('Восстановить предыдущую копию',async()=>{
  if(window.KVProgress?.writable?.()===false){message.textContent='Сохранение прогресса не подтверждено; сначала экспортируй его.';return}
  const pw=field.value;field.value='';if(!pw){message.textContent='Введи пароль предыдущей копии в поле ниже. После смены пароля может потребоваться старый.';field.focus();return}
  if(!confirm('Проверить и восстановить предыдущую учебную копию? Академия перезапустится, прогресс и скачанные видео останутся.'))return;
  message.textContent='Проверяю предыдущую копию…';try{const result=await window.KVPrivateRestorePrevious(pw);if(result?.restored&&!result.reloaded){message.textContent='Предыдущая копия восстановлена. Перезапуск отложен: сохранение прогресса не подтверждено. Экспортируй прогресс и перезапусти Академию безопасно.';await refresh22()}}catch{message.textContent='Восстановление не выполнено. Проверь пароль, доступ к аккаунту, целостность копии и свободное место.'}
 });
 recover.hidden=true;
 const archiveCurrent=button22('Скачать зашифрованный архив курса',async()=>{if(typeof window.KVPrivateExportArchive!=='function')return;try{await window.KVPrivateExportArchive('current');message.textContent='Запрошена загрузка архива зашифрованной учебной копии. Храни файл .kvbackup отдельно от данных сайта; пароль копии нужен для восстановления. Прогресс и видео в него не входят.'}catch{message.textContent='Не удалось скачать зашифрованный архив. Проверь доступ к аккаунту и размер копии.'}});
 const archivePrevious=button22('Скачать архив предыдущей копии',async()=>{try{await window.KVPrivateExportArchive('previous');message.textContent='Запрошена загрузка предыдущей зашифрованной копии. После смены пароля может потребоваться старый пароль.'}catch{message.textContent='Не удалось скачать предыдущую копию.'}});
 archiveCurrent.hidden=true;archivePrevious.hidden=true;
 const archiveBox=el(panel,'details'),archiveSummary=el(archiveBox,'summary','Восстановить из файла .kvbackup');el(archiveBox,'p','Этот архив хранится отдельно от браузера. После полной очистки данных сайта сначала войди в тот же аккаунт с интернетом. Для проверки файла понадобится пароль исходной учебной копии. Прогресс и скачанные видео сохраняются отдельно.');
 const archiveLabel=el(archiveBox,'label','Файл зашифрованной учебной копии'),archiveFile=el(archiveLabel,'input');archiveFile.type='file';archiveFile.accept='.kvbackup';const archivePwLabel=el(archiveBox,'label','Пароль архивной копии'),archivePw=el(archivePwLabel,'input');archivePw.type='password';archivePw.autocomplete='off';
 const archiveRestore=el(archiveBox,'button','Проверить и восстановить архив',async e=>{const btn=e.currentTarget;if(window.KVProgress?.writable?.()!==true){message.textContent='Сохранение прогресса не подтверждено; сначала экспортируй его.';return}const file=archiveFile.files?.[0],pw=archivePw.value;if(!file||!pw){message.textContent='Выбери файл .kvbackup и введи пароль исходной копии.';return}archiveFile.value='';archivePw.value='';btn.disabled=true;message.textContent='Проверяю архив…';try{const result=await window.KVPrivateImportArchive(file,pw);if(result?.restored&&!result.reloaded){message.textContent='Архив восстановлен. Перезапуск отложен: экспортируй прогресс и перезапусти Академию безопасно.';await refresh22()}}catch(err){message.textContent=err?.code==='cancelled'?'Восстановление отменено. Копии не изменены.':'Архив не восстановлен. Проверь файл, аккаунт, пароль исходной копии и свободное место.'}finally{btn.disabled=false}});archiveRestore.type='button';
 const reloadAfterRefresh=button22('Перезапустить Академию',async()=>{
  if(window.KVProgress?.writable?.()===false){message.textContent='Сохранение не подтверждено. Сначала экспортируй прогресс.';return}
  location.reload();
 });
 reloadAfterRefresh.hidden=true;
 el(panel,'small','Объём сайта указан приблизительно, без папки Termux. Уроки обновляются вместе. Файлы видео выбирай отдельно в менеджере.');
 refresh22().catch(()=>{message.textContent='Не удалось получить сведения о хранилище.'});
 async function check(password){
  const run=++checkRun;
  form.querySelector('button').disabled=true;
  out.replaceChildren();status.textContent='Проверяем…';
  let ok=true,extra=true,shellOk=false,progressOk=false,copyOpened=false,copyFound=false,updateAvailable=false;
  function row(label,pass,msg,optional=false){
   if(run!==checkRun)return;
   if(!pass){if(optional==='update')updateAvailable=true;else if(optional)extra=false;else ok=false}
   const el=document.createElement('p'),title=document.createElement('strong');
   title.textContent=(pass?'✓ ':'⚠ ')+label+' · ';el.append(title,msg);out.append(el);
  }
  try{
   const {count,total,version}=await shell();
   shellOk=total===count&&total>0;
   row('Оболочка приложения',shellOk,count+' из '+total+' файлов по контрольным суммам · сборка '+version.slice(0,6)+(count===total?'':' · обнови сайт с интернетом'));
  }catch{row('Приложение',false,'Перезапусти академию с интернетом и повтори проверку.')}
  try{
   const k='kv-check-'+crypto.randomUUID();localStorage.setItem(k,'1');
   const saved=localStorage.getItem(k)==='1';localStorage.removeItem(k);
   progressOk=saved&&window.KVProgress?.writable?.()!==false&&!!window.KVProgress?.key&&localStorage.getItem(window.KVProgress.key)!==null;
   row('Прогресс',progressOk,progressOk?'Пробная запись и сохранение учебного прогресса подтверждены.':'Учебный прогресс не подтверждён. Сначала экспортируй данные.');
  }catch{row('Прогресс',false,'Проверь свободное место и разрешения браузера.')}
  try{
   const data=await KVCheckCopy(password);
   copyFound=!!data;
   if(!data)row('Уроки',false,'Нет копии для текущего аккаунта.');
   else if(!password)row('Уроки',false,'Копия найдена. Проверь пароль ниже.');
   else{
    copyOpened=true;
    row('Зашифрованная копия',true,'Расшифрована; полнота разделов проверена ниже.');
    row('Единый граф знаний 4.9',data.knowledge49,data.knowledge49?'Связи 168 уроков доступны офлайн.':'Прежние уроки доступны. Обнови при наличии сети.','update');
    row('Сквозной IT-стенд 4.9',data.infrastructure49,data.infrastructure49?'Виртуальная инфраструктура сохранена.':'Обнови при наличии сети.','update');
    row('Квалификационные экзамены 4.9',data.exam49,data.exam49?'Учебные экзамены сохранены.':'Обнови при наличии сети.','update');
    row('Уточнения конспектов 5.2',data.vaultAudit52,data.vaultAudit52?'Проверенные уточнения 186 статических записей доступны.':'Обнови защищённую учебную копию.','update');
    row('Проверенные исправления 5.1',data.coreAudit51,data.coreAudit51?'Уточнения основного курса сохранены.':'Обнови защищённую учебную копию.','update');
    row('Рабочая база 5.1',data.foundation51,data.foundation51?'Маршрут по обязательным навыкам сохранён.':'Обнови защищённую учебную копию.','update');
    row('Практикум SOC 5.1',data.socskills51,data.socskills51?'Учебные Windows/KQL/облачные задачи сохранены.':'Обнови защищённую учебную копию.','update');
    row('Рабочие ситуации SysAdmin 5.6',data.practice56Challenges,data.practice56Challenges?'12 самостоятельных заданий сохранены в защищённой копии.':'Прежние проверки доступны. Обнови защищённую учебную копию для новых ситуаций.','update');
    row('Реальная практика 6.0',data.real60,data.real60?'Инструкции и учебные файлы инструментов сохранены.':'Обнови защищённую учебную копию для инструкций.','update');
    row('Визуальные тренажёры 6.0',data.train60,data.train60?'Учебные ситуации и модели сохранены.':'Обнови защищённую учебную копию для новых тренажёров.','update');
    row('Базовый атлас 5.9',data.visual59,data.visual59?'Прежний атлас сохранён.':'Обнови защищённую учебную копию.','update');
    row('Наглядные примеры 6.5',data.visual65,data.visual65?data.visual65Count+' тем с новыми иллюстрациями в защищённой копии.':'Прежняя теория и иллюстрации доступны. Обнови защищённую учебную копию с интернетом.','update');
    row('Подсказки к терминам 6.5',data.glossary65,data.glossary65?'Новые объяснения доступны офлайн.':'Базовый словарь доступен. Обнови защищённую учебную копию для новых объяснений.','update');
    row('Дополнительные рабочие ситуации 5.8',data.practice58Gaps,data.practice58Gaps?'Три закрытые самопроверки сохранены.':'Прежние упражнения доступны. Обнови защищённую учебную копию для дополнительных ситуаций.','update');
    row('Технические собеседования 5.0',data.interview50,data.interview50?'Закрытый банк собеседований сохранён.':'Обнови защищённую копию с интернетом.','update');
    row('Учебное портфолио 5.0',data.portfolio50,data.portfolio50?'Проекты и критерии сохранены.':'Обнови защищённую копию с интернетом.','update');
    row('Рабочие смены 5.0',data.workshift50,data.workshift50?'Сценарии смен сохранены.':'Обнови защищённую копию с интернетом.','update');
    row('Адаптивное повторение и готовность 5.0',data.knowledge49&&data.theory46&&data.sysadmin46,data.knowledge49&&data.theory46&&data.sysadmin46?'Карта и материалы для планирования сохранены.':'Обнови защищённую копию с интернетом.','update');

    row('Теория · редакция курса 4.5',data.theory45,data.theory45?'Разборы сохранены на устройстве.':'Обнови офлайн-копию при наличии сети.');
    row('Дополнительные главы ИБ · редакция 4.6',data.theory46,data.theory46?'38 расширенных уроков ИБ сохранены.':'Копия 4.5 остаётся доступной. Обнови при наличии сети.','update');
    row('Расширенные основы сисадминства · редакция 4.7',data.sysadmin46,data.sysadmin46?'130 расширенных уроков сохранены.':(data.sysadmin46Count||0)+' из 130. Прежний курс доступен. Обнови при наличии сети.','update');
    if(data.simulations47)row('Закрытые практические материалы',true,'Зашифрованный пакет сохранён.');
    else{
     // A previous shell is acceptable only if all legacy assets actually verify.
     let legacy=false;try{legacy=window.KVSimulations?.valid(await window.KVSimulations?.legacy())===true}catch{}
     if(legacy)row('Закрытые практические материалы',false,'Доступны из проверенной предыдущей оболочки. Обнови зашифрованную копию при наличии сети.','update');
     else row('Закрытые практические материалы',false,'Нужен новый пакет для офлайн-практики. Обнови копию при наличии сети.');
    }
    row('Дополнительная практика ИБ · редакция 4.7',data.corePractice47,data.corePractice47?'76 самостоятельных сценариев сохранены.':'Прежние задания доступны. Обнови при наличии сети.','update');
    row('Системное администрирование · редакция 3.0',data.sysadmin30,data.sysadmin30?'130 уроков · 12 лабораторий · 1300 карточек':data.sysadmin?'Сохранён базовый курс 2.6 (36 уроков). Обнови копию.':'Обнови копию в меню облака.');
    row('Cyber Defense Center · редакция модуля 3.4',data.cdc34,data.cdc34?'50 расследований · 300 событий · 150 решений · 10 смен':'Обнови защищённую офлайн-копию.');
    row('Homelab · редакция модуля 3.3',data.homelab33,data.homelab33?'30 лабораторных · 180 шагов · 60 вопросов':'Обнови защищённую офлайн-копию.');
    row('Career Mode · редакция модуля 3.2',data.career32,data.career32?'700 вопросов · 6 смен · 30 терминальных заданий · 4 сети · 6 SIEM-кейсов':'Обнови копию в меню облака.');
    row('Виртуальная IT-компания',data.company31,data.company31?'18 заявок · 54 решения · 20 узлов':'Обнови копию в меню облака.');
    row('Видео сисадминства',data.saVideos31,data.saVideos31?'100 ссылок на видео · файлы скачиваются отдельно':'Обнови копию в меню облака.');
    row('Лаборатории',data.studio,data.studio?'5 сценариев · 21 шаг':'Обнови копию в меню облака.');
    row('Конспекты',offlineNotesComplete(data.notes),data.notes?data.notes+' из 186':'Обнови копию.');
    row('Магистратура ДГТУ 2027',data.dstu,data.dstu?'75 полных уроков · 1375 вопросов и задач · 7 тренажёров':'Обнови копию в меню облака.');
    row('Термины и разборы',data.words===500&&data.parts===8,data.words===500&&data.parts===8?'500 терминов · 8 разборов':'Обнови копию.');
    row('Английский с нуля',data.beginner&&data.english===6,data.beginner?'30 уроков с озвучкой · 6 уроков по ИБ':'Обнови копию в меню облака.');
    row('Словарь',data.terms>=312,data.terms?data.terms+' терминов':'Обнови копию.');
    row('Виртуальный SOC',data.soc>=6,data.soc?data.soc+' заданий':'Обнови копию.');
    const complete=data.review?.length===38&&data.review.every(q=>q?.length===7);
    row('Дополнительные карточки',complete,complete?'266 шт.':'Обнови копию.');
   }
  }catch{row('Уроки',false,'Копия не открылась. Проверь пароль или обнови копию.')}
  if(password){
   try{
    const v=await video();
    row('Видео',typeof v==='number',typeof v==='number'?'Файлов найдено — '+v+'. Проверено чтение начала одного ролика.':v,true);
   }catch(e){row('Видео',false,e?.code==='TERMUX_PROOF'?(window.KVTermux55?.HELP||'Обнови загрузчик Termux и повтори --pair.'):'Запусти Termux и проверь подключение в «Видео → Офлайн».',true)}
  }else row('Видео',false,'Проверь выбранные ролики в «Подготовить смену» или отдельно кнопку Termux.',true);
  if(run===checkRun){
   status.textContent=readinessLabel({shellOk,progressOk,copyOpened,copyFound,coursesComplete:ok,videoOk:extra,updateAvailable});
   form.querySelector('button').disabled=false;
  }
 }
 form.onsubmit=e=>{e.preventDefault();const pw=field.value;field.value='';check(pw)};
 if(window.KVOffline54){
  const lessons=[];
  for(const l of C?.lessons||[])if(Number.isInteger(l.id)&&typeof l.title==='string')lessons.push({id:'lesson/'+l.id,title:'ИБ · '+l.title});
  for(const [i,l] of (course30?.lessons||sysCourse?.lessons||[]).entries())if(typeof l.title==='string')lessons.push({id:'sysadmin/lesson-'+i,title:'Сисадминство · '+l.title});
  for(const [i,l] of (Array.isArray(books30)?books30:[]).entries())if(typeof l.title==='string')lessons.push({id:'dstu/read/'+i+'/0',title:'ДГТУ · '+l.title});
  for(const [i,l] of (beginner?.lessons||[]).entries())if(typeof l.title==='string')lessons.push({id:'english/day'+i,title:'Английский A0 · '+l.title});
  for(const [i,l] of (englishData||[]).entries())if(typeof l.intro?.[0]==='string')lessons.push({id:'english/it'+i,title:'Английский IT · '+l.intro[0]});
  for(const [i,l] of (englishLab?.topics||[]).entries())if(typeof l?.[0]==='string')lessons.push({id:'english/terms'+i,title:'Термины · '+l[0]});
  const shift=el(A,'section');
  window.KVOffline54.render(shift,{owner,lessons,catalog:window.KVIntegrated?.offlineCatalog54?.()||[],checkCopy:pw=>KVCheckCopy(pw),checkShell:()=>shell(),manual:ids=>document.querySelector('#kv-integrated-library iframe')?.contentWindow?.KVOffline54Library?.manualPrefix(ids)||Promise.resolve({})});
 }
 check('');
}
let cases=[],terms=[],owner,englishData,englishLab,beginner,englishReading53=false;
function basicOK(b){
 return Array.isArray(b?.lessons)&&b.lessons.length===30&&b.lessons.every(d=>d?.words?.length===4&&d.phrases?.length===3&&d.quiz?.length===5&&d.rule?.length===2&&!!d.title&&!!d.say)&&Array.isArray(b.audio)&&b.audio.length===236&&b.audio.every(a=>typeof a==='string'&&a.length>2000&&a.startsWith('SUQz'));
}
function init(media){
 company31=validCompany31(media?.company31)?media.company31:null;
 course30=sysValid30(media?.sysadmin30,media?.sysadmin)?media.sysadmin30:null;books30=media?.dstu27?.textbook;
 // Only hide duplicated reading when the route has a validated replacement.
 saReading53=course30?{theory45:media?.theory45,sysadmin46:media?.sysadmin46}:null;
 sysCourse=sysValid(media?.sysadmin)?media.sysadmin:null;
 scenarios=valid23(media?.labs23)?media.labs23:null;
 beginner=basicOK(media?.beginner)?media.beginner:null;englishData=media?.english;englishLab=media?.englishLab;
 englishReading53=Boolean(beginner)&&typeof window.KV45?.show==='function'&&window.KV45?.valid?.(media?.theory45)===true;
 terms=Array.isArray(media?.glossary)?media.glossary:[];
 cases=Array.isArray(media?.soc)?media.soc:[];
 owner=JSON.parse(localStorage.getItem('kv-cloud-session-v1')).user.id;
}
function el(root,tag,text,click){
 const e=document.createElement(tag);if(text!=null)e.textContent=text;
 if(click){e.type='button';e.onclick=click}
 root.append(e);return e;
}
// Old device-only drafts: validate before opening and compare the exact
// persisted bytes before any write. Unreadable records are never reset.
function legacyDraft(storage,account,kind){
 const key='kv-'+kind+'-v1:'+account,obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const fresh=()=>kind==='soc'?{}:{ratings:{},jobs:[],minutes:60,days:{}};
 const valid=v=>{
  if(!obj(v))return false;
  const stack=[v];let n=0;while(stack.length){const q=stack.pop();if(++n>100000)return false;if(!q||typeof q!=='object')continue;for(const k of Object.keys(q)){if(['__proto__','constructor','prototype'].includes(k))return false;if(q[k]&&typeof q[k]==='object')stack.push(q[k])}}if(n>100000)return false;
  if(kind==='soc')return Object.entries(v).every(([k,r])=>/^\d+$/.test(k)&&obj(r)&&Array.isArray(r.selected)&&r.selected.every(x=>Number.isSafeInteger(x)&&x>=0)&&new Set(r.selected).size===r.selected.length&&['','0','1','2'].includes(String(r.action))&&typeof r.note==='string'&&['sent','passed'].every(x=>!Object.hasOwn(r,x)||typeof r[x]==='boolean'));
  return obj(v.ratings)&&Object.values(v.ratings).every(x=>x===0||x===1)&&Array.isArray(v.jobs)&&v.jobs.every(r=>obj(r)&&typeof r.name==='string'&&typeof r.note==='string'&&Number.isInteger(r.stage)&&r.stage>=0&&r.stage<=4)&&[15,30,60,90,120,180,240,300].includes(v.minutes)&&obj(v.days)&&Object.entries(v.days).every(([k,x])=>/^\d{4}-\d{2}-\d{2}$/.test(k)&&Number.isSafeInteger(x)&&x>=0);
 };
 const owns=()=>{try{const u=JSON.parse(storage.getItem('kv-cloud-session-v1')||'null');return typeof account==='string'&&!!account&&u?.user?.id===account&&!u.migrationPending}catch{return false}};
 let raw=null,value=null,reason='';try{if(!owns())reason='owner';else{raw=storage.getItem(key);value=raw===null?fresh():JSON.parse(raw);if(!valid(value)){value=null;reason='corrupt'}}}catch{value=null;reason='corrupt'}
 function commit(mutate){
  if(reason||!value)return false;
  try{
   if(!owns()){reason='owner';return false}
   if(storage.getItem(key)!==raw){reason='stale';return false}
   const draft=JSON.parse(JSON.stringify(value));mutate(draft);if(!valid(draft)){reason='invalid';return false}
   const text=JSON.stringify(draft);
   if(!owns()||storage.getItem(key)!==raw){reason='stale';return false}
   storage.setItem(key,text);
   if(!owns()||storage.getItem(key)!==text){reason='stale';return false}
   value=draft;raw=text;return true;
  }catch{reason='storage';return false}
 }
 return {value:()=>value,reason:()=>reason,owns,commit};
}
const legacyError='Изменения не сохранены. Возможно, запись изменена в другой вкладке, аккаунт переключён или хранилище недоступно. Скопируй введённый текст и перезагрузи страницу; исходные данные не сбрасываются.';
function soc(A){
 const store=legacyDraft(localStorage,owner,'soc'), actions=['Закрыть как штатную активность','Запросить дополнительные данные','Срочно передать на L2'];
 let saved=store.value();
 A.innerHTML='<section class="card kv-shift"><div class="eyebrow">Учебная смена · SOC L1</div><h1>Виртуальный SOC</h1><p class="muted">События вымышлены. Решения и черновики хранятся на этом устройстве. Не вводи рабочие данные.</p><div id="kv-desk"></div></section>';
 const desk=A.querySelector('#kv-desk');
 if(!saved){desk.textContent=legacyError;return}
 const active=()=>desk.isConnected&&store.owns();
 if(!cases.length){desk.textContent='Подключись к интернету, перезапусти академию и обнови офлайн-копию через облако.';return}
 function queue(){
  if(!active())return;desk.replaceChildren();
  const count=cases.filter((_,i)=>saved[i]?.passed).length;
  el(desk,'h2','Разобрано '+count+' из '+cases.length);
  const bar=el(desk,'progress');bar.max=cases.length;bar.value=count;
  cases.forEach(([title],i)=>{
   if(i%2===0)el(desk,'h3',['Основы','Контекст','Расследование'][i/2]);
   const line=el(desk,'p'),state=saved[i];
   el(line,'button','#00'+(i+1)+' · '+title,()=>{location.hash='soc/'+i});
   el(line,'small',state?.passed?' ✓ Зачёт':state?.sent?' Повторить':state?' Черновик':' Новый');
  });
 }
 function open(i){
  const [title,task,logs,proof,answer,why]=cases[i];
  if(!active())return;const d=saved[i]||{selected:[],action:'',note:''};
  desk.replaceChildren();
  el(desk,'button','← Очередь',()=>{location.hash='soc'});
  el(desk,'h2',title);el(desk,'p',task);
  el(desk,'h3','1. Отметь события, на которых основан вывод');
  const box=el(desk,'div');
  const checks=logs.map((line,j)=>{
   const label=el(box,'label'),c=el(label,'input');c.type='checkbox';c.checked=d.selected.includes(j);label.append(' '+(j+1)+'. '+line);return c;
  });
  el(box,'h3','2. Выбери действие');
  const select=el(box,'select');select.setAttribute('aria-label','Действие');
  el(select,'option','Выбери решение').value='';
  actions.forEach((v,j)=>el(select,'option',v).value=j);select.value=d.action;
  el(box,'h3','3. Запиши вывод для следующей смены');
  const note=el(box,'textarea');note.rows=4;note.placeholder='Время, объект, что произошло и что проверить дальше';note.value=d.note;
  const warn=el(desk,'p');warn.role='status';
  function persist(submit=false,retry=false){
   if(!active()||!box.isConnected){warn.textContent=legacyError;return false}
   const ok=store.commit(draft=>{
    const row={...(draft[i]||d),selected:checks.flatMap((c,j)=>c.checked?[j]:[]),action:select.value,note:note.value};
    if(submit){row.sent=true;row.passed=+row.action===answer&&row.selected.join()===proof.join()}
    if(retry)row.sent=false;
    draft[i]=row;
   });
   if(ok)saved=store.value();
   warn.textContent=ok?'Сохранено на устройстве':legacyError;return ok;
  }
  box.oninput=()=>persist();
  if(!d.sent){
   el(desk,'button','Проверить решение',()=>{
    if(!checks.some(c=>c.checked)||!select.value||!note.value.trim()){warn.textContent='Выбери события, действие и запиши вывод.';return}
    if(persist(true))open(i);
   }).className='primary';
  }else{
   [...checks,select,note].forEach(c=>c.disabled=true);
   const result=el(desk,'h3',d.passed?'Зачёт':'Разбор решения');
   el(desk,'p',actions[answer]+' · строки '+proof.map(j=>j+1).join(', '));
   el(desk,'p',why);el(desk,'small','Оценены события и действие. Сравни свой отчёт с разбором самостоятельно.');
   const foot=el(desk,'p');
   if(!d.passed)el(foot,'button','Повторить',()=>{if(persist(false,true))open(i)});
   el(foot,'button',i+1<cases.length?'Следующий тикет':'К очереди',()=>{location.hash=i+1<cases.length?'soc/'+(i+1):'soc'});
   result.scrollIntoView({block:'center'});
  }
  if(!d.sent)desk.scrollIntoView({block:'start'});
 }
 const match=location.hash.match(/^#soc\/(0|[1-9]\d*)$/),id25=match?Number(match[1]):-1;
 if(Number.isSafeInteger(id25)&&cases[id25])open(id25);else queue();
}
let cleanup=()=>{};
function stop(){cleanup();cleanup=()=>{}}
window.addEventListener('pagehide',stop);
function work({A,C,S,MEM_BANK:bank,memStats,memEnroll,labOf,nextLesson,lessonDone,labDone,examDone}){
 const store=legacyDraft(localStorage,owner,'shift');
 let data=store.value();
 A.innerHTML='<section class="card kv-shift"><div class="eyebrow">Практика · SOC L1</div><h1>На работе</h1><nav></nav><p role="status">Записи о собеседованиях и откликах хранятся локально без шифрования. Не указывай конфиденциальные данные.</p><div id="shift-body"></div></section>';
 const nav=A.querySelector('nav'),root=A.querySelector('#shift-body');
 const status=A.querySelector('[role=status]'),viewActive=()=>root.isConnected&&store.owns();
 if(!data)status.textContent=legacyError;
 function save(mutate){
  if(!viewActive()||!store.commit(mutate)){status.textContent=legacyError;return false}
  data=store.value();status.textContent='Сохранено на устройстве. Не указывай конфиденциальные данные.';return true;
 }
 function link(parent,label,hash){el(parent,'a',label).href='#'+hash}
 function options(parent,label,values,selected){
  const s=el(parent,'select');s.setAttribute('aria-label',label);
  for(const [id,title] of values)el(s,'option',title).value=id;
  s.value=selected;return s;
 }
 function interview(){
  const topic=options(root,'Тема',[['all','Все темы'],['weak','Повторить сложные'],...C.modules.map(m=>[m.id,m.title])],'all');
  const box=el(root,'div');
  let previous;
  function next(){
   stop();box.replaceChildren();
   const pool=bank.filter(q=>topic.value==='all'||q.module===+topic.value||topic.value==='weak'&&data.ratings[q.key]===0);
   if(!pool.length){el(box,'p','Пока нет сложных вопросов.');return}
   const choices=pool.length>1?pool.filter(q=>q!==previous):pool;
   const q=previous=choices[Math.floor(Math.random()*choices.length)];
   el(box,'h3',q.q);
   const timer=el(box,'p','Ответь вслух за 90 с');
   const end=Date.now()+90000;
   const tick=setInterval(()=>{
    const left=Math.ceil((end-Date.now())/1000);
    timer.textContent=left>0?'Осталось '+left+' с':'Время вышло. Сверь ответ.';
    if(left<=0){clearInterval(tick);finish()}
   },500);
   let recorder,stream,url,closed=false;
   const record=el(box,'button','Записать голос',async()=>{
    record.disabled=true;
    try{
     stream=await navigator.mediaDevices.getUserMedia({audio:true});
     if(closed||Date.now()>=end){finish();return}
     recorder=new MediaRecorder(stream);
     recorder.ondataavailable=e=>{
      if(closed||!e.data.size)return;
      url=URL.createObjectURL(e.data);const audio=el(box,'audio');audio.controls=true;audio.src=url;
     };
     recorder.start();record.textContent='Остановить запись';record.disabled=false;record.onclick=finish;
    }catch{finish();record.textContent='Микрофон недоступен. Ответь устно.'}
   });
   function finish(){
    if(recorder?.state==='recording')recorder.stop();
    stream?.getTracks().forEach(t=>t.stop());record.disabled=true;
   }
   cleanup=()=>{closed=true;clearInterval(tick);finish();if(url)URL.revokeObjectURL(url)};
   el(box,'small','Запись исчезнет при переходе дальше.');
   const reveal=el(box,'button','Сверить ответ',()=>{
    clearInterval(tick);finish();reveal.remove();timer.remove();
    el(box,'h3',q.options[q.correct]);el(box,'p',q.why);
    link(el(box,'p'),q.lesson,'lesson/'+q.lid);
    ['Повторить позже','Знаю'].forEach((label,i)=>el(box,'button',label,e=>{if(!e.target.isConnected)return;
     const day=new Date().toLocaleDateString('sv-SE');
     if(save(d=>{d.ratings[q.key]=i;d.days[day]=(d.days[day]||0)+1}))next();
    }));
   });
  }
  topic.onchange=next;next();
 }
 function dictionary(){
  const input=el(root,'input');input.type='search';input.autocomplete='off';input.placeholder='Термин, вопрос или фраза';
  const results=el(root,'div');
  const articles=C.lessons.flatMap(l=>l.sections.map(s=>[s.title,s.text,l]));
  const glossary=terms.map(([name,meaning,id])=>[name,meaning,C.lessons[id-1],true]).filter(x=>x[2]).sort((a,b)=>a[0].localeCompare(b[0],'ru'));
  const all=glossary.concat(articles).concat(bank.map(q=>[q.q,q.options[q.correct]+' · '+q.why,C.lessons[q.lid-1]]));
  function display(){
   results.replaceChildren();
   const needle=input.value.trim().toLowerCase();
   const hits=all.filter(([t,v])=>(t+' '+v).toLowerCase().includes(needle)).sort((a,b)=>Number(b[0].toLowerCase()===needle)-Number(a[0].toLowerCase()===needle));
   el(results,'p','Найдено '+hits.length+' · в справочнике '+glossary.length+' терминов, '+articles.length+' разделов и '+bank.length+' вопросов');
   let start=0;
   function more(){
    for(const [title,body,l,term] of hits.slice(start,start+20)){
     const item=el(results,'details');el(item,'summary',title);
     el(item,'p',body);
     if(term){
      const word=title.toLowerCase(),sample=l.sections.flatMap(s=>s.text.split(/(?<=[.!?])\s+/)).find(t=>t.toLowerCase().split(/[^a-zа-яё0-9-]+/).includes(word)&&t.length<280);
      if(sample)el(item,'p',sample);
      for(const [name] of glossary.filter(x=>x[2]===l&&x[0]!==title).slice(0,3)){
       el(item,'button',name,()=>{input.value=name;display();results.querySelector('details').open=true});
      }
     }
     link(el(item,'p'),l.title,'lesson/'+l.id);
     el(item,'button','На повторение',e=>{memEnroll(l.id);e.target.textContent='Карточки урока добавлены'});
    }
    start+=20;if(start<hits.length)el(results,'button','Ещё',e=>{e.target.remove();more()});
   }
   more();
  }
  input.oninput=display;display();
 }
 function plan(){
  const lesson=nextLesson();
  const pick=options(root,'Свободное время',[15,30,60,90,120,180,240,300].map(t=>[t,t+' мин']),data.minutes);
  const items=el(root,'div');
  function draw(){
   items.replaceChildren();
   const list=[['Карточки','cards',10],[lesson.title,'lesson/'+lesson.id,25],['Лабораторная','lab/'+labOf(lesson.module).id,20],['Перерыв',null,5],['Тикет SOC','soc',20],['Скачанные видео','watchlist',15],['Устное повторение','work/interview',5]];
   const chosen=list.filter((_,i)=>data.minutes>=60||[0,1,6].includes(i));
   let left=data.minutes,weight=chosen.reduce((s,x)=>s+x[2],0);
   for(const [name,path,w] of chosen){
    const t=Math.round(left*w/weight);left-=t;weight-=w;
    const line=el(items,'p',t+' мин · ');if(path)link(line,name,path);else line.append(name);
   }
   link(items,'Проверить готовность','ready');
  }
  pick.onchange=()=>{if(!save(d=>{d.minutes=+pick.value}))pick.value=data.minutes;draw()};draw();
 }
 function skills(){
  const now=new Date(),date=n=>new Date(now.getFullYear(),now.getMonth(),now.getDate()-n).toLocaleDateString('sv-SE');
  const week=Array.from({length:7},(_,i)=>data.days[date(i)]||0).reduce((a,b)=>a+b,0);
  const socData=legacyDraft(localStorage,owner,'soc').value(),passed=socData?Object.values(socData).filter(x=>x.passed).length:0;
  if(!socData)el(root,'p','Статистика старых SOC-тикетов недоступна. Исходные данные не изменены.');
  if(socData)el(root,'h2',['Стажёр','Наблюдатель','Исследователь','Аналитик'][Math.min(3,Math.floor(passed/2))]+' · SOC '+passed+'/'+cases.length);
  el(root,'p','Собеседование · сегодня '+(data.days[date(0)]||0)+'/5 ответов · за 7 дней '+week+'/25');
  const awards=[passed>=1&&'Первый разбор',passed>=6&&'Смена закрыта',data.days[date(0)]>=5&&'Пять ответов за день',week>=25&&'25 ответов за неделю'].filter(Boolean);
  if(awards.length)el(root,'p','Получены награды · '+awards.join(' · '));
  for(const m of C.modules){
   const qs=bank.filter(q=>q.module===m.id),st=memStats(qs);
   const lessons=C.lessons.filter(l=>l.module===m.id);
   const rate=Math.round(100*(lessons.filter(lessonDone).length/lessons.length+Number(labDone(labOf(m.id)))+Number(examDone(m))+st.strong/qs.length)/4);
   el(root,'h3',m.title+' · '+rate+'%');const bar=el(root,'progress');bar.max=100;bar.value=rate;
   el(root,'p','Уроки '+lessons.filter(lessonDone).length+'/'+lessons.length+' · практика '+(labDone(labOf(m.id))?'✓':'—')+' · экзамен '+(examDone(m)?'✓':'—')+' · закреплено '+st.strong+'/'+qs.length);
  }
  el(root,'small','Каждый из четырёх показателей даёт до 25%.');
  link(el(root,'p'),'Все достижения','achievements');
 }
 function jobs(){
  const title=el(root,'input');title.placeholder='Компания и вакансия';title.maxLength=120;
  el(root,'button','Добавить',()=>{if(title.isConnected&&title.value.trim()&&save(d=>d.jobs.unshift({name:title.value.trim(),stage:0,note:''}))){root.replaceChildren();jobs()}});
  data.jobs.forEach((job,i)=>{
   el(root,'h3',job.name);
   const stage=options(root,'Этап',['В планах','Отклик','Собеседование','Оффер','Отказ'].map((s,j)=>[j,s]),job.stage);
   const note=el(root,'textarea');note.placeholder='Вопросы интервью и что подтянуть';note.value=job.note;
   stage.onchange=note.oninput=()=>{if(!stage.isConnected||!note.isConnected)return;save(d=>{d.jobs[i].stage=+stage.value;d.jobs[i].note=note.value})};
   el(root,'button','Удалить',()=>{if(note.isConnected&&confirm('Удалить запись?')&&note.isConnected&&save(d=>d.jobs.splice(i,1))){root.replaceChildren();jobs()}});
  });
 }
 const pages={plan,interview,dictionary,skills,jobs};
 const active=location.hash.split('/')[1]||'plan';
 Object.keys(pages).forEach((key,i)=>{
  const b=el(nav,'button',['План','Собеседование','Справочник','Навыки','Отклики'][i],()=>location.hash='work/'+key);
  if(active===key)b.className='primary';
 });
 if(data||active==='dictionary')(Object.hasOwn(pages,active)?pages[active]:plan)();
}
function english(A,S,save){
 A.innerHTML='<section class="card kv-shift kv-english"><div class="eyebrow">English · A0 → A1 → SOC</div><h1>Английский</h1><div id="en-body"></div></section>';
 const root=A.querySelector('#en-body');
 if(!englishData?.length){
  el(root,'p','Подключись к интернету, открой академию заново и обнови офлайн-копию через облако.');
  return;
 }
 let status=S.meta.english||{};
 const all=englishData.flatMap((lesson,i)=>lesson.words.map((word,j)=>({word,key:'w'+i+'-'+j,i})));
 const titles=englishData.map(l=>l.intro[0]);
 const readings=englishLab?.cases||[];
 for(const [title,groups] of englishLab?.topics||[]){
  const i=titles.push(title)-1;
  groups.forEach(([words,eg,tr],g)=>words.forEach(([en,ru],n)=>{
   all.push({word:[en,ru,eg,tr],key:'t'+i+'-'+g+'-'+n,i});
  }));
 }
 const missed=()=>all.filter(x=>status[x.key]===-1);
 const score=items=>items.filter(x=>status[x.key]===1).length;
 function set(key,value){if(!commitSection(S,save,'english',draft=>{draft[key]=value}))return false;status=S.meta.english;return true}
 function shuffle(list){
  list=[...list];
  for(let i=list.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]];
  }
  return list;
 }
 function btn(where,label,fn,primary=false){
  const b=el(where,'button',label,fn);if(primary)b.className='primary';return b;
 }
 function reset(back){silence();delete root.dataset.unit;
  root.replaceChildren();
  if(back)btn(root,'← Назад',back);
  window.scrollTo(0,0);
 }
 function navigateEnglish(part,render){const next='#english'+(part?'/'+part:'');if(location.hash===next)render();else location.hash=next}
 function goDay(i){navigateEnglish('day'+i,()=>day(i))}
 function goLesson(i){navigateEnglish('it'+i,()=>lesson(i))}
 function goStart(){navigateEnglish('',start)}
 function goIT(){navigateEnglish('it',home)}
 function grade(i){return englishData[i].quiz.filter((_,j)=>status['g'+i+'-'+j]===1).length}
 function home(){
  reset(beginner?goStart:null);
  if(!beginner)el(root,'p','Для курса с нуля обнови офлайн-копию в меню облака при подключении к сети.');
  el(root,'h2','Английский для ИБ');
  const total=score(all),weak=missed();
  el(root,'h2','Слова · '+total+' из '+all.length);
  const meter=el(root,'progress');meter.max=all.length;meter.value=total;
  el(root,'p','Начни с правила и трёх заданий. Затем прочитай примеры и проверь восемь слов в обе стороны.');
  const next=englishData.findIndex((l,i)=>grade(i)<l.quiz.length||score(all.filter(x=>x.i===i))<l.words.length);
  btn(root,next<0?'Повторить курс':'Открыть урок '+(next+1),()=>goLesson(Math.max(0,next)),true);
  btn(root,'Все термины',()=>vocab(all,home));
  if(readings.length){
   const done=readings.reduce((n,r,i)=>n+readingScore(i,0)+readingScore(i,1),0);
   btn(root,'Логи и отчёты · '+done+'/16',library,true);
  }else el(root,'p','Для полного словаря и разборов обнови офлайн-копию через облако и перезапусти академию.');
  if(weak.length)btn(root,'Повторить ошибки · '+weak.length,()=>practice(weak,home,false));
  englishData.forEach((l,i)=>{
   const row=el(root,'div');row.className='en-line';
   btn(row,(i+1)+'. '+l.intro[0],()=>goLesson(i));
   el(row,'small','Грамматика '+grade(i)+'/3 · Слова '+score(all.filter(x=>x.i===i))+'/8');
  });
 }
 function lesson(i){
  reset(goIT);root.dataset.unit='it'+i;
  const l=englishData[i], [title,rule,text,...samples]=l.intro;
  el(root,'h2',title);
  // A validated basic course and the guide supply the canonical grammar links.
  // Keep the original IT rule in a native disclosure and its context visible.
  const grammar=englishReading53&&i>=0&&i<6?el(root,'details'):root;
  if(grammar!==root)el(grammar,'summary','Подробно');
  el(grammar,'h3',rule);el(grammar,'p',text);
  for(const sample of samples)el(root,'p',sample).className='en-example';
  const back=()=>lesson(i);
  btn(root,'Проверить правило · '+grade(i)+'/3',()=>quiz(l.quiz.map(([prompt,answer,a,b,explain],j)=>({prompt,answer,options:[answer,a,b],explain,key:'g'+i+'-'+j})),back,()=>vocab(all.filter(x=>x.i===i),back)),true);
  btn(root,'Слова урока',()=>vocab(all.filter(x=>x.i===i),back));
  if(i+1<englishData.length)btn(root,'Следующий урок →',()=>goLesson(i+1));
 }
 function readingScore(i,j){
  return readings[i].parts[j].quiz.filter((_,k)=>status['r'+i+'-'+j+'-'+k]===1).length;
 }
 function library(){
  reset(home);
  el(root,'h2','Логи и отчёты');
  el(root,'p','Учебные события вымышлены. Журналы сокращены. Прочитай запись, найди время, участника и результат. В отчёте отдели факты от предположений.');
  readings.forEach((unit,i)=>{
   const box=el(root,'section');box.className='en-case';
   el(box,'h3',unit.title);
   unit.parts.forEach((part,j)=>btn(box,(j?'Отчёт':'Лог')+' · '+readingScore(i,j)+'/'+part.quiz.length,()=>read(i,j)));
  });
 }
 function read(i,j){
  reset(library);
  const unit=readings[i],part=unit.parts[j];
  el(root,'h2',unit.title);
  el(root,'h3',j?'Incident report · Отчёт':'Event log · Журнал');
  const toggle=btn(root,'Показать весь разбор',()=>{
   const open=blocks.some(d=>!d.open);
   blocks.forEach(d=>d.open=open);
  });
  const blocks=part.lines.map(([text,translation,why],n)=>{
   const section=el(root,'section');section.className='en-case';
   const line=el(section,j?'p':'code',text);line.lang='en';
   const d=el(section,'details');
   el(d,'summary','Перевод и разбор · '+(n+1));
   el(d,'strong',translation);el(d,'p',why);
   d.ontoggle=()=>toggle.textContent=blocks.every(x=>x.open)?'Скрыть разбор':'Показать весь разбор';
   return d;
  });
  const next=()=>j?library():read(i,1);
  const caption=j?'К списку случаев':'К отчёту →';
  btn(root,'Проверить понимание',()=>quiz(part.quiz.map(([prompt,answer,a,b,explain],k)=>({
   prompt,answer,options:[answer,a,b],explain,key:'r'+i+'-'+j+'-'+k
  })),()=>read(i,j),next,caption),true);
  btn(root,caption,next);
  if(j)btn(root,'Сверить с логом',()=>read(i,0));
 }
 function vocab(items,back){
  reset(back);
  const heading=el(root,'h2');
  const topic=el(root,'select');topic.setAttribute('aria-label','Тема словаря');
  el(topic,'option','Все темы').value='';
  const available=[...new Set(items.map(x=>x.i))];
  for(const i of available){
   const part=items.filter(x=>x.i===i);
   el(topic,'option',titles[i]+' · '+score(part)+'/'+part.length).value=i;
  }
  topic.hidden=available.length===1;
  const search=el(root,'input');search.type='search';search.placeholder='Поиск на двух языках';search.autocomplete='off';
  const actions=el(root,'div'),list=el(root,'div');
  function draw(){
   const needle=search.value.toLowerCase().trim();
   const matches=items.filter(x=>(topic.value===''||x.i===Number(topic.value))&&x.word.slice(0,2).join(' ').toLowerCase().includes(needle));
   available.forEach((i,n)=>{
    const part=items.filter(x=>x.i===i);
    topic.options[n+1].textContent=titles[i]+' · '+score(part)+'/'+part.length;
   });
   heading.textContent='Термины · '+score(matches)+'/'+matches.length;
   list.replaceChildren();actions.replaceChildren();
   if(!matches.length){el(list,'p','Совпадений нет.');return}
   const again=()=>{reset(back);root.append(heading,topic,search,actions,list);draw()};
   btn(actions,'EN → RU',()=>practice(matches,again,false),true);
   btn(actions,'RU → EN',()=>practice(matches,again,true));
   btn(actions,'Написать по-английски',()=>practice(matches,again,true,true));
   const weak=matches.filter(x=>status[x.key]===-1);
   if(weak.length)btn(actions,'Ошибки · '+weak.length,()=>practice(weak,again,false));
   if(matches.length>10)el(actions,'small','По 10 слов за подход. Вначале ошибки и новые слова.');
   let offset=0;
   function more(){
    for(const {word:[en,ru,eg,tr],key,i} of matches.slice(offset,offset+30)){
     const d=el(list,'details');
     el(d,'summary',(status[key]===1?'✓ ':status[key]===-1?'↻ ':'')+en+' — '+ru);
     el(d,'small',titles[i]);el(d,'p',eg).lang='en';el(d,'p',tr);
    }
    offset+=30;
    if(offset<matches.length)btn(list,'Ещё термины',e=>{e.currentTarget.remove();more()});
   }
   more();
  }
  topic.onchange=search.oninput=draw;draw();
 }
 function practice(items,back,reverse,type=false){
  const questions=shuffle(items).sort((a,b)=>(status[a.key]||0)-(status[b.key]||0)).slice(0,10).map(({word,key,i})=>{
   const answer=word[reverse?0:1];
   const others=all.filter(x=>x.i===i&&x.key!==key).map(x=>x.word[reverse?0:1]);
   return {prompt:word[reverse?1:0],answer,key,options:type?null:[answer,...shuffle(others).slice(0,3)],explain:word[2]+' — '+word[3]};
  });
  quiz(questions,back);
 }
 function quiz(items,back,after,caption='К словам урока'){
  let index=0;
  const errors=[];
  function show(){
   reset(back);
   if(index===items.length){
    el(root,'h2','Верно '+(items.length-errors.length)+' из '+items.length);
    if(errors.length)btn(root,'Разобрать ошибки · '+errors.length,()=>quiz(errors,back,after,caption),true);
    if(after)btn(root,caption,after);
    else btn(root,'К списку слов',back);
    btn(root,'Все уроки',goIT);return;
   }
   const q=items[index];
   el(root,'p','Задание '+(index+1)+' из '+items.length);
   el(root,'h2',q.prompt);
   const area=el(root,'div');area.className='en-options';
   const feedback=el(root,'div');feedback.role='status';
   const norm=x=>x.trim().toLowerCase().replace(/\s+/g,' ');
   let done=false;
   function answer(value){
    if(done||!norm(value))return;
    const ok=norm(value)===norm(q.answer);
    if(!set(q.key,ok?1:-1)){feedback.textContent='Не удалось подтвердить сохранение. Попробуй снова после проверки прогресса.';return}
    feedback.replaceChildren();done=true;if(!ok)errors.push(q);
    area.querySelectorAll('button,input').forEach(b=>b.disabled=true);
    el(feedback,'h3',ok?'Верно!':'Правильный ответ — '+q.answer);
    el(feedback,'p',q.explain);
    btn(feedback,index+1===items.length?'Результат':'Дальше →',()=>{index++;show()},true);
    feedback.scrollIntoView({block:'nearest'});
   }
   if(q.options)for(const option of shuffle(q.options))btn(area,option,()=>answer(option));
   else{
    const field=el(area,'input');field.placeholder='Ответ по-английски';field.autocomplete='off';field.spellcheck=false;field.autocapitalize='none';
    field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();answer(field.value)}};
    btn(area,'Проверить',()=>answer(field.value));btn(area,'Не помню',()=>answer('—'));
   }
  }
  show();
 }
 const units=['Первые фразы','Люди и вещи','Каждый день','В городе','Вчера и завтра','На работе'];
 const days=beginner?.lessons||[];
 const keys=i=>Array.from({length:8},(_,n)=>({i,n,key:'basic'+i+'_'+n}));
 const tasks=days.flatMap((_,i)=>keys(i));
 const done=i=>score(keys(i))===8;
 const errors=()=>tasks.filter(t=>status[t.key]===-1);
 let player,url;
 function silence(){
  if(player)player.pause();
  if(url)URL.revokeObjectURL(url);
  player=url=null;
  window.removeEventListener('hashchange',silence);
 }
 function sound(box,label,id,speed=1){
  return btn(box,label,()=>{
   silence();
   const bytes=Uint8Array.from(atob(beginner.audio[id]),c=>c.charCodeAt(0));
   url=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));
   const a=player=new Audio(url);
   window.addEventListener('hashchange',silence);
   a.playbackRate=speed;
   a.onended=()=>{if(player===a)silence()};
   a.play().catch(()=>{if(player===a){silence();el(box,'p','Не удалось воспроизвести. Проверь звук и обнови офлайн-копию.')}});
  });
 }
 function start(){
  reset();
  const next=days.findIndex((_,i)=>!done(i));
  el(root,'h2','С нуля · '+days.filter((_,i)=>done(i)).length+' из 30');
  const bar=el(root,'progress');bar.max=tasks.length;bar.value=score(tasks);
  el(root,'p','Один урок в день. Прочитай правило, повтори за диктором и реши 8 заданий. Урок зачтётся, когда исправишь все ошибки.');
  btn(root,next<0?'Перейти к английскому для ИБ':(score(tasks)||errors().length?'Продолжить':'Начать')+' · '+days[next].title,next<0?goIT:()=>goDay(next),true);
  if(errors().length)btn(root,'Разобрать ошибки · '+errors().length,()=>run(errors(),start));
  btn(root,'Английский для ИБ · 500 терминов и разборы',goIT);
  units.forEach((unit,u)=>{
   const block=el(root,'details');block.className='en-case';block.open=u===Math.floor(next/5);
   const from=u*5,group=days.slice(from,from+5);
   el(block,'summary',(u+1)+'. '+unit+' · '+group.filter((_,j)=>done(from+j)).length+'/5');
   group.forEach((d,j)=>{
    const i=from+j;
    btn(block,(i+1)+'. '+d.title+'   '+(done(i)?'✓':score(keys(i))+'/8'),()=>goDay(i)).className='basic-day';
   });
   btn(block,'Повторить блок · 10 заданий',()=>run(shuffle(group.flatMap((_,j)=>[keys(from+j)[4],shuffle(keys(from+j).filter(t=>t.n!==4))[0]])),start));
  });
 }
 function day(i){
  reset(goStart);root.dataset.unit='day'+i;
  const d=days[i],base=26+i*7;
  el(root,'small','Урок '+(i+1)+' / 30 · '+units[Math.floor(i/5)]);
  el(root,'h2',d.title);
  if(score(keys(i))||keys(i).some(t=>status[t.key]))btn(root,'К заданиям · '+score(keys(i))+'/8',()=>exercise(i));
  el(root,'p',d.rule[0]);
  if(i<2||i===27){
   const ab=el(root,'details');ab.className='en-case';ab.open=i===0;
   el(ab,'summary','Алфавит · нажми на букву');
   el(ab,'p','Американские названия букв. Русские подсказки приблизительные.');
   const grid=el(ab,'div');grid.className='basic-grid';
   'эй би си ди и эф джи эйч ай джей кей эл эм эн оу пи кью ар эс ти ю ви дабл-ю экс уай зи'.split(' ').forEach((ru,k)=>{
    const c=String.fromCharCode(65+k);
    sound(grid,c+c.toLowerCase()+' · '+ru,k);
   });
  }
  el(root,'p',d.rule[1]);
  el(root,'h3','Четыре слова');
  d.words.forEach(([en,ru],n)=>{
   const line=el(root,'div');line.className='en-line';
   sound(line,'▶ '+en,base+n);el(line,'span',ru);
  });
  el(root,'h3','Послушай и повтори');
  d.phrases.forEach(([en,ru],n)=>{
   const line=el(root,'div');line.className='en-example';
   el(line,'strong',en);el(line,'p',ru);
   sound(line,'▶ Слушать',base+4+n);sound(line,'Медленно',base+4+n,0.78);
  });
  el(root,'h3','Скажи вслух');el(root,'p',d.say);
  btn(root,done(i)?'Повторить задания':'К практике',()=>exercise(i),true);
  btn(root,'Все уроки',goStart);
 }
 function exercise(i){
  const list=keys(i);
  run(done(i)?list:list.filter(t=>status[t.key]!==1),()=>day(i),i);
 }
 function run(list,back,lessonIndex){
  let pos=0,correct=0;
  function show(){
   reset(back);
   if(pos===list.length){
    el(root,'h2','Верно за этот подход · '+correct+' из '+list.length);
    const retry=list.filter(t=>status[t.key]===-1);
    if(retry.length)btn(root,'Исправить ошибки · '+retry.length,()=>run(retry,back,lessonIndex),true);
    else if(lessonIndex!=null){
     el(root,'p','Урок пройден. Попробуй ещё раз сказать вслух фразу из урока по памяти.');
     btn(root,lessonIndex<29?'Дальше · '+days[lessonIndex+1].title:'Английский для ИБ',lessonIndex<29?()=>goDay(lessonIndex+1):goIT,true);
    }
    btn(root,'Все уроки',goStart);return;
   }
   const {i,n,key}=list[pos],d=days[i],base=26+i*7;
   el(root,'small','Урок '+(i+1)+' · Задание '+(pos+1)+' / '+list.length);
   const prompt=el(root,'h2'),area=el(root,'div'),feedback=el(root,'div');
   feedback.setAttribute('aria-live','polite');
   let answer,reason,options;
   function check(value){
    const norm=s=>s.trim().toLowerCase().replace(/[.!?]+$/,'').replace(/’/g,"'").replace(/\s+/g,' ');
    const ok=norm(value)===norm(answer);
    if(!set(key,ok?1:-1)){feedback.textContent='Не удалось подтвердить сохранение. Ответ не зачтён.';return}
    feedback.replaceChildren();if(ok)correct++;area.replaceChildren();
    el(feedback,'h3',ok?'Верно!':'Правильный ответ — '+answer);
    if(!ok&&value)el(feedback,'p','Твой ответ — '+value);
    el(feedback,'p',reason);
    if(n===5)sound(feedback,'▶ Ещё раз',base+4+i%3);
    btn(feedback,pos===list.length-1?'Итоги':'Дальше',()=>{pos++;show()},true);
   }
   if(n<4){
    const [en,ru]=d.words[n];
    prompt.textContent=n%2?'Как по-английски «'+ru+'»?':'Что значит '+en+'?';
    answer=n%2?en:ru;reason=en+' — '+ru;options=d.words.map(w=>w[n%2?0:1]);
   }else if(n===4){
    const [q,a,b,c,r]=d.quiz;prompt.textContent=q;answer=a;options=[a,b,c];reason=r;
   }else if(n===5){
    const [en,ru]=d.phrases[i%3];
    prompt.textContent='Послушай и выбери перевод';
    sound(area,'▶ Слушать',base+4+i%3);sound(area,'Медленно',base+4+i%3,0.78);
    const hint=el(area,'details');el(hint,'summary','Без звука · показать текст');el(hint,'p',en);
    options=d.phrases.map(p=>p[1]);answer=ru;reason=en+' — '+ru;
   }else if(n===6){
    const [en,ru]=[...d.phrases].sort((a,b)=>b[0].split(' ').length-a[0].split(' ').length)[0];
    prompt.textContent='Собери фразу «'+ru+'»';
    answer=en;reason=en+' — '+ru;
    const line=el(area,'p','…'),pool=el(area,'div'),chosen=[];
    const render=()=>line.textContent=chosen.map(b=>b.textContent).join(' ')||'…';
    shuffle(en.replace(/[.!?]$/,'').split(' ')).forEach(w=>{
     const b=btn(pool,w,()=>{chosen.push(b);b.disabled=true;render()});
    });
    btn(area,'Отменить слово',()=>{if(chosen.length)chosen.pop().disabled=false;render()});
    btn(area,'Проверить',()=>check(chosen.length?line.textContent:''),true);
   }else{
    const [en,ru]=d.words[i%4];answer=en;reason=en+' — '+ru;
    prompt.textContent='Напиши по-английски «'+ru+'»';
    sound(area,'▶ Подсказка',base+i%4);
    const f=el(area,'input');f.autocomplete='off';f.spellcheck=false;f.autocapitalize='none';f.placeholder='Введи слово';
    f.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();check(f.value)}};
    btn(area,'Проверить',()=>check(f.value),true);btn(area,'Не помню',()=>check(''));
   }
   if(options){
    const box=el(area,'div');box.className='en-options';
    shuffle(options).forEach(o=>btn(box,o,()=>check(o)));
   }
  }
  show();
 }
 const sub25=location.hash.split('/')[1]||'',idx25=Number(sub25.match(/\d+$/)?.[0]);
 if(/^day\d+$/.test(sub25)&&days[idx25])day(idx25);
 else if(/^it\d+$/.test(sub25)&&englishData[idx25])lesson(idx25);
 else if(/^terms\d+$/.test(sub25)&&englishLab?.topics?.[idx25])vocab(all.filter(x=>x.i===englishData.length+idx25),goIT);
 else if(sub25==='it')home();
 else if(beginner)start();else home();
}
let scenarios;
function valid23(s){
 return Array.isArray(s)&&s.length===5&&s.every((x,i)=>Array.isArray(x)&&x.length===4&&x.slice(0,2).every(t=>typeof t==='string')&&x.slice(2).every(a=>Array.isArray(a)&&a.length===(i<2?6:3)&&a.every(t=>typeof t==='string'&&t)));
}
function studio(A,S,save,route){
 A.innerHTML='<section class="studio23 card"><div class="eyebrow"></div></section>';A.querySelector('.eyebrow').textContent='KERNVIK '+(window.KVRelease?.version||'')+' · Практикум';
 const box=A.firstChild,id=Number(route);let scores=S.meta.studio23||{};
 const add=(t,s,where=box)=>el(where,t,s);
 function link(h,t,where=box){const a=add('a',t,where);a.href='#'+h;a.className='btn';return a}
 function grid(){const d=add('div');d.className='grid23';return d}
 if(!scenarios||!Number.isInteger(id)||!scenarios[id]){
  add('h1','Интерактивные лаборатории');
  add('p','Работай в своём темпе. После каждого выполненного шага результат сохраняется. Все расчёты выполняются на устройстве.');
  if(!scenarios){add('p','Для пяти новых лабораторий обнови офлайн-копию с интернетом и заново открой академию.');link('ready','Обновить копию')}
  else{
   const total=scenarios.reduce((n,x,i)=>n+(scores[i]||0),0);
   add('h2','Практические задания · '+total+' / 21');
   const m=add('progress');m.max=21;m.value=total;
   const g=grid();
   scenarios.forEach(([name,desc,steps],i)=>{
    const a=link('studio/'+i,null,g);add('strong',name,a);add('span',desc,a);add('small',(scores[i]||0)+' / '+steps.length+' шагов',a)
   });
  }
  add('h2','Тренажёры ДГТУ');
  const more=grid();
  KVLabs.names.forEach((name,i)=>link('dstu/labs/'+i,name,more));
  link('soc','Виртуальный SOC',more);link('practice','Лабораторные курса ИБ',more);
  return;
 }
 const [name,desc,steps,hints]=scenarios[id];
 let step=Math.min(scores[id]||0,steps.length);
 function draw(){
  box.replaceChildren();link('studio','← Все лаборатории');link('skills','Дерево навыков');add('h1',name);
  if(step>=steps.length){
   add('h2','Готово · '+steps.length+' / '+steps.length);
   add('p','Прогресс сохранён. При повторном прохождении результат останется.');
   el(box,'button','Пройти заново',()=>{step=0;draw()});
   if(id<4)link('studio/'+(id+1),'Следующая лаборатория');
   return;
  }
  const task=add('div');task.className='task23';
  add('small','Шаг '+(step+1)+' из '+steps.length,task);add('h2',steps[step],task);
  const hint=add('details',null,task);add('summary','Подсказка',hint);add('p',hints[step],hint);
  const space=add('div'),result=add('div');result.setAttribute('role','status');
  function report(ok,text){
   result.replaceChildren();result.className=ok?'pass23':'warn23';add('p',text,result);
   if(ok){
    const previous24=scores[id];if(!commitSection(S,save,'studio23',draft=>{draft[id]=Math.max(draft[id]||0,step+1)})){add('p','Ответ верный, но сохранение не подтверждено. Шаг не зачтён.',result);return}scores=S.meta.studio23;
    space.querySelectorAll('input,button,select').forEach(e=>e.disabled=true);
    if(step+1>(previous24||0))add('strong','+10 XP · ',result);
    const next=el(result,'button',step+1===steps.length?'Завершить':'Следующий шаг',()=>{step++;draw();box.scrollIntoView()});next.className='primary';next.focus({preventScroll:true});
   }
  }
  function field(text,options,value){
   const label=add('label',text,space),e=add(options?'select':'input',null,label);
   if(options)options.forEach((o,i)=>add('option',o,e).value=i);
   e.value=value;e.autocomplete='off';e.spellcheck=false;e.autocapitalize='none';return e
  }
  function run(title,fn){const b=el(space,'button',title,fn);b.className='primary';return b}
  if(id<2){
   const win=id===1,home=win?'C:\\Users\\Student':'/home/student',folder=win?'\\Logs':'/logs';
   const lines=win?['08:00 INFO start','08:02 ERROR Spooler stopped','08:04 INFO retry']:['08:00 INFO start','08:02 WARN backup delayed','08:05 INFO retry'];
   const outputs=[home,win?'Logs   Documents   notes.txt':'logs   docs   notes.txt',home+folder,lines.join('\n'),lines[1],win?'Status   Name\nStopped  Spooler':'backup.service\nActive: active (running)'];
   add('p','Симулятор без доступа к устройству. Введи help для списка команд. Пример команды есть в подсказке.',space);
   const screen=add('pre',(win?'PS ':'')+home+(step>=3?folder:'')+(win?'>':' $'),space);
   if(step)screen.textContent=outputs[step-1]+'\n'+screen.textContent;
   const input=field('Команда',null,'');input.maxLength=180;
   const norm=x=>{x=x.trim().replace(/\s+/g,' ');return win?x.toLowerCase():x};
   function execute(){
    const x=norm(input.value);
    if(!x)return;
    const aliases=win?{pwd:0,ls:1,dir:1,'cd logs':2,'cat print.log':3,'type print.log':3,'select-string -pattern error -path print.log':4,'get-service -name spooler':5}:{'ls -l':1,'ls -la':1,'cd logs/':2,'cd ./logs':2,'grep "WARN" shift.log':4,'systemctl status backup.service':5};
    const index=Object.hasOwn(aliases,x)?aliases[x]:hints.findIndex(h=>norm(h)===x);
    const help=[...new Set(hints.map(h=>h.split(' ')[0]))].join(' · ');
    screen.textContent+=' '+input.value+'\n'+(x==='help'?help:index<0?'Команда вне сценария':index>=3&&index<=4&&step<3?'Сначала открой папку журнала':outputs[index]);
    if(index===step)report(true,['Текущий путь помогает понять, откуда будут открываться файлы.','Папка с журналами есть в списке.','Теперь файл журнала можно открыть по имени.','Сопоставь время и уровень сообщений.','В строке указано имя службы.',win?'Служба печати остановлена. Причину нужно проверить отдельно.':'Служба работает. Предупреждение о задержке не означает остановку.'][step]);
    else{screen.textContent+='\n'+(win?'> ':'$ ');input.value='';input.focus();report(false,x==='help'?'Добавь аргументы команды по заданию.':'Шаг пока не выполнен. Проверь имя команды, аргументы и текущий каталог.')}
    screen.scrollTop=screen.scrollHeight
   }
   input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();execute()}};
   run('Выполнить',execute);return
  }
  if(id===2){
   const diagram=add('div',null,space);diagram.className='net23';
   const links=['ПК','Сервер','Маршрутизатор'].map((s,i)=>{
    const b=el(diagram,'button',s,()=>{b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'))});
    b.setAttribute('aria-pressed',String(step>0&&(i<2||step>1)));return b
   });
   add('strong','Коммутатор',diagram);
   add('p','Нажми на узел, чтобы подключить или отключить кабель. Подсветка означает соединение.',space);
   const ip=field('IPv4 компьютера',null,step?'192.168.10.10':''),mask=field('Длина префикса',null,'24'),gw=field('Шлюз',null,step===2?'192.168.10.1':'');
   run('Проверить связь',()=>{
    const oct=ip.value.trim().split('.'),n=Number(oct[3]),max=step===2?30:254;
    const fail=links.slice(0,step?3:2).find(b=>b.getAttribute('aria-pressed')!=='true');
    if(fail)return report(false,'Нет соединения с коммутатором · '+fail.textContent);
    if(mask.value.trim()!==(step===2?'27':'24'))return report(false,'Проверь длину префикса по условию.');
    if(oct.length!==4||oct.slice(0,3).join('.')!=='192.168.10'||!/^\d{1,3}$/.test(oct[3])||String(n)!==oct[3]||n<2||n>max||n===20)return report(false,'Нужен свободный адрес в диапазоне 192.168.10.2–'+max+', кроме адреса сервера .20.');
    if((step||gw.value.trim())&&gw.value.trim()!=='192.168.10.1')return report(false,'Сервер доступен, но для другой сети нужен адрес локального маршрутизатора.');
    report(true,step?'ПК → коммутатор → шлюз → удалённый узел. Сервер доступен напрямую через коммутатор.':'ПК → коммутатор → сервер. Внутри одной подсети шлюз не требуется.');
   });return
  }
  if(id===3){
   const parts=[
    ['Процессор',['AM4 · без графики',8000,65],['AM4 · с графикой',11000,65],['AM5 · с графикой',18000,90]],
    ['Материнская плата',['AM4 · DDR4',7000,40],['AM5 · DDR5',14000,50]],
    ['Память',['16 ГБ DDR4',4000,5],['32 ГБ DDR4',7000,10],['32 ГБ DDR5',10000,10]],
    ['Накопитель',['Нет',0,0],['SSD 512 ГБ',4000,10],['SSD 1 ТБ',6500,10]],
    ['Видеокарта',['Нет',0,0],['Дискретная',22000,180]],
    ['Блок питания',['300 Вт',3000,0],['500 Вт',5000,0],['700 Вт',8500,0]]];
   add('p','Условные цены и нагрузки. Заложи запас 25% от суммарной мощности.',space);
   const selects=parts.map(([title,...opts])=>field(title,opts.map(o=>o[0]+' · '+o[1]+' ₽ · '+o[2]+' Вт'),0));
   const summary=add('p',null,space);
   function calc(test){
    const idx=selects.map(e=>+e.value),[cpu,board,ram,ssd,gpu,psu]=idx;
    const sum=k=>idx.reduce((a,j,i)=>a+parts[i][1+j][k],0),price=sum(1),power=sum(2),need=Math.ceil(power*1.25);
    summary.textContent=price+' ₽ · нагрузка '+power+' Вт · нужно от '+need+' Вт';
    if(!test)return;
    const problems=[];
    if((cpu===2)!==(board===1))problems.push('Сокет процессора и платы не совпадает');
    if((ram===2)!==(board===1))problems.push('Проверь поколение DDR');
    if(step&&ram===0)problems.push('Нужно 32 ГБ');
    if(!ssd)problems.push('Добавь SSD');
    if(!gpu&&!cpu)problems.push('Нет источника видеосигнала');
    if(gpu!==Number(step>0))problems.push('Проверь требование к дискретной графике');
    if(step&&board!==Number(step===1))problems.push('Проверь требуемую платформу');
    if([300,500,700][psu]<need)problems.push('Недостаточно запаса питания');
    if(price>[35000,85000,60000][step])problems.push('Бюджет превышен');
    report(!problems.length,problems.join('. ')||'Комплект совместим по условиям задачи. Цена и запас мощности в пределах требований.');
   }
   selects.forEach(e=>e.onchange=()=>calc(false));calc(false);run('Проверить сборку',()=>calc(true));return
  }
  const rows=[['09:00','anna','10.0.0.7','FAIL'],['09:01','max','10.0.0.8','OK'],['09:02','anna','10.0.0.7','FAIL'],['09:03','anna','10.0.0.7','OK'],['09:05','anna','10.0.0.9','OK'],['09:06','max','10.0.0.7','FAIL']];
  const filters=['Пользователь','Источник','Результат'].map((t,i)=>field(t,['Все',...new Set(rows.map(r=>r[i+1]))],0));
  const table=add('div',null,space);
  function show(){
   const visible=rows.filter(r=>filters.every((e,i)=>e.value==='0'||e.selectedOptions[0].textContent===r[i+1]));
   table.replaceChildren();visible.forEach(r=>add('code',r.join('  '),table));add('p','Найдено · '+visible.length,table);return visible.map(r=>rows.indexOf(r)).join(',')
  }
  filters.forEach(e=>e.onchange=show);show();
  const conclusion=step===2?field('Вывод',['Выбери вывод','Взлом подтверждён','Уточнить у пользователя и сверить устройство','Можно игнорировать'],0):null;
  run('Проверить выбор',()=>{
   const ok=show()===['0,2','0,2,3,5','3'][step]&&(!conclusion||conclusion.value==='2');
   report(ok,ok?['Два отказа с одного адреса за две минуты.','На том же адресе есть событие другого пользователя.','Верно. Нужны дополнительные данные об устройстве и владельце.'][step]:'Проверь фильтры и условия задания. FAIL — отказ, OK — успешный вход.')
  })
 }
 draw()
}

let sysCourse=null;
// Limited comparison only; never parse or execute arbitrary commands.
// Preserve case-sensitive Unix names, quoted literals and escaped characters.
function saAnswerMatches(raw,answers){
 if(typeof raw!=='string'||raw.length>500||!Array.isArray(answers))return false;
 function mode(a){
  if(/^SELECT(?:\s|$)/i.test(a))return 'sql';
  if(/^(?:[A-Za-z]+-[A-Za-z]+|(?:gpresult|ipconfig|nslookup|w32tm|repadmin|eventvwr(?:\.msc)?|diskmgmt\.msc|tnc)(?:\s|$))\b/i.test(a))return 'win';
  if(/^(?:grep|find|ip|ss|df|lsblk|sudo|systemctl|journalctl|docker|git|echo|printf|cat|diff|crontab|curl|ssh|pwd|nginx|apt|id)(?:\s|$)/.test(a)||a==='$#')return 'unix';
  return 'text';
 }
 function tokens(value,m){
  const s=value.trim(),out=[];let word='',quote='';
  const push=()=>{if(word){out.push(word);word=''}};
  for(let i=0;i<s.length;i++){
   const c=s[i];
   if(c==='\n'||c==='\r')return null;
   if((m==='unix'&&c==='\\'&&quote!=="'")||(m==='win'&&c==='`'&&quote!=="'")){
    if(i===s.length-1)return null;word+=c+s[++i];continue;
   }
   if(quote){word+=c;if(c===quote){if((m==='sql'||m==='win')&&s[i+1]===quote){word+=s[++i]}else quote=''}continue}
   if(c==='"'||c==="'"){quote=c;word+=c;continue}
   if(c===' '||c==='\t'){push();continue}
   if(c===';'||c==='|'&&m!=='sql'||c==='='&&m==='sql'||c===','&&m==='win'){push();out.push(c);continue}
   word+=m==='unix'?c:c.toLowerCase();
  }
  if(quote)return null;push();if(out.at(-1)===';')out.pop();return out;
 }
 const normalizeText=s=>s.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
 return answers.some(a=>{if(typeof a!=='string')return false;const m=mode(a);if(m==='text')return normalizeText(raw)===normalizeText(a);const x=tokens(raw,m),y=tokens(a,m);return x!==null&&y!==null&&x.length===y.length&&x.every((v,i)=>v===y[i])});
}
function sysValid(b){
 const str=x=>typeof x==='string'&&x.trim().length>0,arr=(x,n)=>Array.isArray(x)&&x.length===n&&x.every(str);
 return b?.revision===1&&Array.isArray(b.modules)&&b.modules.length===9&&b.modules.every(m=>arr(m,2))&&Array.isArray(b.lessons)&&b.lessons.length===36&&b.lessons.every(l=>str(l.title)&&str(l.goal)&&arr(l.theory,3)&&Array.isArray(l.practice)&&l.practice.length===3&&str(l.practice[0])&&Array.isArray(l.practice[1])&&l.practice[1].length>0&&l.practice[1].every(str)&&str(l.practice[2])&&Array.isArray(l.quiz)&&l.quiz.length===3&&l.quiz.every(q=>arr(q,5)&&new Set(q.slice(1,4)).size===3)&&arr(l.independent,2));
}
const saKeys=['read','practice','q0','q1','q2'];
function sysStats(S){
 const marks=i=>S.meta?.sysadmin?.[i]||{},done=i=>saKeys.every(k=>marks(i)[k]===true);
 const count=Array.from({length:36},(_,i)=>i).filter(done).length;
 const next=Array.from({length:36},(_,i)=>i).find(i=>!done(i));
 return {ready:!!sysCourse,total:36,done:count,next:next??0,marks,complete:done};
}
function sysadmin(A,S,save,id){
 A.replaceChildren();const root=el(A,'div');root.className='sa-page';
 const link=(host,label,path,primary=false)=>{const a=el(host,'a',label);a.href='#'+path;a.className='btn'+(primary?' primary':'');return a};
 const header=(title,desc,back)=>{const h=el(root,'section');h.className='card sa-header';if(back)link(h,'← '+back[0],back[1]);el(h,'h1',title);el(h,'p',desc);return h};
 const note=(host,text)=>el(host,'p',text).className='muted';
 const section=(host,title)=>{const c=el(host,'section');c.className='card sa-section';el(c,'h2',title);return c};
 const stats=sysStats(S);
 if(!stats.ready){const h=header('Системное администрирование','Новый курс не входит в эту старую офлайн-копию. Старые материалы и прогресс сохранены.');link(h,'Обновить офлайн-копию','ready',true);link(h,'Все направления','home');return}
 const {modules,lessons}=sysCourse;
 const moduleDone=m=>lessons.slice(m*4,m*4+4).filter((_,j)=>stats.complete(m*4+j)).length;
 const metric=(host,a,b)=>{const d=el(host,'div');d.className='sa-metric';el(d,'strong',String(a));el(d,'small',b)};
 const meter=(host,value,max,label)=>{const p=el(host,'progress');p.value=value;p.max=max;p.setAttribute('aria-label',label);return p};
 const mark=(i,k)=>commitSection(S,save,'sysadmin',d=>{d[i]??={};d[i][k]=true});
 const lessonList=(host,m)=>{for(let j=0;j<4;j++){const i=m*4+j,d=el(host,'a');d.className='sa-lesson-link';d.href='#sysadmin/lesson-'+i;const name=el(d,'div');el(name,'small','Урок '+(i+1));el(name,'strong',lessons[i].title);el(d,'span',stats.complete(i)?'Пройден':saKeys.filter(k=>stats.marks(i)[k]).length+'/5')}};
 if(!id){const h=header('Системное администрирование с нуля','От первого компьютера до инфраструктурной поддержки. Изучи основы, реши задания, потренируй диагностику и подготовь домашнюю лабораторию.',['Все направления','home']);const row=el(h,'div');row.className='sa-metrics';metric(row,stats.done+' / 36','Уроков пройдено');metric(row,'9','Модулей');metric(row,'108','Контрольных вопросов');meter(h,stats.done,36,'Прогресс курса');const actions=el(h,'div');actions.className='actions';link(actions,stats.done===36?'Повторить курс':stats.done?'Продолжить':'Начать обучение','sysadmin/lesson-'+stats.next,true);link(actions,'Проверить офлайн','ready');note(h,'В каждом уроке: теория, разобранный пример, симулятор, самостоятельная практика и проверка знаний. Реальные команды выполняй только в учебной ВМ на своем ПК.');const grid=el(root,'div');grid.className='sa-module-grid';modules.forEach(([name,desc],m)=>{const c=el(grid,'a');c.className='card sa-module';c.href='#sysadmin/module-'+m;el(c,'small','Модуль '+(m+1)+' · '+moduleDone(m)+'/4');el(c,'h2',name);el(c,'p',desc);meter(c,moduleDone(m),4,name);el(c,'span','Открыть модуль →')});return}
 const match=/^(module|lesson)-(\d+)$/.exec(id);
 if(!match){header('Раздел не найден','Вернись к списку уроков.',['Сисадминство','sysadmin']);return}
 const i=+match[2];if(match[1]==='module'&&i<modules.length){const h=header(modules[i][0],modules[i][1],['Сисадминство','sysadmin']);meter(h,moduleDone(i),4,'Прогресс модуля');const c=section(root,'Уроки модуля');lessonList(c,i);return}
 if(match[1]!=='lesson'||i>=lessons.length){header('Урок не найден','Вернись к списку уроков.',['Сисадминство','sysadmin']);return}
 const l=lessons[i],m=Math.floor(i/4),h=header(l.title,l.goal,['Модуль '+(m+1),'sysadmin/module-'+m]);
 const trail=el(h,'p');trail.className='muted';const p=meter(h,0,5,'Прогресс урока');
 const controls=el(h,'div');controls.className='actions';if(i>0)link(controls,'← Предыдущий','sysadmin/lesson-'+(i-1));if(i<35)link(controls,'Следующий →','sysadmin/lesson-'+(i+1));
 const reading=section(root,'Теория');reading.classList.add('sa-reading');l.theory.slice(0,2).forEach(t=>el(reading,'p',t));el(reading,'h3','Разбор на примере');el(reading,'p',l.theory[2]);
 const read=el(reading,'button','',()=>record('read'));read.className='primary';
 const lab=section(root,'Интерактивная практика');note(lab,'Симуляция: команда не выполняется на реальном устройстве.');el(lab,'p',l.practice[0]);
 const form=el(lab,'form');const field=el(form,'input');field.type='text';field.placeholder='Введи команду или ответ';field.setAttribute('aria-label','Ответ на практическое задание');field.autocomplete='off';field.autocapitalize='none';field.spellcheck=false;field.maxLength=500;
 const submit=el(form,'button','Проверить');submit.type='submit';submit.className='primary';const output=el(lab,'p','');output.setAttribute('role','status');
 form.onsubmit=e=>{e.preventDefault();const ok=saAnswerMatches(field.value,l.practice[1]);output.textContent=ok?l.practice[2]:'Не совпало с ожидаемым ответом. Проверь синтаксис и условия задания.';output.className=ok?'sa-correct':'sa-wrong';if(ok&&!record('practice'))output.textContent+=' · Ответ не зачтён: сохранение не подтверждено.'};
 const answer=el(lab,'details');el(answer,'summary','Показать пример ответа');el(answer,'code',l.practice[1][0]);el(answer,'p',l.practice[2]);
 const solo=section(root,'Самостоятельная практика');el(solo,'p',l.independent[0]);const hint=el(solo,'details');el(hint,'summary','Сверить решение');el(hint,'p',l.independent[1]);
 const quiz=section(root,'Проверка знаний');note(quiz,'Ответь на все три вопроса. Можно повторять без штрафа.');const labels=[];
 l.quiz.forEach(([q,a,b,c,ex],j)=>{const box=el(quiz,'div');box.className='sa-question';el(box,'h3',(j+1)+'. '+q);const label=el(box,'small');labels.push(label);const opts=[a,b,c],offset=(i+j)%3;const row=el(box,'div');row.className='sa-answers';const f=el(box,'p');f.setAttribute('role','status');for(let k=0;k<3;k++){const v=opts[(k+offset)%3];el(row,'button',v,()=>{Array.from(row.children).forEach(b=>b.removeAttribute('aria-pressed'));eventless(v);});function eventless(choice){const button=Array.from(row.children).find(b=>b.textContent===choice);button?.setAttribute('aria-pressed','true');f.textContent=(choice===a?'Верно. ':'Не совсем. ')+ex;f.className=choice===a?'sa-correct':'sa-wrong';if(choice===a&&!record('q'+j))f.textContent+=' · Сохранение не подтверждено.'}}});
 const foot=section(root,'Продолжить обучение');const completion=el(foot,'p');link(foot,i===35?'К списку модулей':'Следующий урок →',i===35?'sysadmin':'sysadmin/lesson-'+(i+1),true);link(foot,'Все модули','sysadmin');
 function redraw(){const n=saKeys.filter(k=>stats.marks(i)[k]===true).length;p.value=n;trail.textContent='Урок '+(i+1)+' из 36 · '+n+'/5';read.textContent=stats.marks(i).read?'✓ Теория изучена':'Отметить теорию изученной';labels.forEach((v,j)=>v.textContent=stats.marks(i)['q'+j]?'✓ Ответ зачтён':'');completion.textContent=n===5?(window.KVProgress?.writable?.()===false?'Урок завершён, но сохранение не подтверждено.':'✓ Урок завершён. Прогресс сохранён.'):'Для завершения отметь теорию, выполни симуляцию и ответь на три вопроса.'}
 function record(key){const ok=mark(i,key);redraw();if(!ok)trail.textContent+=' · Сохранение не подтверждено.';return ok}
 redraw();
}

/* Academy 3.0 adds material without changing the 2.6 lesson keys. */
let course30=null,books30=null,saReading53=null;
function sysValid30(b,old){
 const str=x=>typeof x==='string'&&x.trim().length>0,arr=(x,n)=>Array.isArray(x)&&x.length===n&&x.every(str);
 const task=x=>Array.isArray(x)&&x.length===3&&str(x[0])&&Array.isArray(x[1])&&x[1].length>0&&x[1].every(str)&&str(x[2]);
 if(!sysValid(old)||b?.revision!==2||!Array.isArray(b.lessons)||b.lessons.length!==130||!Array.isArray(b.modules)||b.modules.length!==12||!Array.isArray(b.labs)||b.labs.length!==12)return false;
 const counts=[8,15,18,12,15,8,10,8,10,10,10,6];
 if(!b.modules.every((m,i)=>Array.isArray(m)&&m.length===3&&str(m[0])&&str(m[1])&&Array.isArray(m[2])&&m[2].length===counts[i]&&m[2].every(n=>Number.isInteger(n)&&n>=0&&n<130)))return false;
 if(new Set(b.modules.flatMap(m=>m[2])).size!==130)return false;
 return b.lessons.every((l,i)=>l&&str(l.title)&&str(l.intro)&&(i>=36||l.title===old.lessons[i].title)&&Array.isArray(l.terms)&&l.terms.length===5&&l.terms.every(t=>arr(t,2))&&new Set(l.terms.map(t=>t[0])).size===5&&new Set(l.terms.map(t=>t[1])).size===5&&task(l.practice)&&arr(l.independent,2)&&arr(l.error,2)&&Array.isArray(l.refs)&&l.refs.every(r=>typeof r==='string'&&/^(d(?:[0-9]|[1-6][0-9]|7[0-4])|i(?:[1-9]|[12][0-9]|3[0-8]))$/.test(r)))&&b.labs.every(l=>str(l.title)&&str(l.case)&&str(l.home)&&arr(l.guide,6)&&Array.isArray(l.steps)&&l.steps.length===4&&l.steps.every(task));
}
function saQuestions(l,i){
 const t=l.terms,qs=[];
 for(let j=0;j<5;j++){const [term,def]=t[j],other=t[(j+1)%5],other2=t[(j+2)%5];qs.push(['Что означает «'+term+'»?',def,[other[1],other2[1]],term+' — '+def+'.']);}
 for(let j=0;j<5;j++){const [term,def]=t[j],other=t[(j+2)%5],other2=t[(j+3)%5];qs.push(['Какое понятие соответствует: '+def+'?',term,[other[0],other2[0]],term+' — '+def+'.']);}
 for(let j=0;j<5;j++){const [term,def]=t[j],yes=(i+j)%2===0,other=t[(j+1)%5][1];qs.push(['Верно ли: '+term+' — '+(yes?def:other)+'?',yes?'Верно':'Неверно',[yes?'Неверно':'Верно'],'Правильная связь: '+term+' — '+def+'.']);}
 return qs
}
function sysStats30(S){
 if(!course30)return {...sysStats(S),modules:9,expanded:false};
 const order=course30.modules.flatMap(m=>m[2]),marks=i=>S.meta?.sysadmin?.[i]||{},qkeys=i=>Array.from({length:i<36?3:15},(_,j)=>'q'+j),keys=i=>['read','practice',...qkeys(i)],complete=i=>keys(i).every(k=>marks(i)[k]===true),review=i=>Array.from({length:15},(_,j)=>'r'+j).filter(k=>marks(i)[i<36?k:'q'+k.slice(1)]===true).length;
 return {ready:true,total:130,modules:12,expanded:true,order,marks,keys,complete,review,done:order.filter(complete).length,next:order.find(i=>!complete(i))??order[0],labs:course30.labs.filter((l,i)=>l.steps.every((_,j)=>S.meta?.sysLab30?.[i]?.[j]===true)).length};
}
function sysadmin30(A,S,save,id){
 if(!course30){sysadmin(A,S,save,id);if(sysCourse){const a=el(A,'p','Для курса сисадминства (редакция 3.0) обнови зашифрованную офлайн-копию при подключении к сети. Старые уроки доступны.');a.className='card';linkLegacy(a)}return}
 if(/^module-\d+$/.test(id||'')){sysadmin(A,S,save,id);return}
 const {modules,lessons,labs}=course30,stats=sysStats30(S);A.replaceChildren();const root=el(A,'div');root.className='sa-page sa30';
 function link(host,label,path,primary=false){const a=el(host,'a',label);a.href='#'+path;a.className='btn'+(primary?' primary':'');return a}
 function section(host,title,klass=''){const c=el(host,'section');c.className='card sa-section '+klass;if(title)el(c,'h2',title);return c}
 function header(title,desc,back){const c=el(root,'section');c.className='card sa-header';if(back)link(c,'← '+back[0],back[1]);el(c,'h1',title);el(c,'p',desc);return c}
 function note(host,t){el(host,'p',t).className='muted'}
 function meter(host,v,max,label){const p=el(host,'progress');p.value=v;p.max=max;p.setAttribute('aria-label',label);return p}
 function write(i,k){return commitSection(S,save,'sysadmin',d=>{d[i]??={};d[i][k]=true})}
 function writeLab(i,j){return commitSection(S,save,'sysLab30',d=>{d[i]??={};d[i][j]=true})}
 function moduleCount(m){return modules[m][2].filter(stats.complete).length}
 const labCount=m=>labs[m].steps.filter((_,j)=>S.meta?.sysLab30?.[m]?.[j]===true).length;
 const linkLab=(host,m)=>link(host,'Лаборатория · '+labCount(m)+'/4','sysadmin/lab-'+m,true);
 function metrics(host,values){const row=el(host,'div');row.className='sa-metrics';values.forEach(([n,t])=>{const d=el(row,'div');d.className='sa-metric';el(d,'strong',String(n));el(d,'small',t)})}
 function guide(host,m){const d=el(host,'details');d.className='sa-guide';el(d,'summary','Руководство по домашней лаборатории');labs[m].guide.forEach((g,j)=>{el(d,'h3','Шаг '+(j+1));el(d,'p',g)});}
 function modulesGrid(){const grid=el(root,'div');grid.className='sa-module-grid';modules.forEach(([name,desc,ids],m)=>{const a=el(grid,'a');a.className='card sa-module';a.href='#sysadmin/track-'+m;el(a,'small','Модуль '+(m+1)+' · '+moduleCount(m)+'/'+ids.length);el(a,'h2',name);el(a,'p',desc);meter(a,moduleCount(m),ids.length,name);el(a,'span','Открыть модуль →')})}
 function labsGrid(){const grid=el(root,'div');grid.className='sa-module-grid';labs.forEach((l,m)=>{const a=el(grid,'a');a.className='card sa-module';a.href='#sysadmin/lab-'+m;el(a,'small',labCount(m)+'/4 шагов');el(a,'h2',l.title);el(a,'p',modules[m][0]);meter(a,labCount(m),4,l.title);el(a,'span','В лабораторию →')})}
 if(!id||id==='map'){
  if(!id)KV36.admin(root,S,stats,modules,lessons,labs);
  else link(root,'← Системное администрирование','sysadmin');
  el(root,'h2','Карта курса · '+modules.length+' модулей');modulesGrid();return
 }
 if(id==='labs'){const h=header('Практикум системного администратора','12 сценариев · 48 пошаговых заданий. Тренируйся на вымышленных узлах без интернета.',['Курс','sysadmin']);metrics(h,[[stats.labs+' / 12','Пройдено'],['48','Шагов'],['12','Домашних руководств']]);labsGrid();return}
  if(id==='drills'){header('Расчетные тренажёры','Новые задачи генерируются на устройстве. Все вычисления выполняются локально.',['Курс','sysadmin']);const c=section(root,'Тренируй навыки');link(c,'IPv4 · подсети','sysadmin/subnets',true);link(c,'Linux · права доступа','sysadmin/permissions',true);return}
 if(id==='subnets'||id==='permissions'){
  const subnet=id==='subnets',h=header(subnet?'IPv4: расчет подсетей':'Linux: числовые права',subnet?'Рассчитай сеть, broadcast и число обычных доступных хостов. Используются /24–/30 без особых /31 и /32.':'Переводи символы r, w, x в числа 4, 2, 1 и складывай по трём группам.',['Тренажёры','sysadmin/drills']),c=section(root,'Задание');
  let score=0,attempt=0,challenge;
  const random=(min,max)=>min+Math.floor(Math.random()*(max-min+1));
  function ipv4(a,b,c,d){return [a,b,c,d].join('.')}
  function perm(n){return (n&4?'r':'-')+(n&2?'w':'-')+(n&1?'x':'-')}
  function generate(){if(subnet){const c=random(0,254),prefix=random(24,30),d=random(0,255),size=2**(32-prefix),start=Math.floor(d/size)*size;return {label:ipv4(192,168,c,d)+'/'+prefix,fields:[['Адрес сети',ipv4(192,168,c,start)],['Broadcast',ipv4(192,168,c,start+size-1)],['Обычных хостов',String(size-2)]],why:'Размер блока '+size+'. Адрес сети — начало блока '+start+', broadcast — '+(start+size-1)+', хостов '+(size-2)+'.'}}const values=[random(0,7),random(0,7),random(0,7)];return {label:values.map(perm).join(''),fields:[['Числовой режим',values.join('')]],why:'Владелец: '+perm(values[0])+' = '+values[0]+', группа: '+perm(values[1])+' = '+values[1]+', остальные: '+perm(values[2])+' = '+values[2]+'.'}}
  const draw=()=>{challenge=generate();c.replaceChildren();el(c,'small','Верно с первой попытки: '+score+' из '+attempt);el(c,'h2',challenge.label);const form=el(c,'form');const fields=challenge.fields.map(([label])=>{const box=el(form,'label',label);box.className='sa-drill-field';const f=el(box,'input');f.autocomplete='off';f.inputMode=subnet?'text':'numeric';f.required=true;f.maxLength=20;return f});const submit=el(form,'button','Проверить');submit.className='primary';submit.type='submit';const out=el(c,'p','');out.setAttribute('role','status');let graded=false;form.onsubmit=e=>{e.preventDefault();const ok=fields.every((f,k)=>f.value.trim()===challenge.fields[k][1]);if(!graded){attempt++;if(ok){score++;if(!commitSection(S,save,'sysDrills30',d=>{d[id]=Math.min(100000,(d[id]||0)+1)}))out.dataset.unsaved='true'}graded=true}out.className=ok?'sa-correct':'sa-wrong';out.textContent=(ok?'Верно. ':'Проверь решение. ')+challenge.why+(out.dataset.unsaved?' · Запись общего результата не подтверждена.':'')};const row=el(c,'div');row.className='actions';el(row,'button','Следующее задание →',draw);note(c,'Верных с первой попытки за всё время: '+(S.meta.sysDrills30?.[id]||0));};draw();return
 }

 const match=/^(track|lesson|lab)-(\d+)$/.exec(id||'');
 if(!match){header('Раздел не найден','Вернись в курс.',['Курс','sysadmin']);return}
 const i=+match[2];
 if(match[1]==='track'&&i<modules.length){const [name,desc,ids]=modules[i];const h=header(name,desc,['Курс','sysadmin']);meter(h,moduleCount(i),ids.length,'Прогресс модуля');linkLab(h,i);const c=section(root,'Уроки модуля');ids.forEach(n=>{const a=el(c,'a');a.className='sa-lesson-link';a.href='#sysadmin/lesson-'+n;const d=el(a,'div');el(d,'small','Урок '+(stats.order.indexOf(n)+1));el(d,'strong',lessons[n].title);el(a,'span',stats.complete(n)?'Пройден':stats.keys(n).filter(k=>stats.marks(n)[k]).length+'/'+stats.keys(n).length)});const g=section(root,'Практика модуля');el(g,'p',labs[i].case);linkLab(g,i);guide(g,i);return}
 function practice(host,task,onPass,done){const [q,answers,feedback]=task;el(host,'p',q);const form=el(host,'form');const f=el(form,'input');f.type='text';f.autocomplete='off';f.autocapitalize='none';f.spellcheck=false;f.maxLength=500;f.placeholder='Введи ответ или команду';f.setAttribute('aria-label','Ответ: '+q);const submit=el(form,'button','Проверить');submit.type='submit';submit.className='primary';const out=el(host,'p',done?'✓ Задание ранее зачтено':'');out.setAttribute('role','status');form.onsubmit=e=>{e.preventDefault();const ok=saAnswerMatches(f.value,answers);out.textContent=ok?feedback:'Не совпало с ожидаемым ответом. Проверь условие и синтаксис.';out.className=ok?'sa-correct':'sa-wrong';if(ok&&onPass()===false)out.textContent+=' · Ответ не зачтён: сохранение не подтверждено.'};const d=el(host,'details');el(d,'summary','Подсказка и решение');el(d,'code',answers[0]);el(d,'p',feedback);return out}
 if(match[1]==='lab'&&i<labs.length){const l=labs[i],h=header(l.title,l.case,['Практикум','sysadmin/labs']);note(h,'Учебный симулятор: ввод не запускает команды и не меняет устройство.');const p=meter(h,labCount(i),4,'Шаги лаборатории'),status=el(h,'p');const zone=section(root,'Сценарий');let j=l.steps.findIndex((_,k)=>S.meta?.sysLab30?.[i]?.[k]!==true);if(j<0)j=0;function draw(){zone.replaceChildren();el(zone,'h2','Шаг '+(j+1)+' из 4');practice(zone,l.steps[j],()=>{const ok=writeLab(i,j);refresh();return ok},S.meta?.sysLab30?.[i]?.[j]);const nav=el(zone,'div');nav.className='actions';if(j>0)el(nav,'button','← Назад',()=>{j--;draw()});if(j<3)el(nav,'button','Следующий шаг →',()=>{if(S.meta?.sysLab30?.[i]?.[j]!==true){alert('Сначала выполни текущий шаг.');return}j++;draw()}).className='primary';else link(nav,'К лабораториям','sysadmin/labs');refresh()}function refresh(){const n=labCount(i);p.value=n;status.textContent=n===4?'✓ Лаборатория завершена':n+' из 4 шагов зачтено';}draw();const g=section(root,'Отработай дома на ПК');el(g,'p',l.home);guide(g,i);return}
 if(match[1]!=='lesson'||i>=lessons.length){header('Урок не найден','Вернись к курсу.',['Курс','sysadmin']);return}
 const l=lessons[i],old=i<36?sysCourse.lessons[i]:null,m=modules.findIndex(x=>x[2].includes(i)),order=stats.order.indexOf(i),keys=stats.keys(i),h=header(l.title,modules[m][0],['Модуль '+(m+1),'sysadmin/track-'+m]);const p=meter(h,0,keys.length,'Прогресс урока'),status=el(h,'p');const actions=el(h,'div');actions.className='actions';if(order>0)link(actions,'← Предыдущий','sysadmin/lesson-'+stats.order[order-1]);if(order<129)link(actions,'Следующий →','sysadmin/lesson-'+stats.order[order+1]);linkLab(actions,m);
 const lean=typeof window.KV45?.show==='function'&&window.KV45?.hasReading53?.(saReading53,'s',i)===true,reading=section(root,lean?'Основное':'Теория','sa-reading');
 // The expanded guide is inserted after this section's H2 by KV45.show.
 // Retain every original explanation in a native disclosure; older/offline
 // copies without a validated guide for this lesson use unchanged full reading.
 if(old)el(reading,'p',old.goal);
 const summary=lean?el(reading,'details'):reading;
 if(lean){summary.className='sa-source';el(summary,'summary','Подробно')}
 if(old){
  if(lean)el(summary,'h3','Первоначальная теория');
  old.theory.slice(0,2).forEach(t=>el(summary,'p',t));
  el(summary,'h3','Разбор на примере');el(summary,'p',old.theory[2]);
  el(summary,'h3',lean?'Краткая теория и словарь':'Дополнение 3.0');
 }
 el(summary,'p',l.intro);
 const table=el(summary,'dl');table.className='sa-terms';for(const [term,def] of l.terms){el(table,'dt',term);el(table,'dd',def)}
 el(summary,'h3','Типичная ошибка');el(summary,'p',l.error[0]+'. '+l.error[1]);
 let refs;
 for(const ref of l.refs){
  const type=ref[0],n=+ref.slice(1),source=type==='d'?books30?.[n]:window.COURSE?.lessons?.find(x=>x.id===n);if(!source)continue;
  if(lean){
   if(!refs){refs=el(reading,'details');refs.className='sa-source';el(refs,'summary','Связанные справочные главы');el(refs,'p','Открывай по необходимости. Теория доступна в соответствующем разделе офлайн при наличии сохраненной копии.')}
   link(refs,source.title,type==='d'?'dstu/read/'+n+'/0':'lesson/'+n);
  }else{
   const d=el(reading,'details');d.className='sa-source';el(d,'summary','Подробная теория · '+source.title);
   for(const s of source.sections||[]){const title=Array.isArray(s)?s[0]:s.title,body=Array.isArray(s)?s[1]:String(s.text||'').split('\n\n');el(d,'h3',title);for(const t of Array.isArray(body)?body:[body])el(d,'p',t)}
  }
 }
 const read=el(reading,'button','Отметить теорию изученной',()=>{const ok=write(i,'read');redraw();if(!ok)status.textContent+=' · Сохранение не подтверждено.'});read.className='primary';
 const lab=section(root,'Практика с проверкой');note(lab,'Симуляция: команда не запускается в настоящей ОС.');if(old){el(lab,'h3','Базовое задание');practice(lab,old.practice,()=>{const ok=write(i,'practice');redraw();return ok},stats.marks(i).practice);el(lab,'h3','Дополнительная задача');practice(lab,l.practice,()=>{const ok=write(i,'practice30');redraw();return ok},stats.marks(i).practice30)}else practice(lab,l.practice,()=>{const ok=write(i,'practice');redraw();return ok},stats.marks(i).practice);
 if(window.KVPractice56?.challenges?.('s'+i)?.length){
  const scenario=el(lab,'button','Рабочая ситуация без подсказки',()=>{
   const panel=A.querySelector('.mastery54-lesson');if(!panel)return;
   panel.scrollIntoView?.({block:'start'});const start=Array.from(panel.querySelectorAll('.mastery54-diagnostic button')).find(b=>b.textContent==='Начать самопроверку');start?.click();
  });scenario.className='btn';note(lab,'Самопроверка с новыми учебными ситуациями: не меняет исторический зачёт урока.');
 }
 const solo=section(root,'Самостоятельная практика');function exercise(x){el(solo,'p',x[0]);const hint=el(solo,'details');el(hint,'summary','Сверить решение');el(hint,'p',x[1])}if(old)exercise(old.independent);exercise(l.independent);linkLab(solo,m);guide(solo,m);
 const cards=section(root,'Карточки · 10');note(cards,'Сначала вспомни самостоятельно, затем открой ответ. Вторая половина проверяет те же понятия в обратном направлении.');const cardZone=el(cards,'div');let ci=0;
 function drawCard(){cardZone.replaceChildren();const t=l.terms[ci%5],reverse=ci>=5;el(cardZone,'small','Карточка '+(ci+1)+'/10 · освоено '+Array.from({length:10},(_,k)=>stats.marks(i)['c'+k]===true).filter(Boolean).length);const c=el(cardZone,'div');c.className='sa-flash';el(c,'h3',reverse?t[1]:t[0]);let shown=false;const answer=el(c,'p');answer.hidden=true;const flip=el(c,'button','Показать ответ',()=>{shown=true;answer.textContent=reverse?t[0]:t[1];answer.hidden=false;flip.hidden=true;know.disabled=false});const row=el(c,'div');row.className='actions';if(ci>0)el(row,'button','← Назад',()=>{ci--;drawCard()});el(row,'button','Повторить позже',()=>{ci=(ci+1)%10;drawCard()});const know=el(row,'button','Знаю →',()=>{if(!shown)return;if(!write(i,'c'+ci)){answer.textContent=(reverse?t[0]:t[1])+' · Сохранение не подтверждено.';return}ci=(ci+1)%10;drawCard()});know.className='primary';know.disabled=true}drawCard();
 function quiz(host,qs,prefix){const zone=el(host,'div');let qi=qs.findIndex((_,j)=>!stats.marks(i)[prefix+j]);if(qi<0)qi=0;function draw(){zone.replaceChildren();const [question,right,wrong,ex]=qs[qi];const done=qs.filter((_,j)=>stats.marks(i)[prefix+j]===true).length;el(zone,'small','Вопрос '+(qi+1)+'/'+qs.length+' · зачтено '+done+'/'+qs.length);meter(zone,done,qs.length,'Проверка знаний');el(zone,'h3',question);const opts=[right,...wrong],off=(i+qi)%opts.length,row=el(zone,'div');row.className='sa-answers';const feed=el(zone,'p',stats.marks(i)[prefix+qi]?'✓ Ответ ранее зачтён':'');feed.setAttribute('role','status');for(let k=0;k<opts.length;k++){const a=opts[(k+off)%opts.length],b=el(row,'button',a,()=>{Array.from(row.children).forEach(x=>x.removeAttribute('aria-pressed'));b.setAttribute('aria-pressed','true');const ok=a===right;feed.textContent=(ok?'Верно. ':'Не совсем. ')+ex;feed.className=ok?'sa-correct':'sa-wrong';if(ok){const saved=write(i,prefix+qi);redraw();if(!saved)feed.textContent+=' · Ответ не зачтён: сохранение не подтверждено.';count.textContent='Зачтено '+qs.filter((_,j)=>stats.marks(i)[prefix+j]===true).length+'/'+qs.length}})}const count=el(zone,'small');const nav=el(zone,'div');nav.className='actions';if(qi>0)el(nav,'button','← Назад',()=>{qi--;draw()});if(qi<qs.length-1)el(nav,'button','Следующий вопрос →',()=>{qi++;draw()});else el(nav,'button','Повторить с начала',()=>{qi=0;draw()})}draw()}
 if(old){const q=section(root,'Базовая проверка · 3 вопроса');quiz(q,old.quiz.map(([a,b,c,d,e])=>[a,b,[c,d],e]),'q')}
 const q=section(root,old?'Расширенная проверка · 15 вопросов':'Проверка знаний · 15 вопросов');note(q,old?'Базовый прогресс сохранён. Дополнительная проверка не сбрасывает пройденный урок.':'Ответь на все 15 вопросов. Можно повторять без штрафов.');quiz(q,saQuestions(l,i),old?'r':'q');
 const foot=section(root,'Продолжить обучение');const completion=el(foot,'p');if(order<129)link(foot,'Следующий урок →','sysadmin/lesson-'+stats.order[order+1],true);link(foot,'Модули','sysadmin');function redraw(){const n=keys.filter(k=>stats.marks(i)[k]===true).length;p.value=n;status.textContent='Урок '+(order+1)+' из 130 · '+n+'/'+keys.length+' · расширенная проверка '+stats.review(i)+'/15';read.textContent=stats.marks(i).read?'✓ Теория изучена':'Отметить теорию изученной';completion.textContent=n===keys.length?(window.KVProgress?.writable?.()===false?'Урок завершён, сохранение не подтверждено.':'✓ Урок завершён. Прогресс сохранён.'):'Для завершения отметь теорию, сделай базовое задание и пройди '+(old?3:15)+' вопросов.'}redraw();
}
function linkLegacy(a){const b=el(a,'a',' Обновить офлайн-копию');b.href='#ready'}

const videoGroups31=['ПК и Windows','Компьютерные сети','Linux','Windows Server и AD','Виртуализация и Docker','Серверные службы','Мониторинг и резервирование','Автоматизация','Карьера и поддержка'];
let company31=null;
function validVideos31(v){return Array.isArray(v)&&v.length===100&&new Set(v.map(x=>x?.[0])).size===100&&v.every(x=>Array.isArray(x)&&x.length===5&&/^[a-f0-9]{32}$/.test(x[0])&&Number.isInteger(x[1])&&x[1]>=0&&x[1]<videoGroups31.length&&x.slice(2).every(y=>typeof y==='string'&&y.length>0)&&/^\d\d:\d\d:\d\d$/.test(x[4]))}
function validCompany31(c){
 return c?.name==='KERNVIK LAB'&&Array.isArray(c.departments)&&c.departments.length===6&&c.departments.every(d=>Array.isArray(d)&&typeof d[0]==='string'&&Number.isInteger(d[1])&&d[1]>0)&&c.departments.reduce((n,d)=>n+d[1],0)===150&&Array.isArray(c.hosts)&&c.hosts.length===20&&new Set(c.hosts.map(h=>h.id)).size===20&&new Set(c.hosts.map(h=>h.ip)).size===20&&c.hosts.every(h=>/^[a-z0-9]+$/.test(h.id)&&/^10\.31\.[1-4]\.\d+$/.test(h.ip)&&[h.role,h.os].every(x=>typeof x==='string')&&[1,2,3,4].includes(h.segment)&&(!h.depends||c.hosts.some(x=>x.id===h.depends)))&&Array.isArray(c.tickets)&&c.tickets.length===18&&new Set(c.tickets.map(t=>t.id)).size===18&&c.tickets.every(t=>/^ticket-\d\d$/.test(t.id)&&['it','soc'].includes(t.team)&&[1,2,3].includes(t.priority)&&c.hosts.some(h=>h.id===t.host)&&[t.title,t.impact,t.report,t.result].every(x=>typeof x==='string')&&t.steps?.length===3&&t.steps.every(s=>Array.isArray(s)&&typeof s[0]==='string'&&s[1]?.length===3&&s[1].every(o=>Array.isArray(o)&&o.length===2&&o.every(x=>typeof x==='string'))&&[0,1,2].includes(s[2])));
}
function companyStats(S,c=company31){
 const tickets=c?.tickets||[],state=S.meta?.company31?.tickets||{};
 const done=t=>t.steps.every((_,j)=>state[t.id]?.steps?.[j]===true);
 const wrong=t=>Object.values(state[t.id]?.wrong||{}).reduce((n,x)=>n+Object.values(x||{}).filter(v=>v===true).length,0);
 const solved=tickets.filter(done).length,steps=tickets.reduce((n,t)=>n+t.steps.filter((_,j)=>state[t.id]?.steps?.[j]===true).length,0);
 const status=h=>{const open=tickets.filter(t=>t.host===h.id&&!done(t));return !open.length?'Норма':open.some(t=>wrong(t))?'Риск повышен':'Требует внимания'};
 return {tickets,state,done,wrong,solved,steps,status,healthy:c?.hosts?.filter(h=>status(h)==='Норма').length||0,errors:tickets.reduce((n,t)=>n+wrong(t),0)}
}
function companyRender(A,S,save,id){
 A.replaceChildren();const root=el(A,'div');root.className='sa-page company31';
 function section(title){const c=el(root,'section');c.className='card sa-section';if(title)el(c,'h2',title);return c}
 function link(host,label,path,primary=false){const a=el(host,'a',label);a.href='#'+path;a.className='btn'+(primary?' primary':'');return a}
 const c=company31,h=section();el(h,'div','KERNVIK LAB · '+(window.KVRelease?.version||'')).className='eyebrow';
 el(h,'h1','Виртуальная IT-компания');el(h,'p','Учебная инфраструктура: работа с обращениями, устранение сбоев и реагирование на сигналы ИБ. Все сотрудники и события вымышлены. Решения не выполняют команды на настоящих системах.').className='muted';
 if(!c){el(h,'p','Новые сценарии появятся после обновления зашифрованной офлайн-копии. Старые материалы и прогресс доступны.');link(h,'Обновить копию','ready',true);return}
 const stats=companyStats(S),nav=el(h,'div');nav.className='actions company-nav';
 for(const [k,l] of [['','Обзор'],['it','ИТ-поддержка'],['soc','SOC / ИБ'],['hosts','Инфраструктура'],['history','Журнал решений']])link(nav,l,'company'+(k?'/'+k:''),(id||'')===k);
 const meters=el(h,'div');meters.className='sa-metrics company-metrics';
 for(const [n,l] of [['150','Сотрудников'],[stats.healthy+'/20','Узлы в норме'],[stats.solved+'/18','Заявки закрыты'],[stats.steps+'/54','Решения выполнены']]){const cell=el(meters,'div');cell.className='sa-metric';el(cell,'strong',n);el(cell,'small',l)}
 function tickets(host,items){const grid=el(host,'div');grid.className='company-ticket-grid';for(const t of [...items].sort((a,b)=>Number(stats.done(a))-Number(stats.done(b))||a.priority-b.priority)){const a=el(grid,'a');a.className='company-ticket';a.href='#company/'+t.id;el(a,'small','P'+t.priority+' · '+(t.team==='it'?'ИТ':'ИБ')+' · '+t.host+' · '+(stats.done(t)?'Закрыта':stats.wrong(t)?'Риск повышен':'Открыта'));el(a,'h3',t.title);el(a,'p',t.impact);const p=el(a,'progress');p.max=3;p.value=t.steps.filter((_,i)=>stats.state[t.id]?.steps?.[i]).length;p.setAttribute('aria-label','Этапы заявки')}} 
 if(id==='hosts'){
  const departments=section('Отделы');const d=el(departments,'div');d.className='company-depts';for(const [name,n] of c.departments){const x=el(d,'div');el(x,'strong',String(n));el(x,'span',name)}
  const servers=section('Сетевая карта и инвентарь');for(const [segment,label] of [[1,'Управление и домен'],[2,'Внутренние сервисы'],[3,'Пограничная зона'],[4,'Инфраструктура и наблюдение']]){el(servers,'h3',label+' · 10.31.'+segment+'.0/24');const grid=el(servers,'div');grid.className='company-ticket-grid';for(const host of c.hosts.filter(x=>x.segment===segment)){const x=el(grid,'div');x.className='company-ticket';el(x,'strong',host.id+' · '+host.ip);el(x,'p',host.role+' · '+host.os);el(x,'small',stats.status(host)).className=stats.status(host)==='Норма'?'sa-correct':'sa-wrong';if(host.depends)el(x,'p','Зависит от '+host.depends);c.tickets.filter(t=>t.host===host.id).forEach(t=>link(x,t.title,'company/'+t.id))}}return
 }
 if(id==='it'||id==='soc'){const box=section(id==='it'?'Очередь IT-поддержки':'Очередь SOC / ИБ');tickets(box,c.tickets.filter(t=>t.team===id));return}
 if(id==='history'){const box=section('Журнал решений');el(box,'p','Уникальных ошибочных вариантов: '+stats.errors+'. Журнал фиксирует изученные решения без реальных рабочих данных.');for(const t of c.tickets.filter(t=>stats.done(t)||stats.wrong(t)||Object.values(stats.state[t.id]?.steps||{}).some(Boolean))){const item=el(box,'div');item.className='company-log';link(item,t.title,'company/'+t.id);t.steps.forEach((s,j)=>{if(stats.state[t.id]?.steps?.[j])el(item,'p','✓ '+s[1][s[2]][0]);for(const k of Object.keys(stats.state[t.id]?.wrong?.[j]||{}))if(stats.state[t.id].wrong[j][k]===true&&s[1][k])el(item,'p','✗ '+s[1][k][0]+' — '+s[1][k][1])})}if(!stats.steps&&!stats.errors)el(box,'p','Журнал пока пуст. Открой заявку.');return}
 const t=c.tickets.find(t=>t.id===id);
 if(t){
  const box=section(t.title);el(box,'p','P'+t.priority+' · '+t.host+' · '+t.impact);el(box,'h3','Данные обращения');el(box,'p',t.report);
  const state=stats.state[t.id]||{};
  function write(j,k,ok){return commitSection(S,save,'company31',d=>{d.tickets??={};const a=d.tickets[t.id]??={};if(ok)(a.steps??={})[j]=true;else ((a.wrong??={})[j]??={})[k]=true})}
  const i=t.steps.findIndex((_,j)=>state.steps?.[j]!==true);
  if(i<0){el(box,'h3','✓ Заявка закрыта').className='sa-correct';el(box,'p',t.result);link(box,'Следующая заявка','company/'+t.team,true);link(box,'Журнал','company/history');return}
  for(let j=0;j<i;j++)el(box,'p','✓ '+t.steps[j][1][t.steps[j][2]][0]).className='sa-correct';
  const [q,options,correct]=t.steps[i];el(box,'h3','Этап '+(i+1)+' из 3 · '+q);
  const wrap=el(box,'div');wrap.className='company-choices';
  const feedback=el(box,'p','Выбери действие.');feedback.setAttribute('role','status');
  const next=el(box,'button','Продолжить →',()=>companyRender(A,S,save,id));next.className='primary';next.hidden=true;
  const buttons=options.map(([label,why],k)=>{const b=el(wrap,'button',label,()=>{const ok=k===correct,saved=write(i,k,ok);feedback.className=ok?'sa-correct':'sa-wrong';feedback.textContent=(ok?'Верно. ':'Риск повышен. ')+why+(!saved?' · Сохранение не подтверждено. Можно повторить.':'');if(!saved)return;b.disabled=true;if(ok){buttons.forEach(x=>x.disabled=true);next.hidden=false}else b.classList.add('company-wrong')});if(state.wrong?.[i]?.[k]){b.classList.add('company-wrong');b.disabled=true}return b});
  link(box,'Назад к очереди','company/'+t.team);return
 }
 const overview=section('Начать рабочую смену');const grid=el(overview,'div');grid.className='company-ticket-grid';for(const [team,title,desc] of [['it','IT-поддержка','Сети, Windows, Linux, Active Directory, резервные копии, виртуальные машины и серверы.'],['soc','SOC / ИБ','Триаж, анализ сигналов, фиксация доказательств, сдерживание и передача на L2.']]){const a=el(grid,'a');a.href='#company/'+team;a.className='company-ticket';const tt=c.tickets.filter(t=>t.team===team);el(a,'h3',title);el(a,'p',desc);el(a,'strong',tt.filter(stats.done).length+' из '+tt.length+' закрыто · открыть →')}
 const urgent=section('Открытые критичные заявки');const open=c.tickets.filter(t=>t.priority===1&&!stats.done(t));if(open.length)tickets(urgent,open);else el(urgent,'p','Все критичные заявки закрыты.');link(urgent,'Вся инфраструктура','company/hosts');link(urgent,'Без интернета','ready');
}

window.KVWork={legacyDraft,commitSection,saAnswerMatches,company:companyRender,companyStats,validCompany31,validVideos31,videoGroups31,sysadmin:sysadmin30,sysStats:sysStats30,sysValid,sysValid30,studio,valid23,basicOK,ready,readinessLabel,offlineNotesComplete,init,soc,work,stop,english};
})();
