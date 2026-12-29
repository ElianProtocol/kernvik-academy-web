const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=n=>fs.readFileSync(require.resolve('../assets/'+n),'utf8');
const now=Date.UTC(2026,11,26,12);
class Element{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.attrs={};this.style={};this.className='';this._text='';this.classList={add:n=>this.className+=' '+n}}
 set textContent(v){this._text=String(v);this.children=[]}
 get textContent(){return this._text+' '+this.children.map(n=>n.textContent).join(' ')}
 append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}}
 prepend(n){n.parent=this;this.children.unshift(n)}
 after(n){n.parent=this.parent;this.parent.children.splice(this.parent.children.indexOf(this)+1,0,n)}
 querySelector(s){return walk(this,n=>s==='h1'?n.tagName==='H1':s.startsWith('.')&&n.className.split(' ').includes(s.slice(1)))[0]||null}
 replaceChildren(...nodes){this._text='';this.children=[];this.append(...nodes)}
 setAttribute(k,v){this.attrs[k]=String(v)}
 getAttribute(k){return this.attrs[k]??null}
 focus(){}
}
const el=t=>new Element(t),walk=(n,fn)=>[...(fn(n)?[n]:[]),...n.children.flatMap(x=>walk(x,fn))];
function harness(){
 const window={TextEncoder,URL,location:{hash:'#lesson/1'},KVWork:{saAnswerMatches:(v,a)=>a.includes(v)}},document={createElement:el,createElementNS:(_,t)=>el(t)};
 window.document=document;window.window=window;const env={window,document,URL,TextEncoder,Date};
 for(const n of ['knowledge49-core.js','repeat50.js','socskills51.js','mastery54.js','readiness50.js'])vm.runInNewContext(source(n),env);
 const A=el('main');const h=el('h1');h.textContent='Lesson';A.append(h);
 const C={lessons:[1,2,3].map(id=>({id,title:'ИБ '+id,module:1,quiz:[0,1,2].map(j=>({q:'Question '+id+'/'+j,options:['Right '+j,'Wrong '+j,'Other '+j],correct:0,why:'Explanation '+j}))}))};
 const lessons=Object.fromEntries(window.KVKnowledge49Core.expected.map(k=>[k,['linux']]));
 lessons.i1=['net'];lessons.i2=['soc'];lessons.i3=['other'];lessons.s0=['net'];
 const bank={revision:1,labs:Array.from({length:4},(_,i)=>({id:'ss51-0'+(i+1),title:'Lab '+i,brief:'Synthetic brief',guide:['First','Second'],artifacts:[{title:'Synthetic artifact',text:'Input'}],tasks:Array.from({length:4},(_,j)=>({id:'q'+(j+1),prompt:'Question '+j,options:['Sample 0-'+j,'Sample 1-'+j,'Sample 2-'+j],correct:j%3,explanation:'Private explanation '+j})),debrief:'Private debrief',lessons:i===0?['i1','i2']:['i3'],sources:[{title:'Fixture source',url:'https://learn.microsoft.com/example'}]}))};
 const media={knowledge49:{revision:1,skills:['linux','net','soc','other'].map(id=>({id,title:'Skill '+id,group:'Skills',description:'Synthetic skill',prerequisites:[]})),lessons},socskills51:bank,sysadmin30:{lessons:[{title:'SA 0',terms:[['Key','Value'],['Other','Different'],['Third','Else']],practice:['Command?', ['id'],'Feedback'],independent:['Independent','Model']}]},sysadmin:{lessons:[{quiz:[['Legacy question','Right','Wrong','Other','Explanation']]}]},sysadmin46:{revision:1,lessons:{s0:{checkpoint:[['Recall SA','SA model']]}}},corePractice47:{revision:1,lessons:{i1:[['Transfer prompt','Private transfer model'],['Other transfer','Other model']]}}};
 const S={meta:{sysadmin:{0:{read:true,practice:true,q0:true}},socskills51:{revision:1,labs:{'ss51-01':{answers:[0,1,1,0],checkedAt:now-86400000}}},repeat50:{revision:1,minutes:5,items:{'i1:q0':{due:'2026-12-27',last:'2026-12-26',stage:1,reviews:1,lapses:0,rating:'good'},'i2:q0':{due:'2026-12-27',last:'2026-12-26',stage:1,reviews:1,lapses:0,rating:'good'},'s0:x0':{due:'2026-12-27',last:'2026-12-26',stage:2,reviews:7,lapses:0,rating:'good'},'i3:q0':{due:'2026-12-29',last:'2026-12-28',stage:1,reviews:1,lapses:0,rating:'good'}}}},lessons:{1:{pass:true,date:'2026-12-25T10:00:00.000Z'},2:{pass:true,date:'2026-12-26T10:00:00.000Z'}}};
 let writes=0;const ctx={A,S,C,lessonDone:l=>S.lessons?.[l.id]?.pass===true,save:()=>writes++};
 window.KVSocSkills51.init(media);window.KVMastery54.init(media);window.KVRepeat50.init(media);window.KVReadiness50.init(media);
 const click=t=>{const b=walk(A,n=>n.tagName==='BUTTON'&&n._text===t)[0];assert(b,t);b.onclick()};
 return {window,media,S,ctx,A,click,writes:()=>writes}
}
test('real evidence distinctly labels read/pass, accepted simulation marks, independently graded linked lab and dated recall',()=>{
 const h=harness(),before=JSON.stringify(h.S),data=h.window.KVMastery54.model(h.ctx,now),r=data.rows;
 assert.equal(r.i1.read,null);assert.equal(r.i1.passed,true);assert.equal(r.i1.delayed,1);
 assert.equal(r.i2.delayed,0);assert.equal(r.s0.read,true);assert.equal(r.s0.passed,false);assert.equal(r.s0.practiceMarks,1);assert.equal(r.s0.practiceVerified,false);assert.equal(r.s0.delayed,0);
 assert.equal(r.i3.recall.length,0);assert.equal(r.i1.labs[0].result.checked,3);assert.equal(r.i1.gap,true);
 const skill=data.skills.find(s=>s.id==='net');assert.deepEqual(Array.from(skill.direct),['i1']);assert.deepEqual(Array.from(skill.practiceMarks),['s0']);assert.deepEqual(Array.from(skill.practiceVerified),['i1']);
 assert.equal(JSON.stringify(h.S),before);assert.equal(h.writes(),0);
});
test('malformed lab state cannot supply practice grades or repeat signals; no raw answers in summaries',()=>{
 const h=harness(),M=h.window.KVMastery54;let ev=M.socEvidence(h.S,h.media,now);assert.equal(ev.checkedLabs,1);assert(!JSON.stringify(ev).includes('answers'));assert(!JSON.stringify(ev).includes('Private explanation'));
 h.S.meta.socskills51.labs.bad={answers:[0],checkedAt:now};const before=JSON.stringify(h.S);
 assert.equal(M.socEvidence(h.S,h.media,now),null);assert.equal(M.model(h.ctx,now).rows.i1.practiceVerified,false);assert.equal(JSON.stringify(h.S),before);
});
test('transfer evidence independent and count validation; malformed transfer is not counted',()=>{
 const h=harness(),M=h.window.KVMastery54,api=h.window.KVSocSkills51,base=api.summary(h.S);
 const make=()=>{const v=JSON.parse(JSON.stringify(base));v.transferStateValid=true;v.transferCheckedLabs=1;v.transferPassedLabs=0;v.labs[0].transferAvailable=true;v.labs[0].transfer={variant:1,checked:1,total:2,missed:1,passed:false,checkedAt:now-1000};return v};
 api.summary=make;const out=M.socEvidence(h.S,h.media,now);assert(out);assert.equal(out.transferCheckedLabs,1);assert.equal(out.labs[0].transfer.missed,1);assert.deepEqual(Array.from(out.labs[0].lessons),['i1','i2']);
 api.summary=()=>{const v=make();v.labs[0].transfer.passed=true;return v};assert.equal(M.socEvidence(h.S,h.media,now),null);
 api.summary=()=>{const v=make();v.transferStateValid=false;return v};const separate=M.socEvidence(h.S,h.media,now);assert.equal(separate.checkedLabs,1);assert.equal(separate.transferCheckedLabs,0);
});
test('short lesson diagnostic hides feedback until answer, gives separate self-check result and never writes',()=>{
 const h=harness(),M=h.window.KVMastery54,before=JSON.stringify(h.S);
 M.decorate(h.ctx,'lesson');M.decorate(h.ctx,'lesson');assert.equal(walk(h.A,n=>n.className.includes('mastery54-lesson')).length,1);
 h.click('Начать самопроверку');assert(!h.A.textContent.includes('Explanation 0'));assert(!h.A.textContent.includes('Private transfer model'));
 h.click('Не знаю');assert(h.A.textContent.includes('Explanation 0'));h.click('Дальше');h.click('Right 1');h.click('Дальше');
 assert(h.A.textContent.includes('Transfer prompt'));assert(!h.A.textContent.includes('Private transfer model'));h.click('Сравнить с образцом');assert(h.A.textContent.includes('Private transfer model'));h.click('Вспомнил');
 assert(h.A.textContent.includes('Проверяемые ответы: 1/2'));assert(h.A.textContent.includes('Самооценка воспроизведения: 1/1'));assert(h.A.textContent.includes('Рекомендация'));
 assert.equal(JSON.stringify(h.S),before);assert.equal(h.writes(),0);
});
test('legacy readiness evidence and repeat theory links make no individual question claims or writes',()=>{
 const h=harness(),before=JSON.stringify(h.S);h.window.KVReadiness50.render(h.ctx,'soc');assert(h.A.textContent.includes('Практикум SOC'));assert(h.A.textContent.includes('Проверено 1 / 4'));assert(!h.A.textContent.includes('SysAdmin): 0 / 0'));
 assert(walk(h.A,n=>n.href==='#socskills51/ss51-01').length);assert(walk(h.A,n=>n.href==='#lesson/2').length);assert(!h.A.textContent.includes('Private explanation'));
 const p=h.window.KVRepeat50.plan(h.ctx,h.media,15,now);
 assert(p.cards.some(c=>c.lesson==='i1'&&c.reason.includes('практикум SOC')));assert(p.cards.some(c=>c.lesson==='i2'&&c.reason.includes('практикум SOC')));assert(!p.cards.some(c=>c.lesson==='i3'&&c.reason.includes('практикум SOC')));
 assert.equal(p.socWeak.length,1);assert.equal(p.socWeak[0].route,'lesson/1');
 assert.equal(JSON.stringify(h.S),before);assert.equal(h.writes(),0);
});
test('offline fallback without graph or supplements retains lesson evidence and can use existing quiz only',()=>{
 const h=harness(),M=h.window.KVMastery54;M.init({sysadmin:h.media.sysadmin});const data=M.model(h.ctx,now);assert.equal(data.skills.length,0);assert.equal(data.rows.i1.passed,true);assert.equal(data.rows.i1.practiceVerified,false);
 assert.equal(M.diagnostic(h.ctx,'i1').length,2);assert.equal(M.diagnostic(h.ctx,'s129').length,0);assert.equal(M.fromRoute('#lesson/39'),null);assert.equal(M.fromRoute('sysadmin/lesson-130'),null);
});

test('SA mastery uses theory flags independently of old practice',()=>{const h=harness();h.S.meta.sysadmin[0]={read:true,q0:true,q1:true,q2:true};const before=JSON.stringify(h.S);const row=h.window.KVMastery54.model(h.ctx,now).rows.s0;assert.equal(row.passed,true);assert.equal(row.practiceMarks,0);assert.equal(JSON.stringify(h.S),before)});
