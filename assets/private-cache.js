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
window.KVPrivateCache={save,load,exists,clear,details,previousDetails,restorePrevious};
})();
