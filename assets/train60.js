/* 6.0 visual practice; isolated synthetic scenarios, session-only results. */
(function(root){'use strict';
 const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),exact=(x,k)=>obj(x)&&Object.keys(x).length===k.length&&k.every(a=>Object.hasOwn(x,a));
 const str=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max&&!/[\x00-\x1f\x7f]/.test(s),id=s=>typeof s==='string'&&/^[a-z][a-z0-9-]{0,40}$/.test(s);
 const route=s=>typeof s==='string'&&/^(?:lesson\/(?:[1-9]|[12]\d|3[0-8])|sysadmin\/lesson-(?:\d|[1-9]\d|1[012]\d))$/.test(s);
 const edge=(a,b)=>a<b?a+'|'+b:b+'|'+a,solutionSet=c=>new Set(c.solution.map(([a,b])=>edge(a,b)));
 function validCase(c){
  if(!exact(c,['id','title','kind','brief','nodes','solution','explanation','lesson'])||!id(c.id)||!str(c.title,120)||!['connect','fault','order'].includes(c.kind)||!str(c.brief,1200)||!str(c.explanation,1600)||!route(c.lesson)||!Array.isArray(c.nodes)||c.nodes.length<3||c.nodes.length>8||!c.nodes.every(n=>Array.isArray(n)&&n.length===3&&id(n[0])&&str(n[1],120)&&str(n[2],500)))return false;
  const ids=new Set(c.nodes.map(n=>n[0]));if(ids.size!==c.nodes.length)return false;
  if(c.kind==='fault')return ids.has(c.solution);
  if(!Array.isArray(c.solution))return false;
  if(c.kind==='order')return c.solution.length===ids.size&&new Set(c.solution).size===ids.size&&c.solution.every(k=>ids.has(k));
  if(c.solution.length<1||c.solution.length>28||!c.solution.every(e=>Array.isArray(e)&&e.length===2&&ids.has(e[0])&&ids.has(e[1])&&e[0]!==e[1]))return false;
  return solutionSet(c).size===c.solution.length
 }
 function valid(bank){try{return exact(bank,['version','cases'])&&bank.version===1&&Array.isArray(bank.cases)&&bank.cases.length>=3&&bank.cases.length<=60&&bank.cases.every(validCase)&&new Set(bank.cases.map(c=>c.id)).size===bank.cases.length&&['connect','fault','order'].every(k=>bank.cases.some(c=>c.kind===k))}catch{return false}}
 function complete(bank){return valid(bank)&&['connect','fault','order'].every(k=>bank.cases.filter(c=>c.kind===k).length>=4)}
 function score(c,answer){
  if(!validCase(c))return false;
  if(c.kind==='fault')return answer===c.solution;
  if(c.kind==='order')return Array.isArray(answer)&&answer.length===c.solution.length&&answer.every((v,i)=>v===c.solution[i]);
  if(!Array.isArray(answer)||answer.length!==c.solution.length||!answer.every(x=>typeof x==='string'))return false;
  const set=new Set(answer),want=solutionSet(c);return set.size===want.size&&[...set].every(k=>want.has(k))
 }
 const mixOrder=c=>{const a=c.nodes.map(n=>n[0]);if(c.kind!=='order')return a;const shift=Math.max(1,Math.floor(a.length/2));let out=a.slice(shift).concat(a.slice(0,shift));if(out.every((x,i)=>x===c.solution[i]))out.reverse();return out};
 let bank=null,generation=0;const permitted=()=>root.KVProtected===true&&root.KVRecoveryLimited!==true;
 function init(media){generation++;bank=permitted()&&valid(media?.train60)?JSON.parse(JSON.stringify(media.train60)):null;return !!bank}
 const label={connect:'Собрать топологию',fault:'Найти проблему',order:'Восстановить хронологию'};
 function el(p,t,v,c){const x=root.document.createElement(t);if(c)x.className=c;if(v!==null&&v!==undefined)x.textContent=String(v);if(p)p.append(x);return x}
 function a(p,v,path){const x=el(p,'a',v,'btn');x.href='#'+path;return x}
 function btn(p,v,cb){const x=el(p,'button',v,'btn');x.type='button';x.onclick=cb;return x}
 const NS='http://www.w3.org/2000/svg';function svg(p,t,at,v){const x=root.document.createElementNS(NS,t);for(const [k,val] of Object.entries(at))x.setAttribute(k,String(val));if(v!=null)x.textContent=String(v);p.append(x);return x}
 function page(A,title){const p=el(A,'section',null,'train60');el(p,'h1',title);const nav=el(p,'nav',null,'t60-nav');nav.setAttribute('aria-label','Визуальная практика');a(nav,'Все задания','train60');a(nav,'Атлас схем','atlas60');a(nav,'Реальные инструменты','real60');return p}
 function render(ctx,key=''){
  const A=ctx?.A;if(!A?.replaceChildren)return;A.replaceChildren();if(root.KVProtected!==true)return;
  const p=page(A,'Визуальные тренажёры');if(!permitted()){el(p,'p','Открыта предыдущая защищённая копия. Прежняя теория и практика сохранены; для этого раздела обнови копию с интернетом.');a(p,'Без интернета','ready');return}
  el(p,'p','Учебные ситуации: выбирай связи, находи подтверждённую неисправность или восстанавливай хронологию. Никаких действий на реальной сети. Результат только для текущего задания, без изменения оценок и прогресса.');
  if(!bank){el(p,'p','Обнови защищённую учебную копию для тренажёров 6.0. Прежняя практика доступна.');a(p,'Без интернета','ready');return}
  const c=bank.cases.find(x=>x.id===key);if(!c){if(key)el(p,'p','Задание не найдено. Выбери другое.');for(const kind of Object.keys(label)){const box=el(p,'section',null,'t60-panel');el(box,'h2',label[kind]);const grid=el(box,'div',null,'t60-grid');for(const v of bank.cases.filter(x=>x.kind===kind)){const card=el(grid,'article',null,'t60-card');el(card,'h3',v.title);a(card,'Открыть задание','train60/'+v.id)}}return}
  const stamp=generation,live=()=>permitted()&&stamp===generation&&p.isConnected!==false;
  const shell=el(p,'section',null,'t60-panel');el(shell,'small',label[c.kind]);el(shell,'h2',c.title);el(shell,'p',c.brief);a(shell,'Связанная теория',c.lesson);
  const art=el(shell,'div',null,'t60-visual'),controls=el(shell,'div',null,'t60-controls'),feedback=el(shell,'section',null,'t60-feedback');feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
  let selected=null,edges=new Set(),choice=null,order=mixOrder(c);const by=new Map(c.nodes.map(n=>[n[0],n]));
  const name=k=>by.get(k)?.[1]||'';
  const change=()=>{feedback.replaceChildren();draw()};
  function map(){
   const pic=svg(art,'svg',{viewBox:'0 0 480 300',class:'t60-svg',role:'img','aria-label':'Топология учебной модели; номера соответствуют кнопкам'}),positions=new Map(),n=c.nodes.length;
   c.nodes.forEach(([k],i)=>{const a=-Math.PI/2+i*2*Math.PI/n;positions.set(k,[240+175*Math.cos(a),150+105*Math.sin(a)])});
   for(const e of edges){const [x,y]=e.split('|'),a=positions.get(x),b=positions.get(y);if(a&&b)svg(pic,'line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],class:'t60-edge'})}
   c.nodes.forEach(([k],i)=>{const [x,y]=positions.get(k);svg(pic,'circle',{cx:x,cy:y,r:27,class:'t60-node'+(selected===k?' chosen':'')});svg(pic,'text',{x,y:y+6,'text-anchor':'middle',class:'t60-number'},i+1)});
  }
  function draw(){
   if(!live())return;art.replaceChildren();controls.replaceChildren();
   if(c.kind==='connect'){
    map();const help=el(controls,'p',selected?'Выбран: '+name(selected)+'. Нажми второе устройство; повтор пары удаляет линию.':'Нажми два разных устройства, чтобы соединить или разъединить их.');help.setAttribute('role','status');
    const grid=el(controls,'div',null,'t60-grid');c.nodes.forEach(([k,v,d],i)=>{const b=btn(grid,(i+1)+'. '+v,()=>{if(!live())return;if(selected===null){selected=k}else if(selected===k){selected=null}else{const e=edge(selected,k);edges.has(e)?edges.delete(e):edges.add(e);selected=null}change()});b.className='t60-pick'+(selected===k?' chosen':'');b.setAttribute('aria-pressed',String(selected===k));el(b,'small',d)});
    const list=el(controls,'div',null,'t60-edge-list');el(list,'strong','Связи: '+edges.size);for(const e of edges){const [x,y]=e.split('|');btn(list,name(x)+' — '+name(y)+' · удалить',()=>{if(live()){edges.delete(e);change()}})}
   }else if(c.kind==='fault'){
    const grid=el(art,'div',null,'t60-grid');for(const [k,v,d] of c.nodes){const b=btn(grid,v,()=>{if(live()){choice=k;change()}});b.className='t60-pick'+(choice===k?' chosen':'');b.setAttribute('aria-pressed',String(choice===k));el(b,'small',d)}el(controls,'p','Выбранный участок: '+(choice?name(choice):'не выбран'));
   }else {
    const list=el(art,'ol',null,'t60-order');order.forEach((k,i)=>{const v=by.get(k),li=el(list,'li',null,'t60-event');const text=el(li,'div');el(text,'strong',v[1]);el(text,'small',v[2]);const actions=el(li,'div',null,'t60-actions');for(const [delta,caption] of [[-1,'Выше'],[1,'Ниже']]){const x=btn(actions,caption,()=>{if(!live()||i+delta<0||i+delta>=order.length)return;[order[i],order[i+delta]]=[order[i+delta],order[i]];change()});x.disabled=i+delta<0||i+delta>=order.length;x.setAttribute('aria-label',caption+': '+v[1])}});el(controls,'p','Перемести события вверх или вниз. Порядок отображается сверху вниз.');
   }
  }
  const actions=el(shell,'div',null,'t60-actions');btn(actions,'Проверить',()=>{if(!live())return;feedback.replaceChildren();const answer=c.kind==='connect'?[...edges]:c.kind==='order'?order:choice,ok=score(c,answer);el(feedback,'strong',ok?'Верно — объясни, почему':'Пока не совпадает. Можно исправить и проверить снова.');if(ok)el(feedback,'p',c.explanation);});btn(actions,'Показать разбор',()=>{if(!live())return;feedback.replaceChildren();el(feedback,'strong','Разбор учебной ситуации');const sol=c.kind==='connect'?c.solution.map(([x,y])=>name(x)+' — '+name(y)):c.kind==='order'?c.solution.map(name):[name(c.solution)];const ul=el(feedback,'ol');for(const v of sol)el(ul,'li',v);el(feedback,'p',c.explanation);});btn(actions,'Начать заново',()=>{if(!live())return;selected=null;edges=new Set();choice=null;order=mixOrder(c);change()});draw()
 }
 root.KVTrain60={valid,complete,score,init,render,mixOrder};
})(typeof window==='undefined'?globalThis:window);
