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
function make(m,C,type,i,unit){
 const t=m.theory45,Z=t.lessons,sa=m.sysadmin30.lessons;
 const parts=[],cards=[],checks=[],tasks=[],mistakes=[],cases=[],shelves=[],tables=[],visuals=[],seen=new Set();
 const item=(a,q,r,why)=>{if(q&&r&&!a.some(x=>x[0]===q))a.push([q,r,why])};
 const add=(a,q,r,why)=>item(a,q,r,why);
 const explain=(key,title)=>{const [intro,ex,q,r]=Z[key];parts.push([title,intro]);cases.push([title,ex]);add(checks,q,r,ex);add(tasks,q,r)};
 const point=(k,v)=>add(cards,k,v);
 const table=(title,rows)=>{tables.push([title,rows]);rows.forEach(([a,b])=>point(a,b))};
 function read(ref){
  if(seen.has(ref))return;seen.add(ref);const n=+ref.slice(1),d=ref[0]==='d',l=d?m.dstu27.textbook[n]:C.lessons.find(x=>x.id===n);
  if(l)shelves.push([l.title,l.sections.map(s=>d?s:[s.title,[s.text]])])
 }
 function admin(n,main=false){
  const l=sa[n],key='s'+n,[q,a,w]=l.practice;
  if(main)explain(key,'С чего начать');
  else {const [x,y,z,h]=Z[key];cases.push([l.title,x+' '+y]);add(checks,z,h,y)}
  const g=t.gaps[n];if(g){if(main){parts.push(g.slice(0,2));const rows=g[2].split(' → ').map((v,j)=>['Шаг '+(j+1),v]);tables.push(['Как это устроено',rows]);visuals.push({title:'Как это устроено',rows,sequence:true})}cases.push([g[0],g[3]])}
  table(l.title,l.terms);
  mistakes.push(l.error);
  add(tasks,...l.independent);add(tasks,q,a[0],w);add(checks,q,a[0],w);add(checks,...l.independent,l.intro);
  for(const r of l.refs)read(r)
 }
 if(type==='s'||type==='i'){
  let ids;
  if(type==='i'){
   const l=C.lessons.find(x=>x.id===i);seen.add('i'+i);explain('i'+i,l.goal);ids=t.related[i-1];
   const pairs=l.visual.nodes.map(n=>[n.title,n.sub||l.visual.title]);tables.push([l.visual.title,pairs]);visuals.push({title:l.visual.title,rows:pairs,sequence:false});
   m.review[i-1].forEach(([a,b])=>point(a,b));cases.push(['Применение',l.example]);add(tasks,l.task,l.example,l.goal);
   for(const q of l.quiz)add(checks,q.q,q.options[q.correct],q.why);
   ids=[...new Set([...ids,...t.neighbours[ids[0]]])].slice(0,5)
  }else ids=[i,...t.neighbours[i]];
  ids.forEach(n=>admin(n,type==='s'&&n===i));
  const module=m.sysadmin30.modules.findIndex(x=>x[2].includes(ids[0])),lab=m.sysadmin30.labs[module];
  shelves.unshift([lab.title,[['Условия',[lab.case]],['Действия',lab.guide]]]);
  for(const [q,a,w] of lab.steps)add(checks,lab.case+' '+q,a[0],w);
  if(type==='s'&&m.sysadmin.lessons[i])for(const [q,r,,,why] of m.sysadmin.lessons[i].quiz)add(checks,q,r,why)
 }else if(type==='d'){
  const b=m.dstu27,[title,intro,pairs]=b.lessons[i],[note,examples,qs]=b.study.notes[i];
  parts.push(['Сначала разберись в цели',intro],['Как рассуждать',note]);table('Словарь главы',pairs);
  tables.push(['От условия к результату',examples.map(([x,y,z])=>[x,y+' → '+z])]);
  examples.forEach(([x,y,z])=>cases.push([x,y+' → '+z]));
  qs.forEach(([q,r,bad,why])=>{add(checks,q,r,why);mistakes.push([q+' Вариант «'+bad+'»',why]);add(tasks,q,r,why)});
  for(const [j,q,a,why] of b.tasks)if(j===i){add(checks,q,a[0],why);add(tasks,q,a[0],why)}
  pairs.forEach(([a,b])=>add(checks,'Как называется понятие «'+b+'»?',a,intro));
  const chapter=b.study.chapters.find(([a,z])=>i>=a&&i<z);if(chapter)shelves.push([chapter[2],[['Общий принцип',chapter.slice(3).filter(x=>typeof x==='string')]]])
 }else if(type==='e'){
  explain('e'+i,'Смысл фразы');
  const ids=[i,...Array.from({length:5},(_,j)=>Math.floor(i/5)*5+j).filter(j=>j!==i)];
  for(const n of ids){
   const l=m.beginner.lessons[n],[q,r,bad,other,why]=l.quiz,[intro,ex,ask,answer]=Z['e'+n];
   table(l.title,l.words);cases.push([l.title,ex]);mistakes.push([q+' Неверные варианты «'+bad+'», «'+other+'»',why]);
   add(checks,q,r,why);add(checks,ask,answer,intro);add(tasks,l.say,l.phrases.map(a=>a.join(' — ')).join(' • '),l.rule[0]);
   for(const [a,b] of l.phrases){point(a,b);add(checks,'Как сказать «'+b+'»?',a,l.rule[0]);add(tasks,'Переведи «'+a+'»',b,l.rule[1])}
   if(n!==i)shelves.push([l.title,[['Правило',l.rule],['Ситуация',[intro,ex]]]])
  }
 }else if(type==='g'){
  explain('g'+i,'Как строится фраза');
  const samples=Array.from({length:10},(_,k)=>unit(30+i*10+k));
  table('Фразы для тренировки',samples.map(x=>[x[2],x[3]]));
  tables.push(['Что меняется при замене глагола',samples.slice(0,3).map(x=>[x[0],x[1]])]);
  samples.forEach(([name,rule,en,ru],j)=>{
   if(j<4)cases.push([name,ru+' → '+en+' '+rule]);
   add(tasks,ru,en,rule);add(checks,'Скажи по-английски. '+ru,en,rule)
  });
  const related=[[1,2,3,5],[0,2,3,5],[0,3,8,15],[0,2,7,20],[11,12,13,22],[0,6,17,14],[7,8,14,17],[3,6,8,20],[2,6,7,15],[10,5,18,21],[9,18,21,19],[4,13,20,22],[4,13,11,22],[12,4,19,11],[6,15,16,23],[14,8,16,2],[14,7,15,6],[5,6,14,23],[10,19,0,9],[18,6,13,21],[3,7,11,21],[10,20,22,19],[11,20,21,12],[6,14,17,21]][i];
  for(const n of [i,...related]){
   const [x,y,q,r]=Z['g'+n],[name,rule,line,ru]=unit(30+10*n);
   mistakes.push([name,rule]);add(checks,q,r,x);point(q,r);
   if(n!==i)shelves.push([name,[['Сравни конструкции',[x,y,ru+' → '+line,rule]]]])
  }
 }else{
  const [title,units]=m.englishLab.topics[i%20],k=Math.floor(i/20);
  const [name,meaning,analysis,warning]=t.tech[i%20];
  parts.push([name,meaning],['Как понять фразу «'+units[0][1]+'»',analysis],['Ловушка перевода',warning]);
  parts.push([title,units[k][1]+' — '+units[k][2]]);
  for(const n of [k,...[0,1,2,3,4].filter(x=>x!==k)]){
   const [pairs,line,ru]=units[n];table(title+' · '+(n+1),pairs);cases.push([pairs[0][0],line+' — '+ru]);add(tasks,line,ru,pairs.map(x=>x.join(' — ')).join(' • '));
   for(const [a,b] of pairs)add(checks,'Что означает «'+a+'»?',b,line+' — '+ru);
   mistakes.push(['Проверь значение в контексте · '+pairs[0][0],line+' — '+ru]);
  }
 }
 const subnet=type==='i'&&i===2||type==='s'&&[5,125].includes(i)||type==='d'&&[33,34,35,36].includes(i);
 if(subnet)parts.push(t.subnet.slice(0,2),['Откуда берутся границы',t.subnet[2]]);
 return {subnet,parts,visuals,extra:extended(m,type,i),cards:cards.slice(0,20),checks:checks.slice(0,20),tasks:tasks.slice(0,10),mistakes:mistakes.slice(0,5),cases:cases.slice(0,5),shelves,tables:tables.slice(0,5)}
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
function draw(host,data){
 const {parts,cards,checks,tasks,mistakes,cases,shelves,tables,visuals=[],extra}=data;
 const root=el(host,'section',null,'guide45 panel39'),id='guide45-'+(++guideId);
 const label=el(root,'h2','Пошаговый разбор','guide45-heading');label.id=id;root.setAttribute('aria-labelledby',id);
 if(extra){
  const block=el(root,'section',null,'foundation45');
  el(block,'h3','Основы темы с нуля');el(block,'p',extra.foundation);
  diagram(block,{title:'Ключевые элементы',rows:extra.flow,sequence:false});
  slideDeck(block,extra.walkthrough);
  const review=detail(block,'Проверь, что понял');extra.checkpoint.forEach(([q,a])=>{const check=detail(review,q);el(check,'strong',a)});
  el(block,'h4',extra.misconception[0]);el(block,'p',extra.misconception[1],'example45')
 }
 for(const [t,x] of parts){el(root,'h3',t);el(root,'p',x)}
 if(data.subnet){
  const lab=el(root,'aside',null,'example45'),label=el(lab,'label','Сравни подсети для 192.168.1.77 '),m=el(label,'select'),bits=el(lab,'p'),octet=el(lab,'div',null,'bits45'),calc=el(lab,'p');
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
 if(cases.length){const [head,text]=cases[0];el(root,'strong',head);el(root,'p',text,'example45')}
 const steps=el(root,'div',null,'tabs45');
 steps.setAttribute('role','tablist');steps.setAttribute('aria-label','Разделы учебного разбора');
 const body=el(root,'div',null,'body45');body.id=id+'-panel';body.setAttribute('role','tabpanel');body.tabIndex=0;
 const tabs=[];
 function activate(index,focus=false){
  const selected=tabs[index];
  if(selected.button.getAttribute('aria-selected')!=='true'){
   tabs.forEach(({button},j)=>{button.setAttribute('aria-selected',String(index===j));button.tabIndex=index===j?0:-1});
   body.setAttribute('aria-labelledby',selected.button.id);
   body.replaceChildren();selected.render(body)
  }
  if(focus)selected.button.focus()
 }
 function tab(label,render){
  const b=el(steps,'button',label),index=tabs.length;b.type='button';b.id=id+'-tab'+index;
  b.setAttribute('role','tab');b.setAttribute('aria-controls',body.id);b.setAttribute('aria-selected','false');b.tabIndex=-1;
  tabs.push({button:b,render});b.onclick=()=>activate(index);
  b.onkeydown=e=>{
   let next=({ArrowRight:(index+1)%tabs.length,ArrowLeft:(index-1+tabs.length)%tabs.length,Home:0,End:tabs.length-1})[e.key];
   if(next!==undefined){e.preventDefault();activate(next,true)}
  }
 }
 if(visuals.length||tables.length)tab('Схемы и таблицы',p=>{
  visuals.forEach(v=>diagram(p,v));
  for(const [title,rows] of tables){const a=el(p,'table');el(a,'caption',title);const g=el(a,'tbody');for(const [x,y] of rows){const tr=el(g,'tr');el(tr,'th',x).scope='row';el(tr,'td',y)}}
 });
 tab('Примеры · '+cases.length,p=>{
  slideDeck(p,cases);
  const all=detail(p,'Все примеры текстом');cases.forEach(([x,y],j)=>{el(all,'h4',(j+1)+'. '+x);el(all,'p',y)})
 });
 if(shelves.length)tab('Смежные главы',p=>{
  el(p,'p','Материалы других тем доступны здесь же. Открой нужный раздел, если встретилось незнакомое понятие.');
  for(const [name,sections] of shelves){
   const d=detail(p,name);d.ontoggle=()=>{if(!d.open||d.children.length>1)return;
    for(const [t,lines] of sections){el(d,'h3',t);for(const line of Array.isArray(lines)?lines:[lines])el(d,'p',line)}
   }
  }
 });
 tab('На что обратить внимание',p=>mistakes.forEach(([a,b])=>{el(p,'h3',a);el(p,'p',b)}));
 function quiz(name,list){
  tab(name+' · '+list.length,p=>{
   el(p,'p','Ответь вслух или на бумаге, затем раскрой вопрос и сравни рассуждение. Здесь можно тренироваться без изменения оценок.');
   list.forEach(([q,a,w],j)=>{const d=detail(p,(j+1)+'. '+q);el(d,'strong',a);if(w)el(d,'p',w)})
  })
 }
 quiz('Задачи',tasks);quiz('Карточки',cards);quiz('Самопроверка',checks);activate(0)
}
const englishWatches=new WeakSet();
function show(ctx,m,unit){
 let path=location.hash.slice(1);const a=ctx.A;
 // The old A0 course changes its lesson in place without updating the URL.
 // Observe only the lesson identifier, not study content or the whole document.
 if(path==='english'||path.startsWith('english/')){
  const root=a.querySelector('#en-body');if(!root)return;
  if(!englishWatches.has(root)&&typeof MutationObserver==='function'){
   englishWatches.add(root);const watch=new MutationObserver(()=>{if(!root.isConnected){watch.disconnect();return}if(/^#english(?:\/|$)/.test(location.hash))show(ctx,m,unit)});
   watch.observe(root,{attributes:true,attributeFilter:['data-unit']})
  }
  if(!/^day\d+$/.test(root.dataset.unit||''))return;
  path='english/'+root.dataset.unit
 }
 if(a.querySelector('.guide45'))return;
 const match=path.match(/^(lesson\/|sysadmin\/lesson-|study\/read-|dstu\/read\/|english\/day|campus\/en-)(\d+)(?:\/.*)?$/);
 if(!match&&path!=='campus'&&path!=='home')return;
 if(!valid(m?.theory45)){
  const l=el(a,'a','Для новых разборов 4.5 обнови офлайн-копию с интернетом. Прежние уроки доступны.','btn guide45');l.href='#ready';a.prepend(l);return
 }
 if(!match)return;
 let i=+match[2],kind=match[1].split('/')[0],type={lesson:'i',sysadmin:'s',study:'s',dstu:'d',english:'e',campus:'e'}[kind];
 if(kind==='study')i=m.sysadmin30.lessons.indexOf(KV38.lesson(i));
 if(kind==='campus'&&i>=30){type=i>=270?'t':'g';i=i>=270?i-270:Math.floor((i-30)/10)}
 if(i<(type==='i'?1:0)||i>={s:130,i:39,e:30,g:24,t:50,d:75}[type])return;
 const container=a.querySelector({study:'.reader38',sysadmin:'.sa-reading',lesson:'.reading',dstu:'#booktext',english:'[data-unit^=day]',campus:'.campus44 .panel39'}[kind]);
 if(!container)return;
 const wrap=document.createElement('div'),target=container.querySelector(':scope > h2,:scope > h1');
 if(kind==='dstu')container.before(wrap);else if(target)target.after(wrap);else container.prepend(wrap);
 draw(wrap,make(m,ctx.C,type,i,unit))
}
function valid46(t){return t?.revision===1&&Object.keys(t.lessons||{}).length===38&&Array.from({length:38},(_,k)=>extended({theory46:t},'i',k+1)).every(Boolean)}
function validSys46(t){const required=[1,2,3,5,6,7,8,9,10,14,20,21,22,23,26,27,28,32,33,85];return t?.revision===1&&required.every(i=>extended({sysadmin46:t},'s',i))&&Object.keys(t.lessons||{}).every(k=>/^s(?:0|[1-9]\d{0,2})$/.test(k)&&+k.slice(1)<130&&extended({sysadmin46:t},'s',+k.slice(1)))}
return {valid,valid46,validSys46,show,make}
})();
