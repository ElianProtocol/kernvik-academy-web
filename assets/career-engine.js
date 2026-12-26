/* Offline simulated systems. No real shell, process execution, requests, or code evaluation. */
(function(root){'use strict';
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),copy=x=>JSON.parse(JSON.stringify(x));
const token=(line)=>{const a=[];let s='',q='';for(const ch of line.trim()){if(q){if(ch===q)q='';else s+=ch}else if(ch==='"'||ch==="'")q=ch;else if(/\s/.test(ch)){if(s){a.push(s);s=''}}else if(ch==='>'){if(s){a.push(s);s=''}a.push('>')}else s+=ch}if(q)throw Error('Закрой кавычку.');if(s)a.push(s);return a};
const normalize=(raw,cwd,win)=>{let p=String(raw||'').replace(/\\/g,'/');if(win){p=p.toLowerCase();if(/^[a-z]:\/$/.test(p))return p;if(!/^c:\//.test(p))p=cwd.replace(/\/$/,'')+'/'+p;if(!p.startsWith('c:/'))return null}else if(!p.startsWith('/'))p=cwd.replace(/\/$/,'')+'/'+p;const prefix=win?'c:/':'/';const bits=[];for(const b of p.slice(prefix.length).split('/')){if(!b||b==='.')continue;if(b==='..')bits.pop();else if(b.length>80||/[\u0000-\u001f]/.test(b))return null;else bits.push(b)}return prefix+bits.join('/')};
const parent=(p,win)=>{const i=p.lastIndexOf('/');return i<=(win?2:0)?(win?'c:/':'/'):p.slice(0,i)};
const linuxLog='Dec 26 08:55 kernel: link eth0 up\nDec 26 09:00 systemd: Starting nginx\nDec 26 09:01 nginx: error: service failed to start (configuration changed)\nDec 26 09:02 sshd: Accepted publickey for admin';
const winLog='09:00 Service Control Manager Information: System started\n09:02 Service Control Manager Error: Print Spooler stopped\n09:05 Network Information: Adapter connected';
function terminal(mode){
 const base={mode,flags:{},history:[]};
 if(mode==='linux')return {...base,cwd:'/home/admin',dirs:['/','/home','/home/admin','/var','/var/log','/etc','/tmp'],files:{'/var/log/syslog':{text:linuxLog,mode:'644'},'/etc/hostname':{text:'lab-linux',mode:'644'},'/home/admin/readme.txt':{text:'Учебный Linux. Используй help.',mode:'644'}},services:{nginx:'inactive',sshd:'active'}};
 if(mode==='ps')return {...base,cwd:'c:/users/admin',dirs:['c:/','c:/users','c:/users/admin','c:/logs','c:/windows'],files:{'c:/logs/system.log':{text:winLog,mode:'644'},'c:/users/admin/readme.txt':{text:'Учебная Windows. Используй help.',mode:'644'}},services:{spooler:'Stopped',w32time:'Running'}};
 return {...base,mode:'cisco',level:'user',vlans:{1:'default'},ports:{'gi0/1':{mode:'access',vlan:1,up:false},'gi0/2':{mode:'access',vlan:1,up:true},'gi0/24':{mode:'access',vlan:1,up:true}},selected:'',saved:false};
}
function validTerm(s,mode){return !!s&&s.mode===mode&&typeof s.flags==='object'&&s.flags!==null&&Array.isArray(s.history)&&(mode==='cisco'?['user','priv','config','vlan','if'].includes(s.level)&&s.ports&&s.vlans:Array.isArray(s.dirs)&&s.dirs.length<=100&&s.files&&Object.keys(s.files).length<=100&&typeof s.cwd==='string'&&s.services)}
const prompt=s=>s.mode==='linux'?'admin@lab-linux:'+s.cwd+'$':s.mode==='ps'?'PS '+s.cwd.replaceAll('/','\\')+'>':'SW-LAB'+({user:'>',priv:'#',config:'(config)#',vlan:'(config-vlan)#',if:'(config-if)#'}[s.level]);
function shell(s,line){
 if(typeof line!=='string'||line.length>500)return 'Команда слишком длинная.';
 let t;try{t=token(line)}catch(e){return e.message}if(!t.length)return '';
 const raw=t[0],args=t.slice(1),cmd=raw.toLowerCase(),win=s.mode==='ps',prefix=win?'c:/':'/',path=x=>normalize(x,s.cwd,win),dir=x=>s.dirs.includes(x),file=x=>x&&own(s.files,x),showPath=x=>win?x.replaceAll('/','\\'):x;
 function positional(n){return args[n]}
 function param(name){const i=args.findIndex(a=>a.toLowerCase()===name.toLowerCase());return i>=0?args[i+1]:undefined}
 function targets(){return args.filter(x=>!x.startsWith('-'))}
 const f=s.flags;
 if(cmd==='help'||cmd==='?')return win?'Get-Location, Get-ChildItem, Set-Location, Get-Content, Select-String, New-Item, Set-Content, Copy-Item, Get-Service, Start-Service, Restart-Service, Get-NetIPAddress, Get-NetRoute, Test-Connection, Get-WinEvent, Get-Process, Get-Volume, Clear-Host. Симулятор, не настоящая Windows.':'pwd, ls, cd, cat, grep, mkdir, touch, echo, chmod, stat, cp, ip addr, ip route, ping, systemctl, journalctl, df -h, free -h, ps, whoami, id, clear. Симулятор, не настоящая ОС.';
 if((!win&&cmd==='clear')||(win&&['clear-host','cls','clear'].includes(cmd))){s.history=[];return ''}
 if(!win&&cmd==='whoami')return 'admin';
 if(!win&&cmd==='id')return 'uid=1000(admin) gid=1000(admin) groups=1000(admin)';
 if((!win&&cmd==='pwd')||(win&&['get-location','pwd'].includes(cmd))){if(s.cwd===(win?'c:/logs':'/var/log'))f.pwdlog=true;return showPath(s.cwd)}
 if((!win&&cmd==='cd')||(win&&['set-location','cd','sl'].includes(cmd))){const p=path(param('-path')||args[0]||(win?'c:/users/admin':'/home/admin'));if(!dir(p))return 'Каталог не найден.';s.cwd=p;return showPath(p)}
 if((!win&&cmd==='ls')||(win&&['get-childitem','dir','ls','gci'].includes(cmd))){const p=path(param('-path')||targets()[0]||s.cwd);if(!dir(p))return 'Каталог не найден.';const children=[...s.dirs.filter(x=>x!==p&&parent(x,win)===p).map(x=>[x,'dir']),...Object.keys(s.files).filter(x=>parent(x,win)===p).map(x=>[x,s.files[x].mode])];return children.map(([x,k])=>k+'  '+x.split('/').pop()).join('\n')||'(пусто)'}
 if((!win&&cmd==='cat')||(win&&['get-content','cat','gc'].includes(cmd))){const p=path(param('-path')||args[0]);if(!file(p))return 'Файл не найден.';if(p===(win?'c:/logs/system.log':'/var/log/syslog'))f.readlog=true;return s.files[p].text}
 if((!win&&cmd==='grep')||(win&&cmd==='select-string')){const p=path(win?param('-path'):targets()[1]),pattern=win?param('-pattern'):targets()[0];if(!file(p)||!pattern)return 'Укажи строку поиска и существующий файл.';const insensitive=win||args.includes('-i'),needle=insensitive?pattern.toLowerCase():pattern;const matches=s.files[p].text.split('\n').filter(l=>(insensitive?l.toLowerCase():l).includes(needle));if(matches.length&&p===(win?'c:/logs/system.log':'/var/log/syslog')&&pattern.toLowerCase()==='error')f.grep=true;return matches.join('\n')||'(совпадений нет)'}
 const mk=(!win&&cmd==='mkdir')||(win&&cmd==='new-item'&&(param('-itemtype')||'').toLowerCase()==='directory');
 const touch=(!win&&cmd==='touch')||(win&&cmd==='new-item'&&(param('-itemtype')||'').toLowerCase()==='file');
 if(mk||touch){const p=path(win?param('-path'):args[0]);if(!p||p===prefix||!dir(parent(p,win)))return 'Родительский каталог не найден.';if(dir(p)||file(p))return 'Уже существует.';if(s.dirs.length+Object.keys(s.files).length>=100)return 'Лимит учебных объектов.';if(mk)s.dirs.push(p);else s.files[p]={text:'',mode:'644'};return 'Создано: '+showPath(p)}
 if((!win&&cmd==='echo')||(win&&cmd==='set-content')){const red=args.indexOf('>'),p=path(win?param('-path'):args[red+1]);const val=win?param('-value'):args.slice(0,red).join(' ');if(!win&&red<0)return args.join(' ');if(!p||val===undefined||!dir(parent(p,win))||dir(p))return 'Укажи файл и текст.';if(!file(p)&&Object.keys(s.files).length>=100)return 'Лимит файлов.';s.files[p]={text:val.slice(0,500),mode:file(p)?s.files[p].mode:'644'};return 'Записано: '+showPath(p)}
 if(!win&&cmd==='chmod'){const p=path(args[1]);if(!/^[0-7]{3}$/.test(args[0]||'')||!file(p))return 'Используй chmod 640 <файл>.';s.files[p].mode=args[0];return 'Права '+args[0]}
 if(!win&&cmd==='stat'){const p=path(args[0]);return file(p)?'Файл '+p+' · режим '+s.files[p].mode+' · '+s.files[p].text.length+' символов':'Файл не найден.'}
 if((!win&&cmd==='cp')||(win&&['copy-item','cp','copy'].includes(cmd))){const a=path(param('-path')||args[0]),b=path(param('-destination')||args[1]);if(!file(a)||!b||!dir(parent(b,win))||dir(b))return 'Укажи существующий файл и путь копии.';if(!file(b)&&Object.keys(s.files).length>=100)return 'Лимит файлов.';s.files[b]={...s.files[a]};return 'Скопировано: '+showPath(b)}
 if((!win&&cmd==='ip'&&['addr','a','address'].includes(args[0]))||(win&&['get-netipaddress','ipconfig'].includes(cmd))){f.ip=true;return win?'Ethernet  IPv4Address 10.32.10.11  PrefixLength 24':'2: eth0: UP\n  inet 10.32.10.12/24 scope global eth0'}
 if((!win&&cmd==='ip'&&args[0]==='route')||(win&&cmd==='get-netroute')){f.route=true;return 'default via 10.32.10.1\n10.32.10.0/24 dev Ethernet'}
 if((!win&&cmd==='ping')||(win&&['test-connection','ping'].includes(cmd))){const target=param('-computername')||targets().at(-1);return ['10.32.10.1','10.32.10.11','10.32.10.12','localhost','127.0.0.1'].includes(target)?'Reply from '+target+': time=1ms (симуляция)':'No reply (учебный узел недоступен)'}
 if((!win&&cmd==='systemctl')||(win&&['get-service','start-service','stop-service','restart-service'].includes(cmd))){
  const action=win?({'get-service':'status','start-service':'start','stop-service':'stop','restart-service':'restart'}[cmd]):args[0];
  const service=(win?(param('-name')||args[0]):args[1])?.toLowerCase().replace(/\.service$/,'');
  if(action==='status'&&!service)return Object.entries(s.services).map(([a,b])=>a+' '+b).join('\n');
  if(!service||!own(s.services,service)||!['status','start','stop','restart'].includes(action))return 'Служба или действие неизвестны.';
  if(action==='status'){if(service===(win?'spooler':'nginx'))f.serviceChecked=true;return service+': '+s.services[service]}
  s.services[service]=action==='stop'?(win?'Stopped':'inactive'):(win?'Running':'active');return service+': '+s.services[service]+' (симуляция)'
 }
 if(!win&&cmd==='journalctl'){if(args.includes('-u')&&args.includes('nginx'))return linuxLog.split('\n').filter(x=>x.includes('nginx')).join('\n');return linuxLog}
 if(win&&cmd==='get-winevent'&&(param('-logname')||'').toLowerCase()==='system'){f.events=true;return winLog}
 if((!win&&cmd==='df')||(win&&cmd==='get-volume')){f.disk=true;return win?'C: NTFS  Size=64 GB  Free=23 GB':'Filesystem Size Used Avail Use% Mounted on\n/dev/vda1 64G 41G 23G 65% /'}
 if((!win&&cmd==='free')||(win&&cmd==='get-process')||(!win&&cmd==='ps')){if(cmd==='free'||win)f.mem=true;return cmd==='free'?'Mem: 4096 MiB total, 2210 MiB available':win?'Id  Name\n4 System\n708 services\n1240 explorer':'PID CMD\n1 systemd\n550 sshd\n810 bash'}
 return 'Команда не входит в учебный набор. Введи help.';
}
function cisco(s,line){
 const a=token(line.toLowerCase()),cmd=a.join(' '),f=s.flags;
 if(!a.length)return '';
 if(['help','?'].includes(cmd))return 'enable, disable, show ip interface brief, show vlan brief, configure terminal, vlan <1–4094>, name <имя>, interface gi0/1|gi0/2|gi0/24, switchport mode access|trunk, switchport access vlan <id>, shutdown, no shutdown, exit, end, show running-config, show interfaces trunk, write memory. Только учебный коммутатор.';
 if(cmd==='clear'){s.history=[];return ''}
 if(cmd==='enable'&&s.level==='user'){s.level='priv';return 'Привилегированный режим.'}
 if(cmd==='disable'&&s.level==='priv'){s.level='user';return 'Пользовательский режим.'}
 if(cmd==='end'&&['config','vlan','if'].includes(s.level)){s.level='priv';s.selected='';return ''}
 if(cmd==='exit'){s.level=({priv:'user',config:'priv',vlan:'config',if:'config'})[s.level]||'user';s.selected='';return ''}
 const priv=s.level==='priv';
 if(priv&&['configure terminal','conf t'].includes(cmd)){s.level='config';return 'Enter configuration commands, one per line.'}
 if((priv||s.level==='user')&&cmd==='show ip interface brief'){f.interfaces=priv;return Object.entries(s.ports).map(([p,v])=>p+' unassigned '+(v.up?'up/up':'administratively down/down')).join('\n')}
 if((priv||s.level==='user')&&cmd==='show vlan brief'){f.vlans=true;return Object.entries(s.vlans).map(([v,n])=>v+'  '+n+'  active  '+Object.entries(s.ports).filter(([,p])=>p.mode==='access'&&p.vlan===+v).map(([k])=>k).join(',')).join('\n')}
 if(priv&&cmd==='show running-config'){f.config=true;return Object.entries(s.vlans).map(([v,n])=>'vlan '+v+'\n name '+n).concat(Object.entries(s.ports).map(([k,p])=>'interface '+k+'\n switchport mode '+p.mode+(p.mode==='access'?'\n switchport access vlan '+p.vlan:'')+'\n '+(p.up?'no shutdown':'shutdown'))).join('\n')}
 if(priv&&cmd==='show interfaces trunk'){f.trunkShow=true;return Object.entries(s.ports).filter(([,p])=>p.mode==='trunk').map(([k])=>k+' trunking').join('\n')||'(нет транков)'}
 if(priv&&['write memory','wr','copy running-config startup-config'].includes(cmd)){s.saved=true;return 'Building configuration... [OK]'}
 if(s.level==='config'&&a[0]==='vlan'&&/^[1-9]\d{0,3}$/.test(a[1]||'')&&+a[1]<=4094){if(!own(s.vlans,a[1])&&Object.keys(s.vlans).length>=30)return 'Достигнут лимит VLAN лаборатории.';s.vlans[a[1]]??='VLAN'+a[1];s.selected=a[1];s.level='vlan';s.saved=false;return ''}
 if(s.level==='vlan'&&a[0]==='name'&&/^[a-z0-9_-]{1,25}$/.test(a[1]||'')){s.vlans[s.selected]=a[1].toUpperCase();s.saved=false;return ''}
 if(s.level==='config'&&['interface','int'].includes(a[0])&&own(s.ports,a[1])){s.selected=a[1];s.level='if';return ''}
 if(s.level==='if'){const p=s.ports[s.selected];if(!p)return 'Выбери интерфейс.';if(a[0]==='switchport'&&a[1]==='mode'&&['access','trunk'].includes(a[2])){p.mode=a[2];s.saved=false;return ''}if(a[0]==='switchport'&&a[1]==='access'&&a[2]==='vlan'&&own(s.vlans,a[3])){p.mode='access';p.vlan=+a[3];s.saved=false;return ''}if(cmd==='no shutdown'||cmd==='shutdown'){p.up=cmd==='no shutdown';s.saved=false;return ''}}
 return '% Invalid input or mode. Введи help.';
}
function runTerminal(s,line){try{if(!line.trim())return '';if(line.length>500)return 'Слишком длинная команда.';const out=s.mode==='cisco'?cisco(s,line):shell(s,line);if(!['clear','cls','clear-host'].includes(line.trim().toLowerCase())){s.history.push([prompt(s),line,out]);s.history=s.history.slice(-65)}return out}catch{return 'Команда не распознана. Введи help.'}}
function termCheck(s,code){
 const f=s.flags;
 if(s.mode==='cisco'){const p=s.ports;return !!({interfaces:f.interfaces,vlans:f.vlans,vlan10:s.vlans[10]==='SALES',vlan20:s.vlans[20]==='IT',port1:p['gi0/1'].mode==='access'&&p['gi0/1'].vlan===10,port2:p['gi0/2'].mode==='access'&&p['gi0/2'].vlan===20,trunk:p['gi0/24'].mode==='trunk',up:p['gi0/1'].up,verify:f.config&&f.trunkShow,saved:s.saved&&s.vlans[10]==='SALES'&&s.vlans[20]==='IT'&&p['gi0/1'].vlan===10&&p['gi0/2'].vlan===20&&p['gi0/24'].mode==='trunk'&&p['gi0/1'].up}[code])}
 const win=s.mode==='ps',dir=win?'c:/lab':'/home/admin/lab',report=s.files[dir+'/report.txt'],backup=s.files[dir+'/report.bak'];
 return !!({cwdlog:f.pwdlog,readlog:f.readlog,greplog:f.grep,mkdir:s.dirs.includes(dir),write:report?.text==='OK',chmod:report?.mode==='640',net:f.ip&&f.route,service:f.serviceChecked&&s.services[win?'spooler':'nginx']===(win?'Running':'active'),resources:f.disk&&f.mem,events:f.events,backup:report&&backup&&report.text===backup.text}[code])
}
function ipv4(str){const a=String(str||'').split('.');if(a.length!==4||a.some(x=>!/^\d{1,3}$/.test(x)||+x>255))return null;return a.reduce((n,x)=>n*256+Number(x),0)>>>0}
function cidr(raw){const [addr,p,...r]=String(raw||'').split('/'),ip=ipv4(addr),bits=Number(p);if(ip===null||r.length||!/^\d{1,2}$/.test(p||'')||bits<1||bits>30)return null;const size=2**(32-bits),network=Math.floor(ip/size)*size;return {ip,bits,network,broadcast:network+size-1,valid:ip!==network&&ip!==network+size-1}}
const same=(a,b)=>a&&b&&b.ip>=a.network&&b.ip<=a.broadcast;
const vlanOK=v=>Number.isInteger(+v)&&+v>=1&&+v<=4094;
const node=(id,type,addr='',gateway='',vlan=10,interfaces=[])=>({id,type,addr,gateway,vlan,interfaces});
function network(which){
 const nodes=[node('PC1','pc','10.40.10.11/24','',10),node('PC2','pc','10.40.20.12/24','',20),node('SRV1','server','10.40.10.20/24','',10),node('SW1','switch'),node('R1','router','','',10,[[10,'10.40.10.1/24'],[20,'10.40.20.1/24']])];
 if(which==='net-free')return {nodes:[],links:[]};if(which==='net-01')return {nodes,links:[]};
 if(which==='net-04'){nodes.push(node('SW2','switch'));return {nodes,links:[{a:'PC1',b:'SW1',vlan:10,mode:'access'},{a:'SRV1',b:'SW2',vlan:10,mode:'access'}]}}
 return {nodes,links:[{a:'PC1',b:'SW1',vlan:10,mode:'access'},{a:'PC2',b:'SW1',vlan:10,mode:'access'},{a:'SRV1',b:'SW1',vlan:10,mode:'access'}]}
}
function validNet(s){return !!s&&Array.isArray(s.nodes)&&s.nodes.length<=12&&s.nodes.every(x=>typeof x.id==='string'&&/^[A-Z0-9-]{1,12}$/.test(x.id)&&['pc','server','switch','router'].includes(x.type)&&vlanOK(x.vlan)&&Array.isArray(x.interfaces)&&x.interfaces.length<=8)&&new Set(s.nodes.map(x=>x.id)).size===s.nodes.length&&Array.isArray(s.links)&&s.links.length<=30&&s.links.every(x=>s.nodes.some(n=>n.id===x.a)&&s.nodes.some(n=>n.id===x.b)&&x.a!==x.b&&['access','trunk'].includes(x.mode)&&vlanOK(x.vlan))}
function l2(s,start,finish,vlan,physical=false){
 const by=new Map(s.nodes.map(n=>[n.id,n])),seen=new Set([start]),todo=[start];
 while(todo.length){const a=todo.shift();if(a===finish)return true;for(const l of s.links){if(!physical&&l.mode!=='trunk'&&+l.vlan!==+vlan)continue;const b=l.a===a?l.b:l.b===a?l.a:null;if(!b||seen.has(b))continue;const n=by.get(b);if(!n)continue;if(!physical&&l.mode==='trunk'&&['pc','server'].includes(n.type))continue;if(!physical&&l.mode==='trunk'&&['pc','server'].includes(by.get(a)?.type))continue;if(b!==finish&&n.type!=='switch')continue;seen.add(b);todo.push(b)}}
 return false
}
function ping(s,from,to){
 const a=s.nodes.find(x=>x.id===from),b=s.nodes.find(x=>x.id===to);if(!a||!b||a===b||!['pc','server'].includes(a.type)||!['pc','server'].includes(b.type))return {ok:false,why:'Выбери два разных конечных узла.'};
 const A=cidr(a.addr),B=cidr(b.addr);if(!A?.valid||!B?.valid)return {ok:false,why:'Некорректный IP или маска: не используй адрес сети либо broadcast.'};
 const addresses=s.nodes.flatMap(x=>x.type==='router'?x.interfaces.map(([v,p])=>[x.id,+v,cidr(p)?.ip]):['pc','server'].includes(x.type)?[[x.id,+x.vlan,cidr(x.addr)?.ip]]:[]);
 if(addresses.some(([id,v,ip])=>ip!==undefined&&addresses.filter(z=>z[1]===v&&z[2]===ip).length>1))return {ok:false,why:'В одном VLAN обнаружен повторяющийся IP.'};
 const av=+a.vlan,bv=+b.vlan;
 if(same(A,B)&&same(B,A)){const ok=av===bv&&l2(s,from,to,av);return {ok,why:ok?'Узлы в одной подсети и VLAN; есть путь через коммутатор.':'Одна IP-подсеть, но нет общего L2-пути/VLAN.'}}
 const ga=ipv4(a.gateway),gb=ipv4(b.gateway);
 if(ga===null||gb===null)return {ok:false,why:'Для разных подсетей нужны подходящие шлюзы на обоих узлах.'};
 for(const r of s.nodes.filter(x=>x.type==='router')){
  const ia=r.interfaces.find(([v,p])=>+v===av&&cidr(p)?.valid&&cidr(p).ip===ga&&same(A,cidr(p))&&same(cidr(p),A));
  const ib=r.interfaces.find(([v,p])=>+v===bv&&cidr(p)?.valid&&cidr(p).ip===gb&&same(B,cidr(p))&&same(cidr(p),B));
  if(ia&&ib&&av!==bv&&l2(s,from,r.id,av)&&l2(s,to,r.id,bv))return {ok:true,why:'Оба шлюза находятся на одном маршрутизаторе; есть L2-пути и прямые маршруты между VLAN.'}
 }
 return {ok:false,why:'Нет доступного маршрутизатора с корректными интерфейсами/шлюзами для обоих VLAN.'}
}
function netGoal(s,id){
 const a=s.nodes.find(n=>n.id==='PC1'),b=s.nodes.find(n=>n.id==='PC2'),srv=s.nodes.find(n=>n.id==='SRV1');
 if(!a||!srv)return false;
 const service=ping(s,'PC1','SRV1').ok;
 if(id==='net-01')return service&&+a.vlan===10&&+srv.vlan===10;
 if(id==='net-02')return service&&b?.vlan===20&&+a.vlan===10&&cidr(b.addr)?.valid&&l2(s,'PC2','SW1',20)&&!ping(s,'PC1','PC2').ok;
 if(id==='net-03')return service&&+a.vlan===10&&+b?.vlan===20&&ping(s,'PC1','PC2').ok;
 if(id==='net-04')return service&&s.links.some(x=>x.mode==='trunk'&&new Set([x.a,x.b]).size===2&&[x.a,x.b].includes('SW1')&&[x.a,x.b].includes('SW2'))&&l2(s,'PC1','SW1',10)&&l2(s,'SRV1','SW2',10);
 return false
}
const time=s=>{const [h,m,ss]=s.split(':').map(Number);return h*3600+m*60+ss};
function correlate(events,rule){
 const threshold=Number(rule.count),span=Number(rule.minutes)*60,group={host:4,user:5,ip:6}[rule.group];
 if(!Number.isInteger(threshold)||threshold<2||threshold>50||!Number.isFinite(span)||span<60||span>3600||group===undefined)return [];
 const groups=new Map();
 for(const e of events){if(rule.source&&e[2]!==rule.source||rule.code&&e[3]!==rule.code)continue;const k=e[group];if(!k)continue;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(e)}
 const result=[];for(const [key,ev] of groups){ev.sort((a,b)=>time(a[1])-time(b[1]));let left=0,best=[];for(let right=0;right<ev.length;right++){while(time(ev[right][1])-time(ev[left][1])>span)left++;if(right-left+1>best.length)best=ev.slice(left,right+1)}if(best.length>=threshold)result.push({key,events:best,from:best[0][1],to:best.at(-1)[1]})}return result.sort((a,b)=>b.events.length-a.events.length)
}
root.KVCareerEngine={terminal,validTerm,prompt,runTerminal,termCheck,network,validNet,ipv4,cidr,l2,ping,netGoal,correlate,copy};if(typeof module!=='undefined')module.exports=root.KVCareerEngine;
})(typeof window!=='undefined'?window:globalThis);
