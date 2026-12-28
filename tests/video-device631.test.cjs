const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const source=fs.readFileSync(require.resolve('../assets/library.js'),'utf8');
const ctx={Set}; const code=source.slice(source.indexOf('const sameList631='),source.indexOf('function readMarks631()'));
vm.runInNewContext(code,ctx);
const merge=ctx.mergeIds631,valid=ctx.validIds631,arr=x=>Array.from(x);
test('tab A adds mark, stale tab B adds another: both survive',()=>{
 assert.deepEqual(arr(merge([],['B'],['A'])),['A','B']);
 assert.deepEqual(arr(merge(['A','B'],['A'],['A','B','C'])),['A','C']);
 assert.deepEqual(arr(merge(['A'],['A'],['B'])),['B'],'pure render adopts external removal/addition');
});
test('queue order actions preserve unrelated additions and honor removed entries',()=>{
 assert.deepEqual(arr(merge(['A','B'],['B','A'],['A','B','C'],true)),['B','A','C']);
 assert.deepEqual(arr(merge(['A','B'],['B','A'],['A','C'],true)),['A','C'],'remote removal not resurrected');
 assert.deepEqual(arr(merge(['A','B'],['B'],['A','B','C'],true)),['B','C']);
});
test('malformed device storage is not normalized into an empty write',()=>{
 assert(valid(['a'.repeat(32),'abcdefghijk']));
 assert(valid(['abc','abc','legacy-id']),'preserve archived legacy IDs and duplicate semantics');
 for(const x of [null,{},[9],['bad/path']])assert.equal(valid(x),false);
 assert.match(source,/if\(!validIds631\(v\)\)throw Error\('invalid marks'\)/);
 assert.match(source,/if\(!sameList631\(merged,latest\)\)localStorage.setItem/);
 assert.match(source,/if\(!sameList631\(merged,latest.ids\)\|\|q!==latest.quality\)localStorage.setItem/);
 assert.match(source,/if\(!ownerStill54\(\)\)return false/);
});
const statctx={};vm.runInNewContext(source.slice(source.indexOf('function emptyStats()'),source.indexOf('let playback=readStats()')),statctx);
const mergePlayback=statctx.mergePlayback631,plain=x=>JSON.parse(JSON.stringify(x));
test('playback merges independent tab coverage and additive time without double count',()=>{
 const base={clips:{},days:{}};
 const a={clips:{A:[[0,1]]},days:{'2027-01-01':1}},b={clips:{B:[[0,2]]},days:{'2027-01-01':2}};
 const x=plain(mergePlayback(base,b,a));assert.deepEqual(x,{data:{clips:{A:[[0,1]],B:[[0,2]]},days:{'2027-01-01':3}},reset:false});
 const y=plain(mergePlayback(x.data,x.data,x.data));assert.deepEqual(y.data,x.data);
 const c=plain(mergePlayback({clips:{A:[[0,1]]},days:{}},{clips:{A:[[0,2]]},days:{}},{clips:{A:[[0,1],[3,4]]},days:{}}));assert.deepEqual(c.data.clips.A,[[0,2],[3,4]]);
});
test('explicit reset in another window must not resurrect old coverage or time',()=>{
 const old={clips:{A:[[0,1]]},days:{'2027-01-01':1}},local={clips:{A:[[0,2]]},days:{'2027-01-01':2}},latest={clips:{},days:{},epoch:'new-reset'};
 assert.deepEqual(plain(mergePlayback(old,local,latest)),{data:latest,reset:true});
 assert.match(source,/stopped631=true/);assert.match(source,/localStorage.setItem\(statsKey,JSON.stringify\(next\)\)/);
});
