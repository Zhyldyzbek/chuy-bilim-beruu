/* Активдүү ыкмалар: текст, жазуу, талдоо жана оозеки кеп.
 * Жыйынтык ушул браузердеги прогрессте сакталат (pythonPassed тизмеси — статистиканын эсеби үчүн).
 * Серверге эч нерсе жиберилбейт. */
(function () {
  'use strict';
  const hostId = 'pythonLab';
  const tasks = [
    {
      id: 'text',
      ky: {title: 'Тексттен бир иш', lead: 'Кыска текстке бир суроо жазыңыз: табуу, тыянак, негизги ой же баа. Жок жерди толтурбаңыз.', fields: ['Текст (8–12 сүйлөм)', 'Суроо', 'Кайсы иш (табуу / тыянак / негизги ой / баа)', 'Жок болсо окуучу эмне жазат'], save: 'Окуу барагын сактоо'},
      ru: {title: 'Одно дело с текстом', lead: 'Напишите один вопрос к короткому тексту: найти, вывод, главная мысль или оценка. Не заполняйте отсутствующее.', fields: ['Текст (8–12 предложений)', 'Вопрос', 'Какое дело (найти / вывод / главная мысль / оценка)', 'Что пишет ученик, если сведения нет'], save: 'Сохранить лист чтения'},
    },
    {
      id: 'write',
      ky: {title: 'Жазуунун түрү', lead: 'Жат жазуу, баяндама же дил баян. Баяндама — текстти өз сөзү менен жазуу. Көлөмдү таблицадан алыңыз.', fields: ['Класс', 'Түр', 'Көлөм же «берилген эмес»', 'Эки критерий: мазмун жана сабаттуулук'], save: 'Жазуу барагын сактоо'},
      ru: {title: 'Вид письма', lead: 'Диктант, изложение или сочинение. Изложение — запись текста своими словами. Объём возьмите из таблицы.', fields: ['Класс', 'Вид', 'Объём или «не дан»', 'Два критерия: содержание и грамотность'], save: 'Сохранить лист письма'},
    },
    {
      id: 'parse',
      ky: {title: 'Үзүндүнүн төрт кадамы', lead: 'Сюжетти кайра айттырбаңыз. Бир сөздү белгилетиңиз. Чыгарма программада болсун.', fields: ['Класс жана чыгарма', 'Биринчи таасир', 'Кайсы сөз каарманды көрсөтөт', 'Окуучунун өз сүйлөмү'], save: 'Талдоону сактоо'},
      ru: {title: 'Четыре шага отрывка', lead: 'Не заставляйте пересказывать сюжет. Пусть отметят одно слово. Произведение должно быть в программе.', fields: ['Класс и произведение', 'Первое впечатление', 'Какое слово показало героя', 'Своё предложение ученика'], save: 'Сохранить анализ'},
    },
    {
      id: 'speech',
      ky: {title: 'Оозеки жооп', lead: 'Үч белги: суроого дал келүү, далил, стилдик сабаттуулук. Ат аталбайт.', fields: ['Суроо', 'Далил кайдан', 'Стилдин бир белгиси (таза, туура, так, логикалуу, бай)', 'Унчуккан окуучу эмне жазат'], save: 'Оозеки баракты сактоо'},
      ru: {title: 'Устный ответ', lead: 'Три признака: соответствие вопросу, доказательство, стилистическая грамотность. Имена не называют.', fields: ['Вопрос', 'Откуда доказательство', 'Один признак стиля (чисто, верно, точно, логично, богато)', 'Что пишет молчащий ученик'], save: 'Сохранить устный лист'},
    },
  ];

  const ui = {
    ky: {kicker: 'Активдүү ыкмалар', title: 'Сабакка даяр ыкма', lead: 'Төрт кыска иш: текст, жазуу, талдоо жана оозеки жооп. Ар бири сакталганда көнүгүүлөрдүн эсебине кошулат.', need: 'Ар талаага кеминде 8 белги жазыңыз.', saved: 'Сакталды.', done: 'Аткарылды', open: 'Ачуу'},
    ru: {kicker: 'Активные методы', title: 'Приём, готовый к уроку', lead: 'Четыре коротких работы: текст, письмо, анализ и устный ответ. Каждая сохранённая работа добавляется к счётчику упражнений.', need: 'В каждое поле напишите не меньше 8 символов.', saved: 'Сохранено.', done: 'Выполнено', open: 'Открыть'},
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
