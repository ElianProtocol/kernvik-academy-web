/* Deterministic three-way merge; new state-machine records are atomic at their stable ID. */
(function(root){'use strict';
const M=Symbol('missing'), plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
function equal(a,b){
 if(a===b)return true;
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
 if(Array.isArray(a))return a.length===b.length&&a.every((v,i)=>equal(v,b[i]));
 const keys=Object.keys(a);
 return keys.length===Object.keys(b).length&&keys.every(k=>Object.prototype.hasOwnProperty.call(b,k)&&equal(a[k],b[k]));
}
function records(v){
 if(v===M)return Object.create(null);
 if(!Array.isArray(v)||!v.every(x=>plain(x)&&typeof x.id==='string'&&x.id))return null;
 const map=Object.fromEntries(v.map(x=>[x.id,x]));
 return Object.keys(map).length===v.length?map:null;
}
// These records contain interdependent fields: e.g. due/stage/rating,
// completion/sections, clock/cases/journal. Merging their leaves can
// manufacture a state neither device produced. Disjoint IDs still merge.
const atomicMaps={repeat50:'items',portfolio50:'projects',workshift50:'shifts',socskills51:'labs',socskills54:'labs'};
function atomicRecord(path){if(path.length===2&&['lessons','exams','labs'].includes(path[0]))return true;if(path[0]!=='meta')return false;if(path.length===4&&path[1]==='career32'&&path[2]==='questions')return true;if(path.length===4&&Object.hasOwn(atomicMaps,path[1])&&atomicMaps[path[1]]===path[2])return true;return path.length===5&&path[1]==='interview50'&&path[2]==='roles'&&['soc','sa'].includes(path[3])}
function merge(base,local,remote){const conflicts=[];function visit(b,l,r,path){if(equal(l,r))return l;if(equal(l,b))return r;if(equal(r,b))return l;
if(atomicRecord(path)){conflicts.push(path.join('.'));return l;}
if(path.length===2&&path[0]==='meta'&&path[1]==='library25'&&Array.isArray(l)&&Array.isArray(r)){
 const maps=[b,l,r].map(records);
 if(maps.every(Boolean)){
  const merged=visit(...maps,path.concat('records'));
  return Object.values(merged);
 }
}
if((b===M||plain(b))&&plain(l)&&plain(r)){const out=Object.create(null);for(const k of new Set([...Object.keys(b===M?{}:b),...Object.keys(l),...Object.keys(r)])){const has=(x)=>x!==M&&Object.prototype.hasOwnProperty.call(x,k)?x[k]:M;const val=visit(has(b),has(l),has(r),path.concat(k));if(val!==M)out[k]=val;}return out}
conflicts.push(path.join('.')||'progress');return l;}
return {value:visit(base,local,remote,[]),conflicts};}
root.KVSyncCore={equal,merge};if(typeof module!=='undefined')module.exports=root.KVSyncCore;
})(typeof window!=='undefined'?window:globalThis);
