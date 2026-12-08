/* Информатика курсу: taryh/js/21-language-switch.js файлынан build_inf.py менен түзүлгөн. Түздөн-түз оңдобоңуз. */
/* Түпнуска скрипттен көчүрүлгөн (21-language-switch.js). */
/* Segmented flags control: reuse the existing fully functional language switch. */
(function(){
  function updateSegments(){
    const native=document.getElementById('langAuth');
    if(!native)return;
    const active=native.value==='ru'?'ru':'ky';
    document.querySelectorAll('.language-choice').forEach(button=>{
      button.setAttribute('aria-pressed',String(button.dataset.language===active));
    });
  }
  document.querySelectorAll('.language-choice').forEach(button=>{
    button.addEventListener('click',()=>{
      const select=document.getElementById(button.closest('#app')?'langApp':'langAuth');
      select.value=button.dataset.language;
      select.dispatchEvent(new Event('change',{bubbles:true}));
      updateSegments();
    });
  });
  document.querySelectorAll('#settingLanguage,#langAuth,#langApp').forEach(sel=>{
    sel.addEventListener('change',updateSegments);
  });
  updateSegments();
})();
