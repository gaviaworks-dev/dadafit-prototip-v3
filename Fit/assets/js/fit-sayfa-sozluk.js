/* =====================================================================
   SPOR SÖZLÜĞÜ · SAYFALAMA  (sozluk-v1.html)  — revize 10, 2026-12-11

   REFERANS: dadagastro.com/mutfak-sozlugu (canlı, okuma) — ölçüldü:
   sayfa başına 54 terim ("763 terimden 1–54 arası gösteriliyor"),
   süzgeç/arama değişince 1. sayfaya dönülüyor, sayfa adreste duruyor.

   MOTOR: kabuğun ortak sayfalaması `FIT_PAGI` (fit-shell.js) —
   `nav.pagi > button.pg`, biçim fit-shell.css "SAYFALAMA" + fit-stil-uyum.css.
   Burada yeni sınıf/bileşen YOK; yalnız sözlüğe bağlantı var.

   NASIL BAĞLANIYOR: sayfanın kendi liste betiği (satır içi, `ciz()`)
   DEĞİŞTİRİLMEDİ. Harf ∧ kategori ∧ arama sonucu yine o betikte; o her
   çizimde #szList'i baştan basıyor. Bu dosya #szList'i izliyor
   (MutationObserver), her yeni çizimde motoru 1. sayfadan yeniliyor ve
   yalnız o sayfanın 54 satırını görünür bırakıyor (`.sz-gizli`).
   Sayfa adreste ?sayfa= olarak duruyor (sayfanın Türkçe parametre
   düzeni: ?harf= ?kategori= ?q=). Süzgeç tıklaması adresi ?sayfa=
   olmadan yeniden yazdığı için yeni çizim 1. sayfadan başlıyor; geri
   tuşunda / doğrudan bağlantıda adresteki sayfa geri geliyor.
   ===================================================================== */
(function(){
  'use strict';
  var BOY  = 54;                          /* referanstan ölçüldü */
  var list = document.getElementById('szList');
  var kap  = document.getElementById('szPagi');
  if(!list || !kap || typeof window.FIT_PAGI !== 'function') return;

  function sayfaOku(){
    var n = parseInt(new URLSearchParams(location.search).get('sayfa'), 10);
    return n > 0 ? n : 1;
  }
  function adresYaz(n){
    var p = new URLSearchParams(location.search);
    if(n > 1) p.set('sayfa', String(n)); else p['delete']('sayfa');
    var s = p.toString();
    history.pushState(history.state, '', location.pathname + (s ? '?' + s : ''));
  }

  var pagi = window.FIT_PAGI({
    kap: kap,
    sayfaBoy: BOY,
    birim: 'terim',
    ust: document.querySelector('.sz-body'),
    liste: function(){ return Array.prototype.slice.call(list.querySelectorAll('.sz-item')); },
    ciz: function(goster, hepsi){
      hepsi.forEach(function(el){ el.classList.toggle('sz-gizli', goster.indexOf(el) < 0); });
    }
  });

  /* motorun düğmesi sayfayı değiştirdikten sonra adrese yaz.
     Düğmenin kendi dinleyicisi önce çalışıyor (motor kabı yeniden basıyor),
     olay yine de kaba kadar kabarıyor. */
  kap.addEventListener('click', function(e){
    if(!e.target.closest('.pg')) return;
    /* açık kalmış satır başka sayfada saklanmasın */
    list.querySelectorAll('.sz-item.open.sz-gizli .sz-row').forEach(function(b){ b.click(); });
    var akt = kap.querySelector('.pg.active');
    var n = akt ? parseInt(akt.textContent, 10) : 1;
    if(n !== sayfaOku()) adresYaz(n);
  });

  function uygula(){
    pagi.yenile();
    var n = sayfaOku();
    if(n > 1) pagi.git(n);
  }

  /* sayfanın betiği #szList'i her çizdiğinde yeniden uygula */
  new MutationObserver(uygula).observe(list, { childList: true });
  uygula();
})();
