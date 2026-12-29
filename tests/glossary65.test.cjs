const test=require('node:test'),assert=require('node:assert/strict');
require('../assets/glossary65.js');
const api=globalThis.KVGlossary65;
const names=text=>api.matches(text).map(x=>x.term.name);
test('original glossary provides broad terminology across learning tracks',()=>{
 assert.ok(api.count>=200);
 assert.deepEqual(names('HTTP HTTPS TCP UDP VLAN IPv4 IPv6 Active Directory GPO SIEM EDR SQL JOIN Present Simple артикль'),['HTTP','HTTPS','TCP','UDP','VLAN','IPv4','IPv6','Active Directory','GPO','SIEM','EDR','SQL','JOIN','Present Simple','Артикль']);
});
test('multiword terms win overlap, Russian inflection works and acronyms do not match substrings',()=>{
 assert.deepEqual(names('Маской подсети, IP-адресом, маршрутизаторами и коммутаторов пользуются в сети. DNSSEC не DNS. sqlshell не SQL.'),['Маска подсети','IP','Маршрутизатор','Коммутатор','DNS','SQL']);
 assert.deepEqual(names('The ad, in addition to an item. ABCD CD ad hoc.'),[]);
 assert.deepEqual(names('CNAME MX ACK SYN TTL'),['CNAME','MX','ACK','SYN','TTL']);
});
test('private fallback initialized only for authenticated non-recovery context',()=>{
 const rows=[['Example-Term','Definition',1]];
 globalThis.KVProtected=false;assert.equal(api.init(rows),false);
 globalThis.KVProtected=true;globalThis.KVRecoveryLimited=true;assert.equal(api.init(rows),false);
 globalThis.KVRecoveryLimited=false;assert.equal(api.init(rows),true);
 assert.equal(api.init(Array(501).fill(rows[0])),false);
 assert.equal(api.init(null),false);
});
test('private glossary validates exact known terms and rejects incomplete or malformed banks',()=>{
 const b={version:1,terms:Object.fromEntries(api.names().map(n=>[n,'Учебное определение для синтетической проверки']))};
 assert.equal(api.valid(b),true);
 assert.equal(api.valid({...b,version:2}),false);
 const {DNS,...rest}=b.terms;
 assert.equal(api.valid({version:1,terms:rest}),false);
 assert.equal(api.valid({version:1,terms:{...rest,unknown:DNS}}),false);
 assert.equal(api.valid({version:1,terms:{...b.terms,DNS:'<script>'}}),false);
 assert.equal(api.valid({...b,extra:0}),false);
 globalThis.KVProtected=true;globalThis.KVRecoveryLimited=false;assert.equal(api.init(null,b),true);
 // Pure pattern lookup never includes private definitions, even when authorized.
 assert.equal(api.matches('DNS')[0].term.definition,undefined);
 globalThis.KVProtected=false;assert.equal(api.init(null,b),false);
});
