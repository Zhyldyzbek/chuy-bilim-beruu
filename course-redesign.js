/* CHOBBI Course Pages Redesign — Presentation-only hooks & Calm Learner View (20261231learn1) */
(function () {
  'use strict';

  var ART_MAP = {
    'kyrgyz-tili': 'assets/courses/c-kyrgyz.webp',
    'angliis-tili': 'assets/courses/c-english.webp',
    'orus-tili': 'assets/courses/c-russian.webp',
    'taryh': 'assets/courses/c-taryh.webp',
    'adam-jana-koom': 'assets/courses/c-koom.webp',
    'dinderdin-onuguu-taryhy': 'assets/courses/c-religion.webp',
    'matematika': 'assets/courses/c-matematika.webp',
    'informatika': 'assets/courses/c-informatika.webp',
    'fizika': 'assets/courses/c-fizika.webp',
    'himiya': 'assets/courses/c-chemistry.webp',
    'biologiya': 'assets/courses/c-biology.webp',
    'geografiya': 'assets/courses/c-geography.webp',
    'dene-tarbiya': 'assets/courses/c-denetarbiya.webp',
    'surot-iskusstvo-tehnologiya': 'assets/courses/c-surot.webp',
    'muzyka': 'assets/courses/c-muzyka.webp',
    'bashtalgych-klass': 'assets/courses/c-bashtalgyych.webp'
  };

  var LOGO_SRC = 'assets/institute-logo.jpg';
  var PRIMARY_NAV_IDS = ['home', 'modules', 'certificate', 'profile'];
  var openModuleIndex = null;
  var rafScheduled = false;

  function isRu() {
    return document.documentElement.lang === 'ru';
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getNavKey(btn) {
    var k = btn.getAttribute('data-go') || btn.getAttribute('data-screen') || btn.getAttribute('data-nav') || btn.getAttribute('data-id') || '';
    if (k) return k;
    var txt = (btn.textContent || '').trim().toLowerCase();
    if (/^(башкы бет|главная|окуу|обучение)$/.test(txt)) return 'home';
    if (/модул/.test(txt)) return 'modules';
    if (/сертификат/.test(txt)) return 'certificate';
    if (/профил/.test(txt)) return 'profile';
    return '';
  }

  function syncActiveScreenClasses() {
    var homeSec = document.getElementById('screen-home');
    var lessonSec = document.getElementById('screen-lesson');
    var app = document.getElementById('app');
    var appVisible = !!(app && !app.hidden);
    document.body.classList.toggle('learn-view-home', appVisible && !!(homeSec && !homeSec.hidden));
    document.body.classList.toggle('learn-view-lesson', appVisible && !!(lessonSec && !lessonSec.hidden));
  }

  function organizeSidebar() {
    var nav = document.getElementById('desktopNav');
    if (!nav) return;
    var btns = Array.prototype.slice.call(nav.querySelectorAll('button'));
    if (!btns.length) return;

    var ru = isRu();
    var moreBox = nav.querySelector('details.side-more');
    if (!moreBox) {
      moreBox = document.createElement('details');
      moreBox.className = 'side-more';
      var sum = document.createElement('summary');
      sum.className = 'side-more-summary';
      var list = document.createElement('div');
      list.className = 'side-more-list';
      moreBox.appendChild(sum);
      moreBox.appendChild(list);
      nav.appendChild(moreBox);
    }

    var sumEl = moreBox.querySelector('.side-more-summary');
    if (sumEl) sumEl.textContent = ru ? 'Ещё разделы' : 'Дагы бөлүмдөр';
    var listEl = moreBox.querySelector('.side-more-list');

    var moreHasCurrent = false;
    btns.forEach(function (btn) {
      var key = getNavKey(btn);
      var isPrimary = PRIMARY_NAV_IDS.indexOf(key) !== -1;
      if (isPrimary) {
        if (btn.parentElement !== nav) nav.insertBefore(btn, moreBox);
        btn.classList.remove('nav-item-sub');
      } else {
        if (btn.parentElement !== listEl) listEl.appendChild(btn);
        btn.classList.add('nav-item-sub');
        if (btn.getAttribute('aria-current') === 'page' || btn.classList.contains('active')) {
          moreHasCurrent = true;
        }
      }
    });

    if (moreHasCurrent && !moreBox.open) moreBox.open = true;
  }

  function clickNav(screenId) {
    var btn = document.querySelector('#desktopNav button[data-go="' + screenId + '"], #mobileNav button[data-go="' + screenId + '"], [data-go="' + screenId + '"]');
    if (btn) btn.click();
  }

  function readModulesFromDom() {
    var grid = document.getElementById('moduleGrid');
    var fallback = document.getElementById('homeModules');
    var container = (grid && grid.children.length) ? grid : fallback;
    if (!container) return [];

    var cards = Array.prototype.slice.call(container.children).filter(function (el) {
      return el.nodeType === 1 && el.querySelector('h3');
    });

    return cards.map(function (card, idx) {
      var h3 = card.querySelector('h3');
      var title = h3 ? h3.textContent.trim() : ('Модуль ' + (idx + 1));
      var descEl = card.querySelector('p.description, p.muted, p');
      var desc = descEl ? descEl.textContent.trim() : '';
      var pillEl = card.querySelector('.pill');
      var pillTxt = pillEl ? pillEl.textContent.trim() : '';
      var btn = card.querySelector('button');
      var cardText = card.textContent || '';
      var durMatch = cardText.match(/\d+\s*(?:мүн|мин)/i);
      var duration = durMatch ? durMatch[0] : '';

      var done = !!(
        (pillEl && (pillEl.classList.contains('ok') || pillEl.classList.contains('done') || pillEl.classList.contains('success'))) ||
        card.classList.contains('done') ||
        card.classList.contains('completed') ||
        /(аяктады|бүттү|өттү|пройден|заверш|✓)/i.test(pillTxt)
      );
      var locked = !!(
        (btn && btn.disabled) ||
        card.classList.contains('locked') ||
        /(жабык|закрыт|🔒)/i.test(pillTxt)
      );
      var inProgress = !done && !locked && /(процесс|улан|баштал|нача|в работе)/i.test(pillTxt);

      return {
        index: idx,
        title: title,
        desc: desc,
        duration: duration,
        done: done,
        locked: locked,
        inProgress: inProgress,
        button: btn
      };
    });
  }

  /* ===== Detailed learner progress (presentation only, 20261231prog1) ===== */
  var progPrevDone = null;
  var progDoneListOpen = false;

  function progFmtDate(d) {
    if (!d) return '';
    var m = String(d).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return '';
    return m[3] + '.' + m[2] + '.' + m[1];
  }

  function progCurriculum() {
    var el = document.getElementById('historyCurriculum');
    if (!el) return [];
    try {
      var d = JSON.parse(el.textContent);
      return Array.isArray(d.modules) ? d.modules : [];
    } catch (e) { return []; }
  }

  function progStoredData() {
    var email = null;
    try {
      var sk = null;
      for (var j = 0; j < sessionStorage.length; j++) { var kk = sessionStorage.key(j); if (kk && /_session_v1$/.test(kk)) { sk = kk; break; } }
      var sess = sk ? JSON.parse(sessionStorage.getItem(sk) || 'null') : null;
      if (sess && sess.email) email = sess.email;
    } catch (e) { email = null; }
    if (!email) {
      try {
        for (var q = 0; q < localStorage.length; q++) {
          var lk = localStorage.key(q);
          if (lk && /_session_v1:pinremember$/.test(lk)) { var sv = JSON.parse(localStorage.getItem(lk) || 'null'); if (sv && sv.email) { email = sv.email; break; } }
        }
      } catch (e) { /* ignore */ }
    }
    var keys = [];
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k && /_data_v1_/.test(k)) keys.push(k);
    }
    var pick = null;
    if (email) pick = keys.filter(function (k) { return k.slice(k.indexOf('_data_v1_') + 9).split(':')[0] === email; })[0] || null;
    if (!pick && keys.length === 1) pick = keys[0];
    if (!pick) return null;
    try { return JSON.parse(localStorage.getItem(pick) || 'null'); } catch (e) { return null; }
  }

  function progThreshold(score, total) {
    return total <= 3 ? score * 3 >= total * 2 : score * 5 >= total * 4;
  }

  function progInfo(mods) {
    var cur = progCurriculum();
    var data = progStoredData();
    var items = mods.map(function (m, idx) {
      var id = cur[idx] ? cur[idx].id : null;
      var x = { idx: idx, id: id, title: m.title, done: m.done, locked: m.locked, steps: 0, test: false, score: null, date: '', known: false };
      if (data && id) {
        x.known = true;
        var sc = (data.modules && data.modules[id]) || { attempts: 0, best: 0 };
        var total = sc.bestTotal || 3;
        x.test = !!sc.attempts && progThreshold(sc.best || 0, total);
        var prac = Array.isArray(data.portfolio) ? data.portfolio.filter(function (p) { return p && p.id === 'course-practice-' + id; })[0] : null;
        var read = data.read && data.read[id];
        x.steps = (read ? 1 : 0) + (prac ? 1 : 0) + (x.test ? 1 : 0);
        x.done = !!(x.test && prac);
        if (sc.attempts) x.score = Math.round((sc.best || 0) / total * 100);
        var dates = [];
        if (prac && prac.date) dates.push(prac.date);
        if (Array.isArray(data.history)) data.history.forEach(function (h) { if (h && h.id === id && h.date && (h.kind === 'module' || !h.kind)) dates.push(h.date); });
        dates.sort();
        if (dates.length) x.date = progFmtDate(dates[dates.length - 1]);
      }
      return x;
    });
    var total = items.length;
    var done = items.filter(function (x) { return x.done; }).length;
    var known = items.some(function (x) { return x.known; });
    var tests = items.filter(function (x) { return x.test; }).length;
    var nextIdx = items.findIndex(function (x) { return !x.done && !x.locked; });
    if (nextIdx === -1) nextIdx = items.findIndex(function (x) { return !x.done; });
    return { items: items, total: total, done: done, left: total - done, tests: tests, known: known, pct: total ? Math.round(done / total * 100) : 0, nextIdx: nextIdx, allDone: total > 0 && done >= total };
  }

  function progCardHtml(info, ru) {
    var nums =
      '<div class="learn-prog-nums">' +
        '<div class="learn-prog-num is-done"><b>' + info.done + '</b><span>' + esc(ru ? 'Пройдено' : 'Окулду') + '</span></div>' +
        '<div class="learn-prog-num is-left"><b>' + info.left + '</b><span>' + esc(ru ? 'Осталось' : 'Калды') + '</span></div>' +
        '<div class="learn-prog-num"><b>' + info.total + '</b><span>' + esc(ru ? 'Всего' : 'Бардыгы') + '</span></div>' +
      '</div>';
    var nextHtml;
    if (info.allDone) {
      nextHtml = '<button type="button" class="learn-prog-next is-finish" data-prog-cert="1">🎉 ' + esc(ru ? 'Курс завершён! Сертификат →' : 'Курс бүттү! Сертификат →') + '</button>';
    } else if (info.nextIdx >= 0) {
      var nx = info.items[info.nextIdx];
      nextHtml = '<button type="button" class="learn-prog-next" data-prog-next="' + info.nextIdx + '">' +
        '<span class="learn-prog-next-k">' + esc(ru ? 'Следующий урок' : 'Кийинки сабак') + '</span>' +
        '<span class="learn-prog-next-t">' + esc('Модуль ' + (info.nextIdx + 1) + ' — ' + nx.title) + ' →</span></button>';
    } else nextHtml = '';
    var doneItems = info.items.filter(function (x) { return x.done; });
    var listHtml = '<details class="learn-done-list"' + (progDoneListOpen ? ' open' : '') + '>' +
      '<summary>' + esc((ru ? 'Пройденные уроки (' : 'Окулган сабактар (') + doneItems.length + ')') + '</summary>' +
      (doneItems.length
        ? '<ul>' + doneItems.map(function (x) {
            var meta = [x.score != null ? ('тест ' + x.score + '%') : '', x.date].filter(Boolean).join(' · ');
            return '<li><span class="learn-done-check" aria-hidden="true">✓</span><span class="learn-done-title">' + esc('Модуль ' + (x.idx + 1) + '. ' + x.title) + '</span>' + (meta ? '<span class="learn-done-meta">' + esc(meta) + '</span>' : '') + '</li>';
          }).join('') + '</ul>'
        : '<p class="learn-done-empty">' + esc(ru ? 'Пока нет пройденных уроков.' : 'Азырынча окулган сабак жок.') + '</p>') +
      '</details>';
    return '<div class="learn-prog-head"><strong>' + esc(ru ? 'Мой прогресс' : 'Менин прогрессим') + '</strong>' +
        (info.known ? '<span class="learn-prog-tests">' + esc((ru ? 'Тесты: ' : 'Тесттер: ') + info.tests + ' / ' + info.total) + '</span>' : '') + '</div>' +
      '<div class="learn-prog-main">' +
        '<div class="learn-prog-ring" style="--pct:' + info.pct + '" role="img" aria-label="' + info.pct + '%"><span>' + info.pct + '%</span></div>' +
        nums +
      '</div>' +
      '<div class="learn-prog-bar" aria-hidden="true"><i style="width:' + info.pct + '%"></i></div>' +
      nextHtml + listHtml;
  }

  function progPathSub(x, isCur, duration, ru) {
    var statusTxt, cls;
    if (x.done) { statusTxt = ru ? '✓ Пройдено' : '✓ Окулду'; cls = 'is-done'; }
    else if (isCur) { statusTxt = ru ? '▶ Сейчас' : '▶ Учурдагы'; cls = 'is-current'; }
    else if (x.locked) { statusTxt = ru ? '🔒 Закрыт' : '🔒 Жабык'; cls = 'is-locked'; }
    else { statusTxt = ru ? 'Осталось' : 'Калды'; cls = 'is-left'; }
    var meta = x.done ? [x.score != null ? ('тест ' + x.score + '%') : '', x.date].filter(Boolean).join(' · ') : '';
    return '<span class="learn-state-tag ' + cls + '">' + esc(statusTxt) + '</span>' +
      (x.known ? '<span class="learn-mini-prog">' + x.steps + '/3</span>' : '') +
      (meta ? '<span class="learn-done-extra">' + esc(meta) + '</span>' : '') +
      (duration ? '<span class="learn-mins">' + esc(duration) + '</span>' : '');
  }

  function progToast(text) {
    var old = document.querySelector('.learn-prog-toast');
    if (old) old.remove();
    var t = document.createElement('div');
    t.className = 'learn-prog-toast';
    t.setAttribute('role', 'status');
    t.textContent = text;
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add('is-hide'); }, 3600);
    setTimeout(function () { if (t.parentNode) t.remove(); }, 4100);
  }

  function progCheckToast(info) {
    if (!info.total) return;
    if (progPrevDone === null) { progPrevDone = info.done; return; }
    if (info.done > progPrevDone) {
      var ru = isRu();
      progToast(info.allDone
        ? (ru ? '✓ Урок пройден. Курс завершён!' : '✓ Сабак окулду. Курс бүттү!')
        : (ru ? ('✓ Урок пройден. Осталось: ' + info.left) : ('✓ Сабак окулду. Калды: ' + info.left)));
    }
    progPrevDone = info.done;
  }

  function progLessonLine() {
    var sec = document.getElementById('screen-lesson');
    if (!sec || sec.hidden) return;
    var mods = readModulesFromDom();
    if (!mods.length) return;
    var info = progInfo(mods);
    var ru = isRu();
    var badge = document.getElementById('lessonBadge');
    var bm = badge ? badge.textContent.match(/(\d+)/) : null;
    var curIdx = bm ? Math.max(0, parseInt(bm[1], 10) - 1) : 0;
    var sig = info.done + '/' + info.total + '/' + curIdx + '/' + (ru ? 'ru' : 'ky');
    var existing = sec.querySelector('.learn-lesson-prog');
    if (existing && existing.getAttribute('data-prog-sig') === sig) return;
    if (existing) existing.remove();
    var txt = (ru ? 'Урок ' : 'Сабак ') + (curIdx + 1) + ' / ' + info.total + ' · ' + (ru ? 'пройдено ' : '') + info.pct + '%' + (ru ? '' : ' өттү');
    var line = document.createElement('div');
    line.className = 'learn-lesson-prog';
    line.setAttribute('role', 'status');
    line.setAttribute('data-prog-sig', sig);
    line.innerHTML = '<span class="learn-lesson-prog-txt">' + esc(txt) + '</span>' +
      '<span class="learn-lesson-prog-bar" aria-hidden="true"><i style="width:' + info.pct + '%"></i></span>' +
      '<span class="learn-lesson-prog-left">' + esc(ru ? ('Осталось: ' + info.left) : ('Калды: ' + info.left)) + '</span>';
    var top = sec.querySelector('.course-lesson-top');
    if (top) sec.insertBefore(line, top);
    else sec.insertBefore(line, sec.firstChild);
  }

  function progTick() {
    var app = document.getElementById('app');
    if (!app || app.hidden) return;
    var mods = readModulesFromDom();
    if (mods.length) progCheckToast(progInfo(mods));
    progLessonLine();
  }

  function renderCalmHome() {
    var app = document.getElementById('app');
    var homeSec = document.getElementById('screen-home');
    if (!app || app.hidden || !homeSec) return;

    var ru = isRu();
    var slug = document.body.getAttribute('data-course-brand') || '';
    var artSrc = ART_MAP[slug] || '';

    var nameEl = document.getElementById('welcomeName');
    var rawName = nameEl ? nameEl.textContent.trim() : '';
    var firstName = rawName ? rawName.split(/\s+/)[0] : (ru ? 'учитель' : 'мугалим');

    var authH1 = document.querySelector('#authGate h1');
    var courseTitle = authH1 ? authH1.textContent.trim() : (document.title.split('|')[0].trim());

    var mods = readModulesFromDom();
    var totalMods = mods.length || 6;
    var doneCnt = mods.filter(function (m) { return m.done; }).length;
    var pct = totalMods ? Math.round((doneCnt / totalMods) * 100) : 0;

    var nextIdx = mods.findIndex(function (m) { return !m.done && !m.locked; });
    var allDone = mods.length > 0 && doneCnt >= mods.length;
    var nextMod = (nextIdx !== -1) ? mods[nextIdx] : (mods[0] || null);

    if (openModuleIndex === null || openModuleIndex >= mods.length) {
      openModuleIndex = nextIdx !== -1 ? nextIdx : 0;
    }

    var startCtaLabel;
    if (allDone) {
      startCtaLabel = ru ? 'Открыть сертификат →' : 'Сертификатты ачуу →';
    } else if (doneCnt === 0 && (!nextMod || !nextMod.inProgress)) {
      startCtaLabel = ru ? 'Начать обучение →' : 'Окууну баштоо →';
    } else {
      var shortT = nextMod ? (nextMod.title.length > 34 ? nextMod.title.slice(0, 33).trim() + '…' : nextMod.title) : '';
      startCtaLabel = (ru ? 'Продолжить: Модуль ' : 'Улантуу: Модуль ') + (nextIdx + 1) + ' — ' + shortT + ' →';
    }

    var heroSub = allDone
      ? (ru ? 'Все уроки пройдены! Вы можете скачать сертификат.' : 'Бардык сабактар өттү! Сертификатыңызды жүктөп алсаңыз болот.')
      : (doneCnt === 0
        ? (ru ? 'Нажмите кнопку ниже — начнёте прямо с 1-го урока.' : 'Төмөнкү баскычты басыңыз — дароо 1-сабактан баштайсыз.')
        : (ru ? 'Продолжайте с того места, где остановились.' : 'Токтогон жериңизден улантыңыз.'));

    var progressLabel = ru
      ? ('Пройдено ' + doneCnt + ' из ' + totalMods + ' уроков')
      : (doneCnt + ' / ' + totalMods + ' сабак өттү');

    var pinfo = progInfo(mods);
    if (pinfo.known) {
      doneCnt = pinfo.done;
      pct = pinfo.pct;
      allDone = pinfo.allDone;
      if (pinfo.nextIdx >= 0) { nextIdx = pinfo.nextIdx; nextMod = mods[pinfo.nextIdx]; }
    }
    progCheckToast(pinfo);

    var pathHtml = mods.map(function (m, idx) {
      var isCur = !allDone && idx === nextIdx;
      var isOpen = idx === openModuleIndex;
      var stateCls = m.done ? 'is-done' : (isCur ? 'is-current' : (m.locked ? 'is-locked' : 'is-openable'));
      var badgeIcon = m.done ? '✓' : (m.locked ? '🔒' : String(idx + 1));
      var statusTxt = m.done
        ? (ru ? 'Пройдено' : 'Өттү')
        : (isCur ? (ru ? 'Сейчас' : 'Учурдагы') : (m.locked ? (ru ? 'Закрыт' : 'Жабык') : (ru ? 'Открыт' : 'Ачык')));
      var btnTxt = m.done
        ? (ru ? 'Повторить урок' : 'Кайра көрүү')
        : (m.inProgress
          ? (ru ? 'Продолжить урок →' : 'Сабакты улантуу →')
          : (ru ? 'Открыть урок →' : 'Сабакты ачуу →'));

      return '<article class="learn-path-item ' + stateCls + (isOpen ? ' is-open' : '') + '" data-learn-idx="' + idx + '">' +
        '<button type="button" class="learn-path-head" aria-expanded="' + (isOpen ? 'true' : 'false') + '">' +
          '<span class="learn-path-badge" aria-hidden="true">' + badgeIcon + '</span>' +
          '<span class="learn-path-meta">' +
            '<span class="learn-path-title">' + esc(m.title) + '</span>' +
            '<span class="learn-path-sub">' + progPathSub(pinfo.items[idx] || { done: m.done, locked: m.locked, known: false }, isCur, m.duration, ru) + '</span>' +
          '</span>' +
          '<span class="learn-path-chev" aria-hidden="true">▾</span>' +
        '</button>' +
        '<div class="learn-path-body"' + (isOpen ? '' : ' hidden') + '>' +
          (m.desc ? '<p class="learn-path-desc">' + esc(m.desc) + '</p>' : '') +
          (!m.locked
            ? '<button type="button" class="btn ' + (isCur ? 'gold' : 'secondary') + ' smallbtn learn-open-btn" data-learn-open="' + idx + '">' + esc(btnTxt) + '</button>'
            : '<p class="learn-lock-note">🔒 ' + esc(ru ? 'Сдайте тест предыдущего модуля' : 'Алдыңкы модулдун тестин тапшырыңыз') + '</p>') +
        '</div>' +
      '</article>';
    }).join('');

    // Mirror existing metrics cleanly inside the collapsed "More" section
    var legacyMetrics = Array.prototype.slice.call(homeSec.querySelectorAll(':scope > .metrics .metric')).map(function (el) {
      var lbl = el.querySelector('label');
      var val = el.querySelector('b');
      return {
        label: lbl ? lbl.textContent.trim() : '',
        val: val ? val.textContent.trim() : '—'
      };
    });

    var statsHtml = legacyMetrics.map(function (st) {
      return '<div class="learn-mini-stat"><span>' + esc(st.label) + '</span><b>' + esc(st.val) + '</b></div>';
    }).join('');

    var shell = homeSec.querySelector('.learn-shell');
    if (!shell) {
      shell = document.createElement('div');
      shell.className = 'learn-shell';
      homeSec.insertBefore(shell, homeSec.firstChild);
    }

    var wasMoreOpen = !!(shell.querySelector('.learn-more-details') && shell.querySelector('.learn-more-details').open);
    var prevDoneList = shell.querySelector('.learn-done-list');
    if (prevDoneList) progDoneListOpen = prevDoneList.open;

    var html =

      '<section class="hero learn-hero">' +
        '<div class="hero-copy">' +
          '<span class="hero-pill">' + esc(courseTitle) + '</span>' +
          '<h2>' + esc((ru ? 'Здравствуйте, ' : 'Саламатсызбы, ') + firstName + '!') + '</h2>' +
          '<p class="hero-greeting">' + esc(heroSub) + '</p>' +
          '<p class="course-listener-status" style="margin:10px 0 16px;font-weight:700">' + esc(ru ? 'Статус: Слушатель-учитель' : 'Статусу: Угуучу мугалим') + '</p>' +
          '<div class="course-actions">' +
            '<button type="button" class="btn gold learn-start-btn" id="learnStartPrimary">' + esc(startCtaLabel) + '</button>' +
          '</div>' +
        '</div>' +
        (artSrc ? '<div class="hero-visual"><div class="hero-art-wrap" aria-hidden="true"><img class="hero-art-img" src="' + esc(artSrc) + '" alt="" width="150" height="150"></div></div>' : '') +
      '</section>' +

      '<section class="card learn-progress-strip learn-prog-card" aria-label="' + esc(ru ? 'Прогресс' : 'Прогресс') + '">' +
        progCardHtml(pinfo, ru) +
      '</section>' +

      '<section class="card learn-howto">' +
        '<div class="learn-howto-title">' + esc(ru ? 'Как учиться?' : 'Кантип окуйм?') + '</div>' +
        '<ol class="learn-howto-steps">' +
          '<li><span class="learn-step-num">1</span><span>' + esc(ru ? 'Изучите урок' : 'Сабакты окуңуз') + '</span></li>' +
          '<li><span class="learn-step-num">2</span><span>' + esc(ru ? 'Сдайте практику и тест' : 'Тапшырманы жана тестти тапшырыңыз') + '</span></li>' +
          '<li><span class="learn-step-num">3</span><span>' + esc(ru ? 'Откроется следующий → сертификат' : 'Кийинкиси ачылат → сертификат') + '</span></li>' +
        '</ol>' +
      '</section>' +

      '<section class="learn-path-wrap">' +
        '<div class="learn-section-head"><h3>' + esc(ru ? 'План обучения' : 'Окуу жолу') + '</h3><span class="learn-path-count">' + doneCnt + ' / ' + totalMods + '</span></div>' +
        '<div class="learn-path">' + pathHtml + '</div>' +
      '</section>' +

      '<details class="card learn-more-details"' + (wasMoreOpen ? ' open' : '') + '>' +
        '<summary class="learn-more-summary">' + esc(ru ? 'Ещё: статистика, материалы и настройки' : 'Дагы: статистика, материалдар жана жөндөөлөр') + '</summary>' +
        '<div class="learn-more-inner">' +
          (statsHtml ? '<div class="learn-mini-stats">' + statsHtml + '</div>' : '') +
          '<div class="learn-more-links">' +
            '<button type="button" class="btn secondary smallbtn" data-learn-nav="certificate">' + esc(ru ? 'Сертификат' : 'Сертификат') + '</button>' +
            '<button type="button" class="btn secondary smallbtn" data-learn-nav="stats">' + esc(ru ? 'Мои результаты' : 'Менин жыйынтыктарым') + '</button>' +
            '<button type="button" class="btn secondary smallbtn" data-learn-nav="resources">' + esc(ru ? 'База знаний' : 'Билим базасы') + '</button>' +
            '<button type="button" class="btn secondary smallbtn" data-learn-nav="python">' + esc(ru ? 'Активные методы' : 'Активдүү ыкмалар') + '</button>' +
            '<button type="button" class="btn secondary smallbtn" data-learn-nav="assessment">' + esc(ru ? 'Итоговая оценка' : 'Жыйынтык баалоо') + '</button>' +
            '<button type="button" class="btn secondary smallbtn" data-learn-nav="profile">' + esc(ru ? 'Профиль' : 'Профиль') + '</button>' +
            '<button type="button" class="btn secondary smallbtn" data-learn-nav="settings">' + esc(ru ? 'Настройки' : 'Орнотуулар') + '</button>' +
          '</div>' +
        '</div>' +
      '</details>';

    // Skip identical re-renders so buttons are not detached mid-click and open sections stay put.
    if (shell.__progHtml !== html) {
      shell.__progHtml = html;
      shell.innerHTML = html;
    } else {
      progLessonLine();
      return;
    }
    var detL = shell.querySelector('.learn-done-list');
    if (detL) detL.addEventListener('toggle', function () { progDoneListOpen = detL.open; });
    var pn = shell.querySelector('[data-prog-next]');
    if (pn) pn.addEventListener('click', function () {
      var t = mods[parseInt(pn.getAttribute('data-prog-next'), 10)];
      if (t && t.button && !t.locked) t.button.click(); else clickNav('modules');
    });
    var pc = shell.querySelector('[data-prog-cert]');
    if (pc) pc.addEventListener('click', function () { clickNav('certificate'); });

    var startBtn = shell.querySelector('#learnStartPrimary');
    if (startBtn) {
      startBtn.addEventListener('click', function () {
        if (allDone) { clickNav('certificate'); return; }
        if (nextMod && nextMod.button) { nextMod.button.click(); }
        else { clickNav('modules'); }
      });
    }

    shell.querySelectorAll('.learn-path-head').forEach(function (headBtn) {
      headBtn.addEventListener('click', function () {
        var item = headBtn.closest('.learn-path-item');
        if (!item) return;
        var idx = parseInt(item.getAttribute('data-learn-idx'), 10);
        var wasOpen = item.classList.contains('is-open');
        shell.querySelectorAll('.learn-path-item').forEach(function (other) {
          other.classList.remove('is-open');
          var b = other.querySelector('.learn-path-head');
          var bd = other.querySelector('.learn-path-body');
          if (b) b.setAttribute('aria-expanded', 'false');
          if (bd) bd.hidden = true;
        });
        if (!wasOpen) {
          openModuleIndex = idx;
          item.classList.add('is-open');
          headBtn.setAttribute('aria-expanded', 'true');
          var bd = item.querySelector('.learn-path-body');
          if (bd) bd.hidden = false;
        } else {
          openModuleIndex = -1;
        }
      });
    });

    shell.querySelectorAll('[data-learn-open]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = parseInt(btn.getAttribute('data-learn-open'), 10);
        var target = mods[idx];
        if (target && target.button) target.button.click();
      });
    });

    shell.querySelectorAll('[data-learn-nav]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        clickNav(btn.getAttribute('data-learn-nav'));
      });
    });
  }

  function renderListenerStatus() {
    var app = document.getElementById('app');
    if (!app) return;
    var text = isRu() ? 'Статус: Слушатель-учитель' : 'Статусу: Угуучу мугалим';
    function place(id, parent, after, before) {
      if (!parent) return;
      var node = document.getElementById(id);
      if (!node) {
        node = document.createElement('div');
        node.id = id;
        node.className = after ? 'side-school course-listener-status' : 'notice course-listener-status';
        node.setAttribute('data-user-content', '');
        node.style.fontWeight = '700';
        node.style.marginTop = after ? '4px' : '12px';
        if (after) after.parentNode.insertBefore(node, after.nextSibling);
        else parent.insertBefore(node, before || null);
      }
      if (node.textContent !== text) node.textContent = text;
    }
    var school = document.getElementById('sideSchool');
    if (school) place('sideListenerStatus', school.parentNode, school, null);
    var form = document.getElementById('profileForm');
    if (form) place('profileListenerStatus', form.parentNode, null, form);
  }

  function enhancePresentation() {
    var body = document.body;
    if (!body || !body.classList.contains('course-redesign')) return;

    var slug = body.getAttribute('data-course-brand') || '';
    var artSrc = ART_MAP[slug];

    // 1. Unified circular institute emblem in the white top header
    document.querySelectorAll('.site-header .course-brand-logo').forEach(function (img) {
      if (img.getAttribute('src') !== LOGO_SRC) {
        img.setAttribute('src', LOGO_SRC);
      }
    });

    // 1b. Logo opens the institute homepage in the current language
    var curLang = isRu() ? 'ru' : 'ky';
    document.querySelectorAll('a.brand-home-link').forEach(function (a) {
      a.href = 'https://chyi-institut.github.io/?lang=' + curLang;
    });

    // 2. Mark back-to-main-site links as primary violet pills
    document.querySelectorAll('.course-home-bar .course-home-link').forEach(function (a) {
      var href = a.getAttribute('href') || '';
      if (href.indexOf('chyi-institut.github.io/?lang=') !== -1) {
        a.classList.add('course-home-back');
      }
    });

    // 3. Inject 3D subject illustration into public AuthGate hero
    if (artSrc) {
      var authHero = document.querySelector('#authGate .auth-copy.course-entry');
      if (authHero && !authHero.querySelector('.course-entry-art')) {
        var artWrap = document.createElement('div');
        artWrap.className = 'course-entry-art';
        artWrap.setAttribute('aria-hidden', 'true');
        var img = document.createElement('img');
        img.src = artSrc;
        img.alt = '';
        img.width = 200;
        img.height = 200;
        artWrap.appendChild(img);
        authHero.appendChild(artWrap);
      }
    }

    // 4. Calm learner view & sidebar organization
    renderListenerStatus();
    syncActiveScreenClasses();
    organizeSidebar();
    renderCalmHome();
    try { progTick(); } catch (e) { /* progress decoration is optional */ }
    if (!window.__progPoll) {
      window.__progPoll = setInterval(function () {
        try {
          var app = document.getElementById('app');
          if (!app || app.hidden || document.hidden) return;
          var homeSec = document.getElementById('screen-home');
          if (homeSec && !homeSec.hidden) renderCalmHome();
          progTick();
        } catch (e) { /* optional */ }
      }, 1500);
    }
  }

  function scheduleEnhance() {
    if (rafScheduled) return;
    rafScheduled = true;
    requestAnimationFrame(function () {
      rafScheduled = false;
      enhancePresentation();
    });
  }

  function setupObservers() {
    var mo = new MutationObserver(scheduleEnhance);
    ['app', 'screen-home', 'screen-lesson', 'moduleGrid', 'homeModules', 'desktopNav', 'welcomeName', 'homeDone'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        mo.observe(el, {
          attributes: true,
          attributeFilter: ['hidden', 'class', 'aria-current'],
          childList: id === 'moduleGrid' || id === 'homeModules' || id === 'desktopNav' || id === 'welcomeName' || id === 'homeDone',
          characterData: id === 'welcomeName' || id === 'homeDone',
          subtree: id === 'welcomeName' || id === 'homeDone'
        });
      }
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      enhancePresentation();
      setupObservers();
    });
  } else {
    enhancePresentation();
    setupObservers();
  }

  // Ensure clicking the institute logo always opens the homepage in the active language
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a.brand-home-link') : null;
    if (!a) return;
    var curLang = isRu() ? 'ru' : 'ky';
    a.href = 'https://chyi-institut.github.io/?lang=' + curLang;
  }, true);
})();
