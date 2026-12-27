/* Career 5.0 — read-only learning evidence, not a hiring score or qualification. */
'use strict';
window.KVReadiness50=(()=>{
 let media={};
 const roles={soc:{title:'SOC L1',prefix:'i',course:'Информационная безопасность',route:'ib',sub:'Анализ событий, триаж, журналирование и безопасное реагирование.'},sa:{title:'Junior SysAdmin',prefix:'s',course:'Системное администрирование',route:'sysadmin',sub:'Сети, системы, службы, диагностика и поддержка инфраструктуры.'}};
 const text=x=>typeof x==='string'&&x.trim().length>0;
 const num=x=>Number.isInteger(x)&&x>=0;
 const count=(v,t)=>num(v)&&num(t)&&v<=t&&t<=10000;
 const percent=x=>num(x)&&x<=100;
 const pct=(n,d)=>d?Math.round(n*100/d):0;
 const filled=v=>v&&typeof v==='object'&&!Array.isArray(v);
 const path=id=>/^i(?:[1-9]|[1-3][0-9])$/.test(id)&&+id.slice(1)<=38?'lesson/'+Number(id.slice(1)):/^s\d{1,3}$/.test(id)&&+id.slice(1)<130?'sysadmin/lesson-'+Number(id.slice(1)):null;
 const routeOK=p=>typeof p==='string'&&/^[a-z][\w-]*(?:\/[\w-]+){0,3}$/.test(p);
 const titleOf=(id,ctx)=>id[0]==='i'?(ctx.C?.lessons?.find(x=>x.id===+id.slice(1))?.title||'ИБ · урок '+id.slice(1)):(media.sysadmin30?.lessons?.[+id.slice(1)]?.title||'Сисадминство · урок '+(+id.slice(1)+1));
 const shortcut=id=>'knowledge49/skill-'+encodeURIComponent(id);
 const el=(p,t,v,c)=>{const a=document.createElement(t);if(c)a.className=c;if(v!=null)a.textContent=String(v);p.append(a);return a};
 const link=(p,t,to,c='btn')=>{const a=el(p,'a',t,c);a.href='#'+to;return a};
 const card=(p,t,c='r50-card')=>{const a=el(p,'section',null,c);if(t)el(a,'h2',t);return a};
 const line=(p,c='r50-actions')=>el(p,'div',null,c);
 const note=(p,t)=>el(p,'p',t,'r50-note');
 const pill=(p,t,c='')=>el(p,'span',t,'r50-pill '+c);
 // Locally drawn navigation icons: metadata, never course content.
 const art={soc:'M12 2 21 6v6c0 5-5 9-9 10-4-1-9-5-9-10V6z M8 12l3 3 5-6',sa:'M3 4h18v6H3z M3 14h18v6H3z M7 7h.01M7 17h.01 M11 7h6M11 17h6',graph:'M5 6l7 6 7-6M12 12v7 M5 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M19 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M12 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',repeat:'M20 10a8 8 0 0 0-14-5L3 8m0-5v5h5 M4 14a8 8 0 0 0 14 5l3-3m0 5v-5h-5',interview:'M4 3h16v13H9l-5 4z M8 8h8M8 12h5',portfolio:'M3 7h18v13H3z M8 7V4h8v3 M3 12h18 M10 11h4v3h-4z',shift:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7v5l3 2',exam:'M5 4h14v17H5z M9 3h6v4H9z M8 13l2 2 5-5'};
 function icon(p,key){
  const n=el(p,'span',null,'r50-icon');n.setAttribute('aria-hidden','true');
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linejoin':'round','stroke-linecap':'round'}))svg.setAttribute(k,v);
  const a=document.createElementNS('http://www.w3.org/2000/svg','path');a.setAttribute('d',art[key]||art.graph);svg.append(a);n.append(svg);return n
 }
 function roleProfile(mapping,model,role){
  const info=['soc','sa'].includes(role)?roles[role]:null;if(!info||!mapping||!model)return null;
  const ids=Object.keys(mapping.lessons).filter(k=>k[0]===info.prefix),relevant=new Set(ids.flatMap(k=>mapping.lessons[k]));
  const skills=model.skills.filter(s=>relevant.has(s.id)),domains=new Map();
  function kind(s){if(s.status!=='learned')return 'remaining';return s.sources.some(k=>k[0]===info.prefix)?'direct':'shared'}
  const summary={total:skills.length,direct:0,shared:0,remaining:0,ready:0,blocked:0};
  for(const s of skills){
   const state=kind(s);summary[state]++;if(state==='remaining'){summary[s.status==='ready'?'ready':'blocked']++}
   if(!domains.has(s.group))domains.set(s.group,{title:s.group,total:0,direct:0,shared:0,remaining:0,ready:0,blocked:0,skills:[]});
   const d=domains.get(s.group);d.total++;d[state]++;if(state==='remaining')d[s.status==='ready'?'ready':'blocked']++;
   d.skills.push({...s,coverage:state})
  }
  summary.covered=summary.direct+summary.shared;summary.percent=pct(summary.covered,summary.total);
  const rows=[...domains.values()].map(d=>({...d,percent:pct(d.direct+d.shared,d.total)})).sort((a,b)=>a.percent-b.percent||b.remaining-a.remaining||a.title.localeCompare(b.title,'ru'));
  const ready=skills.filter(s=>s.status==='ready'),byId=new Map(skills.map(s=>[s.id,s])),first=(model.recommendations||[]).map(id=>byId.get(id)).filter(s=>s?.status==='ready');
  const recommended=[...new Map([...first,...ready.sort((a,b)=>a.title.localeCompare(b.title,'ru'))].map(s=>[s.id,s])).values()].slice(0,5);
  const review=(model.review||[]).map(id=>byId.get(id)).filter(Boolean);
  return {...summary,domains:rows,skills,review,recommended,lessonIds:ids,lessons:model.summary.courses[info.prefix],blockedSkills:skills.filter(s=>s.status==='blocked')}
 }
 function matchingLesson(mapping,model,profile,skillId){
  const eligible=profile.lessonIds.filter(id=>mapping.lessons[id]?.includes(skillId)&&model.lessons[id]?.state!=='direct');
  eligible.sort((a,b)=>Number(model.lessons[b]?.state==='partial')-Number(model.lessons[a]?.state==='partial')||Number(a.slice(1))-Number(b.slice(1)));
  return eligible[0]||profile.lessonIds.find(id=>mapping.lessons[id]?.includes(skillId))||null
 }
 function mapData(ctx){
  try{const core=window.KVKnowledge49Core,m=media.knowledge49;if(!core?.valid?.(m))return null;
   const model=core.analyze(m,core.completed(ctx),core.weak?.(ctx)||[]);return model?{mapping:m,model,profiles:{soc:roleProfile(m,model,'soc'),sa:roleProfile(m,model,'sa')}}:null
  }catch{return null}
 }
 // Re-score a submitted attempt only from the same valid private exam bank.
 // A saved pass flag alone is never promoted to verified evidence.
 function examSummary(S,role,bank=media.exam49,engine=window.KVExam49){
  const st=S?.meta?.exam49,available=(()=>{try{return engine?.valid?.(bank)===true}catch{return false}})();
  if(!filled(st)||st.version!==1||!filled(st.results)||!filled(st.attempts))return {status:st==null?(available?'empty':'unavailable'):'unknown'};
  const records=Object.entries(st.results).filter(([id,r])=>/^[a-f0-9]{24}$/.test(id)&&r?.role===role&&Number.isFinite(r.submittedAt)&&r.submittedAt>0&&r.submittedAt<=8640000000000000).sort((a,b)=>b[1].submittedAt-a[1].submittedAt);
  if(!records.length)return {status:Object.values(st.results).some(r=>r?.role===role)?'unknown':available?'empty':'unavailable'};
  const [id,saved]=records[0],attempt=st.attempts[id],base={id,submittedAt:saved.submittedAt};
  if(!available)return {status:'unverified',...base};
  try{
   if(attempt?.role!==role||attempt.id!==id||!engine.validAttempt(attempt,bank)||saved.submittedAt<attempt.startedAt||saved.submittedAt>Date.now()+86400000||saved.revision!==bank.revision)return {status:'unverified',...base};
   const grade=engine.scoreAttempt(attempt,bank);
   if(grade.role!==role||['earned','max','percent','pass'].some(k=>grade[k]!==saved[k])||!count(grade.earned,grade.max)||grade.max<=0||!percent(grade.percent)||typeof grade.pass!=='boolean'||!Array.isArray(grade.domains)||grade.domains.length!==6)return {status:'unverified',...base};
   const domains=grade.domains.filter(d=>text(d.title)&&count(d.earned,d.max)&&d.max>0).map(d=>({title:d.title,earned:d.earned,max:d.max,percent:pct(d.earned,d.max),review:routeOK(d.review)?d.review:null}));
   if(domains.length!==6)return {status:'unverified',...base};
   return {status:'verified',...base,earned:grade.earned,max:grade.max,percent:grade.percent,pass:grade.pass,domains,critical:Array.isArray(grade.critical)?grade.critical.length:0,answered:count(grade.answered,grade.total)?grade.answered:null,total:num(grade.total)?grade.total:null}
  }catch{return {status:'unverified',...base}}
 }
 function safeSummary(module,pack,S,method='summary'){
  try{if(module?.valid?.(pack)!==true||typeof module[method]!=='function')return null;const v=module[method](S);return filled(v)&&v.available!==false&&v.stateValid!==false?v:null}catch{return null}
 }
 function interviewSummary(S,role){
  const a=safeSummary(window.KVInterview50,media.interview50,S),r=a?.roles?.[role];
  if(!r||!count(r.completed,r.total)||!count(r.attempted,r.total)||r.attempted<r.completed)return null;
  return {completed:r.completed,total:r.total,attempted:r.attempted,score:r.completed>0&&percent(r.score)?r.score:null,checked:count(r.checked,r.criteria)?r.checked:null,criteria:num(r.criteria)?r.criteria:null}
 }
 function shiftSummary(S,role){
  const a=safeSummary(window.KVWorkshift50,media.workshift50,S,'stats');
  if(!a||!count(a.completed,a.total)||!count(a.resolved,a.cases))return null;
  const r=a.roles?.[role],own=r&&count(r.resolved,r.cases)?{resolved:r.resolved,cases:r.cases,score:r.resolved>0&&percent(r.score)?r.score:null}:null;
  return {completed:a.completed,total:a.total,resolved:a.resolved,cases:a.cases,score:a.completed>0&&percent(a.score)?a.score:null,inProgress:num(a.inProgress)?a.inProgress:null,own}
 }
 function portfolioSummary(S,role){
  const a=safeSummary(window.KVPortfolio50,media.portfolio50,S);
  const checked=r=>r&&count(r.started,r.total)&&count(r.completed,r.started)?{completed:r.completed,started:r.started,total:r.total}:null;
  const total=checked(a);return total?{...total,own:checked(a.byRole?.[role]),both:checked(a.byRole?.both)}:null
 }
 function practiceEvidence(S,role){
  const out=[],add=(name,n,total,to,kind)=>{if(count(n,total)&&total>0)out.push({name,n,total,to,kind})};
  const career=(()=>{try{return window.KVCareer?.valid?.(media.career32,media.company31)===true?window.KVCareer.stats(S):null}catch{return null}})();
  if(role==='soc'){
   const cdc=safeSummary(window.KVCDC,media.cdc34,S,'stats');
   if(cdc)add('Разобранные кейсы SOC',cdc.done,media.cdc34.cases.length,'cdc','Проверка кейса и самопроверка отчёта');
   if(career)add('Учебный SIEM',career.siem,media.career32.siem.length,'career/siem','Решённые сценарии тренажёра')
  }else{
   const homelab=safeSummary(window.KVHomelab,media.homelab33,S,'stats');
   if(homelab)add('Домашние лаборатории',homelab.labs,media.homelab33.labs.length,'homelab','Учебный чек-лист и вопросы');
   try{const sys=window.KVWork?.sysStats?.(S);if(sys?.expanded===true&&window.KVWork?.sysValid30?.(media.sysadmin30,media.sysadmin)===true&&Array.isArray(media.sysadmin30?.labs))add('Практикум сисадмина',sys.labs,media.sysadmin30.labs.length,'sysadmin/labs','Отмеченные шаги учебных лабораторий')}catch{}
   if(career){
    add('Сетевые лаборатории',career.network,media.career32.networks.length,'career/network','Решённые сценарии тренажёра');
    const tasks=Object.values(media.career32.terminals||{}).flat(),known=tasks.filter(t=>career.state?.terminalDone?.[t[0]]===true).length;
    add('Виртуальные терминалы',known,tasks.length,'career/terminal','Проверка учебного состояния')
   }
  }
  return out
 }
 function metric(p,n,label,detail=''){const a=el(p,'div',null,'r50-metric');el(a,'strong',n);el(a,'span',label);if(detail)el(a,'small',detail);return a}
 function progress(p,n,total,label){const a=el(p,'progress');a.max=Math.max(1,total);a.value=n;a.setAttribute('aria-label',label);return a}
 function segments(p,v,keys){
  const b=el(p,'div',null,'r50-segments');b.setAttribute('role','img');b.setAttribute('aria-label',keys.map(([k,label])=>label+': '+v[k]).join('; '));
  for(const [k,label] of keys)if(v[k]){const n=el(b,'span',null,k);n.style.flex=String(v[k]);n.title=label+': '+v[k]}
  return b
 }
 function shareLegend(p,v,keys){const a=el(p,'div',null,'r50-legend');for(const [k,label] of keys){const item=el(a,'span');el(item,'i',null,k);el(item,'span',label);el(item,'b',v[k])}return a}
 const coverageKeys=[['direct','По своим урокам'],['shared','Только через другой курс'],['remaining','Осталось']];
 const lessonKeys=[['direct','Пройден напрямую'],['shared','Темы покрыты без зачёта'],['partial','Частично покрыто'],['remaining','Не покрыто']];
 function trackCard(p,role,data,exam,active){
  const info=roles[role],c=el(p,'article',null,'r50-card r50-track r50-'+role+(active?' active':'')),top=line(c,'r50-track-top');icon(top,role);const intro=el(top,'div');el(intro,'small','УЧЕБНЫЙ ТРЕК');el(intro,'h2',info.title);el(c,'p',info.sub);
  if(data){
   const h=line(c,'r50-track-progress');el(h,'strong',data.percent+'%');el(h,'span','Покрытие навыков курса · '+data.covered+' / '+data.total);
   segments(c,data,coverageKeys);shareLegend(c,data,coverageKeys);
   const weakest=data.domains.find(x=>x.remaining>0);if(weakest)note(c,'Область с низким учебным покрытием: '+weakest.title+' · '+weakest.remaining+' навыков не покрыто.');
  }else{note(c,'Карта навыков недоступна в этой копии. Старый прогресс остаётся на месте.');link(c,'Обновить учебную копию','ready')}
  if(exam.status==='verified'){
   pill(c,'Последний учебный экзамен: '+exam.percent+'% · '+(exam.pass?'учебный зачёт':'нужна практика'),exam.pass?'ok':'warn');
   const weakest=[...exam.domains].sort((a,b)=>a.percent-b.percent)[0];if(weakest?.percent<80)note(c,'Повторить по экзамену: '+weakest.title+' · '+weakest.percent+'%.')
  }
  else if(exam.status==='unverified')pill(c,'Сохранённая попытка · нужна проверка','warn');
  else if(exam.status==='empty')pill(c,'Нет отправленных попыток экзамена');
  else pill(c,'Нет проверяемого результата экзамена');
  link(c,'Открыть трек '+info.title,'readiness50/'+role,'btn'+(active?' primary':''))
 }
 function actionsPanel(p,role){
  const section=card(p,'Продолжить подготовку'),g=el(section,'div',null,'r50-tools');
  const entries=[['graph','Граф знаний','Проверь связи и источники покрытия.','knowledge49'],['repeat','Повторение','Вспоминай темы без подсказок.','repeat50'],['exam','Учебный экзамен','Проверь теорию в сценариях.','exam49'+(role?'/'+role:'')],['interview','Собеседование','Сформулируй ответ и оцени себя по критериям.','interview50'+(role?'/'+role:'')],['shift','Рабочая смена','Решай заявки по приоритету и доказательствам.','workshift50'],['portfolio','Портфолио','Собери собственные учебные работы.','portfolio50']];
  for(const [key,title,desc,to] of entries){const a=link(g,'',to,'r50-tool');icon(a,key);const t=el(a,'div');el(t,'strong',title);el(t,'small',desc);el(a,'span','→','r50-arrow')}
 }
 function mapDetails(p,role,data,ctx,map){
  if(!data){const c=card(p,'Навыки пока недоступны');note(c,'Обнови защищённую учебную копию с интернетом. Независимые результаты практики ниже можно просмотреть, если их материалы уже доступны.');link(c,'Проверить копию','ready');return}
  const section=card(p,'Учебное покрытие · '+roles[role].course),grid=el(section,'div',null,'r50-metrics');
  metric(grid,data.covered+'/'+data.total,'Связанных навыков покрыто');metric(grid,data.direct,'По своим урокам');metric(grid,data.shared,'Только через другой курс');metric(grid,data.remaining,'Осталось');
  segments(section,data,coverageKeys);shareLegend(section,data,coverageKeys);
  note(section,'Отдельный навык считается покрытым по завершённому уроку. Перекрёстное покрытие не завершает урок, не заменяет практику и не повышает оценку.');
  const lessons=el(section,'div',null,'r50-lesson-summary');el(lessons,'h3','Уроки курса');segments(lessons,data.lessons,lessonKeys);shareLegend(lessons,data.lessons,lessonKeys);
  const rows=el(section,'div',null,'r50-actions');link(rows,'Открыть курс',roles[role].route,'btn primary');link(rows,'Уроки и пробелы','knowledge49/gaps');
  const domains=card(p,'Области знаний');note(domains,'Сортировка от меньшего покрытия к большему. Непокрытая тема — пробел в учебной карте, а не неудачный экзамен.');
  const list=el(domains,'div',null,'r50-domains');
  for(const d of data.domains){
   const item=el(list,'details',null,'r50-domain'),h=el(item,'summary',null,'r50-domain-summary'),a=el(h,'div');el(a,'strong',d.title);el(a,'small',(d.direct+d.shared)+' из '+d.total+' навыков · '+d.remaining+' осталось');el(h,'b',d.percent+'%');segments(item,d,coverageKeys);shareLegend(item,d,coverageKeys);
   for(const s of [...d.skills].sort((a,b)=>Number(a.coverage!=='remaining')-Number(b.coverage!=='remaining')||a.title.localeCompare(b.title,'ru'))){
    const row=line(item,'r50-skill');link(row,s.title,shortcut(s.id),'r50-skill-link');pill(row,s.coverage==='direct'?'Свой урок':s.coverage==='shared'?'Другой курс':s.status==='ready'?'Готов к изучению':'Есть предпосылки',s.coverage==='direct'?'ok':s.coverage==='shared'?'shared':'')
   }
  }
  const next=card(p,'Что изучать дальше');
  if(!data.recommended.length){
   if(data.blockedSkills.length){note(next,'Оставшиеся навыки связаны с предпосылками. Открой граф и выбери недостающую основу.');for(const s of data.blockedSkills.slice(0,3))link(next,s.title,shortcut(s.id))}
   else note(next,'Все навыки этого учебного трека покрыты по завершённым урокам. Это не заменяет независимую проверку: переходи к экзамену и симуляциям.')
  }
  const n=el(next,'div',null,'r50-next');
  for(const s of data.recommended){const c=el(n,'article',null,'r50-next-item');el(c,'strong',s.title);el(c,'small',s.group+' · предпосылки покрыты');const a=line(c);const id=matchingLesson(map.mapping,map.model,data,s.id);if(id&&path(id))link(a,titleOf(id,ctx),path(id),'btn primary');link(a,'Связи навыка',shortcut(s.id))}
  if(data.review.length){el(next,'h3','Повторить после недавних ошибок');note(next,'Связанные темы рекомендованы к повторению; это не означает, что навык потерян.');const tags=line(next,'r50-tags');data.review.slice(0,8).forEach(s=>link(tags,s.title,shortcut(s.id),'r50-tag'));link(next,'Открыть повторение','repeat50')}
 }
 function examCard(p,role,exam){
  const c=card(p,'Учебный экзамен');pill(c,'Проверка ответов','r50-evidence');
  if(exam.status==='verified'){
   el(c,'strong',exam.percent+'% · '+(exam.pass?'учебный зачёт':'нужна дополнительная практика'),'r50-score');el(c,'p',exam.earned+' / '+exam.max+' баллов · '+new Date(exam.submittedAt).toLocaleDateString('ru-RU'));progress(c,exam.earned,exam.max,'Баллы последнего учебного экзамена');note(c,'Зачёт требует ≥80% в целом, ≥60% в каждом блоке и правильных решений всех критических заданий, попавших в эту попытку.');
   if(exam.critical)note(c,'Критических пробелов в этой попытке: '+exam.critical+'.');
   const weak=exam.domains.filter(d=>d.percent<80).sort((a,b)=>a.percent-b.percent);
   if(weak.length){el(c,'h3','Области для повторения');for(const d of weak){const row=el(c,'div',null,'r50-exam-domain');el(row,'strong',d.title+' · '+d.percent+'%');el(row,'small',d.percent<60?'Минимум по блоку не достигнут':'Рекомендовано закрепить');if(d.review)link(row,'Повторить тему',d.review,'r50-tag')}}
   else note(c,'Во всех областях этой попытки достигнуто не менее 80%. Это результат выбранных вопросов, а не профессиональная квалификация.');
   link(c,'Открыть отчёт последней попытки','exam49/attempt-'+exam.id,'btn primary')
  }else if(exam.status==='unverified'){note(c,'Есть сохранённая попытка, но её результат нельзя сверить с текущим банком. Не считаем её подтверждённым зачётом.');if(exam.id)link(c,'Открыть сохранённую попытку','exam49/attempt-'+exam.id)}
  else if(exam.status==='empty')note(c,'Пока нет отправленных попыток: результат появится после сдачи экзамена.');
  else note(c,'Нет проверяемого результата. При необходимости обнови защищённую копию.');
  link(c,'К экзамену '+roles[role].title,'exam49/'+role)
 }
 function interviewCard(p,S,role){
  const c=card(p,'Учебное собеседование');pill(c,'Самооценка по критериям','r50-evidence');const v=interviewSummary(S,role);
  if(v){el(c,'strong',v.completed+' / '+v.total+' разобрано','r50-score');progress(c,v.completed,v.total,'Самостоятельно разобранные вопросы');if(v.score!==null)note(c,'Отмечено '+v.score+'% критериев в разобранных вопросах. Это не автоматическая оценка устного ответа.');else note(c,'Оценка пока не зафиксирована. Сначала сформулируй ответ, затем сравни с критериями.')}
  else note(c,'Нет доступной сводки вопросов. Результаты прежних материалов не изменены.');
  link(c,'Пройти собеседование','interview50/'+role,'btn primary')
 }
 function shiftCard(p,S,role){
  const c=card(p,'Виртуальная рабочая смена');pill(c,'Учебная симуляция','r50-evidence');const v=shiftSummary(S,role);
  if(v){
   if(v.own){el(c,'strong',v.own.resolved+' / '+v.own.cases+' заявок трека','r50-score');progress(c,v.own.resolved,v.own.cases,'Решённые учебные заявки трека');if(v.own.score!==null)note(c,'Средний балл закрытых задач трека: '+v.own.score+'%.')}
   else el(c,'strong',v.resolved+' / '+v.cases+' учебных заявок','r50-score');
   el(c,'p','Общие смешанные смены: '+v.completed+' / '+v.total+' завершено.');if(v.score!==null)note(c,'Средний балл завершённых смен: '+v.score+'%.');note(c,'Баллы основаны на решениях в учебных сценариях, а не на опыте работы в реальной организации.')
  }else note(c,'Нет доступной сводки виртуальных смен в текущей копии.');
  link(c,'Открыть рабочую смену','workshift50','btn primary')
 }
 function portfolioCard(p,S,role){
  const c=card(p,'Портфолио');pill(c,'Самостоятельный чек-лист','r50-evidence');const v=portfolioSummary(S,role);
  if(v){
   if(v.own){el(c,'strong',v.own.completed+' / '+v.own.total+' проектов трека','r50-score');progress(c,v.own.completed,v.own.total,'Самостоятельно отмеченные работы трека');if(v.both)note(c,'Общие проекты двух треков: '+v.both.completed+' / '+v.both.total+'.')}
   else el(c,'strong',v.completed+' / '+v.total+' работ отмечено','r50-score');
   note(c,'Всего отмечено '+v.completed+' из '+v.total+' проектов. Отметки не являются независимой экспертной оценкой проекта.')
  }else note(c,'Нет доступной сводки проектов в текущей копии.');
  link(c,'Открыть портфолио','portfolio50','btn primary')
 }
 function masteryEvidence(p,ctx,role){
  let model;try{model=window.KVMastery54?.model?.(ctx)}catch{return}if(!model?.rows)return;
  const prefix=roles[role]?.prefix,rows=Object.values(model.rows).filter(r=>!prefix||r.id[0]===prefix);
  if(!rows.length)return;
  const c=card(p,'Как закреплены знания','r50-card mastery54-summary');
  note(c,'Отдельные виды учебных доказательств, не оценка владения профессией. Связь навыка с уроком или лабораторией не является независимым экзаменом по каждому навыку.');
  el(c,'p','Прямой зачёт урока: '+rows.filter(r=>r.passed).length+' / '+rows.length);
  const saRows=rows.filter(r=>r.read!==null);
  if(saRows.length)el(c,'p','Теория отмечена изученной (SysAdmin): '+saRows.filter(r=>r.read===true).length+' / '+saRows.length+'.');
  if(rows.some(r=>r.id[0]==='i'))el(c,'p','В ИБ отдельная отметка чтения не отслеживается.');
  el(c,'p','Сохранённые отметки учебных симуляций: '+rows.filter(r=>r.practiceMarks>0).length+' уроков; пересчитанные базовые ответы связанных SOC-лабораторий: '+rows.filter(r=>r.practiceVerified).length+' уроков; сохранённые проверки переноса: '+rows.filter(r=>r.practiceTransfer).length+' уроков.');
  el(c,'p','Датированная самооценка запоминания: '+rows.filter(r=>r.recall?.length).length+' уроков.');
  if(rows.some(r=>r.id[0]==='i'))el(c,'p','«Вспомнил» в более позднюю дату после датированного зачёта ИБ: '+rows.filter(r=>r.delayed>0).length+' уроков.');
  if(saRows.length)note(c,'Для SysAdmin фактическая дата зачёта не хранится; точный интервал от зачёта не определяется.');
  if(!model.recallValid)note(c,'Записи повторения недоступны или не распознаны. Не считаем их подтверждённым повторением.');
  const gaps=rows.filter(r=>r.gap);el(c,'p','Темы без прямого зачёта или с сигналом для повторения: '+gaps.length+'.');
  if(gaps.length){const d=el(c,'details');el(d,'summary','Посмотреть темы и открыть урок');for(const r of gaps){const li=el(d,'p');link(li,r.title,r.route,'r50-tag')}}
  const practices=(model.practices?.items||[]).filter(p=>(!role||p.roles.includes(role))&&p.lessons.some(id=>!prefix||id[0]===prefix));
  if(practices.length){const d=el(c,'details');el(d,'summary','Связанные рабочие упражнения · '+practices.filter(p=>p.done===true).length+' выполнено / '+practices.length);
   note(d,'Проверки симуляторов, пересчитанные кейсы и самостоятельное подтверждение Homelab не равны одной оценке. Исторический зачёт не подтверждает текущую конфигурацию.');
   for(const p of practices){const row=el(d,'article',null,'r50-next-item');el(row,'strong',p.title);el(row,'small',(p.done===true?'Выполнено':p.done===false?'Не завершено':'Статус неизвестен')+' · '+p.detail);if(p.reachable!==false)link(row,'Открыть упражнение',p.route,'r50-tag')}
  }
  const skills=(model.skills||[]).filter(s=>!prefix||s.lessonIds.some(id=>id[0]===prefix));
  if(skills.length){const d=el(c,'details');el(d,'summary','Связанные доказательства по навыкам · '+skills.length);
   for(const s of skills){const row=el(d,'article',null,'r50-next-item');link(row,s.title,shortcut(s.id),'r50-tag');el(row,'small','Зачёт связанных уроков: '+s.direct.length+'; отметки симуляций: '+s.practiceMarks.length+'; пересчитанные связанные лаборатории: '+s.practiceVerified.length+'; сохранённый перенос: '+s.practiceTransfer.length+'; выполненные связанные упражнения: '+(s.relatedPracticeDone?.length||0)+'; незавершённые связанные упражнения: '+(s.relatedPracticeOpen?.length||0)+'; датированная самооценка: '+s.recall.length+'; сигнал повторения: '+s.gaps.length+'.')}
  }
  link(c,'Повторить материал','repeat50');
  if((!role||role==='soc')&&model.soc){const soc=model.soc,labCard=card(p,'Практикум SOC · проверенные учебные ответы');
   el(labCard,'p','Проверено '+soc.checkedLabs+' / '+soc.total+' базовых лабораторий. Перенос навыка: '+soc.transferCheckedLabs+' проверено, '+soc.transferPassedLabs+' без ошибок.');
   if(!soc.transferStateValid)note(labCard,'Результаты переноса недоступны или не распознаны; базовые проверки остаются отделены.');
   for(const l of soc.labs){const row=el(labCard,'article',null,'r50-next-item');link(row,l.title,l.route);el(row,'small',l.result?'Последняя базовая проверка: '+l.result.checked+'/'+l.result.total+' · '+new Date(l.result.checkedAt).toLocaleDateString('ru-RU'):'Базовая проверка не пройдена');if(l.transfer)el(row,'small','Сохранённая проверка переноса: '+l.transfer.checked+'/'+l.transfer.total+' · '+new Date(l.transfer.checkedAt).toLocaleDateString('ru-RU'));
    if(l.result?.missed>0||l.transfer?.missed>0){note(row,'Повтори связанные темы: это сигнал по лаборатории целиком, не ошибка в отдельном вопросе урока.');for(const id of l.lessons){const to=path(id);if(to)link(row,titleOf(id,ctx),to,'r50-tag')}}
   }
   link(labCard,'Открыть практикум','socskills51');
  }
 }
 function evidence(p,role,S,exam){
  const section=card(p,'Отдельные учебные доказательства');note(section,'Эти результаты показываются рядом, но не суммируются с покрытием уроков и не переводятся в вероятность трудоустройства.');
  const g=el(section,'div',null,'r50-evidence-grid');examCard(g,role,exam);interviewCard(g,S,role);shiftCard(g,S,role);portfolioCard(g,S,role);
  const practices=practiceEvidence(S,role);
  if(practices.length){const c=card(p,'Ранее сохранённая учебная практика');note(c,'Решённые сценарии и отметки в прежних разделах сохраняются отдельно. Это не зачёт новой смены или экзамена.');
   const list=el(c,'div',null,'r50-practice');for(const v of practices){const row=el(list,'div',null,'r50-practice-item');el(row,'strong',v.name+' · '+v.n+' / '+v.total);el(row,'small',v.kind);progress(row,v.n,v.total,v.name);link(row,'Открыть',v.to)}
  }
 }
 function render(ctx,id=''){
  const {A,S}=ctx;A.replaceChildren();const root=el(A,'div',null,'readiness50'),active=id==='sysadmin'?'sa':['soc','sa'].includes(id)?id:null,hero=el(root,'header',null,'r50-hero');
  el(hero,'small','KERNVIK · CAREER 5.0');el(hero,'h1','Готовность к профессии');el(hero,'p','Два учебных трека: SOC L1 и Junior SysAdmin. Смотри, какие навыки покрыты, что осталось повторить и какие самостоятельные проверки пройдены.');
  const caution=el(hero,'div',null,'r50-caution');el(caution,'strong','Учебный профиль, а не прогноз трудоустройства');el(caution,'p','Процент означает только покрытие связанных навыков курса. Собеседования, портфолио, экзамены и рабочие смены — отдельные учебные доказательства. Они не подтверждают коммерческий опыт или квалификацию.');
  const nav=line(hero,'r50-nav');nav.setAttribute('role','navigation');nav.setAttribute('aria-label','Треки подготовки');
  for(const [key,label] of [['','Обзор'],['soc',roles.soc.title],['sa',roles.sa.title]]){const a=link(nav,label,'readiness50'+(key?'/'+key:''),'btn'+((active||'')===key?' primary':''));if((active||'')===key)a.setAttribute('aria-current','page')}
  const map=mapData(ctx),exams={soc:examSummary(S,'soc'),sa:examSummary(S,'sa')},grid=el(root,'div',null,'r50-tracks');
  for(const role of Object.keys(roles))trackCard(grid,role,map?.profiles[role],exams[role],active===role);
  if(map){const info=el(root,'p','Один и тот же навык может относиться к обоим трекам. Внутри трека он учитывается один раз; проценты двух треков не складываются.','r50-note');info.classList.add('r50-overlap-note')}
  else {const fallback=card(root,'Нужна новая защищённая копия');note(fallback,'Карту навыков не удалось проверить. Уроки, прежние отметки и скачанные материалы остаются доступны.');link(fallback,'Без интернета','ready','btn primary')}
  actionsPanel(root,active);
  masteryEvidence(root,ctx,active);
  if(active){evidence(root,active,S,exams[active]);mapDetails(root,active,map?.profiles[active],ctx,map)}
  else {const next=card(root,'Выбери трек для подробного разбора');note(next,'В треке доступны области с пробелами, связанный урок, предложения для повторения и отдельные результаты практики.');const a=line(next);link(a,'SOC L1','readiness50/soc','btn primary');link(a,'Junior SysAdmin','readiness50/sa')}
 }
 return {init(m){media=m||{}},render,roleProfile,matchingLesson,examSummary,interviewSummary,shiftSummary,portfolioSummary,practiceEvidence}
})();
