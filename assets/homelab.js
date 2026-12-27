'use strict';
window.KVHomelab=(()=>{
let data=null;
const str=x=>typeof x==='string'&&x.trim().length>0, tuple=(x,n)=>Array.isArray(x)&&x.length===n, distinct=x=>new Set(x).size===x.length;
const profiles=['light','basic','soc'];
function valid(d){
 try{
 if(d?.version!==33||d.labs.length!==30||d.modules.length!==6||d.profiles.length!==3||d.topology.length<5||d.downloads.length<10||d.preflight.length!==6)return false;
 const ids=d.labs.map(x=>x.id);
 if(!ids.every((x,i)=>x==='lab-'+String(i+1).padStart(2,'0')))return false;
 if(!d.labs.every((l,i)=>[l.title,l.goal,l.artifact,l.rollback].every(str)&&Number.isInteger(l.minutes)&&l.minutes>0&&profiles.includes(l.profile)&&Array.isArray(l.prereq)&&l.prereq.every(x=>ids.slice(0,i).includes(x))&&tuple(l.steps,6)&&l.steps.every(s=>tuple(s,6)&&s.every((v,k)=>k===3?typeof v==='string':str(v)))&&tuple(l.quiz,2)&&l.quiz.every(q=>tuple(q,4)&&str(q[0])&&tuple(q[1],3)&&q[1].every(str)&&distinct(q[1])&&[0,1,2].includes(q[2])&&str(q[3]))))return false;
 return d.modules.every((m,i)=>m.id==='module-'+(i+1)&&str(m.title)&&str(m.desc)&&tuple(m.labs,5)&&m.labs.every((x,j)=>x===ids[i*5+j]))&&d.profiles.every((p,i)=>tuple(p,5)&&p[0]===profiles[i]&&str(p[1])&&p[2]>0&&p[3]>0&&str(p[4]))&&d.topology.every(t=>tuple(t,7)&&t.every(str))&&d.preflight.every(str)&&distinct(d.downloads.map(x=>x[0]))&&d.downloads.every(x=>tuple(x,6)&&x.every(str)&&new URL(x[3]).protocol==='https:'&&profiles.includes(x[4])&&ids.includes(x[5]));
 }catch{return false}
}
function init(m){data=valid(m?.homelab33)?m.homelab33:null}
const el=(p,t,v,cl)=>{const a=document.createElement(t);if(v!=null)a.textContent=v;if(cl)a.className=cl;p.append(a);return a};
const section=(p,t)=>{const s=el(p,'section',null,'card hl-panel');if(t)el(s,'h2',t);return s};
const actions=p=>el(p,'div',null,'actions hl-actions');
function link(p,t,r,primary=false){let a=el(p,'a',t,'btn'+(primary?' primary':''));a.href='#'+r;return a}
function button(p,t,fn){let b=el(p,'button',t,'btn');b.type='button';b.onclick=fn;return b}
function check(p,t,on,fn){let l=el(p,'label',null,'hl-check'),b=el(l,'input');b.type='checkbox';b.checked=on;el(l,'span',t);b.onchange=()=>{const intended=b.checked;if(fn(intended)===false)b.checked=!intended};return b}
const mark=(S,id)=>S.meta?.homelab33?.labs?.[id]||{};
const count=(obj,n)=>Array.from({length:n},(_,i)=>obj?.[i]===true).filter(Boolean).length;
function finished(m){return count(m.steps,6)===6&&count(m.quiz,2)===2&&m.verified===true}
function stats(S){const a=data?.labs||[];return {labs:a.filter(l=>finished(mark(S,l.id))).length,steps:a.reduce((n,l)=>n+count(mark(S,l.id).steps,6),0),quiz:a.reduce((n,l)=>n+count(mark(S,l.id).quiz,2),0)}}
function meter(p,v,max,title){const b=el(p,'div',null,'hl-meter');el(b,'strong',v+' / '+max);el(b,'small',title);let q=el(b,'progress');q.max=max;q.value=v;q.setAttribute('aria-label',title);return b}
function tile(p,t,desc,r,extra){let a=el(p,'a',null,'hl-tile');a.href='#homelab/'+r;el(a,'h3',t);el(a,'p',desc,'muted');if(extra)el(a,'strong',extra);return a}
let pending=null,timer;
function cancelDraft(){clearTimeout(timer);pending=null}
function flushDraft(){const fn=pending;cancelDraft();fn?.()}
function scheduleDraft(fn){cancelDraft();pending=fn;timer=setTimeout(flushDraft,450)}
window.addEventListener?.('pagehide',flushDraft);
window.addEventListener?.('hashchange',flushDraft,true);
document.addEventListener?.('visibilitychange',()=>{if(document.hidden)flushDraft()});
function render(A,S,save,id=''){
 flushDraft();
 A.replaceChildren();let root=el(A,'div',null,'sa-page homelab33'),head=section(root);
 el(head,'div','KERNVIK ACADEMY · '+(window.KVRelease?.version||''),'eyebrow');el(head,'h1','Homelab');el(head,'p','Настоящий домашний IT-стенд: создавай виртуальные машины на ПК, выполняй лабораторные по инструкции на планшете.','muted');
 const nav=actions(head);for(const [r,t] of [['','Обзор'],['plan','Планировщик и схема'],['prep','Подготовка офлайн'],['journal','Журнал']])link(nav,t,'homelab'+(r?'/'+r:''),id===r);
 if(!data){el(head,'p','Обнови защищённую офлайн-копию, чтобы получить Homelab. Старые материалы и записи остаются доступны.');link(head,'Проверка офлайн-копии','ready',true);return}
 const state=()=>S.meta?.homelab33||{};
 function write(f){
  const hadMeta=Object.hasOwn(S,'meta'),prior=S.meta,old=prior?.homelab33,had=prior!=null&&Object.hasOwn(prior,'homelab33');
  let next;
  try{
   if(typeof save!=='function'||window.KVProgress?.freshFor?.(S)===false||window.KVProgress?.writable?.()===false)return false;
   next=JSON.parse(JSON.stringify(old??{}));f(next);
   S.meta??={};S.meta.homelab33=next;
   if(save()===false||window.KVProgress?.writable?.()===false)throw Error('save');
   return true
  }catch{
   if(next!==undefined&&S.meta?.homelab33===next){
    if(prior==null){if(hadMeta)S.meta=prior;else delete S.meta}
    else if(had)S.meta.homelab33=old;else delete S.meta.homelab33
   }
   return false
  }
 }
 const lookup=id=>data.labs.find(l=>l.id===id);
 const grid=p=>el(p,'div',null,'hl-grid');
 const metrics=p=>{let m=el(p,'div',null,'hl-metrics'),s=stats(S);meter(m,s.labs,30,'Лабораторные');meter(m,s.steps,180,'Шаги');meter(m,s.quiz,60,'Контрольные вопросы')};
 function labtile(p,l){let m=mark(S,l.id);return tile(p,l.title,l.goal,l.id,count(m.steps,6)+'/6 шагов · '+l.minutes+' мин · '+(finished(m)?'Завершено':data.profiles.find(x=>x[0]===l.profile)[1]))}
 if(!id){metrics(head);el(head,'p','Около 31 часа практики по ориентировочному плану. Установка больших образов и самостоятельная диагностика могут занять больше времени. Все команды предназначены только для своего изолированного учебного стенда.','hl-note');
 let start=section(root,'Сначала подготовь стенд'),g=grid(start);tile(g,'Подбери ресурсы','ОЗУ, диск, процессор, виртуальные сегменты и адресный план.','plan','Планировщик →');tile(g,'Скачай заранее','Официальные ISO, инструменты и чек-лист.','prep','Подготовка →');tile(g,'Веди портфолио','Результаты, заметки и локальный экспорт.','journal','Журнал →');
 let m=section(root,'Маршрут лабораторных'),mg=grid(m);for(let mod of data.modules){let done=mod.labs.filter(x=>finished(mark(S,x))).length,a=tile(mg,mod.title,mod.desc,mod.id,done+'/5 лабораторных →');let bar=el(a,'progress');bar.max=5;bar.value=done;bar.setAttribute('aria-label',mod.title)}
 return}
 if(id==='plan'){
 let sec=section(root,'Ресурсы твоего ПК'),desc=el(sec,'p','Укажи параметры вручную. Это оценка, а не диагностика оборудования. Оставляй запас памяти и диска для основной ОС.','muted'),fields=el(sec,'div',null,'hl-fields'),pl=state().planner||{};
 const field=(title,key,max)=>{let l=el(fields,'label',title),i=el(l,'input');i.type='number';i.min=1;i.max=max;i.step=1;i.value=pl[key]||'';i.placeholder='Не указано';return i};
 let ram=field('ОЗУ, ГБ','ram',2048),disk=field('Свободное место, ГБ','disk',100000),cores=field('Логические процессоры','cores',256),l=el(fields,'label','Профиль'),select=el(l,'select');for(const p of data.profiles){let o=el(select,'option',p[1]);o.value=p[0]}select.value=profiles.includes(pl.profile)?pl.profile:'light';
 let result=el(sec,'p','','hl-note');function evaluate(){let r=Number(ram.value),d=Number(disk.value),c=Number(cores.value),p=data.profiles.find(x=>x[0]===select.value);result.textContent=!r||!d||!c?'Введи все параметры для рекомендации.':(r>=p[2]&&d>=p[3]&&c>=(p[0]==='soc'?8:4)?'Профиль соответствует ориентировочным требованиям. ':'Ресурсов может не хватить — выбери меньший профиль или запускай ВМ последовательно. ')+p[4]}
 for(let v of [ram,disk,cores,select])v.oninput=evaluate;evaluate();let s=el(sec,'p','','muted');button(sec,'Сохранить план',()=>{if([ram,disk,cores].some(x=>!x.value||!x.checkValidity())){s.textContent='Укажи корректные целые значения.';return}s.textContent=write(m=>m.planner={ram:+ram.value,disk:+disk.value,cores:+cores.value,profile:select.value})?'План сохранён.':'Не удалось сохранить.'});
 let pg=grid(section(root,'Три варианта стенда'));for(let p of data.profiles){let a=el(pg,'article',null,'hl-tile');el(a,'h3',p[1]);el(a,'strong',p[2]+' ГБ ОЗУ · '+p[3]+' ГБ диска');el(a,'p',p[4]);}
 let map=section(root,'Топология · изолированные сегменты');el(map,'p','NAT включается временно только при установке нужных пакетов; без проброса портов. Не используй Bridged Adapter. Для домена создай отдельную Internal Network.','hl-note');let gg=grid(map);for(let n of data.topology){let a=el(gg,'article',null,'hl-tile hl-node');el(a,'small',n[2]);el(a,'h3',n[0]+' · '+n[1]);el(a,'code',n[3]);el(a,'p',n[4]+' · '+n[5]);el(a,'p',n[6],'muted')}link(map,'Перейти к подготовке','homelab/prep',true);return
 }
 if(id==='prep'){
 let sec=section(root,'Офлайн-подготовка');el(sec,'p','Инструкции, команды, проверки и журнал остаются на планшете. ISO, установщики, пакеты, образы Docker и Wazuh нужно заранее скачать на ПК. Ссылки ниже требуют интернет; академия не скачивает и не устанавливает их автоматически.','hl-note');
 let stat=el(sec,'strong');const update=()=>stat.textContent=count(state().preparation?.checks,6)+'/6 пунктов подготовки';data.preflight.forEach((v,i)=>check(sec,v,state().preparation?.checks?.[i]===true,on=>{const ok=write(m=>{m.preparation??={};m.preparation.checks??={};m.preparation.checks[i]=on});update();return ok}));update();
 let downloads=section(root,'Официальные источники'),g=grid(downloads);for(let [key,title,desc,url,profile,lab] of data.downloads){let a=el(g,'article',null,'hl-tile');el(a,'small',data.profiles.find(x=>x[0]===profile)[1]);el(a,'h3',title);el(a,'p',desc);let ext=el(a,'a','Официальный источник ↗','btn');ext.href=url;ext.target='_blank';ext.rel='noopener noreferrer';link(a,'Связанная лабораторная','homelab/'+lab);check(a,'Подготовил на ПК / сохранил справку',state().preparation?.downloads?.[key]===true,on=>write(m=>{m.preparation??={};m.preparation.downloads??={};m.preparation.downloads[key]=on}))}return
 }
 if(id==='journal'){
 const sec=section(root,'Журнал практики');metrics(sec);el(sec,'p','Сохраняются только твои отметки и текстовые записи. Не добавляй пароли, токены, рабочие журналы или персональные данные. Записи синхронизируются по существующему механизму прогресса.','hl-note');
 button(sec,'Экспорт журнала (.txt)',()=>{let lines=['KERNVIK ACADEMY · '+(window.KVRelease?.version||'')+' · Homelab (редакция курса 3.3)','Личный учебный журнал',''];for(let l of data.labs){let m=mark(S,l.id);lines.push(l.title+' — '+count(m.steps,6)+'/6 шагов, '+count(m.quiz,2)+'/2 вопросов; '+(finished(m)?'завершено':'не завершено'),m.evidence||'','')}let u=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='homelab-journal.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)});
 let g=grid(sec);for(let l of data.labs){let t=labtile(g,l),m=mark(S,l.id);if(m.evidence)el(t,'p',m.evidence,'hl-evidence')}return
 }
 let mod=data.modules.find(x=>x.id===id);if(mod){let sec=section(root,mod.title);el(sec,'p',mod.desc);let g=grid(sec);for(let key of mod.labs)labtile(g,lookup(key));return}
 let lab=lookup(id);if(!lab){link(head,'Вернуться в Homelab','homelab',true);return}
 let sec=section(root,lab.title);el(sec,'p',lab.goal);el(sec,'small',lab.minutes+' мин · '+data.profiles.find(x=>x[0]===lab.profile)[1]);let verifiedBox;let progress=el(sec,'p','','hl-note'),stateNow=()=>mark(S,lab.id);function update(){let m=stateNow();if(verifiedBox)verifiedBox.checked=m.verified===true;progress.textContent=count(m.steps,6)+'/6 шагов · '+count(m.quiz,2)+'/2 вопросов · '+(finished(m)?'Лабораторная завершена':'Лабораторная ещё не завершена')}
 function record(f){let ok=write(m=>{m.labs??={};m.labs[lab.id]??={};f(m.labs[lab.id])});update();return ok}update();
 if(lab.prereq.length){el(sec,'h3','Предварительные лабораторные');let a=actions(sec);for(let r of lab.prereq)link(a,(finished(mark(S,r))?'✓ ':'')+lookup(r).title,'homelab/'+r)}
 el(sec,'p','Сверяй среду выполнения, имена и пути. Не запускай команды на основной системе или в чужой сети. Блоки можно копировать, но они никогда не исполняются сайтом. Строки с # — комментарии или указания среды; копируй только соответствующие команды.','hl-note');
 const steps=section(root,'Пошаговое выполнение');for(let [i,s] of lab.steps.entries()){
 let step=el(steps,'article',null,'hl-step');el(step,'h3',(i+1)+'. '+s[0]);el(step,'small',s[1],'hl-where');el(step,'p',s[2]);if(s[3]){let box=el(step,'div',null,'hl-code');let b=button(box,'Копировать',async()=>{try{await navigator.clipboard.writeText(s[3]);b.textContent='Скопировано'}catch{let t=el(box,'textarea');t.value=s[3];t.select();b.textContent=document.execCommand('copy')?'Скопировано':'Выдели и скопируй';if(b.textContent==='Скопировано')t.remove()}});el(box,'pre',s[3])}
 let expected=el(step,'div',null,'hl-expected');el(expected,'strong','Ожидаемый результат');el(expected,'p',s[4]);let details=el(step,'details');el(details,'summary','Если что-то не получается');el(details,'p',s[5]);check(step,'Подтверждаю, что получил ожидаемый результат',stateNow().steps?.[i]===true,on=>record(m=>{m.steps??={};m.steps[i]=on;if(!on)m.verified=false}));}
 let quiz=section(root,'Контрольные вопросы');for(let [i,q] of lab.quiz.entries()){let box=el(quiz,'article',null,'hl-step');el(box,'h3',q[0]);let feedback=el(box,'p',stateNow().quiz?.[i]===true?'Верно. '+q[3]:'Выбери ответ.','hl-answer');let choices=el(box,'div',null,'hl-choices');let bs=q[1].map((opt,j)=>button(choices,opt,()=>{let ok=j===q[2];if(ok){let saved=record(m=>{m.quiz??={};m.quiz[i]=true});feedback.textContent='Верно. '+q[3]+(saved?'':' (сохранение не подтверждено)');feedback.className='hl-answer sa-correct';if(saved)bs.forEach(x=>x.disabled=true)}else{feedback.textContent='Не совсем. '+q[3]+' Попробуй ещё раз.';feedback.className='hl-answer sa-wrong'}}));if(stateNow().quiz?.[i]===true)bs.forEach(x=>x.disabled=true)}
 let end=section(root,'Результат и артефакт');el(end,'p',lab.artifact);let label=el(end,'label','Заметка о фактическом результате (без секретов)','hl-evidence-label'),t=el(label,'textarea');t.maxLength=2000;t.value=stateNow().evidence||'';t.placeholder='Что сделал, что проверил, где сохранил артефакт…';let status=el(end,'p','','muted');function saveNote(){cancelDraft();status.textContent=record(m=>m.evidence=t.value.trim())?'Заметка сохранена.':'Не удалось сохранить.'}
 t.oninput=()=>{status.textContent='Сохраняем…';scheduleDraft(saveNote)};t.onblur=flushDraft;
 button(end,'Сохранить заметку',saveNote);verifiedBox=check(end,'Я действительно выполнил лабораторную и проверил указанный артефакт',stateNow().verified===true,on=>record(m=>m.verified=on));
 let rollback=el(end,'details');el(rollback,'summary','Безопасный откат / завершение');el(rollback,'p',lab.rollback);
 let a=actions(end),idx=data.labs.indexOf(lab);link(a,'Все лабораторные','homelab');if(idx<29)link(a,'Следующая лабораторная','homelab/'+data.labs[idx+1].id,true);link(a,'Журнал','homelab/journal');
}
return {valid,init,render,stats,portfolio:S=>(data?.labs||[]).filter(l=>finished(mark(S,l.id))).map(l=>['Homelab',l.title,'homelab/'+l.id,mark(S,l.id).evidence||l.artifact])};
})();
