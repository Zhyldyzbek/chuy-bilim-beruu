/* Информатика курсу: taryh/js/90-extras.js файлынан build_inf.py менен түзүлгөн. Түздөн-түз оңдобоңуз. */
/* Жаңы мүмкүнчүлүктөр: лекция, кадамдар, тесттин талдоосу, сертификат,
   «Менин жумуштарым», терминдер сөздүгү, мобилдик меню. */
(function () {
  'use strict';
  const $id = id => document.getElementById(id);
  const lang = () => (window.historyLanguage === 'ru' ? 'ru' : 'ky');
  const T = {
    ky: {
      lecture: 'Лекция', practice: 'Практикалык иш', test: 'Тест',
      prev: 'Мурунку модуль', next: 'Кийинки модуль',
      yourAnswer: 'Сиздин жообуңуз', correctAnswer: 'Туура жооп', explanation: 'Түшүндүрмө', review: 'Жоопторду талдоо',
      chars: (n, max) => `${n} / ${max} белги · кеминде 30`,
      facts: [['6', 'модуль'], ['60', 'тест суроосу'], ['6', 'практикалык иш'], ['', 'Сертификат']],
      minutes: 'мүн',
      readTime: (min, words) => `≈ ${min} мүн окуу · ${words} сөз`, toc: 'Мазмуну', expandAll: 'Баарын ачуу', collapseAll: 'Баарын жабуу',
      lecHead: 'Лекция', extras: 'Практикалык колдонмо', stepsTitle: 'Сабактын кадам-кадам мисалы', sheetTitle: 'Окуучулар үчүн жумушчу барак',
      mistakesTitle: 'Типтүү каталар', tipsTitle: 'Кеңештер', reflectTitle: 'Рефлексия жана өзүн-өзү текшерүү', readingTitle: 'Сунушталуучу адабият',
      readingNote: 'Авторлор жана аталыштар гана көрсөтүлдү. Басылышын (жылы, котормосу) китепканадан же ишенимдүү каталогдон текшериңиз.',
      totalTime: n => `Жалпы убакыт: ${n} мүн`,
      module: 'Модуль', bestTest: 'Эң жакшы жыйынтык', practiceCol: 'Практикалык иш', status: 'Абалы', action: '',
      saved: 'Сакталды', notSaved: 'Сактала элек', passed: 'Өттү', notPassed: 'Өтө элек', none: '—',
      complete: 'Аяктады', inProgress: 'Аткарылууда', notStarted: 'Башталган жок', open: 'Ачуу',
      total: 'Жалпы', average: 'Орточо',
      glossaryCount: n => `${n} термин`, glossaryEmpty: 'Термин табылган жок.',
      gateTitle: 'Сертификатка жол', gateLead: 'Сертификат алты модулдун баары аяктаганда ачылат: ар бир модулда тесттен кеминде 80% жыйынтык алып, практикалык ишти сактаңыз.',
      gateTest: 'Тест', gatePractice: 'Практика', gateDone: (d, t) => `${d} / ${t} модуль аяктады`,
      certOrg: 'Чүй облустук билим берүү институту', certTitle: 'СЕРТИФИКАТ',
      certSub: 'квалификацияны жогорулатуу курсун аяктагандыгы тууралуу',
      certText: 'төмөнкү курстун программасын толук өздөштүрүп, бардык тесттерди жана практикалык иштерди ийгиликтүү аткарды:',
      certCourse: '«Сүрөт искусство жана технологияны окутуунун теориясы жана методикасы»',
      certDate: 'Берилген күнү', certScore: 'Тесттердин орточо жыйынтыгы', certSign: 'Курстун автору', certSigner: 'Бектурганов Ж. М.',
      certId: 'Сертификаттын номери',
    },
    ru: {
      lecture: 'Лекция', practice: 'Практическая работа', test: 'Тест',
      prev: 'Предыдущий модуль', next: 'Следующий модуль',
      yourAnswer: 'Ваш ответ', correctAnswer: 'Правильный ответ', explanation: 'Пояснение', review: 'Разбор ответов',
      chars: (n, max) => `${n} / ${max} знаков · минимум 30`,
      facts: [['6', 'модулей'], ['60', 'вопросов в тестах'], ['6', 'практических работ'], ['', 'Сертификат']],
      minutes: 'мин',
      readTime: (min, words) => `≈ ${min} мин чтения · ${words} слов`, toc: 'Содержание', expandAll: 'Раскрыть всё', collapseAll: 'Свернуть всё',
      lecHead: 'Лекция', extras: 'Практическое приложение', stepsTitle: 'Пошаговый пример урока', sheetTitle: 'Рабочий лист для учеников',
      mistakesTitle: 'Типичные ошибки', tipsTitle: 'Советы', reflectTitle: 'Рефлексия и самопроверка', readingTitle: 'Рекомендуемая литература',
      readingNote: 'Указаны только авторы и названия. Выходные данные (год, перевод) уточните в библиотеке или надёжном каталоге.',
      totalTime: n => `Общее время: ${n} мин`,
      module: 'Модуль', bestTest: 'Лучший результат', practiceCol: 'Практическая работа', status: 'Статус', action: '',
      saved: 'Сохранена', notSaved: 'Не сохранена', passed: 'Пройден', notPassed: 'Не пройден', none: '—',
      complete: 'Завершён', inProgress: 'В процессе', notStarted: 'Не начат', open: 'Открыть',
      total: 'Итого', average: 'Средний',
      glossaryCount: n => `${n} терминов`, glossaryEmpty: 'Термин не найден.',
      gateTitle: 'Путь к сертификату', gateLead: 'Сертификат откроется, когда будут завершены все шесть модулей: наберите в каждом тесте не менее 80% и сохраните практическую работу.',
      gateTest: 'Тест', gatePractice: 'Практика', gateDone: (d, t) => `Завершено модулей: ${d} из ${t}`,
      certOrg: 'Чуйский областной институт образования', certTitle: 'СЕРТИФИКАТ',
      certSub: 'о прохождении курса повышения квалификации',
      certText: 'полностью освоил(а) программу курса и успешно выполнил(а) все тесты и практические работы:',
      certCourse: '«Теория и методика преподавания изобразительного искусства и технологии»',
      certDate: 'Дата выдачи', certScore: 'Средний результат тестов', certSign: 'Автор курса', certSigner: 'Бектурганов Ж. М.',
      certId: 'Номер сертификата',
    },
  };
  const t = key => T[lang()][key];
  const el = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text !== undefined && text !== null) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  const signedIn = () => typeof user !== 'undefined' && !!user && !!progressData;
  const curriculumData = () => JSON.parse($id('historyCurriculum').textContent);
  const publicData = curriculumData();

  /* ---------- Public entry page ---------- */
  function renderEntry() {
    const facts = $id('entryFacts');
    if (facts && !facts.closest('#authGate')) {
      facts.replaceChildren(...t('facts').map(([num, label]) => {
        const li = el('li');
        if (num) li.append(el('b', num), ' ' + label); else li.append('✦ ' + label);
        return li;
      }));
    }
    const list = $id('entryModules');
    if (list) {
      list.replaceChildren(...publicData.modules.map(unit => {
        const copy = unit[lang()];
        const li = el('li');
        li.append(el('b', copy.title), el('span', copy.description), el('em', `${unit.minutes} ${t('minutes')}`));
        return li;
      }));
    }
  }

  /* ---------- Mobile drawer ---------- */
  function setDrawer(open) {
    document.body.classList.toggle('nav-open', open);
    $id('sidebarScrim').hidden = !open;
    $id('menuToggle').setAttribute('aria-expanded', String(open));
    if (open) $id('desktopNav').querySelector('button')?.focus();
  }
  $id('menuToggle').addEventListener('click', () => setDrawer(!document.body.classList.contains('nav-open')));
  $id('sidebarScrim').addEventListener('click', () => setDrawer(false));
  $id('sideLogout').addEventListener('click', () => { setDrawer(false); $id('headerLogout').click(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && document.body.classList.contains('nav-open')) { setDrawer(false); $id('menuToggle').focus(); }
  });

  /* ---------- Progress rings ---------- */
  function updateRings() {
    if (!signedIn()) return;
    const pct = Math.round(completeCount() / modules.length * 100) + '%';
    $id('sideRing').style.setProperty('--pct', pct);
    $id('homeRing').style.setProperty('--pct', pct);
    $id('homeRingValue').textContent = pct;
  }
  window.afterSummary = updateRings;

  /* ---------- Lesson: lecture, stepper, pager ---------- */
  function markRead(id) {
    progressData.read = progressData.read && typeof progressData.read === 'object' ? progressData.read : {};
    if (!progressData.read[id]) { progressData.read[id] = new Date().toISOString(); saveData(); }
  }
  /* Лекция: мазмун, бүктөлүүчү бөлүктөр, окуу убактысы, практикалык кошумчалар.
     Тексттеги белгилер: «• » — тизме, «> » — негизги ой (эскертме). */
  const openState = new Map();
  const wordCount = text => (String(text).match(/\S+/g) || []).length;
  function fillBlocks(container, lines) {
    let list = null;
    lines.forEach(text => {
      if (text.startsWith('• ')) {
        if (!list) { list = el('ul'); container.append(list); }
        list.append(el('li', text.slice(2)));
        return;
      }
      list = null;
      if (text.startsWith('> ')) container.append(el('p', text.slice(2), 'callout'));
      else container.append(el('p', text));
    });
  }
  function details(key, state, title, cls, num) {
    const node = el('details', null, cls);
    node.id = key;
    node.open = state.has(key);
    const summary = el('summary');
    if (num) summary.append(el('span', num, 'sec-num'));
    summary.append(el('span', title, 'sec-title'));
    node.append(summary);
    node.addEventListener('toggle', () => { node.open ? state.add(key) : state.delete(key); });
    return node;
  }
  function renderLecture() {
    const unit = activeModule;
    const lg = courseLanguage();
    const deep = unit.deep && (unit.deep[lg] || unit.deep.ky);
    const box = $id('lessonLecture');
    if (!deep) { box.replaceChildren(); box.hidden = true; return; }
    const stateKey = unit.id + '|' + lg;
    if (!openState.has(stateKey)) openState.set(stateKey, new Set([unit.id + '-s0']));
    const state = openState.get(stateKey);
    const parts = deep.lecture;
    const words = parts.reduce((sum, [h, lines]) => sum + wordCount(h) + lines.reduce((a, x) => a + wordCount(x), 0), 0);
    const minutes = Math.max(1, Math.round(words / 160));

    const head = el('div', null, 'lec-head');
    head.append(el('h4', t('lecHead')), el('span', t('readTime')(minutes, words), 'lec-meta'));
    const toolbar = el('div', null, 'lec-tools');
    const openAll = el('button', t('expandAll'), 'btn secondary smallbtn'); openAll.type = 'button';
    const closeAll = el('button', t('collapseAll'), 'btn secondary smallbtn'); closeAll.type = 'button';
    toolbar.append(openAll, closeAll);
    head.append(toolbar);

    const toc = el('nav', null, 'lec-toc');
    toc.setAttribute('aria-label', t('toc'));
    toc.append(el('b', t('toc')));
    const tocList = el('ol');
    const sections = parts.map(([heading, lines], index) => {
      const key = unit.id + '-s' + index;
      const sec = details(key, state, heading, 'lec-sec', String(index + 1).padStart(2, '0'));
      const body = el('div', null, 'sec-body');
      fillBlocks(body, lines);
      sec.append(body);
      const li = el('li'); const a = el('a', heading); a.href = '#' + key;
      a.addEventListener('click', event => {
        event.preventDefault();
        sec.open = true;
        sec.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        sec.querySelector('summary').focus({ preventScroll: true });
      });
      li.append(a); tocList.append(li);
      return sec;
    });
    toc.append(tocList);
    const all = [...sections];
    const setAll = open => all.forEach(node => { node.open = open; });
    openAll.onclick = () => setAll(true);
    closeAll.onclick = () => setAll(false);

    // Практикалык кошумчалар
    const extras = [];
    const block = (id, title, build) => {
      const key = unit.id + '-x-' + id;
      const node = details(key, state, title, 'lec-sec extra-block');
      const body = el('div', null, 'sec-body');
      build(body);
      node.append(body);
      extras.push(node);
    };
    const ex = deep.example;
    if (ex) block('example', t('stepsTitle'), body => {
      body.append(el('p', ex.title, 'extra-lead'));
      if (ex.grade) body.append(el('p', ex.grade, 'muted small'));
      const ol = el('ol', null, 'lesson-timeline');
      ex.steps.forEach(([time, text]) => {
        const li = el('li'); li.append(el('b', time, 'time'), el('span', text)); ol.append(li);
      });
      body.append(ol);
      if (ex.note) body.append(el('p', ex.note, 'callout'));
    });
    if (deep.worksheet) block('sheet', t('sheetTitle'), body => {
      body.append(el('p', deep.worksheet.title, 'extra-lead'));
      const ul = el('ul', null, 'sheet-list');
      deep.worksheet.items.forEach(item => ul.append(el('li', item)));
      body.append(ul);
      const print = el('button', lg === 'ru' ? 'Распечатать лист' : 'Барактын басмасы', 'btn secondary smallbtn');
      print.type = 'button';
      print.onclick = () => {
        let sheet = $id('printSheet');
        if (!sheet) { sheet = el('div'); sheet.id = 'printSheet'; document.body.append(sheet); }
        sheet.replaceChildren(el('h2', unit.title), el('h3', deep.worksheet.title),
          el('p', lg === 'ru' ? 'Фамилия, имя: ____________________   Дата: ____________' : 'Аты-жөнү: ____________________   Күнү: ____________'));
        const ol = el('ol'); deep.worksheet.items.forEach(item => ol.append(el('li', item.replace(/^\d+\.\s*/, ''))));
        sheet.append(ol);
        document.body.classList.add('print-sheet');
        const clean = () => { document.body.classList.remove('print-sheet'); window.removeEventListener('afterprint', clean); };
        window.addEventListener('afterprint', clean);
        window.print();
      };
      body.append(print);
    });
    if (deep.mistakes || deep.tips) block('mistakes', t('mistakesTitle') + ' · ' + t('tipsTitle'), body => {
      const grid = el('div', null, 'two-col');
      const bad = el('div', null, 'col col-bad'); bad.append(el('h5', t('mistakesTitle')));
      const badList = el('ul'); (deep.mistakes || []).forEach(x => badList.append(el('li', x))); bad.append(badList);
      const good = el('div', null, 'col col-good'); good.append(el('h5', t('tipsTitle')));
      const goodList = el('ul'); (deep.tips || []).forEach(x => goodList.append(el('li', x))); good.append(goodList);
      grid.append(bad, good); body.append(grid);
    });
    if (deep.reflection) block('reflect', t('reflectTitle'), body => {
      const ol = el('ol', null, 'reflect-list'); deep.reflection.forEach(x => ol.append(el('li', x))); body.append(ol);
    });
    if (deep.reading) block('reading', t('readingTitle'), body => {
      const ul = el('ul'); deep.reading.forEach(x => ul.append(el('li', x))); body.append(ul);
      body.append(el('p', t('readingNote'), 'muted small'));
    });
    all.push(...extras);

    const extraWrap = el('div', null, 'lec-extras');
    extraWrap.append(el('h4', t('extras')), ...extras);
    box.replaceChildren(head, toc, ...sections, extraWrap);
    box.hidden = false;
  }
  function renderStepper() {
    const id = activeModule.id;
    const steps = [
      [t('lecture'), Boolean(progressData.read?.[id])],
      [t('practice'), Boolean(practiceRecord(id))],
      [t('test'), moduleTestPassed(moduleScores(id))],
    ];
    $id('lessonStepper').replaceChildren(...steps.map(([label, done], index) => {
      const li = el('li', null, done ? 'done' : '');
      li.append(el('i', done ? '✓' : String(index + 1)), label);
      return li;
    }));
  }
  function renderPager() {
    const index = modules.indexOf(activeModule);
    const pager = $id('lessonPager');
    pager.replaceChildren();
    const make = (unit, cls, label) => {
      const button = el('button', null, cls);
      button.type = 'button';
      button.append(el('small', label), el('b', unit.title));
      button.onclick = () => openModule(unit.id);
      return button;
    };
    if (index > 0) pager.append(make(modules[index - 1], 'prev', '← ' + t('prev')));
    if (index < modules.length - 1) pager.append(make(modules[index + 1], 'next', t('next') + ' →'));
  }
  function updateCounter() {
    const input = $id('coursePracticeText');
    $id('practiceCounter').textContent = t('chars')(input.value.trim().length, input.maxLength);
  }
  $id('coursePracticeText').addEventListener('input', updateCounter);
  window.afterLessonRender = function () {
    if (!signedIn() || !activeModule) return;
    markRead(activeModule.id);
    renderLecture();
    renderStepper();
    renderPager();
    updateCounter();
  };

  /* ---------- Test review ---------- */
  window.renderQuizReview = function (items, answers) {
    const box = $id('lessonReview');
    box.replaceChildren(el('h4', t('review')));
    items.forEach(([question, choices, answer, explanation], index) => {
      const chosen = answers[index];
      const ok = chosen === answer;
      const item = el('div', null, 'review-item' + (ok ? '' : ' is-wrong'));
      item.append(el('b', `${index + 1}. ${question}`));
      const mine = el('p'); mine.append(t('yourAnswer') + ': ', el('span', chosen == null ? '—' : choices[chosen], ok ? 'ok' : 'bad'));
      item.append(mine);
      if (!ok) { const right = el('p'); right.append(t('correctAnswer') + ': ', el('span', choices[answer], 'ok')); item.append(right); }
      item.append(el('p', `${t('explanation')}: ${explanation}`, 'why'));
      box.append(item);
    });
  };

  /* ---------- Glossary ---------- */
  function renderGlossary() {
    const terms = publicData.glossary || [];
    const ru = lang() === 'ru';
    $id('glossaryTitle').textContent = ru ? 'Словарь терминов' : 'Терминдер сөздүгү';
    $id('glossarySearchLabel').textContent = ru ? 'Поиск термина' : 'Терминди издөө';
    const query = $id('glossarySearch').value.normalize('NFKC').toLowerCase().trim();
    const list = terms.filter(row => !query || row.join(' ').toLowerCase().includes(query));
    $id('glossaryCount').textContent = t('glossaryCount')(terms.length);
    const dl = $id('glossaryList');
    dl.replaceChildren(...list.map(([ky, ruTerm, kyDef, ruDef]) => {
      const wrap = el('div');
      const dt = el('dt', ru ? ruTerm : ky);
      dt.append(el('small', ru ? ky : ruTerm));
      wrap.append(dt, el('dd', ru ? ruDef : kyDef));
      return wrap;
    }));
    if (!list.length) dl.append(el('p', t('glossaryEmpty'), 'glossary-empty'));
  }
  $id('glossarySearch').addEventListener('input', renderGlossary);

  /* ---------- «Менин жумуштарым» ---------- */
  function moduleRowState(unit) {
    if (moduleComplete(unit.id)) return ['ok', t('complete')];
    const s = moduleScores(unit.id);
    if (s.attempts || practiceRecord(unit.id) || progressData.read?.[unit.id]) return ['mid', t('inProgress')];
    return ['no', t('notStarted')];
  }
  function renderWorks() {
    const table = $id('worksTable');
    const ru = lang() === 'ru';
    $id('worksTitle').textContent = ru ? 'Мои работы' : 'Менин жумуштарым';
    $id('worksPrint').textContent = ru ? 'Распечатать' : 'Басып чыгаруу';
    const head = el('thead'); const hr = el('tr');
    [t('module'), t('bestTest'), t('practiceCol'), t('status'), t('action')].forEach(label => hr.append(el('th', label)));
    head.append(hr);
    const body = el('tbody');
    modules.forEach((unit, index) => {
      const s = moduleScores(unit.id);
      const total = s.bestTotal ?? 3;
      const tr = el('tr');
      const name = el('td'); name.append(el('b', `${index + 1}. `), unit.title);
      const test = el('td');
      test.append(el('span', s.attempts ? scorePercent(s.best, total) : t('none')), ' ',
        el('span', s.attempts ? (moduleTestPassed(s) ? t('passed') : t('notPassed')) : '', 'state ' + (moduleTestPassed(s) ? 'ok' : s.attempts ? 'mid' : 'no')));
      if (!s.attempts) test.lastChild.remove();
      const pr = practiceRecord(unit.id);
      const practice = el('td');
      practice.append(el('span', pr ? t('saved') : t('notSaved'), 'state ' + (pr ? 'ok' : 'no')));
      const [cls, label] = moduleRowState(unit);
      const status = el('td'); status.append(el('span', label, 'state ' + cls));
      const action = el('td'); const btn = el('button', t('open'), 'link-btn'); btn.type = 'button'; btn.onclick = () => openModule(unit.id); action.append(btn);
      tr.append(name, test, practice, status, action);
      body.append(tr);
    });
    const avg = averageScore();
    const foot = el('tfoot'); const fr = el('tr');
    fr.append(el('td', t('total')), el('td', `${t('average')}: ${avg === null ? '—' : avg + '%'}`),
      el('td', `${modules.filter(u => practiceRecord(u.id)).length} / ${modules.length}`),
      el('td', `${completeCount()} / ${modules.length}`), el('td'));
    foot.append(fr);
    table.replaceChildren(head, body, foot);
  }
  $id('worksPrint').addEventListener('click', () => {
    document.body.classList.add('print-works');
    window.print();
  });
  window.addEventListener('afterprint', () => document.body.classList.remove('print-works', 'print-cert'));

  /* ---------- Certificate ---------- */
  function shortHash(text) {
    let h = 2166136261;
    for (const ch of text) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36).toUpperCase().padStart(7, '0').slice(0, 7);
  }
  function renderCertificate() {
    const done = completeCount();
    const all = done === modules.length;
    const gate = $id('certificateGate');
    const wrap = $id('certificateWrap');
    gate.hidden = all; wrap.hidden = !all;
    if (!all) {
      const list = el('ul', null, 'cert-checklist');
      modules.forEach((unit, index) => {
        const ok = moduleComplete(unit.id);
        const li = el('li', null, ok ? 'done' : '');
        const body = el('div');
        const s = moduleScores(unit.id);
        body.append(el('b', unit.title),
          el('small', `${t('gateTest')}: ${moduleTestPassed(s) ? '✓ ' + scorePercent(s.best, s.bestTotal ?? 3) : s.attempts ? scorePercent(s.best, s.bestTotal ?? 3) : '—'} · ${t('gatePractice')}: ${practiceRecord(unit.id) ? '✓' : '—'}`));
        const btn = el('button', t('open'), 'btn secondary smallbtn'); btn.type = 'button'; btn.onclick = () => openModule(unit.id);
        li.append(el('span', ok ? '✓' : String(index + 1), 'mark'), body, btn);
        list.append(li);
      });
      const bar = el('div', null, 'progress'); const fill = el('i'); fill.style.width = `${done / modules.length * 100}%`; bar.append(fill);
      gate.replaceChildren(el('span', t('certTitle'), 'card-kicker'), el('h2', t('gateTitle')), el('p', t('gateLead'), 'muted'),
        el('p', t('gateDone')(done, modules.length), 'small'), bar, list);
      return;
    }
    if (!progressData.certificate?.date) {
      const date = new Date().toISOString();
      progressData.certificate = {date, id: `ЧОББИ-МЗ-${date.slice(0, 4)}-${shortHash(user.email + date)}`};
      saveData();
      try { window.historyActivity?.certificate(progressData.certificate); } catch { /* The activity log is optional. */ }
    }
    const cert = progressData.certificate;
    const ru = lang() === 'ru';
    $id('certMinistry').textContent = lang() === 'ru'
      ? 'Министерство просвещения Кыргызской Республики'
      : 'Кыргыз Республикасынын Агартуу министрлиги';
    $id('certOrg').textContent = t('certOrg');
    $id('certTitle').textContent = t('certTitle');
    $id('certSub').textContent = t('certSub');
    $id('certName').textContent = user.name;
    $id('certSchool').textContent = user.school || '';
    $id('certText').textContent = t('certText');
    $id('certCourse').textContent = t('certCourse');
    $id('certModules').replaceChildren(...modules.map(unit => el('li', unit.title)));
    $id('certDateLabel').textContent = t('certDate');
    $id('certDate').textContent = new Date(cert.date).toLocaleDateString('ru-RU', {day: '2-digit', month: '2-digit', year: 'numeric'});
    $id('certScoreLabel').textContent = t('certScore');
    const avg = averageScore();
    $id('certScore').textContent = avg === null ? '—' : avg + '%';
    $id('certSignLabel').textContent = t('certSign');
    $id('certSigner').textContent = t('certSigner');
    $id('certIdLabel').textContent = t('certId');
    $id('certId').textContent = cert.id;
    $id('certificatePrint').textContent = ru ? 'Печать / PDF' : 'Басып чыгаруу / PDF';
  }
  $id('certificatePrint').addEventListener('click', () => {
    document.body.classList.add('print-cert');
    window.print();
  });

  /* ---------- Screen hooks ---------- */
  function refreshScreen() {
    renderEntry();
    if (!signedIn()) return;
    updateRings();
    if (screen === 'stats') renderWorks();
    if (screen === 'certificate') renderCertificate();
    if (screen === 'resources') renderGlossary();
    if (screen === 'lesson' && activeModule) window.afterLessonRender();
  }
  document.addEventListener('history:screen', () => {
    setDrawer(false);
    refreshScreen();
    const main = $id('mainContent');
    if (main && document.activeElement === document.body) main.focus({preventScroll: true});
  });
  document.addEventListener('history:language', refreshScreen);
  document.addEventListener('history:logout', () => setDrawer(false));
  renderEntry();

  /* Сессияны бардык скрипттер жүктөлгөндөн кийин калыбына келтиребиз. */
  void restoreSession();
})();
