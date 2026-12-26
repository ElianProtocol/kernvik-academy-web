const test=require('node:test'),assert=require('node:assert/strict'),{valid,apply}=require('../assets/coreaudit51.js');
const src='https://www.rfc-editor.org/rfc/rfc9293.html';
const fixture=()=>({lessons:[{id:1,title:'T',sections:[{title:'A',text:'Old'}],quiz:[{q:'Old q',options:['Old key','X','Y'],correct:0}]}],labs:[{id:1,steps:['Old lab','Other'],solution:'Old solution'}]});
const patch=(id,path,expected,value)=>({id,path,expected,value,source:src});
const bank={revision:1,entries:[patch('i1',['sections',0,'text'],'Old','New'),patch('i1',['quiz',0,'options',0],'Old key','New key'),patch('lab1',['steps',0],'Old lab','New lab')]};
test('exact verified content amendments preserve IDs, order, number of quiz options and grading indices; idempotent',()=>{let C=fixture();assert(valid(bank));assert.deepEqual(apply(C,bank),{applied:3,already:0,ok:true});assert.equal(C.lessons[0].quiz[0].correct,0);assert.equal(C.lessons[0].quiz[0].options.length,3);assert.equal(C.lessons[0].id,1);assert.equal(C.labs[0].id,1);assert.equal(C.labs[0].steps.length,2);assert.deepEqual(apply(C,bank),{applied:0,already:3,ok:true})});
test('mismatched or unknown signed source rejects entire overlay without partial mutation',()=>{let C=fixture();C.labs[0].steps[0]='Different';const before=JSON.stringify(C);assert.equal(apply(C,bank).ok,false);assert.equal(JSON.stringify(C),before);assert.equal(apply(C,undefined).ok,false)});
test('rejects invalid ID, grading index, prototype paths, changed lengths, duplicate and overlapping paths',()=>{for(const r of [patch('i39',['example'],'a','b'),patch('i1',['quiz',0,'correct'],'0','1'),patch('i1',['__proto__'],'a','b'),patch('lab1',['steps'],['a'],['b','c'])])assert.equal(valid({revision:1,entries:[r]}),false);assert.equal(valid({revision:1,entries:[bank.entries[0],bank.entries[0]]}),false);assert.equal(valid({revision:1,entries:[patch('lab1',['steps'],['Old lab','Other'],['new','Other']),bank.entries[2]]}),false)});
test('source labels and HTTPS links may be corrected without changing the source order; unsafe URLs rejected',()=>{
 const C=fixture();C.lessons[0].sources=[{label:'Old RFC',url:'https://example.invalid/old'}];
 const entries=[patch('i1',['sources',0,'label'],'Old RFC','New RFC'),patch('i1',['sources',0,'url'],'https://example.invalid/old','https://example.invalid/new')];
 assert(valid({revision:1,entries}));assert.equal(apply(C,{revision:1,entries}).applied,2);assert.equal(C.lessons[0].sources[0].url,'https://example.invalid/new');
 assert.equal(valid({revision:1,entries:[patch('i1',['sources',0,'url'],'https://example.invalid/old','javascript:bad')]}),false)
});
