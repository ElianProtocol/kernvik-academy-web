(()=>{
'use strict';
function shell(){
 return new Promise((resolve,reject)=>{
  const sw=navigator.serviceWorker?.controller;
  if(!sw)return reject();
  const ch=new MessageChannel();
  const timer=setTimeout(()=>{ch.port1.close();reject()},5000);
  ch.port1.onmessage=e=>{clearTimeout(timer);ch.port1.close();resolve(e.data)};
  sw.postMessage({type:'KV_CHECK'},[ch.port2]);
 });
}
async function video(){
 const key=localStorage.getItem('kv-tablet-key-v1');
 if(!key)return 'Подключи Termux в разделе «Видео → Офлайн».';
 const get=(path,headers)=>fetch('http://127.0.0.1:38671/'+path,{
  headers,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(6000)
 });
 const list=await get('videos',{Authorization:'Bearer '+key});
 if(!list.ok)throw Error();
 const tickets=Object.values(await list.json()).filter(t=>typeof t==='string'&&/^[\w-]{32}$/.test(t));
 if(!tickets.length)return 'Нет локальных файлов. Скачай ролик дома.';
 const stream=await get('play/'+tickets[0],{Range:'bytes=0-31'});
 if(stream.status!==206){await stream.body?.cancel();throw Error()}
 if(!(await stream.arrayBuffer()).byteLength)throw Error();
 return tickets.length;
}
function ready(A){
 A.innerHTML=`<section class="card"><div class="eyebrow">Проверка устройства</div>
 <h1>Без интернета</h1><h2 role="status">Проверяем…</h2>
 <div id="kv-results"></div>
 <p>Для полной проверки введи пароль от офлайн-копии. Он используется только на этом устройстве.</p>
 <form autocomplete="off"><input type="password" aria-label="Пароль копии" placeholder="Пароль копии" autocomplete="off" required>
 <button class="primary">Проверить копию</button></form>
 <p class="muted">Чтобы сохранить свежие материалы, подключись к интернету и выбери «Обновить офлайн-копию» в меню облака.</p>
 <h3>Перед выходом</h3><p>Включи авиарежим и отключи Wi-Fi. Закрой академию, открой с иконки и войди по паролю. Открой урок и запусти нужное видео. После перезагрузки планшета может понадобиться снова запустить Termux.</p>
 <a href="#watchlist">Видеотека</a> · <a href="#theory">Теория</a></section>`;
 const form=A.querySelector('form'), field=form.querySelector('input'),status=A.querySelector('h2'),out=A.querySelector('#kv-results');
 async function check(password){
  form.querySelector('button').disabled=true;
  out.replaceChildren();status.textContent='Проверяем…';
  let ok=true,extra=true;
  function row(label,pass,msg,optional=false){
   if(!pass){if(optional)extra=false;else ok=false}
   const el=document.createElement('p'),title=document.createElement('strong');
   title.textContent=(pass?'✓ ':'⚠ ')+label+' · ';el.append(title,msg);out.append(el);
  }
  try{
   const {count,total,version}=await shell();
   row('Приложение',total===count,count+' из '+total+' файлов · '+version.slice(0,6)+(count===total?'':' · обнови сайт с интернетом'));
  }catch{row('Приложение',false,'Перезапусти академию с интернетом и повтори проверку.')}
  try{
   const k='kv-check-'+crypto.randomUUID();localStorage.setItem(k,'1');
   const saved=localStorage.getItem(k)==='1';localStorage.removeItem(k);
   row('Прогресс',saved,'Пробная запись в браузере');
  }catch{row('Прогресс',false,'Проверь свободное место и разрешения браузера.')}
  try{
   const data=await KVCheckCopy(password);
   if(!data)row('Уроки',false,'Нет копии для текущего аккаунта.');
   else if(!password)row('Уроки',false,'Копия найдена. Проверь пароль ниже.');
   else{
    row('Уроки',true,'Копия открылась, целостность курса и видеотеки подтверждена.');
    row('Конспекты',!!data.notes,data.notes?data.notes+' шт.':'Обнови копию.',true);
    row('Виртуальный SOC',data.soc>=6,data.soc?data.soc+' заданий':'Обнови копию.',true);
    const complete=data.review?.length===38&&data.review.every(q=>q?.length===7);
    row('Дополнительные карточки',complete,complete?'266 шт.':'Обнови копию.',true);
   }
  }catch{row('Уроки',false,'Копия не открылась. Проверь пароль или обнови копию.')}
  try{
   const v=await video();
   row('Видео',typeof v==='number',typeof v==='number'?'Файлов найдено — '+v+'. Проверено чтение начала одного ролика.':v,true);
  }catch{row('Видео',false,'Запусти Termux и проверь подключение в «Видео → Офлайн».',true)}
  status.textContent=ok?(extra?'Проверки пройдены':'Уроки готовы, есть замечания'):'Готовность пока не подтверждена';
  form.querySelector('button').disabled=false;
 }
 form.onsubmit=e=>{e.preventDefault();const pw=field.value;field.value='';check(pw)};
 check('');
}
let cases=[],owner;
function init(media){
 cases=Array.isArray(media?.soc)?media.soc:[];
 owner=JSON.parse(localStorage.getItem('kv-cloud-session-v1')).user.id;
}
function el(root,tag,text,click){
 const e=document.createElement(tag);if(text!=null)e.textContent=text;
 if(click){e.type='button';e.onclick=click}
 root.append(e);return e;
}
function soc(A){
 const key='kv-soc-v1:'+owner, actions=['Закрыть как штатную активность','Запросить дополнительные данные','Срочно передать на L2'];
 const saved=JSON.parse(localStorage.getItem(key)||'{}');
 A.innerHTML='<section class="card kv-shift"><div class="eyebrow">Учебная смена · SOC L1</div><h1>Виртуальный SOC</h1><p class="muted">События вымышлены. Решения и черновики хранятся на этом устройстве. Не вводи рабочие данные.</p><div id="kv-desk"></div></section>';
 const desk=A.querySelector('#kv-desk');
 if(!cases.length){desk.textContent='Подключись к интернету, перезапусти академию и обнови офлайн-копию через облако.';return}
 function queue(){
  desk.replaceChildren();
  const count=cases.filter((_,i)=>saved[i]?.passed).length;
  el(desk,'h2','Разобрано '+count+' из '+cases.length);
  const bar=el(desk,'progress');bar.max=cases.length;bar.value=count;
  cases.forEach(([title],i)=>{
   if(i%2===0)el(desk,'h3',['Основы','Контекст','Расследование'][i/2]);
   const line=el(desk,'p'),state=saved[i];
   el(line,'button','#00'+(i+1)+' · '+title,()=>open(i));
   el(line,'small',state?.passed?' ✓ Зачёт':state?.sent?' Повторить':state?' Черновик':' Новый');
  });
 }
 function open(i){
  const [title,task,logs,proof,answer,why]=cases[i];
  const d=saved[i]??={selected:[],action:'',note:''};
  desk.replaceChildren();
  el(desk,'button','← Очередь',queue);
  el(desk,'h2',title);el(desk,'p',task);
  el(desk,'h3','1. Отметь события, на которых основан вывод');
  const box=el(desk,'div');
  const checks=logs.map((line,j)=>{
   const label=el(box,'label'),c=el(label,'input');c.type='checkbox';c.checked=d.selected.includes(j);label.append(' '+(j+1)+'. '+line);return c;
  });
  el(box,'h3','2. Выбери действие');
  const select=el(box,'select');select.setAttribute('aria-label','Действие');
  el(select,'option','Выбери решение').value='';
  actions.forEach((v,j)=>el(select,'option',v).value=j);select.value=d.action;
  el(box,'h3','3. Запиши вывод для следующей смены');
  const note=el(box,'textarea');note.rows=4;note.placeholder='Время, объект, что произошло и что проверить дальше';note.value=d.note;
  const warn=el(desk,'p');warn.role='status';
  function store(){
   d.selected=checks.flatMap((c,j)=>c.checked?[j]:[]);d.action=select.value;d.note=note.value;
   try{localStorage.setItem(key,JSON.stringify(saved));warn.textContent='Сохранено на устройстве'}catch{warn.textContent='Нет места для сохранения. Скопируй отчёт вручную.'}
  }
  box.oninput=store;
  if(!d.sent){
   el(desk,'button','Проверить решение',()=>{
    if(!checks.some(c=>c.checked)||!select.value||!note.value.trim()){warn.textContent='Выбери события, действие и запиши вывод.';return}
    store();d.sent=true;d.passed=+d.action===answer&&d.selected.join()===proof.join();store();open(i);
   }).className='primary';
  }else{
   [...checks,select,note].forEach(c=>c.disabled=true);
   const result=el(desk,'h3',d.passed?'Зачёт':'Разбор решения');
   el(desk,'p',actions[answer]+' · строки '+proof.map(j=>j+1).join(', '));
   el(desk,'p',why);el(desk,'small','Оценены события и действие. Сравни свой отчёт с разбором самостоятельно.');
   const foot=el(desk,'p');
   if(!d.passed)el(foot,'button','Повторить',()=>{d.sent=false;store();open(i)});
   el(foot,'button',i+1<cases.length?'Следующий тикет':'К очереди',()=>i+1<cases.length?open(i+1):queue());
   result.scrollIntoView({block:'center'});
  }
  if(!d.sent)desk.scrollIntoView({block:'start'});
 }
 queue();
}
window.KVWork={ready,init,soc};
})();
