/* Optimistic local progress barrier. No storage key migrations, no background writes. */
(function(root){'use strict';
const same=(a,b)=>a===b,obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const ownerKey=section=>'kv-cloud-v1:owner:'+section;
const own=(v,k)=>Object.hasOwn(v,k);
const fail=()=>{throw Error('Неподдерживаемая структура прогресса')};
function safeTree(v){
 const stack=[[v,0]];let count=0;
 while(stack.length){const [x,depth]=stack.pop();if(++count>1000000||depth>100)fail();
  if(!x||typeof x!=='object')continue;
  for(const k of Object.keys(x)){if(['__proto__','constructor','prototype'].includes(k))fail();stack.push([x[k],depth+1])}
 }
}
// Validate the persisted input before legacy normalization. Older schema versions
// may omit additive fields; a present wrong type is never equivalent to missing.
function academyValue(v,normalize){
 safeTree(v);if(!obj(v)||![1,2,3,4,5,6].includes(v.version))fail();
 for(const k of ['lessons','exams','labs','notes','videos','cases','thesis','activity','meta','daily','profile','calendar','memory'])if(own(v,k)&&!obj(v[k]))fail();
 for(const k of ['lessons','exams','labs','cases'])if(obj(v[k])&&Object.values(v[k]).some(x=>!obj(x)))fail();
 const ints=(r,ks)=>ks.every(k=>!own(r,k)||Number.isInteger(r[k])&&r[k]>=0),bools=(r,ks)=>ks.every(k=>!own(r,k)||typeof r[k]==='boolean');
 for(const k of ['lessons','exams'])for(const r of Object.values(v[k]||{}))if(!ints(r,['score','total','attempts'])||!bools(r,['pass'])||own(r,'date')&&typeof r.date!=='string')fail();
 for(const r of Object.values(v.labs||{}))if(!bools(r,['done'])||own(r,'checks')&&(!Array.isArray(r.checks)||r.checks.some(x=>!Number.isInteger(x)||x<0))||own(r,'date')&&typeof r.date!=='string')fail();
 for(const r of Object.values(v.cases||{}))if(!ints(r,['answer'])||!bools(r,['correct']))fail();
 if(Object.values(v.notes||{}).some(x=>typeof x!=='string')||Object.values(v.videos||{}).some(x=>typeof x!=='boolean'))fail();
 if(Object.values(v.activity||{}).some(x=>!Array.isArray(x)||x.some(t=>typeof t!=='string')))fail();
 if(Object.values(v.daily||{}).some(x=>!Array.isArray(x)||x.some(t=>!obj(t)||!['lesson','lab','exam'].includes(t.kind)||!(Number.isInteger(t.id)&&t.id>=0||typeof t.id==='string'&&(/^[0-9]+$/.test(t.id)||t.kind==='exam'&&t.id==='final')))))fail();
 if(own(v,'theme')&&!['light','dark'].includes(v.theme)||own(v,'last')&&!Number.isInteger(v.last))fail();
 if(own(v.meta||{},'lastRank')&&typeof v.meta.lastRank!=='number')fail();
 const n=normalize(v);
 // These legacy subtrees are sanitized by the signed loader. Detect loss of
 // existing known records, not missing historical optional/default fields.
 function verifyMap(raw,next,fields){
  if(raw===undefined)return;if(!obj(raw)||!obj(next))fail();
  for(const [k,r] of Object.entries(raw)){
   if(!own(next,k)||!obj(r)||!obj(next[k]))fail();
   for(const f of fields)if(own(r,f)&&r[f]!==next[k][f])fail();
  }
 }
 if(v.calendar){
  const c=v.calendar,nc=n.calendar;
  for(const k of ['start','weeklyGoal'])if(own(c,k)&&c[k]!==nc[k])fail();
  verifyMap(c.entries,nc.entries,['minutes','note','type']);
 }
 if(v.memory){
  const m=v.memory,nm=n.memory;
  verifyMap(m.cards,nm.cards,['due','stage','reviews','lapses','last','lastRating','lastGood']);
  verifyMap(m.checks,nm.checks,['total','correct','wrong','last','lastOK','lastWrong','lastSuccess','prevSuccess','answer','streak']);
  for(const k of ['enrolled','modes'])if(own(m,k)){
   if(!obj(m[k])||Object.entries(m[k]).some(([id,x])=>!own(nm[k],id)||nm[k][id]!==x))fail();
  }
  if(own(m,'runs')){if(!Array.isArray(m.runs)||m.runs.length!==nm.runs.length||m.runs.some((r,i)=>!obj(r)||['day','kind','total','score'].some(k=>r[k]!==nm.runs[i][k])))fail()}
 }
 if(v.profile){for(const k of ['name','classId','avatar','badge','motion'])if(own(v.profile,k)&&v.profile[k]!==n.profile[k])fail();n.profile={...v.profile,...n.profile}}
 if(v.calendar){n.calendar={...v.calendar,...n.calendar,entries:Object.fromEntries(Object.entries(n.calendar.entries).map(([k,r])=>[k,{...v.calendar.entries?.[k],...r}]))}}
 if(v.memory){n.memory={...v.memory,...n.memory,cards:Object.fromEntries(Object.entries(n.memory.cards).map(([k,r])=>[k,{...v.memory.cards?.[k],...r}])),checks:Object.fromEntries(Object.entries(n.memory.checks).map(([k,r])=>[k,{...v.memory.checks?.[k],...r}])),runs:n.memory.runs.map((r,i)=>({...v.memory.runs?.[i],...r}))}}
 // Preserve unknown additive top-level properties as data; they are not
 // interpreted by this version. Known normalized fields still take precedence.
 return {...v,...n};
}
function watchlistValue(v,ids){
 safeTree(v);if(!obj(v)||Object.entries(v).some(([k,x])=>!(ids.has(k)||/^sa-[a-f0-9]{32}$/.test(k))||x!==true))fail();
 return v;
}
function create({storage,key,section,decode,encode=JSON.stringify,owner=()=>null}){
 let raw=null,canonical=null,reason='',started=false,boundOwner=null;
 function read(){return storage.getItem(key)}
 function marker(){return storage.getItem(ownerKey(section))}
 function current(){return !!boundOwner&&owner()===boundOwner}
 function marked(){const k=marker();return k===null?null:JSON.parse(k)}
 function permitted(){const k=marked();return current()&&(k===null||k===boundOwner)}
 function owns(){return current()&&marked()===boundOwner}
 // A stale local draft is exportable only by the owner bound at boot.
 function canExport(){try{return started&&owns()}catch{return false}}
 function claim(){
  if(!permitted())return false;
  if(marker()===null)storage.setItem(ownerKey(section),JSON.stringify(boundOwner));
  return owns()
 }
 function knownBase(){return storage.getItem('kv-cloud-v1:'+boundOwner+':'+section)!==null||marker()!==null||storage.getItem(recoveryKey())==='1'}
 function setBaseline(v,text){canonical=encode(v);raw=text;reason='';started=true;return v}
 function parse(text){try{return {value:decode(text)}}catch{return null}}
 function boot(fresh){
  try{
   boundOwner=owner();raw=read();canonical=encode(fresh);started=true;
   if(!permitted()){reason='owner';return fresh}
   if(raw===null){const known=knownBase();if(!claim()){reason='owner';return fresh}if(known){reason='missing';return fresh}if(!owns()||read()!==null){reason='stale';return fresh}storage.setItem(key,canonical);return setBaseline(fresh,canonical)}
   const p=parse(raw);if(!p){reason=marker()===null?'unowned-corrupt':'corrupt';return fresh}
   if(marker()===null&&encode(p.value)!==canonical){reason='unowned';return fresh}
   if(!claim()){reason='owner';return fresh}
   return setBaseline(p.value,raw)
  }catch{reason='storage';started=true;return fresh}
 }
 function check(){if(!started||reason)return false;try{if(!owns()){reason='owner';return false}if(!same(read(),raw)){reason='stale';return false}return true}catch{reason='storage';return false}}
 function save(v){if(!check())return false;try{const next=encode(v);if(!parse(next)){reason='storage';return false}if(!check())return false;storage.setItem(key,next);setBaseline(v,next);return true}catch{reason='storage';return false}}
 function recoveryKey(){return 'kv-progress55-restored:'+boundOwner+':'+section}
 function needsChoice(){try{return owns()&&storage.getItem(recoveryKey())==='1'}catch{return false}}
 function clearChoice(){try{if(owns())storage.removeItem(recoveryKey())}catch{}}
 function markChoice(){if(!permitted())return false;storage.setItem(recoveryKey(),'1');return storage.getItem(recoveryKey())==='1'}
 function adopt(live){
  try{if(!['unowned','unowned-corrupt'].includes(reason)||!permitted()||!same(read(),raw)||dirty(live))return false;
   // Consent is durable before claim; interrupted adoption cannot upload.
   return markChoice()&&claim()
  }catch{return false}
 }
 function recoverable(){return ['missing','corrupt'].includes(reason)}
 function restoreFromFile(v,live,expected,expectedLive){
  try{if(!owns()){return false}if(read()!==expected){reason='stale';return false}if(encode(live)!==expectedLive)return false;
   if(recoverable()){
    if(raw!==expected||dirty(live)||!markChoice())return false;
    return apply(v,live,true)
   }
   return save(v)
  }catch{reason='storage';return false}
 }
 function dirty(v){try{return canonical!==encode(v)}catch{return true}}
 function apply(v,live,recover=false){
  try{
   if(recover){
    if(dirty(live)){reason='stale';return false}
    if(!recoverable()||read()!==raw||!owns())return false;
    if(!claim())return false;
   }else if(!check()||dirty(live)){if(!reason)reason='stale';return false}
   const next=encode(v);if(!parse(next)||!owns()||read()!==raw)return false;storage.setItem(key,next);setBaseline(v,next);return true
  }catch{reason='storage';return false}
 }
 function reload(live){try{if(dirty(live)){reason='stale';return null}if(!owns()){reason='owner';return null}const next=read();if(next===null){raw=null;reason='missing';return null}const p=parse(next);if(!p){raw=next;reason='corrupt';return null}return {value:setBaseline(p.value,next)}}catch{reason='storage';return null}}
 function disk(){try{if(!owns()||reason==='corrupt'||reason==='unowned')return null;const v=read();return v===null?null:parse(v)?.value||null}catch{return null}}
 function rawValue(){try{return owns()?read():null}catch{return null}}
 function exportRaw(){try{return reason==='corrupt'&&owns()&&read()===raw?raw:null}catch{return null}}
 return {boot,save,apply,reload,disk,check,dirty,restoreFromFile,adopt,exportRaw,canExport,needsChoice,clearChoice,reason:()=>reason,missing:()=>recoverable(),raw:rawValue}
}
function notice(doc,reason,exportDraft,reload,exportRaw,adopt){
 let bar=doc.getElementById('kv-progress55-notice');if(!reason){bar?.remove();return}if(!bar){bar=doc.createElement('section');bar.id='kv-progress55-notice';bar.setAttribute('role','alert');bar.style.cssText='position:relative;margin:10px;padding:12px;border:2px solid #e6a14a;border-radius:10px;background:#282016;color:#fff;z-index:20';doc.body.prepend(bar)}
 bar.replaceChildren();const t=doc.createElement('p');t.textContent=reason==='missing'?'Локальная копия прогресса отсутствует. Автоматическая отправка остановлена. Проверь облачную копию.':reason==='owner'?'Локальный прогресс другого аккаунта. Запись остановлена.':(reason==='unowned'||reason==='unowned-corrupt')?'Найден прогресс без подтверждённого владельца. Он не открыт и не отправляется. Подтверди принадлежность только если это твои данные.':reason==='corrupt'?'Структура локального прогресса не распознана. Исходные данные сохранены. Скачай оригинал перед явным восстановлением.':reason==='stale'?'Другая вкладка изменила прогресс. Несохранённые изменения остаются в текущем просмотре; прежние данные не перезаписаны.':'Запись прогресса не подтверждена. Несохранённые изменения остаются на экране.';bar.append(t);
 const button=(label,fn)=>{const b=doc.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;bar.append(b)};
 if(exportRaw)button('Скачать исходный JSON без изменений',exportRaw);
 if(adopt)button('Это мои данные — подтвердить владельца',adopt);
 if(exportDraft)button('Скачать текущий черновик',exportDraft);
 if(reload)button('Перезагрузить данные',()=>{if(doc.defaultView.confirm('Несохранённый черновик будет закрыт. Сначала скачай его, если он нужен. Продолжить?'))reload()});
}
const api={create,notice,academyValue,watchlistValue};root.KVProgress55=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
