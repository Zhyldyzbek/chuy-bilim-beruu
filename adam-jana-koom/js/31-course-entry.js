/* Информатика курсу: taryh/js/31-course-entry.js файлынан build_inf.py менен түзүлгөн. Түздөн-түз оңдобоңуз. */
/* Түпнуска скрипттен көчүрүлгөн (31-course-entry.js). */
(() => {
  const messages = {
    ky: {
      eyebrow: 'Мугалимдердин кесиптик өнүгүүсү',
      lead: 'Инсан, укук, мамлекет, экономика жана туруктуу өнүгүү. Сабакка даяр схемаларды карап, тапшырмаларды аткарыңыз.',
      title: 'Адам жана коомду практикада үйрөтүү',
      register: 'Курска катталуу',
      statModules: 'окуу модулу',
      statPractices: 'практикалык иш',
      statQuestions: 'тест суроосу',
      footer: 'ЧОББИ · Адам жана коом мугалимдеринин кесиптик өнүгүү курсу',
      burana: 'Активдүү ыкмалар',
      caseHead: '5-класс · кейс',
      qLabel: 'Суроо.',
      qText: 'Эреже кимди коргойт?',
      dLabel: 'Далил.',
      dText: 'Класстын бир мисалы',
      sum: 'Жыйынтык. Бир сунуш',
    },
    ru: {
      eyebrow: 'Профессиональное развитие учителей',
      lead: 'Личность, право, государство, экономика и устойчивое развитие. Изучайте схемы и выполняйте задания для урока.',
      title: '«Человек и общество» через практику',
      register: 'Записаться на курс',
      statModules: 'учебных модулей',
      statPractices: 'практических работ',
      statQuestions: 'тестовых вопросов',
      footer: 'ЧОИО · Курс профессионального развития учителей «Человека и общества»',
      burana: 'Активные методы',
      caseHead: '5 класс · кейс',
      qLabel: 'Вопрос.',
      qText: 'Кого защищает правило?',
      dLabel: 'Доказательство.',
      dText: 'Один пример класса',
      sum: 'Итог. Одно предложение',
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
