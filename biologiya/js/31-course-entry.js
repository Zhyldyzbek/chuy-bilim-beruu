/* Биология курсунун кирүү картасы. */
(() => {
  const messages = {
    ky: {
      eyebrow: 'Мугалимдердин кесиптик өнүгүүсү',
      title: 'Биология',
      register: 'Курска катталуу',
      footer: 'ЧОББИ · Биология мугалимдеринин кесиптик өнүгүү курсу',
      burana: 'Активдүү ыкмалар',
    },
    ru: {
      eyebrow: 'Повышение квалификации учителей',
      title: 'Биология',
      register: 'Записаться на курс',
      footer: 'ЧОИО · Курс профессионального развития учителей биологии',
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
