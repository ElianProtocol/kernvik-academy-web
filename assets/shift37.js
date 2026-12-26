'use strict';
window.KV37=(()=>{
let media={},dict,queue,timer;
const el=(p,t,v,c)=>{const a=document.createElement(t);if(c)a.className=c;if(v!=null)a.textContent=v;p.append(a);return a};
const div=(p,c)=>el(p,'div',null,c),row=p=>div(p,'actions'),grid=p=>div(p,'tasks20');
function btn(p,t,f,on=false){const a=el(p,'button',t,on?'primary':'');a.type='button';a.onclick=f;return a}
function link(p,t,path,on=false){const a=el(p,'a',t,'btn'+(on?' primary':''));a.href='#'+path;return a}
function tile(p,t,detail,path){const a=el(p,'a');a.href='#'+path;el(a,'strong',t);el(a,'small',detail);return a}
function box(p,t){const a=div(p,'card pad37');el(a,'h2',t);return a}
function select(p,t,list,v,fn){const l=el(p,'label',t),s=el(l,'select');list.forEach((x,i)=>s.add(new Option(x,i)));s.value=v;s.onchange=()=>fn(+s.value);return s}
function download(name,text){const a=document.createElement('a');a.download=name+'.txt';a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}
const day=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000};
const apps=['Windows Server','Active Directory','GPO','Linux','MikroTik','Zabbix','Docker','SIEM'];
const configs=[
[0,'print01','Очередь печати остановилась','Spooler','Остановлена|Работает|Отключена',1,'Для обработки заданий нужна запущенная служба печати. Проверь тестовую страницу.'],
[0,'backup01','Задание должно запускаться каждую ночь','Период запуска','Вручную|Раз в неделю|Каждые сутки',2,'Проверь следующую дату запуска и результат пробного восстановления.'],
[0,'fs01','Стажёр должен читать документы без изменений','Права общей папки','Изменение|Чтение|Полный доступ',1,'Оставь минимальные права и проверь эффективный доступ с учётом NTFS.'],
[1,'dc01','Новичок из финансов согласован только для чтения отчётов','Группа','Поддержка|Отчёты · чтение|Управление',1,'Утверждена только роль чтения отчётов. Проверь доступ от имени пользователя.'],
[1,'dc02','Сотрудник уволен. Сохрани запись для аудита','Учётная запись','Активна|Удалена|Отключена',2,'Отключение блокирует новые входы. Действующие сеансы проверяют отдельно.'],
[2,'dc01','Обновление проверяют только на пилотных ПК','Область политики','Весь домен|OU Pilot|Контроллеры',1,'Привяжи политику к тестовой OU и проверь результат на одном ПК.'],
[2,'dc02','По регламенту экран блокируется через 5 минут','Тайм-аут, секунд','60|600|300',2,'Пять минут равны 300 секундам. Проверь блокировку в тестовой сессии.'],
[3,'web01','Веб-служба работает, после перезапуска узла не стартует','nginx · автозапуск','disabled|enabled|masked',1,'Включи автозапуск. Убедись, что служба доступна после тестовой перезагрузки.'],
[3,'app01','Файл отчёта доступен владельцу на запись, группе на чтение, остальным запрещён','Режим файла','644|600|640',2,'Владелец получает 4+2, группа 4, остальные 0.'],
[3,'db01','Нужно найти заполненный раздел, изменения запрещены','Диагностика','uptime|df -h|free -m',1,'df показывает занятое место файловых систем. free показывает память.'],
[4,'r01','Для гостевой сети 10.37.5.0/24 выделен первый адрес шлюза','Адрес интерфейса','10.37.5.0|10.37.5.255|10.37.5.1',2,'В этой подсети .0 обозначает сеть, .255 — широковещательный адрес.'],
[4,'r01','Согласно схеме гостевой порт должен быть в VLAN 50','PVID ether5','10|50|1',1,'PVID назначает VLAN входящим нетегированным кадрам. Проверь таблицу VLAN.'],
[4,'r01','Для офиса зарезервированы адреса .1–.99 и .201–.254','Пул DHCP /24','1–254|200–254|100–200',2,'Диапазон выдачи не должен пересекаться с резервами.'],
[5,'monitor01','Оповещение должно срабатывать при заполнении диска свыше 90%','Триггер','used < 90|used > 90|free > 90',1,'Проверь срабатывание на 91% и восстановление на 89%.'],
[5,'nas01','Плановое обслуживание с 02 до 03. Продолжай сбор метрик','Режим','Удалить узел|Отключить агент|Обслуживание со сбором',2,'Задай окно обслуживания и проверь возврат уведомлений после него.'],
[6,'docker01','Данные должны пережить пересоздание контейнера','Хранилище','Слой контейнера|Именованный том|tmpfs',1,'Именованный том существует отдельно от контейнера. Резервная копия всё равно нужна.'],
[6,'docker01','Дай доступ только локальному прокси на порту 8080 к приложению на 80','Публикация порта','0.0.0.0:8080:80|127.0.0.1:80:8080|127.0.0.1:8080:80',2,'Указывают адрес хоста, порт хоста и затем порт контейнера.'],
[6,'app01','Деплой остановлен. Нужен вывод приложения без перезапуска','Действие','docker restart api|docker logs api|docker stop api',1,'Журнал помогает найти причину без изменения состояния приложения.'],
[7,'log01','Найди неудачные попытки входа Windows','Event ID','4624|4634|4625',2,'4625 означает отказ входа, 4624 — успешный вход. Сопоставь время и источник.'],
[7,'log01','Сравни события двух филиалов с разными часовыми поясами','Временная шкала','Локальное время без зоны|Привести к UTC|Дата без времени',1,'Сохраняй исходное время с зоной и сравнивай нормализованные метки.']
];
const teams=['Продажи','Финансы','Логистика','Поддержка','ИТ'],rights=['Сотрудники','Отчёты · чтение','Поддержка','Управление'];
const staff=Array.from({length:50},(_,i)=>({id:'U'+String(i+1).padStart(3,'0'),name:'Анна Илья Мария Олег Елена Павел Дарья Максим Ирина Артём'.split(' ')[i%10]+' '+'Ким Ли Кравчук Шевченко Бондарь'.split(' ')[Math.floor(i/10)],team:teams[i%5],role:['Менеджер','Бухгалтер','Координатор','Оператор','Инженер'][i%5]}));
function words(){
 if(dict)return dict;const map=new Map();
 function add(items,path){for(const x of items||[]){if(!Array.isArray(x)||typeof x[0]!=='string'||typeof x[1]!=='string')continue;const k=x[0].trim().toLowerCase();if(k&&!map.has(k))map.set(k,[x[0],x[1],path||'lesson/'+x[2]])}}
 add(media.glossary);media.sysadmin30?.lessons.forEach((l,i)=>add(l.terms,'sysadmin/lesson-'+i));media.dstu27?.lessons?.forEach((l,i)=>add(l[2],'dstu/read/'+i+'/0'));
 return dict=[...map.values()].sort((a,b)=>a[0].localeCompare(b[0],'ru'))
}
const verdict=['Инцидент','Штатная активность','Нужна проверка'],levels=['Низкая','Средняя','Высокая','Критическая'];
function jobs(){
 if(queue)return queue;const a=media.company31?.tickets||[],b=media.cdc34?.cases||[],c=media.sysadmin30?.labs||[];
 const it=a.map(t=>[t.host,t.title,t.report,t.priority,t.steps.map(([q,o,k])=>[q,o.map(x=>x[0]),k,o[k][1],o.map(x=>x[1])]),'company/'+t.id]);
 const soc=b.map(t=>['log01',t.title,t.brief+'\n'+t.events.map(x=>x.join(' · ')).join('\n'),({critical:1,high:1,medium:2,low:3})[t.priority]||2,[['Как классифицировать?',verdict,['incident','benign','review'].indexOf(t.classification),t.verdictWhy],['Тяжесть события',levels,['low','medium','high','critical'].indexOf(t.severity),t.severityWhy],['Действие дежурного',...t.response]],'cdc/'+t.id]);
 const labs=c.map((l,i)=>['ws'+(i+1),l.title,l.case,2,l.steps.map(([q,keys,why])=>[q,keys,-1,why]),'sysadmin/lab-'+i]);
 const tasks=configs.map(([app,host,title,k,opts,ok,why],i)=>[host,title,apps[app]+' · '+k,i%3+1,[[k,opts.split('|'),ok,why]],'shift/config-'+i]);
 const out=[];for(let i=0;i<10;i++)out.push(...it.slice(i*2,i*2+2),...tasks.slice(i*2,i*2+2),...labs.slice(i,i+1),...soc.slice(i*5,i*5+5));out.push(...labs.slice(10));return queue=out
}
const tabs=[['','Обзор'],['queue','Заявки'],['lab','Инфраструктура'],['staff','Сотрудники'],['book','Справочник'],['repeat','Повторение'],['career','Карьера']];
const tips=[
 ['Linux','df -h · место на диске\nfree -h · оперативная память\nsystemctl status nginx · состояние службы\njournalctl -u nginx -n 20 · последние 20 записей\nls -la · скрытые файлы и разрешения'],
 ['PowerShell','Get-Service · службы\nGet-Process · процессы\nGet-WinEvent -LogName System -MaxEvents 20 · журнал системы\nGet-NetIPConfiguration · адреса интерфейсов\nResolve-DnsName portal.lab · проверка DNS'],
 ['Порты и протоколы','22 TCP · SSH, удалённая консоль\n25 TCP · SMTP, передача почты\n53 UDP/TCP · DNS, имена\n67/68 UDP · DHCP, адреса\n80 TCP · HTTP\n123 UDP · NTP, время\n389 TCP/UDP · LDAP, каталог\n443 TCP · HTTPS, веб с TLS\n445 TCP · SMB, файлы\n3389 TCP/UDP · RDP, рабочий стол'],
 ['Ошибки Windows','0x80070005 · доступ запрещён. Проверь права на объект.\n0x80070002 · файл не найден. Проверь путь и наличие файла.\n0x80070070 · недостаточно места. Проверь целевой диск.\n0x80070035 · сетевой путь не найден. Проверь DNS и доступность ресурса.\n0x80070422 · служба отключена. Проверь тип запуска и политику.'],
 ['Шаблон заявки','Номер и время\nЗаявитель и затронутый сервис\nВлияние и приоритет\nПроверки и результат\nРешение и подтверждение пользователя'],
 ['Шаблон инцидента','Время и часовой пояс\nИсточник и объект\nПодтверждённые факты\nГипотезы\nДействия и согласование\nСледующая проверка'],
 ['Шаблон изменения','Цель и ответственный\nСогласование и окно работ\nРиски\nРезервная копия\nПлан изменения\nПроверка и откат']
];
const completed=v=>Object.values(v.tickets||{}).filter(x=>x.done).length;
function home(root,S){
 const v=S.meta?.shift37||{};if(v.hide)return;
 const a=div(root,'widget37');root.querySelector('.academy-tracks')?.after(a);
 tile(a,'Стажировка',completed(v)+' заявок закрыто','shift');tile(a,'На повторение',due(v).length+' сегодня','shift/repeat');tile(a,'Инфраструктура',Object.keys(v.solved||{}).length+' / 20 настроек','shift/lab')
}
function due(v){return Object.entries(v.reviews||{}).filter(([,x])=>x.due<=day()).map(([k])=>k)}
function decorate(A,S,route){
 document.body.classList.toggle('still37',S.meta?.shift37?.still===true);
 if(document.fullscreenElement===A)document.exitFullscreen().catch(()=>{});A.classList.remove('expand37');
 for(const [i,n] of [...A.querySelectorAll('.sa-module')].entries()){if(!n.querySelector('.ico37'))n.prepend(el(document.createDocumentFragment(),'span',['▦','◎','⌘','⊞','◈','⬡','▤','◴','⚙','◇','✉','★'][i%12],'ico37'))}
 if(['studio','homelab','sysadmin','cdc'].includes(route)&&A.querySelector('textarea,.hl-check,.sa-section,.cdc-field'))full(A)
}
function full(p){
 const b=btn(p,'Развернуть',async()=>{if(document.fullscreenElement){await document.exitFullscreen();return}try{await p.requestFullscreen();b.textContent='Свернуть'}catch{p.classList.toggle('expand37');b.textContent=p.classList.contains('expand37')?'Свернуть':'Развернуть'}});
 b.classList.add('full37');p.prepend(b);p.onfullscreenchange=()=>b.textContent=document.fullscreenElement?'Свернуть':'Развернуть'
}
function render({A,C,S,save,lessonDone},id=''){
 clearInterval(timer);A.replaceChildren();const root=div(A,'dash20 hub36 pro37'),head=div(root,'pad37 card');
 const v=S.meta?.shift37||{},list=jobs(),mode=v.level||0;
 el(head,'div','KERNVIK   /   4.5    ·    IT OPERATIONS','eyebrow');el(head,'h1','Стажировка');
 const nav=row(head);for(const [k,t] of tabs)link(nav,t,'shift'+(k?'/'+k:''),id===k);
 const warn=el(head,'p','','warn36');warn.setAttribute('role','status');
 function write(){S.meta??={};S.meta.shift37=v;save();if(window.KVProgress?.writable?.()===false)warn.textContent='Не удалось сохранить. Проверь место на устройстве.'}
 function set(k,x){v[k]=x;write()}
 function again(){render({A,C,S,save,lessonDone},id)}
 const data=i=>v.tickets?.[i]||{step:0,bad:0},idx=Number(id.split('-')[1]),path=i=>'shift/job-'+i;
 const levels37=['Новичок','Стажёр','Junior','Специалист'];
 function schedule(k,good){
  v.reviews??={};const stage=good?Math.min(4,(v.reviews[k]?.stage??-1)+1):0;
  v.reviews[k]={stage,due:day()+[1,3,7,14,30][stage],failed:!good}
 }
 function chart(p){
  const g=div(p,'bars37');for(let i=0;i<10;i++){const n=list.slice(i*10,i*10+10).filter((_,j)=>data(i*10+j).done).length;const a=el(g,'a');a.href='#shift/day-'+i;el(a,'b',n);const bar=div(a);bar.style.height=5+n*8+'px';el(a,'small','С'+(i+1))}
 }
 if(!id){
  const lead=div(root,'lead20'),main=div(lead),count=completed(v),next=list.findIndex((_,i)=>!data(i).done);
  el(main,'div','ПУЛ ЗАЯВОК   /   IT + SOC','eyebrow');el(main,'h2',next<0?'Все смены закрыты':'Смена '+(1+Math.floor(next/10))+' · дежурство');
  el(main,'p','Распредели приоритеты, настрой сервисы и составь отчёт. Все действия происходят в учебной компании.');
  const r=row(main);link(r,'К смене','shift/day-'+Math.max(0,Math.floor(next/10)),true);link(r,'Короткое занятие','shift/repeat');
  const dial=el(lead,'a',null,'dial20');dial.href='#shift/queue';dial.style.setProperty('--arc',Math.round(100*count/(list.length||1))+'%');const a=el(dial,'span');el(a,'b',count);a.append('из '+list.length);
  const panel=box(root,'Режим работы');
  select(panel,'Сложность новых заявок',levels37,mode,n=>{set('level',n);again()});
  el(panel,'p',['Подсказки перед каждым действием и разбор выбора.','Частичная подсказка по запросу.','Самостоятельное решение с разбором после попытки.','На этап даётся 90 секунд. Просрочка увеличивает время решения.'][mode]);
  for(const [k,t] of [['still','Отключить анимации'],['hide','Убрать виджеты стажировки с главной']]){const l=el(panel,'label',null,'toggle36'),c=el(l,'input');c.type='checkbox';c.checked=!!v[k];l.append(t);c.onchange=()=>{set(k,c.checked);document.body.classList.toggle('still37',!!v.still)}}
  const b=box(root,'Закрытые заявки по сменам');chart(b);const g=grid(b);
  tile(g,'Справочник',words().length+' терминов','shift/book');tile(g,'Разбор ошибок',due(v).length+' на сегодня','shift/repeat');tile(g,'Центр карьеры','Резюме и интервью','shift/career');
  if(list.length<100)link(row(b),'Обновить неполную копию','ready');return
 }
 const shift=i=>list.slice(i*10,i*10+10).map((_,j)=>j+i*10),elapsed=i=>shift(i).reduce((n,j)=>n+(data(j).time||0),0),sla=i=>[0,90,240,480][list[i][3]],time=n=>String(9+Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
 if(id==='queue'||id.startsWith('day-')){
  const b=box(root,'Диспетчерская');el(b,'p','Смена начинается в 09:00. Все заявки поступают одновременно. Срок решения по SLA для P1 — 90 минут, P2 — 240, P3 — 480. Действие занимает 8 учебных минут, ошибка добавляет ещё 12.');
  if(id==='queue'){const g=grid(b);for(let i=0;i<Math.ceil(list.length/10);i++)tile(g,'Смена '+(i+1),shift(i).filter(j=>data(j).done).length+' закрыто · '+time(elapsed(i)),'shift/day-'+i);return}
  const ids=shift(idx),done=ids.filter(i=>data(i).done),late=done.filter(i=>data(i).finish>sla(i)),bad=ids.reduce((n,i)=>n+data(i).bad,0),score=Math.max(0,done.length*10-bad*2-late.length*3);
  el(b,'h3','Смена '+(idx+1)+' · '+time(elapsed(idx))+' · '+done.length+'/'+ids.length);
  const g=grid(b);for(const i of ids){const j=list[i];tile(g,(data(i).done?'✓ ':'')+'P'+j[3]+' · #'+(i+1)+' · '+j[1],j[0]+' · до '+time(sla(i))+(data(i).done?' · закрыто '+time(data(i).finish):''),path(i))}
  const report=['Смена '+(idx+1)+' · '+score+'/100','Ошибки — '+bad+' · нарушений SLA по закрытым — '+late.length,late.length?'Сначала обрабатывай критичные заявки P1.':'Контролируй остаток времени при выборе следующей заявки.',...ids.map(i=>list[i][1]+' · '+(data(i).done?time(data(i).finish):'открыта')+' · ошибок '+data(i).bad)].join('\n');
  el(b,'h3',done.length===10?'Итоги смены':'Промежуточный отчёт');el(b,'p',report.split('\n').slice(0,3).join('\n'),'text36');
  const note=el(b,'textarea');note.placeholder='Что сделано, какие риски остались, что передать следующей смене';note.maxLength=2000;note.value=v.notes?.[idx]||'';note.onchange=()=>{v.notes??={};v.notes[idx]=note.value;write()};
  btn(row(b),'Скачать отчёт',()=>download('shift-'+(idx+1),report+'\n'+note.value),true);return
 }
 if(id.startsWith('job-')&&list[idx]){
  const [host,title,body,priority,steps,source]=list[idx],s=data(idx),d=Math.floor(idx/10),b=box(root,'#'+(idx+1)+' · '+title);
  const r=row(b);link(r,'← Смена '+(d+1),'shift/day-'+d);link(r,'Исходный практикум',source);
  el(b,'p',host+' · P'+priority+' · '+time(elapsed(d))+' / срок '+time(sla(idx))+' · '+levels37[s.mode??mode]);
  const reporter=staff[idx%50];link(r,'Контакт · '+reporter.id+' · '+reporter.name,'shift/staff-'+(idx%50));
  el(b,'p',body,'text36');const area=div(b);
  const commit=()=>{v.tickets??={};v.tickets[idx]=s;write()};
  function draw(){
   clearInterval(timer);area.replaceChildren();if(s.last)el(area,'p',s.last,'feedback37');
   if(s.done){el(area,'h3','✓ Закрыто в '+time(s.finish)+' · '+(s.finish<=sla(idx)?'SLA соблюдён':'Срок превышен'));el(area,'p','Ошибок — '+s.bad);link(area,'Вернуться в смену','shift/day-'+d,true);return}
   const [q,options,k,why,feedback]=steps[s.step],level=s.mode??mode;
   el(area,'h3',(s.step+1)+' / '+steps.length+' · '+q);
   if(level===0)el(area,'p','Разбор шага · '+why+' Ориентир — '+options[Math.max(0,k)]);
   if(level===1)btn(area,'Подсказка',function(){this.disabled=true;el(area,'p',why)});
   function answer(ok,msg,timeout=false){
    if(!timeout&&s.until&&Date.now()>=s.until)return answer(false,why,true);
    s.mode=level;s.time=(s.time||0)+(ok?8:20);s.until=null;
    if(ok){s.step++;s.last='Верно. '+why;if(s.step===steps.length){s.done=true;s.finish=elapsed(d)+(v.tickets?.[idx]===s?0:s.time)}}
    else{s.bad++;s.last=(timeout?'Время истекло. ':'Решение не принято. ')+(msg||why)+' Потеряно 12 дополнительных минут.';schedule('job-'+idx,false)}
    commit();draw()
   }
   if(level===3){s.mode=3;if(!s.until){s.until=Date.now()+90000;commit()}const t=el(area,'b');const tick=()=>{if(!area.isConnected){clearInterval(timer);return}const left=Math.ceil((s.until-Date.now())/1000);if(left<=0)answer(false,why,true);else t.textContent='Осталось '+left+' с'};timer=setInterval(tick,500);if(s.until<=Date.now()){answer(false,why,true);return}tick()}
   if(k===-1){const f=el(area,'input');f.placeholder='Команда или короткий ответ';btn(row(area),'Проверить',()=>answer(options.some(x=>x.toLowerCase()===f.value.trim().toLowerCase()),why+' Ориентир — '+options[0]),true)}
   else options.forEach((x,i)=>btn(area,x,()=>answer(i===k,feedback?.[i])).className='answer36')
  }
  draw();return
 }
 if(id==='staff'||id.startsWith('staff-')){
  const b=box(root,'Каталог · 50 сотрудников'),f=el(b,'input');f.placeholder='Фамилия, отдел или ID';if(staff[idx])f.value=staff[idx].id;const g=div(b);
  f.oninput=()=>{g.replaceChildren();staff.forEach((x,i)=>{if(!Object.values(x).join(' ').toLowerCase().includes(f.value.toLowerCase()))return;
   const d=el(g,'details'),a=v.users?.[i]||{};d.open=idx===i;el(d,'summary',x.id+' · '+x.name+' · '+x.team);
   el(d,'p',x.role+' · WS-'+(i+1));const r=row(d),group=select(r,'Группа',rights,a.group||0,()=>{}),state=select(r,'Статус',['Активен','Отключён'],a.state||0,()=>{}),out=el(d,'p');
   function test(){out.textContent=a.state?'Вход заблокирован':a.group===1?'Отчёты доступны для чтения':a.group===3?'Расширенный доступ. Проверь согласование.':a.group===2?'Доступна очередь поддержки':'Базовый доступ'}
   btn(r,'Применить',()=>{a.group=+group.value;a.state=+state.value;v.users??={};v.users[i]=a;write();test()},true);test()
  })};f.oninput();return
 }
 if(id==='lab'||id.startsWith('config-')){
  full(root);const b=box(root,'Серверная · учебная сеть');
  el(b,'p','Выбери узел или задачу. Изменения действуют только в модели.');const net=div(b,'net37');
  const info=div(b,'info37'),rack=div(b,'rack37'),hosts=media.company31?.hosts||[];
  function hostView(h){info.replaceChildren();el(info,'h3',h.id+' · '+h.ip);el(info,'p',h.role+' · '+h.os+' · зависимости '+(h.depends||'нет'));const r=row(info);configs.forEach((x,i)=>{if(x[1]===h.id)link(r,x[2],'shift/config-'+i)});list.forEach((x,i)=>{if(x[0]===h.id&&i<10)link(r,'Заявка #'+(i+1),path(i))})}
  for(const [label,target] of [['Шлюз','shift/config-10'],['Коммутатор','hub/desk'],['Серверы','shift/lab'],['50 ПК','shift/staff'],['Принтер','shift/config-0']])link(net,label,target);
  for(const h of hosts){const a=btn(rack,h.id,()=>hostView(h));a.title=h.role;a.classList.toggle('fault37',configs.some((x,i)=>x[1]===h.id&&v.fault?.[i]))}
  if(configs[idx]){
   const [app,host,title,k,raw,ok,why]=configs[idx],setbox=box(root,apps[app]+' · '+host),opts=raw.split('|');
   el(setbox,'h3',title);const field=select(setbox,k,opts,v.settings?.[idx]??0,()=>{}),out=el(setbox,'p');out.setAttribute('role','status');
   if(mode===0)el(setbox,'p',why);
   btn(row(setbox),'Применить и проверить',()=>{const good=+field.value===ok;v.settings??={};v.settings[idx]=+field.value;v.fault??={};v.fault[idx]=!good;v.solved??={};if(good)v.solved[idx]=true;else schedule('config-'+idx,false);write();out.textContent=(good?'✓ Проверка пройдена. ':'⚠ Конфигурация не соответствует заданию. ')+why;
    [...rack.children].forEach((a,i)=>a.classList.toggle('fault37',configs.some((x,j)=>x[1]===hosts[i].id&&v.fault?.[j])))},true);
   if(app===1)link(row(setbox),'Учётные записи','shift/staff');if([3,4,7].includes(app))link(row(setbox),'Команды и журналы','hub/desk')
   root.insertBefore(setbox,b)
  }
  const g=grid(root);apps.forEach((name,n)=>{const a=div(g,'pad37 card');el(a,'h3',name);configs.forEach((x,i)=>{if(x[0]===n)tile(a,(v.fault?.[i]?'⚠ ':v.solved?.[i]?'✓ ':'')+x[1],x[2],'shift/config-'+i)})});link(row(root),'Конструктор сети','career/network');return
 }
 if(id==='book'||id.startsWith('term-')){
  const entries=words(),b=box(root,'Справочник · '+entries.length+' терминов');
  const calc=el(b,'details');el(calc,'summary','Калькулятор IPv4 / CIDR');
  const ip=el(calc,'input');ip.value='192.168.10.77/28';ip.setAttribute('aria-label','IPv4 с длиной префикса');const out=el(calc,'p',null,'text36');
  ip.oninput=()=>{
   const [addr,len,...extra]=ip.value.trim().split('/'),parts=addr.split('.'),n=Number(len);
   if(parts.length!==4||parts.some(x=>!/^\d{1,3}$/.test(x)||Number(x)>255)||extra.length||!/^\d{1,2}$/.test(len)||n>32){out.textContent='Введи адрес и префикс от 0 до 32, например 192.168.1.10/24';return}
   const value=parts.reduce((a,x)=>a*256+Number(x),0),size=2**(32-n),first=Math.floor(value/size)*size,last=first+size-1;
   const fmt=v=>[24,16,8,0].map(k=>(v>>>k)&255).join('.');
   out.textContent=['Маска · '+fmt(2**32-size),'Сеть · '+fmt(first)+'/'+n,n===32?'Один адрес':n===31?'Точка-точка · '+fmt(first)+' — '+fmt(last):'Широковещательный адрес · '+fmt(last)+'\nУзлы · '+fmt(first+1)+' — '+fmt(last-1),'Доступно адресов · '+(n>=31?size:size-2)].join('\n')
  };ip.oninput();
  const r=row(b);link(r,'Глобальный поиск','search');link(r,'Тренажёр подсетей','sysadmin/subnets');link(r,'Права Linux','sysadmin/permissions');
  const f=el(b,'input');f.type='search';f.placeholder='Слово или часть определения';if(entries[idx])f.value=entries[idx][0];
  const result=div(b);let limit=20;
  function paint(){result.replaceChildren();const term=f.value.trim().toLowerCase(),items=entries.filter(x=>!term||x.slice(0,2).join(' ').toLowerCase().includes(term)).sort((a,b)=>Number(b[0].toLowerCase()===term)-Number(a[0].toLowerCase()===term));
   el(result,'p','Найдено · '+items.length);for(const x of items.slice(0,limit)){const d=el(result,'details');d.open=x===entries[idx];el(d,'summary',x[0]);el(d,'p',x[1]);link(d,'К материалу',x[2])}
   if(items.length>limit)btn(result,'Ещё 20',()=>{limit+=20;paint()})
  }
  f.oninput=()=>{limit=20;paint()};paint();
  const cheats=box(root,'Шпаргалки и документация');tips.forEach(([t,body])=>{const d=el(cheats,'details');el(d,'summary',t);el(d,'p',body,'text36');btn(d,'Скачать TXT',()=>download(t,body))});b.insertBefore(cheats,result);return
 }
 if(id==='repeat'){
  const b=box(root,'Повторение · 1 / 3 / 7 / 14 / 30 дней');
  el(b,'p','Ошибки смен и настройки попадают сюда автоматически. После ошибки карточка вернётся завтра. Успешные повторы увеличивают интервал. Длительность занятия ориентировочная.');
  const r=row(b);let n=0,deck=[],correct=0;const area=div(b);
  function card(k){
   const [kind,number]=k.split('-'),i=+number;
   if(kind==='job'&&list[i]){const x=list[i];return [x[1],x[4].map(([q,o,j,why])=>q+' — '+o[Math.max(j,0)]+'. '+why).join('\n'),path(i)]}
   if(kind==='config'&&configs[i]){const x=configs[i];return [x[2],x[4].split('|')[x[5]]+' · '+x[6],'shift/config-'+i]}
   return words()[i]
  }
  const week=Math.floor((day()+3)/7),pool=words();
  function start(count,weekly=false){
   const active=due(v),offset=(weekly?week*10:day()*17)%Math.max(1,pool.length);
   for(let j=0;j<pool.length&&active.length<count;j++){const k='term-'+(j+offset)%pool.length;if(!v.reviews?.[k])active.push(k)}
   deck=active.filter(k=>card(k)).slice(0,count);n=correct=0;
   function draw(){area.replaceChildren();if(n===deck.length){el(area,'h3','Уверенные ответы · '+correct+' / '+n);if(weekly&&n){v.weeks??={};v.weeks[week]=[correct,n];write()}return}
    const k=deck[n],[q,a,target]=card(k);el(area,'h3',(n+1)+' / '+deck.length+' · '+q);
    btn(area,'Показать ответ',function(){this.remove();el(area,'p',a,'text36');const actions=row(area);
     for(const ok of [true,false])btn(actions,ok?'Помню':'Ещё раз',()=>{if(ok)correct++;schedule(k,ok);write();n++;draw()},ok);link(actions,'К теме',target)})
   }draw()
  }
  for(const [t,n] of [['Лёгкий · 5 мин',3],['10 мин',6],['15 мин',9]])btn(r,t,()=>start(n));
  btn(r,'Контрольная недели',()=>start(10,true),true);
  el(area,'p','К повторению · '+due(v).length+' · самооценка за неделю — '+(v.weeks?.[week]?.join(' / ')||'ещё нет'));
  const missed=Object.keys(v.reviews||{}).filter(k=>v.reviews[k].failed&&card(k));
  if(missed.length){const log=box(root,'Повторить ошибки');for(const k of missed){const [t,,p]=card(k);tile(log,t,'Через '+Math.max(0,v.reviews[k].due-day())+' дн.',p)}}
  link(row(root),'Карточки ИБ','memory');link(row(root),'Ошибки экзамена','hub/exam');return
 }
 if(id==='career'){
  const b=box(root,'Готовность к первой работе'),st=KVCareer.stats(S),sys=KVWork.sysStats(S);
  el(b,'p','Учебный ориентир по двум ролям. В расчёте равный вес имеют практика и твоя самооценка. Сверяй требования с конкретной вакансией.');
  const roles=['Junior SysAdmin','SOC L1'],requirements=[['TCP/IP, DHCP и DNS','Linux и Windows Server','AD и права доступа','Мониторинг и резервные копии'],['Сети и аутентификация','Журналы Windows и Linux','Проверка событий в SIEM','Оценка влияния и эскалация']];
  const paths=[['sysadmin/subnets','hub/desk','shift/staff','homelab'],['ib','hub/desk','career/siem','cdc']];
  const panels=div(b,'columns37');
  roles.forEach((role,i)=>{const a=div(panels,'pad37'),rating=el(a,'h3'),bar=el(a,'progress'),plan=div(a);bar.max=100;bar.setAttribute('aria-label',role);
   const practice=i?[KVCDC.stats(S).done/50,st.siem/6,st.known('ib')/300]:[(sys.done||0)/130,(sys.labs||0)/12,st.known('sa')/300];
   function update(){const missing=requirements[i].map((x,j)=>v.check?.[i+'-'+j]?null:j).filter(x=>x!=null);
    const pct=Math.round(50*(1-missing.length/4+practice.reduce((x,y)=>x+y,0)/3));rating.textContent=role+' · '+pct+'%';bar.value=pct;plan.replaceChildren();el(plan,'p','Следующий шаг');const k=missing[0];
    link(plan,k==null?'Проверить себя':requirements[i][k],k==null?'hub/exam':paths[i][k])
   }
   requirements[i].forEach((t,j)=>{const l=el(a,'label',null,'toggle36'),c=el(l,'input'),key=i+'-'+j;c.type='checkbox';l.append(t);c.checked=!!v.check?.[key];c.onchange=()=>{v.check??={};v.check[key]=c.checked;write();update()}});update()
  });
  const practice=box(root,'Собеседование с уточнениями'),controls=row(practice),qa=div(practice);
  for(const [i,title] of roles.entries())btn(controls,title,()=>{const bank=KVCareer.bank(i?'ib':'sa'),q=bank[Math.floor(Math.random()*bank.length)];if(!q)return;
   qa.replaceChildren();el(qa,'h3',q[2]);const draft=el(qa,'textarea');draft.placeholder='Ответ своими словами. Черновик останется здесь до ухода со страницы.';
   btn(qa,'Уточнить',function(){this.remove();el(qa,'h3',draft.value.trim().length<40?'Объясни выбор. Какой факт из темы «'+q[1]+'» его подтверждает?':'Как проверишь результат и что сделаешь, если гипотеза не подтвердится?');el(qa,'textarea');btn(qa,'Разбор',function(){this.remove();el(qa,'p',q[3]+' · '+q[4]);el(qa,'p','Сверь ответ с эталоном. Назови источник данных, проверку и безопасный следующий шаг.');link(qa,'Материал',q[5])})})
  });
  const cv=box(root,'Конструктор резюме'),name=el(cv,'input');name.placeholder='Имя · только для выгрузки';
  const role=select(cv,'Желаемая позиция',roles,0,()=>{}),bio=el(cv,'textarea');bio.placeholder='Образование, навыки и контакты. Не указывай пароли.';
  const projects=[...KVHomelab.portfolio(S),...KVCDC.portfolio(S)],out=el(cv,'textarea');out.placeholder='Здесь появится редактируемое резюме';const r=row(cv);
  btn(r,'Сформировать',()=>{const i=+role.value;out.value=[name.value,roles[i],bio.value,'Навыки',...requirements[i].filter((_,j)=>v.check?.[i+'-'+j]),'Учебная практика',...projects.map(([type,t])=>type==='SOC'?'Разобрал учебное событие «'+t+'», сопоставил доказательства и подготовил отчёт.':'Выполнил лабораторную «'+t+'» и проверил результат.'),completed(v)?'В учебной компании закрыл заявок — '+completed(v):''].filter(Boolean).join('\n')},true);
  btn(r,'Скачать TXT',()=>{if(out.value.trim())download('KERNVIK-CV',out.value);else out.focus()});link(r,'Портфолио','hub/portfolio');return
 }
 link(root,'Вернуться','shift')
}
function index(add){words().forEach(([t,d],i)=>add('Справочник',t,'shift/term-'+i,[d]));jobs().forEach(([h,t,d],i)=>add('Стажировка',t,'shift/job-'+i,[h,d]));tips.forEach(([t,d])=>add('Шпаргалки',t,'shift/book',[d]))}
return {jobs,render,home,index,decorate,faults:S=>configs.flatMap((x,i)=>S.meta?.shift37?.fault?.[i]?[[x[1],x[2],i]]:[]),init:m=>{media=m||{};dict=queue=null}}
})();
