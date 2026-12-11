/* Информатика курсу: taryh/js/31-course-entry.js файлынан build_inf.py менен түзүлгөн. Түздөн-түз оңдобоңуз. */
/* Түпнуска скрипттен көчүрүлгөн (31-course-entry.js). */
(() => {
  const messages = {
    ky: {
      eyebrow: 'Мугалимдердин кесиптик өнүгүүсү',
      lead: 'Түстөн оймого, долбоордон баалоого чейин. Мектеп сабагында колдонууга даяр схемаларды карап, тапшырмаларды аткарыңыз.',
      title: 'Сүрөт искусство жана технология',
      register: 'Курска катталуу',
      footer: 'ЧОББИ · Сүрөт искусство жана технология мугалимдеринин кесиптик өнүгүү курсу',
      burana: 'Түс жана композиция',
    },
    ru: {
      eyebrow: 'Профессиональное развитие учителей',
      lead: 'От цвета к орнаменту, от проекта к оцениванию. Смотрите схемы, которые можно применить на уроке, и выполняйте задания.',
      title: 'Изобразительное искусство и технология',
      register: 'Записаться на курс',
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
