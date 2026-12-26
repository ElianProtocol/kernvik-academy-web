const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'..','assets/cloud-sync.js'),'utf8');
const code=source.slice(source.indexOf('function protectedHost()'),source.indexOf('function filters('));
function env(response,override={},offline=false,iframe=false){
 const initial={user:{id:'owner',email:'test@example.invalid'},refresh_token:'old',access_token:'expired',expires_at:0,...override};
 let ss=initial, reloads=0,writes=0,clears=0;
 const ctx={SESSION:'session',conflict:null,session:()=>ss,locked:async(name,fn)=>fn(),store:(key,value)=>{ss=value;writes++},saveSession:r=>{ss=r;writes++;return r},
 window:{KVProtected:true,KVOfflineOnly:offline,KVPrivateReload:()=>{reloads++},KVPrivateCache:{clear:()=>{clears++}}},
 localStorage:{removeItem:()=>{ss=null}},location:{reload:()=>{reloads++}},Error,Date};
 if(iframe)ctx.window={KVProtected:false,parent:ctx.window};
 ctx.request=()=>response({get:()=>ss,set:v=>{ss=v},initial});
 vm.runInNewContext(code,ctx);
 return {token:()=>ctx.token(),state:()=>({ss,reloads,writes,clears})}
}
const rejected=()=>Promise.reject(Object.assign(Error('denied'),{status:401}));
test('denied refresh marks reauth but preserves encrypted offline copy',async()=>{
 const x=env(rejected);await assert.rejects(x.token(),/Сессия истекла/);
 const state=x.state();assert.equal(state.ss.user.id,'owner');assert.equal(state.ss.reauth,true);assert.equal(state.ss.refresh_token,undefined);assert.equal(state.clears,0);assert.equal(state.reloads,1);
});
test('denied old token never destroys a concurrently refreshed session',async()=>{
 const x=env(({initial,set})=>{set({...initial,refresh_token:'new',access_token:'fresh',expires_at:Date.now()/1000+3600});return rejected()});
 const r=await x.token();assert.equal(r.refresh_token,'new');assert.equal(x.state().writes,0);assert.equal(x.state().reloads,0);assert.equal(x.state().clears,0);
});
test('successful late refresh never overwrites a different account',async()=>{
 const x=env(({set})=>{set({user:{id:'other'},refresh_token:'different'});return Promise.resolve({access_token:'fresh',refresh_token:'new'})});
 await assert.rejects(x.token(),/Сессия изменена/);assert.equal(x.state().ss.user.id,'other');assert.equal(x.state().writes,0);assert.equal(x.state().clears,0);
});

test('migration marker prevents using an active access token or refreshing',async()=>{
 let requests=0;
 const x=env(()=>{requests++;return Promise.resolve({})},{migrationPending:true,expires_at:Date.now()/1000+3600});
 await assert.rejects(x.token(),/Перенос ещё не завершён/);
 assert.equal(requests,0);assert.equal(x.state().writes,0);assert.equal(x.state().reloads,1);
});
test('late refresh cannot overwrite the migration marker set by another tab',async()=>{
 const x=env(({initial,set})=>{set({...initial,migrationPending:true});return Promise.resolve({access_token:'fresh',refresh_token:'new'})});
 await assert.rejects(x.token(),/Перенос ещё не завершён/);
 assert.equal(x.state().ss.migrationPending,true);assert.equal(x.state().writes,0);assert.equal(x.state().clears,0);
});

test('verified offline-only copy stays open despite Wi-Fi and a reauth marker',async()=>{
 let requests=0;
 const x=env(()=>{requests++;return Promise.resolve({})},{reauth:true},true);
 await assert.rejects(x.token(),/Офлайн/);
 assert.equal(requests,0);assert.equal(x.state().reloads,0);assert.equal(x.state().writes,0);
});

test('watchlist iframe recognizes parent protection before bridge and retains reauth marker',async()=>{
 const x=env(rejected,{},false,true);await assert.rejects(x.token(),/Сессия истекла/);
 assert.equal(x.state().ss.user.id,'owner');assert.equal(x.state().ss.reauth,true);assert.equal(x.state().reloads,1);assert.equal(x.state().clears,0);
});
test('watchlist iframe inherits offline-only state and does not reload parent in a loop',async()=>{
 const x=env(()=>{throw Error('must not request')},{reauth:true},true,true);
 await assert.rejects(x.token(),/Офлайн/);assert.equal(x.state().reloads,0);assert.equal(x.state().writes,0);
});

test('oversized cloud update fails without remote write or local data mutation',async()=>{
 const code=source.slice(source.indexOf('const cloudSizeMessage='),source.indexOf('function baseSave('));
 let requests=0;const ctx={TextEncoder,A:{section:'academy'},sameUser:()=>true,filters:()=>'/rest/v1/learning_progress?user_id=eq.fixture',request:async()=>{requests++;return [{revision:1}]}};
 vm.runInNewContext(code,ctx);
 const payload={meta:{portfolio50:{projects:{p:{draft:'я'.repeat(530000)}}}}},before=JSON.stringify(payload);
 await assert.rejects(ctx.cloudWrite({user:{id:'fixture'}},null,payload),e=>e.code==='KV_PROGRESS_LIMIT');
 assert.equal(requests,0);assert.equal(JSON.stringify(payload),before);
 const small={meta:{portfolio50:{projects:{p:{draft:'test'}}}}};assert.equal((await ctx.cloudWrite({user:{id:'fixture'}},null,small)).revision,1);
 ctx.request=async()=>{throw Object.assign(Error('constraint'),{status:400,code:'23514'})};
 await assert.rejects(ctx.cloudWrite({user:{id:'fixture'}},{revision:1},small),e=>e.code==='KV_PROGRESS_LIMIT');
});
