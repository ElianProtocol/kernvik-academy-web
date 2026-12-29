(()=>{'use strict';
const URL='https://acfqucatvygbniepmukd.supabase.co', API='sb_publishable_-uYIaO8ISbptPHubWyJ9xg_bQCZNDFY';
const SESSION='kv-cloud-session-v1', PREFIX='kv-cloud-v1:', A=window.KVProgress, {equal,merge}=window.KVSyncCore;
if(!A)return;
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
const store=(k,v)=>{localStorage.setItem(k,JSON.stringify(v))};
const metaKey=id=>PREFIX+id+':'+A.section, ownerKey=PREFIX+'owner:'+A.section;
const local=()=>A.get(), session=()=>read(SESSION), clone=x=>JSON.parse(JSON.stringify(x));
let deferred=false,localDeferred=false,lastCheck=-Infinity,wakeTimer,busy=false, conflict=null, debounce, message='Локальный режим', failed=false, pending=false;
const dock=document.createElement('div');dock.className='kv-account-dock';const btn=document.createElement('button');btn.className='kv-account-button';btn.type='button';btn.innerHTML='<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M7 19a5 5 0 0 1-1-9.9A7 7 0 0 1 19.5 10 4.55 4.55 0 0 1 19 19Z"/></svg>';dock.append(btn);(document.querySelector('.top-actions')||document.querySelector('header')).append(dock);
const dlg=document.createElement('dialog');dlg.className='kv-sync-dialog';dlg.innerHTML=`<button class="kv-sync-close" type="button" aria-label="Закрыть">✕</button><h2>Облачный прогресс</h2><p class="kv-state" role="status" aria-live="polite"></p><form class="kv-login"><p>Войди через email и пароль своего аккаунта KERNVIK. Регистрация здесь отключена.</p><label for="kv-email">Email</label><input id="kv-email" type="email" autocomplete="username" required><label for="kv-pass">Пароль</label><input id="kv-pass" type="password" autocomplete="current-password" required><button class="kv-primary" type="submit">Войти</button></form><div class="kv-session" hidden><p class="kv-email"></p><p>Изменения сохраняются на устройстве и синхронизируются при подключении к сети. Обновляется открытый раздел. Второй раздел синхронизируется при открытии.</p><button class="kv-primary kv-now" type="button">Синхронизировать</button><button class="kv-logout" type="button">Выйти</button><button class="kv-offline-open" type="button" hidden>Обновить офлайн-копию</button><div class="kv-offline-options" hidden><p>Обновление защищённой офлайн-копии</p><label for="kv-offline-pw">Пароль аккаунта</label><input id="kv-offline-pw" type="password" autocomplete="current-password"><button class="kv-offline-refresh" type="button">Обновить офлайн-копию</button></div></div><div class="kv-sync-alert" hidden><strong>Есть разные версии прогресса</strong><p class="kv-conflict-text"></p><p>Сначала скачай резервные копии при необходимости. Ни одна версия не заменится без твоего выбора.</p><button class="kv-backup" type="button">Скачать локальную копию</button><button class="kv-backup-cloud" type="button">Скачать облачную копию</button><button class="kv-cloud" type="button">Оставить облачную</button><button class="kv-local" type="button">Оставить локальную</button></div><p class="kv-sync-error" role="alert"></p><p>На общем компьютере не оставляй аккаунт открытым: локальный прогресс остаётся даже после выхода.</p>`;document.body.append(dlg);
const $=s=>dlg.querySelector(s), form=$('.kv-login'), pass=$('#kv-pass'), offlineOptions=$('.kv-offline-options'), offlineOpen=$('.kv-offline-open'), offlineField=offlineOptions.querySelector('#kv-offline-pw'), offlineRefresh=offlineOptions.querySelector('.kv-offline-refresh');
// Unmount credential fields unless explicitly needed. Browser autofill heuristics can mistake a search input for a username if a password input is hidden nearby.
form.remove();offlineOptions.remove();
function closeOffline(){offlineField.value='';offlineOptions.remove();offlineOptions.hidden=true;}
function updateCredentialFields(ss){if(!ss&&!protectedHost()&&dlg.open){if(!form.isConnected)dlg.insertBefore(form,$('.kv-session'));form.hidden=false;}else{pass.value='';form.remove();}offlineOpen.hidden=!ss||!protectedHost();if(!ss)closeOffline();}
function status(s,err=false){if(A.writable?.()===false){const r=A.recovery?.();if(r==='corrupt')s=conflict?'Структура локальной копии не распознана. Скачай оригинал перед восстановлением из облака.':'Повреждённая локальная копия сохранена. Автоматическая отправка остановлена.';else if(r==='unowned'||r==='unowned-corrupt')s='Подтверди владельца локальных данных. Синхронизация остановлена.';else if(r==='missing')s=conflict?'Локальная копия отсутствует. Выбери восстановление из облака.':'Локальная копия отсутствует. Автоматическая отправка остановлена.';else if(r==='stale')s='Локальный прогресс изменился в другой вкладке. Скачай черновик и обнови страницу.';else if(r==='owner')s='На устройстве данные другого аккаунта. Запись остановлена.';else s='Не удалось сохранить прогресс на устройстве. Проверь свободное место.';err=true}message=s;failed=err;if(err||conflict)btn.setAttribute('data-attention','');else btn.removeAttribute('data-attention');$('.kv-state').textContent=s;$('.kv-sync-error').textContent=err?s:'';const ss=session();$('.kv-session').hidden=!ss;updateCredentialFields(ss);$('.kv-email').textContent=ss?.user?.email||'';$('.kv-sync-alert').hidden=!conflict;$('.kv-backup-cloud').disabled=!conflict?.row;btn.setAttribute('aria-label',ss?'Синхронизация '+(A.section==='watchlist'?'видео':'обучения'):'Войти');btn.title=err||conflict?s:'Облачный прогресс';$('.kv-now').textContent=offlineReauth(ss)?'Проверить подключение':'Синхронизировать';$('.kv-now').disabled=busy;$('.kv-local').disabled=busy||conflict?.missing===true;$('.kv-cloud').disabled=busy;form.querySelector('button').disabled=busy;}
function show(){if(protectedHost()&&!session()){reloadProtected();return}if(!dlg.open)dlg.showModal();status(message,failed)}
btn.onclick=show;$('.kv-sync-close').onclick=()=>dlg.close();dlg.addEventListener('close',()=>{pass.value='';form.remove();closeOffline()});offlineOpen.onclick=()=>{if(!session()||!protectedHost())return;if(!offlineOptions.isConnected)offlineOpen.after(offlineOptions);offlineOptions.hidden=false;offlineField.focus()};
function sameUser(id){const s=session();return s?.user?.id===id&&!s.reauth&&!s.migrationPending;}
async function request(path,{method='GET',body,token,prefer}={}){const headers={apikey:API,'Content-Type':'application/json'};if(token)headers.Authorization='Bearer '+token;if(prefer)headers.Prefer=prefer;const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),12000);try{const r=await fetch(URL+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),signal:ctl.signal,redirect:'error',credentials:'omit',cache:'no-store'});let d=null;try{d=await r.json()}catch{}if(!r.ok){const e=new Error('HTTP '+r.status);e.status=r.status;e.code=d?.code;if(r.status===401&&token)await rejectProtectedToken(token);throw e;}return d;}finally{clearTimeout(timer)}}
// An authenticated 401 is not a transient sync outage. Never revoke a newer
// session (or a different owner's session) because an old request was denied.
async function rejectProtectedToken(token){
 if(!protectedHost())return;
 await locked('kv-auth-refresh',async()=>{
  const s=session();if(!s?.user?.id||s.access_token!==token||s.reauth||s.migrationPending)return;
  conflict=null;try{store(SESSION,{user:s.user,reauth:true})}finally{reloadProtected()}
 })
}
const locked=(name,fn)=>navigator.locks?.request?navigator.locks.request(name,fn):fn();
function saveSession(raw){if(!raw?.access_token||!raw?.refresh_token||!raw?.user?.id)throw Error('Некорректная сессия');const ss={access_token:raw.access_token,refresh_token:raw.refresh_token,expires_at:(raw.expires_at||Math.floor(Date.now()/1000)+(raw.expires_in||3600)),user:{id:raw.user.id,email:raw.user.email||''}};store(SESSION,ss);return ss}
function protectedHost(){
 if(window.KVProtected)return window;
 // Watchlist is a same-origin srcdoc iframe. This must work before library.js
 // mounts its bridge, because sync starts as soon as its script is loaded.
 try{const p=window.parent;if(p&&p!==window&&p.KVProtected)return p}catch{}
 return null;
}
function reloadProtected(){
 const host=protectedHost();
 if(!host)return false;
 if(typeof host.KVPrivateReload==='function')host.KVPrivateReload();else host.location.reload();
 return true;
}
function requireReauth(){
 // Never discard the encrypted copy on expiration or refresh failure. The
 // gate keeps offline access but requires a fresh login for online requests.
 reloadProtected();
 throw Error('Сессия истекла — войди снова');
}
const offlineReauth=(s=session())=>{const host=protectedHost();return host?.KVOfflineOnly===true&&s?.reauth===true&&(typeof host.KVPrivateOfflineActive!=='function'||host.KVPrivateOfflineActive())};
function stopForMigration(s=session()){
 if(!s?.migrationPending)return false;
 reloadProtected();
 return true;
}
function assertMigrationDone(s){if(stopForMigration(s))throw Error('Перенос ещё не завершён');}
async function token(){return locked('kv-auth-refresh',async()=>{
 const ss=session();if(!ss)throw Error('Нет входа');
 assertMigrationDone(ss);
 if(offlineReauth(ss))throw Error('Офлайн · сервер недоступен');
 if(ss.reauth||!ss.refresh_token)requireReauth();
 if(ss.expires_at>Date.now()/1000+60)return ss;
 try{
  const next=await request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:ss.refresh_token}});
  const cur=session();
  if(cur?.user?.id!==ss.user.id)throw Error('Сессия изменена');
  assertMigrationDone(cur);
  if(cur.refresh_token!==ss.refresh_token){
   if(cur.reauth||!cur.refresh_token)requireReauth();
   return cur;
  }
  if(next?.user&&next.user.id!==ss.user.id)throw Error('Сессия изменена');
  return saveSession({...next,user:next.user||ss.user});
 }catch(e){
  if(e.status===400||e.status===401){
   const cur=session();
   if(cur?.user?.id===ss.user.id){
    assertMigrationDone(cur);
    // Another tab may have refreshed while this request was in flight.
    if(cur.refresh_token!==ss.refresh_token&&!cur.reauth&&cur.refresh_token)return cur;
    if(cur.refresh_token===ss.refresh_token){
     conflict=null;
     if(protectedHost())store(SESSION,{user:ss.user,reauth:true});
     else localStorage.removeItem(SESSION);
    }
    requireReauth();
   }
   throw Error('Сессия изменена');
  }
  throw e;
 }
})}
function filters(id){return '/rest/v1/learning_progress?user_id=eq.'+encodeURIComponent(id)+'&section=eq.'+A.section}
async function cloudRead(ss,hint){
 // A revision and server timestamp uniquely identify the last acknowledged row.
 // Do not download the full payload when the server confirms the same version.
 if(hint?.updated_at&&Number.isInteger(hint.revision)&&hint.payload){
  const summary=await request(filters(ss.user.id)+'&select=revision,updated_at',{token:ss.access_token});
  if(!Array.isArray(summary)||summary.length>1)throw Error('Некорректный ответ базы');
  if(!summary.length)return null;
  if(summary[0].revision===hint.revision&&summary[0].updated_at===hint.updated_at)return {revision:hint.revision,updated_at:hint.updated_at,payload:hint.payload}
 }
 let rows=await request(filters(ss.user.id)+'&select=payload,revision,updated_at',{token:ss.access_token});if(!Array.isArray(rows)||rows.length>1)throw Error('Некорректный ответ базы');return rows[0]||null}
const cloudSizeMessage='Облачный лимит прогресса достигнут · данные сохранены локально. Экспортируй резервную копию.';
async function cloudWrite(ss,row,payload){if(A.syncCheck?.()===false)throw Error('Локальные данные изменились');if(!sameUser(ss.user.id))throw Error('Сессия изменилась');if(new TextEncoder().encode(JSON.stringify(payload)).length>1048576)throw Object.assign(Error(cloudSizeMessage),{code:'KV_PROGRESS_LIMIT'});const opts={token:ss.access_token,prefer:'return=representation'};const path=filters(ss.user.id);let result;try{result=row?await request(path+'&revision=eq.'+row.revision+'&select=payload,revision,updated_at',{...opts,method:'PATCH',body:{payload}}):await request('/rest/v1/learning_progress?select=payload,revision,updated_at',{...opts,method:'POST',body:{user_id:ss.user.id,section:A.section,payload}})}catch(e){if(e.status===409)return null;if(e.code==='23514')throw Object.assign(Error(cloudSizeMessage),{code:'KV_PROGRESS_LIMIT'});throw e}return Array.isArray(result)&&result.length===1?result[0]:null}
function baseSave(id,row){store(metaKey(id),{revision:row.revision,payload:row.payload,updated_at:row.updated_at});store(ownerKey,id)}
function askConflict(id,row,why){conflict={id,row,why,local:clone(local()),raw:A.raw?.(),missing:['missing','corrupt'].includes(A.recovery?.())};$('.kv-conflict-text').textContent=why;status('Нужно выбрать версию');}
function canApply(){
 const el=document.activeElement;
 return A.writable?.()!==false&&!document.querySelector('.edit25[open]')&&(!el||!el.matches('input,textarea,select,[contenteditable=true]'));
}
function apply(payload,recover=false){if(A.apply(payload,recover)===false)throw Error('Сохранение недоступно');}
function choiceCurrent(c){try{return equal(local(),c.local)&&(typeof A.raw!=='function'||A.raw()===c.raw)}catch{return false}}
async function cycle(){if(stopForMigration()||busy||conflict||!session())return;
 // Wi-Fi can be connected while Supabase is unreachable. The gate already
 // verified an encrypted offline copy in this mode; do not loop through reloads.
 if(offlineReauth()){status('Офлайн-режим · облачная синхронизация остановлена. Для повторного входа сохрани текущий ответ и нажми «Проверить подключение».');return}
 if(!['missing','corrupt'].includes(A.recovery?.())&&(A.syncCheck?.()===false||A.writable?.()===false)){status('Запись на устройство не удалась. Синхронизация приостановлена.',true);return}
 lastCheck=Date.now();deferred=false;if(!navigator.onLine){status('Офлайн · изменения сохранены локально');return}busy=true;status('Синхронизация…');try{await locked('kv-sync-'+A.section,async()=>{const ss=await token(),id=ss.user.id;const owned=read(ownerKey);if(owned&&owned!==id){status('На устройстве прогресс другого аккаунта. Войди в него или экспортируй данные.',true);return}let row=await cloudRead(ss,read(metaKey(id)));if(!sameUser(id))return;if(['missing','corrupt'].includes(A.recovery?.())){if(row){askConflict(id,row,A.recovery?.()==='corrupt'?'Локальная копия повреждена. Скачай исходный JSON перед явным восстановлением: выбор облачной версии заменит локальный оригинал.':'Локальная копия отсутствует. Автоматической отправки не будет. Можно восстановить облачную копию.')}else status('Доступные копии не найдены. Проверь резервный JSON.',true);return}if(A.syncCheck?.()===false||A.writable?.()===false)return;if(A.needsChoice?.()===true){askConflict(id,row,'Локальная копия восстановлена из файла. Перед синхронизацией выбери версию явно.');return}let cur=clone(local()),base=read(metaKey(id));
if(!row){if(base){askConflict(id,null,'Облачная запись отсутствует. Сохрани локальный прогресс или начни заново.');return}const result=await cloudWrite(ss,null,cur);if(!result){pending=true;return}if(sameUser(id)){baseSave(id,result);status('Синхронизировано');}return}
if(!base){if(equal(cur,row.payload)){baseSave(id,row);status('Синхронизировано');return}if(A.isDefault(cur)){if(!canApply()){deferred=true;status('Обновление после завершения ввода');return}apply(row.payload);baseSave(id,row);status('Загружено из облака');return}askConflict(id,row,'Есть прежний локальный прогресс и облачная версия. Выбери, какую сохранить.');return}
let target=cur;if(base.revision!==row.revision||base.updated_at!==row.updated_at){const m=merge(base.payload,cur,row.payload);if(m.conflicts.length){askConflict(id,row,'Одновременно изменены данные: '+[...new Set(m.conflicts.slice(0,5).map(k=>k.startsWith('meta.library25.')?'одна и та же запись в личной базе':k))].join(', ')+'.');return}target=m.value;}
if(!equal(cur,target)&&!canApply()){deferred=true;status('Обновление после завершения ввода');return}
if(equal(target,row.payload)){if(!equal(cur,target))apply(target);if(base.revision!==row.revision||!owned||base.updated_at!==row.updated_at)baseSave(id,row);status('Синхронизировано');return}
const result=await cloudWrite(ss,row,target);if(!result){pending=true;return}if(!sameUser(id))return;
// Preserve edits made during the asynchronous request; rebase them onto the uploaded version.
const latest=clone(local());if(!equal(latest,cur)){const m=merge(cur,latest,target);if(m.conflicts.length){baseSave(id,result);askConflict(id,result,'Новые изменения появились во время отправки.');return}if(!equal(latest,m.value)){if(!canApply()){baseSave(id,result);askConflict(id,result,'Обновление совпало с редактированием.');return}apply(m.value)}pending=true;}else if(!equal(cur,target)){
 if(!canApply()){deferred=true;status('Изменения отправлены. Обновление после завершения ввода');return}
 apply(target)
}
baseSave(id,result);status('Синхронизировано');});}catch(e){status(e.code==='KV_PROGRESS_LIMIT'?cloudSizeMessage:e.message==='Сессия истекла — войди снова'?e.message:navigator.onLine?'Не удалось синхронизировать · данные остались локально':'Офлайн · изменения сохранены локально',true)}finally{busy=false;status(message,failed);if(pending){pending=false;setTimeout(cycle,1500)}}}
function schedule(){clearTimeout(debounce);if(stopForMigration())return;if(session()){if(!busy&&!conflict)status(navigator.onLine?'Есть локальные изменения':'Офлайн · изменения сохранены локально');debounce=setTimeout(()=>{if(busy)pending=true;else cycle()},900)}}
window.KVCloud={changed(){if(conflict?.missing&&A.needsChoice?.()===true)conflict=null;schedule();window.KV39?.changed()},state:()=>({busy,conflict:!!conflict,failed,message})};
form.onsubmit=async e=>{e.preventDefault();if(busy)return;busy=true;status('Вход…');try{const raw=await locked('kv-auth-refresh',()=>request('/auth/v1/token?grant_type=password',{method:'POST',body:{email:form.querySelector('#kv-email').value.trim(),password:pass.value}}));saveSession(raw);pass.value='';conflict=null;status('Вход выполнен');}catch(e){status('Не удалось войти. Проверь email, пароль и сеть.',true)}finally{pass.value='';busy=false;status(message,failed);cycle()}};
$('.kv-now').onclick=()=>{if(offlineReauth()){const host=protectedHost();if(!navigator.onLine){status('Без сети · повторный вход недоступен.');return}if(typeof host.KVPrivateReconnect==='function')host.KVPrivateReconnect();else if(confirm('Повторный вход перезагрузит страницу. Сохрани текущий ответ и черновики. Продолжить?'))reloadProtected();return}cycle()};offlineRefresh.onclick=async()=>{const host=protectedHost();if(busy||!host?.KVPrivateRefreshOffline)return;const pw=offlineField.value;offlineField.value='';if(!pw){status('Введи пароль аккаунта',true);return}busy=true;status('Обновляем защищённую копию…');try{await host.KVPrivateRefreshOffline(pw);status('Офлайн-копия обновлена. Перезапусти академию после сохранения изменений, чтобы открыть новые материалы.')}catch{status('Не удалось обновить копию. Проверь пароль и интернет.',true)}finally{busy=false;closeOffline();status(message,failed)}};
$('.kv-logout').onclick=async()=>{if(busy)return;const host=protectedHost();if(host){if(!host.KVPrivateLogout){reloadProtected();return}if(confirm('Выйти из академии? Текущая и предыдущая зашифрованные учебные копии будут удалены; локальный прогресс и скачанные видео останутся.'))await host.KVPrivateLogout();return;}try{if(navigator.onLine)await locked('kv-auth-refresh',async()=>{const ss=session();if(ss)await request('/auth/v1/logout?scope=local',{method:'POST',token:ss.access_token})})}catch{}finally{localStorage.removeItem(SESSION);conflict=null;status('Вышел · данные сохранены на устройстве')}};
function downloadCopy(payload,kind){const url=window.URL.createObjectURL(new Blob([JSON.stringify(A.pack(payload),null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='KERNVIK-'+A.section+'-'+kind+'.json';a.click();setTimeout(()=>window.URL.revokeObjectURL(url),2000)}
$('.kv-backup').onclick=()=>{if(!conflict||!sameUser(conflict.id)||A.exportAllowed?.()!==true)return;if(A.recovery?.()==='corrupt'){const raw=A.raw?.();if(typeof raw!=='string')return;const url=window.URL.createObjectURL(new Blob([raw],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='KERNVIK-'+A.section+'-original.json';a.click();setTimeout(()=>window.URL.revokeObjectURL(url),2000);return}downloadCopy(A.recovery?.()?A.draft?.()||local():local(),'local')};$('.kv-backup-cloud').onclick=()=>{if(conflict?.row&&sameUser(conflict.id)&&A.exportAllowed?.()===true)downloadCopy(conflict.row.payload,'cloud')};
async function resolve(useLocal){if(!conflict||busy)return;const c=conflict;busy=true;status('Проверка версии…');try{await locked('kv-sync-'+A.section,async()=>{
 const ss=await token();if(ss.user.id!==c.id)throw Error('Сессия изменена');
 const current=await cloudRead(ss);if(!sameUser(c.id))throw Error('Сессия изменена');
 if((current?.revision??null)!==(c.row?.revision??null)||current?.updated_at!==c.row?.updated_at||!choiceCurrent(c)){askConflict(c.id,current,'Локальная или облачная версия изменилась. Сравни и выбери заново.');return}
 const missing=['missing','corrupt'].includes(A.recovery?.());if(missing!==c.missing||(!missing&&A.writable?.()===false))throw Error('Сохранение недоступно');
 if(useLocal){
  if(missing){status('Локальная копия отсутствует: отправка отключена.',true);return}
  const snapshot=clone(c.local),row=await cloudWrite(ss,current,snapshot);if(!row){askConflict(c.id,await cloudRead(ss),'Версия снова изменилась.');return}if(!sameUser(c.id))return;
  baseSave(c.id,row);if(!choiceCurrent(c)){askConflict(c.id,row,'Пока шла отправка, локальная версия изменилась. Новые изменения не перезаписаны; выбери снова.');return}
 }else if(current){
  if(!missing&&!canApply()){askConflict(c.id,current,'Заверши текущий ввод, затем повтори выбор.');return}
  // The adapter additionally compares its raw persisted baseline and protects a live draft.
  apply(current.payload,missing);baseSave(c.id,current)
 }else{status('В облаке пока нет данных. Выбери локальную версию.',true);return}
 A.clearRecoveryChoice?.();conflict=null;status('Синхронизировано')
 })}catch(e){status(e.code==='KV_PROGRESS_LIMIT'?cloudSizeMessage:'Не удалось завершить. Данные не удалены.',true)}finally{busy=false;status(message,failed);if(!conflict)cycle()}}
$('.kv-cloud').onclick=()=>resolve(false);$('.kv-local').onclick=()=>resolve(true);
window.addEventListener('online',cycle);window.addEventListener('offline',()=>{if(session())status('Офлайн · изменения сохранены локально')});function wake(){clearTimeout(wakeTimer);wakeTimer=setTimeout(()=>{if(!document.hidden&&Date.now()-lastCheck>1500)cycle()},180)}
window.addEventListener('focus',wake);document.addEventListener('visibilitychange',wake);window.addEventListener('storage',e=>{if(stopForMigration())return;if(e.key===SESSION){conflict=null;status(session()?'Аккаунт подключён':'Локальный режим');cycle()}if(e.key===A.key||e.key===null){if(canApply()){A.reload();localDeferred=false}else localDeferred=true;schedule()}});document.addEventListener('focusout',()=>{if(deferred||localDeferred)setTimeout(()=>{if(localDeferred&&canApply()){A.reload();localDeferred=false}if((deferred||!localDeferred)&&canApply())cycle()},250)});
setInterval(()=>{if(!document.hidden&&navigator.onLine&&Date.now()-lastCheck>(document.body.classList.contains('eco38')?55000:1500))cycle()},20000);status(session()?'Проверка облака…':'Локальный режим');cycle();
})();
