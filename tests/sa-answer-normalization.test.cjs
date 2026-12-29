const fs=require('node:fs'),vm=require('node:vm'),test=require('node:test'),assert=require('node:assert/strict');
const src=fs.readFileSync(require.resolve('../assets/work.js'),'utf8');const start=src.indexOf('function saAnswerMatches('),end=src.indexOf('\nfunction sysValid(',start);assert(start>=0&&end>start);const ctx={};vm.runInNewContext(src.slice(start,end)+';this.match=saAnswerMatches;',ctx);const m=(raw,expected)=>ctx.match(raw,Array.isArray(expected)?expected:[expected]);
test('SQL keywords and unquoted identifiers may vary; quoted string values and identifiers remain exact',()=>{
 assert(m("SELECT * FROM devices WHERE status='offline';", "select * from devices where status = 'offline'"));
 assert(!m("SELECT * FROM devices WHERE status='OFFLINE'", "select * from devices where status = 'offline'"));
 assert(!m("SELECT * FROM devices WHERE status='off line'", "select * from devices where status = 'offline'"));
 assert(!m(`SELECT "NAME" FROM devices`, `SELECT "Name" FROM devices`));
 assert(!m("SELECT hostname FROM devices WHERE status='a = b'", "SELECT hostname FROM devices WHERE status='a=b'"));
 assert(!m("SELECT * FROM devices WHERE status='offline'; SELECT * FROM devices", "SELECT * FROM devices WHERE status='offline'"));
});
test('Unix exact case and quoted content; supported alternative command strings still accepted',()=>{
 assert(m('  grep\t-n WARN shift.log; ',['grep -n WARN shift.log',`grep -n 'WARN' shift.log`,`grep -n "WARN" shift.log`]));assert(m(`grep -n 'WARN' shift.log`,['grep -n WARN shift.log',`grep -n 'WARN' shift.log`]));
 assert(!m('GREP -n WARN shift.log','grep -n WARN shift.log'));assert(!m('grep -n warn shift.log','grep -n WARN shift.log'));assert(!m('grep -n WARN Shift.log','grep -n WARN shift.log'));
 assert(!m(`echo "a  b"`,`echo "a b"`));assert(!m(`echo "a | b"`,`echo "a|b"`));assert(!m(`echo '$dir'`,`echo "$dir"`));assert(!m(`echo "$DIR"`,`echo "$dir"`));
 assert(m('find . -name \'*.log\' -type f',["find . -type f -name '*.log'","find . -name '*.log' -type f"]));
 assert(m('sudo apt update',['apt update','sudo apt update']));assert(!m('docker logs WEB','docker logs web'));assert(!m('ｅｃｈｏ "$dir"','echo "$dir"'));
});
test('Windows and PowerShell case-insensitive command forms, pipe/comma spacing; no literal corruption',()=>{
 assert(m('get-service|where-object status -EQ running','Get-Service | Where-Object Status -eq Running'));
 assert(m('GET-SERVICE | WHERE-OBJECT STATUS -eq RUNNING| SELECT-OBJECT NAME, STATUS','Get-Service | Where-Object Status -eq Running | Select-Object Name,Status'));
 assert(m('GPRESULT   /R','gpresult /r'));assert(m('EVENTVWR.MSC','eventvwr.msc'));assert(m('TNC PORTAL.LAB -PORT 443',['Test-NetConnection portal.lab -Port 443','tnc portal.lab -Port 443']));
 assert(!m(`Write-Output 'hello  world'`,`Write-Output 'hello world'`));assert(!m(`Get-Item "A=B"`,`Get-Item "a=b"`));
});
test('natural-text and numeric practice entries preserve intended insensitive matching',()=>{
 assert(m('  СЛОТЫ И  ПЛАНКИ ',['планки и слоты','слоты и планки']));assert(m(' HＴＴＰ 200 ',['200','HTTP 200']));assert(m('62',['62']));assert(!m('63',['62']));assert(m('Read','READ'));assert(m('SELECT','select'));assert(m('$#','$#'));assert(!m('$1','$#'));
});
test('answer normalization stays a pure legacy utility; course screens no longer grade simulation responses',()=>{
 const legacy=src.slice(src.indexOf('function sysadmin(A'),src.indexOf('/* Academy 3.0'));
 const expanded=src.slice(src.indexOf('function sysadmin30(A'),src.indexOf('function linkLegacy'));
 for(const screen of [legacy,expanded]){assert.doesNotMatch(screen,/saAnswerMatches\(|\.onsubmit\s*=|writeLab\(/);assert.match(screen,/Разобранные примеры/)}
 assert(!/\b(?:eval|Function)\s*\(/.test(src.slice(start,end)));assert(!/S\.meta|localStorage|save\(/.test(src.slice(start,end)));
});
