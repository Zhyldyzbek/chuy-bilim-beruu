/* Информатика курсу: taryh/js/50-account-recovery.js файлынан build_inf.py менен түзүлгөн. Түздөн-түз оңдобоңуз. */
/* Түпнуска скрипттен көчүрүлгөн (50-account-recovery.js). */
(() => {
  const text = {
    ky: {
      open: 'Логинди же сыр сөздү унуттуңузбу?',
      title: 'Аккаунтту калыбына келтирүү',
      close: 'Жабуу',
      localHelp: 'Профилде сактаган калыбына келтирүү кодуңузду жазыңыз. Код ушул браузердеги аккаунтко гана жарайт. Сервер аркылуу сыр сөз алмаштырылбайт.',
      email: 'Электрондук почта',
      noAccount: 'Бул браузерде бул почта менен аккаунт жок. Катталган браузерди колдонуңуз же администрацияга кайрылыңыз.',
      notAllowed: 'Бул курста сыр сөз сервер аркылуу жаңыртылбайт. Профилде түзгөн калыбына келтирүү кодун колдонуңуз.',
      removed: 'Каттооңузду администратор өчүрдү. Сыр сөздү жаңыртууга болбойт.',
      shortPassword: 'Сыр сөз кеминде 8 белгиден турушу керек.',
      serverHelp: 'Администрацияга кат жазыңыз. Аккаунт текшерилгенден кийин берилген бир жолку код менен жаңы сыр сөз коюңуз.',
      mail: 'Администрацияга кат жазуу',
      subject: 'Сүрөт искусство жана технология курсуна кирүүнү калыбына келтирүү',
      body: 'Саламатсызбы! Сүрөт искусство жана технология мугалимдеринин курсундагы аккаунтума кирүүгө жардам бериңиз.\n\nАты-жөнүм: \nМектебим же аймагым: \nКаттоодо колдонгон электрондук почтам (эсимде болсо): \nКөйгөйдүн сүрөттөлүшү: ',
      code: 'Калыбына келтирүү коду (эгер бар болсо)',
      newPassword: 'Жаңы сыр сөз (кеминде 8 белги)',
      repeat: 'Жаңы сыр сөздү кайталаңыз',
      save: 'Сыр сөздү жаңыртуу',
      mismatch: 'Эки сыр сөз дал келген жок.',
      done: 'Сыр сөз жаңырды. Жаңы сыр сөз менен кириңиз.',
      setupTitle: 'Калыбына келтирүү коду',
      setupHelp: 'Кодду коопсуз жерге сактаңыз. Логин же сыр сөз унутулса, ошол эле браузерде жаңы сыр сөз коё аласыз. Жаңы код мурункусун алмаштырат.',
      currentPassword: 'Учурдагы сыр сөз',
      generate: 'Жаңы код түзүү',
      keepCode: 'Кодду сактап коюңуз',
      copy: 'Көчүрүү',
      copied: 'Код көчүрүлдү.',
      choose: 'Кодду белгилеп, көчүрүп алыңыз.',
      passwordError: 'Учурдагы сыр сөз туура эмес.',
    },
    ru: {
      open: 'Забыли логин или пароль?',
      title: 'Восстановление доступа',
      close: 'Закрыть',
      localHelp: 'Введите код восстановления из профиля. Код действует только для учётной записи в этом браузере. Пароль через сервер не меняется.',
      email: 'Электронная почта',
      noAccount: 'В этом браузере нет учётной записи с этой почтой. Откройте браузер, где вы регистрировались, или напишите администрации.',
      notAllowed: 'В этом курсе пароль не меняется через сервер. Используйте код восстановления, созданный в профиле.',
      removed: 'Администратор удалил вашу регистрацию. Сменить пароль нельзя.',
      shortPassword: 'Пароль должен содержать не менее 8 символов.',
      serverHelp: 'Напишите администратору. После проверки учётной записи используйте выданный одноразовый код и задайте новый пароль.',
      mail: 'Написать администратору',
      subject: 'Восстановление доступа к курсу изобразительного искусства и технологии',
      body: 'Здравствуйте! Помогите восстановить доступ к моей учётной записи на курсе для учителей изобразительного искусства и технологии.\n\nИмя и фамилия: \nШкола или район: \nПочта при регистрации (если помню): \nОписание проблемы: ',
      code: 'Код восстановления (если есть)',
      newPassword: 'Новый пароль (не менее 8 символов)',
      repeat: 'Повторите новый пароль',
      save: 'Обновить пароль',
      mismatch: 'Пароли не совпадают.',
      done: 'Пароль обновлён. Войдите с новым паролем.',
      setupTitle: 'Код восстановления',
      setupHelp: 'Сохраните код в безопасном месте. С его помощью можно задать новый пароль в этом браузере, если вы забудете логин или пароль. Новый код заменяет предыдущий.',
      currentPassword: 'Текущий пароль',
      generate: 'Создать новый код',
      keepCode: 'Сохраните этот код',
      copy: 'Скопировать',
      copied: 'Код скопирован.',
      choose: 'Выделите и скопируйте код вручную.',
      passwordError: 'Текущий пароль неверен.',
    },
  };

  const dialog = $('recoveryDialog');
  const form = $('recoveryForm');
  const setupForm = $('localRecoveryForm');
  const messages = () => text[document.documentElement.lang] ?? text.ky;
  const supportEmail = $('recoveryAddress').textContent.trim();
  let nextFocus = null;

  function updateRecoveryLanguage() {
    const copy = messages();
    document.querySelectorAll('[data-recovery-copy]').forEach(el => {
      el.textContent = copy[el.dataset.recoveryCopy];
    });
    $('recoveryClose').setAttribute('aria-label', copy.close);
    $('recoveryHelp').textContent = serverMode ? copy.serverHelp : copy.localHelp;
    $('recoveryMail').href = `mailto:${supportEmail}?subject=${encodeURIComponent(copy.subject)}&body=${encodeURIComponent(copy.body)}`;
  }

  function clearSetup() {
    setupForm.reset();
    $('localRecoveryCode').value = '';
    $('localRecoveryOutput').hidden = true;
    $('localRecoveryStatus').textContent = '';
  }

  async function codeDigest(code) {
    const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code));
    return Array.from(new Uint8Array(buffer), n => n.toString(16).padStart(2, '0')).join('');
  }

  function updateBrowserAccounts(action) {
    return withBrowserAccounts(action);
  }

  async function recoverBrowserAccount(code, password) {
    const digest = await codeDigest(code);
    if (!Object.values(users()).some(account => account.recoveryDigest === digest)) {
      throw Error('recoveryInvalid');
    }
    const salt = randomSalt();
    const hash = await passwordHash(password, salt);
    return updateBrowserAccounts(() => {
      const accounts = users();
      const account = Object.values(accounts).find(item => item.recoveryDigest === digest);
      if (!account) throw Error('recoveryInvalid');
      const updated = {...account, salt, hash, sessionEpoch:randomSalt()};
      delete updated.recoveryDigest;
      accounts[account.email] = updated;
      saveUsers(accounts);
      return {email:account.email};
    });
  }

  function recoveryFailure(key) {
    const error = new Error(key);
    error.recoveryMessage = messages()[key] || '';
    return error;
  }

  function clearResetPermission(email, registration) {
    const payload = {registration, action: 'clear-reset', email: normalizeEmail(email)};
    if (payload.action !== 'clear-reset' || !payload.email.includes('@')) throw new Error('missing');
    if (Object.keys(payload).some(key => /pass|pwd|salt|hash|recovery|secret|token|credential|digest/i.test(key))) {
      throw new Error('sensitive');
    }
    const url = new URL(String(HISTORY_ADMIN_WEB_APP_URL || '').trim());
    if (url.protocol !== 'https:') throw new Error('accessUnconfirmed');
    return new Promise((resolve, reject) => {
      const name = 'informatika-reset-clear-' + crypto.randomUUID();
      const frame = document.createElement('iframe');
      frame.name = name;
      frame.setAttribute('name', name);
      frame.setAttribute('aria-hidden', 'true');
      frame.tabIndex = -1;
      frame.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none';
      const post = document.createElement('form');
      post.method = 'POST';
      post.action = url.href;
      post.target = name;
      post.enctype = 'application/x-www-form-urlencoded';
      post.acceptCharset = 'UTF-8';
      post.hidden = true;
      post.setAttribute('aria-hidden', 'true');
      post.dataset.userContent = '';
      post.referrerPolicy = 'no-referrer';
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = 'payload';
      input.value = JSON.stringify(payload);
      post.append(input);
      let phase = 0;
      let settled = false;
      const timer = setTimeout(() => finish(false), 15000);
      function finish(ok) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        frame.remove();
        post.remove();
        if (ok) resolve();
        else reject(new Error('accessUnconfirmed'));
      }
      frame.addEventListener('error', () => finish(false));
      frame.addEventListener('load', () => {
        phase += 1;
        if (phase === 1) post.submit();
        else finish(true);
      });
      document.body.append(frame, post);
    });
  }

  async function resetWithAdminPermission(email, password) {
    const original = users()[email];
    if (!email.includes('@')) throw recoveryFailure('noAccount');
    if (!original) {
      // Бул түзмөктө аккаунт жок: админ уруксат берсе, сервер аркылуу жаңы сыр сөз коюлат (түзмөктөр аралык кирүү).
      const remote = await window.crossDevice?.resetWithoutLocal?.(email, password);
      if (!remote || remote.status === 'none') throw recoveryFailure('noAccount');
      if (remote.status === 'removed') throw recoveryFailure('removed');
      if (remote.status === 'denied') throw recoveryFailure('notAllowed');
      if (remote.status !== 'ok') throw Error('accessUnconfirmed');
      return {email: remote.email};
    }
    const permission = await readResetPermission(email, original.registration);
    if (permission === 'removed') throw recoveryFailure('removed');
    if (permission !== 'allowed') throw recoveryFailure('notAllowed');
    const salt = randomSalt();
    const hash = await passwordHash(password, salt);
    const savedEmail = await updateBrowserAccounts(() => {
      const accounts = users();
      const account = accounts[email];
      if (!account) throw recoveryFailure('noAccount');
      if (account.hash !== original.hash || account.registration !== original.registration) throw recoveryFailure('notAllowed');
      accounts[email] = {...account, salt, hash, sessionEpoch: randomSalt()};
      saveUsers(accounts);
      return account.email;
    });
    try { await window.crossDevice?.afterLocalReset?.(savedEmail, salt, hash, original.registration); }
    catch { /* Серверге жазуу кийинки кирүүдө кайра аракет кылынат. */ }
    try { await clearResetPermission(savedEmail, original.registration); }
    catch { /* The new password is already stored. The sheet permission can remain. */ }
    return {email: savedEmail};
  }

  const recoveryOpen = $('recoveryOpen');
  if (recoveryOpen) recoveryOpen.onclick = () => {
    if (user || authPending || dialog.open) return;
    const typed = $('loginEmail').value.trim();
    form.reset();
    if (typed.includes('@')) $('recoveryEmail').value = typed;
    $('recoveryError').textContent = '';
    dialog.showModal();
    $('recoveryEmail').focus();
  };
  $('recoveryClose').onclick = () => dialog.close();
  dialog.addEventListener('close', () => {
    form.reset();
    (nextFocus ?? recoveryOpen)?.focus();
    nextFocus = null;
  });

  form.onsubmit = async event => {
    event.preventDefault();
    const code = $('recoveryCode').value.replace(/[\s-]+/g, '').toLowerCase();
    const email = normalizeEmail($('recoveryEmail').value);
    const password = $('recoveryPassword').value;
    const error = $('recoveryError');
    error.textContent = '';
    if (password.length < 8) {
      error.textContent = messages().shortPassword;
      return;
    }
    if (password !== $('recoveryRepeat').value) {
      error.textContent = messages().mismatch;
      return;
    }
    const button = form.querySelector('[type=submit]');
    button.disabled = true;
    try {
      let result;
      if (code) {
        if (!/^[a-f0-9]{32}$/.test(code)) throw Error('recoveryInvalid');
        result = serverMode ? await request('recover', 'POST', {code, password}) :
          await recoverBrowserAccount(code, password);
      } else if (serverMode) {
        throw Error('recoveryInvalid');
      } else {
        result = await resetWithAdminPermission(email, password);
      }
      $('loginEmail').value = result.email;
      nextFocus = $('loginPass');
      dialog.close();
      showToast(messages().done);
    } catch (failure) {
      error.textContent = failure.recoveryMessage || authError(failure);
    } finally {
      button.disabled = false;
    }
  };

  $('localRecoverySetup').hidden = serverMode;
  setupForm.onsubmit = async event => {
    event.preventDefault();
    if (serverMode || !user) return;
    const email = user.email;
    const saved = users()[email];
    if (!saved) return;
    const password = $('localRecoveryPassword').value;
    clearSetup();
    const button = setupForm.querySelector('[type=submit]');
    const status = $('localRecoveryStatus');
    button.disabled = true;
    try {
      if (await passwordHash(password, saved.salt) !== saved.hash) {
        status.textContent = messages().passwordError;
        return;
      }
      const code = randomSalt();
      const digest = await codeDigest(code);
      await updateBrowserAccounts(() => {
        const accounts = users();
        if (!user || user.email !== email || user.sessionEpoch !== saved.sessionEpoch ||
            accounts[email]?.hash !== saved.hash || screen !== 'profile') throw Error('signedOut');
        accounts[email].recoveryDigest = digest;
        saveUsers(accounts);
      });
      $('localRecoveryCode').value = code;
      $('localRecoveryOutput').hidden = false;
      $('localRecoveryCode').focus();
      $('localRecoveryCode').select();
    } catch (failure) {
      status.textContent = authError(failure);
    } finally {
      button.disabled = false;
    }
  };
  $('copyRecoveryCode').onclick = async () => {
    if (await copyText($('localRecoveryCode').value)) {
      $('localRecoveryStatus').textContent = messages().copied;
    } else {
      $('localRecoveryCode').focus();
      $('localRecoveryCode').select();
      $('localRecoveryStatus').textContent = messages().choose;
    }
  };
  window.addEventListener('storage', event => {
    if (!serverMode && event.key === KEYS.users && user &&
        users()[user.email]?.sessionEpoch !== user.sessionEpoch) void logout();
  });
  document.addEventListener('history:logout', clearSetup);
  document.addEventListener('history:screen', () => { if (screen !== 'profile') clearSetup(); });
  document.addEventListener('history:language', updateRecoveryLanguage);
  updateRecoveryLanguage();
})();
