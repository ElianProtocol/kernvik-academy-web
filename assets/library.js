(()=>{'use strict';
const app=parent.KVIntegrated;
if(!app)return;
window.KVPrivateLogout=()=>parent.KVPrivateLogout();
window.KVPrivateRefreshOffline=pw=>parent.KVPrivateRefreshOffline(pw);
window.KVPrivateReload=()=>parent.location.reload();
const head=document.querySelector('header');head.querySelector('.kv-back')?.remove();head.querySelector('.brand')?.remove();
const h=head.querySelector('h1');h.textContent='Видеотека';
const link=document.createElement('button');link.type='button';link.className='kv-lesson-link';link.textContent='Видео к урокам →';link.onclick=()=>app.go('videos');head.insertBefore(link,head.querySelector('.kv-account-dock'));
for(const card of document.querySelectorAll('.entry')){const a=card.querySelector('.actions a');if(!a||!app.embedURL(a.href))continue;const button=document.createElement('button');button.type='button';button.className='kv-play';button.textContent='▶ Смотреть';button.onclick=()=>{const mark=card.querySelector('[data-watch]');if(!navigator.onLine){document.querySelector('#status').textContent='Для просмотра видео нужен интернет.';return;}if(!app.play(a.href,card.querySelector('h3').textContent,card.classList.contains('done')?null:()=>{if(!card.classList.contains('done'))mark.click()},button)){a.click()}};a.before(button);a.classList.add('kv-original');}
app.guard(document);app.theme();
})();

// Device-only flags. Never include these in KVProgress or its cloud export.
(()=>{
'use strict';
const controls=document.querySelector('#catalog .controls');
if(!controls)return;
const key='kernvik:local-video:v1';
const rows=new Map();
const bar=document.createElement('div');
bar.className='kv-local-bar';
controls.after(bar);
function button(host,label){
 const b=document.createElement('button');
 b.type='button'; b.textContent=label;host.append(b);return b;
}
const filter=button(bar,'Скачанные');
const pick=button(bar,'Выбрать файлы по имени');
const input=document.createElement('input');
input.type='file';input.multiple=true;input.hidden=true;
const note=document.createElement('small');
note.setAttribute('role','status');
note.textContent='Отметки хранятся в этом браузере. Автопривязка доступна во вкладке «Офлайн».';
bar.append(input,note);
const files=new Map(), queue=new Set();let saved=new Set();
try{saved=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
function paint(){
 let n=0;
 for(const [id,{card,b}] of rows){
  const on=saved.has(id);
  if(on)n++;if(!on)files.delete(id);
  card.toggleAttribute('data-local-copy',on);
  b.textContent=on?'✓ Скачано':'Отметить скачанным';
  b.title=files.get(id)?.streamURL?'Смотреть с планшета':on?'Снять отметку без удаления файла':'Отметить локальную копию';
  b.setAttribute('aria-pressed',String(on));
 }
 refreshOffline();filter.textContent='Скачанные · '+n;
 filter.setAttribute('aria-pressed',String(!!window.kvDownloadedOnly));
 document.querySelector('#q').dispatchEvent(new Event('input'));
}
function commit(message){
 try{localStorage.setItem(key,JSON.stringify([...saved]));note.textContent=message}
 catch{note.textContent='Хранилище недоступно. Отметки действуют до перезагрузки.'}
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
  if(files.get(id)?.streamURL){openVideo(id);return}
  const remove=saved.delete(id);
  if(!remove)saved.add(id);
  commit(remove?'Отметка снята. Файл остался на устройстве.':'Отмечено в этом браузере. Нажми «Скачано», чтобы снять отметку.');
 };
}
filter.onclick=()=>{window.kvDownloadedOnly=!window.kvDownloadedOnly;paint()};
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
const platform=select(bar,'Источник',[['','Все площадки'],['rt','RUTUBE'],['yt','YouTube'],['vk','Есть VK Видео'],['other','Другие'],['fresh','Новые 40']],'');
bar.prepend(platform);
const mirrors=new Map();
for(const card of document.querySelectorAll('.entry')){
 const host=new URL(card.querySelector('.actions a').href).hostname;
 const type=host==='rutube.ru'?'rt':host.includes('youtube')?'yt':'other';
 const tag=el('span',card.querySelector('.meta'),type==='rt'?'RUTUBE · ↓ Termux':type==='yt'?'YouTube · возможен запрос входа':host+' · внешняя ссылка');
 tag.className='kv-provider '+type;
 const types=[type];
 if(card.dataset.mirror)types.push('rt');
 if(card.dataset.vk)types.push('vk');
 if(card.dataset.id.startsWith('rt-'))types.push('fresh');
 card.dataset.sources=types.join(' ');
}
platform.onchange=()=>{
 for(const card of document.querySelectorAll('.entry'))card.toggleAttribute('data-excluded',!!platform.value&&!card.dataset.sources.split(' ').includes(platform.value));
 paint();
};
const quality=select(bar,'Качество загрузки',[360,480,720,1080].map(h=>[h,'До '+h+'p']),'720');
const send=button(bar,''),clear=button(bar,'Сбросить выбор');
const fallback=el('input',bar);fallback.readOnly=true;fallback.hidden=true;
fallback.setAttribute('aria-label','Ссылка для Termux');fallback.onclick=()=>fallback.select();
bar.append(note);
function updateQueue(){
 send.textContent='В Termux · '+queue.size;send.disabled=!queue.size;clear.hidden=!queue.size;
 fallback.hidden=true;
 for(const [id,r] of rows){
  r.add.setAttribute('aria-pressed',String(queue.has(id)));
  r.add.textContent=queue.has(id)?'✓ В очереди':'+ В очередь';
 }
}
clear.onclick=()=>{queue.clear();updateQueue()};
quality.onchange=updateQueue;
async function share(ids){
 ids=ids.map(id=>rows.get(id)?.card.dataset.mirror||id);
 const url='https://elianprotocol.github.io/kernvik-academy-web/#kv1='+quality.value+'.'+ids.join('.');
 fallback.value=url;fallback.hidden=false;
 note.textContent='Выбери Termux. Если его нет в списке, скопируй ссылку и вставь в ~/bin/termux-url-opener.';
 try{
  if(parent.navigator.share)await parent.navigator.share({url});
  else {await parent.navigator.clipboard.writeText(url);note.textContent='Ссылка скопирована. Запусти ~/bin/termux-url-opener и вставь её.'}
 }catch{fallback.scrollIntoView({block:'center'});fallback.select()}
}
send.onclick=()=>share([...queue]);
const tab=button(document.querySelector('.tabs'),'Офлайн');
tab.className='tab';tab.setAttribute('role','tab');tab.setAttribute('aria-selected','false');
const offline=el('div',document.querySelector('#catalog').parentElement);
offline.className='kv-offline';offline.hidden=true;
const offlinePick=button(offline,'Выбрать файлы по имени');
el('p',offline,'Без Termux можно открыть файлы вручную. Termux показывает видео из Download/KERNVIK. Без совпадения с каталогом они появятся ниже отдельным списком.');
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
function openVideo(id){
 const file=files.get(id)||extraFiles.get(id),card=rows.get(id)?.card;
 if(!file)return choose(id);
 const dialog=el('dialog',doc.body);dialog.id='kv-file-player';dialog.className='kv-player-dialog';
 const head=el('header',dialog);el('h2',head,card?.querySelector('h3').textContent||file.title);
 button(head,'Закрыть').onclick=()=>dialog.close();
 const v=el('video',dialog);v.controls=true;v.playsInline=true;
 v.style.cssText='display:block;width:100%;max-height:62dvh;background:black';
 const footer=el('footer',dialog),actions=el('div',footer);actions.className='kv-player-actions';
 const speed=select(actions,'Скорость',[0.5,0.75,1,1.25,1.5,1.75,2].map(x=>[x,x+'×']),'1');
 speed.onchange=()=>v.playbackRate=Number(speed.value);
 const mark=button(actions,(card?card.classList.contains('done'):isDone(id))?'Вернуть в список':'✓ Просмотрено');
 mark.onclick=()=>{
  if(card)card.querySelector('[data-watch]').click();
  else try{localStorage.setItem('kv-local-seen:'+id,isDone(id)?'0':'1')}catch{message.textContent='Не удалось сохранить отметку.';return}
  dialog.close();
 };
 const message=el('p',footer);
 let ready=false,last=0;
 function save(){
  if(!ready)return;
  try{localStorage.setItem(position(id),String(v.ended?0:v.currentTime))}catch{message.textContent='Не удалось сохранить позицию.'}
 }
 v.onloadedmetadata=()=>{const t=resume(id);if(t&&t<v.duration)v.currentTime=t;ready=true};
 v.ontimeupdate=()=>{if(Date.now()-last>4000){save();last=Date.now()}};
 v.onpause=v.onended=save;
 v.onerror=()=>message.textContent='Не удалось открыть файл. Выбери его заново или проверь формат в системном плеере.';
 parent.addEventListener('pagehide',save);
 if(file.streamURL)v.crossOrigin="anonymous";
 const url=file.streamURL||URL.createObjectURL(file);
 dialog.onclose=()=>{
  save();ready=false;parent.removeEventListener('pagehide',save);
  v.pause();v.removeAttribute('src');v.load();if(!file.streamURL)URL.revokeObjectURL(url);dialog.remove();refreshOffline();
 };
 dialog.showModal();v.src=url;v.play().catch(()=>{});
}
function refreshOffline(){
 list.replaceChildren();let n=0;
 for(const [id,{card}] of rows){
  if(!saved.has(id))continue;
  n++;
  const row=el('article',list);el('h3',row,card.querySelector('h3').textContent);
  const t=Math.floor(resume(id));
  el('small',row,(card.classList.contains('done')?'Просмотрено':'Скачано')+(t?' · '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0'):''));
  const meta=fileInfo(files.get(id));
  if(meta)el('small',row,' · '+meta);
  const actions=el('div',row);
  button(actions,files.has(id)?(t?'▶ Продолжить':'▶ Смотреть'):'Открыть файл').onclick=()=>openVideo(id);
  if(files.has(id)&&!files.get(id)?.streamURL)button(actions,'Заменить файл').onclick=()=>choose(id);
  if(!files.get(id)?.streamURL)button(actions,'Снять отметку').onclick=()=>{saved.delete(id);commit('Файл остался на устройстве.')};
 }
 if(extraFiles.size)el('h3',list,'Другие видео на планшете');
 for(const [id,file] of extraFiles){
  const row=el('article',list);
  el('h3',row,file.title);
  const t=Math.floor(resume(id));
  el('small',row,(isDone(id)?'Просмотрено':'Скачано')+' · '+fileInfo(file)+(t?' · '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0'):''));
  button(el('div',row),t?'▶ Продолжить':'▶ Смотреть').onclick=()=>openVideo(id);
  n++;
 }
 tab.textContent='Офлайн · '+n;
 if(!n)el('p',list,'Здесь появятся скачанные видео.');
}
let target=null;
function choose(id){target=id;input.multiple=!id;input.click()}
pick.onclick=offlinePick.onclick=()=>choose(null);
input.onchange=()=>{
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
 button(box,r.card.dataset.mirror?'↓ Через RUTUBE':'↓ Скачать').onclick=()=>share([id]);
 r.add=button(box,'');
 r.add.onclick=()=>{if(!queue.delete(id))queue.add(id);updateQueue()};
 button(box,'Привязать файл').onclick=()=>choose(id);
}
const localBase='http://127.0.0.1:38671';
const authKey='kv-tablet-key-v1',autoKey='kv-tablet-files-v1';
let token='',autoIds=new Set(),busy=false;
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
 extraFiles.clear();
 for(const [id,f] of files)if(f.streamURL)files.delete(id);
}
async function scanFolder(candidate=token,linking=false){
 if(!candidate||busy)return;
 busy=true;pair.disabled=retry.disabled=unlink.disabled=true;
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),linking?60000:5000);
 try{
  const response=await parent.fetch(localBase+'/videos',{
   headers:{Authorization:'Bearer '+candidate},signal:controller.signal,
   credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'
  });
  if(!response.ok)throw Error(String(response.status));
  const result=await response.json();
  if(!result||Array.isArray(result)||typeof result!=='object')throw Error();
  const next=new Set(), extras=new Map();
  let changed=false;
  const normalize=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/g,' ').replace(/\btelegram\b/g,'телеграм').replace(/ разбор /g,' ').trim().split(' ').map(w=>w.length>3?w.replace(/(ий|ия|ей|ы|и)$/,''):w).join(' ');
  const names=new Map();
  for(const [id,{card}] of rows){
   const label=normalize(card.querySelector('h3').textContent);
   names.set(label,names.has(label)?null:id);
  }
  for(const [raw,ticket] of Object.entries(result)){
   if(!/^(?:file-[a-f0-9]{64}|[\w-]{11}|[a-f0-9]{32})$/i.test(raw)||!/^[\w-]{32}$/.test(ticket))continue;
   const [name,size]=result._metadata?.[raw]||[];
   const title=name?.replace(/\.[^.]+$/,'').replace(/\s*\[[\w-]+\]$/,'').replace(/\s+\d{3,4}p$/i,'').trim();
   const streamURL=localBase+'/play/'+ticket;
   const entry={streamURL,name,size,title:title||name};
   let id=mirrors.get(raw)||raw;
   if(!rows.has(id)){
    if(!name)continue;
    const label=normalize(title||name);
    const match=raw.startsWith('file-')&&label.length>=10&&names.get(label);
    if(!match||result[match]||next.has(match)){
     extras.set(raw,entry);continue;
    }
    id=match;
   }
   if(!saved.has(id)||files.get(id)?.streamURL!==streamURL||files.get(id)?.size!==size)changed=true;
   files.set(id,entry);saved.add(id);next.add(id);
   if(queue.delete(id))changed=true;
  }
  if(extraFiles.size!==extras.size||[...extras].some(([i,e])=>extraFiles.get(i)?.streamURL!==e.streamURL||extraFiles.get(i)?.size!==e.size))changed=true;
  extraFiles=extras;
  for(const id of autoIds)if(!next.has(id)&&(!files.has(id)||files.get(id).streamURL)){
   saved.delete(id);files.delete(id);changed=true;
  }
  autoIds=next;token=candidate;
  state.textContent='Termux подключён · найдено роликов: '+(next.size+extras.size)+(result._metadata?'':' · обнови Termux для файлов без ID');
  if(linking){code.value='';panel.open=false}
  controlsState();
  if(changed){updateQueue();paint()}
  try{
   localStorage.setItem(authKey,token);
   localStorage.setItem(autoKey,JSON.stringify([...next]));
   localStorage.setItem(key,JSON.stringify([...saved]));
  }catch{state.textContent+=' · только на время сеанса'}
 }catch(error){
  if(!linking){clearStreams();refreshOffline()}
  state.textContent=error.message==='403'?'Проверь ключ Termux.':'Нет связи с Termux. Запусти ~/bin/termux-url-opener --pair и разреши доступ к локальной сети. Можно выбрать файлы вручную.';
 }finally{
  clearTimeout(timeout);busy=false;pair.disabled=retry.disabled=unlink.disabled=false;
 }
}
pair.onclick=()=>{
 const value=code.value.trim();
 if(!/^[a-zA-Z0-9_-]{24}$/.test(value)){state.textContent='Скопируй все 24 символа ключа.';return}
 scanFolder(value,true);
};
unlink.onclick=()=>{
 token='';clearStreams();autoIds.clear();code.value='';
 try{localStorage.removeItem(authKey);localStorage.removeItem(autoKey)}catch{}
 state.textContent='Автоподключение выключено. Отметки сохранены.';
 controlsState();paint();
};
retry.onclick=()=>scanFolder();
function checkActive(){
 if(!document.hidden&&parent.location.hash==='#watchlist')scanFolder()
}
parent.addEventListener('focus',checkActive);
parent.addEventListener('hashchange',checkActive);
document.addEventListener('visibilitychange',checkActive);
setInterval(checkActive,15000);
scanFolder();

updateQueue();paint();
})();
