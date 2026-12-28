(()=>{'use strict';
const app=parent.KVIntegrated;
if(!app)return;
window.KVPrivateLogout=()=>parent.KVPrivateLogout();
window.KVPrivateRefreshOffline=pw=>parent.KVPrivateRefreshOffline(pw);
window.KVPrivateReload=()=>parent.location.reload();
const head=document.querySelector('header');head.querySelector('.kv-back')?.remove();head.querySelector('.brand')?.remove();
const h=head.querySelector('h1');h.textContent='Видеотека';
const link=document.createElement('button');link.type='button';link.className='kv-lesson-link';link.textContent='Видео к урокам →';link.onclick=()=>app.go('videos');head.insertBefore(link,head.querySelector('.kv-account-dock'));
for(const card of document.querySelectorAll('.entry')){const a=card.querySelector('.actions a');if(!a||!app.embedURL(a.href))continue;const button=document.createElement('button');button.type='button';button.className='kv-play';button.textContent='▶ Смотреть';button.onclick=()=>{const mark=card.querySelector('[data-watch]');if(!navigator.onLine){document.querySelector('#status').textContent='Для просмотра видео нужен интернет.';return;}if(app.play(card.dataset.mirror?card.querySelector('.kv-alt').href:a.href,card.querySelector('h3').textContent,card.classList.contains('done')?null:()=>{if(!card.classList.contains('done'))mark.click()},button)){window.KVVideoRecent?.touch(card.dataset.id,'opened')}else{a.click()}};a.before(button);a.classList.add('kv-original');}
app.guard(document);app.theme();
})();

// Device-only flags. Never include these in KVProgress or its cloud export.
(()=>{
'use strict';
const controls=document.querySelector('#catalog .controls');
if(!controls)return;
const key='kernvik:local-video:v1';
let activeTrack=parent.location.hash==='#watchlist/sysadmin'?'sysadmin':'ib';
const trackMatch=card=>card?.dataset.track===activeTrack;
const trackBar=document.createElement('nav');trackBar.className='kv-track31';trackBar.setAttribute('aria-label','Разделы видеотеки');
const head=document.querySelector('header');head.after(trackBar);
const trackButtons=new Map();
for(const [id,title] of [['ib','ИБ'],['sysadmin','Системное администрирование']]){
 const b=document.createElement('button');b.type='button';b.textContent=title;b.setAttribute('aria-pressed','false');
 b.onclick=()=>{parent.KVIntegrated.go(id==='ib'?'watchlist':'watchlist/sysadmin');selectTrack(id)};trackBar.append(b);trackButtons.set(id,b);
}
const trackNote=document.createElement('p');trackNote.className='kv-track-note';trackBar.after(trackNote);

const rows=new Map();
const bar=document.createElement('div');
bar.className='kv-local-bar';
controls.after(bar);
function button(host,label){
 const b=document.createElement('button');
 b.type='button'; b.textContent=label;host.append(b);return b;
}
const filter=button(bar,'Отмеченные загрузки');
const pick=button(bar,'Выбрать файлы по имени');
const input=document.createElement('input');
input.type='file';input.multiple=true;input.hidden=true;
const note=document.createElement('small');
note.setAttribute('role','status');
note.textContent='Отметки хранятся в этом браузере. Автопривязка доступна во вкладке «Офлайн».';
bar.append(input,note);
const files=new Map(), queue=new Set();let saved=new Set(),savedBase631=[];
const sameList631=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
function validIds631(a){return Array.isArray(a)&&a.length<=50000&&a.every(x=>typeof x==='string'&&/^[\w-]{1,160}$/.test(x))}
// Apply only this tab's changes since its last observed snapshot. Preserve
// independent changes from another Academy tab; an unchanged render adopts
// the stored list and never rewrites it. Reordering preserves remote-only IDs.
function mergeIds631(base,local,latest,ordered=false){
 const b=new Set(base),l=new Set(local),out=latest.filter(x=>!b.has(x)||l.has(x)),set=new Set(out);
 for(const x of local)if(!b.has(x)&&!set.has(x)){out.push(x);set.add(x)}
 if(ordered){const commonBase=base.filter(x=>l.has(x)),commonLocal=local.filter(x=>b.has(x));if(!sameList631(commonBase,commonLocal)){
  const order=local.filter(x=>set.has(x)),known=new Set(order);return [...order,...out.filter(x=>!known.has(x))]
 }}
 return out
}
function readMarks631(){const raw=localStorage.getItem(key);if(raw===null)return [];const v=JSON.parse(raw);if(!validIds631(v))throw Error('invalid marks');return [...new Set(v)]}
function syncSaved631(write=false){
 if(!ownerStill54())return false;
 try{const latest=readMarks631(),merged=mergeIds631(savedBase631,[...saved],latest);
  saved=new Set(merged);savedBase631=latest;
  if(write){if(!sameList631(merged,latest))localStorage.setItem(key,JSON.stringify(merged));savedBase631=merged}
  return true
 }catch{return false}
}
// Manual associations are current-tab File objects only; never export bytes, paths,
// names or handles. A restart can leave marks but no accessible manual file.
const owner54=(()=>{try{return JSON.parse(localStorage.getItem('kv-cloud-session-v1')||'null')?.user?.id}catch{return null}})();
const ownerStill54=()=>{try{const session=JSON.parse(localStorage.getItem('kv-cloud-session-v1')||'null');return !!owner54&&session?.user?.id===owner54&&!session.migrationPending}catch{return false}};
// Device-only lists must not replace a newer snapshot from another tab, or
// normalize an unreadable stored record to an empty list. Keep the rendered
// value and draft unchanged unless a synchronous storage write succeeds.
const validBookmarks632=v=>Array.isArray(v)&&v.every(r=>Array.isArray(r)&&r.length===2&&Number.isFinite(r[0])&&r[0]>=0&&typeof r[1]==='string');
const validPlaylists632=v=>Array.isArray(v)&&v.length>0&&v.every(r=>r&&typeof r.name==='string'&&Array.isArray(r.ids)&&r.ids.every(id=>typeof id==='string'));
function readDevice632(storage,key,fallback,valid){
 try{const raw=storage.getItem(key),value=raw===null?fallback:JSON.parse(raw);if(!valid(value))return {value:fallback,reason:'invalid'};return {raw,value}}
 catch{return {value:fallback,reason:'invalid'}}
}
function writeDevice632(storage,key,snapshot,next,valid,active){
 if(!active())return {ok:false,reason:'owner'};
 if(snapshot.reason||!valid(next))return {ok:false,reason:'invalid'};
 try{const raw=JSON.stringify(next);if(!valid(JSON.parse(raw)))return {ok:false,reason:'invalid'};
  if(storage.getItem(key)!==snapshot.raw)return {ok:false,reason:'stale'};
  if(!active())return {ok:false,reason:'owner'};
  storage.setItem(key,raw);return {ok:true,snapshot:{raw,value:next}};
 }catch{return {ok:false,reason:'storage'}}
}
function deviceError632(reason,kind,retry){
 return reason==='stale'?kind+' изменились в другом окне. '+retry+' и повтори действие.':reason==='invalid'?kind+' не удалось прочитать. Исходная запись не изменена.':reason==='owner'?'Аккаунт изменился. Запись остановлена.':'Не удалось сохранить. Проверь свободное место и повтори действие.';
}
window.KVOffline54Library=Object.freeze({async manualPrefix(ids){
 const out=Object.create(null);if(!ownerStill54()||!Array.isArray(ids)||ids.length>12)return out;
 for(const id of ids){
  if(!ownerStill54())return Object.create(null);
  if(typeof id!=='string'||!rows.has(id))continue;
  const file=files.get(id);if(!file||file.streamURL||typeof file.slice!=='function')continue;
  try{const bytes=await file.slice(0,32).arrayBuffer();if(!ownerStill54())return Object.create(null);if(files.get(id)===file)out[id]=bytes.byteLength>0&&bytes.byteLength<=32?'manual':'unreadable'}
  catch{if(ownerStill54()&&files.get(id)===file)out[id]='unreadable'}
 }
 return out;
}});
try{savedBase631=readMarks631();saved=new Set(savedBase631)}catch{}
const bindingsKey='kv-offline-links-v1';
let bindings={};
try{bindings=JSON.parse(localStorage.getItem(bindingsKey))||{}}catch{}
function bindFile(raw,id){
 if(!ownerStill54())return;
 let latest;try{latest=JSON.parse(localStorage.getItem(bindingsKey)||'{}');if(!latest||typeof latest!=='object'||Array.isArray(latest))throw Error()}catch{info.textContent='Не удалось прочитать старые привязки; они не изменены.';return}
 const updated={...latest};
 if(id)updated[raw]=id;else delete updated[raw];
 try{localStorage.setItem(bindingsKey,JSON.stringify(updated));bindings=updated}
 catch{info.textContent='Не удалось сохранить привязку.';return}
 scanFolder();
}
function paint(){
 if(!ownerStill54())return;syncSaved631();
 for(const [id,{card,b,unmark}] of rows){
  const on=saved.has(id);
  if(card.dataset.related)card.querySelector('.kv-alt').hidden=saved.has(card.dataset.related);
  if(!on)files.delete(id);else queue.delete(id);
  card.toggleAttribute('data-local-copy',on);
  b.textContent=on?(files.has(id)?'✓ Файл найден':'✓ Отмечено · файл не проверен'):'Отметить скачанным';
  b.title=files.has(id)?'Смотреть локальный файл':on?'Выбрать файл для просмотра':'Отметить локальную копию';
  if(unmark)unmark.hidden=!on||files.has(id);
  b.setAttribute('aria-pressed',String(on));
 }
 window.KVVideoView?.render();
 updateQueue();refreshOffline();renderRecent();
}
function commit(message){
 if(syncSaved631(true))note.textContent=message;
 else note.textContent='Хранилище недоступно. Отметки действуют до перезагрузки.'
 paint();
}
for(const card of document.querySelectorAll('.entry')){
 const a=card.querySelector('.actions a');
 if(!a||!parent.KVIntegrated?.embedURL(a.href))continue;
 const url=new URL(a.href);
 const id=url.searchParams.get('v')||url.pathname.split('/').filter(Boolean).pop();
 if(!/^(?:[a-f0-9]{32}|[\w-]{11})$/i.test(id))continue;
 const b=button(card.querySelector('.actions'),'');
 b.className='kv-local';
 rows.set(id,{card,b});
 b.onclick=()=>{
  if(files.has(id)){openVideo(id);return}
  if(saved.has(id)){choose(id);return}
  saved.add(id);
  commit('Отмечено в этом браузере. Для отмены используй «Снять отметку»; для просмотра выбери файл.');
 };
}
filter.onclick=()=>{subset.value='all';setOffline(true)};
const doc=parent.document;
function el(tag,host,text){
 const node=host.ownerDocument.createElement(tag);host.append(node);
 if(text)node.textContent=text;return node;
}
function select(host,label,values,initial){
 const box=el('select',host);box.setAttribute('aria-label',label);
 for(const [v,t] of values)el('option',box,t).value=v;
 box.value=initial;return box;
}
const platform=select(bar,'Источник',[['','Все площадки'],['alt','Замены YouTube'],['rt','RUTUBE'],['yt','YouTube'],['vk','Есть VK Видео'],['other','Другие'],['fresh','Новые видео']],'');
bar.prepend(platform);
const mirrors=new Map();
for(const card of document.querySelectorAll('.entry')){
 const host=new URL(card.querySelector('.actions a').href).hostname;
 const type=host==='rutube.ru'?'rt':host.includes('youtube')?'yt':'other';
 const tag=el('span',card.querySelector('.meta'),type==='rt'?'RUTUBE · ↓ Termux':type==='yt'?'YouTube · возможен запрос входа':host+' · внешняя ссылка');
 tag.className='kv-provider '+type;
 const types=[type];
 if(card.dataset.alternative){
  types.push('alt');
  if(card.dataset.mirror){
   tag.textContent='Копия на RUTUBE · ↓ Termux';
   tag.className='kv-provider rt';
   card.querySelector('.kv-play').textContent='▶ RUTUBE';
  }else if(card.dataset.vk){
   tag.textContent='Копия на VK Видео';
  }else tag.textContent='По теме · RUTUBE';
 }
 if(card.dataset.mirror)types.push('rt');
 if(card.dataset.vk)types.push('vk');
 if(card.dataset.id.startsWith('rt-')||card.dataset.id.startsWith('sa-'))types.push('fresh');
 card.dataset.sources=types.join(' ');
}
platform.onchange=()=>{
 for(const card of document.querySelectorAll('.entry'))card.toggleAttribute('data-excluded',!!platform.value&&!card.dataset.sources.split(' ').includes(platform.value));
 paint();
};
const quality=select(bar,'Качество загрузки',[360,480,720,1080].map(h=>[h,'До '+h+'p']),'720');
const send=button(bar,''),clear=button(bar,'Сбросить выбор раздела');
const addAlternatives=button(bar,''),addTrack=button(bar,'');
const activeQueue=()=>[...queue].filter(id=>trackMatch(rows.get(id)?.card));
const canQueue=()=>[...rows].filter(([id,r])=>trackMatch(r.card)&&!r.card.classList.contains('done')&&!saved.has(id)&&!queue.has(id));
addTrack.onclick=()=>{for(const [id] of canQueue())queue.add(id);updateQueue(true)};

function availableAlternatives(){
 return [...rows].filter(([id,r])=>trackMatch(r.card)&&r.card.dataset.alternative&&!r.card.dataset.vk&&!r.card.classList.contains('done')&&!saved.has(id)&&!queue.has(id));
}
addAlternatives.onclick=()=>{
 for(const [id] of availableAlternatives())queue.add(id);
 updateQueue(true);
};
const fallback=el('input',bar);fallback.readOnly=true;fallback.hidden=true;
fallback.setAttribute('aria-label','Ссылка для Termux');fallback.onclick=()=>fallback.select();
bar.append(note);
const queueKey='kv-queue22:'+owner54;
let queueBase631=[],qualityBase631='720';
const manager=el('details',bar);manager.className='manager22';
const heading=el('summary',manager),intro=el('p',manager,'Очередь сохраняется на устройстве. Передай выбор в Termux, затем открой «Офлайн» и проверь папку. Очередь показывает выбранные файлы, а не ход передачи.');
const estimate22=el('p',manager);estimate22.setAttribute('role','status');
const nextBatch=button(manager,'Передать первые 5'),scan22=button(manager,'Обновить из Termux');
const msg22=el('p',manager);msg22.setAttribute('role','status');
const rows22=el('div',manager);
function readQueue631(){
 const raw=localStorage.getItem(queueKey);if(raw===null)return {quality:'720',ids:[]};const v=JSON.parse(raw);
 if(!v||!['360','480','720','1080'].includes(v.quality)||!validIds631(v.ids))throw Error('invalid queue');return {quality:v.quality,ids:[...new Set(v.ids)]}
}
try{const old=readQueue631();qualityBase631=quality.value=old.quality;queueBase631=old.ids;for(const id of old.ids)queue.add(id)}catch{}
function syncQueue631(){
 if(!ownerStill54())return false;
 try{
  const latest=readQueue631(),merged=mergeIds631(queueBase631,[...queue],latest.ids,true).filter(id=>!saved.has(id));
  const q=quality.value!==qualityBase631?quality.value:latest.quality;
  queue.clear();for(const id of merged)queue.add(id);quality.value=q;
  queueBase631=latest.ids;qualityBase631=latest.quality;
  if(!sameList631(merged,latest.ids)||q!==latest.quality)localStorage.setItem(queueKey,JSON.stringify({quality:q,ids:merged}));
  queueBase631=merged;qualityBase631=q;return true
 }catch{return false}
}
nextBatch.onclick=()=>share(activeQueue().slice(0,5));
scan22.onclick=async()=>{
 if(!token){msg22.textContent='Подключи Termux во вкладке «Офлайн».';return}
 if(busy){msg22.textContent='Проверка уже идёт.';return}
 scan22.disabled=true;msg22.textContent='Проверяю папку…';
 try{await scanFolder();msg22.textContent=state.textContent}finally{scan22.disabled=false}
};
// A rough planning range, never a claim about a provider's actual encoding.
const bitrate57={360:[0.4,0.9],480:[0.7,1.5],720:[1.5,3],1080:[3,5]};
function seconds57(text){
 const m=/^(?:(\d{1,3}):)?([0-5]?\d):([0-5]\d)$/.exec(String(text||'').trim());
 return m?(+m[1]||0)*3600+(+m[2])*60+(+m[3]):0
}
function queueEstimate57(ids,height,saved,files,rows,retryMarked=false){
 const rates=bitrate57[height]||bitrate57[720],seen=new Set();let seconds=0,unknown=0,already=0,existingBytes=0,items=0;
 for(const id of ids){
  const card=rows.get(id)?.card,file=files.get(id),actual=card?.dataset.mirror||id;
  if(file?.size>0||saved.has(id)&&!retryMarked){already++;if(Number.isFinite(file?.size)&&file.size>0)existingBytes+=file.size;continue}
  if(seen.has(actual))continue;seen.add(actual);
  items++;
  let secs=Number(file?.seconds)||0;
  if(!(secs>0&&Number.isFinite(secs)))for(const tag of card?.querySelectorAll?.('.meta span')||[]){secs=seconds57(tag.textContent);if(secs)break}
  if(secs>0)seconds+=secs;else unknown++;
 }
 return {items,already,existingBytes,known:items-unknown,unknown,low:Math.ceil(seconds*rates[0]*1000000/8),high:Math.ceil(seconds*rates[1]*1000000/8)}
}
function estimateText57(e,free,measuredAt){
 const text=e.items?(e.known?'Ориентир загрузки: '+volume(e.low)+'–'+volume(e.high)+' для '+e.known+' видео.':'Размер загрузки неизвестен.')+(e.unknown?' Без длительности: '+e.unknown+' (не входят в расчёт).':''):'Новых файлов для оценки нет.';
 const measured=Number.isFinite(free)&&free>=0&&Number.isFinite(measuredAt)&&measuredAt>0;
 return text+(e.already?' Уже найдено/отмечено: '+e.already+(e.existingBytes?' (подтверждённые файлы '+volume(e.existingBytes)+')':'')+'.':'')+(measured?' Свободно по проверке Termux: '+volume(free)+' · '+new Date(measuredAt).toLocaleString('ru-RU',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+'.':' Свободное место на планшете не проверено.')+(measured&&Date.now()-measuredAt>300000?' Проверка места устарела; обнови перед загрузкой.':'')+(measured&&e.known&&e.high>free?' Возможна нехватка места.':'')+' Битрейт примерный; временные файлы требуют дополнительного запаса.'
}
function draw22(){
 if(!syncQueue631())msg22.textContent='Не удалось сохранить очередь; прежнее хранилище не перезаписывается.'
 const ids=activeQueue();
 estimate22.textContent=estimateText57(queueEstimate57(ids,quality.value,saved,files,rows),disk?.free,diskMeasured57);
 heading.textContent='Менеджер загрузок · '+ids.length+' в разделе · всего '+queue.size+' · до '+quality.value+'p';
 nextBatch.disabled=!ids.length;
 rows22.replaceChildren();
 if(!ids.length)el('p',rows22,'Нажми «В очередь» под нужным видео.');
 ids.forEach((id,i)=>{
  const div=el('div',rows22);
  el('strong',div,(i+1)+'. '+rows.get(id).card.querySelector('h3').textContent);
  if(i)button(div,'В начало').onclick=()=>{const all=[...queue];queue.clear();queue.add(id);all.forEach(x=>queue.add(x));updateQueue(true)};
  button(div,'Передать').onclick=()=>share([id]);
  button(div,'Из очереди').onclick=()=>{queue.delete(id);updateQueue(true)};
 });
}

function updateQueue(userChanged=false){
 if(!ownerStill54())return;syncSaved631();
 for(const id of saved)queue.delete(id);
 draw22();
 updateQueueCount();
 const n=activeQueue().length;send.textContent='В Termux · '+n;send.disabled=!n;clear.disabled=!n;
 fallback.hidden=true;
 for(const [id,r] of rows){
  r.add.disabled=saved.has(id);r.add.setAttribute('aria-pressed',String(queue.has(id)));
  r.add.textContent=saved.has(id)?'Уже отмечено':(queue.has(id)?'✓ В очереди':'+ В очередь')+(r.card.dataset.vk?' YouTube':'');
 }
 if(userChanged===true)autoScan57(true);
}
clear.onclick=()=>{for(const id of activeQueue())queue.delete(id);updateQueue(true)};
quality.onchange=()=>updateQueue();
function eligibleDownloads(ids,saved,files,rows,retryMarked=false){
 // A retained manual flag is not proof the file is available. The explicit
 // card download action may retry an unverified mark; Termux skips existing files.
 return [...new Set(ids.filter(id=>!saved.has(id)||retryMarked&&!files.has(id)).map(id=>rows.get(id)?.card.dataset.mirror||id))];
}
async function share(ids,retryMarked=false){
 if(!ownerStill54())return;
 const estimate=queueEstimate57(ids,quality.value,saved,files,rows,retryMarked);
 ids=eligibleDownloads(ids,saved,files,rows,retryMarked);
 if(!ids.length){note.textContent='Новых загрузок нет. Отметки не подтверждают наличие файла: проверь папку Termux.';return}
 const estimateText=estimateText57(estimate,disk?.free,diskMeasured57);
 if(ids.length>1&&Number.isFinite(disk?.free)&&disk.free>=0&&estimate.known&&estimate.high>disk.free&&!parent.confirm(estimateText+'\nПередать очередь всё равно?'))return;
 const url='https://elianprotocol.github.io/kernvik-academy-web/#kv1='+quality.value+'.'+ids.join('.');
 fallback.value=url;fallback.hidden=false;
 note.textContent=estimateText+' Выбери Termux. Если его нет в списке, скопируй ссылку и вставь в ~/bin/termux-url-opener.';
 try{
  if(parent.navigator.share)await parent.navigator.share({url});
  else {await parent.navigator.clipboard.writeText(url);note.textContent=estimateText+' Ссылка скопирована. Запусти ~/bin/termux-url-opener и вставь её.'}
 }catch{fallback.scrollIntoView({block:'center'});fallback.select()}
}
send.onclick=()=>share(activeQueue());
const tab=button(document.querySelector('.tabs'),'Офлайн');
tab.className='tab';tab.setAttribute('role','tab');tab.setAttribute('aria-selected','false');
const offline=el('div',document.querySelector('#catalog').parentElement);
offline.className='kv-offline';offline.hidden=true;
const offlinePick=button(offline,'Выбрать файлы по имени');
el('p',offline,'Без Termux можно открыть файлы вручную. Termux показывает видео из Download/KERNVIK. Файлы без совпадения с каталогом доступны через кнопку «Непривязанные» в обоих разделах.');
const info=el('small',offline);info.setAttribute('role','status');
const list=el('div',offline);
const normal=[...document.querySelectorAll('[data-tab]')];
function setOffline(on){
 offline.hidden=!on;tab.setAttribute('aria-selected',String(on));
 document.body.classList.toggle('kv-show-local',on);
 if(on){scanFolder();normal.forEach(t=>t.setAttribute('aria-selected','false'));refreshOffline()}
}
tab.onclick=()=>setOffline(true);
normal.forEach(t=>t.addEventListener('click',()=>setOffline(false)));
const position=id=>'kernvik:position:'+id;
function resume(id){try{return Math.max(0,Number(localStorage.getItem(position(id)))||0)}catch{return 0}}
let extraFiles=new Map();
function fileInfo(f){
 return f?.name?f.name.split('.').pop().toUpperCase()+' · '+(f.size/1048576).toFixed(1)+' МБ':'';
}
function isDone(id){
 try{return localStorage.getItem('kv-local-seen:'+id)==='1'}catch{return false}
}
// Device-only. Never migrate legacy seek positions or checklist flags into watched time.
const statsKey='kernvik:playback:v2';
function emptyStats(){return {clips:{},days:{}}}
const statsClone631=v=>JSON.parse(JSON.stringify(v));
function validStats631(v){
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x),key=k=>k!=='__proto__'&&k!=='constructor'&&k!=='prototype';
 return obj(v)&&obj(v.clips)&&obj(v.days)&&(!Object.hasOwn(v,'epoch')||typeof v.epoch==='string'&&v.epoch.length<=100)&&
 Object.entries(v.clips).every(([k,r])=>key(k)&&Array.isArray(r)&&r.every(x=>Array.isArray(x)&&x.length===2&&x.every(Number.isFinite)&&x[0]>=0&&x[1]>=x[0]))&&
 Object.entries(v.days).every(([k,n])=>key(k)&&/^\d{4}-\d{2}-\d{2}$/.test(k)&&Number.isFinite(n)&&n>=0)
}
function readStatsStrict631(){const raw=localStorage.getItem(statsKey);if(raw===null)return emptyStats();const v=JSON.parse(raw);if(!validStats631(v))throw Error('invalid playback');return v}
function readStats(){try{return readStatsStrict631()}catch{return emptyStats()}}
function mergeRanges631(a,b){
 const out=[];for(const [x,y] of [...a,...b].map(r=>r.slice()).sort((r,s)=>r[0]-s[0])){
  const last=out.at(-1);if(last&&x<=last[1])last[1]=Math.max(last[1],y);else out.push([x,y])
 }return out
}
// Playback time is an additive local delta, not the complete stale tab buffer.
// An explicit reset in another tab stops the old player's accounting until
// reopened, so previously watched intervals cannot be resurrected.
function mergePlayback631(base,local,latest){
 if((base.epoch||null)!==(latest.epoch||null))return {data:statsClone631(latest),reset:true};
 const data=statsClone631(latest);
 for(const [id,r] of Object.entries(local.clips))if(JSON.stringify(r)!==JSON.stringify(base.clips[id]||[]))data.clips[id]=mergeRanges631(data.clips[id]||[],r);
 for(const [day,n] of Object.entries(local.days)){const d=n-(base.days[day]||0);if(d>0)data.days[day]=(data.days[day]||0)+d}
 return {data,reset:false}
}
let playback=readStats(),playbackBase631=statsClone631(playback);
function coverage(id){
 return (playback.clips[id]||[]).reduce((sum,[a,b])=>sum+b-a,0);
}
function union(old,ranges,duration){
 const all=old.slice();
 for(let i=0;i<ranges.length;i++)all.push([ranges.start(i),Math.min(ranges.end(i),duration)]);
 const merged=[];
 for(const [a,b] of all.sort((x,y)=>x[0]-y[0])){
  if(!(b>a))continue;
  const last=merged.at(-1);
  if(last&&a<=last[1])last[1]=Math.max(last[1],b);
  else merged.push([a,b]);
 }
 return merged;
}
function catalogCard(id){return rows.get(id)?.card}
function checked(id){
 const card=catalogCard(id);
 return card?card.classList.contains('done'):isDone(id);
}
function setChecked(id,on){
 if(!ownerStill54())throw Error('owner changed');
 if(checked(id)===on)return;
 const card=catalogCard(id);
 if(card)card.querySelector('[data-watch]').click();
 else localStorage.setItem('kv-local-seen:'+id,on?'1':'0');
}
function markLabel(id){
 if(checked(id))return 'Снять отметку просмотра';
 return catalogCard(id)?'✓ В просмотренные':'✓ Просмотрено на устройстве';
}
function track(v,id,message,mark){
 let playing=false,rate=v.playbackRate,previous=0,stamp=0,dirty=false,stopped631=false;
 const baseline=()=>{previous=v.currentTime;stamp=performance.now();rate=v.playbackRate};
 function sample(){
  if(stopped631||!ownerStill54())return;
  if(!Number.isFinite(v.duration)||v.duration<=0)return;
  const before=coverage(id);
  // HTMLMediaElement.played contains actual media intervals, including after a seek.
  const ranges=union(playback.clips[id]||[],v.played,v.duration);
  if(ranges.length)playback.clips[id]=ranges;
  const after=coverage(id);
  if(after>before)dirty=true;
  if(before<v.duration*.9&&after>=v.duration*.9){
   try{setChecked(id,true);mark.textContent=markLabel(id)}
   catch{message.textContent='Не удалось сохранить отметку.'}
  }
  if(playing&&!v.seeking&&rate>0){
   const elapsed=(performance.now()-stamp)/1000;
   const played=(v.currentTime-previous)/rate;
   if(played>0&&played<=elapsed+.08){
    const now=new Date(),day=now.toLocaleDateString('sv-SE');
    playback.days[day]=(playback.days[day]||0)+played;
    dirty=true;
   }
  }
  baseline();
 }
 function flush(){
  sample();
  if(!dirty)return;
  if(!ownerStill54())return;
  try{
   const latest=readStatsStrict631(),result=mergePlayback631(playbackBase631,playback,latest);
   if(result.reset){playback=result.data;playbackBase631=statsClone631(playback);dirty=false;stopped631=true;message.textContent='Статистика сброшена в другом окне. Открой видео заново для записи времени.';return}
   localStorage.setItem(statsKey,JSON.stringify(result.data));playback=result.data;playbackBase631=statsClone631(playback);dirty=false
  }catch{message.textContent='Не удалось сохранить статистику на устройстве.'}
 }
 v.addEventListener('playing',()=>{baseline();playing=true});
 v.addEventListener('seeking',()=>{playing=false;baseline()});
 v.addEventListener('seeked',()=>{baseline();playing=!v.paused&&!v.ended});
 v.addEventListener('ratechange',sample);
 v.addEventListener('timeupdate',sample);
 for(const name of ['waiting','pause','ended'])v.addEventListener(name,()=>{flush();playing=false});
 return flush;
}
let playProofRun=0,playProofPending57=0;
async function openVideo(id,upcoming=[]){
 if(!ownerStill54())return;
 const run=++playProofRun,file=files.get(id)||extraFiles.get(id),card=rows.get(id)?.card;
 if(!file)return choose(id);
 if(file.streamURL){
  playProofPending57=run;pauseAuto57();
  const candidate=token,active=()=>ownerStill54()&&keyStill(candidate)&&run===playProofRun&&(files.get(id)||extraFiles.get(id))===file&&/^#watchlist(?:\/(?:ib|sysadmin))?$/.test(parent.location.hash);
  try{if(!parent.KVTermux55)throw Error();await parent.KVTermux55.verify(parent.fetch.bind(parent),candidate,{timeoutMs:12000,active});if(!active())return}
  catch{if(active()){clearStreams();paint();info.textContent=parent.KVTermux55?.HELP||'Обнови загрузчик Termux и повтори --pair.'}return}
  finally{if(playProofPending57===run)playProofPending57=0}
 }else pauseAuto57();
 if(card)touchRecent(card.dataset.id,'opened');
 const dialog=el('dialog',doc.body);dialog.id='kv-file-player';dialog.className='kv-player-dialog';
 const head=el('header',dialog);el('h2',head,card?.querySelector('h3').textContent||file.title);
 button(head,'Закрыть').onclick=()=>dialog.close();
 const v=el('video',dialog);v.controls=true;v.playsInline=true;
 v.style.cssText='display:block;width:100%;max-height:62dvh;background:black';
 const footer=el('footer',dialog),actions=el('div',footer);actions.className='kv-player-actions';
 const speed=select(actions,'Скорость',[0.5,0.75,1,1.25,1.5,1.75,2].map(x=>[x,x+'×']),'1');
 speed.onchange=()=>v.playbackRate=Number(speed.value);
 const message=el('p',footer);
 const mark=button(actions,markLabel(id));
 const flush=track(v,id,message,mark);
 mark.onclick=()=>{
  v.pause();
  try{setChecked(id,!checked(id));dialog.close()}
  catch{message.textContent='Не удалось сохранить отметку.'}
 };
 const markKey='kv-timestamps:'+id;
 let markSnapshot632=readDevice632(localStorage,markKey,[],validBookmarks632),marks=markSnapshot632.value;
 const notes=el('details',footer),summary=el('summary',notes);
 const field=el('input',notes);field.placeholder='Заметка к моменту';field.maxLength=180;field.autocomplete='off';
 const add=button(notes,'Добавить закладку'),items=el('div',notes);
 const markStatus632=el('p',notes);markStatus632.setAttribute('role','status');
 if(markSnapshot632.reason)markStatus632.textContent=deviceError632(markSnapshot632.reason,'Закладки','Открой видео заново');
 function paintMarks(){
  summary.textContent='Закладки · '+marks.length;
  items.replaceChildren();
  marks.forEach(([t,text],i)=>{
   const line=el('p',items);
   button(line,clock(t)+' · '+text).onclick=()=>{v.currentTime=t};
   button(line,'Удалить').onclick=()=>commitMarks(marks.filter((_,index)=>index!==i));
  });
 }
 function commitMarks(next){
  const result=writeDevice632(localStorage,markKey,markSnapshot632,next,validBookmarks632,ownerStill54);
  if(!result.ok){markStatus632.textContent=deviceError632(result.reason,'Закладки','Открой видео заново');return false}
  markSnapshot632=result.snapshot;marks=next;markStatus632.textContent='Закладки сохранены.';paintMarks();return true;
 }
 add.onclick=()=>{
  if(!ready)return;
  const next=[...marks,[Math.floor(v.currentTime),field.value.trim()||'Вернуться сюда']].sort((a,b)=>a[0]-b[0]);
  if(commitMarks(next))field.value='';
 };
 paintMarks();
 let advance=false;
 if(upcoming.length)button(actions,'Дальше · '+upcoming.length).onclick=()=>{advance=true;dialog.close()};
 let ready=false,last=0;
 function save(){
  if(!ownerStill54()||!ready)return;
  flush();
  try{localStorage.setItem(position(id),String(v.ended?0:v.currentTime))}catch{message.textContent='Не удалось сохранить позицию.'}
 }
 v.onloadedmetadata=()=>{if(!ownerStill54())return;try{if(Number.isFinite(v.duration))localStorage.setItem('kv-duration:'+id+':'+file.size,String(v.duration))}catch{}const t=resume(id);if(t&&t<v.duration)v.currentTime=t;ready=true};
 v.ontimeupdate=()=>{if(Date.now()-last>4000){save();last=Date.now()}};
 v.onpause=save;
 v.onended=()=>{save();
  if(upcoming.length){advance=true;dialog.close()}
 };

 v.onerror=()=>message.textContent='Не удалось открыть файл. Выбери его заново или проверь формат в системном плеере.';
 parent.addEventListener('pagehide',save);
 if(file.streamURL)v.crossOrigin="anonymous";
 const url=file.streamURL||URL.createObjectURL(file);
 dialog.onclose=()=>{
  v.pause();save();ready=false;parent.removeEventListener('pagehide',save);
  v.pause();v.removeAttribute('src');v.load();if(!file.streamURL)URL.revokeObjectURL(url);dialog.remove();refreshOffline();
  if(advance&&(files.has(upcoming[0])||extraFiles.has(upcoming[0])))openVideo(upcoming[0],upcoming.slice(1));else autoScan57(true);
 };
 dialog.showModal();v.src=url;v.play().catch(()=>{});
}
let disk=null,report=null,diskMeasured57=0;
const dashboard=document.createElement('section');
list.before(dashboard);dashboard.className='kv-storage';
const stats=el('div',dashboard);stats.className='kv-totals';
const warning=el('p',dashboard);warning.setAttribute('role','status');
const log=el('details',dashboard),caption=el('summary',log),errors=el('div',log);
const historyBox=el('details',dashboard);
const summaryStats=el('summary',historyBox);
el('p',historyBox,'Общая статистика устройства. Учитываем воспроизведение в офлайн-плеере на этом устройстве. Повторы увеличивают время занятий. Каждый отрезок ролика учитывается в объёме материала один раз. При 90% ставим отметку просмотра.');
const daysBox=el('div',historyBox);
button(historyBox,'Обнулить статистику').onclick=()=>{
 if(!parent.confirm('Обнулить время занятий, историю по дням и данные о просмотренных отрезках на этом устройстве? Файлы, закладки, позиции и отметки останутся.'))return;
 if(!ownerStill54())return;
 try{const next={...emptyStats(),epoch:typeof crypto.randomUUID==='function'?crypto.randomUUID():String(Date.now())+'-'+Math.random()};localStorage.setItem(statsKey,JSON.stringify(next));playback=next;playbackBase631=statsClone631(next)}catch{info.textContent='Не удалось сбросить статистику.';return}
 refreshOffline();
 info.textContent='Статистика обнулена. Видео и отметки сохранены.';
};
function showHistory(){
 const days=Object.entries(playback.days).sort(([a],[b])=>b.localeCompare(a));
 summaryStats.textContent='Время занятий (оба раздела) · '+clock(days.reduce((n,[,t])=>n+t,0))+' · История по дням';
 daysBox.replaceChildren();
 if(!days.length)el('p',daysBox,'Просмотров пока нет.');
 for(const [day,t] of days)el('p',daysBox,day.split('-').reverse().join('.')+' · '+clock(t));
}
const playlist=el('div',dashboard);playlist.className='kv-tools';
const lengthChoice=select(playlist,'Подборка по времени',[['15','15 мин'],['30','30 мин'],['60','60 мин'],['any','Случайный ролик']],'30');
const suggest=button(playlist,'Подобрать'),playSet=button(playlist,'Смотреть подряд');
const description=el('p',dashboard);let pool=[],chosen=[];
playSet.hidden=true;
suggest.onclick=()=>{
 const remaining=x=>Math.max(0,x.seconds-x.t);
 const fresh=pool.filter(x=>!x.done);
 const source=fresh.length?fresh:pool;
 chosen=[];
 if(lengthChoice.value==='any'){
  if(source.length)chosen.push(source[Math.floor(Math.random()*source.length)]);
 }else{
  let budget=Number(lengthChoice.value)*60;
  for(const entry of [...source].sort((a,b)=>Number(b.t>0)-Number(a.t>0)||remaining(b)-remaining(a))){
   const time=remaining(entry);
   if(time&&time<=budget){chosen.push(entry);budget-=time}
  }
 }
 playSet.hidden=!chosen.length;
 description.textContent=chosen.length?chosen.map(x=>x.title+(x.seconds?' · '+clock(remaining(x)):'')).join(' → '):'Подходящих файлов с известной длительностью нет. Попробуй случайный ролик.';
};
playSet.onclick=()=>{
 const ids=chosen.map(x=>x.id).filter(id=>files.has(id)||extraFiles.has(id));
 if(ids.length)openVideo(ids[0],ids.slice(1));else suggest.click();
};
const tools=el('div',dashboard);tools.className='kv-tools';
const subset=select(tools,'Показать',[['all','Все файлы раздела'],['resume','Продолжить просмотр'],['done','Просмотренные'],['copies','Возможные дубликаты'],['unlinked','Непривязанные · общие']],'all');
const sharedButton=button(tools,'Непривязанные · 0');sharedButton.onclick=()=>{subset.value=subset.value==='unlinked'?'all':'unlinked';subset.onchange()};
const offlineSearch=el('input',tools);offlineSearch.type='search';offlineSearch.placeholder='Поиск по скачанным';offlineSearch.setAttribute('aria-label','Поиск по скачанным');offlineSearch.oninput=()=>{chosen=[];playSet.hidden=true;description.textContent='';refreshOffline()};
const order=select(tools,'Сортировка',[['date','Сначала новые'],['size','Сначала большие'],['duration','Сначала длинные'],['name','По названию']],'date');
const flip=button(tools,'↓');flip.title='Изменить порядок';flip.setAttribute('aria-label',flip.title);
let direction=1;
flip.onclick=()=>{direction*=-1;flip.textContent=direction===1?'↓':'↑';refreshOffline()};
order.onchange=refreshOffline;subset.onchange=()=>{chosen=[];playSet.hidden=true;description.textContent='';refreshOffline()};
function volume(n){return n>=1073741824?(n/1073741824).toFixed(1)+' ГиБ':(n/1048576).toFixed(1)+' МиБ'}
function clock(n){n=Math.floor(n);return Math.floor(n/3600)+':'+String(Math.floor(n/60)%60).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function metric(label,value){
 const box=el('div',stats);el('small',box,label);el('strong',box,value)
}

function duration(id,file){
 if(file?.seconds>0)return file.seconds;
 try{return Number(localStorage.getItem('kv-duration:'+id+':'+file?.size))||0}catch{return 0}
}
function displayReport(){
 log.hidden=!report?.items?.length;errors.replaceChildren();
 if(log.hidden)return;
 const relevant=report.items.filter(x=>trackMatch(rows.get(mirrors.get(x[0])||x[0])?.card));
 log.hidden=!relevant.length;if(log.hidden)return;
 const failed=relevant.filter(x=>x[1]==='failed');
 const count=s=>relevant.filter(x=>x[1]===s).length;
 caption.textContent='Последняя очередь · '+relevant.length+' в разделе · ошибок '+failed.length;
 el('p',errors,new Date(report.time*1000).toLocaleString('ru')+' · загружено '+count('ok')+' · пропущено '+count('skip'));
 for(const [id,,reason] of failed){
  const row=rows.get(mirrors.get(id)||id);
  el('p',errors,(row?.card.querySelector('h3').textContent||id)+' — '+reason);
  if(row)button(errors,'Повторить через Termux').onclick=()=>share([id]);
 }
}
async function removeFile(x){
 if(busy){info.textContent='Дождись завершения проверки папки.';return}
 if(!x.file?.remove||!token)return;
 if(!parent.confirm('Удалить файл с планшета навсегда?\n\n'+x.file.name+'\n'+volume(x.file.size)+'\n\nОтметка просмотра сохранится.'))return;
 busy=true;
 try{
  const candidate=token,active=()=>ownerStill54()&&keyStill(candidate)&&(files.get(x.id)||extraFiles.get(x.id))===x.file;
  if(!parent.KVTermux55)throw Object.assign(Error(),{code:'TERMUX_PROOF'});
  const res=await parent.KVTermux55.request(parent.fetch.bind(parent),candidate,'remove/'+x.file.remove,{method:'DELETE',timeoutMs:12000,active});
  if(!active())return;
  if(res.ok&&files.get(x.id)===x.file){saved.delete(x.id);files.delete(x.id);commit('Удаление подтверждено.')}
  info.textContent=res.ok?'Файл удалён.':'Не удалось удалить файл. Проверь папку и права Termux.';
 }catch(e){if(ownerStill54())info.textContent=e?.code==='TERMUX_PROOF'?(parent.KVTermux55?.HELP||'Обнови загрузчик Termux и повтори --pair.'):'Нет подтверждения удаления. Проверь папку.'}
 finally{busy=false;await scanFolder()}
}
const shelf38=el('div',dashboard);shelf38.className='kv-tools';
const key38='kv-video38:'+owner54;
let listSnapshot632=readDevice632(localStorage,key38,[{name:'★ Избранное',ids:[]}],validPlaylists632),lists38=listSnapshot632.value;
const collection38=select(shelf38,'Плейлист',[['-1','Все плейлисты'],...lists38.map((x,i)=>[String(i),x.name])],'-1');
const size38=select(shelf38,'Продолжительность',[['any','Любая длина'],['short','До 15 минут'],['mid','15–45 минут'],['long','От 45 минут'],['unknown','Длина неизвестна']],'any');
const level38=select(shelf38,'Сложность',[['any','Любой уровень'],['0','Базовый'],['1','Средний'],['2','Продвинутый']],'any');
const play38=button(shelf38,'Воспроизвести список'),info38=el('small',shelf38),listStatus632=el('small',shelf38);listStatus632.setAttribute('role','status');
if(listSnapshot632.reason)listStatus632.textContent=deviceError632(listSnapshot632.reason,'Плейлисты','Обнови страницу');
const levelOf38=x=>/продвинут|эксперт|углубл|advanced|кластер|kubernetes/i.test(x.title)?2:/основ|введен|начина|нуля|первый|базов|знакомств/i.test(x.title)?0:1;
function persist38(next){
 const result=writeDevice632(localStorage,key38,listSnapshot632,next,validPlaylists632,ownerStill54);
 if(!result.ok){listStatus632.textContent=deviceError632(result.reason,'Плейлисты','Обнови страницу');return false}
 listSnapshot632=result.snapshot;lists38=next;listStatus632.textContent='Плейлисты сохранены.';return true;
}
function toggleList632(index,id){
 const g=lists38[index];if(!g)return false;
 const ids=g.ids.includes(id)?g.ids.filter(x=>x!==id):[...g.ids,id];
 if(!persist38(lists38.map((x,i)=>i===index?{...x,ids}:x)))return false;
 refreshOffline();return true;
}
button(shelf38,'Новый плейлист').onclick=()=>{const name=prompt('Название плейлиста')?.trim().slice(0,55);if(!name||lists38.some(x=>x.name===name))return;const i=lists38.length;if(!persist38([...lists38,{name,ids:[]}]))return;collection38.add(new Option(name,i));collection38.value=i;refreshOffline()};
for(const x of [collection38,size38,level38])x.onchange=()=>refreshOffline();
function matches38(x){
 const group=lists38[collection38.value],n=x.seconds;
 return (!group||group.ids.includes(x.id))&&(level38.value==='any'||+level38.value===levelOf38(x))&&({any:true,unknown:!n,short:n>0&&n<900,mid:n>=900&&n<2700,long:n>=2700})[size38.value]
}
function controls38(actions,id){
 const has=lists38[0].ids.includes(id);button(actions,(has?'✓ ':'+ ')+'Избранное').onclick=()=>toggleList632(0,id);
 if(lists38.length>1){const menu=select(actions,'Добавить или убрать',[['','Плейлисты…'],...lists38.slice(1).map((x,i)=>[String(i+1),(x.ids.includes(id)?'Убрать · ':'Добавить · ')+x.name])],'');menu.onchange=()=>{if(menu.value==='')return;const i=Number(menu.value);menu.value='';toggleList632(i,id)}}
}
function refreshOffline(){
 if(!offline.hidden)normal.forEach(t=>t.setAttribute('aria-selected','false'));
 const entries=[];
 for(const id of new Set([...saved,...extraFiles.keys()])){
  const card=rows.get(id)?.card,file=files.get(id)||extraFiles.get(id);
  if(!card&&!file)continue;
  if(card&&!trackMatch(card))continue;
  if(!card&&!['unlinked','copies'].includes(subset.value))continue;
  if(card&&subset.value==='unlinked')continue;
  const done=checked(id);
  const title=card?.querySelector('h3').textContent||file?.title;
  const seconds=duration(id,file);
  entries.push({id,file,title,done,seconds,t:resume(id),date:file?.modified||file?.lastModified||0,size:file?.size||0,
   mediaId:file?.name?.match(/\[([a-f0-9]{32}|[\w-]{11})\]\.[^.]+$/i)?.[1]});
 }
 const local=entries.filter(x=>x.file);
 const shared=extraFiles.size;
 sharedButton.textContent=(subset.value==='unlinked'?'К файлам раздела':'Непривязанные · '+shared);
 sharedButton.setAttribute('aria-pressed',String(subset.value==='unlinked'));
 const term=offlineSearch.value.toLowerCase().trim();
 pool=local.filter(x=>!term||x.title.toLowerCase().includes(term));
 const scopedLocal=subset.value==='unlinked'?local:local.filter(x=>catalogCard(x.id));
 const known=scopedLocal.filter(x=>x.seconds>0);
 const total=known.reduce((n,x)=>n+x.seconds,0);
 const watched=known.reduce((n,x)=>n+(Math.min(coverage(x.id),x.seconds)),0);
 stats.replaceChildren();
 metric('Файлов',scopedLocal.length);metric('Объём',volume(scopedLocal.reduce((n,x)=>n+x.size,0)));
 metric('Свободно',disk?volume(disk.free):'—');
 metric('Длительность',known.length?clock(total):'—');
 showHistory();
 metric('Просмотрено',known.length?clock(watched):'—');
 metric('Осталось',known.length?clock(Math.max(0,total-watched)):'—');
 const low=disk&&disk.free<disk.warn;
 warning.classList.toggle('kv-low',!!low);
 warning.textContent=(low?'Мало места! Осталось меньше 10 ГиБ. ':'')+
 (known.length<scopedLocal.length?'Длительность известна для '+known.length+' из '+scopedLocal.length+'. ':'')+
 (disk?'Отметки и перемотка не добавляют времени.':'Для полной статистики подключи обновлённый Termux.');
 displayReport();
 const allLocal=subset.value!=='copies'?[]:[...files,...extraFiles].map(([id,f])=>({id,file:f,title:catalogCard(id)?.querySelector('h3').textContent||f.title,size:f.size,mediaId:f.name?.match(/\[([a-f0-9]{32}|[\w-]{11})\]\.[^.]+$/i)?.[1]}));
 const candidates=new Set(!allLocal.length?[]:local.filter(x=>allLocal.some(y=>x.id!==y.id&&((x.mediaId&&x.mediaId===y.mediaId)||(x.file.sample&&x.file.sample===y.file.sample)||(x.title===y.title&&x.size===y.size)))));
 const shown=entries.filter(matches38).filter(x=>(!term||x.title.toLowerCase().includes(term))&&(subset.value==='resume'?x.t>0&&!x.done:subset.value==='done'?x.done:subset.value==='copies'?candidates.has(x):true));
 shown.sort((a,b)=>direction*(order.value==='name'?a.title.localeCompare(b.title,'ru'):order.value==='duration'?b.seconds-a.seconds:b[order.value]-a[order.value]));
 const group38=lists38[collection38.value];if(group38)shown.sort((a,b)=>group38.ids.indexOf(a.id)-group38.ids.indexOf(b.id));
 const available38=shown.filter(x=>x.file).map(x=>x.id);
 play38.disabled=!available38.length;play38.onclick=()=>openVideo(available38[0],available38.slice(1));
 info38.textContent='Доступно '+available38.length+' из '+shown.length+' · осталось '+clock(shown.reduce((n,x)=>n+(x.done||!x.seconds?0:Math.max(0,x.seconds-x.t)),0))+' по известной длительности и позиции. Уровень оценён по названию.';
 list.replaceChildren();
 if(subset.value==='copies')el('p',list,'Показаны совпадения с файлами всего устройства. Сравни имена и размеры. Совпадает ID, часть содержимого или название и размер. Это могут быть разные версии.');
 for(const x of shown){
  const {id,file,title,done,seconds,t,date}=x;
  const row=el('article',list);el('h3',row,title);el('small',row,['Базовый','Средний','Продвинутый'][levelOf38(x)]);
  el('small',row,[!catalogCard(id)?'Общий файл':'',done?'Просмотрено':file?'Скачано':'Нет доступа к файлу',fileInfo(file),seconds?clock(seconds):'',date?new Date(date).toLocaleDateString('ru'):''].filter(Boolean).join(' · '));
  if(t>0&&!done)el('p',row,'Продолжить с '+clock(t));
  if(subset.value==='copies'&&file)button(row,'Предпросмотр').onclick=()=>openVideo(id);
  if(file?.name){const detail=el('details',row);el('summary',detail,'Имя файла');el('small',detail,file.name)}
  const actions=el('div',row);
  controls38(actions,id);
  button(actions,file?(t&&!done?'▶ Продолжить':'▶ Смотреть'):'Открыть файл').onclick=()=>openVideo(id);
  if(file){
   if(seconds)el('small',row,'Воспроизведено '+clock(coverage(id))+' · '+Math.min(100,Math.floor(coverage(id)*100/seconds))+'%');
   button(actions,markLabel(id)).onclick=()=>{
    try{setChecked(id,!checked(id));refreshOffline()}
    catch{info.textContent='Не удалось сохранить отметку.'}
   };
   if(file.linkedFrom)button(actions,'Убрать привязку').onclick=()=>bindFile(file.linkedFrom,null);
   if(!catalogCard(id)){
    if(!id.startsWith('copy-')){
    const link=el('details',row);
    el('summary',link,'Привязать к каталогу');
    el('p',link,'Ролик исчезнет из «К просмотру». Отметка просмотра не изменится.');
    const candidates=[...rows].filter(([key])=>!files.has(key)).map(([key,r])=>[key,((r.card.dataset.track==='ib'?'ИБ':'Сисадминство')+' · '+r.card.querySelector('h3').textContent)]);
    const match=select(link,'Карточка для привязки',[['','Выбери ролик'],...candidates],'');
    button(link,'Привязать').onclick=()=>{if(match.value)bindFile(id,match.value)};
    }
    const picker=el('details',row);
    el('summary',picker,'Добавить в просмотренные на сайте');
    const choices=select(picker,'Видео из каталога',[['','Выбери соответствующий ролик'],...[...rows].map(([key,r])=>[key,r.card.querySelector('h3').textContent])],'');
    button(picker,'Подтвердить').onclick=()=>{
     if(!choices.value)return;
     setChecked(choices.value,true);setChecked(id,true);refreshOffline();
    };
   }
  }
  if(file?.remove&&(done||subset.value==='copies')){
   const del=button(actions,'Удалить файл');del.className='kv-remove';del.onclick=()=>removeFile(x);
  }
  if(file&&!file.streamURL)button(actions,'Заменить файл').onclick=()=>choose(id);
  if(!file?.streamURL)button(actions,'Отвязать файл').onclick=()=>{saved.delete(id);commit('Файл остался на устройстве.')};
 }
 const trackMarks=[...saved].filter(id=>trackMatch(rows.get(id)?.card)),trackDownloads=trackMarks.length,trackFound=trackMarks.filter(id=>files.has(id)).length;filter.textContent='Отмечено · '+trackDownloads+' / найдено '+trackFound;tab.textContent='Офлайн · '+trackFound+' из '+trackDownloads;
 if(!shown.length)el('p',list,'В этой подборке пока нет видео.');
}
let target=null;
function choose(id){if(!ownerStill54())return;target=id;input.multiple=!id;input.click()}
pick.onclick=offlinePick.onclick=()=>choose(null);
input.onchange=()=>{
 if(!ownerStill54()){input.value='';return}
 let n=0;
 for(const f of input.files){
  const found=f.name.match(/\[([\w-]+)\]\.(?:mp4|webm|mkv|mov|m4v)$/i)?.[1];
  const id=mirrors.get(found)||found||target;
  if(f.size&&rows.has(id)&&(!target||target===id)&&/\.(mp4|webm|mkv|mov|m4v)$/i.test(f.name)){
   if(!found&&target&&!parent.confirm('Привязать файл «'+f.name+'» к ролику «'+rows.get(id).card.querySelector('h3').textContent+'»?')){
    input.value='';return;
   }
   files.set(id,f);saved.add(id);queue.delete(id);n++;
  }
 }
 const msg='Привязано '+n+' из '+input.files.length+'. '+(n<input.files.length?'Выбери MP4, WebM, MKV, MOV или M4V. Видео без ID привяжи на его карточке.':'Видео доступны во вкладке «Офлайн».');
 info.textContent=msg;commit(msg);updateQueue();input.value='';
 if(target&&n)openVideo(target);
};
for(const [id,r] of rows){
 const box=el('div',r.card);box.className='kv-transfer';
 if(r.card.dataset.mirror)mirrors.set(r.card.dataset.mirror,id);
 const vk=r.card.dataset.vk;
 if(vk&&/^-\d+_\d+$/.test(vk)){
  const copy=button(box,'↓ VK Видео · команда для Termux');
  const field=el('textarea',box);field.readOnly=true;field.hidden=true;field.rows=4;
  field.setAttribute('aria-label','Команда для Termux');
  copy.onclick=async()=>{
   const height=Number(quality.value)||720;
   field.value='yt-dlp --no-playlist --no-overwrites -S "res:'+height+',ext" --merge-output-format mp4 -P ~/storage/downloads/KERNVIK -o "%(title).110B ['+id+'].%(ext)s" -- "https://vkvideo.ru/video'+vk+'"';
   field.hidden=false;field.select();
   try{await parent.navigator.clipboard.writeText(field.value);copy.textContent='Скопировано · вставь в Termux'}
   catch{copy.textContent='Скопируй команду ниже в Termux'}
  };
 }
 button(box,r.card.dataset.mirror?'↓ Скачать с RUTUBE':vk?'↓ YouTube':'↓ Скачать').onclick=()=>share([id],true);
 r.add=button(box,'');
 r.add.onclick=()=>{if(!queue.delete(id))queue.add(id);updateQueue(true)};
 button(box,'Привязать файл').onclick=()=>choose(id);
 r.unmark=button(box,'Снять отметку');r.unmark.hidden=true;
 r.unmark.onclick=()=>{if(files.has(id))return;saved.delete(id);commit('Отметка снята. Файл остался на устройстве.')};
}
let redrawPending=false;
new MutationObserver(changes=>{if(!redrawPending&&changes.some(c=>c.target.classList.contains('entry')&&c.attributeName==='class')){redrawPending=true;queueMicrotask(()=>{redrawPending=false;updateQueueCount();refreshOffline();renderRecent()})}}).observe(document.querySelector('#catalog'),{subtree:true,attributes:true,attributeFilter:['class']});
function updateQueueCount(){
 const count=availableAlternatives().length;
 addAlternatives.disabled=!count;
 addAlternatives.textContent='+ Замены с RUTUBE · '+count;
 const n=canQueue().length;addTrack.disabled=!n;addTrack.textContent='+ Все к просмотру в очередь · '+n;
}
const localBase='http://127.0.0.1:38671';
const authKey='kv-tablet-key-v1',autoKey='kv-tablet-files-v1';
let token='',autoIds=new Set(),busy=false,memoryKeyBaseline;
let lastScan57=0,pendingScan57=false,autoController57=null;
function pollDue57({visible,playerOpen,busy,token,last,now,force,queueSize}){
 return !!token&&visible&&!playerOpen&&!busy&&(force?now-last>=1000:now-last>=(queueSize?60000:120000));
}
function autoVisible57(){return !document.hidden&&!parent.document.hidden&&/^#watchlist(?:\/(?:ib|sysadmin))?$/.test(parent.location.hash)}
function playerOpen57(){return !!playProofPending57||!!parent.document.querySelector('.kv-player-dialog[open]')}
function pauseAuto57(){pendingScan57=true;autoController57?.abort()}
function autoScan57(force=false){
 if(force)pendingScan57=true;
 if(!autoVisible57()||playerOpen57()){if(autoController57)pauseAuto57();return}
 if(!ownerStill54()||!keyStill(token)||!pollDue57({visible:true,playerOpen:false,busy,token,last:lastScan57,now:Date.now(),force:pendingScan57,queueSize:queue.size}))return;
 pendingScan57=false;scanFolder(token,false,true);
}
const storedKey=()=>{try{return localStorage.getItem(authKey)}catch{return undefined}};
const keyStill=candidate=>token===candidate&&(storedKey()===candidate||memoryKeyBaseline!==undefined&&storedKey()===memoryKeyBaseline);
try{
 token=localStorage.getItem(authKey)||'';
 autoIds=new Set(JSON.parse(localStorage.getItem(autoKey)||'[]'));
}catch{}
const panel=el('details',offline);
offline.prepend(panel);
const summary=el('summary',panel,'Подключить Termux');
el('p',panel,'В Termux запусти ~/bin/termux-url-opener --pair и вставь ключ ниже. Если Android остановил службу, повтори команду. Ключ остаётся в этом браузере.');
const code=el('input',panel);
code.type='password';code.autocomplete='off';code.placeholder='Ключ с планшета';code.setAttribute('aria-label',code.placeholder);
const pair=button(panel,'Подключить'),unlink=button(panel,'Отключить');
const retry=button(offline,'Проверить папку');
const state=el('p',offline);
state.setAttribute('role','status');
panel.after(state,retry);
function controlsState(){
 summary.textContent=token?'Настройки Termux':'Подключить Termux';
 retry.hidden=unlink.hidden=!token;
}
controlsState();
function clearStreams(){
 disk=report=null;diskMeasured57=0;
 extraFiles.clear();
 for(const [id,f] of files)if(f.streamURL)files.delete(id);
}
async function scanFolder(candidate=token,linking=false,automatic=false){
 if(!candidate||busy||automatic&&(!autoVisible57()||playerOpen57()))return;
 lastScan57=Date.now();busy=true;pair.disabled=retry.disabled=unlink.disabled=true;
 const controller=new AbortController();if(automatic)autoController57=controller;
 const timeout=setTimeout(()=>controller.abort(),linking?60000:12000);
 const priorKey=storedKey(),active=()=>ownerStill54()&&(!automatic||autoVisible57()&&!playerOpen57())&&(linking?storedKey()===priorKey:keyStill(candidate));
 try{
  if(!parent.KVTermux55)throw Object.assign(Error(),{code:'TERMUX_PROOF'});
  const response=await parent.KVTermux55.request(parent.fetch.bind(parent),candidate,'videos',{signal:controller.signal,timeoutMs:linking?60000:12000,active});
  if(!response.ok)throw Error(String(response.status));
  const result=await response.json();
  if(!active())return;
  if(!result||Array.isArray(result)||typeof result!=='object')throw Error();
  // Respect manual associations added in another tab during the network request.
  try{const x=JSON.parse(localStorage.getItem(bindingsKey)||'{}');if(x&&typeof x==='object'&&!Array.isArray(x))bindings=x}catch{}
  const next=new Set(), extras=new Map();let termuxCount=0;
  const stamp=()=>JSON.stringify([disk?volume(disk.free):null,report]);
  const prev=stamp();
  disk=result._disk&&Number.isFinite(result._disk.free)&&result._disk.free>=0?result._disk:null;diskMeasured57=disk?Date.now():0;report=result._report||null;
  let changed=prev!==stamp();
  const normalize=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/g,' ').replace(/\btelegram\b/g,'телеграм').replace(/ разбор /g,' ').trim().split(' ').map(w=>w.length>3?w.replace(/(ий|ия|ей|ы|и)$/,''):w).join(' ');
  const names=new Map();
  for(const [id,{card}] of rows){
   const label=normalize(card.querySelector('h3').textContent);
   names.set(label,names.has(label)?null:id);
  }
  for(const [raw,ticket] of Object.entries(result)){
   if(!/^(?:file-[a-f0-9]{64}|[\w-]{11}|[a-f0-9]{32})$/i.test(raw)||!/^[\w-]{32}$/.test(ticket))continue;
   termuxCount++;
   const [name,size,seconds,modified,remove,sample]=result._metadata?.[raw]||[];
   const title=name?.replace(/\.[^.]+$/,'').replace(/\s*\[[\w-]+\]$/,'').replace(/\s+\d{3,4}p$/i,'').trim();
   const streamURL=localBase+'/play/'+ticket;
   const entry={streamURL,name,size,seconds,modified,remove,sample,title:title||name};
   let id=mirrors.get(raw)||raw;
   if(next.has(id)){extras.set('copy-'+raw,entry);continue}
   if(!rows.has(id)){
    if(!name)continue;
    const label=normalize(title||name);
    const manual=bindings[raw];
    const match=rows.has(manual)?manual:raw.startsWith('file-')&&label.length>=10&&names.get(label);
    if(match&&manual===match)entry.linkedFrom=raw;
    if(!match||result[match]||result[rows.get(match)?.card.dataset.mirror]||next.has(match)){
     extras.set(raw,entry);continue;
    }
    id=match;
   }
   const oldFile=files.get(id);
   if(!saved.has(id))changed=true;
   if(oldFile&&!oldFile.streamURL)extras.set('copy-'+raw,entry);
   else{
    if(oldFile?.linkedFrom!==entry.linkedFrom||oldFile?.streamURL!==streamURL||oldFile?.size!==size||oldFile?.seconds!==seconds||oldFile?.remove!==remove)changed=true;
    files.set(id,entry);
   }
   saved.add(id);next.add(id);
   if(queue.delete(id))changed=true;
  }
  if(extraFiles.size!==extras.size||[...extras].some(([i,e])=>extraFiles.get(i)?.streamURL!==e.streamURL||extraFiles.get(i)?.size!==e.size||extraFiles.get(i)?.seconds!==e.seconds||extraFiles.get(i)?.remove!==e.remove))changed=true;
  extraFiles=extras;
  for(const id of autoIds)if(!next.has(id)&&(!files.has(id)||files.get(id).streamURL)){
   files.delete(id);changed=true;
  }
  autoIds=next;token=candidate;memoryKeyBaseline=undefined;
  state.textContent='Termux подключён · найдено роликов: '+termuxCount+(disk?'':' · обнови загрузчик Termux для статистики')+(Number(result._bridge)<57||!Number.isFinite(Number(result._bridge))?' · для ускорения перемотки обнови загрузчик до текущей версии; старые видео сохраняются':'');
  if(linking){code.value='';panel.open=false}
  controlsState();
  if(changed){paint()}else estimate22.textContent=estimateText57(queueEstimate57(activeQueue(),quality.value,saved,files,rows),disk?.free,diskMeasured57);
  try{
   localStorage.setItem(authKey,token);
   localStorage.setItem(autoKey,JSON.stringify([...next]));
   if(!syncSaved631(true))throw Error('saved flags');
  }catch{if(storedKey()!==candidate)memoryKeyBaseline=storedKey();state.textContent+=' · только на время сеанса'}
 }catch(error){
  if(!ownerStill54()||automatic&&(!autoVisible57()||playerOpen57()||controller.signal.aborted&&pendingScan57))return;
  if(!linking||error?.code==='TERMUX_PROOF'){clearStreams();paint()}
  state.textContent=error?.code==='TERMUX_PROOF'?(parent.KVTermux55?.HELP||'Обнови загрузчик Termux и повтори --pair.')+' Можно выбрать файлы вручную.':error.message==='413'?'Папка превышает лимит инвентаризации Termux. Файлы не удалены; можно выбрать вручную.':error.message==='403'?'Проверь ключ Termux.':'Нет связи с Termux. Запусти ~/bin/termux-url-opener --pair и разреши доступ к локальной сети. Можно выбрать файлы вручную.';
 }finally{
  clearTimeout(timeout);if(autoController57===controller)autoController57=null;busy=false;pair.disabled=retry.disabled=unlink.disabled=false;
  if(pendingScan57)queueMicrotask(()=>autoScan57());
 }
}
pair.onclick=()=>{
 const value=code.value.trim();
 if(!/^[a-zA-Z0-9_-]{24}$/.test(value)){state.textContent='Скопируй все 24 символа ключа.';return}
 scanFolder(value,true);
};
unlink.onclick=()=>{
 if(!ownerStill54())return;
 token='';memoryKeyBaseline=undefined;clearStreams();autoIds.clear();code.value='';
 try{localStorage.removeItem(authKey);localStorage.removeItem(autoKey)}catch{}
 state.textContent='Автоподключение выключено. Отметки сохранены.';
 controlsState();paint();
};
retry.onclick=()=>scanFolder();
function focusQueue22(){
 if((parent.KVVideo54||parent.KVVideo25)&&/^#watchlist(?:\/(?:ib|sysadmin))?$/.test(parent.location.hash)){
  const id=parent.KVVideo54;parent.KVVideo54='';const oldTitle=parent.KVVideo25;parent.KVVideo25='';
  const card=id?rows.get(id)?.card:Array.from(document.querySelectorAll('.entry')).find(x=>trackMatch(x)&&x.querySelector('h3')?.textContent===oldTitle);
  const title=card?.querySelector('h3')?.textContent||oldTitle||'';
  // Exact ID wins. Clear stale collection/category filters, including when
  // the target is on the already selected track or marked downloaded.
  selectTrack(card?.dataset.track||activeTrack,true);
  normal.find(t=>t.dataset.tab==='all')?.click();setOffline(false);platform.value='';platform.onchange();
  const q=document.querySelector('#q');q.value=title;q.dispatchEvent(new Event('input'));
  if(id&&!card)trackNote.textContent='Видео с этим идентификатором нет в текущей копии. Проверь каталог.';
  requestAnimationFrame(()=>{if(card?.getClientRects().length){card.tabIndex=-1;card.focus?.({preventScroll:true});card.scrollIntoView({block:'center'})}else q.scrollIntoView({block:'center'})});
 }

 if(parent.KVOpenQueue22&&/^#watchlist(?:\/(?:ib|sysadmin))?$/.test(parent.location.hash)){
  parent.KVOpenQueue22=false;
  normal.find(t=>t.dataset.tab==='queue')?.click();setOffline(false);
  manager.open=true;requestAnimationFrame(()=>manager.scrollIntoView({block:'center'}));
 }
}
function checkActive(force=false){
 if(/^#watchlist(?:\/(?:ib|sysadmin))?$/.test(parent.location.hash))selectTrack(parent.location.hash==='#watchlist/sysadmin'?'sysadmin':'ib');
 focusQueue22();
 autoScan57(force);
}
window.addEventListener('storage',e=>{if(!ownerStill54())return;if([key,queueKey].includes(e.key))paint();if(e.key===statsKey&&!playerOpen57()){try{playback=readStatsStrict631();playbackBase631=statsClone631(playback);refreshOffline()}catch{}}});
parent.addEventListener('focus',()=>paint());
parent.addEventListener('focus',()=>checkActive(true));
parent.addEventListener('hashchange',()=>checkActive(true));
document.addEventListener('visibilitychange',()=>checkActive(true));
parent.document.addEventListener('visibilitychange',()=>checkActive(true));
// Lightweight due check; authenticated inventory only every 60s with queue / 120s idle.
setInterval(()=>checkActive(),15000);

const recentKey='kv-video-recent-v1',recentPanel=document.querySelector('#recentPanel'),sourcesPanel=document.querySelector('#sourcesPanel');
const allCards=[...document.querySelectorAll('.entry')],byCardId=new Map(allCards.map(c=>[c.dataset.id,c]));
let recent=[];
try{const old=JSON.parse(localStorage.getItem(recentKey)||'[]');if(Array.isArray(old))recent=old.filter(x=>x&&typeof x.id==='string'&&Number.isFinite(x.time)&&['opened','marked'].includes(x.kind)).slice(0,300)}catch{}
const recentSearch=el('input',recentPanel);recentSearch.type='search';recentSearch.placeholder='Поиск в истории';recentSearch.setAttribute('aria-label','Поиск в истории');
const recentList=el('div',recentPanel);recentList.className='kv-recent-list';recentSearch.oninput=renderRecent;
el('p',recentPanel,'Недавние открытия и отметки просмотра на этом устройстве. Для старых просмотров без даты используй вкладку «Просмотренные».');
function touchRecent(id,kind){
 if(!ownerStill54())return;
 if(!byCardId.has(id))return;
 recent=[{id,time:Date.now(),kind},...recent.filter(x=>x.id!==id)].slice(0,300);
 try{localStorage.setItem(recentKey,JSON.stringify(recent))}catch{note.textContent='История не сохранена: хранилище недоступно.'}
 renderRecent();
}
window.KVVideoRecent={touch:touchRecent};
function showCard(card){
 normal.find(t=>t.dataset.tab==='all')?.click();platform.value='';platform.onchange();const q=document.querySelector('#q');
 q.value=card.querySelector('h3').textContent;q.dispatchEvent(new Event('input'));
 requestAnimationFrame(()=>card.scrollIntoView({block:'center'}));
}
function renderRecent(){
 if(!recentPanel||recentPanel.hidden)return;
 recentList.replaceChildren();
 const q=recentSearch.value.trim().toLowerCase(),items=recent.filter(x=>trackMatch(byCardId.get(x.id))&&(!q||byCardId.get(x.id).textContent.toLowerCase().includes(q)));
 if(!items.length){el('p',recentList,'В этом разделе пока нет недавних видео.');return}
 for(const x of items){const card=byCardId.get(x.id),row=el('article',recentList);el('h3',row,card.querySelector('h3').textContent);
  const local=[...rows].find(([,r])=>r.card===card);const id=local?.[0],file=id&&(files.get(id)||extraFiles.get(id));
  el('small',row,[new Date(x.time).toLocaleString('ru'),x.kind==='marked'?'Отмечено':'Открыто',card.classList.contains('done')?'Просмотрено':saved.has(id)?(files.has(id)?'Файл найден':'Отмечено · файл не проверен'):'К просмотру'].join(' · '));
  const controls=el('div',row);if(id&&saved.has(id))button(controls,file?'▶ Продолжить офлайн':'Открыть файл').onclick=()=>openVideo(id);
  const play=card.querySelector('.kv-play');if(play)button(controls,'▶ Смотреть онлайн').onclick=()=>play.click();
  else button(controls,'Открыть источник').onclick=()=>card.querySelector('.actions a')?.click();
  button(controls,'В каталоге').onclick=()=>showCard(card);
 }
}
for(const card of allCards){
 card.querySelector('[data-watch]')?.addEventListener('click',()=>{if(!card.classList.contains('done'))touchRecent(card.dataset.id,'marked')},true);
 for(const a of card.querySelectorAll('.actions a,.kv-alt'))a.addEventListener('click',()=>{if(navigator.onLine)touchRecent(card.dataset.id,'opened')});
}
normal.find(t=>t.dataset.tab==='recent')?.addEventListener('click',renderRecent);
const originalSources=sourcesPanel.querySelector('.sources');
const official=el('details',sourcesPanel);el('summary',official,'Дополнительные ссылки на каналы и серии');if(originalSources)official.append(originalSources);
const channelList=el('div',sourcesPanel);channelList.className='sources kv-channel-list';
const channelSearch=el('input',sourcesPanel);channelSearch.type='search';channelSearch.placeholder='Найти канал';channelSearch.setAttribute('aria-label','Поиск каналов');channelList.before(channelSearch);channelSearch.oninput=renderChannels;
function renderChannels(){
 channelList.replaceChildren();const groups=new Map();
 for(const c of allCards.filter(trackMatch)){const author=c.querySelector('.meta span')?.textContent?.trim()||'Другие источники';if(!groups.has(author))groups.set(author,[]);groups.get(author).push(c)}
 const tab=normal.find(t=>t.dataset.tab==='sources');tab.textContent='Каналы · '+groups.size;
 official.hidden=activeTrack!=='ib'||!originalSources;
 for(const [name,cards] of [...groups].sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0],'ru'))){
  if(!name.toLowerCase().includes(channelSearch.value.toLowerCase().trim()))continue;
  const row=el('button',channelList);row.type='button';row.className='source';el('strong',row,name);el('small',row,cards.length+' материалов · '+cards.filter(c=>c.classList.contains('done')).length+' просмотрено');
  row.onclick=()=>{normal.find(t=>t.dataset.tab==='all')?.click();platform.value='';platform.onchange();const q=document.querySelector('#q');q.value=name;q.dispatchEvent(new Event('input'))};
 }
 if(!channelList.children.length)el('p',channelList,'Каналы не найдены.');
}
normal.find(t=>t.dataset.tab==='sources')?.addEventListener('click',renderChannels);
function selectTrack(track,force=false){
 if(!trackButtons.has(track)||(!force&&track===activeTrack))return;
 activeTrack=track;const cards=[...document.querySelectorAll('.entry')],active=cards.filter(trackMatch);
 const link=document.querySelector('.kv-lesson-link');if(link){link.textContent=track==='sysadmin'?'Курс сисадминства →':'Видео к урокам →';link.onclick=()=>parent.KVIntegrated.go(track==='sysadmin'?'sysadmin':'videos');}
 for(const card of cards)card.toggleAttribute('data-track-excluded',!trackMatch(card));
 for(const [id,b] of trackButtons){b.setAttribute('aria-pressed',String(id===track));b.textContent=(id==='ib'?'ИБ':'Системное администрирование')+' · '+cards.filter(c=>c.dataset.track===id).length}
 const group=document.querySelector('#group');group.replaceChildren();el('option',group,'Все категории').value='';
 for(const name of new Set(active.map(c=>c.dataset.group)))el('option',group,name).value=name;
 const q=document.querySelector('#q');q.value='';platform.value='';for(const card of cards)card.removeAttribute('data-excluded');
 for(const option of platform.options)option.disabled=!!option.value&&!active.some(c=>c.dataset.sources.split(' ').includes(option.value));
 collection38.value='-1';size38.value=level38.value='any';recentSearch.value='';channelSearch.value='';offlineSearch.value='';subset.value='all';
 const stats=document.querySelectorAll('.stats b');if(stats.length>=2){stats[0].textContent=active.length;stats[0].nextElementSibling.textContent='материалов в разделе';stats[1].textContent=active.filter(c=>c.dataset.new==='1').length}
 const desc=document.querySelector('header p');if(desc)desc.textContent=track==='ib'?'Видео и подкасты по информационной безопасности.':'Видео по системному администрированию: Windows, Linux, сети, серверы, автоматизация и поддержка.';
 trackNote.textContent=track==='sysadmin'&&!active.length?'Обнови офлайн-копию в разделе «Без интернета», чтобы получить каталог.':'Выбирай видео, качество загрузки и очередь. Непривязанные файлы Termux доступны в «Офлайн» обоих разделов.';
 chosen=[];playSet.hidden=true;description.textContent='';if(offline.hidden)normal.find(t=>t.dataset.tab===window.KVVideoView?.view())?.click();paint();renderChannels();renderRecent();
}
window.KVTrack31={select:selectTrack};
selectTrack(activeTrack,true);focusQueue22();autoScan57(true);
})();
