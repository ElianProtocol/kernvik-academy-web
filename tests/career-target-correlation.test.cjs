const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../assets/career.js'),'utf8'),window={};
vm.runInNewContext(source.replace('window.KVCareer={valid,init','window.KVCareer={targetCorrelation,correlationLabel,valid,init'),{window});
const {targetCorrelation,correlationLabel}=window.KVCareer;
test('exact minimum four events in five minutes; alternative 2/60 does not earn credit even with identical evidence',()=>{
 const c={code:'FAIL',group:'user',evidence:['1','2','3','4','5','6']},matches=[{events:[['1'],['2'],['3'],['4'],['5']]}],rule={code:'FAIL',group:'user',count:4,minutes:5};
 assert.equal(targetCorrelation(c,rule,matches),true);
 assert.equal(targetCorrelation(c,{...rule,count:2,minutes:60},matches),false);
 assert.equal(targetCorrelation(c,{...rule,count:2},matches),false);
 assert.equal(targetCorrelation(c,{...rule,minutes:60},matches),false);
 assert.equal(targetCorrelation(c,{...rule,group:'host'},matches),false);
 assert.equal(targetCorrelation(c,rule,[{events:[['1'],['2'],['3']]}]),false);
});
test('historical completion and partial marks are preserved and labelled, new report requires exact marker',()=>{
 const old={correlated:true,done:true,evidence:{first:true}},prev=JSON.stringify(old);
 assert.equal(correlationLabel(old),'историческая отметка');
 assert.equal(JSON.stringify(old),prev);
 assert.equal(correlationLabel({correlated:true}),'историческая отметка');
 assert.equal(correlationLabel({correlationExact52:true}),'найдена (4 за 5 минут)');
 assert.match(source,/s\.correlated=true;s\.correlationExact52=true/);
 assert.match(source,/if\(matched===6&&!extra&&s\.correlationExact52===true&&s\.triage\)/);
 assert.match(source,/if\(s\.done\)\{el\(reportBox/);
});
