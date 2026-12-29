/* KERNVIK knowledge map. The graph is a read-only projection of the authenticated
   private mapping and existing lesson completions. Only visual preferences are stored locally. */
'use strict';
window.KVKnowledge49=(()=>{
 let media={},dispose=()=>{};
 const NS='http://www.w3.org/2000/svg';
 const el=(p,t,v,c)=>{const a=document.createElement(t);if(c)a.className=c;if(v!=null)a.textContent=String(v);p.append(a);return a};
 const svg=(p,t,attrs={})=>{const a=document.createElementNS(NS,t);for(const [k,v] of Object.entries(attrs))a.setAttribute(k,String(v));p.append(a);return a};
 const link=(p,t,h,c='btn')=>{const a=el(p,'a',t,c);a.href='#'+h;return a};
 const button=(p,t,fn,c='ghost')=>{const b=el(p,'button',t,c);b.type='button';b.onclick=fn;return b};
 const labels={learned:'Освоено по урокам',ready:'Готов к изучению',blocked:'Есть предпосылки',direct:'Пройден напрямую',shared:'Темы покрыты',partial:'Частично покрыто',remaining:'Не покрыто'};
 const colors=['#73d4f1','#c4a4ff','#f2bd6d','#75dbae','#ee91bb','#9cbafa','#a9d879','#fbb19a','#93c5fd','#deaaee'];
 const fills={learned:'#5ee0ad',ready:'#79c8ff',blocked:'#eab56d'};
 const groupsOf=skills=>[...new Set(skills.map(s=>s.group))];
 const lessonPath=id=>/^s\d+$/.test(id)?'sysadmin/lesson-'+Number(id.slice(1)):/^i\d+$/.test(id)?'lesson/'+Number(id.slice(1)):null;
 const lessonTitle=(id,ctx)=>{const n=Number(id.slice(1));return id[0]==='s'?(media.sysadmin30?.lessons?.[n]?.title||'Сисадминство · урок '+(n+1)):(ctx.C?.lessons?.find(x=>x.id===n)?.title||'ИБ · урок '+n)};
 const lower=x=>String(x||'').toLocaleLowerCase('ru').trim();
 const cut=(s,n)=>Array.from(s).length>n?Array.from(s).slice(0,n-1).join('')+'…':s;
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function matches(skill,query='',group='',status='all'){
  if(group&&skill.group!==group)return false;
  if(status==='remaining'?skill.status==='learned':status!=='all'&&skill.status!==status)return false;
  return !lower(query)||lower(skill.title+' '+skill.group+' '+skill.description).includes(lower(query))
 }
 // A deterministic clustered force layout: prerequisites attract each other,
 // circles repel, and topical anchors maintain a recognizable graph on every device.
 function layout(skills){
  const groups=groupsOf(skills),groupIndex=new Map(groups.map((g,i)=>[g,i])),bins=new Map(groups.map(g=>[g,[]]));
  for(const s of skills)bins.get(s.group).push(s);
  const maximum=Math.max(1,...Array.from(bins.values(),x=>x.length));
  const ring=groups.length>1?Math.max(300,(36*Math.sqrt(maximum)+42)/Math.sin(Math.PI/groups.length)):0;
  const centers=new Map(groups.map((g,i)=>[g,{x:ring*Math.cos(i*2*Math.PI/groups.length-Math.PI/2),y:ring*Math.sin(i*2*Math.PI/groups.length-Math.PI/2)}]));
  const degrees=new Map(skills.map(s=>[s.id,s.prerequisites.length]));
  for(const s of skills)for(const p of s.prerequisites)degrees.set(p,(degrees.get(p)||0)+1);
  const nodes=[],byId=new Map();
  for(const [g,list] of bins){
   const c=centers.get(g);
   list.forEach((s,i)=>{const angle=i*2.399963,rad=i===0?0:64*Math.sqrt(i),n={...s,x:c.x+rad*Math.cos(angle),y:c.y+rad*Math.sin(angle),vx:0,vy:0,r:clamp(9+Math.sqrt(degrees.get(s.id)||0)*1.8,9,20),color:colors[groupIndex.get(g)%colors.length],anchor:c};nodes.push(n);byId.set(n.id,n)})
  }
  const edges=[];for(const n of nodes)for(const p of n.prerequisites){const from=byId.get(p);if(from)edges.push({from,to:n,id:p+'→'+n.id})}
  const steps=nodes.length>300?28:nodes.length>180?48:72;
  for(let k=0;k<steps;k++){
   for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){
    const a=nodes[i],b=nodes[j];let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
    if(d<.001){dx=(j-i)*.37;dy=.19;d=Math.hypot(dx,dy)}
    const min=a.r+b.r+62,f=d<min?(min-d)*.09:Math.min(1.6,420/(d*d)),qx=dx/d*f,qy=dy/d*f;
    a.vx-=qx;a.vy-=qy;b.vx+=qx;b.vy+=qy
   }
   for(const {from:a,to:b} of edges){const dx=b.x-a.x,dy=b.y-a.y,d=Math.max(.1,Math.hypot(dx,dy)),target=112,f=a.group===b.group?clamp((d-target)*.012,-1.5,2.2):0.10;a.vx+=dx/d*f;a.vy+=dy/d*f;b.vx-=dx/d*f;b.vy-=dy/d*f}
   for(const n of nodes){n.vx+=(n.anchor.x-n.x)*.011;n.vy+=(n.anchor.y-n.y)*.011;n.x+=clamp(n.vx,-18,18);n.y+=clamp(n.vy,-18,18);n.vx*=.72;n.vy*=.72}
  }
  // Final gentle collision pass, independent of edge density.
  for(let k=0;k<6;k++)for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){
   const a=nodes[i],b=nodes[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.max(.001,Math.hypot(dx,dy)),need=a.r+b.r+28;
   if(d<need){const f=(need-d)/2;a.x-=dx/d*f;a.y-=dy/d*f;b.x+=dx/d*f;b.y+=dy/d*f}
  }
  const clusters=groups.map((g,i)=>{const a=nodes.filter(n=>n.group===g);return {group:g,color:colors[i%colors.length],x:a.reduce((v,n)=>v+n.x,0)/a.length,y:Math.min(...a.map(n=>n.y-n.r))-38}})
  return {nodes,edges,clusters,byId}
 }
 function fitTransform(nodes,w,h){
  if(!nodes.length)return {x:w/2,y:h/2,k:1};
  const minX=Math.min(...nodes.map(n=>n.x-n.r-32)),maxX=Math.max(...nodes.map(n=>n.x+n.r+32)),minY=Math.min(...nodes.map(n=>n.y-n.r-44)),maxY=Math.max(...nodes.map(n=>n.y+n.r+44));
  const k=clamp(Math.min((w-42)/Math.max(1,maxX-minX),(h-42)/Math.max(1,maxY-minY)),.035,1.8);
  return {k,x:w/2-(minX+maxX)/2*k,y:h/2-(minY+maxY)/2*k}
 }
 function zoomTransform(t,k,p){
  const next=clamp(k,.035,5),factor=next/t.k;
  return {k:next,x:p.x-(p.x-t.x)*factor,y:p.y-(p.y-t.y)*factor}
 }
 const prefKey='kv-knowledge-map-view-v1';
 const defaults=()=>({spacing:1.3,labels:'auto',edges:'auto'});
 function settings(raw){
  const d=defaults();if(!raw||typeof raw!=='object')return d;
  return {spacing:Number.isFinite(raw.spacing)?clamp(raw.spacing,1,3):d.spacing,
   labels:['auto','all','focus'].includes(raw.labels)?raw.labels:d.labels,
   edges:['auto','all','local','none'].includes(raw.edges)?raw.edges:d.edges}
 }
 function loadPrefs(){try{return settings(JSON.parse(window.localStorage.getItem(prefKey)))}catch{return defaults()}}
 function savePrefs(p){try{window.localStorage.setItem(prefKey,JSON.stringify(settings(p)))}catch{}}
 // Text is placed in viewport pixels, never scaled down with the graph.
 // Avoid both other captions and actual node circles; skip what does not fit.
 const overlaps=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 function labelPositions(candidates,obstacles,w,h){
  const placed=[],occupied=[...obstacles];
  for(const a of candidates){
   const tw=a.width+8,th=19,r=a.r+5;
   const options=[{x:a.x-tw/2,y:a.y+r},{x:a.x+r,y:a.y-th/2},{x:a.x-tw-r,y:a.y-th/2},{x:a.x-tw/2,y:a.y-r-th}];
   const box=options.map(p=>({...p,w:tw,h:th})).find(b=>b.x>=4&&b.y>=4&&b.x+b.w<=w-4&&b.y+b.h<=h-4&&!occupied.some(o=>overlaps(b,o)));
   if(box){occupied.push(box);placed.push({...a,box})}
  }
  return placed
 }
 function addLesson(p,id,ctx,state,extra=''){
  const path=lessonPath(id);if(!path)return;
  const a=link(p,lessonTitle(id,ctx),path,'k49-lesson-link');
  el(a,'small',id[0]==='s'?'Сисадминство':'Информационная безопасность','k49-lesson-course');
  if(state){const badge=el(a,'small',labels[state]||state,'k49-state '+state);if(extra)badge.title=extra}
  return a
 }
 const chip=(p,s)=>el(p,'span',labels[s]||s,'k49-state '+s);
 function guideMessage(root){
  const card=el(root,'section',null,'k49-card');el(card,'h2','Карта знаний пока не сохранена');
  el(card,'p','Обнови защищённую учебную копию с интернетом. Старые уроки, прогресс и скачанные материалы останутся доступны.');
  link(card,'Проверить офлайн-копию','ready','btn primary')
 }
 function overview(root,model){
  const summary=model.summary,grid=el(root,'div',null,'k49-summary');
  const metrics=[['Уникальных навыков',summary.total],['Освоено по урокам',summary.learned],['Осталось',summary.remaining],['Готово к изучению',model.skills.filter(s=>s.status==='ready').length]];
  for(const [title,value] of metrics){const c=el(grid,'div',null,'k49-card k49-metric');el(c,'small',title);el(c,'strong',value)}
  const progress=el(root,'section',null,'k49-card k49-progress');el(progress,'h2','Покрытие карты знаний');const row=el(progress,'div',null,'k49-row');el(row,'strong',summary.percent+'%');el(row,'span',summary.learned+' из '+summary.total+' отдельных навыков');const meter=el(progress,'progress');meter.max=Math.max(1,summary.total);meter.value=summary.learned;meter.setAttribute('aria-label','Освоено навыков по завершённым урокам');
  el(progress,'p','«Освоено по урокам» означает связь с непосредственно завершённым уроком после изучения и проверки знаний. Это не отдельный экзамен и не подтверждение профессиональной квалификации. Перенос покрытия не завершает урок, не начисляет оценки и не меняет прежний прогресс.','k49-note')
 }
 function courseSummary(root,model){
  const section=el(root,'section',null,'k49-card');el(section,'h2','Перекрытие двух курсов');el(section,'p','Каждая карточка учитывает только уроки своего курса. Покрытие связанных навыков отделено от прямого завершения.');
  const grid=el(section,'div',null,'k49-courses');
  for(const [key,title] of [['s','Системное администрирование'],['i','Информационная безопасность']]){
   const c=model.summary.courses[key],card=el(grid,'div',null,'k49-course');el(card,'h3',title);el(card,'p',c.direct+' / '+c.total+' пройдено напрямую');
   const bar=el(card,'div',null,'k49-segments');bar.setAttribute('role','img');bar.setAttribute('aria-label',['direct','shared','partial','remaining'].map(k=>labels[k]+': '+c[k]).join('; '));
   for(const k of ['direct','shared','partial','remaining'])if(c[k]){const s=el(bar,'span',null,k);s.style.flex=String(c[k]);s.title=labels[k]+': '+c[k]}
   const values=el(card,'div',null,'k49-course-values');for(const k of ['direct','shared','partial','remaining']){const item=el(values,'div');chip(item,k);el(item,'strong',c[k])}
   link(card,key==='s'?'Открыть курс сисадминства':'Открыть курс ИБ',key==='s'?'sysadmin':'ib')
  }
 }
 function recommendations(root,model,select){
  const card=el(root,'section',null,'k49-card');el(card,'h2','С чего начать');const by=new Map(model.skills.map(s=>[s.id,s]));
  const items=model.recommendations.map(id=>by.get(id)).filter(Boolean);
  if(!items.length)el(card,'p','Нет новых готовых рекомендаций. Используй карту, чтобы просмотреть оставшиеся связи.');
  const list=el(card,'div',null,'k49-recs');
  items.slice(0,8).forEach(s=>{const b=button(list,s.title,()=>select(s.id),'k49-rec');el(b,'small',s.group+' · '+labels[s.status])});
  const review=(model.review||[]).map(id=>by.get(id)).filter(Boolean);
  if(review.length){el(card,'h3','Темы для повторения');el(card,'p','Связаны с уроками, где была недавняя ошибка. Это не означает, что именно этот навык потерян или что весь урок нужно проходить заново.','k49-note');const group=el(card,'div',null,'k49-recs');review.slice(0,8).forEach(s=>button(group,s.title,()=>select(s.id),'k49-rec'))}
 }
 function gapPage(root,model,mapping,ctx){
  courseSummary(root,model);
  recommendations(root,model,id=>{location.hash='knowledge49/skill-'+encodeURIComponent(id)});
  const card=el(root,'section',null,'k49-card');el(card,'h2','Пробелы по урокам');
  const controls=el(card,'div',null,'k49-controls');
  const makeSelect=(title,opts)=>{const l=el(controls,'label',title);const s=el(l,'select');for(const [id,label] of opts){const o=el(s,'option',label);o.value=id}s.value=opts[0][0];return s};
  const course=makeSelect('Курс',[['all','Оба курса'],['s','Сисадминство'],['i','ИБ']]),state=makeSelect('Состояние',[['missing','Есть пробелы'],['all','Все уроки'],['direct',labels.direct],['shared',labels.shared],['partial',labels.partial],['remaining',labels.remaining]]);
  const searchLabel=el(controls,'label','Найти урок'),search=el(searchLabel,'input');search.type='search';search.placeholder='Название урока';
  const output=el(card,'p',null,'k49-live');output.setAttribute('role','status');const list=el(card,'div',null,'k49-gaps-list');let limit=24;
  const by=new Map(model.skills.map(s=>[s.id,s]));
  function paint(){
   list.replaceChildren();const entries=Object.entries(model.lessons).filter(([id,v])=>(course.value==='all'||id[0]===course.value)&&(state.value==='all'||state.value==='missing'&&['partial','remaining'].includes(v.state)||v.state===state.value)&&(!lower(search.value)||lower(lessonTitle(id,ctx)).includes(lower(search.value))));
   entries.sort((a,b)=>a[0][0].localeCompare(b[0][0])||Number(a[0].slice(1))-Number(b[0].slice(1)));output.textContent='Подходит '+entries.length+' уроков';
   for(const [id,v] of entries.slice(0,limit)){
    const row=el(list,'article',null,'k49-gap');const head=el(row,'div',null,'k49-row');addLesson(head,id,ctx,v.state);el(row,'p',v.learned+' / '+v.total+' связанных навыков');
    if(v.missing.length){const tags=el(row,'div',null,'k49-tags');for(const missing of v.missing){const s=by.get(missing);if(s)link(tags,s.title,'knowledge49/skill-'+encodeURIComponent(s.id),'k49-tag')}}
    else if(v.state==='shared')el(row,'p','Все связанные навыки покрыты. Урок всё ещё не завершён напрямую.','k49-note')
   }
   if(!entries.length)el(list,'p','Нет уроков по выбранным фильтрам.');
   if(entries.length>limit)button(list,'Показать ещё '+Math.min(24,entries.length-limit),()=>{limit+=24;paint()})
  }
  for(const c of [course,state])c.onchange=()=>{limit=24;paint()};search.oninput=()=>{limit=24;paint()};paint()
 }
 function graphPage(root,model,mapping,ctx,initial){
  const graph=layout(model.skills),by=graph.byId,preferences=loadPrefs(),skillLessons=new Map(graph.nodes.map(n=>[n.id,[]])),dependent=new Map(graph.nodes.map(n=>[n.id,[]]));
  for(const [id,ids] of Object.entries(mapping.lessons))for(const skill of ids)skillLessons.get(skill)?.push(id);
  for(const e of graph.edges)dependent.get(e.from.id).push(e.to.id);
  const card=el(root,'section',null,'k49-card k49-map-card');el(card,'h2','Связанная карта навыков');el(card,'p','Каждый узел — один навык. Связь от одного узла к другому означает предпосылку. Касайся узла или связи для подробностей, перемещай карту и меняй масштаб.');
  const controls=el(card,'div',null,'k49-controls');
  function selectControl(title,opts,parent=controls){const l=el(parent,'label',title),s=el(l,'select');opts.forEach(([id,label])=>{const o=el(s,'option',label);o.value=id});s.value=opts[0][0];return s}
  const filter=selectControl('Показать',[['all','Все навыки'],['learned','Освоенные'],['remaining','Оставшиеся'],['ready','Готовые к изучению'],['blocked','С предпосылками']]);
  const group=selectControl('Направление',[['','Все направления'],...groupsOf(model.skills).map(x=>[x,x])]);
  const findLabel=el(controls,'label','Найти навык'),find=el(findLabel,'input');find.type='search';find.placeholder='Например, DNS';
  const settingsPanel=el(card,'details',null,'k49-settings');el(settingsPanel,'summary','Настройки карты · расстояние, подписи, связи');
  const settingsGrid=el(settingsPanel,'div',null,'k49-controls k49-options');
  const spacingLabel=el(settingsGrid,'label','Расстояние между навыками'),spacingRow=el(spacingLabel,'div',null,'k49-range-row'),spacing=el(spacingRow,'input');spacing.type='range';spacing.min='100';spacing.max='300';spacing.step='5';spacing.value=String(Math.round(preferences.spacing*100));spacing.setAttribute('aria-label','Расстояние между навыками');
  const spacingValue=el(spacingRow,'output',spacing.value+'%');
  const nameMode=selectControl('Подписи',[['auto','Автоматически'],['all','Больше подписей'],['focus','Только выбранный и его связи']],settingsGrid);nameMode.value=preferences.labels;
  const edgeMode=selectControl('Линии связей',[['auto','Автоматически'],['all','Все связи'],['local','Только выбранные'],['none','Скрыть связи']],settingsGrid);edgeMode.value=preferences.edges;
  el(settingsPanel,'p','Раздвигай узлы без изменения масштаба. Подписи появляются при приближении и не перекрывают друг друга. Настройки сохраняются на этом устройстве.','k49-note');
  button(settingsPanel,'Сбросить настройки',()=>{Object.assign(preferences,defaults());spacing.value=String(preferences.spacing*100);spacingValue.textContent=spacing.value+'%';nameMode.value=preferences.labels;edgeMode.value=preferences.edges;geometry();savePrefs(preferences);fit()});
  const legend=el(card,'div',null,'k49-legend');for(const mode of ['learned','ready','blocked']){const item=el(legend,'span');el(item,'i',null,mode);el(item,'span',labels[mode])}el(legend,'span','Цвет обводки — направление');
  const groupNav=el(card,'div',null,'k49-group-nav');groupNav.setAttribute('aria-label','Быстрый выбор направления');
  for(const [i,title] of groupsOf(model.skills).entries()){const b=button(groupNav,title,()=>{group.value=group.value===title?'':title;changeFilter()},'k49-group-btn');b.style.setProperty?.('--group-color',colors[i%colors.length]);b.setAttribute('data-group',title);b.setAttribute('aria-pressed','false')}
  const bridge=el(card,'div',null,'k49-map-layout'),canvas=el(bridge,'section',null,'k49-canvas'),wrap=el(canvas,'div',null,'k49-svg-wrap');
  const view=svg(wrap,'svg',{role:'group','aria-label':'Интерактивная сеть навыков. Стрелки перемещают карту, плюс и минус меняют масштаб, ноль показывает все узлы.','tabindex':0,viewBox:'0 0 1000 640','preserveAspectRatio':'xMidYMid meet'});
  const defs=svg(view,'defs'),marker=svg(defs,'marker',{id:'k49-arrow',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:6,markerHeight:6,orient:'auto-start-reverse'});svg(marker,'path',{d:'M0 0 L10 5 L0 10z',fill:'#92dfff'});
  const g=svg(view,'g'),edgeLayer=svg(g,'g',{class:'k49-edges'}),nodeLayer=svg(g,'g',{class:'k49-nodes'}),captionLayer=svg(view,'g',{class:'k49-caption-layer','aria-hidden':'true'});
  const edgeEls=new Map(),nodeEls=new Map(),edgePaths=new Map(),baseNodes=new Map(graph.nodes.map(n=>[n.id,{x:n.x,y:n.y}])),baseClusters=graph.clusters.map(c=>({...c}));
  function edgePath(edge){const {from:a,to:b}=edge,dx=b.x-a.x,dy=b.y-a.y,len=Math.max(.001,Math.hypot(dx,dy)),u=dx/len,v=dy/len;return 'M '+(a.x+u*(a.r+4))+' '+(a.y+v*(a.r+4))+' L '+(b.x-u*(b.r+5))+' '+(b.y-v*(b.r+5))}
  function geometry(){
   for(const n of graph.nodes){const p=baseNodes.get(n.id);n.x=p.x*preferences.spacing;n.y=p.y*preferences.spacing;nodeEls.get(n.id).setAttribute('transform','translate('+n.x+' '+n.y+')')}
   for(const e of graph.edges)for(const p of edgePaths.get(e.id))p.setAttribute('d',edgePath(e))
  }
  for(const edge of graph.edges){
   const {from:a,to:b}=edge,eg=svg(edgeLayer,'g',{class:'k49-edge',role:'button','aria-label':'Предпосылка: '+a.title+' → '+b.title,'aria-pressed':false,'data-edge':edge.id});
   const d=edgePath(edge);edgePaths.set(edge.id,[svg(eg,'path',{d,class:'k49-edge-visible'}),svg(eg,'path',{d,class:'k49-edge-hit'})]);
   svg(eg,'title').textContent=a.title+' → '+b.title;eg.addEventListener('click',e=>{if(e.detail===0)selectEdge(edge)});edgeEls.set(edge.id,eg)
  }
  for(const n of graph.nodes){
   const node=svg(nodeLayer,'g',{class:'k49-node '+n.status,transform:'translate('+n.x+' '+n.y+')',role:'button',tabindex:-1,'aria-label':n.title+' · '+labels[n.status],'aria-pressed':false,'data-skill':n.id});
   svg(node,'circle',{r:n.r+10,class:'k49-node-hit'});svg(node,'circle',{r:n.r+3,stroke:n.color,class:'k49-node-ring'});svg(node,'circle',{r:n.r,fill:'#142233',class:'k49-node-body',stroke:fills[n.status]||'#fff'});
   if(n.status==='learned')svg(node,'path',{d:'M -4 0 L -1 3 L 5 -4',class:'k49-node-symbol',stroke:fills.learned});
   else if(n.status==='blocked')svg(node,'path',{d:'M -4 0 L 4 0',class:'k49-node-symbol',stroke:fills.blocked});
   else svg(node,'circle',{r:3,fill:fills.ready});
   svg(node,'title').textContent=n.title+' · '+labels[n.status];node.addEventListener('click',e=>{if(e.detail===0)choose(n.id)});nodeEls.set(n.id,node);node.addEventListener('pointerenter',()=>{hovered=n.id;paintCaptions()});node.addEventListener('pointerleave',()=>{hovered=null;paintCaptions()})
  }
  geometry();
  const overlay=el(canvas,'div',null,'k49-map-tools');const scaleLabel=el(overlay,'span',null,'k49-scale');scaleLabel.setAttribute('aria-live','off');
  let size={w:1000,h:640},transform=fitTransform(graph.nodes,1000,640),visible=graph.nodes,chosen=null,chosenEdge=null,keyboardNode=null,focusId=null;
  const fit=()=>{transform=fitTransform(visible,size.w,size.h);apply()};
  let hovered=null,measure=null;
  try{measure=document.createElement('canvas').getContext('2d')}catch{}
  const widths=new Map();
  function textWidth(text,kind){
   const key=kind+':'+text;if(widths.has(key))return widths.get(key);
   let w=Array.from(text).length*9;
   if(measure){measure.font=(kind==='group'?'800':'650')+' 13px system-ui';w=Math.ceil(measure.measureText(text).width)}
   widths.set(key,w);return w
  }
  function paintCaptions(){
   captionLayer.replaceChildren();
   const k=transform.k,point=n=>({x:transform.x+n.x*k,y:transform.y+n.y*k,r:n.r*k+2});
   const onScreen=p=>p.x>=0&&p.x<=size.w&&p.y>=0&&p.y<=size.h;
   const candidates=[],obstacles=[{x:Math.max(0,size.w-260),y:Math.max(0,size.h-64),w:260,h:64}],selected=new Set(chosen?[chosen,...by.get(chosen).prerequisites,...dependent.get(chosen)]:chosenEdge?[chosenEdge.from.id,chosenEdge.to.id]:[]);
   for(const n of visible){const p=point(n);if(p.x+p.r>=0&&p.x-p.r<=size.w&&p.y+p.r>=0&&p.y-p.r<=size.h)obstacles.push({x:p.x-p.r,y:p.y-p.r,w:p.r*2,h:p.r*2})}
   const groupOverview=preferences.labels==='auto'&&k<.75&&visible.length>18&&groupsOf(visible).length>1;
   // Prioritize selected and hovered skills; display full text in the detail panel.
   const add=(p,text,kind,color)=>{if(!onScreen(p))return;const title=cut(text,kind==='group'?30:42);candidates.push({...p,text:title,width:textWidth(title,kind),kind,color})};
   const priority=n=>n.id===chosen?3:n.id===hovered?2:selected.has(n.id)?1:0;const ordered=[...visible].sort((a,b)=>priority(b)-priority(a));
   for(const n of ordered)if(n.id===chosen||n.id===hovered||selected.has(n.id))add(point(n),n.title,'skill',null);
   if(groupOverview){
    for(const c of baseClusters){const members=visible.filter(n=>n.group===c.group);if(!members.length)continue;
     const x=members.reduce((v,n)=>v+n.x,0)/members.length,y=Math.min(...members.map(n=>n.y-n.r))-22;
     add(point({x,y,r:0}),c.group,'group',c.color)}
   }
   if(preferences.labels!=='focus'&&!groupOverview)for(const n of ordered)if(n.id!==chosen&&n.id!==hovered&&!selected.has(n.id))add(point(n),n.title,'skill',null);
   for(const a of labelPositions(candidates,obstacles,size.w,size.h)){
    const b=a.box;const t=svg(captionLayer,'text',{x:b.x+b.w/2,y:b.y+14,'text-anchor':'middle',class:a.kind==='group'?'k49-group-caption':'k49-skill-caption',fill:a.color||'#e4f0ff'});t.textContent=a.text
   }
  }
  function apply(){
   g.setAttribute('transform','translate('+transform.x+' '+transform.y+') scale('+transform.k+')');
   view.setAttribute('data-edge-mode',preferences.edges==='auto'?(chosen||chosenEdge?'local':transform.k<.75?'overview':'all'):preferences.edges);
   scaleLabel.textContent=Math.round(transform.k*100)+'%';paintCaptions()
  }
  spacing.oninput=()=>{const old=preferences.spacing;preferences.spacing=clamp(Number(spacing.value)/100,1,3);spacingValue.textContent=spacing.value+'%';const ratio=preferences.spacing/old;transform.x=size.w/2+(transform.x-size.w/2)*ratio;transform.y=size.h/2+(transform.y-size.h/2)*ratio;geometry();apply();savePrefs(preferences)};
  nameMode.onchange=()=>{preferences.labels=nameMode.value;apply();savePrefs(preferences)};
  edgeMode.onchange=()=>{preferences.edges=edgeMode.value;apply();savePrefs(preferences)};
  let expanded=false;
  const expand=button(legend,'Развернуть карту',()=>toggleExpanded(),'k49-expand');
  expand.setAttribute('aria-expanded','false');
  function toggleExpanded(force){expanded=typeof force==='boolean'?force:!expanded;card.classList.toggle('k49-expanded',expanded);root.classList.toggle('k49-expanded-root',expanded);expand.textContent=expanded?'Свернуть карту':'Развернуть карту';expand.setAttribute('aria-expanded',String(expanded));resize()}
  const escape=e=>{if(expanded&&e.key==='Escape'){e.preventDefault();toggleExpanded(false);expand.focus?.()}};
  window.addEventListener('keydown',escape);
  const zoom=factor=>{transform=zoomTransform(transform,transform.k*factor,{x:size.w/2,y:size.h/2});apply()};
  function control(label,name,fn){const b=button(overlay,label,fn,'k49-map-btn');b.setAttribute('aria-label',name);b.title=name;return b}
  control('−','Уменьшить карту',()=>zoom(1/1.3));control('+','Увеличить карту',()=>zoom(1.3));control('Вписать','Вписать видимые навыки',fit);
  const empty=el(canvas,'div','Нет навыков по выбранному фильтру.','k49-empty');empty.hidden=true;
  const side=el(bridge,'aside',null,'k49-detail');side.setAttribute('aria-label','Подробности навыка');
  const filterStatus=el(card,'div',null,'k49-row');const visibleCount=el(filterStatus,'p',null,'k49-live');visibleCount.setAttribute('role','status');
  const allRelations=button(filterStatus,'Показать всю карту',()=>{focusId=null;applyFilter()});allRelations.hidden=true;
  const listDetails=el(card,'details',null,'k49-list-details');const listSummary=el(listDetails,'summary','Список навыков');const list=el(listDetails,'div',null,'k49-skill-list');
  const hasVisible=id=>visible.some(n=>n.id===id);
  function nodeButton(parent,id,text){const n=by.get(id);if(!n)return;return button(parent,text||n.title,()=>choose(id,true),'k49-related')}
  function selectEdge(edge,center=false){
   if(!edge)return;
   if(!hasVisible(edge.from.id)||!hasVisible(edge.to.id)){focusId=null;filter.value='all';group.value='';find.value='';applyFilter(false)}
   chosen=null;chosenEdge=edge;
   if(center){const p={x:(edge.from.x+edge.to.x)/2,y:(edge.from.y+edge.to.y)/2};transform.x=size.w/2-p.x*transform.k;transform.y=size.h/2-p.y*transform.k;apply()}
   highlight();detail()
  }
  function choose(id,center=false){
   if(!by.has(id))return;
   if(!hasVisible(id)){focusId=null;filter.value='all';group.value='';find.value='';applyFilter(false)}
   chosen=id;chosenEdge=null;keyboardNode=id;
   if(focusId&&focusId!==id){focusId=id;applyFilter(false)}
   if(center){const n=by.get(id);transform.k=Math.max(transform.k,.9);transform.x=size.w/2-n.x*transform.k;transform.y=size.h/2-n.y*transform.k;apply()}
   highlight();detail()
  }
  function highlight(){
   const selected=chosen?new Set([chosen,...by.get(chosen).prerequisites,...dependent.get(chosen)]):chosenEdge?new Set([chosenEdge.from.id,chosenEdge.to.id]):new Set();
   for(const n of graph.nodes){const x=nodeEls.get(n.id),active=n.id===chosen||keyboardNode===n.id;x.setAttribute('aria-pressed',String(n.id===chosen));x.setAttribute('tabindex',active&&hasVisible(n.id)?0:-1);x.classList.toggle('selected',n.id===chosen);x.classList.toggle('neighbor',selected.has(n.id));x.classList.toggle('dim',selected.size>0&&!selected.has(n.id))}
   for(const e of graph.edges){const x=edgeEls.get(e.id),active=chosenEdge===e,near=active||chosen&&(e.from.id===chosen||e.to.id===chosen);x.setAttribute('aria-pressed',String(active));x.classList.toggle('related',!!near);x.classList.toggle('selected',active);x.classList.toggle('dim',selected.size>0&&!near)}
   apply()
  }
  function detail(){
   side.replaceChildren();
   if(chosenEdge){
    const e=chosenEdge;el(side,'small','ПРЕДПОСЫЛКА');el(side,'h3','Связь навыков');el(side,'p','Рекомендуемый порядок изучения: сначала полезно освоить первый навык, затем второй. Ни один урок не заблокирован; связи не засчитывают уроки автоматически.');
    nodeButton(side,e.from.id);el(side,'p','↓');nodeButton(side,e.to.id);button(side,'Снять выделение',clear);return
   }
   const n=by.get(chosen);
   if(!n){el(side,'h3','Выбери навык');el(side,'p','Нажми на узел, связь или открой список ниже. Здесь появятся предпосылки, связанные уроки и следующие шаги.');return}
   el(side,'small',n.group);el(side,'h3',n.title);chip(side,n.status);el(side,'p',n.description);
   if(n.status==='learned')el(side,'p','Есть непосредственно пройденные уроки, связанные с навыком. Это не отдельная оценка.','k49-note');
   if(n.sources?.length){
    el(side,'h4','Откуда получено покрытие');for(const [prefix,title] of [['s','Системное администрирование'],['i','Информационная безопасность']]){const source=n.sources.filter(id=>id[0]===prefix);if(source.length){el(side,'div',title,'k49-lesson-group');source.forEach(id=>addLesson(side,id,ctx,'direct'))}}
   }
   if(n.prerequisites.length){el(side,'h4','Что нужно знать раньше');for(const id of n.prerequisites){const p=by.get(id),row=el(side,'div',null,'k49-detail-link');nodeButton(row,id);if(p)chip(row,p.status);const e=graph.edges.find(x=>x.from.id===id&&x.to.id===n.id);if(e)button(row,'Связь',()=>selectEdge(e,true),'k49-edge-button')}}
   else el(side,'p','Базовый навык: дополнительных предпосылок в карте нет.','k49-note');
   if(n.missingPrerequisites?.length){el(side,'h4','Сначала повтори');n.missingPrerequisites.forEach(id=>nodeButton(side,id))}
   const next=dependent.get(n.id)||[];if(next.length){el(side,'h4','Что открывает');for(const id of next){const row=el(side,'div',null,'k49-detail-link');nodeButton(row,id);const e=graph.edges.find(x=>x.from.id===n.id&&x.to.id===id);if(e)button(row,'Связь',()=>selectEdge(e,true),'k49-edge-button')}}
   const lessons=skillLessons.get(n.id)||[];
   if(lessons.length){el(side,'h4','Связанные уроки двух курсов');for(const [prefix,title] of [['s','Системное администрирование'],['i','Информационная безопасность']]){const own=lessons.filter(id=>id[0]===prefix);if(own.length){el(side,'div',title,'k49-lesson-group');own.forEach(id=>addLesson(side,id,ctx,model.lessons[id]?.state))}}}
   const actions=el(side,'div',null,'k49-detail-actions');
   button(actions,'Только связи этого навыка',()=>{focusId=n.id;filter.value='all';group.value='';find.value='';applyFilter();card.scrollIntoView?.({block:'start',behavior:'auto'})},'primary');
   link(actions,'Ссылка на этот навык','knowledge49/skill-'+encodeURIComponent(n.id));button(actions,'Снять выделение',clear)
  }
  function clear(){chosen=null;chosenEdge=null;highlight();detail()}
  function paintList(){
   list.replaceChildren();listSummary.textContent='Список навыков · '+visible.length;
   for(const n of visible){const b=button(list,n.title,()=>choose(n.id,true),'k49-skill-row');el(b,'small',n.group);chip(b,n.status)}
   if(!visible.length)el(list,'p','Нет навыков по выбранным фильтрам.')
  }
  function applyFilter(recenter=true){
   const around=focusId&&by.has(focusId)?new Set([focusId,...by.get(focusId).prerequisites,...dependent.get(focusId)]):null;
   visible=graph.nodes.filter(n=>(!around||around.has(n.id))&&matches(n,find.value,group.value,filter.value));const ids=new Set(visible.map(n=>n.id));
   for(const [id,n] of nodeEls)n.style.display=ids.has(id)?'':'none';
   for(const e of graph.edges)edgeEls.get(e.id).style.display=ids.has(e.from.id)&&ids.has(e.to.id)?'':'none';
   for(const b of groupNav.children)b.setAttribute('aria-pressed',String(b.getAttribute('data-group')===group.value));
   if(chosen&&!ids.has(chosen))chosen=null;if(chosenEdge&&(!ids.has(chosenEdge.from.id)||!ids.has(chosenEdge.to.id)))chosenEdge=null;
   if(!ids.has(keyboardNode))keyboardNode=visible[0]?.id||null;
   empty.hidden=visible.length>0;visibleCount.textContent=(focusId?'Связи навыка «'+by.get(focusId).title+'»: ':'На карте ')+visible.length+' из '+graph.nodes.length+' навыков';allRelations.hidden=!focusId;highlight();detail();paintList();if(recenter)fit()
  }
  const changeFilter=()=>{focusId=null;applyFilter()};filter.onchange=group.onchange=find.oninput=changeFilter;
  const pointers=new Map();let start=null,gesture=false;
  const point=e=>{const rect=view.getBoundingClientRect();return {x:(e.clientX-rect.left)*size.w/Math.max(1,rect.width),y:(e.clientY-rect.top)*size.h/Math.max(1,rect.height)}};
  const mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
  const distance=(a,b)=>Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
  function resetGesture(){
   const p=[...pointers.values()];start=p.length===1?{p:p[0],t:{...transform}}:p.length===2?{center:mid(p[0],p[1]),d:distance(p[0],p[1]),t:{...transform}}:null
  }
  view.addEventListener('pointerdown',e=>{
   if(e.pointerType==='mouse'&&e.button!==0)return;if(e.pointerType==='mouse')view.focus?.({preventScroll:true});
   if(!pointers.size)gesture=false;const p=point(e);p.skill=e.target.closest?.('[data-skill]')?.getAttribute('data-skill');p.edge=e.target.closest?.('[data-edge]')?.getAttribute('data-edge');
   pointers.set(e.pointerId,p);if(pointers.size>1)gesture=true;resetGesture();try{view.setPointerCapture(e.pointerId)}catch{}
  });
  view.addEventListener('pointermove',e=>{
   const prev=pointers.get(e.pointerId);if(!prev||!start)return;const p=point(e);p.skill=prev.skill;p.edge=prev.edge;pointers.set(e.pointerId,p);
   const a=[...pointers.values()];
   if(a.length===1&&start.p){const dx=p.x-start.p.x,dy=p.y-start.p.y;if(Math.hypot(dx,dy)<6&&!gesture)return;gesture=true;transform={k:start.t.k,x:start.t.x+dx,y:start.t.y+dy};apply()}
   else if(a.length===2&&start.center){gesture=true;const c=mid(a[0],a[1]),z=zoomTransform(start.t,start.t.k*distance(a[0],a[1])/start.d,start.center);transform={k:z.k,x:z.x+c.x-start.center.x,y:z.y+c.y-start.center.y};apply()}
  });
  function end(e,cancel=false){
   const p=pointers.get(e.pointerId);if(!p)return;const canSelect=!gesture&&!cancel&&pointers.size===1;
   pointers.delete(e.pointerId);if(canSelect){if(p.skill)choose(p.skill);else if(p.edge)selectEdge(graph.edges.find(x=>x.id===p.edge));else clear()}
   resetGesture();try{view.releasePointerCapture(e.pointerId)}catch{}
  }
  view.addEventListener('pointerup',e=>end(e));view.addEventListener('pointercancel',e=>end(e,true));
  view.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey&&document.activeElement!==view&&!view.contains(document.activeElement))return;e.preventDefault();transform=zoomTransform(transform,transform.k*Math.exp(-e.deltaY*.002),point(e));apply()},{passive:false});
  function keyboardSelect(id,key){
   const current=by.get(id),available=visible.filter(n=>n.id!==id);if(!available.length)return;
   let next=key==='Home'?visible[0]:key==='End'?visible.at(-1):null;
   const vector={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[key];
   if(vector&&current){let score=Infinity;for(const n of available){const dx=n.x-current.x,dy=n.y-current.y,forward=dx*vector[0]+dy*vector[1];if(forward<=0)continue;const aside=Math.abs(dx*vector[1]-dy*vector[0]),s=forward+aside*2.5;if(s<score){score=s;next=n}}}
   if(next){choose(next.id,true);nodeEls.get(next.id)?.focus()}
  }
  view.addEventListener('keydown',e=>{
   const id=e.target.closest?.('[data-skill]')?.getAttribute('data-skill'),edge=e.target.closest?.('[data-edge]')?.getAttribute('data-edge');
   if(['Enter',' '].includes(e.key)&&(id||edge)){e.preventDefault();if(id)choose(id);else selectEdge(graph.edges.find(x=>x.id===edge));return}
   if(id&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)){e.preventDefault();keyboardSelect(id,e.key);return}
   if(e.key==='+'||e.key==='='){e.preventDefault();zoom(1.3)}else if(e.key==='-'){e.preventDefault();zoom(1/1.3)}else if(e.key==='0'){e.preventDefault();fit()}
   else if(e.key==='Escape'&&!expanded){clear()}else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();const delta={ArrowLeft:[40,0],ArrowRight:[-40,0],ArrowUp:[0,40],ArrowDown:[0,-40]}[e.key];transform.x+=delta[0];transform.y+=delta[1];apply()}
  });
  function resize(){const w=view.clientWidth,h=view.clientHeight;if(!w||!h||w===size.w&&h===size.h)return;size={w,h};view.setAttribute('viewBox','0 0 '+w+' '+h);fit()}
  let observer=null;if(typeof ResizeObserver==='function'){observer=new ResizeObserver(resize);observer.observe(view)}else window.addEventListener('resize',resize);
  const onHash=()=>{if(!root.isConnected||!location.hash.startsWith('#knowledge49'))dispose()};
  window.addEventListener('hashchange',onHash);dispose=()=>{observer?.disconnect();window.removeEventListener('resize',resize);window.removeEventListener('hashchange',onHash);window.removeEventListener('keydown',escape);card.classList.toggle('k49-expanded',false);root.classList.toggle('k49-expanded-root',false);dispose=()=>{}};
  applyFilter();resize();if(initial&&by.has(initial))choose(initial,true);
  recommendations(root,model,id=>{choose(id,true);card.scrollIntoView?.({block:'start',behavior:'auto'})});
  courseSummary(root,model);
  return {choose,applyFilter}
 }
 function render(ctx,id=''){
  dispose();const {A}=ctx;A.replaceChildren();const root=el(A,'div',null,'knowledge49'),head=el(root,'header',null,'k49-hero');el(head,'small','KERNVIK · КАРТА ЗНАНИЙ');el(head,'h1','Карта навыков');el(head,'p','Посмотри, как связаны системное администрирование и информационная безопасность, что покрыто изученными уроками и какие темы предстоят. Все связанные уроки доступны, предпосылки только подсказывают порядок обучения.');
  const nav=el(head,'nav',null,'k49-nav');nav.setAttribute('aria-label','Разделы карты знаний');
  const map=link(nav,'Граф навыков','knowledge49','btn'+(id!=='gaps'?' primary':'')),gaps=link(nav,'Пробелы и уроки','knowledge49/gaps','btn'+(id==='gaps'?' primary':''));(id==='gaps'?gaps:map).setAttribute('aria-current','page');
  const core=window.KVKnowledge49Core,mapping=media.knowledge49;
  if(!core?.valid?.(mapping)){guideMessage(root);return}
  let model;try{model=core.analyze(mapping,core.completed(ctx),core.weak?.(ctx)||[])}catch{guideMessage(root);return}
  overview(root,model);
  if(id==='gaps'){gapPage(root,model,mapping,ctx);return}
  let initial=null;if(id.startsWith('skill-'))try{initial=decodeURIComponent(id.slice(6))}catch{}
  graphPage(root,model,mapping,ctx,initial)
 }
 return {init(m){media=m||{}},render,layout,fitTransform,zoomTransform,matches,lessonPath,labelPositions,settings}
})();
