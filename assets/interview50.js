/* Offline technical interview practice. The question bank is delivered as private media.
 * No audio, free-text answer or secrets are persisted; only explicit self-review markers.
 * This module does not grant qualifications, XP or lesson completion. */
(function(root){'use strict';
const REV=1,STATE=1,MAX_ANSWER=1800,PROGRESS_LIMIT=950000,ROLES=['soc','sa'];
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const own=(o,k)=>obj(o)&&Object.hasOwn(o,k);
const exact=(o,keys)=>obj(o)&&Object.keys(o).length===keys.length&&keys.every(k=>own(o,k));
const text=(x,max=2400)=>typeof x==='string'&&x.trim().length>0&&x.length<=max;
const unique=a=>new Set(a).size===a.length;
const lessonID=x=>typeof x==='string'&&/^(?:s(?:[0-9]|[1-9][0-9]|1[01][0-9]|12[0-9])|i(?:[1-9]|[12][0-9]|3[0-8]))$/.test(x);
const routeFor=k=>lessonID(k)?(k[0]==='s'?'sysadmin/lesson-'+k.slice(1):'lesson/'+k.slice(1)):null;
const question=(source,role,id)=>source?.roles?.[role]?.questions?.find(q=>q.id===id);
const questionRole=id=>typeof id==='string'&&/^(soc|sa)-[0-9]{2}$/.test(id)?id.split('-')[0]:null;
function valid(b){
 try{return exact(b,['revision','roles'])&&b.revision===REV&&exact(b.roles,ROLES)&&ROLES.every(role=>{
  const r=b.roles[role];if(!exact(r,['title','questions'])||!text(r.title,80)||!Array.isArray(r.questions)||r.questions.length<30||r.questions.length>80||!unique(r.questions.map(q=>q?.prompt)))return false;
  return r.questions.every((q,i)=>exact(q,['id','domain','prompt','scenario','hint','answer','criteria','explanation','lessons'])&&q.id===role+'-'+String(i+1).padStart(2,'0')&&text(q.domain,100)&&text(q.prompt,1200)&&text(q.scenario,1500)&&text(q.hint,1100)&&text(q.answer,4000)&&text(q.explanation,2200)&&Array.isArray(q.criteria)&&q.criteria.length>=2&&q.criteria.length<=6&&q.criteria.every(x=>text(x,500))&&unique(q.criteria)&&Array.isArray(q.lessons)&&q.lessons.length>=1&&q.lessons.length<=8&&q.lessons.every(lessonID)&&unique(q.lessons));
 })}catch{return false}
}
let bank=null;
function init(media){bank=valid(media?.interview50)?media.interview50:null}
// There are no timers, microphone APIs, network requests or global event handlers.
function stop(){}
function fresh(){return {version:STATE,roles:{soc:{},sa:{}}}}
function validRecord(r,q){return !!q&&exact(r,['mode','revealed','reviewed','marks'])&&['text','oral'].includes(r.mode)&&typeof r.revealed==='boolean'&&typeof r.reviewed==='boolean'&&Array.isArray(r.marks)&&r.marks.length<=q.criteria.length&&unique(r.marks)&&r.marks.every(i=>Number.isInteger(i)&&i>=0&&i<q.criteria.length)&&(!r.reviewed?r.marks.length===0:r.revealed)}
function state(S,source=bank){
 if(!source||!obj(S)||(S.meta!=null&&!obj(S.meta)))return null;
 if(!own(S.meta,'interview50'))return {exists:false,data:fresh()};
 const d=S.meta.interview50;
 if(!exact(d,['version','roles'])||d.version!==STATE||!exact(d.roles,ROLES)||!ROLES.every(role=>obj(d.roles[role])&&Object.keys(d.roles[role]).length<=source.roles[role].questions.length&&Object.entries(d.roles[role]).every(([id,r])=>questionRole(id)===role&&validRecord(r,question(source,role,id)))))return null;
 return {exists:true,data:d}
}
function pct(a,b){return b?Math.round(a*100/b):null}
function summary(S,source=bank){
 if(source!==bank&&!valid(source))return null;const st=state(S,source);if(!st)return null;const roles={};let completed=0,total=0,attempted=0,checked=0,criteria=0;
 for(const role of ROLES){const qs=source.roles[role].questions,rec=st.data.roles[role];let c=0,t=0,m=0,n=0;for(const q of qs){const r=own(rec,q.id)?rec[q.id]:null;if(!r)continue;t++;if(r.reviewed){c++;m+=r.marks.length;n+=q.criteria.length}}
  roles[role]={completed:c,total:qs.length,attempted:t,score:pct(m,n),checked:m,criteria:n};completed+=c;total+=qs.length;attempted+=t;checked+=m;criteria+=n}
 return {revision:REV,completed,total,attempted,score:pct(checked,criteria),checked,criteria,roles}
}
function el(p,t,v,c){const a=document.createElement(t);if(c)a.className=c;if(v!=null)a.textContent=String(v);p.append(a);return a}
const div=(p,c)=>el(p,'div',null,c),panel=(p,title)=>{const a=el(p,'section',null,'card interview50-panel');if(title)el(a,'h2',title);return a},row=p=>div(p,'interview50-actions');
function button(p,t,f,primary=false){const a=el(p,'button',t,primary?'primary':'');a.type='button';a.onclick=f;return a}
function link(p,t,path,primary=false){const a=el(p,'a',t,'btn'+(primary?' primary':''));a.href='#'+path;return a}
function msg(p,t=''){const a=el(p,'p',t,'interview50-status');a.setAttribute('role','status');return a}
function notify(a,t,warn=false){if(a){a.textContent=t;if(warn)a.classList.add('interview50-warn');else a.classList.remove('interview50-warn')}}
// Only the one validated question marker is copied; legacy/unknown state is never repaired or deleted here.
function write(ctx,role,id,next,status){
 // A stale tab must not replace the newer whole-progress record. Keep the local answer visible.
 try{if(root.KVProgress?.freshFor?.(ctx.S)===false)throw Error('stale')}catch{notify(status,'Другой экран изменил прогресс, скопируй открытый ответ перед обновлением.',true);return false}
 const st=state(ctx.S),q=question(bank,role,id);if(!st||!validRecord(next,q)||typeof ctx.save!=='function'){notify(status,'Прогресс не изменён: не удалось проверить сохранение.',true);return false}
 const S=ctx.S,previousMeta=S.meta,old=st.data,entry={mode:next.mode,revealed:next.revealed,reviewed:next.reviewed,marks:next.marks.slice()};
 const replacement={version:STATE,roles:{...old.roles,[role]:{...old.roles[role],[id]:entry}}};
 // Respect the cloud progress row limit (1 MiB JSON) with conservative headroom.
 try{const projected={...S,meta:{...(obj(S.meta)?S.meta:{}),interview50:replacement}},raw=JSON.stringify(projected);const bytes=typeof root.TextEncoder==='function'?new root.TextEncoder().encode(raw).length:raw.length*3;if(!Number.isFinite(bytes)||bytes>PROGRESS_LIMIT)throw Error('limit')}catch{notify(status,'Прогресс близок к лимиту или не проверяется. Самооценка не добавлена; прежние данные сохранены. Сделай резервную копию.',true);return false}
 if(!obj(S.meta))S.meta={};const meta=S.meta;meta.interview50=replacement;
 try{const result=ctx.save();if(result===false||root.KVProgress?.writable?.()===false)throw Error('save');notify(status,'Самоотметки сохранены.');return true}
 catch{if(S.meta===meta&&meta.interview50===replacement){if(st.exists)meta.interview50=old;else delete meta.interview50;if(previousMeta!==meta&&!Object.keys(meta).length)S.meta=previousMeta}notify(status,'Не удалось подтвердить сохранение. Попробуй снова; прежние самоотметки не заменены.',true);return false}
}
function reviewLinks(p,q){const box=div(p,'interview50-actions');q.lessons.forEach(k=>{const route=routeFor(k);if(route)link(box,k[0]==='s'?'Сисадминство: урок №'+(Number(k.slice(1))+1):'ИБ: урок №'+k.slice(1),route)})}
function rules(p){el(p,'p','Это тренировка свободного ответа и самооценки, а не квалификационный экзамен. Эталон и подсказка открываются только после собственной попытки.');el(p,'p','Оценку ставишь ты сам по критериям. Она не доказывает понимание темы, не является сертификатом и не гарантирует трудоустройство.');el(p,'p','Работает без сети после получения закрытого банка. Текст ответа до '+MAX_ANSWER+' символов остаётся только на открытой странице: при переходе или перезагрузке он исчезнет. Самоотметки сохраняются в учебном прогрессе. Можно отвечать вслух: микрофон не используется. Не вводи пароли, токены, личные данные и журналы рабочих систем.','interview50-note')}
function statLine(p,v){el(p,'p','Проверено '+v.completed+' / '+v.total+' · попыток '+v.attempted+' / '+v.total);const pr=el(p,'progress');pr.max=v.total||1;pr.value=v.completed;pr.setAttribute('aria-label','Вопросы с сохранённой самооценкой');el(p,'p',v.score==null?'Пока нет сохранённой самооценки.':'Самооценка по проверенным вопросам: '+v.score+'% ('+v.checked+' / '+v.criteria+' критериев). Это не автоматическая оценка понимания.','interview50-score')}
function questionStatus(r,q){return !r?'Не начато':r.reviewed?'Самооценка: '+r.marks.length+' / '+q.criteria.length:r.revealed?'Эталон открыт · проверь себя':'Попытка сделана'}
function overview(host,ctx){const st=summary(ctx.S),intro=panel(host,'Технические собеседования');rules(intro);statLine(intro,st);const grid=div(host,'interview50-grid');for(const role of ROLES){const q=bank.roles[role],v=st.roles[role],p=panel(grid,q.title);el(p,'p',q.questions.length+' открытых вопросов и сценариев · '+new Set(q.questions.map(x=>x.domain)).size+' тематических разделов');statLine(p,v);link(row(p),'Практиковаться','interview50/'+role,true)}}
function roleView(host,ctx,role){const data=bank.roles[role],s=state(ctx.S),rec=s.data.roles[role],v=summary(ctx.S).roles[role],p=panel(host,data.title);statLine(p,v);el(p,'p','Выбирай любую тему. После ответа оцени только те критерии, которые сам объяснил до открытия эталона (не просто узнал после чтения).');const a=row(p);link(a,'Все направления','interview50');const next=data.questions.find(q=>!rec[q.id]?.reviewed);if(next)link(a,'Следующий непроверенный вопрос','interview50/'+next.id,true);
 const gaps=data.questions.filter(q=>rec[q.id]?.reviewed&&rec[q.id].marks.length<q.criteria.length);if(gaps.length){const weak=panel(host,'Темы для повторения по самооценке');el(weak,'p','Это твои собственные отметки, а не автоматически выявленные пробелы.');for(const q of gaps.slice(0,6)){const line=div(weak,'interview50-record');el(line,'strong',q.domain);el(line,'p',q.prompt);link(row(line),'Повторить вопрос','interview50/'+q.id);reviewLinks(line,q)}}
 const groups=new Map();for(const q of data.questions){if(!groups.has(q.domain))groups.set(q.domain,[]);groups.get(q.domain).push(q)}
 for(const [name,qs] of groups){const group=panel(host,name),list=div(group,'interview50-list');for(const q of qs){const line=div(list,'interview50-record');const a=link(line,q.prompt,'interview50/'+q.id);a.classList.add('interview50-question-link');el(line,'small',questionStatus(rec[q.id],q))}}
}
function questionView(host,ctx,role,q){const nav=panel(host,bank.roles[role].title+' · '+q.id.split('-')[1]);const links=row(nav);link(links,'К списку вопросов','interview50/'+role);link(links,'Все направления','interview50');const qPanel=panel(host,q.domain);el(qPanel,'h3',q.prompt);el(qPanel,'p',q.scenario,'interview50-scenario');const work=panel(host,'Твоя попытка'),status=msg(work);const body=div(work,'interview50-body');let record=state(ctx.S).data.roles[role][q.id]||null;
 function refreshed(){const st=state(ctx.S);return st?.data?.roles?.[role]?.[q.id]||null}
 function attemptForm(retry=false){body.replaceChildren();if(retry)el(body,'p','Предыдущая сохранённая самооценка останется до явного сохранения новой.');el(body,'p','Ответь своими словами, не заглядывая в эталон. Можно написать ответ или проговорить его вслух.');
  const label=el(body,'label','Твой ответ (не сохраняется при переходе или перезагрузке)');const field=el(label,'textarea');field.rows=7;field.maxLength=MAX_ANSWER;field.autocomplete='off';field.spellcheck=true;field.setAttribute('aria-label','Свободный ответ на вопрос');
  el(body,'small','До '+MAX_ANSWER+' символов. Не вводи пароли, токены, личные данные или реальные рабочие записи. Текст не добавляется в прогресс.');
  const actions=row(body);
  function commit(mode){if(mode==='text'&&(!text(field.value,MAX_ANSWER))){notify(status,'Напиши самостоятельный ответ (до '+MAX_ANSWER+' символов) или ответь вслух.',true);return}
   const answer=mode==='text'?field.value.trim():'';const next={mode,revealed:false,reviewed:false,marks:[]};
   // Repractice retains the previous mark until new self-review is explicitly saved.
   if(!retry&&!write(ctx,role,q.id,next,status))return;
   if(!retry)record=refreshed();attempted(next,answer,retry);
  }
  button(actions,'Я написал свой ответ',()=>commit('text'),true);button(actions,'Я проговорил ответ вслух',()=>commit('oral'));
  if(retry&&record)button(actions,'Вернуться к сохранённой отметке',()=>{record=refreshed();attempted(record,'',false)});
 }
 function attempted(candidate,transient,retry){
  body.replaceChildren();if(!candidate){attemptForm();return}if(retry)el(body,'small','Тренировочная повторная попытка — прежняя самооценка ещё сохранена.');
  if(transient){el(body,'h3','Твой самостоятельный ответ');el(body,'p',transient,'interview50-owned-answer')}else el(body,'p',candidate.mode==='oral'?'Ты отметил устную попытку. Аудио не записывалось.':'Ты отметил письменную попытку. Текст в прогрессе не хранится.');
  const hintArea=div(body,'interview50-hint');button(row(hintArea),'Показать подсказку',()=>{if(!hintArea.dataset.shown){hintArea.dataset.shown='1';el(hintArea,'p',q.hint)}});
  if(!candidate.revealed){button(row(body),'Открыть эталон и сверить ответ',()=>{const next={...candidate,revealed:true,reviewed:false,marks:[]};if(!retry&&!write(ctx,role,q.id,next,status))return;if(!retry)record=refreshed();attempted(next,transient,retry)},true);return}
  el(body,'h3','Пример сильного ответа');el(body,'p',q.answer,'interview50-model');el(body,'h3','Почему это имеет значение');el(body,'p',q.explanation);const check=div(body,'interview50-criteria');el(check,'h3','Самопроверка');el(check,'p','Отметь только то, что смог объяснить самостоятельно до открытия эталона. Если критерий понял лишь после подсказки, пока не отмечай его. Можно сохранить ноль.');
  const marks=new Set(candidate.reviewed?candidate.marks:[]),count=el(check,'p','Отмечено '+marks.size+' / '+q.criteria.length);count.setAttribute('role','status');
  q.criteria.forEach((value,i)=>{const label=el(check,'label',null,'interview50-check');const box=el(label,'input');box.type='checkbox';box.checked=marks.has(i);box.onchange=()=>{if(box.checked)marks.add(i);else marks.delete(i);count.textContent='Отмечено '+marks.size+' / '+q.criteria.length};el(label,'span',value)});
  const a=row(check);button(a,'Сохранить самооценку',()=>{const next={mode:candidate.mode,revealed:true,reviewed:true,marks:[...marks].sort((a,b)=>a-b)};if(!write(ctx,role,q.id,next,status))return;record=refreshed();attempted(next,transient,false)},true);
  if(candidate.reviewed){el(check,'p','Сохранённая самооценка: '+candidate.marks.length+' / '+q.criteria.length+'. Это твоя отметка, а не оценка работодателя.');button(a,'Ответить заново без эталона',()=>attemptForm(true))}
  const material=div(body,'interview50-review');el(material,'h3','Что повторить по связанным урокам');reviewLinks(material,q);const index=bank.roles[role].questions.indexOf(q),next=bank.roles[role].questions[index+1];if(next)link(row(material),'Следующий вопрос →','interview50/'+next.id,true);link(row(material),'К списку вопросов','interview50/'+role);
 }
 if(record)attempted(record,'',false);else attemptForm();
}
function render(ctx,id){
 stop();if(!ctx?.A)return;ctx.A.replaceChildren();const host=div(ctx.A,'dash20 interview50');const header=panel(host,'Интервью · техническая практика');el(header,'p','SOC L1 / Junior SysAdmin · свободный ответ · самооценка без автоматической проверки');
 if(!bank){el(panel(host,'Закрытый банк пока недоступен'),'p','Обнови офлайн-копию при наличии сети. Прежние данные прогресса не удалялись.');link(row(header),'Без интернета','ready');return}
 if(!state(ctx.S)){el(panel(host,'Не удалось проверить сохранённые отметки'),'p','Неизвестный или повреждённый формат. Ничего не изменено; сохрани резервную копию прогресса и проверь актуальную версию.');link(row(header),'Настройки и резервная копия','settings');return}
 const route=typeof id==='string'?id:'';if(!route){overview(host,ctx);return}if(ROLES.includes(route)){roleView(host,ctx,route);return}
 const role=questionRole(route),q=role?question(bank,role,route):null;if(q){questionView(host,ctx,role,q);return}const p=panel(host,'Вопрос не найден');link(row(p),'К собеседованиям','interview50')
}
const api={init,valid,render,summary,stop,routeFor};if(typeof module==='object'&&module.exports)module.exports=api;else root.KVInterview50=api;
})(typeof window==='object'?window:globalThis);
