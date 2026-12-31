/* Түзмөктөр аралык кирүү жана прогресстин синхрондошуусу (тарых жана информатика курстары үчүн ортоктуу).
 *
 * Мурун аккаунт (сыр сөздүн PBKDF2-хеши) каттоо жасалган түзмөктүн браузеринде гана сакталчу, ошондуктан
 * башка телефондон/ноутбуктан ошол эле логин-сыр сөз менен кирүү иштебей калчу. Бул файл:
 *  - хешти (сыр сөздүн өзүн эмес) Apps Script серверине бир жолу жазат (action=setcred);
 *  - жергиликтүү аккаунт жок түзмөктө серверден тууралап кирүүнү текшерет (action=salt + action=login);
 *  - прогресстин көчүрмөсүн серверге жазып, түзмөктөр арасында бириктирет (action=putsnap);
 *  - админ сыр сөздү жаңыртууга уруксат бергенде жаңы түзмөктөн да жаңы сыр сөз коюуга мүмкүндүк берет.
 * Кирүү абалы (Каралууда / Уруксат берилди / Өчүрүлгөн) мурдагыдай эле «Катышуучулар» барагынан текшерилет.
 * Сервер жаңы версияга (Code.gs v4) өтмөйүнчө (`crossLogin:1` белгиси жок) бул файл эч нерсе өзгөртпөйт.
 */
(() => {
  'use strict';
  if (typeof serverMode !== 'undefined' && serverMode) return;
  if (typeof submitAuth !== 'function' || typeof openApp !== 'function') return;

  const SYNC_KEY = KEYS.users + ':xsync';
  const baseSubmitAuth = submitAuth;
  const baseOpenApp = openApp;
  const baseSaveData = typeof saveData === 'function' ? saveData : null;
  const ru = () => window.historyLanguage === 'ru';
  const adminUrl = () => (typeof historyAdminWebAppUrl === 'function' ? historyAdminWebAppUrl() : '');

  // ---------- Сервер колдойбу? ----------
  let capability = null;
  let pinSupported = false;
  let capabilityAt = 0;
  function supported() {
    const stale = capability && Date.now() - capabilityAt > 60000;
    if (capability && !stale) return capability;
    capabilityAt = Date.now();
    capability = (async () => {
      const url = adminUrl();
      if (!url) return false;
      try {
        const response = await fetch(url, {cache: 'no-store', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(10000)});
        const data = await response.json();
        const ok = !!data && data.crossLogin === 1;
        pinSupported = !!data && data.pinLogin === 1;
        if (ok) capabilityAt = Date.now() + 3600000; // иштесе бир саатка эстеп калат
        return ok;
      } catch {
        return false;
      }
    })();
    return capability;
  }

  async function call(payload, timeout = 15000) {
    const url = adminUrl();
    if (!url || !(await supported())) throw Error('unsupported');
    const response = await fetch(url, {
      method: 'POST',
      headers: {'Content-Type': 'text/plain;charset=utf-8'},
      body: JSON.stringify(payload),
      cache: 'no-store',
      referrerPolicy: 'no-referrer',
      redirect: 'follow',
      signal: AbortSignal.timeout(timeout),
    });
    if (!response.ok) throw Error('transport');
    const data = await response.json();
    if (!data || data.ok !== true) throw Error('server');
    return data;
  }

  // ---------- Синхрондоо жазуусу (бул түзмөктө) ----------
  const records = () => getJson(localStorage, SYNC_KEY, {});
  function setRecord(email, value) {
    try {
      const all = records();
      all[email] = value;
      localStorage.setItem(SYNC_KEY, JSON.stringify(all));
    } catch { /* Кийинки кирүүдө кайра аракет кылынат. */ }
  }

  // ---------- Прогрессти бириктирүү ----------
  const ratio = item => (Number(item?.best) || 0) / (Number(item?.bestTotal) || 1);
  const stamp = value => Date.parse(value) || 0;
  function unionBy(list, keyOf, preferNewer) {
    const map = new Map();
    for (const item of list) {
      if (!item || typeof item !== 'object') continue;
      const key = keyOf(item);
      const old = map.get(key);
      if (!old || (preferNewer && stamp(item.date) > stamp(old.date))) map.set(key, item);
    }
    return [...map.values()];
  }

  function mergeProgress(localValue, remoteValue) {
    const a = normalizedData(localValue);
    const b = normalizedData(remoteValue);
    const aNewer = stamp(a.updated) >= stamp(b.updated);
    const newer = aNewer ? a : b;
    const older = aNewer ? b : a;
    const out = {...older, ...newer};
    out.settings = {...older.settings, ...newer.settings};
    out.modules = {...older.modules};
    for (const [id, y] of Object.entries(newer.modules)) {
      const x = older.modules[id];
      if (!x) { out.modules[id] = y; continue; }
      const yWins = (Number(y.attempts) || 0) >= (Number(x.attempts) || 0);
      const pick = {...(yWins ? y : x)};
      const other = yWins ? x : y;
      if (ratio(other) > ratio(pick)) { pick.best = other.best; pick.bestTotal = other.bestTotal; }
      out.modules[id] = pick;
    }
    out.history = unionBy([...a.history, ...b.history], item => item.reportId || (item.kind + ':' + item.id + ':' + item.date), false)
      .sort((p, q) => stamp(q.date) - stamp(p.date)).slice(0, 250);
    out.portfolio = unionBy([...a.portfolio, ...b.portfolio], item => item.id || item.reportId, true)
      .sort((p, q) => stamp(q.date) - stamp(p.date)).slice(0, 200);
    if (a.read || b.read) {
      out.read = {...(b.read || {}), ...(a.read || {})};
      for (const key of Object.keys(out.read)) {
        const x = a.read?.[key], y = b.read?.[key];
        if (x && y) out.read[key] = stamp(x) <= stamp(y) ? x : y;
      }
    }
    if (Array.isArray(a.pythonPassed) || Array.isArray(b.pythonPassed)) {
      const seen = new Set();
      out.pythonPassed = [...(a.pythonPassed || []), ...(b.pythonPassed || [])].filter(item => {
        const key = JSON.stringify(item);
        return seen.has(key) ? false : (seen.add(key), true);
      });
    }
    const cert = [a.certificate, b.certificate].filter(item => item && item.id)
      .sort((p, q) => stamp(p.date) - stamp(q.date))[0];
    if (cert) out.certificate = cert;
    out.updated = new Date(Math.max(stamp(a.updated), stamp(b.updated)) || Date.now()).toISOString();
    return out;
  }

  function storeMergedLocal(account, snapshot) {
    if (!snapshot || !snapshot.json) return false;
    let remote;
    try { remote = JSON.parse(snapshot.json); } catch { return false; }
    const key = dataKey(account);
    const local = getJson(localStorage, key, null);
    const merged = local ? mergeProgress(local, remote) : normalizedData(remote);
    try { localStorage.setItem(key, JSON.stringify(merged)); } catch { return false; }
    return true;
  }

  function mergeIntoMemory(snapshot) {
    if (!user || !progressData || !snapshot || !snapshot.json) return;
    let remote;
    try { remote = JSON.parse(snapshot.json); } catch { return; }
    progressData = mergeProgress(progressData, remote);
    try { localStorage.setItem(dataKey(user), JSON.stringify(progressData)); } catch { /* Эстутумда калат. */ }
    try { updateSummary(); } catch { /* Кийинки экранда жаңырат. */ }
    try { if (['home', 'modules', 'stats', 'path', 'certificate'].includes(screen)) go(screen); } catch { /* Окуу экраны өзгөрбөйт. */ }
  }

  // ---------- Аккаунтту серверге жазуу ----------
  const inflight = new Map();
  function ensureCredential(account, attempt = 0) {
    if (!account?.email || !account.salt || !account.hash) return Promise.resolve('skip');
    const email = account.email;
    if (inflight.has(email)) return inflight.get(email);
    const task = (async () => {
      const record = records()[email] || {};
      if (record.ok && record.hash === account.hash) return 'same';
      if (record.conflictHash === account.hash && Date.now() - (record.conflictAt || 0) < 6 * 3600000) return 'conflict';
      let response;
      try {
        response = await call({action: 'setcred', email, salt: account.salt, hash: account.hash,
          registration: account.registration || '', prev: record.hash || ''});
      } catch {
        return 'offline';
      }
      if (response.result === 'set' || response.result === 'same') {
        setRecord(email, {ok: true, hash: account.hash, stamp: record.stamp || ''});
        void pushSnapshot(email);
      } else if (response.result === 'conflict') {
        setRecord(email, {...record, conflictHash: account.hash, conflictAt: Date.now()});
      } else if (response.result === 'nopart' && attempt < 3) {
        setTimeout(() => {
          const fresh = users()[email];
          if (fresh) void ensureCredential(fresh, attempt + 1);
        }, [5000, 15000, 40000][attempt]);
      }
      return response.result;
    })().finally(() => inflight.delete(email));
    inflight.set(email, task);
    return task;
  }

  // ---------- Прогресс көчүрмөсү ----------
  let pushTimer = 0;
  let pushing = false;
  function schedulePush() {
    if (!user || serverMode) return;
    clearTimeout(pushTimer);
    const email = user.email;
    pushTimer = setTimeout(() => { void pushSnapshot(email); }, 2500);
  }

  async function pushSnapshot(email, retry = 0) {
    if (!user || user.email !== email || !progressData || pushing) return;
    const account = users()[email];
    const record = records()[email];
    if (!account || !record || !record.ok || record.hash !== account.hash) return;
    let json = JSON.stringify(progressData);
    if (json.length > 400000) {
      const trimmed = {...progressData, portfolio: (progressData.portfolio || []).slice(0, 40)};
      json = JSON.stringify(trimmed);
      if (json.length > 400000) return;
    }
    pushing = true;
    let response;
    try {
      response = await call({action: 'putsnap', email, hash: account.hash, base: record.stamp || '', snapshot: json}, 25000);
    } catch {
      return;
    } finally {
      pushing = false;
    }
    if (response.result === 'saved') {
      setRecord(email, {...records()[email], stamp: response.stamp});
    } else if (response.result === 'stale' && response.snapshot && retry < 2) {
      setRecord(email, {...records()[email], stamp: response.snapshot.stamp});
      mergeIntoMemory(response.snapshot);
      await pushSnapshot(email, retry + 1);
    } else if (response.result === 'bad') {
      setRecord(email, {ok: false, hash: ''});
    }
  }

  let lastRefresh = 0;
  async function refreshFromServer() {
    if (!user || Date.now() - lastRefresh < 60000) return;
    const account = users()[user.email];
    const record = records()[user.email];
    if (!account || !record || !record.ok || record.hash !== account.hash) return;
    lastRefresh = Date.now();
    let response;
    try { response = await call({action: 'login', email: account.email, hash: account.hash}); } catch { return; }
    if (response.result !== 'ok' || !response.snapshot || response.snapshot.stamp === record.stamp) return;
    setRecord(account.email, {...record, stamp: response.snapshot.stamp});
    mergeIntoMemory(response.snapshot);
    await pushSnapshot(account.email);
  }

  // ---------- Жаңы түзмөктө кирүү ----------
  async function remoteLogin(email, hash) {
    return call({action: 'login', email, hash});
  }

  async function remoteLoginByIdentifier(identifier, password) {
    const found = await call({action: 'salt', identifier});
    if (!found.found) return {result: 'none'};
    const hash = await passwordHash(password, found.salt);
    const response = await remoteLogin(found.email, hash);
    return {...response, hash};
  }

  function adoptRemoteAccount(response) {
    const profile = response.profile;
    const hash = response.hash;
    const email = normalizeEmail(profile.email);
    return withBrowserAccounts(async () => {
      const accounts = users();
      const previous = accounts[email];
      const account = {...(previous || {}), email, name: profile.name || previous?.name || email,
        school: profile.school || previous?.school || '', salt: profile.salt, hash,
        created: previous?.created || new Date().toISOString()};
      if (profile.registration) account.registration = profile.registration;
      else delete account.registration;
      if (previous && previous.hash !== hash) account.sessionEpoch = randomSalt();
      accounts[email] = account;
      saveUsers(accounts);
      storeMergedLocal(account, response.snapshot);
      setRecord(email, {ok: true, hash, stamp: response.snapshot?.stamp || ''});
      return account;
    });
  }

  function authMessage(text) {
    const error = $('loginError');
    if (error) error.textContent = text;
  }

  let busy = false;
  async function loginFlow(event) {
    event.preventDefault();
    if (authPending || busy) return;
    const form = event.currentTarget;
    const synthetic = {preventDefault() {}, currentTarget: form};
    const identifier = $('loginEmail').value.trim();
    const password = $('loginPass').value;
    if (!identifier || !password) return baseSubmitAuth(synthetic, false);
    const button = form.querySelector('[type=submit]');
    busy = true;
    if (button) button.disabled = true;
    let proceed = true;
    try {
      if (await supported()) {
        const local = findLocalAccount(users(), identifier);
        const localOk = !!local && await passwordHash(password, local.salt) === local.hash;
        if (localOk) {
          // Бул түзмөктө аккаунт бар: сервердеги прогресс менен бириктирип, аккаунтту серверге жазабыз.
          const response = await remoteLogin(local.email, local.hash).catch(() => null);
          if (response && response.result === 'ok') {
            storeMergedLocal(local, response.snapshot);
            setRecord(local.email, {ok: true, hash: local.hash, stamp: response.snapshot?.stamp || ''});
          }
          void ensureCredential(local);
        } else {
          const response = await remoteLoginByIdentifier(identifier, password).catch(() => null);
          if (response && response.result === 'ok') {
            await adoptRemoteAccount(response);
          } else if (response && response.result === 'locked') {
            authMessage(ru() ? 'Слишком много неверных попыток. Попробуйте через 15 минут.'
              : 'Өтө көп жолу ката кирдиңиз. 15 мүнөттөн кийин кайра аракет кылыңыз.');
            proceed = false;
          } else if (!response && !local) {
            showAccessNotice('accessUnconfirmed');
            proceed = false;
          }
        }
      }
    } catch {
      /* Сервер жооп бербесе, мурдагыдай жергиликтүү текшерүү иштейт. */
    } finally {
      busy = false;
      if (button) button.disabled = false;
    }
    if (proceed) return baseSubmitAuth(synthetic, false);
  }

  async function registerFlow(event) {
    event.preventDefault();
    if (authPending || busy) return;
    const form = event.currentTarget;
    const synthetic = {preventDefault() {}, currentTarget: form};
    const email = normalizeEmail($('regEmail').value);
    if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/u.test(email) && !users()[email]) {
      busy = true;
      const button = form.querySelector('[type=submit]');
      if (button) button.disabled = true;
      let exists = false;
      try {
        if (await supported()) exists = !!(await call({action: 'salt', identifier: email})).found;
      } catch { /* Сервер жооп бербесе, каттоо мурдагыдай уланат. */ }
      finally {
        busy = false;
        if (button) button.disabled = false;
      }
      if (exists) {
        $('regError').textContent = uiText('accountExists');
        return;
      }
    }
    await baseSubmitAuth(synthetic, true);
    const account = users()[email];
    if (account) void ensureCredential(account);
  }

  submitAuth = function (event, registering) {
    return registering ? registerFlow(event) : loginFlow(event);
  };

  openApp = function () {
    const result = baseOpenApp.apply(this, arguments);
    try {
      if (user) {
        const account = users()[user.email] || user;
        void ensureCredential(account).then(() => refreshFromServer());
      }
    } catch { /* Кирүүгө тоскоол болбойт. */ }
    return result;
  };

  if (baseSaveData) {
    saveData = function () {
      const result = baseSaveData.apply(this, arguments);
      schedulePush();
      return result;
    };
  }

  document.addEventListener('visibilitychange', () => {
    if (!user) return;
    if (document.visibilityState === 'hidden') {
      clearTimeout(pushTimer);
      void pushSnapshot(user.email);
    } else {
      void refreshFromServer();
    }
  });
  window.addEventListener('pagehide', () => { if (user) void pushSnapshot(user.email); });

  // Сессия калыбына келгенде (openApp баштапкы жүктөөдө чакырылса) жана биринчи жүктөөдө.
  void supported();
  setTimeout(() => {
    if (user) void ensureCredential(users()[user.email] || user).then(() => refreshFromServer());
  }, 2500);

  async function pinDigestHex(text) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map(n => n.toString(16).padStart(2, '0')).join('');
  }
  async function pinAlias(pin) {
    return 'p' + (await pinDigestHex('chyi-pin:' + pin)).slice(0, 24) + '@pin.chyi-institut.kg';
  }

  const linkingPins = new Set();
  async function linkPin(account) {
    try {
      if (!account || !account.email) return;
      const stored = users()[account.email] || account;
      const pin = String(stored.pin || account.pin || '');
      if (!window.CHYI_AIS_PIN || !window.CHYI_AIS_PIN.isStrictPin(pin)) return;
      if (!(await supported()) || !pinSupported) return;
      const record = records()[stored.email];
      if (!record || !record.ok || record.hash !== stored.hash) return;
      if (record.linkedPin === pin) return;
      if (linkingPins.has(stored.email)) return;
      linkingPins.add(stored.email);
      try {
        const response = await call({action:'linkpin', email:stored.email, hash:stored.hash, pin});
        if (response.result === 'ok') setRecord(stored.email, {...records()[stored.email], linkedPin:pin});
      } finally { linkingPins.delete(stored.email); }
    } catch { /* Кадимки синхрондоо уланат. */ }
  }

  async function loginWithPinRemote(pin, extraEmail) {
    if (!(await supported())) return {result:'none'};
    try {
      const alias = await pinAlias(pin);
      let response = await remoteLoginByIdentifier(alias, pin);
      let exists = response.result !== 'none';
      if (response.result === 'ok') {
        const account = await adoptRemoteAccount(response);
        account.pin = pin;
        account.aisLinked = true;
        const all = users(); all[account.email] = account; saveUsers(all);
        return {result:'ok', account};
      }
      if (response.result === 'locked') return response;
      if (pinSupported) {
        const linked = await call({action:'pinlogin', pin});
        if (linked.result === 'ok') {
          const previous = users()[linked.profile.email];
          const account = previous || await adoptRemoteAccount(linked);
          account.pin = pin;
          account.aisLinked = true;
          const all = users(); all[account.email] = account; saveUsers(all);
          return {result:'ok', account};
        }
        if (linked.result === 'locked') return linked;
      }
      if (extraEmail && extraEmail.includes('@') && extraEmail !== alias) {
        response = await remoteLoginByIdentifier(extraEmail, pin);
        exists = exists || response.result !== 'none';
        if (response.result === 'ok') {
          const account = await adoptRemoteAccount(response);
          account.pin = pin;
          account.aisLinked = true;
          const all = users(); all[account.email] = account; saveUsers(all);
          return {result:'ok', account};
        }
        if (response.result === 'locked') return response;
      }
      return {result: exists ? 'bad' : 'none'};
    } catch {
      return {result:'offline'};
    }
  }

  // ---------- Сыр сөздү калыбына келтирүү (50-account-recovery.js чакырат) ----------
  window.crossDevice = {
    pinAlias,
    loginWithPinRemote,
    linkPin,
    /** Бул түзмөктө аккаунт жок, бирок админ «Уруксат» койгон: жаңы сыр сөздү серверге жазып, жергиликтүү аккаунт түзөт. */
    async resetWithoutLocal(emailValue, password) {
      const email = normalizeEmail(emailValue);
      if (!(await supported())) return null;
      const salt = randomSalt();
      const hash = await passwordHash(password, salt);
      let response;
      try { response = await call({action: 'resetcred', email, salt, hash}); }
      catch { return {status: 'offline'}; }
      if (response.result !== 'ok') return {status: response.result};
      await adoptRemoteAccount({profile: response.profile, hash, snapshot: null});
      return {status: 'ok', email};
    },
    /** Аккаунт бул түзмөктө бар: админдин уруксаты менен жаңы сыр сөздү серверге да жазат. */
    async afterLocalReset(email, salt, hash, registration) {
      try {
        const response = await call({action: 'resetcred', email, salt, hash, registration: registration || ''});
        if (response.result === 'ok') setRecord(email, {ok: true, hash, stamp: records()[email]?.stamp || ''});
      } catch { /* Кийинки кирүүдө setcred кайра аракет кылат. */ }
    },
  };
})();
