/* Информатика курсу: taryh/js/70-curriculum-surface.js файлынан build_inf.py менен түзүлгөн. Түздөн-түз оңдобоңуз. */
/* Түпнуска скрипттен көчүрүлгөн (70-curriculum-surface.js). */
const coursePracticeDrafts = new Map();

function courseElement(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function studyFigure(visual) {
  const figure = courseElement('figure');
  figure.className = 'study-figure';
  const caption = courseElement('figcaption', visual.title);
  figure.append(caption);

  if (visual.kind === 'table') {
    const table = courseElement('table');
    const header = table.createTHead().insertRow();
    for (const column of visual.columns) {
      const label = courseElement('th', column);
      label.scope = 'col';
      header.append(label);
    }
    const body = table.createTBody();
    for (const [label, ...cells] of visual.rows) {
      const row = body.insertRow();
      const heading = courseElement('th', label);
      heading.scope = 'row';
      row.append(heading, ...cells.map(cell => courseElement('td', cell)));
    }
    const region = courseElement('div');
    region.className = 'study-table';
    region.append(table);
    figure.append(region);
  } else if (visual.kind === 'code') {
    const pre = courseElement('pre');
    pre.className = 'study-code';
    pre.append(courseElement('code', visual.code));
    figure.append(pre);
  } else if (visual.kind === 'bars') {
    const list = courseElement('ul');
    list.className = 'study-bars';
    list.setAttribute('role', 'list');
    const max = Math.max(...visual.rows.map(row => row[1]));
    for (const [label, value] of visual.rows) {
      const row = courseElement('li');
      const track = courseElement('span');
      track.className = 'study-bar-track';
      track.setAttribute('aria-hidden', 'true');
      const bar = courseElement('i');
      bar.style.inlineSize = `${100 * value / max}%`;
      track.append(bar);
      row.append(courseElement('span', label), track, courseElement('b', `${value} ${visual.unit}`));
      list.append(row);
    }
    figure.append(list);
  } else {
    const list = courseElement('ol');
    list.className = 'study-steps';
    list.setAttribute('role', 'list');
    for (const [title, body] of visual.rows) {
      const item = courseElement('li');
      item.append(courseElement('strong', title), courseElement('span', body));
      list.append(item);
    }
    figure.append(list);
  }

  if (visual.note) {
    const note = courseElement('p', visual.note);
    note.className = 'study-note';
    figure.append(note);
  }
  return figure;
}

function fillCourseList(id, items) {
  $(id).replaceChildren(...items.map(item => courseElement('li', item)));
}

function practiceTemplate() {
  return courseUnit(activeModule).practice.template.map(label => label + ' ·').join('\n\n');
}

function renderCourseLesson({loadWork = false} = {}) {
  const copy = courseCopy();
  const lesson = courseUnit(activeModule);
  $('lessonTitle').textContent = lesson.title;
  $('lessonDesc').textContent = lesson.description;
  $('lessonBadge').textContent = `${copy.moduleLabel(modules.indexOf(activeModule) + 1)} · ${courseMinutes(activeModule)}`;
  $('courseJump').setAttribute('aria-label', copy.sections);
  fillCourseList('lessonOutcomes', lesson.outcomes);
  $('lessonFigures').replaceChildren(...lesson.visuals.map(studyFigure));
  if (loadWork) $('lessonText').parentElement.open = false;
  $('lessonText').replaceChildren(...lesson.sections.map(([heading, text]) => {
    const part = courseElement('section');
    part.append(courseElement('h4', heading), courseElement('p', text));
    return part;
  }));
  $('lessonExample').textContent = lesson.case;
  $('lessonSources').replaceChildren(...activeModule.resources.map(key => {
    const [label, url] = curriculum.sources[key][courseLanguage()];
    const link = courseElement('a', label);
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    const item = courseElement('li');
    item.append(link);
    return item;
  }));
  $('lessonGuide').hidden = !activeModule.guide;
  $('lessonPracticeTitle').textContent = lesson.practice.title;
  $('lessonTask').textContent = lesson.practice.prompt;
  fillCourseList('lessonPracticeSteps', lesson.practice.steps);
  fillCourseList('lessonPracticeCriteria', lesson.practice.criteria);
  const input = $('coursePracticeText');
  input.placeholder = lesson.practice.template.join('\n');
  const saved = practiceRecord(activeModule.id);
  if (loadWork) input.value = coursePracticeDrafts.get(activeModule.id) ?? saved?.content ?? '';
  $('coursePracticeStatus').textContent = saved && saved.content === input.value.trim() ? copy.saved : '';
  $('lessonQuizRule').textContent = copy.rule;
  if (typeof window.afterLessonRender === 'function') window.afterLessonRender();
}

function searchText(value) {
  return value.normalize('NFKC').toLowerCase().trim();
}

function renderCourseLibrary() {
  const filters = searchText($('courseLibrarySearch').value).split(/\s+/u).filter(Boolean);
  const copy = courseCopy();
  const matches = modules.filter(unit => {
    const items = [unit.ky, unit.ru].flatMap(lesson => [lesson.title, lesson.description,
      ...lesson.outcomes, ...lesson.sections.flat(), lesson.case, ...lesson.practice.steps,
      ...lesson.visuals.flatMap(visual => [visual.title, ...(visual.rows || []).flat(), visual.code || ''])]);
    const haystack = searchText(items.join(' '));
    return filters.every(query => haystack.includes(query));
  });
  $('courseLibraryList').replaceChildren(...matches.map(unit => {
    const item = courseElement('li');
    const body = courseElement('div');
    body.append(courseElement('h3', unit.title), courseElement('p', unit.desc));
    const button = courseElement('button', copy.open);
    button.type = 'button';
    button.className = 'btn secondary smallbtn';
    button.setAttribute('aria-label', `${copy.open} · ${unit.title}`);
    button.onclick = () => openModule(unit.id);
    item.append(body, button);
    return item;
  }));
  $('courseLibraryEmpty').hidden = matches.length > 0;
}

function updateCourseLabels() {
  const copy = courseCopy();
  document.querySelectorAll('[data-course-copy]').forEach(node => {
    node.textContent = copy[node.dataset.courseCopy];
  });
  if (!user) return;
  if (screen === 'lesson' && activeModule) {
    renderCourseLesson();
    if ($('lessonResult').hidden) renderQuestion('module');
    else renderModuleResult(activeModule.questions.length);
  }
  if (screen === 'modules' || screen === 'home') renderModules();
  if (screen === 'stats') renderStats();
  if (screen === 'assessment') renderAssessment();
  if (screen === 'resources') renderCourseLibrary();
}

document.querySelectorAll('[data-course-section]').forEach(button => {
  button.onclick = () => {
    const target = $(button.dataset.courseSection);
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start', behavior:'instant'});
  };
});
$('lessonGuide').onclick = () => openTeachingGuide($('lessonGuide'));

$('coursePracticeText').oninput = event => {
  if (!user || !activeModule) return;
  coursePracticeDrafts.set(activeModule.id, event.target.value);
  $('coursePracticeStatus').textContent = '';
  event.target.setCustomValidity('');
};

$('coursePracticeTemplate').onclick = () => {
  if (!user || !activeModule) return;
  const input = $('coursePracticeText');
  if (!input.value.trim()) {
    input.value = practiceTemplate();
    coursePracticeDrafts.set(activeModule.id, input.value);
    input.setCustomValidity('');
  }
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);
};

$('coursePracticeForm').onsubmit = event => {
  event.preventDefault();
  if (!user || !activeModule) return;
  const input = $('coursePracticeText');
  const response = input.value.trim();
  if (response.length < 30 || response === practiceTemplate()) {
    input.setCustomValidity(courseCopy().answerRequired);
    input.reportValidity();
    return;
  }
  const title = courseUnit(activeModule).practice.title;
  if (storePortfolioEntry(activeModule.type, title, response, 'course-practice-' + activeModule.id)) {
    coursePracticeDrafts.delete(activeModule.id);
    $('coursePracticeStatus').textContent = courseCopy().saved;
    updateSummary();
    if (typeof window.afterLessonRender === 'function') window.afterLessonRender();
    if (!$('lessonResult').hidden) renderModuleResult(activeModule.questions.length);
  }
};

$('courseLibrarySearch').oninput = renderCourseLibrary;
document.addEventListener('history:screen', () => {
  if (user && screen === 'resources') renderCourseLibrary();
});
document.addEventListener('history:language', updateCourseLabels);
document.addEventListener('history:logout', () => {
  coursePracticeDrafts.clear();
  $('coursePracticeForm').reset();
  $('coursePracticeText').setCustomValidity('');
  $('coursePracticeStatus').textContent = '';
  $('courseLibrarySearch').value = '';
  $('courseLibraryList').replaceChildren();
});
updateCourseLabels();
