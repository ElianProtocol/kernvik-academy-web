const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'..','assets/library.js'),'utf8');
const code=source.slice(source.indexOf('function eligibleDownloads('),source.indexOf('async function share('));
const ctx={Set};vm.runInNewContext(code,ctx);
test('explicit download can retry an unverified saved mark but never an accessible local file',()=>{
 const saved=new Set(['marked','manual','stream']),files=new Map([['manual',{}],['stream',{streamURL:'loopback'}]]),rows=new Map([['marked',{card:{dataset:{mirror:'alternate'}}}]]);
 const ids=['marked','manual','stream','fresh'];
 assert.deepEqual(Array.from(ctx.eligibleDownloads(ids,saved,files,rows)),['fresh']);
 assert.deepEqual(Array.from(ctx.eligibleDownloads(ids,saved,files,rows,true)),['alternate','fresh']);
 assert.ok(saved.has('marked'),'retained mark is not deleted');
});
test('connection loss refreshes catalog availability and both picked and streamed files play',()=>{
 assert.match(source,/if\(!linking\|\|error\?\.code==='TERMUX_PROOF'\)\{clearStreams\(\);paint\(\)\}/);
 assert.match(source,/if\(files\.has\(id\)\)\{openVideo\(id\);return\}/);
 assert.match(source,/if\(saved\.has\(id\)\)\{choose\(id\);return\}/);
 assert.match(source,/r\.unmark=button\(box,'Снять отметку'\)/);
});
