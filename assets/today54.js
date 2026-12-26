/* One daily study plan, derived from existing private curriculum and evidence.
   The only saved data is the learner's explicit local display preference. */
(function(root){'use strict';
const ROLES=['soc','sa'],MINUTES=[15,30,45],DEFAULT={role:'soc',minutes:30};
const split={15:[5,6,4],30:[5,15,10],45:[15,20,10]};
const stable=k=>typeof k==='string'&&/^(?:i(?:[1-9]|[12]\d|3[0-8])|s(?:[0-9]|[1-9]\d|1[0-2]\d))$/.test(k);
const route=k=>stable(k)?(k[0]==='i'?'lesson/':'sysadmin/lesson-')+Number(k.slice(1)):null;
const validPreference=v=>v&&ROLES.includes(v.role)&&MINUTES.includes(v.minutes);
const safeTitle=v=>typeof v==='string'&&v.trim()&&v.length<=650;
function owner(){
 try{const id=JSON.parse(root.localStorage.getItem('kv-cloud-session-v1')||'null')?.user?.id;return typeof id==='string'&&/^[A-Za-z0-9._~-]{1,128}$/.test(id)?id:null}catch{return null}
}
function preferences(){
 const id=owner();if(!id)return {...DEFAULT};
 try{const v=JSON.parse(root.localStorage.getItem('kv-today54:'+id)||'null');return validPreference(v)?{role:v.role,minutes:v.minutes}:{...DEFAULT}}catch{return {...DEFAULT}}
}
let media=null,scope=null,revision=0;
const panelTokens=new WeakMap();
function init(m){media=m&&typeof m==='object'?m:null;scope=owner();revision++}
function active(){const id=owner();return !!id&&id===scope&&!!media}
function persistPreference(id,v,version){
 if(!id||owner()!==id||scope!==id||revision!==version||!validPreference(v))return false;
 try{const key='kv-today54:'+id,payload=JSON.stringify({role:v.role,minutes:v.minutes});root.localStorage.setItem(key,payload);return root.localStorage.getItem(key)===payload}catch{return false}
}
function lessonInfo(ctx,k){
 if(!stable(k))return null;
 const n=Number(k.slice(1)),item=k[0]==='i'?ctx?.C?.lessons?.find?.(x=>x?.id===n):media?.sysadmin30?.lessons?.[n]||media?.sysadmin?.lessons?.[n];
 return {id:k,title:safeTitle(item?.title)?item.title:k[0]==='i'?'Урок ИБ '+n:'Урок сисадминистрирования '+(n+1),route:route(k),available:!!safeTitle(item?.title)}
}
// Confirm only what the loaded bank/renderer can establish; this is not a
// device storage or real-lab availability check. A missing validator is unknown.
function practiceAvailable(path){
 try{
  const [kind,part]=path.split('/');
  switch(kind){
   case 'infra49':return root.KVInfra49?.valid?.(media.infrastructure49)===true;
   case 'career':return root.KVCareer?.valid?.(media.career32,media.company31)===true;
   case 'campus':return !!root.KV44?.render&&(part==='os'?!!root.KVCareerEngine?.terminal:part==='en'?Array.isArray(media.englishLab?.topics)&&media.englishLab.topics.length===23:root.KVSimulations?.valid?.(media.simulations47)===true);
   case 'homelab':return root.KVHomelab?.valid?.(media.homelab33)===true;
   case 'study':return root.KVSimulations?.valid?.(media.simulations47)===true;
   case 'cdc':return root.KVCDC?.valid?.(media.cdc34)===true;
   case 'socskills51':return root.KVSocSkills51?.valid?.(media.socskills51)===true;
   case 'workshift50':return root.KVWorkshift50?.valid?.(media.workshift50)===true;
   case 'portfolio50':return root.KVPortfolio50?.valid?.(media.portfolio50)===true;
   case 'interview50':return root.KVInterview50?.valid?.(media.interview50)===true;
   case 'exam49':return root.KVExam49?.valid?.(media.exam49)===true;
   default:return false;
  }
 }catch{return false}
}
function plan(ctx,role,minutes,now=Date.now()){
 role=ROLES.includes(role)?role:DEFAULT.role;minutes=MINUTES.includes(minutes)?minutes:DEFAULT.minutes;
 const [repeatBudget,studyBudget,practiceBudget]=split[minutes];
 const out={role,minutes,repeat:{status:'unknown',minutes:repeatBudget,count:0,remaining:null,titles:[]},theory:{status:'unknown',minutes:studyBudget},practice:{status:'unknown',minutes:practiceBudget},stage:null};
 if(!active()||!ctx?.S||!ctx?.C)return out;
 try{
  const p=root.KVRepeat50?.plan?.(ctx,media,repeatBudget,now);
  if(p&&!p.error&&Number.isInteger(p.total)&&p.total>0&&Number.isInteger(p.remaining)&&p.remaining>=0&&Array.isArray(p.queue)){
   const titles=[...new Set(p.queue.map(c=>c.title).filter(safeTitle))];
   out.repeat={status:p.queue.length?'due':p.clockIssues?'clock':'none',minutes:p.queue.length?repeatBudget:0,count:p.queue.length,remaining:p.remaining,titles,clockIssues:p.clockIssues||0};
   if(!p.queue.length)out.theory.minutes+=repeatBudget
  }else if(p&&!p.error&&!p.total)out.repeat.status='unavailable';
 }catch{}
 try{
  const bank=media.foundation51,foundation=root.KVFoundation51,core=root.KVKnowledge49Core;
  if(!foundation?.valid?.(bank)){out.theory.status='unavailable';return out}
  const roleStages=bank.roles[role].stages.filter(s=>s.tier==='must');
  if(!core?.valid?.(media.knowledge49)){out.theory.status='unknown';return out}
  const weak=core.weak?.(ctx)||[];
  const model=core.analyze(media.knowledge49,core.completed(ctx),weak);
  if(!model?.lessons){out.theory.status='unknown';return out}
  const must=roleStages.flatMap(s=>s.lessons);
  const knownStates=new Set(['direct','shared','partial','remaining']);
  if(!must.every(id=>knownStates.has(model.lessons[id]?.state))){out.theory.status='unknown';return out}
  let stage=roleStages.find(s=>s.lessons.some(id=>['partial','remaining'].includes(model.lessons[id].state))),reason='Следующий этап рабочего минимума';
  const gap=stage?.lessons.find(id=>['partial','remaining'].includes(model.lessons[id].state));
  const covered={direct:must.filter(id=>model.lessons[id].state==='direct').length,shared:must.filter(id=>model.lessons[id].state==='shared').length,total:must.length};
  // Coverage is theoretical evidence only. Covered lessons are not re-assigned, and
  // a complete map does not prove a practical lab was completed.
  if(gap){
   const evidence=model.lessons[gap],info=lessonInfo(ctx,gap);
   out.theory={...out.theory,status:'gap',stage:stage.title,lesson:info,state:evidence.state,covered,
    missing:Array.isArray(evidence.missing)?evidence.missing.length:null};
  }else{
   const weakSet=new Set(weak),weakStage=roleStages.find(s=>s.lessons.some(id=>weakSet.has(id)));
   const d=new Date(now),index=Number.isFinite(d.getTime())?Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000):0;
   stage=weakStage||roleStages[((index%roleStages.length)+roleStages.length)%roleStages.length];
   reason=weakStage?'Связь с темой, отмеченной для повторения':'Предложение на сегодня · этапы чередуются по календарю';
   out.theory={...out.theory,status:'covered',minutes:0,covered};
   out.practice.minutes+=studyBudget+(out.repeat.status==='none'||out.repeat.status==='clock'?repeatBudget:0)
  }
  if(stage){
   out.stage={id:stage.id,title:stage.title};
   const choices=stage.practice.filter(x=>safeTitle(x?.title)&&safeTitle(x?.result)&&typeof x.route==='string'&&/^[a-z][\w-]*(?:\/[\w-]+){0,3}$/.test(x.route));
   const p=choices.find(x=>practiceAvailable(x.route))||choices[0];
   if(p)out.practice={...out.practice,status:'suggested',stage:stage.title,title:p.title,result:p.result,route:p.route,available:practiceAvailable(p.route),reason}
  }
 }catch{}
 return out
}
function el(p,t,v,c){const a=root.document.createElement(t);if(c)a.className=c;if(v!==null&&v!==undefined)a.textContent=String(v);if(p)p.append(a);return a}
function link(p,t,r,primary=false){const a=el(p,'a',t,'btn'+(primary?' primary':''));a.href='#'+r;return a}
function row(p,c='today54-actions'){return el(p,'div',null,c)}
function select(p,label,options,value,fn){const l=el(p,'label',label),s=el(l,'select');s.setAttribute('aria-label',label);for(const [v,t] of options){const a=el(s,'option',t);a.value=String(v)}s.value=String(value);s.onchange=()=>fn(s.value);return s}
function section(p,n,label,minutes){
 const b=el(p,'section',null,'today54-step');const h=row(b,'today54-stephead');
 el(h,'span',n,'today54-number');el(h,'h3',label);if(minutes>0)el(h,'small','≈ '+minutes+' мин');
 return b
}
function render(ctx,host){
 if(!host||!root.document)return null;
 let panel=host.querySelector?.('.today54');if(!panel)panel=el(host,'section',null,'card today54');
 panel.replaceChildren();
 const token={},version=revision,id=owner();panelTokens.set(panel,token);
 el(panel,'div','НА СЕГОДНЯ','today54-kicker');el(panel,'h2','Что делать сегодня');
 if(!active()){el(panel,'p','Учебный план пока недоступен. Открой защищённую учебную копию.');link(panel,'Проверить копию','ready',true);return panel}
 let pref=preferences(),notice='';
 const controls=row(panel,'today54-controls'),body=el(panel,'div',null,'today54-body'),status=el(panel,'p',null,'today54-status');status.setAttribute('role','status');
 const canChange=()=>panelTokens.get(panel)===token&&revision===version&&owner()===id&&scope===id&&panel.isConnected!==false;
 function set(k,v){
  if(!canChange())return;
  const next={...pref,[k]:v};if(!validPreference(next))return;
  pref=next;notice=persistPreference(id,pref,version)?'Настройка сохранена на этом устройстве.':'Настройка действует на открытом экране; сохранение на устройстве не подтверждено.';
  paint()
 }
 select(controls,'Рабочая роль',[['soc','SOC L1'],['sa','Junior SysAdmin']],pref.role,v=>set('role',v));
 select(controls,'Время на занятия',MINUTES.map(m=>[m,m+' мин']),pref.minutes,v=>set('minutes',Number(v)));
 function paint(){
  body.replaceChildren();const p=plan(ctx,pref.role,pref.minutes);
  el(body,'p','По умолчанию выбран SOC L1; если сейчас цель администрирование — выбери Junior SysAdmin. Повторение учитывает обе изучавшиеся специальности; новая тема и практика выбираются по роли. Настройки только на этом устройстве, автоматического зачёта нет.','today54-hint');
  const start=p.repeat.status==='due'?'repeat50':p.theory.status==='gap'&&p.theory.lesson.available?p.theory.lesson.route:p.practice.status==='suggested'&&p.practice.available?p.practice.route:null;
  if(start)link(body,'Начать занятие →',start,true);else link(body,'Проверить копию','ready',true);
  const first=section(body,'01','Повторить',p.repeat.minutes);
  if(p.repeat.status==='due'){
   el(first,'strong',p.repeat.count+' заданий из '+p.repeat.remaining+' к повторению сейчас');
   if(p.repeat.titles.length)el(first,'p',p.repeat.titles.join(' · '),'today54-detail');
   if(p.repeat.clockIssues)el(first,'p','Часть карточек исключена из-за даты устройства. Проверь часы.');
   el(first,'small','В разделе повторения выбери '+p.repeat.minutes+' мин. Настройка его очереди не меняется автоматически.');
   link(first,'Открыть очередь повторения','repeat50')
  }else if(p.repeat.status==='none'){el(first,'p','По текущим данным срок повторения сегодня не наступил.')}
  else if(p.repeat.status==='clock'){el(first,'p','Нет доступных карточек на сегодня; часть сроков зависит от неверной даты устройства. Проверь часы.');link(first,'Открыть повторение','repeat50')}
  else{el(first,'p','Не удалось подтвердить очередь повторения. Это не означает, что повторов нет.');link(first,'Проверить копию','ready')}
  const second=section(body,'02','Разобрать новое',p.theory.minutes);
  if(p.theory.status==='gap'){
   el(second,'small',p.theory.stage+' · рабочий минимум');el(second,'strong',p.theory.lesson.title);
   el(second,'p',p.theory.state==='partial'?'Часть понятий уже покрыта связанными уроками. Открой только незнакомые части и проверь понимание.':'По карте знаний эта тема ещё не покрыта. Разбери главное и попробуй объяснить своими словами.');
   if(p.theory.lesson.available)link(second,'Открыть урок',p.theory.lesson.route);else{el(second,'p','Текст урока не найден в доступной копии.');link(second,'Проверить копию','ready')}
  }else if(p.theory.status==='covered'){
   el(second,'p','Рабочий минимум теоретически покрыт по текущей карте: '+p.theory.covered.direct+' напрямую, '+p.theory.covered.shared+' через связанные уроки. Повторять весь курс не нужно; это не подтверждает практические навыки.');link(second,'Сверить маршрут','foundation51/'+p.role)
  }else{
   el(second,'p','Не удалось определить следующий пробел по сохранённой карте. Прогресс не считаем потерянным.');
   link(second,'Проверить копию','ready');link(second,'Открыть рабочий маршрут','foundation51/'+p.role)
  }
  const third=section(body,'03','Закрепить на практике',p.practice.minutes);
  if(p.practice.status==='suggested'){
   el(third,'small',p.practice.stage+' · '+p.practice.reason);el(third,'strong',p.practice.title);el(third,'p','Ожидаемый учебный результат: '+p.practice.result);
   el(third,'small','Выполни один небольшой шаг. Доступность стенда проверь в копии; результат автоматически не засчитывается.');
   if(p.practice.available)link(third,'Перейти к практике',p.practice.route);else {el(third,'p','Наличие этого стенда в защищённом наборе не подтверждено.');link(third,'Проверить копию','ready')}
  }else{el(third,'p','Не удалось выбрать практику, связанную с этапом. Открой рабочий маршрут или проверь материалы.');link(third,'Проверить копию','ready')}
  const foot=row(body);link(foot,'Рабочий маршрут','foundation51/'+p.role);link(foot,'Подготовка без интернета','ready');
  el(body,'small','Перед работой проверь оболочку, защищённую копию и нужные скачанные файлы в разделе «Без интернета». План не проверяет наличие видео.','today54-hint');
  status.textContent=notice;
 }
 paint();return panel
}
const api={init,render,plan,preferences};root.KVToday54=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
