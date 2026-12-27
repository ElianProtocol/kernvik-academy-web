/* Fictional connected infrastructure simulator; private scenarios are supplied by the encrypted course bundle. */
(function(root){'use strict';
const REV=1, own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),
 copy=x=>JSON.parse(JSON.stringify(x)), id=x=>typeof x==='string'&&/^[a-z][a-zA-Z0-9-]{0,60}$/.test(x),str=x=>typeof x==='string'&&!!x.trim()&&x.length<=4000,
 unique=xs=>new Set(xs).size===xs.length, refs=(xs,known)=>Array.isArray(xs)&&unique(xs)&&xs.every(x=>known.has(x));
function valid(d){
 if(!obj(d)||d.revision!==REV||!str(d.name)||!str(d.intro)||!obj(d.flags)||!obj(d.initial)||!Array.isArray(d.nodes)||!Array.isArray(d.tickets))return false;
 const flags=Object.keys(d.flags),fk=new Set(flags);
 if(flags.length<10||flags.length>64||!flags.every(k=>id(k)&&str(d.flags[k])&&typeof d.initial[k]==='boolean')||Object.keys(d.initial).length!==flags.length)return false;
 const nodes=new Set();
 if(d.nodes.length<8||d.nodes.length>40)return false;
 for(const n of d.nodes){
  if(!obj(n)||!id(n.id)||nodes.has(n.id)||!str(n.name)||!str(n.platform)||!str(n.description)||!refs(n.requires,nodes)||!refs(n.checks,fk))return false;
  nodes.add(n.id);
 }
 const tickets=new Set();
 if(d.tickets.length<8||d.tickets.length>40)return false;
 for(const t of d.tickets){
  if(!obj(t)||!id(t.id)||tickets.has(t.id)||!str(t.title)||!str(t.role)||!str(t.request)||!str(t.success)||!['P1','P2','P3'].includes(t.priority)||!refs(t.nodes,nodes)||!t.nodes.length||!refs(t.requires,tickets)||!refs(t.checks,fk)||!t.checks.length||!Array.isArray(t.evidence)||t.evidence.length<2||t.evidence.length>8||!Array.isArray(t.actions)||t.actions.length<2||t.actions.length>8)return false;
  const ev=new Set(),acts=new Set();
  for(const e of t.evidence){if(!obj(e)||!id(e.id)||ev.has(e.id)||!str(e.label)||!str(e.result)||!str(e.explain))return false;ev.add(e.id)}
  for(const a of t.actions){
   if(!obj(a)||!id(a.id)||acts.has(a.id)||!str(a.label)||!str(a.feedback)||!obj(a.changes)||!Object.keys(a.changes).length||!Object.entries(a.changes).every(([k,v])=>fk.has(k)&&typeof v==='boolean')||(a.requires!==undefined&&!refs(a.requires,fk))||(a.requiresEvidence!==undefined&&typeof a.requiresEvidence!=='boolean'))return false;
   acts.add(a.id);
  }
  tickets.add(t.id);
 }
 return true;
}
function initial(d){return {revision:REV,values:copy(d.initial),evidence:{},verified:{},everVerified:{},journal:[],undo:null,checkpoint:null}}
function validValues(d,v){return obj(v)&&Object.keys(v).length===Object.keys(d.flags).length&&Object.keys(d.flags).every(k=>typeof v[k]==='boolean')}
function validMap(d,v){return obj(v)&&Object.entries(v).every(([k,x])=>d.tickets.some(t=>t.id===k)&&x===true)}
function validEvidence(d,v){return obj(v)&&Object.entries(v).every(([k,x])=>{const t=d.tickets.find(t=>t.id===k);return t&&obj(x)&&Object.entries(x).every(([e,y])=>t.evidence.some(a=>a.id===e)&&y===true)})}
function stateValid(d,s){
 if(!obj(s)||s.revision!==REV||!validValues(d,s.values)||!validMap(d,s.verified)||!validMap(d,s.everVerified)||!validEvidence(d,s.evidence)||!Array.isArray(s.journal)||s.journal.length>240)return false;
 if(s.undo!==null&&(!obj(s.undo)||!validValues(d,s.undo.values)||!str(s.undo.label)))return false;
 if(s.checkpoint!==null&&(!obj(s.checkpoint)||!validValues(d,s.checkpoint.values)||!validMap(d,s.checkpoint.verified)||!validEvidence(d,s.checkpoint.evidence)||!Number.isFinite(s.checkpoint.time)))return false;
 return s.journal.every(e=>obj(e)&&Number.isFinite(e.time)&&str(e.kind)&&str(e.message));
}
function health(d,s){
 const result=Object.create(null);
 for(const n of d.nodes){
  const missing=n.checks.filter(f=>s.values[f]!==true),blocked=n.requires.filter(x=>result[x]?.status!=='healthy');
  result[n.id]={status:missing.length?'fault':blocked.length?'blocked':'healthy',missing,blocked};
 }
 return result;
}
function status(d,s){
 const nodes=health(d,s),tickets=Object.create(null);
 for(const t of d.tickets){
  const blocked=t.requires.filter(x=>tickets[x]?.status!=='verified'),
    missing=t.checks.filter(f=>s.values[f]!==true),failedNodes=t.nodes.filter(n=>nodes[n]?.status!=='healthy'),
    read=t.evidence.filter(e=>s.evidence[t.id]?.[e.id]===true).length;
  tickets[t.id]={status:blocked.length?'locked':s.verified[t.id]&&!missing.length&&!failedNodes.length?'verified':'open',blocked,missing,failedNodes,read,total:t.evidence.length,regression:!!s.everVerified[t.id]&&(!s.verified[t.id]||missing.length>0||failedNodes.length>0||blocked.length>0)};
 }
 return {nodes,tickets,healthy:Object.values(nodes).filter(n=>n.status==='healthy').length,verified:Object.values(tickets).filter(t=>t.status==='verified').length};
}
// A structured snapshot of existing simulator state, not a new grade or an
// assertion that an operator performed a real change. No free text is stored.
function ticketEvidence(d,s){
 if(!valid(d)||!stateValid(d,s))return null;
 const view=status(d,s),out=Object.create(null);
 for(const t of d.tickets){
  const v=view.tickets[t.id],ever=s.everVerified[t.id]===true,blocked=t.requires.filter(k=>out[k]?.currentVerified!==true);
  const currentVerified=v.status==='verified'&&ever&&v.read===v.total&&!blocked.length;
  out[t.id]={read:v.read,total:v.total,everVerified:ever,currentVerified,blocked,reachable:blocked.length===0};
 }
 return out;
}
function ticketResult(d,s,ticketId){
 if(!valid(d)||!stateValid(d,s))return null;
 const t=d.tickets.find(x=>x.id===ticketId);if(!t)return null;
 const st=status(d,s).tickets[t.id],ev=ticketEvidence(d,s)[t.id];
 return {id:t.id,status:ev.currentVerified?'verified':ev.reachable?'open':'locked',everVerified:ev.everVerified,currentVerified:ev.currentVerified,
  symptom:t.request,observed:t.evidence.map(e=>({id:e.id,label:e.label,collected:s.evidence[t.id]?.[e.id]===true})),
  components:t.checks.map(f=>({id:f,label:d.flags[f],currentlyHealthy:s.values[f]===true})),
  missing:st.missing.map(f=>d.flags[f]),blocked:ev.blocked.map(k=>d.tickets.find(x=>x.id===k).title),
  failedNodes:st.failedNodes.map(k=>d.nodes.find(x=>x.id===k).name),rollbackAvailable:!!s.undo||!!s.checkpoint};
}
function workResultText(snapshot,draft){
 if(!snapshot||!obj(draft)||!['symptom','observed','changed','postcheck','rollback'].every(k=>typeof draft[k]==='string'&&draft[k].trim().length>0&&draft[k].length<=1200))return null;
 const s=snapshot;
 return ['Учебная заявка · '+s.id,'Результат тренажёра: '+(s.currentVerified?'Проверено в текущей модели':s.everVerified?'Ранее проверялось; требуется повторная проверка':'Не проверено'),'Собранные подтверждения: '+s.observed.filter(e=>e.collected).length+'/'+s.observed.length,'Проверки: '+(s.observed.filter(e=>e.collected).map(e=>e.label).join('; ')||'нет'),
 'Состояние компонентов: '+s.components.map(c=>c.label+' — '+(c.currentlyHealthy?'готов':'не готов')).join('; '),
 'Ожидающие зависимости: '+(s.blocked.join('; ')||'нет'),'Неисправные узлы: '+(s.failedNodes.join('; ')||'нет'),
 '--- Самостоятельный отчёт (текст не проверен автоматически) ---',
 'Симптом и влияние: '+draft.symptom.trim(),'Наблюдавшаяся проверка: '+draft.observed.trim(),'Что изменено и почему: '+draft.changed.trim(),'Результат после изменения: '+draft.postcheck.trim(),'Откат или оставшийся риск: '+draft.rollback.trim()].join('\n');
}
function log(s,kind,message){s.journal.push({time:Date.now(),kind,message});if(s.journal.length>240)s.journal=s.journal.slice(-240)}
function invalidated(d,s){
 const view=status(d,s),lost=[];
 for(const t of d.tickets)if(s.verified[t.id]&&view.tickets[t.id].status!=='verified'){delete s.verified[t.id];lost.push(t.title)}
 if(lost.length)log(s,'regression','Требуется повторная проверка: '+lost.join('; '));
 return lost;
}
const fail=(s,message)=>({state:s,changed:false,ok:false,message});
function transition(d,s,ticketId,kind,choice){
 if(!valid(d)||!stateValid(d,s))return fail(s,'Сохранённая модель несовместима. Она не изменена.');
 const t=d.tickets.find(x=>x.id===ticketId);if(!t)return fail(s,'Заявка не найдена.');
 const current=status(d,s).tickets[t.id];
 if(current.status==='locked')return fail(s,'Сначала закрой зависимые заявки или восстанови их контрольные проверки.');
 if(kind==='evidence'){
  const e=t.evidence.find(x=>x.id===choice);if(!e)return fail(s,'Проверка не найдена.');
  if(s.evidence[t.id]?.[e.id])return {state:s,changed:false,ok:true,message:e.result};
  const next=copy(s);(next.evidence[t.id]??={})[e.id]=true;log(next,'evidence',t.title+' · '+e.label);
  return {state:next,changed:true,ok:true,message:e.result};
 }
 if(kind==='action'){
  const a=t.actions.find(x=>x.id===choice);if(!a)return fail(s,'Действие не найдено.');
  if(a.requiresEvidence&&current.read<current.total)return fail(s,'Сначала собери все подтверждения этой заявки.');
  const missing=(a.requires||[]).filter(f=>!s.values[f]);if(missing.length)return fail(s,'Сначала выполни условия: '+missing.map(f=>d.flags[f]).join(', ')+'.');
  const next=copy(s);next.undo={values:copy(s.values),label:t.title+' · '+a.label};Object.assign(next.values,a.changes);
  log(next,'action',t.title+' · '+a.label+' → '+a.feedback);
  const lost=invalidated(d,next);
  const after=status(d,next);
  return {state:next,changed:true,ok:true,message:a.feedback+(lost.length?' Повторно проверь: '+lost.join('; ')+'.':'')+' Здоровых узлов: '+after.healthy+' из '+d.nodes.length+'.'};
 }
 if(kind==='verify'){
  const next=copy(s),view=status(d,next).tickets[t.id];
  if(view.read<view.total)return fail(s,'Собери подтверждения: '+view.read+' из '+view.total+'.');
  if(view.missing.length||view.failedNodes.length){
   const parts=[...view.missing.map(f=>d.flags[f]),...view.failedNodes.map(n=>d.nodes.find(x=>x.id===n).name)];
   log(next,'verification-failed',t.title+' · Не пройдена проверка: '+parts.join(', '));
   return {state:next,changed:true,ok:false,message:'Проверка не пройдена: '+parts.join(', ')+'.'};
  }
  next.verified[t.id]=true;next.everVerified[t.id]=true;log(next,'verified',t.title+' · '+t.success);
  return {state:next,changed:true,ok:true,message:t.success};
 }
 return fail(s,'Неизвестная операция.');
}
function undo(d,s){
 if(!stateValid(d,s)||!s.undo)return fail(s,'Нет изменения для отмены.');
 const next=copy(s),label=next.undo.label;next.values=copy(next.undo.values);next.undo=null;
 log(next,'undo','Отменено изменение: '+label);invalidated(d,next);
 return {state:next,changed:true,ok:true,message:'Последнее изменение отменено. Подтверждения и история остались; повторно проверь затронутые заявки.'};
}
function checkpoint(d,s){
 if(!stateValid(d,s))return fail(s,'Модель несовместима.');
 const next=copy(s);next.checkpoint={time:Date.now(),values:copy(s.values),evidence:copy(s.evidence),verified:copy(s.verified)};
 log(next,'checkpoint','Создана контрольная точка учебной инфраструктуры.');
 return {state:next,changed:true,ok:true,message:'Контрольная точка сохранена.'};
}
function restore(d,s){
 if(!stateValid(d,s)||!s.checkpoint)return fail(s,'Нет контрольной точки.');
 const next=copy(s);next.values=copy(s.checkpoint.values);next.evidence=copy(s.checkpoint.evidence);next.verified=copy(s.checkpoint.verified);next.undo=null;
 // Preserve historical achievement and log while restoring only simulator settings/evidence.
 invalidated(d,next);log(next,'restore','Восстановлена контрольная точка учебной модели.');
 return {state:next,changed:true,ok:true,message:'Учебный стенд восстановлен. Остальной курс, история и ранее полученные достижения не изменены.'};
}
let data=null,viewToken=0;
function init(media){viewToken++;data=valid(media?.infrastructure49)?media.infrastructure49:null;return !!data}
function el(p,t,v,c){const e=document.createElement(t);if(c)e.className=c;if(v!==undefined&&v!==null)e.textContent=String(v);p.append(e);return e}
function box(p,title){const b=el(p,'section',null,'infra49-box');if(title)el(b,'h2',title);return b}
function btn(p,label,fn,c=''){const b=el(p,'button',label,c);b.type='button';b.onclick=fn;return b}
function link(p,label,to,c=''){const a=el(p,'a',label,c);a.href='#infra49'+(to?'/'+to:'');return a}
function commit(ctx,d,s,result){
 if(!result.changed)return result;
 const S=ctx.S,previousMeta=S.meta,hadMeta=Object.hasOwn(S,'meta');
 let nextMeta;
 try{
  const current=previousMeta?.company49===undefined?initial(d):previousMeta.company49;
  if(root.KVProgress?.writable?.()!==true||root.KVProgress?.freshFor?.(S)!==true||JSON.stringify(current)!==JSON.stringify(s)||!stateValid(d,result.state))throw Error('stale');
  // Replace only this namespace with a detached model. A failed
  // acknowledgement must not leave new ticket grades in the live object.
  nextMeta={...(previousMeta||{}),company49:copy(result.state)};
  S.meta=nextMeta;
  if(ctx.save()!==true||root.KVProgress?.writable?.()!==true||root.KVProgress?.freshFor?.(S)!==true)throw Error('storage');
  return result;
 }catch{
  if(nextMeta&&S.meta===nextMeta){if(hadMeta)S.meta=previousMeta;else delete S.meta}
  return fail(s,'Сохранение изменения не подтверждено. Проверь актуальный прогресс после обновления страницы, перед повтором действия.');
 }
}
const nodeLabels={healthy:'Работает',fault:'Нужна проверка',blocked:'Зависимость не работает'};
const ticketLabels={open:'В работе',locked:'Ожидает зависимости',verified:'Проверено'};
const journalLabels={evidence:'Проверка',action:'Действие',regression:'Регресс',verified:'Подтверждено','verification-failed':'Не пройдено',undo:'Отмена',checkpoint:'Контрольная точка',restore:'Восстановление'};
function render(ctx,route='',notice=null){
 const {A,S}=ctx;
 if(!A||!S||typeof ctx.save!=='function')return;
 const viewEpoch=++viewToken,bank=data;
 A.replaceChildren();
 const host=el(A,'div',null,'infra49'),live=()=>viewEpoch===viewToken&&bank===data&&host.isConnected!==false;
 el(host,'div','Офлайн-практикум · виртуальная организация','eyebrow');el(host,'h1','Связанная инфраструктура');
 if(!data){const b=box(host,'Пакет практикума не найден');el(b,'p','Обнови защищённую офлайн-копию в разделе «Без интернета». Текущий прогресс и другие стенды не изменены.');const a=el(b,'a','Без интернета','btn');a.href='#ready';return;}
 const d=data,stored=S.meta?.company49,source=stored===undefined?initial(d):stored,s=stateValid(d,source)?copy(source):source;
 if(!stateValid(d,s)){const b=box(host,'Сохранённая модель требует проверки');el(b,'p','Версия состояния несовместима. Ничего не сброшено. Экспортируй прогресс и обнови приложение.');const a=el(b,'a','Настройки и экспорт','btn');a.href='#settings';return;}
 const view=status(d,s),nav=el(host,'nav',null,'infra49-nav');nav.setAttribute('aria-label','Разделы виртуальной инфраструктуры');
 for(const [to,label] of [['','Обзор'],['topology','Схема связей'],['tickets','Заявки'],['journal','Журнал'],['checkpoint','Контрольная точка']]){
  const active=route===to||(to==='tickets'&&route.startsWith('ticket-'));const a=link(nav,label,to,'infra49-nav-link'+(active?' active':''));if(active)a.setAttribute('aria-current','page');
 }
 const statusBar=el(host,'div',null,'infra49-metrics');
 for(const [n,label] of [[view.healthy+' / '+d.nodes.length,'Узлы работают'],[view.verified+' / '+d.tickets.length,'Заявки проверены'],[Object.keys(s.everVerified).length,'Проверены за всё время']]){const card=el(statusBar,'div',null,'infra49-metric');el(card,'strong',n);el(card,'span',label)}
 const message=el(host,'p',notice?.message||'', 'infra49-notice'+(notice&&!notice.ok?' warn':''));message.setAttribute('role','status');message.hidden=!notice;
 function apply(result,nextRoute=route,section=''){
  if(!live())return;
  const out={...commit(ctx,d,s,result),section};const y=typeof root.scrollY==='number'?root.scrollY:0;render(ctx,nextRoute,out);if(typeof root.scrollTo==='function')root.scrollTo(0,y);
 }
 function nodeCard(parent,n){
  const st=view.nodes[n.id],card=el(parent,'article',null,'infra49-node '+st.status);
  el(card,'small',n.platform);el(card,'h3',n.name);el(card,'span',nodeLabels[st.status],'infra49-badge '+st.status);el(card,'p',n.description);
  if(n.requires.length){el(card,'small','Зависит от');const deps=el(card,'div',null,'infra49-deps');for(const dep of n.requires)el(deps,'span','← '+d.nodes.find(x=>x.id===dep).name,'infra49-chip '+view.nodes[dep].status)}
  if(st.missing.length)el(card,'p','Не выполнено: '+st.missing.map(f=>d.flags[f]).join(', '),'infra49-fault-text');
  if(st.blocked.length)el(card,'p','Влияние: '+st.blocked.map(dep=>d.nodes.find(x=>x.id===dep).name).join(', '),'infra49-fault-text');
  return card;
 }
 function ticketCard(parent,t){
  const st=view.tickets[t.id],card=el(parent,'article',null,'infra49-ticket '+st.status);
  el(card,'small',t.priority+' · '+t.role);el(card,'h3',t.title);el(card,'span',st.regression?'Повторная проверка':ticketLabels[st.status],'infra49-badge '+(st.regression?'fault':st.status));el(card,'p',t.request);
  el(card,'small','Подтверждения: '+st.read+' / '+st.total);
  if(st.blocked.length)el(card,'p','Ожидает: '+st.blocked.map(x=>d.tickets.find(y=>y.id===x).title).join('; '),'infra49-fault-text');
  link(card,st.status==='locked'?'Посмотреть зависимости':'Открыть заявку','ticket-'+t.id,'infra49-link');
 }
 if(route==='topology'){
  const b=box(host,'Топология и состояние');el(b,'p','Стрелка ← показывает зависимость. Красный узел имеет собственную неисправность; оранжевый заблокирован другой службой. Исправление одной настройки меняет состояние всех потребителей.');
  const grid=el(b,'div',null,'infra49-grid');for(const n of d.nodes)nodeCard(grid,n);
  const flags=box(host,'Конфигурация модели');const table=el(flags,'div',null,'infra49-flags');for(const [key,name] of Object.entries(d.flags)){const row=el(table,'div',null,'infra49-flag');el(row,'span',name);el(row,'strong',s.values[key]?'Исправно':'Не готово',s.values[key]?'good':'warn')}
  return;
 }
 if(route==='tickets'){
  const b=box(host,'Очередь заявок');el(b,'p','Закрывай заявки только после сбора подтверждений и контрольной проверки. Зависимые заявки откроются автоматически; регресс потребует повторной проверки.');
  const grid=el(b,'div',null,'infra49-grid');for(const t of d.tickets)ticketCard(grid,t);return;
 }
 if(route.startsWith('ticket-')){
  const t=d.tickets.find(x=>x.id===route.slice(7));if(!t){const b=box(host,'Заявка не найдена');link(b,'К очереди','tickets','infra49-link');return}
  const st=view.tickets[t.id],head=box(host,t.title);el(head,'small',t.role+' · '+t.priority);el(head,'p',t.request);link(head,'← Все заявки','tickets','infra49-link');
  if(st.status==='locked'){el(head,'p','Сначала проверь зависимые заявки.','infra49-fault-text');for(const dep of st.blocked)link(head,d.tickets.find(x=>x.id===dep).title,'ticket-'+dep,'infra49-link');return}
  const nodes=el(head,'div',null,'infra49-grid');for(const n of t.nodes)nodeCard(nodes,d.nodes.find(x=>x.id===n));
  const evidence=box(host,'1 · Подтверждения');if(notice?.section==='evidence')evidence.append(message);el(evidence,'p','Сначала собирай факты. Результаты проверок сохраняются на устройстве.');
  for(const e of t.evidence){const found=!!s.evidence[t.id]?.[e.id],item=el(evidence,'article',null,'infra49-step');const b=btn(item,(found?'✓ ':'')+e.label,()=>apply(transition(d,s,t.id,'evidence',e.id),route,'evidence'),'infra49-step-button');if(found){b.disabled=true;el(item,'strong',e.result);el(item,'p',e.explain)}}
  const actions=box(host,'2 · Решения');if(notice?.section==='action')actions.append(message);el(actions,'p','Выбирай изменение модели. Ошибочные решения могут нарушить другие службы. Изменения обратимы.');
  for(const a of t.actions){const item=el(actions,'article',null,'infra49-step');const unavailable=(a.requires||[]).some(f=>!s.values[f])||(a.requiresEvidence&&st.read<st.total);const b=btn(item,a.label,()=>apply(transition(d,s,t.id,'action',a.id),route,'action'),'infra49-step-button');b.disabled=!!unavailable;if(unavailable)el(item,'small',a.requiresEvidence&&st.read<st.total?'Собери все подтверждения.':'Сначала: '+a.requires.filter(f=>!s.values[f]).map(f=>d.flags[f]).join(', '))}
  if(s.undo)btn(actions,'Отменить последнее изменение',()=>{if(confirm('Отменить последнее изменение только в учебной модели?'))apply(undo(d,s))},'infra49-secondary');
  const verify=box(host,'3 · Контрольный результат');if(notice?.section==='verify')verify.append(message);el(verify,'p','Условия: '+t.checks.map(f=>d.flags[f]).join(' · '));el(verify,'p','Проверяем узлы, зависимости и собранные подтверждения.');
  btn(verify,st.status==='verified'?'Повторить контрольную проверку':'Проверить и закрыть заявку',()=>apply(transition(d,s,t.id,'verify'),route,'verify'),'primary');
  if(st.status==='verified'){el(verify,'p',t.success,'infra49-good-text');const next=d.tickets.find(x=>view.tickets[x.id].status==='open');if(next)link(verify,'Следующая доступная заявка →','ticket-'+next.id,'infra49-link')}
  const snapshot=ticketResult(d,s,t.id),report=box(host,'4 · Рабочий результат · учебная заявка');
  if(snapshot){
   el(report,'p','Модель проверяет только собранные подтверждения и текущее состояние. Заполни краткую передачу смены сам; она не влияет на зачёт и не сохраняется в прогрессе.');
   el(report,'strong',snapshot.currentVerified?'✓ Текущая проверка подтверждена':snapshot.everVerified?'Ранее подтверждено; сейчас требует повторной проверки':'Текущая проверка не подтверждена');
   const observed=el(report,'ul');for(const e of snapshot.observed)el(observed,'li',(e.collected?'✓ ':'○ ')+e.label);
   const comp=el(report,'ul');for(const c of snapshot.components)el(comp,'li',(c.currentlyHealthy?'✓ ':'○ ')+c.label+' · текущее состояние');
   el(report,'p',snapshot.rollbackAvailable?'В модели доступна отмена последнего изменения либо контрольная точка. Уточни, какой откат подходит этой заявке.':'В модели нет сохранённой точки/отмены; укажи риск и нужный шаг.');
   el(report,'p','Сначала выполни нужные действия в тренажёре, затем составь отчёт. При уходе со страницы или повторной проверке незагруженный черновик исчезает. Не используй реальные журналы, персональные данные или пароли.');
   const fields={};for(const [k,name] of [['symptom','Симптом и влияние'],['observed','Какая проверка и что именно увидел'],['changed','Что изменил и почему (или почему не менял)'],['postcheck','Что проверил после изменения и результат'],['rollback','План отката или оставшийся риск']]){const label=el(report,'label',name);const input=el(label,'textarea');input.maxLength=1200;input.rows=2;fields[k]=input;}
   const feedback=el(report,'p');feedback.setAttribute('role','status');
   btn(report,'Скачать локальный отчёт TXT',()=>{
    if(!live())return;
    if(root.KVProgress?.freshFor?.(S)!==true||root.KVProgress?.writable?.()!==true){feedback.textContent='Не удалось подтвердить актуальное состояние модели. Скопируй черновик и обнови страницу.';return;}
    const current=S.meta?.company49===undefined?initial(d):S.meta.company49;const latest=ticketResult(d,current,t.id);if(!latest||JSON.stringify(latest)!==JSON.stringify(snapshot)){feedback.textContent='Состояние модели изменилось. Скопируй черновик и открой заявку заново для актуальной проверки.';return;}
    const draft=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value])),out=workResultText(latest,draft);
    if(!out){feedback.textContent='Заполни все пять полей своими словами.';return;}
    try{const href=URL.createObjectURL(new Blob([out],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=href;a.download='kernvik-ticket-'+t.id+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(href),30000);feedback.textContent='Локальный файл подготовлен. Качество текста оценивается самостоятельно.'}catch{feedback.textContent='Не удалось подготовить файл. Текст отчёта остался в форме.'}
   },'infra49-secondary');
  }

  return;
 }
 if(route==='journal'){
  const b=box(host,'Журнал действий');el(b,'p','Последние '+s.journal.length+' событий учебной модели. История не удаляется при отмене действия или восстановлении точки.');
  if(!s.journal.length)el(b,'p','Пока нет действий. Начни с первой заявки.');
  for(const e of s.journal.slice().reverse()){const row=el(b,'article',null,'infra49-log');el(row,'small',new Date(e.time).toLocaleString('ru-RU')+' · '+(journalLabels[e.kind]||e.kind));el(row,'p',e.message)}
  return;
 }
 if(route==='checkpoint'){
  const b=box(host,'Контрольная точка стенда');el(b,'p','Снимок сохраняет только состояние этой виртуальной инфраструктуры: настройки, подтверждения и проверенные заявки. Другие курсы, видео, заметки и история не изменяются.');
  el(b,'p',s.checkpoint?'Последняя точка: '+new Date(s.checkpoint.time).toLocaleString('ru-RU'):'Контрольная точка пока не создана.');
  btn(b,'Создать контрольную точку',()=>{if(!s.checkpoint||confirm('Заменить прежнюю контрольную точку учебного стенда?'))apply(checkpoint(d,s))},'primary');
  if(s.checkpoint)btn(b,'Восстановить контрольную точку',()=>{if(confirm('Восстановить только учебную инфраструктуру? Другие данные Академии останутся без изменений.'))apply(restore(d,s))},'infra49-secondary');
  if(s.undo)btn(b,'Отменить последнее изменение',()=>{if(confirm('Отменить только последнее изменение модели?'))apply(undo(d,s))},'infra49-secondary');
  return;
 }
 const intro=box(host,d.name);el(intro,'p',d.intro);
 const steps=el(intro,'div',null,'infra49-grid');
 for(const [title,desc,to] of [['Схема связей','Проследи, какие узлы блокируют сервисы.','topology'],['Очередь заявок','Собирай доказательства, принимай решения, закрывай проверенные заявки.','tickets'],['Контрольная точка','Сохрани состояние виртуальной модели перед экспериментом.','checkpoint']]){const item=el(steps,'article',null,'infra49-ticket');el(item,'h3',title);el(item,'p',desc);link(item,'Открыть',to,'infra49-link')}
 const todo=box(host,'Доступные заявки');const active=d.tickets.filter(t=>view.tickets[t.id].status==='open');
 if(active.length){const grid=el(todo,'div',null,'infra49-grid');for(const t of active)ticketCard(grid,t)}else el(todo,'p',view.verified===d.tickets.length?'Все заявки проверены. Учебная смена завершена.':'Открой очередь, чтобы посмотреть зависимости.');
}
const api={valid,init,initial,stateValid,health,status,ticketEvidence,ticketResult,workResultText,transition,undo,checkpoint,restore,render};
root.KVInfra49=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='object'?window:globalThis);
