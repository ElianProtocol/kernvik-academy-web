const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=n=>fs.readFileSync(require.resolve('../assets/'+n),'utf8');
test('global search retains campus English concepts and prompts without hidden answers or archived campus laboratories',async()=>{
 const window={},source=src('campus44.js'),start=source.indexOf('function index(add){'),end=source.indexOf('\n',start),answer='Unique hidden sentence answer',prompt='Russian prompt for recall',rule='Visible grammar rule';
 vm.runInNewContext(source.slice(start,end)+'\nwindow.index=index',{window,projects:[],englishTotal:1,unit:()=>['Fixture campus title',rule,answer,prompt]});
 const core={};vm.runInNewContext(src('integrated.js').replace('window.KVIntegrated={','window.KVIntegrated={buildSearch56,rankSearch56,'),{window:core});
 const api=core.KVIntegrated,m={englishLab:{topics:[['Fixture terminology',[[[['Visible technical term','Visible definition']],'Unique hidden technical sentence','Visible translated prompt']]]]}},rows=await api.buildSearch56({lessons:[]},m,{KV44:{index:add=>{window.index(add);add('Legacy campus laboratory','Unique campus lab simulator','campus/lab-12',['Old simulated steps'])}}},()=>[]);
 assert.equal(api.rankSearch56(rows,'Unique hidden').length,0);assert.equal(api.rankSearch56(rows,'Unique campus lab simulator').length,0);
 assert.equal(api.rankSearch56(rows,rule)[0].path,'campus/en-0');assert.equal(api.rankSearch56(rows,prompt)[0].path,'campus/en-0');
 assert.equal(api.rankSearch56(rows,'Visible technical term')[0].path,'english/terms0');assert.equal(api.rankSearch56(rows,'Visible definition')[0].path,'english/terms0');assert.equal(api.rankSearch56(rows,'Visible translated prompt')[0].path,'english/terms0');
});
