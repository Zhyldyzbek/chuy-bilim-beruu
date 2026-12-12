/* Активдүү ыкмалар: клетка, микроскоп, экосистема жана баалоо.
 * Жыйынтык ушул браузердеги прогрессте сакталат.
 * Серверге эч нерсе жиберилбейт. */
(function () {
  'use strict';
  const hostId = 'pythonLab';
  const tasks = [{"id":"cell-1","ky":{"title":"Бир клетка","lead":"Өсүмдүк жана жаныбар клеткасы. Кабык кайда?","fields":["Класс","Суроо","Байкоо","Айырма"],"save":"Клетка барагын сактоо"},"ru":{"title":"Одна клетка","lead":"Растительная и животная клетка. Где стенка?","fields":["Класс","Вопрос","Наблюдение","Различие"],"save":"Сохранить лист клетки"}},{"id":"micro-1","ky":{"title":"Бир чоңойтуу","lead":"10 × 40 = 400. Кароо кичине объективден башталат.","fields":["Класс","Чоңойтуу","Бир өзгөрмө","Коопсуздук"],"save":"Тажрыйба барагын сактоо"},"ru":{"title":"Одно увеличение","lead":"10 × 40 = 400. Просмотр начинают с малого объектива.","fields":["Класс","Увеличение","Одна переменная","Безопасность"],"save":"Сохранить лист опыта"}},{"id":"place-1","ky":{"title":"Бир жер","lead":"Ысык-Көл же Тянь-Шань. Сан булагы менен гана.","fields":["Класс","Орун","Продуцент","Булак"],"save":"Жер барагын сактоо"},"ru":{"title":"Одно место","lead":"Иссык-Куль или Тянь-Шань. Число только с источником.","fields":["Класс","Место","Продуцент","Источник"],"save":"Сохранить лист места"}},{"id":"mark-1","ky":{"title":"Үч критерий","lead":"8-класс. Критерий иштин алдында. Кесип жабылбайт.","fields":["Сабак","Үч критерий","Ачык багыт","Босого"],"save":"Баалоо барагын сактоо"},"ru":{"title":"Три критерия","lead":"8 класс. Критерий до работы. Профессию не закрывают.","fields":["Урок","Три критерия","Открытая линия","Порог"],"save":"Сохранить лист оценивания"}}];
  const ui = {"ky":{"kicker":"Активдүү ыкмалар","title":"Сабакка даяр барак","lead":"Төрт кыска иш: клетка, микроскоп, жергиликтүү экосистема жана баалоо барагы. Ар бири сакталганда көнүгүүлөрдүн эсебине кошулат.","need":"Ар талаага кеминде 8 белги жазыңыз.","saved":"Сакталды.","done":"Аткарылды","open":"Ачуу"},"ru":{"kicker":"Активные методы","title":"Лист, готовый к уроку","lead":"Четыре коротких работы: клетка, микроскоп, местная экосистема и лист оценивания. Каждая сохранённая работа добавляется к счётчику упражнений.","need":"В каждое поле напишите не меньше 8 символов.","saved":"Сохранено.","done":"Выполнено","open":"Открыть"}};
  const lang = () => (document.documentElement.lang === 'ru' ? 'ru' : 'ky');
  const passed = () => { if (!progressData.pythonPassed) progressData.pythonPassed = []; return progressData.pythonPassed; };
  function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function render() {
    const host = document.getElementById(hostId);
    if (!host || typeof user === 'undefined' || !user) return;
    const L = lang(); const t = ui[L];
    host.replaceChildren();
    const head = el('header', 'card');
    head.append(el('span', 'overline', t.kicker), el('h2', '', t.title), el('p', 'muted', t.lead));
    host.append(head);
    const done = new Set(passed());
    tasks.forEach(task => {
      const copy = task[L]; const card = el('article', 'card');
      card.append(el('h3', '', copy.title), el('p', '', copy.lead));
      const form = document.createElement('form'); form.className = 'stack';
      const inputs = copy.fields.map(label => { const field = el('label', 'field'); field.append(el('span', '', label)); const area = document.createElement('textarea'); area.rows = 2; area.maxLength = 500; area.required = true; field.append(area); form.append(field); return area; });
      const status = el('p', 'small', done.has(task.id) ? t.done : ''); status.setAttribute('role', 'status');
      const button = el('button', 'btn', copy.save); button.type = 'submit';
      form.append(button, status);
      form.onsubmit = event => { event.preventDefault(); if (inputs.some(input => input.value.trim().length < 8)) { status.textContent = t.need; return; } if (!done.has(task.id)) passed().push(task.id); if (typeof saveData === 'function') saveData(); status.textContent = t.saved; if (typeof updateSummary === 'function') updateSummary(); };
      card.append(form); host.append(card);
    });
  }
  window.openPythonPractice = () => { if (typeof go === 'function') go('python'); render(); };
  document.addEventListener('history:screen', () => { if (typeof screen !== 'undefined' && screen === 'python') render(); });
  document.addEventListener('history:language', () => { if (typeof screen !== 'undefined' && screen === 'python') render(); });
})();
