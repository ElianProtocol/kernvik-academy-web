/* Campaign 6.1: read-only projection of existing progress. No new storage,
   changes to grades, writes, timers, network requests or private content. */
(function(root){'use strict';
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const stable=x=>typeof x==='string'&&/^(?:i(?:[1-9]|[12]\d|3[0-8])|s(?:[0-9]|[1-9]\d|1[0-2]\d))$/.test(x);
const range=(n,start=0)=>Array.from({length:n},(_,i)=>i+start);
const attempt=(fn,fallback=null)=>{try{return fn()??fallback}catch{return fallback}};
const roleNames={sa:'Junior SysAdmin',soc:'SOC L1',en:'Английский',dstu:'Магистратура ДГТУ'};
const ranks=[[0,'Новобранец'],[250,'Курсант'],[700,'Оператор'],[1400,'Техник'],[2500,'Специалист'],[4000,'Инженер'],[6000,'Аналитик'],[8500,'Архитектор'],[12000,'Мастер'],[18000,'Ветеран']];
let media=null;
function init(m){media=obj(m)?m:null}
const route=id=>id[0]==='i'?'lesson/'+id.slice(1):'sysadmin/lesson-'+id.slice(1);
function lessonInfo(ctx,m,id){
 const n=+id.slice(1),l=id[0]==='i'?ctx.C?.lessons?.find(x=>x?.id===n):m?.sysadmin30?.lessons?.[n]||m?.sysadmin?.lessons?.[n];
 return {id,title:typeof l?.title==='string'?l.title:(id[0]==='i'?'Урок ИБ '+n:'Урок сисадминства '+(n+1)),route:route(id),available:typeof l?.title==='string'&&!!l.title.trim()}
}
function localDay(t){return root.KVRepeat50?.day?.(t)||''}
function dayValid(d){return root.KVRepeat50?.validDay?.(d)===true}
function dateOf(v,now){
 if(dayValid(v))return v<=localDay(now)?v:null;
 if(typeof v!=='string'||!/^20\d\d-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?Z$/.test(v)||!dayValid(v.slice(0,10)))return null;
 const n=Date.parse(v);return Number.isFinite(n)&&n<=now?localDay(n):null
}
function rankOf(xp){
 const i=ranks.reduce((a,[n],i)=>n<=xp?i:a,0),[start,title]=ranks[i],next=ranks[i+1]?.[0]??null;
 return {level:i+1,title,start,next,within:xp-start,span:next===null?null:next-start,remaining:next===null?0:next-xp}
}
function examEvidence(S,m,now){
 const api=root.KVExam49,b=m?.exam49,st=S.meta?.exam49;
 if(!attempt(()=>api.valid(b),false))return null;
 if(st===undefined)return [];
 if(!obj(st)||st.version!==1||!obj(st.attempts)||!obj(st.results))return null;
 const roles=new Map();
 for(const [id,r] of Object.entries(st.results)){
  const a=st.attempts[id];if(!obj(r)||!obj(a)||a.id!==id||r.role!==a.role||!Number.isFinite(r.submittedAt)||r.submittedAt<a.startedAt||r.submittedAt>now)continue;
  const g=attempt(()=>api.scoreAttempt(a,b));if(!g||g.pass!==true||r.pass!==true||g.earned!==r.earned||g.max!==r.max||g.percent!==r.percent)continue;
  if(!roles.has(g.role)||roles.get(g.role).percent<g.percent)roles.set(g.role,{role:g.role,percent:g.percent,day:localDay(r.submittedAt)})
 }
 return [...roles.values()]
}
function uniquePractice(ctx,m){
 const ev=attempt(()=>root.KVPractice56.evidence(ctx,m));if(!ev?.available||!Array.isArray(ev.items))return null;
 const out=new Map();
 for(const p of ev.items){
  if(typeof p?.id!=='string'||!/^[-a-z0-9]+:[-a-z0-9:]+$/.test(p.id)||typeof p.route!=='string'||!/^[-a-z0-9]+(?:\/[-a-z0-9]+){1,2}$/.test(p.route)||typeof p.title!=='string'||!Array.isArray(p.lessons)||!Array.isArray(p.roles))continue;
  if(out.has(p.id))continue;
  out.set(p.id,{id:p.id,title:p.title,route:p.route,done:p.done===true?true:p.done===false?false:null,type:p.type,lessons:p.lessons.filter(stable),roles:p.roles.filter(x=>['sa','soc'].includes(x)),reachable:p.reachable===true,priorityReady:p.priorityReady===true});
 }
 return [...out.values()]
}
function stageModel(ctx,m,direct,graph,practices,role){
 const bank=m?.foundation51;if(!attempt(()=>root.KVFoundation51.valid(bank),false))return null;
 const stages=bank.roles[role].stages.filter(s=>s.tier==='must');
 const rows=stages.map((s,i)=>{
  const lessons=s.lessons.map(id=>({...lessonInfo(ctx,m,id),state:direct.has(id)?'direct':graph?.lessons?.[id]?.state||'unknown'}));
  const open=lessons.filter(l=>!['direct','shared'].includes(l.state)),shared=lessons.filter(l=>l.state==='shared').length;
  const tasks=(practices||[]).filter(p=>p.roles.includes(role)&&p.lessons.some(k=>s.lessons.includes(k)));
  const complete=tasks.filter(p=>p.done===true),todo=tasks.filter(p=>p.done===false&&p.reachable&&(p.type!=='recalculated-shift'||p.priorityReady));
  // One existing saved practice per stage is an orientation milestone, never
  // a claim of mastery. Practice with unknown state is not treated as failure.
  const next= open.length?{kind:'theory',...open[0]}:
   !complete.length&&todo.length?{kind:'practice',...todo[0],available:true}:null;
  return {id:s.id,title:s.title,index:i+1,objective:s.objective,lessons,covered:lessons.length-open.length,shared,
   practiceDone:complete.length,practiceCount:tasks.length,practiceUnknown:tasks.length===0||tasks.some(p=>p.done===null),
   next,manual:s.practice[0],total:lessons.length};
 });
 const current=rows.find(r=>r.next)||null;
 return {rows,current,covered:rows.reduce((n,r)=>n+r.covered,0),total:rows.reduce((n,r)=>n+r.total,0)}
}
function model(ctx,m=media,now=Date.now()){
 const S=obj(ctx?.S)?ctx.S:{},meta=obj(S.meta)?S.meta:{},today=localDay(now);
 const direct=new Set((attempt(()=>root.KVKnowledge49Core.completed(ctx),[])||[]).filter(stable));
 const core=root.KVKnowledge49Core,graph=attempt(()=>core.valid(m?.knowledge49)?core.analyze(m.knowledge49,[...direct],[]):null);
 const practices=uniquePractice(ctx,m),donePractice=(practices||[]).filter(p=>p.done===true&&p.type!=='self-reported-homelab'),home=(practices||[]).filter(p=>p.done===true&&p.type==='self-reported-homelab');
 const sa=range(130).filter(i=>direct.has('s'+i)),ib=range(38,1).filter(i=>direct.has('i'+i));
 const en=range(30).filter(i=>range(8).every(j=>meta.english?.['basic'+i+'_'+j]===1));
 // The first 30 campus units overlap the A0 course. Do not double reward them.
 const englishExtra=range(353,30).filter(i=>meta.campus44?.en?.[i]===true);
 const dstu=range(75).filter(i=>meta.dstu27?.read?.[i]===true&&Number.isInteger(meta.dstu27?.best?.[i])&&meta.dstu27.best[i]>=80&&meta.dstu27.best[i]<=100);
 const repeat=attempt(()=>root.KVRepeat50.state(meta.repeat50)),recalled=repeat?Object.entries(repeat.items).filter(([,v])=>v.rating==='good'&&v.last<=today):[];
 const spaced=recalled.filter(([,v])=>v.stage>=2);
 const exams=examEvidence(S,m,now);
 const lines=[
  ['sa','Уроки сисадминства',sa.length,40],['soc','Уроки ИБ',ib.length,40],
  ['en','Базовые уроки английского',en.length,20],['enextra','Упражнения кампуса после A0',englishExtra.length,8],
  ['dstu','Темы ДГТУ (теория и тест ≥80%)',dstu.length,25],
  ['practice','Учебные проверки и кейсы',practices?donePractice.length:null,35],
  ['homelab','Самостоятельные лабораторные',practices?home.length:null,20],
  ['repeat','Карточки с подтверждённым интервалом (самооценка)',repeat?spaced.length:null,8],
  ['exams','Сданные учебные экзамены по ролям',exams?exams.length:null,250]
 ].map(([id,title,count,points])=>({id,title,count,points,xp:count===null?0:count*points}));
 const xp=lines.reduce((n,l)=>n+l.xp,0),rank=rankOf(xp);
 const days=range(28).reverse().map(i=>({day:root.KVRepeat50?.addDay?.(today,-i)||'',minutes:0,passes:0,reviews:0,exam:0}));
 const byDay=new Map(days.map(d=>[d.day,d]));
 for(const d of days){const e=attempt(()=>root.KVToday54.calendarEntry(S,d.day));if(e?.entry?.minutes>0)d.minutes=e.entry.minutes}
 // Latest saved dates only: no inferred history for undated SysAdmin/English.
 for(const i of ib){const d=byDay.get(dateOf(S.lessons?.[i]?.date,now));if(d)d.passes++}
 for(const v of Object.values(repeat?.items||{})){const d=byDay.get(v.last);if(d)d.reviews++}
 for(const r of exams||[]){const d=byDay.get(r.day);if(d)d.exam++}
 for(const d of days)d.active=d.minutes>0||d.passes>0||d.reviews>0||d.exam>0;
 const week=days.slice(-7),activeDays=week.filter(d=>d.active).length,last=days.at(-1),weekMinutes=week.reduce((n,d)=>n+d.minutes,0);
 let streak=0;for(let i=days.length-1;i>=0;i--){if(days[i].active)streak++;else if(i!==days.length-1)break}
 const paths={sa:stageModel(ctx,m,direct,graph,practices,'sa'),soc:stageModel(ctx,m,direct,graph,practices,'soc')};
 const englishAvailable=attempt(()=>root.KVWork.basicOK(m?.beginner),false);
 const dstuAvailable=attempt(()=>root.KVDstu.valid(m?.dstu27),false);
 const nextEnglish=range(30).find(i=>!en.includes(i)),nextExtra=range(353,30).find(i=>!englishExtra.includes(i)),nextDstu=range(75).find(i=>!dstu.includes(i));
 const badges=[
  ['01','Первый шаг','Зачёт одного урока ИБ или сисадминства',sa.length+ib.length,1],
  ['02','Путь инженера','10 зачтённых уроков сисадминства',sa.length,10],
  ['03','Служба защиты','10 зачтённых уроков ИБ',ib.length,10],
  ['04','Двойная специализация','По 10 уроков в каждом IT-курсе',Math.min(sa.length,ib.length),10],
  ['05','Диагност','5 сохранённых учебных проверок',practices?donePractice.length:null,5],
  ['06','Домашний стенд','3 самостоятельные работы Homelab',practices?home.length:null,3],
  ['07','Память инженера','10 карточек на втором или более позднем интервале',repeat?spaced.length:null,10],
  ['08','Первые слова','5 базовых уроков английского',en.length,5],
  ['09','A0 · фундамент','30 базовых уроков английского',en.length,30],
  ['10','Магистрант','10 зачтённых тем ДГТУ',dstu.length,10],
  ['11','Проверка профессии','Один сданный учебный экзамен',exams?exams.length:null,1],
  ['12','Два направления','Сданы оба учебных экзамена',exams?exams.length:null,2],
  ['13','Системный курс','Все 130 уроков сисадминства',sa.length,130],
  ['14','Курс защиты','Все 38 уроков ИБ',ib.length,38],
  ['15','75 тем ДГТУ','75 тем с тестом ≥80% (не прогноз поступления)',dstu.length,75]
 ].map(([id,title,desc,n,target])=>({id,title,desc,n,target,earned:n!==null&&n>=target}));
 return {xp,rank,lines,graph,paths,practices,donePractice,home,exams,sa,ib,en,englishExtra,dstu,repeat,spaced,days,week,activeDays,weekMinutes,streak,last,badges,englishAvailable,dstuAvailable,nextEnglish,nextExtra,nextDstu,limited:lines.some(l=>l.count===null)||!graph||!paths.sa||!paths.soc};
}
const el=(p,t,v,c)=>{const a=root.document.createElement(t);if(c)a.className=c;if(v!==null&&v!==undefined)a.textContent=String(v);if(p)p.append(a);return a};
const row=p=>el(p,'div',null,'g61-actions');
function link(p,t,to,primary=false){const a=el(p,'a',t,'g61-link btn'+(primary?' primary':''));a.href='#'+to;return a}
function section(p,t,c=''){const s=el(p,'section',null,'g61-card '+c);if(t)el(s,'h2',t);return s}
function meter(p,v,max,title){const a=el(p,'progress');a.max=Math.max(1,max);a.value=Math.min(max,Math.max(0,v));a.setAttribute('aria-label',title);return a}
function details(p,title){const d=el(p,'details',null,'g61-details');el(d,'summary',title);return d}
function emblem(p,n){const a=el(p,'div',null,'g61-emblem');a.setAttribute('aria-hidden','true');el(a,'span',String(n).padStart(2,'0'));return a}
function levelPanel(p,m,compact=false){
 const h=section(p,null,'g61-level');const a=el(h,'div',null,'g61-level-top');emblem(a,m.rank.level);const t=el(a,'div');
 el(t,'small','KERNVIK · РАНГ КАМПАНИИ');el(t,compact?'h2':'h1','Уровень '+m.rank.level+' · '+m.rank.title);el(t,'strong',m.xp.toLocaleString('ru-RU')+' XP','g61-xp');
 if(m.rank.next!==null){meter(h,m.rank.within,m.rank.span,'Опыт до нового ранга');el(h,'small','До следующего ранга: '+m.rank.remaining+' XP')}else el(h,'small','Высший ранг кампании');
 if(m.limited)el(h,'small','Часть источников сейчас недоступна: показаны только подтверждённые в этой копии данные.');
 if(compact)link(h,'Карта кампании и награды','campaign61');return h
}
function quest(p,number,title,sub,href,progress=null,primary=false){
 const a=el(p,'article',null,'g61-quest');el(a,'span',number,'g61-number');const b=el(a,'div');el(b,'h3',title);el(b,'p',sub);
 if(progress){meter(b,progress[0],progress[1],title);el(b,'small',progress[0]+' / '+progress[1])}if(href)link(b,'Открыть →',href,primary);return a
}
function pathCard(p,m,role,sharedFirst=false){
 const path=m.paths[role],current=path?.current,card=section(p,(role==='sa'?'01 · ':'02 · ')+roleNames[role],role==='sa'?'g61-sa':'g61-soc');
 if(!path){el(card,'p','Рабочий маршрут недоступен в текущей копии. Старые оценки не меняются.');link(card,'Проверить копию','ready');return card}
 const done=path.covered;meter(card,done,path.total,'Теоретическое покрытие маршрута');el(card,'small',done+' / '+path.total+' уроков рабочего минимума покрыто');
 if(current){el(card,'small','Этап '+current.index+' / '+path.rows.length+' · '+current.title,'g61-kicker');
  el(card,'h3',current.next.title);el(card,'p',current.next.kind==='practice'?'Практика: закрепи теорию одной связанной работой.':'Следующая тема в порядке рабочего маршрута.');
  if(sharedFirst){el(card,'small','Это тот же урок, что в первом направлении. Пройди один раз; общий охват обновится.');link(card,'Перейти к уроку',current.next.available?current.next.route:'ready')}else link(card,current.next.available?'Продолжить этап →':'Проверить офлайн-копию',current.next.available?current.next.route:'ready',true)
 }else{el(card,'p','В рабочем минимуме нет следующих отслеживаемых пробелов. Проверь практику и критерии каждого этапа перед экзаменом.');link(card,'Проверить готовность','readiness50/'+role,true)}
 link(card,'Все этапы кампании','campaign61/'+role);return card
}
function trackCard(p,m,role){
 const english=role==='en',num=english?m.en.length:m.dstu.length,total=english?30:75,available=english?m.englishAvailable:m.dstuAvailable,next=english?m.nextEnglish:m.nextDstu;
 const href=next===undefined?(english?(m.nextExtra===undefined?'campus/en':'campus/en-'+m.nextExtra):'dstu'):(english?'english/day'+next:'dstu/lesson/'+next);
 return quest(p,english?'03':'04',roleNames[role],!available?'Материалы не подтверждены в этой копии.':next===undefined?(english?(m.nextExtra===undefined?'Базовый и расширенный кампус пройдены. Повтори разговорную практику.':'База пройдена. Следующее упражнение кампуса '+(m.nextExtra+1)+'.'):'Все темы зачтены. Переходи к пробным экзаменам.'):(english?'Следующий базовый урок '+(next+1):'Следующая тема '+(next+1)),available?href:'ready',english&&next===undefined?[m.englishExtra.length,353]:[num,total])
}
function todayPanel(p,m){
 const b=section(p,'Задание на сегодня','g61-daily');const active=m.last?.active===true;
 el(b,'p',active?'Сегодня уже есть запись об учебной активности. Можно продолжить или отдохнуть.':'Начни с короткого занятия: один новый шаг и повторение.');
 const role=root.KVToday54?.preferences?.().role==='sa'?'sa':'soc';
 const r=row(b);link(r,'План на 15–45 минут','study/today-'+role,true);link(r,'Повторить карточки','repeat50/5');
 const goals=el(b,'div',null,'g61-grid g61-goals');for(const [title,desc,v,max,to] of [['Сегодня · 3 карточки','Три разных повторения по последним записям',m.last?.reviews||0,3,'repeat50/5'],['Неделя · 3 учебных дня','Мягкая цель, без штрафа за пропуск',m.activeDays,3,'calendar'],['Неделя · 60 минут','По времени, записанному в календаре',m.weekMinutes,60,'calendar']])quest(goals,v>=max?'✓':'→',title,desc,to,[Math.min(v,max),max]);
 const grid=el(b,'div',null,'g61-heat');grid.setAttribute('role','list');for(const d of m.days){const x=el(grid,'span',String(d.day).slice(-2),'g61-day'+(d.active?' active':''));x.setAttribute('role','listitem');x.title=d.day+': '+(d.active?'есть запись':'нет датированной записи');x.setAttribute('aria-label',x.title)}
 el(b,'small','За последние 7 дней: '+m.activeDays+' / 7 активных дней · '+m.weekMinutes+' мин по календарю · серия '+m.streak+(m.streak===28?'+':'')+' дн.');
 el(b,'small','Календарь и последние даты зачётов/повторов. Не все уроки записывают дату. Пропуски не отнимают XP.');link(b,'Календарь','calendar');return b
}
function stagePage(p,m,role){
 const path=m.paths[role];if(!path){pathCard(p,m,role);return}
 const b=section(p,'Операция · '+roleNames[role]);el(b,'p','Порядок взят из рабочего минимума. Теория, затем одна связанная практика; после — следующий этап. Практика, не отмеченная системой, остаётся для самостоятельной проверки.');
 const current=path.current;
 for(const s of path.rows){
  const d=details(b,String(s.index).padStart(2,'0')+' · '+s.title+' · '+s.covered+'/'+s.total);d.open=current?.id===s.id;
  el(d,'p',s.objective);meter(d,s.covered,s.total,'Теория этапа');
  const list=el(d,'ol',null,'g61-stage-list');
  for(const l of s.lessons){const li=el(list,'li');link(li,l.title,l.available?l.route:'ready');el(li,'small',({direct:'Зачтён напрямую',shared:'Теория покрыта связями; контроль отдельно',partial:'Частично покрыто',remaining:'Новая тема',unknown:'Покрытие неизвестно'})[l.state]||'Проверить')}
  el(d,'p','Связанные практики с сохранённой отметкой: '+s.practiceDone+(s.practiceUnknown?' · другие результаты не подтверждены':''));
  if(s.next?.kind==='practice')link(d,'Следующая практика: '+s.next.title,s.next.route,true);
  else if(s.manual)link(d,'Практика этапа: '+s.manual.title,s.manual.route);
 }
 const q=section(p,'Финальный босс · учебный экзамен');el(q,'p',m.exams?.some(e=>e.role===role)?'Сдан: '+m.exams.find(e=>e.role===role).percent+'%. Можно повторить для закрепления.':'Разблокировать ничего вручную не нужно: экзамен доступен сразу, лучше после рабочего минимума.');link(q,'Открыть учебный экзамен','exam49/'+role,true);link(q,'Полный рабочий маршрут','foundation51/'+role)
}
function render(ctx,key=''){
 const A=ctx?.A;if(!A?.replaceChildren||root.KVProtected!==true)return;A.replaceChildren();
 const m=model(ctx),p=el(A,'div',null,'campaign61');levelPanel(p,m);
 if(root.KVProgress?.writable?.()===false)el(p,'p','Локальная запись заблокирована. Это предварительный просмотр, не подтверждение сохранения; проверь настройки.');
 const toPath=section(p,null);el(toPath,'p','Учебный путь 6.2: одна последовательная карта общей базы, сисадминистрирования и SOC. Здесь остаются рейтинг, награды и прежние операции.');link(toPath,'К единому учебному пути →','path62',true);
 const nav=row(p);for(const [id,t] of [['','Обзор'],['sa','Сисадмин'],['soc','ИБ'],['en','Английский'],['dstu','ДГТУ'],['awards','Награды']]){const a=link(nav,t,'campaign61'+(id?'/'+id:''),id===key);if(id===key)a.setAttribute('aria-current','page')}
 if(key==='sa'||key==='soc'){stagePage(p,m,key);return}
 if(key==='en'||key==='dstu'){
  const b=section(p,'Линия обучения');trackCard(b,m,key);const english=key==='en',available=english?m.englishAvailable:m.dstuAvailable;
  const groups=english?[['A0 · базовый курс',0,30],['A1 · грамматика',30,90],['A2 · грамматика',90,170],['B1 · грамматика',170,270],['IT · техническая лексика',270,383]]:[['Информатика и программирование',0,16],['Веб-технологии',16,29],['Сети и телекоммуникации',29,45],['Базы данных',45,60],['Архитектура ЭВМ',60,75]];
  for(const [title,start,end] of groups){
   const done=english?(start===0?m.en:m.englishExtra):m.dstu,ids=range(end-start,start),n=ids.filter(i=>done.includes(i)).length,d=details(b,title+' · '+n+'/'+ids.length);d.open=ids.includes(english?(m.nextEnglish??m.nextExtra):m.nextDstu);
   meter(d,n,ids.length,title);
   for(const i of ids){const l=english?(i<30?'Урок ':'Упражнение '):'Тема ',name=english&&i<30?media?.beginner?.lessons?.[i]?.title:!english?media?.dstu27?.lessons?.[i]?.[0]:null;const a=link(d,(done.includes(i)?'✓ ':'')+l+(i+1)+(typeof name==='string'?' · '+name:''),available?(english?(i<30?'english/day'+i:'campus/en-'+i):'dstu/lesson/'+i):'ready');a.classList.add('g61-index')}
  }
  link(b,english?'Технический английский и грамматика':'Пробные экзамены',english?'campus/en':'dstu');return
 }
 if(key!=='awards'){todayPanel(p,m);const b=section(p,'Основные операции');const grid=el(b,'div',null,'g61-grid');pathCard(grid,m,'sa');pathCard(grid,m,'soc');trackCard(grid,m,'en');trackCard(grid,m,'dstu');if(m.graph){const g=section(p,'Общие компетенции');meter(g,m.graph.summary.learned,m.graph.summary.total,'Изученные уникальные навыки');el(g,'p',m.graph.summary.learned+' / '+m.graph.summary.total+' связанных навыков изучено. Перекрёстное покрытие не выдаёт повторный зачёт.');link(g,'Граф знаний','knowledge49')}}
 const badge=section(p,'Зал достижений · '+m.badges.filter(b=>b.earned).length+' / '+m.badges.length);
 const grid=el(badge,'div',null,'g61-badges');for(const b of m.badges){const c=el(grid,'article',null,'g61-badge'+(b.earned?' earned':''));emblem(c,b.id);el(c,'strong',b.title);el(c,'small',b.desc);el(c,'span',b.n===null?'Нет данных':b.earned?'Получено':Math.min(b.n,b.target)+' / '+b.target);if(b.n!==null)meter(c,b.n,b.target,b.title)}
 const log=details(p,'Как начисляется XP');for(const l of m.lines)el(log,'p',l.title+': '+(l.count===null?'нет данных':l.count+' × '+l.points+' = '+l.xp+' XP'));el(log,'p','Опыт пересчитывается по существующим учебным результатам, без новых записей. Повторный клик, просмотр страницы и время на сайте не дают XP. Результаты кампании могут измениться после пересдачи, обновления копии или восстановления прогресса. Старый персонаж и его XP сохранены отдельно. Это учебные достижения, а не квалификация или сертификат.');link(log,'Прежний персонаж','profile')
}
function organizeHome(ctx,host){
 if(root.KVProtected!==true||!host||host.querySelector('.g61-home'))return;
 const m=model(ctx),panel=el(null,'div',null,'campaign61 g61-home');
 if(root.KVProgress?.writable?.()===false){const warning=section(panel,null);el(warning,'p','Запись локального прогресса заблокирована. Показан предварительный просмотр; проверь сохранение.');link(warning,'Настройки','settings')}
 const intro=section(panel,null,'g61-intro');el(intro,'small','KERNVIK ACADEMY · '+(root.KVRelease?.version||'6.1'),'g61-kicker');el(intro,'h1','Твоя учебная кампания');el(intro,'p','Рекомендую начать с сисадминства: это техническая база для ИБ. Если уже выбрал SOC, продолжай его маршрут. Теория → практика → проверка. Английский и ДГТУ изучай параллельно небольшими блоками.');
 const box=el(intro,'div',null,'g61-grid');pathCard(box,m,'sa');pathCard(box,m,'soc',!!m.paths.sa?.current&&m.paths.sa.current.next.route===m.paths.soc?.current?.next.route);
 const aids=row(intro);link(aids,'План на сегодня','study',true);link(aids,'Повторение','repeat50/5');link(aids,'Без интернета','ready');
 const bottom=el(panel,'div',null,'g61-grid');trackCard(bottom,m,'en');trackCard(bottom,m,'dstu');
 levelPanel(panel,m,true);
 const old=details(null,'Все разделы, прежняя панель и инструменты');old.classList.add('g61-catalog');
 for(const n of [...host.children])old.append(n);host.append(panel,old);
}
function decorate(ctx,r){
 const path=root.location?.hash?.slice(1)||'',id=/^lesson\/(\d+)$/.exec(path)?'i'+path.split('/')[1]:/^sysadmin\/lesson-\d+$/.test(path)?'s'+path.split('-')[1]:null;
 if(root.KVProtected!==true||!ctx?.A||ctx.A.querySelector('.g61-return'))return;
 if(['map','profile','bosses','achievements','inventory'].includes(r)){const c=el(null,'aside',null,'g61-return');el(c,'span','Прежняя игровая система ИБ сохранена. Новый общий рейтинг учитывает все направления.');link(c,'Общая кампания','campaign61');ctx.A.prepend(c);return}
 if(!stable(id))return;
 const direct=attempt(()=>root.KVKnowledge49Core.completed(ctx),[]).includes(id),card=el(null,'aside',null,'g61-return');el(card,'span',direct?'✓ Урок зачтён · 40 XP в кампании':'Миссия · 40 XP за прямой зачёт урока');link(card,'К этапам обучения',id[0]==='i'?'campaign61/soc':'campaign61/sa');ctx.A.prepend(card)
}
const api={init,model,rankOf,stageModel,examEvidence,render,organizeHome,decorate};root.KVCampaign61=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
