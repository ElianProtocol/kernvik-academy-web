const {test}=require('node:test'),assert=require('node:assert/strict'),M=require('../assets/offline54.js');
require('../assets/termux55.js');const {createHmac}=require('node:crypto');
test('pairing change during readable stream prefix cannot report old bridge as ready',async()=>{
 const owner='fixture',old='k'.repeat(24),next='n'.repeat(24),id='a'.repeat(32),ticket='x'.repeat(32);
 const map=new Map([['kv-tablet-key-v1',old],['kv-cloud-session-v1',JSON.stringify({user:{id:owner}})]]),storage={getItem:k=>map.get(k)||null};
 const catalog=M.catalogList([{id,title:'fixture',track:'ib'}]);
 const result=await M.checkVideos({ids:[id],catalog,storage,owner,manual:async()=>({}),active:()=>true,fetcher:async u=>{
  if(u.includes('/pair/'))return new Response(createHmac('sha256',old).update(new URL(u).pathname).digest('hex'),{status:200,headers:{'Content-Length':'64'}});
  if(u.endsWith('/videos'))return {ok:true,json:async()=>({[id]:ticket})};
  return {status:206,headers:{get:k=>k.toLowerCase()==='content-length'?'32':null},body:{getReader:()=>({read:async()=>{map.set('kv-tablet-key-v1',next);return {done:false,value:new Uint8Array(32)}},cancel:async()=>{}})}}
 }});
 assert.deepEqual(result.results,[{id,status:'unknown'}]);assert.equal(result.bridgeError,true);assert.equal(result.unlinked,null);
});
