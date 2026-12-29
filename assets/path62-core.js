/* Path 6.2: a read-only learning sequence derived from protected curriculum and
   native evidence. Planned overlap is not a pass; PC work is independent. */
(function(root){'use strict';
const safe=(fn,fallback=null)=>{try{return fn()??fallback}catch{return fallback}};
const states=['direct','shared','partial','remaining','unknown'];
const stable=id=>typeof id==='string'&&/^(?:i(?:[1-9]|[12]\d|3[0-8])|s(?:[0-9]|[1-9]\d|1[0-2]\d))$/.test(id);
const route=id=>id[0]==='i'?'lesson/'+id.slice(1):'sysadmin/lesson-'+id.slice(1);
const count=lessons=>{const out={total:lessons.length,covered:0,direct:0,shared:0,partial:0,remaining:0,unknown:0};for(const l of lessons)out[states.includes(l.state)?l.state:'unknown']++;out.covered=out.direct+out.shared;return out};
function model(ctx,media,now){
 const m=media||{},bank=m.foundation51,core=root.KVKnowledge49Core;
 const base={available:false,phases:[],current:null,...count([]),practiceDone:0,practiceCount:0,graphAvailable:false,notice:'Учебный путь не является подтверждением профессиональной готовности.'};
 if(!safe(()=>root.KVFoundation51.valid(bank),false))return base;
 const direct=new Set(safe(()=>core.completed(ctx),[]).filter(stable));
 const graph=safe(()=>core.valid(m.knowledge49)?core.analyze(m.knowledge49,[...direct],[]):null);
 const map=graph?m.knowledge49.lessons:null;
 const expanded=safe(()=>root.KVWork?.sysValid30?.(m.sysadmin30,m.sysadmin),false)===true,legacy=safe(()=>root.KVWork?.sysValid?.(m.sysadmin),false)===true;
 const lesson=id=>{const n=Number(id.slice(1)),l=id[0]==='i'?ctx?.C?.lessons?.find(x=>x?.id===n):expanded?m.sysadmin30.lessons[n]:legacy&&n<36?m.sysadmin.lessons[n]:null;const available=typeof l?.title==='string'&&!!l.title.trim();return {id,title:available?l.title:(id[0]==='i'?'ИБ · урок '+n:'Сисадминство · урок '+(n+1)),route:route(id),available,state:direct.has(id)?'direct':graph?.lessons?.[id]?.state||'unknown',sources:(graph?.lessons?.[id]?.sources||[]).filter(k=>k!==id&&stable(k))}};
 const seen=new Set(),plannedSA=new Set();
 const bridge=bank.roles.sa.stages.some(s=>s.tier==='advanced'&&s.lessons.includes('s78'))&&bank.roles.sa.stages.some(s=>s.id==='sa-windows'&&s.lessons.includes('s79'));
 const sa=bank.roles.sa.stages.filter(s=>s.tier==='must').map(s=>bridge&&s.id==='sa-windows'?{...s,lessons:s.lessons.flatMap(id=>id==='s79'?['s78',id]:[id])}:s),soc=bank.roles.soc.stages.filter(s=>s.tier==='must');
 const saIds=sa.flatMap(s=>s.lessons);if(map)for(const id of saIds)for(const skill of map[id])plannedSA.add(skill);
 function stage(s,role,special=false){
  const lessons=[],references=[];
  for(const id of s.lessons){
   if(seen.has(id)){references.push({...lesson(id),referenceReason:'Урок уже входит в предыдущий этап пути.'});continue}
   seen.add(id);
   if(special&&map&&map[id].every(k=>plannedSA.has(k))){references.push({...lesson(id),referenceReason:'Эти знания включены в предыдущую программу; фактическое покрытие определяется по твоим пройденным урокам.'});continue}
   lessons.push({...lesson(id),...(bridge&&id==='s78'?{bridge:true,bridgeReason:'Перед вступлением в домен нужен действующий учебный DC. Если он уже подготовлен, проверь критерии и не создавай лес повторно.'}:{})});
  }
  // The protected foundation bank keeps old practice references for compatibility.
  // They never determine the next lesson, and are not exposed as legacy links.
  const stat=count(lessons),todo=lessons.find(l=>!['direct','shared'].includes(l.state));
  const next=todo?{kind:todo.available?'lesson':'refresh',title:todo.title,route:todo.available?todo.route:'ready',available:todo.available,id:todo.id}:{kind:'complete',title:'Теория этапа покрыта; закрепи её самопроверкой',route:null,available:false};
  return {id:s.id,title:s.title,tier:s.tier,role,objective:s.objective,description:s.objective,result:'',checks:[...s.checks],lessons,references,practice:[],practiceCount:0,practiceDone:0,practiceUnknown:false,practiceRoute:null,practiceTitle:null,...stat,next};
 }
 const phase=(id,title,description,kind,stages)=>({id,title,description,kind,stages,...count(stages.flatMap(s=>s.lessons)),practiceDone:stages.reduce((n,s)=>n+s.practiceDone,0),practiceCount:stages.reduce((n,s)=>n+s.practiceCount,0)});
 const phases=[phase('base','Общая база','Компьютер, безопасная учебная среда, сети и диагностика. Изучи один раз для обеих профессий.','base',sa.slice(0,2).map(s=>stage(s,'sa'))),phase('sa','Junior SysAdmin','Linux, Windows, домен, службы и рабочие задачи.','base',sa.slice(2).map(s=>stage(s,'sa'))),phase('soc','SOC L1','Специализация после общей базы и администрирования: журналы, SIEM, триаж и расследование.','specialization',soc.map(s=>stage(s,'soc',true)))];
 const extras=['advanced','nice'].flatMap(tier=>['sa','soc'].flatMap(role=>bank.roles[role].stages.filter(s=>s.tier===tier).map(s=>bridge?{...s,lessons:s.lessons.filter(id=>id!=='s78')}:s).filter(s=>s.lessons.length).map(s=>stage(s,role))));
 const extra=phase('extra','Расширение и дополнительные цели','После основного пути или по интересу: углубление, диплом и академическая траектория.','extra',extras);
 phases.push(extra);
 let selected=null;
 // Only unfinished theory lessons may determine the next step.
 for(const p of phases.filter(p=>p.kind!=='extra')){for(const s of p.stages){if(s.next.kind==='lesson'||s.next.kind==='refresh'){selected={phaseId:p.id,phaseTitle:p.title,stageId:s.id,stageTitle:s.title,...s.next};break}}if(selected)break}
 const main=phases.filter(p=>p.kind!=='extra'),stages=main.flatMap(p=>p.stages);
 return {...base,available:true,phases,current:selected,...count(stages.flatMap(s=>s.lessons)),practiceDone:stages.reduce((n,s)=>n+s.practiceDone,0),practiceCount:stages.reduce((n,s)=>n+s.practiceCount,0),graphAvailable:!!graph,practiceUnknown:stages.some(s=>s.practiceUnknown),references:stages.reduce((n,s)=>n+s.references.length,0)};
}
const api={model};root.KVPath62Core=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
