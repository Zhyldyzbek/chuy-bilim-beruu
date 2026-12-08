/* Активдүү ыкмалар: текст, жазуу, талдоо жана оозеки кеп.
 * Жыйынтык ушул браузердеги прогрессте сакталат (pythonPassed тизмеси — статистиканын эсеби үчүн).
 * Серверге эч нерсе жиберилбейт. */
(function () {
  'use strict';
  const hostId = 'pythonLab';
  const tasks = [{"id":"listen-1","ky":{"title":"Угуунун чеги","lead":"Бир класс үчүн угуунун мүнөтүн жана бир суроону жазыңыз.","fields":["Класс жана мүнөт","Тексттин темасы","Суроо: What is it about?","Күтүлгөн жооп"],"save":"Угуу барагын сактоо"},"ru":{"title":"Предел аудирования","lead":"Запишите минуты аудирования и один вопрос для одного класса.","fields":["Класс и минуты","Тема текста","Вопрос: What is it about?","Ожидаемый ответ"],"save":"Сохранить лист аудирования"}},{"id":"speak-1","ky":{"title":"Жупта сүйлөө","lead":"Диалогдун суроосун жана үч критерийди жазыңыз.","fields":["Суроо англисче","Көлөм","Теманын белгиси","Унчуккан окуучу эмне жазат"],"save":"Сүйлөө барагын сактоо"},"ru":{"title":"Говорение в паре","lead":"Запишите вопрос диалога и три критерия.","fields":["Вопрос по-английски","Объём","Признак темы","Что пишет молчащий ученик"],"save":"Сохранить лист говорения"}},{"id":"form-1","ky":{"title":"Бир форма","lead":"Бир кырдаал жана бир сүйлөм жазыңыз.","fields":["Класс","Кырдаал","Окуучунун сүйлөмү","Маанини текшерген суроо"],"save":"Форма барагын сактоо"},"ru":{"title":"Одна форма","lead":"Запишите одну ситуацию и одно предложение.","fields":["Класс","Ситуация","Предложение ученика","Вопрос, который проверяет смысл"],"save":"Сохранить лист формы"}},{"id":"level-1","ky":{"title":"Эки колдоо","lead":"Бир тапшырмага эки колдоо жазыңыз. Критерий бир.","fields":["Тапшырма","Критерий","Биринчи колдоо","Экинчи колдоо"],"save":"Колдоо барагын сактоо"},"ru":{"title":"Две поддержки","lead":"Запишите две поддержки к одному заданию. Критерий один.","fields":["Задание","Критерий","Первая поддержка","Вторая поддержка"],"save":"Сохранить лист поддержки"}}];

  const ui = {"ky":{"kicker":"Активдүү ыкмалар","title":"Сабакка даяр ыкма","lead":"Төрт кыска иш: угуу, сүйлөө, бир форма жана эки колдоо. Ар бири сакталганда көнүгүүлөрдүн эсебине кошулат.","need":"Ар талаага кеминде 8 белги жазыңыз.","saved":"Сакталды.","done":"Аткарылды","open":"Ачуу"},"ru":{"kicker":"Активные методы","title":"Приём, готовый к уроку","lead":"Четыре коротких работы: аудирование, говорение, одна форма и две поддержки. Каждая сохранённая работа добавляется к счётчику упражнений.","need":"В каждое поле напишите не меньше 8 символов.","saved":"Сохранено.","done":"Выполнено","open":"Открыть"}};

  const lang = () => (document.documentElement.lang === 'ru' ? 'ru' : 'ky');
  const passed = () => {
    if (!progressData.pythonPassed) progressData.pythonPassed = [];
    return progressData.pythonPassed;
  };

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function render() {
    const host = document.getElementById(hostId);
    if (!host || typeof user === 'undefined' || !user) return;
    const L = lang();
    const t = ui[L];
    host.replaceChildren();
    const head = el('header', 'card');
    head.append(el('span', 'overline', t.kicker), el('h2', '', t.title), el('p', 'muted', t.lead));
    host.append(head);
    const done = new Set(passed());
    tasks.forEach(task => {
      const copy = task[L];
      const card = el('article', 'card');
      card.append(el('h3', '', copy.title), el('p', '', copy.lead));
      const form = document.createElement('form');
      form.className = 'stack';
      const inputs = copy.fields.map(label => {
        const field = el('label', 'field');
        field.append(el('span', '', label));
        const area = document.createElement('textarea');
        area.rows = 2;
        area.maxLength = 500;
        area.required = true;
        field.append(area);
        form.append(field);
        return area;
      });
      const status = el('p', 'small', done.has(task.id) ? t.done : '');
      status.setAttribute('role', 'status');
      const button = el('button', 'btn', copy.save);
      button.type = 'submit';
      form.append(button, status);
      form.onsubmit = event => {
        event.preventDefault();
        if (inputs.some(input => input.value.trim().length < 8)) {
          status.textContent = t.need;
          return;
        }
        if (!done.has(task.id)) passed().push(task.id);
        if (typeof saveData === 'function') saveData();
        status.textContent = t.saved;
        if (typeof updateSummary === 'function') updateSummary();
      };
      card.append(form);
      host.append(card);
    });
  }

  window.openPythonPractice = () => {
    if (typeof go === 'function') go('python');
    render();
  };
  document.addEventListener('history:screen', () => {
    if (typeof screen !== 'undefined' && screen === 'python') render();
  });
  document.addEventListener('history:language', () => {
    if (typeof screen !== 'undefined' && screen === 'python') render();
  });
})();
