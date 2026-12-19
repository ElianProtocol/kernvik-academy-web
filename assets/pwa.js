(()=>{'use strict';
if(!('serviceWorker' in navigator)||!/^https?:$/.test(location.protocol))return;
const status=document.createElement('div');status.className='kv-status';status.setAttribute('role','status');status.hidden=true;const label=document.createElement('span');const button=document.createElement('button');button.textContent='Обновить';button.hidden=true;status.append(label,button);document.body.append(status);
let reg,hasUpdate=false,refresh=false,timer;
function show(message,update=false,timeout=0){clearTimeout(timer);label.textContent=message;button.hidden=!update;status.hidden=false;if(timeout)timer=setTimeout(()=>{if(!hasUpdate&&navigator.onLine)status.hidden=true},timeout)}
function state(){if(hasUpdate){show('Доступна новая версия',true);return}if(!navigator.onLine)show('Без сети · сохранённая версия');else if(navigator.serviceWorker.controller)show('Офлайн готов',false,4000);else show('Подготовка офлайн-режима…')}
function offer(){hasUpdate=true;state()}
button.addEventListener('click',()=>{if(!reg?.waiting)return;refresh=true;button.disabled=true;label.textContent='Обновление…';reg.waiting.postMessage({type:'ACTIVATE'});});
navigator.serviceWorker.addEventListener('controllerchange',()=>{if(refresh){location.reload();return}hasUpdate=false;state()});
window.addEventListener('online',()=>{state();reg?.update().catch(()=>{})});window.addEventListener('offline',state);window.addEventListener('pageshow',()=>reg?.update().catch(()=>{}));
navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>{reg=r;state();if(r.waiting&&navigator.serviceWorker.controller)offer();r.addEventListener('updatefound',()=>{const worker=r.installing;if(worker)worker.addEventListener('statechange',()=>{if(worker.state==='installed'){if(navigator.serviceWorker.controller)offer();else state()}if(worker.state==='redundant'&&!navigator.serviceWorker.controller)show('Офлайн пока недоступен',false,6000)})});r.update().catch(()=>{});}).catch(()=>show('Офлайн пока недоступен',false,6000));
})();
