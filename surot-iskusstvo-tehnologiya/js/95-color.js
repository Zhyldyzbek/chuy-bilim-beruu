/* Түс айкалышы жана композиция: катталуу бетиндеги көрүнүш жана сабактагы студия.
 * Жыйынтык ушул браузердеги прогрессте сакталат. Серверге эч нерсе жиберилбейт. */
(function () {
  'use strict';
  const DRAFT_KEY = 'surot_iskusstvo_palette_v1';
  const hostId = 'pythonLab';
  const harmonies = ['complement', 'analogous', 'triad', 'warm'];
  const copy = {
    ky: {
      kicker: 'Түс жана композиция',
      title: 'Сабакка даяр түс тактасы',
      lead: 'Төрт кыска иш: карама-каршы түс, жакын түс, үчилтик жана жылуу такта. Ар бири сакталганда көнүгүүлөрдүн эсебине кошулат.',
      hero: 'Түс айкалышы',
      complement: 'Карама-каршы',
      analogous: 'Жакын',
      triad: 'Үчилтик',
      warm: 'Жылуу',
      base: 'Негизги түс',
      class: 'Класс',
      task: 'Окуучу эмне кылат',
      rule: 'Бир эреже',
      save: 'Тактаны сактоо',
      need: 'Ар талаага кеминде 8 белги жазыңыз.',
      saved: 'Сакталды.',
      done: 'Аткарылды',
      focal: 'Басым чекити',
      names: ['Негиз', 'Экинчи', 'Үчүнчү', 'Фон'],
    },
    ru: {
      kicker: 'Цвет и композиция',
      title: 'Цветовая доска к уроку',
      lead: 'Четыре короткие работы: противоположный цвет, соседние цвета, триада и тёплая доска. Каждая сохранённая работа добавляется к счётчику упражнений.',
      hero: 'Цветовая гармония',
      complement: 'Противоположный',
      analogous: 'Соседние',
      triad: 'Триада',
      warm: 'Тёплая',
      base: 'Основной цвет',
      class: 'Класс',
      task: 'Что делает ученик',
      rule: 'Одно правило',
      save: 'Сохранить доску',
      need: 'В каждое поле напишите не меньше 8 символов.',
      saved: 'Сохранено.',
      done: 'Выполнено',
      focal: 'Точка акцента',
      names: ['Основа', 'Второй', 'Третий', 'Фон'],
    },
  };
  const tasks = [
    {id: 'color-complement', harmony: 'complement', ky: 'Натюрморт үчүн карама-каршы түс.', ru: 'Противоположный цвет для натюрморта.'},
    {id: 'color-analogous', harmony: 'analogous', ky: 'Пейзаж үчүн жакын түстөр.', ru: 'Соседние цвета для пейзажа.'},
    {id: 'color-triad', harmony: 'triad', ky: 'Оймо үчүн үчилтик.', ru: 'Триада для орнамента.'},
    {id: 'color-warm', harmony: 'warm', ky: 'Жылуу такта: кызыл, сары, күрөң.', ru: 'Тёплая доска: красный, жёлтый, коричневый.'},
  ];

  const lang = () => (document.documentElement.lang === 'ru' ? 'ru' : 'ky');
  const t = () => copy[lang()];
  function clamp(n) { return ((n % 360) + 360) % 360; }
  function hsl(h, s, l) { return `hsl(${Math.round(clamp(h))} ${s}% ${l}%)`; }
  function palette(harmony, hue) {
    if (harmony === 'analogous') return [hsl(hue, 62, 42), hsl(hue + 28, 58, 48), hsl(hue - 24, 50, 62), hsl(hue, 30, 92)];
    if (harmony === 'triad') return [hsl(hue, 64, 42), hsl(hue + 120, 55, 46), hsl(hue + 240, 48, 58), hsl(hue, 22, 94)];
    if (harmony === 'warm') return [hsl(18, 72, 46), hsl(42, 78, 50), hsl(6, 64, 38), hsl(36, 45, 92)];
    return [hsl(hue, 64, 42), hsl(hue + 180, 52, 40), hsl(hue + 30, 40, 70), hsl(hue + 180, 18, 94)];
  }
  function readDraft() {
    try { return JSON.parse(localStorage.getItem(DRAFT_KEY)) || {harmony: 'complement', hue: 18}; }
    catch { return {harmony: 'complement', hue: 18}; }
  }
  function writeDraft(value) {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(value)); } catch { /* The preview still works. */ }
  }
  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }
  function passed() {
    if (typeof progressData === 'undefined' || !progressData) return [];
    if (!Array.isArray(progressData.pythonPassed)) progressData.pythonPassed = [];
    return progressData.pythonPassed;
  }

  function paintStage(stage, colors) {
    stage.replaceChildren();
    stage.style.background = colors[3];
    const cloth = el('i');
    cloth.style.cssText = `left:8%;right:8%;bottom:10%;height:28%;border-radius:8px;background:${colors[2]}`;
    const bowl = el('i');
    bowl.style.cssText = `width:34%;height:46%;left:33%;top:22%;background:${colors[0]};box-shadow:inset -10px -8px 0 ${colors[1]}`;
    const fruit = el('i');
    fruit.style.cssText = `width:16%;height:22%;left:58%;top:18%;background:${colors[1]}`;
    stage.append(cloth, bowl, fruit);
    stage.setAttribute('role', 'img');
    stage.setAttribute('aria-label', t().focal);
  }

  function renderHero() {
    const host = document.getElementById('heroPalette');
    if (!host) return;
    const L = t();
    const state = readDraft();
    if (!harmonies.includes(state.harmony)) state.harmony = 'complement';
    host.replaceChildren();
    const head = el('div', 'palette-head');
    head.append(el('span', '', L.hero), el('span', '', L[state.harmony]));
    const body = el('div', 'palette-body');
    const row = el('div', 'harmony-row');
    harmonies.forEach(key => {
      const button = el('button', 'btn secondary smallbtn', L[key]);
      button.type = 'button';
      button.setAttribute('aria-pressed', String(state.harmony === key));
      button.onclick = () => { state.harmony = key; writeDraft(state); renderHero(); };
      row.append(button);
    });
    const colors = palette(state.harmony, Number(state.hue) || 18);
    const swatches = el('div', 'swatch-row');
    colors.forEach((color, index) => {
      const chip = el('div', 'swatch');
      chip.style.background = color;
      chip.append(el('span', '', L.names[index]));
      swatches.append(chip);
    });
    const stage = el('div', 'comp-stage');
    paintStage(stage, colors);
    body.append(row, swatches, stage);
    host.append(head, body);
  }

  function renderLab() {
    const host = document.getElementById(hostId);
    if (!host || typeof user === 'undefined' || !user) return;
    const L = t();
    const state = readDraft();
    host.replaceChildren();
    const head = el('header', 'card');
    head.append(el('span', 'overline', L.kicker), el('h2', '', L.title), el('p', 'muted', L.lead));
    host.append(head);
    const done = new Set(passed());
    tasks.forEach(task => {
      const card = el('article', 'card');
      card.append(el('h3', '', L[task.harmony]), el('p', '', task[lang()]));
      const colors = palette(task.harmony, task.harmony === 'warm' ? 24 : (Number(state.hue) || 18));
      const swatches = el('div', 'swatch-row');
      colors.forEach((color, index) => {
        const chip = el('div', 'swatch');
        chip.style.background = color;
        chip.append(el('span', '', L.names[index]));
        swatches.append(chip);
      });
      const stage = el('div', 'comp-stage');
      paintStage(stage, colors);
      const form = el('form', 'stack');
      const fields = [L.class, L.task, L.rule].map(label => {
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
      const status = el('p', 'small studio-note', done.has(task.id) ? L.done : '');
      status.setAttribute('role', 'status');
      const button = el('button', 'btn', L.save);
      button.type = 'submit';
      form.append(button, status);
      form.onsubmit = event => {
        event.preventDefault();
        if (fields.some(input => input.value.trim().length < 8)) { status.textContent = L.need; return; }
        if (!done.has(task.id)) passed().push(task.id);
        state.harmony = task.harmony;
        writeDraft(state);
        if (typeof saveData === 'function') saveData();
        status.textContent = L.saved;
        if (typeof updateSummary === 'function') updateSummary();
        if (typeof renderStats === 'function') renderStats();
      };
      card.append(swatches, stage, form);
      host.append(card);
    });
  }

  window.openPythonPractice = () => {
    if (typeof go === 'function') go('python');
    renderLab();
  };
  document.addEventListener('history:screen', () => {
    if (typeof screen !== 'undefined' && screen === 'python') renderLab();
  });
  document.addEventListener('history:language', () => {
    renderHero();
    if (typeof screen !== 'undefined' && screen === 'python') renderLab();
  });
  renderHero();
})();
