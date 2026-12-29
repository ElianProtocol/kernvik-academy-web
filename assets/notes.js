(()=>{'use strict';
let ready,records,byPath,byName,query='',folder='',returnTo='#notes',renderId=0;
const digest='ebd484d451e7bba567513d7ed5825b6baf433839fcfad293a6f3f937041d4b07';
const checkLines=s=>String(s).split('\n').map(l=>/^\s*- \[([ xX])\] /.exec(l)?.[1]).filter(x=>x!==undefined);
const noteLinks=s=>[...String(s).matchAll(/\[\[([^\]]+)\]\]/g)].map(m=>m[1]);
const sameList=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
function validAudit52(pack){
 if(pack?.revision!==1||!Array.isArray(pack.entries)||pack.entries.length<1||pack.entries.length>186)return false;
 const seen=new Set();for(const e of pack.entries){
  if(!e||!Number.isInteger(e.id)||e.id<1||e.id>186||seen.has(e.id)||typeof e.path!=='string'||e.path.length>500||
   typeof e.expected!=='string'||e.expected.length>50000||typeof e.value!=='string'||e.value.length>50000||e.expected===e.value||
   typeof e.source!=='string'||e.source.length>500||!/^https:\/\/[^\s]+$/.test(e.source)||!sameList(checkLines(e.expected),checkLines(e.value))||!sameList(noteLinks(e.expected),noteLinks(e.value)))return false;seen.add(e.id)
 }return true
}
function applyAudit52(list,pack){
 if(!validAudit52(pack)||!Array.isArray(list)||list.length!==186)return false;
 const changed=[];for(const e of pack.entries){const n=list[e.id-1];if(n?.path!==e.path||n.body!==e.expected&&n.body!==e.value)return false;if(n.body!==e.value)changed.push([n,e.value])}
 // Exact archive guards all passed. Never modify path, ID, checkbox or wiki-link identities.
 for(const [n,value] of changed)n.body=value;return true
}
async function unpack(data,checkOnly=false,pack){
 if(!data)throw Error('Нет копии');
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(data));
 if(Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')!==digest)throw Error('Содержимое не подтверждено');
 const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 const list=JSON.parse(await new Response(stream).text());
 if(!Array.isArray(list)||list.length!==186)throw Error('Неполная копия');
 if(pack!=null&&!applyAudit52(list,pack))throw Error('Не удалось проверить точные исправления конспектов');
 if(checkOnly)return list.length;
 records=list.map((n,i)=>({...n,id:i+1,group:n.path.split('/')[0],name:n.path.split('/').pop(),incoming:new Set(),out:new Set()}));
 byPath=new Map(records.map(n=>[n.path,n]));byName=new Map();
 for(const n of records)for(const k of [n.title,n.name,n.title.replace(/^\d+ · /,'')])byName.set(k.toLowerCase(),n);
}
function init(data,pack){
 const style=document.createElement('link');style.rel='stylesheet';style.href='assets/notes.css';document.head.append(style);
 ready=()=>unpack(data,false,pack);
}
// A checklist is one persisted boolean, not an unsaved optimistic mark.
function commitCheck(S,save,k,value){const api=window.KVProgress;if(!/^vault-check:[1-9]\d{0,2}:\d+$/.test(k)||typeof value!=='boolean'||!S?.meta||api?.freshFor?.(S)!==true||api?.writable?.()!==true)return false;const prior=S.meta;try{S.meta={...prior,[k]:value};if(save()!==true)throw Error('save');return true}catch{S.meta=prior;return false}}
const key=n=>n.lesson?'lesson:'+n.lesson:n.group.startsWith('03')?'lab:'+n.module:'vault:'+n.id;
const resolve=name=>byPath.get(name)||byName.get(name.toLowerCase());
const url=n=>'#notes/n'+n.id;
const isMod=n=>n.name.startsWith('Модуль ');
const isLab=n=>n.group.startsWith('03');
const isConcept=n=>n.group.startsWith('02');
const wiki=/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;
let loading;
async function render(ctx){
 const {A,C,S,save,lessonDone,moduleDone,labDone,examDone,lessonsOf,labOf,renderNotes,download,exportProgress,bindCommon,esc:e,noteTitle}=ctx;
 const token=++renderId;
 const page=location.hash.split('/')[1]||'map';
 const header=()=>'<div class="eyebrow">База знаний</div><h1>Конспекты</h1><nav class="kn-tabs">'+[['map','Карта'],['all','Все заметки'],['mine','Мои записи']].map(([id,t])=>'<a href="#notes/'+id+'" '+(page===id?'aria-current="page"':'')+'>'+t+'</a>').join('')+'</nav>';
 if(page==='mine'){try{await (loading??=ready())}catch{}if(token!==renderId||location.hash!=='#notes/mine')return;renderNotes();bindCommon();A.querySelectorAll(':scope > .eyebrow,:scope > h1,:scope > .muted').forEach(x=>x.remove());A.insertAdjacentHTML('afterbegin',header());return}
 const host=document.createElement('div');host.className='kn';A.replaceChildren(host);host.innerHTML=header()+'<p>Открываю хранилище…</p>';
 try{await (loading??=ready())}catch{host.innerHTML=header()+'<p class="banner">Не удалось открыть хранилище. Подключись к интернету и обнови страницу. Для доступа без сети обнови офлайн-копию в меню облака.</p>';return}
 if(!host.isConnected||token!==renderId)return;
 const personal=n=>String(S.notes[key(n)]||'');
 for(const n of records){n.incoming.clear();n.out.clear()}
 for(const n of records)for(const m of (n.body+'\n'+personal(n)).matchAll(wiki)){const target=resolve(m[1].trim());if(target&&target!==n){target.incoming.add(n);n.out.add(target)}}
 const lesson=n=>C.lessons.find(l=>l.id===n.lesson);
 const lessonState=n=>lessonDone(lesson(n))?'done':S.lessons[n.lesson]||personal(n).trim()?'active':'idle';
 const tasks=m=>[...lessonsOf(m.id).map(lessonDone),examDone(m)];
 const branch=m=>tasks(m).every(Boolean)?'done':tasks(m).some(Boolean)||records.some(n=>n.module===m.id&&n.lesson&&lessonState(n)==='active')?'active':'idle';
 const state=n=>{
  if(n.lesson)return lessonState(n);
  if(isMod(n))return branch(C.modules[n.module-1]);
  if(isLab(n))return 'reference';
  const ls=[...n.out].filter(x=>x.lesson);
  if(isConcept(n)&&ls.length&&ls.every(x=>lessonDone(lesson(x))))return 'done';
  return personal(n).trim()||ls.some(x=>lessonDone(lesson(x)))?'active':'idle'
 };
 const badge=s=>({done:'✓ Пройдено',active:'В процессе',idle:'Впереди',reference:'Материал для ПК'})[s];
 const link=(n,t)=>'<a class="kn-link '+state(n)+'" href="'+url(n)+'">'+e(t||n.title)+'</a>';
 const chips=list=>'<div class="kn-chips">'+[...list].map(n=>link(n)).join('')+'</div>';
 const node=n=>'<a class="kn-node '+state(n)+'" href="'+url(n)+'"><i></i><span>'+e(n.title)+'</span><small>'+badge(state(n))+'</small></a>';
 const field=n=>'<label class="kn-label">Мои записи<textarea data-note="'+key(n)+'" placeholder="Напиши своими словами. Чтобы связать заметки, введи [[название]].">'+e(personal(n))+'</textarea></label><div class="kn-preview"></div>';
 function inline(str){
  let html='',pos=0;
  for(const m of str.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`/g)){
   html+=e(str.slice(pos,m.index));pos=m.index+m[0].length;
   if(m[1]){const n=resolve(m[1].trim());html+=n?link(n,m[2]):m[1].endsWith('.canvas')?'<a href="#notes/map">Карта обучения</a>':e(m[0])}
   else if(m[3]){const href=m[4];html+=/^https:\/\//.test(href)?'<a rel="noopener noreferrer" target="_blank" href="'+e(href)+'">'+e(m[3])+' ↗</a>':Object.hasOwn(C.datasets,href)?'<button data-file="'+e(href)+'">'+e(m[3])+' ↓</button>':e(m[3])}
   else html+=m[5]?'<strong>'+e(m[5])+'</strong>':'<code>'+e(m[6])+'</code>';
  }return html+e(str.slice(pos))
 }
 function body(n){
  let lines=n.body.split('\n'),out='',count=0;
  for(let i=0;i<lines.length;i++){
   let l=lines[i].trim();if(!l||l.startsWith('# ')||l==='-')continue;
   if(l.startsWith('```query')){const q=lines[++i]||'';i++;const status=q.includes('освоен')?'done':q.includes('не начат')?'idle':q.includes('повторить')?'review':'active';
    const list=records.filter(x=>x.lesson&&(status==='review'?S.lessons[x.lesson]&&!lessonDone(lesson(x)):lessonState(x)===status));out+=list.length?chips(list):'<p class="muted">Пока пусто</p>';continue}
   if(l.startsWith('|')){let rows='';while(i<lines.length&&lines[i].startsWith('|')){const row=lines[i++];if(/^\|[-:| ]+\|$/.test(row))continue;
    const tag=rows?'td':'th';rows+='<tr>'+row.slice(1,-1).split(/\|(?![^\[]*\]\])/).map(c=>'<'+tag+'>'+inline(c.trim())+'</'+tag+'>').join('')+'</tr>'}i--;out+='<div class="tablewrap"><table>'+rows+'</table></div>';continue}
   if(l.startsWith('>')){let text=[];while(i<lines.length&&lines[i].startsWith('>'))text.push(lines[i++].replace(/^> ?/,''));i--;const t=text.shift(),answer=t.startsWith('[!answer]');const title=inline(t.replace(/^\[!\w+\]-?\s*/,''));const content=text.map(inline).join('<br>');out+=answer?'<details><summary>'+title+'</summary>'+content+'</details>':'<blockquote><strong>'+title+'</strong><div>'+content+'</div></blockquote>';continue}
   const check=l.match(/^- \[([ xX])\] (.*)/);if(check){const k='vault-check:'+n.id+':'+count++;out+='<label class="checkline"><input type="checkbox" data-vcheck="'+k+'" '+((S.meta[k]??(check[1]!==' '))?'checked':'')+'><span>'+inline(check[2])+'</span></label>';continue}
   if(/^#{2,} /.test(l)){const t=l.startsWith('###')?'h3':'h2';out+='<'+t+'>'+inline(l.replace(/^#+ /,''))+'</'+t+'>';continue}
   out+='<p>'+inline(l.replace(/^- /,'• '))+'</p>'
  }return out
 }
 function paint(html){host.innerHTML=header()+html}
 if(page==='map'){
  returnTo='#notes/map';
  const cards=C.modules.map(m=>{const done=tasks(m).filter(Boolean).length,total=tasks(m).length;return '<a class="kn-branch '+branch(m)+'" href="#notes/b'+m.id+'"><i></i><div class="kn-line"><small>Модуль '+m.id+'</small><small>'+done+' / '+total+'</small></div><strong>'+e(m.title)+'</strong><div class="kn-track">'+tasks(m).map(x=>'<b class="'+(x?'done':'')+'"></b>').join('')+'</div><small>'+badge(branch(m))+' ↗</small></a>'});
  paint('<div class="kn-line kn-legend"><span>Уроки · экзамен</span><span class="active">● В процессе</span><span class="done">✓ Пройдено</span></div><div class="kn-board"><a class="kn-root" href="'+url(records.find(n=>n.name==='Старт'))+'">Моя академия · '+C.modules.filter(m=>branch(m)==='done').length+' / '+C.modules.length+'</a><div class="kn-tree">'+[0,3,6].map(i=>'<div class="kn-limb">'+cards.slice(i,i+3).join('')+'</div>').join('')+'</div></div><div class="kn-line"><h2>Быстрый доступ</h2><a href="#notes/all">Все '+records.length+' →</a></div>'+chips(records.filter(n=>['Журнал ошибок','Очередь повторения','Календарь на 26 недель','ВКР — журнал регистрации 1С','Вопросы собеседования'].includes(n.name))));
 }else if(/^b[1-9]$/.test(page)){
  returnTo='#notes/'+page;
  const m=C.modules[+page.slice(1)-1],part=records.filter(n=>n.module===m.id),mod=part.find(isMod);
  paint('<a href="#notes/map">← Все ветки</a><h2>'+e(m.title)+'</h2><div class="kn-line">'+link(mod,'Обзор модуля')+'<span class="'+branch(m)+'">'+badge(branch(m))+'</span></div><div class="kn-path">'+part.filter(n=>n.lesson).map(n=>'<div class="kn-step">'+node(n)+chips([...n.out].filter(isConcept))+'</div>').join('')+(part.find(isLab)?'<h3>Справочно · практика на ПК</h3>'+node(part.find(isLab)):'')+'<a class="kn-node '+(examDone(m)?'done':'idle')+'" href="#exam/'+m.id+'"><i></i>Экзамен модуля <small>'+(examDone(m)?'✓ Сдан':'Перейти →')+'</small></a></div>');
 }else if(page==='all'){
  returnTo='#notes/all';
  const groups=[...new Set(records.map(n=>n.group))];
  paint('<div class="kn-search"><input type="search" aria-label="Поиск по конспектам" placeholder="Название, термин или фраза" value="'+e(query)+'"><select aria-label="Раздел"><option value="">Все разделы</option>'+groups.map(g=>'<option '+(g===folder?'selected':'')+'>'+e(g)+'</option>').join('')+'</select></div><div class="kn-results"></div>');
  const results=()=>{const filtered=records.filter(n=>(!folder||n.group===folder)&&(n.body+' '+n.name+' '+personal(n)).toLowerCase().includes(query.toLowerCase().trim()));host.querySelector('.kn-results').innerHTML='<p class="muted">Найдено '+filtered.length+' из '+records.length+'</p>'+groups.map(g=>{const list=filtered.filter(n=>n.group===g);return list.length?'<h2>'+e(g.slice(5))+'</h2>'+chips(list):''}).join('')};
  host.querySelector('input').oninput=ev=>{query=ev.target.value;results()};host.querySelector('select').onchange=ev=>{folder=ev.target.value;results()};results()
 }else{
  const n=records.find(x=>'n'+x.id===page);if(!n){location.hash='notes/map';return}
  const action=n.lesson?'lesson/'+n.lesson:null;
  paint('<div class="kn-line"><a href="'+returnTo+'">← Вернуться</a>'+(n.module?'<a href="#notes/b'+n.module+'">Ветка '+n.module+' →</a>':'')+'</div><div class="kn-reader"><article class="card flat"><div class="eyebrow">'+e(n.group.slice(5))+'</div><h2>'+e(n.title)+'</h2>'+(action?'<a class="btn primary" href="#'+action+'">Перейти к уроку →</a>':isLab(n)?'<p class="muted">Справочный конспект для самостоятельной практики на ПК. Текст, личные записи и вложения сохранены; выполнять задания на сайте для зачёта не требуется.</p>':'')+field(n)+body(n)+'<button class="kn-export">Скачать .md</button></article><aside><h3>Связи</h3>'+chips(n.out)+'<h3>Ссылаются сюда · '+n.incoming.size+'</h3>'+chips(n.incoming)+'</aside></div>');
  bindCommon();
  const area=host.querySelector('textarea'),preview=host.querySelector('.kn-preview');
  function showLinks(){preview.innerHTML=inline(area.value).replaceAll('\n','<br>')}
  area.addEventListener('input',showLinks);showLinks();
  host.querySelector('.kn-export').onclick=()=>{if(!host.isConnected||token!==renderId||window.KVProgress?.exportAllowed?.()!==true)return;download(n.name+'.md',n.body+'\n\n## Мои записи\n'+area.value,'text/markdown')};
  host.querySelectorAll('[data-vcheck]').forEach(x=>{let previous=x.checked;x.onchange=()=>{if(!host.isConnected||token!==renderId||!commitCheck(S,save,x.dataset.vcheck,x.checked)){x.checked=previous;const msg=document.createElement('p');msg.setAttribute('role','alert');msg.textContent='Сохранение отметки не подтверждено. Проверь локальный прогресс.';x.closest('label')?.after(msg);return}previous=x.checked}});
  host.querySelectorAll('[data-file]').forEach(x=>x.onclick=()=>download(x.dataset.file,C.datasets[x.dataset.file]))
 }
}
window.KVNotes={catalog25:async()=>{try{await (loading??=ready());return records||[]}catch{return []}},check:(data,pack)=>unpack(data,true,pack).catch(()=>0),validAudit52,applyAudit52,commitCheck,init,render,title:id=>records?.[id-1]?.title};
})();
