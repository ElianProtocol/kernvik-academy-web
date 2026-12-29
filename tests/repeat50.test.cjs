const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const R=require('../assets/repeat50.js');
const now=new Date(2026,11,26,12).getTime(),today=R.day(now);
const C={modules:[{id:1}],lessons:[1,2,3].map(id=>({id,module:1,title:'IB '+id,quiz:[0,1,2].map(j=>({q:`Prompt ${id}/${j}`,options:['wrong',`MODEL-${id}-${j}`],correct:1,why:'Explanation '+id}))}))};
const m={sysadmin30:{lessons:[{title:'Linux demo',terms:[['UID','User identifier'],['GID','Group identifier'],['root','Admin user']],practice:['Command?', ['id'],'Print identities']}]},theory46:{revision:1,lessons:{i1:{checkpoint:[['Recall detail','Model detail']]}}},sysadmin46:{revision:1,lessons:{s0:{checkpoint:[['Explain UID','Model UID'],['Explain GID','Model GID'],['Explain permissions','Model permissions']]}}},exam49:{roles:{soc:{questions:[{id:'soc-01',review:'lesson/2',stem:'EXAM SECRET QUESTION',options:['EXAM SECRET ANSWER']}]}}}};
const ctx=(S={meta:{}})=>({C,S,lessonDone:l=>S.lessons?.[l.id]?.pass===true});
function rec(date=today,rating='good'){return R.rate(undefined,rating,date)}
test('date math handles month/year rollover, invalid date, and same-day review without interval inflation',()=>{
 assert.equal(R.addDay('2026-12-31',1),'2027-01-01');assert.equal(R.addDay('2028-02-28',1),'2028-02-29');assert(!R.validDay('2027-02-29'));assert(!R.validDay('2026-12-1'));
 let r=rec();assert.equal(r.stage,1);assert.equal(r.due,'2026-12-27');r=R.rate(r,'good',today);assert.equal(r.stage,1);assert.equal(r.reviews,2);assert.equal(r.due,'2026-12-27');r=R.rate(r,'good','2026-12-27');assert.equal(r.stage,2);assert.equal(r.due,'2026-12-30');r=R.rate(r,'hard','2026-12-30');assert.equal(r.stage,1);assert.equal(r.due,'2026-12-31');r=R.rate(r,'again','2026-12-31');assert.equal(r.stage,0);assert.equal(r.due,'2026-12-31');assert.equal(r.lapses,1);assert(R.validRecord(r));assert.equal(R.rate(r,'good','2026-12-30'),null);
});
test('state and bank preserve valid fallback IDs across curriculum revision, reject unknown imports without writing',()=>{
 const raw={revision:1,minutes:5,items:{'s0:p0':rec()}};assert(R.state(raw));const b=R.bank(C,m);assert(b.cards.has('s0:p0'));assert(!b.defaults.get('s0').includes('s0:p0'));assert(b.defaults.get('s0').includes('s0:x0'));
 for(const invalid of [{...raw,revision:99},{...raw,minutes:60},{...raw,items:{...raw.items,'s999:x0':rec()}},{...raw,items:{...raw.items,'i1:q0':{...rec(),due:'2026-02-31'}}},{...raw,items:{...raw.items,'i1:q0':{...rec(),stage:99}}},{...raw,future:'unknown'}]){
  const S={meta:{repeat50:invalid,unrelated:{test:1}}},before=JSON.stringify(S);let n=0;assert.equal(R.state(invalid),null);assert(R.plan(ctx(S),m,5,now).error);assert.equal(R.persist({S,save:()=>n++},raw),'blocked');assert.equal(JSON.stringify(S),before);assert.equal(n,0)
 }
});
test('fresh learner is not flooded with unknown topics; practice records provide evidence but never direct grades',()=>{
 const S={meta:{sysadmin:{0:{read:true,r0:true,practice30:true}}},lessons:{1:{pass:false,attempts:1,date:'2026-12-25'}}};const old=JSON.stringify(S);const fresh=R.plan(ctx(),m,15,now);assert.equal(fresh.remaining,0);assert.equal(fresh.queue.length,0);const p=R.plan(ctx(S),m,5,now);assert(p.cards.some(c=>c.lesson==='s0'));assert(p.queue.every(q=>q.lesson==='i1'));assert(p.weakDue>0);assert.equal(JSON.stringify(S),old)
});
test('actual wrong memory prompt is highest priority, newer error brings a future card forward; same-day old error does not reopen',()=>{
 const S={meta:{repeat50:{revision:1,minutes:5,items:{'i1:q0':R.rate({due:'2026-12-25',last:'2026-12-24',stage:2,reviews:2,lapses:0,rating:'good'},'good','2026-12-25')}}},memory:{checks:{'1:0':{total:2,lastOK:false,lastWrong:today,last:today},'2:0':{total:1,lastOK:true,last:today}}},lessons:{1:{pass:true,attempts:1,date:'2026-12-24'}}};const p=R.plan(ctx(S),m,5,now);assert.equal(p.queue[0].id,'i1:q0');assert.equal(p.queue[0].due,today);assert(p.queue[0].reason.includes('Ошибка'));
 S.meta.repeat50.items['i1:q0']=R.rate(undefined,'good',today);const next=R.plan(ctx(S),m,30,now);assert(!next.queue.some(q=>q.id==='i1:q0'));assert(next.future.some(q=>q.id==='i1:q0'))
});
test('latest exam errors point to course prompt, not protected examination answers; older attempts are ignored',()=>{
 const S={meta:{exam49:{results:{old:{role:'soc',submittedAt:now-86400000,domains:[{max:4,earned:1,review:'lesson/3'}]},new:{role:'soc',submittedAt:now,domains:[{max:4,earned:4,review:'lesson/1'}],missed:['soc-01']}}}}};
 const p=R.plan(ctx(S),m,5,now);assert(p.queue.length);assert.equal(p.queue[0].lesson,'i2');assert(!p.cards.some(c=>c.lesson==='i3'));assert(!JSON.stringify(p).includes('EXAM SECRET'));
});
test('knowledge49 weak/shared map contributes labeled topics and suggestions, not direct completion',()=>{
 const prior=global.KVKnowledge49Core;global.KVKnowledge49Core={completed:()=>['i1'],weak:()=>['i2'],analyze:()=>({lessons:{s0:{state:'shared'},i1:{state:'direct'},i2:{state:'remaining'}},skills:[{id:'known',title:'Network',sources:['i1']},{id:'learn',title:'Next Skill',sources:[]}],review:['known'],recommendations:['learn']})};
 try{const p=R.plan(ctx({meta:{},lessons:{1:{pass:true,date:'2026-12-20'}}}),{...m,knowledge49:{lessons:{i1:['known'],i2:['known'],i3:['learn']}}},30,now);assert(p.cards.some(c=>c.lesson==='s0'&&c.reason.includes('Пересечение')));assert(p.cards.some(c=>c.lesson==='i1'&&c.reason.includes('компетенция')));assert(p.cards.some(c=>c.lesson==='i2'&&c.weak));assert(p.suggestions.some(s=>s.lesson==='i3'));assert(!p.cards.some(c=>c.lesson==='i3'))}finally{global.KVKnowledge49Core=prior}
});
test('bounded plan 5/15/30 and calendar marks remain separate from legacy state',()=>{
 const S={meta:{sysadmin:{0:{read:true}}},memory:{enrolled:{1:true,2:true,3:true}}};let before=JSON.stringify(S);let a=R.plan(ctx(S),m,5,now),b=R.plan(ctx(S),m,15,now),c=R.plan(ctx(S),m,30,now);assert(a.queue.length<=3);assert(b.queue.length<=9);assert(c.queue.length<=18);assert(a.queue.length<b.queue.length);assert.equal(JSON.stringify(S),before)
});
test('progress size guard rejects without pruning; unknown/local storage failure distinguishable',()=>{
 const state={revision:1,minutes:5,items:{'i1:q0':rec()}},S={meta:{other:'x'.repeat(951000)}};let n=0;assert.equal(R.persist({S,save:()=>n++},state),'large');assert.equal(n,0);assert(!Object.hasOwn(S.meta,'repeat50'));const t={meta:{other:1}},prior=global.KVProgress;global.KVProgress={freshFor:()=>true,writable:()=>false};try{assert.equal(R.persist({S:t,save:()=>n++},state),'locked');assert.equal(t.meta.other,1);assert(!t.meta.repeat50);assert.equal(n,0);global.KVProgress={freshFor:()=>true,writable:()=>true};assert.equal(R.persist({S:t,save:()=>{n++;return false}},state),'pending');assert(!t.meta.repeat50);assert.equal(n,1)}finally{global.KVProgress=prior}
});
function fake(){class N{constructor(tag){this.tagName=tag;this.children=[];this.attrs={};this._text=''}append(...n){this.children.push(...n)}replaceChildren(...n){this._text='';this.children=n}setAttribute(k,v){this.attrs[k]=String(v)}focus(){}set textContent(v){this._text=String(v);this.children=[]}get textContent(){return this._text+' '+this.children.map(n=>n.textContent).join(' ')}};const A=new N('main'),root={document:{createElement:t=>new N(t)},TextEncoder,KVProgress:{freshFor:()=>true,writable:()=>true}};root.window=root;
 vm.runInNewContext(fs.readFileSync(require.resolve('../assets/repeat50.js'),'utf8'),root);const K=root.KVRepeat50,find=(n,f)=>f(n)?n:n.children.map(x=>find(x,f)).find(Boolean),button=t=>find(A,n=>n.tagName==='button'&&n._text===t);return {A,K,root,find,button}}
test('actual browser entrypoint: hides model answer until reveal, self assessment saves only repeat50; skip writes nothing',()=>{
 const {A,K,button}=fake(),S={meta:{legacy:{test:true}},lessons:{1:{attempts:1,pass:false}},memory:{enrolled:{1:true}}};let count=0;const old=JSON.stringify(S);K.init(m);K.render({A,C,S,save:()=>count++});assert.equal(JSON.stringify(S),old);assert.equal(count,0);button('Начать повторение').onclick();assert(!A.textContent.includes('MODEL-1-0'));assert(!button('Вспомнил'));button('Показать образец').onclick();assert(A.textContent.includes('MODEL-')||A.textContent.includes('Model detail'));assert(button('Вспомнил'));button('Вспомнил').onclick();assert.equal(count,1);assert(Object.keys(S.meta.repeat50.items).length===1);assert.deepEqual(S.meta.legacy,{test:true});assert.deepEqual(S.lessons,{1:{attempts:1,pass:false}});assert.deepEqual(S.memory,{enrolled:{1:true}});assert(A.textContent.includes('Сохранено на устройстве'));button('Пропустить').onclick();assert.equal(count,1);button('Завершить занятие')?.onclick();assert(A.textContent.includes('самооценка'))
});
test('actual entrypoint warning for failed save and malformed revision; no action silently resets imported data',()=>{
 const {A,K,button,root}=fake();const S={meta:{}},save=()=>{};K.init(m);S.meta.repeat50={revision:1,minutes:5,items:{'i1:invalid':rec()}};const old=JSON.stringify(S);K.render({A,C,S,save});assert(A.textContent.includes('не перезаписываются'));assert(!button('5 мин'));assert.equal(JSON.stringify(S),old);
 delete S.meta.repeat50;S.lessons={1:{attempts:1,pass:false}};root.KVProgress={freshFor:()=>true,writable:()=>false};K.render({A,C,S,save});button('Начать повторение').onclick();button('Показать образец').onclick();button('Не вспомнил').onclick();assert(A.textContent.includes('Хранилище недоступно'));assert(!S.meta.repeat50)
});

test('clock rollback cannot reset an existing record',()=>{const record=R.rate(undefined,'good','2026-12-28'),S={meta:{repeat50:{revision:1,minutes:5,items:{'i1:q0':record}}},lessons:{1:{pass:false,attempts:1}}};const old=JSON.stringify(S),p=R.plan(ctx(S),m,5,now);assert.equal(p.clockIssues,1);assert(!p.queue.some(q=>q.id==='i1:q0'));assert.equal(R.rate(record,'again',today),null);assert.equal(JSON.stringify(S),old)});
test('stale tab guard prevents overwriting an unrelated stored edit',()=>{
 const S={meta:{legacy:{x:1}}},before=JSON.stringify(S),prior=global.KVProgress;let n=0;
 global.KVProgress={freshFor:()=>false,writable:()=>true};
 try{assert.equal(R.persist({S,save:()=>n++},{revision:1,minutes:5,items:{'i1:q0':rec()}}),'stale');assert.equal(n,0);assert.equal(JSON.stringify(S),before)}finally{global.KVProgress=prior}
});

test('theory-only SA passes enroll concept cards but retain old practice cards only if scheduled explicitly',()=>{const media={...m,sysadmin46:null};const S={meta:{sysadmin:{0:{read:true,q0:true,q1:true,q2:true}}}};const old=JSON.stringify(S);const b=R.bank(C,media);assert(b.cards.has('s0:p0'));assert(!b.defaults.get('s0').includes('s0:p0'));const p=R.plan(ctx(S),media,5,now);assert(p.cards.some(c=>c.id==='s0:t0'));assert(!p.cards.some(c=>c.id==='s0:p0'));assert.equal(JSON.stringify(S),old);S.meta.repeat50={revision:1,minutes:5,items:{'s0:p0':rec()}};assert(R.plan(ctx(S),media,5,now).cards.some(c=>c.id==='s0:p0'))});
test('historical SOC errors suggest ordinary lesson recall without simulator links or panels',()=>{
 const {A,K,root,find}=fake(),S={meta:{}},before=JSON.stringify(S);
 root.KVMastery54={socEvidence:()=>({labs:[{id:'demo',title:'Retired simulated lab',route:'socskills51/demo',lessons:['i1'],result:{missed:1,checkedAt:now}}]})};
 K.init(m);const p=K.plan({C,S},m,15,now);
 assert(p.cards.some(c=>c.lesson==='i1'&&c.reason.includes('практикум SOC')));
 assert.equal(p.socWeak[0].route,'lesson/1');
 K.render({A,C,S,save(){throw Error('must not save')}});
 assert(!A.textContent.includes('Ошибки в практике SOC'));
 assert(!find(A,n=>typeof n.href==='string'&&n.href.startsWith('#socskills51/')));
 assert.equal(JSON.stringify(S),before);
});
