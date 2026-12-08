/* Активдүү ыкмалар: окуу, кеп, эпизод жана баалоо.
 * Жыйынтык ушул браузердеги прогрессте сакталат (pythonPassed тизмеси — статистиканын эсеби үчүн).
 * Серверге эч нерсе жиберилбейт. */
(function () {
  'use strict';
  const hostId = 'pythonLab';
  const tasks = [{"id":"read-1","ky":{"title":"Бир белги","lead":"Бир кыска текстке ИНСЕРТтин бир белгисин жана бир суроону жазыңыз.","fields":["Класс жана мектептин тили","Тексттин темасы","Белги: билем же суроо","Күтүлгөн жооп"],"save":"Окуу барагын сактоо"},"ru":{"title":"Одна пометка","lead":"Запишите одну пометку ИНСЕРТ и один вопрос к короткому тексту.","fields":["Класс и язык школы","Тема текста","Пометка: знаю или вопрос","Ожидаемый ответ"],"save":"Сохранить лист чтения"}},{"id":"speak-1","ky":{"title":"Кеп кырдаалы","lead":"Кырдаайды, сылык сөздү жана бир критерийди жазыңыз.","fields":["Кырдаай","Окуучунун сүйлөмү","Сылык сөз","Токтотуу белгиси"],"save":"Кеп барагын сактоо"},"ru":{"title":"Речевая ситуация","lead":"Запишите ситуацию, вежливое слово и один критерий.","fields":["Ситуация","Предложение ученика","Вежливое слово","Знак остановки"],"save":"Сохранить лист речи"}},{"id":"lit-1","ky":{"title":"Бир эпизод","lead":"Каарман, бир аракет жана автордун бир баасын жазыңыз.","fields":["Чыгарма жана класс","Каарман","Бир аракет","Автордун баасы"],"save":"Эпизод барагын сактоо"},"ru":{"title":"Один эпизод","lead":"Запишите героя, одно действие и одну оценку автора.","fields":["Произведение и класс","Герой","Одно действие","Оценка автора"],"save":"Сохранить лист эпизода"}},{"id":"mark-1","ky":{"title":"Үч критерий","lead":"Бир ишке үч критерий жана бир колдоо жазыңыз. Критерий бир.","fields":["Иш","Үч критерий","Өзүн-өзү баалоо","Колдоо"],"save":"Баалоо барагын сактоо"},"ru":{"title":"Три критерия","lead":"Запишите три критерия и одну поддержку к одной работе. Критерий один.","fields":["Работа","Три критерия","Самооценка","Поддержка"],"save":"Сохранить лист оценивания"}}];

  const ui = {"ky":{"kicker":"Активдүү ыкмалар","title":"Сабакка даяр ыкма","lead":"Төрт кыска иш: окуу белгиси, кеп кырдаалы, эпизод жана баалоо барагы. Ар бири сакталганда көнүгүүлөрдүн эсебине кошулат.","need":"Ар талаага кеминде 8 белги жазыңыз.","saved":"Сакталды.","done":"Аткарылды","open":"Ачуу"},"ru":{"kicker":"Активные методы","title":"Приём, готовый к уроку","lead":"Четыре коротких работы: пометка к чтению, речевая ситуация, эпизод и лист оценивания. Каждая сохранённая работа добавляется к счётчику упражнений.","need":"В каждое поле напишите не меньше 8 символов.","saved":"Сохранено.","done":"Выполнено","open":"Открыть"}};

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
