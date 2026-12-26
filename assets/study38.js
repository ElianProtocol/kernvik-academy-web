'use strict';
window.KV38=(()=>{
let media,cleanup=()=>{},cardsCache;
const groups=[
 ['Компьютер','▦',[0,36,37,38,39,1,20,21,2,89]],
 ['Операционные системы','◫',[40,12,65,66,67,68,69,70,73,52]],
 ['Компьютерные сети','◎',[4,41,43,5,42,6,44,45,46,47,48,7,49,50,51]],
 ['Командная строка','›_',[8,53,54,55,9,10,13,25,24,108]],
 ['Серверная инфраструктура','▤',[76,14,78,79,82,15,17,18,19,27]],
 ['Основы ИБ','◇',[112,28,57,29,113,114,115,117,30,31]],
 ['Поиск неисправностей','⌕',[3,23,59,64,71,72,119,120,121,34]]
];
const syllabus=groups.flatMap(x=>x[2]);
const fields=['Windows','Linux','Сети','Active Directory','Серверы','Docker','Мониторинг','ИБ'];
const source=[12,10,50,14,17,27,23,30];
const faults=`Вместо рабочего стола чистый профиль|Путь профиля|C:/Users/TEMP, событие 1511|Временный профиль|Проверить доступ к исходному профилю и резервную копию
Не печатает отдел|Состояние службы|Spooler stopped на сервере|Остановлена служба печати|После проверки журнала запустить Spooler и отправить тест
Не открывается рабочая папка|Эффективные разрешения|У группы нет Read|Нет прав чтения|Согласовать доступ через группу
Обновление зависает|Свободное место|C: свободно 80 МБ|Недостаток места|Освободить место штатной очисткой
После входа долго занят диск|Диспетчер задач|Диск 100%, архиватор в автозагрузке|Фоновая архивация|Перенести задание на другое время
Нет звука в наушниках|Устройство вывода|Выбран HDMI-монитор|Неверный аудиовыход|Выбрать гарнитуру и проверить звук
Камера недоступна на встрече|Разрешения приложения|Доступ к камере запрещён|Ограничение приватности|С согласия пользователя разрешить нужное приложение
Внешний том не виден в проводнике|Управление дисками|Том исправен, буква отсутствует|Нет точки доступа к тому|Назначить свободную букву без форматирования
Каждую ночь пропадает удалённый доступ|События питания|Переход в сон в 22:00|Расписание сна|Согласовать рабочий режим питания
Не работает сетевой адаптер после установки ОС|Диспетчер устройств|Ethernet Controller, код 28|Отсутствует драйвер|Установить подписанный драйвер производителя
Не запускается программа|Журнал Application|Отсутствует требуемая версия .NET|Нет среды выполнения|Проверить требования и установить штатный пакет
Часы отстают после выключения ПК|Показания UEFI|Дата сбрасывается до старта ОС|Сбой часов RTC|Передать на проверку батареи платы
Не запускается ночной отчёт|Планировщик|Задача Disabled|Задание отключено|Проверить владельца и согласовать включение
Не виден второй экран|Настройки проекции|Только экран компьютера|Режим одного дисплея|Выбрать расширение рабочего стола
Удалённый принтер печатает не туда|Свойства очереди|Порт указывает на старый IP|Ошибочная привязка порта|Сверить адрес с инвентаризацией
Сервис не поднялся после перезагрузки|systemctl is-enabled|disabled, ручной старт успешен|Нет автозапуска|Согласовать включение автозапуска
Не создаются мелкие файлы|df -i|Inodes 100%, место есть|Закончились inode|Найти источник множества файлов и настроить ротацию
Закончился диск после удаления журнала|lsof +L1|Процесс держит удалённый лог 8 ГБ|Открытый дескриптор|Согласовать переоткрытие журнала службой
Скрипт не выполняется|ls -l|Права -rw-r-----|Отсутствует бит исполнения|Проверить владельца и назначить минимальные права
Скрипт не находит интерпретатор|Первая строка файла|/bin/bash^M|Окончания строк CRLF|Сохранить копию с переводами строк LF
Недоступен том после замены диска|Сверка blkid и fstab|UUID различаются|Старая ссылка на раздел|Сверить новый UUID и проверить конфигурацию
Процесс внезапно завершился|Журнал ядра|OOM killed worker|Дефицит памяти|Исследовать лимиты и потребление
Сайт возвращает 502|Логи прокси|Connection refused на порту приложения, процесс остановлен|Недоступен backend|Устранить сбой приложения и проверить ответ
Cron не видит программу|Окружение задания|Команда есть в /opt/bin, каталога нет в PATH|Отличается PATH|Указать абсолютный путь
Нельзя записать данные|findmnt|Раздел смонтирован ro после ошибки I/O|Том только для чтения|Остановить запись и проверить накопитель
Служба сразу падает|journalctl -u|Address already in use|Конфликт портов|Сверить владельца порта и назначение сервисов
Пакеты не обновляются|Журнал менеджера пакетов|Lock удерживается активным обновлением|Параллельная транзакция|Дождаться завершения и проверить состояние
Нагрузка при отсутствии клиентов|ps и top|Один worker постоянно занимает ядро|Зависший рабочий процесс|Собрать диагностику и согласовать перезапуск
Логи перестали архивироваться|Проверка logrotate|Ошибка разбора строки 7|Неверная конфигурация ротации|Сравнить с рабочей версией
SSH отвергает ключ владельца|Журнал sshd|Bad ownership on authorized_keys|Ошибочный владелец файла|Восстановить владельца и минимальные права
ПК получил 169.254.x.x|Аренды DHCP|Свободных адресов 0|Исчерпан пул|Проверить аренды и ёмкость сети
Доступны только соседи|Таблица маршрутов|Нет маршрута 0.0.0.0/0|Нет шлюза по умолчанию|Проверить опцию шлюза DHCP
По IP сайт работает|Ответ резолвера|NXDOMAIN для существующего имени|Отсутствует запись DNS|Сверить имя и зону
Сеть периодически исчезает у двух ПК|ARP-журнал|Один адрес публикуют два устройства|Конфликт IP|Развести адреса и резервы
После переезда ПК попал в гостевую сеть|Профиль порта|PVID 50 вместо 10|Неверный VLAN|Проверить назначение розетки
Часть VLAN пропала между этажами|Список trunk|VLAN 30 отсутствует среди разрешённых|Нет VLAN на транке|Согласовать список на обоих концах
Маленькие пакеты проходят, большие теряются|Диагностика пути|Размер больше MTU туннеля не проходит|Несогласованный MTU|Сверить параметры туннеля
Один линк медленный|Счётчики интерфейса|Рост CRC, тест кабеля не пройден|Повреждён кабель|Заменить патч-корд и сверить счётчики
Интернет недоступен только внутри офиса|Пограничный шлюз|Пакеты выходят с частными адресами без трансляции|Нет требуемого NAT|Сверить правило с согласованным шаблоном
Удалённый филиал недоступен|Статус туннеля|VPN down после истечения сертификата|Истёк сертификат VPN|Планово обновить доверенный сертификат
Старый адрес сайта у части клиентов|Сравнение DNS|Авторитетный ответ новый, у кэша TTL 240|Остаток TTL|Дождаться истечения кэша и повторить запрос
Нет связи с одной подсетью|Маска клиента|Указана /16 вместо /24, ARP для удалённого узла|Ошибочный префикс|Сверить маску с планом
Пользователи теряют Wi-Fi в переговорной|Радиообзор|Уровень сигнала падает за перегородкой|Недостаточное покрытие|Измерить покрытие и скорректировать размещение точки
У целого этажа нет линка|Состояние питания|ИБП отключил коммутатор|Потеря питания узла|Передать инженеру электропитания
После подключения второго кабеля сеть перегружена|Журналы коммутатора|MAC flapping и широковещательный шторм|Петля второго уровня|Эскалировать и изолировать ошибочную связь по регламенту
ПК не находит домен|DNS клиента|Выбран публичный резолвер|Клиент не использует доменный DNS|Сверить настройки DHCP
Отказ входа Kerberos|Время клиента и DC|Разница 17 минут, skew error|Рассинхронизация времени|Восстановить доменную синхронизацию
Сотрудник не входит после отпуска|Карточка пользователя|Account expired|Истёк срок записи|Запросить подтверждение кадров
Новая политика не применяется|gpresult|Компьютер в OU вне области политики|Неправильная область GPO|Сверить OU и привязку
Политика применяется не ко всем|Отчёт результирующих политик|Denied by security filtering|Фильтр безопасности|Проверить согласованное членство
Новый пользователь виден только в одном офисе|Статус репликации|Изменения не дошли до DC02|Сбой репликации|Проверить связь и DNS контроллеров
После добавления в группу доступ прежний|Группы текущего сеанса|В каталоге группа есть, в токене отсутствует|Старый токен входа|Пересоздать пользовательский сеанс
Повторная блокировка учётной записи|Журнал блокировок|Источник — служба со старым сохранённым паролем|Устаревшие данные службы|Согласовать обновление секрета владельцем
Подключение ПК к домену отклонено|Делегированные права|Нет прав на создание объекта в этой OU|Недостаточно делегированных прав|Передать задачу уполномоченному администратору
На одном ПК нет доверия к домену|Состояние машинной записи|Объект ПК отключён|Отключена учётная запись компьютера|Проверить причину отключения до восстановления
Портал выдаёт предупреждение TLS|Срок действия|notAfter был вчера|Истёк сертификат|Заменить сертификат и проверить цепочку
Веб-сервер не перечитывает настройки|Тест конфигурации|Пропущена скобка|Синтаксическая ошибка|Исправить по версии из репозитория
Хранилище работает с предупреждением|Статус массива|RAID degraded, один диск failed|Отказ диска массива|Проверить копии и выполнить регламент замены
Сервис отвечает через раз|Состояние балансировщика|Один узел возвращает 503|Неисправная реплика|Убрать узел из выдачи по процедуре
Письма стоят в очереди|Журнал доставки|Нет MX для домена адресата|Ошибка почтовой маршрутизации|Сверить домен и передать его администратору
База не принимает клиентов|Метрики подключений|Активные сессии равны пределу|Исчерпан пул соединений|Проверить утечки и поведение клиентов
Не проходит резервирование|Ёмкость репозитория|Свободное место меньше размера копии|Переполнен репозиторий|Согласовать ёмкость и сроки хранения
Виртуальная машина тормозит|Метрики гипервизора|Высокий CPU Ready на загруженном хосте|Конкуренция за процессор|Пересмотреть размещение ВМ
Сетевой диск доступен только на чтение|Квота пользователя|Использовано 10 из 10 ГБ|Исчерпана квота|Согласовать расширение или архивирование
В приложении устаревшие данные|Метрика задержки реплики|Отставание чтения 30 минут|Задержка репликации БД|Проверить состояние реплики и канал
Контейнер перезапускается|Журнал приложения|Required variable missing|Не задан параметр окружения|Сверить compose с образцом
Сервис недоступен на хосте|Публикация порта|Порт контейнера не опубликован|Нет привязки порта|Уточнить требуемый интерфейс и порт
Пропали данные после пересоздания|Подключённые тома|Данные писались в слой контейнера|Нет постоянного тома|Проверить резерв и настроить том
Сборка не видит файл|Контекст сборки|Каталог исключён в .dockerignore|Исключён файл сборки|Пересмотреть контекст без добавления секретов
Процесс завершился с кодом 137|Состояние контейнера|OOMKilled true|Достигнут лимит памяти|Проверить потребление приложения
API не находит базу|Сети Compose|Сервисы подключены к разным сетям|Нет общей сети|Сверить проектную связность
Приложение обращается к себе|Адрес базы в конфигурации|DB_HOST равен localhost внутри API|Ошибочное имя хоста БД|Использовать имя сервиса общей сети
Новый образ не запускается|Платформа манифеста|arm64 на хосте amd64 без эмуляции|Несовпадение архитектуры|Выбрать совместимый образ
Сервис помечен unhealthy|Журнал healthcheck|Проверка обращается к отсутствующему пути|Ошибочный URL проверки|Проверить актуальную точку готовности
Пустой каталог приложения|Параметры монтирования|Пустой bind-каталог перекрыл файлы образа|Неверная точка монтирования|Сверить источник и путь
Нет метрик одного сервера|Статус агента|Агент stopped|Остановлен агент|Проверить его журнал и запустить по регламенту
График пуст при работающем агенте|Диапазон времени|Выбран завтрашний день|Неправильное окно графика|Вернуть текущий интервал
Оповещения идут каждую минуту|История триггера|Значение колеблется вокруг единственного порога|Нет гистерезиса|Разнести пороги включения и восстановления
Дежурный не получает уведомления|Статус канала|Контакт отключён|Неактивный канал|Согласовать контакт и тестовую доставку
Метрика постоянно равна нулю|Единицы измерения|Байты делятся на гигабайты с округлением до целых|Потеря точности|Выбрать подходящую единицу
Графики стали редкими|Очередь опроса|Задержка опроса выше интервала|Перегрузка сборщика|Распределить нагрузку
После переименования нет активных проверок|Имя в агенте и системе|Имена не совпадают|Ошибка идентификации узла|Согласовать имена
Пропала история за месяц|Настройки хранения|Хранятся только семь дней|Короткий срок хранения|Согласовать политику хранения
Событие есть, тревога подавлена|Окна обслуживания|Окно продлено на неделю по ошибке|Активное обслуживание|Сверить заявку на изменение
Отчёт показывает два одинаковых узла|Инвентарь|Два объекта с одним серийным номером|Дублирование узла|Проверить правила обнаружения
Неожиданное подтверждение входа|Опрос владельца|Владелец вход не начинал|Несанкционированный запрос MFA|Отклонить и сообщить в SOC
Подозрительная ссылка в письме|Сводка почтового шлюза|Домен подменяет название компании, проверка отправителя провалена|Вероятный фишинг|Передать письмо на разбор без перехода
Антивирус перестал отправлять данные|Консоль защиты|Узел онлайн, агент не подключён после обновления|Потеря телеметрии EDR|Восстановить агент по регламенту
Изменения прав ночью|Журнал изменений|Сотрудник добавлен в привилегированную группу без заявки|Несогласованное расширение прав|Сохранить сведения и эскалировать
Сигнал входа из другой страны|Сверка адреса выхода|Корпоративный VPN и подтверждённая сессия|Ложная геолокация VPN|Задокументировать подтверждения
Пользователь получил доступ к чужим отчётам|Разбор групп|Наследование от общей группы персонала|Слишком широкие права|Согласовать ограничение и оценить доступ
Тревога о массовом чтении файлов|Расписание копирования|Штатный агент и утверждённое окно|Плановое резервирование|Сохранить подтверждение и закрыть событие
Важные журналы пропали из SIEM|Статус источника|Локальные записи есть, пересылка остановлена|Обрыв доставки журналов|Восстановить доставку и проверить пропуски
Владелец файла отрицает публикацию|Параметры общего доступа|Создана публичная ссылка без согласования|Возможная утечка|Сообщить ответственному и ограничить доступ по регламенту
Сканер сообщает о старом пакете|Бюллетень поставщика в заявке|Исправление перенесено в установленную ревизию|Ложное срабатывание по версии|Сохранить доказательство исправления
Много отказов входа|События службы|После плановой смены пароля задача использует прежний секрет|Ошибка обновления секрета|Передать владельцу задачи на исправление
После увольнения сохранилась сессия|Реестр активных устройств|Выданный сеанс не отозван|Неполное отключение доступа|Отозвать по процедуре и провести сверку
Тревога об удалении файлов|Заявка на изменение|Архиватор выполнил утверждённую очистку старых копий|Плановое удаление|Сопоставить список объектов и акт
Почтовый клиент отправляет копии наружу|Правила почты|Обнаружена неподтверждённая пересылка|Подозрительное правило ящика|Зафиксировать и передать в SOC
Время инцидента расходится|Формат временных меток|Один источник в UTC, другой в UTC+3|Смешаны часовые пояса|Нормализовать время, сохранив оригиналы`.split('\n').map((x,i)=>[...x.split('|'),[15,30,45,55,65,75,85,100].findIndex(n=>i<n)]);
const el=(p,t,x,c)=>{const a=document.createElement(t);if(c)a.className=c;if(x!=null)a.textContent=x;p.append(a);return a};
const div=(p,c)=>el(p,'div',null,c),row=p=>div(p,'actions'),grid=p=>div(p,'tasks20');
function btn(p,t,f,on=false){const a=el(p,'button',t,on?'primary':'');a.type='button';a.onclick=f;return a}
function link(p,t,path,on=false){const a=el(p,'a',t,'btn'+(on?' primary':''));a.href='#'+path;return a}
function tile(p,t,detail,path){const a=el(p,'a');a.href='#'+path;el(a,'strong',t);el(a,'small',detail);return a}
function box(p,t){const a=div(p,'card pad37');el(a,'h2',t);return a}
function select(p,t,list,v,fn){const l=el(p,'label',t),s=el(l,'select');list.forEach((x,i)=>s.add(new Option(x,i)));s.value=v;s.onchange=()=>fn(+s.value);return s}
const day=(d=new Date())=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
const date=n=>new Date(n*86400000).toISOString().slice(0,10);
const today=()=>day(),lesson=i=>media.sysadmin30?.lessons?.[syllabus[i]],name=i=>lesson(i)?.title||'Нужна полная копия';
const shuffle=x=>{const a=x.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const state=S=>S.meta?.learn38||{};
function save38(ctx,v){ctx.S.meta??={};ctx.S.meta.learn38=v;ctx.save()}
const owner=()=>JSON.parse(localStorage.getItem('kv-cloud-session-v1')||'null')?.user?.id;
function snapshot(S){
 const key='kv-backup38:'+owner();if(!owner())throw Error();
 const data=JSON.parse(localStorage.getItem(key)||'[]');
 data.unshift({time:Date.now(),s:S});localStorage.setItem(key,JSON.stringify(data.slice(0,3)))
}
function file(t,s){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));a.download=t+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
function index(add){syllabus.forEach((_,i)=>add('IT-фундамент',name(i),'study/read-'+i,[lesson(i)?.intro]));faults.forEach(([t,q,,, ,k],i)=>add('Диагностика',t,'study/case-'+i,[q,fields[k]]))}
function decorate(ctx,route){
 cleanup();cleanup=()=>{};const {A,S}=ctx,v=state(S),path=location.hash.slice(1);
 document.body.classList.toggle('eco38',!!v.eco);
 if(route==='home'){
  if(v.layout)A.querySelectorAll('.kv35-shortcuts,.academy-shared,.widget37'+(v.layout===1?',.kv35-metrics':'')).forEach(x=>x.hidden=true);
  const hero=A.querySelector('.kv35-actions');if(hero)hero.prepend(link(hero,'Начать сегодняшний день','study',true));
  const root=A.querySelector('.academy-tracks');if(root){const a=tile(root,'IT-фундамент',Object.keys(v.done||{}).length+' / 75 · с нуля','study/base');a.className='foundation38';root.prepend(a)}
 }
 if(route==='settings'){const b=A.querySelector('#resetProgress');if(b)b.addEventListener('click',ev=>{try{if(prompt('Для сброса введи СБРОС. Сначала будет создана локальная копия.')!=='СБРОС'){ev.stopImmediatePropagation();return}snapshot(S)}catch{ev.stopImmediatePropagation();alert('Не удалось создать копию. Сброс отменён.')}},true)}
 if(route==='ready')link(A,'Проверка перед работой','study/offline',true);
 if(route==='lesson'||/^sysadmin\/lesson-/.test(path)||/^study\/read-/.test(path)||/^english\/day/.test(path)){
  const content=A.querySelector('.reader38')||A.querySelector('.sa30')||A;
  reader(ctx,content,path,state(S))
 }
}
function reader(ctx,host,key,v){
 const bar=el(host,'details',null,'readbar38 card');host.prepend(bar);
 const summary=el(bar,'summary','Читалка'),tools=row(bar),out=el(bar,'p');out.setAttribute('role','status');
 const texts=Array.from(host.querySelectorAll('p,li')).filter(p=>!bar.contains(p)&&!p.querySelector('input,button,li,textarea')&&p.textContent.length>15);
 const words=texts.filter(p=>!p.closest('details')).map(p=>p.textContent).join(' '),minutes=Math.max(1,Math.ceil(words.split(/\s+/).length/175));
 const write=()=>save38(ctx,v);
 function style(){texts.forEach(p=>{p.style.fontSize=[16,19,22,25][v.size??1]+'px';p.style.lineHeight=[1.45,1.75,2][v.spacing??1]})}
 select(tools,'Текст',['16','19','22','25'],v.size??1,i=>{v.size=i;style();write()});select(tools,'Интервал',['1,45','1,75','2'],v.spacing??1,i=>{v.spacing=i;style();write()});style();
 let selection='',node;
 function explain(ev){const word=String(getSelection()).trim();if(!word||!host.contains(ev.target)||bar.contains(ev.target))return;const found=terms.find(x=>x[0].toLowerCase()===word.toLowerCase());if(!found)return;const popup=el(host,'div',found.join(' — '),'popup38 card');btn(popup,'Закрыть',()=>popup.remove());setTimeout(()=>popup.remove(),12000)}
 host.addEventListener('dblclick',explain);
 function pick(){const s=getSelection();if(!s?.isCollapsed&&host.contains(s?.anchorNode)&&!bar.contains(s.anchorNode)){selection=s.toString().trim().slice(0,800);node=texts.find(p=>p.contains(s.anchorNode));out.textContent='Выбрано · '+selection.slice(0,60)}}
 document.addEventListener('selectionchange',pick);
 function mark(p,t,color){
  if(!p||!t)return false;const walk=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);let n;
  while(n=walk.nextNode()){const k=n.data.indexOf(t);if(k<0||n.parentElement.closest('mark'))continue;const r=new Range();r.setStart(n,k);r.setEnd(n,k+t.length);const m=document.createElement('mark');m.style.background=['#f9d675','#80e4c2','#c6abff'][color];m.style.color='#132131';r.surroundContents(m);return true}return false
 }
 const list=()=>v.highlights?.[key]||[];
 for(const [i,t,c] of list())mark(texts[i],t,c);
 for(const [i,t] of ['Жёлтый','Мятный','Сиреневый'].entries())btn(tools,t,()=>{if(!mark(node,selection,i)){out.textContent='Выдели фразу внутри одного абзаца.';return}v.highlights??={};(v.highlights[key]??=[]).push([texts.indexOf(node),selection,i]);write();out.textContent='Выделение сохранено.'});
 btn(tools,'В карточки',()=>{if(!selection){out.textContent='Сначала выдели фразу в уроке.';return}const q=prompt('Вопрос для карточки',selection.slice(0,45));if(q?.trim()){v.cards??=[];v.cards.push({q:q.slice(0,200),a:selection,key});write();out.textContent='Добавлено в «Мои карточки».'}});link(tools,'Мои карточки','study/cards');
 const dict=media.glossary||[],l=key.startsWith('study/')?lesson(+key.split('-')[1]):key.startsWith('sysadmin/')?media.sysadmin30?.lessons[+key.split('-')[1]]:null;
 const terms=[...(l?.terms||[]),...dict];const query=el(bar,'input');query.placeholder='Термин из текста';query.setAttribute('aria-label','Найти определение');
 btn(bar,'Что значит?',()=>{const t=(query.value.trim()||selection).toLowerCase();const found=t&&(terms.find(x=>x[0].toLowerCase()===t)||terms.find(x=>x[0].toLowerCase().includes(t)));out.textContent=found?found[0]+' — '+found[1]:'Выдели термин или введи его вручную. Больше определений в справочнике.'});
 link(bar,'Справочник','shift/book');
 btn(tools,'Объясни проще',()=>{const ib=ctx.C.lessons.find(x=>'lesson/'+x.id===key);out.textContent=l?l.terms.slice(0,3).map(x=>x.join(' — ')).join('. ')+'. Пример. '+l.practice[2]:ib?.example||texts[0]?.textContent||'Открой справочник'});
 btn(tools,'Озвучить',()=>{const ss=window.speechSynthesis,voice=ss?.getVoices().find(x=>x.localService&&x.lang.startsWith('ru'));if(!voice){out.textContent='Локальный русский голос не найден. Проверь настройки синтеза речи устройства.';return}ss.cancel();for(const t of words.match(/.{1,170}(?:\s|$)/gu)||[]){const u=new SpeechSynthesisUtterance(t);u.voice=voice;u.lang=voice.lang;ss.speak(u)}});
 btn(tools,'Режим книги',()=>KV39.book(host));btn(tools,'Стоп',()=>window.speechSynthesis?.cancel());
 const posKey='kv-position38:'+owner()+':'+key;
 const fraction=()=>Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));
 let last=+localStorage.getItem(posKey)||0;
 const display=()=>summary.textContent='Читалка · осталось около '+Math.ceil(minutes*(1-fraction()))+' мин';
 if(last>.01)btn(tools,'К месту чтения',()=>{bar.open=false;scrollTo(0,last*(document.documentElement.scrollHeight-innerHeight))},true);
 function remember(){if(location.hash.slice(1)!==key||!bar.isConnected)return;display();try{localStorage.setItem(posKey,String(fraction()))}catch{}}
 display();window.addEventListener('scroll',remember,{passive:true});cleanup=()=>{host.removeEventListener('dblclick',explain);window.removeEventListener('scroll',remember);document.removeEventListener('selectionchange',pick);window.speechSynthesis?.cancel()}
}
const pages=[['','Сегодня'],['base','IT-фундамент'],['fix','Диагностика'],['map','Карьера'],['exam','Экзамены'],['stats','Аналитика'],['cards','Карточки'],['offline','Офлайн']];
const tracks=['Help Desk','Junior SysAdmin','SOC L1','Сети','Linux','Windows Server','Итоговая аттестация'];
function render(ctx,id=''){
 const {A,S}=ctx;A.replaceChildren();const root=div(A,'dash20 hub36 pro37 learn38'),head=div(root,'card pad37'),v=state(S),write=()=>save38(ctx,v);
 const idx=+id.split('-')[1],go=t=>location.hash='study'+(t?'/'+t:''),refresh=()=>render(ctx,id);
 el(head,'div','KERNVIK   /   4.5','eyebrow');el(head,'h1','Учебный центр');const nav=row(head);
 for(const [k,t] of pages)link(nav,t,'study'+(k?'/'+k:''),id===k);
 const done=i=>!!v.done?.[i],solved=i=>v.cases?.[i]?.pass,nDone=syllabus.filter((_,i)=>done(i)).length;
 function set(k,x){v[k]=x;write()}
 if(id==='base'){
  const b=box(root,'IT-фундамент · '+nDone+' / 75');el(b,'p','Маршрут по материалам академии. Для зачёта пройди практику в конце каждой темы. Отметки основного курса сохраняются отдельно.');
  const g=grid(b);let offset=0;
  groups.forEach(([title,icon,ids],i)=>{const start=offset;offset+=ids.length;const d=el(g,'details',null,'module38');el(d,'summary',icon+'   '+title+' · '+ids.filter((x,j)=>done(start+j)).length+'/'+ids.length);ids.forEach((x,j)=>tile(d,(done(start+j)?'✓ ':'')+(start+j+1)+'. '+name(start+j),lesson(start+j)?.terms.slice(0,2).map(x=>x[0]).join(' · '),'study/read-'+(start+j)))});
  return
 }
 if(id.startsWith('read-')&&lesson(idx)){
  const l=lesson(idx),i=syllabus[idx],base=media.sysadmin?.lessons?.[i],b=box(root,(idx+1)+' / 75 · '+l.title);b.classList.add('reader38');
  el(b,'p',l.intro);for(const t of base?.theory||[])el(b,'p',t);
  const flow=div(b,'flow38');for(const [k,t] of [['Начни с понятия',l.terms[0][0]],['Проверь себя',l.practice[0]],['Проверь вывод',l.practice[2]]]){const a=div(flow);el(a,'small',k);el(a,'strong',t)}
  el(b,'h3','Основные понятия');for(const [t,x] of l.terms)el(b,'p',t+' — '+x);
  for(const ref of l.refs||[]){
   const n=Number(ref.slice(1)),src=ref.startsWith('d')?media.dstu27?.textbook?.[n]:ctx.C.lessons.find(x=>x.id===n);
   if(!src)continue;
   const expanded=el(b,'details');el(expanded,'summary','Подробнее · '+src.title);
   for(const section of src.sections||[]){el(expanded,'h3',section.title||section[0]);const body=section.text||section[1];for(const text of Array.isArray(body)?body:String(body||'').split('\n\n'))el(expanded,'p',text)}
  }
  el(b,'h3','Частая ошибка');el(b,'p',l.error.join(' · '));
  const exercise=el(b,'details');el(exercise,'summary',l.independent[0]);el(exercise,'p',l.independent[1]);
  const practice=box(root,'Практическая проверка');el(practice,'p',l.practice[0]);const a=el(practice,'input');a.placeholder='Введи ответ';const msg=el(practice,'p');
  const norm=t=>t.trim().toLowerCase().replace(/\s+/g,' ');
  btn(practice,'Проверить',()=>{if(!a.value.trim())return;const ok=l.practice[1].some(t=>norm(t)===norm(a.value));v.first??={};v.first[idx]??={ok,date:today()};if(ok){v.done??={};v.done[idx]=today();msg.textContent='✓ Зачтено. '+l.practice[2]}else msg.textContent='Проверь формулировку. Образец ответа — '+l.practice[1][0];write()},true);
  const r=row(practice);link(r,'Полный урок','sysadmin/lesson-'+i);link(r,'Карта','study/base');if(idx<74)link(r,'Дальше','study/read-'+(idx+1),true);return
 }
 if(id==='fix'){
  const b=box(root,'Найди неисправность · '+faults.filter((_,i)=>solved(i)).length+' / 100');
  fields.forEach((t,k)=>{const d=el(b,'details');el(d,'summary',t+' · '+faults.filter(x=>x[5]===k).length);const g=grid(d);faults.forEach(([x,,,,,n],i)=>{if(k===n)tile(g,(solved(i)?'✓ ':'')+x,'Задача '+(i+1),'study/case-'+i)})});return
 }
 if(id.startsWith('case-')&&faults[idx]){
  const [title,q,result,reason,fix,k]=faults[idx],b=box(root,fields[k]+' · '+title);
  const other=shuffle(faults.filter(x=>x[5]===k&&x[1]!==q&&x[3]!==reason)).slice(0,2),pool=shuffle([faults[idx],...other]);
  el(b,'p','Выбери проверки, изучи результаты и укажи причину. Изменения на реальном устройстве не выполняются.');
  const log=div(b,'log38'),answers=div(b);let evidence=false;
  for(const x of pool)btn(b,x[1],function(){this.disabled=true;el(log,'p',x[1]+' → '+(x[1]===q?result:'На этом узле отклонений не обнаружено.'));if(x[1]===q)evidence=true});
  b.append(answers);el(answers,'h3','Что произошло?');const msg=el(answers,'p');
  for(const x of shuffle(pool))btn(answers,x[3],()=>{if(!evidence){msg.textContent='Сначала найди подтверждение в результатах проверок.';return}
   const ok=x[3]===reason;v.cases??={};const c=v.cases[idx]??={first:ok,date:today(),attempts:0};c.attempts++;if(ok)c.pass=true;write();
   msg.textContent=ok?'✓ '+result+' → '+reason+'. '+fix+'. После изменения проверь исходный симптом.':'Эта причина не объясняет результат «'+result+'». Повтори проверку.'}).className='answer36';
  const r=row(b);link(r,'Урок по теме','sysadmin/lesson-'+source[k]);link(r,'К списку','study/fix');link(r,'Следующая задача','study/case-'+((idx+1)%100),true);return
 }
 if(id==='cards'){
  const b=box(root,'Карточки из выделений');if(!v.cards?.length)el(b,'p','В уроке выдели текст, раскрой «Читалку» и нажми «В карточки».');
  for(const c of v.cards||[]){const d=el(b,'details');el(d,'summary',c.q);el(d,'p',c.a);link(d,'К источнику',c.key)}link(row(b),'Интервальное повторение','shift/repeat');return
 }
 if(id==='exam'||id==='entry'){
  const entry=id==='entry',b=box(root,entry?'Входное тестирование':'Квалификационные экзамены');
  const sa=KVCareer.bank('sa'),ib=KVCareer.bank('ib'),by=(a,re)=>a.filter(q=>re.test(q[1]));
  const banks=[by(sa,/железо|рабочие|Windows$/i),sa,ib,by(sa,/сети/i),by(sa,/Linux/),by(sa,/Windows Server/),sa.concat(ib)];
  const run=div(b),menu=grid(b);
  function quiz(k){
   menu.hidden=true;run.replaceChildren();let pos=0,score=0;const missed=[],given=[];
   const qs=entry?fields.map((t,i)=>shuffle([banks[5],banks[4],banks[3],banks[5],by(sa,/Серверные/),by(sa,/Docker/),by(sa,/Мониторинг/),banks[2]][i])[0]):shuffle(banks[k]).slice(0,k===6?21:10);
   if(qs.some(q=>!q)||!qs.length){el(run,'p','Обнови копию материалов в разделе «Без интернета».');return}
   function draw(){
    run.replaceChildren();
    if(pos===qs.length){
     const result={score,total:pos,when:today(),missed:missed.map(x=>x[0])},passed=score/pos>=.8;
     if(entry)set('entry',{...result,weak:missed.map(x=>qs.indexOf(x))});else{v.exams??={};v.exams[k]=result;if(passed){v.passed??={};v.passed[k]=result}write()}
     el(run,'h3',score+' / '+pos+' · '+(entry?'Маршрут обновлён':passed?'Зачёт':'Нужно 80%'));
     for(const q of missed){const a=el(run,'details');el(a,'summary',q[2]);el(a,'p','Твой ответ — '+given[missed.indexOf(q)]);el(a,'p',q[3]+' · '+q[4]);link(a,'Повторить',q[5])}
     if(!entry&&passed)certificate(run,k,result);
     link(row(run),'Мой день','study');btn(run,'Ещё раз',()=>quiz(k));return
    }
    const q=qs[pos];el(run,'p',(pos+1)+' / '+qs.length+' · '+q[1]);el(run,'h3',q[2]);
    const choices=[q[3]];for(const x of shuffle(sa.concat(ib).filter(x=>x[1]===q[1]))){if(!choices.includes(x[3]))choices.push(x[3]);if(choices.length===4)break}
    for(const a of shuffle(choices))btn(run,a,()=>{if(a===q[3])score++;else{missed.push(q);given.push(a)}pos++;draw()}).className='answer36'
   }
   draw()
  }
  function certificate(p,k,result){btn(p,'Сертификат · печать / PDF',()=>{
   const person=prompt('Имя в учебном сертификате',S.profile?.name||'');if(!person?.trim())return;
   const page=div(document.body,'cert38');el(page,'h3','KERNVIK ACADEMY   /   4.5');el(page,'h1','Учебный сертификат');el(page,'h2',person);el(page,'p','Завершён внутренний экзамен «'+tracks[k]+'»');el(page,'h2',result.score+' / '+result.total);el(page,'p',date(result.when)+' · Самостоятельное обучение');window.addEventListener('afterprint',()=>page.remove(),{once:true});try{window.print()}finally{setTimeout(()=>page.remove(),60000)}
  })}
  if(entry)quiz(0);else{el(run,'p','Проходной балл — 80%. По 10 вопросов, в итоговом экзамене — 21. Для PDF выбери «Сохранить как PDF» в диалоге печати.');
   tracks.forEach((t,k)=>{const a=div(menu,'card pad37'),r=v.exams?.[k];el(a,'h3',t);el(a,'p',r?r.score+' / '+r.total:'Без попыток');btn(a,'Начать',()=>quiz(k),true);if(v.passed?.[k])certificate(a,k,v.passed[k])})}
  return
 }
 if(id==='map'){
  [['Системное администрирование',['Help Desk','Junior SysAdmin','SysAdmin'],[0,1,5],[0,2,4]],['Информационная безопасность',['Стажёр ИБ','SOC L1','SOC L2'],[3,2,6],[2,5,6]],['Защита инфраструктуры',['Сисадмин','Инженер ИБ','Security Engineer'],[4,5,6],[1,4,5]]].forEach(([t,roles,tests,mods],i)=>{
   const b=box(root,t),g=grid(b);
   roles.forEach((r,j)=>{const a=div(g,'pad37 card'),m=groups[mods[j]],k=tests[j],cat=[[0,1,4],[2,7,6],[1,3,7]][i][j],total=faults.filter((x,n)=>x[5]===cat&&solved(n)).length;
    el(a,'h3',(j+1)+' · '+r);tile(a,m[0],m[2].filter(x=>done(syllabus.indexOf(x))).length+' / '+m[2].length+' тем','study/base');tile(a,fields[cat],total+' задач из необходимых '+(j+1),'study/fix');tile(a,tracks[k],v.passed?.[k]?'✓ Зачёт':'Пройти экзамен','study/exam')})
  });return
 }
 const entries=S.calendar?.entries||{},mins=t=>Math.max(0,+entries[date(t)]?.minutes||0),sum=(t,n)=>Array.from({length:n},(_,i)=>mins(t-i)).reduce((x,y)=>x+y,0);
 const accuracy=fields.map((t,k)=>{const a=faults.map((x,i)=>x[5]===k?v.cases?.[i]:null).filter(Boolean);return [t,a.filter(x=>x.first).length,a.length,k]}).sort((a,b)=>(a[2]?a[1]/a[2]:2)-(b[2]?b[1]/b[2]:2));
 if(id==='stats'){
  const b=box(root,'Учебное время · минуты'),now=today(),d=new Date(),start=day(new Date(d.getFullYear(),d.getMonth(),1)),prior=day(new Date(d.getFullYear(),d.getMonth()-1,1));
  const g=grid(b);for(const [title,t] of [['Сегодня',mins(now)],['За неделю',sum(now,7)],['Этот месяц',sum(now,now-start+1)],['Прошлый месяц',sum(start-1,start-prior)]])tile(g,title,t+' мин','calendar');
  const chart=div(b,'bars37');const week=Array.from({length:8},(_,i)=>sum(now-7*(7-i),7));el(b,'small','Последние 8 недель · от ранней к текущей');
  for(const n of week){const a=el(chart,'a');a.href='#calendar';el(a,'small',n);div(a).style.height=4+n/Math.max(1,...week)*90+'px'}
  const sums=(title,arr)=>{el(b,'small',title);const chart=div(b,'bars37');for(const [t,n] of arr){const a=el(chart,'a');a.href='#calendar';el(a,'small',n);div(a).style.height=4+n/Math.max(1,...arr.map(x=>x[1]))*70+'px';el(a,'small',t)}};
  sums('Последние 7 дней',Array.from({length:7},(_,i)=>[date(now-6+i).slice(8),mins(now-6+i)]));
  sums('По месяцам',Array.from({length:6},(_,i)=>{const a=day(new Date(d.getFullYear(),d.getMonth()-5+i,1)),z=Math.min(now,day(new Date(d.getFullYear(),d.getMonth()-4+i,0)));return [date(a).slice(5,7),sum(z,z-a+1)]}));
  el(b,'h3','365 дней · ярче при 15, 30 и 60 минутах');const heat=div(b,'heat38'),detail=el(b,'p','Выбери день');
  for(let i=364;i>=0;i--){const t=now-i,x=mins(t),a=btn(heat,'',()=>detail.textContent=a.title);a.title=date(t)+' · '+x+' мин';a.setAttribute('aria-label',a.title);a.style.opacity=[.12,.32,.55,.78,1][x>=60?4:x>=30?3:x>=15?2:x?1:0]}
  const p=box(root,'Диагностика · с первой попытки');
  for(const [t,n,m] of accuracy){const a=tile(p,t,m?n+' / '+m+' · '+Math.round(n/m*100)+'%':'Нет попыток','study/fix');a.className='meter36';const bar=el(a,'progress');bar.max=m||1;bar.value=n}
  const reviewed=Object.values(S.meta?.shift37?.reviews||{});el(p,'p','Повторение стажировки · забыто по самооценке или ошибкам '+reviewed.filter(x=>x.failed).length+' из '+reviewed.length+'. Срок наступил у '+reviewed.filter(x=>x.due<=now).length+' карточек.');
  const speed=Object.values(v.done||{}).filter(x=>x>now-28).length;
  el(p,'p',nDone===75?'IT-фундамент завершён':speed?'Прогноз завершения IT-фундамента по темпу за 28 дней · '+date(now+Math.ceil((75-nDone)*28/speed)):'Для прогноза пройди первую тему IT-фундамента.');link(p,'Полная аналитика ИБ','insights');return
 }
 if(id==='offline'){
  link(row(root),'Автокопии и состояние устройства','pro/device');const b=box(root,'Проверка перед работой'),info=el(b,'p'),msg=el(b,'p');msg.setAttribute('role','status');
  navigator.storage?.estimate?.().then(d=>info.textContent='Данные сайта · '+Math.round(d.usage/1048576)+' МБ. Лимит браузера · '+Math.round(d.quota/1048576)+' МБ. Внешние видео не входят.').catch(()=>{});
  async function check(repair){
   const sw=navigator.serviceWorker?.controller;if(!sw){msg.textContent='Оболочка пока не активна. Перезапусти приложение с интернетом.';return}
   msg.textContent='Проверяю файлы…';const ch=new MessageChannel(),timer=setTimeout(()=>msg.textContent='Проверка не завершена.',30000);
   ch.port1.onmessage=({data:x})=>{clearTimeout(timer);msg.textContent='Файлы оболочки · '+x.count+' / '+x.total+'. Восстановлено · '+x.fixed+'. '+(x.total===x.count?'Оболочка исправна. Проверь также копию по паролю.':'Для восстановления подключись к интернету.')};sw.postMessage({type:'KV_CHECK',repair},[ch.port2])
  }
  const r=row(b);btn(r,'Проверить оболочку',()=>check(false),true);btn(r,'Восстановить при наличии сети',()=>check(true));check(false);
  el(b,'p','Зашифрованные курсы проверяются отдельно. Пароль используется здесь только для чтения локальной копии.');
  const pw=el(b,'input');pw.type='password';pw.placeholder='Пароль офлайн-копии';pw.autocomplete='off';const details=div(b);
  btn(b,'Проверить курсы',async()=>{if(!pw.value)return;details.textContent='Проверка…';try{const task=KVCheckCopy(pw.value);pw.value='';const d=await task;if(!d)throw Error();details.replaceChildren();for(const [t,k] of [['ИБ','review'],['IT-фундамент и сисадминство','sysadmin30'],['Английский','english'],['Стажировка','company31'],['SOC','cdc34'],['Homelab','homelab33'],['Карьера','career32'],['Видеокаталог','saVideos31'],['ДГТУ','dstu']])el(details,'p',t+' · '+(d[k]?'есть':'требуется обновить'))}catch{details.textContent='Нет доступа к копии. Проверь пароль и наличие копии.'}});
  link(row(b),'Обновить курсы и проверить загрузки','ready');link(row(b),'Файлы Termux','watchlist');
  const copies=box(root,'История копий · на этом устройстве');el(copies,'p','Хранится до трёх последних снимков прогресса без видео. Выгрузи JSON и выбери импорт в настройках. Файл содержит личные записи.');
  btn(copies,'Создать снимок',()=>{try{snapshot(S);refresh()}catch{el(copies,'p','Не хватает места. Выгрузи текущий прогресс в файл.')}});btn(copies,'Скачать текущий JSON',ctx.exportProgress);
  try{for(const x of JSON.parse(localStorage.getItem('kv-backup38:'+owner())||'[]'))btn(row(copies),new Date(x.time).toLocaleString('ru-RU'),()=>file('KERNVIK-'+x.time,x.s))}catch{}
  link(row(copies),'Импорт','settings');return
 }
 const b=box(root,'Сегодня · '+new Date().toLocaleDateString('ru-RU')),r=row(b);
 link(r,v.entry?'Повторить входной тест':'Входной тест · 8 вопросов','study/entry');btn(r,v.light?'Обычный день':'Я сегодня устал',()=>{set('light',!v.light);refresh()});
 btn(r,v.eco?'Отключить экономию':'Экономия батареи',()=>{set('eco',!v.eco);document.body.classList.toggle('eco38',!!v.eco);refresh()});
 const picks=[...accuracy.filter(x=>x[2]&&x[1]<x[2]).map(x=>x[3]),...v.entry?.weak||[]],weak=picks[0]??2;
 const order=syllabus.map((_,i)=>i).filter(i=>!done(i)),chosen=(picks.length?order.find(i=>syllabus[i]===source[weak]):null)??order[0]??0,job=faults.findIndex((x,i)=>x[5]===weak&&!solved(i));
 el(b,'p',(v.light?'Короткий день · 10 минут. ':'План · 45 минут. ')+(picks.length?'Повтори направление «'+fields[weak]+'» по ошибкам.':'Начни с основ и пройди входной тест для точной настройки.'));
 const g=grid(b);tile(g,'01 · Теория',name(chosen),'study/read-'+chosen);
 if(!v.light){if(!v.entry&&!nDone)tile(g,'02 · Оценка знаний','8 вопросов для подбора практики','study/entry');else tile(g,'02 · Диагностика',faults[Math.max(0,job)][0],'study/case-'+Math.max(0,job));tile(g,'03 · Видео',(picks.length?fields[weak]:name(chosen))+' · открой скачанные ролики',weak===7?'watchlist':'watchlist/sysadmin')}
 tile(g,'Повторение','Ошибки и карточки','shift/repeat');
 const plan=box(root,'Следующие шесть месяцев');el(plan,'p','Оставшиеся уроки распределяются заново при каждом открытии. Пройденные темы исключаются, пропущенные остаются в плане.');
 const pending=[chosen,...order.filter(x=>x!==chosen)].filter(x=>!done(x));for(let i=0;i<6;i++){const a=pending.slice(Math.ceil(i*pending.length/6),Math.ceil((i+1)*pending.length/6)),d=el(plan,'details'),now=new Date();el(d,'summary',new Date(now.getFullYear(),now.getMonth()+i,1).toLocaleDateString('ru-RU',{month:'long',year:'numeric'})+' · '+a.length+' тем');a.forEach(k=>tile(d,name(k),done(k)?'Зачтено':'Открыть','study/read-'+k))}
 const l=box(root,'Настройка главной');select(l,'Быстрый доступ',['Все разделы','Только курсы','Курсы и статистика'],v.layout||0,x=>set('layout',x));link(row(l),'Цвет и порядок курсов','hub/style')
}
return {faults,lesson,render,index,decorate,init:m=>{media=m||{}}}
})();
