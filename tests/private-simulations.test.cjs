'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../assets/private-simulations.js'),'utf8');
const helper=require('../assets/private-simulations.js');
const array=n=>Array.from({length:n},(_,i)=>i);
const pack={version:1,
 study:{faults:array(100).map(i=>['title'+i,'question','result','reason','fix',[15,30,45,55,65,75,85,100].findIndex(x=>i<x)])},
 shift:{configs:array(20).map(i=>[i%8,'host','title','field','wrong|correct',1,'reason']),tips:array(7).map(i=>['title','body']),staff:array(50).map(i=>({id:'U'+String(i+1).padStart(3,'0'),name:'name',team:'team',role:'role'}))},
 campus:{projects:array(10).map(i=>['title','kind','task','artifact','test','campus/net']),verbs:array(10).map(i=>['v','past','part','ing','object','meaning']),patterns:array(24).map(i=>['title','rule','I $0 $4.']),verbOverrides:{'6:3':'verb'},labInstructions:array(10).map(()=> 'instruction'),campaignBriefs:array(6).map(()=> 'brief'),analogies:array(6).map(()=>['analogy','example'])},
 career:{guides:array(8).map(()=>['title','sub','body','sample','exercise','hub/portfolio'])},hub:{apps:array(5).map(()=>['app','title','task']),events:array(7).map(()=> 'event')}};
assert(helper.valid(pack));
assert(!helper.valid({...pack,shift:{...pack.shift,configs:pack.shift.configs.slice(1)}}));
const invalid=structuredClone(pack);invalid.study.faults[14][5]=2;assert(!helper.valid(invalid));
assert.deepEqual(helper.literal(" ['a', 'b\\n', 1, ['nested'],] ",0).value,['a','b\n',1,['nested']]);
assert.throws(()=>helper.literal("['a', () => 1]",0));
assert.throws(()=>helper.literal('`x\${danger}`',0));
async function run(){
 const context={window:{},URL,TextDecoder,console};context.window=context;context.location={href:'https://example.test/academy/'};context.crypto=crypto.webcrypto;
 let cacheReads=0;context.caches={keys:async()=>['foreign','kernvik-private-shell-old'],open:async()=>{cacheReads++;return {match:async()=>({ok:true,arrayBuffer:async()=>new TextEncoder().encode('not a verified legacy script').buffer})}}};
 vm.createContext(context);vm.runInContext(src,context);const p=context.KVSimulations;
 const current={base:{keep:true},simulations47:pack};assert.equal(await p.prepare(current),current);assert.equal(cacheReads,0);assert.equal(p.data,pack);
 const old={base:{keep:true}};assert.equal(await p.prepare(old),old);assert.equal(p.data,null);assert(cacheReads>0);
 const m={simulations47:pack,company31:{tickets:array(18).map(i=>({id:'t'+i,host:'host',title:'ticket'+i,report:'report',priority:2,steps:[['q',[['a','why'],['b','why']],0]]}))},cdc34:{cases:array(50).map(i=>({id:'case'+i,title:'SOC'+i,brief:'brief',events:[['a']],priority:'high',classification:'incident',verdictWhy:'why',severity:'high',severityWhy:'why',response:[['a','b'],0,'why']}))},sysadmin30:{labs:array(12).map(i=>({title:'lab'+i,case:'case',steps:[['q',['a'],'why']]}))}};
 for(const file of ['study38.js','shift37.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../assets',file),'utf8'),context);
 context.KV38.init(m);assert.equal(context.KV38.faults.length,100);
 context.KV37.init(m);const jobs=context.KV37.jobs();assert.equal(jobs.length,100);assert.equal(jobs[2][5],'shift/config-0');assert.equal(jobs[99][5],'sysadmin/lab-11');
 context.KV38.init({...m,simulations47:undefined});assert.equal(context.KV38.faults.length,0);
 context.KV37.init({...m,simulations47:undefined});assert.equal(context.KV37.jobs().length,0);assert.equal(context.KV37.available(),false);
 console.log('Private pack validation, safe fallback and unchanged stable job indices: PASS');
}
run().catch(e=>{console.error(e);process.exitCode=1});
