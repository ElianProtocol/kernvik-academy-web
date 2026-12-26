'use strict';
window.KV39=(()=>{
let media,identity,dbPromise,queued,failed='',started=false,bookHost,dispose=()=>{};
const e=(p,t,text,c)=>{const a=document.createElement(t);if(text!=null)a.textContent=text;if(c)a.className=c;p.append(a);return a};
const div=(p,c)=>e(p,'div',null,c),row=p=>div(p,'actions'),grid=p=>div(p,'grid39');
function link(p,t,path,on=false){const a=e(p,'a',t,'btn'+(on?' primary':''));a.href='#'+path;return a}
function button(p,t,fn,on=false){const a=e(p,'button',t,on?'primary':'');a.type='button';a.onclick=fn;return a}
function panel(p,title){const a=e(p,'section',null,'panel39');e(a,'h2',title);return a}
const day=d=>{const t=new Date(d);return [t.getFullYear(),String(t.getMonth()+1).padStart(2,'0'),String(t.getDate()).padStart(2,'0')].join('-')};
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const user=()=>read('kv-cloud-session-v1')?.user?.id;
const prefs=()=>read('kv-look39:'+identity)||{};
function style(v=prefs()){
 document.body.dataset.look=['default','ice','dusk','oled'].includes(v.look)?v.look:'default';
 document.body.classList.toggle('compact39',!!v.compact)
}
function change(data){
 if(!identity||identity!==user())return;
 try{const val={...prefs(),...data};localStorage.setItem('kv-look39:'+identity,JSON.stringify(val));style(val)}
 catch{alert('Не удалось сохранить настройку. Проверь место на устройстве.')}
}
function db(){
 if(!dbPromise)dbPromise=new Promise((ok,no)=>{
  const r=indexedDB.open('kv-snapshots39',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('daily',{keyPath:['owner','date']});
  r.onerror=()=>no(r.error);r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();dbPromise=null};ok(r.result)}
 });return dbPromise
}
async function archive(record){
 const conn=await db(),id=identity;
 if(!id||id!==user())throw Error();
 return new Promise((ok,no)=>{
  const tx=conn.transaction('daily',record?'readwrite':'readonly'),store=tx.objectStore('daily');
  if(record)store.put(record);
  const r=store.getAllKeys(IDBKeyRange.bound([id,''],[id,'9999-99-99']));
  r.onsuccess=()=>{if(record)for(const k of r.result.slice(0,-7))store.delete(k)};
  tx.oncomplete=()=>ok(r.result.slice(-7).reverse());tx.onabort=()=>no(tx.error)
 })
}
function measure(s){
 const sys=KVWork.sysStats(s),career=KVCareer.stats(s),m=s.meta||{},shift=Object.values(m.shift37?.tickets||{}).filter(x=>x.done).length;
 return {sys:sys.done||0,ib:Object.values(s.lessons||{}).filter(x=>x.pass===true).length,shift,network:career.network,terminal:career.terminal,logs:career.siem,lab:KVHomelab.stats(s).labs,soc:KVCDC.stats(s).done,fix:Object.values(m.learn38?.cases||{}).filter(x=>x.pass).length}
}
async function backup(){
 clearTimeout(queued);queued=null;
 const owner=read('kv-cloud-v1:owner:academy'),api=window.KVProgress;
 if(!identity||user()!==identity||owner&&owner!==identity||api?.section!=='academy'||api.writable?.()===false){failed='Снимок пропущен. Проверь аккаунт и доступность записи.';return}
 try{
  const raw=localStorage.getItem(api.key);if(!raw)return;
  const s=JSON.parse(raw);if(!s.meta||!s.version||!s.lessons)return;
  const time=Date.now();await archive({owner:identity,date:day(time),time,raw,stats:measure(s)});failed=''
 }catch{failed='Автокопия не создана. Проверь свободное место и скачай JSON.'}
}
function changed(){if(!queued)queued=setTimeout(backup,3000)}
async function snapshot(key){
 const conn=await db();if(key[0]!==identity||identity!==user())throw Error();
 return new Promise((ok,no)=>{const r=conn.transaction('daily').objectStore('daily').get(key);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})
}
function download(name,data,type='text/plain'){
 const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([data],{type}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
}
function svg(p,tag,attrs={}){
 const x=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,v);p.append(x);return x
}
function art(p,kind){
 const s=svg(p,'svg',{viewBox:'0 0 124 102','aria-hidden':'true',class:'art39',fill:'none',stroke:'currentColor','stroke-width':2,'stroke-linejoin':'round','stroke-linecap':'round'});
 const path=(d,more)=>svg(s,'path',{d,...more});
 const dot=(cx,cy,r)=>svg(s,'circle',{cx,cy,r,fill:'currentColor',stroke:'none'});
 for(let i=0;i<5;i++)for(let j=0;j<4;j++)svg(s,'circle',{cx:12+i*25,cy:14+j*25,r:1,opacity:.35});
 if(kind===0){
  path('M60 7 110 25 60 45 10 25Z M21 32V52L60 69 99 52V32 M110 25V62');dot(110,66,3);
  path('M14 64 58 86 103 64 M14 74 58 96 103 74',{opacity:.55})
 }else if(kind===1){
  for(const y of [8,34,60]){const g=svg(s,'g',{transform:'translate(18 '+y+')'});svg(g,'rect',{x:0,y:0,width:87,height:21,rx:4,fill:'currentColor','fill-opacity':.1});for(let i=0;i<7;i++)svg(g,'path',{d:'M'+(8+5*i)+' 7v7'});dot(83,y+10,2);dot(94,y+10,2)}
  path('M62 81V94M23 94H101')
 }else if(kind===2){
  path('M62 7 99 22V47Q96 77 62 94 28 77 25 47V22Z',{fill:'currentColor','fill-opacity':.08});
  path('M62 17 89 28V46Q87 69 62 82 37 69 35 46V28Z',{opacity:.45});
  path('M48 49 58 59 77 38',{'stroke-width':5})
 }else{
  path('M16 13H85Q92 13 92 20V56H46L28 72V56H16Z M55 65V79H85L101 92V79H111V39H99');
  path('M40 43 50 24 60 43 M44 36H56 M69 26V43 M69 32Q84 25 80 40Q77 45 69 42')
 }
}
const widgets=[['Кабинет','pro'],['Первая работа','pro/jobs'],['Серверная','pro/rack'],['Офлайн','pro/device'],['Портфолио','hub/portfolio'],['Мои карточки','study/cards'],['Видео ИБ','watchlist'],['Видео IT','watchlist/sysadmin']];
const chosen=()=>Array.isArray(prefs().shortcuts)?prefs().shortcuts.filter(n=>widgets[n]):[0,1,2,3];
function home(A){
 const root=A.querySelector('.academy-home');if(!root)return;
 const list=div(root,'short39');root.querySelector('.kv35-dashboard')?.after(list);
 for(const i of chosen()){const [t,path]=widgets[i];const a=link(list,t,path);a.className='pin39';e(a,'span','→')}
 if(!list.children.length)list.remove();
 for(const [i,c] of ['foundation38','track-sysadmin','track-ib','track-english'].entries()){
  const a=root.querySelector('.'+c);if(!a)continue;art(a,i)
 }
 const edit=link(root,'Настроить главную','pro/style');edit.classList.add('edit39')
}
function radar(p,axes){
 const s=svg(p,'svg',{viewBox:'0 0 340 290',class:'radar39',role:'img','aria-label':'Диаграмма выполнения практических заданий по шести направлениям'});
 const point=(i,r)=>[170+Math.sin(i*Math.PI/3)*r,144-Math.cos(i*Math.PI/3)*r];
 const pts=f=>axes.map((a,i)=>point(i,f(a)).join(',')).join(' ');
 for(let i=1;i<=5;i++)svg(s,'polygon',{points:pts(()=>i*20),fill:'currentColor','fill-opacity':.022,stroke:'currentColor','stroke-opacity':.26});
 axes.forEach(([name],i)=>{const [x,y]=point(i,100),[u,v]=point(i,124);svg(s,'path',{d:'M170 144 L'+x+' '+y,stroke:'currentColor',opacity:.28});svg(s,'text',{x:u,y:v+4,'text-anchor':'middle',fill:'var(--text)','font-size':12}).textContent=name});
 const scale=a=>100*Math.min(1,a[1]/a[2]);svg(s,'polygon',{points:pts(scale),stroke:'currentColor','stroke-width':2,fill:'currentColor','fill-opacity':.32});
 axes.forEach((a,i)=>{const [cx,cy]=point(i,scale(a));svg(s,'circle',{cx,cy,r:3.6,fill:'currentColor'})})
}
function book(host){
 if(bookHost){bookHost.classList.remove('book39');bookHost.querySelector('.bookControls39')?.remove();document.body.classList.remove('reading39');bookHost=null;return}
 bookHost=host;document.body.classList.add('reading39');host.classList.add('book39');
 const r=div(host,'bookControls39');host.prepend(r);
 const step=n=>host.scrollBy({top:n*(host.clientHeight-85),behavior:'instant'});
 button(r,'Назад',()=>step(-1));button(r,'Дальше',()=>step(1));button(r,'Закрыть книгу',()=>book(host));
 const details=host.querySelector('.readbar38');if(details)details.open=false;host.scrollTop=0
}
function decorate({A,S},route){
 dispose();dispose=()=>{};if(bookHost)book(bookHost);style();
 if(!started){started=true;changed()}
 if(route==='home')home(A);
 if(route==='profile')A.prepend(link(A,'Кабинет специалиста','pro',true));
 if(route==='ready'||route==='study'&&location.hash==='#study/offline')A.prepend(link(A,'Автокопии и готовность','pro/device'));
 if(['sysadmin','lesson','study','english'].includes(route)&&A.querySelector('.readbar38')){
  let point;
  function down(ev){point=ev.touches.length===1?[ev.touches[0].clientX,ev.touches[0].clientY]:null}
  function up(ev){
   if(!point||ev.touches.length||ev.target.closest('input,button,select,textarea,a,pre,table,[contenteditable=true]')||!getSelection()?.isCollapsed)return;
   const [x,y]=point,dx=ev.changedTouches[0].clientX-x,dy=ev.changedTouches[0].clientY-y;point=null;
   if(Math.abs(dx)<90||Math.abs(dx)<Math.abs(dy)*2||x<35||x>innerWidth-35)return;
   if(bookHost){bookHost.scrollBy(0,Math.sign(-dx)*(bookHost.clientHeight-85));return}
   const m=location.hash.match(/^#study\/read-(\d+)$/);if(m){const i=+m[1]+(dx<0?1:-1);if(i>=0&&i<75)location.hash='study/read-'+i}
  }
  A.addEventListener('touchstart',down,{passive:true});A.addEventListener('touchend',up,{passive:true});
  dispose=()=>{A.removeEventListener('touchstart',down);A.removeEventListener('touchend',up)}
 }
}
const guides=[
 ['Первый отклик','Откликнись на конкретную задачу из вакансии','Подчеркни три обязанности. Для каждой запиши, где делал похожее, какой результат получил и что сможешь показать. Выбери один самый близкий пример.','Здравствуйте! Откликаюсь на позицию [роль]. В учебном проекте [название] я [действие] и проверил результат с помощью [проверка]. Готов показать [артефакт] и рассказать, как искал причину.','Составь короткий отклик под одну вакансию. Убери навыки, которые пока не сможешь объяснить.','hub/portfolio'],
 ['Разговор с HR','Уточни ожидания до технического интервью','Подготовь рассказ на 40 секунд. Назови направление, один проект, желаемые задачи и доступный график. Уточни формат работы, дежурства и кто помогает новичку.','Я рассматриваю [роль] в Ростове-на-Дону или удалённо. Подскажите, какие задачи доверяют стажёру в первый месяц и как проходит обучение?','Запиши свои ограничения по графику, формату и оплате. Подготовь три вопроса работодателю.','shift/career'],
 ['Без коммерческого опыта','Раздели личную практику и опыт в компании','Честно обозначь учебный стенд. Расскажи, что выполнял самостоятельно, где воспользовался подсказкой и что проверил в конце. Не выдавай учебные смены за трудовой стаж.','Коммерческого опыта пока нет. На учебном стенде я [что настроил]. Столкнулся с [симптом], проверил [данные] и убедился в результате через [тест].','Подготовь два подтверждаемых примера и один навык, которому ещё учишься.','homelab'],
 ['Защита лабораторной','Объясни решение за две минуты','Начни с задачи и ограничений. Назови две гипотезы, объясни выбор проверки. Покажи обезличенный результат и способ безопасного отката.','Сервис был доступен по адресу, но не по имени. Я сравнил ответ резолвера с записью в учебной зоне. После исправления проверил доступ по имени с клиентской машины.','Выбери свою работу. Проговори без шпаргалки задачу, факты, действие, результат и следующий шаг.','hub/portfolio'],
 ['Испытательный срок','Согласуй критерии успеха','В первую неделю собери карту сервисов и контакты для эскалации. К концу первого месяца согласуй с наставником список самостоятельных задач. Дальше разбирай обратную связь каждую неделю.','Какие три результата вы ожидаете к концу первого месяца? Когда удобнее проверить мой прогресс и разобрать ошибки?','Составь план на 30, 60 и 90 дней с одним измеримым результатом на каждый срок.','shift/queue'],
 ['Первый рабочий день','Пойми границы доступа','Уточни своего наставника, правила обработки заявок, канал сообщения об инцидентах и порядок согласования изменений. Проверь выданные доступы. При неизвестной задаче сначала оцени масштаб и прочитай регламент.','Вижу сбой у [число] пользователей. Зафиксировал время и симптомы. Изменений пока не вносил. Уточните, кому передать и какая проверка разрешена?','Напиши первое сообщение о недоступности принтера и укажи, когда дашь следующее обновление.','company/it'],
 ['Из администрирования в ИБ','Покажи переносимые навыки','Сети помогают отличать сбой DNS от проблемы приложения. Работа с учётными записями помогает разбирать входы. Изучение журналов позволяет собрать временную шкалу. Для перехода добавь навык оценки риска и эскалации.','В учебной задаче я сопоставил время, пользователя и источник событий. Отдельно указал факты, гипотезу, недостающие данные и кому передал бы случай.','Сопоставь один административный кейс с расследованием SOC и составь короткий отчёт по обоим.','cdc'],
 ['Портфолио на GitHub','Подготовь три проверяемых проекта','Начни с Homelab со схемой и проверкой восстановления. Затем покажи MonitorBox с графиком и реакцией на сбой. Для SOC подготовь разбор вымышленных событий с таймлайном. Публикуй только собственные обезличенные материалы.','README проекта содержит цель, схему, требования, шаги воспроизведения, результат теста, ограничения и выводы. Не включай ключи, пароли, реальные журналы и закрытые курсы.','Оформи один README и проверь, сможет ли другой человек повторить проект по описанию.','shift/career']
];
const routes=[['','Мой профиль'],['jobs','Моя первая работа'],['rack','Серверная'],['style','Оформление'],['device','Устройство']];
function render(ctx,id=''){
 const {A,C,S,save,achievementList,exportProgress}=ctx;
 A.replaceChildren();const root=div(A,'pro39'),head=div(root,'header39');
 e(head,'small','KERNVIK    /    4.4','tag39');e(head,'h1','Кабинет специалиста');const nav=row(head);
 for(const [k,t] of routes){const a=link(nav,t,'pro'+(k?'/'+k:''),k===id);if(k===id)a.setAttribute('aria-current','page')}
 const m=S.meta||{},stats=measure(S),again=()=>render(ctx,id);
 if(id==='jobs'){
  const personal=m.work39||{},marks=personal.done||{},drafts=personal.drafts||{},count=guides.filter((_,i)=>marks[i]).length;
  function persist(){S.meta??={};S.meta.work39={done:marks,drafts};save()}
  const intro=panel(root,'Моя первая работа');
  const label=e(intro,'p',''),bar=e(intro,'progress');bar.max=guides.length;bar.setAttribute('aria-label','Практические задания');
  function update(){bar.value=guides.filter((_,i)=>marks[i]).length;label.textContent='Готово '+bar.value+' из 8. Сохраняй здесь учебные примеры без контактов, паролей и данных работодателей.'}update();
  const r=row(intro);link(r,'Конструктор резюме','shift/career');link(r,'Собеседование','hub/interview');
  button(r,'Выгрузить ответы',()=>download('KERNVIK-interview.txt',guides.map(([title],i)=>title+'\n'+(drafts[i]||'—')).join('\n\n')));
  const start=guides.findIndex((_,i)=>!marks[i]);
  guides.forEach(([title,sub,body,sample,exercise,path],i)=>{
   const d=e(root,'details',null,'panel39 guide39');d.open=i===start;
   const summary=e(d,'summary'),number=e(summary,'b',marks[i]?'✓':String(i+1).padStart(2,'0'));e(summary,'span',title);
   e(d,'h3',sub);e(d,'p',body);e(d,'blockquote',sample);e(d,'strong',exercise);
   const answer=e(d,'textarea');answer.maxLength=2200;answer.placeholder='Мой ответ';answer.setAttribute('aria-label',title);answer.value=drafts[i]||'';
   const actions=row(d);link(actions,'К практике',path);
   const saved=e(d,'small','','status39');saved.setAttribute('role','status');
   function commit(){drafts[i]=answer.value;persist();saved.textContent=KVProgress.writable()?'Сохранено':'Ошибка записи. Скачай ответы.'}
   let wait;
   answer.oninput=()=>{clearTimeout(wait);saved.textContent='Сохраняем…';wait=setTimeout(()=>{if(answer.isConnected)commit()},450)};
   answer.onchange=()=>{clearTimeout(wait);commit()};
   button(actions,'Сохранить ответ',commit);
   button(actions,marks[i]?'Вернуть в работу':'Готово',function(){marks[i]=!marks[i];number.textContent=marks[i]?'✓':String(i+1).padStart(2,'0');this.textContent=marks[i]?'Вернуть в работу':'Готово';commit();update()},true)
  });return
 }
 if(id==='style'){
  const b=panel(root,'Тема на этом устройстве'),g=grid(b);
  for(const [key,name] of [['default','Системная'],['ice','Арктика'],['dusk','Сумерки'],['oled','AMOLED']]){
   const a=button(g,name,()=>{change({look:key});again()});a.dataset.swatch=key;a.setAttribute('aria-pressed',String((prefs().look||'default')===key))
  }
  e(b,'p','Системная тема использует переключатель светлого и тёмного режима в верхней панели. В AMOLED фон чёрный.');
  const c=panel(root,'Быстрый доступ на главной'),list=chosen();e(c,'p','Подбери до восьми ссылок и расположи их в удобном порядке.');
  for(const i of [...list,...widgets.map((_,j)=>j).filter(j=>!list.includes(j))]){
   const line=div(c,'line39'),label=e(line,'label'),check=e(label,'input');check.type='checkbox';check.checked=list.includes(i);label.append(widgets[i][0]);
   check.onchange=()=>{change({shortcuts:check.checked?[...list,i]:list.filter(n=>n!==i)});again()};
   if(check.checked){const j=list.indexOf(i);for(const n of [-1,1]){const a=button(line,n<0?'↑':'↓',()=>{[list[j],list[j+n]]=[list[j+n],list[j]];change({shortcuts:list});again()});a.disabled=list[j+n]==null;a.setAttribute('aria-label',widgets[i][0]+(n<0?' выше':' ниже'))}}
  }
  const r=row(c);link(r,'На главную','home',true);link(r,'Порядок курсов','hub/style');link(r,'Состав главной','study');
  const d=panel(root,'Чтение и жесты');e(d,'p','В уроке открой «Читалку» и выбери «Режим книги». Листай горизонтальным движением по тексту или кнопками. В обычном режиме «IT-фундамента» тот же жест меняет урок.');link(d,'Открыть IT-фундамент','study/base');return
 }
 if(id==='rack'){
  const b=panel(root,'Учебная серверная'),hosts=media.company31?.hosts||[],cs=KVWork.companyStats(S),shift=m.shift37||{};
  e(b,'p','Выбери сервер для проверки зависимостей и заявок. Индикаторы показывают состояние учебных задач и конфигураций.');
  const frame=div(b,'room39'),rack=div(frame,'rack39'),detail=div(frame,'equipment39');
  const issues=window.KV37.faults(S);
  const items=hosts.map((h,i)=>{
   const tickets=cs.tickets.filter(t=>t.host===h.id&&!cs.done(t)),problems=issues.filter(x=>x[0]===h.id),state=problems.length?'red':tickets.length?'amber':'green';
   const a=button(rack,'',()=>{inspect(i);if(detail.getBoundingClientRect().top>innerHeight-165)detail.scrollIntoView({block:'center'})});a.className='server39 '+state;a.setAttribute('aria-label',h.id+' '+h.role);e(a,'i');e(a,'strong',h.id.toUpperCase());div(a,'vents39');for(let j=0;j<4;j++)e(a,'span');
   return {h,a,state,tickets,problems}
  });
  function inspect(i){
   const {h,state,tickets,problems}=items[i];items.forEach((v,n)=>v.a.setAttribute('aria-pressed',String(n===i)));detail.replaceChildren();
   e(detail,'small','СТОЙКА 01   /   U'+String(20-i).padStart(2,'0'),'tag39');e(detail,'h2',h.id.toUpperCase());e(detail,'p',h.role+' · '+h.os);e(detail,'code',h.ip);
   e(detail,'h3',{green:'Нет открытых задач',amber:'Есть открытые заявки',red:'Нужна проверка настроек'}[state]);
   const dep=items.findIndex(v=>v.h.id===h.depends);if(dep>=0)button(detail,'Зависит от '+h.depends,()=>inspect(dep));
   for(const t of tickets)link(row(detail),t.title,'company/'+t.id);
   for(const [,title,n] of problems)link(row(detail),title,'shift/config-'+n);
   link(row(detail),'Панель настройки','shift/lab')
  }
  if(items.length)inspect(Math.max(0,items.findIndex(x=>x.state==='red')));else link(b,'Проверить копию','ready');return
 }
 if(id==='device'){device(root,exportProgress);return}
 const a=panel(root,S.profile?.name||'Мой профиль');
 e(a,'p','Учебный ранг · '+ctx.rank+'  /  '+ctx.xp+' XP');
 const metrics=grid(a);
 const portfolio=[...KVHomelab.portfolio(S),...KVCDC.portfolio(S)],earned=achievementList().filter(x=>x.on),passed=m.learn38?.passed||{};
 const axes=[['Сети',stats.network,4,'career/network'],['Терминал',stats.terminal,30,'hub/desk'],['Системы',stats.sys,130,'sysadmin'],['Homelab',stats.lab,30,'homelab'],['Защита',stats.ib,C.lessons.length,'ib'],['SOC',stats.soc,50,'cdc']];
 for(const [n,t,path] of [[stats.shift,'Заявки стажировки','shift/queue'],[stats.fix,'Диагностика','study/fix'],[portfolio.length,'Работы','hub/portfolio'],[Object.keys(passed).length,'Сертификаты','study/exam']]){
  const item=e(metrics,'a',null,'stat39');item.href='#'+path;e(item,'strong',n);e(item,'small',t)
 }
 const split=div(root,'split39'),rad=panel(split,'Практика по направлениям');radar(rad,axes);
 const skills=panel(split,'Уровень освоения');for(const [t,n,total,path] of axes){const x=e(skills,'a',null,'skill39');x.href='#'+path;e(x,'span',t);e(x,'b',n+' / '+total);const bar=e(x,'progress');bar.max=total||1;bar.value=n;bar.setAttribute('aria-label',t)}
 e(skills,'small','Доли выполненных заданий в учебных разделах. Заявки стажировки считаются отдельно от кейсов компании.');
 const plan=panel(root,'Сравнение с Junior'),pick=row(plan),report=div(plan);
 function target(soc){
  report.replaceChildren();[...pick.children].forEach((a,i)=>a.setAttribute('aria-pressed',String(+soc===i)));
  const checks=soc?[[stats.logs,3,'Разобрать журналы SIEM','career/siem'],[stats.soc,10,'Завершить расследования','cdc'],[stats.network,2,'Проверить сети','career/network'],[+!!passed[2],1,'Зачёт SOC L1','study/exam']]:[[stats.terminal,10,'Командная строка','hub/desk'],[stats.network,3,'Собрать сети','career/network'],[stats.lab,6,'Проверить стенды','homelab'],[+!!passed[1],1,'Зачёт Junior SysAdmin','study/exam']];
  const count=checks.filter(([n,k])=>n>=k).length;e(report,'h3',count+' из 4 учебных ориентиров');e(report,'p','Это цели для самостоятельной подготовки. У конкретной вакансии могут быть другие требования.');
  for(const [n,k,t,path] of checks){const x=e(report,'a',null,'line39');x.href='#'+path;e(x,'span',(n>=k?'✓ ':'○ ')+t);e(x,'strong',n+' / '+k+' →')}
 }
 button(pick,'Junior SysAdmin',()=>target(false));button(pick,'SOC L1',()=>target(true));target(m.hub36?.role==='ib');
 const history=panel(root,'Динамика результатов');historyChart(history,stats);link(row(history),'Активность за год','study/stats');
 const jobs=panel(root,'Мои учебные проекты');if(!portfolio.length)e(jobs,'p','После завершения работы в Homelab или SOC она появится здесь.');
 for(const [kind,title,path,text] of portfolio){const d=e(jobs,'details');e(d,'summary',kind+' · '+title);e(d,'p',text,'text39');link(d,'К материалу',path)}
 const jr=row(jobs);link(jr,'Выгрузить портфолио','hub/portfolio');link(jr,'Подготовить резюме','shift/career');
 const cert=panel(root,'Сертификаты и достижения');
 const names=['Help Desk','Junior SysAdmin','SOC L1','Сети','Linux','Windows Server','Итоговая аттестация'];
 for(const [i,t] of Object.entries(passed))link(row(cert),names[i]+' · '+t.score+'/'+t.total+' · '+new Date(t.when*86400000).toISOString().slice(0,10),'study/exam');
 e(cert,'p','Получено достижений · '+earned.length);for(const t of earned)e(cert,'span',t.title,'award39');
 const rr=row(cert);link(rr,'Доска достижений','achievements');link(rr,'Экзамены и печать PDF','study/exam')
}
async function historyChart(p,current){
 const out=div(p,'history39');
 try{
  const days=(await archive()).reverse(),items=[];
  for(const key of days){const x=await snapshot(key);if(x&&x.date!==day(Date.now()))items.push(x)}
  items.push({date:day(Date.now()),stats:current});
  for(const {date,stats} of items.slice(-7)){
   const a=div(out),n=stats.fix+stats.shift;e(a,'b',n);const bar=div(a);bar.style.height=(n/2+3)+'px';e(a,'small',date.slice(5).replace('-','.'))
  }
  e(p,'small','Суммарно закрытые заявки и задачи диагностики по дням сохранения. История собирается на этом устройстве с версии 4.4.')
 }catch{out.textContent='История недоступна на этом устройстве.'}
}
function device(root,exportProgress){
 const b=panel(root,'Готовность к работе без сети'),flag=e(b,'h3','Проверяем файлы…'),log=div(b),r=row(b);
 const test=button(r,'Проверить ещё раз',()=>check()),repair=button(r,'Восстановить оболочку',()=>check(true));
 link(r,'Курсы и пароль','study/offline');link(r,'Проверка видео','watchlist');
 const sync=panel(root,'Синхронизация'),status=e(sync,'p');button(sync,'Открыть управление',()=>document.querySelector('.kv-account-button')?.click());
 async function check(fix=false){
  test.disabled=repair.disabled=true;log.replaceChildren();flag.textContent='Проверяем файлы…';
  const state=window.KVCloud?.state?.();status.textContent=state?.conflict?'Обнаружен конфликт. Скачай обе версии и выбери, какую оставить.':state?.message||'Доступен локальный режим';
  try{
   const copy=await KVPrivateCache.details(identity);
   const sw=navigator.serviceWorker?.controller;
   const files=sw?await new Promise((ok,no)=>{
    const ch=new MessageChannel(),timer=setTimeout(()=>{ch.port1.close();no()},fix?60000:20000);
    ch.port1.onmessage=({data})=>{clearTimeout(timer);ch.port1.close();ok(data)};sw.postMessage({type:'KV_CHECK',repair:fix},[ch.port2])
   }):null;
   const ready=!!files&&files.count===files.total,write=KVProgress.writable();
   flag.textContent=!ready?'Оболочка не готова':!copy?'Нужна офлайн-копия':!write?'Запись прогресса недоступна':'Оболочка исправна, копия найдена';
   flag.className=ready&&copy&&write?'ok39':'warn39';
   e(log,'p',files?'Проверено по хешам · '+files.count+' / '+files.total+' · восстановлено '+files.fixed:'Обнови страницу с интернетом.');
   e(log,'p',copy?'Зашифрованные курсы · '+new Date(copy.created).toLocaleDateString('ru-RU')+' · '+Math.round(copy.bytes/1048576)+' МБ. Для проверки расшифровки открой «Курсы и пароль».':'Создай защищённую копию в разделе «Без интернета».');
   const marked=read('kernvik:local-video:v1');e(log,'p','Отметки скачанных видео · '+(Array.isArray(marked)?marked.length:0)+'. Наличие файлов проверь в видеотеке через Termux.');
   if(!write)e(log,'p','Скачай резервную копию прогресса до перезапуска.')
  }catch{flag.textContent='Не удалось закончить проверку. Повтори после перезапуска.'}finally{test.disabled=false;repair.disabled=!navigator.onLine}
 }
 check();
 const a=panel(root,'Автоматические копии'),items=div(a);
 e(a,'p','Хранится последний снимок за каждый из семи последних дней использования. Снимки доступны в этом браузере и содержат прогресс и заметки без пароля и видео. Скачай JSON перед очисткой данных сайта.');
 const rr=row(a);button(rr,'Скачать текущий JSON',exportProgress);link(rr,'Проверить и импортировать','hub/backup');
 async function list(){
  try{
   await backup();items.replaceChildren();if(failed)e(items,'p',failed);
   const keys=await archive();
   if(!keys.length)e(items,'p','Копии появятся после сохранения прогресса.');
   for(const k of keys){const a=button(items,'Скачать · '+k[1],async()=>{try{const x=await snapshot(k);download('KERNVIK-'+k[1]+'.json',x.raw,'application/json')}catch{a.textContent='Копия недоступна'}});a.classList.add('copy39')}
  }catch{items.textContent='Хранилище браузера недоступно. Скачай текущий JSON.'}
 }list()
}
function index(add){guides.forEach(([title,sub,body],i)=>add('Моя первая работа',title,'pro/jobs',[sub,body]))}
function init(m){
 media=m||{};identity=user();document.addEventListener('visibilitychange',()=>{if(document.hidden&&queued)backup()});window.addEventListener('pagehide',()=>{if(queued)backup()});
 document.addEventListener('keydown',evt=>{if(evt.key==='Escape'&&bookHost)book(bookHost)})
}
return {render,book,decorate,index,init,changed}
})();
