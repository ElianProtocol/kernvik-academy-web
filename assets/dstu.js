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
function expanded(b){
 const a=b?.study,l=a?.labs;
 const list=(v,n,p)=>Array.isArray(v)&&v.length===n&&v.every(p),txt=v=>typeof v==='string'&&v.trim().length>0;
 return a?.revision===1&&list(a.notes,75,r=>Array.isArray(r)&&txt(r[0])&&list(r[1],3,e=>list(e,3,txt))&&list(r[2],5,q=>list(q,4,txt)&&q[1]!==q[2]))&&
  list(a.chapters,11,(v,i)=>Array.isArray(v)&&Number.isInteger(v[0])&&Number.isInteger(v[1])&&v[0]===(i?a.chapters[i-1][1]:0)&&v[1]>v[0]&&txt(v[2])&&txt(v[3])&&list(v[4],6,txt))&&a.chapters[10][1]===75&&
  list(l?.hints,7,txt)&&txt(l.schema)&&list(l.grid,5,r=>list(r,3,Number.isFinite))&&list(l.formulas,6,txt)&&list(l.js,6,x=>list(x,2,txt))&&list(l.sql,8,x=>list(x,2,txt))&&list(l.tables,2,x=>Array.isArray(x)&&list(x[0],3,txt)&&Array.isArray(x[1])&&x[1].every(r=>list(r,3,v=>txt(v)||Number.isFinite(v))));
}
// The encrypted bundle may still be from before the book was installed.
function readable(b){
 const ok=x=>typeof x==='string'&&x.trim().length>0;
 return expanded(b)&&Array.isArray(b.textbook)&&b.textbook.length===75&&b.textbook.every((item,i)=>
  item?.title===b.lessons[i][0]&&Number.isInteger(item.words)&&item.words>0&&
  Array.isArray(item.sections)&&item.sections.length>=4&&item.sections.every(s=>
   Array.isArray(s)&&ok(s[0])&&Array.isArray(s[1])&&s[1].length&&s[1].every(p=>ok(p)||(Array.isArray(p)&&p.length===1&&ok(p[0])))))
}
let course,clock,hasBook=false;
function init(media){
 course=media?.dstu27;hasBook=valid(course)&&readable(course);
 const link=document.createElement('link');link.rel='stylesheet';link.href='assets/dstu.css';document.head.append(link);
}
const stop=()=>{clearInterval(clock);KVLabs.stop()};
window.addEventListener('hashchange',()=>{if(!location.hash.startsWith('#dstu'))stop()});
function render(A,S,save){
 stop();
 const base='Магистратура ДГТУ 2027';
 A.innerHTML='<section id="dstu"></section>';
 const root=A.querySelector('#dstu');
 if(!valid(course)){
  root.innerHTML='<div class="card"><h1>'+base+'</h1><p>Курс ещё не загружен. С интернетом перезапусти академию, открой облако и нажми «Обновить офлайн-копию». После этого проверь её в разделе «Без интернета».</p><a href="#ready">Проверить копию →</a></div>';return;
 }
 const {lessons:L,tasks:T}=course;
 // A read-only view must not initialize the live progress model: doing so
 // would make the central optimistic writer see an unsaved change.
 const state=S.meta?.dstu27??{known:{},read:{},bad:{},stats:{},history:[],days:{},best:{}};
 // Progress can also arrive from an imported backup or another device.
 const safe=v=>v==null||typeof v==='number'||typeof v==='boolean'||
  (typeof v==='string'&&Object.hasOwn(labels,v))||
  (typeof v==='object'&&Object.entries(v).every(([k,x])=>/^[a-z0-9-]+$/i.test(k)&&safe(x)));
 if(!safe(state)){
  root.textContent='Не удалось прочитать прогресс ДГТУ. Восстанови проверенную копию прогресса.';return;
 }
 const rich=expanded(course);
 const d=JSON.parse(JSON.stringify(state)), ids=Array.from({length:rich?1375:1000},(_,i)=>i);
 const topic=id=>id<750?Math.floor(id/10):id>=1000?Math.floor((id-1000)/5):T[id-750][0];
 const cards=t=>ids.slice(t*10,t*10+10);
 const data=id=>{
  if(id>=1000){
   const q=course.study?.notes?.[topic(id)]?.[2]?.[id%5];
   if(!q)return ['Нужна новая офлайн-копия',['—','—'],'Обнови материалы.'];
   return [q[0],q.slice(1,3),q[3]];
  }
  if(id>=750){
   const [q,a,why]=T[id-750].slice(1);
   return [q.replace(/OFFSET (\d+) LIMIT 2/,'LIMIT 2 OFFSET $1'),a,why];
  }
  const t=topic(id), deck=L[t][2], [word,meaning]=deck[id%10];
  return [meaning,deck.map(c=>c[0]),word+' — '+meaning+'. '+(rich?course.study.notes[t][0]:L[t][1])];
 };
 const correct=id=>id<750?id%10:0;
 const known=t=>cards(t).filter(id=>d.known[id]).length;
 const done=t=>!!d.read[t]&&(d.best[t]||0)>=80;
 const pct=(a,b)=>Math.round(100*a/b);
 const fmt=n=>String(n).padStart(2,'0');
 const date=()=>{const v=new Date();return v.getFullYear()+'-'+fmt(v.getMonth()+1)+'-'+fmt(v.getDate())};
 let writeFailed=false;
 const persist=(markDay=true)=>{
  if(writeFailed)return false;
  const before=S.meta,hadMeta=Object.hasOwn(S,'meta');
  let nextMeta;
  try{
   if(!root.isConnected||window.KVProgress?.writable?.()!==true||window.KVProgress?.freshFor?.(S)!==true)throw Error('stale');
   if(markDay)d.days[date()]=true;
   // The view works with a detached draft. Publish a cloned record only
   // after the central owner/raw-baseline check; rollback the exact prior
   // live reference if the signed save cannot confirm storage.
   nextMeta={...(before||{}),dstu27:JSON.parse(JSON.stringify(d))};
   S.meta=nextMeta;
   if(save()!==true)throw Error('storage');
   return true
  }catch{
   if(nextMeta&&S.meta===nextMeta){if(hadMeta)S.meta=before;else delete S.meta}
   writeFailed=true;stop();
   root.innerHTML='<section class="card" role="alert"><h2>Сохранение последнего действия не подтверждено</h2><p>Живая модель восстановлена. Перед повтором обнови страницу или проверь сохранённый прогресс: запись могла быть прервана после изменения хранилища.</p><a class="btn" href="#settings">Настройки и резервная копия</a></section>';
   return false
  }
 };
 const bad=Object.keys(d.bad).map(Number).filter(x=>ids.includes(x));
 const link=(path,s,cls='')=>'<a class="db '+cls+'" href="#dstu'+(path?'/'+path:'')+'">'+esc(s)+'</a>';
 const bar=(n,m)=>'<progress max="'+m+'" value="'+n+'"></progress>';
 const btn=(id,s,cls='')=>'<button class="'+cls+'" data-act="'+id+'">'+esc(s)+'</button>';
 const row=s=>'<div class="drow">'+s+'</div>';
 const card=s=>'<div class="card">'+s+'</div>';
 const action={};
 const on=(key,fn)=>action[key]=fn;
 root.onclick=e=>{if(writeFailed)return;const b=e.target.closest('button[data-act]');if(b&&root.contains(b))action[b.dataset.act]?.()};
 const show=html=>{root.innerHTML=html;window.scrollTo(0,0)};
 const go=p=>{const h='#dstu'+(p?'/'+p:'');if(location.hash===h)render(A,S,save);else location.hash=h};
 const [,page,raw]=location.hash.split('/'),t=Number(raw);
 const inTopic=Number.isInteger(t)&&t>=0&&t<75;
 const tabs=[['','Обзор'],['topics','Темы'],['plan','Календарь'],['tests','Экзамены'],['errors','Ошибки · '+bad.length]];
 if(rich)tabs.splice(2,0,['labs','Тренажёры']);
 const intakeURL='https://donstu.ru/abitur/priemnaya-kampaniya-na-2027-2028-uchebnyy-god/magistr/';
 const programURL='https://donstu.ru/abiturient/master/entrance-programs/';
 const officialLink=(url,label)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>';
 const status='<aside class="card dstu-intake-status" role="note"><strong>Предварительная подготовка · проверено 27.12.2026</strong><p>Официальная программа и перечень вступительных испытаний на 2027–28 ещё не опубликованы на странице ДГТУ. Формат, сроки, проходные баллы и полный список тем не подтверждены. Курс — авторская тренировка, а не утверждённые задания вуза. '+officialLink(intakeURL,'Приёмная кампания 2027–28')+'</p></aside>';
 const head='<div class="eyebrow">ИТ-магистратура · предварительная подготовка</div><h1>'+base+'</h1>'+
 '<nav>'+tabs.map(([p,s])=>link(p,s,(page||'')===p?'primary':'')).join('')+'</nav>'+status;
 const count=L.filter((_,i)=>done(i)).length;
 const exams=d.history.filter(h=>h.kind==='exam');
 const streak=d.series??Math.min(5,exams.findIndex(h=>h.score<90)<0?exams.length:exams.findIndex(h=>h.score<90));
 const next=L.findIndex((_,i)=>!done(i));
 const resume=d.run?card(row('<strong>'+labels[d.run.kind]+' · '+Object.keys(d.run.a).length+' из '+d.run.q.length+'</strong>'+link('run','Продолжить','primary')+btn('cancel','Отменить попытку'))):'';
 on('cancel',()=>{if(confirm('Удалить незавершённую попытку? Завершённые результаты сохранятся.')){delete d.run;if(persist())go('tests')}});
 function start(kind,questions,min=0){
  if(d.run)return go('run');
  if(!questions.length)return;
  d.run={kind,q:questions.map(id=>[id,mix([correct(id),...mix(data(id)[1].map((_,i)=>i).filter(x=>x!==correct(id))).slice(0,3)])]),a:{},pos:0,end:min?Date.now()+min*60000:0};
  if(persist())go('run');
 }
 function sample(){return mix(names.flatMap((_,m)=>[...mix(ids.filter(id=>(id<750||id>=1000)&&mod(topic(id))===m)).slice(0,8),...mix(ids.filter(id=>id>=750&&id<1000&&mod(topic(id))===m)).slice(0,2)]))}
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
  d.history.length=Math.min(100,d.history.length);d.last=misses;d.review=r.q.map(([id])=>[id,r.a[id]??-1]);
  delete d.run;stop();if(persist())go('result');
 }
 if(!rich&&d.run?.q?.some(([id])=>id>=1000)){
  show(head+card('<h2>Сохранена попытка из новой версии</h2><p>Обнови офлайн-копию с интернетом, чтобы продолжить без потери ответов.</p>'));return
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
   order.forEach(v=>on('pick'+v,()=>{if(r.end&&Date.now()>=r.end)return finish();r.a[id]=v;if(persist())paint()}));
   r.q.forEach((_,j)=>on('at'+j,()=>jump(j)));
   if(r.end)tick();
  }
  function jump(j){r.pos=j;if(persist(false))paint()}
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
 const book=hasBook?course.textbook:null;
 const lastPage=k=>{
  const num=d.bookmarks?.[k];
  return book&&Number.isInteger(num)&&num>=0&&num<book[k].sections.length?num:0
 };
 const estimate=k=>Math.ceil(book[k].words/130)+' мин';
 const readerPath=(k,j=lastPage(k))=>'read/'+k+'/'+j;
 const bookmark=k=>book&&d.bookmarks?.[k]!=null;
 const chapterVisits=k=>book[k].sections.filter((_,i)=>d.pages?.[k]?.[i]===true).length;
 function intro(k){
  if(!book)return '<div class="dcall">В этой копии пока нет полного учебника. '+link('ready','Проверить офлайн-копию')+'</div>';
  const total=book[k].sections.length,seen=chapterVisits(k),pos=lastPage(k);
  return '<section class="bookintro dbookcompact"><div class="eyebrow">Полная теория · ≈ '+estimate(k)+'</div><h3>'+esc(book[k].sections[pos][0])+'</h3>'+
   '<small>Разделов открыто · '+seen+' из '+total+' · доступно из сохранённой копии</small>'+bar(seen,total)+
   row(link(readerPath(k),bookmark(k)?'Продолжить · '+(pos+1)+' / '+total:'Читать с нуля →','primary')+(pos?link(readerPath(k,0),'С начала'):'')+link('read/'+k+'/all','Весь текст'))+'</section>'
 }
 const bookContinue=book&&Number.isInteger(d.lastBook)&&d.lastBook>=0&&d.lastBook<75&&bookmark(d.lastBook)?
  card('<div class="eyebrow">Последняя закладка · '+fmt(d.lastBook+1)+'</div><h2>'+esc(L[d.lastBook][0])+'</h2>'+row(link(readerPath(d.lastBook),'Продолжить чтение →','primary')+link('lesson/'+d.lastBook,'К практике'))):'';
 if(page==='read'&&inTopic){
  if(!book){
   show(head+card('<h2>'+esc(L[t][0])+'</h2>'+intro(t)+link('lesson/'+t,'Открыть доступный конспект')));return
  }
  const {sections,words,title}=book[t],size=sections.length,fragment=location.hash.split('/')[3],all=fragment==='all';
  const j=Number.isInteger(+fragment)&&+fragment>=0&&+fragment<size?+fragment:lastPage(t);
  const inline=s=>esc(s).replace(/\x60([^\x60\n]+)\x60/g,'<code>$1</code>');
  function mark(i,saveNow=true){
   (d.bookmarks??={})[t]=i;
   d.lastBook=t;
   ((d.pages??={})[t]??={})[i]=true;
   return saveNow?persist():true
  }
  if(!all&&(d.lastBook!==t||!bookmark(t)||j!==lastPage(t))&&!mark(j))return;
  const font=[16,18,20,22].includes(d.readFont)?d.readFont:18;
  const section=i=>'<section class="bookpart" data-section="'+i+'"><div class="eyebrow">'+fmt(i+1)+' / '+fmt(size)+'</div><h2>'+esc(sections[i][0])+'</h2>'+
   sections[i][1].map(p=>Array.isArray(p)?'<pre><code>'+esc(p[0])+'</code></pre>':'<p>'+inline(p)+'</p>').join('')+
   (all?btn('mark'+i,'Поставить закладку здесь'):'')+'</section>';
  const contents='<details id="booktoc"><summary>Оглавление · '+size+'</summary>'+sections.map(([h],i)=>
    '<a class="dtopic" href="#dstu/'+readerPath(t,i)+'" '+(!all&&i===j?'aria-current="page"':'')+'>'+fmt(i+1)+' · '+esc(h)+'</a>').join('')+'</details>';
  const settings='<div class="btools">'+btn('smaller','А−')+btn('larger','А+')+link(all?readerPath(t,j):'read/'+t+'/all',all?'По разделам':'Весь текст')+'</div>';
  const footer=row((!all&&j>0?link(readerPath(t,j-1),'← Назад'):'')+
   (all||j===size-1?btn('complete','Завершить чтение и перейти к практике','primary'):link(readerPath(t,j+1),'Дальше · '+sections[j+1][0]+' →','primary')))+
   (all?'':'<small>Закладка сохраняется при переходе между разделами.</small>');
  show('<div class="reader">'+row(link('lesson/'+t,'← К уроку')+link('topics/'+mod(t),'Все темы'))+
   card('<div class="eyebrow">Тема '+fmt(t+1)+' / 75 · '+words.toLocaleString('ru-RU')+' слов · ≈ '+estimate(t)+'<span class="bookoffline"> · Без сети</span></div><h1>'+esc(title)+'</h1>'+
    '<small>Ориентир для вдумчивого чтения · 130 слов в минуту. Примеры кода и тренировка займут дополнительное время.</small>'+
    settings+contents+(all?'':bar(j+1,size))+
    '<article id="booktext" style="--booksize:'+font+'px">'+(all?sections.map((_,i)=>section(i)).join(''):section(j))+'</article>'+footer)+'</div>');
  const adjust=delta=>{
   const value=Math.max(16,Math.min(22,(d.readFont||font)+delta));
   d.readFont=value;if(persist(false))root.querySelector('#booktext').style.setProperty('--booksize',value+'px')
  };
  on('smaller',()=>adjust(-2));on('larger',()=>adjust(2));
  root.querySelector('[data-act=smaller]').setAttribute('aria-label','Уменьшить шрифт');
  root.querySelector('[data-act=larger]').setAttribute('aria-label','Увеличить шрифт');
  sections.forEach((_,i)=>on('mark'+i,()=>{
   if(!mark(i))return;root.querySelectorAll('.bookpart button').forEach((el,k)=>el.textContent=k===i?'✓ Закладка сохранена':'Поставить закладку здесь');
  }));
  on('complete',()=>{
   d.read[t]=true;
   if(all)sections.forEach((_,i)=>mark(i,false));
   if(d.lastBook===t)delete d.lastBook;
   if(persist())go('lesson/'+t+'/practice')
  });return
 }
 const ext=rich?course.study:null;
 const chapterOf=i=>ext.chapters.find(([a,b])=>i>=a&&i<b);
 // Cross-module references only: titles and learning content come from the authorised bank.
 // Topic numbers remain stable; every topic retains its own practice, reading and assessment.
 const relatedSets=[[10,50],[32,41],[33,34,35,36],[57,59]];
 const relatedTopics=i=>{
  const group=relatedSets.find(items=>items.includes(i));
  if(!group)return '';
  return '<section class="drelated"><h3>Связанные темы</h3><small>Если понятие уже знакомо, перейди к применению в соседней теме. У каждой свои упражнения и зачёт.</small>'+
   row(group.filter(u=>u!==i).map(u=>link('lesson/'+u,fmt(u+1)+' · '+L[u][0])).join(''))+'</section>'
 };
 const guide=i=>{
  const [a,b,name,intro,[story,task,step1,step2,question,answer]]=chapterOf(i);
  return '<details class="dguide"><summary>Общая глава · '+esc(name)+'</summary><p>'+esc(intro)+'</p><div class="dcall"><div class="eyebrow">Задача главы</div><h3>'+esc(story)+'</h3><p>'+esc(task)+'</p><p>'+esc(step1)+'</p><p>'+esc(step2)+'</p><details><summary>'+esc(question)+'</summary><p>'+esc(answer)+'</p></details></div><small>Связанные темы '+(a+1)+'–'+b+'. Открой нужный урок, чтобы увидеть его конспект, примеры и упражнения.</small>'+
   L.slice(a,b).map(([title],j)=>{
    const u=a+j;
    return u===i?'<div class="dtopic dcurrent"><strong>'+fmt(u+1)+' · '+esc(title)+'</strong><small>Текущая тема</small></div>':
     '<a class="dtopic" href="#dstu/lesson/'+u+'"><strong>'+fmt(u+1)+' · '+esc(title)+'</strong><small>Карточки '+known(u)+'/10 · Тест '+(d.best[u]==null?'—':d.best[u]+'%')+'</small></a>'
   }).join('')+'<button data-act="closeguide">Вернуться к уроку ↑</button></details>'
 };
 if(page==='labs'&&rich){
  const k=Number(raw),lab=Number.isInteger(k)&&k>=0&&k<7;
  const visited=d.lab||{};
  if(!lab){
   show(head+card('<div class="eyebrow">Практикум</div><h2>Семь тренажёров</h2><p>Работают на устройстве. После ухода из тренажёра введённые данные сбросятся.</p>')+
    '<div class="dgrid">'+KVLabs.names.map((name,i)=>card('<div class="eyebrow">'+fmt(i+1)+(visited[i]?' · Есть практика':'')+'</div><h2>'+esc(name)+'</h2><p>'+esc(ext.labs.hints[i])+'</p>'+link('labs/'+i,'Открыть →','primary'))).join('')+'</div>');
  }else{
   const back=Number(location.hash.split('/')[3]);
   show(row(link('labs','← Все тренажёры')+(Number.isInteger(back)&&back>=0&&back<75?link('lesson/'+back,'К уроку · '+L[back][0]):link('topics','Темы')))+
    '<div class="card" id="dlab"></div>'+row(KVLabs.names.map((v,j)=>j===k?'':link('labs/'+j,v)).join('')));
   KVLabs.render(root.querySelector('#dlab'),k,ext.labs,visited,()=>{d.lab=visited;return persist()})
  }
  return
 }
 if(page==='lesson'&&inTopic){
  const [title,body,deck]=L[t];
  const questions=ids.filter(id=>(id<750||id>=1000)&&topic(id)===t);
  const related=mix(ids.filter(id=>id>=750&&id<1000&&topic(id)===t));
  questions.push(...related.slice(0,rich?5:related.length));
  let content='',practice='';
  if(rich){
   const [explain,worked,qs]=ext.notes[t],lab=KVLabs.relevant(t);
   const completed=d.solved||{};
   const num=()=>qs.filter((_,i)=>completed[5*t+i]).length;
   const exercise=(q,j)=>{
    let [prompt,right,wrong,why]=q;
    return '<section class="dex" data-ex="'+j+'"><div class="eyebrow">Задача '+(j+1)+'</div><h3>'+esc(prompt)+'</h3>'+
     row(mix([0,1]).map(v=>btn('try'+j+v,v?wrong:right)).join(''))+'<div role="status">'+(completed[5*t+j]?'<small>✓ Уже решено. Можно повторить.</small>':'')+'</div></section>'
   };
   content='<section class="dshort"><div class="eyebrow">Короткий маршрут · понять → применить → проверить</div><h2>Главное в этой теме</h2><p class="dcall">'+esc(body)+'</p><p class="dintro">'+esc(explain)+'</p>'+
    '<h3>Пример применения</h3>'+KVLabs.table(['Условие','Что делаем','Что получаем'],worked.slice(0,1))+
    '<details><summary>Ещё два примера по шагам</summary>'+KVLabs.table(['Условие','Что делаем','Что получаем'],worked.slice(1))+'</details></section>'+
    intro(t)+relatedTopics(t)+
    '<details><summary>Справочник · 10 карточек</summary>'+KVLabs.table(['Понятие','Значение'],deck)+'</details>'+guide(t);
   practice=card('<div class="eyebrow">Самостоятельная работа</div><h2>Решено <span id="dn">'+num()+'</span> из 5</h2><p>Сначала сформулируй ответ, затем выбери вариант. Практика не влияет на оценку за тест.</p>'+
    qs.map(exercise).join('')+'<details><summary>Пять типичных ошибок</summary>'+KVLabs.table(['Задание','Ошибочный ответ','Как проверить'],qs.map(([p,r,w,y])=>[p,w,y]))+'</details>'+
    (lab>=0?row(link('labs/'+lab+'/'+t,'Попробовать · '+KVLabs.names[lab],'primary')):''));
   qs.forEach(([prompt,right,wrong,why],j)=>[0,1].forEach(v=>on('try'+j+v,()=>{
    const el=root.querySelector('[data-ex="'+j+'"]');
    el.querySelectorAll('button').forEach(b=>b.classList.toggle('picked',b.dataset.act==='try'+j+v));
    el.querySelector('[role=status]').innerHTML='<p class="'+(v?'derr':'dok')+'">'+(v?'Пока неверно. ':'Верно. ')+esc(why)+'</p>';
    if(!v){completed[5*t+j]=true;d.solved=completed;if(persist())root.querySelector('#dn').textContent=num()}
   })));
   on('closeguide',()=>{const el=root.querySelector('.dguide');el.open=false;el.scrollIntoView({block:'center'})});
  }else{
   content='<p>'+esc(body)+'</p><p class="dcall">Открыта базовая копия. Для подробных уроков и тренажёров обнови офлайн-копию с интернетом.</p>'+KVLabs.table(['Понятие','Значение'],deck)
  }
  show(row(link('topics/'+mod(t),'← '+names[mod(t)])+(rich?link('labs','Тренажёры'):''))+
   card('<div class="eyebrow">Тема '+(t+1)+' / 75</div><h1>'+esc(title)+'</h1>'+content)+practice+
   card('<h2>Закрепление</h2>'+row(btn('read',d.read[t]?'✓ Прочитано':'Отметить прочитанным')+link('cards/'+t,'Карточки · '+known(t)+'/10')+btn('quiz',d.run?'Продолжить попытку':'Тест · '+questions.length,'primary'))+
   '<p class="muted">Лучший тест по теме — '+(d.best[t]==null?'ещё нет':d.best[t]+'%')+'. Для зачёта отметь чтение и набери от 80%.</p>')+
   row((t?link('lesson/'+(t-1),'← Назад'):'')+(t<74?link('lesson/'+(t+1),'Следующая тема →'):link('tests','К экзамену →'))));
  if(location.hash.split('/')[3]==='practice')requestAnimationFrame(()=>{
    const target=root.querySelector('.dex');if(target)target.closest('.card').scrollIntoView({block:'start'})
  });
  on('read',()=>{d.read[t]=!d.read[t];if(!persist())return;root.querySelector('[data-act=read]').textContent=d.read[t]?'✓ Прочитано':'Отметить прочитанным'});
  on('quiz',()=>start('topic',mix(questions)));return;
 }
 if(page==='cards'&&inTopic){
  const deck=cards(t);let i=deck.findIndex(id=>!d.known[id]);if(i<0)i=0;
  function flip(open=false){
   const id=deck[i],[term,desc]=L[t][2][i];
   show(link('lesson/'+t,'← '+L[t][0])+card('<div class="eyebrow">Карточка '+(i+1)+' / 10 · Знаю '+known(t)+'</div>'+bar(known(t),10)+
    '<div class="dface"><h2>'+esc(desc)+'</h2>'+(open?'<h1>'+esc(term)+'</h1>':btn('flip','Показать ответ','primary'))+'</div>'+
    row(open?btn('again','Повторить')+btn('yes','Знаю','primary'):btn('skip','Пропустить →'))));
   function rate(ok){d.known[id]=ok;if(!persist())return;const j=deck.map((_,n)=>(i+1+n)%10).find(n=>!d.known[deck[n]]);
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
   return '<details><summary>'+(v==null?'':v===correct(id)?'✓ ':'✕ ')+esc(q)+'</summary>'+(v==null?'':'<p>Твой ответ — '+esc(a[v]??'пропуск')+'</p>')+
    '<strong>Верно — '+esc(a[correct(id)])+'</strong><p>'+esc(why)+'</p>'+link('lesson/'+topic(id),'Разобрать тему')+'</details>'
  }).join('');
 }
 const series='<h3>Готовность · '+streak+' / 5</h3>'+bar(streak,5)+'<p class="muted">Пять пробников подряд от 90%. Диагностика, темы и работа над ошибками не меняют серию.</p>';
 if(page==='result'&&d.history[0]){
  const h=d.history[0];
  show(head+card('<div class="eyebrow">'+labels[h.kind]+'</div><h1>'+h.score+'%</h1><p>Верно '+(h.n-h.errors)+' из '+h.n+'</p>'+
   h.per.map(([x,n],j)=>n?'<p>'+names[j]+' · '+x+'/'+n+'</p>'+bar(x,n):'').join('')+series+row(link('errors','Повторить ошибки')+link('tests','Экзамены','primary')))+
   (d.last?.length?card('<h2>Разбор ошибок</h2>'+mistakes(d.last)):'')+
   (d.review?.length?card('<details id="dreview"><summary>Все ответы с объяснениями · '+d.review.length+'</summary>'+mistakes(d.review)+'</details>'):''));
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
     return '<a class="dtopic" href="#dstu/lesson/'+k+'"><strong>'+(done(k)?'✓ ':fmt(k+1)+' · ')+esc(title)+'</strong><small>'+(book?'Теория ≈ '+estimate(k)+(bookmark(k)?' · Закладка '+(lastPage(k)+1)+'/'+book[k].sections.length:'')+' · ':'')+'Карточки '+known(k)+'/10 · Тест '+(d.best[k]==null?'—':d.best[k]+'%')+'</small></a>'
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
 show(head+resume+bookContinue+(book?'':rich?card('<p>В этой копии нет полного учебника. Обнови офлайн-копию через облако при подключении к сети.</p>'):card('<p>Доступна базовая версия. Для тренажёров и новых заданий обнови офлайн-копию.</p>'))+card('<div class="eyebrow">Январь — июнь · 2027</div><h2>'+(next<0?'Все темы зачтены':diag?'Дальше · '+esc(L[next][0]):'Узнай, с чего начать')+'</h2>'+
 '<p>'+(diag?'Диагностика · '+diag.score+'%. Слабые темы собраны в разделе «Ошибки».':'Пройди диагностику без таймера. Результат покажет, какие темы стоит повторить.')+'</p>'+
 row((!diag&&!d.run?btn('diag','Начать диагностику','primary'):'')+link(next<0?'tests':'lesson/'+next,next<0?'К пробникам':'К теме '+(next+1),diag?'primary':'')+link('plan','План занятий')))+
 '<div class="dgrid">'+card('<div class="eyebrow">Курс</div><h2>'+count+' / 75 тем</h2>'+bar(count,75)+'<p>'+(book?'Теория с нуля · 75 уроков</p><p>':'')+'Знаю карточек · '+Object.values(d.known).filter(Boolean).length+' / 750</p><p>Банк · 750 карточек, 250 расчётных задач'+(rich?' и 375 вопросов по ситуациям. Практика · '+Object.keys(d.solved||{}).length+' / 375':'')+'</p>')+card(series)+'</div>'+
 card('<h2>Пять модулей</h2>'+stats.map(({name,m,n,len})=>'<a class="dtopic" href="#dstu/topics/'+m+'"><strong>'+fmt(m+1)+' · '+name+'</strong><small>'+n+' / '+len+'</small>'+bar(n,len)+'</a>').join(''))+
 card('<h3>Что подтверждено и чего пока не хватает</h3><p>Этот курс из 75 тем составлен как предварительная IT-подготовка. Не считай его полной программой 09.04.01 или 09.04.02 на 2027 год. Документ ДГТУ прошлых лет служит только ориентиром; счёт тренировок не является проходным баллом конкурса.</p><h4>Дополнительные темы по опубликованному ранее ориентиру 09.04.01</h4><ul><li>Операционные системы: планирование, память, синхронизация, взаимные блокировки, файловые системы.</li><li>Информатика: энтропия, сигналы, модуляция и представление чисел.</li><li>Архитектура: регистры, стек, команды и системные шины.</li><li>ООП C/C++: классы, конструкторы, деструкторы и копирование.</li><li>Базы данных и сети: функциональные зависимости, нормальные формы, физическая среда, коммутация и маршрутизация.</li></ul><p>Порядок приёма и перечень дисциплин сверяй после публикации текущих документов. Скачивать заново видео или удалять прежний прогресс не требуется.</p>'+row(link('ready','Проверить копию')+officialLink(programURL,'Программы ДГТУ прошлых лет')+officialLink(intakeURL,'ДГТУ 2027–28'))));
 on('diag',()=>start('diag',sample()));
}
window.KVDstu={render,init,stop,valid,expanded,readable};
})();
