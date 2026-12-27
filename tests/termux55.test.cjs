const {test}=require('node:test'),assert=require('node:assert/strict'),{createHmac}=require('node:crypto'),fs=require('fs'),M=require('../assets/termux55.js');
const token='k'.repeat(24),other='x'.repeat(24);
function reply(text,status=200,length=String(text.length)){return new Response(text,{status,headers:{'Content-Length':length}})}
function mock({key=token,mode='correct',activeChange}={}){
 const calls=[];return {calls,fetch:async(url,opts)=>{
  calls.push({url,opts});assert.equal(new URL(url).origin,'http://127.0.0.1:38671');assert.equal(opts.credentials,'omit');assert.equal(opts.redirect,'error');
  if(url.includes('/pair/')){
   assert.equal(opts.headers.Authorization,undefined);assert.equal(opts.method,'GET');assert.match(new URL(url).pathname,/^\/pair\/[a-f0-9]{32}$/);
   if(activeChange)activeChange();
   const proof=createHmac('sha256',key).update(new URL(url).pathname).digest('hex');
   if(mode==='old')return reply('not found',404);
   if(mode==='short')return reply('a'.repeat(63));
   if(mode==='long')return reply('a'.repeat(65),'200','64');
   if(mode==='nonhex')return reply('z'.repeat(64));
   if(mode==='wrong')return reply('0'.repeat(64));
   return reply(proof)
  }
  assert.equal(opts.headers.Authorization,'Bearer '+token);return reply('ok');
 }}
}
test('every successful bearer request has fresh exact challenge, no key in URL/probe, including DELETE',async()=>{
 const x=mock();assert.equal((await M.request(x.fetch,token,'videos')).status,200);assert.equal((await M.request(x.fetch,token,'remove/'+'a'.repeat(64),{method:'DELETE'})).status,200);
 assert.equal(x.calls.length,4);assert.notEqual(x.calls[0].url,x.calls[2].url);
 assert.equal(x.calls[1].opts.method,'GET');assert.equal(x.calls[3].opts.method,'DELETE');
 assert(!x.calls.some(c=>c.url.includes(token)));assert.equal(x.calls[0].opts.headers.Authorization,undefined);assert.equal(x.calls[2].opts.headers.Authorization,undefined);
});
test('wrong proof, wrong key, malformed, old server or oversized challenge never send bearer',async()=>{
 for(const bad of [{mode:'wrong'},{key:other},{mode:'old'},{mode:'short'},{mode:'long'},{mode:'nonhex'}]){
  const x=mock(bad);await assert.rejects(M.request(x.fetch,token,'videos'),e=>e.code==='TERMUX_PROOF');assert.equal(x.calls.length,1);assert.equal(x.calls[0].opts.headers.Authorization,undefined);
 }
});
test('missing WebCrypto, invalid path/token and aborted request fail closed before any bearer',async()=>{
 const no=()=>assert.fail('unexpected fetch');
 for(const [k,path,opt] of [[token,'http://example.test',{}],['bad','videos',{}],[token,'remove/'+'a'.repeat(64),{}],[token,'videos',{cryptoImpl:null}],[token,'videos',{active:()=>false}]]){
  await assert.rejects(M.request(no,k,path,opt),e=>e.code==='TERMUX_PROOF');
 }
 const controller=new AbortController();controller.abort();await assert.rejects(M.request(no,token,'videos',{signal:controller.signal}),e=>e.code==='TERMUX_PROOF');
});
test('owner or key change during challenge prevents subsequent bearer and stale playback verification',async()=>{
 let alive=true;const x=mock({activeChange:()=>{alive=false}});await assert.rejects(M.request(x.fetch,token,'videos',{active:()=>alive}),e=>e.code==='TERMUX_PROOF');assert.equal(x.calls.length,1);assert.equal(x.calls[0].opts.headers.Authorization,undefined);
 alive=true;const y=mock();assert.equal(await M.verify(y.fetch,token,{active:()=>alive}),true);assert.equal(y.calls.length,1);assert.equal(y.calls[0].opts.headers.Authorization,undefined);
});
test('timeout stops proof and never sends bearer',async()=>{
 let n=0;const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10);
 try{await assert.rejects(M.request(async(url,opts)=>{n++;assert.match(url,/\/pair\//);assert.equal(opts.headers.Authorization,undefined);return new Promise((_,reject)=>{if(opts.signal.aborted)reject(Error('abort'));else opts.signal.addEventListener('abort',()=>reject(Error('abort')),{once:true})})},token,'videos',{signal:controller.signal,timeoutMs:1000}),e=>e.code==='TERMUX_PROOF');assert.equal(n,1)}finally{clearTimeout(timer)}
});
test('all browser bearer paths use shared verifier and manual playback remains independent',()=>{
 for(const file of ['library.js','work.js','offline54.js']){
  const code=fs.readFileSync(require.resolve('../assets/'+file),'utf8');assert.doesNotMatch(code,/Authorization\s*:\s*['"]Bearer/);assert.match(code,/\.request\(/)
 }
 const code=fs.readFileSync(require.resolve('../assets/library.js'),'utf8');assert.match(code,/if\(file\.streamURL\)\{[\s\S]*?KVTermux55\.verify/);assert.match(code,/'remove\/'\+x\.file\.remove/);
});
