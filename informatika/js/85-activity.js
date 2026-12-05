/* Информатика курсу: taryh/js/85-activity.js файлынан build_inf.py менен түзүлгөн. Түздөн-түз оңдобоңуз. */
/**
 * Катышуучунун иш-аракеттери: кирүү, лекция, тест аракети, практика, модулдун бүтүшү, сертификат.
 * Окуялар ушул браузерде кезекке (localStorage) жазылат жана админ Apps Script веб-колдонмосуна
 * `activity` талаасы менен жөнөтүлөт. Мурунку скрипт бул талааны көрмөксөн кылат, ошондуктан
 * жаңы Code.gs жайгаштырылганга чейин сайт мурдагыдай иштейт. Интернет жок болсо кезек сакталып,
 * байланыш келгенде же кийинки жолу киргенде кайра жөнөтүлөт (5с, 15с, 1м, 5м, 15м аралыгы менен).
 * Форма iframe аркылуу жөнөтүлгөндүктөн жооп окулбайт, ошондуктан жаңы скрипт жазуулар таблицага жеткенин
 * `action=ack` суроосу менен тастыктайт. Тастыктоо келбесе окуя кезекте калат. Эски скрипт `ack`
 * билбейт: ал учурда мурунку эреже колдонулат (жөнөтүлдү деп эсептелет).
 * Сыр сөз, хэш, туз жана калыбына келтирүү коду бул жерге кирбейт.
 */
'use strict';
(function () {
  const QUEUE_KEY = 'informatikateachers_activity_queue_v1';
  const SEEN_KEY = 'informatikateachers_activity_seen_v1';
  const LAST_KEY = 'informatikateachers_activity_last_v1';
  const MAX_QUEUE = 600;
  const MAX_SEEN = 2000;
  const BATCH = 20;
  const RETRY = [5000, 15000, 60000, 300000, 900000];
  const LECTURE_GAP = 10 * 60 * 1000;
  const VISIT_GAP = 30 * 60 * 1000;
  const LOW_VALUE = new Set(['lecture', 'visit']);

  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
  const now = () => new Date().toISOString();

  let queue = null;
  let seen = null;
  let sending = false;
  let again = false;
  let failures = 0;
  let timer = 0;
  let clock = null;

  function loadQueue() {
    if (queue) return queue;
    const stored = read(QUEUE_KEY, []);
    queue = Array.isArray(stored) ? stored.filter(item => item && typeof item.id === 'string' && item.snap?.email) : [];
    return queue;
  }

  function persistQueue() {
    const list = loadQueue();
    while (list.length > MAX_QUEUE) {
      const low = list.findIndex(item => LOW_VALUE.has(item.type));
      list.splice(low === -1 ? 0 : low, 1);
    }
    write(QUEUE_KEY, list);
  }

  function seenIds() {
    if (!seen) {
      const stored = read(SEEN_KEY, []);
      seen = new Set(Array.isArray(stored) ? stored.filter(id => typeof id === 'string') : []);
    }
    return seen;
  }

  function remember(id) {
    const ids = seenIds();
    ids.add(id);
    write(SEEN_KEY, [...ids].slice(-MAX_SEEN));
  }

  function snapshot() {
    try { return typeof participantSnapshot === 'function' ? participantSnapshot() : null; } catch { return null; }
  }

  function enqueue(event) {
    const snap = snapshot();
    if (!snap || !event?.id || seenIds().has(event.id)) return false;
    loadQueue().push({...event, snap});
    remember(event.id);
    persistQueue();
    scheduleFlush(300);
    return true;
  }

  function scheduleFlush(delay) {
    clearTimeout(timer);
    timer = setTimeout(() => { void flush(); }, delay);
  }

  function moduleTitle(id) {
    try { return kyModuleTitle(id); } catch { return String(id || ''); }
  }

  // ---- Тесттин убактысы: бет жашырылган убакыт эсептелбейт --------------------------------
  function activeSeconds() {
    if (!clock) return null;
    const live = clock.since == null ? 0 : performance.now() - clock.since;
    return Math.min(3 * 3600, Math.round((clock.active + live) / 1000));
  }

  document.addEventListener('visibilitychange', () => {
    if (clock) {
      if (document.visibilityState === 'hidden' && clock.since != null) { clock.active += performance.now() - clock.since; clock.since = null; }
      else if (document.visibilityState === 'visible' && clock.since == null) clock.since = performance.now();
    }
    if (document.visibilityState === 'visible') scheduleFlush(1500);
  });

  function testStart(moduleId) {
    clock = {id: String(moduleId || ''), active: 0, since: document.visibilityState === 'hidden' ? null : performance.now()};
  }

  // ---- Окуяларды түзүү ------------------------------------------------------------------
  function emailKey() {
    return user?.email ? String(user.email).trim().toLowerCase() : '';
  }

  function session(kind) {
    const email = emailKey();
    if (!email) return;
    const last = read(LAST_KEY, {});
    const stamp = Date.now();
    if (kind === 'visit') {
      if (stamp - (last['visit|' + email] || 0) < VISIT_GAP) { backfill(); return; }
    }
    last['visit|' + email] = stamp;
    write(LAST_KEY, last);
    enqueue({id: kind + ':' + crypto.randomUUID(), type: kind === 'login' ? 'login' : 'visit', date: now()});
    backfill();
  }

  function lecture(unit) {
    const email = emailKey();
    if (!email || !unit?.id) return;
    const last = read(LAST_KEY, {});
    const key = 'lecture|' + email + '|' + unit.id;
    if (Date.now() - (last[key] || 0) < LECTURE_GAP) return;
    last[key] = Date.now();
    write(LAST_KEY, last);
    enqueue({id: 'lec:' + crypto.randomUUID(), type: 'lecture', date: now(), moduleId: unit.id, module: moduleTitle(unit.id)});
  }

  function letters(items, answers) {
    return items.map((_, index) => answers[index] == null ? '-' : String.fromCharCode(65 + answers[index])).join('');
  }

  function rightMask(items, answers) {
    return items.map((item, index) => answers[index] === item[2] ? '1' : '0').join('');
  }

  function testEvent(record, attempt, items, state, seconds) {
    const total = Number(record.total ?? items?.length ?? 3);
    const event = {
      id: String(record.reportId), type: 'test', date: record.date, moduleId: record.id, module: moduleTitle(record.id),
      attempt, score: record.score, total, percent: total ? Math.round(record.score / total * 100) : null,
      success: meetsTestThreshold(record.score, total),
    };
    if (items && state) {
      const answers = state.answers || [];
      event.answers = letters(items, answers);
      event.right = rightMask(items, answers);
    }
    if (seconds != null) event.seconds = seconds;
    return event;
  }

  function test(record, items, state) {
    if (!record?.reportId || record.kind !== 'module') return;
    const attempt = moduleScores(record.id).attempts;
    const seconds = clock && clock.id === String(record.id) ? activeSeconds() : null;
    enqueue(testEvent(record, attempt, items, state, seconds));
    clock = null;
    moduleDone(record.id, record.date);
  }

  function practiceSaves(entry) {
    const counts = read(LAST_KEY, {});
    const key = 'saves|' + emailKey() + '|' + entry.id;
    counts[key] = (counts[key] || 0) + 1;
    write(LAST_KEY, counts);
    return counts[key];
  }

  function practice(entry) {
    if (!entry?.reportId || !String(entry.id || '').startsWith('course-practice-')) return;
    const moduleId = entry.id.slice('course-practice-'.length);
    enqueue({
      id: String(entry.reportId), type: 'practice', date: entry.date, moduleId, module: moduleTitle(moduleId),
      length: String(entry.content || '').length, attempt: practiceSaves(entry),
    });
    moduleDone(moduleId, entry.date);
  }

  function moduleDone(moduleId, date) {
    try {
      if (!moduleId || !moduleComplete(moduleId)) return;
      const scores = moduleScores(moduleId);
      enqueue({
        id: 'done:' + emailKey() + ':' + moduleId, type: 'module', date: date || now(), moduleId, module: moduleTitle(moduleId),
        score: scores.best, total: scores.bestTotal ?? 3, attempt: scores.attempts,
      });
    } catch { /* The module state stays local. */ }
  }

  /** Python практикумундагы тапшырма бир жолу өткөндө (III модуль). */
  function python(taskId, title) {
    const id = String(taskId || '');
    if (!emailKey() || !/^[a-z]+-\d$/.test(id)) return;
    enqueue({id: 'py:' + emailKey() + ':' + id, type: 'python', date: now(), moduleId: 'python', module: moduleTitle('python'), title: String(title || id).slice(0, 160)});
  }

  function certificate(cert) {
    if (!cert?.id) return;
    const average = typeof averageScore === 'function' ? averageScore() : null;
    enqueue({id: 'cert:' + cert.id, type: 'certificate', date: cert.date || now(), certId: String(cert.id), percent: average});
  }

  /** Сайт жаңыртылганга чейинки аракеттерди (тест тарыхы, практикалар, бүткөн модулдар, сертификат) бир жолу кошот. */
  function backfill() {
    try {
      if (!user || !progressData) return;
      const per = {};
      const firstPass = {};
      [...(progressData.history || [])].reverse().forEach(record => {
        if (record?.kind !== 'module' || !record.reportId) return;
        per[record.id] = (per[record.id] || 0) + 1;
        const total = Number(record.total ?? 3);
        if (!firstPass[record.id] && meetsTestThreshold(record.score, total)) firstPass[record.id] = record.date;
        if (!seenIds().has(String(record.reportId))) enqueue(testEvent(record, per[record.id], null, null, null));
      });
      for (const entry of progressData.portfolio || []) {
        if (!entry?.reportId || !String(entry.id || '').startsWith('course-practice-')) continue;
        if (seenIds().has(String(entry.reportId))) continue;
        const moduleId = entry.id.slice('course-practice-'.length);
        enqueue({id: String(entry.reportId), type: 'practice', date: entry.date, moduleId, module: moduleTitle(moduleId), length: String(entry.content || '').length});
      }
      for (const unit of modules) {
        if (!moduleComplete(unit.id) || seenIds().has('done:' + emailKey() + ':' + unit.id)) continue;
        const practiceDate = practiceRecord(unit.id)?.date;
        const dates = [firstPass[unit.id], practiceDate].filter(Boolean).sort();
        moduleDone(unit.id, dates[dates.length - 1] || now());
      }
      for (const id of Array.isArray(progressData.pythonPassed) ? progressData.pythonPassed : []) {
        if (!seenIds().has('py:' + emailKey() + ':' + id)) python(id, typeof pythonTaskTitle === 'function' ? pythonTaskTitle(id) : id);
      }
      if (progressData.certificate?.id) certificate(progressData.certificate);
    } catch { /* The activity log is optional. */ }
  }

  // ---- Жөнөтүү: кезек, кайра аракет ---------------------------------------------------------
  function plainEvent(item) {
    const {snap, tries, ...event} = item;
    return event;
  }

  function ackUrl(email, registration, ids, callback) {
    const url = new URL(courseAdminUrl('ack', email, callback, registration));
    url.searchParams.set('ids', ids.join(','));
    return url.href;
  }

  /** Жооп: тастыкталган id тизмеси (Set), же null — эски скрипт `ack` билбейт. Байланыш үзүлсө ката ыргытат. */
  function parseAck(data) {
    if (data && data.ok === true && Array.isArray(data.ack)) return new Set(data.ack.map(String));
    if (data && data.ok === true) return null;
    const error = new Error('ack');
    error.transport = true;
    throw error;
  }

  async function ackByFetch(email, registration, ids) {
    let response;
    try {
      response = await fetch(ackUrl(email, registration, ids, null), {
        method: 'GET', cache: 'no-store', referrerPolicy: 'no-referrer', redirect: 'follow', signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) throw new Error('http');
      return parseAck(await response.json());
    } catch (error) {
      error.transport = true;
      throw error;
    }
  }

  function ackByScript(email, registration, ids) {
    const callback = 'historyAck_' + [...crypto.getRandomValues(new Uint8Array(16))].map(n => n.toString(16).padStart(2, '0')).join('');
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      let settled = false;
      const timer = setTimeout(() => finish(new Error('ack')), 12000);
      function finish(error, value) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        try { delete window[callback]; } catch { /* The callback name is ours. */ }
        script.remove();
        if (error) reject(error); else resolve(value);
      }
      window[callback] = data => { try { finish(null, parseAck(data)); } catch (error) { finish(error); } };
      script.onerror = () => finish(new Error('ack'));
      script.async = true;
      script.referrerPolicy = 'no-referrer';
      script.src = ackUrl(email, registration, ids, callback);
      document.head.append(script);
    });
  }

  async function readAck(email, registration, ids) {
    try { return await ackByFetch(email, registration, ids); }
    catch { return ackByScript(email, registration, ids); }
  }

  async function flush() {
    if (sending) { again = true; return; }
    const url = typeof historyAdminWebAppUrl === 'function' ? historyAdminWebAppUrl() : '';
    if (!url || !loadQueue().length) return;
    if (navigator.onLine === false) return;
    sending = true;
    again = false;
    try {
      while (loadQueue().length) {
        const first = loadQueue()[0];
        const batch = loadQueue().filter(item => item.snap.email === first.snap.email && item.snap.registration === first.snap.registration).slice(0, BATCH);
        let payload;
        try {
          payload = buildAdminPayload(liveAdminSummary(first.snap), []);
          payload.activity = batch.map(plainEvent);
          payload.v = 2;
          assertAdminPayload(payload);
        } catch {
          const drop = new Set(batch.map(item => item.id));
          queue = loadQueue().filter(item => !drop.has(item.id));
          persistQueue();
          continue;
        }
        await submitAdminForm(url, payload);
        const ids = batch.map(item => item.id);
        const acked = (await readAck(first.snap.email, first.snap.registration, ids)) || new Set(ids);
        const missing = batch.filter(item => !acked.has(item.id));
        const done = new Set(batch.filter(item => acked.has(item.id)).map(item => item.id));
        // Скрипт жооп берди, бирок жазуу жок (мисалы, каттоо жабык): үч жолудан кийин таштайбыз.
        missing.forEach(item => { item.tries = (item.tries || 0) + 1; if (item.tries >= 3) done.add(item.id); });
        queue = loadQueue().filter(item => !done.has(item.id));
        persistQueue();
        if (missing.some(item => !done.has(item.id))) throw new Error('unconfirmed');
        failures = 0;
      }
    } catch {
      failures += 1;
      scheduleFlush(RETRY[Math.min(failures - 1, RETRY.length - 1)]);
    } finally {
      sending = false;
    }
    if (again && failures === 0) void flush();
  }

  window.addEventListener('online', () => { failures = 0; scheduleFlush(500); });
  document.addEventListener('history:screen', () => { if (loadQueue().length) scheduleFlush(1500); });

  window.historyActivity = {session, lecture, testStart, test, practice, python, certificate, flush, backfill, pending: () => loadQueue().length};

  // Сессия мурунтан ачык болсо (скрипт кечирээк жүктөлсө) же мурунку кезек калса.
  if (typeof user !== 'undefined' && user) session('visit');
  else if (loadQueue().length) scheduleFlush(2500);
})();
