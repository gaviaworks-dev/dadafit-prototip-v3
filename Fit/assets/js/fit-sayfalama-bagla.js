/* =====================================================================
   SAYFALAMA · ADRES BAĞI + OTOMATİK BAĞLAMA  (fit-sayfalama-bagla.js)
   2026-12-11
   ---------------------------------------------------------------------
   KURAL (kullanıcı, 2026-12-11): liste ya da kart gösteren HER sayfada
   sayfalama bulunur; liste tek sayfaya sığsa da bileşen görünür
   (« ‹ 1 › » pasif + not satırı). Gastro tek sayfalık listede yalnız
   aktif "1" ve "1 tariften 1–1 arası gösteriliyor" notunu basıyor;
   Fit kural gereği ray'in tamamını pasif gösterir.

   Bileşen YENİ DEĞİL — kabuğun ortak sayfalaması:
     · *-v1 ailesi : `nav.pagi > button.pg` (fit-shell.css "SAYFALAMA",
                     motor FIT_PAGI · fit-shell.js)
     · fit-* ailesi: `nav.sayfalama > button.sayfa-dugme` + `.sayfalama-not`
                     (sayfaya gömülü kanon §8 — aynı ölçü). Bu ailede
                     fit-shell.js yüklenmediği için motorun aynısı burada
                     (`motor()`), yalnız sınıf adları ailenin kendisi.
   Köşe 16px her iki ailede fit-stil-uyum.css'ten.

   1) ELLE BAĞLAMA (süzgeç motoru olan sayfalar):
        var pagi = FIT_SAYFALAMA_BAGLA({
          kap, ust, sayfaBoy, birim, liste, ciz,  // FIT_PAGI ayarları
          param: 'sayfa'                          // adres parametresi; false → adres yok
        });
        pagi.yenile();  // süzgeç/sıralama/arama değişti → 1. sayfa
   2) OTOMATİK BAĞLAMA (işaretle, betik yazma):
        <div class="..." data-sayfala="12" data-sayfala-birim="salon">
          …öğeler…
        </div>
      Öznitelikler:
        data-sayfala          sayfa başı (zorunlu)
        data-sayfala-birim    nottaki ad ("8 salon · …")
        data-sayfala-oge      öğe seçicisi (varsayılan: doğrudan çocuklar)
        data-sayfala-param    adres parametresi (varsayılan "sayfa";
                              "0" → adrese yazılmaz — sayfada ikinci liste varsa)
        data-sayfala-yer      sayfalamanın ARDINA konacağı öğe (seçici; "^x" →
                              listenin en yakın x atası); varsayılan liste
                              (tbody'de tablonun kabı)
        data-sayfala-ayak     (fit-*) sayfalamayı `.kart-alt` ayağına sarar
      Liste boşsa (0 öğe) sayfalama gizlenir — sayfanın boş durumu konuşur.
      Sayfanın kendi süzgeci öğeyi `hidden` / `style.display` ile
      gizlerse sayılmaz; liste değişince (süzgeç, sıralama, yeniden
      çizim) 1. sayfaya dönülür. Liste gizlenirse (harita görünümü,
      boş durum) sayfalama da gizlenir.

   Adres: düğmeye basınca ?sayfa=N (pushState; geri tuşu çalışır) ·
   geri/ileri → adresteki sayfa · açılışta ?sayfa=N → o sayfa (window
   `load`a kadar yapılan yenile() çağrıları adresteki sayfayı korur;
   kabuğun süzgeç bileşeni adresteki süzgeçleri `load`da geri yüklüyor).
   ===================================================================== */
(function(){
  'use strict';
  var d = document;

  /* ---------- sınıf takımları ---------- */
  var SINIF = {
    pagi: { nav:'pagi', dugme:'pg', ok:'arrow', aktif:'active', nokta:'pg-dots', not:'pagi-note' },
    fit:  { nav:'sayfalama', dugme:'sayfa-dugme', ok:'ok', aktif:'aktif', nokta:'sayfa-nokta', not:'sayfalama-not' }
  };
  /* ---------- motor: FIT_PAGI'nin aynısı, sınıf adları seçilebilir ----------
     Kalemler « ‹ 1 2 … N › » · pencere aktifin iki yanı + ilk + son ·
     ray HER ZAMAN görünür (sonuç 0 değilse) · not satırı rayın içinde. */
  function motor(cfg, S){
    var kap = cfg.kap, boy = cfg.sayfaBoy || 12, birim = cfg.birim || 'kayıt', sayfa = 1;
    function toplam(n){ return Math.max(1, Math.ceil(n / boy)); }
    function pencere(a, son){
      var set = {}; [1, son, a - 1, a, a + 1].forEach(function(n){ if(n >= 1 && n <= son) set[n] = 1; });
      var l = Object.keys(set).map(Number).sort(function(x, y){ return x - y; }), c = [];
      for(var i = 0; i < l.length; i++){ if(i && l[i] - l[i-1] > 1) c.push('...'); c.push(l[i]); }
      return c;
    }
    function dugme(ic, o){
      var b = d.createElement('button');
      b.type = 'button';
      b.className = S.dugme + (o.ok ? ' ' + S.ok : '');
      b.innerHTML = ic;
      if(o.label) b.setAttribute('aria-label', o.label);
      if(o.aktif){ b.classList.add(S.aktif); b.setAttribute('aria-current', 'page'); }
      if(o.kapali) b.disabled = true;
      else if(o.git) b.addEventListener('click', function(){ git(o.git); });
      return b;
    }
    function ik(a){ return '<i class="fa-solid fa-' + a + '" aria-hidden="true"></i>'; }
    function ciz(){
      var hepsi = cfg.liste() || [], son = toplam(hepsi.length);
      if(sayfa > son) sayfa = son;
      var bas = (sayfa - 1) * boy;
      cfg.ciz(hepsi.slice(bas, bas + boy), hepsi);
      kap.innerHTML = '';
      if(hepsi.length){
        kap.appendChild(dugme(ik('angles-left'),   { ok:1, label:'İlk sayfa',     kapali: sayfa === 1,   git: 1 }));
        kap.appendChild(dugme(ik('chevron-left'),  { ok:1, label:'Önceki sayfa',  kapali: sayfa === 1,   git: sayfa - 1 }));
        pencere(sayfa, son).forEach(function(n){
          if(n === '...'){ var s = d.createElement('span'); s.className = S.nokta; s.textContent = '…'; s.setAttribute('aria-hidden', 'true'); kap.appendChild(s); return; }
          kap.appendChild(dugme(String(n), { aktif: n === sayfa, git: n, label: n + '. sayfa' }));
        });
        kap.appendChild(dugme(ik('chevron-right'), { ok:1, label:'Sonraki sayfa', kapali: sayfa === son, git: sayfa + 1 }));
        kap.appendChild(dugme(ik('angles-right'),  { ok:1, label:'Son sayfa',     kapali: sayfa === son, git: son }));
      }
      /* <span>: fit-* ailesinde `p{text-align-last:start}` notu sola yaslıyordu */
      var not = d.createElement('span');
      not.className = S.not;
      not.setAttribute('aria-live', 'polite');
      not.textContent = hepsi.length === 0 ? 'Sonuç yok'
        : hepsi.length + ' ' + birim + ' · ' + (bas + 1) + '–' + Math.min(bas + boy, hepsi.length) +
          ' gösteriliyor · sayfa ' + sayfa + ' / ' + son;
      kap.appendChild(not);
    }
    function git(n){
      sayfa = Math.min(Math.max(1, n), toplam((cfg.liste() || []).length));
      ciz();
      if(cfg.ust){
        var y = cfg.ust.getBoundingClientRect().top + window.scrollY - 120;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }
    }
    return { yenile: function(){ sayfa = 1; ciz(); }, git: git, ciz: ciz };
  }

  /* ---------- 1 · elle bağlama + adres ---------- */
  window.FIT_SAYFALAMA_BAGLA = function(cfg){
    var bos = { yenile:function(){}, git:function(){}, ciz:function(){} };
    if(!cfg || !cfg.kap) return bos;

    var PARAM = cfg.param === false ? null : (cfg.param || 'sayfa');
    var kap = cfg.kap, ust = cfg.ust || null;
    var m = {};
    for(var k in cfg) if(Object.prototype.hasOwnProperty.call(cfg, k)) m[k] = cfg[k];
    var takim = cfg.sinif || (kap.classList.contains('sayfalama') ? 'fit' : (typeof window.FIT_PAGI === 'function' ? 'shell' : 'pagi'));
    /* *-v1 ailesinde kabuk motoru (FIT_PAGI) — tek kaynak; diğerlerinde aynı motorun kopyası */
    var mot = takim === 'shell' ? window.FIT_PAGI(m) : motor(m, SINIF[takim] || SINIF.pagi);

    function oku(){
      if(!PARAM) return 1;
      var n = parseInt(new URLSearchParams(location.search).get(PARAM), 10);
      return n > 0 ? n : 1;
    }
    function yaz(n, yeniKayit){
      if(!PARAM) return;
      var p = new URLSearchParams(location.search);
      if(n > 1) p.set(PARAM, String(n)); else p['delete'](PARAM);
      var s = p.toString();
      var hedef = location.pathname + (s ? '?' + s : '') + location.hash;
      if(hedef === location.pathname + location.search + location.hash) return;
      history[yeniKayit ? 'pushState' : 'replaceState'](history.state, '', hedef);
    }
    function aktif(){
      var a = kap.querySelector('[aria-current="page"]');
      return a ? (parseInt(a.textContent, 10) || 1) : 1;
    }
    function sessiz(n){ m.ust = null; mot.yenile(); if(n > 1) mot.git(n); m.ust = ust; }

    var acilis = true, ilk = oku();
    function acilisBitti(){ setTimeout(function(){ acilis = false; }, 0); }
    if(d.readyState === 'complete') acilisBitti(); else window.addEventListener('load', acilisBitti);

    if(PARAM){
      kap.addEventListener('click', function(e){
        var b = e.target.closest ? e.target.closest('button') : null;
        if(!b || b.disabled) return;
        var n = aktif();
        if(n !== oku()) yaz(n, true);
      });
      window.addEventListener('popstate', function(){ sessiz(oku()); });
    }

    return {
      yenile: function(){
        if(acilis){ sessiz(ilk); yaz(aktif(), false); return; }
        mot.yenile(); yaz(1, false);
      },
      git: function(n){ mot.git(n); yaz(aktif(), true); },
      ciz: mot.ciz
    };
  };

  /* ---------- 2 · otomatik bağlama: [data-sayfala] ---------- */
  var DISI = 'fit-sayfa-disi';
  function stilEkle(){
    if(d.getElementById('fitSayfaDisiStil')) return;
    var st = d.createElement('style'); st.id = 'fitSayfaDisiStil';
    st.textContent = '.' + DISI + '{display:none !important}';
    (d.head || d.documentElement).appendChild(st);
  }

  function otoBagla(liste){
    if(liste.__fitSayfala) return; liste.__fitSayfala = 1;
    var boy = parseInt(liste.getAttribute('data-sayfala'), 10) || 12;
    var birim = liste.getAttribute('data-sayfala-birim') || 'kayıt';
    var ogeSec = liste.getAttribute('data-sayfala-oge');
    var param = liste.getAttribute('data-sayfala-param');
    var yerSec = liste.getAttribute('data-sayfala-yer');
    /* fit-* ailesi kabuğu gömülü taşır, fit-shell.js yüklenmez */
    var fitAile = !d.querySelector('script[src*="fit-shell.js"]');

    /* yer: tbody → tablonun kaydırma kabı; aksi hâlde listenin kendisi */
    var yer = yerSec ? (yerSec.charAt(0) === '^' ? liste.closest(yerSec.slice(1)) : d.querySelector(yerSec)) : null;
    if(!yer){
      yer = liste;
      if(liste.tagName === 'TBODY' || liste.tagName === 'TABLE'){
        var t = liste.closest('table'); yer = t;
        var ust = t.parentElement;
        if(ust && ust.children.length === 1) yer = ust;   /* .tablo-kap gibi tek çocuklu kap */
      }
    }
    var nav = d.createElement('nav');
    nav.className = fitAile ? 'sayfalama' : 'pagi';
    nav.setAttribute('aria-label', 'Sayfalama');
    /* kart ayağı: fit-* kartında sayfalama `.kart-alt` içinde durur (kanon §S11) */
    var sar = nav;
    if(liste.hasAttribute('data-sayfala-ayak')){ sar = d.createElement('div'); sar.className = 'kart-alt'; sar.appendChild(nav); }
    yer.parentNode.insertBefore(sar, yer.nextSibling);

    function ogeler(){
      return ogeSec ? Array.prototype.slice.call(liste.querySelectorAll(ogeSec))
                    : Array.prototype.slice.call(liste.children).filter(function(c){ return c.tagName !== 'TEMPLATE' && c.tagName !== 'SCRIPT'; });
    }
    /* sayfanın kendi süzgecinin gizlediği öğe sayılmaz */
    function gorunur(){
      var l = ogeler();
      l.forEach(function(c){ c.classList.remove(DISI); });
      return l.filter(function(c){ return !c.hidden && c.style.display !== 'none' && getComputedStyle(c).display !== 'none'; });
    }
    var izle, bos = false;
    var pagi = window.FIT_SAYFALAMA_BAGLA({
      kap: nav, ust: liste, sayfaBoy: boy, birim: birim,
      sinif: fitAile ? 'fit' : (typeof window.FIT_PAGI === 'function' ? 'shell' : 'pagi'),
      param: param === '0' ? false : (param || 'sayfa'),
      liste: gorunur,
      ciz: function(goster, hepsi){
        hepsi.forEach(function(c){ if(goster.indexOf(c) < 0) c.classList.add(DISI); });
        /* hiç öğe yoksa sayfanın kendi boş durumu konuşur; sayfalama gizlenir */
        bos = hepsi.length === 0; if(sar) esle();
        if(izle) izle.takeRecords();   /* kendi değişikliğimiz süzgeç sayılmasın */
      }
    });
    function kapGizli(){ return liste.hidden || getComputedStyle(liste).display === 'none'; }
    function esle(){ var g = bos || kapGizli(); sar.hidden = g; sar.style.display = g ? 'none' : ''; }

    var bekliyor = false;
    function degisti(kayitlar){
      var l = ogeler();
      function ogeMi(n){ return n && n.nodeType === 1 && (l.indexOf(n) > -1 || (ogeSec && (n.matches(ogeSec) || n.querySelector(ogeSec)))); }
      var ilgili = kayitlar.some(function(r){
        if(r.type === 'childList'){
          if(r.target === liste) return true;
          return Array.prototype.some.call(r.addedNodes, ogeMi) || Array.prototype.some.call(r.removedNodes, ogeMi);
        }
        if(l.indexOf(r.target) < 0) return false;          /* kart içi değişiklik (kaydet vb.) sayılmaz */
        if(r.attributeName === 'class'){
          var once = (r.oldValue || '').split(/\s+/).filter(function(c){ return c && c !== DISI; }).join(' ');
          var simdi = Array.prototype.filter.call(r.target.classList, function(c){ return c !== DISI; }).join(' ');
          return once !== simdi;
        }
        return true;
      });
      esle();
      if(!ilgili || bekliyor) return;
      bekliyor = true;
      Promise.resolve().then(function(){ bekliyor = false; pagi.yenile(); if(izle) izle.takeRecords(); });
    }
    izle = new MutationObserver(degisti);
    pagi.yenile();
    esle();
    izle.observe(liste, { childList:true, subtree:true, attributes:true, attributeOldValue:true, attributeFilter:['hidden','style','class'] });
    /* liste dışarıdan gizlenirse (üst kap / görünüm değişimi) */
    if(liste.parentElement) new MutationObserver(esle).observe(liste.parentElement, { attributes:true, attributeFilter:['hidden','style','class'] });
  }

  function otoTara(){
    stilEkle();
    Array.prototype.forEach.call(d.querySelectorAll('[data-sayfala]'), otoBagla);
  }
  window.FIT_SAYFALAMA_OTO = otoTara;
  if(d.readyState === 'loading') d.addEventListener('DOMContentLoaded', otoTara); else otoTara();
})();
