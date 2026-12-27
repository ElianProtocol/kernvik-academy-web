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
const exactID=x=>typeof x==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9:_-]{0,119}$/.test(x);
const safePath=x=>typeof x==='string'&&x.length<=160&&/^[a-z][\w-]*(?:\/[\w-]+){0,3}$/.test(x);
function exactPractice(ctx,role,stage){
 try{
  const x=root.KVPractice56?.next?.(ctx,role,stage);
  if(x&&exactID(x.id)&&safePath(x.route)&&safeTitle(x.title)&&x.done===false&&x.status==='not-done'&&x.reachable!==false)return x
 }catch{}
 return null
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
   const start=((index%roleStages.length)+roleStages.length)%roleStages.length,rotation=roleStages.slice(start).concat(roleStages.slice(0,start)),ordered=weakStage?[weakStage,...rotation.filter(x=>x!==weakStage)]:rotation;
   stage=ordered.find(x=>exactPractice(ctx,role,x))||ordered[0];
   reason=stage===weakStage?'Связь с темой, отмеченной для повторения':'Предложение на сегодня · этапы чередуются по календарю';
   out.theory={...out.theory,status:'covered',minutes:0,covered};
   out.practice.minutes+=studyBudget+(out.repeat.status==='none'||out.repeat.status==='clock'?repeatBudget:0)
  }
  if(stage){
   out.stage={id:stage.id,title:stage.title};
   const exact=exactPractice(ctx,role,stage);
   if(exact)out.practice={...out.practice,status:'suggested',kind:'exact',id:exact.id,stage:stage.title,title:exact.title,result:'Выполни указанное задание и проверь результат в самом тренажёре.',detail:safeTitle(exact.detail)?exact.detail:'',route:exact.route,available:true,reason,evidence:'not-done'};
   else{
    const choices=stage.practice.filter(x=>safeTitle(x?.title)&&safeTitle(x?.result)&&safePath(x.route));
    const p=choices.find(x=>practiceAvailable(x.route))||choices[0];
    if(p)out.practice={...out.practice,status:'suggested',kind:'category',id:null,stage:stage.title,title:p.title,result:p.result,route:p.route,available:practiceAvailable(p.route),reason,evidence:'unknown'}
   }
  }
 }catch{}
 return out
}
// One bounded local session per role. No progress, answers, or private text
// are written here. A record is replaced only by Start/Next/Finish/Reset.
const sessionKey=(id,role)=>'kv-today56:'+id+':'+role;
const marks=['pending','ack','skip','none'];
const dayOf=now=>{const d=new Date(now);return Number.isFinite(d.getTime())?d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'):''};
const dayOK=x=>typeof x==='string'&&/^20\d\d-\d\d-\d\d$/.test(x)&&Number.isFinite(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x;
// Optional 5.8 field on the local 5.6 session. The reservation precedes the
// existing calendar write: an interrupted/uncertain update may not add twice.
function validTimeLog(t){
 if(!t||typeof t!=='object'||Object.keys(t).length!==5||!['phase','mode','minutes','before','target'].every(k=>Object.hasOwn(t,k)))return false;
 const mins=x=>Number.isInteger(x)&&x>=0&&x<=1440;
 return ['pending','confirmed'].includes(t.phase)&&['new','add','replace'].includes(t.mode)&&mins(t.minutes)&&t.minutes>0&&mins(t.target)&&
  (t.mode==='new'?t.before===null&&t.target===t.minutes:mins(t.before)&&t.target===(t.mode==='add'?t.before+t.minutes:t.minutes))
}
function validSession(s,role){
 const keys=['revision','day','role','minutes','stageId','lessonId','practiceId','practiceRoute','practiceKind','repeatMode','repeatStatus','theoryStatus','budgets','marks','finished'];
 return !!s&&typeof s==='object'&&(Object.keys(s).length===keys.length||Object.keys(s).length===keys.length+1&&Object.hasOwn(s,'timeLog')&&s.finished===true&&validTimeLog(s.timeLog))&&keys.every(k=>Object.hasOwn(s,k))&&s.revision===1&&s.role===role&&ROLES.includes(role)&&MINUTES.includes(s.minutes)&&dayOK(s.day)&&
  (s.stageId===null||typeof s.stageId==='string'&&new RegExp('^'+role+'-[a-z][a-z0-9-]{1,50}$').test(s.stageId))&&
  (s.lessonId===null||stable(s.lessonId)&&!!s.stageId)&&['exact','category','none'].includes(s.practiceKind)&&
  (s.practiceKind==='none'?s.practiceId===null&&s.practiceRoute===null:safePath(s.practiceRoute)&&!!s.stageId&&(s.practiceKind==='exact'?exactID(s.practiceId):s.practiceId===null))&&
  s.repeatMode===split[s.minutes][0]&&['due','none','clock','unknown','unavailable'].includes(s.repeatStatus)&&['gap','covered','unknown','unavailable'].includes(s.theoryStatus)&&
  Array.isArray(s.budgets)&&s.budgets.length===3&&s.budgets.every(n=>Number.isInteger(n)&&n>=0&&n<=s.minutes)&&s.budgets.reduce((a,b)=>a+b,0)<=s.minutes&&
  Array.isArray(s.marks)&&s.marks.length===3&&s.marks.every(x=>marks.includes(x))&&typeof s.finished==='boolean'&&(!s.finished||!s.marks.includes('pending'))&&
  (s.marks[0]==='none'||s.repeatStatus==='due')&&(s.marks[1]==='none'||s.theoryStatus==='gap'&&!!s.lessonId)&&(s.marks[2]==='none'||s.practiceKind!=='none')
}
function readSession(role){
 const id=owner();if(!id||!active()||!ROLES.includes(role))return {status:'unavailable',raw:null,record:null};
 try{
  const raw=root.localStorage.getItem(sessionKey(id,role));
  if(raw===null)return {status:'missing',raw:null,record:null};
  if(typeof raw!=='string'||raw.length>2048)return {status:'invalid',raw,record:null};
  let s;try{s=JSON.parse(raw)}catch{return {status:'invalid',raw,record:null}}
  return validSession(s,role)?{status:'valid',raw,record:s}:{status:'invalid',raw,record:null}
 }catch{return {status:'unavailable',raw:null,record:null}}
}
function commitSession(role,old,next,id,version){
 if(!id||id!==scope||owner()!==id||revision!==version||!active()||!ROLES.includes(role)||!old||old.status==='unavailable'||next!==null&&!validSession(next,role))return false;
 try{
  const key=sessionKey(id,role),current=root.localStorage.getItem(key);if(current!==old.raw)return false;
  if(next===null){root.localStorage.removeItem(key);return root.localStorage.getItem(key)===null}
  const raw=JSON.stringify(next);if(raw.length>2048)return false;root.localStorage.setItem(key,raw);return root.localStorage.getItem(key)===raw
 }catch{return false}
}
const calObj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const calMins=x=>Number.isInteger(x)&&x>=0&&x<=1440;
function calendarEntry(S,day){
 if(!dayOK(day)||!calObj(S?.calendar)||!calObj(S.calendar.entries))return null;
 const entries=S.calendar.entries,exists=Object.hasOwn(entries,day),entry=exists?entries[day]:null;
 if(exists&&(!calObj(entry)||Object.keys(entry).length!==3||!['minutes','note','type'].every(k=>Object.hasOwn(entry,k))||!calMins(entry.minutes)||typeof entry.note!=='string'||entry.note.length>1000||!['mixed','theory','practice','thesis','review'].includes(entry.type)))return null;
 return {entry,raw:exists?JSON.stringify(entry):null}
}
function recordActualTime(ctx,role,old,minutes,mode,expected,id,version){
 const blocked=message=>({ok:false,status:'blocked',message});
 const pending=message=>({ok:false,status:'pending',message});
 const progress=root.KVProgress,s=old?.record;
 if(!active()||owner()!==id||scope!==id||revision!==version||!s||!validSession(s,role)||!s.finished||s.timeLog||!calMins(minutes)||minutes===0||!['new','add','replace'].includes(mode)||typeof ctx?.save!=='function')return blocked('Не удалось подтвердить закрытое занятие или введённые минуты. Ничего не записано.');
 const S=ctx.S,priorCalendar=S?.calendar,oldDay=calendarEntry(S,s.day);
 if(!oldDay||oldDay.raw!==expected||(oldDay.entry===null)!==(mode==='new'))return blocked('Запись календаря изменена или выбор добавления/замены не подтверждён. Обнови экран.');
 const before=oldDay.entry?.minutes??null,target=mode==='add'?before+minutes:minutes;
 if(!calMins(target))return blocked('Итог не может превышать 1440 минут. Сократи время или проверь существующую запись.');
 const entry=oldDay.entry?{...oldDay.entry,minutes:target}:{minutes:target,note:'',type:'mixed'};
 const calendar={...priorCalendar,entries:{...priorCalendar.entries,[s.day]:entry}};
 try{
  // Fail closed on old/unavailable adapters; never mutate if disk/live snapshots differ.
  if(progress?.writable?.()!==true||progress?.freshFor?.(S)!==true)return blocked('Хранилище недоступно или прогресс изменён. Сначала синхронизируйся.');
  const raw=JSON.stringify({...S,calendar}),bytes=typeof root.TextEncoder==='function'?new root.TextEncoder().encode(raw).byteLength:raw.length*3;
  if(bytes>=950000)return blocked('Прогресс близок к лимиту хранения. Старые данные не удалены.');
 }catch{return blocked('Не удалось проверить сохранение календаря.')}
 const reservation={...s,timeLog:{phase:'pending',mode,minutes,before,target}};
 if(!commitSession(role,old,reservation,id,version))return blocked('Не удалось закрепить отметку времени на этом устройстве. Календарь не изменён.');
 const reserved=readSession(role);
 if(reserved.raw!==JSON.stringify(reservation))return pending('Отметка времени требует сверки. Проверь календарь; повторное добавление заблокировано.');
 let confirmed=false;
 try{
  if(owner()!==id||scope!==id||revision!==version||progress.writable()!==true||progress.freshFor(S)!==true||S.calendar!==priorCalendar||calendarEntry(S,s.day)?.raw!==expected)throw Error('changed');
  S.calendar=calendar;
  if(ctx.save()!==true||progress.writable()!==true||progress.freshFor(S)!==true)throw Error('unconfirmed');
  confirmed=true;
 }catch{
  if(!confirmed&&S.calendar===calendar)S.calendar=priorCalendar;
  return pending('Запись календаря не подтверждена. Сверь день в календаре после синхронизации: повторное добавление из этого занятия заблокировано.');
 }
 const final={...reservation,timeLog:{...reservation.timeLog,phase:'confirmed'}};
 if(!commitSession(role,reserved,final,id,version))return {ok:true,status:'pending',message:'Календарь сохранён, но локальная отметка требует сверки. Повторно минуты не прибавляй.'};
 return {ok:true,status:'saved',message:'Записано: '+s.day+' · всего '+target+' мин. Прежняя заметка и тип сохранены.'}
}
function makeSession(p,now=Date.now()){
 const exact=p.practice.kind==='exact'&&exactID(p.practice.id),category=p.practice.kind==='category';
 const hasPractice=p.practice.status==='suggested'&&safePath(p.practice.route)&&(exact||category)&&!!p.stage;
 const s={revision:1,day:dayOf(now),role:p.role,minutes:p.minutes,stageId:p.stage?.id||null,lessonId:p.theory.lesson?.id||null,
  practiceId:hasPractice&&exact?p.practice.id:null,practiceRoute:hasPractice?p.practice.route:null,practiceKind:hasPractice?(exact?'exact':'category'):'none',
  repeatMode:split[p.minutes][0],repeatStatus:p.repeat.status,theoryStatus:p.theory.status,budgets:[p.repeat.minutes,p.theory.minutes,p.practice.minutes],
  marks:[p.repeat.status==='due'?'pending':'none',p.theory.status==='gap'&&p.theory.lesson?.available?'pending':'none',hasPractice&&p.practice.available?'pending':'none'],finished:false};
 return validSession(s,p.role)?s:null
}
function anchored(ctx,s,now=Date.now()){
 const out={role:s.role,minutes:s.minutes,stage:null,repeat:{status:s.repeatStatus,minutes:s.budgets[0],count:0,remaining:null,titles:[]},theory:{status:s.theoryStatus,minutes:s.budgets[1]},practice:{status:'unknown',minutes:s.budgets[2]}};
 try{
  const p=root.KVRepeat50?.plan?.(ctx,media,s.repeatMode,now);
  if(s.repeatStatus==='due'&&p&&!p.error&&Number.isInteger(p.total)&&p.total>0&&Array.isArray(p.queue)&&Number.isInteger(p.remaining)){
   out.repeat={status:p.queue.length?'due':p.clockIssues?'clock':'none',minutes:s.budgets[0],count:p.queue.length,remaining:p.remaining,titles:[...new Set(p.queue.map(c=>c.title).filter(safeTitle))],clockIssues:p.clockIssues||0,anchored:true}
  }else if(s.repeatStatus==='due')out.repeat.status='unknown'
 }catch{if(s.repeatStatus==='due')out.repeat.status='unknown'}
 let stage;
 try{const b=media?.foundation51;if(root.KVFoundation51?.valid?.(b))stage=b.roles[s.role].stages.find(x=>x.id===s.stageId&&x.tier==='must')}catch{}
 if(stage)out.stage={id:stage.id,title:stage.title};
 if(s.theoryStatus==='gap'&&s.lessonId){
  const item=lessonInfo(ctx,s.lessonId);let passed=false;
  try{passed=(root.KVKnowledge49Core?.completed?.(ctx)||[]).includes(s.lessonId)}catch{}
  out.theory={...out.theory,stage:stage?.title||'Этап не подтверждён',lesson:{...item,available:!!stage&&stage.lessons.includes(s.lessonId)&&item?.available===true},state:'anchored',passed}
 }else if(s.theoryStatus==='covered')out.theory.anchored=true;
 if(stage&&s.practiceKind==='category'){
  const p=stage.practice.find(x=>x.route===s.practiceRoute);
  if(p&&safeTitle(p.title)&&safeTitle(p.result))out.practice={...out.practice,status:'suggested',kind:'category',id:null,title:p.title,result:p.result,route:p.route,stage:stage.title,available:practiceAvailable(p.route),reason:'Закреплённая категория · точный незавершённый результат не подтверждён',evidence:'unknown'}
 }else if(stage&&s.practiceKind==='exact'){
  try{
   const item=root.KVPractice56?.evidence?.(ctx)?.items?.find?.(x=>x.id===s.practiceId&&x.route===s.practiceRoute);
   if(item&&safeTitle(item.title)&&safePath(item.route))out.practice={...out.practice,status:'suggested',kind:'exact',id:item.id,title:item.title,result:'Выполни указанное задание и проверь результат в самом тренажёре.',detail:safeTitle(item.detail)?item.detail:'',route:item.route,stage:stage.title,available:item.reachable!==false,reason:'Закреплённое задание',evidence:item.status==='done'&&item.done===true?'done':item.status==='not-done'&&item.done===false?'not-done':'unknown'}
  }catch{}
  // No matching authenticated evidence: never silently replace the target.
  if(out.practice.status==='unknown')out.practice={...out.practice,status:'anchored-unavailable',kind:'exact',id:s.practiceId,stage:stage.title,available:false}
 }
 return out
}
function paths(p,mode){
 return [p.repeat.status==='due'?'repeat50/'+mode:null,p.theory.status==='gap'&&p.theory.lesson?.available?p.theory.lesson.route:null,p.practice.status==='suggested'&&p.practice.available?p.practice.route:null]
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
function button(p,t,fn,primary=false){const n=el(p,'button',t,primary?'primary':null);n.type='button';n.onclick=fn;return n}
function navTo(path){try{const loc=root.location||globalThis.location;if(loc&&safePath(path))loc.hash='#'+path}catch{}}
function confirmReset(){try{return (root.confirm||globalThis.confirm)?.('Сбросить только закреплённый план этого дня и роли? Оценки, очередь повторения и результаты уроков останутся без изменений.')===true}catch{return false}}
function render(ctx,host,roleHint){
 if(!host||!root.document)return null;
 let panel=host.querySelector?.('.today54');if(!panel)panel=el(host,'section',null,'card today54');
 panel.replaceChildren();
 const token={},version=revision,id=owner();panelTokens.set(panel,token);
 el(panel,'div','НА СЕГОДНЯ','today54-kicker');el(panel,'h2','Что делать сегодня');
 if(!active()){el(panel,'p','Учебный план пока недоступен. Открой защищённую учебную копию.');link(panel,'Проверить копию','ready',true);return panel}
 let pref=preferences(),notice='',paintVersion=0;if(ROLES.includes(roleHint))pref={...pref,role:roleHint};
 const controls=row(panel,'today54-controls'),body=el(panel,'div',null,'today54-body'),status=el(panel,'p',null,'today54-status');status.setAttribute('role','status');
 const canChange=()=>panelTokens.get(panel)===token&&revision===version&&owner()===id&&scope===id&&panel.isConnected!==false;
 function set(k,v){
  if(!canChange())return;
  const next={...pref,[k]:v};if(!validPreference(next))return;
  pref=next;notice=persistPreference(id,pref,version)?'Настройка сохранена на этом устройстве.':'Настройка действует на открытом экране; сохранение на устройстве не подтверждено.';
  paint()
 }
 const roleInput=select(controls,'Рабочая роль',[['soc','SOC L1'],['sa','Junior SysAdmin']],pref.role,v=>set('role',v));
 const timeInput=select(controls,'Время на занятия',MINUTES.map(m=>[m,m+' мин']),pref.minutes,v=>set('minutes',Number(v)));
 function saveChange(expected,next,msg){
  if(!canChange())return false;
  const ok=commitSession(pref.role,expected,next,id,version);
  notice=ok?msg:'Не удалось подтвердить запись плана на устройстве или его изменил другой экран. Старые оценки не изменены.';
  paint();return ok
 }
 function paint(){
  const thisPaint=++paintVersion,canAct=()=>canChange()&&paintVersion===thisPaint;
  body.replaceChildren();let read=readSession(pref.role),s=read.status==='valid'&&(!read.record.finished||read.record.day===dayOf(Date.now()))?read.record:null;
  roleInput.value=pref.role;timeInput.value=String(s?.minutes??pref.minutes);timeInput.disabled=!!s;
  el(body,'p','Повторение учитывает обе изучавшиеся специальности; новая тема и практика выбираются по роли. План фиксируется при начале, а отметки здесь не заменяют зачёт урока или лаборатории.','today54-hint');
  if(read.status==='invalid'||read.status==='unavailable'){
   el(body,'p',read.status==='invalid'?'Сохранённый план не прошёл проверку. Он не перезаписывается автоматически.':'Локальное хранилище плана недоступно. Запись и возобновление не подтверждены.','today54-hint');
   if(read.status==='invalid')button(body,'Сбросить только этот план',()=>{if(canAct()&&confirmReset())saveChange(read,null,'План удалён, учебный прогресс сохранён.')});
   link(body,'Открыть рабочий маршрут','foundation51/'+pref.role);link(body,'Проверить копию','ready');status.textContent=notice;return
  }
  const p=s?anchored(ctx,s):plan(ctx,pref.role,pref.minutes),mode=s?.repeatMode??split[pref.minutes][0];
  const open=paths(p,mode);
  // A review already performed may now have zero due cards. Keep the anchored
  // review route reachable, but never declare the checklist step complete.
  if(s?.repeatStatus==='due'&&(p.repeat.status==='none'||p.repeat.status==='clock'))open[0]='repeat50/'+mode;
  const current=s?s.marks.indexOf('pending'):-1,first=open.find(Boolean);
  function begin(ev,target){
   ev?.preventDefault?.();if(!canAct())return;
   const fresh=readSession(pref.role);
   if(fresh.raw!==read.raw||fresh.status!==read.status){notice='План уже изменён на другом экране. Проверь текущий вариант.';paint();return}
   const latest=plan(ctx,pref.role,pref.minutes),next=makeSession(latest),destinations=paths(latest,mode);
   if(!next||!next.marks.includes('pending')||!destinations.includes(target)){notice='План изменился. Проверь обновлённые шаги.';paint();return}
   if(saveChange(fresh,next,'Занятие закреплено на устройстве.'))navTo(target)
  }
  function openLink(p,t,path,primary=false){
   const a=link(p,t,path,primary);if(!s)a.onclick=e=>begin(e,path);return a
  }
  function markStep(value){
   if(!canAct()||!s||current<0||s.marks[current]!=='pending')return;
   const next={...s,marks:s.marks.map((v,i)=>i===current?value:v)};
   const ok=saveChange(read,next,value==='ack'?'Шаг отмечен тобой; оценки не изменены.':'Шаг пропущен; он не засчитан как учебный результат.');
   const nextIndex=next.marks.indexOf('pending');if(ok&&value==='ack'&&nextIndex>=0&&open[nextIndex])navTo(open[nextIndex])
  }
  // Offer only explicit actual time, never fill the plan duration or compute
  // wall-clock elapsed time. The anchored date is visible before saving.
  function timeLogView(parent,read){
   const item=read?.record;if(!item?.finished)return;
   const box=el(parent,'section',null,'today56-session');el(box,'h3','Записать фактическое время');
   el(box,'p','Дата записи: '+item.day+'. Укажи только реально затраченное время; минуты плана не переносятся автоматически. Если время уже внесено в календарь, не добавляй его повторно.','today54-hint');
   if(item.timeLog){const t=item.timeLog;el(box,'p',t.phase==='confirmed'?'Время записано: '+t.minutes+' мин; итог на дату записи был '+t.target+' мин.':'Есть неподтверждённая отметка времени. Сверь '+item.day+' в календаре; повторное добавление из этого занятия заблокировано.','today54-hint');link(box,'Открыть календарь','calendar');return}
   const day=calendarEntry(ctx.S,item.day);
   if(!day){el(box,'p','Запись календаря не распознана. Открой календарь и проверь её вручную.');link(box,'Календарь','calendar');return}
   const label=el(box,'label','Фактические минуты'),input=el(label,'input');input.type='number';input.min='1';input.max='1440';input.step='1';input.value='';input.setAttribute('aria-label','Фактические минуты');
   let mode='new';
   if(day.entry){
    el(box,'p','В календаре за эту дату уже записано '+day.entry.minutes+' мин. Прежняя заметка и тип сохранятся.');
    mode='';
    select(box,'Как учесть введённые минуты',[['','Выбери действие'],['add','Добавить только новое время'],['replace','Заменить общий итог за день']],'',v=>{mode=v});
   }
   button(box,'Записать время в календарь',()=>{
    if(!canAct())return;const raw=String(input.value).trim();
    if(!/^\d{1,4}$/.test(raw)||!['new','add','replace'].includes(mode)){notice='Введи фактические минуты и явно выбери действие.';status.textContent=notice;return}
    const result=recordActualTime(ctx,pref.role,read,Number(raw),mode,day.raw,id,version);
    notice=result.message;paint()
   },true)
  }
  if(s){
   const done=s.marks.filter(x=>x==='ack'||x==='skip').length,total=s.marks.filter(x=>x!=='none').length;
   const summary=el(body,'section',null,'today56-session');
   el(summary,'strong',(s.finished?'Занятие закрыто':s.day===dayOf(Date.now())?'Закреплено на сегодня':'Незавершённое занятие за '+s.day)+' · '+s.minutes+' мин');
   el(summary,'p','Отмечено или пропущено '+done+' из '+total+' шагов. Теория и практика не перестраиваются до конца этого занятия.','today54-hint');
   const bar=el(summary,'progress');bar.max=Math.max(1,total);bar.value=done;bar.setAttribute('aria-label','Отметки плана');
   if(s.finished)el(summary,'p','Чек-лист закрыт. Это твоя отметка о занятии, а не новый экзаменационный результат.');
   else if(current>=0){if(open[current])openLink(summary,'Продолжить занятие →',open[current],true);else link(summary,'Проверить копию','ready',true)}
   else button(summary,'Завершить занятие',()=>{if(canAct())saveChange(read,{...s,finished:true},'Занятие закрыто по твоей отметке; оценки не изменены.')},true);
   button(summary,s.finished?'Составить новый план':'Сбросить только этот план',()=>{if(canAct()&&confirmReset())saveChange(read,null,'План удалён, учебный прогресс сохранён.')});
   if(s.finished)timeLogView(body,read)
  }else{
   if(first)openLink(body,'Начать занятие →',first,true);else link(body,'Проверить копию','ready',true);
   if(read.status==='valid'&&read.record.finished&&read.record.timeLog?.phase!=='confirmed')timeLogView(body,read)
  }
  function stepState(box,i){
   if(!s)return;
   const value=s.marks[i],label=value==='ack'?'Отмечено тобой':value==='skip'?'Пропущено':value==='none'?'Не входило в закреплённый план':i===current?'Текущий шаг':'Ожидает';
   el(box,'span',label,'today56-mark '+value);
   if(!s.finished&&i===current&&value==='pending'){
    const a=row(box);button(a,current===s.marks.lastIndexOf('pending')||!open[s.marks.findIndex((v,i)=>i>current&&v==='pending')]?'Отметить шаг':'Отметить шаг и дальше',()=>markStep('ack'),true);button(a,'Пропустить',()=>markStep('skip'))
   }
  }
  const firstStep=section(body,'01','Повторить',p.repeat.minutes);
  if(p.repeat.status==='due'){
   el(firstStep,'strong',p.repeat.count+' заданий из '+p.repeat.remaining+' к повторению сейчас');
   if(p.repeat.titles.length)el(firstStep,'p',p.repeat.titles.join(' · '),'today54-detail');
   if(p.repeat.clockIssues)el(firstStep,'p','Часть карточек исключена из-за даты устройства. Проверь часы.');
   el(firstStep,'small','Лимит этого шага — '+mode+' мин. Постоянная настройка повторения не меняется.');
   openLink(firstStep,'Открыть очередь повторения','repeat50/'+mode)
  }else if(p.repeat.status==='none'){
   el(firstStep,'p',s?.repeatStatus==='due'?'Сейчас в очереди нет карточек со сроком сегодня. Проверь и отметь шаг сам.':'По текущим данным срок повторения сегодня не наступил.');
   if(s?.repeatStatus==='due')openLink(firstStep,'Сверить очередь','repeat50/'+mode)
  }else if(p.repeat.status==='clock'){el(firstStep,'p','Нет доступных карточек на сегодня; часть сроков зависит от неверной даты устройства. Проверь часы.');link(firstStep,'Открыть повторение','repeat50/'+mode)}
  else{el(firstStep,'p','Не удалось подтвердить очередь повторения. Это не означает, что повторов нет.');link(firstStep,'Проверить копию','ready')}
  stepState(firstStep,0);
  const second=section(body,'02','Разобрать новое',p.theory.minutes);
  if(p.theory.status==='gap'){
   el(second,'small',p.theory.stage+' · рабочий минимум');el(second,'strong',p.theory.lesson.title);
   el(second,'p',s?(p.theory.passed?'Урок сейчас подтверждён как зачтённый в курсе. Отметь шаг явно, чтобы продолжить занятие.':'Это тема, закреплённая при начале занятия. Сверь незнакомые части и проверь понимание.'):p.theory.state==='partial'?'Часть понятий уже покрыта связанными уроками. Открой только незнакомые части и проверь понимание.':'По карте знаний эта тема ещё не покрыта. Разбери главное и попробуй объяснить своими словами.');
   if(p.theory.lesson.available)openLink(second,'Открыть урок',p.theory.lesson.route);else{el(second,'p','Текст или исходный этап урока не подтверждён в доступной копии.');link(second,'Проверить копию','ready')}
  }else if(p.theory.status==='covered'){
   el(second,'p',s?'На момент начала рабочий минимум был покрыт по карте. Это не подтверждает практические навыки.':'Рабочий минимум теоретически покрыт по текущей карте: '+p.theory.covered.direct+' напрямую, '+p.theory.covered.shared+' через связанные уроки. Повторять весь курс не нужно; это не подтверждает практические навыки.');link(second,'Сверить маршрут','foundation51/'+p.role)
  }else{
   el(second,'p','Не удалось определить следующий пробел по сохранённой карте. Прогресс не считаем потерянным.');
   link(second,'Проверить копию','ready');link(second,'Открыть рабочий маршрут','foundation51/'+p.role)
  }
  stepState(second,1);
  const third=section(body,'03','Закрепить на практике',p.practice.minutes);
  if(p.practice.status==='suggested'){
   el(third,'small',p.practice.stage+' · '+p.practice.reason);el(third,'strong',p.practice.title);el(third,'p','Ожидаемый учебный результат: '+p.practice.result);
   if(p.practice.detail)el(third,'small','Как учитывается результат: '+p.practice.detail);
   el(third,'small',p.practice.evidence==='done'?'Сохранённая учебная запись отмечает задание выполненным. Это не независимая проверка; отметь шаг явно.':p.practice.evidence==='not-done'?'По проверяемым данным конкретное задание ещё не завершено.':'Незавершённость конкретного задания не подтверждена; это категория практики, а не точное задание.');
   if(p.practice.available)openLink(third,'Перейти к практике',p.practice.route);else {el(third,'p','Наличие или доступность этого задания в защищённом наборе не подтверждена.');link(third,'Проверить копию','ready')}
  }else{el(third,'p',s?.practiceId?'Закреплённое задание не найдено в текущей копии. Оно не заменено другим автоматически.':'Не удалось выбрать практику, связанную с этапом. Открой рабочий маршрут или проверь материалы.');link(third,'Проверить копию','ready')}
  stepState(third,2);
  const foot=row(body);link(foot,'Рабочий маршрут','foundation51/'+p.role);link(foot,'Подготовка без интернета','ready');
  el(body,'small','Перед работой проверь оболочку, защищённую копию и нужные скачанные файлы в разделе «Без интернета». План не проверяет наличие видео.','today54-hint');
  status.textContent=notice;
 }
 paint();return panel
}
function decorate(ctx,route){
 if(!ctx?.A||!root.document||!active()||ctx.A.querySelector?.('.today56-return'))return;
 const path=(root.location||globalThis.location)?.hash?.replace(/^#/,'')||'';
 if(!path||path==='home'||path==='study'||/^study\/today-(?:soc|sa)$/.test(path))return;
 const selected=preferences().role,order=[selected,...ROLES.filter(x=>x!==selected)];
 for(const role of order){
  const read=readSession(role),s=read.record;if(!s||s.finished)continue;
  const p=anchored(ctx,s),candidates=paths(p,s.repeatMode);
  if(s.repeatStatus==='due')candidates[0]='repeat50/'+s.repeatMode;
  if(path!==candidates[0]&&path!==candidates[1]&&path!==candidates[2]&&path!==p.practice.route)continue;
  function returnBar(){const b=el(null,'aside',null,'card today56-return');el(b,'strong','Закреплённое занятие · '+(role==='soc'?'SOC L1':'Junior SysAdmin'));link(b,'К чек-листу занятия','study/today-'+role);return b}
  ctx.A.prepend(returnBar());ctx.A.append(returnBar());return
 }
}
const api={init,render,plan,preferences,decorate,readSession,validSession,makeSession,anchored,recordActualTime,calendarEntry};root.KVToday54=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
