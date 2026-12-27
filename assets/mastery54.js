/* Read-only study evidence and short local diagnostic. Never grants course credit. */
(function(root){'use strict';
const ID=/^(?:i(?:[1-9]|[12]\d|3[0-8])|s(?:[0-9]|[1-9]\d|1[0-2]\d))$/;
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v),txt=(v,n=10000)=>typeof v==='string'&&v.trim().length>0&&v.length<=n;
const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
const route=id=>ID.test(id)?id[0]==='i'?'lesson/'+id.slice(1):'sysadmin/lesson-'+id.slice(1):null;
const fromRoute=p=>{const s=typeof p==='string'?p.replace(/^#/,''):'';let m=/^lesson\/([1-9]|[12]\d|3[0-8])$/.exec(s);if(m)return 'i'+m[1];m=/^sysadmin\/lesson-([0-9]|[1-9]\d|1[0-2]\d)$/.exec(s);return m?'s'+m[1]:null};
let media=null;
function init(m){media=obj(m)?m:null}
const when=(t,now)=>Number.isFinite(t)&&t>0&&t<=now&&t<=8640000000000000;
function dateOf(v,now){
 if(typeof v!=='string')return null;
 const R=root.KVRepeat50,s=v.slice(0,10);
 if(!R?.validDay?.(s)||s>R.day(now))return null;
 // Only an actual ISO date or full ISO timestamp, not a string with a plausible prefix.
 if(v!==s&&!/^20\d\d-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?Z$/.test(v))return null;
 if(v!==s){const t=Date.parse(v);if(!when(t,now))return null;return R.day(t)}
 return s
}
function socEvidence(S,m=media,now=Date.now()){
 const api=root.KVSocSkills51,b=m?.socskills51;
 try{
  if(api?.valid?.(b)!==true)return null;
  const st=api.summary(S);
  if(st?.available!==true||st.stateValid!==true||!Array.isArray(st.labs)||!Array.isArray(b.labs)||st.total!==b.labs.length||st.labs.length!==b.labs.length)return null;
  const rows=[];
  for(const lab of b.labs){
   const row=st.labs.find(v=>v?.id===lab.id);
   if(!row||!txt(lab.title,160)||!Array.isArray(lab.lessons)||!lab.lessons.length||lab.lessons.length>6||!lab.lessons.every(k=>ID.test(k)&&k[0]==='i'))return null;
   let result=null,transfer=null;
   if(row.result!==null){
    const r=row.result;
    if(!obj(r)||r.total!==lab.tasks?.length||!integer(r.checked,0,r.total)||!Array.isArray(r.correct)||r.correct.length!==r.total||!r.correct.every(v=>typeof v==='boolean')||r.correct.filter(Boolean).length!==r.checked||!when(row.checkedAt,now))return null;
    result={checked:r.checked,total:r.total,missed:r.total-r.checked,checkedAt:row.checkedAt};
   }
   if(st.transferStateValid===true&&row.transfer!=null){
    const t=row.transfer;
    if(row.transferAvailable!==true||!obj(t)||t.total!==2||!integer(t.checked,0,2)||t.missed!==2-t.checked||t.passed!==(t.checked===2)||!integer(t.variant,0,1)||!when(t.checkedAt,now))return null;
    transfer={checked:t.checked,total:2,missed:t.missed,variant:t.variant,passed:t.passed,checkedAt:t.checkedAt}
   }
   rows.push({id:lab.id,title:lab.title,lessons:[...new Set(lab.lessons)],result,transfer,transferAvailable:st.transferStateValid===true&&row.transferAvailable===true,route:'socskills51/'+lab.id});
  }
  if(st.checkedLabs!==rows.filter(r=>r.result).length)return null;
  if(st.transferStateValid===true&&(st.transferCheckedLabs!==rows.filter(r=>r.transfer).length||st.transferPassedLabs!==rows.filter(r=>r.transfer?.passed).length))return null;
  return {total:rows.length,checkedLabs:rows.filter(r=>r.result).length,transferStateValid:st.transferStateValid===true,transferCheckedLabs:rows.filter(r=>r.transfer).length,transferPassedLabs:rows.filter(r=>r.transfer?.passed).length,labs:rows};
 }catch{return null}
}
function model(ctx,now=Date.now()){
 const S=ctx?.S||{},C=ctx?.C||{},R=root.KVRepeat50,core=root.KVKnowledge49Core,m=media||{},rows={},skills=[];
 const ib=Array.isArray(C.lessons)?C.lessons:[],sa=Array.isArray(m.sysadmin30?.lessons)?m.sysadmin30.lessons:m.sysadmin?.lessons||[];
 const map=m.knowledge49;let covered=null,direct=new Set(),weak=new Set();
 try{for(const k of core?.completed?.(ctx)||[])if(ID.test(k))direct.add(k);for(const k of core?.weak?.(ctx)||[])if(ID.test(k))weak.add(k);if(core?.valid?.(map)===true)covered=core.analyze(map,[...direct],[...weak])}catch{}
 // Direct status comes from the same existing stable lesson key checks, even on an offline fallback.
 for(let i=1;i<=38;i++){const l=ib.find(x=>x?.id===i);if(!l||!txt(l.title,200))continue;const r=S.lessons?.[i];let passed=false;try{passed=typeof ctx.lessonDone==='function'?ctx.lessonDone(l)===true:r?.pass===true}catch{}
  if(passed)direct.add('i'+i);else direct.delete('i'+i);
  rows['i'+i]={id:'i'+i,title:l.title,route:route('i'+i),read:null,passed,passDate:passed&&r?.pass===true?dateOf(r.date,now):null,practiceMarks:0,practiceTotal:0,labs:[],recall:[],gap:weak.has('i'+i)||r?.pass===false&&integer(r.attempts,1,1000000)};
 }
 for(let i=0;i<Math.min(130,sa.length);i++){const l=sa[i],marks=S.meta?.sysadmin?.[i];if(!txt(l?.title,200))continue;const k='s'+i,passed=['read','practice',...Array.from({length:i<36?3:15},(_,j)=>'q'+j)].every(k=>marks?.[k]===true);if(passed)direct.add(k);else direct.delete(k);
  rows[k]={id:k,title:l.title,route:route(k),read:marks?.read===true,passed,passDate:null,practiceMarks:Number(marks?.practice===true)+Number(i<36&&marks?.practice30===true),practiceTotal:i<36&&Array.isArray(m.sysadmin30?.lessons)?2:1,labs:[],recall:[],gap:weak.has(k)};
 }
 if(core?.valid?.(map)===true)try{covered=core.analyze(map,[...direct],[...weak])}catch{covered=null}
 const soc=socEvidence(S,m,now);
 let practices=null;try{practices=root.KVPractice56?.evidence?.(ctx,m)||null}catch{}
 for(const r of Object.values(rows))r.practices=[];
 for(const p of practices?.items||[])for(const id of p.lessons||[])if(rows[id])rows[id].practices.push(p);
 for(const l of soc?.labs||[])if(l.result||l.transfer)for(const id of l.lessons){const r=rows[id];if(!r)continue;r.labs.push(l);if(l.result?.missed>0||l.transfer?.missed>0)r.gap=true}
 let recallValid=false;
 try{
  const st=R?.state?.(S.meta?.repeat50),bank=R?.bank?.(C,m);
  if(st&&bank){recallValid=true;const today=R.day(now);
   for(const [id,v] of Object.entries(st.items)){const p=bank.cards.get(id),r=rows[p?.lesson];if(!r||v.last>today)continue;
    // Full past dates, not review count or a future planned due date. A later
    // "good" self-rating after a dated IB pass is only self-reported recall.
    // After two scheduled stages the app has spaced this card, but the prior
    // actual date is no longer retained: do not infer an exact delay.
    const delayed=v.rating==='good'&&r.passDate!==null&&v.last>r.passDate;
    r.recall.push({id,last:v.last,due:v.due,rating:v.rating,delayed,spaced:v.rating==='good'&&v.stage>=2});
    if(v.rating!=='good')r.gap=true;
   }
  }
 }catch{}
 for(const r of Object.values(rows)){
  const coveredRow=covered?.lessons?.[r.id];r.linkedCoverage=coveredRow?.state==='shared'||coveredRow?.state==='partial'?coveredRow.state:null;
  r.recall.sort((a,b)=>b.last.localeCompare(a.last)||a.id.localeCompare(b.id));r.delayed=r.recall.filter(v=>v.delayed).length;r.practiceVerified=r.labs.some(l=>l.result);r.practiceTransfer=r.labs.some(l=>l.transfer);r.missingEvidence=!r.passed&&!r.practiceVerified&&!r.practiceTransfer&&!r.recall.length;
  r.gap=r.gap||(!r.passed&&r.linkedCoverage!=='shared');
  r.relatedPracticeDone=r.practices.filter(x=>x.done===true).length;r.relatedPracticeOpen=r.practices.filter(x=>x.done===false).length;
 }
 if(covered)for(const v of covered.skills){const ids=Object.keys(map.lessons).filter(k=>map.lessons[k].includes(v.id)),linked=ids.map(k=>rows[k]).filter(Boolean);
  skills.push({id:v.id,title:v.title,group:v.group,lessonIds:ids,direct:linked.filter(r=>r.passed).map(r=>r.id),practiceMarks:linked.filter(r=>r.practiceMarks>0).map(r=>r.id),practiceVerified:linked.filter(r=>r.practiceVerified).map(r=>r.id),practiceTransfer:linked.filter(r=>r.practiceTransfer).map(r=>r.id),relatedPracticeDone:[...new Set(linked.flatMap(r=>r.practices.filter(x=>x.done===true).map(x=>x.id)))],relatedPracticeOpen:[...new Set(linked.flatMap(r=>r.practices.filter(x=>x.done===false).map(x=>x.id)))],recall:linked.filter(r=>r.recall.length>0).map(r=>r.id),delayed:linked.filter(r=>r.delayed>0).map(r=>r.id),gaps:linked.filter(r=>r.gap).map(r=>r.id),coverage:v.status});
 }
 return {rows,skills,recallValid,soc,practices};
}
function diagnostic(ctx,id){
 if(!ID.test(id))return [];
 const m=media||{},i=+id.slice(1),out=[];
 const addMC=(q,opts,c,why)=>{
  if(out.some(v=>v.q===q)||!txt(q)||!Array.isArray(opts)||opts.length<2||opts.length>8||!opts.every(t=>txt(t))||new Set(opts).size!==opts.length||!integer(c,0,opts.length-1))return;
  // Rotate by a stable offset so the legacy bank's correct-at-zero order is not exposed.
  const shift=(i+out.length+1)%opts.length,options=opts.slice(shift).concat(opts.slice(0,shift));
  out.push({kind:'mc',q,options,correct:(c-shift+opts.length)%opts.length,answer:opts[c],why:txt(why)?why:''})
 };
 const addOpen=(q,a,kind='recall',why='',answers=null)=>{if(!out.some(v=>v.q===q)&&txt(q)&&txt(a))out.push({kind,q,answer:a,why:txt(why)?why:'',answers})};
 if(id[0]==='i'){
  const l=ctx?.C?.lessons?.find?.(v=>v.id===i);if(!l)return [];
  for(const q of (Array.isArray(l.quiz)?l.quiz:[]).slice(0,3)){addMC(q.q,q.options,q.correct,q.why);if(out.length>=2)break}
  const transfer=m.corePractice47?.revision===1?m.corePractice47.lessons?.[id]?.[0]:null;if(Array.isArray(transfer)&&transfer.length===2)addOpen(transfer[0],transfer[1]);
  if(out.length<3){const p=m.theory46?.revision===1?m.theory46.lessons?.[id]?.checkpoint?.[0]:null;if(Array.isArray(p)&&p.length===2)addOpen(p[0],p[1])}
 }else{
  const l=m.sysadmin30?.lessons?.[i]||m.sysadmin?.lessons?.[i];if(!l)return [];
  // New context variants are a separate session check, never historical q0–14.
  try{for(const q of root.KVPractice56?.challenges?.(id)||[])if(out.length<2)addMC(q.q,q.options,q.correct,q.why)}catch{}
  const q=m.sysadmin?.lessons?.[i]?.quiz?.[0];if(Array.isArray(q)&&q.length===5)addMC(q[0],q.slice(1,4),0,q[4]);
  if(!out.length&&Array.isArray(l.terms)&&l.terms.length>=3&&l.terms.slice(0,3).every(t=>Array.isArray(t)&&t.length===2&&t.every(v=>txt(v))))addMC('Что означает «'+l.terms[0][0]+'»?',l.terms.slice(0,3).map(t=>t[1]),0,'');
  const p=l.practice;if(Array.isArray(p)&&p.length===3&&Array.isArray(p[1])&&p[1].length>0&&p[1].length<=12&&p[1].every(v=>txt(v,500)))addOpen(p[0],p[1][0],typeof root.KVWork?.saAnswerMatches==='function'?'practice':'recall',p[2],p[1]);
  const x=m.sysadmin46?.revision===1?m.sysadmin46.lessons?.[id]?.checkpoint?.[0]:null;if(Array.isArray(x)&&x.length===2)addOpen(x[0],x[1]);
  if(out.length<3&&Array.isArray(l.independent)&&l.independent.length===2)addOpen(l.independent[0],l.independent[1])
 }
 return out.slice(0,3)
}
const el=(p,t,v,c)=>{const a=root.document.createElement(t);if(c)a.className=c;if(v!=null)a.textContent=String(v);p.append(a);return a};
const button=(p,t,f)=>{const a=el(p,'button',t);a.type='button';a.onclick=f;return a};
const link=(p,t,to)=>{const a=el(p,'a',t,'btn');a.href='#'+to;return a};
function decorate(ctx,r){
 const A=ctx?.A,id=fromRoute(r)||(['lesson','sysadmin'].includes(r)?fromRoute(root.location?.hash):null);if(!id||!A||!root.document||A.querySelector?.('.mastery54-lesson'))return;
 const data=model(ctx),row=data.rows[id],items=diagnostic(ctx,id);if(!row)return;
 const host=root.document.createElement('section');host.className='card mastery54-lesson';
 const reading=A.querySelector?.(id[0]==='s'?'.sa-reading':'.reading'),anchor=A.querySelector?.('.sa-header')||A.querySelector?.('h1');if(reading?.before)reading.before(host);else if(anchor?.after)anchor.after(host);else A.prepend(host);
 el(host,'h2','Перед изучением · самопроверка');
 const ev=el(host,'ul',null,'mastery54-evidence');
 el(ev,'li',row.read===null?'Чтение отдельно не отслеживается':row.read?'Теория отмечена изученной':'Теория ещё не отмечена');
 el(ev,'li',row.passed?'Зачёт урока сохранён':row.linkedCoverage==='shared'?'Связанные темы покрыты; зачёта этого урока нет':'Зачёта этого урока нет');
 if(row.practiceTotal)el(ev,'li','Учебная симуляция: ранее принято '+row.practiceMarks+'/'+row.practiceTotal+' заданий; сохранённые отметки, не повторная проверка ответа.');
 for(const l of row.labs){const li=el(ev,'li');el(li,'span',l.title+': '+(l.result?l.result.checked+'/'+l.result.total+' базовых ответов (пересчитано); ':'')+(l.transfer?l.transfer.checked+'/'+l.transfer.total+' перенос навыка (сохранённая проверка); ':'')+'связь с уроком, не экзамен этого навыка. ');link(li,'Открыть практикум',l.route)}
 if(row.practices?.length){
  const d=el(host,'details');el(d,'summary','Связанные задания · '+row.relatedPracticeDone+' выполнено / '+row.practices.length);
  el(d,'p','Тип доказательства зависит от тренажёра. Связь с темой не заменяет зачёт этого урока.');
  for(const p of row.practices){const li=el(d,'p');el(li,'span',(p.done===true?'Выполнено · ':p.done===false?'Не завершено · ':'Статус неизвестен · ')+p.title+' · '+p.detail);if(p.reachable!==false)link(li,'Открыть упражнение',p.route)}
 }
 if(row.recall.length){const latest=row.recall[0];el(ev,'li','Последняя самооценка запоминания: '+latest.last+' · '+({good:'вспомнил',hard:'трудно',again:'не вспомнил'}[latest.rating])+'. '+(row.delayed?'Есть самооценка «вспомнил» в более позднюю дату после датированного зачёта.':'Точный фактический интервал после изучения не подтверждён.'))}
 else el(ev,'li','Датированного повторения нет.');
 if(row.gap)el(host,'p','Есть пробелы или связанная тема для повторения. Это не сбрасывает предыдущий прогресс.','mastery54-note');
 if(items.length<2){el(host,'p','Самопроверка недоступна в этой учебной копии. Обычный урок и его зачёт не изменяются.');return}
 el(host,'p','2–3 коротких задания без оценки курса. Результат виден только в текущем просмотре; ответы и отметки не сохраняются.');
 const box=el(host,'div',null,'mastery54-diagnostic');
 button(box,'Начать самопроверку',()=>{
  let idx=0,checked=0,right=0,recalled=0,totalRecall=0;
  function show(){
   box.replaceChildren();if(idx>=items.length){el(box,'h3','Результат самопроверки');if(checked)el(box,'p','Проверяемые ответы: '+right+'/'+checked);if(totalRecall)el(box,'p','Самооценка воспроизведения: '+recalled+'/'+totalRecall);el(box,'p','Это ориентир для учебы, не зачёт и не результат квалификационного экзамена.');el(box,'p',(right<checked||recalled<totalRecall)?(row.passed?'Рекомендация: вернись к сложным примерам и повтори ответы без подсказок.':'Рекомендация: сначала изучи основное объяснение и разбери ошибки, затем переходи к практике.'):'Рекомендация: перейди к самостоятельной практике и штатному контролю; ответ на короткую самопроверку не заменяет зачёт.');button(box,'Повторить',()=>{idx=checked=right=recalled=totalRecall=0;show()});return}
   const q=items[idx],header=el(box,'h3','Задание '+(idx+1)+'/'+items.length+': '+q.q);header.tabIndex=-1;header.focus?.();const opts=el(box,'div',null,'mastery54-options'),feedback=el(box,'div');feedback.setAttribute('role','status');let resolved=false;
   const next=()=>{idx++;show()};
   function answer(ok){
    if(resolved)return;resolved=true;checked++;if(ok)right++;opts.replaceChildren();el(feedback,'strong',ok?'Верно':'Сверь ответ');el(feedback,'p',q.answer);if(q.why)el(feedback,'p',q.why);button(feedback,'Дальше',next)
   }
   if(q.kind==='mc'){q.options.forEach((v,i)=>button(opts,v,()=>answer(i===q.correct)));button(opts,'Не знаю',()=>answer(false))}
   else if(q.kind==='practice'){
    const label=el(opts,'label','Ответ');const input=el(label,'input');input.type='text';input.maxLength=500;input.autocomplete='off';button(opts,'Проверить',()=>{let ok=false;try{ok=root.KVWork.saAnswerMatches(input.value,q.answers)===true}catch{}answer(ok)});button(opts,'Не знаю',()=>answer(false))
   }else{
    el(opts,'p','Ответь вслух или про себя, прежде чем увидеть образец.');button(opts,'Сравнить с образцом',()=>{if(resolved)return;resolved=true;opts.replaceChildren();el(feedback,'p',q.answer);if(q.why)el(feedback,'p',q.why);let marked=false;for(const [t,v] of [['Вспомнил',true],['Нужно закрепить',false]])button(feedback,t,()=>{if(marked)return;marked=true;totalRecall++;if(v)recalled++;next()})})
   }
  }
  show()
 })
}
const api={init,model,socEvidence,diagnostic,decorate,fromRoute};root.KVMastery54=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
