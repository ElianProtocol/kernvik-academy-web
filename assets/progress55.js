/* Optimistic local progress barrier. No storage key migrations, no background writes. */
(function(root){'use strict';
const same=(a,b)=>a===b,copy=v=>JSON.parse(JSON.stringify(v));
function create({storage,key,section,decode,encode=JSON.stringify,owner=()=>null}){
 let raw=null,canonical=null,reason='',started=false,boundOwner=null;
 function read(){return storage.getItem(key)}
 function knownBase(){const id=owner();if(!id)return false;return storage.getItem('kv-cloud-v1:'+id+':'+section)!==null||storage.getItem('kv-cloud-v1:owner:'+section)!==null||storage.getItem(recoveryKey())==='1'}
 function owns(){const id=owner();if(started&&id!==boundOwner)return false;const k=storage.getItem('kv-cloud-v1:owner:'+section);if(k==null)return true;try{return JSON.parse(k)===id}catch{return false}}
 function setBaseline(v,text){canonical=encode(v);raw=text;reason='';started=true;return v}
 function boot(fresh){try{boundOwner=owner();raw=read();canonical=encode(fresh);started=true;if(!owns()){reason='owner';return fresh}if(raw===null){if(knownBase()){reason='missing';return fresh}storage.setItem(key,canonical);return setBaseline(fresh,canonical)}return setBaseline(decode(raw),raw)}catch{reason='storage';started=true;return fresh}}
 function check(){if(!started||reason)return false;try{if(!owns()){reason='owner';return false}if(!same(read(),raw)){reason='stale';return false}return true}catch{reason='storage';return false}}
 function save(v){if(!check())return false;try{const next=encode(v);storage.setItem(key,next);setBaseline(v,next);return true}catch{reason='storage';return false}}
 function recoveryKey(){return 'kv-progress55-restored:'+boundOwner+':'+section}
 function needsChoice(){try{return !!boundOwner&&owns()&&storage.getItem(recoveryKey())==='1'}catch{return false}}
 function clearChoice(){try{if(owns()&&boundOwner)storage.removeItem(recoveryKey())}catch{}}
 // File selection and its explicit confirmation are separate from cloud consent.
 // Persist a non-content marker BEFORE restoring an absent key, so reload or
 // interruption cannot turn a recovered backup into an automatic cloud upload.
 function restoreFromFile(v,live,expected,expectedLive){
  try{if(!owns()){reason='owner';return false}if(read()!==expected){reason='stale';return false}if(encode(live)!==expectedLive)return false;
   if(reason==='missing'){
    if(raw!==null||expected!==null||dirty(live)||!boundOwner)return false;
    storage.setItem(recoveryKey(),'1');return apply(v,live,true)
   }
   return save(v)
  }catch{reason='storage';return false}
 }
 function dirty(v){try{return canonical!==encode(v)}catch{return true}}
 // This path is used by cloud apply. Never replace a dirty live draft or a
 // newer persisted snapshot. Only an explicit missing-key restoration can bypass
 // the missing-key block; it must still see the same missing key and owner.
 function apply(v,live,recover=false){
  try{if(recover){if(dirty(live)){reason='stale';return false}if(reason!=='missing'||read()!==null||raw!==null||!owns())return false}else if(!check()||dirty(live)){if(!reason)reason='stale';return false}
   const next=encode(v);storage.setItem(key,next);setBaseline(v,next);return true
  }catch{reason='storage';return false}
 }
 function reload(live){try{if(dirty(live)){reason='stale';return null}if(!owns()){reason='owner';return null}const next=read();if(next===null){reason='missing';return null}const value=decode(next);return {value:setBaseline(value,next)}}catch{reason='storage';return null}}
 function disk(){try{const v=read();return v===null?null:decode(v)}catch{return null}}
 // Do not change the reason merely because a different tab changed its copy.
 // It is the next attempted write or reload that detects the conflict.
 return {boot,save,apply,reload,disk,check,dirty,restoreFromFile,needsChoice,clearChoice,reason:()=>reason,missing:()=>reason==='missing',raw:()=>{try{return read()}catch{return null}}}
}
function notice(doc,reason,exportDraft,reload){
 let bar=doc.getElementById('kv-progress55-notice');if(!reason){bar?.remove();return}if(!bar){bar=doc.createElement('section');bar.id='kv-progress55-notice';bar.setAttribute('role','alert');bar.style.cssText='position:relative;margin:10px;padding:12px;border:2px solid #e6a14a;border-radius:10px;background:#282016;color:#fff;z-index:20';doc.body.prepend(bar)}
 bar.replaceChildren();const t=doc.createElement('p');t.textContent=reason==='missing'?'Локальная копия прогресса отсутствует. Автоматическая отправка остановлена. Проверь облачную копию.':reason==='owner'?'Локальный прогресс другого аккаунта. Запись остановлена.':reason==='stale'?'Другая вкладка изменила прогресс. Несохранённые изменения остаются в текущем просмотре; прежние данные не перезаписаны.':'Запись прогресса не подтверждена. Несохранённые изменения остаются на экране.';bar.append(t);
 const button=(label,fn)=>{const b=doc.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;bar.append(b)};
 if(exportDraft)button('Скачать текущий черновик',exportDraft);
 if(reload)button('Перезагрузить данные',()=>{if(doc.defaultView.confirm('Несохранённый черновик будет закрыт. Сначала скачай его, если он нужен. Продолжить?'))reload()});
}
const api={create,notice};root.KVProgress55=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
