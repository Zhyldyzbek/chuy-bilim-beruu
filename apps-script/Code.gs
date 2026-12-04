/**
 * Тарых мугалимдери курсу — админ көзөмөлү.
 * Сайттан келген каттоо жана тапшырма жыйынтыктарын Google таблицага жазат.
 * Сыр сөздөр, хэш, туз жана калыбына келтирүү коду бул жерге келбейт.
 *
 * «Катышуучулар» барагынын I тилкеси — «Кирүү абалы».
 * Админ ушул тилкеден тандайт:
 *   Каралууда — катталган, курс ачыла элек.
 *   Уруксат берилди — кире алат.
 *   Өчүрүлгөн — кире албайт жана ошол эле почта менен кайра катталбайт.
 * Бул өзгөрүүдөн мурун жазылган катардын бош уячасы өчүрүлбөйт жана
 * сайтта уруксат берилген катары окулат. Жаңы катар гана «Каралууда» болуп түзүлөт.
 * Кийинки жыйынтык жазуусу админ койгон абалды алмаштырбайт.
 *
 * J тилкеси — «Сыр сөздү жаңыртуу». Админ «Уруксат» деп тандаса,
 * катышуучу ошол браузердеги сыр сөздү бир жолу жаңырта алат.
 * Бош уяча — уруксат жок. Сыр сөз, хэш, туз жана калыбына келтирүү коду
 * бул тилкеге жазылбайт. Эски катарлардын J уячасы бош бойдон калат.
 * I тилкеси «Өчүрүлгөн» болсо, J «Уруксат» болсо да жаңыртуу жабык.
 * Окуу уруксатты өчүрбөйт. Өчүрүү — өзүнчө clear-reset жазуусу.
 *
 * Жаңыртуу: бул файлды мурунку Apps Script долбооруна чаптаңыз
 * (Жаңы жайгаштыруу ачпаңыз). Deploy → Manage deployments →
 * учурдагы веб-колдонмону (ушул эле /exec дареги) Edit →
 * Version: New version → Deploy.
 * Дарек ошол бойдон калат:
 * https://script.google.com/macros/s/AKfycbxgzXarqynQBy7EfSZrPXWdInpMJ6fxpLkDLaKStApuWia4M1UfE1PCVkSWBnoCZ7g5/exec
 */
const SHEET_ID = '1Ywe8FDHKR3jfQvFGmanNsIoZIUonkrZ-C4nuT0eIiOg';
const PARTICIPANTS = 'Катышуучулар';
const TASKS = 'Тапшырмалар';
const STATUS_HEADER = 'Кирүү абалы';
const STATUS_PENDING = 'Каралууда';
const STATUS_APPROVED = 'Уруксат берилди';
const STATUS_REMOVED = 'Өчүрүлгөн';
const STATUS_VALUES = [STATUS_PENDING, STATUS_APPROVED, STATUS_REMOVED];
const STATUS_COLUMN = 9;
const RESET_HEADER = 'Сыр сөздү жаңыртуу';
const RESET_ALLOWED = 'Уруксат';
const RESET_COLUMN = 10;

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const data = readPayload(e);
    if (!data || !data.email) {
      return json({ok: false, error: 'missing'});
    }
    const email = String(data.email).trim().toLowerCase();
    const name = String(data.name || '').trim();
    const school = String(data.school || '').trim();
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(PARTICIPANTS);
    ensureAccessColumn(sheet);
    ensureResetColumn(sheet);
    if (String(data.action || '') === 'clear-reset') {
      clearResetPermission(sheet, email);
      return json({ok: true, cleared: true});
    }
    upsertParticipant(sheet, email, name, school, data);
    if (Array.isArray(data.events)) {
      data.events.forEach(function (event) {
        appendTask(email, name, event);
      });
    }
    return json({ok: true});
  } catch (err) {
    return json({ok: false, error: String(err)});
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  const params = e && e.parameter ? e.parameter : {};
  const callback = String(params.callback || '');
  if (params.action === 'reset') {
    const result = readReset(params);
    return callback ? scriptCallback(callback, result) : json(result);
  }
  if (params.action === 'access' || callback) {
    const result = readAccess(params);
    return callback ? scriptCallback(callback, result) : json(result);
  }
  try {
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(PARTICIPANTS);
    if (sheet) {
      ensureAccessColumn(sheet);
      ensureResetColumn(sheet);
    }
  } catch (err) {
    // The health check still answers if the column cannot be prepared.
  }
  return json({ok: true, service: 'taryh-admin', accessGate: 1, resetGate: 1});
}

function onOpen() {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PARTICIPANTS);
    if (sheet) {
      ensureAccessColumn(sheet);
      ensureResetColumn(sheet);
    }
  } catch (err) {
    // The next site request prepares the column.
  }
}

function readReset(params) {
  try {
    const email = String(params.email || '').trim().toLowerCase();
    if (!email || email.indexOf('@') === -1) return {ok: false, error: 'missing'};
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(PARTICIPANTS);
    ensureAccessColumn(sheet);
    ensureResetColumn(sheet);
    return {ok: true, reset: lookupReset(sheet, email)};
  } catch (err) {
    return {ok: false, error: 'failed'};
  }
}

function readAccess(params) {
  try {
    const email = String(params.email || '').trim().toLowerCase();
    if (!email || email.indexOf('@') === -1) return {ok: false, error: 'missing'};
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(PARTICIPANTS);
    ensureAccessColumn(sheet);
    return {ok: true, access: lookupAccess(sheet, email)};
  } catch (err) {
    return {ok: false, error: 'failed'};
  }
}

function readPayload(e) {
  if (e.postData && e.postData.contents) {
    try {
      return JSON.parse(e.postData.contents);
    } catch (err) {
      // form-encoded fallback
    }
  }
  if (e.parameter && e.parameter.payload) {
    return JSON.parse(e.parameter.payload);
  }
  return e.parameter || null;
}

function upsertParticipant(sheet, email, name, school, data) {
  const values = sheet.getDataRange().getValues();
  let row = -1;
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][3] || '').trim().toLowerCase() === email) {
      row = i + 1;
      break;
    }
  }
  const now = new Date();
  const registered = row === -1 ? now : values[row - 1][0] || now;
  const completed = data.completed == null ? '' : data.completed;
  const average = data.average == null ? '' : data.average;
  const practices = data.practices == null ? '' : data.practices;
  const updated = data.updated ? new Date(data.updated) : now;
  const record = [registered, name, school, email, completed, average, practices, updated];
  if (row === -1) {
    sheet.appendRow(record);
    // A brand-new row waits for the admin. The client cannot choose this value.
    sheet.getRange(sheet.getLastRow(), STATUS_COLUMN).setValue(STATUS_PENDING);
  } else {
    if (!name) record[1] = values[row - 1][1];
    if (!school) record[2] = values[row - 1][2];
    // Columns A–H only. Column I stays whatever the admin set, including blank.
    sheet.getRange(row, 1, 1, 8).setValues([record]);
  }
}

function lookupAccess(sheet, email) {
  const values = sheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][3] || '').trim().toLowerCase() === email) {
      return classifyAccess(values[i][STATUS_COLUMN - 1]);
    }
  }
  return 'unknown';
}

function lookupReset(sheet, email) {
  const values = sheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][3] || '').trim().toLowerCase() === email) {
      return classifyReset(values[i][STATUS_COLUMN - 1], values[i][RESET_COLUMN - 1]);
    }
  }
  return 'unknown';
}

function classifyReset(statusValue, resetValue) {
  const status = String(statusValue == null ? '' : statusValue).replace(/\s+/g, ' ').trim();
  if (status === STATUS_REMOVED) return 'removed';
  const reset = String(resetValue == null ? '' : resetValue).replace(/\s+/g, ' ').trim();
  return reset === RESET_ALLOWED ? 'allowed' : 'denied';
}

function clearResetPermission(sheet, email) {
  const values = sheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][3] || '').trim().toLowerCase() !== email) continue;
    sheet.getRange(i + 1, RESET_COLUMN).setValue('');
    return;
  }
}

function classifyAccess(value) {
  const text = String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
  if (!text) return 'approved';
  if (text === STATUS_APPROVED) return 'approved';
  if (text === STATUS_REMOVED) return 'removed';
  if (text === STATUS_PENDING) return 'pending';
  return 'pending';
}

function ensureAccessColumn(sheet) {
  const header = sheet.getRange(1, STATUS_COLUMN);
  const title = String(header.getValue() || '').trim();
  const validation = sheet.getRange(2, STATUS_COLUMN).getDataValidation();
  if (title === STATUS_HEADER && validation) return;
  if (!title) {
    header.setValue(STATUS_HEADER);
    header.setFontWeight('bold');
    header.setBackground('#1f4e3d');
    header.setFontColor('#ffffff');
    header.setNote('Админ ушул тизмеден тандайт. Каралууда — кире албайт. Уруксат берилди — кире алат. Өчүрүлгөн — кирүү жана ошол эле почта менен кайра катталуу жабык. Бул тилке кошулганга чейинки бош уяча өчүрүлбөйт жана уруксат катары окулат.');
    sheet.setColumnWidth(STATUS_COLUMN, 220);
    applyStatusColors(sheet);
  }
  const height = Math.max(sheet.getMaxRows() - 1, 1);
  sheet.getRange(2, STATUS_COLUMN, height, 1).setDataValidation(
    SpreadsheetApp.newDataValidation()
      .requireValueInList(STATUS_VALUES, true)
      .setAllowInvalid(false)
      .build()
  );
}

function ensureResetColumn(sheet) {
  const header = sheet.getRange(1, RESET_COLUMN);
  const title = String(header.getValue() || '').trim();
  const validation = sheet.getRange(2, RESET_COLUMN).getDataValidation();
  if (title === RESET_HEADER && validation) return;
  if (!title) {
    header.setValue(RESET_HEADER);
    header.setFontWeight('bold');
    header.setBackground('#1f4e3d');
    header.setFontColor('#ffffff');
    header.setNote('Бош — сыр сөздү жаңыртууга болбойт. Уруксат — ошол браузерде бир жолу жаңыртса болот. Ийгиликтүү жаңыртуудан кийин уяча өзү бошойт. Сыр сөз бул жерге жазылбайт. I тилкеси Өчүрүлгөн болсо, бул уруксат иштебейт.');
    sheet.setColumnWidth(RESET_COLUMN, 200);
    applyResetFormat(sheet);
  }
  const height = Math.max(sheet.getMaxRows() - 1, 1);
  sheet.getRange(2, RESET_COLUMN, height, 1).setDataValidation(
    SpreadsheetApp.newDataValidation()
      .requireValueInList([RESET_ALLOWED], true)
      .setAllowInvalid(false)
      .build()
  );
}

function applyResetFormat(sheet) {
  const range = sheet.getRange('J2:J');
  const rules = sheet.getConditionalFormatRules().filter(function (rule) {
    return !rule.getRanges().some(function (part) { return part.getColumn() === RESET_COLUMN; });
  });
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo(RESET_ALLOWED)
    .setBackground('#E7F0FA')
    .setRanges([range])
    .build());
  sheet.setConditionalFormatRules(rules);
}

function applyStatusColors(sheet) {
  const range = sheet.getRange('I2:I');
  const rules = sheet.getConditionalFormatRules().filter(function (rule) {
    return !rule.getRanges().some(function (part) { return part.getColumn() === STATUS_COLUMN; });
  });
  function paint(text, color) {
    return SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(text)
      .setBackground(color)
      .setRanges([range])
      .build();
  }
  rules.push(paint(STATUS_PENDING, '#FFF4CC'));
  rules.push(paint(STATUS_APPROVED, '#E5F6E8'));
  rules.push(paint(STATUS_REMOVED, '#FDE2E1'));
  sheet.setConditionalFormatRules(rules);
}

function appendTask(email, name, event) {
  if (!event) return;
  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(TASKS);
  const eventId = String(event.id || '');
  if (eventId) {
    const values = sheet.getDataRange().getValues();
    for (let i = 1; i < values.length; i++) {
      if (String(values[i][7] || '') === eventId) return;
    }
  }
  sheet.appendRow([
    event.date ? new Date(event.date) : new Date(),
    name,
    email,
    event.module || '',
    event.kind || '',
    event.score == null ? '' : event.score,
    event.content || '',
    eventId,
  ]);
}

function scriptCallback(callback, result) {
  if (!/^history(?:Access|Reset)_[A-Za-z0-9]{8,64}$/.test(callback)) return json(result);
  return ContentService.createTextOutput(callback + '(' + JSON.stringify(result) + ')')
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
