/* АИС «Мугалим» 14 орундуу ПИН (ИЖН) аркылуу кирүү жана cabinet.html менен бирдиктүү профиль */
(function (global) {
  'use strict';

  var PROFILE_KEY = 'chyi_teacher_profile_v1';
  var PROGRESS_KEY = 'chyi_course_progress_v1';
  var CABINET_URL = 'https://chyi-institut.github.io/cabinet.html';

  var COURSE_ID_MAP = {
    'kyrgyz-tili-mugalimderi.html': 'kyrgyz',
    'angliis-tili-mugalimderi.html': 'english',
    'orus-tili-mugalimderi.html': 'russian',
    'taryh-mugalimderi.html': 'taryh',
    'adam-jana-koom-mugalimderi.html': 'koom',
    'dinderdin-onuguu-taryhy-mugalimderi.html': 'religion',
    'matematika-mugalimderi.html': 'matematika',
    'informatika-mugalimderi.html': 'informatika',
    'fizika-mugalimderi.html': 'fizika',
    'himiya-mugalimderi.html': 'chemistry',
    'biologiya-mugalimderi.html': 'biology',
    'geografiya-mugalimderi.html': 'geography',
    'dene-tarbiya-mugalimderi.html': 'denetarbiya',
    'surot-iskusstvo-tehnologiya-mugalimderi.html': 'surot',
    'muzyka-mugalimderi.html': 'muzyka',
    'bashtalgych-klass-mugalimderi.html': 'bashtalgyych',
  };

  var COPY = {
    ky: {
      aisBannerTitle: 'АИС «Мугалим» бирдиктүү профили табылды',
      aisQuickBtn: 'АИС «Мугалим» профили менен кирүү →',
      pinLabel: 'ПИН / ИЖН (АИС «Мугалим», 14 цифра)',
      pinHint: 'Расмий mugalim.edu.gov.kg сыр сөзү суралбайт.',
      loginIdentifier: 'ПИН (14 цифра), аты-жөнү же Email',
      loginPlaceholder: '20101199000123 же mugalim@mektep.kg',
      loginPassHint: 'Эгер ПИН cabinet.html аркылуу же башка курстан сакталган болсо, сыр сөздү бош калтырса болот.',
      emailOptional: 'Электрондук почта (Email, милдеттүү эмес)',
      pinInvalid: 'ПИН (ИЖН) так 14 цифрадан турушу керек.',
      pinOrEmailNeeded: '14 орундуу ПИН номерин же электрондук почтаңызды киргизиңиз.',
      emailInvalid: 'Электрондук почтанын форматын текшериңиз.',
      pinChecking: 'ПИН тизмеси текшерилүүдө...',
      pinNotAllowed: 'Бул ПИН уруксат берилген АИС «Мугалим» тизмесинде жок.',
      pinCheckError: 'ПИН текшерүү серверине кошулуу мүмкүн болгон жок.',
      pinRegisterHint: 'Бул ПИН азырынча каттала элек. Төмөндөгү форманы бир жолу толтуруп сактаңыз — ал бардык курстарда сакталат.',
      cabinetSyncLink: 'Менин курстарым (АИС профиль) →',
      profileSyncHint: 'Бул ПИН жана профиль бардык 20 курста жана cabinet.html барагында бирдиктүү колдонулат.',
    },
    ru: {
      aisBannerTitle: 'Найден единый профиль АИС «Мугалим»',
      aisQuickBtn: 'Войти через профиль АИС «Мугалим» →',
      pinLabel: 'ПИН / ИНН (АИС «Мугалим», 14 цифр)',
      pinHint: 'Официальный пароль от mugalim.edu.gov.kg не запрашивается.',
      loginIdentifier: 'ПИН (14 цифр), ФИО или Email',
      loginPlaceholder: '20101199000123 или mugalim@mektep.kg',
      loginPassHint: 'Если ПИН сохранён через cabinet.html или другой курс, поле пароля можно оставить пустым.',
      emailOptional: 'Электронная почта (Email, необязательно)',
      pinInvalid: 'ПИН (ИНН) должен состоять ровно из 14 цифр.',
      pinOrEmailNeeded: 'Укажите 14-значный ПИН или электронную почту.',
      emailInvalid: 'Проверьте формат электронной почты.',
      pinChecking: 'Проверка ПИН по списку...',
      pinNotAllowed: 'Этот ПИН не найден в разрешённом списке АИС «Мугалим».',
      pinCheckError: 'Не удалось связаться с сервером проверки ПИН.',
      pinRegisterHint: 'Этот ПИН ещё не зарегистрирован. Заполните форму один раз — профиль сохранится для всех курсов.',
      cabinetSyncLink: 'Мои курсы (профиль АИС) →',
      profileSyncHint: 'Этот ПИН и профиль синхронизируются со всеми 20 курсами и страницей cabinet.html.',
    },
  };

  function normalizePin(value) {
    return String(value || '').replace(/[\s-]+/g, '').trim();
  }

  function isValidPin(value) {
    return /^\d{14}$/.test(normalizePin(value));
  }

  function maskPin(value) {
    var clean = normalizePin(value);
    if (!/^\d{14}$/.test(clean)) return '';
    return clean.slice(0, 4) + '••••••' + clean.slice(10);
  }

  function encodeHashObj(obj) {
    var bytes = new TextEncoder().encode(JSON.stringify(obj));
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeHashObj(str) {
    try {
      var norm = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
      var padded = norm + '='.repeat((4 - (norm.length % 4)) % 4);
      var bin = atob(padded);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch (e) {
      return null;
    }
  }

  var utilsApi = {
    COURSE_ID_MAP: COURSE_ID_MAP,
    normalizePin: normalizePin,
    isValidPin: isValidPin,
    maskPin: maskPin,
    encodeHashObj: encodeHashObj,
    decodeHashObj: decodeHashObj,
  };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = utilsApi;
  }
  global.CHYI_AIS_PIN = utilsApi;

  if (typeof document === 'undefined') return;

  function boot() {
    if (typeof $ !== 'function' || typeof users !== 'function' || typeof saveUsers !== 'function') return;

    var getCurrentUser = function () {
      try { if (typeof user !== 'undefined') return user; } catch (e) {}
      return global.user || null;
    };
    var getCurrentProgress = function () {
      try { if (typeof progressData !== 'undefined') return progressData; } catch (e) {}
      return global.progressData || null;
    };
    var lang = function () {
      return (document.documentElement.lang === 'ru' || global.historyLanguage === 'ru') ? 'ru' : 'ky';
    };
    var txt = function (key) {
      return (COPY[lang()] && COPY[lang()][key]) || COPY.ky[key] || '';
    };
    var currentFile = String((global.location && global.location.pathname) || '').split('/').pop();
    var currentCourseId = COURSE_ID_MAP[currentFile] || '';

    function readJsonKey(key, fallback) {
      try {
        var raw = localStorage.getItem(key);
        if (!raw) return fallback;
        var parsed = JSON.parse(raw);
        return (parsed && typeof parsed === 'object') ? parsed : fallback;
      } catch (e) {
        return fallback;
      }
    }

    function readPortalProfile() {
      var raw = readJsonKey(PROFILE_KEY, {});
      return {
        name: typeof raw.name === 'string' ? raw.name.trim() : '',
        pin: typeof raw.pin === 'string' ? normalizePin(raw.pin) : '',
        district: typeof raw.district === 'string' ? raw.district : '',
        school: typeof raw.school === 'string' ? raw.school.trim() : '',
        subject: typeof raw.subject === 'string' ? raw.subject : '',
        email: typeof raw.email === 'string' ? raw.email.trim() : '',
      };
    }

    function writePortalProfile(incoming) {
      var prev = readPortalProfile();
      var nextPin = normalizePin(incoming.pin) || prev.pin;
      var inEmail = String(incoming.email || '').trim();
      var cleanEmail = (inEmail && inEmail.indexOf('@') >= 0) ? inEmail : prev.email;
      localStorage.setItem(PROFILE_KEY, JSON.stringify({
        name: String(incoming.name || prev.name || '').trim(),
        pin: nextPin,
        district: String(incoming.district || prev.district || ''),
        school: String(incoming.school || prev.school || '').trim(),
        subject: String(prev.subject || incoming.subject || currentCourseId || ''),
        email: cleanEmail,
      }));
    }

    function consumeIncomingAisHash() {
      var rawHash = String((global.location && global.location.hash) || '').replace(/^#/, '');
      if (!rawHash || rawHash.indexOf('ais=') === -1) return;
      var params = new URLSearchParams(rawHash);
      var aisToken = params.get('ais');
      if (!aisToken) return;
      var data = decodeHashObj(aisToken);
      if (!data || typeof data !== 'object') return;
      var schoolParts = [];
      var sVal = String(data.s || '').trim();
      var dnVal = String(data.dn || '').trim();
      if (dnVal && sVal && sVal.toLowerCase().indexOf(dnVal.toLowerCase()) === -1) {
        schoolParts.push(dnVal, sVal);
      } else {
        if (sVal) schoolParts.push(sVal);
        else if (dnVal) schoolParts.push(dnVal);
      }
      writePortalProfile({
        name: String(data.n || '').trim(),
        pin: normalizePin(data.p || ''),
        district: String(data.d || '').trim(),
        school: schoolParts.join(', '),
        subject: String(data.j || '').trim(),
        email: String(data.e || '').trim(),
      });
      try {
        var cleanUrl = ((global.location.pathname || '') + (global.location.search || '')) || currentFile;
        global.history.replaceState(null, '', cleanUrl);
      } catch (e) {}
    }

    function buildCabinetSyncHref() {
      var l = lang();
      var base = CABINET_URL + (l === 'ru' ? '?lang=ru' : '');
      var prof = readPortalProfile();
      var params = new URLSearchParams();
      if (prof.name || isValidPin(prof.pin) || prof.email) {
        params.set('ais', encodeHashObj({
          n: prof.name,
          p: prof.pin,
          d: prof.district,
          s: prof.school,
          j: prof.subject || currentCourseId,
          e: prof.email,
        }));
      }
      if (currentCourseId) {
        var allProg = readJsonKey(PROGRESS_KEY, {});
        var rec = allProg[currentCourseId];
        if (rec && rec.status) {
          params.set('prog', encodeHashObj({
            id: currentCourseId,
            status: rec.status,
            date: rec.date || '',
            certificateId: rec.certificateId || '',
          }));
        }
      }
      var qs = params.toString();
      return qs ? (base + '#' + qs) : base;
    }

    function findAccountByIdentifier(accounts, rawId) {
      var trimmed = String(rawId || '').trim();
      if (!trimmed) return null;
      var pin = isValidPin(trimmed) ? normalizePin(trimmed) : '';
      var lower = trimmed.toLowerCase();
      if (pin && Object.prototype.hasOwnProperty.call(accounts, pin)) return accounts[pin];
      if (Object.prototype.hasOwnProperty.call(accounts, lower)) return accounts[lower];
      var vals = Object.values(accounts);
      for (var i = 0; i < vals.length; i++) {
        var rec = vals[i];
        if (!rec) continue;
        if (pin && normalizePin(rec.pin) === pin) return rec;
        if (rec.email && String(rec.email).trim().toLowerCase() === lower) return rec;
      }
      if (typeof findLocalAccount === 'function') return findLocalAccount(accounts, trimmed);
      return null;
    }

    function verifyPinRemote(pin) {
      var clean = normalizePin(pin);
      var endpointBase = global.CHYI_PIN_CHECK_URL || global.AIS_MUGALIM_VERIFY_URL;
      if (!clean || !endpointBase || typeof global.fetch !== 'function') {
        return Promise.resolve({ configured: false, allowed: true });
      }
      var url = new URL(endpointBase, global.location.href);
      url.searchParams.set('pin', clean);
      return global.fetch(url.href, { headers: { Accept: 'application/json' } })
        .then(function (resp) {
          if (!resp.ok) throw new Error('pin-http');
          return resp.json();
        })
        .then(function (body) {
          return {
            configured: true,
            allowed: !!(body && body.allowed !== false && body.found !== false),
            profile: body && typeof body === 'object' ? (body.teacher || body.profile || body) : null,
          };
        });
    }

    function syncProgressToPortal() {
      var curProg = getCurrentProgress();
      var curMods = null;
      try { if (typeof modules !== 'undefined') curMods = modules; } catch (e) {}
      if (!curMods) curMods = global.modules;
      if (!currentCourseId || !curProg || typeof completeCount !== 'function' || !curMods) return;
      var done = completeCount();
      var total = curMods.length;
      var hasCert = Boolean(curProg.certificate && curProg.certificate.id);
      var started = done > 0 || hasCert ||
        Object.keys(curProg.modules || {}).length > 0 ||
        (curProg.history || []).length > 0 ||
        (curProg.portfolio || []).length > 0;
      if (!started) return;
      var all = readJsonKey(PROGRESS_KEY, {});
      var cur = all[currentCourseId] || {};
      if (done >= total || hasCert) {
        var isoDate = ((curProg.certificate && curProg.certificate.date) || new Date().toISOString()).slice(0, 10);
        all[currentCourseId] = Object.assign({}, cur, {
          status: 'completed',
          date: isoDate,
          certificateId: (curProg.certificate && curProg.certificate.id) || cur.certificateId || '',
        });
      } else if (cur.status !== 'completed') {
        all[currentCourseId] = Object.assign({}, cur, { status: 'in_progress' });
      }
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(all));
      refreshCabinetLinks();
    }

    function injectStyles() {
      if ($('aisPinBridgeCss') || !document.head) return;
      var st = document.createElement('style');
      st.id = 'aisPinBridgeCss';
      st.textContent =
        '.ais-quick-box{margin-bottom:14px;padding:13px 15px;border-radius:12px;background:var(--surface-2,var(--tint,#edf6fc));border:1.5px solid var(--accent,#175e96);display:grid;gap:6px}' +
        '.ais-quick-kicker{font-size:11.5px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:var(--accent,#175e96)}' +
        '.ais-quick-meta{font-size:13.5px;color:var(--muted,#49637c);line-height:1.4}' +
        '.ais-pin-hint{display:block;margin-top:4px;font-size:12px;color:var(--muted,#49637c);line-height:1.35}';
      document.head.appendChild(st);
    }

    function ensureLabelPrefix(inputEl, attrKey) {
      if (!inputEl || !inputEl.parentElement) return null;
      var label = inputEl.parentElement;
      if (label.tagName !== 'LABEL') return null;
      var span = label.querySelector('[data-ais-t="' + attrKey + '"]');
      if (span) return span;
      span = document.createElement('span');
      span.setAttribute('data-user-content', '');
      span.setAttribute('data-ais-t', attrKey);
      var first = label.firstChild;
      if (first && first.nodeType === 3) {
        span.textContent = txt(attrKey);
        label.replaceChild(span, first);
      } else {
        span.textContent = txt(attrKey);
        label.insertBefore(span, inputEl);
      }
      return span;
    }

    function ensureUiStructure() {
      var authCard = document.querySelector('#authGate .auth-card');
      if (authCard && !$('aisQuickBox')) {
        var box = document.createElement('div');
        box.id = 'aisQuickBox';
        box.className = 'ais-quick-box';
        box.setAttribute('data-user-content', '');
        box.hidden = true;
        box.innerHTML =
          '<div class="ais-quick-kicker" id="aisQuickKicker"></div>' +
          '<strong id="aisQuickName"></strong>' +
          '<div class="ais-quick-meta" id="aisQuickMeta"></div>' +
          '<button type="button" class="btn btn-block" id="aisQuickLoginBtn"></button>';
        var tabs = authCard.querySelector('.auth-tabs');
        authCard.insertBefore(box, tabs || authCard.firstChild);
      }

      var loginEmail = $('loginEmail');
      if (loginEmail) ensureLabelPrefix(loginEmail, 'loginIdentifier');

      var loginPass = $('loginPass');
      if (loginPass) {
        loginPass.removeAttribute('required');
        var passWrap = loginPass.closest('.field');
        if (passWrap && !passWrap.querySelector('#aisLoginPassHint')) {
          var hint = document.createElement('small');
          hint.id = 'aisLoginPassHint';
          hint.className = 'ais-pin-hint';
          hint.setAttribute('data-user-content', '');
          passWrap.appendChild(hint);
        }
      }

      var regEmail = $('regEmail');
      var regForm = $('registerForm');
      if (regEmail && regForm) {
        regEmail.removeAttribute('required');
        regEmail.setAttribute('type', 'text');
        ensureLabelPrefix(regEmail, 'emailOptional');
        if (!$('regPinField')) {
          var emailField = regEmail.closest('.field');
          var pinField = document.createElement('label');
          pinField.className = 'field';
          pinField.id = 'regPinField';
          pinField.setAttribute('data-user-content', '');
          pinField.innerHTML =
            '<span data-ais-t="pinLabel"></span>' +
            '<input id="regPin" type="text" inputmode="numeric" maxlength="19" autocomplete="off" placeholder="20101199000123">' +
            '<small class="ais-pin-hint" data-ais-t="pinHint"></small>';
          if (emailField && emailField.parentNode === regForm) regForm.insertBefore(pinField, emailField);
          else regForm.insertBefore(pinField, regForm.firstChild);
        }
      }

      var profileForm = $('profileForm');
      var profileEmail = $('profileEmail');
      if (profileForm && profileEmail && !$('profilePinField')) {
        var profEmailField = profileEmail.closest('.field');
        var profPinField = document.createElement('label');
        profPinField.className = 'field';
        profPinField.id = 'profilePinField';
        profPinField.setAttribute('data-user-content', '');
        profPinField.innerHTML =
          '<span data-ais-t="pinLabel"></span>' +
          '<input id="profilePin" type="text" inputmode="numeric" maxlength="19" autocomplete="off" placeholder="20101199000123">' +
          '<small class="ais-pin-hint" data-ais-t="profileSyncHint"></small>';
        if (profEmailField && profEmailField.parentNode === profileForm) {
          profileForm.insertBefore(profPinField, profEmailField);
        }
        var cabLink = document.createElement('a');
        cabLink.id = 'aisCabinetProfileLink';
        cabLink.className = 'btn secondary smallbtn';
        cabLink.setAttribute('data-user-content', '');
        cabLink.style.alignSelf = 'flex-start';
        var btnGroup = profileForm.querySelector('.btn-group');
        if (btnGroup) btnGroup.appendChild(cabLink);
        else profileForm.appendChild(cabLink);
      }

      var homeBar = document.querySelector('#authGate .course-home-bar');
      if (homeBar && !$('aisHomeCabinetLink')) {
        var link = document.createElement('a');
        link.id = 'aisHomeCabinetLink';
        link.className = 'course-home-link';
        link.setAttribute('data-user-content', '');
        link.style.marginLeft = '16px';
        homeBar.appendChild(link);
      }

      var certWrap = $('certificateWrap');
      if (certWrap && !$('aisCertCabinetLink')) {
        var cLink = document.createElement('a');
        cLink.id = 'aisCertCabinetLink';
        cLink.className = 'btn secondary smallbtn no-print';
        cLink.setAttribute('data-user-content', '');
        cLink.style.marginLeft = '8px';
        var printBtn = $('certificatePrint');
        if (printBtn && printBtn.parentNode) printBtn.parentNode.insertBefore(cLink, printBtn.nextSibling);
      }
    }

    function refreshCabinetLinks() {
      var href = buildCabinetSyncHref();
      var label = txt('cabinetSyncLink');
      ['aisCabinetProfileLink', 'aisHomeCabinetLink', 'aisCertCabinetLink'].forEach(function (id) {
        var el = $(id);
        if (!el) return;
        el.href = href;
        el.textContent = label;
      });
    }

    function renderTextsAndQuickBox() {
      document.querySelectorAll('[data-ais-t]').forEach(function (el) {
        el.textContent = txt(el.getAttribute('data-ais-t'));
      });
      var loginEmail = $('loginEmail');
      if (loginEmail) loginEmail.placeholder = txt('loginPlaceholder');
      var passHint = $('aisLoginPassHint');
      if (passHint) passHint.textContent = txt('loginPassHint');

      var prof = readPortalProfile();
      var box = $('aisQuickBox');
      if (box) {
        var hasPin = isValidPin(prof.pin);
        if (prof.name && (hasPin || prof.email)) {
          box.hidden = false;
          $('aisQuickKicker').textContent = txt('aisBannerTitle');
          $('aisQuickName').textContent = prof.name;
          $('aisQuickMeta').textContent = [hasPin ? ('ПИН: ' + maskPin(prof.pin)) : '', prof.school].filter(Boolean).join(' · ');
          $('aisQuickLoginBtn').textContent = txt('aisQuickBtn');
        } else {
          box.hidden = true;
        }
      }

      if ($('regName') && !$('regName').value && prof.name) $('regName').value = prof.name;
      if ($('regPin') && !$('regPin').value && prof.pin) $('regPin').value = prof.pin;
      if ($('regSchool') && !$('regSchool').value && prof.school) $('regSchool').value = prof.school;
      if ($('regEmail') && !$('regEmail').value && prof.email) $('regEmail').value = prof.email;
      if ($('loginEmail') && !$('loginEmail').value && (prof.pin || prof.email)) {
        $('loginEmail').value = prof.pin || prof.email;
      }
      refreshCabinetLinks();
    }

    async function completeCourseSignIn(account, errEl) {
      if (typeof decideCourseAccess === 'function') {
        var access = await decideCourseAccess(account);
        var block = typeof courseAccessBlock === 'function' ? courseAccessBlock(access) : '';
        if (block) {
          if (access === 'unknown' && typeof queueUnknownRegistration === 'function') queueUnknownRegistration(account);
          if (access === 'removed') {
            try { sessionStorage.removeItem(KEYS.session); } catch (e) {}
          }
          if (typeof showAccessNotice === 'function') showAccessNotice(block);
          else if (errEl) errEl.textContent = block;
          return false;
        }
      }
      openApp(account);
      try { if (global.historyActivity && global.historyActivity.session) global.historyActivity.session('login'); } catch (e) {}
      return true;
    }

    async function signInWithPortalProfile(prof, errEl) {
      var cleanPin = normalizePin(prof.pin);
      if (cleanPin) {
        if (errEl) errEl.textContent = txt('pinChecking');
        try {
          var check = await verifyPinRemote(cleanPin);
          if (!check.allowed) {
            if (errEl) errEl.textContent = txt('pinNotAllowed');
            return false;
          }
          if (check.profile) {
            if (!prof.name && check.profile.name) prof.name = String(check.profile.name);
            if (!prof.school && check.profile.school) prof.school = String(check.profile.school);
          }
        } catch (e) {
          if (errEl) errEl.textContent = txt('pinCheckError');
          return false;
        }
      }
      var accounts = users();
      var key = (prof.email && prof.email.indexOf('@') >= 0) ? prof.email.toLowerCase() : cleanPin;
      var account = findAccountByIdentifier(accounts, cleanPin || prof.email);
      if (!account) {
        var salt = typeof randomSalt === 'function' ? randomSalt() : String(Date.now());
        var hash = typeof passwordHash === 'function' ? await passwordHash(salt + '|' + key, salt) : '';
        account = {
          email: key,
          pin: cleanPin,
          name: prof.name,
          school: prof.school || 'Чүй облусу',
          salt: salt,
          hash: hash,
          aisLinked: true,
          created: new Date().toISOString(),
        };
      } else {
        account = Object.assign({}, account, {
          name: prof.name || account.name,
          school: prof.school || account.school,
          pin: cleanPin || normalizePin(account.pin),
        });
      }
      accounts[account.email] = account;
      saveUsers(accounts);
      writePortalProfile(account);
      if (errEl) errEl.textContent = '';
      return completeCourseSignIn(account, errEl);
    }

    // Hook submitAuth cleanly (cooperates with 46-crossdevice.js if loaded earlier)
    var prevSubmitAuth = typeof global.submitAuth === 'function' ? global.submitAuth : (typeof submitAuth === 'function' ? submitAuth : null);
    if (prevSubmitAuth) {
      var wrappedSubmitAuth = async function (event, registering) {
        if (registering) {
          event.preventDefault();
          var regErr = $('regError');
          if (regErr) regErr.textContent = '';
          var rawPin = $('regPin') ? $('regPin').value.trim() : '';
          var cleanPin = normalizePin(rawPin);
          var rawEmail = $('regEmail') ? $('regEmail').value.trim() : '';
          if (rawPin && !isValidPin(cleanPin)) {
            if (regErr) regErr.textContent = txt('pinInvalid');
            if ($('regPin')) $('regPin').focus();
            return;
          }
          if (!isValidPin(cleanPin) && !rawEmail) {
            if (regErr) regErr.textContent = txt('pinOrEmailNeeded');
            if ($('regPin')) $('regPin').focus();
            return;
          }
          if (rawEmail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/u.test(rawEmail)) {
            if (regErr) regErr.textContent = txt('emailInvalid');
            if ($('regEmail')) $('regEmail').focus();
            return;
          }
          if (isValidPin(cleanPin)) {
            if (regErr) regErr.textContent = txt('pinChecking');
            try {
              var regCheck = await verifyPinRemote(cleanPin);
              if (!regCheck.allowed) {
                if (regErr) regErr.textContent = txt('pinNotAllowed');
                return;
              }
              if (regCheck.profile) {
                if ($('regName') && !$('regName').value.trim() && regCheck.profile.name) $('regName').value = String(regCheck.profile.name);
                if ($('regSchool') && !$('regSchool').value.trim() && regCheck.profile.school) $('regSchool').value = String(regCheck.profile.school);
              }
            } catch (e) {
              if (regErr) regErr.textContent = txt('pinCheckError');
              return;
            }
          }
          var regKey = rawEmail ? rawEmail.toLowerCase() : cleanPin;
          var origRegVal = rawEmail;
          var savedName = $('regName') ? $('regName').value.trim() : '';
          var savedSchool = $('regSchool') ? $('regSchool').value.trim() : '';
          if (regErr) regErr.textContent = '';
          if ($('regEmail')) $('regEmail').value = regKey;
          try {
            await prevSubmitAuth(event, true);
            var accs = users();
            if (accs[regKey]) {
              accs[regKey].pin = cleanPin;
              accs[regKey].aisLinked = Boolean(cleanPin);
              saveUsers(accs);
              var curU = getCurrentUser();
              if (curU && curU.email === regKey) curU.pin = cleanPin;
              writePortalProfile({ name: accs[regKey].name || savedName, pin: cleanPin, school: accs[regKey].school || savedSchool, email: origRegVal });
            }
          } finally {
            if (!getCurrentUser() && $('regEmail')) $('regEmail').value = origRegVal;
          }
          return;
        }

        // Login flow
        event.preventDefault();
        var logErr = $('loginError');
        if (logErr) logErr.textContent = '';
        var rawLogin = $('loginEmail') ? $('loginEmail').value.trim() : '';
        var pass = $('loginPass') ? $('loginPass').value : '';
        var pinId = isValidPin(rawLogin) ? normalizePin(rawLogin) : '';
        var prof = readPortalProfile();

        if (pinId) {
          try {
            var loginCheck = await verifyPinRemote(pinId);
            if (!loginCheck.allowed) {
              if (logErr) logErr.textContent = txt('pinNotAllowed');
              return;
            }
          } catch (e) {
            if (logErr) logErr.textContent = txt('pinCheckError');
            return;
          }
          var accounts = users();
          var found = findAccountByIdentifier(accounts, pinId);
          if (!found && prof.pin === pinId && prof.name) {
            await signInWithPortalProfile(prof, logErr);
            return;
          }
          if (!found) {
            if (typeof tab === 'function') tab('register');
            if ($('regPin')) $('regPin').value = pinId;
            if ($('regError')) $('regError').textContent = txt('pinRegisterHint');
            if ($('regName')) $('regName').focus();
            return;
          }
          if (!pass && found.aisLinked) {
            await completeCourseSignIn(found, logErr);
            return;
          }
          var origLoginVal = rawLogin;
          if ($('loginEmail')) $('loginEmail').value = found.email;
          try {
            await prevSubmitAuth(event, false);
          } finally {
            if (!getCurrentUser() && $('loginEmail')) $('loginEmail').value = origLoginVal;
          }
          return;
        }

        // Standard email/name login
        await prevSubmitAuth(event, false);
        var activeU = getCurrentUser();
        if (activeU) writePortalProfile(activeU);
      };

      try { submitAuth = wrappedSubmitAuth; } catch (e) {}
      global.submitAuth = wrappedSubmitAuth;
      if ($('registerForm')) $('registerForm').onsubmit = function (ev) { return wrappedSubmitAuth(ev, true); };
      if ($('loginForm')) $('loginForm').onsubmit = function (ev) { return wrappedSubmitAuth(ev, false); };
    }

    // Wrap renderUser so sidebar keeps masked PIN visible
    if (typeof renderUser === 'function') {
      var baseRenderUser = renderUser;
      var wrappedRenderUser = function () {
        baseRenderUser.apply(this, arguments);
        var curU = getCurrentUser();
        if (curU && isValidPin(curU.pin) && $('sideSchool')) {
          $('sideSchool').textContent = [curU.school, 'ПИН: ' + maskPin(curU.pin)].filter(Boolean).join(' · ');
        }
      };
      try { renderUser = wrappedRenderUser; } catch (e) {}
      global.renderUser = wrappedRenderUser;
    }

    // Hook openApp & saveData for portal sync + profile render
    if (typeof openApp === 'function') {
      var baseOpenApp = openApp;
      var wrappedOpenApp = function () {
        var r = baseOpenApp.apply(this, arguments);
        var curU = getCurrentUser();
        if (curU) {
          var prof = readPortalProfile();
          if (!curU.pin && prof.pin) curU.pin = prof.pin;
          if (typeof renderUser === 'function') renderUser();
          syncProgressToPortal();
          renderTextsAndQuickBox();
        }
        return r;
      };
      try { openApp = wrappedOpenApp; } catch (e) {}
      global.openApp = wrappedOpenApp;
    }

    if (typeof saveData === 'function') {
      var baseSaveData = saveData;
      var wrappedSaveData = function () {
        var r = baseSaveData.apply(this, arguments);
        syncProgressToPortal();
        return r;
      };
      try { saveData = wrappedSaveData; } catch (e) {}
      global.saveData = wrappedSaveData;
    }

    // Hook profile form & recovery PIN lookup
    var profileForm = $('profileForm');
    if (profileForm) {
      var baseProfileSubmit = profileForm.onsubmit;
      profileForm.onsubmit = async function (ev) {
        ev.preventDefault();
        var pinEl = $('profilePin');
        var rawPin = pinEl ? pinEl.value.trim() : '';
        var cleanPin = normalizePin(rawPin);
        var msgEl = $('profileMessage');
        if (rawPin && !isValidPin(cleanPin)) {
          if (msgEl) msgEl.textContent = txt('pinInvalid');
          if (pinEl) pinEl.focus();
          return;
        }
        if (cleanPin) {
          try {
            var pCheck = await verifyPinRemote(cleanPin);
            if (!pCheck.allowed) {
              if (msgEl) msgEl.textContent = txt('pinNotAllowed');
              if (pinEl) pinEl.focus();
              return;
            }
          } catch (e) {
            if (msgEl) msgEl.textContent = txt('pinCheckError');
            return;
          }
        }
        if (baseProfileSubmit) await baseProfileSubmit.call(profileForm, ev);
        var curU = getCurrentUser();
        if (curU && (!msgEl || msgEl.textContent !== 'Аты-жөнүңүздү жана мектепти толтуруңуз.')) {
          var accounts = users();
          if (accounts[curU.email]) {
            accounts[curU.email].pin = cleanPin;
            saveUsers(accounts);
          }
          curU.pin = cleanPin;
          writePortalProfile({
            name: curU.name,
            pin: cleanPin,
            school: curU.school,
            email: curU.email,
          });
          if (typeof renderUser === 'function') renderUser();
          if (pinEl) pinEl.value = cleanPin;
          refreshCabinetLinks();
        }
      };
    }

    // Allow 14-digit PIN inside #recoveryEmail lookup before 50-account-recovery.js handles submit
    var recForm = $('recoveryForm');
    if (recForm && $('recoveryEmail')) {
      recForm.addEventListener('submit', function () {
        var typed = $('recoveryEmail').value.trim();
        if (isValidPin(typed)) {
          var found = findAccountByIdentifier(users(), typed);
          if (found && found.email) $('recoveryEmail').value = found.email;
        }
      }, true);
    }

    // Screen/Certificate & Profile screen enhancements
    function decorateActiveScreen() {
      var u = getCurrentUser();
      if (!u) return;
      if ($('profilePin') && document.activeElement !== $('profilePin')) {
        $('profilePin').value = normalizePin(u.pin) || readPortalProfile().pin || '';
      }
      if ($('certSchool') && isValidPin(u.pin)) {
        var cur = $('certSchool').textContent || '';
        var masked = maskPin(u.pin);
        if (masked && cur.indexOf(masked) === -1) {
          $('certSchool').textContent = [cur, 'ПИН: ' + masked].filter(Boolean).join(' · ');
        }
      }
      syncProgressToPortal();
      refreshCabinetLinks();
    }

    consumeIncomingAisHash();
    injectStyles();
    ensureUiStructure();
    renderTextsAndQuickBox();

    var quickBtn = $('aisQuickLoginBtn');
    if (quickBtn) {
      quickBtn.addEventListener('click', function () {
        var prof = readPortalProfile();
        if (!prof.name) return;
        return signInWithPortalProfile(prof, $('loginError'));
      });
    }

    document.addEventListener('history:language', function () {
      renderTextsAndQuickBox();
      decorateActiveScreen();
    });
    document.addEventListener('history:screen', decorateActiveScreen);
    document.addEventListener('history:logout', function () {
      setTimeout(renderTextsAndQuickBox, 0);
    });
    if (getCurrentUser()) decorateActiveScreen();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(typeof window !== 'undefined' ? window : globalThis);
