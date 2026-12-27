(()=>{'use strict';
const E=window.KVCareerEngine,labels={sa:'Системное администрирование',ib:'Информационная безопасность',en:'Технический английский'},modes={linux:'Linux',ps:'PowerShell',cisco:'Cisco CLI'},roles=['Help Desk','Junior SysAdmin','SOC L1','Junior инженер ИБ'];
let data=null,company=null,saCourse=null,reviewRows=null;
const text=x=>typeof x==='string'&&x.length>0&&x.length<=20000,arr=(x,n)=>Array.isArray(x)&&x.length===n,unique=xs=>new Set(xs).size===xs.length;
const pathOK=p=>typeof p==='string'&&/^[a-z]+(?:\/[\w-]+){0,3}$/.test(p);
function valid(c,co){
 try{
 if(c?.version!==32||!['sa','ib','en'].every(k=>arr(c.banks?.[k],k==='en'?100:300)&&unique(c.banks[k].map(q=>q[0]))&&c.banks[k].every(q=>arr(q,7)&&q.every(text)&&new RegExp('^'+k+'-\\d{3}$').test(q[0])&&pathOK(q[5])&&['practice','theory'].includes(q[6]))))return false;
 if(!arr(c.shifts,6)||!unique(c.shifts.map(s=>s[0]))||!c.shifts.every(s=>arr(s,6)&&/^shift-\d\d$/.test(s[0])&&s.slice(1,4).every(text)&&arr(s[4],3)&&unique([...s[4],s[5]])&&[...s[4],s[5]].every(x=>co?.tickets?.some(t=>t.id===x))))return false;
 if(!Object.keys(modes).every(k=>arr(c.terminals?.[k],10)&&unique(c.terminals[k].map(t=>t[0]))&&c.terminals[k].every(t=>arr(t,5)&&t.every(text)&&/^[a-z]+-\d\d$/.test(t[0]))))return false;
 if(!arr(c.networks,4)||!unique(c.networks.map(n=>n[0]))||!c.networks.every(n=>arr(n,3)&&n.every(text)&&/^net-0[1-4]$/.test(n[0])))return false;
 return arr(c.siem,6)&&unique(c.siem.map(x=>x.id))&&c.siem.every(x=>/^log-\d\d$/.test(x.id)&&[x.title,x.description,x.hint,x.conclusion,x.code,x.secondCode].every(text)&&arr(x.events,18)&&unique(x.events.map(e=>e[0]))&&x.events.every(e=>arr(e,9)&&e.every(text)&&/^\d\d:\d\d:\d\d$/.test(e[1])&&['info','warning','high'].includes(e[7]))&&arr(x.evidence,6)&&x.evidence.every(id=>x.events.some(e=>e[0]===id))&&['host','user','ip'].includes(x.group)&&arr(x.options,3)&&x.options.every(o=>arr(o,2)&&o.every(text))&&[0,1,2].includes(x.correct))
 }catch{return false}
}
function targetCorrelation(c,rule,matches){return rule.code===c.code&&rule.group===c.group&&rule.count===4&&rule.minutes===5&&matches.some(m=>m.events.filter(e=>c.evidence.includes(e[0])).length>=4)}
function correlationLabel(s){return s.correlationExact52===true?'найдена (4 за 5 минут)':s.correlated===true||s.done===true?'историческая отметка':'нет'}
// Only authenticated lesson/review rows can establish an exact duplicate.
// Preserve case and answer punctuation (command syntax may be significant).
const promptKey=x=>typeof x==='string'?x.trim().replace(/\?$/,'').trim():'';
const answerKey=x=>typeof x==='string'?x.trim():'';
function canonicalIB(C,review){
 const index=new Map(),add=(id,q,a,why)=>{if(!Number.isInteger(id)||id<1||id>38||!promptKey(q)||!answerKey(a))return;const path='lesson/'+id,key=JSON.stringify([path,promptKey(q),answerKey(a)]);if(!index.has(key)||(!index.get(key).why&&why))index.set(key,{path,why:typeof why==='string'?why:''})};
 for(const lesson of Array.isArray(C?.lessons)?C.lessons:[]){for(const q of Array.isArray(lesson?.quiz)?lesson.quiz:[]){if(Array.isArray(q?.options)&&Number.isInteger(q.correct))add(lesson.id,q.q,q.options[q.correct],q.why)}}
 if(Array.isArray(review))review.forEach((rows,i)=>{if(Array.isArray(rows))for(const row of rows)if(Array.isArray(row))add(i+1,row[0],row[1],'')});
 return index;
}
function duplicateFor(q,index){return index.get(JSON.stringify([q[5],promptKey(q[2]),answerKey(q[3])]))||null}
function learningRows(bank,all,index){return all.filter(q=>bank!=='ib'||!duplicateFor(q,index)).slice().sort((a,b)=>(b[6]==='practice')-(a[6]==='practice'))}
function selectQuestions(bank,all,index,questions,topic,mode){
 const known=q=>questions?.[q[0]]?.known===true,rows=mode==='focus'?learningRows(bank,all,index):all;
 return rows.filter(q=>(!topic||q[1]===topic)&&(mode==='focus'||mode==='weak'?!known(q):mode==='known'?known(q):mode==='repeat'?bank==='ib'&&!!duplicateFor(q,index):true));
}
// Read-only distinct-card statistics for older dashboard/readiness routes.
// Missing authenticated course/review is unknown, never a new mandatory 300-card target.
function focusStats(S,role,C){
 const supported=['sa','ib','en'].includes(role),all=supported?(data?.banks?.[role]||[]):[],questions=S?.meta?.career32?.questions||{};
 const known=q=>questions[q[0]]?.known===true,seen=q=>questions[q[0]]?.seen===true;
 const complete=role!=='ib'||(Array.isArray(C?.lessons)&&new Set(C.lessons.filter(l=>Number.isInteger(l?.id)&&l.id>=1&&l.id<=38&&Array.isArray(l.quiz)&&l.quiz.length>0).map(l=>l.id)).size===38&&Array.isArray(reviewRows)&&reviewRows.length===38&&reviewRows.every(rows=>Array.isArray(rows)&&rows.length>0));
 const available=supported&&!!data&&complete;
 const index=available?canonicalIB(C,reviewRows):new Map(),main=available?learningRows(role,all,index):[],repeat=available&&role==='ib'?all.filter(q=>!!duplicateFor(q,index)):[];
 return Object.freeze({available,known:main.filter(known).length,seen:main.filter(seen).length,total:main.length,repeatKnown:repeat.filter(known).length,repeatTotal:repeat.length,fullKnown:all.filter(known).length,fullTotal:all.length,ids:Object.freeze(main.map(q=>q[0]))});
}
function explanationFor(q,canonical){
 const why=q[4],generic=/^(Сравни ответ с эталоном\. Для полного объяснения открой урок|Объясни своими словами и приведи пример применения\. В исходном уроке)/.test(why);
 if(!generic)return why;
 return canonical?.why||'Карточка для извлечения знаний из памяти. Полное объяснение и примеры — в связанном уроке ниже.';
}
function init(media){company=media?.company31;saCourse=media?.sysadmin30;reviewRows=media?.review;data=valid(media?.career32,company)?media.career32:null}
function el(p,tag,value,cls){const n=document.createElement(tag);if(value!=null)n.textContent=String(value);if(cls)n.className=cls;p.append(n);return n}
function btn(p,label,fn,primary=false){const b=el(p,'button',label,primary?'primary':'');b.type='button';b.onclick=fn;return b}
function link(p,label,path,primary=false){const a=el(p,'a',label,'btn'+(primary?' primary':''));a.href='#'+path;return a}
function section(root,title){const s=el(root,'section',null,'card sa-section');if(title)el(s,'h2',title);return s}
function actions(p){return el(p,'div',null,'actions career-actions')}
function progress(p,value,max,label){const b=el(p,'progress');b.max=max||1;b.value=Math.min(value,max||1);b.setAttribute('aria-label',label);return b}
function meter(p,v,max,title){const cell=el(p,'div',null,'sa-metric');el(cell,'strong',v+' / '+max);el(cell,'small',title);progress(cell,v,max,title)}
function select(p,label,items,val){const w=el(p,'label',label,'career-field'),s=el(w,'select');s.setAttribute('aria-label',label);for(const [v,t] of items)el(s,'option',t).value=v;s.value=String(val??items[0]?.[0]??'');return s}
function field(p,label,value='',type='text'){const l=el(p,'label',label,'career-field'),f=el(l,type==='textarea'?'textarea':'input');if(type!=='textarea')f.type=type;f.value=value;f.autocomplete='off';f.setAttribute('aria-label',label);return f}
function status(p,value=''){const e=el(p,'p',value,'muted career-status');e.setAttribute('role','status');return e}
function deviceKey(key){let owner='local';try{owner=JSON.parse(localStorage.getItem('kv-cloud-session-v1'))?.user?.id||owner}catch{}return 'kv-career32:'+owner+':'+key}
function deviceGet(key,fallback){try{const raw=localStorage.getItem(deviceKey(key));return raw?JSON.parse(raw):fallback}catch{return fallback}}
function deviceSet(key,v){try{localStorage.setItem(deviceKey(key),JSON.stringify(v));return true}catch{return false}}
function careerStats(S){
 const state=S.meta?.career32||{},known=k=>(data?.banks[k]||[]).filter(q=>state.questions?.[q[0]]?.known===true).length,seen=k=>(data?.banks[k]||[]).filter(q=>state.questions?.[q[0]]?.seen===true).length;
 return {known,seen,terminal:Object.values(state.terminalDone||{}).filter(v=>v===true).length,network:(data?.networks||[]).filter(n=>state.networkDone?.[n[0]]===true).length,siem:(data?.siem||[]).filter(c=>state.siem?.[c.id]?.done===true).length,shifts:(data?.shifts||[]).filter(s=>shiftDone(s,state.shifts?.[s[0]])).length,state}
}
function shiftDone(shift,s){return [...shift[4],shift[5]].every(id=>company.tickets.find(t=>t.id===id)?.steps.every((_,j)=>s?.tickets?.[id]?.steps?.[j]===true))}
function render(A,S,save,id,{C,lessonDone}={}){
 A.replaceChildren();const root=el(A,'div',null,'sa-page career32');
 const head=section(root);el(head,'div','KERNVIK ACADEMY · '+(window.KVRelease?.version||''),'eyebrow');el(head,'h1','Career Mode');el(head,'p','Подготовка к реальным рабочим задачам, собеседованиям и переходу в информационную безопасность. Все системы и журналы в тренажёрах учебные.','muted');
 const mainLinks=[['','Обзор'],['shifts','Смены'],['terminal','Терминалы'],['interview','Собеседования'],['network','Сети'],['siem','SIEM'],['plan','План'],['ready','Готовность']];
 const part=(id||'').split('-')[0],page=({shift:'shifts',net:'network',log:'siem'}[part]||part);
 const nav=actions(head);mainLinks.forEach(([k,label])=>link(nav,label,'career'+(k?'/'+k:''),(!id&&!k)||page===k));
 if(!data){el(head,'p','Для Career Mode требуется новая офлайн-копия. Ранее сохранённые уроки и видео остаются доступны.');link(head,'Обновить офлайн-копию','ready',true);return}
 const state=()=>S.meta?.career32||{},st=careerStats(S),ibIndex=canonicalIB(C,reviewRows),ibFocus=learningRows('ib',data.banks.ib,ibIndex);
 const writeNote=status(head);
 function write(fn){
  const u=window.KVProgress,oldMeta=S.meta,hadMeta=Object.hasOwn(S,'meta'),old=oldMeta?.career32,had=oldMeta!=null&&Object.hasOwn(oldMeta,'career32');
  let next;
  try{
   if(u?.writable?.()===false||u?.freshFor?.(S)===false)throw Error('stale');
   if(oldMeta!=null&&(typeof oldMeta!=='object'||Array.isArray(oldMeta))||old!==undefined&&(old===null||typeof old!=='object'||Array.isArray(old)))throw Error('shape');
   next=JSON.parse(JSON.stringify(old??{}));fn(next);
   const payload=JSON.stringify({...S,meta:{...(oldMeta||{}),career32:next}});
   if(typeof TextEncoder!=='undefined'&&new TextEncoder().encode(payload).byteLength>=950000||payload.length>=950000)throw Error('size');
   S.meta??={};S.meta.career32=next;
   if(save()===false||u?.writable?.()===false)throw Error('storage');
   writeNote.textContent='';return true
  }catch{
   if(next&&S.meta?.career32===next){if(oldMeta==null){if(hadMeta)S.meta=oldMeta;else delete S.meta}else if(had)S.meta.career32=old;else delete S.meta.career32}
   writeNote.textContent='Изменение не сохранено. Предыдущий прогресс не заменён. При необходимости обнови Академию или экспортируй данные.';return false
  }
 }
 const rerender=()=>render(A,S,save,id,{C,lessonDone});
 function navGrid(host,list){const grid=el(host,'div',null,'career-grid');for(const [route,title,desc,detail] of list){const a=el(grid,'a',null,'career-tile');a.href='#career/'+route;el(a,'h3',title);el(a,'p',desc,'muted');el(a,'strong',detail+' →')}return grid}
 if(!id){const metrics=el(head,'div',null,'sa-metrics career-metrics');meter(metrics,st.known('sa')+st.known('ib')+st.known('en'),700,'Вопросы · знаю');meter(metrics,st.terminal,30,'Терминалы');meter(metrics,st.shifts,6,'Рабочие смены');meter(metrics,st.siem,6,'SIEM-кейсы');meter(metrics,st.network,4,'Сетевые лаборатории');
  navGrid(section(root,'Карьера и практика'),[['shifts','Рабочие смены','Очереди заявок, бизнес-приоритеты, новые инциденты и итог смены.','6 смен'],['terminal','Виртуальные терминалы','Работа с учебными файлами, службами, IP и VLAN.','30 заданий'],['interview','Собеседования','Вопросы с эталонными ответами, самостоятельной оценкой и пробными сессиями.','700 карточек (включая повторение)'],['network','Конструктор сети','Соединяй устройства, назначай IP и VLAN, проверяй учебный ping.','4 лаборатории + свободный режим'],['siem','Виртуальный SIEM','Поиск событий, правила корреляции, триаж и отчёт.','108 событий · 6 кейсов'],['plan','Персональный маршрут','Задания по фактическим пробелам и доступному времени.','15 / 30 / 60 мин'],['ready','Готовность к работе','Индикатор подготовки к четырём стартовым ролям.','4 дорожные карты']]);return}
 if(id==='shifts'){const box=section(root,'Симулятор рабочего дня');el(box,'p','В каждой смене 3 начальные заявки и одна новая после первой закрытой. Приоритет P1 выше P2 и P3. Ошибки влияют на учебное время и результат.','muted');navGrid(box,data.shifts.map(s=>[s[0],s[1],s[3],shiftDone(s,state().shifts?.[s[0]])?'✓ Завершено':'Начать / продолжить']));return}
 const shift=data.shifts.find(s=>s[0]===id);
 if(shift){
  const box=section(root,shift[1]);el(box,'p',shift[3]);link(box,'Все смены','career/shifts');
  const get=()=>state().shifts?.[id]||{},ticket=x=>company.tickets.find(t=>t.id===x),writable=fn=>write(v=>{v.shifts??={};v.shifts[id]??={tickets:{},penalty:{}};fn(v.shifts[id])});
  const body=el(box,'div');function draw(note=''){
   body.replaceChildren();const s=get(),done=t=>ticket(t).steps.every((_,j)=>s.tickets?.[t]?.steps?.[j]===true),visible=[...shift[4],...(shift[4].some(done)?[shift[5]]:[])],closed=[...shift[4],shift[5]].filter(done).length,wrong=Object.values(s.tickets||{}).reduce((n,t)=>n+Object.values(t.wrong||{}).reduce((z,x)=>z+Object.values(x).filter(Boolean).length,0),0),pen=Object.values(s.penalty||{}).filter(Boolean).length,steps=Object.values(s.tickets||{}).reduce((n,t)=>n+Object.values(t.steps||{}).filter(Boolean).length,0),minutes=steps*5+wrong*3+pen*5;
   const metrics=el(body,'div',null,'sa-metrics');meter(metrics,closed,4,'Заявки');meter(metrics,Math.max(0,100-wrong*5-pen*10),100,'Учебная оценка');const m=el(metrics,'div',null,'sa-metric');el(m,'strong',minutes+' мин');el(m,'small','Симулированное время');
   if(note)status(body,note);
   if(closed===4){el(body,'h3','✓ Смена завершена','sa-correct');el(body,'p','Решённые заявки: 4. Ошибок: '+wrong+'. Нарушений приоритета: '+pen+'. Оценка показывает результат этого учебного сценария.');link(body,'Перейти к другой смене','career/shifts',true);return}
   el(body,'h3','Очередь заявок');const open=visible.filter(x=>!done(x)),grid=el(body,'div',null,'career-grid');
   for(const tid of visible){const t=ticket(tid),tile=el(grid,'div',null,'career-tile');el(tile,'small','P'+t.priority+' · '+t.host+' · '+(done(tid)?'Закрыта':'Открыта'));el(tile,'h3',t.title);el(tile,'p',t.impact,'muted');const b=btn(tile,s.active===tid?'Продолжить':'Взять заявку',()=>{let late=t.priority>Math.min(...open.map(x=>ticket(x).priority));if(!writable(v=>{v.active=tid;if(late&&!v.tickets?.[tid]?.steps?.[0])v.penalty[tid]=true})){draw('Заявка не взята: сохранение не подтверждено.');return}draw(late?'Есть более срочная заявка: начислено учебное отставание. Следующую выбери по приоритету.':'Заявка взята в работу.')},s.active===tid);b.disabled=done(tid)}
   if(closed===0)el(body,'p','Новая заявка поступит после первого завершённого обращения.','muted');else el(body,'p','В очередь поступила новая заявка. Проверь её приоритет.','muted');
   const tid=s.active;if(!visible.includes(tid)||done(tid))return;
   const t=ticket(tid),rec=s.tickets?.[tid]||{},pos=t.steps.findIndex((_,j)=>rec.steps?.[j]!==true),[q,opts,correct]=t.steps[pos],card=el(body,'div',null,'career-panel');el(card,'h3',t.title+' · этап '+(pos+1)+'/3');el(card,'p',t.report);el(card,'strong',q);
   const answer=status(card);const choices=el(card,'div',null,'career-choices'),next=btn(card,'Продолжить →',()=>draw(pos===2?'Заявка закрыта. '+t.result:'Следующий этап.'),true);next.hidden=true;
   const bs=opts.map(([label,why],k)=>{const b=btn(choices,label,()=>{const ok=k===correct;const saved=writable(v=>{const r=v.tickets[tid]??={steps:{},wrong:{}};if(ok){r.steps[pos]=true;if(pos===2)v.active=''}else (r.wrong[pos]??={})[k]=true});answer.className=ok?'sa-correct':'sa-wrong';answer.textContent=(ok?'Верно. ':'Ошибка (учебный штраф). ')+why+(saved?'':' · Запись не подтверждена');if(!saved)return;b.disabled=true;if(ok){bs.forEach(x=>x.disabled=true);next.hidden=false}});if(rec.wrong?.[pos]?.[k])b.disabled=true;return b});
  }draw();return
 }
 if(id==='terminal'){navGrid(section(root,'Три учебные среды'),Object.keys(modes).map(k=>['terminal-'+k,modes[k],k==='linux'?'Файлы, права, журналы, сеть, службы':k==='ps'?'Windows: каталоги, службы, журналы, сеть':'VLAN, access-порты, trunk, конфигурация',data.terminals[k].filter(t=>state().terminalDone?.[t[0]]).length+'/10 заданий']));return}
 if(/^terminal-(linux|ps|cisco)(?:-[a-z]+-\d{2})?$/.test(id)){
  const [,mode,...taskParts]=id.split('-'),requested=taskParts.join('-'),selectedTask=data.terminals[mode].some(t=>t[0]===requested)?requested:null,box=section(root,modes[mode]+' · виртуальный терминал');el(box,'p','Команды обрабатываются локальным учебным интерпретатором. Он поддерживает только ограниченный набор команд и не обращается к настоящей ОС, файлам или сети. Начни с help. Вводи по одной команде за раз.','muted');
  if(requested&&!selectedTask)el(box,'p','Запрошенное задание не найдено в текущей копии. Открыта учебная среда.','muted');
  const key='terminal-'+mode;let machine=deviceGet(key,E.terminal(mode));if(!E.validTerm(machine,mode))machine=E.terminal(mode);
  const taskbox=el(box,'div',null,'career-panel'),consolebox=el(box,'div',null,'career-console'),output=el(consolebox,'pre',null,'career-console-output');output.setAttribute('aria-label','Вывод терминала');const form=el(consolebox,'form',null,'career-command'),promptEl=el(form,'span',E.prompt(machine)),cmd=el(form,'input');cmd.placeholder='Введи команду';cmd.setAttribute('aria-label','Команда терминала');cmd.autocomplete='off';cmd.spellcheck=false;cmd.maxLength=500;const run=el(form,'button','Выполнить','primary');run.type='submit';const controls=actions(box);
  btn(controls,'help',()=>execute('help'));btn(controls,'Очистить вывод',()=>{machine.history=[];deviceSet(key,machine);drawConsole()});btn(controls,'Сбросить учебную машину',()=>{if(confirm('Сбросить только виртуальную машину? Завершённые задания сохранятся.')){machine=E.terminal(mode);deviceSet(key,machine);draw()}});link(controls,'Все терминалы','career/terminal');
  const msg=status(box);
  function drawConsole(){promptEl.textContent=E.prompt(machine);output.textContent=machine.history.map(([p,c,o])=>p+' '+c+(o?'\n'+o:'')).join('\n\n')||'Учебная машина запущена. Введи help.';output.scrollTop=output.scrollHeight}
  function drawTasks(){taskbox.replaceChildren();const tasks=data.terminals[mode],done=tasks.filter(t=>state().terminalDone?.[t[0]]===true).length;el(taskbox,'h3','Практические задания · '+done+'/10');progress(taskbox,done,10,'Задания');for(const [taskId,title,objective,hint,check] of tasks){const item=el(taskbox,'details',null,'career-task');const complete=state().terminalDone?.[taskId]===true;el(item,'summary',(complete?'✓ ':'')+title);if(selectedTask?taskId===selectedTask:!complete&&tasks.find(t=>!state().terminalDone?.[t[0]])?.[0]===taskId)item.open=true;item.id='terminal-task-'+taskId;el(item,'p',objective);const h=el(item,'details');el(h,'summary','Подсказка');el(h,'code',hint.replaceAll('; ','\n'),'career-hint');if(E.termCheck(machine,check)&&!complete)btn(item,'Засчитать',()=>mark());}}
  function mark(){const marks=data.terminals[mode].filter(t=>E.termCheck(machine,t[4])&&!state().terminalDone?.[t[0]]);if(!marks.length)return;const ok=write(v=>{v.terminalDone??={};marks.forEach(t=>v.terminalDone[t[0]]=true)});msg.textContent=ok?'Засчитано: '+marks.map(t=>t[1]).join(', '):'Сохранение не подтверждено.';drawTasks()}
  function draw(){drawTasks();drawConsole()}
  function execute(line){if(!line.trim())return;E.runTerminal(machine,line);if(!deviceSet(key,machine))msg.textContent='Не удалось сохранить состояние учебной машины.';drawConsole();mark();cmd.value='';cmd.focus()}
  form.onsubmit=e=>{e.preventDefault();execute(cmd.value)};draw();if(selectedTask)window.requestAnimationFrame?.(()=>{const item=document.getElementById('terminal-task-'+selectedTask);if(item?.isConnected){item.querySelector('summary')?.focus?.({preventScroll:true});item.scrollIntoView?.({block:'start'})}});return
 }
 if(id==='interview'){const box=section(root,'Банк собеседований');el(box,'p','Все 700 карточек и прежние отметки сохранены. Основной маршрут сначала показывает практику и дополнительные вопросы. Точные дубликаты курса ИБ доступны отдельно как повторение.','muted');navGrid(box,Object.keys(labels).map(k=>['interview-'+k,labels[k],k==='ib'?'Основной набор: '+ibFocus.length+'; повторение: '+(data.banks.ib.length-ibFocus.length)+'. Пробная сессия из 10 вопросов доступна по всему банку.':'Ответь вслух или введи ответ, затем сравни с эталоном. Есть пробная сессия из 10 вопросов.',st.known(k)+'/'+data.banks[k].length+' уверенных']));return}
 if(/^interview-(sa|ib|en)(?:-\d{3})?$/.test(id)){
  const [,bank,cardId]=id.split('-'),all=data.banks[bank],box=section(root,labels[bank]+' · собеседование');el(box,'p','Оценка ответа — самостоятельная, не автоматическая. Сначала сформулируй ответ, потом открой эталон и честно отметь результат.','muted');
  const toolbar=el(box,'div',null,'career-controls'),topic=select(toolbar,'Тема',[['','Все темы'],...Array.from(new Set(all.map(q=>q[1]))).map(t=>[t,t])],''),filter=select(toolbar,'Режим',[['focus','Основное · новые и слабые'],...(bank==='ib'?[['repeat','Повторение · дубликаты курса']]:[]),['weak','Все новые и слабые'],['all','Все вопросы'],['known','Уверенные ответы']],cardId?'all':'focus'),exam=btn(toolbar,'Пробное интервью · 10 (весь банк)',()=>startExam(),true);
  const jump=select(toolbar,'Перейти к карточке',[['','Выбрать ID'],...all.map(q=>[q[0],q[0]+' · '+q[2]])],'');
  if(bank==='ib')el(box,'p','Основной набор — '+ibFocus.length+'; повторение по точному совпадению вопроса и ответа с уроком — '+(all.length-ibFocus.length)+'. Все '+all.length+' карточек доступны. '+(!C?.lessons||!Array.isArray(reviewRows)?'Часть исходных материалов недоступна: непроверенные совпадения не исключаются.':''),'muted');
  const panel=el(box,'div',null,'career-panel'),key='interview-'+bank;let session=deviceGet(key,null),current=null,forced=cardId?bank+'-'+cardId:null;const attempted=new Set();
  if(!session||!Array.isArray(session.ids)||session.ids.length!==10||session.ids.some(x=>!all.some(q=>q[0]===x))||!Number.isInteger(session.pos)||session.pos<0||session.pos>10)session=null;
  function selection(){return selectQuestions(bank,all,ibIndex,state().questions,topic.value,filter.value)}
  function startExam(){const pool=all.filter(q=>!topic.value||q[1]===topic.value);if(pool.length<10){status(panel,'В теме меньше 10 вопросов. Выбери все темы.');return}if(session&&session.pos<10&&!confirm('Начать новое пробное интервью? Предыдущие отметки сохранятся.'))return;for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}session={ids:pool.slice(0,10).map(q=>q[0]),pos:0,correct:0};deviceSet(key,session);draw()}
  function choose(){if(session&&session.pos<10)return all.find(q=>q[0]===session.ids[session.pos]);if(forced){const q=all.find(q=>q[0]===forced);forced=null;if(q)return q}const pool=selection();if(pool.length&&pool.every(q=>attempted.has(q[0])))attempted.clear();return pool.find(q=>!attempted.has(q[0]))}
  function draw(){panel.replaceChildren();jump.disabled=!!session;const known=all.filter(q=>state().questions?.[q[0]]?.known===true).length,seen=all.filter(q=>state().questions?.[q[0]]?.seen===true).length;el(panel,'p','Посмотрено '+seen+'/'+all.length+' · уверенно '+known+'/'+all.length,'muted');progress(panel,known,all.length,'Уверенные ответы');
   if(session?.pos===10){el(panel,'h3','Пробное интервью завершено');el(panel,'p',session.correct+' из 10 ответов оценены тобой как уверенные. Повтори ошибки из режима «Новые и слабые».');btn(panel,'Вернуться к вопросам',()=>{session=null;deviceSet(key,null);draw()},true);return}
   current=choose();if(!current){el(panel,'p','В этом режиме нет вопросов. Можно перейти к повторению или полному банку.');btn(panel,'Все вопросы',()=>{filter.value='all';attempted.clear();draw()});if(bank==='ib')btn(panel,'Повторение',()=>{filter.value='repeat';attempted.clear();draw()});return}
   const [qid,category,q,a,why,path,kind]=current,canonical=bank==='ib'?duplicateFor(current,ibIndex):null;jump.value=qid;el(panel,'small',(session?'Пробное интервью '+(session.pos+1)+'/10 · ':'')+qid+' · '+category+' · '+(canonical?'Повторение курса':kind==='practice'?'Практика':'Теория'));el(panel,'h3',q);
   const response=field(panel,'Твой ответ (необязательно)','', 'textarea');response.placeholder='Ответь своими словами или вслух. Текст не сохраняется.';response.maxLength=2000;
   const reveal=btn(panel,'Показать эталон',()=>{answer.hidden=false;reveal.hidden=true},true);
   const answer=el(panel,'div',null,'career-answer');answer.hidden=true;el(answer,'strong','Эталонный ответ');el(answer,'p',a);el(answer,'p',explanationFor(current,canonical),'muted');const row=actions(answer);link(row,canonical?'Открыть исходный урок ИБ':'Открыть связанный урок',canonical?.path||path);
   for(const [label,ok] of [['Знаю',true],['Нужно повторить',false]])btn(row,label,()=>{const candidate=session?{...session,pos:session.pos+1,correct:session.correct+Number(ok)}:null;if(!write(v=>{v.questions??={};const x=v.questions[qid]??={};x.seen=true;x.known=ok;if(candidate?.pos===10){v.exam??={};v.exam[bank]={known:candidate.correct,total:10}}}))return;attempted.add(qid);if(candidate){session=candidate;if(!deviceSet(key,session))writeNote.textContent='Ответ сохранён, но локальная позиция интервью не подтверждена.'}draw()},ok);
   btn(panel,session?'Пропустить (не знаю)':'Следующий вопрос',()=>{if(session){const candidate={...session,pos:session.pos+1};if(!write(v=>{v.questions??={};const x=v.questions[qid]??={};x.seen=true;x.known=false;if(candidate.pos===10){v.exam??={};v.exam[bank]={known:candidate.correct,total:10}}}))return;session=candidate;if(!deviceSet(key,session))writeNote.textContent='Ответ сохранён, но локальная позиция интервью не подтверждена.'}attempted.add(qid);draw()});
   if(session)btn(panel,'Закончить пробную сессию',()=>{if(confirm('Закончить сессию? Изученные ответы сохранятся.')){session=null;deviceSet(key,null);draw()}});
  }
  topic.onchange=filter.onchange=()=>{forced=null;attempted.clear();draw()};jump.onchange=()=>{if(session||!jump.value)return;forced=jump.value;topic.value='';filter.value='all';attempted.clear();draw()};draw();return
 }
 if(id==='network'){const box=section(root,'Конструктор IT-инфраструктуры');el(box,'p','Модель поддерживает access и trunk VLAN, IPv4/CIDR, два уровня L2 и один маршрутизатор с напрямую подключёнными VLAN. Это не Packet Tracer и не эмуляция реального трафика.','muted');navGrid(box,[...data.networks.map(n=>[n[0],n[1],n[2],state().networkDone?.[n[0]]?'✓ Решено':'Открыть']),['net-free','Свободная сеть','Добавляй устройства, соединения и проверяй связность.','Песочница']]);return}
 if(/^net-(?:0[1-4]|free)$/.test(id)){
  const task=data.networks.find(n=>n[0]===id),box=section(root,task?.[1]||'Свободная сеть');el(box,'p',task?.[2]||'Собери свою схему. Для узлов нужны IP/CIDR, VLAN и шлюз, для маршрутизатора — интерфейсы VLAN.');
  const key=id;let net=deviceGet(key,E.network(id));if(!E.validNet(net))net=E.network(id);
  const msg=status(box),content=el(box,'div');let tests=['PC1','SRV1'];function store(){if(!deviceSet(key,net))msg.textContent='Не удалось записать схему на устройстве.'}
  function draw(){
   content.replaceChildren();const diagram=el(content,'canvas',null,'career-network');diagram.setAttribute('role','img');diagram.setAttribute('aria-label','Логическая схема сети');diagram.width=1000;diagram.height=Math.max(270,Math.ceil(net.nodes.length/4)*112+60);
   const ctx=diagram.getContext('2d'),pos=new Map();const colors={router:'#9e8af4',switch:'#63b6ec',pc:'#5dd4af',server:'#efbf69'};const n=net.nodes.length,cols=Math.min(4,Math.max(1,n)),rows=Math.ceil(n/cols);net.nodes.forEach((v,i)=>{pos.set(v.id,{x:(i%cols+.5)*diagram.width/cols,y:44+Math.floor(i/cols)*112})});
   ctx.fillStyle='#0d1826';ctx.fillRect(0,0,diagram.width,diagram.height);ctx.lineWidth=4;
   for(const l of net.links){const a=pos.get(l.a),b=pos.get(l.b);if(!a||!b)continue;ctx.strokeStyle=l.mode==='trunk'?'#9e8af4':'#63b6ec';ctx.beginPath();ctx.moveTo(a.x,a.y+24);ctx.lineTo(b.x,b.y+24);ctx.stroke();ctx.fillStyle='#d5e4f3';ctx.font='16px sans-serif';ctx.fillText(l.mode==='trunk'?'trunk':'V'+l.vlan,(a.x+b.x)/2+4,(a.y+b.y)/2+16)}
   for(const v of net.nodes){const p=pos.get(v.id);ctx.fillStyle='#1b2b3c';ctx.fillRect(p.x-95,p.y-25,190,69);ctx.strokeStyle=colors[v.type];ctx.strokeRect(p.x-95,p.y-25,190,69);ctx.font='bold 20px sans-serif';ctx.fillStyle='#f0f5ff';ctx.textAlign='center';ctx.fillText(v.id,p.x,p.y);ctx.font='16px sans-serif';ctx.fillStyle='#b9ccdf';ctx.fillText(v.addr||v.type,p.x,p.y+25);ctx.textAlign='start'}
   const linkList=el(content,'div',null,'career-link-list');el(linkList,'small',net.links.length+' соединений · '+net.nodes.length+' устройств');
   for(const l of net.links){const row=actions(linkList);el(row,'span',l.a+' ↔ '+l.b+' · '+(l.mode==='trunk'?'Trunk':'Access VLAN '+l.vlan));btn(row,'Удалить связь',()=>{net.links=net.links.filter(x=>x!==l);store();draw()})}
   const addDevice=el(content,'div',null,'career-controls'),type=select(addDevice,'Тип устройства',[['pc','ПК'],['server','Сервер'],['switch','Коммутатор'],['router','Маршрутизатор']],'pc');btn(addDevice,'Добавить',()=>{if(net.nodes.length>=12){msg.textContent='Лимит: 12 устройств.';return}const prefix={pc:'PC',server:'SRV',switch:'SW',router:'R'}[type.value];let i=1;while(net.nodes.some(x=>x.id===prefix+i))i++;net.nodes.push({id:prefix+i,type:type.value,addr:'',gateway:'',vlan:10,interfaces:[]});store();draw()},true);
   const grid=el(content,'div',null,'career-grid');for(const v of net.nodes){
    const c=el(grid,'div',null,'career-tile');el(c,'h3',v.id+' · '+({pc:'ПК',server:'Сервер',switch:'Коммутатор',router:'Маршрутизатор'}[v.type]));
    if(['pc','server'].includes(v.type)){const ip=field(c,'IP/CIDR',v.addr),vl=field(c,'VLAN',v.vlan,'number'),gw=field(c,'Шлюз',v.gateway);btn(c,'Сохранить настройки',()=>{if(!E.cidr(ip.value)?.valid||!Number.isInteger(+vl.value)||+vl.value<1||+vl.value>4094||gw.value&&E.ipv4(gw.value)===null){msg.textContent='Проверь IP/CIDR, VLAN и шлюз. Пример: 10.40.10.11/24.';return}Object.assign(v,{addr:ip.value.trim(),vlan:+vl.value,gateway:gw.value.trim()});store();draw();msg.textContent='Настройки '+v.id+' сохранены.'})}
    if(v.type==='router'){const f=field(c,'Интерфейсы: VLAN IP/CIDR',v.interfaces.map(x=>x.join(' ')).join('\n'),'textarea');f.placeholder='10 10.40.10.1/24\n20 10.40.20.1/24';btn(c,'Сохранить интерфейсы',()=>{const a=f.value.trim().split('\n').filter(Boolean).map(s=>s.trim().split(/\s+/));if(a.length>8||new Set(a.map(x=>x[0])).size!==a.length||a.some(([vl,p,...rest])=>rest.length||!Number.isInteger(+vl)||+vl<1||+vl>4094||!E.cidr(p)?.valid)){msg.textContent='Введи до 8 разных VLAN с адресами: 10 10.40.10.1/24';return}v.interfaces=a.map(([vl,p])=>[+vl,p]);store();draw();msg.textContent='Интерфейсы сохранены.'})}
    if(v.type==='switch')el(c,'p','VLAN определяется настройкой каждого соединения.','muted');
    if(id==='net-free'||!['PC1','PC2','SRV1','SW1','SW2','R1'].includes(v.id))btn(c,'Удалить устройство',()=>{if(confirm('Удалить учебное устройство и его связи?')){net.nodes=net.nodes.filter(n=>n!==v);net.links=net.links.filter(l=>l.a!==v.id&&l.b!==v.id);store();draw()}})
   }
   const opts=net.nodes.map(x=>[x.id,x.id]),connect=el(content,'div',null,'career-panel');el(connect,'h3','Добавить соединение');const ct=el(connect,'div',null,'career-controls');const a=select(ct,'Устройство A',opts,opts[0]?.[0]),b=select(ct,'Устройство B',opts,opts[1]?.[0]),mode=select(ct,'Режим',[['access','Access'],['trunk','Trunk']],'access'),vlan=field(ct,'VLAN для access',10,'number');
   btn(connect,'Соединить',()=>{if(!a.value||!b.value||a.value===b.value||net.links.length>=30||net.links.some(l=>[l.a,l.b].includes(a.value)&&[l.a,l.b].includes(b.value))||!Number.isInteger(+vlan.value)||+vlan.value<1||+vlan.value>4094){msg.textContent='Выбери два разных устройства, допустимый VLAN и свободное соединение.';return}if(mode.value==='trunk'&&[a.value,b.value].some(k=>['pc','server'].includes(net.nodes.find(x=>x.id===k).type))){msg.textContent='В этой модели trunk подключается только к коммутатору или маршрутизатору.';return}net.links.push({a:a.value,b:b.value,mode:mode.value,vlan:+vlan.value});store();draw();msg.textContent='Соединение добавлено.'},true);
   const diag=el(content,'div',null,'career-panel');el(diag,'h3','Проверка связности');const endpoints=net.nodes.filter(x=>['pc','server'].includes(x.type)).map(x=>[x.id,x.id]),r=el(diag,'div',null,'career-controls'),from=select(r,'Источник',endpoints,endpoints.some(x=>x[0]===tests[0])?tests[0]:endpoints[0]?.[0]),to=select(r,'Назначение',endpoints,endpoints.some(x=>x[0]===tests[1])?tests[1]:endpoints[1]?.[0]),out=status(diag);
   btn(diag,'Проверить ping',()=>{tests=[from.value,to.value];const p=E.ping(net,...tests);out.className=p.ok?'sa-correct':'sa-wrong';out.textContent=(p.ok?'Ответ получен. ':'Нет ответа. ')+p.why});
   if(task)btn(diag,'Проверить лабораторию',()=>{let ok=E.netGoal(net,id);const saved=ok&&write(v=>{v.networkDone??={};v.networkDone[id]=true});out.className=saved?'sa-correct':'sa-wrong';out.textContent=ok?(saved?'✓ Цель выполнена, лаборатория засчитана.':'Цель выполнена, но зачёт не сохранён.'):'Цель пока не достигнута. Проверь соединения, VLAN, адреса и шлюзы.'},true);
   if(state().networkDone?.[id])el(diag,'p','✓ Ранее лаборатория уже была завершена.','sa-correct');
  }
  draw();const row=actions(box);btn(row,'Сбросить учебную схему',()=>{if(confirm('Сбросить только текущую учебную схему? Результаты останутся.')){net=E.network(id);store();draw()}});link(row,'Все лаборатории','career/network');return
 }
 if(id==='siem'){const box=section(root,'Виртуальный SIEM');el(box,'p','Все журналы синтетические и не содержат рабочих данных. Сначала найди события, построй корреляцию, выбери доказательства и составь учебный отчёт.','muted');navGrid(box,data.siem.map(c=>[c.id,c.title,c.description,state().siem?.[c.id]?.done?'✓ Завершён':'18 событий']));return}
 const caseData=data.siem.find(x=>x.id===id);
 if(caseData){
  const box=section(root,caseData.title);el(box,'p',caseData.description);const caseState=()=>state().siem?.[id]||{},getSelected=()=>Object.keys(caseState().evidence||{}).filter(k=>caseState().evidence[k]===true),set=fn=>write(v=>{v.siem??={};v.siem[id]??={evidence:{}};fn(v.siem[id])});
  const filters=el(box,'div',null,'career-controls'),q=field(filters,'Поиск по событиям'),source=select(filters,'Источник',[['','Все'],...Array.from(new Set(caseData.events.map(e=>e[2]))).map(x=>[x,x])],''),sev=select(filters,'Уровень',[['','Все'],['info','Info'],['warning','Warning'],['high','High']],'');
  const out=status(box),tablewrap=el(box,'div',null,'career-table-wrap'),table=el(tablewrap,'table',null,'career-table'),thead=el(table,'thead'),th=el(thead,'tr');['Выбрать','Время','Источник','Код','Узел','Учётная запись','IP','Уровень','Сообщение'].forEach(x=>el(th,'th',x));const body=el(table,'tbody');
  function drawTable(){body.replaceChildren();const query=q.value.trim().toLowerCase(),selected=new Set(getSelected()),ev=caseData.events.filter(e=>(!source.value||e[2]===source.value)&&(!sev.value||e[7]===sev.value)&&(!query||e.join(' ').toLowerCase().includes(query)));out.textContent='Найдено '+ev.length+'/'+caseData.events.length+' · выбрано '+selected.size;for(const e of ev){const tr=el(body,'tr',null,'log-'+e[7]),cell=el(tr,'td'),cb=el(cell,'input');cb.type='checkbox';cb.checked=selected.has(e[0]);cb.setAttribute('aria-label','Выбрать '+e[1]+' '+e[3]);cb.onchange=()=>{set(s=>s.evidence[e[0]]=cb.checked);drawTable();report()};e.slice(1).forEach(v=>el(tr,'td',v))}}
  q.oninput=source.onchange=sev.onchange=drawTable;drawTable();
  const corr=section(root,'Правило корреляции');el(corr,'p','Сгруппируй события по полю и найди максимальное скользящее окно. Условие подсчитывает события, а не доказывает инцидент.','muted');
  const row=el(corr,'div',null,'career-controls'),src=select(row,'Источник',[['','Все'],...Array.from(new Set(caseData.events.map(e=>e[2]))).map(x=>[x,x])],''),code=select(row,'Код события',[['','Все'],...Array.from(new Set(caseData.events.map(e=>e[3]))).map(x=>[x,x])],''),group=select(row,'Группировать по',[['host','Узел'],['user','Пользователь'],['ip','IP']],'host'),count=field(row,'Минимум событий',4,'number'),mins=field(row,'Окно, минут',5,'number'),result=el(corr,'div');let lastMatches=[];
  const run=()=>{result.replaceChildren();if(!Number.isInteger(+count.value)||+count.value<2||+count.value>50||!Number.isFinite(+mins.value)||+mins.value<1||+mins.value>60){el(result,'p','Минимум 2–50 событий, окно 1–60 минут.','sa-wrong');return}const rule={source:src.value,code:code.value,group:group.value,count:+count.value,minutes:+mins.value};lastMatches=E.correlate(caseData.events,rule);if(!lastMatches.length){el(result,'p','Совпадений нет. Измени условия.');return}for(const m of lastMatches){const c=el(result,'div',null,'career-tile');el(c,'strong',m.key+' · '+m.events.length+' событий');el(c,'p',m.from+' — '+m.to+' · '+m.events.map(e=>e[3]).join(', '));btn(c,'Выбрать группу как доказательство',()=>{set(s=>m.events.forEach(e=>s.evidence[e[0]]=true));drawTable();report()})}if(targetCorrelation(caseData,rule,lastMatches)){const saved=set(s=>{s.correlated=true;s.correlationExact52=true});el(result,'p',saved?'✓ Целевая корреляция найдена (минимум 4 за 5 минут).':'Цель найдена, но запись не сохранена.',saved?'sa-correct':'sa-wrong');report()}else el(result,'p','Совпадения найдены, но для зачёта целевого правила выбери указанный код, группировку, минимум 4 события и окно 5 минут.','muted')}
  btn(corr,'Запустить правило',run,true);const hint=el(corr,'details');el(hint,'summary','Подсказка');el(hint,'p',caseData.hint);
  const assessment=section(root,'Триаж и отчёт');el(assessment,'p','Выбери все шесть связанных событий, найди целевую корреляцию и определи корректное действие.');
  const answers=el(assessment,'div',null,'career-choices'),feedback=status(assessment),reportBox=el(assessment,'div',null,'career-panel');
  caseData.options.forEach(([label,why],k)=>btn(answers,label,()=>{const ok=k===caseData.correct;const saved=set(s=>{s.triage=ok;if(!ok)(s.wrong??={})[k]=true});feedback.className=ok&&saved?'sa-correct':'sa-wrong';feedback.textContent=why+(saved?'':' · Решение не сохранено');report()}));
  function report(){reportBox.replaceChildren();const s=caseState(),selected=getSelected(),matched=caseData.evidence.filter(x=>selected.includes(x)).length,extra=selected.filter(x=>!caseData.evidence.includes(x)).length;el(reportBox,'h3','Учебный отчёт');el(reportBox,'p','Связанные события: '+matched+'/6 · Лишние: '+extra+' · Корреляция: '+correlationLabel(s)+' · Триаж: '+(s.triage?'верно':'не подтверждён'));
   const chosen=caseData.events.filter(e=>selected.includes(e[0]));if(chosen.length){const pre=el(reportBox,'pre',chosen.map(e=>e.slice(1).join(' | ')).join('\n'));pre.className='career-report'}
   if(s.done){el(reportBox,'p','✓ Этот кейс завершён. '+caseData.conclusion,'sa-correct');const copyText='Кейс: '+caseData.title+'\n'+chosen.map(e=>e.slice(1).join(' | ')).join('\n')+'\nВывод: '+caseData.conclusion+'\nДействие: '+caseData.options[caseData.correct][0];btn(reportBox,'Скопировать отчёт',async()=>{try{await navigator.clipboard.writeText(copyText)}catch{const f=el(reportBox,'textarea');f.value=copyText;f.select()}})}
   else btn(reportBox,'Сдать отчёт',()=>{if(matched===6&&!extra&&s.correlationExact52===true&&s.triage){if(!set(x=>x.done=true))feedback.textContent='Отчёт не засчитан: сохранение не подтверждено.';report()}else feedback.textContent='Проверь выбранные события, целевое правило (4 за 5 минут) и действие. Историческая отметка и прежний зачёт сохраняются.'},true);
  }report();link(assessment,'Все расследования','career/siem');return
 }
 if(id==='plan'||id==='ready'){
  const sys=KVWork.sysStats(S),sysDone=sys.done||0,ibDone=C?.lessons?.filter(lessonDone).length||0,companyStats=KVWork.companyStats(S),enMarks=S.meta?.english||{},enDone=Array.from({length:30},(_,i)=>i).filter(i=>Array.from({length:8},(_,j)=>enMarks['basic'+i+'_'+j]).every(x=>x===1)).length;
  const known=(bank,topics)=>data.banks[bank].filter(q=>(!topics||topics.some(t=>q[1].toLowerCase().includes(t)))&&state().questions?.[q[0]]?.known===true).length;
  const td=(k)=>data.terminals[k].filter(t=>state().terminalDone?.[t[0]]).length;
  const focus=focusStats(S,'ib',C),ibGoal=f=>focus.available&&focus.total?[[focus.known,Math.ceil(focus.total*f),'Доп. карточки ИБ · самооценка','career/interview-ib']]:[];
  const measurements={
   'Help Desk':[[sysDone,35,'Уроки сисадминства','sysadmin'],[td('ps')+td('linux'),12,'Команды Windows/Linux','career/terminal'],[companyStats.solved,12,'Заявки компании','company/it'],[known('sa',['windows','железо','сети','рабочие']),55,'Вопросы по поддержке','career/interview-sa']],
   'Junior SysAdmin':[[sysDone,100,'Уроки сисадминства','sysadmin'],[st.terminal,25,'Задания терминалов','career/terminal'],[st.network,4,'Сетевые лаборатории','career/network'],[sys.labs||0,10,'Практикум сисадмина','sysadmin/labs'],[st.known('sa'),240,'Вопросы сисадминства','career/interview-sa'],[st.shifts,4,'Рабочие смены','career/shifts']],
   'SOC L1':[[ibDone,30,'Уроки курса ИБ','ib'],[st.siem,6,'SIEM-расследования','career/siem'],[companyStats.tickets.filter(t=>t.team==='soc'&&companyStats.done(t)).length,6,'Заявки SOC','company/soc'],...ibGoal(2/3),[td('linux')+td('ps'),15,'Команды Linux/Windows','career/terminal'],[st.known('en'),60,'Технический английский','career/interview-en']],
   'Junior инженер ИБ':[[ibDone,38,'Уроки курса ИБ','ib'],[sysDone,90,'Уроки инфраструктуры','sysadmin'],[st.network,4,'Сетевые лаборатории','career/network'],[st.terminal,25,'Команды','career/terminal'],[st.siem,6,'SIEM-расследования','career/siem'],...ibGoal(5/6),[st.known('en'),70,'Технический английский','career/interview-en']]
  };
  if(id==='ready'){
   const box=section(root,'Историческая самооценка Career Mode');link(box,'Основная готовность к профессии','readiness50',true);el(box,'p','Этот прежний ориентир сохранён для сравнения собственной динамики. Для актуального маршрута и независимых учебных доказательств открой основную готовность.','muted');el(box,'p','Исторические ответы ИБ: '+st.known('ib')+'/'+data.banks.ib.length+'. '+(focus.available?'Повторяющиеся карточки исключены из основного ориентира, но сохранены в полном банке.':'Основной набор не определён: нужна полная учебная копия; соответствующий критерий пока не оценён.'),'muted');el(box,'p','Учебная оценка: среднее долей выполнения выбранных целей, ограниченных 100%. Пороги — ориентиры для самостоятельной подготовки, не гарантия трудоустройства, сертификат или проверка работодателем. Собеседования оцениваешь сам.','muted');
   const grid=el(box,'div',null,'career-grid');for(const role of roles){const c=el(grid,'div',null,'career-tile'),m=measurements[role],pct=Math.round(m.reduce((n,[v,t])=>n+Math.min(1,v/t),0)*100/m.length);el(c,'h3',role);el(c,'strong',pct+'% · прежний учебный ориентир','career-big');progress(c,pct,100,role);for(const [v,t,name,path] of m){const row=el(c,'div',null,'career-readiness-row');link(row,name,path);el(row,'small',v+' / '+t)}const weakest=[...m].sort((a,b)=>a[0]/a[1]-b[0]/b[1])[0];link(c,'Тренировать: '+weakest[2],weakest[3],true)}
   el(box,'p','Практика в настоящей ОС, самостоятельный домашний стенд и разговорное собеседование остаются обязательными направлениями вне симуляторов.','muted');return
  }
  const box=section(root,'Персональный учебный маршрут');el(box,'p','План строится по сохранённым результатам. Выбери карьерную цель и свободное время.','muted');const row=el(box,'div',null,'career-controls'),role=select(row,'Цель',roles.map(x=>[x,x]),state().plan?.role||roles[1]),minutes=select(row,'Время сегодня',[['15','15 минут'],['30','30 минут'],['60','60 минут']],state().plan?.minutes||'30'),list=el(box,'div');
  function drawPlan(){list.replaceChildren();const m=[...measurements[role.value]].sort((a,b)=>Math.min(1,a[0]/a[1])-Math.min(1,b[0]/b[1])),n=+minutes.value===15?2:+minutes.value===30?3:4,selected=m.filter(x=>x[0]<x[1]).slice(0,n);if(!selected.length){el(list,'p','Цели выполнены. Повтори слабые вопросы или реши новую учебную смену.');link(list,'Собеседования','career/interview');return}let remaining=+minutes.value;selected.forEach(([v,t,label,path],i)=>{const time=i===selected.length-1?remaining:Math.floor(+minutes.value/selected.length/5)*5||5;remaining-=time;const item=el(list,'div',null,'career-plan-item');el(item,'strong',time+' мин · '+label);el(item,'p','Пробел по цели: '+Math.max(0,t-v)+' · выполнено '+v+'/'+t,'muted');link(item,'Открыть тренировку',path,true)});const weak=Object.keys(labels).map(k=>[k,learningRows(k,data.banks[k],ibIndex).filter(q=>state().questions?.[q[0]]?.seen&&state().questions[q[0]].known!==true).length]).sort((a,b)=>b[1]-a[1])[0];if(weak[1])link(list,'Повторить слабые ответы: '+weak[1]+' · '+labels[weak[0]],'career/interview-'+weak[0]);el(list,'p','Английский: '+enDone+'/30 базовых уроков; поддерживай короткую ежедневную практику.','muted')}
  role.onchange=minutes.onchange=()=>{write(v=>v.plan={role:role.value,minutes:minutes.value});drawPlan()};drawPlan();return
 }
 el(section(root),'p','Раздел не найден.');link(root,'Career Mode','career')
}
window.KVCareer={valid,init,render,stats:careerStats,focusStats,bank:k=>data?.banks[k]||[]};
})();
