/* Academy 3.5: additive UI. Existing learning and video storage is never migrated. */
(()=>{'use strict';
const owner=()=>{try{return JSON.parse(localStorage.getItem('kv-cloud-session-v1')||'null')?.user?.id||null}catch{return null}};
const key=()=>owner()?'kv-ux35:'+owner():null;
const read=()=>{try{return JSON.parse(localStorage.getItem(key())||'{}')||{}}catch{return {}}};
function set(patch){const k=key();if(!k)return false;try{localStorage.setItem(k,JSON.stringify({...read(),...patch}));return true}catch{return false}}
const el=(host,tag,label,cls)=>{const n=document.createElement(tag);if(label!=null)n.textContent=label;if(cls)n.className=cls;host.append(n);return n};
const link=(host,label,route,primary=false)=>{const n=el(host,'a',label,'btn'+(primary?' primary':''));n.href='#'+route;return n};
const button=(host,label,fn)=>{const n=el(host,'button',label,'ghost');n.type='button';n.onclick=fn;return n};
const allowedRoute=r=>/^(lesson\/\d+|lab\/\d+|sysadmin\/(?:lesson|lab)-\d+|english\/[\w-]+|homelab\/[\w-]+|cdc\/[\w-]+|dstu\/read\/[\w/-]+)$/.test(r);
const recordRoute=r=>{if(allowedRoute(r)&&read().last!==r)set({last:r})};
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
 if(b){b.setAttribute('aria-pressed',String(on));b.textContent=on?'Обычный режим':'Фокус'}
}
function toolbar(){
 if(document.getElementById('kv35-focus'))return;
 const host=document.querySelector('.topbar .top-actions');if(!host)return;
 const b=button(host,'Фокус',()=>{const on=!document.body.classList.contains('kv35-focus');focus(on);set({focus:on})});
 b.id='kv35-focus';b.title='Режим концентрации';b.setAttribute('aria-label','Переключить режим концентрации');focus(read().focus===true);
}
function home(ctx){
 const {A,S,C,lessonDone,labDone,labOf,nextLesson}=ctx;
 const root=A.querySelector('.academy-home'),header=root?.querySelector('.academy-welcome');
 if(!root||!header||root.querySelector('.kv35-dashboard'))return;
 const m=metrics(S,C,lessonDone,labDone,labOf),panel=document.createElement('section');panel.className='kv35-dashboard';
 const hero=el(panel,'div',null,'kv35-hero');const left=el(hero,'div');
 el(left,'small','ЛИЧНАЯ АКАДЕМИЯ','kv35-kicker');
 el(left,'h2','Продолжай с того места, где остановился');
 const last=read().last;
 const next=C.lessons.find(l=>l.id===S.last&&!lessonDone(l))||nextLesson();
 el(left,'p',next?.title?'Следующая тема ИБ: '+next.title:'Выбери урок или практическую задачу.');
 const actions=el(left,'div',null,'kv35-actions');
 if(allowedRoute(last||''))link(actions,'Продолжить обучение',last,true);
 else link(actions,'Продолжить ИБ',next?.id?'lesson/'+next.id:'ib',true);
 link(actions,'Сисадмин · продолжить',Number.isInteger(m.sys.next)?'sysadmin/lesson-'+m.sys.next:'sysadmin');
 const badge=el(hero,'div',null,'kv35-connection');el(badge,'small','Подключение');el(badge,'strong',navigator.onLine?'В сети':'Без сети');link(badge,'Проверить офлайн','ready');
 const grid=el(panel,'div',null,'kv35-metrics');
 for(const [name,value,path] of [['Время по календарю',Math.floor(m.mins/60)+' ч '+m.mins%60+' мин','calendar'],['Уроки ИБ',m.theory+' / '+C.lessons.length,'ib'],['Уроки сисадминства',m.sys.ready?m.sys.done+' / '+m.sys.total:'Нет копии','sysadmin'],['Практика ИБ',m.lab+' / '+C.modules.length,'practice'],['Homelab',m.hl+' / 30','homelab'],['Расследования SOC',m.cdc+' / 50','cdc']]){
  const a=el(grid,'a',null,'kv35-metric');a.href='#'+path;el(a,'small',name);el(a,'strong',value);
 }
 const row=el(panel,'div',null,'kv35-shortcuts');
 for(const [title,sub,path] of [['План на сегодня','Подбор заданий по пробелам','career/plan'],['Готовность к работе','SOC и системное администрирование','career/ready'],['Повторение','Ошибки и интервальные карточки','memory'],['Моя база знаний','Закладки и конспекты','knowledge']]){
  const a=el(row,'a',null,'kv35-shortcut');a.href='#'+path;el(a,'strong',title);el(a,'small',sub);
 }
 header.after(panel);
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
 const panel=el(A,'section',null,'card kv35-storage');el(panel,'h2','Диагностика устройства');
 el(panel,'p','Проверка не удаляет прогресс, кэш или файлы Termux. Отметки видео не являются подтверждением наличия файлов.','muted');
 const out=el(panel,'div');out.dataset.kv35Status='';out.setAttribute('role','status');
 const actions=el(panel,'div',null,'kv35-actions');button(actions,'Обновить состояние',()=>diagnostics(panel));
 button(actions,'Сохранить резервную копию прогресса',()=>exportProgress());
 link(actions,'Открыть настройки импорта','settings');
 button(actions,'Проверить синхронизацию',()=>{const b=document.querySelector('.kv-account-button');b?.click()});
 diagnostics(panel).catch(()=>{out.textContent='Не удалось проверить хранилище.'});
}
function afterRender(ctx,route){
 try{toolbar();recordRoute(location.hash.slice(1));if(route==='home')home(ctx);if(route==='ready')storage(ctx)}catch(e){console.warn('Academy 3.5 UI:',e)}
}
window.KVUX35={afterRender,allowedRoute};
})();
