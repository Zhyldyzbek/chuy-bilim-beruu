/* Информатика курсу: taryh/js/31-course-entry.js файлынан build_inf.py менен түзүлгөн. Түздөн-түз оңдобоңуз. */
/* Түпнуска скрипттен көчүрүлгөн (31-course-entry.js). */
(() => {
  const messages = {
    ky: {
      eyebrow: 'Мугалимдердин кесиптик өнүгүүсү',
      title: 'Дене тарбия',
      register: 'Курска катталуу',
      footer: 'ЧОББИ · Дене тарбия мугалимдеринин кесиптик өнүгүү курсу',
      burana: 'Активдүү ыкмалар',
    },
    ru: {
      eyebrow: 'Профессиональное развитие учителей',
      title: 'Физическая культура',
      register: 'Записаться на курс',
      footer: 'ЧОИО · Курс профессионального развития учителей физической культуры',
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
