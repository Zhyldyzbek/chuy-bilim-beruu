/* Эски каттоолорду тазалоо (2026-12-31): түзмөктө сакталган эски кирүү, профиль жана прогресс бир жолу өчүрүлөт. */
(function () {
  'use strict';
  var AUTH_EPOCH = '20261231wipe';
  var EPOCH_KEY = 'chyi_auth_epoch_v1';
  var EXACT = {
    'chyi_teacher_profile_v1': 1, 'chyi_teacher_profile': 1, 'chyi_portal_profile_v1': 1,
    'chyi_course_progress_v1': 1, 'chyi_cabinet_accounts_v1': 1, 'chyi_report_batch_v1': 1,
    'chyi_pin_auth_v1': 1, 'chyi_pin_last_v1': 1, 'chyi_pin_logged_out_v1': 1, 'chyi_pin_logout_generation_v1': 1
  };
  var PREFIXES = ['altynkazyk12_', 'balabakcha_', 'achd_', 'kitepkana_', 'inklyuziya_', 'chyi_course_prog_'];
  var COURSE_DATA = /^[a-z0-9_]+_(users_v1(:.*)?|session_v1(:.*)?|data_v1_.*|access_v1|admin_outbox_v1|admin_sent_v1)$/;
  function doomed(k) {
    if (!k || k === EPOCH_KEY) return false;
    if (EXACT[k]) return true;
    for (var i = 0; i < PREFIXES.length; i++) if (k.indexOf(PREFIXES[i]) === 0) return true;
    return COURSE_DATA.test(k);
  }
  function sweep(store) {
    var keys = [];
    for (var i = 0; i < store.length; i++) keys.push(store.key(i));
    keys.forEach(function (k) { if (doomed(k)) store.removeItem(k); });
  }
  try {
    if (localStorage.getItem(EPOCH_KEY) === AUTH_EPOCH) return;
    sweep(localStorage);
    try { sweep(sessionStorage); } catch (e) {}
    localStorage.setItem(EPOCH_KEY, AUTH_EPOCH);
  } catch (e) {}
})();
