(()=>{'use strict';
const API='https://acfqucatvygbniepmukd.supabase.co',KEY='sb_publishable_-uYIaO8ISbptPHubWyJ9xg_bQCZNDFY',SESSION='kv-cloud-session-v1',PATH='/storage/v1/object/authenticated/academy-private/academy-content.json',CACHE=window.KVPrivateCache;
const $=s=>document.querySelector(s), form=$('#gate-form'),unlock=$('#gate-unlock'), status=$('#gate-status'), retry=$('#gate-retry'), sw=$('#gate-switch'),password=$('#gate-password');let busy=false,opened=false;
window.addEventListener('storage',e=>{if(opened&&(e.key===SESSION||e.key===null)){
 let before;try{before=JSON.parse(e.oldValue)?.user?.id}catch{}
 if(!before||before!==session()?.user?.id)location.reload()
}});
const session=()=>{try{return JSON.parse(localStorage.getItem(SESSION)||'null')}catch{return null}};
const show=(text,error=false)=>{status.textContent=text;status.classList.toggle('error',error)};
function views(s,offline=false){form.hidden=!!s;unlock.hidden=!offline;retry.hidden=!s;sw.hidden=!s;}
function controls(disabled){for(const x of document.querySelectorAll('.gate-card button,.gate-card input'))x.disabled=disabled;}
const lock=(name,f)=>navigator.locks?.request?navigator.locks.request(name,f):f();
async function call(path,{token,method='GET',body}={}){const h={apikey:KEY};if(token)h.Authorization='Bearer '+token;if(body)h['Content-Type']='application/json';const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),path.includes('academy_media?')?60000:16000);try{const r=await fetch(API+path,{method,headers:h,body:body?JSON.stringify(body):undefined,cache:'no-store',credentials:'omit',redirect:'error',signal:ctl.signal});if(!r.ok){const e=new Error('HTTP '+r.status);e.http=r.status;throw e;}return await r.text()}finally{clearTimeout(timer)}}
function writeSession(raw){if(!raw?.access_token||!raw.refresh_token||!raw.user?.id)throw Error('Неверная сессия');const s={access_token:raw.access_token,refresh_token:raw.refresh_token,expires_at:raw.expires_at||Math.floor(Date.now()/1000)+(raw.expires_in||3600),user:{id:raw.user.id,email:raw.user.email||''}};localStorage.setItem(SESSION,JSON.stringify(s));return s;}
async function current(){return lock('kv-auth-refresh',async()=>{const s=session();if(!s)throw Error('Войди снова');if(s.expires_at>Date.now()/1000+60)return s;const v=JSON.parse(await call('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:s.refresh_token}}));if(session()?.user.id!==s.user.id)throw Error('Сессия изменена');return writeSession({...v,user:v.user||s.user})})}
function parse(raw){const data=JSON.parse(raw);if(data.format!=='kernvik-protected-content'||typeof data.pages?.academy!=='string'||typeof data.pages?.watchlist!=='string')throw Error('Несовместимый формат материалов');return data}
// Pin the two trusted HTML documents before executing their embedded scripts.
const approvedBundles=new Set(['6a78db7d37f767c9a12c44814e4f273468c5d04f4e45d83fa407f83662e39190']);
async function verified(raw){
 const data=parse(raw),bytes=new TextEncoder().encode(JSON.stringify([data.pages.academy,data.pages.watchlist]));
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(!approvedBundles.has(hash))throw Object.assign(Error('Версия материалов не подтверждена. Обнови сайт и повтори вход.'),{integrity:true});
 return data;
}
async function content(s){
 const media=call('/rest/v1/academy_media?select=bundle&limit=1',{token:s.access_token}).then(v=>JSON.parse(v)[0]?.bundle).catch(()=>null);
 let notesFailed=false;const notes=call('/rest/v1/academy_vault?select=bundle&limit=1',{token:s.access_token}).then(v=>JSON.parse(v)[0]?.bundle).catch(()=>{notesFailed=true;return null});
 const raw=await call(PATH,{token:s.access_token}),payload=await verified(raw);
 payload.vault=await notes;payload.media=await media;
 const m=payload.media;
 const complete=KV45.valid(m?.theory45)&&KVCDC.valid(m?.cdc34)&&KVHomelab.valid(m?.homelab33)&&KVCareer.valid(m?.career32,m?.company31)&&KVWork.validCompany31(m?.company31)&&KVWork.validVideos31(m?.saVideos31)&&KVWork.sysValid30(m?.sysadmin30,m?.sysadmin)&&KVWork.sysValid(m?.sysadmin)&&!!m&&m.english?.length===6&&m.englishLab?.topics?.length>0&&m.soc?.length>=6&&m.glossary?.length>=312&&m.review?.length===38&&m.review.every(x=>x?.length===7);
 if(!complete||!payload.vault||await KVNotes.check(payload.vault)!==186)notesFailed=true;
 if(session()?.user.id!==s.user.id)throw Error('Сессия изменена');
 return {get raw(){return JSON.stringify(payload)},payload,notesFailed};
}
async function leave(){try{const s=session();if(navigator.onLine&&s)await call('/auth/v1/logout?scope=local',{token:s.access_token,method:'POST'})}catch{}localStorage.removeItem(SESSION);try{await CACHE.clear()}catch{}location.reload()}
window.KVPrivateLogout=leave;
window.KVCheckCopy=async pw=>{
 const id=session()?.user?.id;
 if(!opened||!id||!await CACHE.exists(id))return null;
 if(!pw)return {};
 const data=await verified(await CACHE.load(id,pw));
 const lab=data.media?.englishLab;
 const words=new Set((data.media?.english||[]).flatMap(l=>l.words.map(w=>w[0])));
 for(const [,groups] of lab?.topics||[])for(const [pairs] of groups)for(const [term] of pairs)words.add(term);
 const parts=lab?.cases?.flatMap(c=>c.parts).filter(p=>p.lines?.length&&p.quiz?.length===2).length;
 return {theory45:KV45.valid(data.media?.theory45),cdc34:KVCDC.valid(data.media?.cdc34),homelab33:KVHomelab.valid(data.media?.homelab33),career32:KVCareer.valid(data.media?.career32,data.media?.company31),company31:KVWork.validCompany31(data.media?.company31),saVideos31:KVWork.validVideos31(data.media?.saVideos31),sysadmin30:KVWork.sysValid30(data.media?.sysadmin30,data.media?.sysadmin),sysadmin:KVWork.sysValid(data.media?.sysadmin),studio:KVWork.valid23(data.media?.labs23),beginner:KVWork.basicOK(data.media?.beginner),dstu:KVDstu.valid(data.media?.dstu27)&&KVDstu.readable(data.media?.dstu27),words:words.size,parts,notes:await window.KVNotes.check(data.vault),english:data.media?.english?.filter(l=>l.words?.length===8&&l.quiz?.length===3).length,terms:data.media?.glossary?.length,soc:data.media?.soc?.length,review:data.media?.review};
};
window.KVPrivateRefreshOffline=async pw=>{const s=session();if(!s||!navigator.onLine)throw Error('Требуется интернет');const raw=await lock('kv-auth-refresh',()=>call('/auth/v1/token?grant_type=password',{method:'POST',body:{email:s.user.email,password:pw}}));const auth=JSON.parse(raw);if(auth.user?.id!==s.user.id)throw Error('Аккаунт изменился');const next=writeSession(auth);const pack=await content(next),notesFailed=pack.notesFailed;if(notesFailed)throw Error("Конспекты не получены");const m=pack.payload.media,book=m?.dstu27;if(!KVWork.valid23(m?.labs23)||!KVWork.basicOK(m?.beginner)||!KVDstu.valid(book)||!KVDstu.readable(book))throw Error('Курс не получен');await CACHE.save(next.user.id,pw,pack.raw)};
// Keep browser/password-manager autofill away from content search. Preserve real typed queries.
function guardSearch(root=document){const seen=new WeakSet(),manual=new WeakSet(),selector='input[type="search"],input#q,input#query';
 function clear(el){const email=session()?.user?.email;if(email&&!manual.has(el)&&el.value.trim().toLowerCase()===email.toLowerCase()){el.value='';el.dispatchEvent(new Event('input',{bubbles:true}));}}
 function init(el){if(seen.has(el))return;seen.add(el);el.setAttribute('autocomplete','off');el.setAttribute('name','kernvik-content-search-'+(el.id||'field'));el.setAttribute('data-lpignore','true');el.setAttribute('data-1p-ignore','true');el.setAttribute('data-bwignore','true');el.setAttribute('data-form-type','other');el.setAttribute('autocapitalize','none');el.setAttribute('spellcheck','false');
  el.addEventListener('focus',()=>clear(el));
  el.addEventListener('beforeinput',e=>{if(e.isTrusted&&['insertText','insertCompositionText','insertFromPaste','deleteContentBackward','deleteContentForward'].includes(e.inputType))manual.add(el)});
  el.addEventListener('keydown',e=>{if(e.isTrusted&&e.key.length===1&&!e.ctrlKey&&!e.metaKey)manual.add(el)});el.addEventListener('paste',()=>manual.add(el));
  el.addEventListener('input',()=>{if(!manual.has(el))clear(el)},true);for(const n of [0,150,600,1500,3500])setTimeout(()=>{if(el.isConnected)clear(el)},n);
 }
 function scan(n){if(n.nodeType!==1&&n.nodeType!==9)return;if(n.matches?.(selector))init(n);n.querySelectorAll?.(selector).forEach(init)}
 scan(root);const ob=new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)scan(n)});ob.observe(root===document?document.body:root,{childList:true,subtree:true});
}
window.KVGuardSearch=guardSearch;
async function loadPage({payload}){if(location.pathname.endsWith('/watchlist.html'))history.replaceState(null,'','./#watchlist');const parsed=new DOMParser().parseFromString(payload.pages.academy,'text/html');if(!parsed.body)throw Error('Ошибка документа');
 const scripts=Array.from(parsed.querySelectorAll('script')).map(x=>({src:x.getAttribute('src'),code:x.textContent}));for(const s of parsed.querySelectorAll('script'))s.remove();
 const allowed=new Set(['assets/pwa.js','assets/sync-core.js','assets/cloud-sync.js']);for(const s of scripts)if(s.src&&!allowed.has(s.src))throw Error('Неожиданный скрипт');
 const pwaStatus=document.querySelector('.kv-status');document.documentElement.lang='ru';document.documentElement.dataset.theme=parsed.documentElement.dataset.theme||'dark';document.title=parsed.title;for(const old of document.head.querySelectorAll('link[rel=stylesheet],style'))if(old.getAttribute('href')!=='assets/pwa.css')old.remove();for(const n of parsed.head.querySelectorAll('style,link[rel=stylesheet]')){if(n.getAttribute('href')==='assets/pwa.css')continue;document.head.append(document.importNode(n,true));}
 document.body.replaceWith(document.importNode(parsed.body,true));if(pwaStatus)document.body.append(pwaStatus);window.KVProtected=true;opened=true;guardSearch();window.KVIntegrated.setup(payload.pages.watchlist,payload.media);window.KVNotes?.init(payload.vault);
 try{for(const s of scripts){if(s.src==='assets/pwa.js')continue;await new Promise((ok,no)=>{const node=document.createElement('script');let blob;if(s.src)node.src=s.src;else {const code=window.KVIntegrated.patchAcademy(s.code);blob=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));node.src=blob}node.onload=()=>{if(blob)URL.revokeObjectURL(blob);ok()};node.onerror=()=>{if(blob)URL.revokeObjectURL(blob);no(Error('Не удалось загрузить учебный интерфейс'))};document.body.append(node)})}}catch(e){document.body.textContent='Ошибка загрузки. Обнови страницу.';throw e;}
}
async function offline(s){if(!s){views(null);show('Войди с интернетом, чтобы создать офлайн-копию.',true);return;}const available=await CACHE.exists(s.user.id);views(s,available);show(available?'Доступна зашифрованная офлайн-копия.':'Офлайн-копия не создана. Подключись к интернету.',!available)}
async function resume(){if(busy||opened)return;const s=session();if(!s){views(null);show('');return}if(!navigator.onLine){await offline(s);return}busy=true;controls(true);views(s);show('Проверяем доступ…');try{const cur=await current();const pack=await content(cur);
 if(pack.notesFailed&&await CACHE.exists(cur.user.id)){await offline(cur);show('Материалы получены не полностью. Открой сохранённую копию по паролю.',true);return}
 await loadPage(pack)}catch(e){if(!opened){if(e.integrity){views(s);show(e.message,true)}else if(e.http>=500||e.http===408||e.http===429){await offline(s)}else if(e.http){show('Доступ не подтверждён ('+e.http+'). Войди снова или проверь разрешения в Supabase.',true);views(s)}else{await offline(s)}}}finally{busy=false;if(!opened)controls(false)}}
form.onsubmit=async e=>{e.preventDefault();if(busy)return;busy=true;controls(true);const pw=password.value,keep=$('#gate-offline').checked;show('Проверяем аккаунт…');try{const auth=JSON.parse(await lock('kv-auth-refresh',()=>call('/auth/v1/token?grant_type=password',{method:'POST',body:{email:$('#gate-email').value.trim(),password:pw}})));const s=writeSession(auth);const bundle=await content(s);if(keep){show('Шифруем офлайн-копию…');try{if(bundle.notesFailed||!KVWork.valid23(bundle.payload.media?.labs23)||!KVWork.basicOK(bundle.payload.media?.beginner)||!KVDstu.valid(bundle.payload.media?.dstu27)||!KVDstu.readable(bundle.payload.media?.dstu27))throw Error('Курс не получен');await CACHE.save(s.user.id,pw,bundle.raw)}catch{show('Не удалось сохранить офлайн-копию; онлайн-доступ работает.',true)}}password.value='';password.type='password';await loadPage(bundle)}catch(e){if(!opened){password.value='';views(session());show(e.integrity?e.message:e.http===400?'Не удалось войти: проверь email и пароль.':e.http?'Доступ не подтверждён ('+e.http+').':'Не удалось подключиться. Проверь интернет.',true)}}finally{busy=false;if(!opened)controls(false)}};
unlock.onsubmit=async e=>{e.preventDefault();if(busy)return;busy=true;controls(true);const field=$('#gate-offline-password');try{const s=session();if(!s)throw Error('no session');let raw=await CACHE.load(s.user.id,field.value);if(navigator.onLine){try{const online=await current();if(online.user.id!==s.user.id)throw Error('Сессия изменена');const fresh=await content(online);if(!fresh.notesFailed&&KVWork.valid23(fresh.payload.media?.labs23)&&KVWork.basicOK(fresh.payload.media?.beginner)&&KVDstu.valid(fresh.payload.media?.dstu27)&&KVDstu.readable(fresh.payload.media?.dstu27)){const candidate=fresh.raw;await CACHE.save(online.user.id,field.value,candidate);raw=candidate}}catch(e){if((e.http&&e.http<500&&e.http!==408&&e.http!==429)||e.integrity)throw e;}}field.value='';if(session()?.user.id!==s.user.id)throw Error('Сессия изменена');await loadPage({payload:await verified(raw)})}catch(e){field.value='';show(e.integrity?e.message:e.http?'Сервер отклонил доступ. Офлайн-вход не разрешён.':'Не удалось открыть копию. Проверь пароль.',true)}finally{busy=false;if(!opened)controls(false)}};
const toggle=$('#gate-password-toggle');if(toggle)toggle.onclick=()=>{const reveal=password.type==='password';password.type=reveal?'text':'password';toggle.textContent=reveal?'Скрыть':'Показать';toggle.setAttribute('aria-pressed',String(reveal));toggle.setAttribute('aria-label',reveal?'Скрыть пароль':'Показать пароль')};retry.onclick=resume;sw.onclick=leave;window.addEventListener('storage',e=>{if((e.key===SESSION||e.key===null)&&!session()&&opened){CACHE.clear().catch(()=>{}).finally(()=>location.reload())}});window.addEventListener('pageshow',e=>{if(e.persisted&&opened)location.reload()});window.addEventListener('online',()=>{if(!opened)resume()});resume();
})();
