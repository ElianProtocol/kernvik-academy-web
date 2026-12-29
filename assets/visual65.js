/* Offline subject-specific study illustrations. All lesson descriptors come from
   authorized private banks. Rendering is text-only; no HTML/network/storage. */
(function(root){'use strict';
const NS='http://www.w3.org/2000/svg';
const kinds=['topology','terminal','device','timeline','comparison','layers','decision','table','example'];
const captions={topology:'Связи и направления',terminal:'Разбор терминала',device:'Устройство и компоненты',timeline:'Последовательность',comparison:'Сравнение',layers:'Слои',decision:'Варианты решения',table:'Сопоставление',example:'Пример',cycle:'Цикл',tree:'Иерархия',peers:'Элементы темы'};
const plain=o=>o&&typeof o==='object'&&!Array.isArray(o);
const text=(v,n,multi=false)=>typeof v==='string'&&v.trim().length>0&&v.length<=n&&!(multi?/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/:/[\x00-\x1f\x7f]/).test(v);
const keyOK=k=>typeof k==='string'&&/^(?:i(?:[1-9]|[12]\d|3[0-8])|s(?:\d|[1-9]\d|1[012]\d)|d(?:\d|[1-6]\d|7[0-4])|e(?:\d|[12]\d)|et[0-5]|g(?:\d|1\d|2[0-3])|t(?:\d|[1-9]\d|10\d|11[0-2]))$/.test(k);
const own=(o,k)=>Object.hasOwn(o,k);
function validCard(c){
 if(!plain(c)||!Object.keys(c).every(k=>['kind','title','caption','items','body','columns','rows','links'].includes(k))||!kinds.includes(c.kind)||!text(c.title,120)||!text(c.caption,420)||!Array.isArray(c.items)||c.items.length<2||c.items.length>6||!c.items.every(r=>Array.isArray(r)&&r.length===2&&text(r[0],100)&&text(r[1],360)))return false;
 if(own(c,'body')&&(!['terminal','example'].includes(c.kind)||!text(c.body,1800,true)))return false;
 if(own(c,'columns')||own(c,'rows')){
  if(c.kind!=='table'||!Array.isArray(c.columns)||c.columns.length<2||c.columns.length>5||!c.columns.every(v=>text(v,100))||!Array.isArray(c.rows)||c.rows.length<1||c.rows.length>8||!c.rows.every(r=>Array.isArray(r)&&r.length===c.columns.length&&r.every(v=>text(v,150))))return false;
 }
 if(own(c,'links')&&(!['topology','decision'].includes(c.kind)||!Array.isArray(c.links)||c.links.length>12||!c.links.every(r=>Array.isArray(r)&&r.length===3&&Number.isInteger(r[0])&&Number.isInteger(r[1])&&r[0]>=0&&r[0]<c.items.length&&r[1]>=0&&r[1]<c.items.length&&text(r[2],100))))return false;
 return true
}
function valid(b){try{return plain(b)&&Object.keys(b).length===2&&b.version===1&&plain(b.lessons)&&Object.keys(b.lessons).length>0&&Object.keys(b.lessons).length<=416&&Object.entries(b.lessons).every(([k,c])=>keyOK(k)&&Array.isArray(c)&&c.length>=1&&c.length<=2&&c.every(validCard))}catch{return false}}
let legacy=null,custom=null,shots=null,stamp=0,serial=0;
function allowed(){return root.KVProtected===true&&root.KVRecoveryLimited!==true&&!!(legacy||custom)}
function init(old,next,real60){stamp++;for(const el of root.document?.querySelectorAll?.('.visual65')||[])el.remove();legacy=null;custom=null;shots=null;if(root.KVProtected!==true||root.KVRecoveryLimited===true)return false;
 if(root.KVVisual59?.valid?.(old))legacy=JSON.parse(JSON.stringify(old));
 if(valid(next))custom=JSON.parse(JSON.stringify(next));
 if(root.KVLearn60?.valid?.(real60)){const selected={};for(const tool of real60.tools){if(!['wireshark','wazuh'].includes(tool.id))continue;selected[tool.id]=JSON.parse(JSON.stringify(tool.images||[tool.image].filter(Boolean)))}shots=selected}return allowed()
}
function adapt(c,k){
 let kind=({flow:'timeline',compare:'comparison',stack:'layers',annotated:'peers',cycle:'cycle',tree:'tree'})[c.kind];
 // Older language cards retain their exact learning examples without adding
 // arbitrary "device" icons or converting unrelated elements to causal arrows.
 if(/^(?:e|g|t)/.test(k)&&['layers','timeline'].includes(kind))kind='example';
 return {...c,kind}
}
function cards(key){if(!allowed()||!keyOK(key))return [];const a=custom?.lessons?.[key];const b=legacy?.lessons?.[key];return JSON.parse(JSON.stringify(a||b?.map(c=>adapt(c,key))||[]))}
function el(p,t,v,cl){const n=root.document.createElement(t);if(cl)n.className=cl;if(v!=null)n.textContent=String(v);if(p)p.append(n);return n}
function attr(n,k,v){n.setAttribute(k,String(v));return n}
function svg(p,t,attrs,v){const n=root.document.createElementNS(NS,t);for(const [k,v] of Object.entries(attrs))attr(n,k,v);if(v!=null)n.textContent=String(v);p.append(n);return n}
/* Pictograms are categorical and decorative, not a purported screenshot.
   When no category matches, use a small neutral information/document symbol. */
const icons=[
 [/маршрутизатор|шлюз|router|gateway|коммутатор|switch/i,'M3 9h26v14H3z M7 14h3m4 0h3m4 0h3M8 9V4m16 5V4 M6 27h20'],
 [/сервер|server|контроллер домена|адресный сервер/i,'M5 4h22v10H5z M5 18h22v10H5z M9 9h2m4 0h8M9 23h2m4 0h8'],
 [/пк|клиент|компьютер|ноутбук|экран|client|workstation|browser|браузер/i,'M3 4h26v18H3z M11 28h10m-5-6v6'],
 [/диск|ssd|hdd|накопител|storage|блоков|устройство \/dev/i,'M4 4h24v24H4z M8 8h16v13H8z M20 24h4m-12 0h3'],
 [/cpu|процессор|ядро|processor|чип/i,'M8 8h16v16H8z M11 3v5m10-5v5M11 24v5m10-5v5M3 11h5m-5 10h5m16-10h5m-5 10h5M12 12h8v8h-8z'],
 [/озу|ram|памят|memory/i,'M3 8h26v16H3z M6 12h5v8H6z M14 12h5v8h-5z M22 12h4v8h-4z M8 24v4m5-4v4m5-4v4m5-4v4'],
 [/папк|каталог|directory|folder/i,'M3 7h11l3 4h12v17H3z'],
 [/пакет|кадр|datagram|frame|packet|сообщение/i,'M3 7h26v18H3z M3 7l13 10L29 7'],
 [/журнал|log|event|событи|отчёт|отчет|документ/i,'M7 3h12l6 6v20H7z M19 3v7h6M11 15h10m-10 5h10m-10 5h7'],
 [/ключ|сертификат|пароль|auth|tls|шифр|доступ|права/i,'M8 14V9a8 8 0 0 1 16 0v5 M5 14h22v15H5z M16 20v4'],
 [/сеть|сетевой|internet|облако|cloud|network|dns/i,'M9 25h17a5 5 0 0 0 0-10 9 9 0 0 0-17-2 6 6 0 0 0 0 12z'],
 [/терминал|shell|bash|console|command|команда|cli|powershell/i,'M3 5h26v23H3z M3 11h26 M8 16l5 4-5 4m9 0h7'],
 [/баз[аы] данн|database|sql|таблиц/i,'M5 8v16c0 3 22 3 22 0V8 M5 8c0-5 22-5 22 0s-22 5-22 0 M5 16c0 4 22 4 22 0'],
 [/пользовател|user|учётн|учетн/i,'M10 10a6 6 0 1 1 12 0 6 6 0 0 1-12 0 M4 28c0-12 24-12 24 0z'],
 [/время|timestamp|time|таймер|час/i,'M16 3a13 13 0 1 0 0 26 13 13 0 0 0 0-26 M16 8v9l6 4'],
 [/принтер|print/i,'M8 3h16v7H8z M3 10h26v13h-5 M8 19h16v10H8z M8 23H3V10m19 5h4'],
 [/ошибк|отказ|error|fail/i,'M16 3L30 28H2z M16 12v8m0 4v1'],
];
function pic(p,label){const path=icons.find(([re])=>re.test(label))?.[1]||'M7 3h12l6 6v20H7z M19 3v7h6M11 15h10m-10 5h8';const s=svg(p,'svg',{viewBox:'0 0 32 32',class:'v65-pic','aria-hidden':'true',focusable:'false'});svg(s,'path',{d:path,fill:'none',stroke:'currentColor','stroke-width':1.65,'stroke-linecap':'round','stroke-linejoin':'round'});return s}
function detail(p,v){return el(p,'p',v,'v65-detail')}
function node(p,r,cl=''){const n=el(p,'div',null,'v65-node '+cl);pic(n,r[0]);const body=el(n,'div');el(body,'strong',r[0]);detail(body,r[1]);return n}
function table(p,columns,rows){const scroll=el(p,'div',null,'v65-scroll');scroll.tabIndex=0;attr(scroll,'role','region');attr(scroll,'aria-label','Таблица учебного сравнения');const t=el(scroll,'table');const tr=el(el(t,'thead'),'tr');for(const c of columns)attr(el(tr,'th',c),'scope','col');const tbody=el(t,'tbody');for(const r of rows){const row=el(tbody,'tr');r.forEach((v,i)=>{const cell=el(row,i===0?'th':'td',v);if(!i)attr(cell,'scope','row')})}return t}
function timeline(p,c,cycle=false){const list=el(p,'ol',null,'v65-timeline'+(cycle?' v65-cycle':''));c.items.forEach((r,i)=>{const li=el(list,'li');el(li,'span',String(i+1),'v65-step');const body=el(li,'div');el(body,'strong',r[0]);detail(body,r[1])});if(cycle){const ret=el(p,'p','↺  Возврат к началу цикла','v65-return');attr(ret,'aria-label','Возврат к началу цикла')}}
function figureSVG(p,c,h=320){const wrap=el(p,'div',null,'v65-illustration');const g=svg(wrap,'svg',{viewBox:'0 0 600 '+h,class:'v65-illustration-svg',role:'img','aria-label':c.title+'. Условное изображение; элементы подписаны ниже.'});return g}
function shape(g,x,y,w,h,cl='v65-fig-box',rx=5){return svg(g,'rect',{x,y,width:w,height:h,rx,class:cl})}
function line(g,d,cl='v65-fig-trace'){return svg(g,'path',{d,fill:'none',class:cl,'stroke-linecap':'round','stroke-linejoin':'round'})}
function circle(g,x,y,r,cl='v65-fig-outline'){return svg(g,'circle',{cx:x,cy:y,r,class:cl})}
function tag(g,x,y,i){circle(g,x,y,15,'v65-fig-index');svg(g,'text',{x,y:y+5,'text-anchor':'middle',class:'v65-fig-num'},String(i+1))}
function idx(c,re){return c.items.findIndex(r=>re.test(r[0]))}
function mark(g,c,re,x,y){const i=idx(c,re);if(i>=0)tag(g,x,y,i)}
function graphicLabel(g,x,y,v){svg(g,'text',{x,y,'text-anchor':'middle',class:'v65-fig-label'},v)}
function roleIconAt(g,label,x,y,scale=1){const group=svg(g,'g',{transform:'translate('+x+' '+y+') scale('+scale+')',class:'v65-fig-icon'});const d=icons.find(([re])=>re.test(label))?.[1]||'M7 3h12l6 6v20H7z M19 3v7h6M11 15h10m-10 5h8';svg(group,'path',{d,fill:'none',stroke:'currentColor','stroke-width':1.65,'stroke-linecap':'round','stroke-linejoin':'round'})}
function legend(p,c){const list=el(p,'ol',null,'v65-fig-legend');c.items.forEach((r,i)=>{const li=el(list,'li');el(li,'span',String(i+1),'v65-fig-item');const box=el(li,'div');el(box,'strong',r[0]);detail(box,r[1])})}
function motherboard(p,c){const g=figureSVG(p,c,332);shape(g,20,16,560,300,'v65-case',13);shape(g,52,36,365,254,'v65-board',9);for(let i=0;i<5;i++){line(g,'M64 '+(55+i*42)+' H'+(112+i*7)+' V'+(70+i*39)+' H'+(265+i*7),'v65-board-trace');line(g,'M405 '+(65+i*43)+' H'+(364-i*5)+' V'+(80+i*35)+' H'+(295-i*6),'v65-board-trace')}
 // CPU socket, pins, RAM slots and M.2-like SSD. Component geometry is schematic.
 shape(g,100,66,136,135,'v65-fig-outline',7);shape(g,116,82,104,103,'v65-chip',5);for(let i=0;i<6;i++){line(g,'M'+(123+i*17)+' 72v10','v65-pin');line(g,'M'+(123+i*17)+' 185v8','v65-pin');line(g,'M106 '+(91+i*16)+'h10','v65-pin');line(g,'M220 '+(91+i*16)+'h10','v65-pin')};graphicLabel(g,168,139,'CPU');mark(g,c,/CPU|процессор/i,104,67);
 for(let i=0;i<2;i++){shape(g,267+i*58,57,38,151,'v65-memory',3);for(let j=0;j<5;j++)shape(g,273+i*58,68+j*24,26,17,'v65-chip',2);line(g,'M'+(268+i*58)+' 198h35','v65-pin')};graphicLabel(g,315,226,'RAM');mark(g,c,/RAM|ОЗУ/i,365,60);
 shape(g,105,245,206,28,'v65-memory',4);for(let j=0;j<3;j++)shape(g,122+j*44,250,34,17,'v65-chip',2);circle(g,292,259,5,'v65-fig-outline');graphicLabel(g,204,238,'SSD');mark(g,c,/SSD|накопител/i,318,258);
 shape(g,445,185,112,102,'v65-metal',7);circle(g,501,233,35,'v65-fig-outline');for(let i=0;i<8;i++){const a=i*Math.PI/4;line(g,'M501 233L'+(501+30*Math.cos(a))+' '+(233+30*Math.sin(a)),'v65-pin')}graphicLabel(g,500,304,'БП');mark(g,c,/БП|блок питания/i,548,189);mark(g,c,/плата|motherboard/i,52,36);el(p,'small','Условное размещение деталей — без масштаба, проводка и разъёмы упрощены.','v65-fig-note');legend(p,c)}
function cooling(p,c){const g=figureSVG(p,c,340);
 // Separate power supply; no arrow is invented from the PSU to the thermal path.
 shape(g,425,191,140,105,'v65-metal',6);circle(g,494,243,37,'v65-fig-outline');for(let i=0;i<7;i++){const a=i*Math.PI*2/7;line(g,'M494 243L'+(494+31*Math.cos(a))+' '+(243+31*Math.sin(a)),'v65-pin')}mark(g,c,/БП/i,552,197);
 shape(g,45,291,340,20,'v65-board',5);shape(g,125,249,185,35,'v65-chip',5);mark(g,c,/CPU/i,118,266);graphicLabel(g,217,271,'CPU');
 shape(g,123,229,190,7,'v65-thermal',3);mark(g,c,/Термопаста/i,105,232);shape(g,95,205,245,18,'v65-metal',3);for(let i=0;i<12;i++)shape(g,100+i*20,112,11,94,'v65-metal',2);mark(g,c,/Радиатор/i,89,166);
 shape(g,122,26,182,75,'v65-case',8);circle(g,213,64,35,'v65-fig-outline');for(let i=0;i<6;i++){const a=i*Math.PI/3;const x=213+Math.cos(a)*30,y=64+Math.sin(a)*30;line(g,'M213 64Q'+(213+Math.cos(a+.6)*20)+' '+(64+Math.sin(a+.6)*20)+' '+x+' '+y,'v65-pin')};circle(g,213,64,8,'v65-metal');mark(g,c,/Вентилятор/i,308,34);
 el(p,'small','Условный разрез: поверхности разделены для наглядности; детали на практике соприкасаются.','v65-fig-note');legend(p,c)}
function mockDesktop(p,c){const g=figureSVG(p,c,318);shape(g,22,18,556,282,'v65-case',8);shape(g,32,28,536,23,'v65-windowbar',5);circle(g,46,39,4,'v65-fig-accent');circle(g,59,39,4,'v65-metal');circle(g,72,39,4,'v65-metal');
 const coords=[[46,66,240,143],[310,66,244,72],[310,151,244,62],[46,226,240,58],[310,226,244,58]];
 c.items.forEach((r,i)=>{const[x,y,w,h]=coords[i]||[46,66,240,72];shape(g,x,y,w,h,'v65-window',5);shape(g,x,y,w,19,'v65-windowbar',4);tag(g,x+14,y+13,i);svg(g,'text',{x:x+35,y:y+15,class:'v65-fig-window-label'},r[0]);if(i===0){for(let j=0;j<12;j++)shape(g,x+17+j*18,y+47+(j%4)*11,10,78-(j%4)*11,'v65-bar',1)}else if(i===1){for(let j=0;j<3;j++){circle(g,x+15,y+30+j*13,3,'v65-fig-accent');line(g,'M'+(x+26)+' '+(y+30+j*13)+'h'+(w-42),'v65-ui-line')}}else if(i===2){for(let j=0;j<2;j++){shape(g,x+13,y+25+j*15,12,10,'v65-chip',1);line(g,'M'+(x+31)+' '+(y+30+j*15)+'h'+(w-47),'v65-ui-line')}}else{for(let j=0;j<4;j++)shape(g,x+16+j*(w-22)/4,y+29,Math.max(14,(w-40)/5),16,'v65-chip',2)}});el(p,'small','Условные миниатюры инструментов, не настоящий скриншот Windows и не результаты измерений.','v65-fig-note');legend(p,c)}
function fileBrowser(p,c){const g=figureSVG(p,c,260);shape(g,30,18,540,225,'v65-window',8);shape(g,30,18,540,30,'v65-windowbar',7);svg(g,'text',{x:47,y:38,class:'v65-fig-window-label'},' /');const rowY=65;line(g,'M85 62V'+(rowY+31*(c.items.length-1)+13),'v65-ui-line');c.items.forEach((r,i)=>{const y=rowY+i*31;line(g,'M85 '+(y+11)+'h30','v65-ui-line');const x=125;svg(g,'path',{d:'M'+x+' '+(y+1)+'h20l6 6h20v16h-46z',class:'v65-folder'});svg(g,'text',{x:182,y:y+19,class:'v65-fig-window-label'},r[0]);tag(g,530,y+11,i)});el(p,'small','Условное дерево каталогов; полный путь и файловые системы могут отличаться.','v65-fig-note');legend(p,c)}
function serverRoles(p,c){const g=figureSVG(p,c,295);shape(g,36,20,155,255,'v65-case',7);for(let i=0;i<4;i++){shape(g,50,37+i*52,126,40,'v65-metal',3);circle(g,63,57+i*52,4,'v65-fig-accent');for(let j=0;j<4;j++)line(g,'M'+(86+j*20)+' '+(52+i*52)+'v9','v65-pin')}
 c.items.forEach((r,i)=>{const x=220+(i%2)*178,y=26+Math.floor(i/2)*126;shape(g,x,y,161,111,'v65-window',8);roleIconAt(g,r[0],x+58,y+19,1.35);svg(g,'text',{x:x+80,y:y+87,'text-anchor':'middle',class:'v65-fig-window-label'},r[0]);tag(g,x+13,y+15,i)});el(p,'small','Иллюстрация возможных функций сервера; роли не означают отдельные физические машины.','v65-fig-note');legend(p,c)}
function device(p,c){if(idx(c,/плата|motherboard/i)>=0&&idx(c,/CPU/i)>=0&&idx(c,/RAM|ОЗУ/i)>=0&&idx(c,/SSD/i)>=0&&idx(c,/БП|блок питания/i)>=0)return motherboard(p,c);if(idx(c,/Термопаста/i)>=0&&idx(c,/Радиатор/i)>=0&&idx(c,/Вентилятор/i)>=0)return cooling(p,c);if(idx(c,/Task Manager/i)>=0&&idx(c,/Event Viewer/i)>=0)return mockDesktop(p,c);if(c.items.every(r=>r[0].startsWith('/')))return fileBrowser(p,c);if(idx(c,/AD DS/i)>=0&&idx(c,/DNS Server/i)>=0)return serverRoles(p,c);components(p,c)}
function envelope(p,c){const g=figureSVG(p,c,244);const n=c.items.length;c.items.forEach((r,i)=>{const inset=i*29,x=25+inset,y=22+i*34,w=550-inset*2,h=220-i*34;shape(g,x,y,w,h-12,i%2?'v65-layer-alt':'v65-layer',5);tag(g,x+18,y+17,i);svg(g,'text',{x:x+42,y:y+22,class:'v65-fig-window-label'},r[0])});el(p,'small','Условное вложение данных, не точное число байтов и не границы реального пакета в масштабе.','v65-fig-note');legend(p,c)}
function diskLayers(p,c){const g=figureSVG(p,c,248);shape(g,34,18,520,62,'v65-metal',8);circle(g,61,49,10,'v65-fig-outline');tag(g,35,22,0);svg(g,'text',{x:87,y:55,class:'v65-fig-window-label'},c.items[0][0]);for(let i=1;i<c.items.length;i++){const y=104+(i-1)*44,x=54+(i-1)*23;shape(g,x,y,490-(i-1)*46,35,i%2?'v65-layer':'v65-layer-alt',5);tag(g,x+16,y+17,i);svg(g,'text',{x:x+42,y:y+22,class:'v65-fig-window-label'},c.items[i][0])}el(p,'small','Схематическое представление уровней работы с носителем, без физического масштаба.','v65-fig-note');legend(p,c)}
function layers(p,c){if(/^Ethernet$/i.test(c.items[0][0])&&c.items.length<=5)return envelope(p,c);if(/SSD|Диск|Устройство|\/dev\//i.test(c.items[0][0])&&c.items.length<=4)return diskLayers(p,c);
 const g=figureSVG(p,c,Math.max(170,c.items.length*46+28));for(let i=0;i<c.items.length;i++){const r=c.items[i],x=26+i*7,y=16+i*46,w=548-i*14;shape(g,x,y,w,39,i%2?'v65-layer-alt':'v65-layer',5);tag(g,x+18,y+19,i);roleIconAt(g,r[0],x+43,y+7,.76);svg(g,'text',{x:x+78,y:y+25,class:'v65-fig-window-label'},r[0])};legend(p,c)}
function components(p,c){const grid=el(p,'div',null,'v65-components');for(const r of c.items)node(grid,r)}
function graphSketch(p,c){
 const zoom=el(p,'button','Увеличить схему','v65-graph-zoom');zoom.type='button';attr(zoom,'aria-expanded','false');const panel=el(p,'div',null,'v65-graph-scroll');panel.tabIndex=0;panel.id='v65-graph-panel-'+(++serial);attr(zoom,'aria-controls',panel.id);zoom.onclick=()=>{if(!allowed())return;const large=panel.dataset.zoom!=='true';panel.dataset.zoom=String(large);zoom.textContent=large?'Уместить схему':'Увеличить схему';attr(zoom,'aria-expanded',large);if(!large)panel.scrollLeft=0};attr(panel,'role','region');attr(panel,'aria-label','Схема связей: можно прокручивать');
 const n=c.items.length,degree=Array(n).fill(0);for(const [a,b] of c.links){degree[a]++;degree[b]++}
 const hub=degree.indexOf(Math.max(...degree)),star=n>=4&&degree[hub]>=n-1&&c.links.every(([a,b])=>a===hub||b===hub);
 let xy=[];const w=600,h=n<=3?170:350;
 if(n<=3)xy=Array.from({length:n},(_,i)=>[n===2?150+i*300:105+i*195,85]);
 else if(star){const rest=Array.from({length:n},(_,i)=>i).filter(i=>i!==hub);xy[hub]=[300,175];rest.forEach((v,j)=>{const a=-Math.PI/2+j*2*Math.PI/rest.length;xy[v]=[300+205*Math.cos(a),175+116*Math.sin(a)]})}
 else{const order=Array.from({length:n},(_,i)=>i);order.forEach((v,j)=>{const a=-Math.PI/2+j*2*Math.PI/n;xy[v]=[300+215*Math.cos(a),175+112*Math.sin(a)]})}
 const id='v65-link-'+(++serial),graphic=svg(panel,'svg',{viewBox:'0 0 '+w+' '+h,role:'img','aria-label':c.title+'. Подробное описание направлений подписано под схемой.',class:'v65-graph'});
 const defs=svg(graphic,'defs',{}),marker=svg(defs,'marker',{id,viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:6,markerHeight:6,orient:'auto'});svg(marker,'path',{d:'M0 0L10 5L0 10Z',class:'v65-arrowhead'});
 const labelPositions=[];for(const [a,b,label] of c.links){if(a===b){const [x,y]=xy[a];const top=y>90?-1:1;const d='M'+(x+45)+' '+(y+top*34)+' Q'+(x+100)+' '+(y+top*86)+' '+(x+6)+' '+(y+top*36);svg(graphic,'path',{d,class:'v65-link-path','marker-end':'url(#'+id+')'});labelPositions.push([x+72,y+top*64]);continue}
 const [x,y]=xy[a],[u,v]=xy[b],dx=u-x,dy=v-y,len=Math.hypot(dx,dy),trim=Math.min(65/(Math.abs(dx/len)||.001),39/(Math.abs(dy/len)||.001)),start=trim+2,end=trim+8;
 const x1=x+dx/len*start,y1=y+dy/len*start,x2=u-dx/len*end,y2=v-dy/len*end;const bidirectional=c.links.some(([i,j])=>i===b&&j===a),bend=bidirectional?18:0,mx=(x+u)/2-dy/len*bend,my=(y+v)/2+dx/len*bend;
 if(len<start+end){svg(graphic,'path',{d:'M'+x+' '+y+' Q'+mx+' '+my+' '+u+' '+v,class:'v65-link-path','marker-end':'url(#'+id+')'});}
 else svg(graphic,'path',{d:'M'+x1+' '+y1+' Q'+mx+' '+my+' '+x2+' '+y2,class:'v65-link-path','marker-end':'url(#'+id+')'});labelPositions.push([mx,my])}
 // A number references the complete edge label in the separate HTML legend.
 labelPositions.forEach(([x,y],j)=>{svg(graphic,'circle',{cx:x,cy:y,r:10,class:'v65-link-badge'});svg(graphic,'text',{x,y:y+4,'text-anchor':'middle',class:'v65-link-index'},String(j+1))});
 c.items.forEach((r,i)=>{const [x,y]=xy[i],g=svg(graphic,'g',{'aria-hidden':'true'});svg(g,'rect',{x:x-63,y:y-37,width:126,height:74,rx:9,class:'v65-graph-node'});const d=icons.find(([re])=>re.test(r[0]))?.[1]||'M7 3h12l6 6v20H7z M19 3v7h6M11 15h10m-10 5h8';
 const icon=svg(g,'g',{transform:'translate('+(x-12)+' '+(y-33)+') scale(.75)',class:'v65-graph-icon'});svg(icon,'path',{d,fill:'none',stroke:'currentColor','stroke-width':1.8,'stroke-linecap':'round','stroke-linejoin':'round'});
 const words=r[0].split(/\s+/),lines=[];let acc='';for(const word of words){if(acc&&Array.from(acc+' '+word).length>17){lines.push(acc);acc=word}else acc+=(acc?' ':'')+word}if(acc)lines.push(acc);const short=(v,n)=>Array.from(v).length>n?Array.from(v).slice(0,n-1).join('')+'…':v;
 const labels=lines.slice(0,2);if(lines.length>2)labels[1]=short(labels[1]+'…',17);labels.forEach((v,j)=>svg(g,'text',{x,y:y+7+j*15,'text-anchor':'middle',class:'v65-graph-label'},short(v,17)));
 })
}
function graph(p,c){if(!c.links?.length){components(p,c);return}graphSketch(p,c);
 const edges=el(p,'ol',null,'v65-edge-legend');for(const [a,b,label] of c.links){const li=el(edges,'li');el(li,'strong',c.items[a][0]+' → '+c.items[b][0]);el(li,'span',label)}
 const info=el(p,'details',null,'v65-component-info');el(info,'summary','Компоненты и пояснения');const nodes=el(info,'div',null,'v65-endpoints');for(const r of c.items)node(nodes,r)
}
function tree(p,c){const tree=el(p,'div',null,'v65-tree');node(tree,c.items[0],'v65-parent');const list=el(tree,'ul');for(const r of c.items.slice(1))node(el(list,'li'),r)}
function terminal(p,c){const term=el(p,'div',null,'v65-terminal');const bar=el(term,'div',null,'v65-terminal-bar');el(bar,'span','● ● ●');el(bar,'strong','Терминал · учебный пример');const pre=el(term,'pre');pre.tabIndex=0;attr(pre,'aria-label','Учебный текстовый пример, горизонтальная прокрутка');el(pre,'code',c.body||c.items.map(r=>r.join('  —  ')).join('\n'));const dl=el(p,'dl',null,'v65-annotations');for(const r of c.items){el(dl,'dt',r[0]);el(dl,'dd',r[1])}}
function example(p,c){if(c.body)el(p,'pre',c.body,'v65-language-body');const dl=el(p,'dl',null,'v65-language');for(const r of c.items){el(dl,'dt',r[0]);el(dl,'dd',r[1])}}
function draw(p,c){switch(c.kind){
 case 'timeline':case 'cycle':timeline(p,c,c.kind==='cycle');break;
 case 'layers':layers(p,c);break;
 case 'device':device(p,c);break;
 case 'tree':tree(p,c);break;
 case 'topology':case 'decision':graph(p,c);break;
 case 'terminal':terminal(p,c);break;
 case 'example':example(p,c);break;
 case 'table':if(c.columns&&c.rows){table(p,c.columns,c.rows);const dl=el(p,'dl',null,'v65-annotations');for(const r of c.items){el(dl,'dt',r[0]);el(dl,'dd',r[1])}}else table(p,['Элемент','Значение'],c.items);break;
 case 'comparison':table(p,['Элемент','Что отличает'],c.items);break;
 default:components(p,c)
}}
function card(p,c){const f=el(p,'figure',null,'v65-card v65-'+c.kind);const head=el(f,'div',null,'v65-head');el(head,'small',captions[c.kind],'v65-kicker');el(head,'h3',c.title);const art=el(f,'div',null,'v65-art');draw(art,c);el(f,'figcaption',c.caption,'v65-caption');const notes=[...art.querySelectorAll('.v65-detail,dd'),...(c.kind==='comparison'?art.querySelectorAll('tbody td'):[])];if(notes.length){const tool=el(f,'button','Скрыть пояснения','v65-recall');tool.type='button';attr(tool,'aria-expanded','true');notes.forEach(n=>n.id='v65-note-'+(++serial));attr(tool,'aria-controls',notes.map(n=>n.id).join(' '));const version=stamp;tool.onclick=()=>{if(!allowed()||version!==stamp)return;const open=notes.every(n=>n.hidden);for(const n of notes)n.hidden=!open;tool.textContent=open?'Скрыть пояснения':'Показать пояснения';attr(tool,'aria-expanded',open)}}return f}
const screenshotKeys={i3:['wireshark',0,1],s41:['wireshark',0],i27:['wazuh',0]};
function screenshotGallery(p,key){const spec=screenshotKeys[key];if(!spec||!shots?.[spec[0]])return;const pics=spec.slice(1).map(i=>shots[spec[0]][i]).filter(Boolean);if(!pics.length)return;const d=el(p,'details',null,'v65-more v65-screenshots');el(d,'summary','Реальный интерфейс · '+pics.length+' '+(pics.length===1?'иллюстрация':'иллюстрации'));let added=false;const version=stamp;d.ontoggle=()=>{if(!allowed()||version!==stamp){d.remove();return}if(!d.open||added)return;added=true;for(const im of pics){const fig=el(d,'figure',null,'v65-screen');const i=el(fig,'img');i.alt=im.alt;i.loading='lazy';i.decoding='async';i.src='data:'+im.mime+';base64,'+im.base64;const cap=el(fig,'figcaption',im.alt,'v65-caption');const credit=el(cap,'div',null,'v65-credit');const a=el(credit,'a','Оригинал в документации');a.href=im.source;a.target='_blank';a.rel='noopener noreferrer';a.referrerPolicy='no-referrer';el(credit,'p',im.license);el(credit,'p','Версия интерфейса может отличаться. Это не результат лаборатории на твоём устройстве.')}}}
function mount(host,key){if(!host||typeof host.querySelector!=='function')return null;const old=host.querySelector('.visual65'),data=cards(key);if(!data.length){old?.remove();return null}
 if(old?.dataset?.visual65Key===key&&old.dataset.visual65Stamp===String(stamp))return old;old?.remove();
 const section=el(null,'details',null,'visual65');section.dataset.visual65Key=key;section.dataset.visual65Stamp=String(stamp);attr(section,'data-reader57','skip');
 const summary=el(section,'summary',null,'v65-summary');pic(summary,data[0].title);const lead=el(summary,'span');el(lead,'strong','Наглядно · '+data.length+' '+(data.length===1?'схема':'схемы'));el(lead,'small',data[0].title);const content=el(section,'div',null,'v65-gallery'),version=stamp;let painted=false;
 function paint(){if(!allowed()||version!==stamp){section.remove();return}if(!section.open||painted)return;painted=true;card(content,data[0]);if(data[1]){const second=el(content,'details',null,'v65-more');el(second,'summary',data[1].title);card(second,data[1])}screenshotGallery(content,key)}
 section.ontoggle=paint;const heading=host.querySelector('.guide45-heading'),opening=host.querySelector('.foundation45')||Array.from(host.children||[]).find(n=>n.tagName==='P');if(opening?.after)opening.after(section);else if(heading?.after)heading.after(section);else host.prepend(section);section.open=true;paint();return section
}
root.KVVisual65={init,valid,cards,mount};
})(typeof window==='undefined'?globalThis:window);
