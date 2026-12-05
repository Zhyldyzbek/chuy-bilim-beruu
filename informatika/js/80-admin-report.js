/* Информатика курсу: taryh/js/80-admin-report.js файлынан build_inf.py менен түзүлгөн. Түздөн-түз оңдобоңуз. */
/* Түпнуска скрипттен көчүрүлгөн (80-admin-report.js). */
'use strict';
/**
 * Информатика курсунун админ көзөмөлү (тарых курсунун кыймылдаткычы, ?course=informatika).
 * HISTORY_ADMIN_WEB_APP_URL — жарыяланган Google Apps Script веб-колдонмосунун дареги.
 * Бош турганда сайт эч нерсе жөнөтпөйт.
 * Мисалы: https://script.google.com/macros/s/……/exec
 * Веб-колдонмону «Execute as: Me» жана «Who has access: Anyone» кылып жарыялаңыз.
 * Сыр сөз, хэш, туз жана калыбына келтирүү коду бул жерге кирбейт.
 * Жыйынтык жазуусу жоопту окубайт: JSON `payload` талаасы жашыруун форма
 * менен жашыруун iframeке жөнөтүлөт. Кирүү абалы башкы скриптте окулат.
 * HISTORY_ADMIN_WEB_APP_URL ошол скриптте жарыяланган.
 */
const ADMIN_REPORT_QUEUE_KEY = 'informatikateachers_admin_outbox_v1';
const ADMIN_REPORT_STATE_KEY = 'informatikateachers_admin_sent_v1';
const SENSITIVE_KEY = /pass|pwd|salt|hash|recovery|secret|token|credential|digest/i;

function historyAdminWebAppUrl() {
  const value = String(HISTORY_ADMIN_WEB_APP_URL ?? '').trim();
  if (!value) return '';
  try {
    const url = new URL(value);
    const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    if (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) return '';
    return url.href;
  } catch {
    return '';
  }
}

let adminReportQueue = null;
let adminReportSending = false;
let adminReportAgain = false;

function loadAdminQueue() {
  if (adminReportQueue) return adminReportQueue;
  try {
    const parsed = JSON.parse(localStorage.getItem(ADMIN_REPORT_QUEUE_KEY) || '[]');
    adminReportQueue = Array.isArray(parsed) ? parsed.filter(validAdminItem) : [];
  } catch {
    adminReportQueue = [];
  }
  return adminReportQueue;
}

function validAdminItem(item) {
  return !!item && typeof item.id === 'string' && typeof item.email === 'string' && item.email.includes('@')
    && Array.isArray(item.events) && !Object.keys(item).some(key => SENSITIVE_KEY.test(key));
}

function persistAdminQueue() {
  try { localStorage.setItem(ADMIN_REPORT_QUEUE_KEY, JSON.stringify(loadAdminQueue().slice(-80))); }
  catch { /* The in-memory queue can still be sent during this visit. */ }
}

function readAdminState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(ADMIN_REPORT_STATE_KEY) || '{}');
    return {
      snapshots: parsed?.snapshots && typeof parsed.snapshots === 'object' ? parsed.snapshots : {},
      events: Array.isArray(parsed?.events) ? parsed.events.filter(id => typeof id === 'string').slice(-500) : [],
    };
  } catch {
    return {snapshots: {}, events: []};
  }
}

function persistAdminState(state) {
  try { localStorage.setItem(ADMIN_REPORT_STATE_KEY, JSON.stringify({
    snapshots: state.snapshots,
    events: state.events.slice(-500),
  })); }
  catch { /* A later visit can send the same event again; the sheet ignores a repeated id. */ }
}

function snapshotStamp(snapshot) {
  return JSON.stringify([snapshot.registration || "", snapshot.name, snapshot.school, snapshot.completed, snapshot.average, snapshot.practices, snapshot.updated]);
}

function participantSnapshot() {
  if (!user?.email || !progressData) return null;
  const average = averageScore();
  const practices = (progressData.portfolio || []).filter(item => String(item?.id || '').startsWith('course-practice-')).length;
  return {
    email: String(user.email).trim().toLowerCase(),
    registration: user.registration,
    name: String(user.name || '').trim(),
    school: String(user.school || '').trim(),
    completed: `${completeCount()}/${modules.length}`,
    average: average == null ? null : `${average}%`,
    practices,
    updated: progressData.updated || user.created || new Date().toISOString(),
  };
}

function kyModuleTitle(id) {
  const unit = modules.find(item => item.id === id);
  return unit?.ky?.title || unit?.title || String(id || '');
}

function rememberAdminReport(entry) {
  if (!validAdminItem(entry)) return;
  const queue = loadAdminQueue().filter(item => item.id !== entry.id);
  queue.push(entry);
  adminReportQueue = queue.slice(-80);
  persistAdminQueue();
  void flushAdminReports();
}

function reportCoursePresence() {
  try {
    const snapshot = participantSnapshot();
    if (!snapshot) return;
    const id = 'participant:' + snapshot.email;
    const pendingTask = loadAdminQueue().some(item => item.email === snapshot.email && item.id !== id);
    if (!pendingTask && readAdminState().snapshots[snapshot.email] === snapshotStamp(snapshot)) return;
    rememberAdminReport({id, ...snapshot, events: []});
  } catch { /* Registration and sign-in stay local even if the report cannot be queued. */ }
}

function reportCourseRegistration(account) {
  try {
    const email = String(account?.email || '').trim().toLowerCase();
    if (!email.includes('@')) return;
    const snapshot = {
      email,
      registration: account.registration,
      name: String(account.name || '').trim(),
      school: String(account.school || '').trim(),
      completed: '0/' + modules.length,
      average: null,
      practices: 0,
      updated: account.created || new Date().toISOString(),
    };
    const id = 'participant:' + email;
    if (readAdminState().snapshots[email] === snapshotStamp(snapshot)) return;
    rememberAdminReport({id, ...snapshot, events: []});
  } catch { /* The access message is still shown. The queue retries on the next visit. */ }
}

function reportCourseTask(record, total) {
  try {
    const snapshot = participantSnapshot();
    if (!snapshot || !record?.reportId) return;
    const isModule = record.kind === 'module';
    const questions = total || record.total || (isModule ? 5 : 3);
    rememberAdminReport({
      id: String(record.reportId),
      ...snapshot,
      events: [{
        id: String(record.reportId),
        date: record.date,
        module: isModule ? kyModuleTitle(record.id) : (readingTexts.find(item => item.id === record.id)?.title || String(record.id || '')),
        kind: isModule ? 'Модулдун тести' : 'Окуу көнүгүүсү',
        score: `${record.score}/${questions}`,
        content: '',
      }],
    });
  } catch { /* The saved test stays in this browser. */ }
}

function reportCoursePractice(entry) {
  try {
    const snapshot = participantSnapshot();
    if (!snapshot || !entry?.reportId) return;
    const moduleId = String(entry.id || '').startsWith('course-practice-') ? entry.id.slice('course-practice-'.length) : '';
    rememberAdminReport({
      id: String(entry.reportId),
      ...snapshot,
      events: [{
        id: String(entry.reportId),
        date: entry.date,
        module: kyModuleTitle(moduleId),
        kind: 'Практикалык иш',
        score: null,
        content: String(entry.content || '').slice(0, 3500),
      }],
    });
  } catch { /* The saved practical work stays in this browser. */ }
}

function liveAdminSummary(stored) {
  const current = participantSnapshot();
  if (current && current.email === stored.email && current.registration === stored.registration) return current;
  return {
    email: stored.email,
    registration: stored.registration,
    name: stored.name || '',
    school: stored.school || '',
    completed: stored.completed,
    average: stored.average ?? null,
    practices: stored.practices ?? 0,
    updated: stored.updated,
  };
}

function assertAdminPayload(payload) {
  const walk = value => {
    if (!value || typeof value !== 'object') return;
    for (const key of Object.keys(value)) {
      if (SENSITIVE_KEY.test(key)) throw new Error('sensitive');
      walk(value[key]);
    }
  };
  walk(payload);
}

function buildAdminPayload(summary, events) {
  const payload = {
    email: String(summary.email || '').trim().toLowerCase(),
    registration: summary.registration,
    name: String(summary.name || '').trim(),
    school: String(summary.school || '').trim(),
    completed: summary.completed == null ? null : String(summary.completed),
    average: summary.average == null ? null : summary.average,
    practices: Number.isFinite(Number(summary.practices)) ? Number(summary.practices) : 0,
    updated: summary.updated || new Date().toISOString(),
    events: (events || []).filter(event => event?.id).map(event => ({
      id: String(event.id),
      date: event.date || summary.updated,
      module: String(event.module || ''),
      kind: String(event.kind || ''),
      score: event.score == null ? null : event.score,
      content: String(event.content || '').slice(0, 3500),
    })),
  };
  assertAdminPayload(payload);
  if (!payload.email.includes('@')) throw new Error('missing email');
  return payload;
}

function dropAdminItem(id) {
  adminReportQueue = loadAdminQueue().filter(item => item.id !== id);
  persistAdminQueue();
}

function markAdminDelivered(payload) {
  const state = readAdminState();
  state.snapshots[payload.email] = snapshotStamp(payload);
  for (const event of payload.events) state.events.push(String(event.id));
  persistAdminState(state);
}

function submitAdminForm(url, payload) {
  assertAdminPayload(payload);
  return new Promise((resolve, reject) => {
    const name = 'history-admin-report-' + crypto.randomUUID();
    const frame = document.createElement('iframe');
    frame.name = name;
    frame.setAttribute('name', name);
    frame.setAttribute('aria-hidden', 'true');
    frame.tabIndex = -1;
    frame.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none';
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = url;
    form.target = name;
    form.enctype = 'application/x-www-form-urlencoded';
    form.acceptCharset = 'UTF-8';
    form.hidden = true;
    form.setAttribute('aria-hidden', 'true');
    form.dataset.userContent = '';
    form.referrerPolicy = 'no-referrer';
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = 'payload';
    input.value = JSON.stringify(payload);
    form.append(input);
    let phase = 0;
    let settled = false;
    const timer = setTimeout(() => finish(false), 15000);
    function finish(ok) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      frame.remove();
      form.remove();
      if (ok) resolve();
      else reject(new Error('admin-report-failed'));
    }
    frame.addEventListener('error', () => finish(false));
    frame.addEventListener('load', () => {
      phase += 1;
      if (phase === 1) form.submit();
      else finish(true);
    });
    document.body.append(frame, form);
  });
}

async function flushAdminReports() {
  if (adminReportSending) {
    adminReportAgain = true;
    return;
  }
  const url = historyAdminWebAppUrl();
  if (!url || !loadAdminQueue().length) return;
  adminReportSending = true;
  adminReportAgain = false;
  const sentThisFlush = new Set();
  try {
    while (historyAdminWebAppUrl()) {
      const queue = loadAdminQueue();
      if (!queue.length) break;
      const item = queue[0];
      if (sentThisFlush.has(item.id)) break;
      let payload;
      try {
        payload = buildAdminPayload(liveAdminSummary(item), item.events);
      } catch {
        dropAdminItem(item.id);
        continue;
      }
      await submitAdminForm(url, payload);
      sentThisFlush.add(item.id);
      dropAdminItem(item.id);
      markAdminDelivered(payload);
    }
  } catch {
    // The queue stays in this browser and is tried again on the next save or visit.
  } finally {
    adminReportSending = false;
  }
  if (adminReportAgain) void flushAdminReports();
}

function syncCourseAdminReport() {
  try {
    if (user && progressData) {
      const sent = new Set(readAdminState().events);
      for (const record of progressData.history) {
        if (!record?.reportId || sent.has(record.reportId)) continue;
        reportCourseTask(record, record.total || (record.kind === 'module' ? 5 : 3));
      }
      for (const entry of progressData.portfolio || []) {
        if (!entry?.reportId || sent.has(entry.reportId)) continue;
        if (!String(entry.id || '').startsWith('course-practice-')) continue;
        reportCoursePractice(entry);
      }
      reportCoursePresence();
    }
    void flushAdminReports();
  } catch { /* Local study continues without the admin report. */ }
}

syncCourseAdminReport();
