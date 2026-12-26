const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'..','assets/cloud-sync.js'),'utf8');
const code=source.slice(source.indexOf('function requireReauth()'),source.indexOf('function filters('));
function env(response){
 const initial={user:{id:'owner',email:'test@example.invalid'},refresh_token:'old',access_token:'expired',expires_at:0};
 let ss=initial, reloads=0,writes=0,clears=0;
 const ctx={SESSION:'session',conflict:null,session:()=>ss,locked:async(name,fn)=>fn(),store:(key,value)=>{ss=value;writes++},saveSession:r=>{ss=r;writes++;return r},
 window:{KVProtected:true,KVPrivateReload:()=>{reloads++},KVPrivateCache:{clear:()=>{clears++}}},
 localStorage:{removeItem:()=>{ss=null}},location:{reload:()=>{reloads++}},Error,Date};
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
