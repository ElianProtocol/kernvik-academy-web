'use strict';
window.KV45=(()=>{
const el=(p,t,v,c)=>{const a=document.createElement(t);if(c)a.className=c;if(v!=null)a.textContent=v;p.append(a);return a};
const detail=(p,title)=>{const d=el(p,'details');el(d,'summary',title);return d};
function valid(t){
 if(t?.revision!==1||!t.lessons||!t.translations||!t.related||!t.neighbours||!t.gaps)return false;
 const arr=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(v=>typeof v==='string'&&v.trim());
 for(const [p,n] of Object.entries({s:130,i:38,e:30,g:24}))for(let i=0;i<n;i++)if(!arr(t.lessons[p+(p==='i'?i+1:i)],4))return false;
 const ids=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(i=>Number.isInteger(i)&&i>=0&&i<130);
 return arr(t.subnet,3)&&t.tech?.length===20&&t.tech.every(a=>arr(a,4))&&Object.keys(t.gaps).length===30&&Object.values(t.gaps).every(a=>arr(a,4))&&t.translations.length===24&&t.translations.every(a=>arr(a,10))&&t.related.length===38&&t.related.every(a=>ids(a,3))&&Array.from({length:130},(_,i)=>ids(t.neighbours[i],4)).every(Boolean)
}
function extended(m,type,i){
 const pack=type==='i'?m?.theory46:type==='s'?m?.sysadmin46:null;
 if(pack?.revision!==1)return null;
 const x=pack.lessons?.[type+i],word=v=>typeof v==='string'&&v.trim().length>0;
 const pair=v=>Array.isArray(v)&&v.length===2&&v.every(word);
 const list=(v)=>Array.isArray(v)&&v.length>=2&&v.length<=30&&v.every(pair);
 return x&&word(x.foundation)&&list(x.flow)&&list(x.walkthrough)&&list(x.checkpoint)&&pair(x.misconception)?x:null
}
function corePractice(m,type,i){
 const pack=m?.corePractice47,rows=type==='i'&&pack?.revision===1?pack.lessons?.['i'+i]:null;
 const text=x=>typeof x==='string'&&x.trim().length>0;
 return Array.isArray(rows)&&rows.length===2&&rows.every(r=>Array.isArray(r)&&r.length===2&&r.every(text))?rows:[]
}
function make(m,C,type,i,unit,techRef){
 const t=m.theory45,Z=t.lessons,sa=m.sysadmin30?.lessons||[];
 const parts=[],cards=[],checks=[],tasks=[],mistakes=[],cases=[],shelves=[],tables=[],visuals=[],primaryTasks=[],primaryChecks=[],seen=new Set(),relatedLinks=[];
 const item=(a,q,r,why)=>{if(q&&r&&!a.some(x=>x[0]===q))a.push([q,r,why])};
 const add=(a,q,r,why)=>item(a,q,r,why);
 const explain=(key,title)=>{const [intro,ex,q,r]=Z[key];parts.push([title,intro]);cases.push([title,ex]);add(checks,q,r,ex);add(tasks,q,r);add(primaryChecks,q,r,ex);add(primaryTasks,q,r)};
 const point=(k,v)=>add(cards,k,v);
 const table=(title,rows)=>{tables.push([title,rows]);rows.forEach(([a,b])=>point(a,b))};
 function read(ref){
  if(seen.has(ref))return;seen.add(ref);const n=+ref.slice(1),d=ref[0]==='d',l=d?m.dstu27?.textbook?.[n]:C?.lessons?.find(x=>x.id===n);
  if(l){if(type==='s'||type==='i')relatedLinks.push({title:l.title,path:d?'dstu/read/'+n+'/0':'lesson/'+n,kind:'Справочная глава'});else shelves.push([l.title,l.sections.map(s=>d?s:[s.title,[s.text]])])}
 }
 function admin(n,main=false){
  const l=sa[n],key='s'+n;if(!l)return;
  if(!main){if(!seen.has(key)){seen.add(key);relatedLinks.push({title:l.title,path:'sysadmin/lesson-'+n,kind:'Связанная тема'})}return}
  seen.add(key);const [q,a,w]=l.practice;explain(key,'С чего начать');
  const g=t.gaps[n];if(g){if(main){parts.push(g.slice(0,2));const rows=g[2].split(' → ').map((v,j)=>['Шаг '+(j+1),v]);tables.push(['Как это устроено',rows]);visuals.push({title:'Как это устроено',rows,sequence:true})}cases.push([g[0],g[3]])}
  table(l.title,l.terms);
  mistakes.push(l.error);
  add(tasks,...l.independent);add(tasks,q,a[0],w);add(checks,q,a[0],w);add(checks,...l.independent,l.intro);
  if(main){
   add(primaryTasks,...l.independent);add(primaryTasks,q,a[0],w);add(primaryChecks,q,a[0],w);
   for(const [term,meaning] of l.terms){add(primaryChecks,'Что означает «'+term+'»?',meaning);add(primaryTasks,'Объясни своими словами «'+term+'».',meaning)}
  }
  for(const r of l.refs)read(r)
 }
 if(type==='s'||type==='i'){
  let ids;
  if(type==='i'){
   const l=C.lessons.find(x=>x.id===i);seen.add('i'+i);explain('i'+i,l.goal);ids=t.related[i-1];
   const pairs=l.visual.nodes.map(n=>[n.title,n.sub||l.visual.title]);tables.push([l.visual.title,pairs]);visuals.push({title:l.visual.title,rows:pairs,sequence:false});
   (m.review?.[i-1]||[]).forEach(([a,b])=>{point(a,b);add(primaryChecks,a,b)});cases.push(['Применение',l.example]);add(tasks,l.task,l.example,l.goal);
   add(primaryTasks,l.task,l.example,'Это пример для сравнения, а не единственный допустимый ответ. '+l.goal);
   for(const [a,b] of pairs)add(primaryTasks,'Объясни роль «'+a+'» в теме.',b);
   for(const q of l.quiz){add(checks,q.q,q.options[q.correct],q.why);add(primaryChecks,q.q,q.options[q.correct],q.why)};
   ids=[...new Set([...ids,...t.neighbours[ids[0]]])].slice(0,5)
  }else ids=[i,...t.neighbours[i]];
  ids.forEach(n=>admin(n,type==='s'&&n===i));
  const module=m.sysadmin30?.modules?.findIndex(x=>x[2].includes(ids[0]))??-1,lab=m.sysadmin30?.labs?.[module];
  if(lab)relatedLinks.unshift({title:lab.title,path:'sysadmin/lab-'+module,kind:'Практикум модуля'});
  if(type==='s'&&m.sysadmin?.lessons?.[i])for(const [q,r,,,why] of m.sysadmin.lessons[i].quiz){add(checks,q,r,why);add(primaryChecks,q,r,why)}
 }else if(type==='d'){
  const b=m.dstu27,[title,intro,pairs]=b.lessons[i],[note,examples,qs]=b.study.notes[i];
  parts.push(['Сначала разберись в цели',intro],['Как рассуждать',note]);table('Словарь главы',pairs);
  tables.push(['От условия к результату',examples.map(([x,y,z])=>[x,y+' → '+z])]);
  examples.forEach(([x,y,z])=>{cases.push([x,y+' → '+z]);add(primaryTasks,'Разбери пример: '+x,y+' → '+z)});
  qs.forEach(([q,r,bad,why])=>{add(checks,q,r,why);mistakes.push([q+' Вариант «'+bad+'»',why]);add(tasks,q,r,why);add(primaryChecks,q,r,why)});
  for(const [j,q,a,why] of b.tasks)if(j===i){add(checks,q,a[0],why);add(tasks,q,a[0],why);add(primaryTasks,q,a[0],why);add(primaryChecks,q,a[0],why)}
  pairs.forEach(([a,b])=>{add(checks,'Как называется понятие «'+b+'»?',a,intro);add(primaryChecks,'Что означает «'+a+'»?',b)});
  const chapter=b.study.chapters.find(([a,z])=>i>=a&&i<z);if(chapter)shelves.push([chapter[2],[['Общий принцип',chapter.slice(3).filter(x=>typeof x==='string')]]])
 }else if(type==='e'){
  explain('e'+i,'Смысл фразы');
  const ids=[i];
  for(const n of Array.from({length:5},(_,j)=>Math.floor(i/5)*5+j).filter(j=>j!==i)){const l=m.beginner?.lessons?.[n];if(l)relatedLinks.push({title:l.title,path:'english/day'+n,kind:'Повторение блока A0'})}
  for(const n of ids){
   const l=m.beginner.lessons[n],[q,r,bad,other,why]=l.quiz,[intro,ex,ask,answer]=Z['e'+n];
   table(l.title,l.words);mistakes.push([q+' Неверные варианты «'+bad+'», «'+other+'»',why]);
   add(checks,q,r,why);add(checks,ask,answer,intro);add(tasks,l.say,l.phrases.map(a=>a.join(' — ')).join(' • '),l.rule[0]);
   for(const [a,b] of l.phrases){point(a,b);add(checks,'Как сказать «'+b+'»?',a,l.rule[0]);add(tasks,'Переведи «'+a+'»',b,l.rule[1])}
   if(n===i){
    add(primaryChecks,q,r,why);add(primaryChecks,ask,answer,intro);add(primaryTasks,l.say,l.phrases.map(a=>a.join(' — ')).join(' • '),l.rule[0]);
    for(const [a,b] of l.words)add(primaryChecks,'Что значит «'+a+'»?',b);
    for(const [a,b] of l.phrases){add(primaryTasks,'Переведи на английский: «'+b+'»',a,l.rule[0]);add(primaryChecks,'Переведи «'+a+'»',b,l.rule[1])}
   }
   // Neighboring A0 rules, examples and quiz are available in their own stable lesson.
  }
 }else if(type==='et'){
  const l=m.english?.[i];
  if(l){
   const [title,rule,text,...samples]=l.intro;
   const grammarDays=window.KVWork?.basicOK&&!window.KVWork.basicOK(m.beginner)?[]:[[2,4],[10,11],[17],[9,8],[12,13],[20,21,23]][i]||[];
   for(const n of grammarDays){const lesson=m.beginner?.lessons?.[n];if(lesson)relatedLinks.push({title:lesson.title,path:'english/day'+n,kind:'Основное правило · A0'})}
   parts.push([title,rule],['Как понять фразу',text]);
   samples.forEach((v,j)=>cases.push(['Пример '+(j+1),v]));
   table(title,l.words.map(([en,ru])=>[en,ru]));
   for(const [en,ru,eg,tr] of l.words){
    add(primaryTasks,'Назови английское слово для «'+ru+'»',en,eg&&tr?eg+' — '+tr:undefined);
    add(primaryChecks,'Что означает «'+en+'»?',ru,eg&&tr?eg+' — '+tr:undefined);
    if(eg&&tr){add(primaryTasks,'Переведи «'+eg+'»',tr);cases.push([en,eg+' — '+tr])}
   }
   for(const [q,a,b,c,why] of l.quiz){add(primaryChecks,q,a,why);add(primaryTasks,q,a,why);mistakes.push([q,why])}
  }
 }else if(type==='g'){
  explain('g'+i,'Как строится фраза');
  const samples=Array.from({length:10},(_,k)=>unit(30+i*10+k));
  table('Фразы для тренировки',samples.map(x=>[x[2],x[3]]));
  tables.push(['Что меняется при замене глагола',samples.slice(0,3).map(x=>[x[0],x[1]])]);
  samples.forEach(([name,rule,en,ru],j)=>{
   if(j<4)cases.push([name,ru+' → '+en+' '+rule]);
   add(tasks,ru,en,rule);add(checks,'Скажи по-английски. '+ru,en,rule);add(primaryTasks,'Составь предложение: '+ru,en,rule);add(primaryChecks,'Как сказать «'+ru+'»?',en,rule)
  });
  const related=[[1,2,3,5],[0,2,3,5],[0,3,8,15],[0,2,7,20],[11,12,13,22],[0,6,17,14],[7,8,14,17],[3,6,8,20],[2,6,7,15],[10,5,18,21],[9,18,21,19],[4,13,20,22],[4,13,11,22],[12,4,19,11],[6,15,16,23],[14,8,16,2],[14,7,15,6],[5,6,14,23],[10,19,0,9],[18,6,13,21],[3,7,11,21],[10,20,22,19],[11,20,21,12],[6,14,17,21]][i];
  for(const n of [i]){
   const [x,y,q,r]=Z['g'+n],[name,rule,line,ru]=unit(30+10*n);
   mistakes.push([name,rule]);add(checks,q,r,x);point(q,r);
  }
  for(const n of related){const u=unit(30+10*n);if(u)relatedLinks.push({title:u[0],path:'campus/en-'+(30+10*n),kind:'Сравнение конструкций'})}
 }else{
  const [topic,k]=techRef?.(i)||[i%20,Math.floor(i/20)],entry=m.englishLab?.topics?.[topic];
  if(entry&&entry[1]?.[k]){
   const [title,units]=entry,info=t.tech[topic],current=units[k];
   if(info){const [name,meaning,analysis,warning]=info;parts.push([name,meaning],['Как понять фразу «'+units[0][1]+'»',analysis],['Ловушка перевода',warning])}
   parts.push([title,current[1]+' — '+current[2]]);
   relatedLinks.push({title:title+' · весь словарь темы',path:'english/terms'+topic,kind:'Остальные термины и примеры'});
   if(techRef)for(let u=0;u<113;u++){const ref=techRef(u);if(ref?.[0]===topic&&ref[1]!==k&&units[ref[1]])relatedLinks.push({title:units[ref[1]][0][0][0],path:'campus/en-'+(270+u),kind:'Другой разбор этой темы'})}
   for(const n of [k]){
    const [pairs,line,ru]=units[n];table(title+' · '+(n+1),pairs);cases.push([pairs[0][0],line+' — '+ru]);add(tasks,line,ru,pairs.map(x=>x.join(' — ')).join(' • '));
    add(primaryTasks,'Переведи фразу на русский: '+line,ru,pairs.map(x=>x.join(' — ')).join(' • '));
    for(const [a,b] of pairs){add(checks,'Что означает «'+a+'»?',b,line+' — '+ru);add(primaryChecks,'Что означает «'+a+'»?',b,line+' — '+ru);if(n===k)add(primaryTasks,'Назови английский термин для «'+b+'»',a)}
    mistakes.push(['Проверь значение в контексте · '+pairs[0][0],line+' — '+ru])
   }
  }
 }
 const subnet=type==='i'&&i===2||type==='s'&&[5,125].includes(i)||type==='d'&&[33,34,35,36].includes(i);
 if(subnet)parts.push(t.subnet.slice(0,2),['Откуда берутся границы',t.subnet[2]]);
 const sourceLinks=(type==='i'||type==='s')&&m?.auditSources51?.revision===1&&Array.isArray(m.auditSources51.lessons?.[type+i])?m.auditSources51.lessons[type+i].filter(x=>typeof x==='string'&&x.length<=500&&/^https:\/\/[^\s]+$/.test(x)).slice(0,12):[];
 const extra=extended(m,type,i);
 if(extra){
  for(const [step,answer] of extra.walkthrough)add(primaryTasks,'Воспроизведи шаг: '+step,answer);
  for(const [key,meaning] of extra.flow)add(primaryChecks,'Что важно знать о «'+key+'»?',meaning);
  for(const [q,a] of extra.checkpoint){add(primaryChecks,q,a);add(primaryTasks,q,a)}
 }
 const priority=(list,main,additional)=>{const a=[];for(const [q,r,w] of [...list,...main,...additional])add(a,q,r,w);return a};
 const topicTasks=priority(corePractice(m,type,i),extra?.walkthrough?.map(([q,a])=>['Воспроизведи шаг: '+q,a])||[],primaryTasks);
 const topicChecks=priority(extra?.checkpoint||[],primaryChecks,[]);
 return {compact:true,type,subnet,parts,visuals,extra,relatedLinks,sourceLinks,topicTasks,topicChecks,cards,checks,tasks,mistakes,cases,shelves,tables}
}
let guideId=0;
// All study text is supplied by the already authenticated offline course.
// Visual aids use semantic HTML rather than external files or extra network requests.
function diagram(host,{title,rows,sequence}){
 const fig=el(host,'figure',null,'diagram45');
 el(fig,'figcaption',title);
 const list=el(fig,sequence?'ol':'ul',null,'diagram45-list'+(sequence?' sequence45':''));list.setAttribute('role','list');
 rows.forEach(([a,b])=>{const cell=el(list,'li');el(cell,'strong',a);if(b)el(cell,'p',b)});
}
function slideDeck(host,cases){
 if(!cases.length)return;
 const deck=el(host,'section',null,'slides45');
 deck.setAttribute('aria-label','Разбор на слайдах');
 const top=el(deck,'div',null,'slides45-top');el(top,'strong','Разбор на слайдах');
 const count=el(top,'span');count.setAttribute('role','status');
 const card=el(deck,'div',null,'slide45');const title=el(card,'h4');const description=el(card,'p');
 const controls=el(deck,'div',null,'slides45-controls');
 const prev=el(controls,'button','← Назад'),next=el(controls,'button','Далее →');
 prev.type=next.type='button';
 let i=0;
 function render(){count.textContent='Слайд '+(i+1)+' из '+cases.length;title.textContent=cases[i][0];description.textContent=cases[i][1];prev.disabled=i===0;next.disabled=i===cases.length-1}
 prev.onclick=()=>{if(i>0){i--;render();if(prev.disabled)next.focus()}};
 next.onclick=()=>{if(i+1<cases.length){i++;render();if(next.disabled)prev.focus()}};
 render()
}
// Session-only active recall: answers are not inserted until explicitly requested.
// Free text is compared by the learner, never auto-graded or written to course progress.
function recall(list){
 const all=list.map((_,i)=>i),records=new Map();let queue=all.slice(),pos=0;
 const newRound=ids=>{queue=ids.slice();pos=0;for(const id of ids)records.delete(id)};
 function render(host,focus=false){
  host.replaceChildren();
  const deck=el(host,'section',null,'recall47');
  el(deck,'p','Реши без подсказки, затем сравни свой ответ с образцом. Можно отвечать письменно или устно. Эта тренировка не меняет оценки, ответы остаются только в текущем уроке.');
  const status=el(deck,'p',null,'recall47-status');status.setAttribute('role','status');
  const controls=(parent,name,fn,primary=false)=>{const b=el(parent,'button',name,primary?'primary':null);b.type='button';b.onclick=fn;return b};
  if(pos>=queue.length){
   const missed=queue.filter(i=>records.get(i)?.mark===false),done=queue.length-missed.length;
   status.textContent='Подход завершён: понял '+done+' из '+queue.length+', повторить '+missed.length+'.';
   if(missed.length)controls(deck,'Повторить сложные',()=>{newRound(missed);render(host,true)},true);
   controls(deck,'Начать заново',()=>{newRound(all);render(host,true)});
   if(focus){status.tabIndex=-1;status.focus()}return
  }
  const i=queue[pos],[q,a,w]=list[i],r=records.get(i)||{draft:'',revealed:false};records.set(i,r);
  status.textContent='Задание '+(pos+1)+' из '+queue.length;
  const question=el(deck,'h3',q);question.tabIndex=-1;if(focus)question.focus();
  const label=el(deck,'label','Твой ответ (необязательно)'),answer=el(label,'textarea');answer.rows=4;answer.value=r.draft;answer.autocomplete='off';answer.spellcheck=false;answer.setAttribute('autocapitalize','none');
  answer.readOnly=r.revealed;answer.oninput=()=>{r.draft=answer.value;if(reveal)reveal.disabled=!r.draft.trim()};
  let reveal=null;
  const revealModel=()=>{r.revealed=true;render(host);const model=host.querySelector?.('.recall47-model');model?.focus()};
  if(!r.revealed){
   const buttons=el(deck,'div',null,'recall47-actions');
   reveal=controls(buttons,'Сравнить с образцом',revealModel,true);reveal.disabled=!r.draft.trim();
   controls(buttons,'Ответил устно',revealModel);controls(buttons,'Не знаю — показать',revealModel)
  }else{
   const compare=el(deck,'section',null,'recall47-model');compare.tabIndex=-1;
   el(compare,'h4','Образец для сравнения');el(compare,'p',a);if(w)el(compare,'p',w);
   el(compare,'p','Совпадение слов не обязательно. Оцени, передал ли ты правильный смысл.');
   const buttons=el(deck,'div',null,'recall47-actions');
   const mark=knows=>{r.mark=knows;pos++;render(host,true)};
   controls(buttons,'Понял',()=>mark(true),true);controls(buttons,'Нужно повторить',()=>mark(false))
  }
 }
 return render
}
function draw(host,data){
 const {compact=false,type,parts,cards,checks,tasks,mistakes,cases,shelves,tables,visuals=[],extra,relatedLinks=[],sourceLinks=[],topicTasks=tasks,topicChecks=checks}=data;
 const theoryOnly=['i','s','d'].includes(type);
 const root=el(host,'section',null,'guide45 panel39'),id='guide45-'+(++guideId);
 const label=el(root,'h2',compact?'Основное · разбор темы':'Пошаговый разбор','guide45-heading');label.id=id;root.setAttribute('aria-labelledby',id);
 const start=theoryOnly?null:el(root,'button','Начать практику без подсказок','recall47-start');if(start)start.type='button';
 if(extra){
  const block=el(root,'section',null,'foundation45');
  el(block,'h3','Основы темы с нуля');el(block,'p',extra.foundation);
  const deep=compact?detail(block,'Подробно · схема, шаги и типичная ошибка'):block;
  diagram(deep,{title:'Ключевые элементы',rows:extra.flow,sequence:false});
  slideDeck(deep,extra.walkthrough);
  const review=detail(deep,'Проверь, что понял');review.setAttribute('data-reader57','skip');extra.checkpoint.forEach(([q,a])=>{const check=detail(review,q);el(check,'strong',a)});
  el(deep,'h4',extra.misconception[0]);el(deep,'p',extra.misconception[1],'example45')
 }
 const currentParts=compact&&!extra?(type==='et'&&relatedLinks.length?[]:parts.slice(0,1)):[];
 for(const [t,x] of currentParts){el(root,'h3',t);el(root,'p',x)}
 const remaining=compact?parts.slice(currentParts.length):parts;
 const extraReading=remaining.length&&(extra||compact)?detail(root,'Подробно · дополнительное объяснение'):root;
 for(const [t,x] of remaining){el(extraReading,'h3',t);el(extraReading,'p',x)}
 if(compact&&type==='et'&&relatedLinks.length){const links=el(root,'div',null,'guide51-related');el(links,'p','Грамматику повторяй по основным урокам A0; здесь тренируй рабочие фразы.');for(const ref of relatedLinks){const a=el(el(links,'p'),'a',ref.title,'btn');a.href='#'+ref.path}}
 if(data.subnet){
  const lab=el(compact?detail(root,'Подробно · калькулятор подсети'):root,'aside',null,'example45'),label=el(lab,'label','Сравни подсети для 192.168.1.77 '),m=el(label,'select'),bits=el(lab,'p'),octet=el(lab,'div',null,'bits45'),calc=el(lab,'p');
  calc.setAttribute('role','status');octet.setAttribute('aria-hidden','true');
  for(let n=24;n<=30;n++)m.add(new Option('/'+n,n));m.value='28';
  m.onchange=()=>{const k=32-Number(m.value),count=2**k,lo=Math.floor(77/count)*count;
   bits.textContent='11111111 · 11111111 · 11111111 · '+'1'.repeat(8-k)+'0'.repeat(k)+' → 255.255.255.'+(256-count);
   octet.replaceChildren();
   const group=el(octet,'div',null,'bits45-values');for(let j=0;j<8;j++){const bit=el(group,'span',j<8-k?'1':'0',j<8-k?'network45':'host45');bit.title=j<8-k?'Бит сети':'Бит узла'}
   const legend=el(octet,'div',null,'bits45-legend');el(legend,'span','1 — сеть');el(legend,'span','0 — узлы');
   calc.textContent='Битов узла — '+k+'. Адресов в блоке — '+count+'. Сеть .'+lo+', широковещательный адрес .'+(lo+count-1)+'. Для устройств .'+(lo+1)+'–.'+(lo+count-2)+' ('+(count-2)+').'
  };m.onchange()
 }
 if(cases.length&&!compact){const [head,text]=cases[0];el(root,'strong',head);el(root,'p',text,'example45')}
 if(sourceLinks.length){const sourceBox=detail(root,'Источники технических уточнений');el(sourceBox,'p','Официальная документация и стандарты для уточнённых фактов. Ссылки открываются с интернетом; сам урок доступен офлайн.');for(const url of sourceLinks){const a=el(el(sourceBox,'p'),'a',url);a.href=url;a.target='_blank';a.rel='noopener noreferrer'}}

 const steps=el(root,'div',null,'tabs45');
 steps.setAttribute('role','tablist');steps.setAttribute('aria-label','Разделы учебного разбора');
 const body=el(root,'div',null,'body45');body.id=id+'-panel';body.setAttribute('role','tabpanel');body.tabIndex=0;
 const tabs=[];
 function activate(index,focus=false){
  const selected=tabs[index];
  if(selected.button.getAttribute('aria-selected')!=='true'){
   tabs.forEach(({button},j)=>{button.setAttribute('aria-selected',String(index===j));button.tabIndex=index===j?0:-1});
   body.setAttribute('aria-labelledby',selected.button.id);root.classList.toggle('practice-mode47',selected.immersive);
   body.setAttribute('data-reader57',selected.readable?'text':'skip');body.replaceChildren();selected.render(body)
  }
  if(focus)selected.button.focus()
 }
 function tab(label,render,immersive=false,readable=false){
  const b=el(steps,'button',label),index=tabs.length;b.type='button';b.id=id+'-tab'+index;
  b.setAttribute('role','tab');b.setAttribute('aria-controls',body.id);b.setAttribute('aria-selected','false');b.tabIndex=-1;
  tabs.push({button:b,render,immersive,readable});b.onclick=()=>activate(index);
  b.onkeydown=e=>{
   let next=({ArrowRight:(index+1)%tabs.length,ArrowLeft:(index-1+tabs.length)%tabs.length,Home:0,End:tabs.length-1})[e.key];
   if(next!==undefined){e.preventDefault();activate(next,true)}
  }
  return index
 }
 if(compact)tab('Основное',p=>{el(p,'p','Сначала изучи текущую тему. Схемы, подробные примеры и вопросы для повторения открывай по необходимости.');if(cases.length){const [name,text]=cases[0];el(p,'h3',name);el(p,'p',text,'example45')}},false,true);
 if(visuals.length||tables.length)tab('Схемы и таблицы',p=>{
  visuals.forEach(v=>diagram(p,v));
  for(const [title,rows] of tables){const a=el(p,'table');el(a,'caption',title);const g=el(a,'tbody');for(const [x,y] of rows){const tr=el(g,'tr');el(tr,'th',x).scope='row';el(tr,'td',y)}}
 },false,true);
 if(cases.length)tab('Примеры · '+cases.length,p=>{
  slideDeck(p,cases);
  const all=detail(p,'Все примеры текстом');cases.forEach(([x,y],j)=>{el(all,'h4',(j+1)+'. '+x);el(all,'p',y)})
 },false,true);
 if(shelves.length||relatedLinks.length&&!(compact&&type==='et'))tab('Смежные темы',p=>{
  el(p,'p','Не нужно перечитывать целые соседние главы. Открой только ту тему, которая нужна для текущего задания.');
  for(const ref of relatedLinks){const row=el(p,'div',null,'guide51-related');el(row,'small',ref.kind);const a=el(row,'a',ref.title,'btn');a.href='#'+ref.path}

  for(const [name,sections] of shelves){
   const d=detail(p,name);d.ontoggle=()=>{if(!d.open||d.children.length>1)return;
    for(const [t,lines] of sections){el(d,'h3',t);for(const line of Array.isArray(lines)?lines:[lines])el(d,'p',line)}
   }
  }
 });
 if(mistakes.length)tab('На что обратить внимание',p=>mistakes.forEach(([a,b])=>{el(p,'h3',a);el(p,'p',b)}),false,true);
 function quiz(name,list){
  tab(name+' · '+list.length,p=>{
   el(p,'p','Ответь вслух или на бумаге, затем раскрой вопрос и сравни рассуждение. Здесь можно тренироваться без изменения оценок.');
   list.forEach(([q,a,w],j)=>{const d=detail(p,(j+1)+'. '+q);el(d,'strong',a);if(w)el(d,'p',w)})
  })
 }
 const practice=!theoryOnly&&topicTasks.length?tab('Практика по теме · '+topicTasks.length,recall(topicTasks),true):-1;
 if(cards.length)quiz('Карточки',cards);
 if(!theoryOnly&&topicChecks.length)tab('Самопроверка темы · '+topicChecks.length,recall(topicChecks),true);
 const extraQuestions=[],used=new Set([...topicTasks,...topicChecks].map(x=>x[0]));
 for(const item of [...tasks,...checks])if(!used.has(item[0])){used.add(item[0]);extraQuestions.push(item)};
 if(theoryOnly){
  const unique=new Map();for(const item of [...topicChecks,...topicTasks,...extraQuestions])if(!unique.has(item[0]))unique.set(item[0],item);
  const questions=[...unique.values()];
  if(questions.length)tab('Самопроверка · '+questions.length,p=>{el(p,'p','Ответь вслух или на бумаге, затем раскрой образец. Команды и действия выполняй только на своём учебном ПК, не в симуляторе.');
   const question=(host,[q,a,w],i)=>{const d=detail(host,(i+1)+'. '+q);el(d,'strong',a);if(w)el(d,'p',w)};
   questions.slice(0,5).forEach((item,i)=>question(p,item,i));if(questions.length>5){const rest=detail(p,'Остальные вопросы и разборы · '+(questions.length-5));questions.slice(5).forEach((item,i)=>question(rest,item,i+5))}
  });
 }else if(extraQuestions.length)tab('Доп. задания · '+extraQuestions.length,recall(extraQuestions),true);
 // The learner sees the initial explanation before optional practice.
 const opening=root.querySelector('.foundation45')||Array.from(root.children).find(node=>node.tagName==='P');
 if(start){if(opening?.after)opening.after(start);start.hidden=practice<0;start.onclick=()=>{if(practice>=0)activate(practice,true)}};
 activate(0)
}
const englishWatches=new WeakSet();
function show(ctx,m,unit,techRef){
 let path=location.hash.slice(1);const a=ctx.A;
 // The old A0 course changes its lesson in place without updating the URL.
 // Observe only the lesson identifier, not study content or the whole document.
 if(path==='english'||path.startsWith('english/')){
  const root=a.querySelector('#en-body');if(!root)return;
  if(!englishWatches.has(root)&&typeof MutationObserver==='function'){
   englishWatches.add(root);const watch=new MutationObserver(()=>{if(!root.isConnected){watch.disconnect();return}if(/^#english(?:\/|$)/.test(location.hash))show(ctx,m,unit,techRef)});
   watch.observe(root,{attributes:true,attributeFilter:['data-unit']})
  }
  if(!/^(?:day|it)\d+$/.test(root.dataset.unit||''))return;
  path='english/'+root.dataset.unit
 }
 if(a.querySelector('.guide45'))return;
 const match=path.match(/^(lesson\/|sysadmin\/lesson-|study\/read-|dstu\/read\/|english\/day|english\/it|campus\/en-)(\d+)(?:\/.*)?$/);
 if(!match&&path!=='campus'&&path!=='home')return;
 if(!valid(m?.theory45)){
  const l=el(a,'a','Для новых разборов 4.5 обнови офлайн-копию с интернетом. Прежние уроки доступны.','btn guide45');l.href='#ready';a.prepend(l);return
 }
 if(!match)return;
 let i=+match[2],kind=match[1].split('/')[0],type={lesson:'i',sysadmin:'s',study:'s',dstu:'d',english:'e',campus:'e'}[kind];
 if(match[1]==='english/it')type='et';
 if(kind==='study')i=m.sysadmin30.lessons.indexOf(KV38.lesson(i));
 if(kind==='campus'&&!unit?.(i))return;
 if(kind==='campus'&&i>=30){type=i>=270?'t':'g';i=i>=270?i-270:Math.floor((i-30)/10)}
 if(i<(type==='i'?1:0)||(type==='t'?!techRef?.(i)&&i>=50:i>={s:130,i:39,e:30,g:24,d:75,et:6}[type]))return;
 const container=a.querySelector({study:'.reader38',sysadmin:'.sa-reading',lesson:'.reading',dstu:'#booktext',english:'#en-body',campus:'.campus44 .panel39'}[kind]);
 if(!container)return;
 const wrap=document.createElement('div'),target=container.querySelector(':scope > h2,:scope > h1');
 if(kind==='dstu')container.before(wrap);else if(target)target.after(wrap);else container.prepend(wrap);
 draw(wrap,make(m,ctx.C,type,i,unit,techRef));
 try{const key=type+String(i),panel=(window.KVVisual65||window.KVVisual59)?.mount(wrap.querySelector('.guide45'),key);if(panel){const a=el(panel,'a','Открыть схемы этой темы в атласе','btn');a.href='#atlas60/'+key}}catch{}
}
function valid46(t){return t?.revision===1&&Object.keys(t.lessons||{}).length===38&&Array.from({length:38},(_,k)=>extended({theory46:t},'i',k+1)).every(Boolean)}
function sys46Count(t){return t?.revision===1?Array.from({length:130},(_,i)=>extended({sysadmin46:t},'s',i)?1:0).reduce((a,b)=>a+b,0):0}
function validSys46(t){return sys46Count(t)===130&&Object.keys(t.lessons||{}).length===130}
const api=(()=>{return {valid,valid46,validSys46,sys46Count,show,make}})();
api.hasReading53=(m,type,i)=>valid(m?.theory45)&&Boolean(extended(m,type,i));
return api
})();
