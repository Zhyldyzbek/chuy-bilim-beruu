/* Информатика курсу: taryh/js/31-course-entry.js файлынан build_inf.py менен түзүлгөн. Түздөн-түз оңдобоңуз. */
/* Түпнуска скрипттен көчүрүлгөн (31-course-entry.js). */
(() => {
  const messages = {
    ky: {
      eyebrow: 'Мугалимдердин кесиптик өнүгүүсү',
      lead: 'Инсан, укук, мамлекет, экономика жана туруктуу өнүгүү. Сабакка даяр схемаларды карап, тапшырмаларды аткарыңыз.',
      title: 'Адам жана коомду практикада үйрөтүү',
      register: 'Курска катталуу',
      footer: 'ЧОББИ · Адам жана коом мугалимдеринин кесиптик өнүгүү курсу',
      burana: 'Активдүү ыкмалар',
    },
    ru: {
      eyebrow: 'Профессиональное развитие учителей',
      lead: 'Личность, право, государство, экономика и устойчивое развитие. Изучайте схемы и выполняйте задания для урока.',
      title: '«Человек и общество» через практику',
      register: 'Записаться на курс',
      footer: 'ЧОИО · Курс профессионального развития учителей «Человека и общества»',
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
