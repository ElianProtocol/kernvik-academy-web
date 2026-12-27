/* Read-only linkage of existing practice IDs to related lessons. Metadata only;
   no practice text/answers or course marks are copied or saved here. */
(function(root){'use strict';
const stable=k=>typeof k==='string'&&/^(?:i(?:[1-9]|[12]\d|3[0-8])|s(?:[0-9]|[1-9]\d|1[0-2]\d))$/.test(k);
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v),own=(o,k)=>obj(o)&&Object.hasOwn(o,k);
const text=(v,n=240)=>typeof v==='string'&&v.trim().length>0&&v.length<=n;
const key=(p,n)=>p+String(n).padStart(2,'0');
const mapRows=(prefix,rows)=>Object.fromEntries(rows.map((s,i)=>[key(prefix,i+1),s.split(' ').filter(stable)]));
const MAP={
 homelab:mapRows('lab-',[
 's0 s36 s89','s40 s11 s92','s2 s77 s90','s40 s8','s5 s61 s91','s9 s56 s57 i7','s9 s52 i7','s16 s62 i8','s10 s58 s59 i8','s6 s45 s50 s61 i4',
 's65 s76','s78 s45 i13','s79 s80 s81 s82 i13','s83 s84 i14','s44 s121 i4','s15 s86 s120 i11','s17 s95 i20','s27 s94 s97','s18 s98 s99','s45 s61 i4',
 's23 s103','s30 s59 i25','s22 s104','s24 s107','s111','s67 i12 i30','s29 s113 i10','i27 i25','s34 s95 s50','s35 s129 i28 i38']),
 terminal:{
 ...mapRows('lin-',['s8 i6','s8 s59 i9','s54 s59 i9','s8 s52 i6','s8 s53 i6','s9 s57 i7','s61 s46 i5','s10 s58 i8','s20 s64','s8 s22']),
 ...mapRows('ps-',['s13','s13 s67','s25 i11','s13','s13 s25','s68 s72 i11','s71 s46 i5','s67 i12','s66 s13 i11','s13 s22']),
 ...mapRows('cis-',['s47','s47 i5','s47 i5','s47 i5','s47 i5','s47 i5','s47 i5','s47 s50','s47 s50','s47 s33'])},
 net:mapRows('net-',['s4 s5 s47 i1','s47 s113 i5','s46 s47 i5','s47 i5']),
 siem:mapRows('log-',['i25 i26 i30','i8 i25 i26','i12 i18 i25','i23 i25 i26','i25 i24','i18 i25 i26']),
 cdc:mapRows('case-',[
 'i12 i30','i30 s118','i26 i30','i30','i13 i16','i14 i16','i16 s81','i16 s117','i16 i30','i16 i30',
 'i18 i12','i18 i24','i12 i29','i11 i18','i8 i10','i7 i10','i8 i16','i18 i29','i18 i24','i25 i18',
 'i4 i32','i4 i32','i32 i5','i32 s22','i5 i32','i19 i32','i32 i23','i4 i5 s34','i5 s113','i4 i32',
 'i31','i31 i24','i31 i28','i31 i18','i31 i24','i31 i16','i16 i31','i16 i15','i20 i23','i18 i23',
 'i31 i30','i25 i26','i25 i24','i25 s100','i29 i18','i29 i24','i18 i32','i26 i32','i16 i29','i24 i28']),
 // Stable zero-based diagnostic case IDs, matching protected bank ordering.
 study:Object.fromEntries([
 's12 s65','s68 s72 s123','s15 s86 s120','s73 s119','s12 s66 s23','s39','s39','s70 s20','s75 s12','s39 s40','s3 s12 s67 s124','s1 s100','s110','s39','s72 s123',
 's10 s58 i8','s60 s119','s60 s59 s119','s9 s57 i7','s24 s106','s60 s20','s64 s59','s95 s97 s34 i23','s63 s24','s60',
 's3 s10 s58 s59 i8','s11','s10 s23','s59 s30','s16 s62 i8',
 's6 s44 s121 i4','s6 s46 s121 i5','s3 s6 s45 i4','s43 s5 i2','s47 i5','s47 i5','s51 s49 i5','s50 s51','s48 i5','s49 s96 i17','s45 i4','s5 s43 i2','s50','s38 s50','s43 s47 i5',
 's14 s78 s85 i13','s14 s85 s100 i13','s14 s81 s118 i13','s14 s83 s84 i14','s83 s84 i14','s87 i13','s82 s86 i13','s88 s118 s117 i13','s79 s88 i14','s79 s87 i13',
 's19 s96 i17','s17 s95','s21 s37','s97 s34','s19 s101 s122','s18','s22 s104','s89 s36','s15 s86 s120','s18 s99',
 's27 s94','s27 s7 i3','s27 s93','s92','s94 s36','s93 s18','s93 s18','s92','s93 s94','s93 s94',
 's23 s102','s23 s103','s102 s105','s102','s23 s103','s102 s105','s102','s102 s103','s102 s33','s33 s116',
 's28 i16 i30','s101 i31','s115 i18 i25','s117 i16 i29','i30 i24','s117 s82 i16','i24 i29','s30 i25','s117 i29','s112 s116 i19','s117 i16 i30','s28 s117 i16','s31 i24 i29','s101 i31','s100 i25'
 ].map((v,i)=>[String(i),v.split(' ')])),
 infra:{
 'net-vlan':['s47','s50','i5'],'dns-name':['s6','s45','s78','i4'],'dhcp-lease':['s44','s121','i4'],'ad-clock':['s14','s85','s100','i13'],'db-policy':['s18','s113','i5'],'linux-web':['s10','s58','s17','s95','s34','i8'],'siem-pipeline':['s30','i25','i26'],'backup-test':['s22','s104'],'soc-triage':['s31','i24','i28','i30'],'change-close':['s32','s33','i28']
 },
 shift:{
 'morning:unusual-login':['i30','i24'],'morning:printer':['s72','s123'],'morning:domain-dns':['s45','s85','i13','i4'],'morning:mail-report':['i31','i28'],'morning:disk-alert':['s119','s23'],'morning:backup-failed':['s22','s99','s104'],'morning:maintenance':['i24','i28'],'morning:collector-gap':['i25','i24'],'morning:access-request':['s28','s117','i16'],
 'evening:vpn-outage':['s49','s50'],'evening:transfer-maintenance':['i32','i24'],'evening:admin-change':['i16','i29'],'evening:dhcp-pool':['s44','s121','i4'],'evening:portal-latency':['s34','s95','s50'],'evening:file-alert':['i18','i32'],'evening:time-drift':['s100','i25'],'evening:account-alert':['i30','i16'],'evening:handover':['s33','i28']}
};
const TYPE={
 terminal:'historical-simulator',net:'historical-simulator',siem:'historical-siem',
 study:'historical-diagnosis',infra:'current-infrastructure',homelab:'self-reported-homelab',cdc:'recalculated-case',shift:'recalculated-shift',soc:'scored-soc-lab'
};
const LABEL={
 'historical-simulator':'Сохранённая отметка проверки состояния симулятора (не повторная проверка)',
 'historical-diagnosis':'Сохранённая проверка выбора причины по наблюдению; исправление не моделируется',
 'current-infrastructure':'Текущая проверка состояния учебной инфраструктуры (не реальная система)',
 'historical-siem':'Сохранённая учебная проверка SIEM; текущие данные могут отличаться',
 'self-reported-homelab':'Самостоятельное подтверждение домашней работы + учебные вопросы',
 'recalculated-case':'Сверка доказательств и решений с кейсом; качество отчёта — самопроверка',
 'recalculated-shift':'Пересчитанное завершение случая в учебной смене',
 'scored-soc-lab':'Пересчитанные базовые ответы и сохранённая проверка переноса'
};
let media=null;
function init(m){media=obj(m)?m:null}
const valid=(api,...args)=>{try{return api?.valid?.(...args)===true}catch{return false}};
function subtree(v,k){if(v===undefined)return undefined;if(!obj(v))return null;if(!own(v,k))return undefined;return obj(v[k])?v[k]:null}
function record(v,k){if(v===undefined)return undefined;if(!obj(v))return null;if(!own(v,k))return undefined;return obj(v[k])?v[k]:null}
function flag(v,k){if(v===undefined)return false;if(!obj(v))return null;if(!own(v,k))return false;return typeof v[k]==='boolean'?v[k]:null}
function marks(v,k,n){
 const x=subtree(v,k);if(x===undefined)return 0;if(x===null||Object.entries(x).some(([a,b])=>!/^(?:0|[1-9]\d*)$/.test(a)||+a>=n||typeof b!=='boolean'))return null;
 return Array.from({length:n},(_,i)=>x[i]===true).filter(Boolean).length
}
function evidence(ctx,m=media){
 const S=ctx?.S;if(!obj(S)||!obj(m))return {items:[],unresolved:[],available:false};
 const meta=S.meta===undefined?{}:obj(S.meta)?S.meta:null,items=[],unresolved=[];
 const state=k=>meta===null?null:subtree(meta,k);
 function add(kind,id,title,route,status,detail='',extra={}){
  if(!text(id,90)||!text(title)||!/^[-a-z0-9]+(?:\/[-a-z0-9]+){1,2}$/.test(route))return;
  const raw=kind==='soc'?extra.lessons:MAP[kind]?.[id];const lessons=Array.isArray(raw)?[...new Set(raw.filter(stable))]:[];
  if(!lessons.length)unresolved.push({id:kind+':'+id,route,title,reason:'Нет проверенной привязки к урокам'});
  items.push({id:kind+':'+id,route,title,done:status,status:status===true?'done':status===false?'not-done':'unknown',type:TYPE[kind],detail:LABEL[TYPE[kind]]+(detail?' · '+detail:''),lessons,reachable:extra.reachable!==false,roles:extra.roles||['soc','sa'],...extra,lessons})
 }
 const career=m.career32,cs=state('career32');
 if(valid(root.KVCareer,career,m.company31)){
  for(const [mode,ts] of Object.entries(career.terminals))for(const t of ts){
   const f=flag(subtree(cs,'terminalDone'),t[0]);add('terminal',t[0],t[1],'career/terminal-'+mode+'-'+t[0],f)
  }
  for(const n of career.networks)add('net',n[0],n[1],'career/'+n[0],flag(subtree(cs,'networkDone'),n[0]));
  for(const l of career.siem){
   const r=record(subtree(cs,'siem'),l.id),done=r===null?null:flag(r,'done');let detail='';
   if(done===true){let selected=null;const ev=subtree(r,'evidence');if(obj(ev)&&Object.entries(ev).every(([k,v])=>l.events.some(e=>e[0]===k)&&typeof v==='boolean'))selected=Object.keys(ev).filter(k=>ev[k]===true);
    if(selected&&selected.length===l.evidence.length&&l.evidence.every(k=>selected.includes(k))&&r.correlationExact52===true&&r.triage===true)detail='Текущая выборка совпадает, сохранены целевая корреляция и триаж';
    else detail='Исторический зачёт; текущая выборка или подробности не подтверждены'
   }
   add('siem',l.id,l.title,'career/'+l.id,done,detail,{roles:['soc']})
  }
 }
 const home=m.homelab33,hs=state('homelab33');
 if(valid(root.KVHomelab,home))for(const l of home.labs){
  const r=record(subtree(hs,'labs'),l.id),steps=r===null?null:marks(r,'steps',6),quiz=r===null?null:marks(r,'quiz',2),verified=r===null?null:flag(r,'verified');
  const done=steps===null||quiz===null||verified===null?null:steps===6&&quiz===2&&verified===true;
  const prereq=l.prereq.every(id=>{const x=record(subtree(hs,'labs'),id);return x!=null&&marks(x,'steps',6)===6&&marks(x,'quiz',2)===2&&flag(x,'verified')===true});
  add('homelab',l.id,l.title,'homelab/'+l.id,done,steps===null||quiz===null?'Состояние не распознано':steps+'/6 шагов, '+quiz+'/2 вопросов; '+(verified===true?'артефакт подтверждён учеником':'артефакт ещё не подтверждён')+(!prereq?' · предварительные работы ещё не подтверждены':''),{reachable:prereq})
 }
 const cdc=m.cdc34,ds=state('cdc34'),api=root.KVCDC;
 if(valid(api,cdc))for(const l of cdc.cases){
  const r=record(subtree(ds,'cases'),l.id);let done=null;
  if(r!==null)try{
   // Use the canonical case completion predicate. Malformed nested shapes are
   // unknown, not failed practice or a new grade. No report text is returned.
   if(r===undefined)done=false;
   else if((r.evidence===undefined||Array.isArray(r.evidence)&&r.evidence.every(k=>Number.isInteger(k)&&k>=0&&k<6))&&(r.answers===undefined||obj(r.answers)||Array.isArray(r.answers))&&(r.report===undefined||obj(r.report)))done=api.completed(l,r)===true
  }catch{}
  add('cdc',l.id,l.title,'cdc/'+l.id,done,'',{roles:['soc']})
 }
 const work=m.workshift50,ws=state('workshift50'),W=root.KVWorkshift50;
 if(valid(W,work)){
  let ok=ws===undefined;try{if(ws!==undefined&&ws!==null)ok=W.stateValid(work,ws)===true}catch{}
  for(const sh of work.shifts)for(const l of sh.events){
   const sid=sh.id+':'+l.id,shift=ok&&ws?ws.shifts?.[sh.id]:null,r=shift?.cases?.[l.id];
   const done=ok?r?.closedAt!=null:null;let detail='',score=null;
   if(done===true)try{const g=W.caseGrade(l,r);if(Number.isInteger(g?.score)&&g.score>=0&&g.score<=100){score=g.score;detail='Учебный результат '+g.score+'/100'}}catch{}
   // Only the top eligible queued case is suggested by Today's plan. Other
   // already-arrived cases remain reachable by explicit user navigation.
   let priorityReady=false;try{priorityReady=!!shift&&W.queue(sh,shift)[0]?.id===l.id}catch{}
   add('shift',sid,l.title,'workshift50/case-'+sh.id+'--'+l.id,done,detail,{roles:[l.domain==='soc'?'soc':'sa'],reachable:!!shift&&l.arrival<=shift.time,priorityReady,score})
  }
 }
 const simulation=m.simulations47,diagnoses=simulation?.study?.faults,ds38=state('learn38');
 if(valid(root.KVSimulations,simulation)&&Array.isArray(diagnoses)&&diagnoses.length===100){
  const cases=subtree(ds38,'cases');
  for(const [i,l] of diagnoses.entries()){
   const r=record(cases,String(i)),done=r===null?null:flag(r,'pass');
   add('study',String(i),l[0],'study/case-'+i,done,'',{roles:['sa','soc']});
  }
 }
 const infrastructure=m.infrastructure49,X=root.KVInfra49,raw=state('company49');
 if(valid(X,infrastructure)){
  let st=null,view=null;
  try{st=raw===undefined?X.initial(infrastructure):raw;if(X.stateValid(infrastructure,st)===true)view=X.ticketEvidence(infrastructure,st)}catch{}
  for(const t of infrastructure.tickets){
   const v=view?.[t.id],ever=v?v.everVerified===true:null;
   const done=v?v.currentVerified===true:null;
   const detail=v?'Подтверждения '+v.read+'/'+v.total+' · '+(done?'проверено сейчас':ever?'ранее проверено, требуется повторная проверка':!v.reachable?'ожидает зависимостей':'не проверено'):'Состояние не распознано';
   add('infra',t.id,t.title,'infra49/ticket-'+t.id,done,detail,{reachable:!!v&&v.reachable===true,everVerified:ever,currentVerified:done});
  }
 }
 // The 5.4 SOC summaries expose only counts and validated lesson linkage.
 try{const soc=root.KVMastery54?.socEvidence?.(S,m);for(const l of soc?.labs||[]){
  const done=!!l.result&&l.result.checked===l.result.total&&(!l.transferAvailable||!!l.transfer?.passed);
  const known=soc.transferStateValid===true;
  const detail=(l.result?l.result.checked+'/'+l.result.total+' базовых ответов; ':'')+(l.transfer?l.transfer.checked+'/'+l.transfer.total+' перенос; ':'');
  add('soc',l.id,l.title,l.route,known?done:null,detail,{lessons:l.lessons,roles:['soc']});
 }}catch{}
 return {items,unresolved,available:items.length>0}
}
function next(ctx,role,stage){
 if(!['sa','soc'].includes(role)||!Array.isArray(stage?.lessons)||!stage.lessons.every(stable))return null;
 const matches=new Set(stage.lessons),rank={'current-infrastructure':0,'historical-simulator':1,'historical-siem':2,'scored-soc-lab':3,'historical-diagnosis':4,'recalculated-case':5,'recalculated-shift':6,'self-reported-homelab':7};
 const rows=evidence(ctx).items.filter(x=>x.done===false&&x.reachable===true&&(x.type!=='recalculated-shift'||x.priorityReady===true)&&x.roles.includes(role)&&x.lessons.some(k=>matches.has(k)));
 rows.sort((a,b)=>rank[a.type]-rank[b.type]||Math.min(...a.lessons.filter(k=>matches.has(k)).map(k=>stage.lessons.indexOf(k)))-Math.min(...b.lessons.filter(k=>matches.has(k)).map(k=>stage.lessons.indexOf(k)))||a.id.localeCompare(b.id,'en',{numeric:true}));
 return rows[0]||null
}
// Stable lesson linkage only. Protected scenario text is delivered with the authenticated bundle.
const DOMAINS={"dns":["s6","s45","s50","s61","s71","s78","s85","s121"],"systemd":["s10","s58","s59","s64"],"permissions":["s9","s56","s57"],"permissionsWindows":["s15","s82","s86"],"ad":["s14","s78","s79","s80","s81","s82","s83","s84","s85","s88","s118"],"backup":["s21","s22","s99","s104"]};
const exactKeys=(v,keys)=>obj(v)&&Object.keys(v).length===keys.length&&keys.every(k=>own(v,k));
function validChallenges(b){
 if(!exactKeys(b,['revision','domains'])||b.revision!==1||!exactKeys(b.domains,Object.keys(DOMAINS)))return false;
 const seen=new Set();
 return Object.keys(DOMAINS).every(k=>Array.isArray(b.domains[k])&&b.domains[k].length===2&&b.domains[k].every(row=>{
  if(!Array.isArray(row)||row.length!==4)return false;
  const [q,options,correct,why]=row;
  if(!text(q,1000)||seen.has(q)||!Array.isArray(options)||options.length!==3||!options.every(o=>text(o,500))||new Set(options).size!==3||!Number.isInteger(correct)||correct<0||correct>=options.length||!text(why,1000))return false;
  seen.add(q);return true;
 }))
}
const GAP_IDS=['s69','s74','s114'];
function validGaps(b){
 if(!exactKeys(b,['revision','lessons'])||b.revision!==1||!exactKeys(b.lessons,GAP_IDS))return false;
 const seen=new Set();
 return GAP_IDS.every(id=>{
  const row=b.lessons[id];if(!Array.isArray(row)||row.length!==4)return false;
  const [q,options,correct,why]=row;
  if(!text(q,1000)||seen.has(q)||!Array.isArray(options)||options.length!==3||!options.every(o=>text(o,500))||new Set(options).size!==3||!Number.isInteger(correct)||correct<0||correct>=options.length||!text(why,1000))return false;
  seen.add(q);return true;
 })
}
function challenges(id){
 if(!stable(id)||id[0]!=='s'||!text(media?.sysadmin30?.lessons?.[+id.slice(1)]?.title,240))return [];
 const bank=media?.practice56Challenges,gaps=media?.practice58Gaps;
 const domain=Object.keys(DOMAINS).find(k=>DOMAINS[k].includes(id));
 const rows=GAP_IDS.includes(id)&&validGaps(gaps)?[gaps.lessons[id]]:domain&&validChallenges(bank)?bank.domains[domain]:[];
 return rows.map(([q,options,correct,why],i)=>{const shift=(+id.slice(1)+i+1)%options.length;return {kind:'mc',q,options:options.slice(shift).concat(options.slice(0,shift)),correct:(correct-shift+options.length)%options.length,answer:options[correct],why,scenario:true}})
}
const api={init,evidence,next,challenges,validChallenges,validGaps};root.KVPractice56=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
