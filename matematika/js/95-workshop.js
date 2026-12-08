/* Активдүү ыкмалар: окуу, кеп, эпизод жана баалоо.
 * Жыйынтык ушул браузердеги прогрессте сакталат (pythonPassed тизмеси — статистиканын эсеби үчүн).
 * Серверге эч нерсе жиберилбейт. */
(function () {
  'use strict';
  const hostId = 'pythonLab';
  const tasks = [{"id":"model-1","ky":{"title":"Бир модель","lead":"Бир сүйлөмдү бир теңдемеге которуңуз.","fields":["Класс","Сүйлөм","Теңдеме","Текшерүү"],"save":"Маселе барагын сактоо"},"ru":{"title":"Одна модель","lead":"Переведите одно предложение в одно уравнение.","fields":["Класс","Предложение","Уравнение","Проверка"],"save":"Сохранить лист задачи"}},{"id":"expr-1","ky":{"title":"Эки туюнтма","lead":"(a + b)² менен a² + b²ни бир санда салыштырыңыз.","fields":["Класс","Биринчи туюнтма","Экинчи туюнтма","Айырма"],"save":"Туюнтма барагын сактоо"},"ru":{"title":"Два выражения","lead":"Сравните (a + b)² и a² + b² на одном числе.","fields":["Класс","Первое выражение","Второе выражение","Разность"],"save":"Сохранить лист выражений"}},{"id":"shape-1","ky":{"title":"Бир чийме","lead":"Тик бурч барбы, анан бир чоңдукту жазыңыз.","fields":["Класс","Фигура","Тик бурч: ооба же жок","Чоңдук жана бирдик"],"save":"Чийме барагын сактоо"},"ru":{"title":"Один чертёж","lead":"Есть ли прямой угол, затем запишите одну величину.","fields":["Класс","Фигура","Прямой угол: да или нет","Величина и единица"],"save":"Сохранить лист чертежа"}},{"id":"mark-1","ky":{"title":"Үч критерий","lead":"Бир ишке үч критерий жана бир колдоо жазыңыз.","fields":["Иш","Үч критерий","Колдоо","Критерий ошол эле"],"save":"Баалоо барагын сактоо"},"ru":{"title":"Три критерия","lead":"Запишите три критерия и одну поддержку к одной работе.","fields":["Работа","Три критерия","Поддержка","Критерий тот же"],"save":"Сохранить лист оценивания"}}];

  const ui = {"ky":{"kicker":"Активдүү ыкмалар","title":"Сабакка даяр барак","lead":"Төрт кыска иш: модель, туюнтма, чийме жана баалоо барагы. Ар бири сакталганда көнүгүүлөрдүн эсебине кошулат.","need":"Ар талаага кеминде 8 белги жазыңыз.","saved":"Сакталды.","done":"Аткарылды","open":"Ачуу"},"ru":{"kicker":"Активные методы","title":"Лист, готовый к уроку","lead":"Четыре коротких работы: модель, выражение, чертёж и лист оценивания. Каждая сохранённая работа добавляется к счётчику упражнений.","need":"В каждое поле напишите не меньше 8 символов.","saved":"Сохранено.","done":"Выполнено","open":"Открыть"}};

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
