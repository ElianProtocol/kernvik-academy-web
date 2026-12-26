/* Foundation 5.1. Ordered private learning routes; existing progress is read only. */
'use strict';
window.KVFoundation51=(()=>{
 let media={},origin=null;
 // Session-only UI context; never persisted or included in progress exports.
 const views=new Map();
 const viewFor=role=>{if(!views.has(role))views.set(role,{tier:'must',filter:'all',stage:null,opened:null,covered:new Set()});return views.get(role)};
 const roles=['soc','sa'],tiers=['must','advanced','nice'],tierLabels={must:'Рабочий минимум',advanced:'Расширение',nice:'Дополнительно'};
 const stateLabels={direct:'Пройден напрямую',shared:'Связанные темы покрыты',partial:'Частично покрыто',remaining:'Не покрыто',unknown:'Данные недоступны'};
 const official=new Set(['www.nist.gov','nvlpubs.nist.gov','learningnetwork.cisco.com','www.redhat.com','learn.microsoft.com','documentation.wazuh.com']);
 const practiceRoutes=new Set(['infra49','campus','career','homelab','study','cdc','socskills51','workshift50','portfolio50','repeat50','interview50','exam49','tools','thesis','dstu','english','knowledge49','readiness50','sysadmin','ib']);
 const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const text=(x,max=600)=>typeof x==='string'&&x.trim().length>0&&x.length<=max;
 const unique=x=>new Set(x).size===x.length;
 const stable=id=>typeof id==='string'&&(/^(?:i[1-9]|i[1-2][0-9]|i3[0-8])$/.test(id)||/^s(?:0|[1-9][0-9]?|1[0-2][0-9])$/.test(id));
 const path=id=>stable(id)?id[0]==='i'?'lesson/'+Number(id.slice(1)):'sysadmin/lesson-'+Number(id.slice(1)):null;
 const routeOK=r=>typeof r==='string'&&/^[a-z][\w-]*(?:\/[\w-]+){0,3}$/.test(r)&&practiceRoutes.has(r.split('/')[0]);
 function sourceURL(raw){try{const u=new URL(raw);return u.protocol==='https:'&&official.has(u.hostname)&&!u.username&&!u.password&&!u.port&&raw.length<=2500}catch{return false}}
 function valid(bank){
  try{
   if(bank?.revision!==1||typeof bank.asOf!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(bank.asOf)||!Array.isArray(bank.sources)||!bank.sources.length||bank.sources.length>20||!obj(bank.roles)||Object.keys(bank.roles).length!==2)return false;
   if(!bank.sources.every(s=>obj(s)&&/^[a-z][a-z0-9-]{1,39}$/.test(s.id)&&text(s.title,180)&&text(s.scope,500)&&sourceURL(s.url))||!unique(bank.sources.map(s=>s.id)))return false;
   const sources=new Set(bank.sources.map(s=>s.id));
   for(const role of roles){
    const value=bank.roles[role];if(!obj(value)||!text(value.title,80)||!Array.isArray(value.stages)||value.stages.length<3||value.stages.length>24)return false;
    let lastTier=0;const stageIds=new Set(),lessons=new Set(),seenTiers=new Set();
    for(const s of value.stages){
     if(!obj(s)||typeof s.id!=='string'||!new RegExp('^'+role+'-[a-z][a-z0-9-]{1,50}$').test(s.id)||stageIds.has(s.id)||!text(s.title,180)||!text(s.objective,650)||!tiers.includes(s.tier)||tiers.indexOf(s.tier)<lastTier)return false;
     lastTier=tiers.indexOf(s.tier);seenTiers.add(s.tier);
     if(!Array.isArray(s.lessons)||s.lessons.length<1||s.lessons.length>32||!unique(s.lessons)||!s.lessons.every(k=>stable(k)&&!lessons.has(k)))return false;
     if(!Array.isArray(s.requires)||!unique(s.requires)||!s.requires.every(k=>stageIds.has(k)))return false;
     if(!Array.isArray(s.checks)||s.checks.length<2||s.checks.length>6||!unique(s.checks)||!s.checks.every(v=>text(v,450)))return false;
     if(!Array.isArray(s.practice)||!s.practice.length||s.practice.length>8||!s.practice.every(p=>obj(p)&&routeOK(p.route)&&text(p.title,140)&&text(p.result,330)))return false;
     if(!Array.isArray(s.sources)||!s.sources.length||!unique(s.sources)||!s.sources.every(k=>sources.has(k)))return false;
     stageIds.add(s.id);s.lessons.forEach(k=>lessons.add(k))
    }
    if(!tiers.every(k=>seenTiers.has(k)))return false
   }
   return true
  }catch{return false}
 }
 function stageStatus(stage,model){
  const result={total:stage.lessons.length,direct:0,shared:0,partial:0,remaining:0,unknown:0};
  for(const id of stage.lessons){const state=model?.lessons?.[id]?.state;result[['direct','shared','partial','remaining'].includes(state)?state:'unknown']++}
  return result
 }
 function roleStatus(role,model){
  const out=Object.fromEntries(tiers.map(k=>[k,{stages:0,total:0,direct:0,shared:0,partial:0,remaining:0,unknown:0}]));
  for(const s of role.stages){const d=out[s.tier];d.stages++;const r=stageStatus(s,model);for(const k of Object.keys(r))d[k]+=r[k]}
  return out
 }
 function lessonVisible(id,model,filter){
  const state=model?.lessons?.[id]?.state;
  if(filter==='open')return state!=='direct';
  if(filter==='gap')return !state||state==='partial'||state==='remaining';
  return true
 }
 const el=(p,t,v,c)=>{const a=document.createElement(t);if(c)a.className=c;if(v!=null)a.textContent=String(v);p.append(a);return a};
 const link=(p,t,r,c='btn')=>{const a=el(p,'a',t,c);a.href='#'+r;return a};
 const row=(p,c='f51-actions')=>el(p,'div',null,c);
 const note=(p,t)=>el(p,'p',t,'f51-note');
 const pill=(p,t,c='')=>el(p,'span',t,'f51-pill '+c);
 const card=(p,t,c='f51-card')=>{const a=el(p,'section',null,c);if(t)el(a,'h2',t);return a};
 function titleOf(id,ctx){const n=Number(id.slice(1));return id[0]==='i'?(ctx.C?.lessons?.find(x=>x.id===n)?.title||'ИБ · урок '+n):(media.sysadmin30?.lessons?.[n]?.title||'Сисадминство · урок '+(n+1))}
 function getModel(ctx){
  try{const core=window.KVKnowledge49Core,m=media.knowledge49;return core?.valid?.(m)?core.analyze(m,core.completed(ctx),core.weak?.(ctx)||[]):null}catch{return null}
 }
 const statusKeys=['direct','shared','partial','remaining','unknown'];
 function counts(p,v){
  const a=el(p,'div',null,'f51-counts');
  if(v.unknown===v.total){note(a,v.total+' уроков · карта освоения недоступна');return a}
  const seg=el(a,'div',null,'f51-segments');seg.setAttribute('role','img');seg.setAttribute('aria-label',statusKeys.map(k=>stateLabels[k]+': '+v[k]).join('; '));
  for(const k of statusKeys)if(v[k]){const n=el(seg,'span',null,k);n.style.flex=String(v[k]);n.title=stateLabels[k]+': '+v[k]}
  const line=row(a,'f51-legend');
  for(const k of statusKeys)if(v[k]){const t=el(line,'span');el(t,'i',null,k);el(t,'span',stateLabels[k]);el(t,'b',v[k])}
  return a
 }
 function sources(root,bank){
  const e=card(root,'Почему такой порядок'),d=el(e,'details');el(d,'summary','Первичные ориентиры и границы маршрута');note(d,'Проверено '+bank.asOf+'. Это рабочие учебные ориентиры, а не требования любой вакансии и не программа официальной сертификации. Ссылки открываются только по твоему действию, сама карта работает без сети.');
  for(const s of bank.sources){
   const item=el(d,'div',null,'f51-source'),a=el(item,'a',s.title,'f51-source-link');a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';note(item,s.scope)
  }
 }
 function overview(root,bank,model,active){
  const grid=el(root,'div',null,'f51-tracks');
  for(const role of roles){
   const data=bank.roles[role],v=roleStatus(data,model),c=card(grid,data.title,'f51-card f51-track '+role+(active===role?' active':''));
   el(c,'small','УЧЕБНЫЙ МАРШРУТ','f51-kicker');
   for(const k of tiers){const a=el(c,'div',null,'f51-tierline');pill(a,tierLabels[k],k);el(a,'strong',v[k].stages+' этапов · '+v[k].total+' уроков')}
   counts(c,v.must);link(c,'Открыть маршрут '+data.title,'foundation51/'+role,'btn'+(active===role?' primary':''))
  }
 }
 function stageView(root,stage,index,model,ctx,role,selected,filter,sourceMap,openStage,view){
  const d=el(root,'details',null,'f51-stage f51-'+stage.tier),summary=el(d,'summary',null,'f51-stage-summary'),number=el(summary,'span',String(index+1).padStart(2,'0'),'f51-stage-number'),head=el(summary,'div');
  el(head,'strong',stage.title);const stat=stageStatus(stage,model);el(head,'small',stat.unknown===stat.total?stat.total+' уроков':stat.direct+' / '+stat.total+' напрямую · '+stat.shared+' через связи');pill(summary,tierLabels[stage.tier],stage.tier);d.open=openStage;d.id='f54-'+stage.id;
  summary.onclick=()=>{view.stage=stage.id;if(view.opened===null)view.opened=new Set(openStage?[stage.id]:[]);if(d.open)view.opened.delete(stage.id);else view.opened.add(stage.id)};
  function remember(a,route){a.onclick=e=>{if(e?.metaKey||e?.ctrlKey||e?.shiftKey||e?.altKey||e?.button>0)return;view.stage=stage.id;if(view.opened===null)view.opened=new Set();view.opened.add(stage.id);origin={role:selected,stage:stage.id,path:route,title:stage.title,visited:false};};return a}
  const body=el(d,'div',null,'f51-stage-body');el(body,'p',stage.objective,'f51-objective');counts(body,stat);
  if(stage.requires.length){const titles=stage.requires.map(k=>role.stages.find(s=>s.id===k)?.title).filter(Boolean);note(body,'Сначала: '+titles.join(' → ')+'. Если можешь выполнить предыдущую самопроверку, не нужно перечитывать материал без необходимости.')}
  el(body,'h3','Теория в нужном порядке');const list=el(body,'ol',null,'f51-lesson-list');
  const covered=el(body,'details',null,'f51-covered53'),coveredLabel=el(covered,'summary','Уже покрытая теория'),coveredList=el(covered,'ol',null,'f51-lesson-list');
  const paintLessons=()=>{
   list.replaceChildren();coveredList.replaceChildren();covered.open=view.covered.has(stage.id);let visible=0,reviewCount=0;
   stage.lessons.forEach((id,i)=>{
    if(!lessonVisible(id,model,filter.value))return;
    const evidence=model?.lessons?.[id],state=evidence?.state||'unknown';
    // The compact route is a presentation choice only. It never writes completion.
    const review=filter.value==='all'&&(state==='direct'||state==='shared');
    const li=el(review?coveredList:list,'li');li.value=i+1;review?reviewCount++:visible++;
    const l=remember(link(li,titleOf(id,ctx),path(id),'f51-lesson-link'),path(id));el(l,'small',id[0]==='i'?'ИБ · '+id.slice(1):'Сисадминство · '+(+id.slice(1)+1));
    pill(li,stateLabels[state]||stateLabels.unknown,state);
    if(state==='shared'||state==='partial'){
     const related=(evidence?.sources||[]).filter(k=>k!==id&&stable(k));
     if(related.length){const refs=el(li,'div',null,'f51-evidence53');el(refs,'small','Покрыто изученными уроками: ');for(const k of related){remember(link(refs,titleOf(k,ctx),path(k),'f51-evidence-link53'),path(k))}}
    }
   });
   covered.hidden=reviewCount===0;coveredLabel.textContent='Уже покрытая теория · '+reviewCount+' (открыть для повторения)';
   if(!visible){const li=el(list,'li',reviewCount?'Новой теории по этому этапу нет. Проверь практику ниже.':'Уроков по этому фильтру нет.');li.className='f51-empty'}
  };
  coveredLabel.onclick=()=>{if(covered.open)view.covered.delete(stage.id);else view.covered.add(stage.id)};
  paintLessons();
  el(body,'h3','Самостоятельная проверка');note(body,'Попробуй выполнить без подсказок в разрешённой учебной среде. Не отмечаем автоматически и не считаем экзаменом. Если не получается — повтори конкретную тему.');
  const checks=el(body,'ol',null,'f51-checklist');stage.checks.forEach(t=>el(checks,'li',t));
  el(body,'h3','Где потренироваться и что получить');const practices=el(body,'div',null,'f51-practice');
  for(const p of stage.practice){const a=remember(link(practices,'' ,p.route,'f51-practice-link'),p.route);el(a,'strong',p.title);el(a,'small',p.result);el(a,'span','→','f51-arrow')}
  const refs=stage.sources.map(id=>sourceMap.get(id)?.title).filter(Boolean);if(refs.length)note(body,'Основание этапа: '+refs.join('; ')+'.');
  return {d,summary,paintLessons,stage:stage.id}
 }
 function roleView(root,bank,selected,model,ctx){
  const role=bank.roles[selected],summary=roleStatus(role,model),view=viewFor(selected);
  const c=card(root,role.title+' · рабочий минимум');note(c,'Пройди минимум по порядку: покрытая теория отдельно, новые знания в основном списке. Практику по роли не пропускай. Если связанный урок не проходил напрямую, проверь критерии и незнакомые понятия; перекрёстное покрытие не делает его пройденным.');
  const summaryDetails=el(c,'details',null,'f54-tier-details');el(summaryDetails,'summary','Все уровни и покрытие');
  counts(c,summary.must);const grid=el(summaryDetails,'div',null,'f51-tiergrid');
  for(const k of tiers){const a=el(grid,'section',null,'f51-tiercard');pill(a,tierLabels[k],k);el(a,'strong',summary[k].total+' уроков');el(a,'small',k==='must'?'Начальный рабочий фундамент':k==='advanced'?'После базовой практики':'По цели, вакансии или ВКР');counts(a,summary[k])}
  const section=card(root,'Маршрут по этапам'),controls=row(section,'f51-controls');
  const select=(title,opts)=>{const l=el(controls,'label',title),s=el(l,'select');for(const [id,t] of opts){const o=el(s,'option',t);o.value=id}s.value=opts[0][0];return s};
  const tier=select('Уровень',[['must',tierLabels.must],['advanced',tierLabels.advanced],['nice',tierLabels.nice],['all','Все этапы']]);
  const filter=select('Уроки',[['all','Основное и покрытое отдельно'],['open','Не завершённые напрямую'],['gap','С пробелами по карте']]);
  tier.value=view.tier;filter.value=view.filter;
  const label=el(section,'p',null,'f51-live');label.setAttribute('role','status');
  const stages=el(section,'div',null,'f51-stages'),sourcesMap=new Map(bank.sources.map(s=>[s.id,s]));let activeViews=[];
  function paint(){
   stages.replaceChildren();activeViews=[];
   const selectedStages=role.stages.filter(s=>tier.value==='all'||tier.value===s.tier),first=selectedStages.find(s=>{const stat=stageStatus(s,model);return stat.partial+stat.remaining+stat.unknown>0})||selectedStages[0];
   if(view.opened===null)view.opened=new Set(first?[first.id]:[]);
   label.textContent='Этапов: '+selectedStages.length+' · '+selectedStages.reduce((n,s)=>n+s.lessons.length,0)+' связанных уроков';
   for(const s of selectedStages){const open=view.opened===null?s===first:view.opened.has(s.id);activeViews.push(stageView(stages,s,role.stages.indexOf(s),model,ctx,role,selected,filter,sourcesMap,open,view))}
  }
  tier.onchange=()=>{view.tier=tier.value;view.opened=null;view.stage=null;paint()};filter.onchange=()=>{view.filter=filter.value;activeViews.forEach(v=>v.paintLessons())};paint();
  if(origin?.visited&&origin.role===selected){const target=activeViews.find(x=>x.stage===origin.stage);origin=null;if(target){target.d.open=true;window.requestAnimationFrame?.(()=>{if(target.d.isConnected&&(location.hash==='#foundation51/'+selected||selected==='sa'&&location.hash==='#foundation51/sysadmin')){target.summary.focus?.({preventScroll:true});target.d.scrollIntoView?.({block:'start'})}})}}
 }
 function render(ctx,id=''){
  const {A}=ctx;A.replaceChildren();const root=el(A,'div',null,'foundation51'),head=el(root,'header',null,'f51-hero');el(head,'small','KERNVIK · РАБОЧАЯ БАЗА','f51-kicker');el(head,'h1','Рабочая база без воды');el(head,'p','Учись от рабочих действий к пониманию: что нужно знать, что уметь проверить самостоятельно и какой учебный результат показать.');
  const selected=id==='sysadmin'?'sa':roles.includes(id)?id:null,nav=row(head,'f51-nav');nav.setAttribute('role','navigation');nav.setAttribute('aria-label','Рабочие маршруты');
  for(const [k,t] of [['','Обзор'],['soc','SOC L1'],['sa','Junior SysAdmin']]){const a=link(nav,t,'foundation51'+(k?'/'+k:''),'btn'+((selected||'')===k?' primary':''));if((selected||'')===k)a.setAttribute('aria-current','page')}
  note(head,'Не обещаем трудоустройство и не заменяем практику. Приоритеты — учебный ориентир для начала; конкретные обязанности зависят от вакансии. Никакие прежние уроки или отметки не удалены.');
  const bank=media.foundation51;
  if(!valid(bank)){const f=card(root,'Маршрут пока не сохранён');note(f,'Обнови защищённую учебную копию с интернетом. Старые разделы, данные пользователя и скачанные материалы останутся доступны.');link(f,'Проверить офлайн-копию','ready','btn primary');link(f,'Готовность к профессии','readiness50');return}
  const model=getModel(ctx);if(!model)note(root,'Граф освоения в этой копии недоступен. Все шаги маршрута всё равно можно читать, отмечать уроки здесь не нужно.');
  if(selected)roleView(root,bank,selected,model,ctx);
  else {overview(root,bank,model,selected);const c=card(root,'Выбери рабочий трек');note(c,'Внутри трека — последовательность занятий, отдельная самопроверка и переходы к учебным стендам. Дополнительные темы оставлены на потом, чтобы не перегружать начало.');const a=row(c);link(a,'SOC L1','foundation51/soc','btn primary');link(a,'Junior SysAdmin','foundation51/sa')}
  const extras=card(root,'Другие задачи подготовки');note(extras,'Английский нужен для понимания рабочих событий, заявок и документации. Магистратура и ВКР остаются отдельными академическими целями, не условием начала этого маршрута.');const a=row(extras);link(a,'Английский · практика','campus/en');link(a,'Подготовка к магистратуре','dstu');link(a,'Граф знаний','knowledge49');link(a,'Готовность к профессии','readiness50'+(selected?'/'+selected:''));
  sources(root,bank)
 }
 function decorate(ctx){
  const route=String(location.hash||'').replace(/^#/,'');
  if(!origin)return;
  if(route!==origin.path){origin=null;return}
  if(ctx.A.querySelector?.('.f54-return'))return;origin.visited=true;
  const bar=document.createElement('nav');bar.className='f54-return';bar.setAttribute('aria-label','Возврат к учебному маршруту');
  link(bar,'← Вернуться к этапу: '+origin.title,'foundation51/'+origin.role,'btn');ctx.A.prepend(bar)
 }
 return {valid,init(m){media=m||{};views.clear();origin=null},render,decorate,stageStatus,roleStatus,lessonVisible}
})();
