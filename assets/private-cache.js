(()=>{'use strict';
const DB='kv-private-content-v1',STORE='encrypted',ID='academy-content',PREV='academy-content-previous',enc=new TextEncoder(),dec=new TextDecoder();
function open(){return new Promise((ok,no)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function tx(mode,fn){const db=await open();try{return await new Promise((ok,no)=>{const t=db.transaction(STORE,mode),r=fn(t.objectStore(STORE));t.oncomplete=()=>ok(r?.result);t.onerror=()=>no(t.error);t.onabort=()=>no(t.error)})}finally{db.close()}}
async function derive(password,salt){const base=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
const aad=owner=>enc.encode('KERNVIK:offline:v1:'+owner);
const fail=(message,code)=>Object.assign(Error(message),{code});
function bytes(v){try{return new Uint8Array(v instanceof Uint8Array?v.buffer.slice(v.byteOffset,v.byteOffset+v.byteLength):v)}catch{return null}}
function row(v,owner){return !!v&&v.owner===owner&&typeof owner==='string'&&owner.length>0&&Number.isFinite(v.created)&&v.created>0&&bytes(v.salt)?.length===16&&bytes(v.iv)?.length===12&&bytes(v.cipher)?.length>=16}
function eq(a,b){if(!a||!b)return a===b;return a.owner===b.owner&&a.created===b.created&&['salt','iv','cipher'].every(k=>{const x=bytes(a[k]),y=bytes(b[k]);return x&&y&&x.length===y.length&&x.every((z,i)=>z===y[i])})}
const get=k=>tx('readonly',s=>s.get(k));
async function seal(owner,password,raw){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));const key=await derive(password,salt),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(owner)},key,enc.encode(raw));return {owner,salt,iv,cipher,created:Date.now()}}
async function decrypt(v,owner,password){if(!row(v,owner))throw fail('Нет сохранённой копии для этого аккаунта','missing');const key=await derive(password,v.salt),plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:v.iv,additionalData:aad(owner)},key,v.cipher);return dec.decode(plain)}
// All changes to the two slots happen in a single IndexedDB transaction. If a
// write exceeds quota, both puts abort together. No delete/retry fallback.
async function commit(current,previous,newCurrent,newPrevious,guard){const db=await open();try{return await new Promise((ok,no)=>{const t=db.transaction(STORE,'readwrite'),s=t.objectStore(STORE),a=s.get(ID),b=s.get(PREV);let n=0,failure;
 const abort=e=>{failure=e;try{t.abort()}catch{no(e)}};
 const ready=()=>{if(++n!==2)return;try{if(!eq(a.result,current)||!eq(b.result,previous))throw fail('Копия изменилась в другом окне.','stale');guard();s.put(newCurrent,ID);if(newPrevious!==previous&&newPrevious)s.put(newPrevious,PREV)}catch(e){abort(e)}};
 a.onsuccess=ready;b.onsuccess=ready;t.oncomplete=()=>ok();t.onerror=()=>no(failure||t.error||fail('Не удалось сохранить копию.','write'));t.onabort=()=>no(failure||t.error||fail('Не удалось сохранить копию.','write'));
 })}finally{db.close()}}
function guarded(options){if(typeof options?.validate!=='function'||typeof options?.guard!=='function')throw fail('Требуется подтверждение владельца и материалов.','validation');return options}
async function save(owner,password,raw,options){
 // The no-options path is limited to creating a first v1 copy for older callers;
 // normal gate updates always supply validation and owner guards.
 if(!options){const current=await get(ID),previous=await get(PREV);if(current||previous)throw fail('Для обновления требуется проверка копии.','validation');const first=await seal(owner,password,raw);await commit(current,previous,first,undefined,()=>{});return {retained:false,unchanged:false,created:first.created}}
 const {validate,guard}=guarded(options);guard();if(!await validate(raw))throw fail('Учебные материалы не прошли проверку.','validation');guard();
 const current=await get(ID),previous=await get(PREV);if(current&&current.owner!==owner||previous&&previous.owner!==owner)throw fail('На устройстве сохранена копия другого аккаунта.','owner');
 let oldGood=false,oldPlain=null;if(current){try{oldPlain=await decrypt(current,owner,password);oldGood=!!await (typeof options.validatePrevious==='function'?options.validatePrevious:validate)(oldPlain)}catch{}guard()}
 if(oldGood&&oldPlain===raw)return {retained:!!previous,unchanged:true,created:current.created};
 // Never discard an existing backup in favor of a current row that cannot be
 // decrypted and validated. If no backup exists, retain even the opaque current
 // candidate rather than destroy the only possible recovery; restore validates it.
 const provenMount=!!current&&Number.isFinite(options.mountedCreated)&&options.mountedCreated===current.created;
 // A structurally valid but not-yet-mounted replacement must not evict an
 // existing recoverable slot on consecutive updates.
 const nextPrevious=oldGood&&(!previous||provenMount)&&!options.preservePrevious?current:previous||current;
 const next=await seal(owner,password,raw);guard();await commit(current,previous,next,nextPrevious,guard);return {retained:!!nextPrevious,unchanged:false,created:next.created};
}
async function load(owner,password){return decrypt(await get(ID),owner,password)}
async function exists(owner){try{const v=await get(ID);return !!v&&v.owner===owner}catch{return false}}
async function clear(){await tx('readwrite',s=>{s.delete(ID);return s.delete(PREV)})}
async function details(owner){const v=await get(ID);return row(v,owner)?{created:v.created,bytes:v.cipher.byteLength}:null}
async function previousDetails(owner){const v=await get(PREV);return row(v,owner)?{created:v.created,bytes:v.cipher.byteLength}:null}
async function restorePrevious(owner,password,options){const {validate,guard}=guarded(options);guard();const current=await get(ID),previous=await get(PREV);if(current&&current.owner!==owner||previous&&previous.owner!==owner)throw fail('Копия принадлежит другому аккаунту.','owner');const raw=await decrypt(previous,owner,password);if(!await validate(raw))throw fail('Предыдущая копия не прошла проверку.','validation');guard();await commit(current,previous,previous,previous,guard);return raw}
// Portable archive carries only an existing encrypted v1 row, never decrypted
// course data or credentials. Limits apply before JSON/base64 decoding.
const ARCHIVE='kernvik-encrypted-course-backup',MAX_ARCHIVE=64*1024*1024,MAX_CIPHER=47*1024*1024;
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const ownerOK=v=>typeof v==='string'&&/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(v);
function typedBytes(v){if(v instanceof Uint8Array)return v;if(Object.prototype.toString.call(v)==='[object ArrayBuffer]')return new Uint8Array(v);return null}
function encode64(v){const a=typedBytes(v);if(!a)throw fail('Неверные данные копии.','archive');const chunks=[];for(let i=0;i<a.length;i+=32766)chunks.push(btoa(String.fromCharCode(...a.subarray(i,i+32766))));return chunks.join('')}
function decode64(s,min,max){
 if(typeof s!=='string'||s.length>Math.ceil(max/3)*4||s.length%4!==0||!s.length||!/^[A-Za-z0-9+/]+={0,2}$/.test(s))throw fail('Неверный формат архива.','archive');
 const pad=s.endsWith('==')?2:s.endsWith('=')?1:0,n=s.length/4*3-pad,last=alphabet.indexOf(s[s.length-pad-1]);if(n<min||n>max||pad===2&&last%16!==0||pad===1&&last%4!==0)throw fail('Неверный формат архива.','archive');
 const out=new Uint8Array(n);let offset=0;try{for(let i=0;i<s.length;i+=32768){const chunk=atob(s.slice(i,i+32768));for(let j=0;j<chunk.length;j++)out[offset++]=chunk.charCodeAt(j)}}catch{throw fail('Неверный формат архива.','archive')}if(offset!==n)throw fail('Неверный размер архива.','archive');return out;
}
function parseArchive(raw,owner){
 if(!ownerOK(owner)||typeof raw!=='string'||raw.length>MAX_ARCHIVE)throw fail('Архив слишком большой или неверного формата.','archive');
 let a;try{a=JSON.parse(raw)}catch{throw fail('Неверный формат архива.','archive')}
 const keys=['format','revision','owner','created','salt','iv','cipher'];
 if(!a||typeof a!=='object'||Array.isArray(a)||Object.keys(a).length!==keys.length||!keys.every(k=>Object.hasOwn(a,k))||a.format!==ARCHIVE||a.revision!==1||!ownerOK(a.owner)||!Number.isSafeInteger(a.created)||a.created<=0||a.created>Date.now()+86400000||typeof a.salt!=='string'||typeof a.iv!=='string'||typeof a.cipher!=='string')throw fail('Неверный формат архива.','archive');
 // Canonical compact JSON from the exporter. Re-serialization rejects duplicate
 // keys, escape tricks and non-canonical representations before decrypting.
 if(JSON.stringify(a)!==raw.trim())throw fail('Неверный формат архива.','archive');
 if(a.owner!==owner)throw fail('Архив принадлежит другому аккаунту.','owner');
 return {owner:a.owner,created:a.created,salt:decode64(a.salt,16,16),iv:decode64(a.iv,12,12),cipher:decode64(a.cipher,16,MAX_CIPHER).buffer};
}
async function exportArchive(owner,slot,guard){
 if(!ownerOK(owner)||!['current','previous'].includes(slot)||typeof guard!=='function')throw fail('Требуется подтверждение владельца.','owner');guard();const copy=await get(slot==='current'?ID:PREV);guard();
 if(!row(copy,owner)||!Number.isSafeInteger(copy.created)||copy.created>Date.now()+86400000||!typedBytes(copy.salt)||!typedBytes(copy.iv)||!typedBytes(copy.cipher))throw fail('Нет подходящей копии для этого аккаунта.','missing');
 if(copy.cipher.byteLength>MAX_CIPHER)throw fail('Копия слишком большая для экспорта.','archive');const raw=JSON.stringify({format:ARCHIVE,revision:1,owner,created:copy.created,salt:encode64(copy.salt),iv:encode64(copy.iv),cipher:encode64(copy.cipher)});if(raw.length>MAX_ARCHIVE)throw fail('Копия слишком большая для экспорта.','archive');guard();return raw;
}
async function importArchive(owner,password,raw,options){
 const {validate,guard}=guarded(options);if(typeof options.confirm!=='function')throw fail('Требуется явное подтверждение восстановления.','validation');guard();const archive=parseArchive(raw,owner);raw=null;
 const current=await get(ID),previous=await get(PREV);if(current&&current.owner!==owner||previous&&previous.owner!==owner)throw fail('На устройстве сохранена копия другого аккаунта.','owner');
 const plain=await decrypt(archive,owner,password);if(!await validate(plain))throw fail('Учебный архив не прошёл проверку.','validation');guard();
 // Keep the current row as a candidate if this is the first backup. Never
 // replace an existing previous slot with an unvalidated or unmounted row.
 let currentGood=false;if(previous&&current&&!options.preservePrevious&&Number.isFinite(options.mountedCreated)&&options.mountedCreated===current.created){try{const old=await decrypt(current,owner,password);currentGood=!!await (typeof options.validatePrevious==='function'?options.validatePrevious:validate)(old)}catch{}}
 guard();const yes=await options.confirm({hasCurrent:!!current,hasPrevious:!!previous,created:archive.created});if(yes!==true)throw fail('Восстановление отменено.','cancelled');guard();
 // Local import timestamp is not trusted archive metadata. Keep it distinct
 // from both rows so it cannot impersonate a previously mounted version.
 let created=Date.now();while(created===current?.created||created===previous?.created)created++;const newCurrent={...archive,created};
 const nextPrevious=currentGood?current:previous||current;
 await commit(current,previous,newCurrent,nextPrevious,guard);return {raw:plain,created:newCurrent.created,retained:!!nextPrevious};
}
window.KVPrivateCache={save,load,exists,clear,details,previousDetails,restorePrevious,exportArchive,importArchive,archiveMaxBytes:MAX_ARCHIVE};
})();
