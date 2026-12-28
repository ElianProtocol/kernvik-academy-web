/* Explicit, local-only migration between Academy origins. Never export credentials or unrelated origin storage. */
(function(root){'use strict';
const FORMAT='KERNVIK-device-migration-v1',SESSION='kv-cloud-session-v1',LIMIT=64*1024*1024;
const PROGRESS=['kernvik-academy-v1','kernvik-watchlist-v1'];
const FIXED=new Set([...PROGRESS,'kernvik:local-video:v1','kernvik:playback:v2','kv-offline-links-v1','kv-fold20','kv-tablet-files-v1','kv-video-recent-v1','kv-cloud-v1:owner:academy','kv-cloud-v1:owner:watchlist']);
const OWNED=['kv-queue22','kv-video38','kv-look39','kv-ux35','kv-deadline20','kv-backup38','kv-soc-v1','kv-shift-v1','kv-offline54','kv-today54'];
const ID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const enc=new TextEncoder(),dec=new TextDecoder();
function allowed(k,owner){
 if(typeof k!=='string'||!ID.test(owner)||k.length>400)return false;
 if(FIXED.has(k)||OWNED.some(p=>k===p+':'+owner))return true;
 if(k==='kv-today56:'+owner+':soc'||k==='kv-today56:'+owner+':sa')return true;
 if(k==='kv-cloud-v1:'+owner+':academy'||k==='kv-cloud-v1:'+owner+':watchlist'||k==='kv-progress55-restored:'+owner+':academy'||k==='kv-progress55-restored:'+owner+':watchlist')return true;
 const position='kv-position57:'+owner+':';if(k.startsWith(position)&&/^(?:lesson\/(?:[1-9]|[12]\d|3[0-8])|sysadmin\/lesson-(?:\d|[1-9]\d|1[012]\d)|study\/read-(?:\d|[1-6]\d|7[0-4])|english\/(?:day(?:\d|[12]\d)|it[0-5]))$/.test(k.slice(position.length)))return true;
 if(/^(?:kernvik:position:|kv-local-seen:|kv-timestamps:)[\w-]{1,160}$/.test(k)||/^kv-duration:[\w-]{1,160}:\d{1,20}$/.test(k))return true;
 for(const p of ['kv44','kv-career32','kv-position38']){
  const prefix=p+':'+owner+':';if(k.startsWith(prefix)&&/^[\w/-]{1,150}$/.test(k.slice(prefix.length)))return true;
 }
 return false;
}
function currentOwner(storage,online=false){
 let s;try{s=JSON.parse(storage.getItem(SESSION)||'null')}catch{}
 if(!s||!ID.test(s.user?.id)||online&&(s.reauth||!s.access_token))throw Error('Для переноса войди в тот же аккаунт.');
 return s.user.id;
}
function checkOwnerMarkers(storage,owner){
 for(const section of ['academy','watchlist']){
  const raw=storage.getItem('kv-cloud-v1:owner:'+section);
  if(raw!==null&&JSON.parse(raw)!==owner)throw Error('Локальные данные принадлежат другому аккаунту.');
 }
}
function collect(storage,owner){
 if(currentOwner(storage)!==owner)throw Error('Аккаунт изменился.');
 checkOwnerMarkers(storage,owner);
 for(const section of ['academy','watchlist'])if(storage.getItem('kernvik-'+section+'-v1')!==null&&storage.getItem('kv-cloud-v1:owner:'+section)===null)throw Error('Сначала подтверди владельца локального прогресса в Академии.');
 const entries=[];
 for(let i=0;i<storage.length;i++){
  const k=storage.key(i);if(!allowed(k,owner))continue;const v=storage.getItem(k);
  if(v!==null)entries.push([k,portableValue(k,v,owner)]);
 }
 return entries;
}
function snapshotValid(x,owner){
 return x&&x.owner===owner&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&Number.isFinite(x.time)&&typeof x.raw==='string'&&x.raw.length<=5*1024*1024&&x.stats&&typeof x.stats==='object'&&!Array.isArray(x.stats);
}
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const mediaId=v=>typeof v==='string'&&/^[\w-]{1,160}$/.test(v);
const ids=v=>Array.isArray(v)&&v.length<=50000&&v.every(mediaId);
const nonnegative=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
const dateKey=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v);
function safeTree(tree){
 const stack=[[tree,0]];
 let count=0;
 while(stack.length){
  const [v,depth]=stack.pop();
  if(++count>1000000||depth>100)throw Error('Слишком сложная запись в архиве.');
  if(!v||typeof v!=='object')continue;
  for(const key of Object.keys(v)){
   if(['__proto__','prototype','constructor'].includes(key))throw Error('Недопустимый ключ в записи архива.');
   stack.push([v[key],depth+1]);
  }
 }
 return tree;
}
function json(raw){try{return safeTree(JSON.parse(raw))}catch(e){if(e instanceof SyntaxError)throw Error('Повреждённая запись в архиве.');throw e}}
function progress(v){
 // The protected runtime accepts state schema versions 1 to 6; unknown versions
 // must not be written before the app has had a chance to validate them.
 return object(v)&&[1,2,3,4,5,6].includes(v.version)&&object(v.lessons)&&
  ['exams','labs','notes','videos','cases','thesis','activity','meta','daily'].every(k=>v[k]===undefined||object(v[k]));
}
const watchlist=v=>object(v)&&Object.entries(v).every(([k,x])=>mediaId(k)&&x===true);
const offlineApi=()=>root.KVOffline54||(typeof module==='object'&&module.exports?require('./offline54.js'):null);
const todayApi=()=>root.KVToday54||(typeof module==='object'&&module.exports?require('./today54.js'):null);
function validOfflineList(value){if(!object(value)||Object.keys(value).length!==4||!['revision','lessons','videos','checked'].every(k=>Object.hasOwn(value,k))||value.revision!==1||!Array.isArray(value.lessons)||!Array.isArray(value.videos)||value.checked!==null&&!object(value.checked))return false;
 const normalized=offlineApi()?.state(value);return !!normalized&&JSON.stringify(value.lessons)===JSON.stringify(normalized.lessons)&&JSON.stringify(value.videos)===JSON.stringify(normalized.videos)
}
function portableValue(k,v,owner){if(k!=='kv-offline54:'+owner)return v;const value=json(v);if(!validOfflineList(value))throw Error('В архиве есть недопустимое значение прогресса.');return JSON.stringify({...value,checked:null})}
function validEntry(k,v,owner){
 if(k.startsWith('kv-cloud-v1:owner:'))return json(v)===owner;
 if(k==='kv-progress55-restored:'+owner+':academy'||k==='kv-progress55-restored:'+owner+':watchlist')return v==='1';
 if(k==='kv-fold20'||k.startsWith('kv-local-seen:'))return v==='0'||v==='1';
 if(k.startsWith('kernvik:position:')||k.startsWith('kv-duration:'))return v.trim()!==''&&nonnegative(Number(v));
 if(k.startsWith('kv-position38:'))return v.trim()!==''&&nonnegative(Number(v))&&Number(v)<=1;
 if(k.startsWith('kv-deadline20:'))return !v||dateKey(v);
 const parsed=json(v);
 if(k==='kv-offline54:'+owner)return validOfflineList(parsed);
 if(k==='kv-today54:'+owner)return object(parsed)&&Object.keys(parsed).length===2&&['soc','sa'].includes(parsed.role)&&[15,30,45].includes(parsed.minutes);
 if(k==='kv-today56:'+owner+':soc'||k==='kv-today56:'+owner+':sa')return v.length<=2048&&todayApi()?.validSession(parsed,k.endsWith(':soc')?'soc':'sa')===true;

 if(k.startsWith('kv-position57:'+owner+':'))return object(parsed)&&Object.keys(parsed).length===4&&parsed.revision===1&&typeof parsed.anchor==='string'&&/^[a-f0-9]{8}$/.test(parsed.anchor)&&Number.isInteger(parsed.index)&&parsed.index>=0&&parsed.index<10000&&Number.isFinite(parsed.offset)&&parsed.offset>=0&&parsed.offset<=1;
 if(k===PROGRESS[0])return progress(parsed);
 if(k===PROGRESS[1])return watchlist(parsed);
 if(k.startsWith('kv-cloud-v1:'))return object(parsed)&&Number.isInteger(parsed.revision)&&parsed.revision>=0&&
  (parsed.updated_at===undefined||typeof parsed.updated_at==='string'&&Number.isFinite(Date.parse(parsed.updated_at)))&&
  (k.endsWith(':academy')?progress(parsed.payload):watchlist(parsed.payload));
 if(k==='kernvik:local-video:v1'||k==='kv-tablet-files-v1')return ids(parsed);
 if(k==='kv-offline-links-v1')return object(parsed)&&Object.entries(parsed).every(([a,b])=>mediaId(a)&&mediaId(b));
 if(k==='kernvik:playback:v2')return object(parsed)&&object(parsed.clips)&&object(parsed.days)&&
  Object.entries(parsed.clips).every(([id,ranges])=>mediaId(id)&&Array.isArray(ranges)&&ranges.every(r=>Array.isArray(r)&&r.length===2&&r.every(nonnegative)&&r[1]>=r[0]))&&
  Object.entries(parsed.days).every(([d,n])=>dateKey(d)&&nonnegative(n));
 if(k==='kv-video-recent-v1')return Array.isArray(parsed)&&parsed.length<=300&&parsed.every(r=>object(r)&&mediaId(r.id)&&nonnegative(r.time)&&['opened','marked'].includes(r.kind));
 if(k.startsWith('kv-queue22:'))return object(parsed)&&['360','480','720','1080'].includes(parsed.quality)&&ids(parsed.ids);
 if(k.startsWith('kv-video38:'))return Array.isArray(parsed)&&parsed.length>0&&parsed.every(r=>object(r)&&typeof r.name==='string'&&r.name.length<=55&&ids(r.ids));
 if(k.startsWith('kv-timestamps:'))return Array.isArray(parsed)&&parsed.every(r=>Array.isArray(r)&&r.length===2&&nonnegative(r[0])&&typeof r[1]==='string'&&r[1].length<=180);
 if(k.startsWith('kv-backup38:'))return Array.isArray(parsed)&&parsed.length<=3&&parsed.every(r=>object(r)&&nonnegative(r.time)&&progress(r.s));
 if(['kv-look39','kv-ux35','kv-soc-v1','kv-shift-v1'].some(p=>k.startsWith(p+':')))return object(parsed);
 if(k.startsWith('kv44:'+owner+':'))return k.endsWith(':menu')?Array.isArray(parsed)&&parsed.length===3&&parsed.every(x=>Number.isInteger(x)&&x>=0&&x<12):object(parsed);
 // Career stand state may legitimately be null (an interrupted interview), or an object.
 return k.startsWith('kv-career32:'+owner+':')&&(parsed===null||object(parsed));
}
function payloadValid(p,owner){
 if(!p||p.format!==FORMAT||p.owner!==owner||!ID.test(owner)||!Array.isArray(p.entries)||p.entries.length>50000||!Array.isArray(p.snapshots)||p.snapshots.length>7)throw Error('Архив не относится к этому аккаунту или имеет неизвестный формат.');
 const keys=new Set(),dates=new Set();
 for(const x of p.entries){
  if(!Array.isArray(x)||x.length!==2||!allowed(x[0],owner)||keys.has(x[0])||typeof x[1]!=='string'||x[1].length>5*1024*1024)throw Error('В архиве есть недопустимые или повторяющиеся записи.');
  if(!validEntry(x[0],x[1],owner))throw Error('В архиве есть недопустимое значение прогресса.');
  keys.add(x[0]);
 }
 for(const s of p.snapshots){
  if(!snapshotValid(s,owner)||dates.has(s.date))throw Error('Недопустимый снимок прогресса.');
  safeTree(s.stats);if(!validEntry(PROGRESS[0],s.raw,owner))throw Error('Недопустимый снимок прогресса.');dates.add(s.date);
 }
 return p;
}
function bytesBase64(bytes){
 let s='';for(let i=0;i<bytes.length;i+=0x6000)s+=String.fromCharCode(...bytes.subarray(i,i+0x6000));return btoa(s);
}
function base64Bytes(text){
 if(typeof text!=='string'||text.length>Math.ceil((LIMIT+32)*4/3)+4||text.length%4!==0||/[^A-Za-z0-9+/=]/.test(text)||/=/.test(text.slice(0,-2))||!/^[^=]*={0,2}$/.test(text.slice(-2)))throw Error('Повреждённый архив.');
 const s=atob(text),out=new Uint8Array(s.length);for(let i=0;i<s.length;i++)out[i]=s.charCodeAt(i);return out;
}
async function keyFor(password,salt){
 const base=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
async function seal(payload,password){
 if(typeof password!=='string'||password.length<12)throw Error('Используй пароль архива длиной от 12 символов.');
 payloadValid(payload,payload.owner);
 const raw=enc.encode(JSON.stringify(payload));if(raw.byteLength>LIMIT)throw Error('Архив слишком большой.');
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await keyFor(password,salt);
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(FORMAT)},key,raw);
 return JSON.stringify({format:FORMAT,salt:bytesBase64(salt),iv:bytesBase64(iv),cipher:bytesBase64(new Uint8Array(cipher))});
}
async function unseal(text,password,owner){
 if(typeof text!=='string'||text.length>Math.ceil(LIMIT*4/3)+1000)throw Error('Архив слишком большой.');
 const v=json(text);if(v?.format!==FORMAT)throw Error('Неизвестный формат архива.');
 const salt=base64Bytes(v.salt),iv=base64Bytes(v.iv),cipher=base64Bytes(v.cipher);
 if(salt.length!==16||iv.length!==12||cipher.length<16||cipher.length>LIMIT+16)throw Error('Повреждённый архив.');
 let plain;
 try{const key=await keyFor(password,salt);plain=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:enc.encode(FORMAT)},key,cipher);}
 catch{throw Error('Не удалось открыть архив. Проверь пароль.');}
 return payloadValid(json(dec.decode(plain)),owner);
}
function planImport(payload,owner,storage,destSnapshots){
 payloadValid(payload,owner);
 if(currentOwner(storage,true)!==owner)throw Error('Аккаунт изменился.');
 checkOwnerMarkers(storage,owner);
 const writes=[],snapshots=[],conflicts=[];
 for(const [k,raw] of payload.entries){
  const v=portableValue(k,raw,owner),current=storage.getItem(k);
  if(current===null)writes.push([k,v]);else if(current!==v)conflicts.push(k);
 }
 const byDate=new Map(destSnapshots.map(x=>[x.date,x]));
 for(const s of payload.snapshots){
  const previous=byDate.get(s.date);
  if(!previous)snapshots.push(s);else if(JSON.stringify(previous)!==JSON.stringify(s))conflicts.push('snapshot:'+s.date);
 }
 if(conflicts.length)throw Error('В новом браузере уже есть отличающиеся данные ('+conflicts.length+'). Ничего не заменено. Перенос выполняется до начала учёбы на новом адресе.');
 return {writes,snapshots};
}
async function apply(payload,owner,storage,adapter){
 const operation=async()=>{
  const existing=await adapter.list(owner),plan=planImport(payload,owner,storage,existing),written=[];let inserted=false;
  try{
   for(const [k,v] of [...plan.writes].sort(([a],[b])=>Number(!/^(?:kv-progress55-restored:|kv-cloud-v1:owner:)/.test(a))-Number(!/^(?:kv-progress55-restored:|kv-cloud-v1:owner:)/.test(b)))){
    if(currentOwner(storage,true)!==owner||storage.getItem(k)!==null)throw Error('Данные изменились во время переноса.');
    storage.setItem(k,v);written.push([k,v]);
   }
   if(currentOwner(storage,true)!==owner)throw Error('Аккаунт изменился.');
   await adapter.insert(plan.snapshots,owner);inserted=true;
   if(currentOwner(storage,true)!==owner)throw Error('Аккаунт изменился.');
  }catch(e){
   // Remove only values that this attempt inserted, never pre-existing or changed records.
   for(const [k,v] of written.reverse())if(storage.getItem(k)===v)storage.removeItem(k);
   if(inserted&&adapter.removeInserted)await adapter.removeInserted(plan.snapshots,owner);
   throw e;
  }
  return {keys:plan.writes.length,snapshots:plan.snapshots.length};
 };
 return root.navigator?.locks?.request?root.navigator.locks.request('kv-device-migration-v1',operation):operation();
}
function db(){return new Promise((ok,no)=>{
 const r=indexedDB.open('kv-snapshots39',1);
 r.onupgradeneeded=()=>r.result.createObjectStore('daily',{keyPath:['owner','date']});
 r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);
});}
const adapter={
 async list(owner){const conn=await db();try{return await new Promise((ok,no)=>{
  const t=conn.transaction('daily','readonly'),r=t.objectStore('daily').getAll(IDBKeyRange.bound([owner,''],[owner,'9999-99-99']));
  t.oncomplete=()=>ok(r.result);t.onabort=()=>no(t.error);t.onerror=()=>no(t.error);
 })}finally{conn.close()}},
 async insert(rows,owner){if(!rows.length)return;const conn=await db();try{await new Promise((ok,no)=>{
  const t=conn.transaction('daily','readwrite'),s=t.objectStore('daily');
  for(const row of rows){if(!snapshotValid(row,owner)){t.abort();break;}s.add(row);}
  t.oncomplete=()=>ok();t.onabort=()=>no(t.error||Error('Не удалось перенести снимки.'));t.onerror=()=>no(t.error);
 })}finally{conn.close()}},
 async removeInserted(rows,owner){if(!rows.length)return;const conn=await db();try{await new Promise((ok,no)=>{
  const t=conn.transaction('daily','readwrite'),s=t.objectStore('daily');
  for(const row of rows){const key=[owner,row.date],r=s.get(key);r.onsuccess=()=>{if(JSON.stringify(r.result)===JSON.stringify(row))s.delete(key)};}
  t.oncomplete=()=>ok();t.onabort=()=>no(t.error||Error('Не удалось отменить перенос снимков.'));t.onerror=()=>no(t.error);
 })}finally{conn.close()}}
};
function element(host,tag,label){const node=document.createElement(tag);if(label)node.textContent=label;host.append(node);return node;}
function passwordField(host,label){
 const l=element(host,'label',label),f=element(l,'input');f.type='password';f.minLength=12;f.autocomplete='new-password';f.setAttribute('data-lpignore','true');f.setAttribute('data-1p-ignore','true');return f;
}
async function sealForOwner(storage,owner,payload,password,canExport,sealArchive=seal){
 const guard=()=>{if(currentOwner(storage)!==owner||canExport()!==true)throw Error('Аккаунт изменился.');checkOwnerMarkers(storage,owner)};
 guard();const text=await sealArchive(payload,password);guard();return text;
}
function renderExport(container){
 const button=element(container,'button','Архив переноса адреса');button.type='button';
 button.onclick=()=>{
  const modal=element(document.body,'dialog');element(modal,'h3','Защищённый архив для переноса');element(modal,'p','Переносятся только данные Академии: прогресс, отметки, позиции, привязки и снимки. Пароли, ключ Termux, сессия и чужие приложения не входят. Содержимое шифруется отдельным паролем. Видео остаются в папке Termux, учебные материалы будут заново сохранены на новом адресе.');
  const form=element(modal,'form'),pw=passwordField(form,'Пароль архива (от 12 символов)'),repeat=passwordField(form,'Повтори пароль');pw.required=repeat.required=true;
  const submit=element(form,'button','Скачать архив'),cancel=element(form,'button','Отмена'),status=element(form,'p');status.setAttribute('role','status');cancel.type='button';cancel.onclick=()=>modal.close();
  form.onsubmit=async e=>{e.preventDefault();if(pw.value!==repeat.value){status.textContent='Пароли не совпадают.';return;}submit.disabled=cancel.disabled=true;
   try{
    if(root.KVProgress?.key!==PROGRESS[0])throw Error('Формат прогресса изменился. Обнови Академию.');
    if(root.KVProgress?.exportAllowed?.()!==true)throw Error('Аккаунт изменился или владелец не подтверждён.');
    const video=document.querySelector('#kv-integrated-library iframe')?.contentWindow?.KVProgress;
    if(video&&video.key!==PROGRESS[1])throw Error('Формат видеотеки изменился. Обнови Академию.');
    const owner=currentOwner(localStorage),entries=collect(localStorage,owner),snapshots=await adapter.list(owner);if(currentOwner(localStorage)!==owner)throw Error('Аккаунт изменился.');
    const text=await sealForOwner(localStorage,owner,{format:FORMAT,owner,created:Date.now(),sourceOrigin:location.origin,entries,snapshots},pw.value,()=>root.KVProgress?.exportAllowed?.()===true);if(!modal.open||!modal.isConnected)throw Error('Экспорт отменён.');
    const url=URL.createObjectURL(new Blob([text],{type:'application/json'})),a=element(modal,'a');a.href=url;a.download='KERNVIK-migration-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),20000);
    modal.close();
   }catch(e){status.textContent=e.message||'Архив не создан.';}finally{pw.value=repeat.value='';submit.disabled=cancel.disabled=false;}
  };
  modal.onclose=()=>modal.remove();modal.showModal();
 };
}
let importFile,importPassword;
function renderImport(form){
 const details=document.createElement('details');element(details,'summary','Перенос с прежнего адреса (необязательно)');element(details,'p','До первого входа выбери архив именно этого устройства и введи пароль архива. Войди в тот же аккаунт. Уже существующие данные не будут перезаписаны.');
 const l=element(details,'label','Архив переноса'),file=element(l,'input');file.type='file';file.accept='.json,application/json';
 const pw=passwordField(details,'Пароль архива');importFile=file;importPassword=pw;
 form.insertBefore(details,form.querySelector('button[type="submit"]'));
}
async function applySelected(owner){
 if(!importFile?.files?.length)return null;
 try{
  const file=importFile.files[0];if(file.size>Math.ceil(LIMIT*4/3)+1000)throw Error('Архив слишком большой.');
  const payload=await unseal(await file.text(),importPassword.value,owner);
  const result=await apply(payload,owner,localStorage,adapter);importFile.value='';return result;
 }finally{importPassword.value='';}
}
root.KVMigration={FORMAT,allowed,collect,seal,sealForOwner,unseal,planImport,apply,renderExport,renderImport,applySelected,hasSelected:()=>!!importFile?.files?.length};
if(typeof module!=='undefined')module.exports=root.KVMigration;
})(typeof window!=='undefined'?window:globalThis);
