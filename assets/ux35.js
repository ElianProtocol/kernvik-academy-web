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
function connection(a){
 a.textContent=(navigator.onLine?'В сети':'Без сети')+'  ·  Проверить копию →';
 a.classList.toggle('disconnected',!navigator.onLine);
}
function refreshConnection(){
 const a=document.querySelector('.kv35-network');if(a)connection(a);
 const panel=document.querySelector('.kv35-storage');if(panel)diagnostics(panel).catch(()=>{});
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
 const resume=allowedRoute(last||'')&&(!last.startsWith('sysadmin/')||m.sys.ready);
 const path=resume?last:next?.id!=null?'lesson/'+next.id:'ib';
 const [track,unit='']=path.split('/');
 const course={ib:'Информационная безопасность',lesson:'Информационная безопасность',lab:'Практика ИБ',sysadmin:'Системное администрирование',english:'Английский',homelab:'Homelab',cdc:'Cyber Defense Center',dstu:'Магистратура ДГТУ'}[track];
 const title=track==='lesson'&&C.lessons.find(l=>String(l.id)===unit)?.title;
 const number=unit.match(/^(lesson-|lab-|case-|day|)(\d+)$/);
 const detail=number&&({lesson:'Урок',lab:'Лабораторная','lesson-':'Урок','lab-':'Лабораторная','case-':'Расследование',day:'День'})[number[1]||track];
 el(left,'small','KERNVIK ACADEMY  /  4.4','kv35-kicker');
 el(left,'h1',title||course);
 el(left,'p',title?course:detail?detail+' '+number[2]:resume?'Последний открытый раздел':'Выбери тему для занятий');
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
 for(const [title,sub,path] of [['Готовность к работе','SOC и системное администрирование','career/ready'],['Повторение','Ошибки и интервальные карточки','memory'],['Моя база знаний','Закладки и конспекты','knowledge']]){
  const a=el(row,'a',null,'kv35-shortcut');a.href='#'+path;el(a,'strong',title);el(a,'small',sub);
 }
 header.replaceWith(panel);KV36.home(root,S,panel,row);KV37.home(root,S);
 const tracks=root.querySelector('.academy-tracks');
 if(tracks){el(panel,'h2','Направления','kv35-section');tracks.after(row)}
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
function afterRender(ctx,route){
 try{KV36.theme(ctx.S);KV37.decorate(ctx.A,ctx.S,route);toolbar();recordRoute(location.hash.slice(1));if(route==='home')home(ctx);if(route==='ready')storage(ctx);KV38.decorate(ctx,route);KV39.decorate(ctx,route);KV44.decorate(ctx,route)}catch(e){console.warn('Academy 3.5 UI:',e)}
}
window.KVUX35={afterRender,allowedRoute};
})();
