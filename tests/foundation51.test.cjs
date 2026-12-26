const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=name=>fs.readFileSync(require.resolve('../assets/'+name),'utf8');
class Element{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.attrs={};this.style={};this.className='';this._text='';this.value='';this.open=false}
 set textContent(v){this._text=String(v);this.children=[]}
 get textContent(){return this._text+this.children.map(n=>n.textContent).join(' ')}
 append(...nodes){for(const n of nodes)this.children.push(n)}
 prepend(n){this.children.unshift(n)}
 querySelector(q){return walk(this,x=>q.startsWith('.')&&x.className.split(' ').includes(q.slice(1)))[0]||null}
 replaceChildren(...nodes){this._text='';this.children=[];this.append(...nodes)}
 setAttribute(k,v){this.attrs[k]=String(v)}
 getAttribute(k){return this.attrs[k]??null}
}
const el=t=>new Element(t),walk=(n,fn)=>[...(fn(n)?[n]:[]),...n.children.flatMap(x=>walk(x,fn))];
function context(){const window={},document={createElement:el};const location={hash:'#foundation51/soc'},env={window,document,URL,location};for(const n of ['knowledge49-core.js','foundation51.js'])vm.runInNewContext(source(n),env);return {window,location,core:window.KVKnowledge49Core,api:window.KVFoundation51}}
const stage=(id,tier,lessons,requires=[])=>({id,tier,title:'Stage '+id,objective:'Observable practice objective',lessons,requires,checks:['Explain evidence','Demonstrate result'],practice:[{route:'career/network',title:'Simulator',result:'Checked model result'}],sources:['source-net']});
function bank(){return {revision:1,asOf:'2026-12-26',sources:[{id:'source-net',title:'Official reference',url:'https://learningnetwork.cisco.com/s/ccst-networking-exam-topics',scope:'Curriculum orientation'}],roles:{soc:{title:'SOC L1',stages:[stage('soc-first','must',['i1','i2']),stage('soc-next','advanced',['i3'],['soc-first']),stage('soc-extra','nice',['i4'],['soc-next'])]},sa:{title:'Junior SysAdmin',stages:[stage('sa-first','must',['s0','s1']),stage('sa-next','advanced',['s2'],['sa-first']),stage('sa-extra','nice',['s3'],['sa-next'])]}}}}
function mapping(core){const skills=[{id:'ip',title:'IP basics',group:'Network',description:'Synthetic address knowledge',prerequisites:[]},{id:'mask',title:'Masks',group:'Network',description:'Synthetic mask',prerequisites:['ip']},{id:'soc',title:'SOC concept',group:'SOC',description:'Synthetic triage',prerequisites:['ip']},{id:'linux',title:'Linux',group:'OS',description:'Synthetic file skills',prerequisites:[]}];const lessons=Object.fromEntries(core.expected.map(k=>[k,['linux']]));lessons.s0=['ip','mask'];lessons.s1=['ip'];lessons.i1=['ip','mask'];lessons.i2=['ip','soc'];return {revision:1,skills,lessons}}
test('strict route bank accepts stable IDs, rejects duplicates, invalid dependencies, priorities and unsafe links',()=>{
 const {api}=context(),b=bank();assert.equal(api.valid(b),true);
 const duplicate=bank();duplicate.roles.soc.stages[1].lessons=['i1'];assert.equal(api.valid(duplicate),false);
 const forward=bank();forward.roles.soc.stages[0].requires=['soc-next'];assert.equal(api.valid(forward),false);
 const badTier=bank();badTier.roles.soc.stages[1].tier='nice';badTier.roles.soc.stages[2].tier='advanced';assert.equal(api.valid(badTier),false);
 const invalidId=bank();invalidId.roles.sa.stages[0].lessons=['s130'];assert.equal(api.valid(invalidId),false);
 const badURL=bank();badURL.sources[0].url='https://outside.example';assert.equal(api.valid(badURL),false);
 const badRoute=bank();badRoute.roles.sa.stages[0].practice[0].route='unknown/thing';assert.equal(api.valid(badRoute),false);
});
test('route coverage separates direct stages, shared themes, partial and missing data',()=>{
 const {api,core}=context(),b=bank(),model=core.analyze(mapping(core),['s0']);
 const soc=api.roleStatus(b.roles.soc,model).must,sa=api.roleStatus(b.roles.sa,model).must;
 assert.equal(soc.total,2);assert.equal(soc.shared,1);assert.equal(soc.partial,1);assert.equal(soc.direct,0);
 assert.equal(sa.direct,1);assert.equal(sa.shared,1);
 assert.equal(api.lessonVisible('i1',model,'open'),true);assert.equal(api.lessonVisible('i1',model,'gap'),false);
 assert.equal(api.lessonVisible('i2',model,'gap'),true);assert.equal(api.lessonVisible('s0',model,'open'),false);
 assert.equal(api.stageStatus(b.roles.sa.stages[0],null).unknown,2);
});
test('entry point links all stable lessons and practice, filters without changing progress',()=>{
 const {api,core}=context(),A=el('main'),C={lessons:Array.from({length:38},(_,i)=>({id:i+1,title:'IB '+(i+1)}))},S={meta:{sysadmin:{0:{read:true,practice:true,q0:true,q1:true,q2:true}}},lessons:{}},ctx={A,C,S,lessonDone:()=>false,save(){throw Error('must not save')}},before=JSON.stringify(S);
 api.init({foundation51:bank(),knowledge49:mapping(core)});
 api.render(ctx,'soc');assert.match(A.textContent,/Рабочая база без воды/);assert.match(A.textContent,/Связанные темы покрыты/);assert.match(A.textContent,/Самостоятельная проверка/);
 assert.ok(walk(A,x=>x.tagName==='A'&&x.href==='#lesson/1').length);assert.ok(walk(A,x=>x.tagName==='A'&&x.href==='#career/network').length);
 const review=walk(A,x=>x.tagName==='DETAILS'&&x.className==='f51-covered53')[0];
 assert.equal(review.open,false);assert.equal(review.hidden,false);assert.match(review.textContent,/Уже покрытая теория · 1/);
 assert.ok(walk(review,x=>x.tagName==='A'&&x.href==='#lesson/1').length);
 assert.ok(walk(review,x=>x.tagName==='A'&&x.href==='#sysadmin/lesson-0').length,'shared theory has link to direct evidence');
 assert.ok(walk(A,x=>x.tagName==='A'&&x.href==='#lesson/2').length);

 const selects=walk(A,x=>x.tagName==='SELECT');selects[1].value='gap';selects[1].onchange();
 assert.equal(walk(A,x=>x.tagName==='A'&&x.href==='#lesson/1').length,0);assert.ok(walk(A,x=>x.tagName==='A'&&x.href==='#lesson/2').length);
 assert.match(A.textContent,/Demonstrate result/);
 selects[0].value='advanced';selects[0].onchange();assert.ok(walk(A,x=>x.tagName==='A'&&x.href==='#lesson/3').length);
 assert.equal(JSON.stringify(S),before);
 // Role route works even when the graph hasn't been saved yet.
 api.init({foundation51:bank()});api.render(ctx,'sa');assert.match(A.textContent,/Граф освоения в этой копии недоступен/);assert.ok(walk(A,x=>x.tagName==='A'&&x.href==='#sysadmin/lesson-0').length);
 api.init({});api.render(ctx,'');assert.match(A.textContent,/Маршрут пока не сохранён/);assert.equal(JSON.stringify(S),before);
});

test('5.4 role context restores tier, filter, expanded stage and exact lesson return; no progress writes',()=>{
 const {api,core,location}=context(),A=el('main'),C={lessons:Array.from({length:38},(_,i)=>({id:i+1,title:'IB '+(i+1)}))},S={meta:{},lessons:{}},ctx={A,C,S,lessonDone:()=>false,save(){throw Error('must not save')}};
 api.init({foundation51:bank(),knowledge49:mapping(core)});api.render(ctx,'soc');
 assert.equal(walk(A,x=>x.className==='f51-tracks').length,0,'active role does not repeat both role cards');
 const controls=walk(A,x=>x.tagName==='SELECT');controls[0].value='advanced';controls[0].onchange();controls[1].value='gap';controls[1].onchange();
 const lesson=walk(A,x=>x.tagName==='A'&&x.href==='#lesson/3')[0];assert.ok(lesson);lesson.onclick({button:0});
 A.replaceChildren();location.hash='#lesson/3';api.decorate(ctx);const back=walk(A,x=>x.tagName==='A'&&x.href==='#foundation51/soc')[0];assert.ok(back);assert.match(back.textContent,/Stage soc-next/);
 location.hash='#foundation51/soc';api.render(ctx,'soc');api.decorate(ctx);const restored=walk(A,x=>x.tagName==='SELECT');assert.equal(restored[0].value,'advanced');assert.equal(restored[1].value,'gap');assert.ok(walk(A,x=>x.id==='f54-soc-next'&&x.open).length);
 A.replaceChildren();location.hash='#lesson/3';api.decorate(ctx);assert.equal(walk(A,x=>x.className==='f54-return').length,0,'stale return is cleared after returning');assert.deepEqual(S,{meta:{},lessons:{}});
});
