/* Pure, deterministic three-way merge; arrays are treated as atomic values. */
(function(root){'use strict';
const M=Symbol('missing'), plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const canonical=x=>x===M?'missing':Array.isArray(x)?'['+x.map(canonical).join(',')+']':plain(x)?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}':JSON.stringify(x);
const equal=(a,b)=>canonical(a)===canonical(b);
function merge(base,local,remote){const conflicts=[];function visit(b,l,r,path){if(equal(l,r))return l;if(equal(l,b))return r;if(equal(r,b))return l;
if((b===M||plain(b))&&plain(l)&&plain(r)){const out=Object.create(null);for(const k of new Set([...Object.keys(b===M?{}:b),...Object.keys(l),...Object.keys(r)])){const has=(x)=>x!==M&&Object.prototype.hasOwnProperty.call(x,k)?x[k]:M;const val=visit(has(b),has(l),has(r),path.concat(k));if(val!==M)out[k]=val;}return out}
conflicts.push(path.join('.')||'progress');return l;}
return {value:visit(base,local,remote,[]),conflicts};}
root.KVSyncCore={equal,merge};if(typeof module!=='undefined')module.exports=root.KVSyncCore;
})(typeof window!=='undefined'?window:globalThis);
