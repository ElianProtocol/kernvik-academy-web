/* Portfolio50 shell: private projects from protected media, explicit local progress edits.
   No project text in the public shell, no external exports, no assessed credentials. */
(function(root){'use strict';
const REV=1,MAX_DRAFT=2400,MAX_TOTAL=MAX_DRAFT*10,PAYLOAD_LIMIT=1024*1024-32768;
const IDS=Array.from({length:10},(_,i)=>'pf50-'+String(i+1).padStart(2,'0')),CRITERIA=['c1','c2','c3','c4','c5'],ROLES=['soc','sa','both'];
const roleLabels={soc:'SOC L1',sa:'Junior SysAdmin',both:'Общие навыки ИБ / IT'};
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),own=(o,k)=>obj(o)&&Object.hasOwn(o,k);
const text=(x,max)=>typeof x==='string'&&x.trim().length>0&&x.length<=max;
const exact=(x,keys)=>obj(x)&&Object.keys(x).length===keys.length&&keys.every(k=>own(x,k));
const list=(x,n,fn)=>Array.isArray(x)&&x.length===n&&x.every(fn);
const unique=x=>new Set(x).size===x.length;
const lessonId=x=>typeof x==='string'&&(/^s(?:[0-9]|[1-9][0-9]|1[0-2][0-9])$/.test(x)||/^i(?:[1-9]|[12][0-9]|3[0-8])$/.test(x));
const lessonRoute=x=>lessonId(x)?(x[0]==='s'?'sysadmin/lesson-'+Number(x.slice(1)):'lesson/'+Number(x.slice(1))):null;
function valid(b){
 try{return exact(b,['revision','projects'])&&b.revision===REV&&list(b.projects,10,(p)=>exact(p,['id','role','title','minutes','level','goal','scenario','prereqs','stages','artifacts','criteria','template'])&&
   IDS.includes(p.id)&&ROLES.includes(p.role)&&text(p.title,180)&&Number.isSafeInteger(p.minutes)&&p.minutes>=15&&p.minutes<=240&&['Базовый','Средний'].includes(p.level)&&text(p.goal,700)&&text(p.scenario,2400)&&
   Array.isArray(p.prereqs)&&p.prereqs.length>=1&&p.prereqs.length<=5&&p.prereqs.every(v=>exact(v,['lesson','label'])&&lessonId(v.lesson)&&text(v.label,180))&&unique(p.prereqs.map(v=>v.lesson))&&
   list(p.stages,4,s=>exact(s,['title','task','artifact'])&&text(s.title,180)&&text(s.task,1000)&&text(s.artifact,240))&&Array.isArray(p.artifacts)&&p.artifacts.length>=2&&p.artifacts.length<=5&&p.artifacts.every(v=>text(v,240))&&
   list(p.criteria,5,c=>exact(c,['id','label'])&&CRITERIA.includes(c.id)&&text(c.label,500))&&p.criteria.every((c,i)=>c.id===CRITERIA[i])&&
   list(p.template,5,t=>exact(t,['heading','prompt'])&&text(t.heading,120)&&text(t.prompt,500)))&&
   b.projects.every((p,i)=>p.id===IDS[i])&&b.projects.filter(p=>p.role==='soc').length===4&&b.projects.filter(p=>p.role==='sa').length===4&&b.projects.filter(p=>p.role==='both').length===2
 }catch{return false}
}
// The gate passes an owner-only getter, bound to the identity that opened the
// protected document. Progress objects may be replaced during cloud sync;
// unsaved text must survive that replacement, but never a new gate session.
let bank=null,edits=new Map(),scope=null,owner=null,view=0;
function scopeOwner(){try{const id=scope?.();return typeof id==='string'&&id.length>0&&id.length<=128?id:null}catch{return null}}
function ownerOk(){
 const current=scopeOwner();
 if(owner!==null&&current===owner)return true;
 if(owner!==null||edits.size){edits.clear();owner=null;view++}
 return false
}
function init(media,ownerGetter){view++;edits.clear();scope=typeof ownerGetter==='function'?ownerGetter:null;owner=scopeOwner();bank=valid(media?.portfolio50)?media.portfolio50:null}
function stop(){view++}
function lookup(id){return bank?.projects.find(p=>p.id===id)||null}
const empty=()=>({draft:'',checks:[],done:false,updatedAt:0});
function copy(r){return r?{draft:r.draft,checks:r.checks.slice(),done:r.done,updatedAt:r.updatedAt}:empty()}
function equal(r,s){return r.draft===s.draft&&r.done===s.done&&r.updatedAt===s.updatedAt&&CRITERIA.every(c=>r.checks.includes(c)===s.checks.includes(c))}
function completeFields(draft,checks){return typeof draft==='string'&&draft.length<=MAX_DRAFT&&draft.trim().length>0&&Array.isArray(checks)&&checks.length===CRITERIA.length&&CRITERIA.every(c=>checks.includes(c))}
function validRecord(r){
 return exact(r,['draft','checks','done','updatedAt'])&&typeof r.draft==='string'&&r.draft.length<=MAX_DRAFT&&Array.isArray(r.checks)&&r.checks.length<=CRITERIA.length&&r.checks.every(c=>CRITERIA.includes(c))&&unique(r.checks)&&typeof r.done==='boolean'&&Number.isSafeInteger(r.updatedAt)&&r.updatedAt>=0&&(!r.done||completeFields(r.draft,r.checks))
}
function read(S){
 if(!obj(S)||S.meta!=null&&!obj(S.meta))return {ok:false,st:null};
 if(!own(S.meta,'portfolio50'))return {ok:true,st:null};
 const st=S.meta.portfolio50;
 if(!exact(st,['revision','projects'])||st.revision!==REV||!obj(st.projects)||Object.keys(st.projects).length>IDS.length)return {ok:false,st:null};
 let n=0;
 for(const [id,r] of Object.entries(st.projects)){if(!IDS.includes(id)||!validRecord(r))return {ok:false,st:null};n+=r.draft.length}
 return {ok:n<=MAX_TOTAL,st:n<=MAX_TOTAL?st:null}
}
function record(S,id){const v=read(S);return v.ok?copy(v.st?.projects[id]):null}
const score=()=>({total:0,started:0,completed:0});
function summary(S){
 const allowed=ownerOk(),state=allowed?read(S):{ok:false,st:null},all=score(),byRole=Object.fromEntries(ROLES.map(r=>[r,score()]));
 for(const p of allowed?bank?.projects||[]:[]){const d=state.ok?state.st?.projects[p.id]:null,started=!!(d&&(d.draft.trim()||d.checks.length)),done=!!(d?.done&&completeFields(d.draft,d.checks));
  for(const a of [all,byRole[p.role]]){a.total++;if(started)a.started++;if(done)a.completed++}}
 return {...all,byRole,available:allowed&&!!bank,stateValid:state.ok};
}
function utf8Size(value){
 const s=JSON.stringify(value);let n=0;
 if(typeof s!=='string')throw Error('Неверные данные.');
 // JSON.stringify escapes lone surrogates, while paired scalar values use 4 bytes.
 for(const c of s){const v=c.codePointAt(0);n+=v<=0x7f?1:v<=0x7ff?2:v<=0xffff?3:4}return n
}
function payloadSize(S,next){
 return utf8Size({...S,meta:{...(S.meta||{}),portfolio50:next}})
}
function commit(ctx,id,base,candidate){
 if(!ownerOk()||!lookup(id)||!validRecord(candidate)||!obj(ctx.S)||typeof ctx.save!=='function')return {ok:false,why:'Некорректная запись. Ничего не изменено.'};
 const S=ctx.S,state=read(S);
 if(!state.ok)return {ok:false,why:'Сохранённое портфолио имеет неизвестный формат. Ничего не изменено.'};
 const current=copy(state.st?.projects[id]);
 if(!equal(current,base))return {ok:false,why:'Сохранённая версия изменилась в другой вкладке или на другом устройстве. Текст в редакторе не потерян: скачай его и открой сохранённую версию.'};
 const next={revision:REV,projects:{...state.st?.projects,[id]:candidate}};
 if(Object.values(next.projects).reduce((n,r)=>n+r.draft.length,0)>MAX_TOTAL)return {ok:false,why:'Достигнут общий лимит объёма черновиков. Скачай текст; существующие записи не удалены.'};
 try{const before=utf8Size(S),after=payloadSize(S,next);if(after>PAYLOAD_LIMIT&&after>before)return {ok:false,why:'Прогресс близок к лимиту облачного хранилища. Новый текст не сохранён; скачай его локально. Прежние данные не удалены.'}}catch{return {ok:false,why:'Не удалось проверить размер прогресса. Текст остаётся в редакторе.'}}
 // A second tab may have persisted a newer whole-progress snapshot even
 // when the portfolio record itself is unchanged. Check before any mutation.
 try{if(root.KVProgress?.freshFor?.(S)===false)throw Error('stale')}catch{return {ok:false,why:'Другой экран изменил прогресс, черновик остаётся в памяти; скачай TXT или переоткрой проект после синхронизации.'}}
 const hadMeta=Object.hasOwn(S,'meta'),oldMeta=S.meta,had=own(S.meta,'portfolio50'),old=S.meta?.portfolio50;
 if(S.meta==null)S.meta={};S.meta.portfolio50=next;
 try{
  const result=ctx.save();
  if(result===false||root.KVProgress?.writable?.()===false)throw Error('storage');
  return {ok:true,r:copy(candidate)}
 }catch{
  // Preserve previous local in-memory progress and leave user-entered text in
  // the editor; do not make a second write that could overwrite external edits.
  if(S.meta?.portfolio50===next){
   if(oldMeta==null){if(hadMeta)S.meta=oldMeta;else delete S.meta}
   else if(had)S.meta.portfolio50=old;else delete S.meta.portfolio50
  }
  return {ok:false,why:'Сохранение на устройстве не подтверждено. Текст остаётся в редакторе: повтори сохранение или скачай локальный TXT перед закрытием вкладки.'}
 }
}
function exportText(id,draft){if(!IDS.includes(id)||typeof draft!=='string'||!draft.trim()||draft.length>MAX_DRAFT)return null;return 'KERNVIK Security Academy — учебный отчёт\nПроект: '+id+'\nУчебная работа; результаты самооценки не являются независимой аттестацией или коммерческим опытом.\n\n'+draft}
function download(id,draft){
 const value=exportText(id,draft);if(value===null)return false;
 let url,a;const u=root.URL||URL;
 try{url=u.createObjectURL(new Blob([value],{type:'text/plain;charset=utf-8'}));a=document.createElement('a');a.href=url;a.download='KERNVIK-'+id+'.txt';document.body.append(a);a.click();return true}
 catch{return false}
 finally{if(a)a.remove();if(url){const release=()=>{try{u.revokeObjectURL(url)}catch{}};if(typeof setTimeout==='function')setTimeout(release,1000);else release()}}
}
const el=(p,t,v,c)=>{const a=document.createElement(t);if(c)a.className=c;if(v!=null)a.textContent=String(v);p.append(a);return a};
const row=p=>el(p,'div',null,'pf50-actions'),panel=(p,title)=>{const a=el(p,'section',null,'card pf50-panel');if(title)el(a,'h2',title);return a};
const link=(p,t,to,primary=false)=>{const a=el(p,'a',t,'btn'+(primary?' primary':''));a.href='#'+to;return a};
const button=(p,t,f,primary=false)=>{const b=el(p,'button',t,primary?'primary':'ghost');b.type='button';b.onclick=f;return b};
const status=(p,t='')=>{const a=el(p,'p',t,'pf50-status');a.setAttribute('role','status');return a};
const meter=(p,n,max,title)=>{const e=el(p,'progress');e.max=max;e.value=n;e.setAttribute('aria-label',title);return e};
function bullets(p,values){const u=el(p,'ul');for(const v of values)el(u,'li',v);return u}
function pending(){return ownerOk()?edits:null}
function render(ctx,id=''){
 const A=ctx?.A,S=ctx?.S;if(!A)return;A.replaceChildren();const host=el(A,'div',null,'portfolio50'),token=++view;const active=()=>token===view&&ownerOk()&&(typeof A.contains!=='function'||A.contains(host));
 const heading=panel(host);el(heading,'small','KERNVIK / CAREER 5.0','pf50-kicker');el(heading,'h1','Учебное портфолио');
 el(heading,'p','Самостоятельные проекты в вымышленной среде или изолированной учебной лаборатории. Итоги — личная самооценка, не независимая аттестация, не сертификат и не коммерческий опыт.','muted');
 const nav=row(heading);if(id)link(nav,'Все проекты','portfolio50');link(nav,'Подготовка офлайн','ready');
 if(!ownerOk()){el(heading,'p','Сессия изменилась. Войди снова, чтобы открыть личное портфолио.','pf50-notice');return}
 if(!bank){el(heading,'p','Набор проектов пока не сохранён в твоей защищённой офлайн-копии. Обнови материалы при доступе к интернету. Прежний прогресс не меняется.','pf50-notice');return}
 if(!read(S).ok){el(heading,'p','Сохранённый формат портфолио неизвестен или превышает предел. Ничего не изменено. Сделай резервную копию всего прогресса в настройках и не удаляй записи.','pf50-notice');link(nav,'Настройки и резервная копия','settings');return}
 if(!id){overview(host,S);return}
 const p=lookup(id);if(!p){el(heading,'p','Проект не найден.');link(nav,'К списку проектов','portfolio50',true);return}
 project(host,ctx,p,active)
}
function overview(host,S){
 const s=summary(S),m=panel(host,'Твои самостоятельные работы');
 const grid=el(m,'div',null,'pf50-metrics');
 for(const [n,t] of [[s.total,'Проектов'],[s.started,'Начато по сохранённым данным'],[s.completed,'Самопроверка завершена']]){const v=el(grid,'div',null,'pf50-metric');el(v,'strong',n);el(v,'small',t)}
 meter(m,s.completed,s.total,'Завершённые самооценки');
 const n=pending()?.size||0;if(n)el(m,'p','Несохранённые редакторы: '+n+'. Текст хранится только в памяти этой вкладки; открой проект и сохрани или скачай его перед закрытием.','pf50-notice');
 el(m,'p','Отметки говорят лишь о том, что ты сам выполнил критерии. Внешние артефакты храни у себя, не прикладывай реальные журналы, персональные данные, пароли или ключи.','muted');
 for(const role of ROLES){const sec=panel(host,roleLabels[role]),cards=el(sec,'div',null,'pf50-grid');for(const p of bank.projects.filter(x=>x.role===role)){
  const r=record(S,p.id),card=el(cards,'article',null,'pf50-project');el(card,'small',p.level+' · '+p.minutes+' мин (ориентир)','pf50-kicker');el(card,'h3',p.title);el(card,'p',p.goal);
  const started=!!(r.draft.trim()||r.checks.length),dirty=pending()?.has(p.id);el(card,'strong',r.done?'Самопроверка завершена':started?'В работе':'Не начато','pf50-state');if(dirty)el(card,'small','Есть несохранённый текст / отметки','pf50-notice');
  meter(card,r.checks.length,5,'Отмеченные критерии');el(card,'small',r.checks.length+' из 5 критериев сохранены');link(row(card),started||dirty?'Открыть черновик':'Открыть проект','portfolio50/'+p.id,true)
 }}
}
function project(host,ctx,p,active){
 const S=ctx.S,stored=record(S,p.id),local=pending()?.get(p.id),base=local?copy(local.base):stored;
 let baseline=base,work={draft:local?local.draft:base.draft,checks:local?local.checks.slice():base.checks.slice()},dirty=false;
 const head=panel(host,p.title);el(head,'small',roleLabels[p.role]+' · '+p.level+' · '+p.minutes+' мин (ориентир)','pf50-kicker');
 el(head,'h3','Цель');el(head,'p',p.goal);el(head,'h3','Учебная ситуация');el(head,'p',p.scenario,'pf50-scenario');
 el(head,'p','Не используй настоящие рабочие системы, внешние сети, реальные аккаунты или журналы. Можно выполнять на бумаге, в локальном симуляторе либо в собственном изолированном стенде. Укажи способ в отчёте.','pf50-notice');
 const prep=panel(host,'Предпосылки — повторение');el(prep,'p','Темы для подготовки, не обязательный барьер. Нажатие на ссылку не завершает проект автоматически.','muted');
 const pre=el(prep,'ul',null,'pf50-pre');for(const d of p.prereqs)link(el(pre,'li'),d.label,lessonRoute(d.lesson));
 const steps=panel(host,'Этапы самостоятельной работы');for(const [i,s] of p.stages.entries()){const b=el(steps,'article',null,'pf50-step');el(b,'h3',(i+1)+'. '+s.title);el(b,'p',s.task);el(b,'small','Артефакт: '+s.artifact)}
 const artifacts=panel(host,'Ожидаемые артефакты');bullets(artifacts,p.artifacts);el(artifacts,'p','Файлы, диаграммы и таблицы создай самостоятельно вне академии. Здесь сохраняется только короткий текстовый черновик отчёта.','muted');
 const report=panel(host,'Черновик учебного отчёта');el(report,'p','Черновик и отметки сохраняются в твоём личном учебном прогрессе только кнопкой «Сохранить». При наличии сети они синхронизируются существующим механизмом. Не вставляй реальные данные работодателя, персональные данные, токены, пароли, закрытые журналы или ключи.','pf50-notice');
 const template=el(report,'details',null,'pf50-template');el(template,'summary','Шаблон отчёта (подсказки, не готовое решение)');for(const t of p.template){el(template,'h3',t.heading);el(template,'p',t.prompt)}
 const label=el(report,'label','Твой текст (не более '+MAX_DRAFT+' знаков)','pf50-label'),editor=el(label,'textarea');editor.maxLength=MAX_DRAFT;editor.rows=12;editor.placeholder='Опиши собственные наблюдения, факты, гипотезы и результаты. Только учебные данные.';editor.value=work.draft;
 const textCount=el(report,'small','','muted');el(report,'p','Несохранённый текст остаётся в памяти этой вкладки при переходе между разделами, но не переживёт её закрытие или перезагрузку. Сохрани или скачай его перед уходом.','muted');
 const actions=row(report),insert=button(actions,'Добавить заголовки шаблона',()=>{
  if(!active()||editor.value.trim())return;editor.value=p.template.map(t=>t.heading+':\n').join('\n');change();editor.focus()
 });
 const saveBtn=button(actions,'Сохранить черновик и критерии',save,true);
 const exp=button(actions,'Скачать текущий текст TXT',()=>{if(!active())return;if(download(p.id,editor.value))msg.textContent='Локальный TXT подготовлен. Ничего не отправлено. Проверь файл и убери возможные личные сведения перед тем, как делиться им.';else msg.textContent='Не удалось создать файл. Убедись, что текст непустой и укладывается в лимит.'});
 const restore=button(actions,'Взять сохранённую версию',()=>{
  if(!active())return;const current=record(S,p.id);if(!current)return;
  if((dirty||!equal(current,baseline))&&typeof root.confirm==='function'&&!root.confirm('Заменить текущий текст сохранённой версией? Несохранённые изменения в редакторе будут отброшены.'))return;
  baseline=current;work={draft:current.draft,checks:current.checks.slice()};editor.value=work.draft;for(const [j,c] of boxes.entries())c.checked=work.checks.includes(CRITERIA[j]);
  pending()?.delete(p.id);change();msg.textContent='Загружена сохранённая версия. Прогресс не изменён.'
 });
 const self=panel(host,'Критерии самопроверки');el(self,'p','Отмечай только то, что действительно выполнил. Отметки не проверяются наставником и не подтверждают профессиональную квалификацию.','muted');
 const boxes=p.criteria.map((item)=>{const c=el(self,'label',null,'pf50-check'),b=el(c,'input');b.type='checkbox';b.checked=work.checks.includes(item.id);el(c,'span',item.label);b.onchange=change;return b});
 const reportMsg=status(report);const result=panel(host,'Завершение по собственной оценке'),marker=el(result,'strong'),resultMsg=el(result,'p','','pf50-status'),msg={set textContent(v){reportMsg.textContent=v;resultMsg.textContent=v}},toolbar=row(result);
 const saveAgain=button(toolbar,'Сохранить черновик и критерии',save,true),finish=button(toolbar,'Самостоятельно отметить выполненным',()=>finishMark(true),true),reopen=button(toolbar,'Снять отметку выполнения',()=>finishMark(false)),progress=meter(result,work.checks.length,5,'Критерии в редакторе'),scoreText=el(result,'small');
 el(result,'p','Отметка выполнения доступна после подтверждённого сохранения непустого черновика и всех пяти критериев. Любое сохранённое изменение текста или критериев сбрасывает самоотметку; прежний отчёт не удаляется автоматически.','muted');
 function collect(){work={draft:editor.value,checks:CRITERIA.filter((_,i)=>boxes[i].checked)}}
 function refresh(){
  const current=record(S,p.id),stale=!current||!equal(current,baseline);
  dirty=work.draft!==baseline.draft||work.checks.join('|')!==CRITERIA.filter(c=>baseline.checks.includes(c)).join('|');
  if(dirty||stale&&local)pending()?.set(p.id,{base:copy(baseline),draft:work.draft,checks:work.checks.slice()});else pending()?.delete(p.id);
  const tooLong=work.draft.length>MAX_DRAFT,eligible=completeFields(work.draft,work.checks);
  textCount.textContent=work.draft.length+' / '+MAX_DRAFT+' знаков'+(tooLong?' — превышен лимит':'');
  saveBtn.disabled=saveAgain.disabled=!dirty||stale||tooLong;insert.disabled=!!work.draft.trim();exp.disabled=!work.draft.trim()||tooLong;restore.disabled=!dirty&&!stale;
  finish.disabled=dirty||stale||!eligible||baseline.done;reopen.disabled=dirty||stale||!baseline.done;
  progress.value=work.checks.length;scoreText.textContent=work.checks.length+' из 5 критериев в редакторе · '+baseline.checks.length+' сохранено';
  marker.textContent=baseline.done?(dirty?'Самоотметка сохранена; при сохранении правок будет снята':'Самопроверка завершена (личная оценка)'):'Самопроверка ещё не завершена';
  return {stale,tooLong}
 }
 function change(){if(!active())return;collect();const verdict=refresh();msg.textContent=verdict.stale?'Сохранённые данные изменились. Скачай текущий текст и открой сохранённую версию.':verdict.tooLong?'Превышен лимит. Сократи текст; он не был обрезан.':dirty?'Есть несохранённые изменения. Нажми «Сохранить» перед закрытием вкладки.':'Нет несохранённых изменений.'}
 function save(){
  if(!active())return;collect();const v=refresh();if(!dirty||v.stale||v.tooLong){change();return}
  if(baseline.draft.trim()&&!work.draft.trim()&&typeof root.confirm==='function'&&!root.confirm('Сохранить пустой текст вместо прежнего черновика?'))return;
  const r=commit(ctx,p.id,baseline,{draft:work.draft,checks:work.checks.slice(),done:false,updatedAt:Date.now()});
  if(!r.ok){msg.textContent=r.why;return}
  baseline=r.r;pending()?.delete(p.id);refresh();msg.textContent='Сохранено на устройстве. При наличии сети прогресс синхронизируется штатным механизмом.'
 }
 function finishMark(done){
  if(!active())return;collect();const v=refresh();if(dirty||v.stale||v.tooLong||done&&!completeFields(baseline.draft,baseline.checks))return;
  if(baseline.done===done)return;
  const r=commit(ctx,p.id,baseline,{draft:baseline.draft,checks:baseline.checks.slice(),done,updatedAt:Date.now()});
  if(!r.ok){msg.textContent=r.why;return}
  baseline=r.r;refresh();msg.textContent=done?'Самостоятельная отметка сохранена. Это личная учебная оценка, не аттестация.':'Отметка снята; черновик и критерии сохранены.'
 }
 editor.oninput=change;change()
}
root.KVPortfolio50={valid,init,stop,render,summary,exportText};
})(window);

