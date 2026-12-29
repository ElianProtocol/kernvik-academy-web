// Real Chromium smoke test. All storage and identities are synthetic; no production requests.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const worker = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const files = JSON.parse(worker.match(/const FILES=(\[.*?\]), HASHES=/)[1]);
const allowed = new Set([...files, 'sw.js']);
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.wasm':'application/wasm'};
async function server() {
  let networkEnabled = true;
  const s = http.createServer((req, res) => {
    if (!networkEnabled) { res.writeHead(503); res.end(); return; }
    const name = new URL(req.url, 'http://localhost').pathname.slice(1) || 'index.html';
    if (!allowed.has(name)) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, {'Content-Type': types[path.extname(name)] || 'application/octet-stream','Cache-Control':'no-store'});
    fs.createReadStream(path.join(root,name)).pipe(res);
  });
  await new Promise((resolve, reject) => { s.once('error', reject); s.listen(0, '127.0.0.1', resolve); });
  return {s, origin:`http://127.0.0.1:${s.address().port}/`, disconnect:()=>{networkEnabled=false;}};
}
async function shellCheck(page) {
  return page.evaluate(async () => {
    const worker = navigator.serviceWorker.controller;
    if (!worker) throw Error('Service worker is not controlling the page');
    return new Promise((resolve, reject) => {
      const channel = new MessageChannel();
      const timeout = setTimeout(() => { channel.port1.close(); reject(Error('KV_CHECK timed out')); }, 20000);
      channel.port1.onmessage = e => { clearTimeout(timeout); channel.port1.close(); resolve(e.data); };
      worker.postMessage({type:'KV_CHECK',repair:false}, [channel.port2]);
    });
  });
}

test('Chromium: responsive guest, verified PWA, encrypted backup, offline reopen and unchanged synthetic state', {timeout: 120000}, async () => {
  const {s, origin, disconnect} = await server();
  let browser, context;
  try {
    browser = await chromium.launch({headless:true, ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ? {executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE} : {})});
    context = await browser.newContext({viewport:{width:1280,height:800}, serviceWorkers:'allow'});
    const blocked=[];
    await context.route('**/*', route => {
      if (route.request().url().startsWith(origin)) return route.continue();
      blocked.push(new URL(route.request().url()).origin); return route.abort();
    });
    const errors=[];
    const track = p => {p.on('pageerror', e => errors.push(e.message)); return p;};
    let page=track(await context.newPage());
    await page.goto(origin, {waitUntil:'load'});
    await page.locator('#gate-form').waitFor({state:'visible'});
    assert.equal(await page.locator('#gate-email').getAttribute('type'),'email');
    assert.equal(await page.locator('#gate-password').getAttribute('type'),'password');
    await page.locator('#gate-password').fill('synthetic-password-never-submitted');
    await page.locator('#gate-password-toggle').click();
    assert.equal(await page.locator('#gate-password').getAttribute('type'),'text');
    await page.locator('#gate-password-toggle').click();
    assert.equal(await page.locator('#gate-password').getAttribute('type'),'password');
    await page.locator('#gate-password').fill('');
    for (const [width,height] of [[1280,800],[900,600],[390,844]]) {
      await page.setViewportSize({width,height});
      assert.equal(await page.locator('#gate-submit').isVisible(),true);
      const dimensions=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));
      assert.ok(dimensions.scroll<=dimensions.width+1,`horizontal overflow at ${width}px: ${dimensions.scroll}`);
    }
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:60000});
    const coverage=await shellCheck(page);
    assert.equal(coverage.count, files.length, 'all static assets verified by actual service worker');
    const prepared=await page.evaluate(async ()=>{
      const owner='synthetic-audit-owner',password='synthetic-only-Academy-password',a='{"exercise":"original"}',b='{"exercise":"updated"}';
      const api=window.KVPrivateCache;
      await api.save(owner,password,a);
      await api.save(owner,password,b,{validate:async raw=>raw===a||raw===b,guard:()=>{}});
      const current=await api.load(owner,password),previous=await api.previousDetails(owner);
      let wrongPassword=false,wrongOwner=false;
      try{await api.load(owner,'incorrect-synthetic-password')}catch{wrongPassword=true}
      try{await api.load('different-synthetic-audit-owner',password)}catch{wrongOwner=true}
      localStorage.setItem('synthetic-audit-progress','completed-lesson-1');
      const otherCache=await caches.open('synthetic-audit-unrelated');
      await otherCache.put(new URL('synthetic-video',location.href),new Response('simulated-video-bytes'));
      return {current,previous:!!previous,wrongPassword,wrongOwner};
    });
    assert.deepEqual(prepared,{current:'{"exercise":"updated"}',previous:true,wrongPassword:true,wrongOwner:true});
    disconnect(); // The origin cannot serve any assets after this point.
    await page.close();
    page=track(await context.newPage());
    await context.setOffline(true);
    await page.goto(origin,{waitUntil:'load'});
    await page.locator('#gate-form').waitFor({state:'visible'});
    // Prove the network is unavailable, rather than relying solely on onLine
    // (Chromium builds differ in how new pages inherit simulated network state).
    assert.equal(await page.evaluate(async()=>{try{return (await fetch('./synthetic-network-probe',{cache:'no-store'})).ok}catch{return false}}),false);
    const offline=await shellCheck(page);
    assert.equal(offline.count,files.length);
    const restored=await page.evaluate(async()=>{
      const owner='synthetic-audit-owner',password='synthetic-only-Academy-password';
      const bytes=await (await caches.open('synthetic-audit-unrelated')).match(new URL('synthetic-video',location.href));
      return {raw:await window.KVPrivateCache.load(owner,password),previous:!!await window.KVPrivateCache.previousDetails(owner),progress:localStorage.getItem('synthetic-audit-progress'),video:await bytes?.text(),session:localStorage.getItem('kv-cloud-session-v1')};
    });
    assert.deepEqual(restored,{raw:'{"exercise":"updated"}',previous:true,progress:'completed-lesson-1',video:'simulated-video-bytes',session:null});
    assert.deepEqual(errors,[],'no unhandled page errors');
    assert.deepEqual(blocked,[],'guest and offline shell did not contact external services');
  } finally {
    await context?.close(); await browser?.close();
    s.closeAllConnections?.(); await new Promise(resolve=>s.close(resolve));
  }
});
