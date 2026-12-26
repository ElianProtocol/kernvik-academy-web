'use strict';
window.KV44=(()=>{
let media;
const E=window.KVCareerEngine;
const el=(p,t,v,c)=>{const a=document.createElement(t);if(c)a.className=c;if(v!=null)a.textContent=v;p.append(a);return a};
const div=(p,c)=>el(p,'div',null,c),row=p=>div(p,'actions'),grid=p=>div(p,'grid44');
function btn(p,t,f,on=false){const a=el(p,'button',t,on?'primary':'');a.type='button';a.onclick=f;return a}
function link(p,t,to,on=false){const a=el(p,'a',t,'btn'+(on?' primary':''));a.href='#'+to;return a}
function tile(p,t,d,to){const a=el(p,'a',null,'tile44');a.href='#'+to;el(a,'strong',t);el(a,'small',d);return a}
function box(p,t){const a=div(p,'panel39');el(a,'h2',t);return a}
function field(p,t,v=''){const l=el(p,'label',t),f=el(l,'input');f.value=v;f.maxLength=160;return f}
function select(p,t,list,n,f){const l=el(p,'label',t),s=el(l,'select');list.forEach((v,i)=>s.add(new Option(v,i)));s.selectedIndex=n;s.onchange=()=>f(s.selectedIndex);return s}
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let owner;
function local(k){
 const uid=JSON.parse(localStorage.getItem('kv-cloud-session-v1'))?.user?.id;
 if(!uid||uid!==owner)throw Error('Сессия изменена');
 return 'kv44:'+uid+':'+k
}
function read(k,d){try{return JSON.parse(localStorage.getItem(local(k)))??d}catch{return d}}
function put(k,d){try{localStorage.setItem(local(k),JSON.stringify(d));return true}catch{alert('Не хватает места для сохранения стенда.');return false}}
const tabs=[['','Обзор'],['os','KERNVIK OS'],['net','Сети'],['career','Кампания'],['projects','Проекты'],['en','English'],['menu','Меню']];
const areas=[['Учёба','study','IT-фундамент','sysadmin','Сисадминство','ib','ИБ','campus/en','Английский'],['Практика','campus/os','Компьютер','campus/net','Полигон','homelab','Homelab','study/fix','Диагностика'],['Стажировка','campus/career','Кампания','shift','Смены','company','Компания','cdc','SOC'],['Медиа','watchlist','Видео ИБ','watchlist/sysadmin','Видео IT','ready','Загрузки'],['Повторение','memory','Память','study/cards','Карточки','study/exam','Экзамены'],['Карьера','campus/projects','Дипломы','pro/jobs','Первая работа','shift/career','Резюме'],['Аналитика','pro','Профиль','study/stats','Динамика','calendar','Время'],['Устройство','pro/device','Автокопии','pro/style','Стиль','campus/menu','Навигация','search','Поиск']];
const navs=[['sysadmin','Сисадмин'],['ib','ИБ'],['english','Английский'],['campus','Академия'],['campus/os','ОС'],['campus/net','Сети'],['campus/en','English'],['campus/career','Кампания'],['watchlist','Видео'],['study','Сегодня'],['pro','Профиль']];
const projects=[
 ['Офис на 50 сотрудников','Сети','Раздели продажи, бухгалтерию и ИТ. Оставь запас адресов для роста.','Схема VLAN, адресный план и таблица разрешённых связей','Покажи доступ к общему серверу и отсутствие связи между изолированными сегментами.','campus/net'],
 ['Домен учебной компании','Windows Server','Спроектируй OU, группы и политику для двух отделов.','Дерево каталога и матрица доступов','Сверь эффективные права сотрудника и результат применения GPO.','shift/staff'],
 ['Внутренний портал','Linux','Опиши запуск службы и расположение конфигурации.','Схема зависимостей и журнал запуска','Проверь ответ портала после остановки и повторного запуска службы.','campus/os'],
 ['Мониторинг офиса','Zabbix','Определи метрики доступности, диска и времени ответа.','Таблица порогов и маршрут уведомлений','Покажи срабатывание и закрытие тревоги на тестовых значениях.','shift/config-13'],
 ['Веб-приложение','Docker','Раздели приложение, данные и конфигурацию.','Схема контейнеров, томов и портов','Опиши проверку сохранности записи после пересоздания контейнера.','shift/config-15'],
 ['Восстановление файлов','Резервирование','Согласуй допустимую потерю данных и время простоя.','Расписание, места хранения и процедура возврата','Восстанови учебный файл в отдельную папку, сравни содержание и время.','sysadmin/lab-7'],
 ['Домашний SOC','Защита','Составь перечень источников журналов, полей и правил передачи.','Схема сбора и карточка сигнала','Проследи путь тестового события до панели аналитика.','career/siem'],
 ['Расследование','Blue Team','Выбери вымышленное событие и раздели факты и гипотезы.','Таймлайн с часовыми поясами и выводом','Подтверди вывод двумя источниками и укажи уровень уверенности.','cdc'],
 ['Защищённая инфраструктура','ИБ','Опиши активы, границы доверия и риски.','Матрица рисков и мер защиты','Для каждой меры укажи проверку и остаточный риск.','sysadmin/lab-9'],
 ['Инвентаризация','PowerShell и Bash','Собери перечень служб и их состояний в отчёт.','Сценарий, описание полей и образец вывода','Сравни результаты двух запусков и обработку отсутствующей службы.','sysadmin/lab-8']
];
const stages=[['Поддержка',20],['Help Desk',25],['Junior SysAdmin',30],['SysAdmin',30],['Стажёр ИБ',25],['SOC L1',30]];
function campaign(S){
 const m=S.meta||{},jobs=KV37.jobs(),out=[];
 function add(kind,i){
  const job=kind==='job',fix=kind==='fix',state=job?m.shift37?.tickets?.[i]:fix?m.learn38?.cases?.[i]:m.campus44?.projects?.[i];
  const ok=job?state?.done:fix?state?.pass:state?.finished;
  out.push({title:job?jobs[i][1]:fix?KV38.faults[i][0]:projects[i][0],path:job?'shift/job-'+i:fix?'study/case-'+i:'campus/project-'+i,ok,bad:job?state?.bad||0:fix?Math.max(0,(state?.attempts||0)-1):0})
 }
 jobs.forEach((x,i)=>{if(!x[5].startsWith('cdc/'))add('job',i)});
 for(const i of [0,1,2,3,4])add('project',i);
 for(let i=0;i<45;i++)add('fix',i);
 for(const i of [5,9,8,6,7])add('project',i);
 for(let i=85;i<90;i++)add('fix',i);
 jobs.forEach((x,i)=>{if(x[5].startsWith('cdc/'))add('job',i)});
 return out
}
function work(root,id,v,save,S){
 const i=+id.split('-')[1];
 if(id==='projects'){const b=box(root,'Десять дипломных проектов');el(b,'p','Подготовь проект, проведи проверку и оформи отчёт. Для развёртывания реальных служб понадобится ПК. Не добавляй пароли и рабочие данные.');const g=grid(b);projects.forEach(([t,k],n)=>tile(g,t,k+(v.projects?.[n]?.finished?' · ✓':''),'campus/project-'+n));return}
 if(id.startsWith('project-')&&projects[i]){
  const [t,k,task,artifact,test,path]=projects[i],b=box(root,t),d=v.projects?.[i]||{};
  el(b,'p',k+' · '+task);link(b,'К практике',path);
  const fields=['Цель и ограничения',artifact,test,'Вывод, риски и откат'],msg=el(b,'p');
  const inputs=fields.map((title,j)=>{const l=el(b,'label',title),a=el(l,'textarea');a.maxLength=3000;a.value=d[j]||'';a.onchange=()=>{if(d[j]===a.value)return;d[j]=a.value;d.finished=false;store()};return a});
  function store(){v.projects??={};v.projects[i]=d;save();msg.textContent=KVProgress.writable()?(d.finished?'✓ Самопроверка завершена':'Черновик сохранён'):'Скачай отчёт, запись недоступна.'}
  const actions=row(b);
  btn(actions,'Подтверждаю проверку',()=>{if(inputs.some(a=>a.value.trim().length<15)){msg.textContent='Опиши каждый этап минимум в 15 символах.';return}inputs.forEach((a,j)=>d[j]=a.value);d.finished=true;store()},true);
  btn(actions,'Скачать отчёт',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([[t,...fields.map((f,j)=>f+'\n'+inputs[j].value)].join('\n\n')],{type:'text/plain'}));a.download='project-'+(i+1)+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)});
  link(actions,'Все проекты','campus/projects');return
 }
 const list=campaign(S),done=list.filter(x=>x.ok).length,loss=list.reduce((n,x)=>n+x.bad,0),b=box(root,'Профессиональная кампания');
 if(list.length!==160){link(b,'Обновить учебную копию','ready');return}
 let start=0,rank=0;
 const parts=stages.map(([title,n],j)=>{const a=list.slice(start,start+n);start+=n;if(j===rank&&a.every(x=>x.ok))rank++;return a});
 el(b,'h3',stages[rank]?.[0]||'Кампания завершена');el(b,'p',done+' / 160 · '+Math.max(0,done*100-loss*10)+' баллов · репутация '+Math.max(0,Math.min(100,50+done-loss*2))+'/100');
 el(b,'p','Засчитываются работы из прежних разделов. За задание +100 баллов, ошибка стоит 10. Для повышения закрой весь этап.');
 parts.forEach((part,j)=>{const d=el(b,'details');d.open=j===rank;const n=part.filter(x=>x.ok).length;el(d,'summary',stages[j][0]+' · '+n+'/'+part.length);
 el(d,'blockquote','Руководитель · '+['Начни с масштаба проблемы и согласуй срок ответа.','Воспроизведи сбой и отдели причину от симптома.','Подготовь проверку и план возврата.','Проверь зависимости и влияние на пользователей.','Сопоставь источники и сохрани доказательства.','Укажи уверенность, влияние и маршрут эскалации.'][j]+(n<3?' Испытание — первые три работы.':' Испытание пройдено.'));
 const mail=el(d,'details');el(mail,'summary','Почта и планёрка');el(mail,'p','Входящие · '+(part.find(x=>!x.ok)?.title||'Все заявки закрыты')+'. Коллега спрашивает, что уже известно и когда ждать ответ.');
 const reply=el(mail,'textarea');reply.placeholder='Факты, следующий шаг и время связи';reply.value=v.mail?.[j]||'';reply.maxLength=900;
 btn(mail,'Ответить в симуляторе',()=>{v.mail??={};v.mail[j]=reply.value;save();el(mail,'p',/\d/.test(reply.value)&&reply.value.length>40?'Руководитель · Сверь срок с приоритетом и зафиксируй результат.':'Руководитель · Добавь конкретный срок и действие.')});
 const g=grid(d);part.forEach(x=>tile(g,x.title,x.ok?'✓ Выполнено':x.bad?'Ошибок · '+x.bad:'Открыть',x.path))})
}
const labNames=['Кабель','IPv4','Префикс','VLAN','Шлюз','Транк','DHCP','DNS','NAT','Веб-служба'];
function makeLab(i){
 const n=E.network(),z=40+Math.floor(i/10),k=i%10;
 for(const x of n.nodes){x.addr=x.addr.replace('10.40.','10.'+z+'.');x.interfaces=x.interfaces.map(([v,p])=>[v,p.replace('10.40.','10.'+z+'.')])}
 const [pc,second,server]=n.nodes;pc.gateway='10.'+z+'.10.1';second.gateway='10.'+z+'.20.1';second.vlan=n.links[1].vlan=20;server.gateway=pc.gateway;
 n.links.push({a:'SW1',b:'R1',mode:'trunk',vlan:10});n.dns=server.addr.split('/')[0];n.nat=n.web=n.dhcp=true;
 if(k===0)n.links.shift();if(k===1)pc.addr=server.addr;if(k===2)pc.addr=pc.addr.replace('/24','/16');if(k===3)pc.vlan=20;
 if(k===4)second.gateway='';if(k===5)n.links.pop();if(k===6){pc.addr='';n.dhcp=false}
 if(k===7)n.dns='';if(k===8)n.nat=false;if(k===9)n.web=false;return n
}
function network(root,id,v,save){
 const i=+id.split('-')[1];
 if(id==='net'||!labNames[i%10]||i>=50){
 const b=box(root,'Сетевой полигон · 50 лабораторных');el(b,'p','Десять типов неисправностей в пяти адресных планах. Перетаскивай узлы, меняй настройки и проверяй доступность.');link(b,'Свободный конструктор','career/net-free');
 for(let s=0;s<5;s++){const d=el(b,'details');d.open=!s;el(d,'summary','Филиал '+(s+1)+' · 10.'+(40+s)+'.0.0/16');const g=grid(d);labNames.forEach((t,j)=>{const n=s*10+j;tile(g,t,v.lab?.[n]?'✓ Пройдено':'Сценарий '+(n+1),'campus/lab-'+n)})}return}
 const k=i%10,z=40+Math.floor(i/10),key='net'+i,b=box(root,'№ '+(i+1)+' · '+labNames[k]),prefix='10.'+z+'.',a=prefix+'10.',c=prefix+'20.';
 let n=read(key,makeLab(i)),chosen=0;
 el(b,'p','1. Сверь схему. PC1 — '+a+'11/24, SRV1 — '+a+'20/24, VLAN 10. PC2 — '+c+'12/24, VLAN 20. Шлюзы — .1.');
 el(b,'p','2. '+['Соедини PC1 с SW1 в VLAN 10.','Устрани повтор IP у PC1.','Исправь маску PC1.','Сверь VLAN устройства и порта.','Укажи шлюз PC2.','Добавь trunk между SW1 и R1.','Включи DHCP и запроси адрес PC1.','Укажи адрес SRV1 для portal.lab.','Включи трансляцию адресов на шлюзе для выхода наружу.','Запусти веб-службу на SRV1.'][k]+' Затем проверь сеть.');
 const map=div(b,'map44'),edit=div(b),out=el(b,'p'),actions=row(b);
 const xy=[[15,24],[15,77],[83,22],[49,45],[83,78]];
 function commit(){put(key,n);draw()}
 function draw(){
  map.replaceChildren();edit.replaceChildren();out.textContent='';
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');map.append(svg);
  const coords=x=>x.xy||xy[n.nodes.indexOf(x)];
  for(const l of n.links){const line=document.createElementNS(svg.namespaceURI,'line');svg.append(line);[l.a,l.b].forEach((id,j)=>coords(n.nodes.find(x=>x.id===id)).forEach((v,m)=>line.setAttribute('xy'[m]+(j+1),v+'%')))}
  n.nodes.forEach((x,j)=>{const p=btn(map,x.id,()=>{chosen=j;draw()},chosen===j);
   function place(){p.style.left=coords(x)[0]+'%';p.style.top=coords(x)[1]+'%'}place();
   p.onpointerdown=ev=>{p.setPointerCapture(ev.pointerId);const r=map.getBoundingClientRect();p.onpointermove=t=>{if(Math.hypot(ev.clientX-t.clientX,ev.clientY-t.clientY)<5)return;x.xy=[(t.clientX-r.left)/r.width*100,(t.clientY-r.top)/r.height*100].map(v=>Math.max(14,Math.min(86,v)));place()};p.onlostpointercapture=()=>{p.onpointermove=null;if(x.xy){chosen=j;commit()}}}
  });
  const x=n.nodes[chosen];el(edit,'h3',x.id);const r=row(edit);
  if(x.addr||chosen<3){const ip=field(r,'IPv4 / CIDR',x.addr),gw=field(r,'Шлюз',x.gateway),vlan=field(r,'VLAN',x.vlan);btn(r,'Применить',()=>{x.addr=ip.value.trim();x.gateway=gw.value.trim();x.vlan=+vlan.value;commit()})}
  else if(x.interfaces.length)el(edit,'p',x.interfaces.map(a=>a.join(' → ')).join(' · '));
  const links=row(edit),dest=select(links,'Кабель к',n.nodes.map(x=>x.id),chosen===3?4:3,()=>{}),type=select(links,'Порт',['VLAN 10','VLAN 20','trunk'],chosen===1?1:chosen>=3?2:0,()=>{});
  btn(links,'Соединить',()=>{const y=n.nodes[dest.selectedIndex];if(!y||y===x||![x,y].some(u=>u.type==='switch')){out.textContent='Выбери другой узел и коммутатор.';return}n.links=n.links.filter(l=>![l.a,l.b].includes(y.id)||![l.a,l.b].includes(x.id));n.links.push({a:x.id,b:y.id,mode:type.selectedIndex===2?'trunk':'access',vlan:type.selectedIndex===1?20:10});commit()});
  const wires=row(edit);n.links.forEach((l,j)=>btn(wires,l.a+'–'+l.b+' · '+(l.mode==='trunk'?'trunk':l.vlan)+' ×',()=>{n.links.splice(j,1);commit()}));
  const services=row(edit);for(const t of ['dhcp','nat','web'])btn(services,t.toUpperCase()+(n[t]?' ✓':' ○'),()=>{n[t]=!n[t];commit()});
  btn(services,'Запрос DHCP',()=>{if(n.dhcp&&E.l2(n,'PC1','SRV1',10)){n.nodes[0].addr=a+'11/24';commit()}else out.textContent='Нет ответа DHCP.'});
  const dns=field(services,'DNS · portal.lab',n.dns);btn(services,'Записать DNS',()=>{n.dns=dns.value.trim();commit()})
 }
 btn(actions,'Проверить сеть',()=>{
  const results=['PC1','PC2'].map(x=>E.ping(n,x,'SRV1')),ok=results.every(x=>x.ok)&&n.dns===a+'20'&&n.web&&n.nat&&n.dhcp&&n.nodes.slice(0,3).every((x,j)=>x.addr===[a+'11/24',c+'12/24',a+'20/24'][j]);
  out.textContent=results.map((x,j)=>'PC'+(j+1)+' · '+x.why).join(' ')+(ok?' ✓ Зачёт. ARP → шлюз → DNS → TCP SYN → SYN-ACK → ACK.':' Проверь адресный план, DNS, DHCP, NAT и веб-службу.');
  map.classList.toggle('flow44',ok);if(ok){v.lab??={};v.lab[i]=true;save()}
 },true);
 btn(actions,'Сначала',()=>{if(confirm('Вернуть исходную схему этой задачи? Зачёт останется.')){n=makeLab(i);commit()}});link(actions,'Все задачи','campus/net');draw()
}
function desktop(root){
 const b=box(root,'KERNVIK OS'),dock=row(b),screen=div(b,'desk44');
 let pc=read('pc',{linux:E.terminal('linux'),ps:E.terminal('ps'),dns:true,boot:'SSD',log:[],rights:{}}),mode='linux';
 const store=t=>{if(t)pc.log=[new Date().toLocaleTimeString()+' · '+t,...pc.log].slice(0,50);put('pc',pc)};
 const apps=['Терминал','Файлы','Службы','Процессы','Журнал','BIOS','Снимки'];
 function open(i){
  screen.replaceChildren();const state=pc[mode],head=row(screen);el(head,'strong',apps[i]+' · '+(mode==='linux'?'Linux':'Windows'));btn(head,'Свернуть',()=>{screen.replaceChildren();btn(screen,'Вернуть окно',()=>open(i))});
  const r=row(screen);
  if(pc.boot!=='SSD'&&i<5){el(screen,'p','Нет загрузочного носителя. Выбери SSD в BIOS.');return}
  if(!i){const log=el(screen,'pre',state.history.slice(-8).map(x=>x.join(' ')).join('\n')),input=field(r,'Команда');log.textContent||='Введи help для списка команд. Это учебная модель. История сохраняется на устройстве. Не вводи пароли.';
   function run(){const line=input.value.trim();if(!line)return;const reply=E.runTerminal(state,line);log.textContent=(log.textContent+'\n> '+line+'\n'+reply).slice(-6000);input.value='';store(line)}
   input.onkeydown=e=>{if(e.key==='Enter')run()};btn(r,'Выполнить',run,true)
  }
  if(i===1){
   const paths=Object.keys(state.files),f=field(r,'Путь',paths[0]),text=el(screen,'textarea');text.maxLength=4000;text.value=state.files[paths[0]]?.text||'';
   const perm=select(r,'Доступ',['Чтение и запись','Чтение'],pc.rights[f.value]||0,()=>{});
   select(r,'Файл',paths,0,j=>{f.value=paths[j];text.value=state.files[f.value].text;perm.selectedIndex=pc.rights[f.value]||0});
   btn(screen,'Сохранить',()=>{const path=f.value.trim();if(!/^(\/|c:\/)[\w./-]+$/.test(path)||path.includes('..'))return alert('Нужен абсолютный путь в модели.');if(pc.rights[path]&&perm.selectedIndex===1)return alert('У файла режим чтения.');state.files[path]={text:text.value,mode:perm.selectedIndex?'444':'644'};pc.rights[path]=perm.selectedIndex;store('Запись '+path);open(i)});
   btn(screen,'Новая папка',()=>{const path=f.value.trim();if(/^(\/|c:\/)[\w./-]+$/.test(path)&&!state.dirs.includes(path)){state.dirs.push(path);store('Создан каталог '+path);open(i)}});el(screen,'p',state.dirs.join(' · '))
  }
  if(i===2||i===3){
   for(const k of [...Object.keys(state.services),'DNS']){const on=k==='DNS'?pc.dns:['active','Running'].includes(state.services[k]);const line=div(screen,'line39');el(line,'span',k+' · '+(on?(i===3?'CPU 2% · 32 МБ':'Запущена'):'Остановлена'));btn(line,on?'Остановить':'Запустить',()=>{if(k==='DNS')pc.dns=!on;else state.services[k]=mode==='linux'?(on?'inactive':'active'):(on?'Stopped':'Running');store(k+' · '+(on?'стоп':'старт'));open(i)})}
   btn(screen,'Открыть portal.lab',()=>el(screen,'p',!pc.dns?'DNS не отвечает':pc.linux.services.nginx==='active'?'HTTP 200 · портал работает':'Служба nginx остановлена'))
  }
  if(i===4)el(screen,'pre',pc.log.join('\n')||'Событий пока нет');
  if(i===5)select(r,'Загрузочный диск',['SSD','Пустой USB'],pc.boot==='SSD'?0:1,n=>{pc.boot=n?'USB':'SSD';store('Выбор носителя')});
  if(i===6){btn(r,'Записать снимок',()=>{if(!read('snap',null)||confirm('Заменить прошлый снимок модели?'))if(put('snap',pc))el(screen,'p','Снимок готов.')});btn(r,'Восстановить',()=>{const s=read('snap',null);if(s&&confirm('Вернуть состояние учебного компьютера?')){pc=s;store('Откат');open(0)}})}
 }
 select(dock,'Среда',['Linux','Windows'],0,n=>{mode=n?'ps':'linux';open(0)});apps.forEach((x,i)=>btn(dock,x,()=>open(i)));open(0);
 el(b,'p','Данные модели и снимок остаются на устройстве. Не вводи настоящие пароли. Задача — запусти nginx, проверь портал, останови DNS и сравни результат.')
}
const verbs=`check|checked|checked|checking|the report|проверять отчёт
read|read|read|reading|the message|читать сообщение
write|wrote|written|writing|a reply|писать ответ
send|sent|sent|sending|the file|отправлять файл
open|opened|opened|opening|the window|открывать окно
make|made|made|making|a plan|составлять план
find|found|found|finding|the address|находить адрес
take|took|taken|taking|a photo|делать снимок
buy|bought|bought|buying|a ticket|покупать билет
choose|chose|chosen|choosing|a date|выбирать дату`.split('\n').map(x=>x.split('|'));
const patterns=`Present Simple|Обычное действие. После I ставь начальную форму.|I $0 $4 every Monday.
Третье лицо|С he или she добавляй окончание -s. У глагола choose получится chooses.|She $0s $4 every week.
Отрицание|После do not оставь глагол без изменений.|I do not $0 $4 at work.
Вопрос|Вынеси Do перед you. В конце поставь вопросительный знак.|Do you $0 $4 at home?
Возможность|После can идёт начальная форма без to.|I can $0 $4 today.
Сейчас|Действие идёт прямо сейчас. Используй am и форму с -ing.|I am $3 $4 now.
Past Simple|Для завершённого действия в прошлом нужна вторая форма глагола. Yesterday означает вчера.|I $1 $4 yesterday.
Вопрос о прошлом|Did уже указывает на прошлое. Верни смысловой глагол в начальную форму.|Did she $0 $4 yesterday?
Отрицание в прошлом|После did not используй начальную форму.|We did not $0 $4 last week.
Намерение|Конструкция be going to показывает план на будущее.|We are going to $0 $4 tomorrow.
Будущее|Will выражает решение или обещание. После него используй начальную форму.|I will $0 $4 later.
Вежливая просьба|Could you звучит мягче прямого приказа. Please добавляет вежливости.|Could you please $0 $4?
Обязанность|Have to передаёт необходимость, вызванную обстоятельствами.|They have to $0 $4 before lunch.
Совет|Should даёт рекомендацию. Не добавляй to перед действием.|You should $0 $4 first.
Present Perfect|Have плюс третья форма связывают прошлое действие с результатом сейчас.|I have already $2 $4.
Ещё не|Yet в конце отрицания показывает, что действие всё ещё ожидается.|She has not $2 $4 yet.
Опыт|Have you ever спрашивает об опыте без точной даты.|Have you ever tried to $0 $4 online?
Past Continuous|Длительное действие в прошлом служит фоном для короткого события с when.|I was $3 $4 when you called.
Первое условное|Реальное будущее условие. После if используй настоящее, в результате — will.|If you $0 $4, I will help you.
Второе условное|Воображаемая ситуация. В условии используй прошедшее время, в результате — would.|If I had time, I would $0 $4.
Косвенный вопрос|Внутри вежливого вопроса порядок слов прямой. Не ставь там did.|Could you tell me why she $1 $4?
Косвенная речь|При передаче обещания из прошлого will часто меняется на would.|He said he would $0 $4.
Косвенная просьба|Ask someone to do something связывает просьбу с исполнителем.|My colleague asked me to $0 $4.
Последовательность событий|Past Perfect показывает действие, завершённое до другого момента в прошлом.|By the time you called, I had $2 $4.`.split('\n').map(x=>x.split('|'));
const levels=[['A0',0,30],['A1',30,90],['A2',90,170],['B1',170,270],['IT',270,320]];
function unit(i){
 if(i<30){const l=media.beginner?.lessons?.[i];return l&&[l.title,l.rule.join('\n\n'),...l.phrases[1]]}
 if(i>=270){const pair=media.englishLab?.topics?.[(i-270)%20],chunk=pair?.[1]?.[Math.floor((i-270)/20)];return chunk&&[pair[0]+' · '+chunk[0][0][0],chunk[0].map(x=>x.join(' — ')).join('\n'),chunk[1],chunk[2]]}
 const [t,r,p]=patterns[Math.floor((i-30)/10)],x=verbs[i%10];
 return [t+' · '+x[0],r+'\n\n'+x[0]+' → '+x[1]+' → '+x[2]+' · '+x[5]+'.\nФорма процесса — '+x[3]+'.',p.replace(/\$(\d)/g,(_,n)=>i%10===6&&n==='3'?'looking for':x[n]),media?.theory45?.translations?.[Math.floor((i-30)/10)]?.[i%10]||x[5]]
}
function english(root,id,v,save){
 if(id==='en'){
 const b=box(root,'Английский · от первых слов до B1');el(b,'p','30 вводных уроков, 24 грамматические темы по 10 упражнений и 50 технических разборов. Уровни обозначают сложность заданий. Для разговорной практики нужен собеседник.');
 link(b,'Устные задания и словарь','english');
 for(const [t,start,end] of levels){const d=el(b,'details');el(d,'summary',t+' · '+Array.from({length:end-start},(_,i)=>v.en?.[i+start]).filter(Boolean).length+' / '+(end-start));d.ontoggle=()=>{if(!d.open||d.children.length>1)return;const g=grid(d);for(let i=start;i<end;i++)tile(g,(v.en?.[i]?'✓ ':'')+(i-start+1)+' · '+(unit(i)?.[0]||'Обнови копию'),'Открыть','campus/en-'+i)}}
 return}
 const i=+id.split('-')[1],u=i>=0&&i<320&&unit(i);if(!u){link(root,'Обновить копию','ready');return}
 const [t,rule,line,ru]=u,b=box(root,(i+1)+' / 320 · '+t);el(b,'p',rule,'text39');el(b,'p',ru);
 const a=row(b),status=el(b,'p');
 btn(a,'Прослушать',()=>{const ss=window.speechSynthesis,voice=ss?.getVoices().find(x=>x.localService&&x.lang.startsWith('en'));if(!voice){status.textContent='Установи английский голос для офлайн-синтеза.';return}const phrase=new SpeechSynthesisUtterance(line);phrase.voice=voice;phrase.lang=voice.lang;ss.cancel();ss.speak(phrase)});
 const d=el(b,'details');el(d,'summary','Образец · произнеси вслух');el(d,'p',line);
 el(b,'h3','Собери предложение');const result=el(b,'p'),words=row(b),picked=[];
 const source=shuffle(line.split(/\s+/));
 function paint(){words.replaceChildren();result.textContent=picked.map(n=>source[n]).join(' ')||'Выбирай слова по порядку.';source.forEach((x,n)=>btn(words,x,()=>{picked.push(n);paint()}).disabled=picked.includes(n))}
 paint();btn(a,'Отменить слово',()=>{picked.pop();paint()});btn(a,'Проверить',()=>{if(result.textContent!==line.trim().replace(/\s+/g,' ')){status.textContent='Проверь порядок слов, время и знаки препинания.';return}v.en??={};v.en[i]=true;save();status.textContent='✓ Верно. Измени одно обстоятельство и повтори без подсказки.'},true);
 if(i<30)link(row(b),'Подробный урок','english/day'+i);else if(i>=270)link(row(b),'Технический словарь','english/terms'+(i-270)%20);
 link(a,'К разделам','campus/en');if(i<319)link(a,'Далее','campus/en-'+(i+1))
}
function tutor(ctx,route){
 const {A,C}=ctx,path=location.hash.slice(1),m=path.match(/^(study\/read-|sysadmin\/lesson-|lesson\/)(\d+)$/);if(!m)return;
 const i=+m[2],ib=route==='lesson',l=ib?C.lessons.find(x=>x.id===i):route==='study'?KV38.lesson(i):media.sysadmin30?.lessons?.[i];if(!l)return;
 const p=el(A,'details',null,'panel39 tutor44');A.prepend(p);el(p,'summary','Помощник по теме · '+l.title);
 const examples=ib?[l.goal,l.example,l.task]:[l.intro,l.practice[2],l.independent[0]];
 const x=div(p,'text39'),r=row(p);
 const show=(t,v)=>btn(r,t,()=>{x.textContent=v});
 show('Объясни проще',ib?l.goal+'\n'+l.example:l.terms.map(x=>x.join(' — ')).join('\n'));
 show('По шагам',examples.map((s,i)=>(i+1)+'. '+s).join('\n\n'));
 show(ib?'Разбор вопроса':'Типичная ошибка',ib?[l.quiz?.[0]?.q,l.quiz?.[0]?.options?.[l.quiz?.[0]?.correct],l.quiz?.[0]?.why].filter(Boolean).join(' · ')||l.example:l.error.join('\n'));
 show('Практика',ib?l.task:l.independent.join('\n'));
 const tip=[
 [/DNS|доменн.*им/i,'Адресная книга связывает имя контакта с номером. DNS помогает найти адрес по имени.','Сервис доступен по адресу, но имя не работает. Проверь ответ DNS и сравни его с ожидаемым адресом.'],
 [/сет|маршрут|VLAN|TCP|IP\b/i,'Внутри дома письмо относят прямо в квартиру. Для другого района нужен почтамт. В сети выбор между прямой доставкой и шлюзом зависит от маски.','Сравни адреса и префиксы компьютеров. Проверь локальный узел, затем шлюз и только затем удалённый сервис.'],
 [/прав|доступ|уч[её]тн|авториз/i,'Пропуск на проходной подтверждает личность. Какие двери он открывает, решают правила доступа.','Уточни, кто вошёл, к какому ресурсу обращается и какая операция запрещена. Сверь членство в группах.'],
 [/журнал|событ|инцидент|мониторинг/i,'Запись камеры показывает один ракурс. Другие камеры позволяют восстановить последовательность событий.','Сопоставь время, учётную запись и устройство в двух журналах. Запиши, что подтверждено и что осталось гипотезой.'],
 [/процесс|служб|Linux/i,'Программа похожа на рецепт, а процесс — на приготовление блюда. Один рецепт могут одновременно использовать разные повара.','Проверь состояние службы, последние сообщения журнала и доступность функции глазами пользователя.'],
 [/баз.*данн|SQL/i,'Строка справочника описывает один объект. Номер записи помогает различить однофамильцев.','Определи, что означает одна строка результата. Проверь на маленьком примере, не появились ли дубликаты после соединения таблиц.']
 ].find(([re])=>re.test(l.title));
 if(tip){show('Аналогия',tip[1]);show('На работе',tip[2])}
 const bank=KVCareer.bank(ib?'ib':'sa'),items=bank.filter(q=>q[5]===path||l.terms?.some(([t])=>t.length>=3&&q[2].toLowerCase().includes(t.toLowerCase())));
 if(items.length)btn(r,'На собеседовании',()=>{x.replaceChildren();for(const q of items.slice(0,4)){const d=el(x,'details');el(d,'summary',q[2]);el(d,'p',q[3]+' · '+q[4])}});
 btn(r,'Теория + стенд',()=>{let pane=p.querySelector('.pair44');if(pane){pane.remove();return}pane=div(p,'pair44');const text=div(pane);el(text,'p',examples.join('\n\n'),'text39');desktop(div(pane))})
}
function render(ctx,id=''){
 const {A,S,save}=ctx;A.replaceChildren();const root=div(A,'pro39 campus44'),head=div(root,'header39'),v=S.meta?.campus44||{},store=()=>{S.meta??={};S.meta.campus44=v;save()};
 el(head,'small','KERNVIK   /   4.5','tag39');el(head,'h1','Академия');const nav=row(head);
 for(const [k,t] of tabs)link(nav,t,'campus'+(k?'/'+k:''),id.split('-')[0]===k);
 if(id==='os')return desktop(root);
 if(id==='net'||id.startsWith('lab-'))return network(root,id,v,store);
 if(id==='en'||id.startsWith('en-'))return english(root,id,v,store);
 if(id==='career'||id.startsWith('project'))return work(root,id,v,store,S);
 if(id==='menu'){
 const b=box(root,'Нижнее меню планшета'),choices=read('menu',[0,1,2]);for(let i=0;i<3;i++)select(b,'Позиция '+(i+1),navs.map(x=>x[1]),choices[i],x=>{choices[i]=x;put('menu',choices);menu()});return}
 const inbox=box(root,'Задачи на сегодня'),g=grid(inbox);
 tile(g,'К повторению',Object.values(S.meta?.shift37?.reviews||{}).filter(x=>x.due<=Math.floor(Date.now()/86400000)).length+' карточек стажировки','shift/repeat');
 tile(g,'Кампания',campaign(S).filter(x=>x.ok).length+' из 160','campus/career');tile(g,'Сетевые лабораторные',Object.keys(v.lab||{}).length+' из 50','campus/net');tile(g,'Сегодня','Персональная программа','study');
 const cols=grid(root);for(const [title,...list] of areas){const b=box(cols,title);for(let i=0;i<list.length;i+=2)link(row(b),list[i+1],list[i])}
}
function menu(){const links=document.querySelectorAll('.kv-mobile-nav a');read('menu',[0,1,2]).forEach((x,i)=>{const a=links[i+1];if(a&&navs[x]){a.href='#'+navs[x][0];a.querySelector('span').textContent=navs[x][1];a.classList.toggle('active',location.hash===a.hash)}})}
function decorate(ctx,route){menu();if(route==='home'){const r=ctx.A.querySelector('.kv35-actions');if(r)link(r,'Академия 4.5','campus',true)}
 if(route==='english')ctx.A.prepend(link(ctx.A,'Английский · A0 → B1','campus/en',true));tutor(ctx,route);KV45.show(ctx,media,unit)}
function index(add){projects.forEach(([t,k,q],i)=>add('Дипломный проект',t,'campus/project-'+i,[k,q]));for(let i=0;i<320;i++){const u=unit(i);if(u)add('English',u[0],'campus/en-'+i,u.slice(1))}}
return {render,index,decorate,init:m=>{media=m||{};owner=JSON.parse(localStorage.getItem('kv-cloud-session-v1'))?.user?.id}}
})();
