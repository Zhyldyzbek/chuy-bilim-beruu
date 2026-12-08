/* Информатика курсу: taryh/js/31-course-entry.js файлынан build_inf.py менен түзүлгөн. Түздөн-түз оңдобоңуз. */
/* Түпнуска скрипттен көчүрүлгөн (31-course-entry.js). */
(() => {
  const messages = {
    ky: {
      eyebrow: 'Мугалимдердин кесиптик өнүгүүсү',
      title: 'Кыргыз тили жана адабияты',
      register: 'Курска катталуу',
      footer: 'ЧОББИ · Кыргыз тили жана адабияты мугалимдеринин кесиптик өнүгүү курсу',
      burana: 'Активдүү ыкмалар',
    },
    ru: {
      eyebrow: 'Профессиональное развитие учителей',
      title: 'Кыргызский язык и литература',
      register: 'Записаться на курс',
      footer: 'ЧОИО · Курс профессионального развития учителей кыргызского языка и литературы',
      burana: 'Активные методы',
    },
  };

  function updateCourseLanguage() {
    const copy = messages[document.documentElement.lang] ?? messages.ky;
    document.querySelectorAll('[data-entry-copy]').forEach(node => {
      node.textContent = copy[node.dataset.entryCopy];
    });
  }

  const courseRegister = $('courseRegister');
  if (courseRegister) courseRegister.onclick = () => {
    tab('register');
    const card = document.querySelector('#authGate .auth-card');
    if (card) card.scrollIntoView({behavior: 'smooth', block: 'start'});
    $('regName').focus();
  };
  $('buranaPracticeOpen').onclick = () => {
    if (!user) return;
    if (typeof window.openPythonPractice === 'function') window.openPythonPractice();
    else go('python');
  };
  document.addEventListener('history:language', updateCourseLanguage);
  updateCourseLanguage();
})();
