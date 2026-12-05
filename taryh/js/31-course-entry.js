/* Түпнуска скрипттен көчүрүлгөн (31-course-entry.js). */
(() => {
  const messages = {
    ky: {
      artCredit: 'Бурана · Көркөм иллюстрация',
      eyebrow: 'Квалификацияны жогорулатуу курсу',
      lead: 'Тарых мугалимдери үчүн онлайн курс: лекциялар, практикалык иштер, автоматтык тесттер жана сертификат.',
      title: 'Тарыхты окутуунун теориясы жана методикасы',
      register: 'Курска катталуу',
      burana: 'Бурана боюнча көнүгүү',
    },
    ru: {
      artCredit: 'Бурана · Художественная иллюстрация',
      eyebrow: 'Курс повышения квалификации',
      lead: 'Онлайн-курс для учителей истории: лекции, практические работы, автоматические тесты и сертификат.',
      title: 'Теория и методика преподавания истории',
      register: 'Записаться на курс',
      burana: 'Упражнение о Буране',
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
    const reading = $('readingSelect');
    if (reading.value !== 'burana') {
      reading.value = 'burana';
      updateReadingText();
    }
    go('reading');
    reading.focus();
  };
  document.addEventListener('history:language', updateCourseLanguage);
  updateCourseLanguage();
})();
