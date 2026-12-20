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
const pick=button(bar,'Выбрать файлы');
const input=document.createElement('input');
input.type='file';input.multiple=true;input.accept='video/*,.mkv,.webm,.mp4';input.hidden=true;
const note=document.createElement('small');
note.setAttribute('role','status');
note.textContent='Отметки хранятся в этом браузере. После удаления файла сними отметку вручную.';
bar.append(input,note);
let saved=new Set();
try{saved=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
function paint(){
 let n=0;
 for(const [id,{card,b}] of rows){
  const on=saved.has(id);
  if(on)n++;
  card.toggleAttribute('data-local-copy',on);
  b.textContent=on?'✓ Скачано':'Отметить скачанным';
  b.title=on?'Снять отметку без удаления файла':'Отметить локальную копию';
  b.setAttribute('aria-pressed',String(on));
 }
 filter.textContent='Скачанные · '+n;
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
  const remove=saved.delete(id);
  if(!remove)saved.add(id);
  commit(remove?'Отметка снята. Файл остался на устройстве.':'Отмечено в этом браузере. Нажми «Скачано», чтобы снять отметку.');
 };
}
filter.onclick=()=>{window.kvDownloadedOnly=!window.kvDownloadedOnly;paint()};
pick.onclick=()=>input.click();
input.onchange=()=>{
 let n=0;
 for(const f of input.files){
  const id=f.name.match(/\[([\w-]+)\]\.(?:mp4|webm|mkv|mov|m4v)$/i)?.[1];
  if(f.size&&rows.has(id)){saved.add(id);n++}
 }
 commit('Распознано файлов '+n+' из '+input.files.length+'. Видео без ID отметь вручную.');input.value='';
};
paint();
})();
