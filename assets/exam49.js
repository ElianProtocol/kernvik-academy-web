/* Private qualification bank; offline engine only. No official credential or XP changes. */
(function(root){'use strict';
const ROLE=['soc','sa'],REV=1,PER_DOMAIN=4,STATE=1,ATTEMPT_ID=/^[a-f0-9]{24}$/;
const text=x=>typeof x==='string'&&x.trim().length>0;
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const own=(o,k)=>obj(o)&&Object.hasOwn(o,k);
const arr=(x,n,fn)=>Array.isArray(x)&&x.length===n&&x.every(fn);
const unique=x=>new Set(x).size===x.length;
const pct=(x,y)=>y?Math.round(x*100/y):0;
const review=x=>text(x)&&/^[a-z][\w-]*(?:\/[\w-]+){0,3}$/.test(x);
function valid(bank){
 try{
  return bank?.revision===REV&&obj(bank.roles)&&Object.keys(bank.roles).length===2&&ROLE.every(role=>{
   const b=bank.roles[role];
   if(!text(b?.title)||!arr(b.domains,6,d=>obj(d)&&/^[a-z][a-z-]{1,25}$/.test(d.id)&&text(d.title)&&review(d.review))||!unique(b.domains.map(d=>d.id)))return false;
   const ids=new Set(b.domains.map(d=>d.id));
   return arr(b.questions,30,q=>obj(q)&&new RegExp('^'+role+'-[0-9]{2}$').test(q.id)&&ids.has(q.domain)&&text(q.stem)&&typeof q.context==='string'&&arr(q.options,4,text)&&unique(q.options)&&[1,2].includes(q.choose)&&arr(q.correct,q.choose,j=>Number.isInteger(j)&&j>=0&&j<4)&&unique(q.correct)&&text(q.explanation)&&typeof q.critical==='boolean'&&review(q.review))&&
    b.questions.every((q,i)=>q.id===role+'-'+String(i+1).padStart(2,'0'))&&b.domains.every(d=>b.questions.filter(q=>q.domain===d.id).length===5);
  });
 }catch{return false}
}
let bank=null, clock=null;
function init(media){stop();bank=valid(media?.exam49)?media.exam49:null}
function rand(n){const a=new Uint32Array(1);const limit=Math.floor(2**32/n)*n;do{crypto.getRandomValues(a)}while(a[0]>=limit);return a[0]%n}
function shuffle(values,random=rand){const a=values.slice();for(let i=a.length-1;i>0;i--){const j=random(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function id(){return Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('')}
function makeAttempt(role,source=bank,random=rand,newID=id,now=Date.now){
 if(!valid(source)||!ROLE.includes(role))throw Error('Экзамен не загружен.');
 const b=source.roles[role],ids=shuffle(b.domains.flatMap(d=>shuffle(b.questions.filter(q=>q.domain===d.id),random).slice(0,PER_DOMAIN).map(q=>q.id)),random);
 const order=Object.fromEntries(ids.map(k=>[k,shuffle([0,1,2,3],random)]));
 return {id:newID(),role,revision:source.revision,startedAt:now(),elapsedMs:0,cursor:0,ids,order,answers:{}};
}
function question(source,role,key){return source?.roles?.[role]?.questions?.find(q=>q.id===key)}
function validAttempt(a,source=bank){
 try{
  if(!valid(source)||!obj(a)||!ATTEMPT_ID.test(a.id)||!ROLE.includes(a.role)||a.revision!==source.revision||!Number.isFinite(a.startedAt)||a.startedAt<0||!Number.isFinite(a.elapsedMs)||a.elapsedMs<0||!Number.isInteger(a.cursor)||a.cursor<0||a.cursor>=24||!arr(a.ids,24,k=>text(k)&&!!question(source,a.role,k))||!unique(a.ids)||!obj(a.order)||!obj(a.answers))return false;
  const ids=new Set(a.ids);
  if(Object.keys(a.order).length!==a.ids.length||a.ids.some(k=>!own(a.order,k)||!arr(a.order[k],4,j=>Number.isInteger(j)&&j>=0&&j<4)||!unique(a.order[k])))return false;
  if(Object.keys(a.answers).some(k=>!ids.has(k)||!Array.isArray(a.answers[k])||a.answers[k].length>question(source,a.role,k).choose||a.answers[k].some(j=>!Number.isInteger(j)||j<0||j>3)||!unique(a.answers[k])))return false;
  return source.roles[a.role].domains.every(d=>a.ids.filter(k=>question(source,a.role,k).domain===d.id).length===PER_DOMAIN)
 }catch{return false}
}
function scoreAttempt(a,source=bank){
 if(!validAttempt(a,source))throw Error('Неверная попытка.');
 const b=source.roles[a.role],domains=b.domains.map(d=>({id:d.id,title:d.title,review:d.review,earned:0,max:0,missed:0})),missed=[],critical=[],byQuestion={};
 let earned=0,max=0,answered=0;
 for(const key of a.ids){
  const q=question(source,a.role,key),answer=a.answers[key]||[],points=answer.filter(j=>q.correct.includes(j)).length,total=q.choose;
  const d=domains.find(d=>d.id===q.domain);d.earned+=points;d.max+=total;
  if(answer.length===q.choose)answered++;
  if(points!==total){d.missed++;missed.push(key);if(q.critical)critical.push(key)}
  byQuestion[key]={earned:points,max:total};earned+=points;max+=total
 }
 const pass=earned*100>=max*80&&domains.every(d=>d.earned*100>=d.max*60)&&critical.length===0;
 return {revision:source.revision,role:a.role,earned,max,percent:pct(earned,max),answered,total:a.ids.length,domains,missed,critical,byQuestion,pass};
}
function state(ctx,create=false){
 const S=ctx.S;
 if(!obj(S))return null;
 if(!obj(S.meta)){if(!create)return null;if(S.meta==null)S.meta={};else return null}
 if(!own(S.meta,'exam49')){if(!create)return null;S.meta.exam49={version:STATE,attempts:{},results:{},active:{}}}
 const st=S.meta.exam49;
 return obj(st)&&st.version===STATE&&obj(st.attempts)&&obj(st.results)&&obj(st.active)?st:null
}
function getAttempt(st,k){return ATTEMPT_ID.test(k||'')&&own(st?.attempts,k)?st.attempts[k]:null}
function result(st,k){return ATTEMPT_ID.test(k||'')&&own(st?.results,k)?st.results[k]:null}
function forRole(st,role){return Object.entries(st?.attempts||{}).filter(([k,a])=>ATTEMPT_ID.test(k)&&a?.role===role&&a.id===k&&Number.isFinite(a.startedAt)).map(([,a])=>a).sort((a,b)=>b.startedAt-a.startedAt)}
function el(p,t,v,c){const a=document.createElement(t);if(c)a.className=c;if(v!=null)a.textContent=String(v);p.append(a);return a}
const div=(p,c)=>el(p,'div',null,c),row=p=>div(p,'exam49-actions'),panel=(p,title)=>{const a=el(p,'section',null,'card exam49-panel');if(title)el(a,'h2',title);return a};
function btn(p,t,f,primary=false){const a=el(p,'button',t,primary?'primary':'');a.type='button';a.onclick=f;return a}
function link(p,t,to,primary=false){const a=el(p,'a',t,'btn'+(primary?' primary':''));a.href='#'+to;return a}
function status(p,t=''){const a=el(p,'p',t,'exam49-status');a.setAttribute('role','status');return a}
function persist(ctx,msg){try{if(ctx.save()!==true||root.KVProgress?.writable?.()!==true)throw Error();if(msg){msg.textContent='Сохранено на устройстве.';msg.classList.remove('warn49')}return true}catch{if(msg){msg.textContent='Не удалось сохранить. Не закрывай страницу: ответы пока доступны только здесь. Скачай резервную копию прогресса.';msg.classList.add('warn49')}return false}}
// A computed grade is not a completed attempt until the owner-bound
// storage adapter confirms the write. Keep the existing answers and active
// attempt on failure; no provisional grade may escape into campaign evidence.
function submitResult632(ctx,a,grade,msg){
 const st=state(ctx);if(!st||getAttempt(st,a.id)!==a||result(st,a.id)||!validResult(grade,a))return false;
 const had=own(st.active,a.role),former=st.active[a.role];
 st.results[a.id]=grade;if(former===a.id)delete st.active[a.role];
 if(persist(ctx,msg))return true;
 if(st.results[a.id]===grade)delete st.results[a.id];
 if(had)st.active[a.role]=former;else delete st.active[a.role];
 return false
}
function time(ms){const n=Math.max(0,Math.floor((Number(ms)||0)/1000)),h=Math.floor(n/3600),m=Math.floor(n%3600/60),s=n%60;return (h?h+':':'')+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')}
function shown(){return typeof document!=='undefined'&&!document.hidden}
function startClock(ctx,a,label,msg){
 stop();let start=shown()?performance.now():null,lastSave=performance.now();
 const st=state(ctx),same=()=>state(ctx)===st&&getAttempt(st,a.id)===a&&!result(st,a.id);
 const value=()=>a.elapsedMs+(start===null?0:Math.max(0,performance.now()-start));
 function checkpoint(save=true){
  if(!same()){if(clock?.a===a)stop(false);return}
  if(start!==null){const now=performance.now();a.elapsedMs+=Math.max(0,now-start);start=shown()?now:null}
  lastSave=performance.now();if(save)persist(ctx,msg)
 }
 function tick(){if(!same()){stop(false);return}label.textContent='Время открытого экзамена: '+time(value());if(shown()&&performance.now()-lastSave>=15000)checkpoint()}
 function visibility(){if(!shown()){checkpoint();start=null}else{start=performance.now();lastSave=start}tick()}
 function hide(){stop()}
 const timer=setInterval(tick,1000);document.addEventListener('visibilitychange',visibility);root.addEventListener('pagehide',hide);root.addEventListener('hashchange',hide);
 clock={a,checkpoint,stop(save=true){if(save)checkpoint();clearInterval(timer);document.removeEventListener('visibilitychange',visibility);root.removeEventListener('pagehide',hide);root.removeEventListener('hashchange',hide)}};
 tick()
}
function stop(save=true){const c=clock;clock=null;if(c)c.stop(save)}
function touched(ctx,a,msg){
 if(clock?.a===a)clock.checkpoint(false);
 return persist(ctx,msg)
}
function navigate(id=''){location.hash='exam49'+(id?'/'+id:'')}
function ruleText(p){
 el(p,'p','24 вопроса: по 4 из каждой из 6 областей. Порядок вопросов и ответов перемешан один раз и сохраняется в попытке. После отправки показать ответы можно только в отчёте.');
 el(p,'p','Один ответ — 1 балл. Выбор двух — по 1 баллу за каждый правильный вариант из двух; выбрать больше двух нельзя. Неполные ответы могут получить часть баллов; пропущенный вопрос — 0.');
 el(p,'p','Учебный зачёт: не менее 80% баллов, по каждой области не менее 60%, все критические задания по безопасным действиям, выбранные для этой попытки, выполнены полностью (проверяется 24 из 30 вопросов банка). Это не сертификат квалификации и не гарантия трудоустройства.');
 el(p,'p','Ориентир — 45 минут, ограничения по времени нет. Считается время открытой видимой попытки; перерывы, скрытая вкладка и закрытое приложение не считаются. При внезапном завершении устройства до 15 секунд могут не сохраниться.');
}
function invalidState(root){const b=panel(root,'Попытки недоступны');el(b,'p','Обнаружен неизвестный формат сохранённых попыток. Ничего не изменено. Создай резервную копию прогресса перед восстановлением.');link(b,'Без интернета','ready')}
function render(ctx,idRoute=''){
 stop();const A=ctx.A;if(!A)return;A.replaceChildren();const host=div(A,'dash20 exam49');
 const header=panel(host,'Квалификационная практика');el(header,'p','Самостоятельная проверка навыков на вымышленных учебных ситуациях без интернета. Прохождение не меняет старые зачёты, уровни или XP персонажа. В отдельной кампании учитывается один сданный учебный экзамен на роль.');
 const nav=row(header);for(const [id,title] of [['','Обзор'],['soc','SOC L1'],['sa','Junior SysAdmin']]){const a=link(nav,title,'exam49'+(id?'/'+id:''),idRoute===id);if(idRoute===id)a.setAttribute('aria-current','page')}
 if(!bank){const p=panel(host,'Нужна новая защищённая копия');el(p,'p','Старые материалы и прогресс продолжат работать. Обнови зашифрованную офлайн-копию с интернетом, чтобы получить экзаменационные банки 4.9. Уже сохранённые попытки здесь не удаляются.');link(p,'Без интернета','ready',true);return}
 const st=state(ctx),has=own(ctx.S?.meta,'exam49');if(has&&!st){invalidState(host);return}
 if(idRoute.startsWith('attempt-')){
  const key=idRoute.slice(8),a=getAttempt(st,key);if(!a){const p=panel(host,'Попытка не найдена');link(p,'К экзаменам','exam49');return}
  const r=result(st,key);
  if(r){report(ctx,host,a,r);return}
  if(!validAttempt(a)){const p=panel(host,'Эта попытка требует прежней версии материалов');el(p,'p','Ничего не удалено. Сохрани резервную копию прогресса.');link(p,'К экзаменам','exam49');return}
  exam(ctx,host,a);return
 }
 if(ROLE.includes(idRoute)){overview(ctx,host,idRoute,st);return}
 const p=panel(host,'Выбери направление');ruleText(p);const g=div(host,'exam49-grid');
 for(const role of ROLE){const b=panel(g,bank.roles[role].title);el(b,'p','30 задач в закрытом банке · 24 в каждой попытке');el(b,'p',bank.roles[role].domains.map(d=>d.title).join(' · '));const past=forRole(st,role).filter(a=>result(st,a.id));el(b,'p',past.length?'Завершено попыток: '+past.length:'Пока нет завершённых попыток.');link(b,'Открыть экзамен','exam49/'+role,true)}
}
function overview(ctx,host,role,st){
 const b=panel(host,bank.roles[role].title);ruleText(b);el(b,'p','Не вводи реальные пароли, данные работодателей или реальные журналы.');const msg=status(b);
 btn(row(b),'Начать новую попытку',()=>{
  const existing=state(ctx);if(own(ctx.S?.meta,'exam49')&&!existing){invalidState(host);return}
  if(forRole(existing,role).some(a=>!result(existing,a.id))&&!confirm('Есть незавершённая попытка. Начать новую, сохранив прежний черновик?'))return;
  try{const current=state(ctx,true);if(!current)throw Error('Неизвестный формат.');let a;do{a=makeAttempt(role)}while(own(current.attempts,a.id));const former=current.active[role];current.attempts[a.id]=a;current.active[role]=a.id;if(!persist(ctx,msg)){delete current.attempts[a.id];if(current.active[role]===a.id){if(former)current.active[role]=former;else delete current.active[role]}return}navigate('attempt-'+a.id)}catch(e){msg.textContent=e.message||'Не удалось начать.'}
 },true);
 const log=panel(host,'Мои попытки');const all=forRole(st,role);
 if(!all.length)el(log,'p','Нет попыток.');
 for(const a of all){const r=result(st,a.id),line=div(log,'exam49-record');el(line,'strong',new Date(a.startedAt).toLocaleString('ru-RU'));if(r&&Number.isFinite(r.percent))el(line,'span',(r.pass?'Учебный зачёт':'Нужна практика')+' · '+r.percent+'% · '+time(a.elapsedMs));else el(line,'span','Черновик · '+(obj(a.answers)?Object.keys(a.answers).length:0)+'/24 · '+time(a.elapsedMs));link(line,r?'Отчёт':'Продолжить','exam49/attempt-'+a.id)}
}
function exam(ctx,host,a){
 const b=bank.roles[a.role],st=state(ctx);if(result(st,a.id)){report(ctx,host,a,result(st,a.id));return}
 const top=panel(host,b.title+' · попытка'),timer=el(top,'p','','exam49-time'),progress=el(top,'progress');progress.max=a.ids.length;progress.setAttribute('aria-label','Полностью отвеченные вопросы');
 const count=el(top,'p'),actions=row(top),msg=status(top),map=div(top,'exam49-map'),area=panel(host),foot=panel(host);
 link(actions,'Пауза и выход','exam49/'+a.role);
 function validNow(){const s=state(ctx);return s===st&&getAttempt(s,a.id)===a&&!result(s,a.id)}
 function answered(k){const q=question(bank,a.role,k);return (a.answers[k]||[]).length===q.choose}
 function remaining(){return a.ids.filter(k=>!answered(k)).length}
 function summary(){const n=a.ids.length-remaining();progress.value=n;count.textContent='Полностью отвечено '+n+' из '+a.ids.length+' · ответы до отправки скрыты';}
 function go(i){if(!validNow())return;a.cursor=Math.max(0,Math.min(a.ids.length-1,i));touched(ctx,a,msg);draw()}
 function draw(){
  if(!validNow())return;
  summary();map.replaceChildren();area.replaceChildren();foot.replaceChildren();
  a.ids.forEach((k,i)=>{const m=btn(map,String(i+1),()=>go(i));m.classList.toggle('answered49',answered(k));m.classList.toggle('current49',a.cursor===i);m.setAttribute('aria-label','Вопрос '+(i+1)+(answered(k)?', готов':', не завершён'));if(a.cursor===i)m.setAttribute('aria-current','step')});
  const k=a.ids[a.cursor],q=question(bank,a.role,k),d=b.domains.find(x=>x.id===q.domain);
  el(area,'small',(a.cursor+1)+' / '+a.ids.length+' · '+d.title+(q.critical?' · безопасное решение':''));
  if(q.context)el(area,'pre',q.context,'exam49-context');
  el(area,'h2',q.stem);el(area,'p',q.choose===2?'Выбери два варианта.':'Выбери один вариант.');
  const opts=div(area,'exam49-options'),picked=()=>a.answers[k]||[],answerStatus=status(area);
  function paint(){const selected=picked();answerStatus.textContent='Выбрано '+selected.length+' из '+q.choose;for(const opt of opts.children){const on=selected.includes(+opt.dataset.answer);opt.setAttribute('aria-pressed',String(on));opt.classList.toggle('picked49',on)}summary();const m=map.children[a.cursor];m?.classList.toggle('answered49',answered(k));m?.setAttribute('aria-label','Вопрос '+(a.cursor+1)+(answered(k)?', готов':', не завершён'))}
  for(const j of a.order[k]){const button=btn(opts,q.options[j],()=>{if(!validNow())return;const old=picked(),next=q.choose===1?(old.includes(j)?[]:[j]):old.includes(j)?old.filter(x=>x!==j):old.length<q.choose?[...old,j]:old;if(next===old){answerStatus.textContent='Сначала сними один из выбранных вариантов.';return}if(next.length)a.answers[k]=next;else delete a.answers[k];touched(ctx,a,msg);paint()});button.dataset.answer=String(j)}
  paint();
  const r=row(foot);const prev=btn(r,'← Предыдущий',()=>go(a.cursor-1));prev.disabled=a.cursor===0;
  const next=btn(r,'Следующий →',()=>go(a.cursor+1),a.cursor<a.ids.length-1);next.disabled=a.cursor===a.ids.length-1;
  btn(r,'Сдать экзамен',()=>{
   if(!validNow())return;
   const left=remaining(),question=left?'Осталось '+left+' неполных вопросов. Их пропуски/неполные ответы могут снизить балл. Сдать?':'Сдать экзамен и открыть разбор? Ответы в этой попытке больше не редактируются.';
   if(!confirm(question))return;
   if(clock?.a===a)clock.checkpoint(false);stop(false);if(!validNow())return;
   const grade=scoreAttempt(a);grade.submittedAt=Date.now();
   if(!submitResult632(ctx,a,grade,msg)){
    msg.textContent='Результат не записан и не зачтён. Ответы остались в черновике. Не закрывай страницу без резервной копии; восстанови сохранение и отправь снова.';msg.classList.add('warn49');
    timer.textContent='Отправка не завершена · время '+time(a.elapsedMs);return
   }
   host.replaceChildren();report(ctx,host,a,grade);
  },true);
 }
 draw();startClock(ctx,a,timer,msg)
}
function validResult(r,a){
 return obj(r)&&r.role===a.role&&Number.isFinite(r.percent)&&Number.isFinite(r.earned)&&Number.isFinite(r.max)&&r.max>0&&r.earned>=0&&r.earned<=r.max&&r.percent===pct(r.earned,r.max)&&typeof r.pass==='boolean'&&arr(r.domains,6,d=>obj(d)&&text(d.title)&&Number.isFinite(d.earned)&&Number.isFinite(d.max)&&d.max>0&&d.earned>=0&&d.earned<=d.max)&&Array.isArray(r.missed)&&Array.isArray(r.critical)
}
function report(ctx,host,a,r){
 const b=panel(host,'Результат · '+(bank?.roles?.[a.role]?.title||a.role));if(!validResult(r,a)){el(b,'p','Сохранённый результат повреждён. Ничего не изменено.');link(b,'К экзаменам','exam49');return}
 el(b,'h3',(r.pass?'Учебный зачёт':'Нужна дополнительная практика')+' · '+r.percent+'%');
 el(b,'p',r.earned+' / '+r.max+' баллов · полностью отвечено '+r.answered+' из '+r.total+' · видимое время '+time(a.elapsedMs));
 el(b,'p','Критерии: общий результат ≥80%, каждый блок ≥60%, все критические задания, выбранные для этой попытки, выполнены полностью.');
 el(b,'p','Это самостоятельная проверка учебного материала, а не официальная квалификация или обещание трудоустройства.');
 const actions=row(b);link(actions,'К экзаменам','exam49/'+a.role,true);if(ctx.exportProgress)btn(actions,'Резервная копия прогресса',ctx.exportProgress);
 const domains=panel(host,'Области знаний');for(const d of r.domains){if(!d||!text(d.title)||!Number.isFinite(d.earned)||!Number.isFinite(d.max)||d.max<=0)continue;const line=div(domains,'exam49-record'),n=pct(d.earned,d.max);el(line,'strong',d.title+' · '+d.earned+'/'+d.max+' ('+n+'%)');const p=el(line,'progress');p.max=d.max;p.value=d.earned;p.setAttribute('aria-label',d.title);el(line,'span',d.earned*100<d.max*60?'Пробел: сначала повтори эту тему':d.earned<d.max?'Повтори ошибки для закрепления':'Уверенный результат по этому набору вопросов');if(review(d.review))link(line,'Повторить материал',d.review)}
 if(!validAttempt(a)){el(b,'p','Подробный разбор относится к другой версии банка. Сохранённая сводка доступна.');return}
 const safe=panel(host,'Разбор ответов');el(safe,'p','Ответы доступны только после отправки. Красные отметки относятся к ошибкам в этой учебной попытке.');
 if(r.critical.length){el(safe,'h3','Критические пробелы: '+r.critical.length,'warn49');el(safe,'p','Повтори безопасные действия: выводы по фактам, полномочия, защиту данных и согласование изменений. Следующий учебный зачёт требует исправить эти ошибки.')}
 const keys=[...a.ids.filter(k=>r.missed.includes(k)),...a.ids.filter(k=>!r.missed.includes(k))];
 for(const key of keys){const q=question(bank,a.role,key);if(!q)continue;const d=el(safe,'details',null,'exam49-review');const g=r.byQuestion?.[key],earned=Number.isFinite(g?.earned)?g.earned:0;
 el(d,'summary',(earned===q.choose?'✓ ':'✕ ')+q.stem+(q.critical?' · безопасное решение':''));if(r.critical.includes(key))d.open=true;
 if(q.context)el(d,'pre',q.context,'exam49-context');
 const answer=(a.answers[key]||[]).map(i=>q.options[i]);el(d,'p','Твой ответ: '+(answer.length?answer.join(' · '):'нет ответа'));
 el(d,'p','Верно: '+q.correct.map(i=>q.options[i]).join(' · '));el(d,'p',q.explanation);el(d,'small','Баллы: '+earned+' / '+q.choose);link(d,'Повторить тему',q.review)
 }
}
const api={valid,init,render,stop,makeAttempt,validAttempt,scoreAttempt,submitResult632};
if(typeof module==='object'&&module.exports)module.exports=api;else root.KVExam49=api;
})(typeof window==='object'?window:globalThis);
