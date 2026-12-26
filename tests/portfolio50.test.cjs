const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../assets/portfolio50.js'),'utf8');
class Element{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.attrs={};this.className='';this._text='';this.checked=false;this.value='';this.disabled=false;this.parent=null}
 get textContent(){return this._text+this.children.map(n=>n.textContent).join(' ')}
 set textContent(v){this._text=String(v);this.children=[]}
 append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}}
 replaceChildren(...nodes){this._text='';this.children=[];this.append(...nodes)}
 setAttribute(k,v){this.attrs[k]=String(v)}
 getAttribute(k){return this.attrs[k]??null}
 contains(n){return n===this||this.children.some(c=>c.contains(n))}
 click(){if(!this.disabled){this.clicked=true;this.onclick?.()}}
 focus(){this.focused=true}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}
}
const all=(n,fn)=>[...(fn(n)?[n]:[]),...n.children.flatMap(x=>all(x,fn))],find=(n,fn)=>all(n,fn)[0];
const el=x=>new Element(x);
function fixture(){
 return {revision:1,projects:Array.from({length:10},(_,i)=>({id:'pf50-'+String(i+1).padStart(2,'0'),role:i<4?'soc':i<8?'sa':'both',title:'Private fictional task '+i,minutes:60,level:'Базовый',goal:'Private goal only',scenario:'Private hidden scenario <img src=outside onerror=x>',prereqs:[{lesson:'s120',label:'Network lesson'}],stages:Array.from({length:4},(_,j)=>({title:'Step '+j,task:'Private task description '+j,artifact:'Artifact '+j})),artifacts:['Artifact one','Artifact two'],criteria:Array.from({length:5},(_,j)=>({id:'c'+(j+1),label:'Criterion '+j})),template:Array.from({length:5},(_,j)=>({heading:'Heading '+j,prompt:'Private prompt '+j}))}))}
}
function context(data=fixture()){
 const calls={network:0,saves:0,blobs:[],downloads:[],revoked:[],confirm:0};
 const window={KVProgress:{writable:()=>true},confirm(){calls.confirm++;return true},URL:{createObjectURL(b){calls.blobs.push(b);return 'blob:local'},revokeObjectURL(url){calls.revoked.push(url)}}};
 const document={body:el('body'),createElement(tag){const n=el(tag);if(tag==='a')n.onclick=()=>calls.downloads.push({href:n.href,name:n.download});return n}};
 const env={window,document,Blob,setTimeout(fn){fn()},fetch(){calls.network++;throw Error('Network forbidden')},XMLHttpRequest(){calls.network++;throw Error('Network forbidden')}};
 vm.runInNewContext(source,env);const api=window.KVPortfolio50;let owner='owner-a';const scope=()=>owner;if(data===null)api.init({},scope);else api.init({portfolio50:data},scope);
 const A=el('main'),S={lesson:{passed:true},meta:{older:{preserve:true}},video:{ready:true}};
 const ctx={A,S,C:{lessons:[]},lessonDone:()=>false,save(){calls.saves++}};
 return {api,window,A,S,ctx,calls,data,scope,setOwner(v){owner=v}}
}
const copy=x=>JSON.parse(JSON.stringify(x));
const btn=(a,t)=>find(a,e=>e.tagName==='BUTTON'&&e.textContent===t),input=(a)=>find(a,e=>e.tagName==='TEXTAREA'),checks=(a)=>all(a,e=>e.tagName==='INPUT'&&e.type==='checkbox');
const page=(c,id='pf50-01')=>c.api.render(c.ctx,id);
const type=(c,value)=>{const a=input(c.A);a.value=value;a.oninput();return a};
const save=c=>btn(c.A,'Сохранить черновик и критерии').click();
const finish=c=>btn(c.A,'Самостоятельно отметить выполненным');
function markAll(c){for(const b of checks(c.A)){b.checked=true;b.onchange()}}
test('private bank validation guards identities, routes and shape; missing copy preserves progress',()=>{
 const c=context();assert.equal(c.api.valid(c.data),true);
 for(const mutate of [b=>b.projects[1].id=b.projects[0].id,b=>b.projects[0].prereqs[0].lesson='https://outside',b=>b.projects[0].criteria[4].id='c1',b=>b.projects[0].stages.pop(),b=>b.projects[0].scenario='',b=>b.projects[0].role='sa']){const b=fixture();mutate(b);assert.equal(c.api.valid(b),false)}
 const before=JSON.stringify(c.S);c.api.init({},c.scope);page(c,'');assert.match(c.A.textContent,/защищённой офлайн-копии/);assert.equal(c.calls.saves,0);assert.equal(JSON.stringify(c.S),before);
 assert.equal(c.api.summary(c.S).available,false)
});
test('route entry displays ten private projects, prerequisites, stages, criteria and template; no writes',()=>{
 const c=context(),before=JSON.stringify(c.S);page(c,'');assert.equal(all(c.A,e=>e.className==='pf50-project').length,10);
 assert.deepEqual(copy(c.api.summary(c.S).byRole),{soc:{total:4,started:0,completed:0},sa:{total:4,started:0,completed:0},both:{total:2,started:0,completed:0}});
 page(c);assert.match(c.A.textContent,/Private hidden scenario <img src=outside onerror=x>/);assert.equal(all(c.A,e=>e.tagName==='IMG').length,0);
 assert.equal(all(c.A,e=>e.className==='pf50-step').length,4);assert.equal(checks(c.A).length,5);
 assert.equal(find(c.A,e=>e.href==='#sysadmin/lesson-120').textContent,'Network lesson');
 assert.equal(finish(c).disabled,true);
 page(c,'__proto__');assert.match(c.A.textContent,/Проект не найден/);assert.equal(c.calls.saves,0);assert.equal(JSON.stringify(c.S),before)
});
test('unsaved draft/criteria survive in-memory route change; explicit saving and self-check gate preserve old progress',()=>{
 const c=context();page(c);const before=JSON.stringify(c.S);
 type(c,'My independently written result');markAll(c);
 assert.equal(c.calls.saves,0);assert.equal(JSON.stringify(c.S),before);assert.equal(finish(c).disabled,true);
 page(c,'');assert.match(c.A.textContent,/Несохранённые редакторы: 1/);
 page(c);assert.equal(input(c.A).value,'My independently written result');assert.ok(checks(c.A).every(x=>x.checked));assert.equal(finish(c).disabled,true);
 save(c);assert.equal(c.calls.saves,1);assert.equal(finish(c).disabled,false);assert.equal(c.S.meta.portfolio50.projects['pf50-01'].done,false);
 finish(c).click();assert.equal(c.calls.saves,2);assert.equal(c.S.meta.portfolio50.projects['pf50-01'].done,true);assert.equal(c.api.summary(c.S).completed,1);assert.equal(c.api.summary(c.S).byRole.soc.completed,1);
 assert.deepEqual(c.S.meta.older,{preserve:true});assert.deepEqual(c.S.lesson,{passed:true});assert.deepEqual(c.S.video,{ready:true});
 page(c);assert.equal(input(c.A).value,'My independently written result');assert.equal(finish(c).disabled,true);assert.match(c.A.textContent,/личная оценка/);
 type(c,'Revised independent work');assert.equal(c.S.meta.portfolio50.projects['pf50-01'].done,true);save(c);
 assert.equal(c.S.meta.portfolio50.projects['pf50-01'].done,false);assert.equal(c.api.summary(c.S).completed,0);
 finish(c).click();page(c);checks(c.A)[0].checked=false;checks(c.A)[0].onchange();save(c);assert.equal(finish(c).disabled,true);assert.equal(c.api.summary(c.S).completed,0)
});
test('five checks alone cannot complete an empty report; clearing a draft asks once; no auto deletion',()=>{
 const c=context();page(c);markAll(c);save(c);assert.equal(finish(c).disabled,true);
 type(c,'Draft');save(c);finish(c).click();assert.equal(c.api.summary(c.S).completed,1);
 page(c);type(c,'');save(c);assert.equal(c.calls.confirm,1);assert.equal(c.api.summary(c.S).completed,0);
 assert.equal(c.S.meta.portfolio50.projects['pf50-01'].draft,'');assert.equal(c.S.meta.portfolio50.projects['pf50-01'].checks.length,5)
});
test('validation failure and oversized text/payload do not discard stored progress or truncate editor',()=>{
 const c=context();page(c);const old=JSON.stringify(c.S);type(c,'x'.repeat(2401));assert.equal(input(c.A).value.length,2401);
 assert.equal(btn(c.A,'Сохранить черновик и критерии').disabled,true);assert.match(c.A.textContent,/Превышен лимит/);assert.equal(JSON.stringify(c.S),old);
 type(c,'valid draft');c.S.meta.oldLarge='ж'.repeat(530000);save(c);assert.match(c.A.textContent,/лимиту облачного хранилища/);assert.equal(c.calls.saves,0);
 assert.equal(c.S.meta.oldLarge.length,530000);assert.equal(c.S.meta.portfolio50,undefined);
 const bad=context();bad.S.meta.portfolio50={revision:99,projects:{}};const snap=JSON.stringify(bad.S);page(bad);assert.match(bad.A.textContent,/неизвестен или превышает/);assert.equal(JSON.stringify(bad.S),snap);assert.equal(bad.api.summary(bad.S).stateValid,false)
});
test('save failure rolls back only new module changes and retains draft for retry or local export',()=>{
 const c=context();page(c);const before=JSON.stringify(c.S);
 type(c,'Temporary unsaved result');c.window.KVProgress.writable=()=>false;save(c);
 assert.equal(JSON.stringify(c.S),before);assert.equal(input(c.A).value,'Temporary unsaved result');assert.match(c.A.textContent,/Сохранение на устройстве не подтверждено/);
 c.window.KVProgress.writable=()=>true;save(c);assert.equal(c.S.meta.portfolio50.projects['pf50-01'].draft,'Temporary unsaved result');
 page(c);type(c,'Revision');const snapshot=JSON.stringify(c.S);c.ctx.save=()=>{throw Error('quota')};save(c);assert.equal(JSON.stringify(c.S),snapshot);assert.equal(input(c.A).value,'Revision')
});
test('external change refuses overwrite and permits explicit restore; no other records affected',()=>{
 const c=context();page(c);type(c,'Local draft');
 c.S.meta.portfolio50={revision:1,projects:{'pf50-01':{draft:'Cloud edit',checks:[],done:false,updatedAt:123},'pf50-02':{draft:'Other',checks:[],done:false,updatedAt:456}}};
 const snap=JSON.stringify(c.S);save(c);assert.equal(JSON.stringify(c.S),snap);assert.match(c.A.textContent,/Сохранённые данные изменились/);assert.equal(input(c.A).value,'Local draft');
 page(c);assert.equal(input(c.A).value,'Local draft');assert.equal(btn(c.A,'Сохранить черновик и критерии').disabled,true);
 btn(c.A,'Взять сохранённую версию').click();assert.equal(input(c.A).value,'Cloud edit');assert.equal(JSON.stringify(c.S),snap);assert.equal(c.calls.confirm,1)
});
test('export is local only, contains selected editable report without private bank or automatic identity; strict template insert',async()=>{
 const c=context();page(c);btn(c.A,'Добавить заголовки шаблона').click();assert.match(input(c.A).value,/Heading 0/);assert.doesNotMatch(input(c.A).value,/Private prompt/);
 type(c,'My chosen result <script>literal text</script>');assert.equal(btn(c.A,'Добавить заголовки шаблона').disabled,true);
 btn(c.A,'Скачать текущий текст TXT').click();assert.equal(c.calls.downloads.length,1);assert.equal(c.calls.downloads[0].name,'KERNVIK-pf50-01.txt');
 assert.equal(c.calls.blobs[0].type,'text/plain;charset=utf-8');const content=await c.calls.blobs[0].text();
 assert.match(content,/My chosen result <script>literal text<\/script>/);assert.match(content,/не являются независимой аттестацией или коммерческим опытом/);
 assert.doesNotMatch(content,/Private hidden scenario|Private task description|Private fictional task|Private prompt|Heading 0|Criterion|userId|@/);
 assert.equal(c.calls.network,0);assert.equal(c.calls.saves,0);assert.equal(c.calls.revoked.length,1);assert.equal(c.api.exportText('__proto__','abc'),null)
});


test('cloud replacement preserves dirty editor when remote edits another project; old detached callbacks cannot overwrite new progress',()=>{
 const c=context();page(c);type(c,'Draft across S replacement');checks(c.A)[0].checked=true;checks(c.A)[0].onchange();
 const oldEditor=input(c.A),oldSave=btn(c.A,'Сохранить черновик и критерии'),oldState=c.ctx.S;
 const replacement=copy(oldState);replacement.meta.older={changedElsewhere:true};replacement.meta.portfolio50={revision:1,projects:{'pf50-02':{draft:'Other project cloud edit',checks:[],done:false,updatedAt:220}}};
 c.api.stop();c.ctx.S=replacement;page(c);
 assert.equal(input(c.A).value,'Draft across S replacement');assert.equal(checks(c.A)[0].checked,true);assert.equal(btn(c.A,'Сохранить черновик и критерии').disabled,false);
 oldEditor.value='Detached draft must not win';oldEditor.oninput();oldSave.onclick();
 assert.equal(c.calls.saves,0);assert.equal(oldState.meta.portfolio50,undefined);
 save(c);assert.equal(replacement.meta.portfolio50.projects['pf50-01'].draft,'Draft across S replacement');
 assert.equal(replacement.meta.portfolio50.projects['pf50-02'].draft,'Other project cloud edit');assert.deepEqual(replacement.meta.older,{changedElsewhere:true});
 assert.equal(oldState.meta.portfolio50,undefined);assert.equal(c.calls.saves,1)
});
test('same-project cloud replacement leaves text and original baseline pending, refuses overwrite; detached export/save guarded',()=>{
 const c=context();page(c);type(c,'Unsaved conflict text');const oldExport=btn(c.A,'Скачать текущий текст TXT'),oldSave=btn(c.A,'Сохранить черновик и критерии'),oldState=c.ctx.S;
 const replacement=copy(oldState);replacement.meta.portfolio50={revision:1,projects:{'pf50-01':{draft:'Remote stored text',checks:[],done:false,updatedAt:123}}};
 c.api.stop();c.ctx.S=replacement;page(c);
 assert.equal(input(c.A).value,'Unsaved conflict text');assert.match(c.A.textContent,/Сохранённые данные изменились/);
 assert.equal(btn(c.A,'Сохранить черновик и критерии').disabled,true);
 oldSave.onclick();oldExport.onclick();assert.equal(c.calls.saves,0);assert.equal(c.calls.downloads.length,0);assert.equal(oldState.meta.portfolio50,undefined);
 btn(c.A,'Сохранить черновик и критерии').onclick();assert.equal(c.calls.saves,0);assert.equal(replacement.meta.portfolio50.projects['pf50-01'].draft,'Remote stored text');
 page(c,'');assert.match(c.A.textContent,/Несохранённые редакторы: 1/);page(c);assert.equal(input(c.A).value,'Unsaved conflict text');
 btn(c.A,'Скачать текущий текст TXT').click();assert.equal(c.calls.downloads.length,1);
 btn(c.A,'Взять сохранённую версию').click();assert.equal(input(c.A).value,'Remote stored text');assert.equal(c.calls.saves,0)
});
test('owner change clears pending buffer and invalidates former callbacks until fresh gated init',()=>{
 const c=context();page(c);type(c,'Owner A private draft');const oldSave=btn(c.A,'Сохранить черновик и критерии'),oldExport=btn(c.A,'Скачать текущий текст TXT');
 c.setOwner('owner-b');oldSave.onclick();oldExport.onclick();assert.equal(c.calls.saves,0);assert.equal(c.calls.downloads.length,0);
 page(c);assert.match(c.A.textContent,/Сессия изменилась/);assert.doesNotMatch(c.A.textContent,/Owner A private draft/);
 c.setOwner('owner-a');page(c);assert.match(c.A.textContent,/Сессия изменилась/);assert.equal(c.api.summary(c.S).available,false);
 c.setOwner('owner-b');c.api.init({portfolio50:c.data},c.scope);page(c);assert.equal(input(c.A).value,'');assert.doesNotMatch(c.A.textContent,/Owner A private draft/);
 oldSave.onclick();oldExport.onclick();assert.equal(c.calls.saves,0);assert.equal(c.calls.downloads.length,0)
});

test('stale whole-progress snapshot blocks explicit save before mutation and retains editable draft',()=>{
 const c=context();page(c);type(c,'Draft remains after stale-tab refusal');const before=JSON.stringify(c.S);
 let checkedSnapshot=null;c.window.KVProgress.freshFor=S=>{checkedSnapshot=S;return false};
 save(c);assert.equal(checkedSnapshot,c.S);assert.equal(c.calls.saves,0);assert.equal(JSON.stringify(c.S),before);
 assert.equal(input(c.A).value,'Draft remains after stale-tab refusal');assert.match(c.A.textContent,/Другой экран изменил прогресс/);
 page(c,'');assert.match(c.A.textContent,/Несохранённые редакторы: 1/);page(c);
 assert.equal(input(c.A).value,'Draft remains after stale-tab refusal');c.window.KVProgress.freshFor=()=>true;save(c);
 assert.equal(c.calls.saves,1);assert.equal(c.S.meta.portfolio50.projects['pf50-01'].draft,'Draft remains after stale-tab refusal')
});
