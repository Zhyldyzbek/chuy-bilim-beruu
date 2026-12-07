/* «Тарыхты окутуунун методикасы» бөлүмү: 16 сабактан турган кеңейтилген окуу бөлүмү.
 * Мазмун 44-methodology-data.js файлында (window.taryhMethodology).
 * Өзүн-өзү текшерүү тесттеринин жыйынтыгы ушул браузерде гана сакталат (катышуучунун почтасы боюнча).
 * Ал модулдардын прогрессине, Apps Script таблицасына жана сертификатка таасир этпейт. */
'use strict';
(function () {
  const data = window.taryhMethodology;
  const host = document.getElementById('methodologyCourse');
  const guide = document.getElementById('methodologyGuide');
  if (!data || !host) return;
  const lessons = data.lessons;
  const PASS = 0.8;
  const UI = {
    ky: {
      kicker: 'Кеңейтилген окуу бөлүмү', title: 'Тарыхты окутуунун методикасы',
      lead: 'Мектептеги тарыхтын максатынан жана «Тарых» предметтик стандартынан баштап тарыхый ой жүгүртүү, булактар, карта, методдор, пландоо, татаал темалар, жергиликтүү тарых, баалоо, инклюзия жана мугалимдин рефлексиясына чейин – 16 сабак. Ар бир сабакта теория, Кыргызстандын жана дүйнө тарыхынан 6–11-класстар үчүн мисалдар, сабак планынын үлгүсү же шаблону, кеңештер жана өзүн-өзү текшерүү тести бар.',
      lessonsN: 'сабак', minutesN: 'мүн окуу', questionsN: 'тест суроосу', progress: 'Өзүн-өзү текшерүүдөн өттү', open: 'Ачуу', review: 'Кайра окуу',
      passed: 'Тест өттү', started: 'Башталды', notStarted: 'Окула элек', lessonOf: (i, n) => `${i}-сабак / ${n}`, min: 'мүн',
      back: '← Бардык сабактар', prev: '← Мурунку сабак', next: 'Кийинки сабак →',
      outcomes: 'Окуу натыйжалары', theory: 'Теория', examples: 'Мектептеги мисалдар: Кыргызстан жана дүйнө тарыхы', plan: 'Сабак планы: үлгү же шаблон',
      tips: 'Практикалык кеңештер', mistakes: 'Көп кездешкен каталар', quiz: 'Өзүн-өзү текшерүү', reflection: 'Рефлексия үчүн суроолор',
      quizRule: n => `${n} суроо. Өтүү үчүн кеминде 80% туура жооп. Жыйынтык ушул браузерде сакталат жана модулдардын прогрессине таасир этпейт.`,
      check: 'Жоопторду текшерүү', retry: 'Кайра тапшыруу', answerAll: 'Бардык суроого жооп бериңиз.',
      result: (s, t) => `Жыйынтык: ${s} / ${t}.`, passMsg: 'Сонун! Сабак өздөштүрүлдү.', failMsg: 'Түшүндүрмөлөрдү окуп, теорияга кайрылып, кайра аракет кылыңыз.',
      best: 'Эң жакшы жыйынтык', copy: 'Шаблонду көчүрүү', copied: 'Көчүрүлдү', copyFail: 'Көчүрүү мүмкүн болбоду',
      contents: 'Сабактын мазмуну', sources: 'Расмий булактар жана пайдалуу шилтемелер', cardsTitle: 'Ыкмалардын кыска картотекасы',
      cardsLead: 'Курстун модулдарында колдонулган ыкмалардын кыскача баяндамасы.', correct: 'Туура.', wrong: 'Туура эмес.'
    },
    ru: {
      kicker: 'Расширенный учебный раздел', title: 'Методика преподавания истории',
      lead: 'От целей школьной истории и предметного стандарта «История» до исторического мышления, источников, карты, методов, планирования, сложных тем, местной истории, оценивания, инклюзии и рефлексии учителя – 16 уроков. В каждом – теория, примеры из истории Кыргызстана и всемирной истории для 6–11 классов, образец или шаблон плана урока, советы и тест для самопроверки.',
      lessonsN: 'уроков', minutesN: 'мин чтения', questionsN: 'вопросов теста', progress: 'Самопроверка пройдена', open: 'Открыть', review: 'Перечитать',
      passed: 'Тест пройден', started: 'Начат', notStarted: 'Не прочитан', lessonOf: (i, n) => `Урок ${i} / ${n}`, min: 'мин',
      back: '← Все уроки', prev: '← Предыдущий урок', next: 'Следующий урок →',
      outcomes: 'Результаты обучения', theory: 'Теория', examples: 'Примеры из школы: история Кыргызстана и всемирная история', plan: 'План урока: образец или шаблон',
      tips: 'Практические советы', mistakes: 'Частые ошибки', quiz: 'Самопроверка', reflection: 'Вопросы для рефлексии',
      quizRule: n => `${n} вопросов. Для прохождения нужно не менее 80% верных ответов. Результат хранится в этом браузере и не влияет на прогресс модулей.`,
      check: 'Проверить ответы', retry: 'Пройти снова', answerAll: 'Ответьте на все вопросы.',
      result: (s, t) => `Результат: ${s} / ${t}.`, passMsg: 'Отлично! Урок усвоен.', failMsg: 'Прочитайте пояснения, вернитесь к теории и попробуйте снова.',
      best: 'Лучший результат', copy: 'Скопировать шаблон', copied: 'Скопировано', copyFail: 'Не удалось скопировать',
      contents: 'Содержание урока', sources: 'Официальные источники и полезные ссылки', cardsTitle: 'Краткая картотека методов',
      cardsLead: 'Краткое описание методов, используемых в модулях курса.', correct: 'Верно.', wrong: 'Неверно.'
    }
  };
  const lang = () => (typeof courseLanguage === 'function' ? courseLanguage() : (document.documentElement.lang === 'ru' ? 'ru' : 'ky'));
  const ui = () => UI[lang()];
  let current = null;            // ачык сабактын индекси же null
  let answers = {};              // {lessonId: [индекстер]} – ушул сессияда
  let checked = {};              // {lessonId: true} – текшерилген

  function email() { try { return (typeof user !== 'undefined' && user && user.email) ? String(user.email).toLowerCase() : ''; } catch { return ''; } }
  const key = () => 'historyteachers_metodika_v1_' + (email() || 'guest');
  function store() { try { const v = JSON.parse(localStorage.getItem(key())); return v && typeof v === 'object' ? v : {}; } catch { return {}; } }
  function save(v) { try { localStorage.setItem(key(), JSON.stringify(v)); } catch {} }
  function mark(id, patch) { const s = store(); s[id] = Object.assign({}, s[id], patch); save(s); }

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function status(id) {
    const r = store()[id];
    if (r && r.passed) return 'passed';
    if (r && r.opened) return 'started';
    return 'new';
  }

  /* Текст бөлүгү: сап → абзац; "> " → негизги ой; массив → тизме. */
  function prose(parent, items) {
    items.forEach(item => {
      if (Array.isArray(item)) {
        const ul = el('ul', 'mk-list');
        item.forEach(t => ul.append(el('li', '', t)));
        parent.append(ul);
      } else if (item.startsWith('> ')) {
        parent.append(el('p', 'mk-key', item.slice(2)));
      } else parent.append(el('p', '', item));
    });
  }

  function renderOverview() {
    const t = ui(), L = lang();
    host.replaceChildren();
    if (guide) { guide.hidden = false; cardsHead.hidden = false; }
    const head = el('header', 'mk-hero');
    head.append(el('span', 'mk-kicker', t.kicker), el('h2', 'mk-title', t.title), el('p', 'mk-lead', t.lead));
    const s = store();
    const done = lessons.filter(x => s[x.id] && s[x.id].passed).length;
    const minutes = lessons.reduce((a, x) => a + x.minutes, 0);
    const qs = lessons.reduce((a, x) => a + x[L].quiz.length, 0);
    const stats = el('ul', 'mk-stats');
    [[lessons.length, t.lessonsN], ['≈' + minutes, t.minutesN], [qs, t.questionsN]].forEach(([b, sp]) => {
      const li = el('li'); li.append(el('b', '', String(b)), el('span', '', sp)); stats.append(li);
    });
    const prog = el('div', 'mk-progress');
    const pct = Math.round(done / lessons.length * 100);
    const bar = el('div', 'progress'); const fill = el('i'); fill.style.width = pct + '%'; bar.append(fill);
    prog.append(el('span', 'small', `${t.progress}: ${done} / ${lessons.length}`), bar);
    head.append(stats, prog);
    host.append(head);

    const list = el('ol', 'mk-grid');
    lessons.forEach((x, i) => {
      const st = status(x.id);
      const li = el('li');
      const btn = el('button', 'mk-card');
      btn.type = 'button'; btn.dataset.state = st;
      btn.append(el('span', 'mk-num', String(i + 1).padStart(2, '0')));
      const body = el('span', 'mk-card-body');
      body.append(el('span', 'mk-card-title', x[L].title), el('span', 'mk-card-lead', x[L].lead));
      const meta = el('span', 'mk-card-meta');
      meta.append(el('span', 'mk-time', `${x.minutes} ${t.min}`), el('span', 'pill mk-pill', st === 'passed' ? t.passed : st === 'started' ? t.started : t.notStarted));
      body.append(meta);
      btn.append(body);
      btn.onclick = () => openLesson(i, true);
      li.append(btn); list.append(li);
    });
    host.append(list);

    const src = el('section', 'mk-sources');
    src.append(el('h3', '', t.sources));
    const ul = el('ul');
    data.sources[L].forEach(([label, url]) => {
      const li = el('li'); const a = el('a', '', label); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; li.append(a); ul.append(li);
    });
    src.append(ul); host.append(src);
    cardsHead.querySelector('h2').textContent = t.cardsTitle;
    cardsHead.querySelector('p').textContent = t.cardsLead;
  }

  function section(id, title, cls) {
    const s = el('section', 'mk-sec ' + (cls || ''));
    s.id = 'mk-' + id;
    s.append(el('h3', 'mk-sec-title', title));
    return s;
  }

  function renderLesson() {
    const t = ui(), L = lang(), i = current, x = lessons[i], d = x[L];
    host.replaceChildren();
    if (guide) { guide.hidden = true; cardsHead.hidden = true; }
    const top = el('div', 'mk-top');
    const back = el('button', 'btn secondary smallbtn', t.back); back.type = 'button'; back.onclick = () => { current = null; renderOverview(); scrollTop(); };
    top.append(back, el('span', 'pill', t.lessonOf(i + 1, lessons.length) + ' · ' + x.minutes + ' ' + t.min));
    host.append(top);

    const art = el('article', 'mk-lesson');
    const hero = el('header', 'mk-lesson-hero');
    const h2 = el('h2', '', d.title); h2.tabIndex = -1; h2.id = 'mkLessonTitle';
    hero.append(h2, el('p', 'mk-lead', d.lead));
    art.append(hero);

    const toc = el('nav', 'mk-toc'); toc.setAttribute('aria-label', t.contents);
    const parts = [['outcomes', t.outcomes], ['theory', t.theory], ['examples', t.examples], ['plan', t.plan], ['tips', t.tips], ['quiz', t.quiz]];
    parts.forEach(([id, label]) => {
      const b = el('button', 'jump-btn', label); b.type = 'button';
      b.onclick = () => { const target = document.getElementById('mk-' + id); if (target) target.scrollIntoView({behavior: 'smooth', block: 'start'}); };
      toc.append(b);
    });
    art.append(toc);

    const out = section('outcomes', t.outcomes, 'mk-outcomes');
    const ol = el('ul', 'check-list'); d.outcomes.forEach(o => ol.append(el('li', '', o))); out.append(ol); art.append(out);

    const th = section('theory', t.theory, 'mk-theory');
    d.theory.forEach(([h, items], k) => {
      const block = el('div', 'mk-block');
      block.append(el('h4', '', `${k + 1}. ${h}`));
      prose(block, items);
      th.append(block);
    });
    if (d.table) {
      const wrap = el('div', 'mk-table-wrap');
      const tbl = el('table', 'mk-table');
      tbl.append(el('caption', '', d.table.title));
      const thead = el('thead'), tr = el('tr');
      d.table.head.forEach(c => { const c2 = el('th', '', c); c2.scope = 'col'; tr.append(c2); });
      thead.append(tr); tbl.append(thead);
      const tb = el('tbody');
      d.table.rows.forEach(r => { const row = el('tr'); r.forEach((c, ci) => row.append(el(ci === 0 ? 'th' : 'td', '', c))); tb.append(row); });
      tbl.append(tb); wrap.append(tbl); th.append(wrap);
    }
    art.append(th);

    const ex = section('examples', t.examples, 'mk-examples');
    const exl = el('div', 'mk-ex-grid');
    d.examples.forEach(([g, txt]) => { const c = el('div', 'mk-ex'); c.append(el('span', 'mk-grade', g), el('p', '', txt)); exl.append(c); });
    ex.append(exl); art.append(ex);

    const pl = section('plan', t.plan, 'mk-plan course-example');
    pl.append(el('h4', 'mk-plan-title', d.plan.title));
    if (d.plan.meta) pl.append(el('p', 'mk-plan-meta', d.plan.meta));
    const steps = el('ol', 'mk-steps');
    d.plan.steps.forEach(([time, txt]) => { const li = el('li'); li.append(el('b', '', time), el('span', '', txt)); steps.append(li); });
    pl.append(steps);
    if (d.plan.note) pl.append(el('p', 'mk-note', d.plan.note));
    const copy = el('button', 'btn secondary smallbtn', t.copy); copy.type = 'button';
    const copyMsg = el('span', 'small mk-copy-msg'); copyMsg.setAttribute('role', 'status');
    copy.onclick = async () => {
      const text = [d.plan.title, d.plan.meta || '', ...d.plan.steps.map(([a, b]) => `${a} — ${b}`), d.plan.note || ''].filter(Boolean).join('\n');
      try { await navigator.clipboard.writeText(text); copyMsg.textContent = t.copied; } catch { copyMsg.textContent = t.copyFail; }
    };
    const cr = el('div', 'mk-copy-row'); cr.append(copy, copyMsg); pl.append(cr);
    art.append(pl);

    const tm = section('tips', t.tips, 'mk-two');
    const col1 = el('div', 'mk-col mk-col-tips'); col1.append(el('h4', '', t.tips));
    const u1 = el('ul', 'check-list'); d.tips.forEach(s => u1.append(el('li', '', s))); col1.append(u1);
    const col2 = el('div', 'mk-col mk-col-mistakes'); col2.append(el('h4', '', t.mistakes));
    const u2 = el('ul', 'mk-x-list'); d.mistakes.forEach(s => u2.append(el('li', '', s))); col2.append(u2);
    const grid = el('div', 'mk-two-grid'); grid.append(col1, col2); tm.querySelector('h3').remove(); tm.append(grid);
    art.append(tm);

    art.append(renderQuiz(x, d, t));

    const rf = section('reflection', t.reflection, 'mk-reflection');
    const ru = el('ol', 'mk-list'); d.reflection.forEach(s => ru.append(el('li', '', s))); rf.append(ru);
    art.append(rf);

    const nav = el('nav', 'mk-pager');
    if (i > 0) { const p = el('button', 'btn secondary', t.prev); p.type = 'button'; p.onclick = () => openLesson(i - 1, true); nav.append(p); } else nav.append(el('span'));
    if (i < lessons.length - 1) { const n = el('button', 'btn', t.next); n.type = 'button'; n.onclick = () => openLesson(i + 1, true); nav.append(n); }
    else { const n = el('button', 'btn', t.back.replace('← ', '')); n.type = 'button'; n.onclick = () => { current = null; renderOverview(); scrollTop(); }; nav.append(n); }
    art.append(nav);
    host.append(art);
  }

  function renderQuiz(x, d, t) {
    const sec = section('quiz', t.quiz, 'mk-quiz card');
    sec.append(el('p', 'muted small', t.quizRule(d.quiz.length)));
    const rec = store()[x.id];
    if (rec && typeof rec.best === 'number') sec.append(el('p', 'small mk-best', `${t.best}: ${rec.best} / ${rec.total}`));
    const sel = answers[x.id] || (answers[x.id] = new Array(d.quiz.length).fill(null));
    const isChecked = !!checked[x.id];
    d.quiz.forEach(([q, opts, right, why], qi) => {
      const box = el('fieldset', 'mk-q');
      box.append(el('legend', '', `${qi + 1}. ${q}`));
      const wrap = el('div', 'quiz-answers');
      opts.forEach((o, oi) => {
        const b = el('button', 'quiz-choice', o); b.type = 'button';
        b.setAttribute('aria-pressed', String(sel[qi] === oi));
        if (isChecked) {
          b.disabled = true;
          if (oi === right) b.classList.add('correct');
          else if (sel[qi] === oi) b.classList.add('wrong');
        } else b.onclick = () => { sel[qi] = oi; renderLessonKeepScroll(); };
        wrap.append(b);
      });
      box.append(wrap);
      if (isChecked) box.append(el('p', 'mk-why ' + (sel[qi] === right ? 'ok' : 'bad'), (sel[qi] === right ? t.correct : t.wrong) + ' ' + why));
      sec.append(box);
    });
    const msg = el('p', 'mk-quiz-msg'); msg.setAttribute('role', 'status');
    const row = el('div', 'btn-group');
    if (!isChecked) {
      const c = el('button', 'btn', t.check); c.type = 'button';
      c.onclick = () => {
        if (sel.some(v => v === null)) { msg.textContent = t.answerAll; return; }
        checked[x.id] = true;
        const score = d.quiz.reduce((a, q, qi) => a + (sel[qi] === q[2] ? 1 : 0), 0);
        const prev = store()[x.id] || {};
        const passed = score / d.quiz.length >= PASS;
        mark(x.id, {opened: true, best: Math.max(score, prev.best || 0), total: d.quiz.length, passed: !!(prev.passed || passed), last: new Date().toISOString()});
        renderLessonKeepScroll('mk-quiz');
      };
      row.append(c);
    } else {
      const score = d.quiz.reduce((a, q, qi) => a + (sel[qi] === q[2] ? 1 : 0), 0);
      const passed = score / d.quiz.length >= PASS;
      msg.textContent = t.result(score, d.quiz.length) + ' ' + (passed ? t.passMsg : t.failMsg);
      msg.classList.add(passed ? 'ok' : 'bad');
      const r = el('button', 'btn secondary', t.retry); r.type = 'button';
      r.onclick = () => { delete checked[x.id]; answers[x.id] = new Array(d.quiz.length).fill(null); renderLessonKeepScroll('mk-quiz'); };
      row.append(r);
    }
    sec.append(msg, row);
    return sec;
  }

  function renderLessonKeepScroll(anchor) {
    const y = window.scrollY;
    renderLesson();
    if (anchor) { const a = document.getElementById(anchor); if (a) a.scrollIntoView({block: 'start'}); }
    else window.scrollTo({top: y, behavior: 'instant'});
  }
  function scrollTop() { window.scrollTo({top: 0, behavior: 'instant'}); }

  function openLesson(i, focus) {
    current = i;
    mark(lessons[i].id, {opened: true});
    renderLesson();
    scrollTop();
    if (focus) document.getElementById('mkLessonTitle')?.focus({preventScroll: true});
  }

  /* Картотеканын аталышы (мурунку «Сабактын методикасы / Заманбап технологиялар» өтмөктөрү). */
  const cardsHead = el('div', 'section-title mk-cards-head');
  cardsHead.setAttribute('data-user-content', '');
  const ch = el('div'); ch.append(el('h2'), el('p')); cardsHead.append(ch);
  if (guide) guide.before(cardsHead);

  function refresh() { if (current === null) renderOverview(); else renderLesson(); }
  document.addEventListener('history:screen', () => { if (typeof screen !== 'undefined' && screen === 'methodology') refresh(); });
  document.addEventListener('history:language', refresh);
  document.addEventListener('history:logout', () => { current = null; answers = {}; checked = {}; host.replaceChildren(); });
  window.taryhMethodologyOpen = i => openLesson(i, false);
  renderOverview();
})();
