const {readFileSync}=require('node:fs');
const vm=require('node:vm');const assert=require('node:assert/strict');
const src=readFileSync(require.resolve('../assets/gate.js'),'utf8');
const SESSION='kv-cloud-session-v1',uid='fake-user',user={id:uid,email:'student@example.test'};
function fixture({initial,onLine=true,fetchImpl}){
 const els=new Map(), listeners=new Map(), calls=[],stats={clear:0,save:0,exists:0,load:0,reload:0}; 
 const map=new Map(initial?[[SESSION,JSON.stringify(initial)]]:[]);
 const elt=()=>({hidden:false,value:'',checked:true,type:'password',readOnly:false,disabled:false,textContent:'',classList:{toggle(){}},setAttribute(){},addEventListener(){}});
 const doc={querySelector(q){if(!els.has(q))els.set(q,elt());return els.get(q)},querySelectorAll(){return[]}};
 const localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 const CACHE={clear:async()=>{stats.clear++},exists:async()=>{stats.exists++;return true},load:async()=>{stats.load++;throw Error('wrong password')},save:async()=>{stats.save++}};
 const navigator={onLine,locks:{request:async(n,f)=>{calls.push(n);return f()}}};
 const window={KVPrivateCache:CACHE,addEventListener:(name,f)=>listeners.set(name,[...(listeners.get(name)||[]),f])};
 const fetch=async(url,opts)=>{calls.push(url);return fetchImpl?fetchImpl(url,opts):{ok:false,status:401}};
 const ctx={window,document:doc,localStorage,navigator,location:{reload(){stats.reload++}},confirm:()=>true,AbortController,TextEncoder,fetch,setTimeout,clearTimeout,console};
 vm.runInNewContext(src,ctx);
 const el=q=>doc.querySelector(q),session=()=>JSON.parse(localStorage.getItem(SESSION)||'null'),tick=()=>new Promise(r=>setImmediate(r));
 return {el,session,tick,stats,calls,navigator,listeners};
}
(async()=>{
  let t=fixture({initial:{user,reauth:true}});await t.tick();
  assert.equal(t.el('#gate-form').hidden,false);assert.equal(t.el('#gate-email').readOnly,true);assert.equal(t.el('#gate-email').value,user.email);assert.equal(t.el('#gate-unlock').hidden,false);assert.equal(t.stats.clear,0);
  t.navigator.onLine=false;await t.el('#gate-retry').onclick();assert.equal(t.el('#gate-form').hidden,true);assert.equal(t.el('#gate-unlock').hidden,false);assert.equal(t.stats.exists,2);
  // A rejected online refresh retains owner marker and ciphertext.
  t=fixture({initial:{user,access_token:'expired-test',refresh_token:'revoked-test',expires_at:0}});await t.tick();await t.tick();
  assert.equal(t.session().reauth,true);assert.equal(t.session().user.id,uid);assert.equal(t.session().access_token,undefined);assert.equal(t.stats.clear,0);assert.equal(t.el('#gate-form').hidden,false);
  // Wrong credentials cannot erase identity or offline copy.
  t=fixture({initial:{user,reauth:true},fetchImpl:()=>({ok:false,status:400})});await t.tick();t.el('#gate-password').value='fixture-password';await t.el('#gate-form').onsubmit({preventDefault(){}});
  assert.equal(t.session().reauth,true);assert.equal(t.stats.clear,0);assert.equal(t.el('#gate-form').hidden,false);
  // Successful re-auth stores only new fake tokens; a content outage cannot erase old copy.
  const next={user,access_token:'new-fake-access',refresh_token:'new-fake-refresh',expires_in:3600};
  t=fixture({initial:{user,reauth:true},fetchImpl:(url)=>url.includes('grant_type=password')?{ok:true,text:async()=>JSON.stringify(next)}:{ok:false,status:503}});await t.tick();t.el('#gate-password').value='fixture-password';await t.el('#gate-form').onsubmit({preventDefault(){}});
  assert.equal(t.session().access_token,next.access_token);assert.equal(t.session().reauth,undefined);assert.equal(t.stats.clear,0);assert.equal(t.stats.save,0);
  // Explicit logout is the only tested path deliberately clearing the encrypted copy.
  t=fixture({initial:{user,reauth:true}});await t.tick();t.el('#gate-switch').onclick();await t.tick();await t.tick();
  assert.equal(t.session(),null);assert.equal(t.stats.clear,1);assert.equal(t.stats.reload,1);
  console.log('5 synthetic auth gate scenarios PASS');
})().catch(err=>{console.error(err);process.exitCode=1});
