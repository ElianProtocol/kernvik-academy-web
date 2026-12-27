/* Offline training workshift engine. Curated scenario content lives only in the protected course bundle. */
(function(root){'use strict';
const REV=1,STATE='workshift50',MAX_PROGRESS_BYTES=950000,MAX_ATTEMPTS=40,MAX_JOURNAL=160,copy=x=>JSON.parse(JSON.stringify(x)),obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),
 id=x=>typeof x==='string'&&/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(x)&&x.length<=60,
 str=x=>typeof x==='string'&&!!x.trim()&&x.length<=2000,
 integer=(x,min=0,max=100000)=>Number.isInteger(x)&&x>=min&&x<=max,
 unique=xs=>new Set(xs).size===xs.length,own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
function valid(d){
 if(!obj(d)||d.revision!==REV||!str(d.name)||!Array.isArray(d.shifts)||d.shifts.length<2||d.shifts.length>8||!unique(d.shifts.map(s=>s?.id)))return false;
 for(const sh of d.shifts){
  if(!obj(sh)||!id(sh.id)||!str(sh.title)||!str(sh.brief)||!integer(sh.duration,20,600)||!Array.isArray(sh.events)||sh.events.length<8||sh.events.length>30||!unique(sh.events.map(c=>c?.id)))return false;
  let previous=-1;const domains=new Set();
  for(const c of sh.events){
   if(!obj(c)||!id(c.id)||!str(c.title)||!str(c.description)||!str(c.learning)||!['soc','sysadmin'].includes(c.domain)||!integer(c.arrival,0,sh.duration)||c.arrival<previous||!integer(c.sla,5,180)||!integer(c.risk,1,5)||!integer(c.impact,1,3)||!Array.isArray(c.evidence)||c.evidence.length<2||c.evidence.length>6||!unique(c.evidence.map(e=>e?.id))||!Array.isArray(c.decisions)||c.decisions.length<3||c.decisions.length>6||!unique(c.decisions.map(e=>e?.id)))return false;
   previous=c.arrival;domains.add(c.domain);
   if(!c.evidence.every(e=>obj(e)&&id(e.id)&&str(e.label)&&str(e.result)&&integer(e.minutes,1,10)))return false;
   if(!c.decisions.every(a=>obj(a)&&id(a.id)&&str(a.label)&&str(a.feedback)&&str(a.reason)&&integer(a.minutes,1,15)&&['resolved','escalated','incorrect'].includes(a.outcome))||c.decisions.filter(a=>a.outcome!=='incorrect').length!==1)return false;
  }
  if(domains.size!==2||sh.events[0].arrival!==0)return false;
 }
 return true;
}
const initial=()=>({revision:REV,shifts:{}}),newShift=()=>({time:0,cases:{},journal:[],finishedAt:null});
const byId=(d,shiftId)=>d.shifts.find(s=>s.id===shiftId);
const eventBy=(sh,caseId)=>sh.events.find(c=>c.id===caseId);
function activityIntervals(c,x){
 const checks=Object.entries(x.evidence).map(([id,end])=>({end,cost:c.evidence.find(e=>e.id===id).minutes,kind:'evidence'}));
 const attempts=x.attempts.map(a=>({end:a.time,cost:c.decisions.find(d=>d.id===a.choice).minutes,kind:'attempt'}));
 return [...checks,...attempts].map(v=>({...v,start:v.end-v.cost})).sort((a,b)=>a.end-b.end);
}
function validCase(c,x,time,count){
 if(!obj(x)||!integer(x.takenAt,c.arrival,time)||!integer(x.rankAtTake,1,count)||typeof x.priorityMiss!=='boolean'||(x.priorityTop!==null&&!id(x.priorityTop))||!obj(x.evidence)||!Array.isArray(x.attempts)||x.attempts.length>MAX_ATTEMPTS||!integer(x.wrongCount)||!integer(x.missingCount))return false;
 if(!Object.entries(x.evidence).every(([k,v])=>{const e=c.evidence.find(e=>e.id===k);return !!e&&integer(v,x.takenAt+e.minutes,time)}))return false;
 let priorAttempt=x.takenAt;
 for(const a of x.attempts){
  const decision=c.decisions.find(d=>d.id===a?.choice);
  if(!obj(a)||!decision||!['incorrect','missing-evidence','resolved','escalated'].includes(a.result)||(a.result!=='missing-evidence'&&decision.outcome!==a.result)||!integer(a.time,priorAttempt+decision.minutes,time))return false;
  const complete=c.evidence.every(e=>own(x.evidence,e.id)&&x.evidence[e.id]<=a.time-decision.minutes);
  if((a.result==='missing-evidence')===complete)return false;
  priorAttempt=a.time;
 }
 const intervals=activityIntervals(c,x);
 let end=x.takenAt;for(const v of intervals){if(v.start<end)return false;end=v.end}
 const retainedWrong=x.attempts.filter(a=>a.result==='incorrect').length,retainedMissing=x.attempts.filter(a=>a.result==='missing-evidence').length;
 if(x.wrongCount<retainedWrong||x.missingCount<retainedMissing)return false;
 const omitted=x.wrongCount-retainedWrong+x.missingCount-retainedMissing;
 const minCost=intervals.reduce((n,v)=>n+v.cost,0)+omitted*Math.min(...c.decisions.map(a=>a.minutes));
 const endTime=x.closedAt===null?time:x.closedAt;
 if(endTime-x.takenAt<minCost||end>endTime)return false;
 if(x.closedAt===null)return x.outcome===null&&!x.attempts.some(a=>['resolved','escalated'].includes(a.result));
 return integer(x.closedAt,x.takenAt,time)&&['resolved','escalated'].includes(x.outcome)&&x.attempts.at(-1)?.result===x.outcome&&x.attempts.at(-1)?.time===x.closedAt&&Object.keys(x.evidence).length===c.evidence.length&&c.decisions.find(a=>a.id===x.attempts.at(-1)?.choice)?.outcome===x.outcome;
}
function stateValid(d,s){
 if(!valid(d)||!obj(s)||s.revision!==REV||!obj(s.shifts))return false;
 for(const [sid,x] of Object.entries(s.shifts)){
  const sh=byId(d,sid);if(!sh||!obj(x)||!integer(x.time)||!obj(x.cases)||!Array.isArray(x.journal)||x.journal.length>MAX_JOURNAL)return false;
  if(!Object.entries(x.cases).every(([cid,y])=>{const c=eventBy(sh,cid);return !!c&&validCase(c,y,x.time,sh.events.length)&&(y.priorityTop===null||eventBy(sh,y.priorityTop)?.arrival<=y.takenAt)}))return false;
  // The virtual clock is shared by the whole queue: two retained operations cannot overlap.
  const intervals=Object.entries(x.cases).flatMap(([cid,y])=>activityIntervals(eventBy(sh,cid),y)).sort((a,b)=>a.end-b.end);
  let end=0;for(const v of intervals){if(v.start<end)return false;end=v.end}
  if(!x.journal.every(e=>{
   if(!obj(e)||!integer(e.time,0,x.time)||!str(e.kind)||!str(e.message))return false;
   const c=e.caseId===undefined?null:eventBy(sh,e.caseId);
   return (e.caseId===undefined||!!c)&&(e.evidenceId===undefined||!!c?.evidence.some(v=>v.id===e.evidenceId))&&(e.choiceId===undefined||!!c?.decisions.some(v=>v.id===e.choiceId));
  }))return false;
  if(x.finishedAt!==null&&(x.finishedAt!==x.time||sh.events.some(c=>x.cases[c.id]?.closedAt==null)||x.finishedAt<Math.max(...Object.values(x.cases).map(c=>c.closedAt))))return false;
 }
 return true;
}
const due=c=>c.arrival+c.sla;
function priority(c,time){
 const remaining=due(c)-time;
 const urgency=remaining<=0?30+Math.min(15,Math.abs(remaining)):remaining<=10?20:remaining<=20?10:0;
 return c.risk*20+c.impact*8+urgency;
}
function queue(sh,r){
 return sh.events.filter(c=>c.arrival<=r.time&&r.cases[c.id]?.closedAt==null).sort((a,b)=>priority(b,r.time)-priority(a,r.time)||due(a)-due(b)||b.risk-a.risk||a.arrival-b.arrival||a.id.localeCompare(b.id));
}
function caseGrade(c,x,time=null){
 const closed=x?.closedAt!=null,late=Math.max(0,(closed?x.closedAt:time??0)-due(c)),wrong=x?.wrongCount||0,missing=x?.missingCount||0,priorityMiss=!!x?.priorityMiss;
 const penalties={priority:priorityMiss?12:0,wrong:Math.min(40,wrong*10),evidence:Math.min(30,missing*8),sla:Math.min(40,late*2)};
 return {score:closed?Math.max(0,100-Object.values(penalties).reduce((a,b)=>a+b,0)):0,late,wrong,missing,priorityMiss,penalties};
}
function shiftSummary(sh,r){
 if(!r)return {resolved:0,total:sh.events.length,score:0,finished:false,time:0,overrun:0,late:0,wrong:0,missing:0,priorityMisses:0,escalated:0,remaining:sh.events.length};
 const grades=sh.events.map(c=>caseGrade(c,r.cases[c.id],r.time)),resolved=sh.events.filter(c=>r.cases[c.id]?.closedAt!=null).length,overrun=Math.max(0,r.time-sh.duration);
 const score=Math.max(0,Math.round(grades.reduce((n,g)=>n+g.score,0)/sh.events.length)-Math.min(15,overrun));
 return {resolved,total:sh.events.length,score,finished:r.finishedAt!==null,time:r.time,overrun,late:grades.filter(g=>g.late>0).length,
  wrong:grades.reduce((n,g)=>n+g.wrong,0),missing:grades.reduce((n,g)=>n+g.missing,0),priorityMisses:grades.filter(g=>g.priorityMiss).length,escalated:sh.events.filter(c=>r.cases[c.id]?.outcome==='escalated').length,remaining:sh.events.length-resolved};
}
function summary(d,S){
 const out={available:false,stateValid:false,completed:0,total:d?.shifts?.length||0,score:0,resolved:0,cases:0,inProgress:0,roles:{soc:{resolved:0,cases:0,score:0},sa:{resolved:0,cases:0,score:0}}};
 if(!valid(d))return out;
 const state=S?.meta?.[STATE];out.available=true;out.stateValid=state===undefined||stateValid(d,state);
 const stored=out.stateValid&&state!==undefined?state:initial(),scores=[],roleGrades={soc:[],sa:[]};
 for(const sh of d.shifts){
  const r=stored.shifts[sh.id],m=shiftSummary(sh,r);out.cases+=m.total;out.resolved+=m.resolved;
  if(m.finished){out.completed++;scores.push(m.score)}else if(r)out.inProgress++;
  for(const c of sh.events){const role=c.domain==='soc'?'soc':'sa',rec=r?.cases[c.id];out.roles[role].cases++;
   if(rec?.closedAt!=null){out.roles[role].resolved++;roleGrades[role].push(caseGrade(c,rec).score)}
  }
 }
 if(scores.length)out.score=Math.round(scores.reduce((a,b)=>a+b,0)/scores.length);
 for(const role of ['soc','sa'])if(roleGrades[role].length)out.roles[role].score=Math.round(roleGrades[role].reduce((a,b)=>a+b,0)/roleGrades[role].length);
 return out;
}
const fail=(s,message)=>({state:s,changed:false,ok:false,message});
function log(r,kind,message,refs={}){r.journal.push({time:r.time,kind,message:String(message).slice(0,600),...refs});if(r.journal.length>MAX_JOURNAL)r.journal=r.journal.slice(-MAX_JOURNAL)}
function tick(r,n){r.time=Math.min(100000,r.time+n)}
function change(d,s,shiftId,kind,caseId=null,choice=null){
 if(!stateValid(d,s))return fail(s,'Сохранённая смена несовместима. Она не изменена.');
 const sh=byId(d,shiftId);if(!sh)return fail(s,'Учебная смена не найдена.');
 if(kind==='start'){
  if(s.shifts[shiftId])return {state:s,changed:false,ok:true,message:'Смена уже начата; продолжай с сохранённого времени.'};
  const next=copy(s);next.shifts[shiftId]=newShift();log(next.shifts[shiftId],'start','Начата виртуальная смена.');
  return {state:next,changed:true,ok:true,message:'Смена начата. Время: 0 мин. Открой очередь поступивших событий.'};
 }
 const r=s.shifts[shiftId];if(!r)return fail(s,'Сначала начни смену.');
 if(r.finishedAt!==null)return fail(s,'Смена уже завершена. Отчёт и результаты сохранены.');
 if(kind==='wait'){
  const future=sh.events.find(c=>c.arrival>r.time);
  if(!future)return fail(s,'Все события уже поступили. Обработай оставшуюся очередь.');
  const next=copy(s),nr=next.shifts[shiftId],old=nr.time;nr.time=future.arrival;log(nr,'wait','Ожидание до следующего события: +'+(nr.time-old)+' мин.');
  return {state:next,changed:true,ok:true,message:'Поступили новые события. Проверь приоритеты и оставшийся SLA.'};
 }
 if(kind==='finish'){
  if(sh.events.some(c=>r.cases[c.id]?.closedAt==null))return fail(s,'Сначала обработай все события смены, включая ещё не поступившие.');
  const next=copy(s),nr=next.shifts[shiftId];nr.finishedAt=nr.time;log(nr,'finish','Смена закрыта, итоговый отчёт зафиксирован.');
  return {state:next,changed:true,ok:true,message:'Смена завершена. Открывай итоговый отчёт.'};
 }
 const c=eventBy(sh,caseId);if(!c||c.arrival>r.time)return fail(s,'Событие ещё не поступило.');
 const x=r.cases[c.id];if(x?.closedAt!=null)return fail(s,'Случай уже обработан. Результат доступен в отчёте.');
 if(kind==='take'){
  if(x)return {state:s,changed:false,ok:true,message:'Случай уже в работе.'};
  const order=queue(sh,r),rank=order.findIndex(y=>y.id===c.id)+1,top=order[0];
  const missed=top&&top.id!==c.id&&priority(top,r.time)-priority(c,r.time)>=10;
  const next=copy(s),nr=next.shifts[shiftId];nr.cases[c.id]={takenAt:nr.time,rankAtTake:rank,priorityTop:top?.id||null,priorityMiss:!!missed,evidence:{},attempts:[],wrongCount:0,missingCount:0,closedAt:null,outcome:null};
  log(nr,'take','Взято в работу, место в очереди '+rank+(missed?' · есть более приоритетный случай.':'.'),{caseId:c.id});
  return {state:next,changed:true,ok:true,message:missed?'Случай взят, но по сочетанию риска и SLA выше стоял «'+top.title+'». Это будет отражено в разборе.':'Случай взят в работу. Собери подтверждения и оцени решение.'};
 }
 if(!x)return fail(s,'Сначала возьми случай в работу.');
 if(kind==='evidence'){
  const e=c.evidence.find(y=>y.id===choice);if(!e)return fail(s,'Проверка не найдена.');
  if(own(x.evidence,e.id))return {state:s,changed:false,ok:true,message:e.result};
  if(!integer(r.time+e.minutes))return fail(s,'Достигнут лимит виртуального времени.');
  const next=copy(s),nr=next.shifts[shiftId],nx=nr.cases[c.id];tick(nr,e.minutes);nx.evidence[e.id]=nr.time;log(nr,'evidence','Проверка выполнена (+ '+e.minutes+' мин.)',{caseId:c.id,evidenceId:e.id});
  return {state:next,changed:true,ok:true,message:e.result+' · Виртуальное время +'+e.minutes+' мин.'};
 }
 if(kind==='decision'){
  const a=c.decisions.find(y=>y.id===choice);if(!a)return fail(s,'Решение не найдено.');
  if(!integer(r.time+a.minutes))return fail(s,'Достигнут лимит виртуального времени.');
  const next=copy(s),nr=next.shifts[shiftId],nx=nr.cases[c.id];tick(nr,a.minutes);
  const missing=c.evidence.filter(e=>!own(nx.evidence,e.id));
  const result=missing.length?'missing-evidence':a.outcome;
  nx.attempts.push({choice:a.id,time:nr.time,result});if(nx.attempts.length>MAX_ATTEMPTS)nx.attempts=nx.attempts.slice(-MAX_ATTEMPTS);
  if(result==='missing-evidence'){
   nx.missingCount++;log(nr,'mistake','Решение без всех подтверждений; +'+a.minutes+' мин.',{caseId:c.id,choiceId:a.id});
   return {state:next,changed:true,ok:false,message:'Решение не подтверждено: не хватает '+missing.length+' проверки. Утеряно '+a.minutes+' виртуальных мин. Собери факты.'};
  }
  if(result==='incorrect'){
   nx.wrongCount++;log(nr,'mistake','Ошибочное решение; случай остаётся открытым.',{caseId:c.id,choiceId:a.id});
   return {state:next,changed:true,ok:false,message:a.feedback+' '+a.reason+' Случай остаётся открытым, +'+a.minutes+' мин.'};
  }
  nx.closedAt=nr.time;nx.outcome=result;const grade=caseGrade(c,nx);log(nr,result,grade.late?'Превышен SLA на '+grade.late+' мин.':'SLA соблюдён.',{caseId:c.id,choiceId:a.id});
  return {state:next,changed:true,ok:true,message:a.feedback+' '+a.reason+(grade.late?' SLA превышен на '+grade.late+' мин.':' SLA соблюдён.')};
 }
 return fail(s,'Неизвестная учебная операция.');
}
let data=null,viewToken=0;
function init(media){viewToken++;data=valid(media?.workshift50)?media.workshift50:null;return !!data}
function stats(S){return summary(data,S)}
function stop(){viewToken++} // Invalidate detached view actions; no timers/listeners/network to stop.
function commit(ctx,s,result,expected){
 if(!result.changed)return result;
 const previous=ctx.S.meta?.[STATE];
 if(previous!==expected||previous!==undefined&&previous!==s)return fail(s,'Состояние уже изменилось. Ничего не перезаписано; открой текущую смену.');
 const previousMeta=ctx.S.meta;
 try{
  if(root.KVProgress?.freshFor?.(ctx.S)===false)return fail(s,'Прогресс изменился в другой вкладке. Ничего не перезаписано. Сохрани резервную копию и перезапусти Академию.');
  // Supabase's progress row is size-limited; include all existing course data
  // in the estimate, and never truncate earlier notes/progress to make room.
  const projected={...ctx.S,meta:{...(ctx.S.meta||{}),[STATE]:result.state}};
  const bytes=new TextEncoder().encode(JSON.stringify(projected)).byteLength;
  if(bytes>=MAX_PROGRESS_BYTES)return fail(s,'Учебный прогресс близок к лимиту хранения. Изменение не сохранено; прежние данные не удалены. Сначала экспортируй прогресс.');
  ctx.S.meta??={};ctx.S.meta[STATE]=result.state;
  if(ctx.save()===false||root.KVProgress?.writable?.()===false)throw Error('save-failed');
  return result;
 }catch{
  if(ctx.S.meta?.[STATE]===result.state){
   if(previous===undefined)delete ctx.S.meta[STATE];else ctx.S.meta[STATE]=previous;
   if(previousMeta==null&&Object.keys(ctx.S.meta).length===0){if(previousMeta===undefined)delete ctx.S.meta;else ctx.S.meta=previousMeta}
  }
  return fail(s,'Не удалось сохранить изменение. Прежнее состояние не заменено.');
 }
}
const el=(p,t,v,c)=>{const n=document.createElement(t);if(c)n.className=c;if(v!==undefined&&v!==null)n.textContent=String(v);p.append(n);return n},
 box=(p,title)=>{const n=el(p,'section',null,'ws50-box');if(title)el(n,'h2',title);return n},
 btn=(p,label,fn,c='')=>{const n=el(p,'button',label,c);n.type='button';n.onclick=fn;return n},
 link=(p,label,to,c='ws50-link')=>{const n=el(p,'a',label,c);n.href='#workshift50'+(to?'/'+to:'');return n};
const domainLabel=c=>c.domain==='soc'?'SOC L1':'Сисадминство',impactLabels=['','Один пользователь','Группа / служба','Организация'],riskLabels=['','Низкий','Умеренный','Средний','Высокий','Критический'],
 outcomeLabels={resolved:'Решено',escalated:'Эскалировано',incorrect:'Ошибка','missing-evidence':'Недостающие доказательства'},
 journalLabels={start:'Начало',take:'Приоритет',evidence:'Проверка',mistake:'Ошибка',resolved:'Решено',escalated:'Эскалировано',wait:'Ожидание',finish:'Завершение'};
// Export only an existing, validated closed case. The simulated clock is
// minutes since virtual shift start, not a local clock or UTC timestamp.
function caseArtifact(d,s,shiftId,caseId){
 if(!stateValid(d,s))return null;
 const sh=byId(d,shiftId),c=sh&&eventBy(sh,caseId),x=s.shifts?.[shiftId]?.cases?.[caseId];
 if(!c||!x||x.closedAt===null)return null;
 const a=c.decisions.find(y=>y.id===x.attempts.at(-1)?.choice),g=caseGrade(c,x);
 if(!a)return null;
 const observations=c.evidence.map(e=>({id:e.id,at:x.evidence[e.id],label:e.label,result:e.result})).sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id));
 return [sh.title+' · '+c.title,'УЧЕБНЫЙ АРТЕФАКТ СМЕНЫ · '+sh.id+'/'+c.id,
  'Время: виртуальные минуты с начала смены. Не UTC и не фактические часы.',
  'Поступило: +'+c.arrival+' мин · взято: +'+x.takenAt+' мин · закрыто: +'+x.closedAt+' мин',
  'Масштаб: '+impactLabels[c.impact]+' · риск: '+c.risk+'/5 · SLA: '+(g.late?'превышен на '+g.late+' мин':'соблюдён'),
  '', 'Хронология проверок · ID → наблюдение',...observations.map(e=>'+'+e.at+' мин · '+e.id+' · '+e.label+' → '+e.result),
  '', 'Зафиксированное решение: '+a.id+' · '+a.label,'Итог: '+outcomeLabels[x.outcome],
  'Что неизвестно: выводы вне перечисленных учебных доказательств не проверены.',
  'Следующий владелец: в карточке не задан; уточнить по регламенту '+(x.outcome==='escalated'?'эскалации.':'сопровождения.'),
  'Сохранённая учебная оценка: '+g.score+'/100. Экспорт не является дополнительным зачётом.'].join('\n')
}
function artifactOwner(){try{const id=JSON.parse(root.localStorage.getItem('kv-cloud-session-v1')||'null')?.user?.id;return typeof id==='string'&&id.length>0&&id.length<=128?id:null}catch{return null}}
function exportArtifact(name,text){
 const u=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'})),a=root.document.createElement('a');a.href=u;a.download=name;root.document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1200)
}
function clock(p,sh,r){
 const row=el(p,'div',null,'ws50-metrics'),m=shiftSummary(sh,r);
 for(const [value,title] of [[m.time+' / '+sh.duration+' мин','Учебное время'],[m.resolved+' / '+m.total,'Обработано'],[m.score+' / 100',m.finished?'Итоговый балл':'Текущий балл'],[m.late,'Случаи с нарушением SLA']]){
  const n=el(row,'div',null,'ws50-metric');el(n,'strong',value);el(n,'span',title);
 }
}
function render(ctx,route='',notice=null){
 const {A,S}=ctx;if(!A||!S||typeof ctx.save!=='function')return;const view=++viewToken,authorized=artifactOwner();A.replaceChildren();
 const host=el(A,'div',null,'ws50');el(host,'div','Офлайн-практикум · смешанная рабочая смена','eyebrow');el(host,'h1','Учебная рабочая смена');
 if(!data){const b=box(host,'Пакет смены недоступен');el(b,'p','Обнови защищённую офлайн-копию в разделе «Без интернета». Предыдущий прогресс не изменён.');const a=el(b,'a','Без интернета','btn');a.href='#ready';return;}
 const d=data,stored=S.meta?.[STATE],s=stored===undefined?initial():stored;
 if(!stateValid(d,s)){const b=box(host,'Сохранённая смена требует проверки');el(b,'p','Неизвестная версия состояния. Никакие данные не сброшены; экспортируй прогресс и обнови приложение.');const a=el(b,'a','Настройки и экспорт','btn');a.href='#settings';return;}
 const nav=el(host,'nav',null,'ws50-nav');nav.setAttribute('aria-label','Разделы учебной смены');link(nav,'← Все смены','');
 const message=el(host,'p',notice?.message||'','ws50-feedback'+(notice&&!notice.ok?' warn':''));message.setAttribute('role','status');message.hidden=!notice;
 function apply(sid,kind,cid=null,choice=null,nextRoute=route,section=''){
  if(view!==viewToken||host.isConnected===false||typeof A.contains==='function'&&!A.contains(host))return;
  const result=commit(ctx,s,change(d,s,sid,kind,cid,choice),stored),y=typeof root.scrollY==='number'?root.scrollY:0;
  render(ctx,nextRoute,{...result,section});if(typeof root.scrollTo==='function')root.scrollTo(0,y);
 }
 function artifactButton(parent,sh,c){
  const area=el(parent,'div',null,'ws50-artifact'),out=el(area,'small','Локальный TXT: только подтверждённые в этой симуляции проверки и выбранное решение.');out.setAttribute('role','status');
  btn(area,'Экспорт передачи (.txt)',()=>{
   if(!authorized||artifactOwner()!==authorized||view!==viewToken||data!==d||host.isConnected===false||typeof A.contains==='function'&&!A.contains(host)){out.textContent='Сессия или экран изменились; открой случай заново.';return}
   const text=caseArtifact(d,S.meta?.[STATE],sh.id,c.id);if(!text){out.textContent='Закрытый результат не подтверждён; экспорт остановлен.';return}
   try{exportArtifact('workshift-'+sh.id+'-'+c.id+'-handoff.txt',text);out.textContent='Текстовый файл подготовлен локально. Не содержит рабочих журналов.'}catch{out.textContent='Не удалось подготовить локальный файл.'}
  },'ws50-secondary')
 }
 function card(parent,sh,r,c,rank){
  const x=r.cases[c.id],remaining=due(c)-r.time,n=el(parent,'article',null,'ws50-card'+(x?.closedAt!=null?' closed':remaining<=0?' urgent':c.risk>=4?' high':''));
  el(n,'small',domainLabel(c)+' · риск '+c.risk+'/5 · '+impactLabels[c.impact]);el(n,'h3',c.title);
  if(x?.closedAt!=null){const g=caseGrade(c,x);el(n,'span',outcomeLabels[x.outcome]+' · '+g.score+'/100','ws50-badge good');}
  else {el(n,'span','№ '+rank+' · '+(remaining>=0?'SLA '+remaining+' мин':'SLA превышен на '+(-remaining)+' мин'), 'ws50-badge'+(remaining<=5?' warn':''));
   el(n,'small',x?'В работе · проверок '+Object.keys(x.evidence).length+'/'+c.evidence.length:'Новое событие');
  }
  if(!x||x.closedAt==null)el(n,'p',c.description);
  link(n,x?.closedAt!=null?'Разбор':'Открыть случай','case-'+sh.id+'--'+c.id);
 }
 function renderShift(sh){
  const r=s.shifts[sh.id];
  const intro=box(host,sh.title);el(intro,'p',sh.brief);el(intro,'small','Время не привязано к реальным часам: закрывай приложение, возвращайся без интернета и продолжай с того же момента.');
  if(!r){btn(intro,'Начать виртуальную смену',()=>apply(sh.id,'start',null,null,'shift-'+sh.id),'primary');return}
  clock(host,sh,r);
  const menu=el(intro,'div',null,'ws50-actions');link(menu,'Очередь','shift-'+sh.id);link(menu,r.finishedAt!==null?'Итоговый отчёт':'Текущий разбор','report-'+sh.id);
  if(r.finishedAt!==null){el(intro,'p','Смена завершена. Результаты сохранены.','ws50-good');return}
  const pending=queue(sh,r),b=box(host,'Поступившие события');
  el(b,'p','Очередь упорядочена по учебному индексу: риск × 20 + масштаб × 8 + срочность SLA (до 20 мин +10; до 10 мин +20; срок истёк +30–45). Разница менее 10 баллов не считается ошибкой приоритета. Приоритеты меняются со временем; перед действием проверяй доказательства.');
  const grid=el(b,'div',null,'ws50-grid');for(const [i,c] of pending.entries())card(grid,sh,r,c,i+1);
  if(!pending.length)el(b,'p','Нет открытых поступивших событий.');
  const future=sh.events.find(c=>c.arrival>r.time),remaining=sh.events.filter(c=>c.arrival>r.time).length;
  if(future){el(b,'p','Ещё поступит событий: '+remaining+'. Следующее через '+(future.arrival-r.time)+' мин.');
   btn(b,'Дождаться следующего события',()=>{if(!pending.length||confirm('В очереди остаются открытые случаи. Ожидание увеличит виртуальное время и может нарушить SLA. Продолжить?'))apply(sh.id,'wait',null,null,'shift-'+sh.id)},'ws50-secondary');
  }
  const done=sh.events.filter(c=>r.cases[c.id]?.closedAt!=null);
  if(done.length){const closed=box(host,'Обработанные случаи');const g=el(closed,'div',null,'ws50-grid');for(const c of done)card(g,sh,r,c,0)}
  if(done.length===sh.events.length)btn(b,'Завершить смену и открыть отчёт',()=>apply(sh.id,'finish',null,null,'report-'+sh.id),'primary');
 }
 function renderCase(sh,c){
  const r=s.shifts[sh.id];link(nav,'← Очередь','shift-'+sh.id);link(nav,'Разбор','report-'+sh.id);
  if(!r||c.arrival>r.time){const b=box(host,'Событие ещё не поступило');el(b,'p','Вернись к очереди виртуальной смены.');return}
  clock(host,sh,r);const x=r.cases[c.id],b=box(host,c.title);
  el(b,'small',domainLabel(c)+' · риск '+riskLabels[c.risk]+' ('+c.risk+'/5) · масштаб: '+impactLabels[c.impact]);el(b,'p',c.description);
  const remaining=due(c)-(x?.closedAt??r.time);el(b,'span',remaining>=0?'SLA: '+remaining+' мин до срока':'SLA превышен на '+(-remaining)+' мин','ws50-badge'+(remaining<=5?' warn':''));
  if(!x){btn(b,'Взять в работу',()=>apply(sh.id,'take',c.id,null,route,'take'),'primary');return}
  if(x.closedAt!==null){const g=caseGrade(c,x);el(b,'p',outcomeLabels[x.outcome]+' · '+g.score+'/100 · закрыто на '+x.closedAt+' мин.','ws50-good');el(b,'p',c.learning);artifactButton(b,sh,c);link(b,'К разбору смены','report-'+sh.id);return}
  el(b,'small','Взято в '+x.takenAt+' мин · место в очереди '+x.rankAtTake+(x.priorityMiss?' · более срочный случай ожидал.':''));
  const ebox=box(host,'1 · Доказательства ('+Object.keys(x.evidence).length+'/'+c.evidence.length+')');if(notice?.section==='evidence')ebox.append(message);
  for(const e of c.evidence){const found=own(x.evidence,e.id),row=el(ebox,'article',null,'ws50-step');const button=btn(row,(found?'✓ ':'')+e.label+' · '+e.minutes+' мин',()=>apply(sh.id,'evidence',c.id,e.id,route,'evidence'),'ws50-step-button');button.disabled=found;if(found)el(row,'p',e.result)}
  const dec=box(host,'2 · Решение или эскалация');if(notice?.section==='decision')dec.append(message);el(dec,'p','Каждое решение занимает виртуальное время. Действие без всех подтверждений не закрывает случай.');
  for(const a of c.decisions)btn(dec,a.label+' · '+a.minutes+' мин',()=>apply(sh.id,'decision',c.id,a.id,route,'decision'),'ws50-step-button');
  if(x.attempts.length){const history=box(host,'Предыдущие попытки');el(history,'small','Последние '+x.attempts.length+' попыток; суммарные ошибки учтены в отчёте.');for(const a of x.attempts.slice().reverse()){const row=el(history,'article',null,'ws50-step');el(row,'small',a.time+' мин · '+outcomeLabels[a.result]);el(row,'p',c.decisions.find(z=>z.id===a.choice)?.label||'Решение');if(a.result==='incorrect'){const choice=c.decisions.find(z=>z.id===a.choice);el(row,'p',choice?.feedback+' '+choice?.reason,'ws50-warn')}else if(a.result==='missing-evidence')el(row,'p','Нужны все подтверждения, прежде чем оценивать выбор.','ws50-warn')}}
 }
 function renderReport(sh){
  const r=s.shifts[sh.id];link(nav,'← Очередь','shift-'+sh.id);
  if(!r){const b=box(host,'Смена не начата');link(b,'Начать','shift-'+sh.id);return}
  const m=shiftSummary(sh,r);clock(host,sh,r);const b=box(host,m.finished?'Итоговый отчёт':'Предварительный разбор');
  el(b,'p',(m.finished?'Смена завершена на '+r.finishedAt+' виртуальной минуте.':'Оценка пока предварительная: оставшиеся случаи не засчитаны.')+' Эскалаций: '+m.escalated+'. Ошибочных решений: '+m.wrong+'. Решений без всех доказательств: '+m.missing+'. Ошибок приоритета: '+m.priorityMisses+'.');
  el(b,'p','Оценка каждого закрытого случая начинается со 100. Снижение: приоритет −12, ошибочные решения −10 (до 40), решения без всех доказательств −8 (до 30), SLA −2 за минуту (до 40). Незакрытый случай — 0. Итог усредняется по всем случаям; превышение длительности смены снижает результат до 15 баллов. Это тренировка, не сертификат.');
  if(m.overrun)el(b,'p','Превышение длительности смены: '+m.overrun+' мин.','ws50-warn');
  if(!m.finished&&m.remaining===0)btn(b,'Завершить смену',()=>apply(sh.id,'finish',null,null,'report-'+sh.id),'primary');
  for(const c of sh.events){
   // Do not leak descriptions or training answers for future unarrived cases.
   if(c.arrival>r.time)continue;
   const x=r.cases[c.id],g=caseGrade(c,x,r.time),row=el(b,'article',null,'ws50-report');
   el(row,'small',domainLabel(c)+' · риск '+c.risk+'/5 · SLA '+due(c)+' мин');el(row,'h3',c.title);
   if(x?.closedAt==null){el(row,'p','Не завершён · 0 баллов');if(g.late)el(row,'p','SLA уже превышен на '+g.late+' мин.','ws50-warn');if(g.wrong||g.missing)el(row,'p','Попытки: '+g.wrong+' ошибочных, '+g.missing+' без доказательств.','ws50-warn');link(row,'Продолжить','case-'+sh.id+'--'+c.id);continue}
   el(row,'span',outcomeLabels[x.outcome]+' · '+g.score+'/100 · закрыто в '+x.closedAt+' мин','ws50-badge good');
   if(x.priorityMiss)el(row,'p','Приоритет: при выборе ожидал более срочный случай «'+(eventBy(sh,x.priorityTop)?.title||'из очереди')+'».','ws50-warn');
   if(g.late)el(row,'p','SLA превышен на '+g.late+' мин.','ws50-warn');
   if(g.wrong||g.missing)el(row,'p','Ошибки: '+g.wrong+' решений, '+g.missing+' без доказательств.','ws50-warn');
   const errors=x.attempts.filter(at=>at.result==='incorrect'||at.result==='missing-evidence');
   if(errors.length){const details=el(row,'details');el(details,'summary','Разобрать последние ошибки ('+errors.length+')');
    for(const at of errors){const bad=c.decisions.find(y=>y.id===at.choice),item=el(details,'article',null,'ws50-step');el(item,'small',at.time+' мин · '+outcomeLabels[at.result]);el(item,'p',bad?.label||'Решение');el(item,'p',at.result==='missing-evidence'?'Решение принято до завершения всех проверок. Сначала собери подтверждения.':bad?.feedback+' '+bad?.reason,'ws50-warn')}
   }
   const a=c.decisions.find(z=>z.id===x.attempts.at(-1)?.choice);if(a){el(row,'p','Правильный выбор: '+a.label);el(row,'p',a.reason)}
   el(row,'p','Что повторить: '+c.learning);artifactButton(row,sh,c);
  }
  const journal=box(host,'Журнал виртуального времени');el(journal,'small','Последние '+r.journal.length+' событий; суммарные ошибки и результаты сохраняются отдельно. Личный экспорт прогресса может содержать идентификаторы учебных случаев, заметки и фрагменты упражнений; храни его приватно.');
  for(const x of r.journal.slice().reverse()){const row=el(journal,'article',null,'ws50-step'),c=x.caseId&&eventBy(sh,x.caseId);el(row,'small',x.time+' мин · '+(journalLabels[x.kind]||x.kind));if(c)el(row,'strong',c.title);const label=c?.evidence.find(e=>e.id===x.evidenceId)?.label||c?.decisions.find(a=>a.id===x.choiceId)?.label;if(label)el(row,'p',label);el(row,'p',x.message)}
 }
 if(route.startsWith('shift-')){const sh=byId(d,route.slice(6));if(sh)return renderShift(sh)}
 if(route.startsWith('report-')){const sh=byId(d,route.slice(7));if(sh)return renderReport(sh)}
 if(route.startsWith('case-')){const [sid,cid]=route.slice(5).split('--'),sh=byId(d,sid),c=sh&&eventBy(sh,cid);if(sh&&c)return renderCase(sh,c)}
 const total=summary(d,S),intro=box(host,'Рабочие задачи вместо отдельного лабораторного стенда');
 el(intro,'p','Ты принимаешь поток виртуальных событий SOC L1 и системного администрирования, расставляешь приоритеты, собираешь факты, выбираешь решение или эскалацию и передаёшь смену. Реальные системы, учётные записи и сети не изменяются.');
 el(intro,'p','Завершено смен: '+total.completed+' / '+total.total+' · обработано случаев: '+total.resolved+' / '+total.cases+' · итоговый средний балл: '+(total.completed?total.score:'—'));
 el(intro,'small','Все данные сохраняются локально вместе с учебным прогрессом. Реальные часы не влияют на SLA.');
 const grid=el(host,'div',null,'ws50-grid');
 for(const sh of d.shifts){const r=s.shifts[sh.id],m=shiftSummary(sh,r),card=el(grid,'article',null,'ws50-card');el(card,'h2',sh.title);el(card,'p',sh.brief);el(card,'small',sh.events.length+' событий · '+sh.duration+' виртуальных мин');if(r)el(card,'p',m.finished?'Завершено · '+m.score+'/100':'В работе · '+m.resolved+'/'+m.total);link(card,m.finished?'Итоговый отчёт':r?'Продолжить смену':'Открыть смену',m.finished?'report-'+sh.id:'shift-'+sh.id)}
}
const api={init,valid,initial,stateValid,priority,queue,caseGrade,shiftSummary,summary,stats,change,render,stop,caseArtifact};
root.KVWorkshift50=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='object'?window:globalThis);
