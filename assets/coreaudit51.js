/* Fact-checked, private amendments to verified signed 3.2 course data.
   Nothing is changed on disk; apply only exact, bounded, content-only paths. */
(function(root){'use strict';
const own=(o,k)=>o!==null&&typeof o==='object'&&Object.prototype.hasOwnProperty.call(o,k);
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const text=x=>typeof x==='string'&&x.trim().length>0&&x.length<=30000;
const id=x=>typeof x==='string'&&/^(?:i(?:[1-9]|[12]\d|3[0-8])|lab[1-9])$/.test(x);
const ix=x=>Number.isSafeInteger(x)&&x>=0&&x<500;
const leaf=x=>text(x)||Array.isArray(x)&&x.length>0&&x.length<=100&&x.every(text);
const sameShape=(a,b)=>text(a)&&text(b)||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.length>0&&a.length<=100&&a.every(text)&&b.every(text);
function allowed(k,p){
 if(!id(k)||!Array.isArray(p)||p.length<1||p.length>5||!p.every(x=>typeof x==='string'?!['__proto__','prototype','constructor','id','module','correct'].includes(x):ix(x)))return false;
 if(k.startsWith('lab'))return p.length===1&&['environment','deliverable','solution'].includes(p[0])||p.length===2&&['steps','checks'].includes(p[0])&&ix(p[1])||p.length===1&&['steps','checks'].includes(p[0]);
 return p.length===1&&['goal','example','task'].includes(p[0])||
  p.length===3&&p[0]==='sections'&&ix(p[1])&&['title','text'].includes(p[2])||
  p.length===3&&p[0]==='summarySections'&&ix(p[1])&&['title','text'].includes(p[2])||
  p.length===3&&p[0]==='sources'&&ix(p[1])&&['label','url'].includes(p[2])||
  p.length===3&&p[0]==='quiz'&&ix(p[1])&&['q','why'].includes(p[2])||
  p.length===4&&p[0]==='quiz'&&ix(p[1])&&p[2]==='options'&&ix(p[3])||
  p.length===4&&p[0]==='visual'&&p[1]==='nodes'&&ix(p[2])&&['title','sub'].includes(p[3])||
  p.length===2&&p[0]==='visual'&&['title','description'].includes(p[1]);
}
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function valid(pack){
 if(!plain(pack)||pack.revision!==1||!Array.isArray(pack.entries)||pack.entries.length<1||pack.entries.length>500)return false;
 const seen=new Set(),paths=[];
 for(const r of pack.entries){
  if(!plain(r)||!allowed(r.id,r.path)||!leaf(r.expected)||!leaf(r.value)||!sameShape(r.expected,r.value)||equal(r.expected,r.value)||typeof r.source!=='string'||r.source.length>500||!/^https:\/\/[^\s]+$/.test(r.source))return false;
  if(r.path[0]==='sources'&&r.path.at(-1)==='url'&&!(typeof r.value==='string'&&/^https:\/\/[^\s]+$/.test(r.value)))return false;
  const key=r.id+':'+JSON.stringify(r.path);if(seen.has(key))return false;seen.add(key);
  // Overlapping parent and child patches are not permitted.
  if(paths.some(p=>p.id===r.id&&(p.path.length<r.path.length&&p.path.every((v,i)=>v===r.path[i])||r.path.length<p.path.length&&r.path.every((v,i)=>v===p.path[i]))))return false;
  paths.push(r);
 }
 return true
}
function locate(course,r){
 const list=r.id.startsWith('lab')?course?.labs:course?.lessons;
 const n=Number(r.id.replace(/^(lab|i)/,'')),root=Array.isArray(list)?list.find(x=>x?.id===n):null;
 if(!root)return null;let p=root;
 for(const step of r.path.slice(0,-1)){if(!own(p,step))return null;p=p[step]}
 const last=r.path.at(-1);return own(p,last)?[p,last]:null
}
function apply(course,pack){
 if(!valid(pack))return {applied:0,already:0,ok:false};
 const patches=[];let already=0;
 for(const r of pack.entries){
  const found=locate(course,r);if(!found)return {applied:0,already:0,ok:false};
  const [p,k]=found;if(equal(p[k],r.value)){already++;continue}
  if(!equal(p[k],r.expected))return {applied:0,already:0,ok:false};
  patches.push([p,k,r.value])
 }
 // All exact preconditions passed. Apply only strings / same-length string lists.
 for(const [p,k,v] of patches)p[k]=Array.isArray(v)?v.slice():v;
 return {applied:patches.length,already,ok:true}
}
const api={valid,apply,allowed};root.KVCoreAudit51=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
