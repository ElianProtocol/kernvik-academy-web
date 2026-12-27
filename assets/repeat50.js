/* Adaptive active recall. Uses already unlocked course materials and evidence; never grades courses. */
(function(root){'use strict';
const REV=1,MODES=[5,15,30],LIMITS={5:3,15:9,30:18},INTERVALS=[1,3,7,14,30,60],MAX=9999,MAX_RECORDS=38*6+130*10,PROGRESS_LIMIT=950000;
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x), own=(o,k)=>obj(o)&&Object.prototype.hasOwnProperty.call(o,k);
const lessonID=/^(?:i(?:[1-9]|[12]\d|3[0-8])|s(?:[0-9]|[1-9]\d|1[0-2]\d))$/;
const promptID=/^(?:i(?:[1-9]|[12]\d|3[0-8]):(?:q|x)[0-2]|s(?:[0-9]|[1-9]\d|1[0-2]\d):(?:(?:q|x|t)[0-2]|p0))$/;
const txt=(x,max=10000)=>typeof x==='string'&&x.trim().length>0&&x.length<=max;
const integer=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
function day(now=Date.now()){const d=new Date(now);if(!Number.isFinite(d.getTime()))return '';return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function validDay(s){if(typeof s!=='string'||!/^20\d\d-\d\d-\d\d$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s}
function addDay(d,n){if(!validDay(d)||!Number.isInteger(n))return '';const t=new Date(d+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+n);const s=t.toISOString().slice(0,10);return validDay(s)?s:''}
function asDay(v){if(typeof v!=='string')return '';const s=v.slice(0,10);return validDay(s)?s:''}
const RATING=['again','hard','good'];
function validRecord(r){return obj(r)&&Object.keys(r).length===6&&['due','last','stage','reviews','lapses','rating'].every(k=>own(r,k))&&validDay(r.due)&&validDay(r.last)&&r.due>=r.last&&r.due<=(addDay(r.last,60)||'2099-12-31')&&integer(r.stage,0,5)&&integer(r.reviews,1,MAX)&&integer(r.lapses,0,r.reviews)&&RATING.includes(r.rating)}
function state(raw){
 // Unknown schema can be read by a newer build; do not overwrite it with ours.
 const items=Object.create(null);if(raw===undefined)return {revision:REV,minutes:15,items};
 if(!obj(raw)||raw.revision!==REV||Object.keys(raw).length!==3||!own(raw,'minutes')||!own(raw,'items')||!MODES.includes(raw.minutes)||!obj(raw.items))return null;
 const list=Object.entries(raw.items);if(list.length>MAX_RECORDS)return null;
 // Never discard imported data simply because an older client cannot validate it.
 for(const [k,v] of list){if(!promptID.test(k)||!validRecord(v))return null;items[k]={due:v.due,last:v.last,stage:v.stage,reviews:v.reviews,lapses:v.lapses,rating:v.rating}}
 return {revision:REV,minutes:raw.minutes,items}
}
function rate(record,rating,today){
 if(!RATING.includes(rating)||!validDay(today)||validRecord(record)&&record.last>today)return null;
 const old=validRecord(record)?record:null;let stage=old?.stage||0,delay=0,due;
 if(rating==='again'){stage=0;delay=0}
 else if(rating==='hard'){stage=Math.max(0,stage-1);delay=1}
 else if(old&&old.last===today){due=old.due>today?old.due:addDay(today,1)} // no same-day interval inflation
 else if(old&&old.due>today&&old.last<today){due=old.due} // an early successful review does not inflate the interval
 else {delay=INTERVALS[stage];stage=Math.min(stage+1,5)}
 due=due||addDay(today,delay)||today;
 const reviews=Math.min(MAX,(old?.reviews||0)+1),lapses=Math.min(reviews,(old?.lapses||0)+Number(rating==='again'));
 return {due,last:today,stage,reviews,lapses,rating}
}
function route(k){return k[0]==='i'?'lesson/'+Number(k.slice(1)):'sysadmin/lesson-'+Number(k.slice(1))}
function fromRoute(s){if(typeof s!=='string')return '';let m=/^lesson\/([1-9]|[12][0-9]|3[0-8])$/.exec(s);if(m)return 'i'+m[1];m=/^sysadmin\/lesson-([0-9]|[1-9][0-9]|1[0-2][0-9])$/.exec(s);return m?'s'+m[1]:''}
function bank(C,m){
 const map=new Map(),titles=new Map(),defaults=new Map();
 function add(k,suffix,q,a,why='',primary=false){if(!lessonID.test(k)||!txt(q)||!txt(a))return;const id=k+':'+suffix;if(!promptID.test(id)||map.has(id))return;map.set(id,{id,lesson:k,title:titles.get(k),q,a,why:txt(why)?why:'',source:k[0]==='i'?'ИБ':'Системное администрирование',route:route(k)});if(primary){if(!defaults.has(k))defaults.set(k,[]);defaults.get(k).push(id)}}
 function ext(k,entry){if(!Array.isArray(entry?.checkpoint))return false;let n=0;entry.checkpoint.slice(0,3).forEach((p,i)=>{if(!Array.isArray(p)||p.length!==2)return;const id=k+':x'+i;add(k,'x'+i,p[0],p[1],'',true);if(map.has(id))n++});return n>0}
 const theory=m?.theory46?.revision===1?m.theory46.lessons:null,sa=m?.sysadmin46?.revision===1?m.sysadmin46.lessons:null;
 for(const l of Array.isArray(C?.lessons)?C.lessons:[]){if(!integer(l?.id,1,38)||!txt(l.title,180))continue;const k='i'+l.id;if(titles.has(k))continue;titles.set(k,l.title);
  if(Array.isArray(l.quiz))l.quiz.slice(0,3).forEach((q,i)=>{if(Array.isArray(q?.options)&&integer(q.correct,0,q.options.length-1))add(k,'q'+i,q.q,q.options[q.correct],q.why,true)});
  ext(k,theory?.[k])
 }
 const sys=Array.isArray(m?.sysadmin30?.lessons)?m.sysadmin30.lessons:Array.isArray(m?.sysadmin?.lessons)?m.sysadmin.lessons:[];
 for(let i=0;i<Math.min(130,sys.length);i++){const l=sys[i],k='s'+i;if(!txt(l?.title,180))continue;titles.set(k,l.title);const expanded=ext(k,sa?.[k]);
  // Retain fallback prompt IDs when a newer encrypted curriculum is installed.
  const p=l.practice;if(Array.isArray(p)&&Array.isArray(p[1]))add(k,'p0',p[0],p[1][0],p[2],!expanded);
  if(Array.isArray(l.terms))l.terms.slice(0,3).forEach((t,j)=>{if(Array.isArray(t))add(k,'t'+j,'Объясни своими словами: '+t[0]+'.',t[1],'',!expanded)});
  else if(Array.isArray(l.quiz))l.quiz.slice(0,3).forEach((q,j)=>{if(Array.isArray(q))add(k,'q'+j,q[0],q[1],q[4],!expanded)});
 }
 return {cards:map,titles,defaults}
}
function evidence(ctx,m,b,today,now){
 const S=ctx?.S||{},eligible=new Map(),weak=new Map(),exactWeak=new Map(),direct=new Set(),shared=new Set(),oldDue=new Map(),suggestions=[];
 const touch=(k,detail='Изучавшаяся тема')=>{if(lessonID.test(k)&&b.titles.has(k)&&!eligible.has(k))eligible.set(k,detail)};
 const warn=(k,reason,date='',prompt='')=>{if(!lessonID.test(k)||!b.titles.has(k))return;touch(k,reason);if(!validDay(date)||date>today)date='';const table=prompt&&b.cards.has(prompt)?exactWeak:weak,key=table===exactWeak?prompt:k,old=table.get(key);if(!old||date>old.date)table.set(key,{reason,date})};
 const core=root.KVKnowledge49Core;let ids;
 try{ids=core?.completed?.(ctx)}catch{}
 if(!Array.isArray(ids)){
  ids=[];for(let i=1;i<=38;i++)if(S.lessons?.[i]?.pass===true)ids.push('i'+i);
  for(let i=0;i<130;i++)if(['read','practice',...Array.from({length:i<36?3:15},(_,j)=>'q'+j)].every(k=>S.meta?.sysadmin?.[i]?.[k]===true))ids.push('s'+i)
 }
 for(const k of ids)if(lessonID.test(k)&&b.titles.has(k)){direct.add(k);touch(k,'Зачёт урока')}
 for(let i=1;i<=38;i++){
  const k='i'+i,l=S.lessons?.[i];if(Number.isFinite(l?.attempts)&&l.attempts>0){touch(k,'Попытка проверки урока');if(l.pass!==true)warn(k,'Не сдан тест урока',asDay(l.date))}
  if(S.memory?.enrolled?.[i]===true)touch(k,'Карточки прежней лаборатории памяти')
  for(let j=0;j<3;j++){const oldID=i+':'+j,p=k+':q'+j,c=S.memory?.cards?.[oldID],r=S.memory?.checks?.[oldID];
   if(obj(c)&&(Number(c.reviews)>0||validDay(c.due))){touch(k,'Прежние карточки');if(validDay(c.due))oldDue.set(p,c.due);if(c.lastRating==='again')warn(k,'Ранее: не удалось вспомнить',asDay(c.last),p)}
   if(obj(r)&&Number.isFinite(r.total)&&r.total>0){touch(k,'Предыдущий ответ');if(r.lastOK===false)warn(k,'Ошибка в предыдущей проверке',asDay(r.lastWrong)||asDay(r.last),p)}
  }
 }
 for(let i=0;i<130;i++){const marks=S.meta?.sysadmin?.[i];if(obj(marks)&&Object.keys(marks).some(k=>/^(?:read|practice(?:30)?|[qrc](?:[0-9]|1[0-4]))$/.test(k)&&marks[k]===true))touch('s'+i,'Начатый урок')}
 // Only latest submitted qualification attempt per role. Reuse its lesson links, never exam prompts or answer keys.
 const latest=new Map();for(const r of Object.values(obj(S.meta?.exam49?.results)?S.meta.exam49.results:{})){
  if(!obj(r)||!['soc','sa'].includes(r.role)||!Number.isFinite(r.submittedAt)||r.submittedAt<0||r.submittedAt>now+86400000||!Array.isArray(r.domains))continue;
  const prev=latest.get(r.role);if(!prev||r.submittedAt>prev.submittedAt)latest.set(r.role,r)
 }
 for(const r of latest.values()){
  const d=day(r.submittedAt);for(const q of r.domains.slice(0,12))if(Number.isFinite(q?.max)&&q.max>0&&Number.isFinite(q.earned)&&q.earned>=0&&q.earned<q.max*.8){const k=fromRoute(q.review);if(k)warn(k,'Слабая тема последнего учебного экзамена',d)}
  const questions=m?.exam49?.roles?.[r.role]?.questions,missed=new Set(Array.isArray(r.missed)?r.missed.slice(0,60):[]);
  if(Array.isArray(questions))for(const q of questions.slice(0,60))if(typeof q?.id==='string'&&missed.has(q.id)){const k=fromRoute(q.review);if(k)warn(k,'Недавняя ошибка на учебном экзамене',d)}
 }
 // SOC practice is independent of lesson grading. An actual scored lab result
 // supplies only a whole linked lesson signal, never an inferred question error.
 const soc=root.KVMastery54?.socEvidence?.(S,m,now),socWeak=[];
 for(const l of soc?.labs||[]){
  const missed=[l.result,l.transfer].filter(v=>v?.missed>0);
  if(!missed.length)continue;
  const latest=Math.max(...missed.map(v=>v.checkedAt));
  for(const k of l.lessons)warn(k,'Связанный практикум SOC: есть ошибки в лаборатории',day(latest));
  socWeak.push({id:l.id,title:l.title,route:l.route,lessons:l.lessons});
 }
 // Old module exams may predate individual error logs. Use only a module-level signal,
 // not a claim that a particular answer was wrong.
 for(const mod of Array.isArray(ctx?.C?.modules)?ctx.C.modules:[]){const result=S.exams?.[mod?.id];if(!integer(mod?.id,1,100)||!obj(result)||result.pass===true||!Number.isFinite(result.attempts)||result.attempts<=0)continue;const lessons=(Array.isArray(ctx?.C?.lessons)?ctx.C.lessons:[]).filter(l=>l.module===mod.id&&integer(l.id,1,38));const detailed=lessons.some(l=>[...exactWeak.keys()].some(id=>id.startsWith('i'+l.id+':')));if(!detailed)for(const l of lessons)warn('i'+l.id,'Модульный тест не сдан: темы требуют проверки',asDay(result.date))}
 // Core weak() may point to a topic with no granular history in older imports.
 let weakIDs=[];try{const v=core?.weak?.(ctx);if(Array.isArray(v))weakIDs=v}catch{}
 for(const k of weakIDs)if(!weak.has(k)&&![...exactWeak.keys()].some(id=>id.startsWith(k+':')))warn(k,'Тема для повторения по карте знаний');
 let a;try{a=core?.analyze?.(m?.knowledge49,[...direct],[...new Set([...weak.keys(),...weakIDs,...[...exactWeak.keys()].map(k=>k.split(':')[0])])])}catch{}
 if(a?.lessons){
  for(const [k,v] of Object.entries(a.lessons))if(v?.state==='shared'&&b.titles.has(k)){shared.add(k);touch(k,'Пересечение пройденных тем, не прямой зачёт')}
  const byID=new Map(Array.isArray(a.skills)?a.skills.map(x=>[x.id,x]):[]);
  for(const id of Array.isArray(a.review)?a.review.slice(0,600):[]){const skill=byID.get(id);if(!skill||!Array.isArray(skill.sources)||!txt(skill.title,180))continue;for(const k of skill.sources){if(!direct.has(k)||weak.has(k)||[...exactWeak.keys()].some(x=>x.startsWith(k+':')))continue;const related=[];for(const [target,ids] of Object.entries(m?.knowledge49?.lessons||{})){if(Array.isArray(ids)&&ids.includes(id)){if(weak.has(target))related.push(weak.get(target).date);for(const [prompt,signal] of exactWeak)if(prompt.startsWith(target+':'))related.push(signal.date)}}const date=related.filter(validDay).sort().at(-1)||'';warn(k,'Связанная компетенция требует повторения: '+skill.title,date)}}
  for(const k of Array.isArray(a.recommendations)?a.recommendations.slice(0,10):[]){const s=byID.get(k);if(!s||!txt(s.title,180))continue;const target=Object.keys(m?.knowledge49?.lessons||{}).find(id=>lessonID.test(id)&&b.titles.has(id)&&!direct.has(id)&&Array.isArray(m.knowledge49.lessons[id])&&m.knowledge49.lessons[id].includes(k));if(target&&!suggestions.some(v=>v.lesson===target))suggestions.push({lesson:target,title:s.title,route:route(target)})}
 }
 return {eligible,weak,exactWeak,direct,shared,oldDue,suggestions,socWeak}
}
function plan(ctx,m,minutes,now=Date.now()){
 const today=day(now),stored=state(ctx?.S?.meta?.repeat50),b=bank(ctx?.C,m);if(!stored||!validDay(today))return {error:true,today,cards:[],queue:[],future:[],suggestions:[],total:b.cards.size};
 const e=evidence(ctx,m,b,today,now),cards=[];minutes=MODES.includes(minutes)?minutes:stored.minutes;
 for(const [id,p] of b.cards){const old=stored.items[id],ew=e.exactWeak.get(id),w=e.weak.get(p.lesson),signal=ew&&w&&w.date>ew.date?w:ew||w;
  const primary=b.defaults.get(p.lesson)?.includes(id);if(!old&&!(primary&&e.eligible.has(p.lesson))&&!ew)continue;
  let due=old?.due||e.oldDue.get(id)||today;const clockIssue=!!old&&old.last>today;
  if(!validDay(due))due=today;
  if(!old&&!signal&&!e.oldDue.has(id)&&e.direct.has(p.lesson)&&p.lesson[0]==='i'){
   const last=asDay(ctx.S?.lessons?.[Number(p.lesson.slice(1))]?.date);if(last&&last<=today)due=addDay(last,1)||today;
  }
  if(signal&&(!old||signal.date&&signal.date>old.last))due=today;
  if(clockIssue)due=old.due;
  cards.push({...p,due,clockIssue,rating:old?.rating||'',reviews:old?.reviews||0,reason:signal?.reason||e.eligible.get(p.lesson)||'Своё повторение',weak:!!signal||old?.rating==='again',priority:ew?4:w?3:old?.rating==='again'?2:old?.rating==='hard'?1:0})
 }
 const due=cards.filter(x=>!x.clockIssue&&x.due<=today).sort((a,b)=>b.priority-a.priority||a.due.localeCompare(b.due)||a.id.localeCompare(b.id,'en',{numeric:true}));
 // Spread equal-priority cards across topics; higher-priority mistakes stay first.
 const spread=[];for(const priority of [...new Set(due.map(x=>x.priority))]){const groups=new Map();for(const c of due.filter(x=>x.priority===priority)){if(!groups.has(c.lesson))groups.set(c.lesson,[]);groups.get(c.lesson).push(c)}while([...groups.values()].some(g=>g.length))for(const g of groups.values())if(g.length)spread.push(g.shift())}
 const future=cards.filter(x=>x.due>today).sort((a,b)=>a.due.localeCompare(b.due)||a.id.localeCompare(b.id,'en',{numeric:true}));
 return {error:false,today,minutes,queue:spread.slice(0,LIMITS[minutes]),cards,remaining:spread.length,future,suggestions:e.suggestions,socWeak:e.socWeak,weakDue:spread.filter(x=>x.weak).length,clockIssues:cards.filter(x=>x.clockIssue).length,total:b.cards.size}
}
let media=null;
function init(m){media=obj(m)?m:null}
function bytes(value){const s=JSON.stringify(value);return typeof root.TextEncoder==='function'?new root.TextEncoder().encode(s).length:s.length*3}
function persist(ctx,next){
 if(!obj(ctx?.S?.meta)||typeof ctx.save!=='function'||!state(next)||!state(ctx.S.meta.repeat50))return 'blocked';
 // The complete progress row has a 1 MiB JSONB limit. Leave headroom for database encoding;
 // don't delete unrelated data to make a review fit or attempt an oversized update.
 try{if(bytes({...ctx.S,meta:{...ctx.S.meta,repeat50:next}})>=PROGRESS_LIMIT)return 'large'}catch{return 'blocked'}
 // A missing guard is a failed guard. Never overwrite another tab or write to
 // a store whose local snapshot has not been confirmed.
 try{if(root.KVProgress?.freshFor?.(ctx.S)!==true)return 'stale';if(root.KVProgress?.writable?.()!==true)return 'locked'}catch{return 'stale'}
 const had=own(ctx.S.meta,'repeat50'),prior=ctx.S.meta.repeat50;
 ctx.S.meta.repeat50=next;
 try{const result=ctx.save();if(result!==false&&root.KVProgress?.writable?.()===true)return 'saved'}catch{}
 // Do not continue from an unconfirmed in-memory grade.
 if(ctx.S.meta.repeat50===next){if(had)ctx.S.meta.repeat50=prior;else delete ctx.S.meta.repeat50}
 return 'pending'
}
function saveNotice(status){return status==='saved'?'Сохранено на устройстве; облачная синхронизация выполняется отдельно.':status==='pending'?'Отметка не подтверждена. Обнови или синхронизируй прогресс перед следующей попыткой; при необходимости экспортируй резервную копию.':status==='locked'?'Хранилище недоступно. Отметка не записана, прежние данные не изменены.':status==='large'?'Отметка не записана: общий прогресс близок к лимиту облачного хранилища. Ничего не удалено. Экспортируй резервную копию.':status==='blocked'?'Отметка не записана: состояние повторения не прошло проверку. Прежние данные не изменены.':status==='stale'?'Другая вкладка изменила прогресс. Отметка не записана; обнови страницу или синхронизируйся. Прежние данные не изменены.':''}
function el(p,tag,value,cls){const n=root.document.createElement(tag);if(cls)n.className=cls;if(value!==undefined&&value!==null)n.textContent=String(value);if(p)p.append(n);return n}
function button(p,text,fn,primary=false){const n=el(p,'button',text,primary?'primary':null);n.type='button';n.onclick=fn;return n}
function link(p,label,path){const a=el(p,'a',label,'btn');a.href='#'+path;return a}
function render(ctx,id){
 const A=ctx?.A;if(!A||!root.document)return;let queue=null,cursor=0,grades=[],failedSave=false,lastSave='';
 // Explicit daily session handoff. The URL fixes only this view's budget;
 // ratings keep their existing storage semantics and never replace minutes.
 const override=typeof id==='string'&&['5','15','30'].includes(id)?Number(id):null;
 function frame(title,sub){A.replaceChildren();const r=el(A,'section',null,'repeat50');el(r,'div','KERNVIK / MEMORY','repeat50-eyebrow');el(r,'h1',title);el(r,'p',sub,'muted');if(override)link(r,'К чек-листу занятия','study');return r}
 function dashboard(){const st=state(ctx.S?.meta?.repeat50),p=plan(ctx,media,override??st?.minutes);const r=frame('Адаптивное повторение','Вспоминай без подсказок, сверяй ответ и оценивай себя. План работает без интернета и не изменяет оценки, XP и прежние карточки.');
  if(p.error){el(r,'p','Не удалось прочитать состояние повторения. Данные не перезаписываются. Обнови приложение или проверь дату устройства.','repeat50-notice');return}
  if(p.clockIssues)el(r,'p','Дата устройства раньше последнего повторения для '+p.clockIssues+' карточек. Они не изменяются; проверь часы устройства.','repeat50-notice');
  if(!p.total){el(r,'p','Нет доступных учебных вопросов. Подключись к интернету и обнови зашифрованную копию материалов.','repeat50-notice');link(r,'Проверить офлайн-копию','ready');return}
  if(lastSave)el(r,'p',saveNotice(lastSave),lastSave==='saved'?'muted':'repeat50-notice');if(failedSave&&lastSave==='saved')el(r,'p','В этом занятии были неподтверждённые или незаписанные отметки. Проверь резервную копию.','repeat50-notice');
  const metrics=el(r,'div',null,'repeat50-metrics');for(const [v,t] of [[p.remaining,'На сегодня'],[p.weakDue,'Из них слабые темы'],[p.future.length,'На будущие даты']]){const d=el(metrics,'div',null,'card flat');el(d,'strong',v);el(d,'small',t)}
  const card=el(r,'section',null,'card flat');el(card,'h2','Персональный план');
  if(override){el(card,'p','Лимит закреплённого шага: '+override+' мин. Постоянная настройка повторения не изменена.','repeat50-notice');link(card,'Обычная очередь и её настройки','repeat50')}
  else{const modes=el(card,'div',null,'repeat50-actions');for(const m of MODES){const b=button(modes,m+' мин',()=>{const next=state(ctx.S?.meta?.repeat50);if(!next)return;next.minutes=m;lastSave=persist(ctx,next);if(lastSave!=='saved')failedSave=true;dashboard()},p.minutes===m);b.setAttribute('aria-pressed',String(m===p.minutes))}}
  el(card,'p',p.queue.length?'До '+LIMITS[p.minutes]+' заданий (ориентировочно 1–2 минуты на ответ). Сегодня предложено '+p.queue.length+'. В приоритете ошибки, затем просроченные карточки.':'Сегодня нет обязательных повторений. Новые темы лучше сначала изучить.');
  if(p.queue.length){button(card,'Начать повторение',()=>{queue=p.queue.slice();cursor=0;grades=[];question()},true);const list=el(card,'ol',null,'repeat50-plan');for(const c of p.queue){const li=el(list,'li');el(li,'strong',c.title);el(li,'small',c.reason+' · срок '+c.due)}}
  if(p.future.length){const future=el(r,'section',null,'card flat');el(future,'h2','Ближайшие повторения');const list=el(future,'ul',null,'repeat50-plan');for(const q of p.future.slice(0,8)){const li=el(list,'li');el(li,'strong',q.title);el(li,'small',q.due)}if(p.future.length>8)el(future,'p','И ещё '+(p.future.length-8)+' в очереди.','muted')}
  if(p.socWeak?.length){const c=el(r,'section',null,'card flat');el(c,'h2','Ошибки в практике SOC');el(c,'p','Результаты лабораторий связаны с целыми темами; не означают ошибку в конкретном вопросе урока.','muted');for(const l of p.socWeak)link(c,l.title,l.route)}
  if(p.suggestions.length){const c=el(r,'section',null,'card flat');el(c,'h2','Что изучить дальше');el(c,'p','Это рекомендации карты знаний, а не уже изученные темы.','muted');for(const s of p.suggestions.slice(0,5))link(c,s.title,s.route)}
  const foot=el(r,'div',null,'repeat50-actions');link(foot,'Карта знаний','knowledge49');link(foot,'Прежние карточки','cards');link(foot,'Учебный кабинет','home')
 }
 function question(){if(!queue||cursor>=queue.length){recap();return}const c=queue[cursor],r=frame('Вспомни материал','Задание '+(cursor+1)+' из '+queue.length+' · '+c.source);if(lastSave)el(r,'p',saveNotice(lastSave),lastSave==='saved'?'muted':'repeat50-notice');if(failedSave&&lastSave==='saved')el(r,'p','В этом занятии были неподтверждённые или незаписанные отметки.','repeat50-notice');const box=el(r,'section',null,'card flat repeat50-card');el(box,'small',c.title+' · '+c.reason);const h=el(box,'h2',c.q);h.tabIndex=-1;h.focus?.();el(box,'p','Ответь вслух или запиши мысль в поле ниже. Текст ответа не сохраняется.','muted');const input=el(box,'textarea');input.rows=4;input.maxLength=2000;input.setAttribute('aria-label','Твой ответ, необязательный');input.autocomplete='off';const answers=el(box,'div',null,'repeat50-actions');let revealed=false,graded=false;
  button(answers,'Показать образец',()=>{if(revealed)return;revealed=true;input.readOnly=true;answers.replaceChildren();const model=el(box,'section',null,'repeat50-model');el(model,'h3','Ответ для сверки');el(model,'p',c.a);if(c.why)el(model,'p',c.why,'muted');el(model,'p','Самооценка: вспомнил содержание без подсказки — «Вспомнил». Уверен не во всём — «Трудно». Ответ не вспомнил — «Не вспомнил».');const score=el(model,'div',null,'repeat50-actions');for(const [label,x] of [['Не вспомнил','again'],['Трудно','hard'],['Вспомнил','good']])button(score,label,()=>{if(graded)return;graded=true;const next=state(ctx.S?.meta?.repeat50);const record=rate(next?.items?.[c.id],x,day());if(!next||!record){failedSave=true;lastSave='blocked';recap();return}next.items[c.id]=record;lastSave=persist(ctx,next);if(lastSave!=='saved')failedSave=true;grades.push({rating:x,status:lastSave,due:record.due});cursor++;question()},x==='good');model.tabIndex=-1;model.focus?.()},true);
  const controls=el(r,'div',null,'repeat50-actions');button(controls,'Пропустить',()=>{cursor++;question()});button(controls,'Завершить занятие',recap);link(controls,'Открыть урок',c.route)
 }
 function recap(){const r=frame('Повторение завершено','Эти результаты — твоя самооценка запоминания, не экзаменационный балл.');const metrics=el(r,'div',null,'repeat50-metrics');for(const [n,t] of [[grades.length,'Отмечено'],[grades.filter(x=>x.rating==='good').length,'Вспомнил'],[grades.filter(x=>x.rating!=='good').length,'Нужно закрепить']]){const d=el(metrics,'div',null,'card flat');el(d,'strong',n);el(d,'small',t)}if(failedSave){const saved=grades.filter(g=>g.status==='saved').length,pending=grades.filter(g=>g.status==='pending').length;el(r,'p','Записано на устройстве '+saved+', без подтверждения '+pending+', заблокировано '+(grades.length-saved-pending)+'. '+saveNotice(lastSave),'repeat50-notice')}else if(grades.length)el(r,'p','Отметки записаны на устройстве; облачная синхронизация отдельно. «Не вспомнил» остаётся к повторению сегодня; другие карточки получают интервал.');button(r,'К плану повторений',dashboard,true)}
 dashboard()
}
const api={init,render,state,validDay,validRecord,rate,bank,evidence,plan,route,fromRoute,day,addDay,persist};root.KVRepeat50=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
