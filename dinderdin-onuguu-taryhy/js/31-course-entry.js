/* Диндердин өнүгүү тарыхы курсунун кирүү экраны. */
(() => {
  const messages = {
    ky: {
      eyebrow: 'Мугалимдердин кесиптик өнүгүүсү',
      title: 'Диндердин өнүгүү тарыхы',
      register: 'Курска катталуу',
      footer: 'ЧОББИ · Диндердин өнүгүү тарыхы мугалимдеринин кесиптик өнүгүү курсу',
      burana: 'Сабак схемасы',
    },
    ru: {
      eyebrow: 'Профессиональное развитие учителей',
      title: 'История развития религий',
      register: 'Записаться на курс',
      footer: 'ЧОИО · Курс профессионального развития учителей истории развития религий',
      burana: 'Схема урока',
    },
  };

  function updateCourseLanguage() {
    const copy = messages[document.documentElement.lang] ?? messages.ky;
    document.querySelectorAll('[data-entry-copy]').forEach(node => {
      const value = copy[node.dataset.entryCopy];
      if (value) node.textContent = value;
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
