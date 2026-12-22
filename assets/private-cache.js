(()=>{'use strict';
const DB='kv-private-content-v1',STORE='encrypted',ID='academy-content', enc=new TextEncoder(),dec=new TextDecoder();
function open(){return new Promise((ok,no)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function tx(mode,fn){const db=await open();try{return await new Promise((ok,no)=>{const t=db.transaction(STORE,mode),r=fn(t.objectStore(STORE));t.oncomplete=()=>ok(r?.result);t.onerror=()=>no(t.error);t.onabort=()=>no(t.error)})}finally{db.close()}}
async function derive(password,salt){const base=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
const aad=owner=>enc.encode('KERNVIK:offline:v1:'+owner);
async function save(owner,password,raw){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));const key=await derive(password,salt),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(owner)},key,enc.encode(raw));await tx('readwrite',s=>s.put({owner,salt,iv,cipher,created:Date.now()},ID))}
async function load(owner,password){const v=await tx('readonly',s=>s.get(ID));if(!v||v.owner!==owner)throw Error('Нет сохранённой копии для этого аккаунта');const key=await derive(password,v.salt),plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:v.iv,additionalData:aad(owner)},key,v.cipher);return dec.decode(plain)}
async function exists(owner){try{const v=await tx('readonly',s=>s.get(ID));return !!v&&v.owner===owner}catch{return false}}
async function clear(){await tx('readwrite',s=>s.delete(ID))}
async function details(owner){
 const v=await tx('readonly',s=>s.get(ID));
 return v&&v.owner===owner?{created:v.created,bytes:v.cipher.byteLength}:null;
}
window.KVPrivateCache={save,load,exists,clear,details};
})();
