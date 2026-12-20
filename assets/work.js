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
window.KVWork={ready};
})();
