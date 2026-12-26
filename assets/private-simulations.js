/* Private simulation packs; legacy migration reads only local hashed shell assets.
 * No dynamic code execution, no historical network fetch, no writes to public caches. */
(function(root){
'use strict';
const text=x=>typeof x==='string'&&x.trim().length>0;
const arr=(x,n,fn)=>Array.isArray(x)&&x.length===n&&x.every(fn);
const strings=(x,n)=>arr(x,n,text);
const category=i=>[15,30,45,55,65,75,85,100].findIndex(n=>i<n);
const path=x=>text(x)&&/^[a-z]+(?:\/[\w-]+){0,3}$/.test(x);
function valid(d){
 try{
  return d?.version===1&&arr(d.study?.faults,100,(x)=>Array.isArray(x)&&x.length===6&&x.slice(0,5).every(text)&&Number.isInteger(x[5])&&x[5]>=0&&x[5]<8)&&d.study.faults.every((x,i)=>x[5]===category(i))&&
   arr(d.shift?.configs,20,x=>Array.isArray(x)&&x.length===7&&Number.isInteger(x[0])&&x[0]>=0&&x[0]<8&&x.slice(1,5).every(text)&&Number.isInteger(x[5])&&x[5]>=0&&x[5]<x[4].split('|').length&&text(x[6]))&&
   arr(d.shift?.tips,7,x=>strings(x,2))&&arr(d.shift?.staff,50,x=>x&&text(x.id)&&text(x.name)&&text(x.team)&&text(x.role))&&d.shift.staff.every((x,i)=>x.id==='U'+String(i+1).padStart(3,'0'))&&
   arr(d.campus?.projects,10,x=>strings(x,6)&&path(x[5]))&&arr(d.campus?.verbs,10,x=>strings(x,6))&&arr(d.campus?.patterns,24,x=>strings(x,3))&&
   d.campus?.verbOverrides&&typeof d.campus.verbOverrides==='object'&&!Array.isArray(d.campus.verbOverrides)&&Object.keys(d.campus.verbOverrides).every(k=>k==='6:3'&&text(d.campus.verbOverrides[k]))&&strings(d.campus?.labInstructions,10)&&strings(d.campus?.campaignBriefs,6)&&arr(d.campus?.analogies,6,x=>strings(x,2))&&
   arr(d.career?.guides,8,x=>strings(x,6)&&path(x[5]))&&arr(d.hub?.apps,5,x=>strings(x,3))&&strings(d.hub?.events,7);
 }catch{return false}
}
// Parse arrays, strings and integer literals only. Never evaluate script source.
function literal(source,start){
 let p=start;
 function ws(){while(/\s/.test(source[p]||'')&&p<source.length)p++}
 function parse(){
  ws();const ch=source[p++];
  if(ch==='['){const values=[];ws();if(source[p]===']'){p++;return values}
   for(let i=0;i<1000;i++){values.push(parse());ws();const sep=source[p++];if(sep===']')return values;if(sep!==',')throw Error('literal separator');ws();if(source[p]===']'){p++;return values}}
   throw Error('literal too large')
  }
  if(ch==="'"||ch==='"'||ch==='\x60'){
   let out='';for(let i=0;i<200000&&p<source.length;i++){
    const c=source[p++];if(c===ch)return out;
    if(ch==='\x60'&&c==='$'&&source[p]==='{')throw Error('dynamic template');
    if(c!=='\\'){out+=c;continue}
    const e=source[p++],esc={'n':'\n','r':'\r','t':'\t','b':'\b','f':'\f','v':'\v','0':'\0'};
    if(e in esc){out+=esc[e];continue}
    if(e==='u'||e==='x'){const n=e==='u'?4:2,h=source.slice(p,p+n);if(!new RegExp('^[0-9a-f]{'+n+'}$','i').test(h))throw Error('literal escape');out+=String.fromCharCode(parseInt(h,16));p+=n;continue}
    if(e==='\n')continue;
    if(e==="'"||e==='"'||e==='\x60'||e==='\\'||e==='$'){out+=e;continue}
    throw Error('literal escape')
   }
   throw Error('unterminated string')
  }
  p--;const num=/^-?\d+/.exec(source.slice(p));if(num){p+=num[0].length;return Number(num[0])}
  throw Error('not a literal')
 }
 return {value:parse(),next:p};
}
function at(src,marker,from=0){const n=src.indexOf(marker,from);if(n<0)throw Error('legacy marker');return literal(src,n+marker.length)}
function rows(src,name,n){const value=at(src,'const '+name+'=').value;return value.split('\n').map(x=>x.split('|')).map((x,i)=>n?[...x,category(i)]:x)}
function staff(src){
 const line=src.split('\n').find(x=>x.startsWith('const staff=Array.from('));if(!line)throw Error('legacy staff');
 const fn=at(line,'name:').value.split(' '),ln=at(line,"+' '+").value.split(' '),roles=at(line,'role:').value,teams=at(src,'const teams=').value;
 return Array.from({length:50},(_,i)=>({id:'U'+String(i+1).padStart(3,'0'),name:fn[i%10]+' '+ln[Math.floor(i/10)],team:teams[i%5],role:roles[i%5]}))
}
function analogies(src){
 const out=[],lines=src.slice(src.indexOf('const tip=[')).split('\n').slice(1,7);
 for(const line of lines){const n=line.indexOf('/i,');if(n<0)throw Error('legacy analogy');const a=literal(line,n+3),next=line.indexOf(',',a.next);if(next<0)throw Error('legacy analogy');out.push([a.value,literal(line,next+1).value])}
 return out
}
function extract(s){
 const d={version:1,
  study:{faults:rows(s.study38,'faults',true)},
  shift:{configs:at(s.shift37,'const configs=').value,tips:at(s.shift37,'const tips=').value,staff:staff(s.shift37)},
  campus:{projects:at(s.campus44,'const projects=').value,verbs:rows(s.campus44,'verbs'),patterns:rows(s.campus44,'patterns'),verbOverrides:s.campus44.includes("n==='3'?")?{'6:3':at(s.campus44,"n==='3'?").value}:{},
   labInstructions:at(s.campus44,"el(b,'p','2. '+").value,campaignBriefs:at(s.campus44,"el(d,'blockquote','Руководитель · '+").value,analogies:analogies(s.campus44)},
  career:{guides:at(s.pro39,'const guides=').value},
  hub:{apps:at(s.hub36,'const apps=').value,events:at(s.hub36,'const events=').value}};
 if(!valid(d))throw Error('legacy shape');return d
}
const hashes={
 study38:['f83e5009f4f7083653c0ef6d1b04facf06985920b2cf1bbc650320f8bdd285b0','59f1b522df40818c631dd6f98145f8718f631684b31c3ef712212bbc79d4c9cf'],
 shift37:['ef99d1414c8b152242b782140105e5b8e583b7a772b188d81e7a611a6d65074c','8744bffdb1b323659433f297da2d802a35534b2d267bbfc3c96a38ae46fd3142'],
 campus44:['2c4093663ab3aa22313b17fe7bb7b0566a93cf49d5586b60154adbd3ed28b4f4','9e6b775db3a8075b5246bcd5675427a6f9a53d018dc8bac3d566baf730f3fbcb'],
 pro39:['7e341d0e04736687a7119048d8b64c1cb81f7009bcf7299eafbed7db8d5aad7a','49f8257bd2f3266788ef3471740a9fdcbdf90617c2e701ebb1202964d2579c51','3401f28beaadcd8debb803b37ec8e717cde740c6684d748d576126280bb14c40'],
 hub36:['0556696f56e0cd0124d65ecbad9efd0ebcba59e061df3816ba64d880f863db94','373a6fb755aa3dfd9efa30c4e68f9e4ced340ce4587e130937c93a986fcfb1c4']
};
async function legacy(){
 if(!root.caches||!root.crypto?.subtle||!root.location)return null;
 try{
  const ownerRoot=new URL('.',root.location.href),names=(await root.caches.keys()).filter(n=>n.startsWith('kernvik-private-shell-')).reverse();
  for(const name of names){
   const cache=await root.caches.open(name),src={};
   for(const [key,allowed] of Object.entries(hashes)){
    const r=await cache.match(new URL('assets/'+key+'.js',ownerRoot).href);if(!r?.ok)break;
    const bytes=await r.arrayBuffer(),hash=Array.from(new Uint8Array(await root.crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
    if(!allowed.includes(hash))break;
    src[key]=new TextDecoder().decode(bytes)
   }
   if(Object.keys(src).length===Object.keys(hashes).length){try{return extract(src)}catch{}}
  }
 }catch{}
 return null
}
let current=null;
async function prepare(media){
 const m=media||{};
 if(valid(m.simulations47)){current=m.simulations47;return m}
 current=await legacy();
 return current?{...m,simulations47:current}:m
}
const api={valid,prepare,legacy,get data(){return current}};
if(typeof module==='object'&&module.exports)module.exports={...api,literal,extract,hashes};else root.KVSimulations=api;
})(typeof window==='object'?window:globalThis);
