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
 for(const [id,{card,b}] of rows){
  const on=saved.has(id);
  if(!on)files.delete(id);else queue.delete(id);
  card.toggleAttribute('data-local-copy',on);
  b.textContent=on?'✓ Скачано':'Отметить скачанным';
  b.title=files.get(id)?.streamURL?'Смотреть с планшета':on?'Снять отметку без удаления файла':'Отметить локальную копию';
  b.setAttribute('aria-pressed',String(on));
 }
 updateQueue();refreshOffline();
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
filter.onclick=()=>setOffline(true);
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
function openVideo(id,upcoming=[]){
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
 const markKey='kv-timestamps:'+id;
 let marks=[];
 try{marks=JSON.parse(localStorage.getItem(markKey)||'[]')}catch{}
 const notes=el('details',footer),summary=el('summary',notes);
 const field=el('input',notes);field.placeholder='Заметка к моменту';field.maxLength=180;field.autocomplete='off';
 const add=button(notes,'Добавить закладку'),items=el('div',notes);
 function paintMarks(){
  summary.textContent='Закладки · '+marks.length;
  items.replaceChildren();
  marks.forEach(([t,text],i)=>{
   const line=el('p',items);
   button(line,clock(t)+' · '+text).onclick=()=>{v.currentTime=t};
   button(line,'Удалить').onclick=()=>{marks.splice(i,1);commitMarks()};
  });
 }
 function commitMarks(){
  try{localStorage.setItem(markKey,JSON.stringify(marks))}catch{message.textContent='Закладки не сохранены.'}
  paintMarks();
 }
 add.onclick=()=>{
  if(!ready)return;
  marks.push([Math.floor(v.currentTime),field.value.trim()||'Вернуться сюда']);
  field.value='';marks.sort((a,b)=>a[0]-b[0]);commitMarks();
 };
 paintMarks();
 let advance=false;
 if(upcoming.length)button(actions,'Дальше · '+upcoming.length).onclick=()=>{advance=true;dialog.close()};
 let ready=false,last=0;
 function save(){
  if(!ready)return;
  try{localStorage.setItem(position(id),String(v.ended?0:v.currentTime))}catch{message.textContent='Не удалось сохранить позицию.'}
 }
 v.onloadedmetadata=()=>{try{if(Number.isFinite(v.duration))localStorage.setItem('kv-duration:'+id+':'+file.size,String(v.duration))}catch{}const t=resume(id);if(t&&t<v.duration)v.currentTime=t;ready=true};
 v.ontimeupdate=()=>{if(Date.now()-last>4000){save();last=Date.now()}};
 v.onpause=save;
 v.onended=()=>{save();try{localStorage.setItem('kv-complete:'+id,'1')}catch{}
  if(upcoming.length){advance=true;dialog.close()}
 };

 v.onerror=()=>message.textContent='Не удалось открыть файл. Выбери его заново или проверь формат в системном плеере.';
 parent.addEventListener('pagehide',save);
 if(file.streamURL)v.crossOrigin="anonymous";
 const url=file.streamURL||URL.createObjectURL(file);
 dialog.onclose=()=>{
  save();ready=false;parent.removeEventListener('pagehide',save);
  v.pause();v.removeAttribute('src');v.load();if(!file.streamURL)URL.revokeObjectURL(url);dialog.remove();refreshOffline();
  if(advance&&(files.has(upcoming[0])||extraFiles.has(upcoming[0])))openVideo(upcoming[0],upcoming.slice(1));
 };
 dialog.showModal();v.src=url;v.play().catch(()=>{});
}
let disk=null,report=null;
const dashboard=document.createElement('section');
list.before(dashboard);dashboard.className='kv-storage';
const stats=el('div',dashboard);stats.className='kv-totals';
const warning=el('p',dashboard);warning.setAttribute('role','status');
const log=el('details',dashboard),caption=el('summary',log),errors=el('div',log);
const playlist=el('div',dashboard);playlist.className='kv-tools';
const lengthChoice=select(playlist,'Подборка по времени',[['15','15 мин'],['30','30 мин'],['60','60 мин'],['any','Случайный ролик']],'30');
const suggest=button(playlist,'Подобрать'),playSet=button(playlist,'Смотреть подряд');
const description=el('p',dashboard);let pool=[],chosen=[];
playSet.hidden=true;
suggest.onclick=()=>{
 const remaining=x=>Math.max(0,x.seconds-x.t);
 const fresh=pool.filter(x=>!x.done&&!finished(x.id));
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
const subset=select(tools,'Показать',[['all','Все файлы'],['resume','Продолжить просмотр'],['done','Просмотренные'],['copies','Возможные дубликаты']],'all');
const order=select(tools,'Сортировка',[['date','Сначала новые'],['size','Сначала большие'],['duration','Сначала длинные'],['name','По названию']],'date');
const flip=button(tools,'↓');flip.title='Изменить порядок';flip.setAttribute('aria-label',flip.title);
let direction=1;
flip.onclick=()=>{direction*=-1;flip.textContent=direction===1?'↓':'↑';refreshOffline()};
order.onchange=subset.onchange=refreshOffline;
function volume(n){return n>=1073741824?(n/1073741824).toFixed(1)+' ГиБ':(n/1048576).toFixed(1)+' МиБ'}
function clock(n){n=Math.floor(n);return Math.floor(n/3600)+':'+String(Math.floor(n/60)%60).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function metric(label,value){
 const box=el('div',stats);el('small',box,label);el('strong',box,value)
}
function finished(id){try{return localStorage.getItem('kv-complete:'+id)==='1'}catch{return false}}
function duration(id,file){
 if(file?.seconds>0)return file.seconds;
 try{return Number(localStorage.getItem('kv-duration:'+id+':'+file?.size))||0}catch{return 0}
}
function displayReport(){
 log.hidden=!report?.items?.length;errors.replaceChildren();
 if(log.hidden)return;
 const failed=report.items.filter(x=>x[1]==='failed');
 const count=s=>report.items.filter(x=>x[1]===s).length;
 caption.textContent='Последняя очередь · '+report.items.length+'/'+report.count+' · ошибок '+failed.length;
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
  const res=await parent.fetch(localBase+'/remove/'+x.file.remove,{method:'DELETE',headers:{Authorization:'Bearer '+token},credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8000)});
  info.textContent=res.ok?'Файл удалён.':'Не удалось удалить файл. Проверь папку и права Termux.';
 }catch{info.textContent='Нет подтверждения удаления. Проверь папку.'}
 finally{busy=false;await scanFolder()}
}
function refreshOffline(){
 const entries=[];
 for(const id of new Set([...saved,...extraFiles.keys()])){
  const card=rows.get(id)?.card,file=files.get(id)||extraFiles.get(id);
  if(!card&&!file)continue;
  const done=card?card.classList.contains('done'):isDone(id);
  const title=card?.querySelector('h3').textContent||file?.title;
  const seconds=duration(id,file);
  entries.push({id,file,title,done,seconds,t:resume(id),date:file?.modified||file?.lastModified||0,size:file?.size||0,
   mediaId:file?.name?.match(/\[([a-f0-9]{32}|[\w-]{11})\]\.[^.]+$/i)?.[1]});
 }
 const local=entries.filter(x=>x.file);
 pool=local;
 const known=local.filter(x=>x.seconds>0);
 const total=known.reduce((n,x)=>n+x.seconds,0);
 const watched=known.reduce((n,x)=>n+(x.done||finished(x.id)?x.seconds:Math.min(x.t,x.seconds)),0);
 stats.replaceChildren();
 metric('Файлов',local.length);metric('Объём',volume(local.reduce((n,x)=>n+x.size,0)));
 metric('Свободно',disk?volume(disk.free):'—');
 metric('Длительность',known.length?clock(total):'—');
 metric('Просмотрено ≈',known.length?clock(watched):'—');
 metric('Осталось ≈',known.length?clock(total-watched):'—');
 const low=disk&&disk.free<disk.warn;
 warning.classList.toggle('kv-low',!!low);
 warning.textContent=(low?'Мало места! Осталось меньше 10 ГиБ. ':'')+
 (known.length<local.length?'Длительность известна для '+known.length+' из '+local.length+'. ':'')+
 (disk?'Оценка по позиции и отметкам. Дата по изменению файла.':'Для полной статистики подключи обновлённый Termux.');
 displayReport();
 const candidates=local.filter(x=>local.some(y=>x!==y&&((x.mediaId&&x.mediaId===y.mediaId)||(x.file.sample&&x.file.sample===y.file.sample)||(x.title===y.title&&x.size===y.size))));
 const shown=entries.filter(x=>subset.value==='resume'?x.t>0&&!x.done:subset.value==='done'?x.done:subset.value==='copies'?candidates.includes(x):true);
 shown.sort((a,b)=>direction*(order.value==='name'?a.title.localeCompare(b.title,'ru'):order.value==='duration'?b.seconds-a.seconds:b[order.value]-a[order.value]));
 list.replaceChildren();
 if(subset.value==='copies')el('p',list,'Сравни имена и размеры. Совпадает ID, часть содержимого или название и размер. Это могут быть разные версии.');
 for(const x of shown){
  const {id,file,title,done,seconds,t,date}=x;
  const row=el('article',list);el('h3',row,title);
  el('small',row,[done?'Просмотрено':file?'Скачано':'Нет доступа к файлу',fileInfo(file),seconds?clock(seconds):'',date?new Date(date).toLocaleDateString('ru'):''].filter(Boolean).join(' · '));
  if(t>0&&!done)el('p',row,'Продолжить с '+clock(t));
  if(file?.name){const detail=el('details',row);el('summary',detail,'Имя файла');el('small',detail,file.name)}
  const actions=el('div',row);
  button(actions,file?(t&&!done?'▶ Продолжить':'▶ Смотреть'):'Открыть файл').onclick=()=>openVideo(id);
  if(file?.remove&&(done||subset.value==='copies')){
   const del=button(actions,'Удалить файл');del.className='kv-remove';del.onclick=()=>removeFile(x);
  }
  if(file&&!file.streamURL)button(actions,'Заменить файл').onclick=()=>choose(id);
  if(!file?.streamURL)button(actions,'Снять отметку').onclick=()=>{saved.delete(id);commit('Файл остался на устройстве.')};
 }
 filter.textContent='Скачанные · '+entries.length;tab.textContent='Офлайн · '+entries.length;
 if(!shown.length)el('p',list,'В этой подборке пока нет видео.');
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
 disk=report=null;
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
  const stamp=()=>JSON.stringify([disk?volume(disk.free):null,report]);
  const prev=stamp();
  disk=result._disk||null;report=result._report||null;
  let changed=prev!==stamp();
  const normalize=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/g,' ').replace(/\btelegram\b/g,'телеграм').replace(/ разбор /g,' ').trim().split(' ').map(w=>w.length>3?w.replace(/(ий|ия|ей|ы|и)$/,''):w).join(' ');
  const names=new Map();
  for(const [id,{card}] of rows){
   const label=normalize(card.querySelector('h3').textContent);
   names.set(label,names.has(label)?null:id);
  }
  for(const [raw,ticket] of Object.entries(result)){
   if(!/^(?:file-[a-f0-9]{64}|[\w-]{11}|[a-f0-9]{32})$/i.test(raw)||!/^[\w-]{32}$/.test(ticket))continue;
   const [name,size,seconds,modified,remove,sample]=result._metadata?.[raw]||[];
   const title=name?.replace(/\.[^.]+$/,'').replace(/\s*\[[\w-]+\]$/,'').replace(/\s+\d{3,4}p$/i,'').trim();
   const streamURL=localBase+'/play/'+ticket;
   const entry={streamURL,name,size,seconds,modified,remove,sample,title:title||name};
   let id=mirrors.get(raw)||raw;
   if(next.has(id)){extras.set('copy-'+raw,entry);continue}
   if(!rows.has(id)){
    if(!name)continue;
    const label=normalize(title||name);
    const match=raw.startsWith('file-')&&label.length>=10&&names.get(label);
    if(!match||result[match]||next.has(match)){
     extras.set(raw,entry);continue;
    }
    id=match;
   }
   if(!saved.has(id)||files.get(id)?.streamURL!==streamURL||files.get(id)?.size!==size||files.get(id)?.seconds!==seconds||files.get(id)?.remove!==remove)changed=true;
   files.set(id,entry);saved.add(id);next.add(id);
   if(queue.delete(id))changed=true;
  }
  if(extraFiles.size!==extras.size||[...extras].some(([i,e])=>extraFiles.get(i)?.streamURL!==e.streamURL||extraFiles.get(i)?.size!==e.size||extraFiles.get(i)?.seconds!==e.seconds||extraFiles.get(i)?.remove!==e.remove))changed=true;
  extraFiles=extras;
  for(const id of autoIds)if(!next.has(id)&&(!files.has(id)||files.get(id).streamURL)){
   saved.delete(id);files.delete(id);changed=true;
  }
  autoIds=next;token=candidate;
  state.textContent='Termux подключён · найдено роликов: '+(next.size+extras.size)+(disk?'':' · обнови загрузчик Termux для статистики');
  if(linking){code.value='';panel.open=false}
  controlsState();
  if(changed){paint()}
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
