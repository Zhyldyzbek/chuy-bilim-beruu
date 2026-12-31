/* CHOBBI Course Pages Redesign — Presentation-only hooks (3D hero art, institute logo, top pills) */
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
    var curLang = document.documentElement.lang === 'ru' ? 'ru' : 'ky';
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


    // 2b. Ensure every .course-home-bar (including signed-in #app) has a Cabinet pill
    document.querySelectorAll('.course-home-bar').forEach(function (bar) {
      if (!bar.querySelector('a[href*="cabinet.html"]')) {
        var kyCab = document.createElement('a');
        kyCab.className = 'course-home-link';
        kyCab.setAttribute('lang', 'ky');
        kyCab.href = 'https://chyi-institut.github.io/cabinet.html';
        kyCab.textContent = 'Жеке кабинет';
        var ruCab = document.createElement('a');
        ruCab.className = 'course-home-link';
        ruCab.setAttribute('lang', 'ru');
        ruCab.href = 'https://chyi-institut.github.io/cabinet.html';
        ruCab.textContent = 'Личный кабинет';
        bar.appendChild(kyCab);
        bar.appendChild(ruCab);
      }
    });

    if (!artSrc) return;

    // 3. Inject 3D subject illustration into public AuthGate hero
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

    // 4. Inject 3D subject illustration beside #homeRing inside signed-in #screen-home .hero
    var homeHero = document.querySelector('#screen-home .hero');
    var homeRing = document.getElementById('homeRing');
    if (homeHero && homeRing && !homeHero.querySelector('.hero-visual')) {
      var visual = document.createElement('div');
      visual.className = 'hero-visual';
      var heroArt = document.createElement('div');
      heroArt.className = 'hero-art-wrap';
      heroArt.setAttribute('aria-hidden', 'true');
      var heroImg = document.createElement('img');
      heroImg.className = 'hero-art-img';
      heroImg.src = artSrc;
      heroImg.alt = '';
      heroImg.width = 200;
      heroImg.height = 200;
      heroArt.appendChild(heroImg);
      visual.appendChild(heroArt);
      homeRing.parentNode.insertBefore(visual, homeRing);
      visual.appendChild(homeRing);
    }
  }

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a.brand-home-link') : null;
    if (a) a.href = 'https://chyi-institut.github.io/?lang=' + (document.documentElement.lang === 'ru' ? 'ru' : 'ky');
  }, true);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', enhancePresentation);
  } else {
    enhancePresentation();
  }
})();
