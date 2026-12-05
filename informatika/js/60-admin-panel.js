/* Информатика курсу: taryh/js/60-admin-panel.js файлынан build_inf.py менен түзүлгөн. Түздөн-түз оңдобоңуз. */
/* Түпнуска скрипттен көчүрүлгөн (60-admin-panel.js). */
(() => {
  const text = {
    ky: {
      participants:'Курстун катышуучулары', refresh:'Жаңылоо', overview:'Окуу жыйынтыктары',
      name:'Аты-жөнү', school:'Мектеп же аймак', completed:'Бүткөн модулдар',
      average:'Тесттин орточо упайы', attempts:'Сакталган аракеттер', updated:'Акыркы аракет', practices:'Практикалык иштер',
      previous:'Мурунку бет', next:'Кийинки бет', close:'Жабуу',
      loading:'Маалымат жүктөлүүдө…', empty:'Катышуучулар азырынча каттала элек.',
      total:'Жалпы катышуучулар', activity:'Акыркы окуу аракеттери',
      noActivity:'Бул катышуучунун аракеттери азырынча сакталган жок.',
      noPractices:'Практикалык иштер азырынча сакталган жок.',
      module:'Модулдун тести', reading:'Окуу көнүгүүсү',
    },
    ru: {
      participants:'Участники курса', refresh:'Обновить', overview:'Результаты обучения',
      name:'Имя и фамилия', school:'Школа или район', completed:'Завершённые модули',
      average:'Средний балл за тесты', attempts:'Сохранённые попытки', updated:'Последняя попытка', practices:'Практические работы',
      previous:'Предыдущая страница', next:'Следующая страница', close:'Закрыть',
      loading:'Загрузка…', empty:'Участники ещё не зарегистрировались.',
      total:'Всего участников', activity:'Последние учебные действия',
      noActivity:'У этого участника пока нет сохранённых действий.',
      noPractices:'Практические работы пока не сохранены.',
      module:'Тест по модулю', reading:'Упражнение по чтению',
    },
  };
  const allowed = () => serverMode && user?.admin === true && screen === 'admin';
  const messages = () => text[document.documentElement.lang] ?? text.ky;
  const rows = $('adminRows');
  const details = $('adminActivity');
  const activityList = $('adminActivityList');
  let listResponse = null;
  let detailResponse = null;
  let page = 1;
  let listRequest = 0;
  let detailRequest = 0;
  let returnFocus = null;

  function formatDate(value) {
    const date = new Date(value);
    if (!value || Number.isNaN(date.valueOf())) return '—';
    return new Intl.DateTimeFormat(document.documentElement.lang === 'ru' ? 'ru-RU' : 'ky-KG',
      {dateStyle:'short', timeStyle:'short'}).format(date);
  }

  function closeDetails(restoreFocus = false) {
    detailRequest++;
    detailResponse = null;
    details.hidden = true;
    $('adminActivityName').textContent = '';
    $('adminActivityStatus').textContent = '';
    activityList.replaceChildren();
    $('adminPracticeList').replaceChildren();
    $('adminPracticeEmpty').hidden = true;
    if (restoreFocus) (returnFocus?.isConnected ? returnFocus : $('adminRefresh')).focus();
    returnFocus = null;
  }

  function renderList() {
    const copy = messages();
    rows.replaceChildren();
    for (const item of listResponse.participants) {
      const tr = document.createElement('tr');
      const identity = document.createElement('th');
      identity.scope = 'row';
      const button = document.createElement('button');
      button.className = 'btn secondary smallbtn admin-participant';
      button.type = 'button';
      button.textContent = item.name;
      button.onclick = () => void showDetails(item, button);
      const email = document.createElement('small');
      email.textContent = item.email;
      identity.append(button, email);
      tr.append(identity);
      const columns = [
        [copy.school, item.school], [copy.completed, `${item.completed}/${modules.length}`],
        [copy.average, item.average === null ? '—' : `${item.average}%`],
        [copy.attempts, item.attempts], [copy.practices, item.practices], [copy.updated, formatDate(item.updated)],
      ];
      for (const [label, value] of columns) {
        const td = document.createElement('td');
        td.dataset.label = label;
        td.textContent = value;
        tr.append(td);
      }
      rows.append(tr);
    }
    const pageCount = Math.max(1, Math.ceil(listResponse.total / listResponse.pageSize));
    $('adminPrevious').disabled = page <= 1;
    $('adminNext').disabled = page >= pageCount;
    $('adminPage').textContent = `${page} / ${pageCount}`;
    $('adminPagination').hidden = pageCount <= 1;
    $('adminStatus').textContent = listResponse.total ? `${copy.total} · ${listResponse.total}` : copy.empty;
  }

  async function loadParticipants(target = 1) {
    if (!allowed()) return;
    const current = ++listRequest;
    $('adminRefresh').disabled = true;
    $('adminStatus').textContent = messages().loading;
    try {
      const result = await request('admin/participants?page=' + target);
      if (current !== listRequest || !allowed()) return;
      page = target;
      listResponse = result;
      renderList();
    } catch (reason) {
      if (current === listRequest && allowed()) $('adminStatus').textContent = authError(reason);
    } finally {
      if (current === listRequest) $('adminRefresh').disabled = false;
    }
  }

  function renderDetails() {
    const copy = messages();
    const {participant, recent, practices} = detailResponse;
    $('adminActivityName').textContent = participant.name;
    $('adminActivityStatus').textContent = recent.length ? copy.activity : copy.noActivity;
    activityList.replaceChildren();
    for (const item of recent) {
      const catalog = item.kind === 'module' ? modules : readingTexts;
      const title = catalog.find(entry => entry.id === item.id)?.title ?? copy[item.kind];
      const row = document.createElement('li');
      row.textContent = `${formatDate(item.date)} · ${title} · ${item.score}/${item.total ?? 3}`;
      activityList.append(row);
    }
    $('adminPracticeEmpty').hidden = practices.length > 0;
    $('adminPracticeList').replaceChildren(...practices.map(work => {
      const detail = document.createElement('details');
      const label = document.createElement('summary');
      label.textContent = modules.find(unit => unit.id === work.module)?.title ?? work.title;
      const content = document.createElement('pre');
      content.textContent = work.content;
      detail.append(label, content);
      return detail;
    }));
  }

  async function showDetails(item, trigger) {
    const current = ++detailRequest;
    detailResponse = null;
    returnFocus = trigger;
    details.hidden = false;
    $('adminActivityName').textContent = item.name;
    $('adminActivityName').focus();
    activityList.replaceChildren();
    $('adminPracticeList').replaceChildren();
    $('adminPracticeEmpty').hidden = true;
    $('adminActivityStatus').textContent = messages().loading;
    try {
      const result = await request('admin/participant', 'POST', {email:item.email});
      if (current !== detailRequest || !allowed()) return;
      detailResponse = result;
      renderDetails();
    } catch (reason) {
      if (current === detailRequest && allowed()) $('adminActivityStatus').textContent = authError(reason);
    }
  }

  function clearAdminView() {
    listRequest++;
    listResponse = null;
    rows.replaceChildren();
    $('adminStatus').textContent = '';
    $('adminRefresh').disabled = false;
    $('adminPagination').hidden = true;
    closeDetails();
  }

  function updateAdminLanguage() {
    const copy = messages();
    document.querySelectorAll('[data-admin-copy]').forEach(el => {
      el.textContent = copy[el.dataset.adminCopy];
    });
    if (listResponse) renderList();
    if (detailResponse) renderDetails();
  }

  $('adminRefresh').onclick = () => void loadParticipants(page);
  $('adminPrevious').onclick = () => void loadParticipants(page - 1);
  $('adminNext').onclick = () => void loadParticipants(page + 1);
  $('adminCloseActivity').onclick = () => closeDetails(true);
  document.addEventListener('history:screen', () => {
    if (allowed()) void loadParticipants();
    else clearAdminView();
  });
  document.addEventListener('history:logout', clearAdminView);
  document.addEventListener('history:language', updateAdminLanguage);
  updateAdminLanguage();
})();
