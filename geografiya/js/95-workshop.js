/* Активдүү ыкмалар: масштаб, легенда, сан жана баалоо.
 * Жыйынтык ушул браузердеги прогрессте сакталат.
 * Серверге эч нерсе жиберилбейт. */
(function () {
  'use strict';
  const hostId = 'pythonLab';
  const tasks = [{"id":"scale-1","ky":{"title":"Бир масштаб","lead":"1:100 000. 1 см = 1 км.","fields":["Класс","Масштаб","1 см","Бирдик"],"save":"Масштаб барагын сактоо"},"ru":{"title":"Один масштаб","lead":"1:100 000. 1 см = 1 км.","fields":["Класс","Масштаб","1 см","Единица"],"save":"Сохранить лист масштаба"}},{"id":"legend-1","ky":{"title":"Бир легенда","lead":"Бир белги жана анын мааниси.","fields":["Класс","Карта","Белги","Мааниси"],"save":"Легенда барагын сактоо"},"ru":{"title":"Одна легенда","lead":"Один знак и его значение.","fields":["Класс","Карта","Знак","Значение"],"save":"Сохранить лист легенды"}},{"id":"pop-1","ky":{"title":"Бир сан","lead":"2026-жылдын башы: 7 404,3 миң адам.","fields":["Класс","Жыл","Сан","Бирдик"],"save":"Сан барагын сактоо"},"ru":{"title":"Одно число","lead":"Начало 2026 года: 7 404,3 тыс. человек.","fields":["Класс","Год","Число","Единица"],"save":"Сохранить лист числа"}},{"id":"mark-1","ky":{"title":"Үч критерий","lead":"Бир талаа ишине үч критерий жана бир коопсуздук сабы.","fields":["Иш","Үч критерий","Коопсуздук","Критерий иштин алдында"],"save":"Баалоо барагын сактоо"},"ru":{"title":"Три критерия","lead":"Три критерия и одна строка безопасности к одной полевой работе.","fields":["Работа","Три критерия","Безопасность","Критерий до работы"],"save":"Сохранить лист оценивания"}}];
  const ui = {"ky":{"kicker":"Активдүү ыкмалар","title":"Сабакка даяр барак","lead":"Төрт кыска иш: масштаб, легенда, сан жана баалоо барагы. Ар бири сакталганда көнүгүүлөрдүн эсебине кошулат.","need":"Ар талаага кеминде 8 белги жазыңыз.","saved":"Сакталды.","done":"Аткарылды","open":"Ачуу"},"ru":{"kicker":"Активные методы","title":"Лист, готовый к уроку","lead":"Четыре коротких работы: масштаб, легенда, число и лист оценивания. Каждая сохранённая работа добавляется к счётчику упражнений.","need":"В каждое поле напишите не меньше 8 символов.","saved":"Сохранено.","done":"Выполнено","open":"Открыть"}};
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
