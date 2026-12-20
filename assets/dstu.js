(()=>{
'use strict';
const names=['Информатика и программирование','Веб-технологии','Сети и телекоммуникации','Базы данных','Архитектура ЭВМ'];
const starts=[0,16,29,45,60,75], mod=t=>starts.findIndex(v=>v>t)-1;
const months=['Январь','Февраль','Март','Апрель','Май','Июнь'];
const labels={diag:'Диагностика',exam:'Пробный экзамен',topic:'Тест по теме',retry:'Работа над ошибками'};
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const valid=b=>{
 const text=x=>typeof x==='string'&&x.trim().length;
 const list=(a,n,f)=>Array.isArray(a)&&a.length===n&&a.every(f);
 return list(b?.lessons,75,l=>Array.isArray(l)&&text(l[0])&&text(l[1])&&list(l[2],10,c=>list(c,2,text))&&new Set(l[2].map(c=>c[0])).size===10)
 &&list(b.tasks,250,q=>Array.isArray(q)&&Number.isInteger(q[0])&&q[0]>=0&&q[0]<75&&text(q[1])&&list(q[2],4,text)&&new Set(q[2]).size===4&&text(q[3]))
 &&names.every((_,i)=>b.tasks.filter(q=>mod(q[0])===i).length===50);
};
let course,clock;
function init(media){
 course=media?.dstu27;
 const link=document.createElement('link');link.rel='stylesheet';link.href='assets/dstu.css';document.head.append(link);
}
const stop=()=>clearInterval(clock);
function render(A,S,save){
 stop();
 const base='Магистратура ДГТУ 2027';
 A.innerHTML='<section id="dstu"></section>';
 const root=A.querySelector('#dstu');
 if(!valid(course)){
  root.innerHTML='<div class="card"><h1>'+base+'</h1><p>Курс ещё не загружен. С интернетом перезапусти академию, открой облако и нажми «Обновить офлайн-копию». После этого проверь её в разделе «Без интернета».</p><a href="#ready">Проверить копию →</a></div>';return;
 }
 const {lessons:L,tasks:T}=course;
 const state=S.meta.dstu27??={known:{},read:{},bad:{},stats:{},history:[],days:{},best:{}};
 // Progress can also arrive from an imported backup or another device.
 const safe=v=>v==null||typeof v==='number'||typeof v==='boolean'||
  (typeof v==='string'&&Object.hasOwn(labels,v))||
  (typeof v==='object'&&Object.entries(v).every(([k,x])=>/^[a-z0-9-]+$/i.test(k)&&safe(x)));
 if(!safe(state)){
  root.textContent='Не удалось прочитать прогресс ДГТУ. Восстанови проверенную копию прогресса.';return;
 }
 const d=state, ids=Array.from({length:1000},(_,i)=>i);
 const topic=id=>id<750?Math.floor(id/10):T[id-750][0];
 const cards=t=>ids.slice(t*10,t*10+10);
 const data=id=>{
  if(id>=750)return T[id-750].slice(1);
  const t=topic(id), deck=L[t][2], [word,meaning]=deck[id%10];
  return [meaning,deck.map(c=>c[0]),word+' — '+meaning+'. '+L[t][1]];
 };
 const correct=id=>id<750?id%10:0;
 const known=t=>cards(t).filter(id=>d.known[id]).length;
 const done=t=>!!d.read[t]&&(d.best[t]||0)>=80;
 const pct=(a,b)=>Math.round(100*a/b);
 const fmt=n=>String(n).padStart(2,'0');
 const date=()=>{const v=new Date();return v.getFullYear()+'-'+fmt(v.getMonth()+1)+'-'+fmt(v.getDate())};
 const persist=()=>{d.days[date()]=true;save()};
 const bad=Object.keys(d.bad).map(Number).filter(x=>ids.includes(x));
 const link=(path,s,cls='')=>'<a class="db '+cls+'" href="#dstu'+(path?'/'+path:'')+'">'+esc(s)+'</a>';
 const bar=(n,m)=>'<progress max="'+m+'" value="'+n+'"></progress>';
 const btn=(id,s,cls='')=>'<button class="'+cls+'" data-act="'+id+'">'+esc(s)+'</button>';
 const row=s=>'<div class="drow">'+s+'</div>';
 const card=s=>'<div class="card">'+s+'</div>';
 const action={};
 const on=(key,fn)=>action[key]=fn;
 root.onclick=e=>{const b=e.target.closest('button[data-act]');if(b&&root.contains(b))action[b.dataset.act]?.()};
 const show=html=>{root.innerHTML=html;window.scrollTo(0,0)};
 const go=p=>{const h='#dstu'+(p?'/'+p:'');if(location.hash===h)render(A,S,save);else location.hash=h};
 const [,page,raw]=location.hash.split('/'),t=Number(raw);
 const inTopic=Number.isInteger(t)&&t>=0&&t<75;
 const tabs=[['','Обзор'],['topics','Темы'],['plan','Календарь'],['tests','Экзамены'],['errors','Ошибки · '+bad.length]];
 const head='<div class="eyebrow">09.04.02 · Подготовка к поступлению</div><h1>'+base+'</h1>'+
 '<nav>'+tabs.map(([p,s])=>link(p,s,(page||'')===p?'primary':'')).join('')+'</nav>';
 const count=L.filter((_,i)=>done(i)).length;
 const exams=d.history.filter(h=>h.kind==='exam');
 const streak=d.series??Math.min(5,exams.findIndex(h=>h.score<90)<0?exams.length:exams.findIndex(h=>h.score<90));
 const next=L.findIndex((_,i)=>!done(i));
 const resume=d.run?card(row('<strong>'+labels[d.run.kind]+' · '+Object.keys(d.run.a).length+' из '+d.run.q.length+'</strong>'+link('run','Продолжить','primary')+btn('cancel','Отменить попытку'))):'';
 on('cancel',()=>{if(confirm('Удалить незавершённую попытку? Завершённые результаты сохранятся.')){delete d.run;persist();go('tests')}});
 function start(kind,questions,min=0){
  if(d.run)return go('run');
  if(!questions.length)return;
  d.run={kind,q:questions.map(id=>[id,mix([correct(id),...mix(data(id)[1].map((_,i)=>i).filter(x=>x!==correct(id))).slice(0,3)])]),a:{},pos:0,end:min?Date.now()+min*60000:0};
  persist();go('run');
 }
 function sample(){return mix(names.flatMap((_,m)=>[...mix(ids.filter(id=>id<750&&mod(topic(id))===m)).slice(0,8),...mix(ids.filter(id=>id>=750&&mod(topic(id))===m)).slice(0,2)]))}
 function finish(){
  const r=d.run;if(!r)return;
  const misses=[],per=names.map(()=>[0,0]);
  for(const [id] of r.q){
   const ok=r.a[id]===correct(id),k=topic(id),pair=per[mod(k)];
   pair[1]++;pair[0]+=+ok;
   const stat=d.stats[k]??=[0,0];stat[0]+=+ok;stat[1]++;
   if(ok)delete d.bad[id];else{d.bad[id]=true;misses.push([id,r.a[id]??-1])}
  }
  const score=pct(r.q.length-misses.length,r.q.length);
  if(r.kind==='topic'){const k=topic(r.q[0][0]);d.best[k]=Math.max(d.best[k]||0,score)}
  if(r.kind==='exam')d.series=score>=90?Math.min(streak+1,5):0;
  d.history.unshift({kind:r.kind,score,when:Date.now(),per,n:r.q.length,errors:misses.length});
  d.history.length=Math.min(100,d.history.length);d.last=misses;
  delete d.run;stop();persist();go('result');
 }
 if(d.run?.end&&Date.now()>=d.run.end){finish();return}
 if(page==='run'&&d.run){
  const r=d.run;
  function paint(){
   const [id,order]=r.q[r.pos],k=topic(id),[prompt,opts]=data(id),n=Object.keys(r.a).length;
   show(row(link('tests','← Выйти с сохранением')+'<strong id="dtime"></strong>')+
    card('<div class="eyebrow">'+labels[r.kind]+' · '+(r.pos+1)+' / '+r.q.length+'</div>'+bar(n,r.q.length)+
    '<p class="muted">'+esc(names[mod(k)])+' · Ответов '+n+'</p><h2>'+(id<750?'Выбери соответствие. ':'')+esc(prompt)+'</h2>'+
    '<div class="dopts">'+order.map((v,j)=>btn('pick'+v,'АБВГ'[j]+' · '+opts[v],r.a[id]===v?'picked':'')).join('')+'</div>'+
    row((r.pos?btn('prev','← Назад'):'')+(r.pos<r.q.length-1?btn('next','Далее →','primary'):btn('end','Завершить','primary')))+
    '<details><summary>Все вопросы · осталось '+(r.q.length-n)+'</summary>'+row(r.q.map(([i],j)=>btn('at'+j,j+1,i in r.a?'picked':'')).join(''))+btn('end','Завершить попытку')+'</details>'));
   order.forEach(v=>on('pick'+v,()=>{if(r.end&&Date.now()>=r.end)return finish();r.a[id]=v;persist();paint()}));
   r.q.forEach((_,j)=>on('at'+j,()=>jump(j)));
   if(r.end)tick();
  }
  function jump(j){r.pos=j;save();paint()}
  function tick(){
   if(!root.isConnected||d.run!==r)return stop();
   const left=Math.ceil((r.end-Date.now())/1000);
   if(left<=0)return finish();
   root.querySelector('#dtime').textContent=fmt(Math.floor(left/60))+':'+fmt(left%60);
  }
  on('prev',()=>jump(r.pos-1));on('next',()=>jump(r.pos+1));
  on('end',()=>{const left=r.q.length-Object.keys(r.a).length;if(!left||confirm('Без ответа — '+left+'. Они будут засчитаны как ошибки. Завершить?'))finish()});
  if(r.end)clock=setInterval(tick,500);paint();return;
 }
 if(page==='lesson'&&inTopic){
  const [title,body,deck]=L[t];
  const questions=ids.filter(id=>topic(id)===t);
  show(link('topics/'+mod(t),'← '+names[mod(t)])+card('<div class="eyebrow">Тема '+(t+1)+' / 75</div><h1>'+esc(title)+'</h1><p>'+esc(body)+'</p>'+
   '<dl>'+deck.map(([a,b])=>'<dt>'+esc(a)+'</dt><dd>'+esc(b)+'</dd>').join('')+'</dl>'+
   row(btn('read',d.read[t]?'✓ Прочитано':'Отметить прочитанным')+link('cards/'+t,'Карточки · '+known(t)+'/10')+btn('quiz',d.run?'Продолжить попытку':'Тест · '+questions.length,'primary'))+
   '<p class="muted">Лучший тест по теме — '+(d.best[t]==null?'ещё нет':d.best[t]+'%')+'. Для зачёта отметь чтение и набери от 80%.</p>')+
   row((t?link('lesson/'+(t-1),'← Назад'):'')+(t<74?link('lesson/'+(t+1),'Следующая тема →'):link('tests','К экзамену →'))));
  on('read',()=>{d.read[t]=!d.read[t];persist();render(A,S,save)});
  on('quiz',()=>start('topic',mix(questions)));return;
 }
 if(page==='cards'&&inTopic){
  const deck=cards(t);let i=deck.findIndex(id=>!d.known[id]);if(i<0)i=0;
  function flip(open=false){
   const id=deck[i],[term,desc]=L[t][2][i];
   show(link('lesson/'+t,'← '+L[t][0])+card('<div class="eyebrow">Карточка '+(i+1)+' / 10 · Знаю '+known(t)+'</div>'+bar(known(t),10)+
    '<div class="dface"><h2>'+esc(desc)+'</h2>'+(open?'<h1>'+esc(term)+'</h1>':btn('flip','Показать ответ','primary'))+'</div>'+
    row(open?btn('again','Повторить')+btn('yes','Знаю','primary'):btn('skip','Пропустить →'))));
   function rate(ok){d.known[id]=ok;persist();const j=deck.map((_,n)=>(i+1+n)%10).find(n=>!d.known[deck[n]]);
    if(j==null)return show(card('<h2>Все 10 карточек пройдены</h2>'+link('lesson/'+t,'К тесту по теме','primary')));
    i=j;flip()}
   on('flip',()=>flip(true));on('again',()=>rate(false));on('yes',()=>rate(true));on('skip',()=>{i=(i+1)%10;flip()});
  }flip();return;
 }
const stats=names.map((name,m)=>{
  const a=L.slice(starts[m],starts[m+1]),n=a.filter((_,j)=>done(starts[m]+j)).length;
  return {name,m,n,len:a.length};
 });
 const weak=Object.entries(d.stats).filter(([k,[x,n]])=>L[k]&&x/n<.8).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]);
 function mistakes(entries){
  return entries.map(([id,v])=>{
   const [q,a,why]=data(id);
   return '<details><summary>'+esc(q)+'</summary>'+(v==null?'':'<p>Твой ответ — '+esc(a[v]??'пропуск')+'</p>')+
    '<strong>Верно — '+esc(a[correct(id)])+'</strong><p>'+esc(why)+'</p>'+link('lesson/'+topic(id),'Разобрать тему')+'</details>'
  }).join('');
 }
 const series='<h3>Готовность · '+streak+' / 5</h3>'+bar(streak,5)+'<p class="muted">Пять пробников подряд от 90%. Диагностика, темы и работа над ошибками не меняют серию.</p>';
 if(page==='result'&&d.history[0]){
  const h=d.history[0];
  show(head+card('<div class="eyebrow">'+labels[h.kind]+'</div><h1>'+h.score+'%</h1><p>Верно '+(h.n-h.errors)+' из '+h.n+'</p>'+
   h.per.map(([x,n],j)=>n?'<p>'+names[j]+' · '+x+'/'+n+'</p>'+bar(x,n):'').join('')+series+row(link('errors','Повторить ошибки')+link('tests','Экзамены','primary')))+
   (d.last?.length?card('<h2>Разбор последней попытки</h2>'+mistakes(d.last)):''));
  return;
 }
 if(page==='errors'){
  show(head+resume+card('<h2>Работа над ошибками</h2><p>После верного ответа вопрос исчезнет из списка. Пропуски тоже попадают сюда.</p>'+
   (bad.length?btn('retry','Повторить до '+Math.min(50,bad.length)+' вопросов','primary')+mistakes(bad.map(id=>[id])):'<strong>Ошибок для повтора нет</strong>'))+
   card('<h2>Темы ниже 80%</h2><p>Учитываются все завершённые попытки, включая повторы.</p>'+row(weak.map(([k,[x,n]])=>link('lesson/'+k,L[k][0]+' · '+x+'/'+n)).join(''))));
  on('retry',()=>start('retry',mix(bad).slice(0,50)));return;
 }
 if(page==='tests'){
  show(head+resume+card('<h2>Тренировочные тесты</h2><p>По 10 случайных вопросов из каждого модуля, включая 2 задачи. Один верный вариант. Пропуск считается ошибкой.</p>'+
   (d.run?'':row(btn('diag','Диагностика · 50 без таймера')+'<select aria-label="Время пробного экзамена">'+[30,45,60,90].map(n=>'<option '+(n===60?'selected':'')+' value="'+n+'">'+n+' мин</option>').join('')+'</select>'+btn('exam','Пробник · 50','primary'))+
   '<p class="muted">Таймер идёт и после выхода. При возврате после истечения времени попытка завершится. Лимит выбран для практики.</p>')+series)+
   card('<h2>История</h2>'+(d.history.length?d.history.map(h=>'<details><summary>'+labels[h.kind]+' · '+h.score+'% · '+new Date(h.when).toLocaleString('ru-RU')+'</summary>'+h.per.map(([x,n],j)=>n?'<p>'+names[j]+' · '+x+'/'+n+'</p>':'').join('')+'</details>').join('')+link('result','Последний разбор'):'Здесь появятся результаты.')));
  on('diag',()=>start('diag',sample()));on('exam',()=>start('exam',sample(),Number(root.querySelector('select').value)));return;
 }
 if(page==='topics'){
  show(head+card('<h2>Программа · '+count+' / 75</h2><p>Для зачёта отметь тему прочитанной и сдай её тест на 80% или выше.</p>'+
   stats.map(({m,name,n,len})=>'<details '+(m===(Number.isInteger(t)?t:mod(next<0?0:next))?'open':'')+'><summary>'+name+' · '+n+'/'+len+'</summary>'+
    L.slice(starts[m],starts[m+1]).map(([title],j)=>{
     const k=starts[m]+j;
     return '<a class="dtopic" href="#dstu/lesson/'+k+'"><strong>'+(done(k)?'✓ ':fmt(k+1)+' · ')+esc(title)+'</strong><small>Карточки '+known(k)+'/10 · Тест '+(d.best[k]==null?'—':d.best[k]+'%')+'</small></a>'
    }).join('')+'</details>').join('')));return;
 }
 if(page==='plan'){
  show(head+card('<h2>До июля 2027 · 160 часов</h2><p>Это план занятий. Даты экзамена уточни в ДГТУ. Цветом отмечены дни работы с курсом.</p>')+
   '<div class="dgrid">'+months.map((s,m)=>{
    const dates=Array.from({length:new Date(2027,m+1,0).getDate()},(_,j)=>j+1);
    const weeks=Array.from({length:4},(_,j)=>{
     const a=m===5?0:starts[m]+Math.floor(stats[m].len*j/4),b=m===5?0:starts[m]+Math.floor(stats[m].len*(j+1)/4);
     return link(m===5?['errors','tests','errors','tests'][j]:'lesson/'+a,(7*j+1)+'–'+(j===3?dates.length:7*j+7)+' · '+(m===5?['Ошибки','Пробник','Повторение','Финальный тест'][j]:'Темы '+(a+1)+'–'+b))
    });
    return card('<div class="eyebrow">'+s+' · '+(m<4?25:30)+' ч</div><h3>'+(names[m]||'Повторение и пробники')+'</h3><div class="ddays">'+
     ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(x=>'<small>'+x+'</small>').join('')+'<i></i>'.repeat((new Date(2027,m,1).getDay()+6)%7)+
     dates.map(n=>{const key='2027-'+fmt(m+1)+'-'+fmt(n);return '<span class="'+(d.days[key]?'studied ':'')+(date()===key?'today':'')+'">'+n+'</span>'}).join('')+'</div>'+row(weeks.join('')))
   }).join('')+'</div>');return;
 }
 const diag=d.history.find(h=>h.kind==='diag');
 show(head+resume+card('<div class="eyebrow">Январь — июнь · 2027</div><h2>'+(next<0?'Все темы зачтены':diag?'Дальше · '+esc(L[next][0]):'Узнай, с чего начать')+'</h2>'+
 '<p>'+(diag?'Диагностика · '+diag.score+'%. Слабые темы собраны в разделе «Ошибки».':'Пройди диагностику без таймера. Результат покажет, какие темы стоит повторить.')+'</p>'+
 row((!diag&&!d.run?btn('diag','Начать диагностику','primary'):'')+link(next<0?'tests':'lesson/'+next,next<0?'К пробникам':'К теме '+(next+1),diag?'primary':'')+link('plan','План занятий')))+
 '<div class="dgrid">'+card('<div class="eyebrow">Курс</div><h2>'+count+' / 75 тем</h2>'+bar(count,75)+'<p>Знаю карточек · '+Object.values(d.known).filter(Boolean).length+' / 750</p><p>Банк · 750 вопросов по карточкам и 250 задач</p>')+card(series)+'</div>'+
 card('<h2>Пять модулей</h2>'+stats.map(({name,m,n,len})=>'<a class="dtopic" href="#dstu/topics/'+m+'"><strong>'+fmt(m+1)+' · '+name+'</strong><small>'+n+' / '+len+'</small>'+bar(n,len)+'</a>').join(''))+
 card('<h3>Об экзамене</h3><p>Авторская подготовка по опубликованной программе ДГТУ. Вопросы, таймер и критерий готовности тренировочные. Условия приёма 2027 года нужно сверить отдельно.</p><p>Для первого запуска без сети обнови офлайн-копию в меню облака и проверь её с паролем.</p>'+row(link('ready','Проверить копию')+'<a href="https://donstu.ru/abiturient/master/entrance-programs/" target="_blank" rel="noopener noreferrer">Программы ДГТУ ↗</a>')));
 on('diag',()=>start('diag',sample()));
}
window.KVDstu={render,init,stop,valid};
})();
