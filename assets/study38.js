'use strict';
window.KV38=(()=>{
let media,cleanup=()=>{},cardsCache;
const groups=[
 ['Компьютер','▦',[0,36,37,38,39,1,20,21,2,89]],
 ['Операционные системы','◫',[40,12,65,66,67,68,69,70,73,52]],
 ['Компьютерные сети','◎',[4,41,43,5,42,6,44,45,46,47,48,7,49,50,51]],
 ['Командная строка','›_',[8,53,54,55,9,10,13,25,24,108]],
 ['Серверная инфраструктура','▤',[76,14,78,79,82,15,17,18,19,27]],
 ['Основы ИБ','◇',[112,28,57,29,113,114,115,117,30,31]],
 ['Поиск неисправностей','⌕',[3,23,59,64,71,72,119,120,121,34]]
];
const syllabus=groups.flatMap(x=>x[2]);
const fields=['Windows','Linux','Сети','Active Directory','Серверы','Docker','Мониторинг','ИБ'];
const source=[12,10,50,14,17,27,23,30];
let faults=[];
const category38=i=>[15,30,45,55,65,75,85,100].findIndex(n=>i<n);
const el=(p,t,x,c)=>{const a=document.createElement(t);if(c)a.className=c;if(x!=null)a.textContent=x;p.append(a);return a};
const div=(p,c)=>el(p,'div',null,c),row=p=>div(p,'actions'),grid=p=>div(p,'tasks20');
function btn(p,t,f,on=false){const a=el(p,'button',t,on?'primary':'');a.type='button';a.onclick=f;return a}
function link(p,t,path,on=false){const a=el(p,'a',t,'btn'+(on?' primary':''));a.href='#'+path;return a}
function tile(p,t,detail,path){const a=el(p,'a');a.href='#'+path;el(a,'strong',t);el(a,'small',detail);return a}
function box(p,t){const a=div(p,'card pad37');el(a,'h2',t);return a}
function select(p,t,list,v,fn){const l=el(p,'label',t),s=el(l,'select');list.forEach((x,i)=>s.add(new Option(x,i)));s.value=v;s.onchange=()=>fn(+s.value);return s}
const day=(d=new Date())=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
const date=n=>new Date(n*86400000).toISOString().slice(0,10);
const today=()=>day(),lesson=i=>media.sysadmin30?.lessons?.[syllabus[i]],name=i=>lesson(i)?.title||'Нужна полная копия';
// The current six-month plan starts January 2027, then rolls from the
// current local calendar month. It does not erase December activity.
function planMonths53(now=new Date()){
 const start=now.getFullYear()*12+now.getMonth(),first=Math.max(start,2027*12);
 return Array.from({length:6},(_,i)=>new Date(Math.floor((first+i)/12),(first+i)%12,1));
}
const shuffle=x=>{const a=x.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const state=S=>S.meta?.learn38||{};
function commitGrade38(ctx,mutate){
 const S=ctx?.S,old=S?.meta,had=!!S&&Object.hasOwn(S,'meta');
 let next;
 try{
  if(!S||typeof ctx.save!=='function'||window.KVProgress?.freshFor?.(S)!==true||window.KVProgress?.writable?.()!==true) return false;
  if(old!=null&&(typeof old!=='object'||Array.isArray(old))||old?.learn38!==undefined&&(old.learn38===null||typeof old.learn38!=='object'||Array.isArray(old.learn38)))return false;
  const draft=JSON.parse(JSON.stringify(old?.learn38||{}));mutate(draft);
  next={...(old||{}),learn38:draft};
  if(new TextEncoder().encode(JSON.stringify({...S,meta:next})).byteLength>=950000)return false;
  S.meta=next;
  if(ctx.save()!==true||window.KVProgress?.writable?.()!==true||window.KVProgress?.freshFor?.(S)!==true)throw Error('save');
  return true;
 }catch{
  if(next&&S?.meta===next){if(had)S.meta=old;else delete S.meta}
  return false;
 }
}
const owner=()=>JSON.parse(localStorage.getItem('kv-cloud-session-v1')||'null')?.user?.id;
function copyAllowed(id){try{return !!id&&owner()===id&&window.KVProgress?.exportAllowed?.()===true}catch{return false}}
function snapshot(S,id){
 if(!copyAllowed(id))throw Error('owner');
 const key='kv-backup38:'+id;
 const data=JSON.parse(localStorage.getItem(key)||'[]');
 data.unshift({time:Date.now(),s:S});if(!copyAllowed(id))throw Error('owner');localStorage.setItem(key,JSON.stringify(data.slice(0,3)))
}
function file(t,s,id){if(!copyAllowed(id))return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));a.download=t+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
function index(add){syllabus.forEach((_,i)=>add('IT-фундамент',name(i),'study/read-'+i,[lesson(i)?.intro]));faults.forEach(([t,q,,, ,k],i)=>add('Диагностика',t,'study/case-'+i,[q,fields[k]]))}
function decorate(ctx,route){
 cleanup();cleanup=()=>{};const {A,S}=ctx,v=state(S),path=location.hash.slice(1);
 document.body.classList.toggle('eco38',!!v.eco);
 if(route==='home'){
  if(v.layout)A.querySelectorAll('.kv35-shortcuts,.academy-shared,.widget37'+(v.layout===1?',.kv35-metrics':'')).forEach(x=>x.hidden=true);
  const hero=A.querySelector('.kv35-actions');if(hero)hero.prepend(link(hero,'Учебный центр','study'));
  const root=A.querySelector('.academy-tracks');if(root){const a=tile(root,'IT-фундамент',Object.keys(v.done||{}).length+' / 75 · с нуля','study/base');a.className='foundation38';root.prepend(a)}
 }
 if(route==='settings'){const b=A.querySelector('#resetProgress');if(b)b.addEventListener('click',ev=>{try{if(window.KVProgress?.writable?.()===false||window.KVProgress?.freshFor?.(S)===false){ev.stopImmediatePropagation();alert('Прогресс изменился или хранилище недоступно. Обнови страницу перед сбросом.');return}if(prompt('Для сброса введи СБРОС. Сначала будет создана локальная копия.')!=='СБРОС'){ev.stopImmediatePropagation();return}if(window.KVProgress?.writable?.()!==true||window.KVProgress?.freshFor?.(S)!==true){ev.stopImmediatePropagation();alert('Прогресс изменился во время подтверждения. Сброс отменён.');return}snapshot(S)}catch{ev.stopImmediatePropagation();alert('Не удалось создать копию. Сброс отменён.')}},true)}
 if(route==='ready')link(A,'Проверка перед работой','study/offline',true);

}
// Older highlights store a paragraph index and exact quote. Compact reading
// changes DOM order, so recover an unambiguous exact quote without rewriting
// the stored record. Ambiguous or absent quotes are never guessed or deleted.
function highlightTarget53(texts,index,quote){
 if(typeof quote!=='string'||!quote)return null;
 const matches=x=>typeof x?.textContent==='string'&&x.textContent.includes(quote);
 if(matches(texts[index]))return texts[index];
 const candidates=Array.from(texts).filter(matches);
 return candidates.length===1?candidates[0]:null;
}

// Read only actual lesson theory. Answers and controls are not narration targets.
const readSkip57='[data-reader57="skip"],.readbar38,#quiz,#quizbox,#task,.sa-question,.recall47,.feedback,.mem-lesson-add,.bookControls39,.popup38,.lesson-nav,form';
function readerTexts57(host){
 return Array.from(host.querySelectorAll('p,li')).filter(p=>!p.closest(readSkip57)&&!p.querySelector('p,input,button,li,textarea')&&String(p.textContent||'').trim().length>15)
}
const anchor57=n=>{let h=2166136261;const t=String(n?.textContent||'').trim().replace(/\s+/g,' ');for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,'0')};
function validPosition57(p){return p?.revision===1&&Object.keys(p).length===4&&/^[a-f0-9]{8}$/.test(p.anchor)&&Number.isInteger(p.index)&&p.index>=0&&p.index<10000&&Number.isFinite(p.offset)&&p.offset>=0&&p.offset<=1}
function positionTarget57(texts,p){
 if(!validPosition57(p))return null;
 const matches=Array.from(texts).filter(n=>anchor57(n)===p.anchor);
 if(matches.length===1)return matches[0];return matches.length>1&&matches.includes(texts[p.index])?texts[p.index]:null
}
function reader(ctx,host,key,v){
 const bar=el(host,'details',null,'readbar38 card');host.prepend(bar);
 const summary=el(bar,'summary','Читалка'),tools=row(bar),out=el(bar,'p');out.setAttribute('role','status');
 const texts=()=>readerTexts57(host),visible=()=>texts().filter(p=>p.getClientRects().length>0);
 const canWrite=()=>{try{return window.KVProgress?.writable?.()===true&&window.KVProgress?.freshFor?.(ctx.S)===true}catch{return false}};
 const write=fn=>{const ok=commitGrade38(ctx,fn);if(ok)v=state(ctx.S);return ok};
 const report=ok=>out.textContent=ok?'Сохранено.':'Сохранение не подтверждено. Проверь прогресс или сохрани копию.';
 function style(){texts().forEach(p=>{p.style.fontSize=[16,19,22,25][v.size??1]+'px';p.style.lineHeight=[1.45,1.75,2][v.spacing??1]})}
 const size=select(tools,'Текст',['16','19','22','25'],v.size??1,i=>{const ok=write(d=>{d.size=i});if(!ok)size.value=v.size??1;else style();report(ok)});
 const spacing=select(tools,'Интервал',['1,45','1,75','2'],v.spacing??1,i=>{const ok=write(d=>{d.spacing=i});if(!ok)spacing.value=v.spacing??1;else style();report(ok)});
 let selection='',node;
 const dict=media.glossary||[],l=key.startsWith('study/')?lesson(+key.split('-')[1]):key.startsWith('sysadmin/')?media.sysadmin30?.lessons?.[+key.split('-')[1]]:null,terms=[...(l?.terms||[]),...dict];
 function explain(ev){const word=String(getSelection()).trim();if(!word||!texts().some(p=>p.contains(ev.target)))return;const found=terms.find(x=>x[0].toLowerCase()===word.toLowerCase());if(!found)return;const popup=el(host,'div',found.join(' — '),'popup38 card');btn(popup,'Закрыть',()=>popup.remove());setTimeout(()=>popup.remove(),12000)}
 host.addEventListener('dblclick',explain);
 function pick(){const s=getSelection();if(!s?.isCollapsed&&host.contains(s?.anchorNode)&&!bar.contains(s.anchorNode)){const p=texts().find(p=>p.contains(s.anchorNode)&&p.contains(s.focusNode));if(!p){selection='';node=null;return}selection=s.toString().trim().slice(0,800);node=p;out.textContent='Выбрано · '+selection.slice(0,60)}}
 document.addEventListener('selectionchange',pick);
 function mark(p,t,color){
  if(!p||!t||!Number.isInteger(color)||color<0||color>2)return false;const walk=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);let n;
  while(n=walk.nextNode()){const k=n.data.indexOf(t);if(k<0||n.parentElement.closest('mark'))continue;const r=new Range();r.setStart(n,k);r.setEnd(n,k+t.length);const m=document.createElement('mark');m.style.background=['#f9d675','#80e4c2','#c6abff'][color];m.style.color='#132131';r.surroundContents(m);return m}return false
 }
 const list=()=>Array.isArray(v.highlights?.[key])?v.highlights[key]:[];
 function highlights(){const pool=texts();for(const item of list())if(Array.isArray(item)){const [i,t,c]=item;const target=highlightTarget53(pool,i,t);if(target&&!Array.from(target.querySelectorAll('mark')).some(m=>m.textContent===t))mark(target,t,c)}}
 for(const [i,t] of ['Жёлтый','Мятный','Сиреневый'].entries())btn(tools,t,()=>{if(!canWrite()){report(false);return}const pool=texts(),target=pool.includes(node)?mark(node,selection,i):null;if(!target){out.textContent='Выдели фразу внутри одного абзаца.';return}const ok=write(d=>{d.highlights??={};(d.highlights[key]??=[]).push([pool.indexOf(node),selection,i])});if(!ok&&target.parentNode){const parent=target.parentNode;parent.replaceChild(document.createTextNode(target.textContent),target);parent.normalize?.()}report(ok)});
 btn(tools,'В карточки',()=>{if(!selection||!texts().includes(node)){out.textContent='Сначала выдели фразу в уроке.';return}if(!canWrite()){report(false);return}const q=prompt('Вопрос для карточки',selection.slice(0,45));if(q?.trim()){const ok=write(d=>{d.cards??=[];d.cards.push({q:q.slice(0,200),a:selection,key})});report(ok)}});link(tools,'Мои карточки','study/cards');
 const query=el(bar,'input');query.placeholder='Термин из текста';query.setAttribute('aria-label','Найти определение');
 btn(bar,'Что значит?',()=>{const t=(query.value.trim()||selection).toLowerCase();const found=t&&(terms.find(x=>x[0].toLowerCase()===t)||terms.find(x=>x[0].toLowerCase().includes(t)));out.textContent=found?found[0]+' — '+found[1]:'Выдели термин или введи его вручную. Больше определений в справочнике.'});
 link(bar,'Справочник','shift/book');
 btn(tools,'Объясни проще',()=>{const ib=ctx.C.lessons.find(x=>'lesson/'+x.id===key);out.textContent=l?l.terms.slice(0,3).map(x=>x.join(' — ')).join('. ')+'. Пример. '+l.practice[2]:ib?.example||visible()[0]?.textContent||'Открой справочник'});
 btn(tools,'Озвучить открытую теорию',()=>{const ss=window.speechSynthesis,voice=ss?.getVoices().find(x=>x.localService&&x.lang.startsWith('ru'));if(!voice){out.textContent='Локальный русский голос не найден. Проверь настройки синтеза речи устройства.';return}const words=visible().map(p=>p.textContent).join(' ');if(!words){out.textContent='Открой теорию. Ответы проверок не озвучиваются.';return}ss.cancel();for(const t of words.match(/.{1,170}(?:\s|$)/gu)||[]){const u=new SpeechSynthesisUtterance(t);u.voice=voice;u.lang=voice.lang;ss.speak(u)}});
 btn(tools,'Режим книги',()=>KV39.book(host));btn(tools,'Стоп',()=>window.speechSynthesis?.cancel());
 let identity=null,saved=null,legacy=0;try{identity=owner();if(identity){const raw=JSON.parse(localStorage.getItem('kv-position57:'+identity+':'+key)||'null');saved=validPosition57(raw)?raw:null;const x=Number(localStorage.getItem('kv-position38:'+identity+':'+key));legacy=Number.isFinite(x)&&x>=0&&x<=1?x:0}}catch{}
 const posKey=identity?'kv-position57:'+identity+':'+key:null,oldKey=identity?'kv-position38:'+identity+':'+key:null;
 function place(){const pool=visible(),edge=100;const node=pool.find(p=>{const r=p.getBoundingClientRect();return r.bottom>edge&&r.top<Math.min(innerHeight,edge+100)});if(!node)return null;const r=node.getBoundingClientRect();return {revision:1,anchor:anchor57(node),index:texts().indexOf(node),offset:Math.max(0,Math.min(1,(edge-r.top)/Math.max(1,r.height)))}}
 function display(){const pool=visible(),words=pool.reduce((n,p)=>n+p.textContent.trim().split(/\s+/).length,0),current=place(),idx=current?pool.indexOf(positionTarget57(texts(),current)):-1,remaining=idx<0?words:pool.slice(idx).reduce((n,p)=>n+p.textContent.trim().split(/\s+/).length,0);const t='Читалка · открытый текст'+(words?' · около '+Math.max(1,Math.ceil(remaining/175))+' мин':'');if(summary.textContent!==t)summary.textContent=t}
 let armed=0,lastStored=saved?JSON.stringify(saved):'',lastWrite=0;
 function arm(ev){if(ev.isTrusted===false||location.hash.slice(1)!==key)return;const control=ev.target?.closest?.('button,a,input,select,textarea,summary,[contenteditable=true]');if(ev.type==='keydown'&&!['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(ev.key))return;if(control&&!control.closest?.('.bookControls39'))return;armed=Date.now()+2500}
 function remember(){
  if(!bar.isConnected||location.hash.slice(1)!==key)return;display();if(!posKey||Date.now()>armed||Date.now()-lastWrite<180)return;
  const p=place();if(!validPosition57(p))return;const raw=JSON.stringify(p);if(raw===lastStored)return;
  try{if(owner()!==identity)return;localStorage.setItem(posKey,raw);saved=p;lastStored=raw;lastWrite=Date.now();const height=document.documentElement.scrollHeight-innerHeight;if(height>0&&!document.body.classList.contains('reading39'))localStorage.setItem(oldKey,String(Math.max(0,Math.min(1,scrollY/height))))}catch{}
 }
 if(saved||legacy>.01)btn(tools,'К месту чтения',()=>{
  armed=0;bar.open=false;const target=positionTarget57(texts(),saved);
  if(target){for(let d=target.closest('details');d;d=d.parentElement?.closest('details'))d.open=true;if(!target.getClientRects().length){out.textContent='Открой раздел с сохранённым абзацем. Старое место сохранено.';return}const r=target.getBoundingClientRect(),delta=r.top+saved.offset*r.height-100;if(document.body.classList.contains('reading39'))host.scrollTop+=delta;else scrollTo(0,scrollY+delta)}
  else if(legacy>.01)scrollTo(0,legacy*Math.max(0,document.documentElement.scrollHeight-innerHeight));else out.textContent='Сохранённый абзац не найден в открытом разделе. Старое место сохранено.'
 },true);
 function refresh(){style();highlights();display();if(!bar.isConnected)window.speechSynthesis?.cancel()}
 refresh();
 const observe=typeof MutationObserver==='function'?new MutationObserver(records=>{if(records.some(r=>!bar.contains(r.target))){window.speechSynthesis?.cancel();refresh()}}):null;
 observe?.observe(host,{childList:true,subtree:true,attributes:true,attributeFilter:['data-reader57','open']});
 for(const type of ['wheel','touchstart','pointerdown','keydown'])window.addEventListener(type,arm,{passive:true});
 window.addEventListener('scroll',remember,{passive:true});host.addEventListener('scroll',remember,{passive:true});
 return ()=>{observe?.disconnect();host.removeEventListener('dblclick',explain);host.removeEventListener('scroll',remember);window.removeEventListener('scroll',remember);for(const type of ['wheel','touchstart','pointerdown','keydown'])window.removeEventListener(type,arm);document.removeEventListener('selectionchange',pick);window.speechSynthesis?.cancel()}
}
// Called after guide construction; English quiz switches are in-place and
// temporarily remove data-unit, so never attach a reader to answer screens.
function attachReader(ctx,route){
 const {A,S}=ctx,path=location.hash.slice(1);
 if(route==='lesson'||/^sysadmin\/lesson-\d+$/.test(path)||/^study\/read-\d+$/.test(path)){
  const content=A.querySelector('.reader38')||A.querySelector('.sa-reading')||A.querySelector('.reading');if(content)cleanup=reader(ctx,content,path,state(S));return
 }
 if(!/^english\/(?:day|it)\d+$/.test(path))return;
 const host=A.querySelector('#en-body');if(!host)return;let dispose=()=>{};
 function refresh(){if(host.dataset.unit!==path.split('/')[1]){dispose();dispose=()=>{};return}if(!host.querySelector('.readbar38')){dispose();dispose=reader(ctx,host,path,state(S))}}
 refresh();const watch=typeof MutationObserver==='function'?new MutationObserver(refresh):null;watch?.observe(host,{attributes:true,attributeFilter:['data-unit']});
 cleanup=()=>{watch?.disconnect();dispose()}
}

const pages=[['','Сегодня'],['base','IT-фундамент'],['fix','Диагностика'],['map','Карьера'],['exam','Экзамены'],['stats','Аналитика'],['cards','Карточки'],['offline','Офлайн']];
const tracks=['Help Desk','Junior SysAdmin','SOC L1','Сети','Linux','Windows Server','Итоговая аттестация'];
function render(ctx,id=''){
 const {A,S}=ctx;A.replaceChildren();const root=div(A,'dash20 hub36 pro37 learn38'),head=div(root,'card pad37');let v=state(S);const grade=fn=>{const ok=commitGrade38(ctx,fn);if(ok)v=state(S);return ok};
 const idx=+id.split('-')[1],go=t=>location.hash='study'+(t?'/'+t:''),refresh=()=>render(ctx,id);
 el(head,'div','KERNVIK   /   '+(window.KVRelease?.version||''),'eyebrow');el(head,'h1','Учебный центр');const nav=row(head);
 for(const [k,t] of pages)link(nav,t,'study'+(k?'/'+k:''),id===k||k===''&&/^today-(?:soc|sa)$/.test(id));
 const done=i=>!!v.done?.[i],solved=i=>v.cases?.[i]?.pass,nDone=syllabus.filter((_,i)=>done(i)).length;
 if(faults.length!==100&&(id==='fix'||id.startsWith('case-'))){const b=box(root,'Нужна защищённая копия диагностики');el(b,'p','Ранее выполненные решения и прогресс сохранены. С интернетом обнови офлайн-копию, чтобы открыть полный набор задач.');link(b,'Без интернета','ready',true);return;}
 function set(k,x){const ok=grade(d=>{d[k]=x});if(!ok)el(head,'p','Изменение не сохранено; прежние настройки сохранены.','muted');return ok}
 if(id==='base'){
  const b=box(root,'IT-фундамент · '+nDone+' / 75');el(b,'p','Маршрут по материалам академии. Для зачёта пройди практику в конце каждой темы. Отметки основного курса сохраняются отдельно.');
  const g=grid(b);let offset=0;
  groups.forEach(([title,icon,ids],i)=>{const start=offset;offset+=ids.length;const d=el(g,'details',null,'module38');el(d,'summary',icon+'   '+title+' · '+ids.filter((x,j)=>done(start+j)).length+'/'+ids.length);ids.forEach((x,j)=>tile(d,(done(start+j)?'✓ ':'')+(start+j+1)+'. '+name(start+j),lesson(start+j)?.terms.slice(0,2).map(x=>x[0]).join(' · '),'study/read-'+(start+j)))});
  return
 }
 if(id.startsWith('read-')&&lesson(idx)){
  const l=lesson(idx),i=syllabus[idx],base=media.sysadmin?.lessons?.[i],b=box(root,(idx+1)+' / 75 · '+l.title);b.classList.add('reader38');
  el(b,'p',l.intro);for(const t of base?.theory||[])el(b,'p',t);
  const flow=div(b,'flow38');for(const [k,t] of [['Начни с понятия',l.terms[0][0]],['Проверь себя',l.practice[0]],['Проверь вывод',l.practice[2]]]){const a=div(flow);el(a,'small',k);el(a,'strong',t)}
  el(b,'h3','Основные понятия');for(const [t,x] of l.terms)el(b,'p',t+' — '+x);
  for(const ref of l.refs||[]){
   const n=Number(ref.slice(1)),src=ref.startsWith('d')?media.dstu27?.textbook?.[n]:ctx.C.lessons.find(x=>x.id===n);
   if(!src)continue;
   const expanded=el(b,'details');el(expanded,'summary','Связанный материал · '+src.title);
   const isD=ref.startsWith('d'),canonical=isD?'dstu/read/'+n+'/0':'lesson/'+n;
   const available=!isD||window.KVDstu?.valid?.(media.dstu27)===true&&window.KVDstu?.readable?.(media.dstu27)===true;
   if(available)link(expanded,'Открыть полную главу',canonical);else{el(expanded,'p','Полная глава недоступна в этой копии. Ниже сохранённый справочный фрагмент.');for(const section of src.sections||[]){el(expanded,'h3',section.title||section[0]);const body=section.text||section[1];for(const text of Array.isArray(body)?body:String(body||'').split('\n\n'))el(expanded,'p',text)}}
  }
  el(b,'h3','Частая ошибка');el(b,'p',l.error.join(' · '));
  const exercise=el(b,'details');exercise.setAttribute('data-reader57','skip');el(exercise,'summary',l.independent[0]);el(exercise,'p',l.independent[1]);
  const practice=box(root,'Практическая проверка');el(practice,'p',l.practice[0]);const a=el(practice,'input');a.placeholder='Введи ответ';const msg=el(practice,'p',v.done?.[idx]?'✓ Практика ранее зачтена':'');msg.setAttribute('role','status');
  btn(practice,'Проверить',()=>{if(!a.value.trim())return;if(typeof window.KVWork?.saAnswerMatches!=='function'){msg.textContent='Проверка синтаксиса недоступна. Обнови копию; прежние отметки сохранены.';return}const ok=window.KVWork.saAnswerMatches(a.value,l.practice[1]);const saved=grade(d=>{d.first??={};d.first[idx]??={ok,date:today()};if(ok){d.done??={};d.done[idx]=today()}});msg.textContent=(ok?'Верно. '+l.practice[2]:'Проверь формулировку. Образец ответа — '+l.practice[1][0])+(saved?'':' · Запись не подтверждена; прежний прогресс сохранён.')},true);
  const r=row(practice);link(r,'Полный урок','sysadmin/lesson-'+i);link(r,'Карта','study/base');if(idx<74)link(r,'Дальше','study/read-'+(idx+1),true);return
 }
 if(id==='fix'){
  const b=box(root,'Найди неисправность · '+faults.filter((_,i)=>solved(i)).length+' / 100');
  fields.forEach((t,k)=>{const d=el(b,'details');el(d,'summary',t+' · '+faults.filter(x=>x[5]===k).length);const g=grid(d);faults.forEach(([x,,,,,n],i)=>{if(k===n)tile(g,(solved(i)?'✓ ':'')+x,'Задача '+(i+1),'study/case-'+i)})});return
 }
 if(id.startsWith('case-')&&faults[idx]){
  const [title,q,result,reason,fix,k]=faults[idx],b=box(root,fields[k]+' · '+title);
  const other=shuffle(faults.filter(x=>x[5]===k&&x[1]!==q&&x[3]!==reason)).slice(0,2),pool=shuffle([faults[idx],...other]);
  el(b,'p','Выбери проверки, изучи результаты и укажи причину. Изменения на реальном устройстве не выполняются.');
  const log=div(b,'log38'),answers=div(b);let evidence=false;
  for(const x of pool)btn(b,x[1],function(){this.disabled=true;el(log,'p',x[1]+' → '+(x[1]===q?result:'На этом узле отклонений не обнаружено.'));if(x[1]===q)evidence=true});
  b.append(answers);el(answers,'h3','Что произошло?');const msg=el(answers,'p');
  for(const x of shuffle(pool))btn(answers,x[3],()=>{if(!evidence){msg.textContent='Сначала найди подтверждение в результатах проверок.';return}
   const ok=x[3]===reason,saved=grade(d=>{d.cases??={};const c=d.cases[idx]??={first:ok,date:today(),attempts:0};c.attempts++;if(ok)c.pass=true});
   msg.textContent=(ok?'Верно: '+result+' → '+reason+'. '+fix+'. После изменения проверь исходный симптом.':'Эта причина не объясняет результат «'+result+'». Повтори проверку.')+(saved?'':' · Запись не подтверждена; прежний прогресс сохранён.')}).className='answer36';
  const r=row(b);link(r,'Урок по теме','sysadmin/lesson-'+source[k]);link(r,'К списку','study/fix');link(r,'Следующая задача','study/case-'+((idx+1)%100),true);return
 }
 if(id==='cards'){
  const b=box(root,'Карточки из выделений');if(!v.cards?.length)el(b,'p','В уроке выдели текст, раскрой «Читалку» и нажми «В карточки».');
  for(const c of v.cards||[]){const d=el(b,'details');el(d,'summary',c.q);el(d,'p',c.a);link(d,'К источнику',c.key)}link(row(b),'Интервальное повторение','shift/repeat');return
 }
 if(id==='exam'||id==='entry'){
  const entry=id==='entry',b=box(root,entry?'Входное тестирование':'Квалификационные экзамены');
  const sa=KVCareer.bank('sa'),ib=KVCareer.bank('ib'),by=(a,re)=>a.filter(q=>re.test(q[1]));
  const banks=[by(sa,/железо|рабочие|Windows$/i),sa,ib,by(sa,/сети/i),by(sa,/Linux/),by(sa,/Windows Server/),sa.concat(ib)];
  const run=div(b),menu=grid(b);
  function quiz(k){
   menu.hidden=true;run.replaceChildren();let pos=0,score=0;const missed=[],given=[];
   const qs=entry?fields.map((t,i)=>shuffle([banks[5],banks[4],banks[3],banks[5],by(sa,/Серверные/),by(sa,/Docker/),by(sa,/Мониторинг/),banks[2]][i])[0]):shuffle(banks[k]).slice(0,k===6?21:10);
   if(qs.some(q=>!q)||!qs.length){el(run,'p','Обнови копию материалов в разделе «Без интернета».');return}
   function draw(){
    run.replaceChildren();
    if(pos===qs.length){
     const result={score,total:pos,when:today(),missed:missed.map(x=>x[0])},passed=score/pos>=.8;
     const saved=grade(d=>{if(entry)d.entry={...result,weak:missed.map(x=>qs.indexOf(x))};else{d.exams??={};d.exams[k]=result;if(passed){d.passed??={};d.passed[k]=result}}});
     el(run,'h3',score+' / '+pos+' · '+(!saved?'Запись не подтверждена':entry?'Маршрут обновлён':passed?'Зачёт':'Нужно 80%'));
     for(const q of missed){const a=el(run,'details');el(a,'summary',q[2]);el(a,'p','Твой ответ — '+given[missed.indexOf(q)]);el(a,'p',q[3]+' · '+q[4]);link(a,'Повторить',q[5])}
     if(!entry&&passed&&saved)certificate(run,k,result);
     link(row(run),'Мой день','study');btn(run,'Ещё раз',()=>quiz(k));return
    }
    const q=qs[pos];el(run,'p',(pos+1)+' / '+qs.length+' · '+q[1]);el(run,'h3',q[2]);
    const choices=[q[3]];for(const x of shuffle(sa.concat(ib).filter(x=>x[1]===q[1]))){if(!choices.includes(x[3]))choices.push(x[3]);if(choices.length===4)break}
    for(const a of shuffle(choices))btn(run,a,()=>{if(a===q[3])score++;else{missed.push(q);given.push(a)}pos++;draw()}).className='answer36'
   }
   draw()
  }
  function certificate(p,k,result){btn(p,'Сертификат · печать / PDF',()=>{
   const person=prompt('Имя в учебном сертификате',S.profile?.name||'');if(!person?.trim())return;
   const page=div(document.body,'cert38');el(page,'h3','KERNVIK ACADEMY   /   '+(window.KVRelease?.version||''));el(page,'h1','Учебный сертификат');el(page,'h2',person);el(page,'p','Завершён внутренний экзамен «'+tracks[k]+'»');el(page,'h2',result.score+' / '+result.total);el(page,'p',date(result.when)+' · Самостоятельное обучение');window.addEventListener('afterprint',()=>page.remove(),{once:true});try{window.print()}finally{setTimeout(()=>page.remove(),60000)}
  })}
  if(entry)quiz(0);else{el(run,'p','Проходной балл — 80%. По 10 вопросов, в итоговом экзамене — 21. Для PDF выбери «Сохранить как PDF» в диалоге печати.');
   tracks.forEach((t,k)=>{const a=div(menu,'card pad37'),r=v.exams?.[k];el(a,'h3',t);el(a,'p',r?r.score+' / '+r.total:'Без попыток');btn(a,'Начать',()=>quiz(k),true);if(v.passed?.[k])certificate(a,k,v.passed[k])})}
  return
 }
 if(id==='map'){
  [['Системное администрирование',['Help Desk','Junior SysAdmin','SysAdmin'],[0,1,5],[0,2,4]],['Информационная безопасность',['Стажёр ИБ','SOC L1','SOC L2'],[3,2,6],[2,5,6]],['Защита инфраструктуры',['Сисадмин','Инженер ИБ','Security Engineer'],[4,5,6],[1,4,5]]].forEach(([t,roles,tests,mods],i)=>{
   const b=box(root,t),g=grid(b);
   roles.forEach((r,j)=>{const a=div(g,'pad37 card'),m=groups[mods[j]],k=tests[j],cat=[[0,1,4],[2,7,6],[1,3,7]][i][j],total=Array.from({length:100},(_,n)=>n).filter(n=>category38(n)===cat&&solved(n)).length;
    el(a,'h3',(j+1)+' · '+r);tile(a,m[0],m[2].filter(x=>done(syllabus.indexOf(x))).length+' / '+m[2].length+' тем','study/base');tile(a,fields[cat],total+' задач из необходимых '+(j+1),'study/fix');tile(a,tracks[k],v.passed?.[k]?'✓ Зачёт':'Пройти экзамен','study/exam')})
  });return
 }
 const entries=S.calendar?.entries||{},mins=t=>Math.max(0,+entries[date(t)]?.minutes||0),sum=(t,n)=>Array.from({length:n},(_,i)=>mins(t-i)).reduce((x,y)=>x+y,0);
 const accuracy=fields.map((t,k)=>{const a=Array.from({length:100},(_,i)=>category38(i)===k?v.cases?.[i]:null).filter(Boolean);return [t,a.filter(x=>x.first).length,a.length,k]}).sort((a,b)=>(a[2]?a[1]/a[2]:2)-(b[2]?b[1]/b[2]:2));
 if(id==='stats'){
  const b=box(root,'Учебное время · минуты'),now=today(),d=new Date(),start=day(new Date(d.getFullYear(),d.getMonth(),1)),prior=day(new Date(d.getFullYear(),d.getMonth()-1,1));
  const g=grid(b);for(const [title,t] of [['Сегодня',mins(now)],['За неделю',sum(now,7)],['Этот месяц',sum(now,now-start+1)],['Прошлый месяц',sum(start-1,start-prior)]])tile(g,title,t+' мин','calendar');
  const chart=div(b,'bars37');const week=Array.from({length:8},(_,i)=>sum(now-7*(7-i),7));el(b,'small','Последние 8 недель · от ранней к текущей');
  for(const n of week){const a=el(chart,'a');a.href='#calendar';el(a,'small',n);div(a).style.height=4+n/Math.max(1,...week)*90+'px'}
  const sums=(title,arr)=>{el(b,'small',title);const chart=div(b,'bars37');for(const [t,n] of arr){const a=el(chart,'a');a.href='#calendar';el(a,'small',n);div(a).style.height=4+n/Math.max(1,...arr.map(x=>x[1]))*70+'px';el(a,'small',t)}};
  sums('Последние 7 дней',Array.from({length:7},(_,i)=>[date(now-6+i).slice(8),mins(now-6+i)]));
  sums('По месяцам',Array.from({length:6},(_,i)=>{const a=day(new Date(d.getFullYear(),d.getMonth()-5+i,1)),z=Math.min(now,day(new Date(d.getFullYear(),d.getMonth()-4+i,0)));return [date(a).slice(5,7),sum(z,z-a+1)]}));
  el(b,'h3','365 дней · ярче при 15, 30 и 60 минутах');const heat=div(b,'heat38'),detail=el(b,'p','Выбери день');
  for(let i=364;i>=0;i--){const t=now-i,x=mins(t),a=btn(heat,'',()=>detail.textContent=a.title);a.title=date(t)+' · '+x+' мин';a.setAttribute('aria-label',a.title);a.style.opacity=[.12,.32,.55,.78,1][x>=60?4:x>=30?3:x>=15?2:x?1:0]}
  const p=box(root,'Диагностика · с первой попытки');
  for(const [t,n,m] of accuracy){const a=tile(p,t,m?n+' / '+m+' · '+Math.round(n/m*100)+'%':'Нет попыток','study/fix');a.className='meter36';const bar=el(a,'progress');bar.max=m||1;bar.value=n}
  const reviewed=Object.values(S.meta?.shift37?.reviews||{});el(p,'p','Повторение стажировки · забыто по самооценке или ошибкам '+reviewed.filter(x=>x.failed).length+' из '+reviewed.length+'. Срок наступил у '+reviewed.filter(x=>x.due<=now).length+' карточек.');
  const speed=Object.values(v.done||{}).filter(x=>x>now-28).length;
  el(p,'p',nDone===75?'IT-фундамент завершён':speed?'Прогноз завершения IT-фундамента по темпу за 28 дней · '+date(now+Math.ceil((75-nDone)*28/speed)):'Для прогноза пройди первую тему IT-фундамента.');link(p,'Полная аналитика ИБ','insights');return
 }
 if(id==='offline'){
  link(row(root),'Автокопии и состояние устройства','pro/device');const b=box(root,'Проверка перед работой'),info=el(b,'p'),msg=el(b,'p');msg.setAttribute('role','status');
  navigator.storage?.estimate?.().then(d=>info.textContent='Данные сайта · '+Math.round(d.usage/1048576)+' МБ. Лимит браузера · '+Math.round(d.quota/1048576)+' МБ. Внешние видео не входят.').catch(()=>{});
  async function check(repair){
   const sw=navigator.serviceWorker?.controller;if(!sw){msg.textContent='Оболочка пока не активна. Перезапусти приложение с интернетом.';return}
   msg.textContent='Проверяю файлы…';const ch=new MessageChannel(),timer=setTimeout(()=>msg.textContent='Проверка не завершена.',30000);
   ch.port1.onmessage=({data:x})=>{clearTimeout(timer);msg.textContent='Файлы оболочки · '+x.count+' / '+x.total+'. Восстановлено · '+x.fixed+'. '+(x.total===x.count?'Оболочка исправна. Проверь также копию по паролю.':'Для восстановления подключись к интернету.')};sw.postMessage({type:'KV_CHECK',repair},[ch.port2])
  }
  const r=row(b);btn(r,'Проверить оболочку',()=>check(false),true);btn(r,'Восстановить при наличии сети',()=>check(true));check(false);
  el(b,'p','Зашифрованные курсы проверяются отдельно. Пароль используется здесь только для чтения локальной копии.');
  const pw=el(b,'input');pw.type='password';pw.placeholder='Пароль офлайн-копии';pw.autocomplete='off';const details=div(b);
  btn(b,'Проверить курсы',async()=>{if(!pw.value)return;details.textContent='Проверка…';try{const task=KVCheckCopy(pw.value);pw.value='';const d=await task;if(!d)throw Error();details.replaceChildren();for(const [t,k] of [['ИБ','review'],['IT-фундамент и сисадминство','sysadmin30'],['Английский','english'],['Стажировка','company31'],['SOC','cdc34'],['Homelab','homelab33'],['Карьера','career32'],['Видеокаталог','saVideos31'],['ДГТУ','dstu']])el(details,'p',t+' · '+(d[k]?'есть':'требуется обновить'))}catch{details.textContent='Нет доступа к копии. Проверь пароль и наличие копии.'}});
  link(row(b),'Обновить курсы и проверить загрузки','ready');link(row(b),'Файлы Termux','watchlist');
  const copies=box(root,'История копий · на этом устройстве');el(copies,'p','Хранится до трёх последних снимков прогресса без видео. Выгрузи JSON и выбери импорт в настройках. Файл содержит личные записи.');
  const copyOwner=owner();btn(copies,'Создать снимок',()=>{try{if(!root.isConnected||!copyAllowed(copyOwner))throw Error('owner');snapshot(S,copyOwner);refresh()}catch{el(copies,'p','Снимок не сохранён. Проверь владельца и свободное место.')}});btn(copies,'Скачать текущий JSON',ctx.exportProgress);
  try{if(copyAllowed(copyOwner))for(const x of JSON.parse(localStorage.getItem('kv-backup38:'+copyOwner)||'[]'))btn(row(copies),new Date(x.time).toLocaleString('ru-RU'),()=>{if(root.isConnected)file('KERNVIK-'+x.time,x.s,copyOwner)})}catch{}
  link(row(copies),'Импорт','settings');return
 }
 // The unified daily planner is primary; the previous IT-foundation day
 // remains reachable with all of its controls and existing progress.
 const roleHint=/^today-(soc|sa)$/.exec(id)?.[1];const todayPlan=id===''||roleHint?window.KVToday54?.render?.(ctx,root,roleHint):null;
 const legacy=todayPlan?el(root,'details',null,'legacy-today54 card'):root;
 if(todayPlan)el(legacy,'summary','Прежний план IT-фундамента и настройки дня');
 const b=box(legacy,(todayPlan?'План IT-фундамента':'Сегодня')+' · '+new Date().toLocaleDateString('ru-RU')),r=row(b);
 link(r,v.entry?'Повторить входной тест':'Входной тест · 8 вопросов','study/entry');btn(r,v.light?'Обычный день':'Я сегодня устал',()=>{if(set('light',!v.light))refresh()});
 btn(r,v.eco?'Отключить экономию':'Экономия батареи',()=>{if(set('eco',!v.eco)){document.body.classList.toggle('eco38',!!v.eco);refresh()}});
 const picks=[...accuracy.filter(x=>x[2]&&x[1]<x[2]).map(x=>x[3]),...v.entry?.weak||[]],weak=picks[0]??2;
 const order=syllabus.map((_,i)=>i).filter(i=>!done(i)),chosen=(picks.length?order.find(i=>syllabus[i]===source[weak]):null)??order[0]??0,job=faults.findIndex((x,i)=>x[5]===weak&&!solved(i));
 el(b,'p',(v.light?'Короткий день · 10 минут. ':'План · 45 минут. ')+(picks.length?'Повтори направление «'+fields[weak]+'» по ошибкам.':'Начни с основ и пройди входной тест для точной настройки.'));
 const g=grid(b);tile(g,'01 · Теория',name(chosen),'study/read-'+chosen);
 if(!v.light){if(!v.entry&&!nDone)tile(g,'02 · Оценка знаний','8 вопросов для подбора практики','study/entry');else if(faults.length===100)tile(g,'02 · Диагностика',faults[Math.max(0,job)][0],'study/case-'+Math.max(0,job));else tile(g,'02 · Диагностика','Нужна обновлённая защищённая копия','ready');tile(g,'03 · Видео',(picks.length?fields[weak]:name(chosen))+' · открой скачанные ролики',weak===7?'watchlist':'watchlist/sysadmin')}
 tile(g,'Повторение','Ошибки и карточки','shift/repeat');
 const plan=box(root,'Следующие шесть месяцев');el(plan,'p','Оставшиеся уроки распределяются заново при каждом открытии. Пройденные темы исключаются, пропущенные остаются в плане.');
 const pending=[chosen,...order.filter(x=>x!==chosen)].filter(x=>!done(x));const months=planMonths53();for(let i=0;i<months.length;i++){const a=pending.slice(Math.ceil(i*pending.length/6),Math.ceil((i+1)*pending.length/6)),d=el(plan,'details');el(d,'summary',months[i].toLocaleDateString('ru-RU',{month:'long',year:'numeric'})+' · '+a.length+' тем');a.forEach(k=>tile(d,name(k),done(k)?'Зачтено':'Открыть','study/read-'+k))}
 const l=box(root,'Настройка главной');const layout=select(l,'Быстрый доступ',['Все разделы','Только курсы','Курсы и статистика'],v.layout||0,x=>{if(!set('layout',x))layout.value=v.layout||0});link(row(l),'Цвет и порядок курсов','hub/style')
}
return {highlightTarget53,readerTexts57,anchor57,validPosition57,positionTarget57,attachReader,planMonths53,get faults(){return faults},lesson,render,index,decorate,init:m=>{media=m||{};faults=window.KVSimulations?.valid(media.simulations47)?media.simulations47.study.faults:[]}}
})();
