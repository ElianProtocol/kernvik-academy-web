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
