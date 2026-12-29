const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../assets/ux35.js'),'utf8');
class Node{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.parent=null;this.textContent='';this.className='';this.attributes={};this.dataset={};this.events={};this.classList={contains:x=>this.className.split(' ').includes(x),add:x=>{if(!this.classList.contains(x))this.className+=' '+x},toggle:(x,on)=>{const a=new Set(this.className.split(' ').filter(Boolean));if(on??!a.has(x))a.add(x);else a.delete(x);this.className=[...a].join(' ')}};this.disabled=false}
 append(...nodes){for(const x of nodes){if(x.parent)x.parent.children=x.parent.children.filter(y=>y!==x);x.parent=this;this.children.push(x)}}
 replaceChildren(...nodes){for(const x of this.children)x.parent=null;this.children=[];this.append(...nodes)}
 setAttribute(k,v){this.attributes[k]=String(v)}
 getAttribute(k){return this.attributes[k]??null}
 querySelector(s){return walk(this).find(x=>s.startsWith('#')?x.id===s.slice(1):s.startsWith('.')?x.classList.contains(s.slice(1)):s==='[data-settings53-network]'?'settings53Network' in x.dataset:false)||null}
 addEventListener(k,f,capture=false){(this.events[k]??=[]).push({f,capture})}
 click(){if(this.disabled)return;let stopped=false;const event={stopImmediatePropagation(){stopped=true}};for(const x of this.events.click||[])if(x.capture&&!stopped)x.f(event);if(!stopped)this.onclick?.(event);for(const x of this.events.click||[])if(!x.capture&&!stopped)x.f(event)}
}
const walk=n=>[n,...n.children.flatMap(walk)], text=n=>walk(n).map(x=>x.textContent).join(' ');
function setup({omit,stale=false,storage=true,api=true}={}){
 const A=new Node('main'),body=new Node('body'),html=new Node('html');html.dataset.theme='dark';html.append(body);body.append(A);
 const ids=['darkTheme','lightTheme','exportProgress','importProgress','resetProgress'],original={},calls={theme:0,export:0,import:0,reset:0,guard:0,modal:0,save:0,decorated:0};
 const S={theme:'dark',meta:{learn38:{size:2,spacing:1,highlights:{lesson:['kept']},done:{0:true}},other:{report:'kept'}},notes:{a:'note'}};
 const old=new Node('section');A.append(old);
 const mk=(tag,label)=>{const n=new Node(tag);n.textContent=label;return n};
 for(const id of ids){if(id===omit)continue;const n=original[id]=mk('button',id);n.id=id;old.append(n)}
 const dev=mk('pre','python -m http.server');old.append(dev);
 if(original.darkTheme)original.darkTheme.onclick=()=>{calls.theme++;S.theme='dark';html.dataset.theme='dark'};
 if(original.lightTheme)original.lightTheme.onclick=()=>{calls.theme++;S.theme='light';html.dataset.theme='light'};
 if(original.exportProgress)original.exportProgress.onclick=()=>calls.export++;
 if(original.importProgress)original.importProgress.onclick=()=>calls.import++;
 if(original.resetProgress)original.resetProgress.onclick=()=>calls.reset++;
 const focus=mk('button','Focus');focus.id='kv35-focus';body.append(focus);focus.onclick=()=>body.classList.toggle('kv35-focus');
 const modal=mk('button','Account');modal.className='kv-account-button';modal.onclick=()=>calls.modal++;body.append(modal);
 const document={body,documentElement:html,createElement:t=>new Node(t),querySelector:s=>html.querySelector(s),getElementById:id=>html.querySelector('#'+id)};
 const events={},window={addEventListener:(k,f)=>events[k]=f,KVRelease:{version:'test'},KVIntegrated:{iconForRoute:()=>'',updateBreadcrumb(){}}};
 if(api)window.KVProgress={freshFor:()=>!stale,writable:()=>storage};
 const navigator={onLine:true};
 const ctx={A,S,save:()=>{calls.save++;return storage}};
 let allowReset=false;
 const globals={window,document,navigator,location:{hash:'#settings'},localStorage:{getItem:()=>null},KV36:{theme(){}},KV37:{decorate(){}},KV38:{decorate(_,route){assert.equal(route,'settings');calls.decorated++;if(original.resetProgress&&original.resetProgress.parent===old)original.resetProgress.addEventListener('click',ev=>{calls.guard++;if(!allowReset)ev.stopImmediatePropagation()},true)}},KV39:{decorate(){}},KV44:{decorate(){}},console};
 vm.runInNewContext(source,globals);
 const render=()=>window.KVUX35.afterRender(ctx,'settings');
 return {A,S,original,old,body,calls,window,navigator,events,render,setReset:x=>allowReset=x,modal,focus};
}
const byText=(r,t)=>walk(r).find(x=>x.textContent===t),select=(r,label)=>walk(r).find(x=>x.tagName==='SELECT'&&x.getAttribute('aria-label')===label);
test('entrypoint moves original buttons intact after reset decorator; all existing handlers still work',()=>{
 const t=setup();t.render();
 const root=t.A.querySelector('.settings53');assert.ok(root);assert.equal(t.calls.decorated,1);
 for(const [id,n] of Object.entries(t.original))assert.equal(root.querySelector('#'+id),n);
 assert.equal(root.querySelector('#resetProgress').parent.parent.tagName,'DETAILS');assert.equal(root.querySelector('#resetProgress').parent.parent.open,undefined);
 assert.ok(text(root).includes('другие устройства'));assert.ok(!text(root).includes('python -m'));
 t.original.lightTheme.click();assert.equal(t.calls.theme,1);assert.equal(t.original.lightTheme.getAttribute('aria-pressed'),'true');
 t.original.darkTheme.click();assert.equal(t.calls.theme,2);assert.equal(t.original.darkTheme.getAttribute('aria-pressed'),'true');
 t.original.exportProgress.click();t.original.importProgress.click();assert.equal(t.calls.export,1);assert.equal(t.calls.import,1);
 t.original.resetProgress.click();assert.equal(t.calls.guard,1);assert.equal(t.calls.reset,0);
 t.setReset(true);t.original.resetProgress.click();assert.equal(t.calls.reset,1);assert.equal(t.calls.guard,2);
 assert.equal(t.calls.save,0);
});
test('real settings routes, actual account and focus controls; no password duplication or readiness claim',()=>{
 const t=setup();t.render();const root=t.A.querySelector('.settings53');const paths=walk(root).filter(x=>x.tagName==='A').map(x=>x.href);
 for(const route of ['hub/style','pro/style','plan63','ready','study/offline','pro/device','watchlist','hub/backup'])assert.ok(paths.includes('#'+route),route);
 assert.ok(!paths.includes('#study'));assert.ok(!paths.includes('#readiness50'));assert.ok(!walk(root).some(x=>x.tagName==='INPUT'&&x.type==='password'));assert.ok(text(root).includes('Готовность копии не проверена'));
 byText(root,'Управление аккаунтом и синхронизацией').click();assert.equal(t.calls.modal,1);
 const b=root.querySelector('.settings53-focus');b.click();assert.equal(b.getAttribute('aria-pressed'),'true');assert.equal(t.body.classList.contains('kv35-focus'),true);
 t.navigator.onLine=false;t.events.offline();assert.ok(text(root).includes('Сеть недоступна. Готовность копии не проверена.'));
});
test('new learning preferences use existing keys and preserve all other progress fields',()=>{
 const t=setup(),before=JSON.stringify(t.S);t.render();assert.equal(JSON.stringify(t.S),before);
 const root=t.A.querySelector('.settings53'),size=select(root,'Размер текста читалки'),spacing=select(root,'Межстрочный интервал');
 assert.equal(size.value,'2');assert.equal(spacing.value,'1');size.value='3';size.onchange();spacing.value='0';spacing.onchange();
 byText(root,'Экономия батареи: выкл.').click();byText(root,'Короткий учебный день: выкл.').click();
 assert.equal(t.calls.save,4);assert.equal(t.S.meta.learn38.size,3);assert.equal(t.S.meta.learn38.spacing,0);assert.equal(t.S.meta.learn38.eco,true);assert.equal(t.S.meta.learn38.light,true);assert.equal(t.body.classList.contains('eco38'),true);
 assert.equal(JSON.stringify(t.S.meta.learn38.highlights),'{"lesson":["kept"]}');assert.equal(t.S.meta.learn38.done[0],true);assert.equal(t.S.meta.other.report,'kept');assert.equal(t.S.notes.a,'note');
});
test('stale or unwritable state prevents preference and theme writes, with legacy theme fallback intact',()=>{
 for(const config of [{stale:true},{storage:false}]){
  const t=setup(config),before=JSON.stringify(t.S);t.render();const root=t.A.querySelector('.settings53'),size=select(root,'Размер текста читалки');size.value='3';size.onchange();t.original.lightTheme.click();
  assert.equal(t.calls.save,0);assert.equal(t.calls.theme,0);assert.equal(JSON.stringify(t.S),before);assert.equal(size.value,'2');assert.ok(text(root).includes('Не удалось подтвердить актуальность прогресса'));
 }
 const t=setup({api:false});t.render();assert.equal(select(t.A,'Размер текста читалки').disabled,true);t.original.lightTheme.click();assert.equal(t.calls.theme,1);
});
test('missing a signed control preserves old page; repeated decorators do not rebuild or duplicate handlers',()=>{
 const a=setup({omit:'resetProgress'});a.render();assert.equal(a.A.querySelector('.settings53'),null);assert.ok(text(a.A).includes('python -m'));
 const t=setup();t.render();const root=t.A.querySelector('.settings53');t.render();assert.equal(t.A.querySelector('.settings53'),root);
 t.original.lightTheme.click();assert.equal(t.calls.theme,1);
});
