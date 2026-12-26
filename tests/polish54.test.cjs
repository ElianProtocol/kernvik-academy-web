const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=n=>fs.readFileSync(require.resolve('../'+n),'utf8');
test('simulator branding uses unified site release with separate explicit curriculum edition',()=>{
 for(const file of ['career.js','cdc.js','homelab.js']){
  const s=src('assets/'+file);
  assert.match(s,/'KERNVIK ACADEMY · '\+\(window\.KVRelease\?\.version\|\|''\)/);
  assert.doesNotMatch(s,/'KERNVIK ACADEMY · [34]\.\d'/);
 }
 assert.match(src('assets/homelab.js'),/редакция курса 3\.3/);
});
test('new modules load before protected gate in both entrypoints and practice styles are scoped',()=>{
 const html=src('index.html');assert.equal(html,src('watchlist.html'));
 for(const name of ['today54.js','mastery54.js','offline54.js']){
  assert.ok(html.indexOf('assets/'+name)>0);
  assert.ok(html.indexOf('assets/'+name)<html.indexOf('assets/gate.js'));
 }
 const integrated=src('assets/integrated.js');for(const style of ['today54.css','mastery54.css','polish54.css'])assert.ok(integrated.includes(style));
 const css=src('assets/polish54.css');assert.match(css,/:is\(\.career32,\.cdc34,\.homelab33,\.infra49\)/);assert.match(css,/focus-visible/);assert.match(css,/max-width:600px/);
});
