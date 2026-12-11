/* Информатика курсу: taryh/js/31-course-entry.js файлынан build_inf.py менен түзүлгөн. Түздөн-түз оңдобоңуз. */
/* Түпнуска скрипттен көчүрүлгөн (31-course-entry.js). */
(() => {
  const messages = {
    ky: {
      eyebrow: 'Мугалимдердин кесиптик өнүгүүсү',
      title: 'Сүрөт искусство жана технология',
      footer: 'ЧОББИ · Сүрөт искусство жана технология мугалимдеринин кесиптик өнүгүү курсу',
      burana: 'Түс жана композиция',
    },
    ru: {
      eyebrow: 'Профессиональное развитие учителей',
      title: 'Изобразительное искусство и технология',
      footer: 'ЧОИО · Курс профессионального развития учителей изобразительного искусства и технологии',
      burana: 'Цвет и композиция',
    },
  };

  function updateCourseLanguage() {
    const copy = messages[document.documentElement.lang] ?? messages.ky;
    document.querySelectorAll('[data-entry-copy]').forEach(node => {
      node.textContent = copy[node.dataset.entryCopy];
    });
  }

  $('buranaPracticeOpen').onclick = () => {
    if (!user) return;
    if (typeof window.openPythonPractice === 'function') window.openPythonPractice();
    else go('python');
  };
  document.addEventListener('history:language', updateCourseLanguage);
  updateCourseLanguage();
})();
