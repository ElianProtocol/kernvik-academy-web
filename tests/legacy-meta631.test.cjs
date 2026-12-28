const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../assets/integrated.js'),'utf8');
function fixture(){let fresh=true,writable=true;const window={KVProgress:{freshFor:()=>fresh,writable:()=>writable}};vm.runInNewContext(source,{window,URL});return {commit:window.KVIntegrated.commitMeta631,setFresh:x=>fresh=x,setWritable:x=>writable=x}}
test('legacy library and track selection require a fresh confirmed save, rollback exactly',()=>{
 const f=fixture(),S={meta:{track24:0,library25:[{id:'one'}],other:{keep:true}}},prior=S.meta;let saves=0;
 f.setFresh(false);assert.equal(f.commit(S,'library25',[],()=>{saves++;return true}),false);assert.equal(saves,0);assert.equal(S.meta,prior);f.setFresh(true);
 for(const save of [()=>false,()=>undefined,()=>{throw Error('quota')}]){assert.equal(f.commit(S,'track24',1,save),false);assert.equal(S.meta,prior)}
 assert.equal(f.commit(S,'track24',1,()=>true),true);assert.equal(S.meta.track24,1);assert.equal(S.meta.other,prior.other);assert.equal(S.meta.library25,prior.library25)
});
test('failed save restores absent metadata, does not claim unknown namespace',()=>{const f=fixture(),S={};assert.equal(f.commit(S,'library25',[{id:'new'}],()=>false),false);assert.equal(Object.hasOwn(S,'meta'),false);assert.equal(f.commit(S,'other',123,()=>true),false)});
