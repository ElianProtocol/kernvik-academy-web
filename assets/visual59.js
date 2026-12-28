/* 5.9 visual study aids. Only authorized private card data is rendered.
   This module reads no progress, creates no network requests and saves nothing. */
(function(root){'use strict';
 const NS='http://www.w3.org/2000/svg',KINDS=['flow','compare','stack','annotated','cycle','tree'];
 const titles={flow:'Последовательность',compare:'Сравнение',stack:'Слои',annotated:'Устройство и связи',cycle:'Цикл',tree:'Иерархия'};
 const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const exact=(x,keys)=>obj(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
 const str=(x,max)=>typeof x==='string'&&x.trim().length>0&&x.length<=max&&!/[\u0000-\u001f\u007f]/.test(x);
 const keyOK=k=>typeof k==='string'&&/^(?:i(?:[1-9]|[12]\d|3[0-8])|s(?:\d|[1-9]\d|1[012]\d)|d(?:\d|[1-6]\d|7[0-4])|e(?:\d|[12]\d)|et[0-5]|g(?:\d|1\d|2[0-3])|t(?:\d|[1-9]\d|10\d|11[0-2]))$/.test(k);
 function valid(bank){
  try{
   if(!exact(bank,['version','lessons'])||bank.version!==1||!obj(bank.lessons))return false;
   const rows=Object.entries(bank.lessons);if(!rows.length||rows.length>416)return false;
   if(!rows.some(([,cards])=>Array.isArray(cards)&&cards.length))return false;
   return rows.every(([k,cards])=>keyOK(k)&&Array.isArray(cards)&&cards.length<=2&&cards.every(c=>
    exact(c,['title','kind','items','caption'])&&str(c.title,100)&&KINDS.includes(c.kind)&&str(c.caption,320)&&
    Array.isArray(c.items)&&c.items.length>=2&&c.items.length<=6&&c.items.every(v=>Array.isArray(v)&&v.length===2&&str(v[0],80)&&str(v[1],240))))
  }catch{return false}
 }
 function complete(bank){
  if(!valid(bank))return false;
  return [['i',1,38],['s',0,130],['d',0,75],['e',0,30],['et',0,6],['g',0,24],['t',0,113]].every(([p,start,n])=>Array.from({length:n},(_,i)=>p+(start+i)).every(k=>Object.hasOwn(bank.lessons,k)&&bank.lessons[k].length>0))
 }
 let data=null,serial=0,generation=0;
 function allowed(){return !!data&&root.KVProtected===true&&root.KVRecoveryLimited!==true}
 function init(bank){
  generation++;for(const node of root.document?.querySelectorAll?.('.visual59')||[])node.remove();
  // Gate is the authority for authentication and ownership. No session tokens
  // or local storage are read here; gate explicitly initializes private data.
  data=root.KVProtected===true&&root.KVRecoveryLimited!==true&&valid(bank)?JSON.parse(JSON.stringify(bank)):null;
  return !!data
 }
 function html(parent,tag,text,cls){const node=root.document.createElement(tag);if(cls)node.className=cls;if(text!=null)node.textContent=String(text);if(parent)parent.append(node);return node}
 function svg(parent,tag,attrs={},text){
  const node=root.document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));if(text!=null)node.textContent=String(text);if(parent)parent.append(node);return node
 }
 const rounded=(n)=>Math.round(n*10)/10;
 function shorten(text,n=16){const chars=Array.from(text.trim());return chars.length<=n?chars.join(''):chars.slice(0,n-1).join('')+'…'}
 function lines(text,max=17){
  const words=text.trim().split(/\s+/),out=[];let current='';
  for(const word of words){if(!current)current=word;else if(Array.from(current+' '+word).length<=max)current+=' '+word;else{out.push(shorten(current,max));current=word;if(out.length>=2)break}}
  if(current&&out.length<2)out.push(shorten(current,max));
  if(out.length===2&&out.join(' ')!==text.trim()&&words.length>2)out[1]=shorten(out[1].replace(/…$/,'')+'…',max);
  return out.length?out:['']
 }
 const palette=i=>'v59-tone-'+(i%6);
 function badge(p,x,y,i,size=13){svg(p,'circle',{cx:x,cy:y,r:size,class:'v59-badge'});svg(p,'text',{x,y:y+5,class:'v59-number','text-anchor':'middle'},String(i+1))}
 function boxNode(p,x,y,w,h,i,label){
  const g=svg(p,'g',{class:'v59-node '+palette(i)});
  svg(g,'rect',{x:x-w/2,y:y-h/2,width:w,height:h,rx:13,class:'v59-node-shape'});
  badge(g,x-w/2+17,y-h/2+17,i,11);
  const words=lines(label,Math.max(8,Math.floor((w-20)/10.5)));words.forEach((v,j)=>svg(g,'text',{x,y:y+4+(j-(words.length-1)/2)*17,class:'v59-label','text-anchor':'middle'},v));return g
 }
 function orbitNode(p,x,y,i,label,r=30){
  const g=svg(p,'g',{class:'v59-node '+palette(i)});
  svg(g,'circle',{cx:x,cy:y,r,class:'v59-node-shape'});
  svg(g,'circle',{cx:x,cy:y,r:r-6,class:'v59-ring'});
  svg(g,'text',{x,y:y+7,class:'v59-orbit-number','text-anchor':'middle'},String(i+1));
  if(label)svg(g,'text',{x,y:y+r+19,class:'v59-orbit-label','text-anchor':'middle'},shorten(label,13));return g
 }
 function line(p,x1,y1,x2,y2,marker,extra=''){svg(p,'path',{d:'M '+rounded(x1)+' '+rounded(y1)+' L '+rounded(x2)+' '+rounded(y2),class:'v59-connector '+extra,...(marker?{'marker-end':'url(#'+marker+')'}:{})})}
 function path(p,d,marker,cls=''){svg(p,'path',{d,class:'v59-connector '+cls,...(marker?{'marker-end':'url(#'+marker+')'}:{})})}
 function flow(p,c,marker){
  const n=c.items.length,w=126,h=72,xs=n===2?[145,335]:[79,240,401],positions=[];
  for(let i=0;i<n;i++){const row=Math.floor(i/3),col=i%3,items=xs.length;positions.push([xs[row%2?items-1-col:col],n<=3?146:88+row*145])}
  for(let i=1;i<n;i++){const [x,y]=positions[i-1],[u,v]=positions[i];if(y===v){const dir=Math.sign(u-x);line(p,x+dir*w/2,y,u-dir*(w/2+5),v,marker)}else line(p,x,y+h/2,u,v-h/2-5,marker)}
  positions.forEach(([x,y],i)=>boxNode(p,x,y,w,h,i,c.items[i][0]));
 }
 function compare(p,c){
  const n=c.items.length,rows=Math.ceil(n/2),step=rows===3?88:100,start=rows===1?150:rows===2?98:62;
  svg(p,'path',{d:'M240 30V288',class:'v59-divider'});
  svg(p,'text',{x:240,y:24,class:'v59-annotation','text-anchor':'middle'},'↔');
  for(let i=0;i<n;i++){const y=start+Math.floor(i/2)*step,x=i%2?354:126;boxNode(p,x,y,184,68,i,c.items[i][0]);if(i%2===1){line(p,218,y,262,y,null,'v59-dashed');svg(p,'circle',{cx:240,cy:y,r:4,class:'v59-joint'})}}
 }
 function stack(p,c){
  const n=c.items.length,h=Math.min(48,242/n),start=(310-n*h)/2;
  for(let i=0;i<n;i++){
   const y=start+i*h,w=344-i*13,x=(480-w)/2,g=svg(p,'g',{class:'v59-node '+palette(i)});
   svg(g,'rect',{x:x+7,y:y+5,width:w,height:h-5,rx:9,class:'v59-layer-shadow'});
   svg(g,'rect',{x,y,width:w,height:h-5,rx:9,class:'v59-node-shape'});badge(g,x+21,y+(h-5)/2,i,11);
   svg(g,'text',{x:240,y:y+(h-5)/2+5,class:'v59-label','text-anchor':'middle'},shorten(c.items[i][0],28));
  }
  path(p,'M58 '+rounded(start)+' H48 V'+rounded(start+n*h-5)+' H58',null,'v59-bracket')
 }
 function radial(p,c,marker,isCycle){
  const n=c.items.length,cx=240,cy=150;
  if(isCycle){
   const positions=Array.from({length:n},(_,i)=>{const a=-Math.PI/2+i*Math.PI*2/n;return [cx+150*Math.cos(a),cy+98*Math.sin(a),a]});
   svg(p,'ellipse',{cx,cy,rx:150,ry:98,class:'v59-orbit'});
   for(let i=0;i<n;i++){const [x,y,a]=positions[i],[u,v,b]=positions[(i+1)%n],dx=u-x,dy=v-y,len=Math.hypot(dx,dy),mx=(x+u)/2,my=(y+v)/2;
    const ang=a+Math.PI/n,ctlX=mx+35*Math.cos(ang),ctlY=my+35*Math.sin(ang);
    if(len>0)path(p,'M'+rounded(x+dx/len*33)+' '+rounded(y+dy/len*33)+' Q'+rounded(ctlX)+' '+rounded(ctlY)+' '+rounded(u-dx/len*36)+' '+rounded(v-dy/len*36),marker)
   }
   positions.forEach(([x,y],i)=>orbitNode(p,x,y,i,null,28));
   svg(p,'text',{x:cx,y:cy+6,class:'v59-annotation','text-anchor':'middle'},'↻');
  }else{
   // Annotated observations are peers, not descendants of the first item.
   const positions=Array.from({length:n},(_,i)=>{const a=-Math.PI/2+i*Math.PI*2/n;return [cx+152*Math.cos(a),cy+100*Math.sin(a)]});
   positions.forEach(([x,y])=>{const dx=x-cx,dy=y-cy,len=Math.hypot(dx,dy);if(len>0)line(p,cx+dx/len*37,cy+dy/len*37,x-dx/len*30,y-dy/len*30,null,'v59-dashed')});
   const topic=svg(p,'g',{class:'v59-topic','aria-hidden':'true'});
   svg(topic,'circle',{cx,cy,r:34,class:'v59-connector'});
   for(const [x,y] of [[-12,-12],[4,-12],[-12,4],[4,4]])svg(topic,'rect',{x:cx+x,y:cy+y,width:8,height:8,rx:2,class:'v59-joint'});
   positions.forEach(([x,y],i)=>orbitNode(p,x,y,i,c.items[i][0],28));
  }
 }
 function tree(p,c){
  const leaves=c.items.length-1,w=126,h=62,top=57;
  const nodes=Array.from({length:leaves},(_,j)=>{const row=Math.floor(j/3),count=Math.min(3,leaves-row*3),col=j%3;return [count===1?240:count===2?[145,335][col]:[80,240,400][col],leaves<=3?212:160+row*100]});
  nodes.forEach(([x,y])=>path(p,'M240 '+(top+h/2)+' V'+(y-h/2-18)+' H'+x+' V'+(y-h/2-5),null,'v59-branch'));
  boxNode(p,240,top,168,h,0,c.items[0][0]);nodes.forEach(([x,y],j)=>boxNode(p,x,y,w,h,j+1,c.items[j+1][0]))
 }
 function drawing(parent,c,id){
  const p=svg(parent,'svg',{viewBox:'0 0 480 320',role:'img','aria-labelledby':id+'-title '+id+'-desc',class:'v59-svg'});
  svg(p,'title',{id:id+'-title'},c.title);svg(p,'desc',{id:id+'-desc'},titles[c.kind]+'. '+c.items.map((x,i)=>(i+1)+'. '+x[0]).join('; ')+'. '+c.caption);
  const defs=svg(p,'defs'),m=svg(defs,'marker',{id:id+'-arrow',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:6,markerHeight:6,orient:'auto-start-reverse'});
  svg(m,'path',{d:'M0 0L10 5L0 10Z',class:'v59-arrow'});
  // Sparse dots are decorative and never stand in for real measurements.
  const grid=svg(p,'g',{'aria-hidden':'true',class:'v59-grid'});for(let y=16;y<320;y+=24)for(let x=12;x<480;x+=24)svg(grid,'circle',{cx:x,cy:y,r:0.8});
  const marker=id+'-arrow';
  ({flow:()=>flow(p,c,marker),compare:()=>compare(p,c),stack:()=>stack(p,c),annotated:()=>radial(p,c,marker,false),cycle:()=>radial(p,c,marker,true),tree:()=>tree(p,c)})[c.kind]();
  return p
 }
 function card(parent,c){
  const id='visual59-'+(++serial),fig=html(parent,'figure',null,'v59-card');
  const head=html(fig,'div',null,'v59-head');html(head,'small',titles[c.kind],'v59-kind');html(head,'h3',c.title);
  const art=html(fig,'div',null,'v59-art');drawing(art,c,id);
  html(fig,'figcaption',c.caption,'v59-caption');
  const tools=html(fig,'div',null,'v59-tools'),button=html(tools,'button','Скрыть пояснения','v59-toggle');button.type='button';
  const legend=html(fig,'ol',null,'v59-legend'),details=[];legend.id=id+'-legend';button.setAttribute('aria-expanded','true');
  c.items.forEach(([label,detail],i)=>{const li=html(legend,'li',null,'v59-item '+palette(i));const n=html(li,'span',String(i+1),'v59-index');n.setAttribute('aria-hidden','true');const body=html(li,'div');html(body,'strong',label);const explanation=html(body,'p',detail);explanation.id=id+'-detail-'+i;details.push(explanation)});
  button.setAttribute('aria-controls',details.map(n=>n.id).join(' '));
  button.onclick=()=>{if(!allowed())return;const hidden=details.every(n=>n.hidden);for(const n of details)n.hidden=!hidden;button.textContent=hidden?'Скрыть пояснения':'Показать пояснения';button.setAttribute('aria-expanded',String(hidden))};

 }
 function mount(host,key){
  if(!host||typeof host.querySelector!=='function')return null;
  const old=host.querySelector('.visual59');
  if(!allowed()||!keyOK(key)||!Object.hasOwn(data.lessons,key)||!data.lessons[key].length){old?.remove();return null}
  if(old?.dataset?.visual59Key===key&&old.dataset.visual59Generation===String(generation))return old;old?.remove();
  const section=html(null,'details',null,'visual59');section.dataset.visual59Key=key;section.dataset.visual59Generation=String(generation);section.setAttribute('data-reader57','skip');
  const summary=html(section,'summary',null,'v59-summary'),lead=html(summary,'span',null,'v59-summary-icon');lead.setAttribute('aria-hidden','true');
  const icon=svg(lead,'svg',{viewBox:'0 0 24 24',width:24,height:24});svg(icon,'path',{d:'M4 5h16v14H4z M7 15l4-4 3 3 3-5 2 3',fill:'none',stroke:'currentColor','stroke-width':1.7,'stroke-linecap':'round','stroke-linejoin':'round'});
  const description=html(summary,'span',null,'v59-summary-text');html(description,'strong','Наглядно · '+data.lessons[key].length+' '+(data.lessons[key].length===1?'схема':'схемы'));html(description,'small','Дополнительные иллюстрации к этому уроку');
  const content=html(section,'div',null,'v59-gallery'),version=generation;let painted=false;
  // Only instantiate SVG on explicit expansion, reducing work on a small tablet.
  section.ontoggle=()=>{if(!section.open||painted)return;if(!allowed()||generation!==version){section.remove();return}painted=true;data.lessons[key].forEach(c=>card(content,c))};
  const heading=host.querySelector('.guide45-heading'),opening=host.querySelector('.foundation45')||Array.from(host.children||[]).find(node=>node.tagName==='P');
  // Illustrations support the opening explanation rather than delaying it.
  if(opening?.after)opening.after(section);else if(heading?.after)heading.after(section);else host.prepend(section);return section
 }
 root.KVVisual59={init,mount,valid,complete};
})(typeof window==='undefined'?globalThis:window);
