/* Path 6.2: a read-only learning sequence derived from protected curriculum and
   native evidence. Planned overlap is not a pass, and practice is separate. */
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
 const ev=safe(()=>root.KVPractice56.evidence(ctx,m));
 const evidence=ev?.available&&Array.isArray(ev.items)?ev.items:[];
 const expanded=safe(()=>root.KVWork?.sysValid30?.(m.sysadmin30,m.sysadmin),false)===true,legacy=safe(()=>root.KVWork?.sysValid?.(m.sysadmin),false)===true;
 const lesson=id=>{const n=Number(id.slice(1)),l=id[0]==='i'?ctx?.C?.lessons?.find(x=>x?.id===n):expanded?m.sysadmin30.lessons[n]:legacy&&n<36?m.sysadmin.lessons[n]:null;const available=typeof l?.title==='string'&&!!l.title.trim();return {id,title:available?l.title:(id[0]==='i'?'ИБ · урок '+n:'Сисадминство · урок '+(n+1)),route:route(id),available,state:direct.has(id)?'direct':graph?.lessons?.[id]?.state||'unknown',sources:(graph?.lessons?.[id]?.sources||[]).filter(k=>k!==id&&stable(k))}};
 const pBank={infra49:'infrastructure49',campus:'simulations47',career:'career32',homelab:'homelab33',study:'simulations47',cdc:'cdc34',socskills51:'socskills51',workshift50:'workshift50',portfolio50:'portfolio50',repeat50:'review',interview50:'interview50',exam49:'exam49',dstu:'dstu27',english:'english',knowledge49:'knowledge49'};
 const validRoute={infra49:()=>root.KVInfra49?.valid(m.infrastructure49),campus:()=>root.KVSimulations?.valid(m.simulations47),career:()=>root.KVCareer?.valid(m.career32,m.company31),homelab:()=>root.KVHomelab?.valid(m.homelab33),study:()=>root.KVSimulations?.valid(m.simulations47),cdc:()=>root.KVCDC?.valid(m.cdc34),socskills51:()=>root.KVSocSkills51?.valid(m.socskills51),workshift50:()=>root.KVWorkshift50?.valid(m.workshift50),portfolio50:()=>root.KVPortfolio50?.valid(m.portfolio50),interview50:()=>root.KVInterview50?.valid(m.interview50),exam49:()=>root.KVExam49?.valid(m.exam49),dstu:()=>root.KVDstu?.valid(m.dstu27),knowledge49:()=>core?.valid(m.knowledge49)};
 const manual=p=>{const k=p.route.split('/')[0],status=validRoute[k]?safe(validRoute[k]):null;return {title:p.title,route:p.route,result:p.result,available:status===true||status===null&&!!(pBank[k]?m[pBank[k]]:ctx?.C),availabilityKnown:status!==null,done:null,manual:true}};
 const seen=new Set(),usedPractice=new Set(),plannedSA=new Set();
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
  // Use only explicitly associated practice items, once, and never infer their
  // completion from a theory pass or from opening a general simulator route.
  const practice=[];
  for(const p of evidence){if(!p||typeof p.id!=='string'||usedPractice.has(p.id)||!Array.isArray(p.roles)||!p.roles.includes(role)||!Array.isArray(p.lessons)||!p.lessons.some(k=>s.lessons.includes(k))||typeof p.title!=='string'||typeof p.route!=='string'||!/^[a-z][a-z0-9-]*(?:\/[a-z0-9-]+){1,2}$/.test(p.route))continue;
   usedPractice.add(p.id);practice.push({id:p.id,title:p.title,route:p.route,result:typeof p.detail==='string'?p.detail:'Учебное подтверждение',available:p.reachable===true&&(p.type!=='recalculated-shift'||p.priorityReady===true),done:p.done===true?true:p.done===false?false:null,manual:false,type:p.type});
  }
  practice.push(...s.practice.map(manual));
  const stat=count(lessons),todo=lessons.find(l=>!['direct','shared'].includes(l.state)),pending=practice.some(p=>p.done===true)?null:s.practice.flatMap(r=>practice.filter(p=>!p.manual&&p.done===false&&p.available&&p.route.split('/')[0]===r.route.split('/')[0])).find(Boolean)||null,manualNext=practice.find(p=>p.manual&&p.available),first=practice.find(p=>p.available)||practice[0];
  const practiceDone=practice.filter(p=>p.done===true).length,practiceCount=practice.filter(p=>!p.manual&&p.done!==null).length;
  const next=todo?{kind:todo.available?'lesson':'refresh',title:todo.title,route:todo.available?todo.route:'ready',available:todo.available,id:todo.id}:pending?{kind:'practice',title:pending.title,route:pending.route,available:true,id:pending.id}:manualNext?{kind:'practice',title:manualNext.title,route:manualNext.route,available:true,manual:true}:{kind:'complete',title:'Теория этапа покрыта; проверь себя по заданиям',route:null,available:false};
  return {id:s.id,title:s.title,tier:s.tier,role,objective:s.objective,description:s.objective,result:s.practice[0]?.result||'',checks:[...s.checks],lessons,references,practice,practiceCount,practiceDone,practiceUnknown:practice.some(p=>p.done===null),practiceRoute:first?.available?first.route:null,practiceTitle:first?.title||null,...stat,next};
 }
 const phase=(id,title,description,kind,stages)=>({id,title,description,kind,stages,...count(stages.flatMap(s=>s.lessons)),practiceDone:stages.reduce((n,s)=>n+s.practiceDone,0),practiceCount:stages.reduce((n,s)=>n+s.practiceCount,0)});
 const phases=[phase('base','Общая база','Компьютер, безопасная учебная среда, сети и диагностика. Изучи один раз для обеих профессий.','base',sa.slice(0,2).map(s=>stage(s,'sa'))),phase('sa','Junior SysAdmin','Linux, Windows, домен, службы и рабочие задачи.','base',sa.slice(2).map(s=>stage(s,'sa'))),phase('soc','SOC L1','Специализация после общей базы и администрирования: журналы, SIEM, триаж и расследование.','specialization',soc.map(s=>stage(s,'soc',true)))];
 const extras=['advanced','nice'].flatMap(tier=>['sa','soc'].flatMap(role=>bank.roles[role].stages.filter(s=>s.tier===tier).map(s=>bridge?{...s,lessons:s.lessons.filter(id=>id!=='s78')}:s).filter(s=>s.lessons.length).map(s=>stage(s,role))));
 const extra=phase('extra','Расширение и дополнительные цели','После основного пути или по интересу: углубление, диплом и академическая траектория.','extra',extras);
 phases.push(extra);
 let selected=null;
 // A manual or unobservable practice cannot indefinitely block the next stage.
 // Explicit pending evidence may be recommended, but routes remain accessible.
 for(const p of phases.filter(p=>p.kind!=='extra')){for(const s of p.stages){if(s.next.kind==='lesson'||s.next.kind==='refresh'||s.next.kind==='practice'&&!s.next.manual){selected={phaseId:p.id,phaseTitle:p.title,stageId:s.id,stageTitle:s.title,...s.next};break}}if(selected)break}
 const main=phases.filter(p=>p.kind!=='extra'),stages=main.flatMap(p=>p.stages);
 return {...base,available:true,phases,current:selected,...count(stages.flatMap(s=>s.lessons)),practiceDone:stages.reduce((n,s)=>n+s.practiceDone,0),practiceCount:stages.reduce((n,s)=>n+s.practiceCount,0),graphAvailable:!!graph,practiceUnknown:stages.some(s=>s.practiceUnknown),references:stages.reduce((n,s)=>n+s.references.length,0)};
}
const api={model};root.KVPath62Core=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
