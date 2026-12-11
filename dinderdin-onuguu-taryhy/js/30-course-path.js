/* Информатика курсу: taryh/js/30-course-path.js файлынан build_inf.py менен түзүлгөн. Түздөн-түз оңдобоңуз. */
/* Түпнуска скрипттен көчүрүлгөн (30-course-path.js). */
(function(){
'use strict';
const Q=id=>document.getElementById(id);
const LANG={
ky:{
courseBadge:'КЕСИПТИК ӨНҮГҮҮНҮН ЖОЛ КАРТАСЫ',courseTitle:'Диндердин өнүгүү тарыхы мугалимдеринин квалификациясын жогорулатуу',courseLead:'Алты модулду ырааттуу окуп, ар бир темадан кийин сабакка ылайык тапшырма аткарыңыз. Жыйынтык тесттер жеке статистикаңызга жазылат.',courseMeta1:'6 окуу модулу',courseMeta2:'Бейтараптык • булак • диалог',courseMeta3:'Жекече темп',completed:'аткарылды',stepLearn:'Теорияны өздөштүрүү',stepLearnDesc:'Кыска түшүндүрмө, термин жана сабак мисалы.',stepApply:'Сабакка колдонуу',stepApplyDesc:'Талкуунун эрежеси, булак карточкасы же салыштыруу таблицасы.',stepEvaluate:'Жыйынтыкты текшерүү',stepEvaluateDesc:'Модулду аяктоо үчүн практикалык ишти сактап, тесттен кеминде 80% жыйынтык алыңыз.',learningPath:'Кадамдык окуу маршруту',learningPathDesc:'Модулду ачып, материал менен таанышып, тестти тапшырыңыз.',caseTitle:'Кийинки кадам: сабак схемасын даярдаңыз',caseDesc:'Талкуунун эрежеси, булак карточкасы, салыштыруу таблицасы жана критерий билим базасында бар.',viewMaterials:'Материалдарды ачуу →',minutes:'мүнөт',statusDone:'Аяктады',statusActive:'Башталган',statusNew:'Баштала элек',open:'Модулду ачуу →',score:'Эң жакшы жыйынтык',
courseTitleShort:'Курстун программасы',nextLabel:'КИЙИНКИ СУНУШТАЛГАН КАДАМ',continueBtn:'Окууну улантуу',nextCompleted:'Бардык модулдар бүткөн',nextCompletedDesc:'Курс аяктады. Сертификатыңызды басып чыгара аласыз.',statsBtn:'Сертификатты көрүү'
},
ru:{
courseBadge:'ПРОГРАММА ПРОФЕССИОНАЛЬНОГО РАЗВИТИЯ',courseTitle:'Повышение квалификации учителей истории развития религий',courseLead:'Последовательно изучайте шесть модулей и выполняйте задания для своего урока. Результаты проверочных тестов сохраняются в вашей статистике.',courseMeta1:'6 учебных модулей',courseMeta2:'Нейтральность • источник • диалог',courseMeta3:'Индивидуальный темп',completed:'выполнено',stepLearn:'Изучить теорию',stepLearnDesc:'Краткие объяснения, термины и примеры урока.',stepApply:'Применить на уроке',stepApplyDesc:'Правило обсуждения, карточка источника или сравнительная таблица.',stepEvaluate:'Проверить знания',stepEvaluateDesc:'Для завершения модуля сохраните практическую работу и наберите в тесте не менее 80%.',learningPath:'Пошаговый образовательный маршрут',learningPathDesc:'Откройте модуль, изучите материал и пройдите тест.',caseTitle:'Следующий этап: подготовьте схему урока',caseDesc:'В базе знаний есть правило обсуждения, карточка источника, таблица сравнения и критерий.',viewMaterials:'Открыть материалы →',minutes:'мин',statusDone:'Завершён',statusActive:'Начат',statusNew:'Не начат',open:'Открыть модуль →',score:'Лучший результат',
courseTitleShort:'Программа курса',nextLabel:'СЛЕДУЮЩИЙ ШАГ',continueBtn:'Продолжить обучение',nextCompleted:'Все модули завершены',nextCompletedDesc:'Курс завершён. Вы можете распечатать сертификат.',statsBtn:'Посмотреть сертификат'
}};
const l=()=>window.historyLanguage==='ru'?'ru':'ky';
const T=(key)=>LANG[l()][key]||LANG.ky[key]||key;
function translations(){document.querySelectorAll('[data-i18n-ext]').forEach(e=>{e.textContent=T(e.dataset.i18nExt)});}
function hasUser(){return typeof user!=='undefined'&&!!user&&!!progressData}
function pathRender(){if(!hasUser())return;const container=Q('extPathCards');container.replaceChildren();let done=0;modules.forEach((m,index)=>{const p=progressData.modules[m.id]||{},ok=moduleComplete(m.id);if(ok)done++;const block=document.createElement('article');block.className='ext-path-item';block.dataset.state=ok?'complete':(p.attempts?'started':'new');const n=document.createElement('div');n.className='ext-path-ordinal';n.textContent=['I','II','III','IV','V','VI','VII','VIII','IX','X'][index]||String(index+1);const body=document.createElement('div');body.className='ext-path-body';const header=document.createElement('div');const title=document.createElement('h3');title.textContent=m.title;const status=document.createElement('span');status.className='ext-path-status';status.textContent=moduleStatus(m.id);header.append(title,status);const text=document.createElement('p');text.textContent=m.desc;const more=document.createElement('span');more.className='ext-path-meta';more.textContent=(p.attempts?T('score')+': '+scorePercent(p.best,p.bestTotal??3)+'  ·  ':'')+courseMinutes(m);body.append(header,text,more);const btn=document.createElement('button');btn.className='btn secondary smallbtn';btn.type='button';btn.textContent=T('open');btn.onclick=()=>openModule(m.id);block.append(n,body,btn);container.appendChild(block)});Q('extPathCount').textContent=done+' / '+modules.length;let pct=Math.round(done/modules.length*100);Q('extCoursePercent').textContent=pct+'%';Q('extCoursePercent').parentElement.style.setProperty('--pct',pct+'%')}
function homeRender() {
  if (!hasUser()) return;
  const next = modules.find(module => !moduleComplete(module.id));
  Q('extNextTitle').textContent = next?.title ?? T('nextCompleted');
  Q('extNextDesc').textContent = next?.desc ?? T('nextCompletedDesc');
  Q('extContinue').textContent = T(next ? 'continueBtn' : 'statsBtn');
}

function openNextModule() {
  const next = modules.find(module => !moduleComplete(module.id));
  if (next) openModule(next.id);
  else go('certificate');
}

function refreshExtra() {
  translations();
  if (!hasUser()) return;
  if (screen === 'home') homeRender();
  if (screen === 'path') pathRender();
}

Q('extContinue').onclick = openNextModule;
document.addEventListener('history:screen', refreshExtra);
document.addEventListener('history:language', refreshExtra);
document.addEventListener('history:logout', () => {
  Q('lessonText').replaceChildren();
});
refreshExtra();
/* restoreSession() 90-extras.js файлынын аягында чакырылат. */

})();
