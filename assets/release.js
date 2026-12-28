/* One source of truth for the installed web release. Curriculum editions keep their own labels. */
(function(root){'use strict';
const version='6.3.1',name='KERNVIK Security Academy',watchlistTitle='KERNVIK — Видеотека';
function apply(doc){
 if(!doc?.querySelectorAll)return;
 const marks=[...doc.querySelectorAll('[data-kv-release]')];
 // The signed 3.2 textbook HTML must stay byte-for-byte unchanged. Update only its
 // exact obsolete sidebar branding after the verified document is mounted.
 const legacy=[...doc.querySelectorAll('#sidebar span')].find(el=>/^Web\s*·\s*v3\.2\s+Private$/i.test(el.textContent.trim()));
 if(legacy&&!marks.includes(legacy)){legacy.setAttribute('data-kv-release','sidebar');marks.push(legacy)}
 for(const el of marks){const kind=el.getAttribute('data-kv-release');el.textContent=kind==='sidebar'?'Web · v'+version+' Private':'Версия '+version;el.setAttribute('aria-label','Версия сайта '+version);el.classList?.add('kv-release')}
}
const api=Object.freeze({version,name,watchlistTitle,apply});root.KVRelease=api;
if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
