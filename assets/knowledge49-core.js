/* Shared competency evidence. Derived from completed stable course IDs; never writes, grades or awards XP. */
(function(root){'use strict';
const expected=[...Array.from({length:130},(_,i)=>'s'+i),...Array.from({length:38},(_,i)=>'i'+(i+1))];
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const text=(v,max=1200)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
function valid(m){
 if(m?.revision!==1||!Array.isArray(m.skills)||m.skills.length<1||m.skills.length>600||!obj(m.lessons))return false;
 const ids=new Set(),by=new Map();
 for(const a of m.skills){if(!obj(a)||!text(a.id,64)||!/^[a-z][a-z0-9_-]*$/.test(a.id)||['constructor','prototype'].includes(a.id)||ids.has(a.id)||!text(a.title,180)||!text(a.group,90)||!text(a.description)||!Array.isArray(a.prerequisites)||a.prerequisites.length>30||new Set(a.prerequisites).size!==a.prerequisites.length)return false;ids.add(a.id);by.set(a.id,a)}
 for(const a of m.skills)if(!a.prerequisites.every(k=>typeof k==='string'&&ids.has(k)&&k!==a.id))return false;
 if(Object.keys(m.lessons).length!==expected.length||!expected.every(k=>own(m.lessons,k)))return false;
 const linked=new Set();for(const k of expected){const a=m.lessons[k];if(!Array.isArray(a)||!a.length||a.length>30||new Set(a).size!==a.length||!a.every(x=>typeof x==='string'&&ids.has(x)))return false;a.forEach(x=>linked.add(x))}
 if(linked.size!==ids.size)return false;
 // A prerequisite loop is not a useful learning plan and is rejected, not silently broken.
 const colors=new Map();function visit(id){if(colors.get(id)===1)return false;if(colors.get(id)===2)return true;colors.set(id,1);if(!by.get(id).prerequisites.every(visit))return false;colors.set(id,2);return true}
 return [...ids].every(visit)
}
function idSet(v){return new Set(v&&typeof v!=='string'&&typeof v[Symbol.iterator]==='function'?[...v].filter(x=>typeof x==='string'&&expected.includes(x)):[])}
function completed(ctx){
 const C=ctx?.C,S=ctx?.S,result=[];
 for(const l of C?.lessons||[])if(Number.isInteger(l?.id)&&l.id>=1&&l.id<=38){let pass=false;try{pass=typeof ctx.lessonDone==='function'?ctx.lessonDone(l)===true:S?.lessons?.[l.id]?.pass===true}catch{}if(pass)result.push('i'+l.id)}
 // The native SysAdmin completion model requires explicit read, practice, and
 // every graded q-slot (3 legacy or 15 extended questions), even if the course
 // material itself is temporarily unavailable on an old encrypted cache.
 let stats;try{stats=root.KVWork?.sysStats?.(S)}catch{};
 for(let i=0;i<130;i++){const marks=S?.meta?.sysadmin?.[i];const keys=['read','practice',...Array.from({length:i<36?3:15},(_,j)=>'q'+j)];let done=keys.every(k=>marks?.[k]===true);if(stats?.expanded&&typeof stats.complete==='function')try{done=stats.complete(i)===true}catch{}if(done)result.push('s'+i)}
 return result
}
function weak(ctx){const S=ctx?.S||{},ids=new Set();for(let i=1;i<=38;i++){const l=S.lessons?.[i];if(l?.pass!==true&&Number(l?.attempts)>0)ids.add('i'+i)}for(const [k,v] of Object.entries(S.memory?.checks||{})){const m=/^(\d+):[0-9]$/.exec(k);if(m&&+m[1]>0&&+m[1]<=38&&v?.lastOK===false&&Number(v.total)>0)ids.add('i'+m[1])}// The latest submitted practice exam in each role can suggest revision, but
 // never grants or revokes the underlying lesson pass or shared evidence.
 const latest=new Map();for(const r of Object.values(S.meta?.exam49?.results||{})){if(!r||!['soc','sa'].includes(r.role)||!Number.isFinite(r.submittedAt)||!Array.isArray(r.domains))continue;const prev=latest.get(r.role);if(!prev||r.submittedAt>prev.submittedAt)latest.set(r.role,r)}
 for(const r of latest.values())for(const d of r.domains){if(!Number.isFinite(d?.max)||d.max<=0||!Number.isFinite(d.earned)||d.earned<0||d.earned>=d.max*.8)continue;let m=/^lesson\/(\d+)$/.exec(d.review||'');if(m&&+m[1]>=1&&+m[1]<=38){ids.add('i'+(+m[1]));continue}m=/^sysadmin\/lesson-(\d+)$/.exec(d.review||'');if(m&&+m[1]>=0&&+m[1]<130)ids.add('s'+(+m[1]))}
 return [...ids]}
function analyze(mapping,completedLessonIds,weakLessonIds){
 if(!valid(mapping))return null;
 const direct=idSet(completedLessonIds),weakIds=idSet(weakLessonIds),learnedBy=new Map(mapping.skills.map(x=>[x.id,[]]));
 // Only direct evidence teaches skills. Shared lesson credit never recursively
 // becomes a new evidence source; prerequisites also never count as completed.
 for(const k of expected)if(direct.has(k))for(const id of mapping.lessons[k])learnedBy.get(id).push(k);
 const learned=id=>learnedBy.get(id).length>0;
 const skills=mapping.skills.map(a=>{const sources=learnedBy.get(a.id),missingPrerequisites=a.prerequisites.filter(k=>!learned(k));return {...a,status:sources.length?'learned':missingPrerequisites.length?'blocked':'ready',sources:[...sources],missingPrerequisites}});
 const lessons=Object.create(null),summary={total:skills.length,learned:skills.filter(s=>s.status==='learned').length,remaining:0,percent:0,courses:{s:{total:130,direct:0,shared:0,partial:0,remaining:0},i:{total:38,direct:0,shared:0,partial:0,remaining:0}}};
 for(const k of expected){const a=mapping.lessons[k],missing=a.filter(x=>!learned(x)),known=a.length-missing.length,sources=[...new Set(a.flatMap(x=>learnedBy.get(x)))];const state=direct.has(k)?'direct':known===a.length?'shared':known>0?'partial':'remaining';lessons[k]={state,learned:known,total:a.length,missing,sources};summary.courses[k[0]][state]++}
 summary.remaining=summary.total-summary.learned;summary.percent=Math.round(100*summary.learned/summary.total);
 const weakSkills=new Set([...weakIds].flatMap(k=>mapping.lessons[k])),review=skills.filter(x=>weakSkills.has(x.id)&&x.status==='learned').map(x=>x.id);
 const frequency=new Map(skills.map(s=>[s.id,0]));for(const k of expected)if(lessons[k].state!=='direct')for(const s of lessons[k].missing)frequency.set(s,frequency.get(s)+1);
 function downstream(id){return skills.filter(x=>x.status!=='learned'&&x.missingPrerequisites.includes(id)).length}
 const priority=(a)=>Number(weakSkills.has(a.id))*1000+frequency.get(a.id)*5+downstream(a.id)*3;
 const recommendations=skills.filter(s=>s.status==='ready').sort((a,b)=>priority(b)-priority(a)||a.title.localeCompare(b.title,'ru')).slice(0,12).map(x=>x.id);
 return {skills,lessons,summary,recommendations,review}
}
const api={valid,analyze,completed,weak,expected:[...expected]};root.KVKnowledge49Core=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
