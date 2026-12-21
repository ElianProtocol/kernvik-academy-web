(()=>{
'use strict';
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const table=(heads,rows)=>'<div class="dsheet"><table><thead><tr>'+heads.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const opt=(a,k=0)=>a.map((v,i)=>'<option value="'+i+'" '+(i===k?'selected':'')+'>'+esc(v)+'</option>').join('');
const btn=(k,s,p=false)=>'<button data-lab="'+k+'" class="'+(p?'primary':'')+'">'+esc(s)+'</button>';
const input=(id,s,v='',size=24)=>'<label>'+s+'<input autocomplete="off" spellcheck="false" id="'+id+'" maxlength="'+size+'" value="'+esc(v)+'"></label>';
const pick=(id,s,a,k)=>'<label>'+s+'<select id="'+id+'">'+opt(a,k)+'</select></label>';
const row=s=>'<div class="drow">'+s+'</div>';
const names=['Системы счисления','Таблицы истинности','Подсети IPv4','JavaScript','SQL · SQLite','Формулы Excel','Архитектура ЭВМ'];
const relevant=t=>t<=5?0:t===9?5:t===14||t===15?1:t>=21&&t<=28||t===11?3:t>=29&&t<=44?2:t>=45&&t<60?4:t===6||t===7||t>=60&&t<=66?6:-1;
let dispose=()=>{};
function render(host,k,config,store,save){
 dispose();
 const $=s=>host.querySelector(s),val=id=>$('#'+id).value.trim(),n=id=>Number(val(id));
 const actions={};let finish=()=>{};
 dispose=()=>{finish();host.onclick=null;host.onchange=null};
 function setup(fields,buttons){
  host.innerHTML='<div class="eyebrow">Практикум · 0'+(k+1)+'</div><h2>'+names[k]+'</h2><p>'+esc(config.hints[k])+'</p>'+fields+row(buttons)+'<div class="dout" aria-live="polite"></div>';
 }
 function output(html,ok=false){
  if(!host.isConnected)return;
  $('.dout').innerHTML=html;
  if(ok&&!store[k]){store[k]=true;save()}
 }
 const report=e=>output('<p class="derr">'+esc(e.message||e)+'</p>');
 const assert=(test,msg)=>{if(!test)throw Error(msg)};
 host.onclick=e=>{const b=e.target.closest('button[data-lab]');if(!b)return;try{actions[b.dataset.lab]?.()}catch(err){report(err)}};
 const random=m=>Math.floor(Math.random()*m);
 if(k===0){
  const bases=[2,8,10,16];
  setup(row(input('val','Число','10110',64)+pick('from','Из системы',bases,0)+pick('to','В систему',bases,2))+input('guess','Твой ответ · можно оставить пустым','',70),btn('do','Проверить и разобрать',true)+btn('new','Новый пример'));
  actions.new=()=>{const f=random(4);$('#from').value=f;$('#to').value=(f+1+random(3))%4;$('#val').value=(1+random(511)).toString(bases[f]).toUpperCase();$('#guess').value='';output('')};
  actions.do=()=>{
   let s=val('val').toUpperCase(),a=bases[n('from')],b=bases[n('to')];
   assert(s&&[...s].every(x=>parseInt(x,16)<a),'Проверь цифры исходного целого числа для основания '+a);
   let v=0n;const r=[],z=[];
   for(const c of s){const prev=v;v=v*BigInt(a)+BigInt(parseInt(c,16));r.push([c,prev+' × '+a+' + '+parseInt(c,16),v])}
   const right=v.toString(b).toUpperCase();
   do{z.push([v,v/BigInt(b),(v%BigInt(b)).toString(b).toUpperCase()]);v/=BigInt(b)}while(v);
   const ans=val('guess').toUpperCase().replace(/^0+(?=.)/,'');
   output('<h3>'+(ans?ans===right?'Верно · ':'Проверь разряды · ':'')+right+'</h3><p>Читаем цифры слева направо, накапливая значение.</p>'+table(['Цифра','Действие','Итог'],r)+'<p>Делим на '+b+'. Читаем остатки снизу вверх.</p>'+table(['Число','Частное','Остаток'],z),ans===right)
  }
 }else if(k===1){
  const ops=['И','ИЛИ','XOR','→','↔'],calc=(i,a,b)=>+[a&&b,a||b,a!==b,!a||b,a===b][i];
  setup(row(pick('a','Первый вход',['A','¬A'])+pick('op','Операция',ops)+pick('b','Второй вход',['B','¬B'])+pick('c','Далее',['Без C',...ops.map(o=>o+' C')]))+'<div id="truth"></div>',btn('check','Проверить',true)+btn('show','Показать ход решения'));
  function truth(){
   let third=n('c'),f='('+$('#a').selectedOptions[0].text+' '+ops[n('op')]+' '+$('#b').selectedOptions[0].text+')',expr=f+(third?' '+ops[third-1]+' C':'');
   let rows=Array.from({length:third?8:4},(_,i)=>{
    let v=[...i.toString(2).padStart(third?3:2,'0')].map(Number),[a,b,c]=v,x=a^n('a'),y=b^n('b'),m=calc(n('op'),x,y);
    return {v,x,y,m,r:third?calc(third-1,m,c):m}
   });
   $('#truth').innerHTML='<h3>'+expr+'</h3><div class="dtruth">'+rows.map(({v},i)=>'<label>'+v.join(' · ')+' → <select aria-label="Строка '+v.join('')+'"><option>?</option><option>0</option><option>1</option></select></label>').join('')+'</div>';
   output('');
   actions.check=()=>{let good=0;host.querySelectorAll('#truth select').forEach((el,i)=>{const ok=el.value===String(rows[i].r);good+=+ok;el.parentElement.className=ok?'dok':'derr'});output('<h3>Верно '+good+' из '+rows.length+'</h3>',good===rows.length)};
   actions.show=()=>output(table(['Вход','Слева','Справа',f,'Итог'],rows.map(o=>[o.v.join(''),o.x,o.y,o.m,o.r]))+'<h3>Вектор · '+rows.map(o=>o.r).join('')+'</h3>')
  }
  host.onchange=e=>{if(!e.target.closest('#truth'))truth()};truth()
 }else if(k===2){
  setup(row(input('cidr','Адрес и префикс','192.168.1.130/26')+input('net','Твой адрес сети')+input('last','Твой broadcast')),btn('do','Рассчитать',true)+btn('new','Новая подсеть'));
  actions.new=()=>{$('#cidr').value='10.1.'+random(256)+'.'+random(256)+'/'+(16+random(15));$('#net').value=$('#last').value='';output('')};
  actions.do=()=>{
   const p=val('cidr').split('/'),a=p[0].split('.'),l=Number(p[1]);
   assert(p.length===2&&a.length===4&&a.every(x=>/^(0|[1-9]\d{0,2})$/.test(x)&&+x<=255)&&/^([0-9]|[12]\d|3[0-2])$/.test(p[1]),'Нужен IPv4 с префиксом от /0 до /32, например 10.1.2.3/24');
   const ip=a.reduce((s,x)=>s*256+Number(x),0),size=2**(32-l),net=Math.floor(ip/size)*size,end=net+size-1,mask=2**32-size;
   const addr=v=>[24,16,8,0].map(i=>v>>>i&255).join('.'),bits=v=>v.toString(2).padStart(32,'0').match(/.{8}/g).join(' ');
   const ok=val('net')===addr(net)&&(l>30||val('last')===addr(end));
   output('<h3>'+(val('net')||val('last')?ok?'Верно · ':'Сверь ответ · ':'')+addr(net)+'/'+l+'</h3><p>Осталось '+(32-l)+' бит. Размер блока 2<sup>'+(32-l)+'</sup> = '+size+'.</p>'+table(['Поле','Значение'],[['Маска',addr(mask)],['Адрес блока',addr(net)],['Broadcast',l>30?'Нет':addr(end)],['Узлов',l>30?size:size-2],['Диапазон',l===32?addr(ip):addr(net+(l<=30?1:0))+' — '+addr(end-(l<=30?1:0))]])+'<p>'+(l===31?'Линия точка-точка по RFC 3021. Доступны оба конца.':l===32?'Маршрут одного узла.':'Обнуляем биты узла для сети и заполняем единицами для broadcast. Расчёт без специальных резервов.')+'</p>'+table(['AND','Биты'],[['IP',bits(ip)],['Маска',bits(mask)],['Сеть',bits(net)]]),ok)
  }
 }else if(k===3||k===4){
  const js=k===3,list=config[ js?'js':'sql' ];
  setup(pick('demo','Пример',list.map(x=>x[0]))+(!js?'<details><summary>Исходные таблицы</summary>'+config.tables.map(([h,r])=>table(h,r)).join('')+'</details>':'')+'<label>Редактор<textarea id="code" rows="8" maxlength="12000" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea></label><small>'+(js?'Для вывода используй console.log или return. Лимит 2 с. DOM и сеть недоступны.':'Каждый запуск создаёт чистую базу в памяти. До 12 результатов по 80 строк. Команды разделяй точкой с запятой.')+'</small>',btn('run','Выполнить',true)+btn('reset','Вернуть пример'));
  actions.reset=()=>{finish();$('#code').value=list[n('demo')][1];output('')};
  $('#demo').onchange=actions.reset;actions.reset();
  actions.run=async()=>{
   finish();const src=val('code');assert(src,'Введи код');output('<p>Выполняется…</p>');
   let frame,worker,timer,aborted=false;
   finish=()=>{aborted=true;clearTimeout(timer);worker?.terminate();window.removeEventListener('message',receive);frame?.remove()};
   function receive(e){
    if(e.source!==frame.contentWindow||e.origin!=='null'||typeof e.data!=='string')return;
    finish();output('<pre>'+esc(e.data||'Нет вывода. Добавь console.log(значение).')+'</pre>',true)
   }
   timer=setTimeout(()=>{finish();report('Выполнение остановлено. Проверь код и офлайн-копию.')},6000);
   if(js){
    frame=document.createElement('iframe');frame.hidden=true;frame.setAttribute('sandbox','allow-scripts');try{
     const response=await fetch('assets/dstu-frame.html');
     if(!response.ok)throw Error('Нет файла для запуска JavaScript');
     const runner=await response.text();
     if(aborted)return;
     frame.srcdoc=runner;
    }catch(error){if(!aborted){finish();report(error)}return}
    frame.onload=()=>frame.contentWindow?.postMessage(src,'*');window.addEventListener('message',receive);host.append(frame)
   }else{
    worker=new Worker('assets/dstu-sql.js');
    worker.onmessage=({data})=>{
     finish();if(data.error)return report(data.error);
     output(data.rows.map(r=>r.columns?table(r.columns,r.values)+'<small>Строк в выводе · '+r.values.length+'</small>':'<p>Команда выполнена.'+(r.changes==null?'':' Изменено строк · '+r.changes)+'</p>').join('')+(data.omitted?'<p>Показана часть результата.</p>':''),true)
    };
    worker.onerror=()=>{finish();report('Не удалось запустить SQLite. Проверь обновление офлайн-копии.')};
    worker.postMessage({start:config.schema,query:src})
   }
  }
 }else if(k===5){
  const grid=config.grid;
  setup('<div class="dsheet"><table><thead><tr><th></th><th>A</th><th>B</th><th>C</th></tr></thead><tbody>'+grid.map((r,i)=>'<tr><th>'+(i+1)+'</th>'+r.map((v,j)=>'<td><input aria-label="'+('ABC'[j])+(i+1)+'" maxlength="10" inputmode="decimal" value="'+esc(v)+'"></td>').join('')+'</tr>').join('')+'</tbody></table></div>'+pick('demo','Формулы',config.formulas)+input('formula','Формула',config.formulas[0],250)+'<small>СУММ, СРЗНАЧ, СЧЁТ, СЧЁТЕСЛИ, МИН, МАКС, ЕСЛИ. Разделитель аргументов «;». Числовые ячейки A1:C5.</small>',btn('do','Вычислить',true));
  $('#demo').onchange=()=>{$('#formula').value=config.formulas[n('demo')];output('')};
  actions.do=()=>{
   const cells=Array.from(host.querySelectorAll('tbody tr'),tr=>Array.from(tr.querySelectorAll('input'),el=>{
    const v=el.value.trim().replace(',','.');assert(v&&Number.isFinite(+v),'В ячейке '+el.getAttribute('aria-label')+' нужно число');return +v
   }));
   const x=KVFormula(val('formula'),cells);
   output('<h3>Результат · '+esc(typeof x==='boolean'?x?'ИСТИНА':'ЛОЖЬ':x)+'</h3>',true)
  }
 }else{
  setup(row(input('v1','Ячейка 10','7',4)+input('v2','Ячейка 11','5',4))+pick('oper','Вторая команда',['ADD','SUB'])+'<div id="cpu"></div>',btn('step','Следующий шаг',true)+btn('reset','Сначала'));
  let i,acc,ir,pc,mem,log,op;
  const paint=()=>{
   const commands=['LOAD 10',op+' 11','STORE 12','HALT'];
   $('#cpu').innerHTML='<div class="dgrid">'+table(['Адрес','Команда'],commands.map((c,j)=>[(pc===j?'→ ':'')+j,c]))+table(['Регистр / память','Значение'],[['PC',pc],['IR',ir],['ACC',acc],...mem.map((v,j)=>['M['+(10+j)+']',v])])+'</div><p>' +esc(log[0]?.[1]||'PC указывает на команду 0. Сделай первый шаг.')+'</p>';
   $('[data-lab=step]').disabled=i>=12;
   output(log.length?table(['Шаг','Действие','ACC'],log):'',i===12)
  };
  actions.reset=()=>{i=pc=acc=0;ir='—';mem=[n('v1'),n('v2'),'—'];op=n('oper')?'SUB':'ADD';log=[];paint()};
  host.onchange=actions.reset;
  actions.step=()=>{
   assert(['v1','v2'].every(k=>/^-?\d{1,4}$/.test(val(k))),'Введи целые числа');
   if(i>=12)return;
   let stage=i%3,j=Math.floor(i/3),msg;
   if(!stage){ir=['LOAD 10',op+' 11','STORE 12','HALT'][pc++];msg='Выборка '+ir+'. PC увеличивается.'}
   else if(stage===1)msg='Декодирование · '+[ 'прочитать M[10]',op==='SUB'?'вычесть M[11]':'прибавить M[11]','записать ACC в M[12]','остановиться'][j];
   else{
    if(j===0)acc=mem[0];if(j===1)acc+=mem[1]*(op==='SUB'?-1:1);if(j===2)mem[2]=acc;
    msg=['ACC ← M[10]','АЛУ · ACC ← ACC '+(op==='SUB'?'−':'+')+' M[11]','M[12] ← ACC','Программа завершена. Итог в ячейке 12.'][j]
   }
   log.unshift([++i,msg,acc]);paint();$('#cpu p').textContent=msg
  };
  actions.reset()
 }
}
window.KVLabs={render,names,relevant,table,stop:()=>dispose()};
})();
