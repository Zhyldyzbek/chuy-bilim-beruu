/* Информатика курсу: taryh/js/31-course-entry.js файлынан build_inf.py менен түзүлгөн. Түздөн-түз оңдобоңуз. */
/* Түпнуска скрипттен көчүрүлгөн (31-course-entry.js). */
(() => {
  const messages = {
    ky: {
      artCredit: 'Санарип класс · Көркөм иллюстрация',
      eyebrow: 'Квалификацияны жогорулатуу курсу',
      lead: 'Информатика мугалимдери үчүн онлайн курс: лекциялар, практикалык иштер, автоматтык тесттер жана сертификат.',
      title: 'Информатиканы окутуунун теориясы жана методикасы',
      register: 'Курска катталуу',
      burana: 'Python практикуму',
    },
    ru: {
      artCredit: 'Цифровой класс · Художественная иллюстрация',
      eyebrow: 'Курс повышения квалификации',
      lead: 'Онлайн-курс для учителей информатики: лекции, практические работы, автоматические тесты и сертификат.',
      title: 'Теория и методика преподавания информатики',
      register: 'Записаться на курс',
      burana: 'Python-практикум',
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
