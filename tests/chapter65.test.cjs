const test=require('node:test'),assert=require('node:assert/strict');
const {pieces}=require('../assets/chapter65.js');
test('plain prose is divided only after complete sentences without loss',()=>{
 const s=Array.from({length:12},(_,i)=>'Это содержательная часть исходного текста. Здесь продолжается последовательное объяснение без изменения содержания.').join(' ');
 const parts=pieces(s);assert(parts.length>1);assert.equal(parts.join(''),s);for(const p of parts.slice(0,-1)){assert(/[.!?…][»”"]?\s+$/u.test(p));assert(p.length>=220)}
});
test('short, technical or long unpunctuated text unchanged',()=>{
 for(const s of ['Короткий абзац','A'.repeat(800),'0123456789. '.repeat(60)])assert.deepEqual(pieces(s),[s]);
});
