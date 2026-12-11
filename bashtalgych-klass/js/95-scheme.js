/* Сабак схемасы: 1–4-класс үчүн төрт кыска иш.
 * Жыйынтык ушул браузердеги прогрессте сакталат (pythonPassed). Серверге эч нерсе жиберилбейт. */
(function () {
  'use strict';
  const hostId = 'pythonLab';
  const tasks = [
    {
      id: 'frame',
      ky: {title: 'Сабактын алкагы', lead: 'Бир класстын бир сабагын мүнөтү менен жазыңыз. 1-класс — 35, 2-класс — 40, 3–4-класс — 45 мүнөт.', fields: ['Класс жана мүнөт', 'Көрүнүүчү натыйжа', 'Окуучу эмне кылат', 'Текшерүү'], save: 'Алкакты сактоо'},
      ru: {title: 'Рамка урока', lead: 'Запишите один урок одного класса с минутами. 1 класс — 35, 2 класс — 40, 3–4 классы — 45 минут.', fields: ['Класс и минуты', 'Видимый результат', 'Что делает ученик', 'Проверка'], save: 'Сохранить рамку'},
    },
    {
      id: 'read',
      ky: {title: 'Түшүнүүнүн үч суроосу', lead: 'Кыска текстке ким, эмне болду жана эмне үчүн деген суроо жазыңыз. Жоопту тексттен табууга болот.', fields: ['Тексттин аталышы', 'Ким?', 'Эмне болду?', 'Эмне үчүн?'], save: 'Суроону сактоо'},
      ru: {title: 'Три вопроса на понимание', lead: 'К короткому тексту запишите вопросы: кто, что случилось и почему. Ответ можно найти в тексте.', fields: ['Название текста', 'Кто?', 'Что случилось?', 'Почему?'], save: 'Сохранить вопросы'},
    },
    {
      id: 'math',
      ky: {title: 'Санды сүйлөшүү', lead: 'Бир маселе: сан, сүрөт же буюм, окуучунун сүрөөлөрү жана бир суроо.', fields: ['Класс', 'Сан же чоңдук', 'Окуучу эмнени көрсөтөт', 'Бир суроо'], save: 'Сүйлөшүүнү сактоо'},
      ru: {title: 'Разговор о числе', lead: 'Одна задача: число, рисунок или предмет, показ ученика и один вопрос.', fields: ['Класс', 'Число или величина', 'Что показывает ученик', 'Один вопрос'], save: 'Сохранить разговор'},
    },
    {
      id: 'home',
      ky: {title: 'Ата-энеге кыска кат', lead: 'Баланы башка бала менен салыштырбаңыз. Эмне кылганын жана кийинки бир кадамды жазыңыз.', fields: ['Класс (аты жок)', 'Бүгүн эмне кылды', 'Кийинки бир кадам', 'Үйдө кантип жардам берет'], save: 'Катты сактоо'},
      ru: {title: 'Короткая записка родителю', lead: 'Не сравнивайте ребёнка с другим ребёнком. Напишите, что он сделал, и один следующий шаг.', fields: ['Класс без имени', 'Что сделал сегодня', 'Один следующий шаг', 'Как помочь дома'], save: 'Сохранить записку'},
    },
  ];

  const ui = {
    ky: {kicker: 'Сабак схемасы', title: 'Сабакка даяр төрт барак', lead: 'Алкак, түшүнүү суроосу, санды сүйлөшүү жана ата-энеге кат. Ар бири сакталганда көнүгүүлөрдүн эсебине кошулат.', need: 'Ар талаага кеминде 8 белги жазыңыз.', saved: 'Сакталды.', done: 'Аткарылды'},
    ru: {kicker: 'Схема урока', title: 'Четыре листа к уроку', lead: 'Рамка, вопрос на понимание, разговор о числе и записка родителю. Каждая сохранённая работа добавляется к счётчику упражнений.', need: 'В каждое поле напишите не меньше 8 символов.', saved: 'Сохранено.', done: 'Выполнено'},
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
        done.add(task.id);
        if (typeof updateSummary === 'function') updateSummary();
        if (typeof renderStats === 'function') renderStats();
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
