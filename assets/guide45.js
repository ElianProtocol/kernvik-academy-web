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
function make(m,C,type,i,unit){
 const t=m.theory45,Z=t.lessons,sa=m.sysadmin30.lessons;
 const parts=[],cards=[],checks=[],tasks=[],mistakes=[],cases=[],shelves=[],tables=[],seen=new Set();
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
  const g=t.gaps[n];if(g){if(main){parts.push(g.slice(0,2));tables.push(['Как это устроено',g[2].split(' → ').map((v,j)=>['Шаг '+(j+1),v])])}cases.push([g[0],g[3]])}
  table(l.title,l.terms);
  mistakes.push(l.error);
  add(tasks,...l.independent);add(tasks,q,a[0],w);add(checks,q,a[0],w);add(checks,...l.independent,l.intro);
  for(const r of l.refs)read(r)
 }
 if(type==='s'||type==='i'){
  let ids;
  if(type==='i'){
   const l=C.lessons.find(x=>x.id===i);seen.add('i'+i);explain('i'+i,l.goal);ids=t.related[i-1];
   const pairs=l.visual.nodes.map(n=>[n.title,n.sub||l.visual.title]);tables.push([l.visual.title,pairs]);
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
 return {subnet,parts,cards:cards.slice(0,20),checks:checks.slice(0,20),tasks:tasks.slice(0,10),mistakes:mistakes.slice(0,5),cases:cases.slice(0,5),shelves,tables:tables.slice(0,5)}
}
function draw(host,data){
 const {parts,cards,checks,tasks,mistakes,cases,shelves,tables}=data;
 const root=el(host,'section',null,'guide45 panel39');
 el(root,'small','4.5   /   ПОШАГОВЫЙ РАЗБОР','tag39');
 for(const [t,x] of parts){el(root,'h3',t);el(root,'p',x)}
 if(data.subnet){
  const lab=el(root,'aside',null,'example45'),label=el(lab,'label','Сравни подсети для 192.168.1.77 '),m=el(label,'select'),bits=el(lab,'p'),calc=el(lab,'p');
  for(let n=24;n<=30;n++)m.add(new Option('/'+n,n));m.value='28';
  m.onchange=()=>{const k=32-Number(m.value),count=2**k,lo=Math.floor(77/count)*count;
   bits.textContent='11111111 · 11111111 · 11111111 · '+'1'.repeat(8-k)+'0'.repeat(k)+' → 255.255.255.'+(256-count);
   calc.textContent='Битов узла — '+k+'. Адресов в блоке — '+count+'. Сеть .'+lo+', широковещательный адрес .'+(lo+count-1)+'. Для устройств .'+(lo+1)+'–.'+(lo+count-2)+' ('+(count-2)+').'
  };m.onchange()
 }
 const [head,text]=cases[0];el(root,'strong',head);el(root,'p',text,'example45');
 const steps=el(root,'div',null,'tabs45');
 const body=el(root,'div',null,'body45');
 const tabs=[];
 function tab(label,fn){
  const b=el(steps,'button',label);b.type='button';tabs.push(b);b.onclick=()=>{
   const active=b.getAttribute('aria-expanded')==='true';body.replaceChildren();
   tabs.forEach(a=>a.setAttribute('aria-expanded','false'));if(active)return;
   b.setAttribute('aria-expanded','true');fn(body)
  }
 }
 tab('Схемы и таблицы',p=>{for(const [title,rows] of tables){el(p,'h3',title);const a=el(p,'table');for(const [x,y] of rows){const tr=el(a,'tr');el(tr,'th',x).scope='row';el(tr,'td',y)}}});
 tab('Примеры · '+cases.length,p=>{cases.forEach(([x,y],j)=>{el(p,'h3',(j+1)+'. '+x);el(p,'p',y)})});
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
 quiz('Задачи',tasks);quiz('Карточки',cards);quiz('Самопроверка',checks)
}
function show(ctx,m,unit){
 const path=location.hash.slice(1),a=ctx.A;if(a.querySelector('.guide45'))return;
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
return {valid,show,make}
})();
