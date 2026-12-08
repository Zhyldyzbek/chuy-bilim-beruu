/* Активдүү ыкмалар: жүктөм, кыймыл, оюн жана баалоо.
 * Жыйынтык ушул браузердеги прогрессте сакталат.
 * Серверге эч нерсе жиберилбейт. */
(function () {
  'use strict';
  const hostId = 'pythonLab';
  const tasks = [{"id":"load-1","ky":{"title":"Үч бөлүк","lead":"Даярдоо, негизги, жыйынтыктоо. Мүнөт үлгү.","fields":["Класс","Топ","Үч бөлүк","Даярдоо тобу"],"save":"Жүктөм барагын сактоо"},"ru":{"title":"Три части","lead":"Подготовка, основная, заключение. Минуты — образец.","fields":["Класс","Группа","Три части","Подготовительная группа"],"save":"Сохранить лист нагрузки"}},{"id":"move-1","ky":{"title":"Бир кыймыл","lead":"Бир жаңы кыймыл жана камсыздандыруу.","fields":["Класс","Кыймыл","Ыкма","Камсыздандыруу"],"save":"Кыймыл барагын сактоо"},"ru":{"title":"Одно движение","lead":"Одно новое движение и страховка.","fields":["Класс","Движение","Метод","Страховка"],"save":"Сохранить лист движения"}},{"id":"game-1","ky":{"title":"Бир оюн","lead":"Эреже иштин алдында. Токтотуу белгиси.","fields":["Класс","Оюн","Үч эреже","Токтотуу"],"save":"Оюн барагын сактоо"},"ru":{"title":"Одна игра","lead":"Правила до работы. Сигнал остановки.","fields":["Класс","Игра","Три правила","Остановка"],"save":"Сохранить лист игры"}},{"id":"mark-1","ky":{"title":"Үч критерий","lead":"Критерий иштин алдында. 1–3-класска белги жок.","fields":["Класс","Үч критерий","Коопсуздук","Баалоо түрү"],"save":"Баалоо барагын сактоо"},"ru":{"title":"Три критерия","lead":"Критерий до работы. В 1–3 классе отметки нет.","fields":["Класс","Три критерия","Безопасность","Вид оценивания"],"save":"Сохранить лист оценивания"}}];
  const ui = {"ky":{"kicker":"Активдүү ыкмалар","title":"Сабакка даяр барак","lead":"Төрт кыска иш: жүктөм, кыймыл, оюн жана баалоо. Ар бири сакталганда көнүгүүлөрдүн эсебине кошулат.","need":"Ар талаага кеминде 8 белги жазыңыз.","saved":"Сакталды.","done":"Аткарылды","open":"Ачуу"},"ru":{"kicker":"Активные методы","title":"Лист, готовый к уроку","lead":"Четыре коротких работы: нагрузка, движение, игра и оценивание. Каждая сохранённая работа добавляется к счётчику упражнений.","need":"В каждое поле напишите не меньше 8 символов.","saved":"Сохранено.","done":"Выполнено","open":"Открыть"}};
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
