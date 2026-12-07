/* Активдүү ыкмалар: дебат, кейс, роль жана фактчекинг.
 * Жыйынтык ушул браузердеги прогрессте сакталат (pythonPassed тизмеси — статистиканын эсеби үчүн).
 * Серверге эч нерсе жиберилбейт. */
(function () {
  'use strict';
  const hostId = 'pythonLab';
  const tasks = [
    {
      id: 'debate',
      ky: {title: 'Дебаттын сунушу', lead: 'Мектептин ички чечими жөнүндө бир сунуш жазыңыз. Партиялык ураан жазбаңыз.', fields: ['Сунуш', '«Ооба» тараптын далилы', '«Жок» тараптын далилы', 'Токтотуу эрежеси'], save: 'Дебатты сактоо'},
      ru: {title: 'Предложение для дебатов', lead: 'Запишите предложение о внутреннем решении школы. Не пишите партийный лозунг.', fields: ['Предложение', 'Доказательство «за»', 'Доказательство «против»', 'Правило остановки'], save: 'Сохранить дебаты'},
    },
    {
      id: 'case',
      ky: {title: 'Кейс: укук жана милдет', lead: 'Бир мектеп эрежесин укук менен милдетке бөлүңүз. Чыныгы ысым жазбаңыз.', fields: ['Эреже', 'Окуучунун укугу', 'Окуучунун милдети', 'Ачык суроо'], save: 'Кейсти сактоо'},
      ru: {title: 'Кейс: право и обязанность', lead: 'Разделите одно школьное правило на право и обязанность. Не пишите реальное имя.', fields: ['Правило', 'Право ученика', 'Обязанность ученика', 'Открытый вопрос'], save: 'Сохранить кейс'},
    },
    {
      id: 'role',
      ky: {title: 'Үч роль', lead: 'Бир окуяга үч роль жазыңыз. Аягында окуучу рольдон чыгат.', fields: ['Окуя (аты жок)', 'Окуучунун сүйлөмү', 'Мугалимдин сүйлөмү', 'Ата-эненин сүйлөмү'], save: 'Ролдорду сактоо'},
      ru: {title: 'Три роли', lead: 'Напишите три роли к одной истории. В конце ученик выходит из роли.', fields: ['История без имени', 'Фраза ученика', 'Фраза учителя', 'Фраза родителя'], save: 'Сохранить роли'},
    },
    {
      id: 'fact',
      ky: {title: 'Фактчекинг', lead: 'Кыска текстти текшериңиз. Билбеген жерди толтурбаңыз.', fields: ['Текст', 'Ким жазган же булак', 'Качан же «дата жок»', 'Эмне белгисиз'], save: 'Текшерүүнү сактоо'},
      ru: {title: 'Фактчекинг', lead: 'Проверьте короткий текст. Не заполняйте неизвестное.', fields: ['Текст', 'Кто написал или источник', 'Когда или «даты нет»', 'Что неизвестно'], save: 'Сохранить проверку'},
    },
  ];

  const ui = {
    ky: {kicker: 'Активдүү ыкмалар', title: 'Сабакка даяр ыкма', lead: 'Төрт кыска иш: дебат, кейс, роль жана фактчекинг. Ар бири сакталганда көнүгүүлөрдүн эсебине кошулат.', need: 'Ар талаага кеминде 8 белги жазыңыз.', saved: 'Сакталды.', done: 'Аткарылды', open: 'Ачуу'},
    ru: {kicker: 'Активные методы', title: 'Метод, готовый к уроку', lead: 'Четыре коротких работы: дебаты, кейс, роль и фактчекинг. Каждая сохранённая работа добавляется к счётчику упражнений.', need: 'В каждое поле напишите не меньше 8 символов.', saved: 'Сохранено.', done: 'Выполнено', open: 'Открыть'},
  };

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
