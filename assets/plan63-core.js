/* Fixed January–June 2027 study plan. Read-only projection; no automatic grades. */
(function(root){'use strict';
const DAY=86400000,START=Date.UTC(2027,0,1),END=Date.UTC(2027,5,30),MON=Date.UTC(2027,0,4);
const safe=(fn,fallback=null)=>{try{return fn()??fallback}catch{return fallback}};
const localISO=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const iso=t=>new Date(t).toISOString().slice(0,10);
const names=['Январь','Февраль','Март','Апрель','Май','Июнь'];
const thesisStages=[['Постановка задачи','Уточни цель, границы, критерии результата и список источников; зафиксируй вопросы научному руководителю.'],['Данные и методика','Опиши формат разрешённых учебных данных, ограничения и способ воспроизводимой проверки.'],['Прототип','Реализуй одну небольшую проверяемую часть, сохрани тестовый пример и наблюдение.'],['Эксперименты','Проверь обычные и граничные примеры, запиши ожидаемое, фактическое и ограничения.'],['Текст и оформление','Оформи методику, конкретные результаты, источники и ограничения; сверяй требования кафедры.'],['Репетиция и правки','Проверь связность работы, тезисы доклада, ответы на вопросы и замечания руководителя.']];
const known=v=>['direct','shared'].includes(v);
const block=(kind,title,route,minutes,state='planned',description='',offline=true)=>({kind,title,route,minutes,state,description,offline});
function model(ctx,media,now=Date.now()){
 const m=media||{},p=safe(()=>root.KVPath62Core.model(ctx,m,now));
 const d=new Date(now),today=Number.isFinite(d.getTime())?localISO(d):iso(START),currentDate=today<iso(START)?iso(START):today>iso(END)?iso(END):today;
 const empty={available:false,days:[],months:[],currentDate,todayInRange:today>=iso(START)&&today<=iso(END),today,totals:{days:0,lessons:0,coveredLessons:0,englishDays:0,dstuDays:0,thesisDays:0,minutes:0,pcDays:0},notice:'Это рекомендуемый учебный режим, а не гарантия профессиональной квалификации или поступления.'};
 if(!p?.available||!Array.isArray(p.phases))return empty;
 const stages=p.phases.filter(x=>x.kind!=='extra').flatMap(x=>x.stages),lessons=stages.flatMap(s=>s.lessons.map(l=>({...l,stage:s})));
 // The current published path has 95 topics. Older incompatible copies must
 // never silently truncate a longer path or invent missing topics.
 if(lessons.length!==95||new Set(lessons.map(l=>l.id)).size!==95)return {...empty,reason:'Обнови защищённую учебную копию для полного плана из 95 тем.'};
 const enValid=safe(()=>root.KVWork.basicOK(m.beginner),false)===true,dstuValid=safe(()=>root.KVDstu.valid(m.dstu27),false)===true;
 const campaign=safe(()=>root.KVCampaign61.model(ctx,m,now));
 const enDone=new Set(campaign?.en||[]),extraDone=new Set(campaign?.englishExtra||[]),dstuDone=new Set(campaign?.dstu||[]);
 const campusTitles=new Map();safe(()=>root.KV44.index((category,title,route)=>{if(/^campus\/en-\d+$/.test(route)&&typeof title==='string')campusTitles.set(route,title)}));
 // Once the first 30 A0 lessons are scheduled, reserve 2 of every 5
 // weekday slots for IT vocabulary. Existing lesson IDs and dates stay stable.
 const enBlock=i=>{
  const basic=i<30,slot=Math.max(0,i-30),week=Math.floor(slot/5),offset=slot%5,tech=!basic&&[1,3].includes(offset);
  const index=basic?i:tech?270+week*2+(offset===3?1:0):30+week*3+[0,0,1,1,2][offset];
  const route=basic?'english/day'+index:'campus/en-'+index,title=basic?m.beginner?.lessons?.[index]?.title:campusTitles.get(route),available=basic?enValid:campusTitles.has(route);
  return block('english',title||('Английский · занятие '+(i+1)),available?route:'ready',20,available?(basic?enDone.has(index):extraDone.has(index))?'direct':'remaining':'unknown',basic?'5 мин слова + 10 мин фразы + 5 мин произнести вслух.':tech?'5 мин изучи технические термины; 10 мин собери и переведи пример; 5 мин объясни простыми словами без подсказки.':'Прочитай выражения, составь две фразы и вспомни слова без подсказок.',available)
 };
 const dstuBlock=i=>({...block('dstu',m.dstu27?.lessons?.[i]?.[0]||('ДГТУ · тема '+(i+1)),dstuValid?'dstu/lesson/'+i:'ready',35,dstuValid?dstuDone.has(i)?'direct':'remaining':'unknown','20 мин теория, 10 мин карточки, 5 мин самопроверка. Оставь сложное на повторение; это не гарантия сдачи экзамена.',dstuValid),topicIndex:i});
 // Practical work here is performed by the learner on a real, authorized PC.
 // Do not infer completion from the older simulation, game or lab records.
 const pcTasks={
  'sa-base':[
   ['virtualbox-linux','Проверка учебной среды','На своём ПК открой свойства системы, проверь CPU, RAM и свободное место; если есть заранее подготовленная ВМ, проверь запуск и завершение. Запиши характеристики и доступную учебную среду.'],
   ['infra-backup','Резервная копия учебных файлов','Создай отдельную папку с двумя тестовыми файлами, скопируй её в другой каталог и сравни содержимое. Восстанови копию в третью папку. Не изменяй личные или рабочие данные.'],
   ['linux-terminal','Файлы и пути в консоли','В собственной ВМ создай временный учебный каталог, файл и копию. Найди абсолютный и относительный путь, сравни размеры файлов. После проверки убери только созданные тестовые файлы.']
  ],
  'sa-network':[
   ['linux-network','Адреса и маршрут своего ПК','Посмотри локальные IP, маску, шлюз и таблицу маршрутов на своём ПК (ip addr/ip route или ipconfig/route print). Объясни, какой интерфейс выбран и почему; команды только чтения.'],
   ['wireshark','Реальный захват учебного трафика','В изолированной сети своей ВМ захвати собственный локальный тестовый обмен. Найди адреса и протоколы, сравни с теорией. Если захват недоступен, проверь лишь собственную конфигурацию сети; не перехватывай чужой трафик.']
  ],
  'sa-linux':[
   ['linux-terminal','Консоль Linux: файлы и разрешения','В своей Linux-ВМ создай тестовый каталог, изучи ls, pwd, stat и права файла. Меняй права только у собственного тестового файла и объясни ожидаемый результат.'],
   ['systemd-journal','Процессы и журналы Linux','На своей ВМ посмотри активные службы и процессы (systemctl status, ps), затем учебный журнал через journalctl. Не перезапускай службы и не редактируй системную конфигурацию.'],
   ['openssh-local','Подключение в собственной лаборатории','Если локальный SSH предварительно настроен, подключись к собственной изолированной ВМ, проверь имя пользователя и путь, закрой сеанс. Если нет, изучи настройки существующей ВМ без открытия портов наружу.'],
   ['infra-backup','Проверка диска и резервной копии','На собственной ВМ проверь свободное место и размеры учебных файлов, создай резервную копию лишь тестовой папки и проверь восстановление в отдельную папку.']
  ],
  'sa-windows':[
   ['infra-powershell','Инвентаризация Windows','Открой сведения о системе, диспетчер задач или PowerShell на своём ПК. Проверь процессы, свободное место и сетевые сведения, запиши наблюдения; не останавливай системные службы.'],
   ['event-viewer','Журналы Windows','В Event Viewer на своём ПК открой журнал System и найди обычное информационное событие. Запиши время, источник, ID и смысл, не выгружай личные данные и не очищай журнал.'],
   ['infra-ad','Домен: наблюдение и проверка','Если заранее есть собственная изолированная ВМ с доменом, проверь текущую конфигурацию и учебную учётную запись без изменения политик. Иначе изучи свойства локальной учётной записи ПК и поясни отличие от доменной.'],
   ['infra-powershell','Службы, ресурсы и диагностика','Собери результаты чтения сведений о RAM, процессах и дисках, затем объясни один показатель простыми словами. Не меняй параметры служб.'],
   ['infra-backup','Восстановление тестового файла','Создай временную папку, копию её содержимого и восстанови файл в отдельную папку; проверь совпадение. Не удаляй и не заменяй исходные данные.']
  ],
  'sa-services':[
   ['infra-curl','Проверка локального сервиса','Если заранее настроен собственный localhost-сервис, проверь HTTP-ответ и журнал. Запиши статус и время ответа. Иначе проверь статус локальной службы и объясни отличие доступности от работоспособности.'],
   ['infra-compose','Контейнеры в учебной ВМ','Если Docker уже установлен, проверь статус и журналы только своего учебного контейнера. Найди, где сохраняются данные; без готового стенда повтори работу с обычной локальной службой. Не открывай порты наружу.'],
   ['infra-backup','Резервное копирование и проверка','Возьми небольшую папку с вымышленными учебными файлами и сравни исходник с восстановленной копией. Зафиксируй, что резервная копия действительно читается.']
  ],
  'sa-cases':[
   ['linux-network','Диагностика шаг за шагом','На собственном ПК проверь состояние интерфейса, локальные IP и таблицу маршрутов, затем существующий локальный сервис. Составь отчёт: симптом, наблюдения, что не подтверждено и следующий шаг. Не меняй сеть.'],
   ['systemd-journal','Проверка своей службы','На заранее подготовленной ВМ проверь состояние службы и доступные журналы. Зафиксируй время и признаки работы, не создавая намеренный сбой.']
  ],
  'soc-base':[['ir-logs','Наблюдения без вмешательства','Используй только безобидные учебные записи или собственный нечувствительный журнал. Отдели факт от предположения и опиши один случай: время, источник, наблюдение и ограничение.']],
  'soc-net':[['wireshark','Сетевые события в реальном захвате','В своей изолированной ВМ создай или открой локальный тестовый захват собственного трафика. Найди IP, порт и протокол и объясни их роль. Не захватывай чужие данные; без инструмента проверь IP и маршруты ПК.']],
  'soc-os':[
   ['event-viewer','Проверка события ОС','На своём Windows-ПК изучи обычное событие System: время, Event ID, источник и сообщение. Объясни, что известно и что нельзя утверждать. Не изменяй журналы.'],
   ['systemd-journal','Сопоставление времени журнала','На своей Linux-ВМ прочитай несколько записей журнала, сравни их временные метки и источник с системным временем. Не выводи данные из лаборатории.']
  ],
  'soc-security':[['wazuh','Проверка статуса средств защиты','Если заранее есть свой изолированный учебный Wazuh, проверь состояние агента и один тестовый журнал. Иначе посмотри сведения о состоянии встроенной защиты своего ПК. Не отключай защиту и не генерируй вредоносный трафик.']],
  'soc-triage':[['ir-logs','Разбор обычных событий','Из собственного нечувствительного журнала выбери несколько обычных событий. Запиши время, источник, наблюдение и критерии, по которым потребовалась бы проверка. Не считай необычное событие автоматически инцидентом.']],
  'soc-cases':[['ir-logs','Отчёт на основе наблюдения','Составь учебную сводку из обычных событий собственного стенда; укажи хронологию, подтверждённые факты, гипотезы и ограничения. Не исследуй рабочие устройства и не собирай чужие данные.']],
  'soc-career':[['git-config','Локальный отчёт для портфолио','Сохрани короткий обезличенный Markdown-отчёт о собственном реальном наблюдении: цель, окружение, результат, ограничения. Если Git установлен, сравни изменения локально, ничего не публикуй.']]
 };
 const toolsValid=Array.isArray(m.real60?.tools)&&safe(()=>root.KVLearn60.valid(m.real60),false)===true,toolIds=new Set(toolsValid?m.real60.tools.map(x=>x.id):[]);
 const realRoute=(id,fallback)=>toolIds.has(id)?'real60/'+id:fallback;
 const saturdayHistory=new Map();const weeklyPractice=(s,weekItems,last)=>{const choices=[...new Map([...weekItems].reverse().map(l=>[l.stage.id,l.stage])).values()];const target=choices[0]||s;const turn=saturdayHistory.get(target?.id)||0;saturdayHistory.set(target?.id,turn+1);const list=pcTasks[target?.id]||[['linux-terminal','Практика по теме недели','На своём ПК или в заранее подготовленной ВМ найди два примера изученного понятия в реальных настройках или журнале. Команды только чтения; запиши результат.']];const [tool,title,text]=list[turn%list.length],fallback=last?.available?last.route:'path62';return {title,route:realRoute(tool,fallback),description:text+' Если соответствующий инструмент не установлен, выбери доступную безопасную проверку без установки и без сети.'}};
 const days=[];let next=0,en=0,dstu=0,stage=null,last=null,weekLessons=[];
 for(let t=START;t<=END;t+=DAY){const dt=new Date(t),date=iso(t),month=date.slice(0,7),mi=dt.getUTCMonth(),dow=dt.getUTCDay(),week=t<MON?0:Math.floor((t-MON)/DAY/7)+1;let kind='rest',title='Отдых',blocks=[],actual=null,lessonId=null,stageId=null;
  if(dow===1)weekLessons=[];
  if(week===0){if(dow===5){kind='prep';title='Подготовка к полугодию';blocks.push(block('prep','Проверь офлайн-копию','ready',30,'planned','Заранее сохрани материалы и проверь открытие без сети.'),block('prep','Знакомство с учебным путём','path62',20,'planned','Посмотри этапы; не проходи все уроки за один день.'))}else if(dow===6){kind='pc';title='Подготовь учебный компьютер';blocks.push(block('practice','Подготовка собственного учебного ПК',realRoute('virtualbox-linux','path62'),60,'planned','Проверь свободное место, параметры своего компьютера и доступность заранее подготовленной ВМ. Если ВМ ещё нет, подготовь отдельный каталог для учебных файлов и список инструментов; установка может потребовать сети. Изменения только в разрешённой среде.'),block('recall','Что готово и чего не хватает','path62',15));}}
  else if(dow!==0){
   const newDay=week<=23&&(dow>=1&&dow<=4||dow===5&&[8,15,21].includes(week));
   if(newDay&&next<lessons.length){const l=lessons[next++];last=l;stage=l.stage;stageId=stage.id;lessonId=l.id;actual=l.state;weekLessons.push(l);kind='study';title=l.title;
    blocks.push(block('theory',l.title,l.available?l.route:'ready',week===1?25:35,l.state,l.available?(known(l.state)?'Если знаешь тему, не перечитывай полностью: объясни своими словами, проверь пробелы.':'Прочитай теорию и схему; запиши 3 ключевых понятия.'):'Материал недоступен. Проверь защищённую офлайн-копию.',l.available),block('recall','Закрепление по теме',l.available?l.route:'ready',week===1?15:25,'planned','Вспомни пример из теории, составь короткий конспект и объясни его своими словами. Ответь на вопросы самопроверки без подсказок.',l.available),block('recall','Активное воспроизведение',l.available?l.route:'ready',10,'planned','Закрой теорию. Объясни понятия и проверь ответ.',l.available));
   }else if(dow===6){kind='pc';title=week<=23?'Практика на ПК и контроль недели':'Практическая диагностика и повторение';const v=weeklyPractice(stage,weekLessons,last);stageId=stage?.id||null;blocks.push(block('practice',v.title,v.route,75,'planned',v.description,true),block('catchup','Резерв недели',last?.available?last.route:'path62',20,'planned','Доделай один важный пробел; если всё успел, коротко повтори. Не удваивай нагрузку.'),block('recall','Контроль без подсказок',last?.available?last.route:'path62',10,'planned','Назови шаги и объясни наблюдения; зафиксируй неизвестное.'));
   }else if(week<=23){kind='catchup';title='День резерва и повторения';stageId=stage?.id||null;blocks.push(block('catchup','Закрой один незавершённый шаг',last?.available?last.route:'path62',35,'planned','Вернись к наиболее непонятной теме этой недели. Если всё понятно, повтори без конспекта.'),block('recall','Самопроверка недели','repeat50',15,'planned','Повтори карточки по изученным темам. Сначала отвечай по памяти, затем сверяй с объяснением.'));
   }else{kind='review';title='Повторение и диагностика';const main=stages.filter(s=>s.role==='sa'),soc=stages.filter(s=>s.role==='soc'),list=week===24?main:week===25?soc:stages;const target=list.length?list[(dow-1)%list.length]||stage:stage;stage=target||stage;stageId=target?.id||null;const l=target?.lessons.find(x=>x.available)||last;blocks.push(block('review',target?.title||'Повторение маршрута',l?.route||'path62',35,'planned','Объясни результат этапа без конспекта; выбери только один пробел для исправления.'),block('recall','Закрепление по темам станции',l?.route||'path62',25,'planned','Перечитай только непонятное, объясни ключевые термины и проверь себя по вопросам урока.'),block('recall','Разбор ошибок','repeat50',10));if(dow===5&&[24,25].includes(week)){blocks.splice(0,2,block('review','Итоговое повторение '+(week===24?'Junior SysAdmin':'SOC L1'),'repeat50',45,'planned','Ответь на вопросы по изученным темам, выпиши пробелы и повтори объяснения. Это самостоятельная проверка знаний, не квалификация.'));}if(week===26&&dow===3){blocks[1]=block('recall','Повторение ключевых понятий','repeat50',25,'planned','Вспомни наиболее трудные понятия курса, сравни ответы с объяснениями и запиши темы на дальнейшее повторение.');}}
   if(dow>=1&&dow<=5)blocks.push(enBlock(en++));
   if([1,3,5].includes(dow)&&dstu<75)blocks.push(dstuBlock(dstu++));
   else if([1,3,5].includes(dow)&&dstu>=75)blocks.push(block('dstu','ДГТУ · повторение сложных тем',dstuValid?'dstu':'ready',35,'planned','Уточни актуальные официальные требования и разберись с ошибками.',dstuValid));
   if([2,4,6].includes(dow)){const [name,text]=thesisStages[mi];blocks.push(block('thesis','ВКР · '+name,'thesis',mi>=4?(dow===6?75:60):45,'planned',text+' Согласуй реальные сроки с руководителем.'));}
  }
  if(kind==='pc')for(const b of blocks.filter(b=>b.kind==='practice')){b.requiresPC=true;b.offline=true;b.description+=' ПК рекомендован; офлайн после предварительной подготовки.'}
  const total=blocks.reduce((n,b)=>n+b.minutes,0),minimumBlocks=[];
  if(total){const primary=blocks[0],recall=blocks.find(b=>b.kind==='recall');minimumBlocks.push({...primary,minutes:Math.min(primary.minutes,35),description:'Минимум: один небольшой шаг. '+primary.description});if(recall)minimumBlocks.push({...recall,minutes:10});else if(blocks[1])minimumBlocks.push({...blocks[1],minutes:Math.min(15,blocks[1].minutes)});if(blocks.some(b=>b.kind==='english'))minimumBlocks.push({...blocks.find(b=>b.kind==='english'),minutes:10,description:'3 мин слова, 4 мин одна-две фразы, 3 мин воспроизведение вслух без подсказок.'});}
  const minimum=minimumBlocks.reduce((n,b)=>n+b.minutes,0);
  days.push({date,week,month,kind,title,blocks,total,minimum,minimumBlocks,stageId,lessonId,actual,next:blocks[0]||null});
 }
 if(next!==lessons.length||dstu!==75)return {...empty,reason:'План не удалось согласовать с длительностью курса.'};
 const months=names.map((title,i)=>{const id='2027-'+String(i+1).padStart(2,'0'),rows=days.filter(x=>x.month===id),topics=rows.filter(x=>x.lessonId),ids=[...new Set(topics.map(x=>x.stageId))],labels=ids.map(k=>stages.find(s=>s.id===k)?.title).filter(Boolean);const focus=labels.length?labels.slice(0,3).join(' → ')+(labels.length>3?' и следующие этапы':''):'Повторение и учебная диагностика';const objective=focus+(i===5?'. Затем повторение, самопроверка и ВКР.':'. Параллельно английский, ДГТУ и ВКР.');return {id,title,focus,objective,days:rows.length,total:rows.reduce((n,x)=>n+x.total,0),lessonCount:topics.length,coveredLessons:topics.filter(x=>known(x.actual)).length,dstuTopics:rows.flatMap(x=>x.blocks).filter(b=>b.kind==='dstu'&&Number.isInteger(b.topicIndex)).length,englishDays:rows.filter(x=>x.blocks.some(b=>b.kind==='english')).length,thesisDays:rows.filter(x=>x.blocks.some(b=>b.kind==='thesis')).length,practiceDays:rows.filter(x=>x.kind==='pc').length}});
 const totals={days:days.length,lessons:next,coveredLessons:lessons.filter(l=>known(l.state)).length,englishDays:en,dstuDays:days.filter(d=>d.blocks.some(b=>b.kind==='dstu')).length,dstuTopics:dstu,thesisDays:days.filter(d=>d.blocks.some(b=>b.kind==='thesis')).length,minutes:days.reduce((n,d)=>n+d.total,0),pcDays:days.filter(d=>d.kind==='pc').length};
 return {...empty,available:true,days,months,totals,notice:'План — ориентир, не гарантия работы или поступления. На работе учись только в разрешённое свободное время. 4–10 января — мягкий старт: сокращённые блоки чтения и закрепления; при занятости выбери минимум. Будни — теория и запоминание, суббота — настоящая самостоятельная работа на своём ПК, воскресенье отдых. Пропущенное не накапливай: в резервный день выбери один важный пробел. Уже покрытые темы повторяй коротко; даты не сдвигаются, прогресс меняют только исходные задания.'};
}
const api={model};root.KVPlan63Core=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
