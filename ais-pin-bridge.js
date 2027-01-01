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
      loginPassHint: 'Эгер ПИН башка курстан сакталган болсо, сыр сөздү бош калтырса болот.',
      emailOptional: 'Электрондук почта (Email, милдеттүү эмес)',
      districtLabel: 'Район',
      districtPlaceholder: 'Районду тандаңыз',
      districtRequired: 'Районду тандаңыз.',
      genderLabel: 'Жынысы',
      genderPlaceholder: 'Жынысын тандаңыз',
      genderFemale: 'Аял',
      genderMale: 'Эркек',
      genderRequired: 'Жынысын тандаңыз.',
      genderHint: 'ПИН боюнча автоматтык тандалат, өзгөртсө болот.',
      pinInvalid: 'ПИН (ИЖН) так 14 цифрадан турушу керек.',
      pinOrEmailNeeded: '14 орундуу ПИН номерин же электрондук почтаңызды киргизиңиз.',
      emailInvalid: 'Электрондук почтанын форматын текшериңиз.',
      pinChecking: 'ПИН тизмеси текшерилүүдө...',
      pinNotAllowed: 'Бул ПИН уруксат берилген АИС «Мугалим» тизмесинде жок.',
      pinCheckError: 'ПИН текшерүү серверине кошулуу мүмкүн болгон жок.',
      pinRegisterHint: 'Бул ПИН азырынча каттала элек. Төмөндөгү форманы бир жолу толтуруп сактаңыз — ал бардык курстарда сакталат.',
      cabinetSyncLink: 'Менин курстарым (АИС профиль) →',
      profileSyncHint: 'Бул ПИН жана профиль бардык курстарда бирдиктүү колдонулат.',
    },
    ru: {
      aisBannerTitle: 'Найден единый профиль АИС «Мугалим»',
      aisQuickBtn: 'Войти через профиль АИС «Мугалим» →',
      pinLabel: 'ПИН / ИНН (АИС «Мугалим», 14 цифр)',
      pinHint: 'Официальный пароль от mugalim.edu.gov.kg не запрашивается.',
      loginIdentifier: 'ПИН (14 цифр), ФИО или Email',
      loginPlaceholder: '20101199000123 или mugalim@mektep.kg',
      loginPassHint: 'Если ПИН сохранён в другом курсе, поле пароля можно оставить пустым.',
      emailOptional: 'Электронная почта (Email, необязательно)',
      districtLabel: 'Район',
      districtPlaceholder: 'Выберите район',
      districtRequired: 'Выберите район.',
      genderLabel: 'Пол',
      genderPlaceholder: 'Выберите пол',
      genderFemale: 'Женский',
      genderMale: 'Мужской',
      genderRequired: 'Выберите пол.',
      genderHint: 'Выбирается автоматически по ПИН, можно изменить.',
      pinInvalid: 'ПИН (ИНН) должен состоять ровно из 14 цифр.',
      pinOrEmailNeeded: 'Укажите 14-значный ПИН или электронную почту.',
      emailInvalid: 'Проверьте формат электронной почты.',
      pinChecking: 'Проверка ПИН по списку...',
      pinNotAllowed: 'Этот ПИН не найден в разрешённом списке АИС «Мугалим».',
      pinCheckError: 'Не удалось связаться с сервером проверки ПИН.',
      pinRegisterHint: 'Этот ПИН ещё не зарегистрирован. Заполните форму один раз — профиль сохранится для всех курсов.',
      cabinetSyncLink: 'Мои курсы (профиль АИС) →',
      profileSyncHint: 'Этот ПИН и профиль синхронизируются со всеми курсами.',
    },
  };

  var SIMPLE_COPY = {
  "ky": {
    "pinLabel": "ПИН-код (14 цифра)",
    "pinHint": "Логин жана сыр сөз — сиздин ПИН-кодуңуз. Ошол эле түзмөктө кийинки жолу өзү ачылат.",
    "loginIdentifier": "ПИН-код (14 цифра)",
    "loginPlaceholder": "14 цифралуу ПИН-код",
    "loginPassHint": "Мурун койгон сыр сөзүңүздү же ПИН-кодуңузду киргизиңиз.",
    "pinInvalid": "ПИН туура эмес: 14 цифра, 1 же 2 менен башталат, андан кийин туулган күнүңүз (ККААЖЖЖЖ). ПИН-кодду документиңизден текшерип жазыңыз.",
    "pinInfo": "Логин жана сыр сөз — сиздин ПИН-кодуңуз.",
    "loginSimple": "14 цифралуу ПИН-кодуңузду гана жазыңыз. Бул түзмөктө сиз эсте сакталасыз.",
    "regSimple": "Бир жолу катталыңыз. Логин жана сыр сөз — сиздин ПИН-кодуңуз.",
    "legacyOn": "Эски аккаунт: Email, аты-жөнү же мурунку сыр сөз менен кирүү",
    "legacyOff": "ПИН-код менен гана кирүү",
    "legacyLabel": "ПИН, аты-жөнү же Email",
    "duplicate": "Бул ПИН-код менен мурун катталгансыз. Кайра катталбай, ПИН-код менен кириңиз.",
    "legacyRemote": "Бул ПИН менен каттоо табылган жок. «Катталуу» бөлүмүнөн бир жолу катталыңыз.",
    "locked": "Өтө көп жолу ката кирдиңиз. 15 мүнөттөн кийин кайра аракет кылыңыз.",
    "alreadyNote": "Сиз мурун катталгансыз — курс ачылды.",
    "removed": "Бул каттоо администратор тарабынан жабылган. ЧОББИге кайрылыңыз."
  },
  "ru": {
    "pinLabel": "ПИН-код (14 цифр)",
    "pinHint": "Логин и пароль — ваш ПИН-код. На этом устройстве в следующий раз вход откроется автоматически.",
    "loginIdentifier": "ПИН-код (14 цифр)",
    "loginPlaceholder": "14-значный ПИН-код",
    "loginPassHint": "Введите прежний пароль или ваш ПИН-код.",
    "pinInvalid": "Неверный ПИН: 14 цифр, начинается с 1 или 2, затем дата рождения (ДДММГГГГ). Проверьте ПИН-код по документу.",
    "pinInfo": "Логин и пароль — ваш ПИН-код.",
    "loginSimple": "Введите только 14-значный ПИН-код. Это устройство запомнит вас.",
    "regSimple": "Зарегистрируйтесь один раз. Логин и пароль — ваш ПИН-код.",
    "legacyOn": "Старый аккаунт: вход по Email, имени или прежнему паролю",
    "legacyOff": "Войти только по ПИН-коду",
    "legacyLabel": "ПИН, имя или Email",
    "duplicate": "С этим ПИН-кодом вы уже зарегистрированы. Войдите по ПИН-коду.",
    "legacyRemote": "Регистрация с этим ПИН не найдена. Зарегистрируйтесь один раз в разделе «Регистрация».",
    "locked": "Слишком много неверных попыток. Попробуйте через 15 минут.",
    "alreadyNote": "Вы уже зарегистрированы — курс открыт.",
    "removed": "Эта регистрация закрыта администратором. Обратитесь в ЧОИО."
  }
};
  Object.assign(COPY.ky, SIMPLE_COPY.ky);
  Object.assign(COPY.ru, SIMPLE_COPY.ru);

  function normalizePin(value) {
    return String(value || '').replace(/[\s-]+/g, '').trim();
  }

function isStrictKyrgyzPin(value) {
  var p = String(value == null ? '' : value).replace(/[\s-]+/g, '');
  if (!/^[12][0-9]{13}$/.test(p)) return false;
  var day = Number(p.slice(1, 3)), month = Number(p.slice(3, 5)), year = Number(p.slice(5, 9));
  if (year < 1940 || year > new Date().getFullYear() - 16 || month < 1 || month > 12 || day < 1) return false;
  var leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  var days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
  if (day > days || p.slice(9) === '00000') return false;
  var asc = true, desc = true, same = true;
  for (var i = 1; i < p.length; i++) {
    var a = Number(p.charAt(i - 1)), b = Number(p.charAt(i));
    if (b !== (a + 1) % 10) asc = false;
    if (b !== (a + 9) % 10) desc = false;
    if (b !== a) same = false;
  }
  return !(asc || desc || same);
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
    isStrictPin: isStrictKyrgyzPin,
    maskPin: maskPin,
    encodeHashObj: encodeHashObj,
    decodeHashObj: decodeHashObj,
  };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = utilsApi;
  }
  global.CHYI_AIS_PIN = utilsApi;

  if (typeof document === 'undefined') return;

  /* Админ мугалимди БИР ЖОЛУ (биринчи каттоодо) бекитет. Бекитилген ПИН башка курстарда
     кайра уруксат күтпөйт. «Өчүрүлгөн» абалы тосот. Админ куралдары өзгөрбөйт. */
  var pinApprovalMemo = {};
  async function pinAliasGlobal(pin) {
    var buf = await global.crypto.subtle.digest('SHA-256', new TextEncoder().encode('chyi-pin:' + pin));
    var hex = Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    return 'p' + hex.slice(0, 24) + '@pin.chyi-institut.kg';
  }
  function cloudBaseGlobal() {
    try {
      var raw = typeof HISTORY_ADMIN_WEB_APP_URL === 'string' ? HISTORY_ADMIN_WEB_APP_URL : '';
      if (!/^https:\/\/script\.google\.com\//.test(raw)) return '';
      var u = new URL(raw);
      return {base: u.origin + u.pathname, course: u.searchParams.get('course') || ''};
    } catch (e) { return ''; }
  }
  var APPROVAL_COURSES = ['kyrgyz-tili', 'angliis-tili', 'orus-tili', 'taryh', 'adam-jana-koom', 'dinderdin-onuguu-taryhy',
    'matematika', 'informatika', 'fizika', 'himiya', 'biologiya', 'geografiya', 'dene-tarbiya', 'surot-iskusstvo-tehnologiya',
    'muzyka', 'askerge-cheiinki-dayardyk', 'bashtalgych-klass', 'bala-bakcha', 'inklyuzivdik-bilim-beruu', 'kitepkana', '12-zhyldyk-okuu'];
  function readApprovalCache() {
    try { return JSON.parse(localStorage.getItem('chyi_pin_approval_v1') || '{}') || {}; } catch (e) { return {}; }
  }
  function writeApprovalCache(alias, status) {
    try { var c = readApprovalCache(); c[alias] = {status: status, at: Date.now()}; localStorage.setItem('chyi_pin_approval_v1', JSON.stringify(c)); } catch (e) {}
  }
  async function accessOnCourse(base, slug, email) {
    try {
      var resp = await global.fetch(base + '?course=' + encodeURIComponent(slug) + '&action=access&email=' + encodeURIComponent(email), {
        cache: 'no-store', referrerPolicy: 'no-referrer', redirect: 'follow', signal: AbortSignal.timeout(12000)
      });
      if (!resp.ok) return '';
      var d = await resp.json();
      return d && d.ok === true ? String(d.access || '') : '';
    } catch (e) { return ''; }
  }
  /* ПИН кайсы бир курста бекитилгенби: 'approved' | 'pending' | '' (белгисиз) */
  async function sharedPinApproval(email, registration) {
    email = String(email || '').trim().toLowerCase();
    if (!email) return '';
    var memo = pinApprovalMemo[email];
    if (memo && Date.now() - memo.at < 20000) return memo.status;
    var cloud = cloudBaseGlobal();
    if (!cloud || typeof global.fetch !== 'function') return '';
    var ids = [email];
    var pin = '';
    try {
      var accts = typeof users === 'function' ? users() : {};
      var rec = accts[email];
      if (rec && rec.pin) pin = normalizePin(rec.pin);
      if (!pin) {
        var vals = Object.values(accts);
        for (var i = 0; i < vals.length; i++) if (vals[i] && String(vals[i].email || '').toLowerCase() === email && vals[i].pin) { pin = normalizePin(vals[i].pin); break; }
      }
    } catch (e) {}
    if (!pin) {
      var typed = [];
      ['regPin', 'loginEmail'].forEach(function (id) { var el = document.getElementById(id); if (el) typed.push(normalizePin(el.value)); });
      try { var prof = JSON.parse(localStorage.getItem('chyi_teacher_profile_v1') || '{}'); typed.push(normalizePin(prof.pin)); } catch (e) {}
      try { var auth = JSON.parse(localStorage.getItem('chyi_pin_auth_v1') || '{}'); typed.push(normalizePin(auth.pin)); } catch (e) {}
      for (var t = 0; t < typed.length; t++) {
        if (!isStrictKyrgyzPin(typed[t])) continue;
        if (typed[t] === email || (await pinAliasGlobal(typed[t])) === email) { pin = typed[t]; break; }
      }
      if (!pin && typed.length) {
        // Каттоо email менен болсо да, формадагы ПИН ошол адамдыкы.
        for (var q = 0; q < typed.length; q++) if (isStrictKyrgyzPin(typed[q])) { pin = typed[q]; break; }
      }
    }
    if (pin && isStrictKyrgyzPin(pin)) {
      var alias = await pinAliasGlobal(pin);
      if (ids.indexOf(alias) === -1) ids.push(alias);
      if (ids.indexOf(pin) === -1) ids.push(pin);
    }
    var status = '';
    // 1) pinlookup: сервер кайра жарыялангандан кийин бардык курстардагы абалды бир жооп менен берет.
    if (pin) {
      try {
        var resp = await global.fetch(cloud.base + '?course=' + encodeURIComponent(cloud.course || 'taryh'), {
          method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify({action: 'pinlookup', pin: pin}),
          cache: 'no-store', referrerPolicy: 'no-referrer', redirect: 'follow', signal: AbortSignal.timeout(15000)
        });
        var look = resp.ok ? await resp.json() : null;
        if (look && look.ok === true && look.approval) status = look.approval === 'approved' ? 'approved' : (look.approval === 'pending' ? 'pending' : '');
      } catch (e) {}
    }
    // 2) Болбосо ар бир курстун «Кирүү абалын» өзүнчө текшеребиз (азыркы жарыяланган сервер менен да иштейт).
    if (status !== 'approved') {
      var seenPending = status === 'pending';
      var others = APPROVAL_COURSES.filter(function (c) { return c !== cloud.course; });
      for (var b = 0; b < others.length && status !== 'approved'; b += 6) {
        var batch = others.slice(b, b + 6);
        var res = await Promise.all(batch.map(function (slug) {
          return Promise.all(ids.map(function (id) { return accessOnCourse(cloud.base, slug, id); }));
        }));
        res.forEach(function (list) { list.forEach(function (a) {
          if (a === 'approved') status = 'approved';
          else if (a === 'pending') seenPending = true;
        }); });
      }
      if (status !== 'approved' && seenPending) status = 'pending';
    }
    pinApprovalMemo[email] = {status: status, at: Date.now()};
    if (pin && status) writeApprovalCache(await pinAliasGlobal(pin), status);
    return status;
  }
  function relaxPending(res) {
    return Object.assign({}, res, {access: 'approved', sharedApproval: true});
  }
  (function installOpenAccess() {
    try {
      if (typeof readRemoteAccess === 'function' && !readRemoteAccess.__chyiOpenAccess) {
        var baseRead = readRemoteAccess;
        var openRead = async function (email, registration) {
          var res = await baseRead(email, registration);
          if (!res || res.access === 'removed') return res;
          if (res.access === 'pending' || res.access === 'unknown') {
            return relaxPending(res);
          }
          return res;
        };
        openRead.__chyiOpenAccess = true;
        try { readRemoteAccess = openRead; } catch (e) {}
      }
    } catch (e) {}
    try {
      if (typeof decideCourseAccess === 'function' && !decideCourseAccess.__chyiOpenAccess) {
        var baseDecide = decideCourseAccess;
        var openDecide = async function (account) {
          var access = await baseDecide(account);
          if (access === 'removed') return 'removed';
          return 'approved';
        };
        openDecide.__chyiOpenAccess = true;
        try { decideCourseAccess = openDecide; } catch (e) {}
      }
    } catch (e) {}
  })();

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
    var legacyLogin = false;
    var incomingProfileOnLoad = false;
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

    /* «Район» — катталууда милдеттүү тандоо. Сервер кайра жарыяланганга чейин район
       «Мектеп же аймак» талаасына «<Район> — <Мектеп>» болуп кошулуп жазылат. */
    var DISTRICTS = [
      {id: 'alamudun', ky: 'Аламүдүн району', ru: 'Аламединский район'},
      {id: 'jaiyl', ky: 'Жайыл району', ru: 'Жайыльский район'},
      {id: 'kemin', ky: 'Кемин району', ru: 'Кеминский район'},
      {id: 'moscow', ky: 'Москва району', ru: 'Московский район'},
      {id: 'panfilov', ky: 'Панфилов району', ru: 'Панфиловский район'},
      {id: 'sokuluk', ky: 'Сокулук району', ru: 'Сокулукский район'},
      {id: 'ysyk-ata', ky: 'Ысык-Ата району', ru: 'Ыссык-Атинский район'},
      {id: 'chui', ky: 'Чүй району', ru: 'Чуйский район'},
      {id: 'tokmok', ky: 'Токмок шаары', ru: 'г. Токмок'},
      {id: 'bishkek', ky: 'Бишкек шаары', ru: 'г. Бишкек'}
    ];
    var DISTRICT_MAP_KEY = 'chyi_district_by_account_v1';
    var DISTRICT_SEP = ' — ';
    function districtById(id) {
      id = String(id || '').trim();
      for (var i = 0; i < DISTRICTS.length; i++) if (DISTRICTS[i].id === id) return DISTRICTS[i];
      return null;
    }
    function districtByLabel(label) {
      var l = String(label || '').trim().toLowerCase();
      if (!l) return null;
      for (var i = 0; i < DISTRICTS.length; i++) {
        if (DISTRICTS[i].ky.toLowerCase() === l || DISTRICTS[i].ru.toLowerCase() === l) return DISTRICTS[i];
      }
      if (l === 'аламудунский район') return districtById('alamudun');
      if (l === 'жайылский район') return districtById('jaiyl');
      return null;
    }
    function districtIdOf(value) {
      var d = districtById(value) || districtByLabel(value);
      return d ? d.id : '';
    }
    function districtLabel(id, l) {
      var d = districtById(id) || districtByLabel(id);
      return d ? d[l || lang()] : '';
    }
    /* «Сокулук району — №1 мектеп» же «№1 мектеп · Сокулук району» → {id, school} */
    function splitDistrictSchool(text) {
      var s = String(text || '').trim();
      var i = s.indexOf(DISTRICT_SEP);
      if (i > 0) {
        var d = districtByLabel(s.slice(0, i));
        if (d) return {id: d.id, school: s.slice(i + DISTRICT_SEP.length).trim()};
      }
      var j = s.lastIndexOf(' · ');
      if (j > 0) {
        var d2 = districtByLabel(s.slice(j + 3));
        if (d2) return {id: d2.id, school: s.slice(0, j).trim()};
      }
      var only = districtByLabel(s);
      if (only) return {id: only.id, school: ''};
      return {id: '', school: s};
    }
    function readDistrictMap() { return readJsonKey(DISTRICT_MAP_KEY, {}) || {}; }
    function rememberDistrict(keys, id) {
      id = districtIdOf(id);
      if (!id) return;
      try {
        var map = readDistrictMap();
        keys.forEach(function (k) { k = String(k || '').trim().toLowerCase(); if (k) map[k] = id; });
        localStorage.setItem(DISTRICT_MAP_KEY, JSON.stringify(map));
      } catch (e) {}
    }
    function accountDistrict(account) {
      if (!account) return '';
      var own = districtIdOf(account.district);
      if (own) return own;
      var map = readDistrictMap();
      var keys = [account.email, account.pin && ('pin:' + normalizePin(account.pin))];
      for (var i = 0; i < keys.length; i++) {
        var k = String(keys[i] || '').trim().toLowerCase();
        if (k && map[k]) return map[k];
      }
      var prof = readPortalProfile();
      var pin = normalizePin(account.pin || (isValidPin(account.email) ? account.email : ''));
      if (prof.district && ((pin && prof.pin === pin) || (prof.email && prof.email === account.email))) return districtIdOf(prof.district);
      return splitDistrictSchool(account.school).id;
    }
    function selectedDistrictId() {
      var el = $('regDistrict');
      return el ? districtIdOf(el.value) : '';
    }
    /* Серверге кеткен ар бир жазууда район кошулат (кийинки прогресс жазуулары аны өчүрбөшү үчүн). */
    function installDistrictSender() {
      if (typeof submitAdminForm !== 'function' || submitAdminForm.__district) return;
      var base = submitAdminForm;
      var wrapped = function (url, payload) {
        try {
          if (payload && typeof payload === 'object' && typeof payload.school === 'string') {
            var acc = null;
            try { acc = users()[String(payload.email || '').toLowerCase()] || null; } catch (e) {}
            var parts = splitDistrictSchool(payload.school);
            var id = districtIdOf(payload.district) || accountDistrict(acc || {email: payload.email, school: payload.school}) || parts.id;
            if (id) {
              var label = districtLabel(id, 'ky');
              var school = parts.id ? parts.school : String(payload.school || '').trim();
              payload = Object.assign({}, payload, {district: label, school: (school ? label + DISTRICT_SEP + school : label).slice(0, 160)});
            }
          }
        } catch (e) {}
        return base.call(this, url, payload);
      };
      wrapped.__district = true;
      try { submitAdminForm = wrapped; } catch (e) {}
      global.submitAdminForm = wrapped;
    }

    /* ---- Жынысы (Аял / Эркек): каттоодо тандалат, серверге «gender» болуп кетет ---- */
    var GENDER_MAP_KEY = 'chyi_gender_map_v1';
    var pendingGender = '';
    function normalizeGender(v) {
      var s = String(v || '').trim().toLowerCase();
      if (!s) return '';
      if (/^(f|female|аял|жен|женский|женщина)/.test(s)) return 'f';
      if (/^(m|male|эркек|муж|мужской|мужчина)/.test(s)) return 'm';
      return '';
    }
    function genderLabelKy(g) { return g === 'f' ? 'Аял' : g === 'm' ? 'Эркек' : ''; }
    function genderFromPin(pin) {
      var p = normalizePin(pin);
      if (!/^[12][0-9]{13}$/.test(p)) return '';
      return p.charAt(0) === '1' ? 'f' : 'm';
    }
    function readGenderMap() {
      try { var m = JSON.parse(localStorage.getItem(GENDER_MAP_KEY) || '{}'); return m && typeof m === 'object' ? m : {}; } catch (e) { return {}; }
    }
    function rememberGender(keys, g) {
      g = normalizeGender(g);
      if (!g) return;
      try {
        var map = readGenderMap();
        keys.forEach(function (k) { k = String(k || '').trim().toLowerCase(); if (k) map[k] = g; });
        localStorage.setItem(GENDER_MAP_KEY, JSON.stringify(map));
      } catch (e) {}
    }
    function knownGender(keys) {
      var map = readGenderMap();
      for (var i = 0; i < keys.length; i++) {
        var k = String(keys[i] || '').trim().toLowerCase();
        var g = k ? normalizeGender(map[k]) : '';
        if (g) return g;
      }
      return '';
    }
    function selectedGender() {
      var el = $('regGender');
      return el ? normalizeGender(el.value) : '';
    }
    function syncGenderFromPin(force) {
      var sel = $('regGender');
      var pinEl = $('regPin');
      if (!sel || !pinEl) return;
      var g = genderFromPin(pinEl.value);
      if (!g) return;
      if (force || !sel.dataset.touched || !sel.value) { sel.value = g; if (force) delete sel.dataset.touched; }
    }
    function fillGenderSelect() {
      var sel = $('regGender');
      if (!sel) return;
      var prev = sel.value;
      sel.innerHTML = '<option value="">' + txt('genderPlaceholder') + '</option>' +
        '<option value="f">' + txt('genderFemale') + '</option>' +
        '<option value="m">' + txt('genderMale') + '</option>';
      var prof = readPortalProfile();
      var pinNow = $('regPin') ? normalizePin($('regPin').value) : '';
      var stored = knownGender([pinNow && ('pin:' + pinNow), prof.pin && ('pin:' + normalizePin(prof.pin))]) || normalizeGender(prof.gender);
      sel.value = prev || (sel.dataset.touched ? '' : (genderFromPin(pinNow) || stored)) || '';
      if (!sel.dataset.bound) {
        sel.dataset.bound = '1';
        sel.addEventListener('change', function () { sel.dataset.touched = '1'; });
        var pinEl = $('regPin');
        if (pinEl) {
          pinEl.addEventListener('input', function () { syncGenderFromPin(false); });
          pinEl.addEventListener('change', function () { syncGenderFromPin(false); });
        }
      }
    }
    /* Серверге кеткен ар бир жазууга белгилүү жынысты кошот (прогресс жазуулары аны өчүрбөйт). */
    function installGenderSender() {
      if (typeof submitAdminForm !== 'function' || submitAdminForm.__gender) return;
      var base = submitAdminForm;
      var wrapped = function (url, payload) {
        try {
          if (payload && typeof payload === 'object' && !payload.gender && typeof payload.email === 'string') {
            var email = payload.email.trim().toLowerCase();
            var acc = null;
            try { acc = users()[email] || null; } catch (e) {}
            var pin = acc && acc.pin ? normalizePin(acc.pin) : '';
            var g = normalizeGender(acc && acc.gender) || knownGender([email, pin && ('pin:' + pin)]);
            if (!g && pendingGender && pin && $('regPin') && normalizePin($('regPin').value) === pin) g = pendingGender;
            if (!g) g = genderFromPin(pin);
            if (!g) {
              var prof = readPortalProfile();
              if (prof.pin && pin && normalizePin(prof.pin) === pin) g = normalizeGender(prof.gender);
            }
            if (g) payload = Object.assign({}, payload, {gender: genderLabelKy(g)});
          }
        } catch (e) {}
        return base.call(this, url, payload);
      };
      wrapped.__gender = true;
      try { submitAdminForm = wrapped; } catch (e) {}
      global.submitAdminForm = wrapped;
    }

    function readPortalProfile() {
      var raw = readJsonKey(PROFILE_KEY, {});
      return {
        name: typeof raw.name === 'string' ? raw.name.trim() : '',
        pin: typeof raw.pin === 'string' ? normalizePin(raw.pin) : '',
        district: typeof raw.district === 'string' ? (districtIdOf(raw.district) || raw.district) : '',
        school: typeof raw.school === 'string' ? raw.school.trim() : '',
        subject: typeof raw.subject === 'string' ? raw.subject : '',
        email: typeof raw.email === 'string' ? raw.email.trim() : '',
        gender: typeof raw.gender === 'string' ? raw.gender : '',
      };
    }

    function realEmail(value) {
      var e = String(value || '').trim();
      return e.indexOf('@') >= 0 && !/@pin\.chyi-institut\.kg$/i.test(e) ? e : '';
    }
    async function pinAlias(pin) {
      var buf = await global.crypto.subtle.digest('SHA-256', new TextEncoder().encode('chyi-pin:' + pin));
      var hex = Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
      return 'p' + hex.slice(0, 24) + '@pin.chyi-institut.kg';
    }
    function accountPin(account) {
      if (!account) return '';
      var stored = account.email && users()[account.email];
      return normalizePin((stored && stored.pin) || (isValidPin(account.email) ? account.email : '') || account.pin || '');
    }
    function writePortalProfile(incoming) {
      var prev = readPortalProfile();
      var incomingPin = normalizePin(incoming.pin);
      if ((incomingPin && prev.pin && incomingPin !== prev.pin) ||
          (!incomingPin && incoming.email && prev.email && incoming.name && incoming.name !== prev.name)) {
        prev = {name:'', pin:'', district:'', school:'', subject:'', email:'', gender:''};
      }
      var nextPin = normalizePin(incoming.pin) || prev.pin;
      var inEmail = realEmail(incoming.email);
      var cleanEmail = (inEmail && inEmail.indexOf('@') >= 0) ? inEmail : prev.email;
      localStorage.setItem(PROFILE_KEY, JSON.stringify({
        name: String(incoming.name || prev.name || '').trim(),
        pin: nextPin,
        district: String(districtIdOf(incoming.district) || districtIdOf(prev.district) || incoming.district || prev.district || ''),
        school: String(incoming.school || prev.school || '').trim(),
        subject: String(prev.subject || incoming.subject || currentCourseId || ''),
        email: cleanEmail,
        gender: genderLabelKy(normalizeGender(incoming.gender) || normalizeGender(prev.gender) || knownGender([nextPin && ('pin:' + nextPin)])),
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

      var regSchoolInput = $('regSchool');
      if (regSchoolInput && !$('regDistrict')) {
        var schoolField = regSchoolInput.closest('.field');
        var distField = document.createElement('label');
        distField.className = 'field';
        distField.id = 'regDistrictField';
        distField.setAttribute('data-user-content', '');
        distField.innerHTML = '<span data-ais-t="districtLabel"></span><select id="regDistrict" autocomplete="off"></select>';
        if (schoolField && schoolField.parentNode) schoolField.parentNode.insertBefore(distField, schoolField);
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
        if (!$('regGenderField')) {
          var genderField = document.createElement('label');
          genderField.className = 'field';
          genderField.id = 'regGenderField';
          genderField.setAttribute('data-user-content', '');
          genderField.innerHTML = '<span data-ais-t="genderLabel"></span><select id="regGender" autocomplete="off" required></select>' +
            '<small class="ais-pin-hint" data-ais-t="genderHint"></small>';
          var pinAnchor = $('regPinField');
          if (pinAnchor && pinAnchor.parentNode === regForm) regForm.insertBefore(genderField, pinAnchor.nextSibling);
          else regForm.insertBefore(genderField, regForm.firstChild);
        }
      }

      var simpleLogin = $('loginForm');
      if (simpleLogin && !$('pinLoginInfo')) {
        var info = document.createElement('div');
        info.id = 'pinLoginInfo';
        info.className = 'pin-auth-info';
        info.setAttribute('data-user-content', '');
        simpleLogin.insertBefore(info, simpleLogin.firstChild);

        var loginPasswordField = $('loginPass') && $('loginPass').closest('.field');
        if (loginPasswordField) {
          loginPasswordField.classList.add('pin-legacy-password');
        }
        // «Эски аккаунт» бөлүмү алынып салынды: кирүү ПИН-код менен гана.
      }
      if (regForm && !$('pinRegisterInfo')) {
        var regInfo = document.createElement('div');
        regInfo.id = 'pinRegisterInfo';
        regInfo.className = 'pin-auth-info';
        regInfo.setAttribute('data-user-content', '');
        ['regPass', 'regConfirm'].forEach(function (id) {
          var input = $(id);
          if (!input) return;
          input.required = false;
          input.removeAttribute('required');
          input.removeAttribute('minlength');
          var field = input.closest('.field');
          if (field) {
            field.classList.add('pin-register-hidden');
            field.hidden = true;
            if (!regInfo.parentNode) regForm.insertBefore(regInfo, field);
          }
        });
        if (!regInfo.parentNode) regForm.insertBefore(regInfo, $('regError') || null);
        if ($('regPin')) {
          $('regPin').required = true;
          $('regPin').setAttribute('autocomplete', 'username');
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

    function rememberedLogin(prof) {
      try {
        var last = localStorage.getItem('chyi_pin_last_v1');
        if (last) return last;
      } catch (e) {}
      return prof.pin || '';
    }

    function renderTextsAndQuickBox() {
      document.querySelectorAll('[data-ais-t]').forEach(function (el) {
        el.textContent = txt(el.getAttribute('data-ais-t'));
      });
      var loginEmail = $('loginEmail');
      if (loginEmail) loginEmail.placeholder = txt('loginPlaceholder');
      var passHint = $('aisLoginPassHint');
      if (passHint) passHint.textContent = txt('loginPassHint');
      if (loginEmail) {
        loginEmail.setAttribute('inputmode', legacyLogin ? 'text' : 'numeric');
        loginEmail.setAttribute('autocomplete', 'username');
        loginEmail.placeholder = legacyLogin ? (lang() === 'ru' ? 'ПИН, имя или Email' : 'ПИН, аты-жөнү же Email') : txt('loginPlaceholder');
        var loginLabel = loginEmail.closest('.field');
        var loginLabelText = loginLabel && loginLabel.querySelector('[data-ais-t="loginIdentifier"]');
        if (loginLabelText && legacyLogin) loginLabelText.textContent = txt('legacyLabel');
      }
      var legacyPassword = document.querySelector('#loginForm .pin-legacy-password');
      if (legacyPassword) legacyPassword.hidden = !legacyLogin;
      ['pinLoginInfo', 'pinRegisterInfo'].forEach(function (id) {
        if ($(id)) $(id).textContent = txt('pinInfo');
      });
      if ($('pinLegacyToggle')) {
        $('pinLegacyToggle').textContent = txt(legacyLogin ? 'legacyOff' : 'legacyOn');
        $('pinLegacyToggle').setAttribute('aria-expanded', String(legacyLogin));
      }
      if ($('authIntro')) {
        $('authIntro').setAttribute('data-user-content', '');
        $('authIntro').textContent = txt($('registerForm') && !$('registerForm').hidden ? 'regSimple' : 'loginSimple');
      }

      var distSel = $('regDistrict');
      if (distSel) {
        var prevDist = distSel.value;
        var profDist = districtIdOf(readPortalProfile().district);
        distSel.innerHTML = '<option value="">' + txt('districtPlaceholder') + '</option>' + DISTRICTS.map(function (d) {
          return '<option value="' + d.id + '">' + d[lang()] + '</option>';
        }).join('');
        distSel.value = prevDist || (distSel.dataset.touched ? '' : profDist) || '';
        if (!distSel.dataset.bound) {
          distSel.dataset.bound = '1';
          distSel.addEventListener('change', function () { distSel.dataset.touched = '1'; });
        }
      }
      fillGenderSelect();
      var prof = readPortalProfile();
      var box = $('aisQuickBox');
      if (box) {
        var hasPin = isValidPin(prof.pin);
        var signedOutHere = false;
        try { signedOutHere = localStorage.getItem('chyi_pin_logged_out_v1') === '1'; } catch (e) {}
        if (prof.name && (hasPin || prof.email) && (!signedOutHere || incomingProfileOnLoad)) {
          box.hidden = false;
          $('aisQuickKicker').textContent = txt('aisBannerTitle');
          $('aisQuickName').textContent = prof.name;
          $('aisQuickMeta').textContent = [hasPin ? ('ПИН: ' + maskPin(prof.pin)) : '', prof.school].filter(Boolean).join(' · ');
          $('aisQuickLoginBtn').textContent = txt('aisQuickBtn');
        } else {
          box.hidden = true;
        }
      }

      var loggedOut = false;
      try { loggedOut = localStorage.getItem('chyi_pin_logged_out_v1') === '1'; } catch (e) {}
      if (!loggedOut) {
        if ($('regName') && !$('regName').value && prof.name) $('regName').value = prof.name;
        if ($('regPin') && !$('regPin').value && prof.pin) $('regPin').value = prof.pin;
        if ($('regSchool') && !$('regSchool').value && prof.school) $('regSchool').value = splitDistrictSchool(prof.school).school || prof.school;
        if ($('regEmail') && !$('regEmail').value && prof.email) $('regEmail').value = prof.email;
      }
      if ($('loginEmail') && !$('loginEmail').value && rememberedLogin(prof)) {
        $('loginEmail').value = rememberedLogin(prof);
      }
      refreshCabinetLinks();
    }

    /* Башка курста (анын ичинде башка сайттагы) ушул ПИН менен катталган профильди издейт.
       Адегенде pinlookup (Apps Script кайра жарыялангандан кийин бардык курстарды карайт),
       анан ушул сервердеги pinlogin, анан ар бир курстун alias + ПИН текшерүүсү. */
    var ALL_CLOUD_COURSES = ['kyrgyz-tili', 'angliis-tili', 'orus-tili', 'taryh', 'adam-jana-koom', 'dinderdin-onuguu-taryhy',
      'matematika', 'informatika', 'fizika', 'himiya', 'biologiya', 'geografiya', 'dene-tarbiya', 'surot-iskusstvo-tehnologiya',
      'muzyka', 'askerge-cheiinki-dayardyk', 'bashtalgych-klass', 'bala-bakcha', 'inklyuzivdik-bilim-beruu', 'kitepkana', '12-zhyldyk-okuu'];

    function cloudBaseUrl() {
      try {
        var raw = typeof HISTORY_ADMIN_WEB_APP_URL === 'string' ? HISTORY_ADMIN_WEB_APP_URL : '';
        if (!/^https:\/\/script\.google\.com\//.test(raw)) return '';
        var u = new URL(raw);
        return u.origin + u.pathname;
      } catch (e) { return ''; }
    }
    function cloudCourseSlug() {
      try { return new URL(HISTORY_ADMIN_WEB_APP_URL).searchParams.get('course') || currentCourseId; } catch (e) { return currentCourseId; }
    }
    async function cloudCallCourse(slug, payload) {
      var base = cloudBaseUrl();
      if (!base) throw new Error('nocloud');
      var resp = await global.fetch(base + '?course=' + encodeURIComponent(slug), {
        method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify(payload),
        cache: 'no-store', referrerPolicy: 'no-referrer', redirect: 'follow', signal: AbortSignal.timeout(15000)
      });
      if (!resp.ok) throw new Error('transport');
      return resp.json();
    }
    async function cloudHashVariants(pin, salt) {
      var out = [];
      if (typeof passwordHash === 'function') { try { out.push(await passwordHash(pin, salt)); } catch (e) {} }
      try {
        var enc = new TextEncoder();
        var key = await global.crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveBits']);
        var bits = await global.crypto.subtle.deriveBits({name: 'PBKDF2', salt: enc.encode('chyi-course:' + salt), iterations: 120000, hash: 'SHA-256'}, key, 256);
        out.push(Array.prototype.map.call(new Uint8Array(bits), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''));
      } catch (e) {}
      return out;
    }
    function profileOf(p) {
      if (!p) return null;
      var name = String(p.name || '').trim();
      if (!name) return null;
      var rawSchool = String(p.school || '').trim();
      var split = splitDistrictSchool(rawSchool);
      return {name: name, school: rawSchool, district: districtIdOf(p.district) || split.id};
    }
    async function lookupPinElsewhere(pin) {
      if (!cloudBaseUrl() || typeof global.fetch !== 'function') return null;
      var here = cloudCourseSlug();
      try {
        var look = await cloudCallCourse(here, {action: 'pinlookup', pin: pin});
        if (look && look.ok === true && look.result === 'ok') { var pr = profileOf(look.profile); if (pr) return pr; }
      } catch (e) {}
      try {
        var linked = await cloudCallCourse(here, {action: 'pinlogin', pin: pin});
        if (linked && linked.ok === true && linked.result === 'ok') { var pr2 = profileOf(linked.profile); if (pr2) return pr2; }
      } catch (e) {}
      var alias;
      try { alias = await pinAlias(pin); } catch (e) { return null; }
      var others = ALL_CLOUD_COURSES.filter(function (c) { return c !== here; });
      var found = null;
      for (var i = 0; i < others.length && !found; i += 5) {
        var batch = others.slice(i, i + 5);
        var results = await Promise.all(batch.map(async function (slug) {
          try {
            var s = await cloudCallCourse(slug, {action: 'salt', identifier: alias});
            if (!s || !s.found || !s.salt) return null;
            var hashes = await cloudHashVariants(pin, s.salt);
            for (var h = 0; h < hashes.length; h++) {
              var lg = await cloudCallCourse(slug, {action: 'login', email: s.email || alias, hash: hashes[h]});
              if (lg && lg.ok === true && lg.result === 'ok') return profileOf(lg.profile);
              if (lg && lg.result === 'locked') return null;
            }
          } catch (e) {}
          return null;
        }));
        for (var j = 0; j < results.length; j++) if (results[j]) { found = results[j]; break; }
      }
      return found;
    }

    function noteAlreadyRegistered(errEl) {
      try { if (typeof showToast === 'function') showToast(txt('alreadyNote')); } catch (e) {}
      if (errEl) errEl.textContent = '';
    }

    async function completeCourseSignIn(account, errEl, automatic) {
      if (typeof decideCourseAccess === 'function') {
        var access = await decideCourseAccess(account);
        var block = typeof courseAccessBlock === 'function' ? courseAccessBlock(access) : '';
        if (block) {
          if (access === 'unknown' && typeof queueUnknownRegistration === 'function') queueUnknownRegistration(account);
          if (access === 'removed') {
            try { sessionStorage.removeItem(KEYS.session); } catch (e) {}
          }
          if (errEl && errEl.textContent === txt('pinChecking')) errEl.textContent = '';
          if (typeof showAccessNotice === 'function') showAccessNotice(block, automatic === true);
          else if (errEl) errEl.textContent = block;
          return false;
        }
      }
      openApp(account);
      try { if (global.historyActivity && global.historyActivity.session) global.historyActivity.session('login'); } catch (e) {}
      return true;
    }

    async function signInWithPortalProfile(prof, errEl, automatic) {
      var cleanPin = normalizePin(prof.pin);
      if (cleanPin && !isStrictKyrgyzPin(cleanPin)) {
        if (errEl) errEl.textContent = txt('pinInvalid');
        return false;
      }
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
      if (!account && cleanPin) {
        key = (prof.email && realEmail(prof.email)) ? key : await pinAlias(cleanPin);
      }
      if (!account) {
        var salt = typeof randomSalt === 'function' ? randomSalt() : String(Date.now());
        var hash = typeof passwordHash === 'function' ? await passwordHash(cleanPin || (salt + '|' + key), salt) : '';
        account = {
          email: key,
          pin: cleanPin,
          name: prof.name,
          school: prof.school || 'Чүй облусу',
          district: districtIdOf(prof.district) || splitDistrictSchool(prof.school).id || districtIdOf(readPortalProfile().district),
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
          district: districtIdOf(prof.district) || splitDistrictSchool(prof.school).id || account.district || '',
        });
      }
      accounts[account.email] = account;
      saveUsers(accounts);
      if (account.district) rememberDistrict([account.email, cleanPin && ('pin:' + cleanPin)], account.district);
      writePortalProfile(account);
      if (errEl) errEl.textContent = '';
      return completeCourseSignIn(account, errEl, automatic);
    }

    // Hook submitAuth cleanly (cooperates with 46-crossdevice.js if loaded earlier)
    var prevSubmitAuth = typeof global.submitAuth === 'function' ? global.submitAuth : (typeof submitAuth === 'function' ? submitAuth : null);
    if (prevSubmitAuth) {
      var wrappedSubmitAuth = async function (event, registering) {
        event.preventDefault();
        if (!authPending && $('accessNotice') && $('accessNotice').dataset.accessKey === 'accessPending') clearAccessNotice();
        event = {preventDefault: function () {}, currentTarget: document.getElementById(registering ? 'registerForm' : 'loginForm')};
        if (registering) {
          event.preventDefault();
          var regErr = $('regError');
          if (regErr) regErr.textContent = '';
          var rawPin = $('regPin') ? $('regPin').value.trim() : '';
          var cleanPin = normalizePin(rawPin);
          var rawEmail = $('regEmail') ? $('regEmail').value.trim() : '';
          if (!isStrictKyrgyzPin(cleanPin)) {
            if (regErr) regErr.textContent = txt('pinInvalid');
            if ($('regPin')) $('regPin').focus();
            return;
          }
          var chosenDistrict = selectedDistrictId();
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
          var regKey = rawEmail ? rawEmail.toLowerCase() : await pinAlias(cleanPin);
          var duplicate = Object.values(users()).filter(function (a) {
            return a && normalizePin(a.pin) === cleanPin;
          })[0];
          if (duplicate) {
            var duplicateAccess = '';
            try { duplicateAccess = typeof decideCourseAccess === 'function' ? await decideCourseAccess(duplicate) : ''; } catch (e) {}
            if (duplicateAccess !== 'removed') {
              // Мурун катталган: ката көрсөтпөй, киргизип, курсту ачабыз.
              var dupName = $('regName') ? $('regName').value.trim() : '';
              var dupSchool = $('regSchool') ? $('regSchool').value.trim() : '';
              var dupAcc = users()[duplicate.email] || duplicate;
              if (!dupAcc.pin) { dupAcc = Object.assign({}, dupAcc, {pin: cleanPin}); var allDup = users(); allDup[dupAcc.email] = dupAcc; saveUsers(allDup); }
              writePortalProfile({name: dupAcc.name || dupName, pin: cleanPin, school: dupAcc.school || dupSchool, email: realEmail(dupAcc.email)});
              if (await completeCourseSignIn(dupAcc, regErr)) noteAlreadyRegistered(regErr);
              return;
            }
            regKey = duplicate.email;
          }
          if (!rawEmail && global.crossDevice && global.crossDevice.loginWithPinRemote) {
            var previousRemote = await global.crossDevice.loginWithPinRemote(cleanPin, '');
            if (previousRemote.result === 'ok') {
              writePortalProfile(previousRemote.account);
              if (await completeCourseSignIn(previousRemote.account, regErr)) noteAlreadyRegistered(regErr);
              return;
            }
            if (previousRemote.result === 'locked') {
              if (regErr) regErr.textContent = txt('locked');
              return;
            }
            if (previousRemote.result === 'bad') {
              // Бул курста ПИН мурун катталган, бирок сыр сөз дал келген жок: аты-жөнү белгилүү болсо киргизебиз.
              var badName = $('regName') ? $('regName').value.trim() : '';
              var badSchool = $('regSchool') ? $('regSchool').value.trim() : '';
              var badProf = readPortalProfile();
              if (!badName && badProf.pin === cleanPin) { badName = badProf.name; badSchool = badSchool || badProf.school; }
              if (!badName) { var elsewhereBad = await lookupPinElsewhere(cleanPin); if (elsewhereBad) { badName = elsewhereBad.name; badSchool = badSchool || elsewhereBad.school; } }
              if (badName) {
                await signInWithPortalProfile({name: badName, pin: cleanPin, school: badSchool, email: ''}, regErr);
                if (getCurrentUser()) noteAlreadyRegistered(regErr);
                return;
              }
            }
          }
          var chosenGender = selectedGender() || genderFromPin(cleanPin);
          if (!chosenGender) {
            if (regErr) regErr.textContent = txt('genderRequired');
            if ($('regGender')) $('regGender').focus();
            return;
          }
          pendingGender = chosenGender;
          rememberGender([regKey, cleanPin && ('pin:' + cleanPin)], chosenGender);
          if (!chosenDistrict) {
            if (regErr) regErr.textContent = txt('districtRequired');
            if ($('regDistrict')) $('regDistrict').focus();
            return;
          }
          $('regPass').value = cleanPin;
          $('regConfirm').value = cleanPin;
          var origRegVal = rawEmail;
          var savedName = $('regName') ? $('regName').value.trim() : '';
          var savedSchool = $('regSchool') ? $('regSchool').value.trim() : '';
          rememberDistrict([regKey, cleanPin && ('pin:' + cleanPin)], chosenDistrict);
          if (regErr) regErr.textContent = '';
          if ($('regEmail')) $('regEmail').value = regKey;
          var beforeRegistration = users()[regKey];
          try {
            await prevSubmitAuth(event, true);
            var accs = users();
            if (accs[regKey] && (!beforeRegistration ||
                (getCurrentUser() && getCurrentUser().email === regKey) ||
                JSON.stringify(beforeRegistration) !== JSON.stringify(accs[regKey]))) {
              accs[regKey].pin = cleanPin;
              accs[regKey].aisLinked = Boolean(cleanPin);
              if (chosenDistrict) accs[regKey].district = chosenDistrict;
              if (chosenGender) { accs[regKey].gender = chosenGender; rememberGender([regKey, cleanPin && ('pin:' + cleanPin)], chosenGender); }
              rememberDistrict([regKey, cleanPin && ('pin:' + cleanPin)], chosenDistrict);
              saveUsers(accs);
              var curU = getCurrentUser();
              if (curU && curU.email === regKey) {
                curU.pin = cleanPin;
                rememberTeacher(accs[regKey]);
              }
              linkRememberedPin(accs[regKey]);
              if (typeof reportCourseRegistration === 'function') reportCourseRegistration(accs[regKey]);
              writePortalProfile({ name: accs[regKey].name || savedName, pin: cleanPin, district: chosenDistrict, school: accs[regKey].school || savedSchool, email: origRegVal, gender: chosenGender });
            }
          } finally {
            if (!getCurrentUser() && $('regEmail')) $('regEmail').value = origRegVal;
          }
          return;
        }

        // Login flow: the PIN is both the login and the password.
        event.preventDefault();
        var logErr = $('loginError');
        if (logErr) logErr.textContent = '';
        var rawLogin = $('loginEmail') ? $('loginEmail').value.trim() : '';
        var pass = legacyLogin && $('loginPass') ? $('loginPass').value : '';
        var normalizedLogin = normalizePin(rawLogin);
        var numericLogin = /^[0-9]+$/.test(normalizedLogin);
        var pinId = isStrictKyrgyzPin(rawLogin) ? normalizedLogin : '';
        var prof = readPortalProfile();

        if ((!legacyLogin || numericLogin) && !pinId) {
          if (logErr) logErr.textContent = txt('pinInvalid');
          if ($('loginEmail')) $('loginEmail').focus();
          return;
        }

        if (pinId || legacyLogin) {
          var accounts = users();
          var found = findAccountByIdentifier(accounts, pinId || rawLogin);
          if (!found && pinId) {
            try {
              var alias = await pinAlias(pinId);
              if (Object.prototype.hasOwnProperty.call(accounts, alias)) found = accounts[alias];
            } catch (e) {}
          }
          var storedPin = found ? normalizePin(found.pin || (isValidPin(found.email) ? found.email : '')) : '';
          var usePin = Boolean((pinId && (!pass || normalizePin(pass) === pinId)) ||
            (storedPin && isStrictKyrgyzPin(storedPin) && pass && normalizePin(pass) === storedPin));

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
          }

          if (!found && pinId && usePin && global.crossDevice && global.crossDevice.loginWithPinRemote) {
            var button = $('loginForm').querySelector('[type=submit]');
            if (button) button.disabled = true;
            if (logErr) logErr.textContent = txt('pinChecking');
            var remote;
            try {
              remote = await global.crossDevice.loginWithPinRemote(pinId, prof.pin === pinId ? realEmail(prof.email) : '');
            } finally {
              if (button) button.disabled = false;
            }
            if (logErr) logErr.textContent = '';
            if (remote.result === 'ok') found = remote.account;
            else if (remote.result === 'locked') {
              if (logErr) logErr.textContent = txt('locked');
              return;
            } else if (remote.result === 'bad' && !(prof.pin === pinId && prof.name)) {
              // Башка курста катталган болушу мүмкүн: төмөндө издөө уланат.
            }
          }

          if (!found && pinId && prof.pin === pinId && prof.name) {
            await signInWithPortalProfile(prof, logErr);
            return;
          }
          if (!found && pinId) {
            if (logErr) logErr.textContent = txt('pinChecking');
            var elsewhere = await lookupPinElsewhere(pinId);
            if (logErr) logErr.textContent = '';
            if (elsewhere) {
              await signInWithPortalProfile({name: elsewhere.name, pin: pinId, school: elsewhere.school, email: ''}, logErr);
              if (getCurrentUser()) noteAlreadyRegistered(logErr);
              return;
            }
          }
          if (!found && pinId) {
            if (typeof tab === 'function') tab('register');
            if ($('regPin')) $('regPin').value = pinId;
            if ($('regError')) $('regError').textContent = txt('pinRegisterHint');
            if ($('regName')) $('regName').focus();
            return;
          }
          if (found && (usePin || (pinId && !pass))) {
            var ok = await completeCourseSignIn(found, logErr);
            if (ok) {
              var current = users()[found.email] || found;
              writePortalProfile({name:current.name, pin:normalizePin(current.pin) || pinId, school:current.school, email:realEmail(current.email)});
              rememberTeacher(current);
              linkRememberedPin(current);
            }
            return;
          }
          if (found && pinId) {
            if ($('loginEmail')) $('loginEmail').value = found.email;
            try {
              await prevSubmitAuth(event, false);
            } finally {
              if (!getCurrentUser() && $('loginEmail')) $('loginEmail').value = rawLogin;
            }
            if (getCurrentUser()) {
              writePortalProfile(getCurrentUser());
              rememberTeacher(users()[getCurrentUser().email] || getCurrentUser());
            }
            return;
          }
        }

        // Legacy email/name login with the original password.
        await prevSubmitAuth(event, false);
        var activeU = getCurrentUser();
        if (activeU) {
          writePortalProfile(activeU);
          rememberTeacher(users()[activeU.email] || activeU);
        }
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

    function rememberTeacher(account) {
      if (!account) return;
      try {
        var stored = users()[account.email] || account;
        var pin = normalizePin(stored.pin || (isValidPin(stored.email) ? stored.email : ''));
        var previous = readJsonKey('chyi_pin_auth_v1', null);
        var same = previous && ((pin && previous.pin === pin) || (previous.account && previous.account === stored.email));
        if (previous && !same) {
          // Switching teachers must not restore another teacher's course session.
          for (var i = localStorage.length - 1; i >= 0; i--) {
            var k = localStorage.key(i);
            if (k && k.endsWith(':pinremember') && k !== KEYS.session + ':pinremember') localStorage.removeItem(k);
          }
        }
        localStorage.setItem('chyi_pin_auth_v1', JSON.stringify({
          active:true, pin:pin, name:stored.name || '', school:stored.school || '',
          email:realEmail(stored.email), account:stored.email || ''
        }));
        if (pin) localStorage.setItem('chyi_pin_last_v1', pin);
      } catch (e) {}
    }

    function linkRememberedPin(account) {
      if (!account || !global.crossDevice || !global.crossDevice.linkPin) return;
      setTimeout(function () { global.crossDevice.linkPin(users()[account.email] || account); }, 1200);
      setTimeout(function () { if (getCurrentUser() && getCurrentUser().email === account.email) global.crossDevice.linkPin(users()[account.email] || account); }, 6500);
    }

    // Hook openApp & saveData for portal sync + profile render
    if (typeof openApp === 'function') {
      var baseOpenApp = openApp;
      var wrappedOpenApp = function () {
        var r = baseOpenApp.apply(this, arguments);
        var curU = getCurrentUser();
        if (curU) {
          var prof = readPortalProfile();
          if (!curU.pin && prof.pin && ((prof.email && prof.email.toLowerCase() === String(curU.email || '').toLowerCase()))) curU.pin = prof.pin;
          rememberTeacher(users()[curU.email] || curU);
          linkRememberedPin(users()[curU.email] || curU);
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
        if (rawPin && (!isValidPin(cleanPin) ||
            (!isStrictKyrgyzPin(cleanPin) && cleanPin !== normalizePin((getCurrentUser() || {}).pin)))) {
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
          rememberTeacher(accounts[curU.email] || curU);
          linkRememberedPin(accounts[curU.email] || curU);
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

    incomingProfileOnLoad = String((global.location && global.location.hash) || '').indexOf('ais=') >= 0;
    consumeIncomingAisHash();
    if (incomingProfileOnLoad) {
      var incomingProfile = readPortalProfile();
      try { if (incomingProfile.pin) localStorage.setItem('chyi_pin_last_v1', incomingProfile.pin); } catch (e) {}
    }
    injectStyles();
    installDistrictSender();
    installGenderSender();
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

    ['loginTab', 'registerTab', 'courseRegister'].forEach(function (id) {
      var button = $(id);
      if (button) button.addEventListener('click', function () {
        var notice = $('accessNotice');
        if (notice && notice.dataset.accessKey === 'accessPending') clearAccessNotice();
      }, true);
    });

    if (typeof tab === 'function') {
      var baseTab = tab;
      tab = function () {
        var result = baseTab.apply(this, arguments);
        renderTextsAndQuickBox();
        return result;
      };
    }

    document.addEventListener('history:language', function () {
      renderTextsAndQuickBox();
      decorateActiveScreen();
    });
    document.addEventListener('history:screen', decorateActiveScreen);
    document.addEventListener('history:logout', function () {
      incomingProfileOnLoad = false;
      legacyLogin = false;
      ['regName','regPin','regDistrict','regSchool','regEmail','regPass','regConfirm','loginPass'].forEach(function (id) {
        if ($(id)) $(id).value = '';
      });
      if ($('regDistrict')) $('regDistrict').dataset.touched = '1';
      setTimeout(renderTextsAndQuickBox, 0);
    });
    if (getCurrentUser()) {
      rememberTeacher(users()[getCurrentUser().email] || getCurrentUser());
      decorateActiveScreen();
    } else {
      void autoEnterRemembered();
    }

    async function autoEnterRemembered() {
      var savedAuth = readJsonKey('chyi_pin_auth_v1', null);
      var prof = incomingProfileOnLoad ? readPortalProfile() : savedAuth;
      if (!prof || !prof.name || !isStrictKyrgyzPin(prof.pin)) return;
      if (!incomingProfileOnLoad) {
        try { if (localStorage.getItem('chyi_pin_logged_out_v1') === '1') return; } catch (e) { return; }
        if (!savedAuth || !savedAuth.active) return;
      }
      // A saved course session is restored by the course itself, including its access checks.
      try {
        if (sessionStorage.getItem(KEYS.session) || localStorage.getItem(KEYS.session + ':pinremember')) return;
      } catch (e) {}
      if (typeof authPending !== 'undefined' && authPending) return;

      var pin = normalizePin(prof.pin);
      var account = findAccountByIdentifier(users(), pin);
      if (!account) {
        var alias = await pinAlias(pin);
        account = users()[alias] || null;
      }
      if (account) {
        var entered = await completeCourseSignIn(account, $('loginError'), true);
        if (entered) writePortalProfile(account);
        return;
      }
      // Don't display a removed/pending account as a new automatic session.
      if (global.crossDevice && global.crossDevice.loginWithPinRemote) {
        var remote = await global.crossDevice.loginWithPinRemote(pin, realEmail(prof.email));
        if (getCurrentUser()) return;
        if (remote.result === 'ok') {
          if (await completeCourseSignIn(remote.account, $('loginError'), true)) writePortalProfile(remote.account);
          return;
        }
        if (remote.result === 'locked') return;
      }
      if (!getCurrentUser()) {
        var checkLoggedOut = false;
        try { checkLoggedOut = localStorage.getItem('chyi_pin_logged_out_v1') === '1'; } catch(e) {}
        if (!checkLoggedOut || incomingProfileOnLoad) await signInWithPortalProfile(Object.assign({}, prof), $('loginError'), true);
      }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(typeof window !== 'undefined' ? window : globalThis);
