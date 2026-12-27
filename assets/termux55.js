/* Authenticate the existing local Termux bridge before disclosing its bearer key.
 * No dynamic host, no redirects, no cloud traffic; never cache a proof. */
(function(root){'use strict';
const base='http://127.0.0.1:38671/',enc=new TextEncoder(),keyOK=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{24}$/.test(k);
const HELP='Подлинность службы Termux не подтверждена. Открой Termux, обнови загрузчик при необходимости и повтори ~/bin/termux-url-opener --pair. Проверь ключ.';
function failure(){return Object.assign(new Error(HELP),{code:'TERMUX_PROOF'})}
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
function signalFor(external,ms=12000){
 const duration=Number.isFinite(ms)?Math.min(60000,Math.max(1,ms)):12000;
 if(typeof AbortSignal!=='undefined'&&typeof AbortSignal.timeout==='function'&&(!external||typeof AbortSignal.any==='function')){
  const timer=AbortSignal.timeout(duration);return external?AbortSignal.any([external,timer]):timer;
 }
 if(typeof AbortController==='undefined')throw failure();
 const c=new AbortController(),abort=()=>c.abort();if(external?.aborted)abort();else external?.addEventListener?.('abort',abort,{once:true});
 const timer=setTimeout(()=>{external?.removeEventListener?.('abort',abort);abort()},duration);timer?.unref?.();return c.signal;
}
function live(active,signal){try{return !signal?.aborted&&(!active||active()===true)}catch{return false}}
const options=(signal,method='GET',headers={})=>({method,headers,signal,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'});
async function proofBytes(response){
 let reader;
 try{
  // Existing /pair endpoint sends exactly 64 ASCII bytes with Content-Length.
  // Never read arbitrary-sized responses or expose their contents.
  if(response?.status!==200||response.headers?.get?.('Content-Length')!=='64'||!response.body?.getReader)throw failure();
  reader=response.body.getReader();const bytes=new Uint8Array(64);let used=0;
  while(used<64){const part=await reader.read(),chunk=part.value;if(part.done||!chunk||!chunk.byteLength||used+chunk.byteLength>64)throw failure();bytes.set(chunk,used);used+=chunk.byteLength}
  const text=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
  if(!/^[a-f0-9]{64}$/.test(text))throw failure();
  return Uint8Array.from(text.match(/../g),b=>parseInt(b,16));
 }finally{try{const p=reader?reader.cancel():response?.body?.cancel();p?.catch?.(()=>{})}catch{}}
}
async function verify(fetcher,token,{signal:external,timeoutMs,active,cryptoImpl=root.crypto}={}){
 try{
  if(typeof fetcher!=='function'||!keyOK(token)||!cryptoImpl?.subtle||typeof cryptoImpl.getRandomValues!=='function')throw failure();
  const signal=signalFor(external,timeoutMs);if(!live(active,signal))throw failure();
  const nonce=hex(cryptoImpl.getRandomValues(new Uint8Array(16))),path='/pair/'+nonce;
  // The key stays in local WebCrypto; the nonce request contains no Authorization.
  const key=await cryptoImpl.subtle.importKey('raw',enc.encode(token),{name:'HMAC',hash:'SHA-256'},false,['verify']);
  if(!live(active,signal))throw failure();
  const response=await fetcher(base+path.slice(1),options(signal));
  const signature=await proofBytes(response);
  if(!live(active,signal)||!await cryptoImpl.subtle.verify('HMAC',key,signature,enc.encode(path))||!live(active,signal))throw failure();
  return true;
 }catch{throw failure()}
}
async function request(fetcher,token,path,{signal:external,timeoutMs,active,method='GET',cryptoImpl=root.crypto}={}){
 // Only the two pre-existing bearer operations are exposed.
 if(!(path==='videos'&&method==='GET'||typeof path==='string'&&/^remove\/[a-f0-9]{64}$/.test(path)&&method==='DELETE')||!keyOK(token))throw failure();
 const signal=signalFor(external,timeoutMs);
 await verify(fetcher,token,{signal,timeoutMs,active,cryptoImpl});
 if(!live(active,signal))throw failure();
 return fetcher(base+path,options(signal,method,{Authorization:'Bearer '+token}));
}
const api=Object.freeze({verify,request,HELP});root.KVTermux55=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
