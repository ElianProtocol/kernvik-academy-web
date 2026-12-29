const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const integrated=fs.readFileSync(require.resolve('../assets/integrated.js'),'utf8');
class Elem{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.attrs={};this.className='';this.textContent='';this.dataset={};this.hidden=false;this.isConnected=true;this.events={};this.classList={contains:n=>this.className.split(' ').includes(n),toggle:(n,on)=>{const a=new Set(this.className.split(' ').filter(Boolean));if(on??!a.has(n))a.add(n);else a.delete(n);this.className=[...a].join(' ')},add:n=>this.classList.toggle(n,true),remove:n=>this.classList.toggle(n,false)}}
 append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}}
 prepend(n){n.parent=this;this.children.unshift(n)}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 setAttribute(k,v){this.attrs[k]=String(v)}
 getAttribute(k){return this.attrs[k]??(k==='href'?this.href:null)}
 hasAttribute(k){return this.getAttribute(k)!==null}
 removeAttribute(k){delete this.attrs[k]}
 addEventListener(k,f){this.events[k]=f}
 get hash(){return this.href?.startsWith('#')?this.href:''}
 getClientRects(){return this.hidden?[]:[{}]}
 focus(){this.focused=true}
 querySelectorAll(q){
  const found=[];function visit(n){for(const child of n.children){if(q==='a.navlink'?child.tagName==='A'&&child.classList.contains('navlink'):q==='a'?child.tagName==='A':q.startsWith('.')?child.classList.contains(q.slice(1)):q.startsWith('#')?child.id===q.slice(1):q==='[data-menu]'?child.dataset.menu!==undefined:q.includes('a[href]')?['A','BUTTON','SUMMARY','SELECT','TEXTAREA','INPUT'].includes(child.tagName):false)found.push(child);visit(child)}}visit(this);return found
 }
 querySelector(q){return this.querySelectorAll(q)[0]??null}
}
const make=t=>new Elem(t),walk=n=>[n,...n.children.flatMap(walk)];
const mainRoutes=['home','path62','plan63','repeat50'],courseRoutes=['sysadmin','ib','english','dstu','thesis'],reviewRoutes=['cards','adaptive','mistakes','exams','mastery'],materialRoutes=['watchlist','atlas60','knowledge49','notes','knowledge','real60','resources'],settingsRoutes=['ready','settings','search'];
const activeNav=[...mainRoutes,...courseRoutes,...reviewRoutes,...materialRoutes,...settingsRoutes];
function context(){
 const body=make('body'),nav=make('nav'),sidebar=make('aside'),main=make('main'),app=make('div'),crumb=make('span'),top=make('button'),bar=make('nav'),bottom=make('button'),backdrop=make('button');
 nav.id='nav';sidebar.id='sidebar';app.id='app';crumb.id='crumb';top.id='menuBtn';bottom.dataset.menu='';bar.append(bottom);sidebar.append(nav);main.append(top,crumb,app);body.append(sidebar,main,bar,backdrop);const h1=make('h1');h1.textContent='Тема';app.append(h1);
 const document={body,title:'',getElementById:id=>({sidebar,nav,app,crumb,menuBtn:top}[id]||null),querySelector:q=>({'#nav':nav,'#sidebar':sidebar,'.main':main,'#app h1':h1}[q]||null),createElement:make};
 const env={window:{},document,location:{hash:'#home'},innerWidth:390};env.history={state:{fixture:true},replaceState(state,title,url){this.last=[state,title,url];env.location.hash=url}};
 vm.runInNewContext(integrated.replace('window.KVIntegrated={','window.KVIntegrated={__setNav:(b,d)=>{bar=b;backdrop=d},'),env);
 env.window.KVIntegrated.__setNav(bar,backdrop);
 return {env,api:env.window.KVIntegrated,nav,sidebar,main,app,crumb,h1,top,bar,bottom,backdrop}
}
test('nested and aliased routes select the most specific available navigation item',()=>{
 const {api}=context(),paths=['home','study','study/base','ib','theory','practice','exams','campus','campus/en','campus/net','english','watchlist','pro'];
 for(const [path,winner] of [['#lesson/3','theory'],['#lab/2','practice'],['#exam/1','exams'],['#study/read-24','study/base'],['#campus/en-382','campus/en'],['#campus/lab-12','campus/net'],['#watchlist/sysadmin','watchlist'],['#pro/device','pro']])assert.equal(api.pickRoute(paths,path),winner);
 assert.equal(api.pickRoute(['home','sysadmin','ib','english'],'#lesson/3'),'ib');
 assert.equal(api.pickRoute(['home','sysadmin','ib','english'],'#campus/en-382'),'english');
 assert.equal(api.pickRoute(paths,'#unknown'),null);
 assert.notEqual(api.iconForRoute('sysadmin'),api.iconForRoute('ib'));
 assert.notEqual(api.iconForRoute('english'),api.iconForRoute('watchlist'));
});
test('sidebar allowlist preserves learning destinations, counter node and one active item',()=>{
 const {api,env,nav}=context(),old=['home','study','ib','theory','watchlist','sysadmin','ready','cards','profile','other'];let counter;
 function reconstruct(){nav.replaceChildren();for(const id of old){const a=make('a');a.className='navlink';a.href='#'+id;a.textContent=id;if(id==='cards'){counter=make('span');counter.id='memoryNavCount';a.append(counter)}nav.append(a)}}
 reconstruct();env.location.hash='#lesson/2';api.groupMenu('theory');
 const links=nav.querySelectorAll('a.navlink'),destinations=links.map(x=>x.href);
 assert.deepEqual(destinations,[...activeNav.map(id=>'#'+id)]);
 for(const id of old.filter(id=>!activeNav.includes(id)))assert.equal(destinations.filter(x=>x==='#'+id).length,0,id);
 assert.equal(links.filter(a=>a.getAttribute('aria-current')==='page').length,1);
 assert.equal(links.find(a=>a.getAttribute('aria-current')==='page').href,'#ib');
 assert.equal(links.find(a=>a.hash==='#cards').querySelector('#memoryNavCount'),counter);
 const review=walk(nav).find(x=>x.dataset.navGroup==='review');review.open=true;review.events.toggle();
 reconstruct();env.location.hash='#watchlist';api.groupMenu('watchlist');
 assert.equal(walk(nav).find(x=>x.dataset.navGroup==='review').open,true);
});
test('retired links redirect to active learning routes, preserving utilities and nested theory',()=>{
 const {api,env}=context();const retired={
 'lab/2':'ib','practice':'ib','studio/1':'real60','tools/dns':'real60','soc/2':'ib','cdc/case':'ib','company/ticket':'real60','infra49/course':'real60','career/terminal-linux':'path62','shift/tip-2':'path62','homelab/lab':'real60','train60/task':'atlas60','socskills51/test':'ib','workshift50/ticket':'path62','practice56/test':'path62','campaign61/awards':'path62','profile':'home','bosses':'path62','achievements':'home','inventory':'home','map':'path62','foundation51':'path62','readiness50':'path62','portfolio50':'path62','interview50/soc':'repeat50','exam49/sa':'exams','skills':'knowledge49','insights':'mastery','work':'plan63','sysadmin/lab-2':'sysadmin','sysadmin/labs':'sysadmin','dstu/labs/1':'dstu','campus/lab-12':'english','study/case-12':'plan63','hub/portfolio':'home','pro/jobs-2':'settings'};
 for(const [route,want] of Object.entries(retired)){assert.equal(api.retiredRoute(route),want,route);assert.ok(activeNav.includes(want),want)}
 for(const route of [...activeNav,'lesson/2','sysadmin/lesson-129','dstu/read/15/1','english/day10','campus/en-382','watchlist/sysadmin','study/base','study/read-10','hub/backup','hub/style','pro/device','pro/style','real60/wireshark','notes/n1'])assert.equal(api.retiredRoute('#'+route),null,route);
 env.location.hash='#career/terminal-linux';assert.equal(api.normalizeStudyRoute(),'path62');assert.equal(env.location.hash,'#path62');assert.equal(env.history.last[0],env.history.state);assert.equal(api.normalizeStudyRoute(),null);
});
test('both mobile menu triggers share backdrop and inert state; close restores the trigger',()=>{
 const {api,env,sidebar,main,bar,top,bottom,backdrop}=context();
 const close=make('button');sidebar.prepend(close);
 for(const trigger of [top,bottom]){
  api.showMenu(trigger);assert.ok(env.document.body.classList.contains('kv-drawer-open'));assert.ok(sidebar.classList.contains('open'));assert.equal(sidebar.getAttribute('aria-modal'),'true');
  assert.equal(top.getAttribute('aria-expanded'),'true');assert.equal(bottom.getAttribute('aria-expanded'),'true');assert.ok(main.hasAttribute('inert'));assert.ok(bar.hasAttribute('inert'));assert.equal(backdrop.hidden,false);
  api.closeMenu(true);assert.equal(top.getAttribute('aria-expanded'),'false');assert.equal(bottom.getAttribute('aria-expanded'),'false');assert.equal(backdrop.getAttribute('hidden'),'');assert.equal(main.hasAttribute('inert'),false);assert.equal(bar.hasAttribute('inert'),false);assert.equal(trigger.focused,true)
 }
});
test('breadcrumb reflects authenticated nested title and never falls back to search',()=>{
 const {api,env,crumb,h1}=context();env.location.hash='#lesson/2';h1.textContent='Тестовая тема';api.updateBreadcrumb();
 assert.equal(crumb.querySelector('.kv-crumb-title').textContent,'Тестовая тема');
 assert.equal(crumb.querySelector('.kv-crumb-context').textContent,'Теория ИБ');
 assert.equal(env.document.title,'Тестовая тема · KERNVIK Security Academy');
 crumb.replaceChildren();api.updateBreadcrumb();assert.ok(crumb.querySelector('.kv-crumb-title'));
 api.updateBreadcrumb('#watchlist/sysadmin');assert.match(env.document.title,/Видеотека · системное администрирование/);
});
test('old private handler replacements are unified and review keys persist even without optional review data',()=>{
 const {api,env}=context(),sample="function cleanMemory(raw){const n={cards:{},checks:{}};for(const l of C.lessons){l.quiz.forEach((q,i)=>{const k=l.id+':'+i;if(raw.cards[k])n.cards[k]=raw.cards[k];if(raw.checks[k])n.checks[k]=raw.checks[k]})}return n} const MEM_BANK=C.lessons.flatMap(l=>l.quiz.map((q,i)=>({key:l.id+':'+i}))); window.cleaned=cleanMemory(raw);window.bank=MEM_BANK;";
 const patched=api.patchAcademy(sample);
 const C={lessons:[{id:1,quiz:[{}, {}, {}]}]},raw={cards:{},checks:{}};
 for(let i=0;i<10;i++){raw.cards['1:'+i]={due:'future'};raw.checks['1:'+i]={total:1}}
 vm.runInNewContext(patched,{window:env.window,C,raw});
 assert.equal(Object.keys(env.window.cleaned.cards).length,10);assert.equal(Object.keys(env.window.cleaned.checks).length,10);assert.equal(env.window.bank.length,3);
 const old="$('#menuBtn').onclick=()=>$('#sidebar').classList.toggle('open'); if(e.key==='Escape'){ $('#sidebar').classList.remove('open'); closeLevelUp(); }";
 const out=api.patchAcademy(old);assert.match(out,/KVIntegrated.showMenu/);assert.match(out,/KVIntegrated.closeMenu/);
});
test('custom mobile navigation normalizes duplicates and swaps instead of losing a chosen section',()=>{
 const window={KVCareerEngine:{}},localStorage={getItem:()=>JSON.stringify({user:{id:'test'}})};
 vm.runInNewContext(fs.readFileSync(require.resolve('../assets/campus44.js'),'utf8'),{window,localStorage});
 const api=window.KV44;
 assert.deepEqual([...api.menuChoices([0,1,2])],[0,1,2]);
 assert.deepEqual([...api.swapMenuChoice([0,1,2],0,2)],[2,1,0]);
 const invalid=[...api.menuChoices([2,2,99])];assert.equal(new Set(invalid).size,3);
 assert.ok(invalid.every(n=>n>=0&&n<11));
});
test('recent lesson navigation includes IT foundation and campus without changing existing routes',()=>{
 const window={addEventListener(){}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../assets/ux35.js'),'utf8'),{window});
 const {allowedRoute}=window.KVUX35;for(const r of ['lesson/2','sysadmin/lesson-129','study/read-10','study/case-99','campus/en-382','campus/lab-49','english/day10','dstu/read/15/1'])assert.ok(allowedRoute(r),r);
 assert.equal(allowedRoute('https://outside.example'),false);
});

test('adaptive repetition remains in navigation; archived vocational modules preserve their internal handlers for compatibility',()=>{
 const {api,env,nav}=context();for(const id of ['home','career','memory','hub','shift','exam49']){const a=make('a');a.className='navlink';a.href='#'+id;a.textContent=id;nav.append(a)}
 const ids=['readiness50','repeat50','interview50','portfolio50','workshift50'];
 env.location.hash='#interview50/soc-01';assert.equal(api.normalizeStudyRoute(),'repeat50');api.groupMenu('repeat50');
 const destinations=nav.querySelectorAll('a.navlink').map(a=>a.href);
 for(const id of ids){assert.equal(destinations.filter(x=>x==='#'+id).length,id==='repeat50'?1:0);assert.equal(api.pickRoute(ids,'#'+id+'/example'),id)}
 assert.equal(nav.querySelectorAll('a.navlink').find(a=>a.getAttribute('aria-current')==='page').href,'#repeat50');
 const A=make('div');api.decorateProfession50(A,'portfolio50');assert.equal(A.querySelectorAll('a').length,7);api.decorateProfession50(A,'portfolio50');assert.equal(A.querySelectorAll('a').length,7);
 const B=make('div');api.decorateProfession50(B,'memory');assert.equal(B.querySelectorAll('a')[0].href,'#repeat50');
 const patched=api.patchAcademy('const routes={home:renderHome,other:renderOther,};');
 for(const id of ids)assert.ok(patched.includes(id+':id=>'));
});
test('freshFor checks normalized persisted progress before new writers; device theme and last route are irrelevant',()=>{
 const {api}=context(),window={KVSyncCore:require('../assets/sync-core')};let stored={version:6,theme:'dark',last:1,meta:{legacy:1},lessons:{}};
 const env={window,localStorage:{getItem:()=>JSON.stringify(stored)},storageOK:true,KEY:'fixture',validated:v=>({...v}),syncSnapshot:v=>{const x={...v};delete x.theme;delete x.last;return x}};
 vm.runInNewContext(api.patchAcademy("window.KVProgress={section:'academy'};"),env);
 const s={...stored,theme:'light',last:2,meta:{legacy:1}};
 assert.equal(window.KVProgress.freshFor(s),true);
 stored={...stored,meta:{legacy:2}};assert.equal(window.KVProgress.freshFor(s),false);
 env.storageOK=false;assert.equal(window.KVProgress.freshFor(stored),false);
});
test('foundation and SOC simulator hashes move to the active paths without removing compatibility handlers',()=>{
 const {api,env,nav}=context();const home=make('a');home.className='navlink';home.href='#home';home.textContent='home';nav.append(home);env.location.hash='#socskills51/ss51-01';assert.equal(api.normalizeStudyRoute(),'ib');api.groupMenu('ib');
 const links=nav.querySelectorAll('a.navlink'),paths=links.map(x=>x.href);for(const r of ['foundation51','socskills51'])assert.equal(paths.filter(x=>x==='#'+r).length,0);
 assert.equal(links.find(x=>x.getAttribute('aria-current')==='page').href,'#ib');
 const patched=api.patchAcademy('const routes={home:renderHome,other:renderOther,}; const C=window.COURSE, A=1;');
 assert.match(patched,/foundation51:id=>KVFoundation51.render/);assert.match(patched,/socskills51:id=>KVSocSkills51.render/);assert.match(patched,/correctCourse\(window.COURSE\);window.KVIntegrated.applyAudit51\(window.COURSE\)/)
});
test('6.6 sidebar has four focused actions, five visible courses and one accessible materials directory',()=>{
 const {api,env,nav}=context(),ids=['home','study','foundation51','sysadmin','ib','english','repeat50','ready','watchlist','settings','profile','memory','theory','old-route'];
 for(const id of ids){const a=make('a');a.className='navlink';a.href='#'+id;a.textContent=id;nav.append(a)}
 api.groupMenu('home');const [primary,courses,directory]=nav.children;assert.equal(primary.className,'academy-nav-primary');assert.deepEqual(primary.querySelectorAll('a.navlink').map(a=>a.href),mainRoutes.map(id=>'#'+id));assert.equal(courses.className,'academy-nav-primary');assert.deepEqual(courses.querySelectorAll('a.navlink').map(a=>a.href),courseRoutes.map(id=>'#'+id));assert.equal(directory.tagName,'DETAILS');assert.equal(directory.open,false);assert.equal(directory.children[0].tagName,'SUMMARY');
 assert.deepEqual(nav.querySelectorAll('a.navlink').map(a=>a.href),activeNav.map(id=>'#'+id));
 env.location.hash='#ready';api.groupMenu('ready');assert.equal(nav.children[2].open,true);assert.ok(walk(nav.children[2]).some(x=>x.open&&x.dataset.navGroup==='settings'));assert.equal(nav.querySelectorAll('a.navlink').filter(a=>a.getAttribute('aria-current')==='page').length,1)
});
test('learning path is primary, retired keys excluded, nested stages and legacy storage compatibility preserved',()=>{
 const {api,env,nav}=context();
 const old=['home','study','foundation51','sysadmin','ib','english','repeat50','ready','watchlist','settings','profile','memory','theory','old-route','campaign61','knowledge49'];
 for(const id of old){const a=make('a');a.className='navlink';a.href='#'+id;a.textContent=id;nav.append(a)}
 env.location.hash='#path62/sa-networks';api.groupMenu('path62');
 const links=nav.querySelectorAll('a.navlink');
 assert.deepEqual(links.map(a=>a.href),activeNav.map(id=>'#'+id));for(const id of old.filter(id=>!activeNav.includes(id)))assert.equal(links.filter(a=>a.href==='#'+id).length,0,id);
 assert.equal(links.find(a=>a.getAttribute('aria-current')==='page').href,'#path62');
 assert.equal(api.pickRoute(['home','path62','campaign61'],'#path62/sa-networks'),'path62');
 const fixture='const routes={home:renderHome,other:renderOther,}; const C=window.COURSE,A=1;';
 const patched=api.patchAcademy(fixture);assert.match(patched,/path62:id=>window\.KVPath62.render\(\{A,C,S,lessonDone\},id\)/);assert.match(patched,/campaign61:id=>window\.KVCampaign61.render/);
 const window={KVCareerEngine:{}},localStorage={getItem:()=>JSON.stringify({user:{id:'fixture'}})};
 vm.runInNewContext(fs.readFileSync(require.resolve('../assets/campus44.js'),'utf8'),{window,localStorage});
 assert.deepEqual([...window.KV44.menuChoices([14,9,15])],[14,9,15],'existing user preferences do not change');
 assert.deepEqual([...window.KV44.menuChoices([16,9,15])],[16,9,15],'new default path is available');
 const html=fs.readFileSync(require.resolve('../index.html'),'utf8');assert.equal(html,fs.readFileSync(require.resolve('../watchlist.html'),'utf8'));
 for(const f of ['path62-core.js','path62.js'])assert(html.indexOf('assets/'+f)>0&&html.indexOf('assets/'+f)<html.indexOf('assets/gate.js'));
});

test('half-year plan remains primary with legacy route handlers and preferences preserved',()=>{
 const {api,env,nav}=context();
 const old=['home','study','calendar','foundation51','sysadmin','ib','english','repeat50','ready','watchlist','settings','path62','campaign61','knowledge49'];
 for(const id of old){const a=make('a');a.className='navlink';a.href='#'+id;a.textContent=id;nav.append(a)}
 env.location.hash='#plan63/2027-01-01';api.groupMenu('plan63');
 const links=nav.querySelectorAll('a.navlink');
 assert.deepEqual(links.map(a=>a.href),activeNav.map(id=>'#'+id));for(const id of old.filter(id=>!activeNav.includes(id)))assert.equal(links.filter(a=>a.href==='#'+id).length,0,id);
 assert.equal(links.find(a=>a.getAttribute('aria-current')==='page').href,'#plan63');
 assert.equal(api.pickRoute(['home','path62','plan63'],'#plan63/2027-06-30'),'plan63');
 const fixture='const routes={home:renderHome,other:renderOther,}; const C=window.COURSE,A=1;';
 const patched=api.patchAcademy(fixture);assert.match(patched,/plan63:id=>window\.KVPlan63.render\(\{A,C,S,lessonDone\},id\)/);assert.match(patched,/path62:id=>window\.KVPath62.render/);
 const window={KVCareerEngine:{}},localStorage={getItem:()=>JSON.stringify({user:{id:'fixture'}})};
 vm.runInNewContext(fs.readFileSync(require.resolve('../assets/campus44.js'),'utf8'),{window,localStorage});
 assert.deepEqual([...window.KV44.menuChoices([16,9,15])],[16,9,15],'existing user preferences do not change');
 assert.deepEqual([...window.KV44.menuChoices([16,17,15])],[16,17,15],'new default plan is available');
 const html=fs.readFileSync(require.resolve('../index.html'),'utf8');assert.equal(html,fs.readFileSync(require.resolve('../watchlist.html'),'utf8'));
 for(const f of ['plan63-core.js','plan63.js'])assert(html.indexOf('assets/'+f)>0&&html.indexOf('assets/'+f)<html.indexOf('assets/gate.js'));
});
