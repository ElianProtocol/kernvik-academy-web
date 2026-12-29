/* Beginner glossary matching; definitions are supplied only by the authenticated
   private media bank. No network requests, persistent data, or progress updates. */
(function(root){'use strict';
const rows=[
["IP","IP[- ]адрес(?:а|у|ом|е|ы|ов|ами|ах)?|IP"],
["MAC","MAC[- ]адрес(?:а|у|ом|е|ы|ов|ами|ах)?|MAC"],
["IPv4","IPv4"],
["IPv6","IPv6"],
["DNS","DNS"],
["DHCP","DHCP"],
["ARP","ARP"],
["NAT","NAT"],
["PAT","PAT"],
["TCP","TCP"],
["UDP","UDP"],
["ICMP","ICMP"],
["HTTP","HTTP"],
["HTTPS","HTTPS"],
["TLS","TLS"],
["QUIC","QUIC"],
["SSH","SSH"],
["RDP","RDP"],
["FTP","FTP"],
["SFTP","SFTP"],
["SMTP","SMTP"],
["IMAP","IMAP"],
["POP3","POP3"],
["NTP","NTP"],
["SMB","SMB"],
["LDAP","LDAP"],
["VPN","VPN"],
["LAN","LAN"],
["WAN","WAN"],
["VLAN","VLAN"],
["OSI","OSI"],
["CIDR","CIDR"],
["MTU","MTU"],
["TTL","TTL"],
["RTT","RTT"],
["SYN","SYN"],
["ACK","ACK"],
["FIN","FIN"],
["RST","RST"],
["AAAA","AAAA"],
["CNAME","CNAME"],
["MX","MX"],
["PTR","PTR"],
["SRV","SRV"],
["SPF","SPF"],
["DKIM","DKIM"],
["DMARC","DMARC"],
["API","API"],
["URL","URL"],
["JSON","JSON"],
["CSV","CSV"],
["HTML","HTML"],
["CSS","CSS"],
["JavaScript","JavaScript|JS"],
["SQL","SQL"],
["NULL","NULL"],
["JOIN","JOIN"],
["SELECT","SELECT"],
["WHERE","WHERE"],
["GROUP BY","GROUP BY"],
["ORDER BY","ORDER BY"],
["HAVING","HAVING"],
["PRIMARY KEY","PRIMARY KEY|первичн(?:ый|ого|ому|ым|ом) ключ"],
["FOREIGN KEY","FOREIGN KEY|внешн(?:ий|его|ему|им|ем) ключ"],
["COMMIT","COMMIT"],
["ROLLBACK","ROLLBACK"],
["DDL","DDL"],
["DML","DML"],
["ACID","ACID"],
["CPU","CPU|процессор(?:а|у|ом|е|ы|ов|ами|ах)?"],
["RAM","RAM|оперативн(?:ая|ой|ую|ые) памят(?:ь|и)"],
["SSD","SSD"],
["HDD","HDD"],
["SATA","SATA"],
["NVMe","NVMe"],
["UEFI","UEFI"],
["BIOS","BIOS"],
["USB","USB"],
["RAID","RAID"],
["SMART","S.M.A.R.T.|SMART"],
["NAS","NAS"],
["SAN","SAN"],
["VM","VM|виртуальн(?:ая|ой|ую|ые|ых) машин(?:а|ы|е|у|ой|ам|ах)"],
["Гипервизор","гипервизор(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Контейнер","контейнер(?:а|у|ом|е|ы|ов|ами|ах)?"],
["PID","PID"],
["UID","UID"],
["GID","GID"],
["ACL","ACL"],
["NTFS","NTFS"],
["ext4","ext4"],
["systemd","systemd"],
["sudo","sudo"],
["root","root"],
["chmod","chmod"],
["chown","chown"],
["journalctl","journalctl"],
["systemctl","systemctl"],
["Active Directory","Active Directory|AD DS|AD"],
["DC","DC"],
["OU","OU"],
["GPO","GPO"],
["SID","SID"],
["UAC","UAC"],
["ACE","ACE"],
["DACL","DACL"],
["SACL","SACL"],
["Kerberos","Kerberos"],
["KDC","KDC"],
["TGT","TGT"],
["AGDLP","AGDLP"],
["MFA","MFA|многофакторн(?:ая|ой|ую) аутентификаци(?:я|и|ю)"],
["2FA","2FA"],
["SOC","SOC"],
["SIEM","SIEM"],
["EDR","EDR"],
["IDS","IDS"],
["IPS","IPS"],
["NDR","NDR"],
["WAF","WAF"],
["CVE","CVE"],
["CVSS","CVSS"],
["CWE","CWE"],
["CIA","CIA"],
["CSRF","CSRF"],
["XSS","XSS"],
["SHA-256","SHA-256"],
["KDF","KDF"],
["AES","AES"],
["HMAC","HMAC"],
["PKI","PKI"],
["MITM","MITM"],
["IOC","IOC"],
["TTP","TTP"],
["SLA","SLA"],
["SLO","SLO"],
["RPO","RPO"],
["RTO","RTO"],
["UTC","UTC"],
["L1 / L2 / L3","L1|L2|L3"],
["UTF-8","UTF-8"],
["UUID","UUID"],
["UML","UML"],
["MVC","MVC"],
["ERP","ERP"],
["DMA","DMA"],
["DRAM","DRAM"],
["TLB","TLB"],
["VBA","VBA"],
["Пакет","пакет(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Кадр","кадр(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Маршрутизатор","маршрутизатор(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Коммутатор","коммутатор(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Шлюз","шлюз(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Подсеть","подсет(?:ь|и|ью|ей|ям|ями|ях)"],
["Маска подсети","маск(?:а|и|е|у|ой) подсети"],
["Префикс","префикс(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Broadcast","broadcast|широковещательн(?:ый|ого|ому|ым|ом) адрес"],
["Unicast","unicast"],
["Multicast","multicast"],
["Маршрут","маршрут(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Порт","порт(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Интерфейс","интерфейс(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Протокол","протокол(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Топология","топологи(?:я|и|ю|ей|ям)"],
["Сегмент","сегмент(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Коллизия","коллизи(?:я|и|ю|ей|ям|ями)"],
["Инкапсуляция","инкапсуляци(?:я|и|ю|ей)"],
["Домен","домен(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Кэш","(?:кэш|кеш)(?:а|у|ем|е|и|ей)?"],
["Дедупликация","дедупликаци(?:я|и|ю|ей)"],
["Аутентификация","аутентификаци(?:я|и|ю|ей)"],
["Авторизация","авторизаци(?:я|и|ю|ей)"],
["Идентификация","идентификаци(?:я|и|ю|ей)"],
["Привилегия","привилеги(?:я|и|ю|ей|ям|ями|ях)"],
["Токен","токен(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Хеширование","х[еэ]шировани(?:е|я|ю|ем)"],
["Хеш","х[еэ]ш(?:а|у|ем|е|и|ей)?"],
["Шифрование","шифровани(?:е|я|ю|ем)"],
["Сертификат","сертификат(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Уязвимость","уязвимост(?:ь|и|ью|ей|ям|ями|ях)"],
["Эксплойт","эксплойт(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Фишинг","фишинг(?:а|у|ом|е)?"],
["Инцидент","инцидент(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Лог","лог(?:а|у|ом|е|и|ов|ами|ах)?|журнал(?:а|у|ом|е|ы|ов|ами|ах)? событий"],
["Корреляция","корреляци(?:я|и|ю|ей)"],
["Эскалация","эскалаци(?:я|и|ю|ей)"],
["Патч","патч(?:а|у|ем|е|и|ей)?"],
["Бэкап","б[эе]кап(?:а|у|ом|е|ы|ов|ами|ах)?|резервн(?:ая|ой|ую|ые|ых) копи(?:я|и|ю|ей|ям|ями)"],
["Снапшот","снапшот(?:а|у|ом|е|ы|ов|ами|ах)?|snapshot"],
["Репликация","репликаци(?:я|и|ю|ей)"],
["Кластер","кластер(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Дистрибутив","дистрибутив(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Ядро","ядр(?:о|а|у|ом|е)"],
["Демон","демон(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Файловая система","файлов(?:ая|ой|ую|ые|ых) систем(?:а|ы|е|у|ой|ам|ами|ах)"],
["Транзакция","транзакци(?:я|и|ю|ей|ям|ями|ях)"],
["СУБД","СУБД"],
["Нормализация","нормализаци(?:я|и|ю|ей)"],
["Алгоритм","алгоритм(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Рекурсия","рекурси(?:я|и|ю|ей)"],
["Итерация","итераци(?:я|и|ю|ей|ям|ями|ях)"],
["Компилятор","компилятор(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Интерпретатор","интерпретатор(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Гиперпараметр","гиперпараметр(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Переобучение","переобучени(?:е|я|ю|ем)"],
["Регрессия","регресси(?:я|и|ю|ей)"],
["Классификация","классификаци(?:я|и|ю|ей)"],
["Кластеризация","кластеризаци(?:я|и|ю|ей)"],
["Нейронная сеть","нейронн(?:ая|ой|ую|ые|ых) сет(?:ь|и|ью|ей)"],
["Градиент","градиент(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Местоимение","местоимени(?:е|я|ю|ем|й|ями)"],
["Артикль","артикл(?:ь|я|ю|ем|и|ей|ями)"],
["Подлежащее","подлежащ(?:ее|его|ему|им|ем)"],
["Сказуемое","сказуем(?:ое|ого|ому|ым|ом)"],
["Инфинитив","инфинитив(?:а|у|ом|е|ы|ов)?"],
["Герундий","герунди(?:й|я|ю|ем|и)"],
["Модальный глагол","модальн(?:ый|ого|ому|ым|ом|ые|ых) глагол(?:а|ы|ов)?"],
["Present Simple","Present Simple"],
["Past Simple","Past Simple"],
["Present Continuous","Present Continuous"],
["Present Perfect","Present Perfect"],
["POST","POST"],
["Прошивка","прошивк(?:а|и|е|у|ой|ам|ами|ах)"],
["Драйвер","драйвер(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Материнская плата","материнск(?:ая|ой|ую) плат(?:а|ы|е|у|ой)"],
["Накопитель","накопител(?:ь|я|ю|ем|е|и|ей|ями|ях)"],
["Загрузчик","загрузчик(?:а|у|ом|е|и|ов|ами|ах)?"],
["GPT","GPT"],
["MBR","MBR"],
["Гипотеза","гипотез(?:а|ы|е|у|ой|ам|ами|ах)"],
["Диагностика","диагностик(?:а|и|е|у|ой)"],
["Воспроизводимость","воспроизводимост(?:ь|и|ью)"],
["Базовая линия","baseline|базов(?:ая|ой|ую) лини(?:я|и|ю|ей)"],
["Симптом","симптом(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Терминал","терминал(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Shell","shell|командн(?:ая|ой|ую) оболочк(?:а|и|е|у|ой)"],
["Переменная окружения","переменн(?:ая|ой|ую|ые|ых) окружения"],
["Абсолютный путь","абсолютн(?:ый|ого|ому|ым|ом) пут(?:ь|и|ём)"],
["Относительный путь","относительн(?:ый|ого|ому|ым|ом) пут(?:ь|и|ём)"],
["Монтирование","монтировани(?:е|я|ю|ем)"],
["Сокет","сокет(?:а|у|ом|е|ы|ов|ами|ах)?|socket"],
["Бит","бит(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Байт","байт(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Мегабит","мегабит(?:а|у|ом|е|ы|ов)?|Мбит"],
["Мегабайт","мегабайт(?:а|у|ом|е|ы|ов)?|МБ"],
["Двоичная система","двоичн(?:ая|ой|ую) систем(?:а|ы|е|у|ой)"],
["Разряд","разряд(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Регистр процессора","регистр(?:а|у|ом|е|ы|ов|ами|ах)? процессора"],
["АЛУ","АЛУ"],
["Операнд","операнд(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Булева логика","булев(?:а|ой|у) логик(?:а|и|е|у|ой)"],
["Предикат","предикат(?:а|у|ом|е|ы|ов|ами|ах)?"],
["Сложность алгоритма","сложност(?:ь|и|ью) алгоритма"],
["Транскрипция","транскрипци(?:я|и|ю|ей)"],
["Гласная","гласн(?:ая|ой|ую|ые|ых|ыми)"],
["Согласная","согласн(?:ая|ой|ую|ые|ых|ыми) (?:букв(?:а|ы|е|у|ой)|звук(?:а|и|ов)?)"],
["Неформальное общение","неформальн(?:ое|ого|ому|ым|ом|о)"],
["Единственное число","единственн(?:ое|ого|ому|ым|ом) числ(?:о|а|у|ом|е)"],
["Множественное число","множественн(?:ое|ого|ому|ым|ом) числ(?:о|а|у|ом|е)"],
["Вспомогательный глагол","вспомогательн(?:ый|ого|ому|ым|ом|ые|ых) глагол(?:а|ы|ов)?"],
["Отрицание","отрицани(?:е|я|ю|ем)"],
["Сокращение","сокращени(?:е|я|ю|ем)"]
];
const allowed=()=>root.KVProtected===true&&root.KVRecoveryLimited!==true;
const escape=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const boundary='[A-Za-zА-Яа-яЁё0-9_]';
const compiled=rows.map(([name,pattern])=>({name,pattern,rx:new RegExp('(?<!'+boundary+')(?:'+pattern+')(?!'+boundary+')','giu')}));
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const clean=(v,min,max)=>typeof v==='string'&&v.trim().length>=min&&v.length<=max&&!/[\u0000-\u001f\u007f<>]/.test(v);
function valid(bank){
 try{return obj(bank)&&Object.keys(bank).length===2&&Object.hasOwn(bank,'version')&&bank.version===1&&Object.hasOwn(bank,'terms')&&obj(bank.terms)&&Object.keys(bank.terms).length===compiled.length&&compiled.every(t=>Object.hasOwn(bank.terms,t.name)&&clean(bank.terms[t.name],5,240))}catch{return false}
}
let active=[],watch=null,attached=null,dialog=null,scheduled=false,epoch=0;
function init(legacy,bank){
 active=[];close();
 if(!allowed())return false;
 const fresh=valid(bank),old=new Map();
 // Many short shell command names are ordinary English words; avoid ambiguous matches.
 const ambiguous=/^(?:a|as|is|it|in|on|or|and|by|at|to|do|if|get|post|put|patch|delete|set|list|int|str|bool|float|none|dict|assert|cat|top|tail|head|find|less|man|sort|cut|wc|ls|cp|mv|cd|ps|stat|secure|accept|provider|issuer|audience|precision|recall|severity|confidence|priority|baseline|playbook)$/i;
 if(Array.isArray(legacy)&&legacy.length<=500)for(const row of legacy){
  if(!Array.isArray(row)||row.length!==3||!clean(row[0],2,60)||!clean(row[1],5,240)||!Number.isInteger(row[2]))continue;
  const name=row[0].trim(),definition=row[1].trim(),key=name.toLowerCase();
  if(old.has(key)||ambiguous.test(name))continue;
  old.set(key,{name,definition});
 }
 const seen=new Set();
 for(const term of compiled){
  const literal=[term.name,...term.pattern.split('|').filter(x=>/^[A-Za-zА-Яа-яЁё0-9 -]+$/.test(x))].map(x=>x.toLowerCase());
  const prev=literal.map(k=>old.get(k)).find(Boolean);
  if(!fresh&&!prev)continue;
  active.push({...term,definition:fresh?bank.terms[term.name]:prev.definition});
  literal.forEach(k=>seen.add(k));
 }
 for(const [key,{name,definition}] of old){
  if(seen.has(key)||name.length<3)continue;
  active.push({name,definition,rx:new RegExp('(?<!'+boundary+')'+escape(name)+'(?!'+boundary+')',/[А-Яа-яЁё]/.test(name)?'giu':'gu')});
 }
 return active.length>0
}
function matches(text,terms=compiled){
 const found=[];
 for(const term of terms){
  term.rx.lastIndex=0;
  let m;
  while((m=term.rx.exec(text))){
   // Avoid marking ordinary lowercase words for short uppercase abbreviations.
   if((/^[A-Z][A-Z0-9]{1,3}$/.test(term.name)||term.name==='Active Directory')&&/^[a-z]+$/.test(m[0]))continue;
   found.push({start:m.index,end:m.index+m[0].length,term});
  }
 }
 found.sort((a,b)=>a.start-b.start||b.end-a.end);
 const out=[];let end=-1;
 for(const item of found){if(item.start<end)continue;out.push(item);end=item.end}
 return out
}
const excluded='[data-reader57="skip"],[hidden],form,pre,code,kbd,samp,a,button,input,textarea,select,script,style,svg,.v59-card,.visual59,.g65-term,.g65-dialog,.study64-tools,.sa-terms,.sa-question,.sa-flash,.recall47,.feedback,.tools25,.mem-lesson-add,.note-box,.en-line,.en-example,#quiz,#quizbox,#task,#example,.lesson-nav,[role="tablist"],[role="button"],[contenteditable="true"]';
function content(A,route){
 const hash=String(root.location?.hash||'').replace(/^#/,'');
 if(route==='lesson'&&/^lesson\/\d+$/.test(hash))return A.querySelector('.reading');
 if(route==='sysadmin'&&/^sysadmin\/lesson-\d+$/.test(hash))return A.querySelector('.sa-reading');
 if(route==='dstu'&&/^dstu\/read\//.test(hash))return A.querySelector('#booktext');
 if(route==='english'&&/^english(?:\/|$)/.test(hash)){
  const e=A.querySelector('#en-body');return /^(?:day|it)\d+$/.test(e?.dataset?.unit||'')?e:null
 }
 if(route==='study'&&/^study\/read-\d+$/.test(hash))return A.querySelector('.reader38');
 if(route==='campus'&&/^campus\/en-\d+$/.test(hash))return A.querySelector('.guide45');
 return null
}
function isVisible(el,host){
 for(let e=el;e&&e!==host;e=e.parentElement){
  if(e.hidden||e.getAttribute('aria-hidden')==='true'||(e.tagName==='DETAILS'&&!e.open))return false
 }
 return true
}
function paragraph(el,host){
 if(el.closest(excluded)||!isVisible(el,host)||el.querySelector('p,li,button,input,textarea'))return false;
 // In legacy IB only actual reading and guide sections (never the controls/exercise area).
 if(host.classList.contains('reading')&&!el.closest('.study-chapter,.review-block,.guide45'))return false;
 // English course retains only explicitly known lesson units; its quiz removes data-unit.
 return true
}
function sectionOf(el,host){
 return el.closest('.chapter65-section,.study-chapter,.bookpart,.foundation45,.body45,.sa-source,.guide45,.review-block,details')||host
}
function close(){
 if(!dialog)return;
 const d=dialog;dialog=null;
 if(d.open&&d.close)d.close();d.remove()
}
function open(span,term){
 if(!allowed()||!span.isConnected)return;
 // Dragging or long-pressing text must not open a definition or destroy selection.
 const s=root.getSelection?.();if(s&&!s.isCollapsed)return;
 close();
 const doc=span.ownerDocument,d=doc.createElement('dialog'),title=doc.createElement('h2'),p=doc.createElement('p'),label=doc.createElement('small'),btn=doc.createElement('button');
 d.className='g65-dialog';d.setAttribute('aria-labelledby','g65-title');title.id='g65-title';label.textContent='Подсказка к термину';title.textContent=term.name;p.textContent=term.definition;btn.textContent='Понятно';btn.type='button';btn.className='primary';btn.onclick=()=>close();
 d.append(label,title,p,btn);doc.body.append(d);dialog=d;
 d.addEventListener('close',()=>{if(dialog===d)dialog=null;d.remove();if(span.isConnected)span.focus({preventScroll:true})},{once:true});
 if(d.showModal){d.showModal();btn.focus({preventScroll:true})}else {d.open=true;d.setAttribute('role','dialog');btn.focus()}
}
function decorate(host){
 if(!host||!allowed())return 0;
 const doc=host.ownerDocument,terms=active,seen=new Map();let total=0;
 for(const el of host.querySelectorAll('p,li,blockquote,dd')){
  if(!paragraph(el,host))continue;
  const bucket=sectionOf(el,host);
  if(!seen.has(bucket))seen.set(bucket,new Set());
  const names=seen.get(bucket);
  // Existing annotated words remain in the paragraph text, so selection offsets
  // used by bookmarks and highlighting are exactly the same.
  const walker=doc.createTreeWalker(el,4),nodes=[];
  while(walker.nextNode())nodes.push(walker.currentNode);
  for(const node of nodes){
   const parent=node.parentElement;if(!parent)continue;
   const prior=parent.closest('.g65-term');
   if(prior){names.add(prior.dataset.g65Name);continue}
   if(parent.closest(excluded))continue;
   const value=node.nodeValue||'';
   if(!value.trim())continue;
   const hits=matches(value,terms).filter(h=>{
    if(names.has(h.term.name))return false;
    names.add(h.term.name);return true
   });
   if(!hits.length)continue;
   const f=doc.createDocumentFragment();let at=0;
   for(const hit of hits){
    if(hit.start>at)f.append(doc.createTextNode(value.slice(at,hit.start)));
    const span=doc.createElement('span');span.className='g65-term';span.dataset.g65Name=hit.term.name;
    span.textContent=value.slice(hit.start,hit.end);span.tabIndex=0;span.setAttribute('role','button');span.setAttribute('aria-haspopup','dialog');span.setAttribute('aria-label',span.textContent+' — показать объяснение');
    span.addEventListener('click',event=>{if(event.target.closest('mark[data-ink25]'))return;event.stopPropagation();open(span,hit.term)});
    span.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();open(span,hit.term)}});
    f.append(span);at=hit.end;total++
   }
   if(at<value.length)f.append(doc.createTextNode(value.slice(at)));
   node.replaceWith(f)
  }
 }
 return total
}
function unmount(){++epoch;watch?.disconnect();watch=null;attached=null;scheduled=false;close()}
function mount(A,route){
 unmount();if(!allowed()||!A)return false;
 attached=A;const token=epoch;
 if(!['lesson','sysadmin','dstu','english','study','campus'].includes(route))return false;
 const paint=()=>{
  if(token!==epoch||attached!==A||!allowed()||!A.isConnected)return;
  // Do not alter DOM beneath a selection (e.g. creating a saved highlight).
  const s=root.getSelection?.();if(s&&!s.isCollapsed&&A.contains(s.anchorNode))return;
  watch?.disconnect();
  try{decorate(content(A,route))}finally{
   watch?.observe(A,{childList:true,subtree:true,attributes:true,attributeFilter:['data-unit','open','hidden','data-reader57','aria-hidden']})
  }
 };
 if(typeof root.MutationObserver==='function')watch=new root.MutationObserver(()=>{
  if(scheduled)return;scheduled=true;
  Promise.resolve().then(()=>{if(token!==epoch)return;scheduled=false;paint()})
 });
 paint();return true
}
root.KVGlossary65={mount,init,unmount,matches,decorate,valid,count:compiled.length,names:()=>compiled.map(t=>t.name)};
})(typeof window==='undefined'?globalThis:window);
