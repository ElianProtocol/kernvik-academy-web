const test=require('node:test');
const assert=require('node:assert/strict');
const M=require('../assets/migration.js');
const owner='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',other='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const session=id=>JSON.stringify({user:{id},access_token:'synthetic-secret',refresh_token:'synthetic-refresh'});
const progress=JSON.stringify({version:6,lessons:{1:{pass:true}},meta:{x:1}});
const snapshot={owner,date:'2026-12-26',time:123,raw:progress,stats:{}};
function storage(entries={}){
 const data=new Map(Object.entries(entries));return {get length(){return data.size},key:i=>[...data.keys()][i],getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k),data};
}
const source=()=>storage({
 'kv-cloud-session-v1':session(owner),'kv-tablet-key-v1':'never-export','kernvik-vault-v1':'never-export',
 'kernvik-academy-v1':progress,'kernvik-watchlist-v1':'{"video":true}','kernvik:local-video:v1':'["abc"]','kv-offline-links-v1':'{"file-a":"abc"}','kernvik:position:abc':'32',
 ['kv-cloud-v1:'+owner+':academy']:JSON.stringify({revision:1,payload:JSON.parse(progress)}),
 ['kv-queue22:'+owner]:'{"ids":["abc"],"quality":"720"}',['kv-queue22:'+other]:'{"ids":["other"]}'
});
const payload=()=>({format:M.FORMAT,owner,entries:M.collect(source(),owner),snapshots:[snapshot]});
const adapter=(list=[],fail=false)=>({list:async()=>list,insert:async rows=>{if(fail)throw Error('quota');list.push(...rows)}});
test('archive allowlists only Academy state and never includes sessions, Termux key or another owner',()=>{
 const keys=M.collect(source(),owner).map(x=>x[0]);assert.ok(keys.includes('kernvik-academy-v1'));assert.ok(keys.includes('kv-offline-links-v1'));
 for(const k of ['kv-cloud-session-v1','kv-tablet-key-v1','kernvik-vault-v1','kv-queue22:'+other])assert.ok(!keys.includes(k));
});
test('encrypted archive roundtrip, wrong password and wrong account are rejected',async()=>{
 const p=payload(),text=await M.seal(p,'a-strong-backup-password');
 assert.ok(!text.includes('lesson')&&!text.includes('video')&&!text.includes(owner));
 assert.deepEqual(await M.unseal(text,'a-strong-backup-password',owner),p);
 await assert.rejects(M.unseal(text,'wrong',owner),/пароль/);
 await assert.rejects(M.unseal(text,'a-strong-backup-password',other),/аккаунту/);
});
test('safe import writes only missing entries and snapshots, leaves original and refuses conflicts',async()=>{
 const old=source(),p=payload(),dest=storage({'kv-cloud-session-v1':session(owner),'kernvik-vault-v1':'destination-vault'});
 const snaps=[];await M.apply(p,owner,dest,adapter(snaps));assert.equal(dest.getItem('kernvik-academy-v1'),progress);
 assert.equal(dest.getItem('kernvik-vault-v1'),'destination-vault');assert.equal(dest.getItem('kv-cloud-session-v1'),session(owner));assert.equal(snaps.length,1);
 assert.equal(old.getItem('kv-tablet-key-v1'),'never-export');
 assert.deepEqual(await M.apply(p,owner,dest,adapter(snaps)),{keys:0,snapshots:0});
 const conflict=storage({'kv-cloud-session-v1':session(owner),'kernvik-academy-v1':'different'});await assert.rejects(M.apply(p,owner,conflict,adapter()),/отличающиеся/);assert.equal(conflict.getItem('kernvik-academy-v1'),'different');
});
test('failed snapshot import rolls back only new local writes and does not erase existing data',async()=>{
 const dest=storage({'kv-cloud-session-v1':session(owner),'kernvik-watchlist-v1':'{"video":true}'});
 await assert.rejects(M.apply(payload(),owner,dest,adapter([],true)),/quota/);
 assert.equal(dest.getItem('kernvik-watchlist-v1'),'{"video":true}');assert.equal(dest.getItem('kernvik-academy-v1'),null);
});
test('rejects malformed, prototype-bearing and unsupported progress records before any write',async()=>{
 const dest=storage({'kv-cloud-session-v1':session(owner)}),p=payload();
 for(const entry of [
  ['kernvik-academy-v1','{"version":999,"lessons":{}}'],
  ['kernvik-academy-v1','{"version":6,"lessons":{},"meta":{"__proto__":{"bad":true}}}'],
  ['kv-offline-links-v1','{"file-a":42}'],
  ['kernvik:local-video:v1','[{}]'],
  ['kv-video38:'+owner,'[]'],
  ['kv-timestamps:abc','[[-10,"bad"]]'],
  ['kernvik:playback:v2','{"clips":{"abc":[[12,1]]},"days":{}}']
 ]){
  const modified={...p,entries:[...p.entries.filter(x=>x[0]!==entry[0]),entry]};
  await assert.rejects(M.apply(modified,owner,dest,adapter()),/недопустим/i);
  assert.equal(dest.getItem('kernvik-academy-v1'),null);
 }
});
test('account change during snapshot commit rolls back both newly inserted local records and snapshots',async()=>{
 const dest=storage({'kv-cloud-session-v1':session(owner),'kernvik-watchlist-v1':'{"video":true}'}),snapshots=[];
 const transient={list:async()=>snapshots,insert:async rows=>{snapshots.push(...rows);dest.setItem('kv-cloud-session-v1',session(other))},removeInserted:async rows=>{for(const r of rows){const i=snapshots.indexOf(r);if(i>=0)snapshots.splice(i,1)}}};
 await assert.rejects(M.apply(payload(),owner,dest,transient),/Аккаунт изменился/);
 assert.equal(dest.getItem('kernvik-academy-v1'),null);assert.equal(dest.getItem('kernvik-watchlist-v1'),'{"video":true}');assert.equal(snapshots.length,0);
});
