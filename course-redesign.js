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

    // Ensure Cabinet link exists inside More list
    var cabLink = listEl.querySelector('a.side-cab-link');
    if (!cabLink) {
      cabLink = document.createElement('a');
      cabLink.className = 'nav-item nav-item-sub side-cab-link';
      cabLink.href = 'https://chyi-institut.github.io/cabinet.html';
      listEl.appendChild(cabLink);
    }
    cabLink.textContent = ru ? 'Личный кабинет →' : 'Жеке кабинет →';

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
            '<span class="learn-path-sub">' + esc(statusTxt + (m.duration ? (' · ' + m.duration) : '')) + '</span>' +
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

    shell.innerHTML =
      '<section class="hero learn-hero">' +
        '<div class="hero-copy">' +
          '<span class="hero-pill">' + esc(courseTitle) + '</span>' +
          '<h2>' + esc((ru ? 'Здравствуйте, ' : 'Саламатсызбы, ') + firstName + '!') + '</h2>' +
          '<p class="hero-greeting">' + esc(heroSub) + '</p>' +
          '<div class="course-actions">' +
            '<button type="button" class="btn gold learn-start-btn" id="learnStartPrimary">' + esc(startCtaLabel) + '</button>' +
          '</div>' +
        '</div>' +
        (artSrc ? '<div class="hero-visual"><div class="hero-art-wrap" aria-hidden="true"><img class="hero-art-img" src="' + esc(artSrc) + '" alt="" width="150" height="150"></div></div>' : '') +
      '</section>' +

      '<section class="card learn-progress-strip">' +
        '<div class="learn-progress-top">' +
          '<strong>' + esc(progressLabel) + '</strong>' +
          '<span class="learn-progress-pct">' + pct + '%</span>' +
        '</div>' +
        '<div class="progress learn-progress-bar"><i style="width:' + pct + '%"></i></div>' +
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
        '<div class="learn-section-head"><h3>' + esc(ru ? 'План обучения' : 'Окуу жолу') + '</h3></div>' +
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
            '<a class="btn secondary smallbtn" href="https://chyi-institut.github.io/cabinet.html">' + esc(ru ? 'Личный кабинет' : 'Жеке кабинет') + '</a>' +
          '</div>' +
        '</div>' +
      '</details>';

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
    syncActiveScreenClasses();
    organizeSidebar();
    renderCalmHome();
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
