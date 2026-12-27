const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const source=fs.readFileSync(require.resolve('../assets/library.js'),'utf8');
const code=source.slice(source.indexOf('const bitrate57='),source.indexOf('function draw22()'))+source.slice(source.indexOf('function pollDue57('),source.indexOf('function autoVisible57()'));
const ctx={Set,Map,Date,volume:n=>String(n)};vm.runInNewContext(code,ctx);
test('adaptive autopollling: no hidden/playback/busy traffic; 60 seconds queued and 120 seconds idle, foreground/queue force immediate except debounce',()=>{
 const base={visible:true,playerOpen:false,busy:false,token:'paired',last:1000,now:61000,force:false,queueSize:1},due=ctx.pollDue57;
 assert(due(base));assert(!due({...base,now:60999}));
 assert(!due({...base,queueSize:0}));assert(due({...base,queueSize:0,now:121000}));
 for(const patch of [{visible:false},{playerOpen:true},{busy:true},{token:''}])assert(!due({...base,...patch,force:true,now:999999}));
 assert(due({...base,force:true,now:2000}));assert(!due({...base,force:true,now:1999}));
 assert.match(source,/parent\.document\.hidden/);assert.match(source,/\.kv-player-dialog\[open\]/);assert.match(source,/autoController57\?\.abort\(\)/);
 assert.match(source,/scan22\.onclick=async\(\)=>[\s\S]*?await scanFolder\(\)/);
 assert.match(source,/parent\.addEventListener\('focus',\(\)=>checkActive\(true\)\)/);
 assert.match(source,/if\(userChanged===true\)autoScan57\(true\)/);
});
const card=(duration,mirror)=>({dataset:mirror?{mirror}:{},querySelectorAll:()=>duration?[{textContent:duration}]:[]});
test('queue estimate uses catalog duration and quality, counts unknown separately, deduplicates mirrors and excludes already found files',()=>{
 const rows=new Map([['a',{card:card('01:00:00','same')}],['b',{card:card('01:00:00','same')}],['c',{card:card('unknown')}],['d',{card:card('00:05:00')}],['e',{card:card('12:30')}]]);
 const files=new Map([['d',{size:1000000,seconds:300}]]),saved=new Set(['d']);
 const x=ctx.queueEstimate57(['a','b','c','d','e'],720,saved,files,rows);
 assert.equal(x.items,3);assert.equal(x.known,2);assert.equal(x.unknown,1);assert.equal(x.already,1);assert.equal(x.existingBytes,1000000);
 assert.equal(x.low,Math.ceil(4350*1.5*1000000/8));assert.equal(x.high,Math.ceil(4350*3*1000000/8));
 assert.equal(ctx.queueEstimate57(['a'],1080,new Set(),new Map(),rows).low,1350000000);
 assert.equal(ctx.queueEstimate57(['a','b'],720,new Set(['a']),new Map(),rows).items,1,'marked alias must not suppress an eligible item');
 assert.equal(ctx.seconds57('1:02:03'),3723);assert.equal(ctx.seconds57('12:30'),750);assert.equal(ctx.seconds57('1:79:00'),0);
 assert.match(ctx.estimateText57(x,1000000,Date.now()),/Свободно по проверке Termux/);
 assert.match(ctx.estimateText57(x,1000000,Date.now()),/Возможна нехватка места/);
 assert.match(ctx.estimateText57(x,undefined,0),/Свободное место на планшете не проверено/);
 assert.match(ctx.estimateText57(x,1000000,Date.now()-400000),/устарела/);
});
test('bulk warning uses measured physical disk, manual blob survives Termux duplicate, decoder supports optional new server marker',()=>{
 assert.match(source,/ids\.length>1&&Number\.isFinite\(disk\?\.free\)/);
 assert.match(source,/estimate\.high>disk\.free/);assert.match(source,/битрейт/i);
 assert.match(source,/if\(oldFile&&!oldFile\.streamURL\)extras\.set\('copy-'\+raw,entry\)/);
 assert.match(source,/else\{[\s\S]*?files\.set\(id,entry\)/);
 assert.match(source,/Number\(result\._bridge\)<57/);
 assert.match(source,/parent\.KVTermux55\.request/);
});
