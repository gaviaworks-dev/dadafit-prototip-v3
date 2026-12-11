/* ═══════════════════════════════════════════════════════════════════════
   FIT ADMIN · DADA HABER KABUĞU — küçük DOM uyarlamaları
   ───────────────────────────────────────────────────────────────────────
   Dada Haber panelinde sol ikon rayı yok (bkz. panel-haber.css §1).
   Ray gizlenince içindeki Gaviaworks imzası görünmez kalıyordu; DH'de
   imza menünün altında, "Çıkış"ın yanında durur (.sa-menu-foot .sa-sig).
   Bu betik yalnız imzayı oraya taşır; başka davranışa dokunmaz.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  function tasi() {
    var imza = document.querySelector('.panel-ray .panel-ray-imza');
    var alt = document.querySelector('.panel-menu .panel-menu-alt');
    if (imza && alt && !alt.contains(imza)) alt.appendChild(imza);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tasi);
  else tasi();
})();
