const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');
const context={window:{addEventListener:()=>{}}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','assets/work.js'),'utf8'),context);
const {readinessLabel,offlineNotesComplete}=context.window.KVWork;
const all={shellOk:true,progressOk:true,copyOpened:true,copyFound:true,coursesComplete:true,videoOk:true};
test('offline readiness separates older readable cache, missing password, and corrupt shell',()=>{
 assert.match(readinessLabel(all),/Учебные проверки пройдены.*пример видео/);
 assert.match(readinessLabel({...all,videoOk:false}),/Уроки готовы.*видео/);
 assert.match(readinessLabel({...all,updateAvailable:true}),/Уроки готовы.*новые главы/);
 assert.match(readinessLabel({...all,coursesComplete:false}),/Копия открывается.*недостающие/);
 assert.match(readinessLabel({...all,copyOpened:false}),/Копия найдена.*пароль/);
 assert.match(readinessLabel({...all,shellOk:false}),/не подтверждена/);
 assert.equal(offlineNotesComplete(186),true);assert.equal(offlineNotesComplete(1),false);assert.equal(offlineNotesComplete(185),false);
});
