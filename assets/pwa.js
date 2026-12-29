(()=>{'use strict';
if(!('serviceWorker' in navigator)||!/^https?:$/.test(location.protocol))return;
// Retire only the former public academy on this GitHub Pages origin.
// Never clear progress, account data, encrypted offline content or other apps.
if(location.origin==='https://elianprotocol.github.io' && location.pathname.startsWith('/kernvik-academy-web/')){
 const root=new URL('/kernvik-academy/',location.origin);
 const isLegacy=name=>/^kernvik-academy-[a-f0-9]{16}$/.test(name);
 const cleanup=async()=>{
  const results=await Promise.allSettled([
   (async()=>{const registrations=await navigator.serviceWorker.getRegistrations();
    for(const reg of registrations)if(reg.scope===root.href)await reg.unregister();
    return !(await navigator.serviceWorker.getRegistrations()).some(r=>r.scope===root.href)})(),
   (async()=>{const names=await caches.keys();await Promise.all(names.filter(isLegacy).map(n=>caches.delete(n)));
    return !(await caches.keys()).some(isLegacy)})()
  ]);
  return results.every(r=>r.status==='fulfilled'&&r.value===true);
 };
 const retired=cleanup();
 window.addEventListener('pageshow',e=>{if(e.persisted)cleanup()});
 if(new URLSearchParams(location.search).has('check-legacy')){
  const report=document.createElement('dialog');
  report.style.cssText='max-width:min(94vw,480px);padding:22px;border-radius:16px;background:#111a27;color:#e3edf6;border:1px solid #36515d;font:15px/1.6 system-ui';
  const heading=document.createElement('strong');heading.textContent='Старая академия · проверка доступа';
  const log=document.createElement('div');log.setAttribute('role','status');log.textContent='Проверяем старый адрес…';
  const close=document.createElement('button');close.textContent='Вернуться в академию';close.onclick=()=>report.close();
  close.style.cssText='padding:12px;background:#65d5bb;color:#10252c;border:0;border-radius:8px;margin-top:12px;cursor:pointer';
  report.append(heading,log,close);
  report.onclose=()=>{history.replaceState(null,'',location.pathname+location.hash);report.remove()};
  const check=async path=>{
   const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),10000);
   try{
    const url=new URL(path,root);url.searchParams.set('check',String(Date.now()));
    const response=await fetch(url,{credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:ctrl.signal});
    if(response.body)response.body.cancel().catch(()=>{});
    return response.status;
   }catch{return 'нет ответа'}finally{clearTimeout(timer)}
  };
  const display=()=>{if(!report.isConnected){document.body.append(report);report.showModal()}};
  display();
  const observer=new MutationObserver(display);observer.observe(document.documentElement,{childList:true});
  report.addEventListener('close',()=>observer.disconnect());
  Promise.all([retired,...['','index.html','watchlist.html','assets/academy-data.js','sw.js'].map(check)]).then(([ok,...codes])=>{
   const lines=[ok?'Старый офлайн-кэш и регистрация отсутствуют.':'Очистка не подтверждена.',...codes.map((v,i)=>['Главная','Страница курса','Видеотека','Данные уроков','Офлайн-обработчик'][i]+' — '+v)];
   for(const [i,line] of lines.entries()){if(i===0)log.replaceChildren();const row=document.createElement('div');row.textContent=line;log.append(row)}
  });
 }
}
const status=document.createElement('div');status.className='kv-status';status.setAttribute('role','status');status.hidden=true;const label=document.createElement('span');const button=document.createElement('button');button.textContent='Обновить';button.hidden=true;status.append(label,button);document.body.append(status);
let reg,timer,checking,lastCheck=0,changed=false,activating=false,requestedActivation=false;
const initial=navigator.serviceWorker.controller;
const watched=new WeakSet();
function show(message,update=false,timeout=0){
 clearTimeout(timer);
 status.dataset.mode=(!navigator.onLine&&!update&&message==='Без сети · сохранённая версия')?'offline':'info';label.textContent=message;
 button.hidden=!update;
 status.hidden=false;
 if(timeout)timer=setTimeout(()=>{if(!changed&&!reg?.waiting)status.hidden=true},timeout);
}
function state(){
 if(changed||reg?.waiting&&navigator.serviceWorker.controller)return show('Доступна новая версия',true);
 if(!navigator.onLine)return show('Без сети · сохранённая версия');
 status.hidden=true;
}
function watch(){
 const worker=reg?.installing;
 if(worker&&!watched.has(worker)){
  watched.add(worker);
  worker.addEventListener('statechange',()=>{
   if(worker.state==='redundant'&&!navigator.serviceWorker.controller)
    show('Офлайн пока недоступен',false,6000);
   else state();
  });
 }
 state();
}
function check(force=false){
 if(!reg||document.hidden)return;
 watch();
 if(!navigator.onLine||checking||reg.installing||reg.waiting||changed)return;
 if(!force&&Date.now()-lastCheck<30000)return;
 lastCheck=Date.now();
 checking=reg.update().then(watch).catch(()=>{lastCheck=0}).finally(()=>{checking=null});
}
button.addEventListener('click',()=>{
 if(reg?.waiting&&!changed){
  if(activating||!confirm('Обновление перезагрузит академию. Сохрани текущий ответ и черновики. Продолжить?'))return;
  activating=true;requestedActivation=true;button.disabled=true;
  const done=()=>{activating=false;button.disabled=false};
  const channel=new MessageChannel(),timeout=setTimeout(()=>{
   channel.port1.close();done();requestedActivation=false;
   show('Не удалось обновить. Повтори попытку.',true);
  },10000);
  channel.port1.onmessage=e=>{
   clearTimeout(timeout);channel.port1.close();done();
   if(e.data?.reason==='other-tabs'){requestedActivation=false;show('Закрой другие вкладки академии и нажми «Обновить».',true);}
  };
  reg.waiting.postMessage({type:'ACTIVATE'},[channel.port2]);
  return;
 }
 if(changed&&confirm('Обновление перезагрузит академию. Сохрани текущий ответ и черновики. Продолжить?'))location.reload();
});
// Keep the current lesson and any unsaved input open until the user reloads.
let previous=initial;
navigator.serviceWorker.addEventListener('controllerchange',()=>{
 const next=navigator.serviceWorker.controller;
 if(previous&&next&&previous!==next){
  changed=true;
  // The user explicitly requested activation in this tab; reload now so its
  // runtime and lazy-loaded assets are from the same complete release.
  if(requestedActivation){location.reload();return;}
 }
 previous=next;
 state();
});
window.addEventListener('online',()=>check(true));
window.addEventListener('offline',state);
window.addEventListener('pageshow',()=>check());
window.addEventListener('focus',()=>check());
document.addEventListener('visibilitychange',()=>check());
navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>{
 reg=r;
 r.addEventListener('updatefound',watch);
 watch();
 check(true);
}).catch(()=>show('Офлайн пока недоступен',false,6000));
})();
