/* Сабак схемасы: сезимтал тема үчүн төрт барак.
 * Жыйынтык ушул браузердеги прогрессте сакталат (pythonPassed). Серверге эч нерсе жиберилбейт. */
(function () {
  'use strict';
  const hostId = 'pythonLab';
  const tasks = [
    {
      id: 'rule-1',
      ky: {title: 'Талкуунун эрежеси', lead: 'Бир сабак үчүн төрт эреже жазыңыз. Эреже ишенимди сурабайт жана сабак башталардан мурун тактада турат.', fields: ['Класс жана тема', 'Эмне кылабыз', 'Эмнени сурабайбыз', 'Ким сүйлөбөй коё алат'], save: 'Эрежени сактоо'},
      ru: {title: 'Правило обсуждения', lead: 'Запишите четыре правила одного урока. Правило не спрашивает веру и стоит на доске до начала урока.', fields: ['Класс и тема', 'Что делаем', 'О чём не спрашиваем', 'Кто может не говорить'], save: 'Сохранить правило'},
    },
    {
      id: 'line-2',
      ky: {title: 'Үч дата жана бир белгисиз', lead: 'Бир салт үчүн үч даталуу факты жана бир «булакта жок» деген сап жазыңыз. Датаны божомол кылбаңыз.', fields: ['Салттын аты', 'Биринчи дата жана булак', 'Экинчи жана үчүнчү дата', 'Эмне белгисиз'], save: 'Сапты сактоо'},
      ru: {title: 'Три даты и одно неизвестное', lead: 'Для одной традиции запишите три датированных факта и одну строку «в источнике этого нет». Дату не угадывайте.', fields: ['Название традиции', 'Первая дата и источник', 'Вторая и третья даты', 'Что неизвестно'], save: 'Сохранить строки'},
    },
    {
      id: 'talk-3',
      ky: {title: 'Булак карточкасы', lead: 'Бир кыска текст: ким жазган, качан, эмнени далилдейт жана эмнени далилдебейт. Легенда менен жылнааманы аралаштырбаңыз.', fields: ['Тексттин аты', 'Автору жана убактысы', 'Эмнени далилдейт', 'Эмнени далилдебейт'], save: 'Карточканы сактоо'},
      ru: {title: 'Карточка источника', lead: 'Один короткий текст: кто написал, когда, что доказывает и чего не доказывает. Не смешивайте легенду и хронику.', fields: ['Название текста', 'Автор и время', 'Что доказывает', 'Чего не доказывает'], save: 'Сохранить карточку'},
    },
    {
      id: 'plan-4',
      ky: {title: '45 мүнөттүк алкак', lead: 'Бир сабактын мүнөтү, бир булак, талкуунун эрежеси жана эки критерий. Критерий ишенимди эмес, окуу ишин айтат.', fields: ['Тема жана класс', '0–45 мүнөттүн кадамы', 'Булак', 'Эки критерий'], save: 'Алкакты сактоо'},
      ru: {title: 'Рамка на 45 минут', lead: 'Минуты одного урока, один источник, правило обсуждения и два критерия. Критерий говорит об учебной работе, не о вере.', fields: ['Тема и класс', 'Шаги 0–45 минут', 'Источник', 'Два критерия'], save: 'Сохранить рамку'},
    },
  ];

  const ui = {
    ky: {kicker: 'Сабак схемасы', title: 'Сезимтал сабакка төрт барак', lead: 'Эреже, дата, булак карточкасы жана 45 мүнөттүк алкак. Ар бири сакталганда көнүгүүлөрдүн эсебине кошулат.', need: 'Ар талаага кеминде 8 белги жазыңыз.', saved: 'Сакталды.', done: 'Аткарылды'},
    ru: {kicker: 'Схема урока', title: 'Четыре листа к чувствительному уроку', lead: 'Правило, даты, карточка источника и рамка на 45 минут. Каждая сохранённая работа добавляется к счётчику упражнений.', need: 'В каждое поле напишите не меньше 8 символов.', saved: 'Сохранено.', done: 'Выполнено'},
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
