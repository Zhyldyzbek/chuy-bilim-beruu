/* Информатика курсу: taryh/js/10-core.js файлынан build_inf.py менен түзүлгөн. Түздөн-түз оңдобоңуз. */
/* Түпнуска скрипттен көчүрүлгөн (10-core.js). */
'use strict';
const $=id=>document.getElementById(id);const KEYS={users:'orustili_users_v1',session:'orustili_session_v1',data:'orustili_data_v1_'};
let user=null,progressData=null,activeModule=null,moduleState=null,readingState=null,voice=null,screen='home';
const navItems = [
  ['home', '⌂', 'Башкы бет'],
  ['path', '◇', 'Курстун программасы'],
  ['standards', '≡', 'Стандарттар'],
  ['methodology', '◈', 'Орус тили жана адабиятын окутуунун методикасы'],
  ['resources', '▥', 'Билим базасы'],
  ['modules', '▤', 'Окуу модулдары'],
  ['python', '☰', 'Активдүү ыкмалар'],
  ['assessment', '✓', 'Жыйынтыктоочу баалоо'],
  ['stats', '◫', 'Менин жыйынтыктарым'],
  ['certificate', '✦', 'Сертификат'],
  ['settings', '⚙', 'Орнотуулар'],
  ['admin', '▤', 'Админ панели'],
];
const courseLanguage = () => document.documentElement.lang === 'ru' ? 'ru' : 'ky';
const courseUnit = entry => entry[courseLanguage()];
const curriculum = JSON.parse($('historyCurriculum').textContent);
const modules = curriculum.modules.map(unit => ({
  ...unit,
  get title() { return courseUnit(this).title; },
  get desc() { return courseUnit(this).description; },
  get questions() { return courseUnit(this).questions; },
}));

const courseLabels = {
  ky: {
    back:'Модулдарга кайтуу', backAssessment:'Жыйынтыктоочу баалоого кайтуу', theory:'Окуу материалы', practice:'Практикалык иш', test:'Модулдун тести',
    details:'Кеңири түшүндүрмө', sections:'Модулдун бөлүктөрү', example:'Сабакта колдонуу мисалы',
    sources:'Булактар', guide:'Стандарттар жана методдор', criteria:'Өзүн-өзү текшерүү критерийлери',
    yourWork:'Сиздин ишиңиз', save:'Ишти сактоо', template:'Үлгүнү колдонуу',
    saved:'Практикалык иш сакталды.', answerRequired:'Тапшырмага өзүңүздүн жообуңузду жазыңыз.',
    retry:'Кайра тапшыруу', statistics:'Статистиканы көрүү', modules:'Модулдар',
    library:'Билим базасы', search:'Окуу материалдарын издөө', empty:'Тема табылган жок.', open:'Ачуу', minutes:'мүн',
    best:'Эң жакшы тест', complete:'Аяктады', testPassed:'Тест өтүлдү', practiceSaved:'Практикалык иш сакталды',
    inProgress:'Башталды', newModule:'Жаңы модуль', check:'Жоопту текшерүү', next:'Кийинки суроо',
    finish:'Жыйынтыкты көрүү', correct:'Туура!', wrong:'Туура эмес.',
    rule:'Өтүү үчүн тесттен кеминде 80% жыйынтык алыңыз.',
    finished:'Модуль аяктады. Жыйынтык сакталды.', passPractice:'Тесттен өттүңүз. Модулду бүтүрүү үчүн практикалык ишти сактаңыз.',
    tryAgain:'Жыйынтык сакталды. Материалды кайра окуп, тестти кайталап көрүңүз.', savedResult:'Жыйынтык сакталды',
    step1:'1-кадам', step2:'2-кадам', step3:'3-кадам', questionN:n=>n+'-суроо',
    moduleLabel:index=>`${index}-модуль`,
  },
  ru: {
    back:'К модулям', backAssessment:'К итоговой оценке', theory:'Учебный материал', practice:'Практическая работа', test:'Тест модуля',
    details:'Подробное объяснение', sections:'Разделы модуля', example:'Пример для урока',
    sources:'Источники', guide:'Стандарты и методы', criteria:'Критерии самопроверки',
    yourWork:'Ваша работа', save:'Сохранить работу', template:'Использовать шаблон',
    saved:'Практическая работа сохранена.', answerRequired:'Запишите собственный ответ на задание.',
    retry:'Пройти повторно', statistics:'Посмотреть статистику', modules:'Модули',
    library:'База знаний', search:'Поиск по учебным материалам', empty:'Тема не найдена.', open:'Открыть', minutes:'мин',
    best:'Лучший результат теста', complete:'Завершён', testPassed:'Тест пройден', practiceSaved:'Практическая работа сохранена',
    inProgress:'Начат', newModule:'Новый модуль', check:'Проверить ответ', next:'Следующий вопрос',
    finish:'Посмотреть результат', correct:'Верно!', wrong:'Неверно.',
    rule:'Для прохождения наберите в тесте не менее 80%.',
    finished:'Модуль завершён. Результат сохранён.', passPractice:'Тест пройден. Чтобы завершить модуль, сохраните практическую работу.',
    tryAgain:'Результат сохранён. Перечитайте материал и попробуйте ещё раз.', savedResult:'Результат сохранён',
    step1:'Шаг 1', step2:'Шаг 2', step3:'Шаг 3', questionN:n=>'Вопрос '+n,
    moduleLabel:index=>`Модуль ${index}`,
  },
};
const courseCopy = () => courseLabels[courseLanguage()];
const courseMinutes = unit => `${unit.minutes} ${courseCopy().minutes}`;

function moduleScores(id) {
  return progressData.modules[id] ?? {attempts:0, best:0, last:0};
}

function meetsTestThreshold(score, total) {
  /* Ескі 3 суроолук жазуулар 2/3 эрежеси менен калат; 5 жана 10 суроолук тесттер үчүн 80% (4/5, 8/10). */
  return total <= 3 ? score * 3 >= total * 2 : score * 5 >= total * 4;
}
function scorePercent(score, total) {
  const all = Number(total);
  if (!all) return '—';
  return Math.round(Number(score) / all * 100) + '%';
}

function moduleTestPassed(scores) {
  return meetsTestThreshold(scores.best, scores.bestTotal ?? 3);
}

function practiceRecord(id) {
  return progressData.portfolio.find(item => item.id === 'course-practice-' + id);
}

function moduleComplete(id) {
  return moduleTestPassed(moduleScores(id)) && Boolean(practiceRecord(id));
}

function completeCount() {
  return modules.filter(unit => moduleComplete(unit.id)).length;
}

function moduleStatus(id) {
  const copy = courseCopy();
  const scores = moduleScores(id);
  if (moduleComplete(id)) return copy.complete;
  if (moduleTestPassed(scores)) return copy.testPassed;
  if (practiceRecord(id)) return copy.practiceSaved;
  return scores.attempts ? copy.inProgress : copy.newModule;
}

function averageScore() {
  const tests = progressData.history.filter(item => item.kind === 'module');
  if (!tests.length) return null;
  const sum = tests.reduce((running, item) => running + item.score / (item.total ?? 3), 0);
  return Math.round(sum / tests.length * 100);
}

function updateSummary() {
  const count = completeCount();
  const total = modules.length;
  const percent = `${Math.round(count / total * 100)}%`;
  const average = averageScore();
  $('sidebarPercent').textContent = percent;
  $('sidebarBar').style.width = percent;
  $('sidebarDone').textContent = `${count} / ${total}`;
  $('modulesSummary').textContent = `${count} / ${total}`;
  $('homeDone').textContent = `${count}/${total}`;
  $('homeAverage').textContent = average === null ? '—' : `${average}%`;
  $('homeRead').textContent = progressData.history.filter(item => item.kind === 'reading').length + (Array.isArray(progressData.pythonPassed) ? progressData.pythonPassed.length : 0);
  $('homeAttempts').textContent = progressData.history.length;
  if (typeof window.afterSummary === 'function') window.afterSummary();
}

function createModuleCard(unit, index) {
  const copy = courseCopy();
  const scores = moduleScores(unit.id);
  const total = scores.bestTotal ?? 3;
  const card = document.createElement('article');
  card.className = 'module card';
  card.dataset.state = moduleComplete(unit.id) ? 'complete' : moduleTestPassed(scores) ? 'passed' : (scores.attempts || practiceRecord(unit.id)) ? 'started' : 'new';
  card.dataset.userContent = '';
  card.innerHTML = '<div class="module-head"><span class="module-num"></span><span class="pill"></span></div>' +
    '<h3></h3><p class="description"></p><div class="between small muted"><span></span><b></b></div>' +
    '<div class="progress"><i></i></div><div class="module-footer"><span class="muted small"></span>' +
    '<button type="button" class="btn secondary smallbtn"></button></div>';
  card.querySelector('.module-num').textContent = ['I','II','III','IV','V','VI','VII','VIII','IX','X'][index] || String(index + 1);
  card.querySelector('.pill').textContent = moduleStatus(unit.id);
  card.querySelector('h3').textContent = unit.title;
  card.querySelector('.description').textContent = unit.desc;
  card.querySelector('.between span').textContent = copy.best;
  card.querySelector('.between b').textContent = scores.attempts ? scorePercent(scores.best, total) : '—';
  card.querySelector('.progress i').style.width = `${scores.best / total * 100}%`;
  card.querySelector('.module-footer span').textContent = courseMinutes(unit);
  const button = card.querySelector('button');
  button.textContent = copy.open;
  button.onclick = () => openModule(unit.id);
  return card;
}

function renderModules() {
  updateSummary();
  $('homeModules').replaceChildren(...modules.slice(0, 4).map(createModuleCard));
  $('moduleGrid').replaceChildren(...modules.map(createModuleCard));
}

function openModule(id, {from = 'modules', heading = 'lessonTitle'} = {}) {
  if (!user) return;
  const unit = modules.find(item => item.id === id);
  if (!unit) return;
  activeModule = unit;
  renderCourseLesson({loadWork:true});
  resetModuleQuiz();
  const back = $('lessonBack');
  back.dataset.go = from;
  back.dataset.courseCopy = from === 'assessment' ? 'backAssessment' : 'back';
  back.textContent = courseCopy()[back.dataset.courseCopy];
  go('lesson');
  try { window.historyActivity?.lecture(unit); } catch { /* The activity log is optional. */ }
  const target = $(heading);
  target.focus({preventScroll:true});
  if (heading !== 'lessonTitle') target.scrollIntoView({block:'start', behavior:'instant'});
}

function resetModuleQuiz() {
  moduleState = {index:0, score:0, choice:null, checked:false};
  try { window.historyActivity?.testStart(activeModule?.id); } catch { /* The activity log is optional. */ }
  $('lessonQuizBox').hidden = false;
  $('lessonResult').hidden = true;
  const review = $('lessonReview');
  if (review) review.replaceChildren();
  renderQuestion('module');
}

function resetReadingQuiz() {
  readingState = {index:0, score:0, choice:null, checked:false};
  $('readingQuizBox').hidden = false;
  $('readingResult').hidden = true;
  renderQuestion('reading');
}

function questionSource(type) {
  return type === 'module' ? activeModule.questions :
    readingPack(readingTexts.find(item => item.id === $('readingSelect').value)).questions;
}

function renderQuestion(type) {
  const isModule = type === 'module';
  const state = isModule ? moduleState : readingState;
  const prefix = isModule ? 'lesson' : 'reading';
  const items = questionSource(type);
  const [question, choices, answer, explanation] = items[state.index];
  const copy = isModule ? courseCopy() : courseLabels.ky;
  const next = $(prefix + 'Next');
  const feedback = $(prefix + 'Feedback');
  const answers = $(prefix + 'Answers');
  $(prefix + 'Question').textContent = question;
  $(isModule ? 'lessonQuizProgress' : 'readingStep').textContent = courseCopy().questionN(state.index + 1);
  if (isModule) $('lessonQuestionBar').style.width = `${(state.index + Number(state.checked)) / items.length * 100}%`;
  else $('readingPoints').textContent = scorePercent(state.score, items.length);

  answers.replaceChildren();
  for (const [index, choice] of choices.entries()) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'quiz-choice';
    button.textContent = `${String.fromCharCode(65 + index)}. ${choice}`;
    button.setAttribute('aria-pressed', String(state.choice === index));
    button.disabled = state.checked;
    if (state.checked && index === answer) button.classList.add('correct');
    if (state.checked && index === state.choice && index !== answer) button.classList.add('wrong');
    button.onclick = () => {
      state.choice = index;
      for (const sibling of answers.children) sibling.setAttribute('aria-pressed', String(sibling === button));
      next.disabled = false;
    };
    answers.append(button);
  }
  feedback.hidden = !state.checked;
  feedback.textContent = state.checked ? `${state.choice === answer ? copy.correct : copy.wrong} ${explanation}` : '';
  if (state.checked) feedback.dataset.ok = String(state.choice === answer); else delete feedback.dataset.ok;
  next.textContent = !state.checked ? copy.check : state.index + 1 === items.length ? copy.finish : copy.next;
  next.disabled = state.choice === null;
}

function renderModuleResult(total) {
  const copy = courseCopy();
  $('lessonScore').textContent = scorePercent(moduleState.score, total);
  $('lessonResultMsg').textContent = moduleComplete(activeModule.id) ? copy.finished
    : meetsTestThreshold(moduleState.score, total) ? copy.passPractice : copy.tryAgain;
  $('lessonQuizProgress').textContent = '';
}

function quizNext(type) {
  if (!user) return;
  const isModule = type === 'module';
  const state = isModule ? moduleState : readingState;
  const items = questionSource(type);
  if (!state.checked) {
    if (state.choice === null) return;
    state.checked = true;
    (state.answers ||= [])[state.index] = state.choice;
    state.score += Number(state.choice === items[state.index][2]);
    renderQuestion(type);
    return;
  }
  if (++state.index < items.length) {
    state.choice = null;
    state.checked = false;
    renderQuestion(type);
    if (isModule) $('lessonQuestion').focus();
    return;
  }
  const id = isModule ? activeModule.id : $('readingSelect').value;
  const record = {kind:type, id, score:state.score, date:new Date().toISOString(), reportId:crypto.randomUUID()};
  if (isModule) record.total = items.length;
  progressData.history = [record, ...progressData.history].slice(0, 250);
  if (isModule) {
    const scores = moduleScores(id);
    const previousTotal = scores.bestTotal ?? 3;
    const bestImproved = state.score * previousTotal >= scores.best * items.length;
    progressData.modules[id] = {attempts:scores.attempts + 1, last:state.score, lastTotal:items.length,
      best:bestImproved ? state.score : scores.best, bestTotal:bestImproved ? items.length : previousTotal};
    $('lessonQuizBox').hidden = true;
    $('lessonResult').hidden = false;
    renderModuleResult(items.length);
    if (typeof window.renderQuizReview === 'function') window.renderQuizReview(items, state.answers || []);
    if (typeof window.afterLessonRender === 'function') window.afterLessonRender();
    $('lessonScore').focus();
  } else {
    $('readingScore').textContent = scorePercent(state.score, items.length);
    $('readingResultMsg').textContent = 'Окуу көнүгүүсүнүн жыйынтыгы сакталды.';
    $('readingQuizBox').hidden = true;
    $('readingResult').hidden = false;
  }
  saveData();
  updateSummary();
  showToast(courseCopy().savedResult);
  try { if (typeof reportCourseTask === 'function') reportCourseTask(record, items.length); }
  catch { /* The result remains on this device. */ }
  try { window.historyActivity?.test(record, items, state); } catch { /* The activity log is optional. */ }
}

function storePortfolioEntry(type, title, content, id = crypto.randomUUID()) {
  const list = progressData.portfolio;
  const index = list.findIndex(item => item.id === id);
  if (index === -1 && list.length >= 200) {
    showToast(uiText('portfolioLimit'));
    return null;
  }
  const previous = list[index];
  if (previous?.content === content && previous.title === title) return id;
  if (index !== -1) list.splice(index, 1);
  const entry = {id, type, title, content, date:new Date().toISOString(), reportId:crypto.randomUUID()};
  list.unshift(entry);
  saveData();
  try { if (typeof reportCoursePractice === 'function') reportCoursePractice(entry); }
  catch { /* The saved work remains on this device. */ }
  try { window.historyActivity?.practice(entry); } catch { /* The activity log is optional. */ }
  return id;
}
const readingTexts=[{"id":"two","ky":{"title":"Эки стандарт","text":"Орус тили 12 жылдык мектепте эки жол менен окутулат. Орус тилдүү мектепте ал окутуунун тили. Кыргыз, өзбек жана тажик тилдүү мектепте ал экинчи, расмий тил.\n\n2022-жылы Кыргыз билим берүү академиясы төрт документ чыгарган. Орус тилдүү мектеп үчүн тил стандарты 46 бет, адабият 60 бет. Экинчи тил 55 бет, орус жана дүйнөлүк адабият 39 бет. Төртөө тең Министрлер Кабинетинин 2022-жылдын 22-июлундагы №393 токтомуна таянат.\n\nСабактын натыйжасы окуучунун иши. Алгач мектептин тилин атаңыз.","questions":[["Негиз кайсы токтом?",["№393, 22.07.2022","№52, 2000-жыл гана","2014-жылкы стандарт"],0,"Төрт документ №393кө таянат."],["Орус тилдүү мектептин тил стандарты?",["46 бет","60 бет","39 бет"],0,"46 бет — тил, 60 бет — адабият."],["Натыйжа эмне?",["Окуучунун иши","Мугалимдин урааны","Мукабанын баасы"],0,"Иш көрүнөт."]]},"ru":{"title":"Два стандарта","text":"Русский язык в 12-летней школе изучают двумя путями. В школе с русским языком обучения он — язык обучения. В школе с кыргызским, узбекским и таджикским языком обучения он — второй, официальный язык.\n\nВ 2022 году Кыргызская академия образования выпустила четыре документа. Для школы с русским языком обучения стандарт языка — 46 страниц, литературы — 60. Второй язык — 55 страниц, русская и мировая литература — 39. Все четыре опираются на постановление Кабинета Министров от 22 июля 2022 года №393.\n\nРезультат урока — работа ученика. Сначала назовите язык школы.","questions":[["Какое постановление — основание?",["№393 от 22.07.2022","Только №52 2000 года","Стандарт 2014 года"],0,"Четыре документа опираются на №393."],["Стандарт языка школы с русским языком обучения?",["46 страниц","60 страниц","39 страниц"],0,"46 — язык, 60 — литература."],["Что такое результат?",["Работа ученика","Лозунг учителя","Цена обложки"],0,"Работа видна."]]}},{"id":"text","ky":{"title":"Текст жана кеп","text":"Орус тилдүү мектептин тил стандарты текстти борборго коёт. Угуу, сүйлөө, окуу жана жазуу текст аркылуу жүрөт. Эреже баарлашуу милдетинин каражаты.\n\nОкуунун төрт түрү бар: так түшүнүү, жалпы мазмун, так маалымат издөө жана эң жалпы элес. 8-класста окуучу туташ текстти таблицага айлантат.\n\nЭкинчи тилде окуучу адегенде сөздү колдонот, анан грамматикасын ачат.","questions":[["Эреже эмненин каражаты?",["Баарлашуу милдетинин","Журналдын тилкесинин","Мукабанын"],0,"Текстборбордук принцип."],["8-класс эмне кылат?",["Текстти таблицага айлантат","Текстти ыргытат","Мукабаны жаттайт"],0,"8.1.2.2."],["Экинчи тилде грамматика качан?",["Колдонгондон кийин","Текстсиз биринчи мүнөт","Такыр жок"],0,"Адегенде колдонуу."]]},"ru":{"title":"Текст и речь","text":"Стандарт языка для школ с русским языком обучения ставит текст в центр. Слушание, говорение, чтение и письмо идут через текст. Правило — средство коммуникативной задачи.\n\nЧетыре вида чтения: точное понимание, общий охват, поиск точной информации и самое общее представление. В 8 классе ученик превращает сплошной текст в таблицу.\n\nНа втором языке ученик сначала употребляет слово, затем раскрывает его грамматику.","questions":[["Правило — средство чего?",["Коммуникативной задачи","Графы журнала","Обложки"],0,"Текстоцентрический принцип."],["Что делает 8 класс?",["Превращает текст в таблицу","Выбрасывает текст","Заучивает обложку"],0,"8.1.2.2."],["Когда грамматика на втором языке?",["После употребления","В первую минуту без текста","Её нет"],0,"Сначала употребление."]]}},{"id":"mark","ky":{"title":"Критерий жана колдоо","text":"Баалоо үч түрдүү: диагностикалык, калыптандыруучу, жыйынтыктоочу. Жыйынтыктоочу баа мурунку баалардын арифметикалык орточосу эмес.\n\nОрус тилдүү мектептин тил стандартында диктант менен окуу китебинин жазуу иши 20%, баян менен тест 30%, долбоор менен презентация 30%, чыгарма менен портфолио 20%.\n\nКритерий иш башталардан мурун көрүнөт. Сөз банкы же чоң шрифт критерийди түшүрбөйт. Ал натыйжаны көрсөтүүнүн жолун ачат.","questions":[["Жыйынтык орточо арифметикабы?",["Жок","Ооба","Биринчи баа гана"],0,"Салмак башка."],["Долбоордун салмагы?",["30%","5%","70%"],0,"5-таблица."],["Колдоо эмне кылат?",["Жолду ачат, критерий ошол эле","Критерийди жашырат","Бааны жок кылат"],0,"Критерий көрүнөт."]]},"ru":{"title":"Критерий и поддержка","text":"Оценивание трёх видов: диагностическое, формативное, суммативное. Суммативная отметка — не среднее арифметическое прежних отметок.\n\nВ стандарте языка для школ с русским языком обучения диктант и письменное задание учебника весят 20%, изложение и тест — 30%, проект и презентация — 30%, сочинение и портфолио — 20%.\n\nКритерий виден до начала работы. Банк слов или крупный шрифт не снижают критерий. Они открывают способ показать результат.","questions":[["Итог — среднее арифметическое?",["Нет","Да","Только первая отметка"],0,"Вес разный."],["Вес проекта?",["30%","5%","70%"],0,"Таблица 5."],["Что делает поддержка?",["Открывает путь, критерий тот же","Прячет критерий","Отменяет отметку"],0,"Критерий виден."]]}}];const sampleTexts={"lesson":"ОРУС ТИЛИ ЖАНА АДАБИЯТ САБАГЫ (40 МҮНӨТ)\nМектептин тили:\nКласс:\nОкуучунун натыйжасы:\n1. 0–5 мүн. Үлгү.\n2. 5–25 мүн. Бир тапшырма.\n3. 25–35 мүн. Критерий.\n4. 35–40 мүн. Бир тактоо.","debug":"КЕП КЫРДААЛЫ\n1. Ким сүйлөйт.\n2. Эмне үчүн.\n3. Сылык сөз.\n4. Орой сөз болсо токтотулат.","project":"ЖАЗУУ ИШИ\nКласс:\nМектептин тили:\nКеп тиби (баяндоо / сүрөттөө / ой жүгүртүү):\n1-критерий:\n2-критерий:","rubric":"БААЛОО БАРАГЫ (9 УПАЙ)\nТема жана кеп тиби — 0–3\nНорма жана этикет — 0–3\nТүшүнүктүү кеп — 0–3"};const getJson=(store,key,fallback)=>{try{return JSON.parse(store.getItem(key))??fallback}catch{return fallback}};
const users=()=>getJson(localStorage,KEYS.users,{});const saveUsers=o=>localStorage.setItem(KEYS.users,JSON.stringify(o));const dataKey = account => KEYS.data + account.email + (account.registration ? ':' + account.registration : '');const defaultData=()=>({modules:{},history:[],settings:{dark:false,font:0,speed:'0.95'},updated:null});
const showToast=s=>{const el=$('toast');el.textContent=s;el.hidden=false;clearTimeout(showToast._t);showToast._t=setTimeout(()=>el.hidden=true,3500)};
function setTheme(isDark){document.body.classList.toggle('dark',!!isDark);$('authTheme').textContent=$('appTheme').textContent=isDark?'☀':'☾'}
function tab(mode){let reg=mode==='register';$('loginForm').hidden=reg;$('registerForm').hidden=!reg;$('loginTab').setAttribute('aria-selected',String(!reg));$('registerTab').setAttribute('aria-selected',String(reg));$('authTitle').textContent=reg?'Жаңы мугалимди каттоо':'Курска кирүү';$('authIntro').textContent=reg?'Өзүңүз жөнүндө маалымат толтуруңуз. Каттоо ушул браузерде сакталат.':'Аты-жөнүңүз же электрондук почтаңыз жана сыр сөзүңүз менен кириңиз.';$('loginError').textContent='';$('regError').textContent='';$('loginTab').tabIndex=reg?-1:0;$('registerTab').tabIndex=reg?0:-1}
$('loginTab').onclick = () => tab('login');
$('registerTab').onclick = () => tab('register');
for (const id of ['loginTab', 'registerTab']) {
  $(id).addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const target = event.key === 'Home' ? 'loginTab' : event.key === 'End' ? 'registerTab' :
      id === 'loginTab' ? 'registerTab' : 'loginTab';
    $(target).focus();
    $(target).click();
  });
}
const serverMode = document.querySelector('meta[name="history-mode"]').content === 'server';
/**
 * Жарыяланган Apps Script веб-колдонмосу. Кирүү абалы ушул даректен окулат,
 * каттоо менен жыйынтык да ушул дарекке жазылат. Даректи алмаштырбаңыз.
 */
const HISTORY_ADMIN_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbz_uQlwub1I2hbHWoQi-YTh8w6tW2kqSHKDMYVx8qrPslKGFTOFRSKQkB9A-PuuLCoj/exec?course=orus-tili';
const ACCESS_CACHE_KEY = 'orustili_access_v1';
const ACCESS_VALUES = new Set(['approved', 'pending', 'removed', 'unknown']);
const uiCopy = {
  connectionFailed: ['Сервер менен байланыш үзүлдү. Кайра аракет кылыңыз.', 'Связь с сервером прервалась. Попробуйте ещё раз.'],
  serverError: ['Серверде ката кетти. Кайра аракет кылыңыз.', 'Произошла ошибка сервера. Попробуйте ещё раз.'],
  signedOut: ['Кирүү мөөнөтү аяктады. Өзгөртүүлөрдү экспорттоп, кайра кириңиз.', 'Сеанс завершился. Экспортируйте изменения и войдите снова.'],
  badLogin: ['Логин же сыр сөз туура эмес. Атыңыз менен кире албасаңыз, электрондук почтаңызды жазыңыз.', 'Неверный логин или пароль. Если вход по имени не получается, введите электронную почту.'],
  recoveryInvalid: ['Код жараксыз же мөөнөтү өтүп кеткен.', 'Код недействителен или срок его действия истёк.'],
  adminOnly: ['Бул бөлүм администрация үчүн.', 'Этот раздел доступен администратору.'],
  accountExists: ['Бул электрондук почта менен аккаунт мурда түзүлгөн.', 'Учётная запись с этим адресом уже существует.'],
  accessPending: ['Каттоо кабыл алынды, администрация тастыктагандан кийин курс ачылат.', 'Заявка принята. Курс откроется после подтверждения администрацией.'],
  accountRemoved: ['Бул каттоо жабылган. Жаңы катталуу үчүн «Катталуу» бөлүмүн ачыңыз.', 'Эта регистрация закрыта. Для новой заявки откройте раздел «Регистрация».'],
  accountReplaced: ['Бул почтага жаңы каттоо түзүлгөн. Жаңы катталган браузерден кириңиз же администраторго кайрылыңыз.', 'Для этой почты создана новая регистрация. Войдите в браузере, где вы подали заявку, или обратитесь к администратору.'],
  reregisterUnavailable: ['Кайра катталуу кызматы азыр жеткиликсиз. Администраторго кайрылыңыз.', 'Повторная регистрация сейчас недоступна. Обратитесь к администратору.'],
  accessUnconfirmed: ['Кирүү абалы текшерилген жок. Байланышты текшерип, кайра аракет кылыңыз.', 'Не удалось проверить статус доступа. Проверьте связь и попробуйте ещё раз.'],
  invalidData: ['Берилген маалыматты текшериңиз.', 'Проверьте введённые данные.'],
  tooMany: ['Аракет өтө көп болду. 15 мүнөттөн кийин кайра байкап көрүңүз.', 'Слишком много попыток. Попробуйте через 15 минут.'],
  syncConflict: ['Маалымат башка терезеден же түзмөктөн өзгөрдү. Бул терезедеги өзгөртүүлөрдү экспорттоп, анан баракты жаңылаңыз.', 'Данные изменились в другом окне или на другом устройстве. Экспортируйте изменения из этого окна и обновите страницу.'],
  storageFailed: ['Браузер маалыматты сактай алган жок. Бош орунду жана браузердин жөндөөлөрүн текшериңиз.', 'Браузеру не удалось сохранить данные. Проверьте свободное место и настройки браузера.'],
  retrySave: ['Кайра сактоо', 'Повторить сохранение'],
  exportCopy: ['Көчүрмөнү экспорттоо', 'Экспортировать копию'],
  localStats: ['Жыйынтыктар ушул браузердеги аккаунтуңузга сакталат.', 'Результаты сохраняются в вашей учётной записи в этом браузере.'],
  serverStats: ['Ушул эле серверге башка түзмөктөн кирсеңиз, жыйынтыктарыңыз жеткиликтүү болот.', 'Ваши результаты доступны при входе на тот же сервер с другого устройства.'],
  importLabel: ['Көчүрмөдөн калыбына келтирүү', 'Восстановить из копии'],
  importHelp: ['Ушул эле электрондук почта менен экспорттолгон JSON көчүрмөсүн тандаңыз.', 'Выберите JSON-копию, экспортированную с той же электронной почтой.'],
  importInvalid: ['Көчүрмө жараксыз же башка аккаунтка таандык.', 'Копия повреждена или относится к другой учётной записи.'],
  importConfirm: ['Учурдагы прогресс, жөндөөлөр жана сакталган иштер көчүрмөдөгү маалыматка алмаштырылсынбы?', 'Заменить текущие результаты, настройки и сохранённые работы данными из копии?'],
  importDone: ['Көчүрмө калыбына келтирилди.', 'Данные восстановлены из копии.'],
  portfolioLimit: ['200гө чейин иш сактай аласыз.', 'Можно сохранить до 200 работ.'],
  speechUnavailable: ['Бул браузер үн чыгарып окууну колдобойт.', 'Этот браузер не поддерживает чтение вслух.'],
  speechNoVoice: ['Түзмөктөн ушул тилге ылайыктуу үн табылган жок.', 'На устройстве не найден голос для этого языка.'],
  speechReady: ['Үн чыгарып окуу башталды.', 'Чтение вслух началось.'],
  speechDone: ['Текст окулуп бүттү.', 'Чтение текста завершено.'],
  speechStopped: ['Окуу токтотулду.', 'Чтение остановлено.'],
  speechFailed: ['Текстти окуу үзгүлтүккө учурады.', 'Не удалось прочитать текст вслух.'],
};
const uiText = key => (uiCopy[key] || uiCopy.serverError)[window.historyLanguage === 'ru' ? 1 : 0];
let revision = 0;
let dirty = false;
let syncTask = null;
let syncError = '';
let loggingOut = false;
let authPending = false;

function normalizeEmail(value) {
  return value.trim().toLowerCase();
}

function normalizeLoginName(value) {
  return value.normalize('NFKC').trim().replace(/\s+/gu, ' ').toLowerCase();
}

function findLocalAccount(accounts, identifier) {
  const email = normalizeEmail(identifier);
  if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/u.test(email)) {
    return Object.hasOwn(accounts, email) ? accounts[email] : null;
  }
  const name = normalizeLoginName(identifier);
  const matches = Object.values(accounts).filter(account => normalizeLoginName(account.name) === name);
  return matches.length === 1 ? matches[0] : null;
}

function readLocalSession(value) {
  try {
    return JSON.parse(value);
  } catch {
    return {email:value, epoch:''};
  }
}

async function request(path, method = 'GET', body) {
  let response;
  try {
    response = await fetch('/api/' + path, {
      method,
      headers: body === undefined ? {} : {'Content-Type': 'application/json'},
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw Error('connectionFailed');
  }
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw Error(result.error || 'serverError');
  return result;
}

function authError(error) {
  return Object.hasOwn(uiCopy, error.message) ? uiText(error.message) : uiText('storageFailed');
}

function randomSalt() {
  return [...crypto.getRandomValues(new Uint8Array(16))].map(n => n.toString(16).padStart(2, '0')).join('');
}

async function passwordHash(password, salt) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({name: 'PBKDF2', hash: 'SHA-256',
    salt: encoder.encode(salt), iterations: 120000}, key, 256);
  return [...new Uint8Array(bits)].map(n => n.toString(16).padStart(2, '0')).join('');
}

function resetPasswordFields(form) {
  form.querySelectorAll('[data-pass]').forEach(button => {
    button.dataset.pass.split(/\s+/).map(id => $(id)).filter(Boolean).forEach(input => {
      input.type = 'password';
      input.value = '';
    });
    button.textContent = 'Көрүү';
    button.setAttribute('aria-pressed', 'false');
  });
}

let accessNoticeTimer = null;
function showAccessNotice(key, automatic = false) {
  const notice = $('accessNotice');
  if (!notice) return;
  clearTimeout(accessNoticeTimer);
  accessNoticeTimer = null;
  if (key === 'accessPending' && automatic) {
    clearAccessNotice();
    return;
  }
  notice.dataset.accessKey = key;
  notice.textContent = uiText(key);
  notice.hidden = false;
  if (key === 'accessPending') {
    const form = $('registerForm') && !$('registerForm').hidden ? $('registerForm') : $('loginForm');
    const button = form && form.querySelector('[type=submit]');
    if (button) button.after(notice);
    notice.setAttribute('role', 'status');
    notice.removeAttribute('tabindex');
    accessNoticeTimer = setTimeout(() => {
      if (notice.dataset.accessKey === 'accessPending') clearAccessNotice();
    }, 10000);
    return;
  }
  restoreAccessNoticePosition(notice);
  try { notice.focus({preventScroll:true}); } catch { /* The message is still announced. */ }
}

function restoreAccessNoticePosition(notice) {
  const login = $('loginForm');
  if (login && login.parentNode && (notice.nextElementSibling !== login || notice.parentNode !== login.parentNode)) {
    login.parentNode.insertBefore(notice, login);
  }
  notice.setAttribute('role', 'alert');
  notice.setAttribute('tabindex', '-1');
}

function clearAccessNotice() {
  const notice = $('accessNotice');
  if (!notice) return;
  clearTimeout(accessNoticeTimer);
  accessNoticeTimer = null;
  notice.hidden = true;
  notice.textContent = '';
  delete notice.dataset.accessKey;
  restoreAccessNoticePosition(notice);
}

function courseAccessBlock(access) {
  if (access === 'approved') return '';
  if (access === 'removed') return 'accountRemoved';
  if (access === 'unavailable') return 'accessUnconfirmed';
  return 'accessPending';
}

function readAccessCache(email, registration) {
  try {
    const saved = JSON.parse(localStorage.getItem(ACCESS_CACHE_KEY) || '{}');
    const value = saved?.[registration ? email + ':' + registration : email];
    return ACCESS_VALUES.has(value) ? value : '';
  } catch {
    return '';
  }
}

function writeAccessCache(email, access, registration) {
  if (!ACCESS_VALUES.has(access)) return;
  try {
    const saved = JSON.parse(localStorage.getItem(ACCESS_CACHE_KEY) || '{}');
    const next = saved && typeof saved === 'object' ? saved : {};
    next[registration ? email + ':' + registration : email] = access;
    localStorage.setItem(ACCESS_CACHE_KEY, JSON.stringify(next));
  } catch { /* The next successful read can be remembered. */ }
}

function courseAdminUrl(action, email, callback, registration) {
  const url = new URL(String(HISTORY_ADMIN_WEB_APP_URL || '').trim());
  if (url.protocol !== 'https:') throw new Error('accessUnconfirmed');
  url.searchParams.set('action', action);
  url.searchParams.set('email', email);
  if (registration) url.searchParams.set('registration', registration);
  if (callback) url.searchParams.set('callback', callback);
  return url.href;
}

function parseAccessPayload(data) {
  const access = data && data.access;
  if (data && data.ok === true && ACCESS_VALUES.has(access)) {
    return {access, registrationGate:data.registrationGate === 1, replaced:data.replaced === true};
  }
  throw new Error('accessUnconfirmed');
}

const RESET_VALUES = new Set(['allowed', 'denied', 'removed', 'unknown']);

function parseResetPayload(data) {
  const reset = data && data.reset;
  if (data && data.ok === true && RESET_VALUES.has(reset)) return reset;
  throw new Error('accessUnconfirmed');
}

async function loadAdminByFetch(action, email, parse, registration) {
  let response;
  try {
    response = await fetch(courseAdminUrl(action, email, null, registration), {
      method: 'GET',
      cache: 'no-store',
      referrerPolicy: 'no-referrer',
      redirect: 'follow',
      signal: AbortSignal.timeout(12000),
    });
  } catch (error) {
    error.transport = true;
    throw error;
  }
  if (!response.ok) {
    const error = new Error('accessUnconfirmed');
    error.transport = true;
    throw error;
  }
  try {
    return parse(await response.json());
  } catch (error) {
    if (error.message === 'accessUnconfirmed') throw error;
    error.transport = true;
    throw error;
  }
}

function loadAdminByScript(action, email, parse, prefix, registration) {
  const callback = prefix + [...crypto.getRandomValues(new Uint8Array(16))]
    .map(n => n.toString(16).padStart(2, '0')).join('');
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    let settled = false;
    const timer = setTimeout(() => finish(new Error('accessUnconfirmed')), 12000);
    function finish(error, value) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { delete window[callback]; } catch { /* The callback name is ours. */ }
      script.remove();
      if (error) reject(error);
      else resolve(value);
    }
    window[callback] = data => {
      try { finish(null, parse(data)); }
      catch (error) { finish(error); }
    };
    script.onerror = () => finish(new Error('accessUnconfirmed'));
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = courseAdminUrl(action, email, callback, registration);
    document.head.append(script);
  });
}

async function readAdminValue(action, email, parse, prefix, registration) {
  try {
    return await loadAdminByFetch(action, email, parse, registration);
  } catch (error) {
    if (!error?.transport) throw error;
    return loadAdminByScript(action, email, parse, prefix, registration);
  }
}

function readRemoteAccess(email, registration) {
  if (!String(HISTORY_ADMIN_WEB_APP_URL || '').trim()) {
    return Promise.resolve({access:'approved', registrationGate:true, replaced:false});
  }
  return readAdminValue('access', email, parseAccessPayload, 'historyAccess_', registration);
}

function readResetPermission(email, registration) {
  return readAdminValue('reset', email, parseResetPayload, 'historyReset_', registration);
}

async function decideCourseAccess(account) {
  const email = normalizeEmail(account.email);
  try {
    const {access, registrationGate} = await readRemoteAccess(email, account.registration);
    if (account.registration && !registrationGate) return 'unavailable';
    writeAccessCache(email, access, account.registration);
    return access;
  } catch {
    return readAccessCache(email, account.registration) || 'unavailable';
  }
}

function withBrowserAccounts(action) {
  return navigator.locks ? navigator.locks.request('orustili-recovery', action) : action();
}

function saveBrowserAccount(account) {
  const accounts = users();
  accounts[account.email] = account;
  saveUsers(accounts);
}

async function registerBrowserAccount(email, name, school, password) {
  return withBrowserAccounts(async () => {
    const existing = users()[email];
    const current = await readRemoteAccess(email, existing?.registration).catch(() => {
      throw Error('accessUnconfirmed');
    });
    if (existing?.registration && !current.registrationGate) throw Error('reregisterUnavailable');
    writeAccessCache(email, current.access, existing?.registration);
    if (current.replaced) throw Error('accountReplaced');

    if (existing?.reregistrationPending && ['pending', 'approved'].includes(current.access)) {
      if (await passwordHash(password, existing.salt) !== existing.hash) throw Error('accountExists');
      const account = {...existing};
      delete account.reregistrationPending;
      saveBrowserAccount(account);
      return {account, access:current.access};
    }

    const replacing = current.access === 'removed';
    if (replacing && !current.registrationGate) throw Error('reregisterUnavailable');
    if (!replacing && existing) throw Error('accountExists');
    const salt = randomSalt();
    const hash = await passwordHash(password, salt);
    const account = {email, name, school, salt, hash, created:new Date().toISOString()};
    if (!replacing) {
      saveBrowserAccount(account);
      return {account, access:current.access};
    }

    account.registration = existing?.reregistrationPending ? existing.registration : randomSalt();
    account.sessionEpoch = randomSalt();
    account.reregistrationPending = true;
    saveBrowserAccount(account);
    const url = historyAdminWebAppUrl();
    if (!url) throw Error('accessUnconfirmed');
    try {
      await submitAdminForm(url, {action:'reregister', email, name, school, registration:account.registration});
    } catch { /* A fresh read can confirm a request whose response was interrupted. */ }
    const result = await readRemoteAccess(email, account.registration).catch(() => {
      throw Error('accessUnconfirmed');
    });
    if (result.replaced) throw Error('accountReplaced');
    if (!result.registrationGate || !['pending', 'approved'].includes(result.access)) throw Error('accessUnconfirmed');
    delete account.reregistrationPending;
    saveBrowserAccount(account);
    writeAccessCache(email, result.access, account.registration);
    return {account, access:result.access};
  });
}

function queueUnknownRegistration(account) {
  const send = () => {
    if (typeof reportCourseRegistration === 'function') reportCourseRegistration(account);
  };
  if (typeof reportCourseRegistration === 'function' || document.readyState === 'complete') send();
  else window.addEventListener('load', send, {once: true});
}

async function submitAuth(event, registering) {
  event.preventDefault();
  if (authPending) return;
  const form = event.currentTarget;
  const error = $(registering ? 'regError' : 'loginError');
  const prefix = registering ? 'reg' : 'login';
  const identifier = $(prefix + 'Email').value.trim();
  const email = normalizeEmail(identifier);
  const password = $(prefix + 'Pass').value;
  const name = $('regName').value.trim();
  const school = $('regSchool').value.trim();
  error.textContent = '';
  clearAccessNotice();
  if (registering && (name.length < 2 || !school || !email)) {
    error.textContent = 'Бардык талааларды туура толтуруңуз.';
    return;
  }
  if (registering && password.length < 8) {
    error.textContent = 'Сыр сөз кеминде 8 белгиден турушу керек.';
    return;
  }
  if (registering && password !== $('regConfirm').value) {
    error.textContent = 'Эки сыр сөз дал келген жок.';
    return;
  }
  const button = form.querySelector('[type=submit]');
  button.disabled = true;
  authPending = true;
  try {
    if (serverMode) {
      const result = await request(registering ? 'register' : 'login', 'POST',
        registering ? {email, password, name, school} : {identifier, password});
      openApp(result.user, result.progress, result.revision);
      try { window.historyActivity?.session('login'); } catch { /* The activity log is optional. */ }
      if (registering) showToast('Каттоо ийгиликтүү бүттү!');
    } else if (registering) {
      const {account, access} = await registerBrowserAccount(email, name, school, password);
      if (access === 'approved') {
        openApp(account);
        try { window.historyActivity?.session('login'); } catch { /* The activity log is optional. */ }
        showToast('Каттоо ийгиликтүү бүттү!');
      } else {
        if (access === 'unknown') queueUnknownRegistration(account);
        resetPasswordFields(form);
        $('regConfirm').value = '';
        showAccessNotice('accessPending');
      }
    } else {
      const accounts = users();
      const account = findLocalAccount(accounts, identifier);
      if (!account || await passwordHash(password, account.salt) !== account.hash) throw Error('badLogin');
      const latest = users()[account.email];
      if (!latest || latest.hash !== account.hash) throw Error('badLogin');
      const access = await decideCourseAccess(latest);
      const block = courseAccessBlock(access);
      if (block) {
        if (access === 'unknown') queueUnknownRegistration(latest);
        if (access === 'removed') {
          try { sessionStorage.removeItem(KEYS.session); try { localStorage.removeItem(KEYS.session + ':pinremember'); localStorage.removeItem(KEYS.session + ':pinremember-generation'); } catch (e) { /* Storage may be unavailable. */ } } catch { /* The notice explains the block. */ }
        }
        throw Error(block);
      }
      openApp(latest);
      try { window.historyActivity?.session('login'); } catch { /* The activity log is optional. */ }
    }
  } catch (failure) {
    if (['accessPending', 'accountRemoved', 'accessUnconfirmed'].includes(failure.message)) showAccessNotice(failure.message);
    else error.textContent = authError(failure);
  } finally {
    authPending = false;
    button.disabled = false;
  }
}

$('registerForm').onsubmit = event => submitAuth(event, true);
$('loginForm').onsubmit = event => submitAuth(event, false);
$('authTheme').onclick = () => setTheme(!document.body.classList.contains('dark'));
document.querySelectorAll('[data-pass]').forEach(button => {
  button.setAttribute('aria-pressed', 'false');
  button.onclick = () => {
    const inputs = button.dataset.pass.split(/\s+/).map(id => $(id)).filter(Boolean);
    const showing = inputs[0].type === 'password';
    inputs.forEach(input => { input.type = showing ? 'text' : 'password'; });
    button.textContent = showing ? 'Жашыруу' : 'Көрүү';
    button.setAttribute('aria-pressed', String(showing));
  };
});

function renderSyncStatus() {
  $('syncNotice').hidden = !syncError;
  $('syncMessage').textContent = syncError ? uiText(syncError) : '';
  $('syncRetry').textContent = uiText('retrySave');
  $('syncRetry').hidden = syncError === 'syncConflict' || syncError === 'signedOut';
  $('syncExport').textContent = uiText('exportCopy');
}

function syncProgress() {
  if (syncTask) return syncTask;
  syncError = '';
  renderSyncStatus();
  syncTask = (async () => {
    while (dirty) {
      const snapshot = JSON.parse(JSON.stringify(progressData));
      dirty = false;
      try {
        const result = await request('progress', 'PUT', {email:user.email, revision, progress:snapshot});
        revision = result.revision;
      } catch (error) {
        dirty = true;
        syncError = error.message;
        renderSyncStatus();
        return false;
      }
    }
    return true;
  })().finally(() => { syncTask = null; });
  return syncTask;
}

function flushProgress() {
  if (serverMode) return syncProgress();
  try {
    localStorage.setItem(dataKey(user), JSON.stringify(progressData));
    dirty = false;
    syncError = '';
  } catch {
    syncError = 'storageFailed';
  }
  renderSyncStatus();
  return Promise.resolve(!dirty);
}

function saveData() {
  if (!user) return;
  progressData.updated = new Date().toISOString();
  dirty = true;
  if (syncError !== 'syncConflict' && syncError !== 'signedOut') void flushProgress();
}

function normalizedData(value) {
  const data = value && typeof value === 'object' ? value : {};
  const defaults = defaultData();
  const settings = {...defaults.settings, ...data.settings};
  if (settings.speed === '.95') settings.speed = '0.95';
  return {...defaults, ...data, settings,
    modules: data.modules || {}, history: Array.isArray(data.history) ? data.history : [],
    portfolio: Array.isArray(data.portfolio) ? data.portfolio : []};
}

function renderUser() {
  $('headerName').textContent = $('sideName').textContent = user.name;
  $('sideSchool').textContent = user.school;
  $('avatar').textContent = (user.name || 'М')[0].toUpperCase();
  $('welcomeName').textContent = user.name.split(/\s+/)[0];
}

function applySettings() {
  setTheme(progressData.settings.dark);
  document.documentElement.style.setProperty('--fontPlus', (Number(progressData.settings.font) || 0) + 'px');
}

function openApp(account, serverProgress, startRevision = 0) {
  clearAccessNotice();
  user = account;
  progressData = normalizedData(serverMode ? serverProgress : getJson(localStorage, dataKey(account), null));
  revision = startRevision;
  syncError = '';
  dirty = false;
  if (!serverMode) {
    try {
      localStorage.removeItem('chyi_pin_logged_out_v1');
    } catch { /* Storage may be unavailable. */ }
    try {
      sessionStorage.setItem(KEYS.session, JSON.stringify({email:account.email, epoch:account.sessionEpoch ?? ''}));
      try { sessionStorage.setItem(KEYS.session + ':pinremember-generation', localStorage.getItem('chyi_pin_logout_generation_v1') || ''); localStorage.setItem(KEYS.session + ':pinremember', JSON.stringify({email:account.email, epoch:account.sessionEpoch ?? ''})); localStorage.setItem(KEYS.session + ':pinremember-generation', localStorage.getItem('chyi_pin_logout_generation_v1') || ''); } catch { /* Session storage still works. */ }
    } catch { /* This page session can continue. */ }
  }
  $('loginForm').reset();
  $('registerForm').reset();
  resetPasswordFields($('loginForm'));
  resetPasswordFields($('registerForm'));
  $('authGate').hidden = true;
  $('app').hidden = false;
  renderUser();
  renderSyncStatus();
  applySettings();
  setupNav();
  setupReading();
  go('home');
  try { if (typeof syncCourseAdminReport === 'function') syncCourseAdminReport(); }
  catch { /* Sign-in still opens the course. */ }
}

async function logout() {
  if (loggingOut) return;
  loggingOut = true;
  clearAccessNotice();
  try {
    if (syncError === 'signedOut' || syncError === 'syncConflict') {
      if (dirty && !confirm(window.historyLanguage === 'ru'
        ? 'Выйти и закрыть несохранённые изменения в этом окне?'
        : 'Бул терезедеги сакталбаган өзгөртүүлөрдү жаап, аккаунттан чыгасызбы?')) return;
    } else {
      while (dirty || syncTask) {
        if (!await flushProgress()) return;
      }
    }
    if (serverMode) await request('logout', 'POST', {email:user.email});
    else {
      try { sessionStorage.removeItem(KEYS.session); try { localStorage.removeItem(KEYS.session + ':pinremember'); localStorage.removeItem(KEYS.session + ':pinremember-generation'); } catch (e) { /* Storage may be unavailable. */ } } catch { /* This page session can close. */ }
    }
    try {
      localStorage.setItem('chyi_pin_logged_out_v1', '1');
      localStorage.setItem('chyi_pin_logout_generation_v1', String(Date.now()) + '-' + Math.random().toString(36).slice(2));
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i);
        if (k && (k.endsWith(':pinremember') || k.endsWith(':pinremember-generation') || k.endsWith(':pincache'))) localStorage.removeItem(k);
      }
      localStorage.removeItem('chyi_pin_auth_v1');
    } catch { /* Storage may be unavailable. */ }
    stopVoice();
    user = progressData = activeModule = moduleState = readingState = null;
    dirty = false;
    syncError = '';
    $('toast').hidden = true;
    document.dispatchEvent(new Event('history:logout'));
    $('app').hidden = true;
    $('authGate').hidden = false;
    tab('login');
    window.scrollTo(0, 0);
  } catch (error) {
    showToast(authError(error));
  } finally {
    loggingOut = false;
  }
}

let courseAccessGeneration = 0;
async function recheckCourseAccess() {
  if (serverMode || !user || loggingOut) return;
  const account = user;
  const generation = ++courseAccessGeneration;
  const access = await decideCourseAccess(account);
  if (generation !== courseAccessGeneration || user !== account || loggingOut) return;
  if (access === 'approved' || access === 'unavailable') return;
  const key = courseAccessBlock(access) || 'accessPending';
  if (access === 'removed') {
    try { sessionStorage.removeItem(KEYS.session); try { localStorage.removeItem(KEYS.session + ':pinremember'); localStorage.removeItem(KEYS.session + ':pinremember-generation'); } catch (e) { /* Storage may be unavailable. */ } } catch { /* logout clears it too */ }
  }
  await logout();
  if (!user) showAccessNotice(key, true);
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') void recheckCourseAccess();
});
window.addEventListener('pageshow', () => { void recheckCourseAccess(); });
document.addEventListener('history:language', () => {
  const notice = $('accessNotice');
  if (notice && !notice.hidden && notice.dataset.accessKey) notice.textContent = uiText(notice.dataset.accessKey);
  if (user && $('readingSelect') && $('readingSelect').options.length) updateReadingText();
});

function renderModeCopy() {
  $('statsModeHint').textContent = uiText(serverMode ? 'serverStats' : 'localStats');
  $('importLabel').textContent = uiText('importLabel');
  $('importHelp').textContent = uiText('importHelp');
  renderSyncStatus();
}

$('syncRetry').onclick = () => void flushProgress();
$('syncExport').onclick = () => $('exportBtn').click();
tab('login');
window.addEventListener('beforeunload', event => {
  if (dirty || syncTask) {
    event.preventDefault();
    event.returnValue = true;
  }
});

$('headerLogout').onclick=logout;$('profileLogout').onclick=logout;$('topProfile').onclick=()=>go('profile');$('appTheme').onclick=()=>{const dark=!document.body.classList.contains('dark');setTheme(dark);progressData.settings.dark=dark;saveData()};
function setupNav() {
  for (const menuId of ['mobileNav', 'desktopNav']) {
    const menu = $(menuId);
    menu.replaceChildren();
    for (const [id, icon, title] of navItems) {
      if (id === 'admin' && (!serverMode || !user.admin)) continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'nav-item';
      button.dataset.target = id;
      button.innerHTML = '<span class="nav-icon" aria-hidden="true"></span><span></span>';
      const svgIcon = window.navIconSvg && window.navIconSvg[id];
      if (svgIcon) button.firstChild.innerHTML = svgIcon; else button.firstChild.textContent = icon;
      button.lastChild.textContent = title;
      button.onclick = () => go(id);
      menu.append(button);
    }
  }
}

function go(id) {
  if (!user || (id === 'admin' && (!serverMode || !user.admin))) return;
  const target = $('screen-' + id);
  if (!target) return;
  if (screen === 'reading' && id !== 'reading') stopVoice();
  screen = id;
  document.querySelectorAll('.screen').forEach(section => { section.hidden = section !== target; });

  const parent = {lesson:$('lessonBack').dataset.go, reading:'modules', profile:'settings'};
  document.querySelectorAll('[data-target]').forEach(button => {
    if (button.dataset.target === (parent[id] || id)) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  const subpages = {lesson:activeModule?.title || 'Сабак', reading:'Окуу көнүгүүсү', profile:'Менин профилим'};
  const title = subpages[id] || navItems.find(item => item[0] === id)?.[2] || 'Башкы бет';
  $('screenTitle').textContent = title;
  $('crumb').textContent = title.toUpperCase();
  if (id === 'home' || id === 'modules') renderModules();
  if (id === 'assessment') renderAssessment();
  if (id === 'stats') renderStats();
  if (id === 'settings') renderSettings();
  if (id === 'profile') renderProfile();
  document.dispatchEvent(new Event('history:screen'));
  window.scrollTo({top:0, behavior:'instant'});
}
document.querySelectorAll('[data-go]').forEach(el=>el.onclick=()=>go(el.dataset.go));document.querySelectorAll('[data-open-module]').forEach(el=>el.onclick=()=>openModule(el.dataset.openModule));
$('lessonNext').onclick=()=>quizNext('module');$('lessonRetry').onclick=resetModuleQuiz;$('readingNext').onclick=()=>quizNext('reading');$('readingRetry').onclick=resetReadingQuiz;
function readingPack(item){return item[courseLanguage()]||item.ky}function setupReading(){$('readingSelect').replaceChildren();readingTexts.forEach(item=>{const option=new Option(readingPack(item).title,item.id);$('readingSelect').appendChild(option)});updateReadingText();}
function updateReadingText(){stopVoice();$('speechMsg').textContent='';const pack=readingPack(readingTexts.find(x=>x.id===$('readingSelect').value));$('readingStory').textContent=pack.text;[...$('readingSelect').options].forEach((opt,i)=>{opt.textContent=readingPack(readingTexts[i]).title});resetReadingQuiz()}
$('readingSelect').onchange=updateReadingText;
function stopVoice(){voice=null;if('speechSynthesis'in window)speechSynthesis.cancel()}
function speechStatus(key) { $('speechMsg').textContent = key ? uiText(key) : ''; }
$('speakBtn').onclick = () => {
  if (!('speechSynthesis' in window)) { speechStatus('speechUnavailable'); return; }
  stopVoice();
  const lang = window.historyLanguage === 'ru' ? 'ru' : 'ky';
  const available = speechSynthesis.getVoices().find(item => item.lang.toLowerCase().split(/[-_]/)[0] === lang);
  if (!available) { speechStatus('speechNoVoice'); return; }
  const utterance = new SpeechSynthesisUtterance($('readingStory').textContent);
  utterance.voice = available;
  utterance.lang = available.lang;
  utterance.rate = Number(progressData.settings.speed) || .95;
  utterance.onstart = () => { if (voice === utterance) speechStatus('speechReady'); };
  utterance.onend = () => { if (voice === utterance) { voice = null; speechStatus('speechDone'); } };
  utterance.onerror = () => { if (voice === utterance) { voice = null; speechStatus('speechFailed'); } };
  voice = utterance;
  speechSynthesis.speak(utterance);
};
$('stopSpeakBtn').onclick = () => { stopVoice(); speechStatus('speechStopped'); };
window.addEventListener('pagehide', stopVoice);
function timeLabel(d){return new Date(d).toLocaleString('ru-RU',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false})}
function renderStats(){const count=completeCount(),avg=averageScore(),rs=progressData.history.filter(x=>x.kind==='reading').length+(Array.isArray(progressData.pythonPassed)?progressData.pythonPassed.length:0),ms=progressData.history.filter(x=>x.kind==='module').length;$('statDone').textContent=count+'/'+modules.length;$('statAverage').textContent=avg===null?'—':avg+'%';$('statQuizzes').textContent=ms;$('statReading').textContent=rs;const chart=$('statsChart'),history=$('statsHistory');chart.replaceChildren();history.replaceChildren();modules.forEach(m=>{const p=moduleScores(m.id),row=document.createElement('div');row.className='chartline';const label=document.createElement('span');label.textContent=m.title;label.title=m.title;const track=document.createElement('div');track.className='progress';const bar=document.createElement('i');bar.style.width=p.best/(p.bestTotal??3)*100+'%';track.append(bar);const val=document.createElement('b');val.textContent=p.attempts?scorePercent(p.best,p.bestTotal??3):'—';row.append(label,track,val);chart.append(row)});if(!progressData.history.length){const empty=document.createElement('p');empty.className='empty';empty.textContent='Азырынча жыйынтык жок. Модул же окуу көнүгүүсүн аяктаңыз.';history.append(empty)}else progressData.history.slice(0,9).forEach(item=>{const row=document.createElement('div'),label=document.createElement('div'),name=document.createElement('b'),date=document.createElement('div'),points=document.createElement('b');row.className='event';name.textContent=item.kind==='module'?(modules.find(m=>m.id===item.id)?.title||'Модуль'):(readingTexts.find(t=>t.id===item.id)?.title||'Окуу көнүгүүсү');date.className='muted-tag';date.textContent=timeLabel(item.date);points.textContent=scorePercent(item.score,item.total??3);label.append(name,date);row.append(label,points);history.append(row)})}
const assessmentModuleId = 'assess';

function renderAssessment() {
  const topic = modules.find(unit => unit.id === assessmentModuleId);
  $('assessmentTopics').replaceChildren(...courseUnit(topic).visuals.map(studyFigure));
  const score = moduleScores(assessmentModuleId);
  const ru = courseLanguage() === 'ru';
  $('assessmentScore').textContent = score.attempts
    ? `${ru ? 'Лучший результат' : 'Эң жакшы жыйынтык'}: ${scorePercent(score.best, score.bestTotal ?? 3)}`
    : (ru ? 'Тест ещё не пройден' : 'Тест тапшырыла элек');
  $('assessmentWork').textContent = practiceRecord(assessmentModuleId)
    ? courseCopy().practiceSaved
    : (ru ? 'Работа ещё не сохранена' : 'Практикалык иш сактала элек');
}

$('assessmentQuiz').onclick = () => openModule(assessmentModuleId, {from:'assessment', heading:'lessonQuizHeading'});
$('assessmentPractice').onclick = () => openModule(assessmentModuleId, {from:'assessment', heading:'lessonPracticeTitle'});

function renderSettings() {
  const {dark, font, speed} = progressData.settings;
  $('settingDark').checked = !!dark;
  $('settingFont').value = Number(font) || 0;
  $('settingSpeed').value = speed;
  applySettings();
  $('fontIndicator').textContent = getComputedStyle($('readingStory')).fontSize;
}

$('settingDark').onchange = event => {
  progressData.settings.dark = event.target.checked;
  applySettings();
  saveData();
};
$('settingFont').oninput = event => {
  progressData.settings.font = Number(event.target.value);
  applySettings();
  $('fontIndicator').textContent = getComputedStyle($('readingStory')).fontSize;
};
$('settingFont').onchange = event => {
  $('settingFont').oninput(event);
  saveData();
};
$('settingSpeed').onchange = event => {
  progressData.settings.speed = event.target.value;
  saveData();
};
window.addEventListener('resize', () => { if (user && screen === 'settings') renderSettings(); });

function downloadText(content, filename, type = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], {type});
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement('a'), {href:url, download:filename});
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;left:-9999px';
    const previousFocus = document.activeElement;
    document.body.append(field);
    field.select();
    try { return document.execCommand('copy'); }
    finally { field.remove(); previousFocus?.focus(); }
  }
}

$('exportBtn').onclick = () => {
  if (!user) return;
  const {name, school, email} = user;
  const payload = {version:1, user:{name, school, email}, progress:progressData, exported:new Date().toISOString()};
  downloadText(JSON.stringify(payload, null, 2), 'orustili_progress_' + payload.exported.slice(0, 10) + '.json',
    'application/json;charset=utf-8');
};

function importProgress(value) {
  if (!value || typeof value !== 'object' || !value.modules || Array.isArray(value.modules)
      || typeof value.modules !== 'object' || !Array.isArray(value.history)
      || ('portfolio' in value && !Array.isArray(value.portfolio))) throw Error();
  const isInt = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
  const isText = (text, max) => typeof text === 'string' && text.trim().length > 0 && text.length <= max;
  const isDate = date => typeof date === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/.test(date)
    && Number.isFinite(Date.parse(date));
  const data = normalizedData(value);
  if (data.history.length > 250 || data.portfolio.length > 200) throw Error();
  for (const [id, score] of Object.entries(data.modules)) {
    const {bestTotal = 3, lastTotal = 3} = score ?? {};
    if (!modules.some(m => m.id === id) || !score || !isInt(score.attempts, 0, 10 ** 9)
        || ![3, 5, 10].includes(bestTotal) || ![3, 5, 10].includes(lastTotal)
        || !isInt(score.best, 0, bestTotal) || !isInt(score.last, 0, lastTotal)) throw Error();
  }
  for (const item of data.history) {
    const catalog = item?.kind === 'module' ? modules : item?.kind === 'reading' ? readingTexts : [];
    const {total = 3} = item ?? {};
    const validTotal = item?.kind === 'module' ? [3, 5, 10].includes(total) : total === 3;
    if (!catalog.some(row => row.id === item.id) || !validTotal || !isInt(item.score, 0, total) || !isDate(item.date)) throw Error();
  }
  for (const item of data.portfolio) {
    if (!item || !isText(item.id, 100) || !['lesson','project','method','reflection'].includes(item.type)
        || !isText(item.title, 160) || !isText(item.content, 3500) || !isDate(item.date)) throw Error();
  }
  if (new Set(data.portfolio.map(item => item.id)).size !== data.portfolio.length) throw Error();
  const {dark, font, speed} = data.settings;
  if (typeof dark !== 'boolean' || !isInt(font, 0, 10) || !['0.75','0.95','1.15'].includes(speed)) throw Error();
  const pythonPassed = Array.isArray(value.pythonPassed) ? [...new Set(value.pythonPassed.filter(id => typeof id === 'string' && /^[a-z]+-\d$/.test(id)))].slice(0, 100) : [];
  return {modules:data.modules, history:data.history, portfolio:data.portfolio, pythonPassed, settings:{dark, font, speed}};
}

$('importFile').onchange = async event => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file || !user) return;
  const email = user.email;
  try {
    if (file.size > 2 * 1024 * 1024) throw Error();
    const backup = JSON.parse(await file.text());
    if (normalizeEmail(backup.user.email) !== email) throw Error();
    const imported = importProgress(backup.progress);
    if (user?.email !== email || !confirm(uiText('importConfirm'))) return;
    progressData = imported;
    saveData();
    renderSettings();
    updateSummary();
    showToast(uiText('importDone'));
  } catch {
    showToast(uiText('importInvalid'));
  }
};

function renderProfile() {
  $('profileName').value = user.name;
  $('profileSchool').value = user.school;
  $('profileEmail').value = user.email;
  $('profileMessage').textContent = '';
}

$('profileForm').onsubmit = async event => {
  event.preventDefault();
  const name = $('profileName').value.trim();
  const school = $('profileSchool').value.trim();
  const message = $('profileMessage');
  if (name.length < 2 || !school) {
    message.textContent = 'Аты-жөнүңүздү жана мектепти толтуруңуз.';
    return;
  }
  const button = event.currentTarget.querySelector('[type=submit]');
  const account = user;
  button.disabled = true;
  try {
    let updated;
    if (serverMode) updated = (await request('profile', 'PATCH', {email:account.email, name, school})).user;
    else {
      const accounts = users();
      const current = accounts[account.email];
      if (!current || current.sessionEpoch !== account.sessionEpoch) throw Error('signedOut');
      accounts[account.email] = updated = {...current, name, school};
      saveUsers(accounts);
    }
    if (user !== account) return;
    user = updated;
    renderUser();
    message.textContent = 'Профиль сакталды.';
  } catch (error) {
    if (user === account) message.textContent = authError(error);
  } finally {
    button.disabled = false;
  }
};

function localizedSample(key) {
  return window.historyLanguage === 'ru' ? window.historySamplesRu[key] : sampleTexts[key];
}

for (const button of document.querySelectorAll('[data-copy]')) {
  button.onclick = async () => {
    let copied = false;
    try { copied = await copyText(localizedSample(button.dataset.copy)); } catch { /* Download remains available. */ }
    showToast(copied ? 'Үлгү көчүрүлдү' : 'Көчүрүү жеткиликсиз');
  };
  const link = document.createElement('button');
  link.type = 'button';
  link.className = 'btn secondary smallbtn';
  link.textContent = 'TXT жүктөө';
  link.onclick = () => downloadText('\ufeff' + localizedSample(button.dataset.copy), button.dataset.copy + '.txt');
  const group = document.createElement('div');
  group.className = 'btn-group';
  button.before(group);
  group.append(button, link);
}

async function restoreSession() {
  const authButtons = document.querySelectorAll('.auth-form [type=submit]');
  let saved = '';
  if (!serverMode) {
    try {
      saved = sessionStorage.getItem(KEYS.session) || localStorage.getItem(KEYS.session + ':pinremember') || '';
      const rememberedGeneration = (sessionStorage.getItem(KEYS.session) ? sessionStorage.getItem(KEYS.session + ':pinremember-generation') : null) ?? localStorage.getItem(KEYS.session + ':pinremember-generation');
      const currentGeneration = localStorage.getItem('chyi_pin_logout_generation_v1') || '';
      if (saved && ((rememberedGeneration !== null && rememberedGeneration !== currentGeneration) || localStorage.getItem('chyi_pin_logged_out_v1') === '1')) {
        sessionStorage.removeItem(KEYS.session);
        localStorage.removeItem(KEYS.session + ':pinremember');
        saved = '';
      }
    } catch { saved = ''; }
    if (!saved) return;
  }
  authPending = true;
  authButtons.forEach(button => { button.disabled = true; });
  try {
    if (serverMode) {
      const result = await request('session');
      openApp(result.user, result.progress, result.revision);
    } else {
      const session = readLocalSession(saved);
      const accounts = users();
      const account = session?.email && Object.hasOwn(accounts, session.email) && accounts[session.email];
      if (!(account && session.epoch === (account.sessionEpoch ?? ''))) {
        sessionStorage.removeItem(KEYS.session); try { localStorage.removeItem(KEYS.session + ':pinremember'); localStorage.removeItem(KEYS.session + ':pinremember-generation'); } catch (e) { /* Storage may be unavailable. */ }
        return;
      }
      const access = await decideCourseAccess(account);
      if (access === 'approved') {
        openApp(account);
        try { window.historyActivity?.session('visit'); } catch { /* The activity log is optional. */ }
      } else {
        if (access === 'removed') {
          try { sessionStorage.removeItem(KEYS.session); try { localStorage.removeItem(KEYS.session + ':pinremember'); localStorage.removeItem(KEYS.session + ':pinremember-generation'); } catch (e) { /* Storage may be unavailable. */ } } catch { /* The notice explains the block. */ }
        } else if (access === 'unknown') queueUnknownRegistration(account);
        showAccessNotice(courseAccessBlock(access), true);
      }
    }
  } catch (error) {
    if (serverMode && error.message !== 'signedOut') $('loginError').textContent = authError(error);
    else if (!serverMode) showAccessNotice('accessUnconfirmed');
  } finally {
    authPending = false;
    authButtons.forEach(button => { button.disabled = false; });
  }
}

$('clearProgressBtn').onclick=()=>{if(!confirm('Бардык тест жана окуу жыйынтыктарын тазалайсызбы? Бул аракетти артка кайтарууга болбойт.'))return;progressData.modules={};progressData.history=[];saveData();renderStats();updateSummary();showToast('Жыйынтыктар тазаланды')};
