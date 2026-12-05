/**
 * Информатика мугалимдеринин курсу — тренердин жеке журналы + «Прогресс» барагы.
 *
 * ЭСКЕРТҮҮ: Бул файл Apps Script долбоорунда ИЧИНДЕ ЭЛЕ БАР «InformaticsTracking.gs» файлынын ордуна коюлат
 * (Code.gs тарых курсуна тиешелүү, ага тийбейт). Тарых таблицасындагы эч нерсе өзгөрбөйт.
 * Code.gs файлындагы `recordInformaticsActivity` жана `readInformaticsReceipt` чакырыктары мурдагыдай иштейт.
 *
 * Жаңы: «Прогресс» барагы тарых курсундагы менен ДАЛ ОШОНДОЙ түзүлүштө (40 тилке).
 * Ал ушул журналдын «Катышуучулар» жана «Тапшырмалар» барактарынан автоматтык эсептелет.
 *
 * Биринчи жолу: редактордон `setupInformaticsProgress` функциясын бир жолу иштетиңиз.
 * Кийин: Тапшырмаларга мугалим өз упайын «Практика баалары» барагына жазса, `rebuildInformaticsProgress` иштетиңиз.
 */
const INFO_TRACKER = '1vMu4QjqwCzKNAf4_FMJtOB68xXb2Ri4NOOLRgbUL19A';
const INFO_MODULES = {
  planning:'Стандарт жана сабакты пландоо', algorithms:'Алгоритмдер жана Scratch',
  python:'Python менен программалоо', data:'Таблицалар жана маалымат талдоо',
  safety:'Санариптик коопсуздук жана ЖИ', project:'Веб жана жыйынтык долбоор',
};
const INFO_KINDS = {read:'Окулду',quiz:'Тест',practice:'Практикалык иш',python:'Python көнүгүүсү'};

// ---------------------------------------------------------------------
//  Журналдын барактары
// ---------------------------------------------------------------------
function setupInformaticsTracking() {
  const book = SpreadsheetApp.openById(INFO_TRACKER);
  function prepare(name, headers, widths, dates) {
    const existing = book.getSheetByName(name);
    const sheet = existing || book.insertSheet(name);
    sheet.getRange(1,1,1,headers.length).setValues([headers])
      .setBackground('#1E3A8A').setFontColor('#ffffff').setFontWeight('bold')
      .setWrap(true).setVerticalAlignment('middle');
    sheet.setRowHeight(1,48);
    sheet.setFrozenRows(1);
    widths.forEach((width,i)=>sheet.setColumnWidth(i+1,width));
    dates.forEach(column=>sheet.getRange(2,column,sheet.getMaxRows()-1,1).setNumberFormat('dd.MM.yyyy HH:mm'));
    if (!sheet.getFilter()) sheet.getRange(1,1,sheet.getMaxRows(),headers.length).createFilter();
    return sheet;
  }
  const people = prepare('Катышуучулар',[
    'Катталган убактысы','Аты-жөнү','Мектеп же аймак','Электрондук почта','Бүткөн модулдар',
    'Тесттин орточо упайы (%)','Практикалык иштер','Акыркы аракет','Акыркы кирүү','Окулган модулдар',
    'Python боюнча аткарылган иштер','Туташуу идентификатору','Кирүүлөр саны',
  ],[155,200,200,225,115,130,125,155,155,120,145,150,110],[1,8,9]);
  const tasks = prepare('Тапшырмалар',[
    'Убакыт','Аты-жөнү','Электрондук почта','Модуль','Түрү','Упай','Иштин тексти','Жазуунун номери','Тестке кеткен убакыт (сек)',
  ],[155,200,225,245,145,85,385,150,120],[1]);
  people.hideColumns(12);
  tasks.getRange(2,7,tasks.getMaxRows()-1,1).setWrap(true).setVerticalAlignment('top');
  return {people,tasks};
}

// ---------------------------------------------------------------------
//  Сайттан келген аракеттер
// ---------------------------------------------------------------------
function recordInformaticsActivity(e) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(12000)) return json({ok:false,error:'busy'});
  try {
    if (!e.postData || e.postData.length > 52000) return json({ok:false,error:'request'});
    const d = readPayload(e);
    const email = String(d.email || '').trim().toLowerCase();
    const name = String(d.name || '').trim();
    const school = String(d.school || '').trim();
    if (email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ||
        name.length < 2 || name.length > 120 || !school || school.length > 160 ||
        !/^[a-f0-9]{32}$/.test(d.key) || !/^[a-f0-9]{32}$/.test(d.receipt) ||
        !Array.isArray(d.events) || d.events.length > 10) return json({ok:false,error:'request'});
    const book = SpreadsheetApp.openById(INFO_TRACKER);
    const people = book.getSheetByName('Катышуучулар');
    const tasks = book.getSheetByName('Тапшырмалар');
    if (!people || !tasks) return json({ok:false,error:'setup'});
    const digest = registrationDigest(d.key);
    const entry = findInformaticsCell(people,4,email);
    const row = entry ? entry.getRow() : people.getLastRow()+1;
    const previous = entry ? people.getRange(row,1,1,13).getValues()[0] : [];
    if (entry && previous[11] !== digest) return json({ok:false,error:'account'});
    const limit = (value,max)=>Number.isInteger(value) && value >= 0 && value <= max ? value : 0;
    const when = new Date();
    const lastSignIn = infoDate(d.lastSignIn);
    const events = d.events.filter(item=>item && Object.hasOwn(INFO_KINDS,item.kind) &&
      Object.hasOwn(INFO_MODULES,item.module) && /^[a-z0-9:.-]{4,100}$/i.test(item.id)).flatMap(item=>{
        const id = digest + ':' + item.id;
        if (findInformaticsCell(tasks,8,id)) return [];
        const score = item.kind === 'quiz' ? limit(item.score,5)+' / 5' : item.kind === 'python' ? '1 / 1' : '';
        const text = ['practice','python'].includes(item.kind) ? String(item.text || '').slice(0,3500) : '';
        const seconds = item.kind === 'quiz' && Number.isInteger(item.seconds) && item.seconds >= 0 && item.seconds <= 7200 ? item.seconds : '';
        return [[infoDate(item.date) || when,infoText(name),infoText(email),INFO_MODULES[item.module],
          INFO_KINDS[item.kind],infoText(score),infoText(text),id,seconds]];
      });
    ensureInformaticsRows(people,row);
    const logins = Math.max(Number(previous[12]) || 0, limit(d.logins,100000));
    people.getRange(row,1,1,13).setValues([[
      previous[0] || infoDate(d.registeredAt) || when,infoText(name),infoText(school),infoText(email),
      limit(d.completed,6),d.average == null ? '' : limit(d.average,100),limit(d.practices,6),when,
      lastSignIn || previous[8] || '',limit(d.read,6),limit(d.python,42),digest,logins,
    ]]);
    if (events.length) {
      const first = tasks.getLastRow()+1;
      ensureInformaticsRows(tasks,first+events.length-1);
      tasks.getRange(first,1,events.length,9).setValues(events);
    }
    SpreadsheetApp.flush();
    // «Прогресс» жаңыруусу ката кетсе да, жазуулар жана квитанция сакталат.
    infoSafely(()=>updateInformaticsProgressFor(email));
    CacheService.getScriptCache().put('info:'+d.receipt,'1',180);
    return json({ok:true});
  } catch (error) {
    return json({ok:false,error:'failed'});
  } finally { lock.releaseLock(); }
}

function readInformaticsReceipt(params) {
  if (!/^infoReceipt_[a-f0-9]{32}$/.test(params.callback) || !/^[a-f0-9]{32}$/.test(params.receipt)) return json({ok:false});
  const ok = CacheService.getScriptCache().get('info:'+params.receipt) === '1';
  return ContentService.createTextOutput(params.callback+'('+JSON.stringify({ok})+')')
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}

function ensureInformaticsRows(sheet,row) {
  if (row > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(),250);
}

function findInformaticsCell(sheet,column,value) {
  const count = sheet.getLastRow()-1;
  return count > 0 ? sheet.getRange(2,column,count,1).createTextFinder(value).matchCase(true).matchEntireCell(true).findNext() : null;
}

function infoText(text) {
  return /^\s*[=+@-]/.test(text)? "'"+text : text;
}

function infoDate(raw) {
  if (typeof raw !== 'string') return null;
  const value = new Date(raw);
  return value.getFullYear() >= 2020 && +value <= Date.now()+300000 ? value : null;
}

function infoSafely(fn) {
  try { return fn(); } catch (err) { console.error(String(err && err.stack || err)); return null; }
}

/* =====================================================================
 *  «ПРОГРЕСС» БАРАГЫ — тарых курсундагы менен бирдей түзүлүш
 * ===================================================================== */

/** Упай жана баа эрежелери — тарых курсундагы менен бирдей. Өзгөртүү: ушул жерде, андан кийин rebuildInformaticsProgress. */
const INFO_CONFIG = {
  PASS_PERCENT: 80,                                   // 4/5 = 80% — сайттагы эреже
  POINTS: {TESTS: 60, PRACTICES: 30, PROJECT: 10},    // 6 тест x 10 + 5 практика x 6 + долбоор 10 = 100
  PRACTICE_AUTO_FRACTION: 1,                          // практика тапшырылса толук упай (мугалим өзгөртө алат)
  GRADES: [{min: 85, grade: 5}, {min: 70, grade: 4}, {min: 50, grade: 3}, {min: 0, grade: 2}],
  REQUIRED_MODULES: 6,
};
const INFO_PROGRESS = 'Прогресс';
const INFO_MANUAL = 'Практика баалары';
const INFO_STATUS_DEFAULT = 'Уруксат берилди'; // информатика курсунда админ уруксат кадамы жок: каттоо менен кирет
// Модулдор: id — сайттагы, title — «Тапшырмалар» барагындагы аталыш.
const INFO_COURSE_MODULES = [
  {id: 'planning', roman: 'I'}, {id: 'algorithms', roman: 'II'}, {id: 'python', roman: 'III'},
  {id: 'data', roman: 'IV'}, {id: 'safety', roman: 'V'}, {id: 'project', roman: 'VI', project: true},
].map(m => Object.assign({title: INFO_MODULES[m.id]}, m));

const INFO_PROGRESS_FIXED = ['Аты-жөнү', 'Мектеп же аймак', 'Электрондук почта', 'Каттоо датасы', 'Кирүү абалы',
  'Акыркы аракет', 'Кирүүлөр саны', 'Лекция ачуулар'];
const INFO_PROGRESS_TAIL = ['Практикалар', 'Бүткөн модулдар', 'Орточо % (бардык тест аракеттери)', 'Тестке кеткен убакыт (мүн)',
  'Тест упайы', 'Практика упайы', 'Долбоор упайы', 'Жалпы упай', 'Азыркы баа', 'Жыйынтык баа', 'Курстун абалы',
  'Сертификат', 'Жаңыртылды'];

function infoProgressHeaders() {
  const head = INFO_PROGRESS_FIXED.slice();
  INFO_COURSE_MODULES.forEach(m => head.push(m.roman + ' · тест (эң жакшы)', m.roman + ' · аракет', m.roman + ' · абалы'));
  return head.concat(INFO_PROGRESS_TAIL);
}

function infoPcol(name) {
  const tail = INFO_PROGRESS_FIXED.length + INFO_COURSE_MODULES.length * 3;
  const i = INFO_PROGRESS_TAIL.indexOf(name);
  return i < 0 ? -1 : tail + i + 1;
}

function infoBook() { return SpreadsheetApp.openById(INFO_TRACKER); }

function infoPracticeMax(project) {
  const normal = INFO_COURSE_MODULES.filter(m => !m.project).length;
  return project ? INFO_CONFIG.POINTS.PROJECT : Math.round(INFO_CONFIG.POINTS.PRACTICES / Math.max(normal, 1) * 100) / 100;
}

function ensureInformaticsManualSheet() {
  const ss = infoBook();
  let sheet = ss.getSheetByName(INFO_MANUAL);
  if (sheet) return sheet;
  sheet = ss.insertSheet(INFO_MANUAL);
  sheet.getRange(1, 1, 1, 4).setValues([['Электрондук почта', 'Модуль (I–VI)', 'Упай', 'Эскертүү']])
    .setFontWeight('bold').setBackground('#1E3A8A').setFontColor('#FFFFFF');
  sheet.setFrozenRows(1);
  sheet.setColumnWidth(1, 240); sheet.setColumnWidth(2, 120); sheet.setColumnWidth(3, 80); sheet.setColumnWidth(4, 320);
  sheet.getRange('B2:B').setDataValidation(SpreadsheetApp.newDataValidation()
    .requireValueInList(INFO_COURSE_MODULES.map(m => m.roman), true).setAllowInvalid(false).build());
  sheet.getRange('A1').setNote('Мугалим практикалык ишти өзү баалаганда ушул жерге жазат: почта, модуль, упай. ' +
    '1–5-модулдун максимуму ' + infoPracticeMax(false) + ', 6-модулдуку ' + infoPracticeMax(true) + ' упай. ' +
    'Бул жерде упай болсо, автоматтык упай алмашат. Жазгандан кийин rebuildInformaticsProgress иштетиңиз.');
  return sheet;
}

function ensureInformaticsProgressSheet() {
  const ss = infoBook();
  let sheet = ss.getSheetByName(INFO_PROGRESS);
  if (sheet) return sheet;
  sheet = ss.insertSheet(INFO_PROGRESS, 0);
  const heads = infoProgressHeaders();
  sheet.getRange(1, 1, 1, heads.length).setValues([heads]).setFontWeight('bold').setBackground('#1D3557')
    .setFontColor('#FFFFFF').setWrap(true).setVerticalAlignment('middle');
  sheet.setRowHeight(1, 56);
  sheet.setFrozenRows(1);
  sheet.setFrozenColumns(2);
  sheet.setColumnWidth(1, 200); sheet.setColumnWidth(2, 150); sheet.setColumnWidth(3, 210);
  sheet.setColumnWidth(4, 110); sheet.setColumnWidth(5, 130); sheet.setColumnWidth(6, 140);
  for (let c = 7; c <= heads.length; c++) sheet.setColumnWidth(c, 95);
  for (let m = 0; m < INFO_COURSE_MODULES.length; m++) sheet.setColumnWidth(INFO_PROGRESS_FIXED.length + m * 3 + 3, 150);
  sheet.setColumnWidth(infoPcol('Курстун абалы'), 130);
  sheet.getRange(1, 1).setNote('Бул барак автоматтык толтурулат. Колдон өзгөртпөңүз: кийинки жаңыртууда жазылганы өчөт. ' +
    'Баанын эрежелери Apps Script ичиндеги INFO_CONFIG блогунда.');
  sheet.getRange(1, infoPcol('Жалпы упай')).setNote('Тест ' + INFO_CONFIG.POINTS.TESTS + ' + практика ' + INFO_CONFIG.POINTS.PRACTICES +
    ' + долбоор ' + INFO_CONFIG.POINTS.PROJECT + ' = ' + (INFO_CONFIG.POINTS.TESTS + INFO_CONFIG.POINTS.PRACTICES + INFO_CONFIG.POINTS.PROJECT) + ' упай.');
  sheet.getRange(1, infoPcol('Азыркы баа')).setNote('Азыркы упайдын негизинде убактылуу баа. Жыйынтык баа бардык модул бүткөндө коюлат.');
  sheet.getRange('D2:D').setNumberFormat('dd.MM.yyyy');
  sheet.getRange('F2:F').setNumberFormat('dd.MM.yyyy HH:mm');
  // «4/5», «2/6» сыяктуу жазуулар дата болуп кетпеши үчүн тилкелер текст форматында.
  const textColumns = [infoPcol('Практикалар'), infoPcol('Бүткөн модулдар')];
  INFO_COURSE_MODULES.forEach((m, i) => textColumns.push(INFO_PROGRESS_FIXED.length + i * 3 + 1));
  textColumns.forEach(col => sheet.getRange(2, col, sheet.getMaxRows() - 1, 1).setNumberFormat('@'));
  sheet.getRange(2, infoPcol('Сертификат'), sheet.getMaxRows() - 1, 1).setNumberFormat('dd.MM.yyyy');
  sheet.getRange(2, infoPcol('Жаңыртылды'), sheet.getMaxRows() - 1, 1).setNumberFormat('dd.MM.yyyy HH:mm');
  applyInformaticsProgressFormat(sheet);
  return sheet;
}

function applyInformaticsProgressFormat(sheet) {
  const last = Math.max(sheet.getMaxRows(), 2);
  const rules = [];
  const rng = col => sheet.getRange(2, col, last - 1, 1);
  const text = (col, value, bg, fg) => {
    const rule = SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(value).setBackground(bg).setRanges([rng(col)]);
    if (fg) rule.setFontColor(fg);
    rules.push(rule.build());
  };
  const contains = (col, value, bg) => rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextContains(value).setBackground(bg).setRanges([rng(col)]).build());
  INFO_COURSE_MODULES.forEach((m, i) => {
    const col = INFO_PROGRESS_FIXED.length + i * 3 + 3;
    contains(col, 'Бүттү', '#D6EFD9');
    contains(col, 'Тест өттү', '#E7F0FA');
    contains(col, 'Практика бар', '#FFF4CC');
    contains(col, 'Жүрүүдө', '#FDE9D2');
  });
  [infoPcol('Азыркы баа'), infoPcol('Жыйынтык баа')].forEach(col => {
    text(col, '5', '#CFEBD3', '#14532D');
    text(col, '4', '#E6F4D7', '#365314');
    text(col, '3', '#FFF1C2', '#713F12');
    text(col, '2', '#FAD4D2', '#7F1D1D');
  });
  text(infoPcol('Курстун абалы'), 'Бүттү', '#D6EFD9');
  text(infoPcol('Курстун абалы'), 'Жүрүүдө', '#FDE9D2');
  text(infoPcol('Курстун абалы'), 'Башталган жок', '#EEEEEE');
  text(5, 'Каралууда', '#FFF4CC');
  text(5, 'Уруксат берилди', '#E5F6E8');
  text(5, 'Өчүрүлгөн', '#FDE2E1');
  rules.push(SpreadsheetApp.newConditionalFormatRule().setGradientMinpointWithValue('#FDE2E1', SpreadsheetApp.InterpolationType.NUMBER, '0')
    .setGradientMidpointWithValue('#FFF4CC', SpreadsheetApp.InterpolationType.NUMBER, '60')
    .setGradientMaxpointWithValue('#CFEBD3', SpreadsheetApp.InterpolationType.NUMBER, '100')
    .setRanges([rng(infoPcol('Жалпы упай'))]).build());
  sheet.setConditionalFormatRules(rules);
}

// ---------------------------------------------------------------------
//  Эсептөө
// ---------------------------------------------------------------------
function infoModuleByTitle(value) {
  const text = String(value == null ? '' : value).trim();
  if (!text) return null;
  for (let i = 0; i < INFO_COURSE_MODULES.length; i++) {
    const m = INFO_COURSE_MODULES[i];
    if (m.id === text || m.roman === text || m.title === text) return m;
  }
  return null;
}

function infoRound1(value) { return Math.round(value * 10) / 10; }

function infoGradeFor(points) {
  const total = INFO_CONFIG.POINTS.TESTS + INFO_CONFIG.POINTS.PRACTICES + INFO_CONFIG.POINTS.PROJECT;
  const percent = points / total * 100;
  const list = INFO_CONFIG.GRADES.slice().sort((a, b) => b.min - a.min);
  for (let i = 0; i < list.length; i++) if (percent >= list[i].min - 1e-9) return list[i].grade;
  return list[list.length - 1].grade;
}

function infoReadManual() {
  const sheet = infoBook().getSheetByName(INFO_MANUAL);
  const map = {};
  if (!sheet || sheet.getLastRow() < 2) return map;
  sheet.getRange(2, 1, sheet.getLastRow() - 1, 3).getValues().forEach(v => {
    const email = String(v[0] || '').trim().toLowerCase();
    const module = infoModuleByTitle(v[1]);
    const points = v[2] === '' ? null : Number(v[2]);
    if (email && module && points != null && isFinite(points)) map[email + '|' + module.roman] = points;
  });
  return map;
}

/**
 * person: «Катышуучулар» катары (13 тилке), tasks: ошол почтанын «Тапшырмалар» катарлары (9 тилке).
 * Тапшырмалар тилкелери: 0 убакыт, 1 аты, 2 почта, 3 модуль, 4 түрү, 5 упай «n / 5», 6 текст, 7 id, 8 секунд.
 */
function computeInformaticsProgress(person, tasks, manual, email) {
  const mod = INFO_COURSE_MODULES.map(() => ({attempts: 0, bestPct: -1, bestText: '', passed: false, practice: false, opened: false}));
  const all = [];
  let lectures = 0, seconds = 0, last = null;
  const touch = value => {
    const time = value instanceof Date ? value : new Date(value);
    if (!isNaN(time.getTime()) && (!last || time > last)) last = time;
  };
  tasks.forEach(r => {
    touch(r[0]);
    const m = infoModuleByTitle(r[3]);
    const i = m ? INFO_COURSE_MODULES.indexOf(m) : -1;
    if (i < 0) return;
    const kind = String(r[4] || '');
    if (kind === INFO_KINDS.read) {
      if (!mod[i].opened) lectures++;
      mod[i].opened = true;
    } else if (kind === INFO_KINDS.quiz) {
      const parts = String(r[5] || '').split('/');
      const score = Number(parts[0]), total = Number(parts[1]);
      if (!total || !isFinite(score)) return;
      const pct = score / total * 100;
      mod[i].attempts++;
      all.push(pct);
      if (r[8] !== '' && r[8] != null && isFinite(Number(r[8]))) seconds += Number(r[8]);
      if (pct > mod[i].bestPct) { mod[i].bestPct = pct; mod[i].bestText = score + '/' + total; }
      if (pct >= INFO_CONFIG.PASS_PERCENT - 1e-9) mod[i].passed = true;
    } else if (kind === INFO_KINDS.practice) {
      mod[i].practice = true;
    }
  });
  const logins = Number(person[12]) || 0;
  if (person[8]) touch(person[8]);
  let testPoints = 0, practicePoints = 0, projectPoints = 0, practices = 0, done = 0;
  const testPer = INFO_CONFIG.POINTS.TESTS / INFO_COURSE_MODULES.length;
  const modCells = [];
  INFO_COURSE_MODULES.forEach((m, i) => {
    const s = mod[i];
    if (s.bestPct >= 0) testPoints += s.bestPct / 100 * testPer;
    const key = email + '|' + m.roman;
    const hasManual = Object.prototype.hasOwnProperty.call(manual, key);
    const max = infoPracticeMax(!!m.project);
    if (s.practice) practices++;
    if (s.practice || hasManual) {
      const given = hasManual ? Math.max(0, Math.min(max, manual[key])) : max * INFO_CONFIG.PRACTICE_AUTO_FRACTION;
      if (m.project) projectPoints += given; else practicePoints += given;
    }
    const complete = s.passed && s.practice;
    if (complete) done++;
    let status = '—';
    if (complete) status = '✓ Бүттү';
    else if (s.passed) status = 'Тест өттү (практика жок)';
    else if (s.practice) status = 'Практика бар (тест өтө элек)';
    else if (s.attempts) status = 'Жүрүүдө';
    modCells.push(s.bestText || '—', s.attempts, status);
  });
  const total = infoRound1(testPoints + practicePoints + projectPoints);
  const hasWork = all.length > 0 || practices > 0;
  const finished = done >= INFO_CONFIG.REQUIRED_MODULES;
  const average = all.length ? Math.round(all.reduce((a, b) => a + b, 0) / all.length) : '';
  return {
    logins: logins, lectures: lectures, last: last, modCells: modCells,
    practices: practices, done: done, average: average, minutes: Math.round(seconds / 60),
    testPoints: infoRound1(testPoints), practicePoints: infoRound1(practicePoints), projectPoints: infoRound1(projectPoints),
    total: total, current: hasWork ? infoGradeFor(total) : '', final: finished ? infoGradeFor(total) : '—',
    state: finished ? 'Бүттү' : (hasWork || logins || lectures) ? 'Жүрүүдө' : 'Башталган жок',
  };
}

function informaticsProgressRow(person, result) {
  const count = INFO_COURSE_MODULES.length;
  return [
    person[1], person[2], person[3], person[0], INFO_STATUS_DEFAULT,
    result.last || person[7] || '', result.logins, result.lectures,
  ].concat(result.modCells, [
    result.practices + '/' + count, result.done + '/' + count, result.average,
    result.minutes, result.testPoints, result.practicePoints, result.projectPoints, result.total,
    result.current, result.final, result.state, '', new Date(),
  ]);
}

function infoTaskRows(email) {
  const tasks = infoBook().getSheetByName('Тапшырмалар');
  if (!tasks || tasks.getLastRow() < 2) return [];
  return tasks.getRange(2, 1, tasks.getLastRow() - 1, 9).getValues()
    .filter(r => String(r[2] || '').trim().toLowerCase() === email);
}

/** Бир катышуучунун «Прогресс» катарын жаңыртат (ар бир жаңы аракеттен кийин чакырылат). */
function updateInformaticsProgressFor(email) {
  email = String(email || '').trim().toLowerCase();
  if (!email) return;
  const progress = ensureInformaticsProgressSheet();
  const people = infoBook().getSheetByName('Катышуучулар');
  if (!people || people.getLastRow() < 2) return;
  const person = people.getRange(2, 1, people.getLastRow() - 1, 13).getValues()
    .filter(r => String(r[3] || '').trim().toLowerCase() === email)[0];
  if (!person) return;
  let rowNumber = 0;
  if (progress.getLastRow() > 1) {
    const emails = progress.getRange(2, 3, progress.getLastRow() - 1, 1).getValues();
    for (let i = 0; i < emails.length; i++) {
      if (String(emails[i][0]).trim().toLowerCase() === email) { rowNumber = i + 2; break; }
    }
  }
  if (!rowNumber) rowNumber = progress.getLastRow() + 1;
  const result = computeInformaticsProgress(person, infoTaskRows(email), infoReadManual(), email);
  const row = informaticsProgressRow(person, result);
  progress.getRange(rowNumber, 1, 1, row.length).setValues([row]);
}

/** Бардык катышуучулардын «Прогресс» барагын нөлдөн кайра эсептейт (редактордон иштетилет). */
function rebuildInformaticsProgress() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const progress = ensureInformaticsProgressSheet();
    ensureInformaticsManualSheet();
    const peopleSheet = infoBook().getSheetByName('Катышуучулар');
    if (!peopleSheet || peopleSheet.getLastRow() < 2) return;
    const people = peopleSheet.getRange(2, 1, peopleSheet.getLastRow() - 1, 13).getValues();
    const tasksSheet = infoBook().getSheetByName('Тапшырмалар');
    const byEmail = {};
    if (tasksSheet && tasksSheet.getLastRow() > 1) {
      tasksSheet.getRange(2, 1, tasksSheet.getLastRow() - 1, 9).getValues().forEach(r => {
        const e = String(r[2] || '').trim().toLowerCase();
        (byEmail[e] = byEmail[e] || []).push(r);
      });
    }
    const manual = infoReadManual();
    if (progress.getLastRow() > 1) progress.getRange(2, 1, progress.getLastRow() - 1, progress.getMaxColumns()).clearContent();
    const seen = {};
    const out = [];
    people.forEach(p => {
      const email = String(p[3] || '').trim().toLowerCase();
      if (!email || seen[email]) return;
      seen[email] = true;
      out.push(informaticsProgressRow(p, computeInformaticsProgress(p, byEmail[email] || [], manual, email)));
    });
    if (out.length) progress.getRange(2, 1, out.length, out[0].length).setValues(out);
    applyInformaticsProgressFormat(progress);
  } finally {
    lock.releaseLock();
  }
}

/** Биринчи жолу: баракчаларды түзөт/жаңыртат, «Прогресс» жана «Практика баалары» барактарын даярдайт, эсептейт. */
function setupInformaticsProgress() {
  setupInformaticsTracking();
  ensureInformaticsProgressSheet();
  ensureInformaticsManualSheet();
  rebuildInformaticsProgress();
}
