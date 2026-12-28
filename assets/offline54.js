/* Device-only shift checklist. No content, credentials, file paths or progress in its preference. */
(function(root){'use strict';
const MAX=12, vid=id=>typeof id==='string'&&/^(?:[a-f0-9]{32}|[\w-]{11})$/i.test(id),lesson=id=>typeof id==='string'&&/^(?:lesson\/(?:[1-9]|[12]\d|3[0-8])|sysadmin\/lesson-(?:\d|[1-9]\d|1[012]\d)|dstu\/read\/(?:\d|[1-6]\d|7[0-4])\/0|english\/day(?:\d|[12]\d)|english\/it[0-5]|english\/terms(?:\d|1\d|2[0-2]))$/.test(id);
const lessonCodes=new Set(['ready','partial','audio','aggregate','missing','unknown','catalog']),videoCodes=new Set(['manual','termux','unreadable','marked','queued','unlinked','missing','unknown','catalog']),shellCodes=new Set(['ok','bad','unknown']);
const uniq=(v,valid)=>Array.isArray(v)?[...new Set(v.filter(valid))].slice(0,MAX):[];
function rows(v,valid,codes){const seen=new Set();return Array.isArray(v)?v.filter(x=>x&&valid(x.id)&&codes.has(x.status)&&!seen.has(x.id)&&seen.add(x.id)).slice(0,MAX).map(x=>({id:x.id,status:x.status})):[]}
function state(raw){
 const s={revision:1,lessons:[],videos:[],checked:null};
 if(raw?.revision!==1)return s;
 s.lessons=uniq(raw.lessons,lesson);s.videos=uniq(raw.videos,vid);
 const c=raw.checked;
 if(c&&Number.isSafeInteger(c.at)&&c.at>0&&c.at<=Date.now()+60000)s.checked={at:c.at,lessons:rows(c.lessons,lesson,lessonCodes),videos:rows(c.videos,vid,videoCodes),shell:shellCodes.has(c.shell)?c.shell:'unknown',unlinked:Number.isInteger(c.unlinked)&&c.unlinked>=0&&c.unlinked<=100000?c.unlinked:null};
 return s
}
const key=owner=>'kv-offline54:'+owner;
function currentOwner(storage){try{return JSON.parse(storage.getItem('kv-cloud-session-v1')||'null')?.user?.id||null}catch{return null}}
function load(storage,owner){try{return state(JSON.parse(storage.getItem(key(owner))||'null'))}catch{return state(null)}}
function store(storage,owner,value){if(!owner||currentOwner(storage)!==owner)return false;try{storage.setItem(key(owner),JSON.stringify(state(value)));return true}catch{return false}}
function lessonStatus(id,data,known=true){
 if(!known)return 'catalog';
 if(!data)return 'missing';
 if(id.startsWith('lesson/'))return data.theory45&&data.theory46?'ready':'partial'; // signed HTML contains the base core lesson.
 if(id.startsWith('sysadmin/'))return data.sysadmin30?(data.sysadmin46?'ready':'partial'):(Number(id.split('-').at(-1))<36&&data.sysadmin?'partial':'missing');
 if(id.startsWith('dstu/'))return data.dstu?'ready':'missing';
 if(id.startsWith('english/day'))return data.beginner===true?'audio':'missing';
 if(id.startsWith('english/it'))return data.english===6?'ready':'missing';
 if(id.startsWith('english/terms'))return data.words===500?'aggregate':'unknown';
 return 'unknown';
}
function catalogList(v){const out=new Map();for(const x of Array.isArray(v)?v:[]){if(vid(x?.id)&&typeof x.title==='string'&&x.title.trim()&&['ib','sysadmin'].includes(x.track))out.set(x.id,{id:x.id,title:x.title.slice(0,300),track:x.track,mirror:/^[a-f0-9]{32}$/i.test(x.mirror||'')?x.mirror:null})}return out}
function readJSON(storage,k,fallback){try{return JSON.parse(storage.getItem(k)||'null')??fallback}catch{return fallback}}
function videoFlags(storage,owner){return {marks:new Set(uniqAll(readJSON(storage,'kernvik:local-video:v1',[]),vid)),queue:new Set(uniqAll(readJSON(storage,'kv-queue22:'+owner,{}).ids,vid)),bindings:readJSON(storage,'kv-offline-links-v1',{})}}
function uniqAll(v,valid){return Array.isArray(v)?[...new Set(v.filter(valid))].slice(0,10000):[]}
const rawId=x=>typeof x==='string'&&/^(?:file-[a-f0-9]{64}|[\w-]{11}|[a-f0-9]{32})$/i.test(x);
const ticketId=x=>typeof x==='string'&&/^[\w-]{32}$/.test(x);
function norm(s){return String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/g,' ').replace(/\btelegram\b/g,'телеграм').replace(/ разбор /g,' ').trim().split(' ').map(w=>w.length>3?w.replace(/(ий|ия|ей|ы|и)$/,''):w).join(' ')}
// Only an exact catalog ID, known mirror or an explicit existing binding is
// a verified association. Same-title candidates are reported, not auto-bound.
function associate(result,catalog,bindings){
 if(!result||Array.isArray(result)||typeof result!=='object')throw Error('invalid list');
 const aliases=new Map(),names=new Map(),found=new Map(),candidates=new Set();let unlinked=0;
 for(const [id,x] of catalog){if(x.mirror)aliases.set(x.mirror,id);const n=norm(x.title);names.set(n,names.has(n)?null:id)}
 for(const [raw,ticket] of Object.entries(result)){
  if(!rawId(raw)||!ticketId(ticket))continue;
  const direct=aliases.get(raw)||raw;
  const manual=Object.prototype.hasOwnProperty.call(bindings||{},raw)?bindings[raw]:null;
  const id=catalog.has(direct)?direct:catalog.has(manual)?manual:null;
  if(id){if(!found.has(id))found.set(id,ticket);else unlinked++;continue}
  unlinked++;
  const entry=result._metadata?.[raw],name=Array.isArray(entry)&&typeof entry[0]==='string'?entry[0]:'';
  const title=name.replace(/\.[^.]+$/,'').replace(/\s*\[[\w-]+\]$/,'').replace(/\s+\d{3,4}p$/i,'').trim(),label=norm(title);
  if(raw.startsWith('file-')&&label.length>=10&&names.get(label))candidates.add(names.get(label));
 }
 return {found,candidates,unlinked}
}
const localURL='http://127.0.0.1:38671/';
function timeout(){if(typeof AbortSignal!=='undefined'&&typeof AbortSignal.timeout==='function')return AbortSignal.timeout(6000);if(typeof AbortController!=='undefined'){const c=new AbortController();setTimeout(()=>c.abort(),6000);return c.signal}throw Error('timeout unavailable')}
function get(fetcher,path,headers){return fetcher(localURL+path,{headers,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:timeout()})}
async function prefix(fetcher,ticket){
 if(!ticketId(ticket))return false;
 let response,reader;
 try{
  response=await get(fetcher,'play/'+ticket,{Range:'bytes=0-31'});
  const rawRange=response.headers?.get?.('Content-Range'),range=/^bytes 0-(\d+)\/(\d+|\*)$/.exec(rawRange||''),length=Number(response.headers?.get?.('Content-Length'));
  // Existing CORS bridge exposes Content-Length but not Content-Range.
  // Never read a full 200 response; enforce a short declared 206 body and, when exposed, the exact range.
  if(response.status!==206||!Number.isInteger(length)||length<1||length>32||rawRange&&(!range||+range[1]+1!==length)||!response.body?.getReader)return false;
  reader=response.body.getReader();
  const part=await reader.read();
  return !part.done&&part.value?.byteLength>0&&part.value.byteLength<=length;
 }catch{return false}finally{try{if(reader)await reader.cancel();else await response?.body?.cancel()}catch{}}
}
async function checkVideos({ids,catalog,storage,owner,manual,fetcher,active}){
 if(!ids.length)return {results:[],unlinked:null};
 let manualRows={};try{manualRows=await manual(ids)||{}}catch{}
 if(!active())return null;
 const flags=videoFlags(storage,owner),token=storage.getItem('kv-tablet-key-v1');
 let map=null,bridgeError=false;
 // Explicit check only. No pairing, scan that writes marks, or non-local fetch.
 if(ids.some(id=>catalog.has(id)&&manualRows[id]!=='manual')&&typeof token==='string'&&/^[a-zA-Z0-9_-]{24}$/.test(token)){
  try{const bridge=root.KVTermux55;if(!bridge)throw Object.assign(Error('Termux proof unavailable'),{code:'TERMUX_PROOF'});const res=await bridge.request(fetcher,token,'videos',{timeoutMs:12000,active:()=>active()&&storage.getItem('kv-tablet-key-v1')===token});if(res.ok)map=associate(await res.json(),catalog,flags.bindings);else if(res.status===403)bridgeError=true}catch(e){bridgeError=e?.code==='TERMUX_PROOF'}
 }
 if(!active())return null;
 if(storage.getItem('kv-tablet-key-v1')!==token)map=null;
 const results=[];
 for(const id of ids){
  if(!active())return null;
  let status='unknown';
  if(!catalog.has(id))status='catalog';
  else if(manualRows[id]==='manual')status='manual';
  else if(map?.found.has(id)&&storage.getItem('kv-tablet-key-v1')===token){const readable=await prefix(fetcher,map.found.get(id));if(storage.getItem('kv-tablet-key-v1')!==token){map=null;bridgeError=true;status='unknown'}else status=readable?'termux':'unreadable'}
  else if(manualRows[id]==='unreadable')status='unreadable';
  else if(map?.candidates.has(id))status='unlinked';
  else if(flags.queue.has(id))status='queued';
  else if(flags.marks.has(id))status='marked';
  else if(map)status='missing';
  if(!active())return null;results.push({id,status})
 }
 if(storage.getItem('kv-tablet-key-v1')!==token){for(const item of results)if(item.status==='termux')item.status='unknown';map=null;bridgeError=true}
 return {results,unlinked:map?.unlinked??null,bridgeError}
}
const texts={
 ready:'Урок подтверждён в сохранённой копии',partial:'Базовый урок в копии; новые дополнения не подтверждены',audio:'Урок и материалы озвучки сохранены; проверь реальное воспроизведение вручную',aggregate:'Подтверждён общий словарь; выбранная тема отдельно не проверена',missing:'Не найден в подтверждённой копии / папке',unknown:'Не удалось подтвердить',catalog:'Не найден в текущем каталоге',
 manual:'Начало ручного файла читается в текущем сеансе',termux:'Начало файла Termux читается',unreadable:'Файл найден, но чтение начала не подтверждено',marked:'Есть отметка, файл не подтверждён',queued:'В очереди, файл не подтверждён',unlinked:'Есть кандидат без подтверждённой привязки'
};
function render(host,{owner,lessons,catalog,storage=root.localStorage,checkCopy,checkShell,manual=async()=>({}),fetcher=root.fetch.bind(root),now=Date.now}){
 const lc=new Map((Array.isArray(lessons)?lessons:[]).filter(x=>lesson(x?.id)&&typeof x.title==='string').map(x=>[x.id,x])),vc=catalogList(catalog);
 let value=load(storage,owner),busy=false,generation=0;
 const active=()=>host.isConnected&&currentOwner(storage)===owner;
 const doc=host.ownerDocument,el=(p,t,v)=>{const a=doc.createElement(t);if(v!=null)a.textContent=String(v);p.append(a);return a},button=(p,t,fn)=>{const b=el(p,'button',t);b.type='button';b.onclick=fn;return b},link=(p,t,href)=>{const a=el(p,'a',t);a.href='#'+href;a.className='btn';return a};
 host.className='card';el(host,'h2','Подготовить смену');el(host,'p','Выбери уроки и ролики на ближайшее занятие. Проверка не обновляет сайт, ничего не скачивает и не удаляет. До 12 уроков и 12 видео; список хранится только на этом устройстве.');el(host,'p','Видео выбираются из доступного каталога с поддерживаемой привязкой YT/RUTUBE. Другие источники (например VK) и непривязанные файлы проверяй отдельно в видеотеке.');
 const choices=el(host,'div'),selected=el(host,'div'),result=el(host,'div'),form=el(host,'form');form.autocomplete='off';
 const input=el(form,'input');input.type='password';input.autocomplete='off';input.placeholder='Пароль офлайн-копии (для уроков)';input.setAttribute('aria-label','Пароль офлайн-копии для смены');
 const submit=el(form,'button','Проверить выбранное');submit.type='submit';submit.className='primary';
 const status=el(host,'p');status.setAttribute('role','status');
 el(host,'p','После проверки включи авиарежим и отключи Wi-Fi, закрой Академию и открой с иконки. Войди офлайн, открой нужный урок и запусти выбранное видео. После перезагрузки планшета проверь Termux заново. Чтение начала не гарантирует полное воспроизведение или работу кодека. Ручной файл нужно повторно выбрать после перезапуска браузера.');
 const actions=el(host,'div');actions.className='actions';link(actions,'Менеджер загрузок','watchlist');link(actions,'Все проверки','ready');
 const select=(kind,map,label)=>{const wrap=el(choices,'div'),l=el(wrap,'label',label),s=el(l,'select');s.setAttribute('aria-label',label);el(s,'option','Выбери').value='';for(const [id,x] of map)el(s,'option',(x.track?x.track==='sysadmin'?'Сисадминство · ':'ИБ · ':'')+x.title).value=id;button(wrap,'Добавить',()=>{if(!active()||busy||!s.value||!map.has(s.value)||value[kind].includes(s.value))return;if(value[kind].length>=MAX){status.textContent='Достигнут предел списка.';return}value[kind].push(s.value);s.value='';changed()});return s};
 select('lessons',lc,'Урок на смену');select('videos',vc,'Видео на смену');
 function changed(){generation++;if(!store(storage,owner,value))status.textContent='Список действует в текущем сеансе: сохранение не подтверждено.';else status.textContent='Список сохранён; проверь выбранное заново.';draw()}
 function openVideo(p,id,title,row){const a=link(p,'Открыть в видеотеке',row?.track==='sysadmin'?'watchlist/sysadmin':'watchlist');a.onclick=()=>{root.KVVideo54=id};}
 function draw(){
  selected.replaceChildren();result.replaceChildren();
  for(const [kind,map,label] of [['lessons',lc,'Уроки'],['videos',vc,'Видео']]){
   el(selected,'h3',label+' · '+value[kind].length+'/'+MAX);
   for(const id of value[kind]){const x=map.get(id),item=el(selected,'div');el(item,'strong',x?.title||'Нет в текущем каталоге · '+id);
    if(x){if(kind==='lessons')link(item,'Открыть урок',id);else openVideo(item,id,x.title,x)}
    button(item,'Убрать из списка',()=>{if(!active()||busy)return;value[kind]=value[kind].filter(k=>k!==id);changed()});
   }
  }
  input.required=value.lessons.length>0;
  input.disabled=busy||!value.lessons.length;
  submit.disabled=busy||!value.lessons.length&&!value.videos.length;
  const c=value.checked;if(!c)return;
  const same=JSON.stringify(value.lessons)===JSON.stringify(c.lessons.map(x=>x.id))&&JSON.stringify(value.videos)===JSON.stringify(c.videos.map(x=>x.id));
  el(result,'h3','Последняя проверка · '+new Date(c.at).toLocaleString('ru-RU'));
  el(result,'p',same?'Исторический результат для текущего списка. Проверь заново перед выходом.':'Это результат предыдущего списка, не текущего выбора.');
  el(result,'p','Оболочка: '+({ok:'контрольные суммы совпали',bad:'не подтверждена',unknown:'проверка недоступна'}[c.shell])+'.');
  for(const [list,map] of [[c.lessons,lc],[c.videos,vc]])for(const x of list)el(result,'p',(map.get(x.id)?.title||x.id)+' · '+(list===c.videos&&x.status==='missing'?'В проверенной папке Termux не найден; ручной файл не подтверждён':texts[x.status]));
  if(c.unlinked!==null)el(result,'p','Файлы без однозначной привязки / лишние копии в папке Termux: '+c.unlinked+'. Проверь «Непривязанные» в видеотеке.');
 }
 form.onsubmit=async e=>{
  e.preventDefault();if(!active()||busy||(!value.lessons.length&&!value.videos.length))return;
  let pw=input.value;input.value='';if(value.lessons.length&&!pw){status.textContent='Введи пароль офлайн-копии.';return}
  busy=true;const run=++generation,ids=[...value.lessons],vids=[...value.videos],valid=()=>active()&&run===generation;draw();status.textContent='Проверяю выбранные материалы…';
  let shell='unknown',data=null,lessonFailed=false;
  try{const check=await checkShell();shell=check?.count===check?.total&&check.total>0?'ok':'bad'}catch{}
  if(!valid())return;
  if(ids.length){try{data=await checkCopy(pw)}catch{lessonFailed=true}finally{pw=''}}else pw='';
  if(!valid())return;
  const checkedLessons=ids.map(id=>({id,status:lc.has(id)&&lessonFailed?'unknown':lessonStatus(id,data,lc.has(id))}));
  let vv;try{vv=await checkVideos({ids:vids,catalog:vc,storage,owner,manual,fetcher,active:valid})}catch{vv={results:vids.map(id=>({id,status:'unknown'})),unlinked:null}}
  if(!valid()||!vv)return;
  value.checked={at:now(),lessons:checkedLessons,videos:vv.results,shell,unlinked:vv.unlinked};busy=false;
  const saved=store(storage,owner,value);draw();status.textContent=(lessonFailed?'Пароль или копия не подтверждены; видео проверены отдельно. ':'Проверка завершена. ')+(saved?'Дата записана на этом устройстве.':'Дата доступна только в текущем сеансе.')+(vv.bridgeError?' '+(root.KVTermux55?.HELP||'Подлинность службы Termux не подтверждена; обнови загрузчик и повтори --pair.'):'');
 };
 draw()
}
const api=Object.freeze({state,key,load,store,currentOwner,lessonStatus,catalogList,associate,prefix,checkVideos,render});
root.KVOffline54=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
