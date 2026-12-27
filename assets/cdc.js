'use strict';
window.KVCDC=(()=>{
let data=null;
const labels={incident:'Подтверждённый инцидент',benign:'Штатная активность',review:'Требуется проверка',low:'Низкая',medium:'Средняя',high:'Высокая',critical:'Критическая'};
const ranks={low:1,medium:2,high:3,critical:4};
const words=x=>typeof x==='string'&&x.trim().length>0,tuple=(x,n)=>Array.isArray(x)&&x.length===n,unique=x=>new Set(x).size===x.length,classes=['incident','benign','review'],severities=['low','medium','high','critical'];
function valid(d){
 try{
 if(d?.version!==34||!tuple(d.cases,50)||!tuple(d.modules,5)||!tuple(d.shifts,10)||!tuple(d.guide,9)||!tuple(d.refs,2))return false;
 const ids=d.cases.map(c=>c.id),mods=d.modules.map(m=>m.id);
 if(!ids.every((x,i)=>x==='case-'+String(i+1).padStart(2,'0'))||!unique(mods))return false;
 if(!d.cases.every(c=>[c.title,c.brief,c.assets,c.evidenceWhy,c.verdictWhy,c.severityWhy,c.report].every(words)&&mods.includes(c.module)&&[ 'medium','high','critical','low'].includes(c.priority)&&tuple(c.events,6)&&c.events.every(e=>tuple(e,5)&&e.every(words)&&/^\d{2}:\d{2}:\d{2}$/.test(e[0]))&&tuple(c.evidence,3)&&unique(c.evidence)&&c.evidence.every(i=>Number.isInteger(i)&&i>=0&&i<6)&&classes.includes(c.classification)&&severities.includes(c.severity)&&tuple(c.response,3)&&tuple(c.response[0],3)&&c.response[0].every(words)&&unique(c.response[0])&&[0,1,2].includes(c.response[1])&&words(c.response[2])))return false;
 const modIds=d.modules.flatMap(m=>m.cases),shiftIds=d.shifts.flatMap(s=>s.cases);
 return unique(modIds)&&unique(shiftIds)&&modIds.length===50&&shiftIds.length===50&&ids.every(x=>modIds.includes(x)&&shiftIds.includes(x))&&d.modules.every(m=>[m.id,m.title,m.desc].every(words)&&tuple(m.cases,10)&&m.cases.every(x=>d.cases.find(c=>c.id===x)?.module===m.id))&&d.shifts.every((s,i)=>s.id==='shift-'+String(i+1).padStart(2,'0')&&words(s.name)&&tuple(s.cases,5))&&d.guide.every(g=>tuple(g,2)&&g.every(words))&&d.refs.every(r=>tuple(r,2)&&r.every(words)&&new URL(r[1]).protocol==='https:');
 }catch{return false}
}
function init(m){data=valid(m?.cdc34)?m.cdc34:null}
const el=(p,t,v,cl)=>{const a=document.createElement(t);if(v!=null)a.textContent=String(v);if(cl)a.className=cl;p.append(a);return a};
const section=(p,t)=>{const s=el(p,'section',null,'card cdc-panel');if(t)el(s,'h2',t);return s};
const actions=p=>el(p,'div',null,'actions cdc-actions');
const link=(p,t,r,primary=false)=>{const a=el(p,'a',t,'btn'+(primary?' primary':''));a.href='#'+r;return a};
const btn=(p,t,fn,primary=false)=>{const b=el(p,'button',t,'btn'+(primary?' primary':''));b.type='button';b.onclick=fn;return b};
const field=(p,title,options,value='')=>{let l=el(p,'label',title,'cdc-field'),s=el(l,'select');for(const [v,t] of options){const o=el(s,'option',t);o.value=v}st(s,value);return s};
const st=(s,v)=>{s.value=v;return s};
const input=(p,title,value='',type='search')=>{const l=el(p,'label',title,'cdc-field'),i=el(l,'input');i.type=type;i.value=value;i.autocomplete='off';return i};
const check=(p,t,on,fn)=>{const l=el(p,'label',null,'cdc-check'),i=el(l,'input');i.type='checkbox';i.checked=on;el(l,'span',t);i.onchange=()=>fn(i.checked);return i};
const same=(a,b)=>Array.isArray(a)&&a.length===b.length&&unique(a)&&b.every(x=>a.includes(x));
const mark=(S,id)=>S.meta?.cdc34?.cases?.[id]||{};
const fields=['facts','impact','next'];
const fieldsOK=m=>fields.every(k=>typeof m.report?.[k]==='string'&&m.report[k].trim().length>=12);
const answers=c=>[c.classification,c.severity,c.response[1]];
const answered=(c,m,k)=>m.answers?.[k]===answers(c)[k];
function completed(c,m){return same(m.evidence,c.evidence)&&m.evidencePassed===true&&[0,1,2].every(k=>answered(c,m,k))&&fieldsOK(m)&&m.submitted===true&&m.reviewed===true}
const opened=m=>m.started===true||Object.keys(m).length>0;
const status=(c,m)=>completed(c,m)?'Завершён':m.submitted?'На самопроверке':opened(m)?'В работе':'Новый';
function stats(S){
 const cs=data?.cases||[];let done=0,active=0,questions=0,ev=0,reports=0,first=0,attempted=0;
 for(const c of cs){let m=mark(S,c.id);if(completed(c,m))done++;else if(opened(m))active++;if(m.evidencePassed&&same(m.evidence,c.evidence))ev++;if(fieldsOK(m)&&m.submitted)reports++;
 for(let i=0;i<3;i++){if(answered(c,m,i))questions++;if(m.attempts?.[i]>0){attempted++;if(m.first?.[i]===true)first++}}}
 return {done,active,questions,ev,reports,first,attempted,shifts:(data?.shifts||[]).filter(s=>s.cases.every(id=>{const c=cs.find(x=>x.id===id);return completed(c,mark(S,id))})).length}
}
function meter(p,v,max,title){const b=el(p,'div',null,'cdc-meter');el(b,'strong',v+' / '+max);el(b,'small',title);let q=el(b,'progress');q.max=max;q.value=v;q.setAttribute('aria-label',title);return b}
function chip(p,key,text){return el(p,'span',text||labels[key]||key,'cdc-chip cdc-'+key)}
const grid=p=>el(p,'div',null,'cdc-grid');
function tile(p,title,desc,route,extra){const a=el(p,'a',null,'cdc-tile');a.href='#cdc/'+route;el(a,'h3',title);el(a,'p',desc,'muted');if(extra)el(a,'strong',extra);return a}
function download(name,text){const u=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1200)}
// Handoff authoring is an optional local-only exercise. The bank contains
// HH:MM:SS, not calendar dates; never infer UTC from the displayed clock.
const eventID=x=>typeof x==='string'&&/^E[1-6]$/.test(x);
const clockOK=x=>typeof x==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(x);
const eventIndex=x=>eventID(x)?Number(x.slice(1))-1:-1;
function clockZone(c){
 const z=c?.timezone??c?.timeZone;
 return z==='UTC'||z==='Z'?'UTC':typeof z==='string'&&/^[+-](?:(?:0\d|1[0-3]):[0-5]\d|14:00)$/.test(z)?'смещение '+z:'часовой пояс не указан';
}
const handoffOwners={soc:'SOC / дежурный аналитик',l2:'SOC L2 / реагирование',it:'IT / владелец сервиса',identity:'Команда управления доступом',network:'Сетевая команда',lead:'Ответственный руководитель / координатор',unknown:'Не определён — требуется уточнение'};
const localText=(x,max)=>typeof x==='string'&&x.trim().length>0&&x.length<=max;
function handoffGrade(c,d){
 if(!c||!Array.isArray(c.events)||c.events.length!==6||!c.events.every(e=>Array.isArray(e)&&clockOK(e[0]))||!Array.isArray(c.evidence)||c.evidence.length!==3||!unique(c.evidence)||!c.evidence.every(i=>Number.isInteger(i)&&i>=0&&i<6)||!classes.includes(c.classification)||!severities.includes(c.severity)||!d||!Array.isArray(d.rows)||d.rows.length!==3)return null;
 const rows=Array.from(d.rows);if(!rows.every(r=>r&&typeof r==='object')||!Array.from(c.events).every(e=>Array.isArray(e)&&clockOK(e[0])))return null;
 const ids=rows.map(r=>eventIndex(r.id)),distinct=ids.every(i=>i>=0)&&unique(ids),validTimes=rows.every(r=>clockOK(r.time));
 const evidenceCount=distinct?ids.filter(i=>c.evidence.includes(i)).length:0;
 const exactTimes=distinct&&validTimes?d.rows.filter((r,i)=>r.time===c.events[ids[i]][0]).length:0;
 // Equal timestamps are accepted in either order. The bank has no dates;
 // use its declared clock, not a timezone/date inferred from a device.
 const chronological=distinct&&validTimes&&d.rows.every((r,i)=>i===0||d.rows[i-1].time<=r.time)&&ids.every((x,i)=>i===0||c.events[ids[i-1]][0]<=c.events[x][0]);
 const disposition=d.disposition===c.classification,severity=d.severity===c.severity;
 const facts=d.rows.every(r=>localText(r?.fact,500)),impact=localText(d.impact,1000),unknown=localText(d.unknown,1000),owner=typeof d.owner==='string'&&Object.hasOwn(handoffOwners,d.owner),next=localText(d.next,1000);
 const complete=distinct&&validTimes&&facts&&classes.includes(d.disposition)&&severities.includes(d.severity)&&impact&&unknown&&owner&&next;
 const passed=complete&&evidenceCount===3&&exactTimes===3&&chronological&&disposition&&severity;
 return {evidenceCount,exactTimes,chronological,disposition,severity,required:{facts,impact,unknown,owner,next},complete,passed}
}
function handoffText(c,d){
 const g=handoffGrade(c,d);if(!g?.complete||d.selfReview!==true)return null;
 return [c.id.toUpperCase()+' · '+c.title,'УЧЕБНАЯ ПЕРЕДАЧА SOC · локальный артефакт, не независимая оценка','Время событий HH:MM:SS; дата не задана; '+clockZone(c)+'.',
  'Проверяемая структура: ID '+g.evidenceCount+'/3, точное время '+g.exactTimes+'/3, порядок '+(g.chronological?'верно':'требует сверки')+', вердикт '+(g.disposition?'верно':'требует сверки')+', тяжесть '+(g.severity?'верно':'требует сверки')+'.',
  g.passed?'Проверяемая структура подтверждена. Свободный текст — самопроверка.':'ЧЕРНОВИК: проверяемая структура требует исправления; свободный текст — самопроверка.',
  '', 'Хронология · ID → наблюдаемый факт',...d.rows.map(r=>r.time+' · '+r.id+' → '+r.fact.trim()),
  '', 'Вердикт: '+labels[d.disposition], 'Тяжесть: '+labels[d.severity], 'Масштаб/воздействие: '+d.impact.trim(),'Неизвестное: '+d.unknown.trim(),'Предлагаемый следующий владелец: '+handoffOwners[d.owner], 'Дальнейшая проверка: '+d.next.trim(),
  'Факты, неопределённость и следующий владелец проверены учеником; система не оценивала качество текста.'].join('\n');
}
function ownerID(){try{const id=JSON.parse(localStorage.getItem('kv-cloud-session-v1')||'null')?.user?.id;return typeof id==='string'&&id.length>0&&id.length<=128?id:null}catch{return null}}
let renderToken=0;
function handoffView(p,c,active){
 const box=el(p,'details',null,'cdc-handoff58');el(box,'summary','Структурированная передача SOC · локальный артефакт');
 el(box,'p','Выбери три ключевых E-ID, запиши время точно по журналу и сформулируй наблюдаемый факт. Порядок проверяется по часам учебных событий: '+clockZone(c)+'. Дата не задана.','cdc-note');
 el(box,'p','Это отдельный черновик в открытом экране: он не сохраняется в прогрессе и не влияет на прежний отчёт, баллы или зачёт. Экспорт — локальный TXT. Используй только вымышленные учебные данные, не вставляй рабочие журналы, персональные данные и ключи.','muted');
 const rows=[];
 for(let i=0;i<3;i++){
  const line=el(box,'section',null,'cdc-handoff-row');el(line,'h3','Запись '+(i+1));
  const controls=el(line,'div',null,'cdc-fields'),id=field(controls,'Идентификатор события',[['','Выбери E-ID'],...c.events.map((_,j)=>['E'+(j+1),'E'+(j+1)])]),time=input(controls,'Время HH:MM:SS','','text');
  time.maxLength=8;time.placeholder='HH:MM:SS';time.setAttribute('aria-label','Время записи '+(i+1));
  const label=el(line,'label','Наблюдаемый факт по выбранной записи','cdc-field'),fact=el(label,'textarea');fact.maxLength=500;fact.placeholder='Что именно произошло? Не делай вывод о намерении.';
  rows.push({id,time,fact})
 }
 const controls=el(box,'div',null,'cdc-fields'),disposition=field(controls,'Вердикт',[['','Выбери'],...classes.map(x=>[x,labels[x]])]),severity=field(controls,'Тяжесть',[['','Выбери'],...severities.map(x=>[x,labels[x]])]),owner=field(controls,'Следующий владелец / кому передаёшь',[['','Выбери'],...Object.entries(handoffOwners)]);
 const textField=(label,placeholder)=>{const l=el(box,'label',label,'cdc-field'),t=el(l,'textarea');t.maxLength=1000;t.placeholder=placeholder;return t};
 const impact=textField('Масштаб и воздействие','Что известно о затронутых активах и результате?'),unknown=textField('Что пока неизвестно','Какой важный вывод ещё нельзя сделать?'),next=textField('Следующая проверка / действие','Что именно должен сделать следующий владелец?');
 const output=el(box,'div',null,'cdc-answer');output.setAttribute('role','status');
 const checkRow=el(box,'label',null,'cdc-check'),self=el(checkRow,'input');self.type='checkbox';el(checkRow,'span','Самостоятельно сверил факты с журналом, отдельно обозначил неизвестное и предложил следующего владельца.');
 const a=actions(box);let checked=null;
 const draft=()=>({rows:rows.map(r=>({id:r.id.value,time:r.time.value.trim(),fact:r.fact.value})),disposition:disposition.value,severity:severity.value,owner:owner.value,impact:impact.value,unknown:unknown.value,next:next.value,selfReview:self.checked===true});
 const exportBtn=btn(a,'Экспорт передачи (.txt)',()=>{if(!active()||!checked)return;const d=draft(),text=handoffText(c,d);if(text&&JSON.stringify({...d,selfReview:false})===checked)download(c.id+'-soc-handoff.txt',text)});
 exportBtn.disabled=true;
 const clear=()=>{checked=null;self.checked=false;exportBtn.disabled=true;output.textContent='Изменено: проверь структуру ещё раз.'};
 for(const o of rows){o.id.onchange=clear;o.time.oninput=clear;o.fact.oninput=clear}
 disposition.onchange=severity.onchange=owner.onchange=clear;impact.oninput=unknown.oninput=next.oninput=clear;
 self.onchange=()=>{const d=draft();exportBtn.disabled=!active()||!checked||!handoffGrade(c,d)?.complete||!self.checked};
 btn(a,'Проверить структуру',()=>{if(!active())return;const d=draft(),g=handoffGrade(c,d);checked=g?.complete?JSON.stringify({...d,selfReview:false}):null;
  output.textContent=g?'ID '+g.evidenceCount+'/3 · точное время '+g.exactTimes+'/3 · хронология '+(g.chronological?'верно':'проверь порядок')+' · вердикт '+(g.disposition?'верно':'проверь')+' · тяжесть '+(g.severity?'верно':'проверь')+'. '+(g.complete?'Поля заполнены.':'Заполни факты, масштаб, неизвестное, владельца и действие, выбери 3 разных E-ID с временем.')+' Свободный текст и выбор владельца не оцениваются автоматически.':'Часы учебного журнала не удалось проверить.';
  exportBtn.disabled=!g?.complete||!self.checked;
 },true);
}
function reportText(c,m){return [c.id.toUpperCase()+' · '+c.title,'Статус учебного кейса — '+status(c,m),'Выбранный вердикт — '+(labels[m.answers?.[0]]||'не выбран'),'Тяжесть — '+(labels[m.answers?.[1]]||'не выбрана'),'Доказательства — '+(m.evidence||[]).map(i=>'E'+(i+1)).join(', '),'Факты и наблюдения: '+(m.report?.facts||''),'Масштаб и неизвестное: '+(m.report?.impact||''),'Действия и передача: '+(m.report?.next||'')].join('\n')}
let pending=null,timer;
function cancelDraft(){clearTimeout(timer);pending=null}
function flushDraft(){const fn=pending;cancelDraft();fn?.()}
function scheduleDraft(fn){cancelDraft();pending=fn;timer=setTimeout(flushDraft,450)}
window.addEventListener?.('pagehide',flushDraft);
window.addEventListener?.('hashchange',flushDraft,true);
document.addEventListener?.('visibilitychange',()=>{if(document.hidden)flushDraft()});
function render(A,S,save,id=''){
 const view=++renderToken,authorized=ownerID(),bank=data;
 flushDraft();
 A.replaceChildren();let root=el(A,'div',null,'sa-page cdc34'),head=section(root);
 el(head,'div','KERNVIK ACADEMY · '+(window.KVRelease?.version||''),'eyebrow');el(head,'h1','Cyber Defense Center');el(head,'p','Учебный центр мониторинга SOC L1. Анализируй сигналы, сопоставляй журналы, расставляй приоритеты и передавай инциденты.','muted');
 const nav=actions(head);for(const [r,t] of [['','Обзор'],['queue','Очередь SOC'],['shifts','Смены'],['siem','Поиск событий'],['reports','Отчёты'],['guide','Справочник']])link(nav,t,'cdc'+(r?'/'+r:''),id===r);
 if(!data){el(head,'p','Для нового центра обнови защищённую офлайн-копию. Старые материалы и записи остаются доступны.','cdc-note');link(head,'Проверка офлайн-копии','ready',true);return}
 const getCase=id=>data.cases.find(c=>c.id===id);
 const state=()=>S.meta?.cdc34||{};
 function write(f){
  const hadMeta=Object.hasOwn(S,'meta'),prior=S.meta,old=prior?.cdc34,had=prior!=null&&Object.hasOwn(prior,'cdc34');
  let next;
  try{
   if(typeof save!=='function'||window.KVProgress?.freshFor?.(S)===false||window.KVProgress?.writable?.()===false)return false;
   next=JSON.parse(JSON.stringify(old??{}));f(next);
   S.meta??={};S.meta.cdc34=next;
   if(save()===false||window.KVProgress?.writable?.()===false)throw Error('save');
   return true
  }catch{
   if(next!==undefined&&S.meta?.cdc34===next){
    if(prior==null){if(hadMeta)S.meta=prior;else delete S.meta}
    else if(had)S.meta.cdc34=old;else delete S.meta.cdc34
   }
   return false
  }
 }
 function record(cid,f){return write(m=>{m.cases??={};m.cases[cid]??={};f(m.cases[cid])})}
 function metrics(p){const s=stats(S),row=el(p,'div',null,'cdc-metrics');meter(row,s.done,50,'Расследования');meter(row,s.questions,150,'Решения');meter(row,s.ev,50,'Доказательства');meter(row,s.shifts,10,'Смены')}
 const guard=p=>el(p,'p','Все события вымышлены, IP и артефакты учебные. Никакие команды, блокировки или запросы к реальным системам не выполняются.','cdc-note');
 function caseTile(p,c){const m=mark(S,c.id),a=tile(p,c.title,c.assets,'case-'+c.id.slice(-2),status(c,m));let row=el(a,'div',null,'cdc-tags');chip(row,c.priority,'Приоритет: '+labels[c.priority].toLowerCase());chip(row,completed(c,m)?'ok':'neutral',c.id.toUpperCase());return a}
 if(!id){metrics(head);guard(head);let s=stats(S);const resume=data.cases.find(c=>opened(mark(S,c.id))&&!completed(c,mark(S,c.id)))||data.cases.find(c=>!completed(c,mark(S,c.id)));let a=actions(head);if(resume)link(a,s.active?'Продолжить расследование':'Начать расследование','cdc/'+resume.id,true);link(a,'В рабочую очередь','cdc/queue');
 const now=section(root,'Твоя рабочая панель'),g=grid(now);
 tile(g,'Очередь алертов','Фильтры по приоритету, состоянию и теме.','queue',s.active+' в работе →');
 tile(g,'Рабочие смены','Десять смен по пять кейсов. Оцени приоритет, выбери следующий сигнал.','shifts',s.shifts+'/10 смен →');
 tile(g,'Локальный SIEM','Поиск по 300 нормализованным событиям; фильтры по источникам, действиям, узлам и тексту.','siem','300 событий →');
 tile(g,'Журнал инцидентов','Черновики, самопроверка отчётов и локальный экспорт.','reports',s.reports+'/50 отчётов →');
 tile(g,'Справочник аналитика','Триаж, шкала тяжести, доказательства, Windows-события и передача смены.','guide','9 памяток →');
 const a2=section(root,'Направления расследований'),g2=grid(a2);for(let m of data.modules){let n=m.cases.filter(x=>completed(getCase(x),mark(S,x))).length,a=tile(g2,m.title,m.desc,'module-'+m.id,n+'/10 кейсов →');let bar=el(a,'progress');bar.max=10;bar.value=n}
 const analysis=section(root,'Точность решений');el(analysis,'p',s.attempted?'С первой попытки: '+s.first+' из '+s.attempted+' вопросов ('+Math.round(s.first*100/s.attempted)+'%). Ошибки не сбрасываются при повторе.':'Показатель появится после первых ответов.');el(analysis,'small','Самопроверка отчётов не является автоматической оценкой качества текста.','muted');return}
 if(id==='guide'){let s=section(root,'Памятки SOC L1');guard(s);for(let [title,desc] of data.guide){let d=el(s,'details');el(d,'summary',title);el(d,'p',desc);if(title.startsWith('01'))d.open=true}let src=section(root,'Официальные источники · при наличии сети');for(let [title,url] of data.refs){let a=el(src,'a',title,'btn');a.href=url;a.target='_blank';a.rel='noopener noreferrer'}return}
 if(id==='queue'||id.startsWith('module-')){
  const m=data.modules.find(m=>'module-'+m.id===id);if(id!=='queue'&&!m){link(head,'Вернуться в очередь','cdc/queue');return}
  const sec=section(root,m?m.title:'Рабочая очередь SOC');el(sec,'p',m?m.desc:'Приоритет сигнала — предварительный. Итоговый вердикт и тяжесть выбираются после изучения доказательств.','muted');
  const controls=el(sec,'div',null,'cdc-fields'),q=input(controls,'Поиск по кейсам'),pr=field(controls,'Приоритет',[['','Все'],...severities.map(x=>[x,labels[x]])]),stateFilter=field(controls,'Статус',[['','Все'],['new','Новые'],['active','В работе'],['done','Завершённые']]),mod=field(controls,'Направление',[['','Все'],...data.modules.map(m=>[m.id,m.title])],m?.id||'');if(m)mod.disabled=true;const info=el(sec,'p'),g=grid(sec);
  function draw(){g.replaceChildren();const query=q.value.trim().toLowerCase();const candidates=data.cases.filter(c=>(!m||m.id===c.module)&&(!mod.value||mod.value===c.module)&&(!pr.value||pr.value===c.priority)&&(!query||[c.title,c.brief,c.assets,c.id].join(' ').toLowerCase().includes(query))&&(!stateFilter.value||(stateFilter.value==='done'?completed(c,mark(S,c.id)):stateFilter.value==='active'?opened(mark(S,c.id))&&!completed(c,mark(S,c.id)):!opened(mark(S,c.id))))).sort((a,b)=>Number(completed(a,mark(S,a.id)))-Number(completed(b,mark(S,b.id)))||ranks[b.priority]-ranks[a.priority]||a.id.localeCompare(b.id));info.textContent='Найдено: '+candidates.length;for(let c of candidates)caseTile(g,c);if(!candidates.length)el(g,'p','Нет подходящих сигналов. Измени фильтры.')}
  q.oninput=pr.onchange=mod.onchange=stateFilter.onchange=draw;draw();return
 }
 if(id==='shifts'){const sec=section(root,'Десять учебных смен');el(sec,'p','Смены используют те же 50 кейсов. Завершение расследования в любом разделе учитывается один раз. В смене выбирай незакрытые сигналы с наибольшим входящим приоритетом.','muted');const g=grid(sec);for(const sh of data.shifts){const count=sh.cases.filter(x=>completed(getCase(x),mark(S,x))).length;tile(g,sh.name,'5 входящих сигналов',sh.id,count+'/5 завершено →')}return}
 const shift=data.shifts.find(s=>s.id===id);
 if(shift){const sec=section(root,shift.name),cs=shift.cases.map(getCase),open=cs.filter(c=>!completed(c,mark(S,c.id))),count=cs.length-open.length;meter(sec,count,5,'Закрытие сигналов');const sh=state().shifts?.[shift.id]||{},choices=Object.values(sh.choices||{});el(sec,'p','Верных первых приоритетных выборов: '+choices.filter(Boolean).length+' из '+choices.length+' · '+(open.length?'Есть открытые сигналы':'Смена завершена.'));let g=grid(sec);for(let c of cs){let card=el(g,'article',null,'cdc-tile');chip(card,c.priority,'Приоритет: '+labels[c.priority].toLowerCase());el(card,'h3',c.title);el(card,'p',status(c,mark(S,c.id)));btn(card,completed(c,mark(S,c.id))?'Открыть отчёт':'Взять сигнал',()=>{if(!completed(c,mark(S,c.id))){let correct=ranks[c.priority]===Math.max(...open.map(x=>ranks[x.priority]));const saved=write(m=>{m.shifts??={};m.shifts[shift.id]??={choices:{}};m.shifts[shift.id].choices??={};if(!(c.id in m.shifts[shift.id].choices))m.shifts[shift.id].choices[c.id]=correct;m.cases??={};m.cases[c.id]??={};m.cases[c.id].started=true});if(!saved){el(card,'p','Не удалось сохранить выбор. Попробуй снова или обнови прогресс.','cdc-note');return}}location.hash='cdc/'+c.id},true)}return}
 if(id==='siem'){const sec=section(root,'Поиск событий · учебный SIEM');guard(sec);el(sec,'p','Условия работают совместно (AND). Текст ищется по всем полям. Используй идентификатор кейса, источник, действие и узел; запросы не отправляются за пределы устройства.','muted');
 const controls=el(sec,'div',null,'cdc-fields'),all=data.cases.flatMap(c=>c.events.map((e,i)=>({c,i,e})));
 const src=field(controls,'Источник',[['','Все'],...[...new Set(all.map(x=>x.e[1]))].sort().map(v=>[v,v])]),action=field(controls,'Действие / ID',[['','Все'],...[...new Set(all.map(x=>x.e[3]))].sort().map(v=>[v,v])]),caseId=field(controls,'Кейс',[['','Все'],...data.cases.map(c=>[c.id,c.id.toUpperCase()+' · '+c.title])]),host=input(controls,'Узел'),query=input(controls,'Текст события');
 const info=el(sec,'p'),tableWrap=el(sec,'div',null,'cdc-table-wrap'),table=el(tableWrap,'table',null,'cdc-table'),thead=el(table,'thead'),th=el(thead,'tr');['Кейс','ID','Время','Источник','Узел','Действие','Детали'].forEach(x=>el(th,'th',x));const body=el(table,'tbody'),a=actions(sec);let page=0,prev=btn(a,'← Предыдущие',()=>{page--;draw()}),next=btn(a,'Следующие →',()=>{page++;draw()});btn(a,'Сбросить фильтры',()=>{src.value=action.value=caseId.value=host.value=query.value='';reset()});function reset(){page=0;draw()}
 function draw(){const rf=all.filter(x=>(!src.value||x.e[1]===src.value)&&(!action.value||x.e[3]===action.value)&&(!caseId.value||x.c.id===caseId.value)&&(!host.value||x.e[2].toLowerCase().includes(host.value.toLowerCase().trim()))&&(!query.value||[x.c.id,x.c.title,...x.e].join(' ').toLowerCase().includes(query.value.toLowerCase().trim())));const max=Math.max(0,Math.ceil(rf.length/25)-1);page=Math.max(0,Math.min(page,max));body.replaceChildren();for(const x of rf.slice(page*25,page*25+25)){let r=el(body,'tr'),td=el(r,'td');link(td,x.c.id.toUpperCase(),'cdc/'+x.c.id);el(r,'td','E'+(x.i+1));x.e.forEach(v=>el(r,'td',v))}info.textContent='Найдено '+rf.length+' из '+all.length+' событий · страница '+(page+1)+'/'+(max+1);prev.disabled=page===0;next.disabled=page===max;if(!rf.length){let r=el(body,'tr'),td=el(r,'td','Ничего не найдено. Измени условия.');td.colSpan=7}}
 src.onchange=action.onchange=caseId.onchange=host.oninput=query.oninput=reset;draw();return
 }
 if(id==='reports'){const sec=section(root,'Журнал расследований');metrics(sec);el(sec,'p','Отчёты хранятся в прогрессе академии. Экспорт — локальный текстовый файл. Не добавляй реальные секреты, рабочие журналы или персональные данные.','cdc-note');
 const cs=data.cases.filter(c=>opened(mark(S,c.id))),g=grid(sec);if(!cs.length)el(sec,'p','Пока нет расследований в работе. Начни с очереди SOC.');const ex=btn(sec,'Экспорт журнала (.txt)',()=>download('cyber-defense-journal.txt','KERNVIK Academy · '+(window.KVRelease?.version||'')+' · CDC (редакция курса 3.4)\nУчебные кейсы\n\n'+cs.map(c=>reportText(c,mark(S,c.id))).join('\n\n---\n\n')));ex.disabled=!cs.length;for(let c of cs){let a=caseTile(g,c),m=mark(S,c.id);if(m.report?.facts)el(a,'p',m.report.facts.slice(0,180),'cdc-preview')}return
 }
 const c=getCase(id);if(!c){link(head,'Вернуться в CDC','cdc',true);return}
 const m=()=>mark(S,c.id);
 function change(f){return record(c.id,v=>{v.started=true;f(v)})}
 let sec=section(root,c.title),tags=el(sec,'div',null,'cdc-tags');chip(tags,c.priority,'Входящий приоритет: '+labels[c.priority].toLowerCase());chip(tags,'neutral',c.id.toUpperCase());el(sec,'p',c.brief);el(sec,'p','Сущности: '+c.assets,'muted');guard(sec);let progress=el(sec,'strong','','cdc-status'),saveStatus=el(sec,'p','','muted');saveStatus.setAttribute('role','status');
 const associated=data.shifts.find(x=>x.cases.includes(c.id)),n=actions(sec);link(n,'К смене','cdc/'+associated.id);link(n,'К очереди','cdc/queue');
 function readyForReport(){return same(m().evidence,c.evidence)&&m().evidencePassed===true&&[0,1,2].every(i=>answered(c,m(),i))}
 let submit,reviewButton,dirty=false;
 function update(){const x=m();progress.textContent=status(c,x)+' · '+(same(x.evidence,c.evidence)&&x.evidencePassed?'Доказательства проверены':'Доказательства не проверены')+' · '+[0,1,2].filter(i=>answered(c,x,i)).length+'/3 решений';if(submit)submit.disabled=!readyForReport();if(reviewButton)reviewButton.disabled=dirty||x.reviewed===true||x.submitted!==true}
 function commit(f){let ok=change(f);saveStatus.textContent=ok?'Изменения сохранены.':'Сохранение не подтверждено; проверь свободное место.';update();return ok}
 update();if(!opened(m())){const start=btn(n,'Взять в работу',()=>{if(commit(()=>{})){start.disabled=true;start.textContent='В работе'}},true)}
 const log=section(root,'События · 6 записей'),p=el(log,'p','Выбери три наиболее важные записи для обоснования решения. Сверяй сущности и контекст — не каждый сигнал означает инцидент.','muted'),ctl=el(log,'div',null,'cdc-fields'),source=field(ctl,'Источник',[['','Все'],...[...new Set(c.events.map(e=>e[1]))].sort().map(x=>[x,x])]),search=input(ctl,'Поиск в журнале');
 let selection=new Set((Array.isArray(m().evidence)?m().evidence:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<6)),selected=el(log,'p','','cdc-note'),list=el(log,'div',null,'cdc-event-list'),out=el(log,'p',m().evidencePassed?c.evidenceWhy:'','cdc-answer');out.setAttribute('role','status');
 function drawEvents(){selected.textContent='Выбрано '+selection.size+' / 3';list.replaceChildren();let q=search.value.toLowerCase().trim();for(let [i,e] of c.events.entries()){if(source.value&&e[1]!==source.value||q&&!e.join(' ').toLowerCase().includes(q)&&!('e'+(i+1)).includes(q))continue;let row=el(list,'article',null,'cdc-event');let top=el(row,'div',null,'cdc-event-head');el(top,'strong','E'+(i+1));el(top,'small',e[0]+' · '+clockZone(c)+' · '+e[1]+' · '+e[2]);el(row,'h3',e[3]);el(row,'p',e[4]);check(row,'Включить E'+(i+1)+' в доказательства',selection.has(i),on=>{if(on)selection.add(i);else selection.delete(i);const saved=commit(v=>{v.evidence=[...selection].sort((a,b)=>a-b);v.evidencePassed=false;v.submitted=false;v.reviewed=false});if(!saved)selection=new Set(m().evidence||[]);out.textContent=saved?'':'Сохранение не подтверждено; попробуй снова.';out.className='cdc-answer';drawEvents();paintExample()})}if(!list.children.length)el(list,'p','Записей не найдено.')}
 source.onchange=search.oninput=drawEvents;drawEvents();btn(log,'Проверить доказательства',()=>{const ok=same([...selection],c.evidence);commit(v=>{v.evidence=[...selection].sort((a,b)=>a-b);v.evidencePassed=ok;v.evidenceAttempts=(Number(v.evidenceAttempts)||0)+1;if(!ok){v.submitted=false;v.reviewed=false}});out.className='cdc-answer '+(ok?'sa-correct':'sa-wrong');out.textContent=ok?'Верно. '+c.evidenceWhy:selection.size!==3?'Выбери ровно три записи.':'Пока не все ключевые записи выбраны. '+(m().evidenceAttempts>=2?c.evidenceWhy:'Сопоставь контекст, реальный результат и подтверждение владельца/системы.');paintExample()},true);
 const dec=section(root,'Решение аналитика'),qdata=[
 ['Что произошло?',classes.map(v=>[v,labels[v]]),c.classification,c.verdictWhy],
 ['Какова итоговая тяжесть?',severities.map(v=>[v,labels[v]]),c.severity,c.severityWhy],
 ['Что следует сделать дальше?',c.response[0].map((v,i)=>[i,v]),c.response[1],c.response[2]]
 ];
 for(let [i,q] of qdata.entries()){
  let box=el(dec,'article',null,'cdc-decision');el(box,'h3',q[0]);let feedback=el(box,'p',answered(c,m(),i)?'Верно. '+q[3]:'Выбери один вариант.','cdc-answer');feedback.setAttribute('role','status');let choices=el(box,'div',null,'cdc-choices'),bs=[];
  for(const [key,title] of q[1]){let b=btn(choices,title,()=>{let good=key===q[2],saved=commit(v=>{v.attempts??={};v.first??={};v.answers??={};let count=Number(v.attempts[i])||0;if(!count)v.first[i]=good;v.attempts[i]=count+1;if(good)v.answers[i]=key});feedback.className='cdc-answer '+(good?'sa-correct':'sa-wrong');feedback.textContent=(good?'Верно. ':'Не совсем. ')+q[3]+(saved?'':' (сохранение не подтверждено)');if(good&&saved){bs.forEach(b=>b.disabled=true);b.setAttribute('aria-pressed','true')}},false);b.setAttribute('aria-pressed',String(answered(c,m(),i)&&key===q[2]));b.disabled=answered(c,m(),i);bs.push(b)}
 }
 const rep=section(root,'Отчёт и передача инцидента'),desc=el(rep,'p','Напиши собственный текст: факты с E-ID, масштаб и неизвестное, предложенное действие и ответственный. Минимум 12 символов в каждом поле. Не добавляй реальные данные.','muted'),form=el(rep,'div',null,'cdc-form'),inputs={};
 for(let [k,title,placeholder] of [['facts','Факты и доказательства','Что наблюдалось? Укажи ключевые E-ID.'],['impact','Масштаб и неизвестное','Что затронуто? Чего пока нельзя утверждать?'],['next','Действия и передача','Кому передаёшь и что нужно сделать/проверить?']]){
  let label=el(form,'label',title,'cdc-field'),t=el(label,'textarea');t.maxLength=1800;t.placeholder=placeholder;t.value=m().report?.[k]||'';inputs[k]=t;t.onblur=flushDraft;t.oninput=()=>{dirty=true;reportStatus.textContent='Сохраняем черновик…';update();scheduleDraft(()=>draft(false))}
 }
 const ra=actions(rep),reportStatus=el(rep,'p','','muted');reportStatus.setAttribute('role','status');
 function draft(submitNow){const vals=Object.fromEntries(fields.map(k=>[k,inputs[k].value.trim()]));if(submitNow&&(!readyForReport()||!fields.every(k=>vals[k].length>=12))){reportStatus.textContent='Проверь доказательства и три решения, затем заполни все три поля.';return}cancelDraft();const ok=commit(v=>{const changed=fields.some(k=>(v.report?.[k]||'')!==vals[k]);v.report=vals;if(changed){v.submitted=false;v.reviewed=false}if(submitNow)v.submitted=true});if(ok)dirty=false;reportStatus.textContent=ok?(submitNow?'Отчёт сохранён. Сравни с эталоном и проведи самопроверку.':'Черновик сохранён.'):'Не удалось подтвердить сохранение.';paintExample()}
 btn(ra,'Сохранить черновик',()=>draft(false));submit=btn(ra,'Сдать отчёт',()=>draft(true),true);btn(ra,'Экспорт отчёта',()=>{if(dirty)draft(false);if(!dirty)download(c.id+'-report.txt',reportText(c,m()))});
 const example=el(rep,'div',null,'cdc-example');function paintExample(){example.replaceChildren();reviewButton=null;if(m().submitted!==true||!readyForReport()){el(example,'p','Эталон откроется после проверки доказательств, ответов и сдачи отчёта.','muted');update();return}el(example,'h3','Эталон для сравнения');el(example,'p',c.report);el(example,'p','Самопроверка: факты подкреплены E-ID; вывод не выходит за пределы доказанного; указаны масштаб/неизвестное и конкретное согласованное действие. Академия проверяет заполнение, но не оценивает автоматически качество свободного текста.','cdc-note');reviewButton=btn(example,m().reviewed?'Самопроверка подтверждена':'Подтверждаю самопроверку отчёта',()=>{commit(v=>v.reviewed=true);paintExample()},true);update()}
 paintExample();handoffView(rep,c,()=>authorized!==null&&ownerID()===authorized&&view===renderToken&&data===bank&&rep.isConnected!==false&&(typeof A.contains!=='function'||A.contains(rep)));let foot=actions(rep),idx=data.cases.indexOf(c);if(idx<49)link(foot,'Следующий кейс →','cdc/'+data.cases[idx+1].id,true);link(foot,'Журнал отчётов','cdc/reports');
}
return {valid,init,render,stats,completed,handoffGrade,handoffText,clockZone,portfolio:S=>(data?.cases||[]).filter(c=>completed(c,mark(S,c.id))).map(c=>['SOC',c.title,'cdc/'+c.id,reportText(c,mark(S,c.id))])};
})();
