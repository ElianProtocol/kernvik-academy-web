'use strict';
window.KV36=(()=>{
const e=(p,t,v,c)=>{const a=document.createElement(t);if(c)a.className=c;if(v!=null)a.textContent=v;p.append(a);return a};
const div=(p,c)=>e(p,'div',null,c),row=p=>div(p,'actions');
function link(p,title,path,on=false){const a=e(p,'a',title,'btn'+(on?' primary':''));a.href='#'+path;return a}
function button(p,title,fn,on=false){const a=e(p,'button',title,on?'primary':'');a.type='button';a.onclick=fn;return a}
function tile(p,path,title,sub){const a=e(p,'a');a.href='#'+path;e(a,'strong',title);e(a,'small',sub);return a}
function section(p,title){const a=e(p,'section',null,'card box36');e(a,'h2',title);return a}
function select(p,label,options,value,fn){
 const l=e(p,'label',label),s=e(l,'select');for(const [v,t] of options)s.add(new Option(t,v));s.value=value;s.onchange=()=>fn(s.value);return s
}
const day=(offset=0)=>{const d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const minutes=(S,i)=>Math.max(0,+S.calendar?.entries?.[day(-i)]?.minutes||0);
function series(S){
 let current=0,best=0,run=0,last;
 const days=Object.keys(S.calendar?.entries||{}).filter(k=>k<=day()&&S.calendar.entries[k]?.minutes>0).sort();
 for(const k of days){const n=Date.parse(k);run=n-last===86400000?run+1:1;best=Math.max(run,best);last=n}
 if(days.at(-1)===day()||days.at(-1)===day(-1))current=run;
 return {current,best,days:days.length}
}
function admin(root,S,s,mods,lessons,labs){
 const d=div(root,'dash20 sa36'),i=s.next,l=lessons[i],m=mods.findIndex(x=>x[2].includes(i)),pct=Math.round(100*s.done/s.total);
 const lead=e(d,'section',null,'lead20'),main=div(lead);
 e(main,'div','СИСАДМИНСТВО · МОДУЛЬ '+(m+1),'eyebrow');e(main,'h1',l.title);e(main,'p',mods[m][1]);
 const r=row(main);link(r,s.done===s.total?'Повторить урок':s.done?'Продолжить урок':'Начать урок','sysadmin/lesson-'+i,true);link(r,'Карта курса','sysadmin/map');
 const dial=e(lead,'a',null,'dial20');dial.href='#sysadmin/map';dial.style.setProperty('--arc',pct+'%');const a=e(dial,'span');e(a,'b',pct+'%');a.append('Курс IT');
 const strip=div(d,'strip20');tile(strip,'sysadmin/map','Уроки',s.done+' из '+s.total);tile(strip,'sysadmin/labs','Лаборатории',s.labs+' из '+labs.length);
 tile(strip,'calendar','За 7 дней',Array.from({length:7},(_,i)=>minutes(S,i)).reduce((x,y)=>x+y,0)+' мин · все курсы');tile(strip,'ready','Офлайн','Копия и загрузки');
 e(d,'h2','План на сегодня');const tasks=div(d,'tasks20');
 tile(tasks,'sysadmin/lesson-'+i,'01 · Теория',l.title);tile(tasks,'sysadmin/lab-'+m,'02 · Практика',labs[m].title);tile(tasks,'career/interview-sa','03 · Повторение','Вопросы собеседования');
 const actions=row(d);link(actions,'Карта навыков','hub/skills');link(actions,'Записать время','calendar');
 e(d,'h2','Быстрый доступ');const quick=div(d,'tasks20');
 for(const item of [['hub','Мой маршрут','План и наставник'],['sysadmin/labs','Практикум','12 сценариев'],['sysadmin/drills','Тренажёры','Подсети и права'],['homelab','Homelab','Домашний стенд'],['company/it','Виртуальная IT-компания','Заявки и смены'],['hub/desk','Рабочий стол','Linux и Windows'],['career','Career Mode','Подготовка к работе'],['knowledge','Моя база','Закладки и конспекты'],['watchlist/sysadmin','Видеотека','Видео и загрузки']])tile(quick,...item);
}
const prefs=S=>S.meta?.hub36||{};
function theme(S){const v=prefs(S);document.body.dataset.tint=['mint','blue','iris'].includes(v.tint)?v.tint:'mint';document.body.classList.toggle('compact36',!!v.compact)}
function home(root,S,panel,links){
 const v=prefs(S);if(v.hideStats)panel.querySelector('.kv35-metrics').hidden=true;
 const a=tile(links,'hub','Мой маршрут','Серия занятий · '+series(S).current+' дн.');a.className='kv35-shortcut';links.prepend(a);
 const first=root.querySelector('.track-'+(v.first==='english'?'english':v.first==='ib'?'ib':'sysadmin'));if(first)first.parentNode.prepend(first)
}
function download(name,text){const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),20000)}
const pages=[['','Наставник'],['skills','Навыки'],['interview','Собеседование'],['exam','Экзамен'],['desk','Рабочий стол'],['portfolio','Портфолио'],['series','Серии'],['backup','Копии'],['style','Оформление']];
let clock;
function render(ctx,id=''){
 clearInterval(clock);
 const {A,C,S,save,lessonDone,exportProgress}=ctx;
 A.replaceChildren();const root=div(A,'dash20 hub36'),head=div(root,'card box36');
 e(head,'div','KERNVIK  /  '+(window.KVRelease?.version||''),'eyebrow');e(head,'h1','Мой маршрут');
 const nav=row(head);for(const [key,name] of pages)link(nav,name,'hub'+(key?'/'+key:''),id===key);
 const warn=e(head,'p','','warn36');warn.setAttribute('role','status');
 let v=prefs(S);const commit=(key,fn)=>{const ok=window.KVWork.commitSection(S,save,key,fn);warn.textContent=ok?'':'Не сохранено. Повтори действие или сделай резервную копию.';return ok},write=patch=>{if(!commit('hub36',d=>Object.assign(d,patch)))return false;v=prefs(S);theme(S);return true};
 const again=()=>render(ctx,id),role=v.role==='sa'?'sa':'ib',roles=[['ib','SOC L1'],['sa','Junior SysAdmin']];
 function choose(p){const field=select(p,'Направление',roles,role,x=>{if(write({role:x}))again();else field.value=role})}
 const sys=KVWork.sysStats(S),st=KVCareer.stats(S),ib=C.lessons.filter(lessonDone).length;
 const bank=KVCareer.bank(role),sa=role==='sa',focus=KVCareer.focusStats(S,role,C),focusBank=focus.available?bank.filter(q=>focus.ids.includes(q[0])):[];
 const skills=sa?[[sys.done,sys.total,'Системное администрирование','sysadmin'],[sys.labs,12,'Практикум','sysadmin/labs'],[KVHomelab.stats(S).labs,30,'Homelab','homelab'],[st.network,4,'Сети','career/network']]:
 [[ib,C.lessons.length,'Основы ИБ','ib'],[KVCDC.stats(S).done,50,'Расследования','cdc'],[st.siem,6,'Анализ журналов','career/siem']];
 skills.push([st.terminal,30,'Терминалы','hub/desk']);if(focus.available&&focus.total)skills.push([focus.known,focus.total,sa?'Вопросы по профессии':'Доп. карточки ИБ · самооценка','career/interview-'+role]);
 const sorted=skills.filter(x=>x[1]).sort((a,b)=>a[0]/a[1]-b[0]/b[1]);
 const results=v.results?.[role],weak=focusBank.filter(q=>results?.errors?.includes(q[0])||st.state.questions?.[q[0]]?.known===false);
 if(id==='skills'){
  const box=section(root,'Карта компетенций');choose(row(box));e(box,'p','Доля выполненных заданий в учебных разделах. Общие терминалы учитываются в обоих направлениях.');
  if(!sa)e(box,'p','История полного банка ИБ: '+focus.fullKnown+'/'+focus.fullTotal+'. '+(focus.available?'Повторение: '+focus.repeatKnown+'/'+focus.repeatTotal+'; не входит в основной ориентир.':'Основной набор пока не определён — нужна полная учебная копия.'));
  for(const [done,total,name,path] of sorted){const a=tile(box,path,name,done+' из '+total+' · '+Math.round(done/total*100)+'%');a.className='meter36';const bar=e(a,'progress');bar.max=total;bar.value=done;bar.setAttribute('aria-label',name)}
  link(row(box),'Составить план','hub',true);return
 }
 if(id==='series'){
  const box=section(root,'Ритм занятий'),s=series(S),strip=div(box,'strip20');
  for(const [label,n] of [['Серия',s.current],['Рекорд',s.best],['Дней всего',s.days],['Цель',Math.max(1,7-s.current%7)]])tile(strip,'calendar',label,label==='Цель'?n+' дн. до рубежа':String(n));
  e(box,'p','Засчитываются дни с минутами в учебном календаре. До конца сегодняшнего дня серия за вчера сохраняется.');
  const grid=div(box,'days36');for(let i=27;i>=0;i--){const a=tile(grid,'calendar',day(-i).slice(8),minutes(S,i)+' м');a.title=day(-i);a.classList.toggle('studied',minutes(S,i)>0)}
  e(box,'h3','Достижения');for(const n of [3,7,14,30,60,100])e(box,'p',(s.best>=n?'✓ Получено':'○ Цель')+' · '+n+' дней подряд');
  link(row(box),'Записать занятие','calendar',true);return
 }
 if(id==='style'){
  const box=section(root,'Твоя главная'),bar=row(box);
  select(bar,'Акцент',[['mint','Мята'],['blue','Океан'],['iris','Ирис']],v.tint||'mint',x=>{if(!write({tint:x}))bar.querySelector('select').value=v.tint||'mint'});
  select(bar,'Первый курс',[['sysadmin','Сисадминство'],['english','Английский'],['ib','ИБ']],v.first||'sysadmin',x=>{if(!write({first:x}))bar.querySelectorAll('select')[1].value=v.first||'sysadmin'});
  for(const [k,name] of [['compact','Компактная главная'],['hideStats','Скрыть статистику на главной']]){const l=e(box,'label',null,'toggle36'),c=e(l,'input');c.type='checkbox';c.checked=!!v[k];c.onchange=()=>{if(!write({[k]:c.checked}))c.checked=!!v[k]};l.append(name)}
  link(row(box),'Открыть главную','home',true);return
 }
 if(id==='backup'){
  const box=section(root,'Центр резервных копий');
  e(box,'p','В JSON входят прогресс, календарь, заметки, отчёты, настройки маршрута и результаты. Файл открыт для чтения. Храни его в личной папке.');
  e(box,'p','Материалы курсов, файлы Termux, привязки видео и локальные сеансы тренажёров остаются на устройстве.');
  const r=row(box);button(r,'Скачать копию JSON',exportProgress,true);link(r,'Импорт в настройках','settings');link(r,'Диагностика устройства','ready');
  e(box,'h3','Проверить файл без замены данных');const f=e(box,'input');f.type='file';f.accept='.json';const result=e(box,'p');result.setAttribute('role','status');
  f.onchange=async()=>{try{const file=f.files[0];if(!file||file.size>30000000)throw Error();const x=JSON.parse(await file.text());if(![1,2,3,4,5,6].includes(x.version)||!x.lessons||!x.meta||Array.isArray(x.meta)||typeof x.meta!=='object'||typeof x.lessons!=='object')throw Error();result.textContent='Структура распознана. Записей уроков — '+Object.keys(x.lessons).length+', заметок — '+Object.keys(x.notes||{}).length+'. Импорт заменит прогресс. Сначала скачай текущую копию.'}catch{result.textContent='Не удалось распознать копию академии до 30 МБ.'}};return
 }
 if(id==='portfolio'){
  const box=section(root,'Учебное портфолио'),items=[...KVHomelab.portfolio(S),...KVCDC.portfolio(S)];
  e(box,'p','Завершённые работы · '+items.length+'. Отметь, что включить в подборку. Перед отправкой проверь текст на личные данные.');
  const chosen=new Set(),r=row(box),out=button(r,'Скачать подборку',()=>download('KERNVIK-portfolio.txt',['Учебные проекты KERNVIK',...Array.from(chosen,x=>x[0]+' · '+x[1]+'\n'+x[3])].join('\n\n')),true);out.disabled=true;
  link(r,'Лабораторные','homelab');link(r,'Расследования','cdc');
  if(!items.length)e(box,'p','Заверши лабораторную с проверкой или расследование с самопроверкой отчёта. Работа появится здесь автоматически.');
  for(const item of items){const [kind,title,path,text]=item,l=e(box,'label',null,'toggle36'),c=e(l,'input');c.type='checkbox';l.append(kind+' · '+title);c.onchange=()=>{if(c.checked)chosen.add(item);else chosen.delete(item);out.disabled=!chosen.size};
   const d=e(box,'details');e(d,'summary','Посмотреть работу');e(d,'p',text,'text36');link(d,'Открыть',path)}
  return
 }
 if(id==='desk'){
  const box=section(root,'Рабочий стол · учебная смена');e(box,'p','Вымышленная инфраструктура. Команды выполняются в локальной модели. Прогресс заданий общий с Career Mode.');
  const tools=div(box,'tools36'),screen=div(box,'screen36');
  const apps=window.KVSimulations?.data?.hub?.apps||[];
  if(!apps.length){e(box,'p','Учебные сценарии рабочего стола требуют обновлённой защищённой копии.');link(box,'Без интернета','ready',true);const t=e(box,'textarea');t.value=v.memo||'';t.maxLength=3500;t.placeholder='Заметки смены';t.onchange=()=>write({memo:t.value});button(row(box),'Сохранить заметки',()=>write({memo:t.value}));return;}
  function open(key){
   const app=apps.find(x=>x[0]===key)||apps[0];
   for(const b of tools.children)b.setAttribute('aria-pressed',String(b.value===app[0]));
   screen.replaceChildren();e(screen,'h3',app[1]);e(screen,'p',app[2]);
   if(key==='memo'){const t=e(screen,'textarea');t.value=v.memo||'';t.maxLength=3500;t.placeholder='Заметки смены без паролей и личных данных';t.onchange=()=>write({memo:t.value});button(row(screen),'Сохранить',()=>write({memo:t.value}));return}
   if(key==='logs'){
    const q=e(screen,'input');q.type='search';q.placeholder='Поиск по узлу, времени или событию';const list=div(screen,'logs36');
    const events=window.KVSimulations.data.hub.events;
    q.oninput=()=>{list.textContent=events.filter(x=>x.toLowerCase().includes(q.value.toLowerCase())).join('\n')||'Нет совпадений'};q.oninput();link(row(screen),'К расследованиям SIEM','career/siem',true);return
   }
   const frame=div(screen,'frame36');KVCareer.render(frame,S,save,'terminal-'+app[0],{C,lessonDone});
  }
  for(const [key,name] of apps)button(tools,name,()=>open(key)).value=key;
  open('linux');return
 }
 const shuffle=arr=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 if(id==='interview'||id==='exam'){
  const exam=id==='exam',box=section(root,exam?'Экзамен · 10 вопросов':'Пробное интервью');let session=v.session;
  if(!bank.length){e(box,'p','Банк вопросов отсутствует в копии.');link(box,'Проверить копию','ready');return}
  if(!exam){
   choose(row(box));e(box,'p','Ответь своими словами, сравни с эталоном и оцени себя. В начале подборки идут слабые вопросы основного набора; дубликаты курса доступны в полном банке.');
   if(!focusBank.length){e(box,'p','Нет доступных карточек основного набора. Прежняя история сохранена.');link(row(box),'Весь банк и повторение','career/interview-'+role);return}
   const list=[...weak.slice(0,1),...shuffle(weak.slice(1)),...shuffle(focusBank.filter(x=>!weak.includes(x)))].slice(0,5),area=div(box);let i=0,score=0;
   function ask(){
    area.replaceChildren();if(i===list.length){e(area,'h3','Уверенных ответов · '+score+' из '+i);button(area,'Новая пятёрка',again);return}
    const [key,topic,q,a,why,path]=list[i];e(area,'p',(i+1)+' / '+list.length+' · '+topic);e(area,'h3',q);const t=e(area,'textarea');t.placeholder='Твой ответ или ход рассуждений. Можно ответить вслух.';t.maxLength=2000;
    const reveal=button(area,'Сравнить с эталоном',()=>{reveal.remove();e(area,'h3',a);e(area,'p',why);const r=row(area);
     for(const ok of [true,false])button(r,ok?'Ответил уверенно':'Повторить',()=>{if(!commit('career32',c=>{c.questions??={};c.questions[key]={...c.questions[key],seen:true,known:ok}}))return;if(ok)score++;i++;ask()},ok);
     link(r,'Разобрать тему',path)},true)
   }
   ask();link(row(box),'Весь банк · '+bank.length,'career/interview-'+role);return
  }
  const lookup=k=>bank.find(x=>x[0]===k);
  if(session&&session.role===role&&(!Array.isArray(session.ids)||session.ids.length!==10||!session.answers||!Number.isFinite(session.until)||!session.ids.every(k=>lookup(k)&&Array.isArray(session.options?.[k])&&session.options[k].includes(k)&&session.options[k].every(lookup)))){
   e(box,'p','Эту попытку не удалось прочитать. Ранее завершённые экзамены сохранены.');button(box,'Сбросить незавершённую попытку',()=>{if(write({session:null}))again()});return
  }
  if(!session||session.role!==role){
   choose(row(box));e(box,'p','10 минут на попытку. Таймер идёт и при закрытой вкладке. Пропущенные вопросы считаются ошибками.');
   if(session){button(box,'Вернуться к текущей попытке',()=>{if(write({role:session.role}))again()});return}
   button(box,'Начать экзамен',()=>{
    const ids=shuffle(bank).slice(0,10).map(q=>q[0]),options={};
    for(const key of ids){
     const q=lookup(key),pool=shuffle(bank.filter(x=>x[1]===q[1])).concat(shuffle(bank)),choices=[key];
     for(const x of pool){if(!choices.some(k=>lookup(k)[3].trim().toLowerCase()===x[3].trim().toLowerCase()))choices.push(x[0]);if(choices.length===4)break}
     options[key]=shuffle(choices)
    }
    if(write({session:{role,ids,options,answers:{},until:Date.now()+600000}}))again()
   },true);
   if(results){
    e(box,'h3','Последняя попытка · '+results.score+' / 10');e(box,'p',new Date(results.at).toLocaleString('ru-RU'));
    for(const k of results.errors){const q=lookup(k);if(!q)continue;const d=e(box,'details');e(d,'summary',q[2]);e(d,'p','Твой ответ — '+(lookup(results.answers[k])?.[3]||'Пропущено'));e(d,'strong',q[3]);e(d,'p',q[4]);link(d,'Повторить тему',q[5])}
    link(row(box),'План по результатам','hub')
   }return
  }
  const timer=e(box,'h3'),area=div(box);let pos=Math.max(0,session.ids.findIndex(x=>!session.answers[x]));
  function finish(){clearInterval(clock);const errors=session.ids.filter(k=>session.answers[k]!==k);if(write({results:{...v.results,[role]:{score:session.ids.length-errors.length,errors,answers:session.answers,at:Date.now()}},session:null}))again();else timer.textContent='Время истекло или попытка завершена. Итог не сохранён; нажми Завершить ещё раз.'}
  function tick(){if(!root.isConnected){clearInterval(clock);return}const left=Math.ceil((session.until-Date.now())/1000);if(left<=0){finish();return}timer.textContent='Осталось '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' · отвечено '+Object.keys(session.answers).length+'/10'}
  function show(){
   area.replaceChildren();const k=session.ids[pos],q=lookup(k);e(area,'p',(pos+1)+' / 10 · '+q[1]);e(area,'h3',q[2]);
   for(const opt of session.options[k]){const b=button(area,lookup(opt)[3],()=>{if(Date.now()>=session.until)return finish();if(write({session:{...session,answers:{...session.answers,[k]:opt}}})){session=v.session;show();tick()}});b.className='answer36';b.setAttribute('aria-pressed',String(opt===session.answers[k]))}
   const r=row(area);button(r,'Назад',()=>{pos--;show()}).disabled=!pos;
   if(pos<9)button(r,'Дальше',()=>{pos++;show()},true);
   button(r,'Завершить',()=>{if(Object.keys(session.answers).length===10||confirm('Завершить с пропусками?'))finish()})
  }
  show();clock=setInterval(tick,1000);tick();return
 }
 const box=section(root,'Сегодня · '+new Date().toLocaleDateString('ru-RU',{day:'numeric',month:'long'})),controls=row(box);
 choose(controls);const duration=[30,60,90].includes(v.duration)?v.duration:30;
 const durationField=select(controls,'Время',[30,60,90].map(n=>[n,n+' минут']),duration,x=>{if(write({duration:+x}))again();else durationField.value=String(duration)});
 const next=sorted[0],why=weak.length?'На повторение — '+weak.length+' вопр. Начни с темы «'+weak[0][1]+'».':next?'Меньше всего выполнено в разделе «'+next[2]+'» — '+next[0]+' из '+next[1]+'.':'Выбери доступное направление.';
 e(box,'p',why+' План пересчитывается по прогрессу и последнему экзамену.');
 const queue=sorted.map(([a,b,label,path])=>[path,label,a+' из '+b+' выполнено']);
 if(weak.length)queue.unshift(['hub/interview','Повторить ошибки',weak[0][1]]);
 queue.push(['hub/exam','Контрольная попытка','10 вопросов с разбором'],['hub/interview','Технический разговор','Ответь на пять вопросов']);
 const tasks=queue.slice(0,duration/15),plan=v.plan?.date===day()?v.plan:{date:day()},marks=plan[role]||{};
 for(const [i,[path,title,sub]] of tasks.entries()){
  const line=div(box,'plan36'),c=e(line,'input');c.type='checkbox';c.checked=!!marks[path];c.setAttribute('aria-label','Выполнено · '+title);c.onchange=()=>{const current=v.plan?.date===day()?v.plan:{date:day()};if(!write({plan:{...current,[role]:{...current[role],[path]:c.checked}}}))c.checked=!!v.plan?.[role]?.[path]};
  tile(line,path,(i+1)+' · '+title,'15 мин · '+sub+' →')
 }
 const foot=row(box);link(foot,'Записать время','calendar');link(foot,'Карта навыков','hub/skills');link(foot,'Готовность к работе','career/ready');
 if(v.session)link(foot,'Вернуться к экзамену','hub/exam',true);
 const stats=div(root,'strip20');tile(stats,'hub/series','Серия',series(S).current+' дн.');tile(stats,'hub/exam','Экзамен',results?results.score+' / 10':'Нет попыток');tile(stats,'hub/portfolio','Работы',KVHomelab.stats(S).labs+KVCDC.stats(S).done+' завершено');tile(stats,'hub/desk','Рабочий стол','Учебная среда')
}
return {render,admin,home,theme}
})();
