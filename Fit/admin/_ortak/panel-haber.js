/* ═══════════════════════════════════════════════════════════════════════
   FIT ADMIN · DADA HABER KABUĞU — DOM uyarlamaları (panel-haber.css ile)
   ───────────────────────────────────────────────────────────────────────
   Kural (2026-12-11): Fit panelleri Dada Haber paneliyle birebir; tek fark
   renk ve logo. Kaynak davranış: dadahaber.com/varliklar/panel/cekirdek/js
   (kabuk.js §gruplar, bilesen.js §aracKur). Kanon (kanon/admin-kit.js) ve
   sayfa betikleri değiştirilmez; burada yalnız yerleşim kurulur, mevcut
   düğmeler TAŞINIR ya da vekil düğmeyle TIKLANIR (dinleyicileri korunur).
   Antrenör paneli de bu dosyayı bağlar.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var doc = document;
  function hazir(fn) { if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', fn); else fn(); }
  function ek(etiket, sinif, html) { var e = doc.createElement(etiket); if (sinif) e.className = sinif; if (html) e.innerHTML = html; return e; }

  /* ── 1 · Gaviaworks imzası menü altına (DH .sa-menu-foot .sa-sig) ── */
  function imzaTasi() {
    var imza = doc.querySelector('.panel-ray .panel-ray-imza');
    var alt = doc.querySelector('.panel-menu .panel-menu-alt');
    if (imza && alt && !alt.contains(imza)) alt.appendChild(imza);
  }

  /* ── 2 · Menü grupları: katlanır, ok simgeli; etkin grup hep açık,
         durum hatırlanır (DH kabuk.js "gruplar · K3"). Başlıktaki sıra
         numarası ("01 Genel") DH'de yok, düşer. ── */
  var MENU_ANAHTAR = 'dh-menu-kapali';
  function menuGruplari() {
    var govde = doc.querySelector('.panel-menu-govde');
    if (!govde || govde.hasAttribute('data-dh-grup')) return;
    govde.setAttribute('data-dh-grup', '');
    var kapali = [];
    try { kapali = JSON.parse(localStorage.getItem(MENU_ANAHTAR) || '[]'); } catch (h) {}
    var burasi = location.pathname.split('/').pop();
    var ic = null;
    [].slice.call(govde.children).forEach(function (el) {
      if (el.classList.contains('panel-menu-bolum')) {
        var ad = el.textContent.trim().replace(/^\d+\s+/, '');
        var g = ek('div', 'dh-mgrp'); g.setAttribute('data-grup', ad);
        var b = ek('button', 'panel-menu-bolum dh-msec', '<span></span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i>');
        b.type = 'button'; b.firstChild.textContent = ad;
        var liste = ek('div', 'dh-mgrp-list'); ic = ek('div'); liste.appendChild(ic);
        liste.id = 'dhGrup' + govde.querySelectorAll('.dh-mgrp').length;
        b.setAttribute('aria-controls', liste.id);
        g.appendChild(b); g.appendChild(liste);
        govde.insertBefore(g, el); el.remove();
        return;
      }
      if (ic && el.matches('a.panel-menu-link, .panel-menu-link')) ic.appendChild(el);
    });
    govde.querySelectorAll('.dh-mgrp').forEach(function (g) {
      var b = g.querySelector('.dh-msec');
      var etkin = [].some.call(g.querySelectorAll('a.panel-menu-link'), function (a) {
        return a.getAttribute('aria-current') === 'page' || a.classList.contains('aktif') ||
               (a.getAttribute('href') || '').split('?')[0] === burasi;
      });
      g.classList.toggle('dh-etkin', etkin);
      function durum(kapat) {
        if (etkin) kapat = false;
        g.classList.toggle('dh-kapali', kapat);
        b.setAttribute('aria-expanded', kapat ? 'false' : 'true');
        g.querySelectorAll('.dh-mgrp-list a').forEach(function (a) { a.tabIndex = kapat ? -1 : 0; });
      }
      durum(kapali.indexOf(g.getAttribute('data-grup')) > -1);
      b.addEventListener('click', function () {
        if (etkin || doc.body.classList.contains('panel-katli')) return;
        durum(!g.classList.contains('dh-kapali'));
        var k = [].map.call(govde.querySelectorAll('.dh-mgrp.dh-kapali'), function (x) { return x.getAttribute('data-grup'); });
        try { localStorage.setItem(MENU_ANAHTAR, JSON.stringify(k)); } catch (h) {}
      });
    });
  }

  /* ── 3 · Liste araç satırı (DH .filter-bar.kb-arac) ────────────────
     · Kartın hemen üstündeki DURUM sekmeleri (hepsi aynı panoyu gösteren
       sekme listesi = süzen sekmeler) kartın içine, araç satırının soluna
       çip olarak girer. Ayrı panolar açan sekmeler yerinde kalır.
     · Sağda arama, süzgeçler, kolonlar. İkiden çok süzgeç "Filtreler"
       penceresinde toplanır (DH kuralı); seçenekler asıl süzgeç
       düğmelerine vekildir — süzme kitte kalır.
     · Sığmazsa sırayla: Filtreler → arama ikona → çipler "Diğer"e →
       en dar kip: tüm çipler seçili çipin adıyla tek açılır düğmede. */
  var aracNo = 0;
  function suzenSekmeler(sek) {
    var t = [].slice.call(sek.querySelectorAll('[role="tab"], .sekme'));
    if (t.length < 2) return false;
    var p = t.map(function (x) { return x.getAttribute('aria-controls'); }).filter(Boolean);
    return p.filter(function (x, i) { return p.indexOf(x) === i; }).length <= 1;
  }
  /* açılır yüzey ekrandan taşmasın: önce CSS konumu, sonra 8px pay içinde kaydır */
  function sigdirYuzey(m) {
    m.style.left = ''; m.style.right = '';
    var r = m.getBoundingClientRect(), cs = getComputedStyle(m);
    if (r.left < 8) {
      if (cs.right !== 'auto') m.style.right = (parseFloat(cs.right) - (8 - r.left)) + 'px';
      else m.style.left = (parseFloat(cs.left) + (8 - r.left)) + 'px';
    } else if (r.right > innerWidth - 8) {
      if (cs.left !== 'auto') m.style.left = (parseFloat(cs.left) - (r.right - innerWidth + 8)) + 'px';
      else m.style.right = (parseFloat(cs.right) + (r.right - innerWidth + 8)) + 'px';
    }
  }
  function aracKur(cubuk) {
    if (cubuk.classList.contains('dh-arac')) return;
    var kart = cubuk.closest('.kart');
    if (!kart || cubuk.parentElement !== kart && !cubuk.parentElement.matches('.kart > *')) return;
    var n = ++aracNo;
    cubuk.classList.add('dh-arac');

    /* durum çipleri */
    /* (a) kartın hemen önündeki süzen sekmeler, ya da (b) araç satırının
       İÇİNDEKİ `.sekmeler` (antrenör listeleri; bir kartta iki araç satırı olabilir) */
    var sek = null, once = kart.previousElementSibling;
    if (once && once.matches('.sekmeler:not([data-dh-sekme])') && suzenSekmeler(once)) sek = once;
    if (!sek) { var ic = cubuk.querySelector(':scope > .sekmeler:not([data-dh-sekme])'); if (ic && suzenSekmeler(ic)) sek = ic; }
    var sekmeler = [];
    if (sek) {
      sek.classList.add('dh-cipler');
      if (sek.parentNode !== cubuk || cubuk.firstElementChild !== sek) cubuk.insertBefore(sek, cubuk.firstChild);
      sekmeler = [].slice.call(sek.querySelectorAll('.sekme'));
      /* sekmeyi yeniden tıklayınca seçili çipin adı Diğer'de güncellenir */
      sekmeler.forEach(function (s) {
        if (!s.querySelector('.dh-ad')) {
          [].slice.call(s.childNodes).forEach(function (x) {
            if (x.nodeType === 3 && x.nodeValue.trim()) { var sp = ek('span', 'dh-ad'); sp.textContent = x.nodeValue.trim(); s.replaceChild(sp, x); }
          });
        }
      });
    }
    var diger = ek('div', 'dh-diger');
    diger.hidden = true;
    diger.innerHTML = '<button type="button" class="dh-cip" aria-haspopup="true" aria-expanded="false" aria-controls="dhDiger' + n + '"><span>Diğer</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>' +
                      '<div class="dh-diger-menu" id="dhDiger' + n + '" role="menu" hidden></div>';
    cubuk.insertBefore(diger, sek ? sek.nextSibling : cubuk.firstChild);
    var digerBtn = diger.firstChild, digerMenu = diger.lastChild;

    /* arama ikonu */
    var ara = cubuk.querySelector(':scope > .panel-arama');
    if (ara) {
      var ab = ek('button', 'dh-ara-btn', '<i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>');
      ab.type = 'button'; ab.setAttribute('aria-label', 'Ara');
      cubuk.insertBefore(ab, ara);
      var ai = ara.querySelector('input');
      ab.addEventListener('click', function () { cubuk.classList.add('dh-ara-acik'); if (ai) ai.focus(); });
      if (ai) {
        ai.addEventListener('blur', function () { setTimeout(function () { if (!ai.value.trim() && !ara.contains(doc.activeElement)) cubuk.classList.remove('dh-ara-acik'); }, 120); });
        ai.addEventListener('keydown', function (e) { if (e.key === 'Escape') { ai.blur(); cubuk.classList.remove('dh-ara-acik'); } });
      }
    }

    /* süzgeçler: `.sag` içindeki (ya da doğrudan) süzgeç açılırları; kolonlar hariç */
    /* kit süzgeci `.coklu-secim` (seçenek `.cip.suzgec`/`[data-deger]`) ya da
       sayfanın kendi süzgeci `[data-dh-suzgec]` (seçenek `[data-dh-secenek]`) */
    var SECENEK = '.cip.suzgec, button[data-deger], [data-dh-secenek]';
    var suzler = [].slice.call(cubuk.querySelectorAll('.coklu-secim, [data-dh-suzgec]')).filter(function (c) {
      var d = c.querySelector(':scope > .suzgec-dugme');
      if (c.matches('.coklu-secim') && c.closest('[data-dh-suzgec]') && c.closest('[data-dh-suzgec]') !== c) return false;
      return d && d.getAttribute('data-eylem') !== 'kolonlar' && c.querySelector(SECENEK);
    });
    var filtre = null;
    if (suzler.length) {
      filtre = ek('div', 'dh-filtre');
      filtre.hidden = true;
      filtre.innerHTML = '<button type="button" class="dh-cip" aria-haspopup="dialog" aria-expanded="false" aria-controls="dhFiltre' + n + '" aria-label="Filtreler">' +
        '<i class="fa-solid fa-sliders" aria-hidden="true"></i><span class="dh-yazi">Filtreler</span><b class="ch-cnt" hidden></b></button>' +
        '<div class="dh-filtre-pen" id="dhFiltre' + n + '" role="dialog" aria-label="Filtreler" hidden></div>';
      var sag = cubuk.querySelector(':scope > .sag');
      cubuk.insertBefore(filtre, sag || null);
      var pen = filtre.lastChild;
      suzler.forEach(function (s, k) {
        var d = s.querySelector(':scope > .suzgec-dugme');
        var etk = d.querySelector('[data-rol="etiket"]');
        var ad = (d.getAttribute('data-varsayilan') || (etk && etk.textContent) || d.textContent || '').trim();
        var g = ek('fieldset', 'dh-filtre-grup'); g.innerHTML = '<legend></legend>'; g.firstChild.textContent = ad;
        s.querySelectorAll(SECENEK).forEach(function (o) {
          if (o.hasAttribute('data-cip-tumu') || /^tümü(?!\p{L})/iu.test((o.textContent || '').trim())) return;
          var v = ek('button', 'dh-secenek'); v.type = 'button';
          v.textContent = (o.textContent || '').trim();
          v._asil = o;
          v.setAttribute('aria-pressed', 'false');
          v.addEventListener('click', function () { o.click(); setTimeout(filtreSenkron, 0); });
          g.appendChild(v);
        });
        pen.appendChild(g);
      });
      var alt = ek('div', 'dh-filtre-alt', '<button type="button" class="dh-bag">Temizle</button><button type="button" class="dugme birincil kucuk">Uygula</button>');
      pen.appendChild(alt);
      alt.firstChild.addEventListener('click', function () {
        var lt = cubuk.querySelector('[data-liste-temizle]');
        if (lt) lt.click();
        else suzler.forEach(function (s) {
          var t = s.querySelector('[data-eylem="suzgec-temizle"]');
          if (!t) t = [].filter.call(s.querySelectorAll(SECENEK), function (o) { return o.hasAttribute('data-cip-tumu') || /^tümü(?!\p{L})/iu.test((o.textContent || '').trim()); })[0];
          if (t) t.click();
        });
        setTimeout(filtreSenkron, 0);
      });
      alt.lastChild.addEventListener('click', function () { ac(filtre, false); });
      /* yalnız ASIL seçeneklerdeki değişim dinlenir (vekiller de aria-pressed
         taşıdığı için koşulsuz dinlemek sonsuz döngü kurar) */
      new MutationObserver(function (kayit) {
        if (kayit.some(function (r) { return r.target.closest && r.target.closest('.coklu-secim, [data-dh-suzgec]'); })) filtreSenkron();
      }).observe(cubuk, { subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'class', 'data-sayi'] });
    }
    function filtreSenkron() {
      if (!filtre) return;
      /* seçim durumu kitin kuralıyla okunur: `.aktif` sınıfı tek gerçek
         (admin-kit §22); sayı tetikteki `.sayi[data-sayi]`dan */
      filtre.querySelectorAll('.dh-secenek').forEach(function (v) {
        var d = v._asil && v._asil.classList.contains('aktif') ? 'true' : 'false';
        if (v.getAttribute('aria-pressed') !== d) v.setAttribute('aria-pressed', d);
      });
      var acik = 0;
      suzler.forEach(function (s) {
        var z = s.querySelector(':scope > .suzgec-dugme .sayi[data-sayi]');
        if (z) { acik += parseInt(z.getAttribute('data-sayi'), 10) || 0; return; }
        acik += [].filter.call(s.querySelectorAll(SECENEK), function (o) {   /* sayfa süzgeci: Tümü dışındaki seçili seçenekler */
          return o.classList.contains('aktif') && !o.hasAttribute('data-cip-tumu') && !/^tümü(?!\p{L})/iu.test((o.textContent || '').trim());
        }).length;
      });
      var c = filtre.querySelector('.ch-cnt'); c.textContent = acik; c.hidden = !acik;
      filtre.firstChild.classList.toggle('dh-on', !!acik);
    }

    /* açılır yönetimi (Diğer, Filtreler) */
    function ac(kap, ac2) {
      var b = kap.firstChild, m = kap.lastChild;
      if (ac2 == null) ac2 = m.hidden;
      m.hidden = !ac2; b.setAttribute('aria-expanded', ac2 ? 'true' : 'false');
      if (ac2) sigdirYuzey(m);
    }
    [diger, filtre].forEach(function (kap) {
      if (!kap) return;
      kap.firstChild.addEventListener('click', function (e) { e.stopPropagation(); ac(kap); });
      /* pencere içi tık kabarcıklanır (sayfa delegasyonları çalışsın); dış tık kontrolü belge dinleyicisinde */
    });
    /* yalnız kullanıcının dış tıkı kapatır; Filtreler vekilinin asıl seçeneğe
       ilettiği programatik tık (isTrusted=false) pencereyi kapatmaz — DH'de
       pencere "Uygula"ya kadar açık kalır */
    doc.addEventListener('click', function (e) { if (!e.isTrusted) return; [diger, filtre].forEach(function (k) { if (k && !k.lastChild.hidden && !k.contains(e.target)) ac(k, false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') [diger, filtre].forEach(function (k) { if (k && !k.lastChild.hidden) ac(k, false); }); });
    digerMenu.addEventListener('click', function (e) { if (e.target.closest('.sekme')) setTimeout(function () { digerGuncelle(); ac(diger, false); }, 0); });
    if (sek) sek.addEventListener('click', function () { setTimeout(digerGuncelle, 0); });

    /* sağdaki düğmelerin yazısı ayrı sarılır: en dar kipte yalnız ikon kalır */
    cubuk.querySelectorAll(':scope > .sag > .dugme, :scope > .sag .suzgec-dugme, :scope > .coklu-secim > .suzgec-dugme, :scope > .eylem-satiri > .coklu-secim > .suzgec-dugme').forEach(function (c) {
      if (c.querySelector('[data-rol="etiket"]')) return;   /* süzgeç tetiği: yazısı değer gösterir, kalır */
      if (!c.querySelector('i')) return;
      [].slice.call(c.childNodes).forEach(function (x) {
        if (x.nodeType === 3 && x.nodeValue.trim()) { var sp = ek('span', 'dh-yazi'); sp.textContent = x.nodeValue.trim(); c.replaceChild(sp, x); }
        else if (x.nodeType === 1 && x.tagName === 'SPAN' && !x.className && x.textContent.trim()) x.classList.add('dh-yazi');
      });
    });

    function digerGuncelle() {
      var sec = [].filter.call(digerMenu.children, function (c) { return c.classList.contains('aktif') || c.getAttribute('aria-selected') === 'true'; })[0];
      var hepsiMenude = sek && !sek.querySelector('.sekme');
      var ad = sec ? ((sec.querySelector('.dh-ad') || sec).textContent || '').trim() : 'Diğer';
      digerBtn.firstChild.textContent = ad;
      digerBtn.classList.toggle('dh-on', !!sec || hepsiMenude);
    }
    function uygula(k, gorunur) {
      var filtreKip = filtre && (k >= 1 || suzler.length > 2);
      if (filtre) { filtre.hidden = !filtreKip; suzler.forEach(function (s) { s.classList.toggle('dh-gizli', !!filtreKip); }); }
      cubuk.classList.toggle('dh-ara-ikon', k >= 2 && !!ara);
      if (sek) {
        var g = Math.min(5, sekmeler.length);
        if (k >= 3 && gorunur != null) g = gorunur;
        sekmeler.forEach(function (c, i) { if (i < g) sek.appendChild(c); else digerMenu.appendChild(c); });
      }
      diger.hidden = !digerMenu.children.length;
      digerGuncelle();
    }
    function genislik(kap) {
      var w = 0, say = 0;
      [].forEach.call(kap.children, function (c) {
        if (c.hidden || !c.offsetWidth || getComputedStyle(c).display === 'none') return;
        w += (c === sek ? c.scrollWidth : c.offsetWidth); say++;
      });
      return w + Math.max(0, say - 1) * 8;
    }
    function tasiyor() {
      var cs = getComputedStyle(cubuk);
      var ic = cubuk.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      return genislik(cubuk) > ic + 1 || (sek && sek.offsetWidth > 0 && sek.scrollWidth > sek.clientWidth + 1);
    }
    function yerlestir() {
      if (!cubuk.offsetWidth) return;
      cubuk.classList.remove('dh-ikon');
      var k;
      for (k = 0; k <= 2; k++) { uygula(k); if (!tasiyor()) break; }
      if (k > 2) {
        var g;
        for (g = Math.min(5, sekmeler.length); g >= 1; g--) { uygula(3, g); if (!tasiyor()) break; }
        k = tasiyor() ? 4 : 3;
      }
      if (k > 3) {
        cubuk.classList.add('dh-ikon');
        sekmeler.forEach(function (c) { digerMenu.appendChild(c); });
        diger.hidden = !sekmeler.length;
        digerGuncelle();
      }
      cubuk.setAttribute('data-kip', k);
    }
    var zam;
    function yeniden() { clearTimeout(zam); zam = setTimeout(yerlestir, 60); }
    if (window.ResizeObserver) new ResizeObserver(yeniden).observe(cubuk); else window.addEventListener('resize', yeniden);
    yerlestir(); filtreSenkron();
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(yeniden);
    window.addEventListener('load', yeniden);
  }
  /* ── 3h · Durum çipleri üretimi (kullanıcı kararı 2026-12-11) ─────────
     Haber'de her listede durum çipi var. Çipi olmayan TEK SAYFALIK
     listelerde "Durum" sütununun gerçek değerlerinden "Tümü / <durum>…"
     çipleri üretilir; sayılar satırlardan sayılır. Çok sayfalı listede
     yalnız ilk sayfa görünür olduğundan sayı uydurulmaz, çip üretilmez. */
  function durumCipleri() {
    doc.querySelectorAll('.kart .suzgec-cubuk').forEach(function (cubuk) {
      var kart = cubuk.closest('.kart');
      if (cubuk.querySelector(':scope > .sekmeler')) return;
      var once = kart.previousElementSibling;
      if (once && once.matches('.sekmeler:not([data-dh-sekme])') && suzenSekmeler(once)) return;
      var t = [].filter.call(kart.querySelectorAll('.tablo table, table'), function (x) { return x.offsetWidth && x.tBodies.length; })[0];
      if (!t) return;
      var th = [].filter.call(t.querySelectorAll('thead tr:last-child > th'), function (h) { return /^durum$/i.test(h.textContent.replace(/\s+/g, ' ').trim()); })[0];
      if (!th) return;
      var ix = th.cellIndex;
      var satirlar = [].filter.call(t.tBodies[0].rows, function (tr) { return tr.cells.length > ix && tr.cells[0].colSpan === 1 && !tr.querySelector('.iskelet'); });
      if (satirlar.length < 2) return;
      var bilgi = kart.querySelector('.sayfalama-bilgi');
      var B = pagerBilgi(kart, bilgi);
      if (B.toplam !== satirlar.length) return;                 /* tek sayfa değil */
      var say = {}, sira = [];
      satirlar.forEach(function (tr) {
        var h = tr.cells[ix], r = h.querySelector('.rozet, .durum-hapi, .hap, .tur-rozeti');
        var v = ((r || h).textContent || '').replace(/\s+/g, ' ').trim();
        tr._dhDurum = v;
        if (!v) return;
        if (!(v in say)) { say[v] = 0; sira.push(v); }
        say[v]++;
      });
      if (sira.length < 2) return;
      var sek = ek('div', 'sekmeler'); sek.setAttribute('role', 'group'); sek.setAttribute('aria-label', 'Durum'); sek.setAttribute('data-dh-uretildi', '');
      function cip(ad, n, deger) {
        var b = ek('button', 'sekme'); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
        b.appendChild(doc.createTextNode(ad)); b.appendChild(ek('span', 'sekme-sayi')).textContent = n.toLocaleString('tr-TR');
        b._dhDeger = deger; sek.appendChild(b); return b;
      }
      var tumu = cip('Tümü', satirlar.length, null); tumu.classList.add('aktif'); tumu.setAttribute('aria-pressed', 'true');
      sira.forEach(function (v) { cip(v, say[v], v); });
      var cipler = [].slice.call(sek.children);
      /* dinleyici düğmelerde: dar ekranda çip "Diğer" menüsüne taşınır, .sekmeler'in dışına çıkar */
      cipler.forEach(function (b) { b.addEventListener('click', function () {
        cipler.forEach(function (x) { var on = x === b; x.classList.toggle('aktif', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        var n = 0;
        satirlar.forEach(function (tr) { var gizle = b._dhDeger != null && tr._dhDurum !== b._dhDeger; tr.classList.toggle('dh-cip-gizli', gizle); if (!gizle) n++; });
        var pg = kart.querySelector('.dh-sayfala'); if (pg && pg._dhToplam) pg._dhToplam(n);
      }); });
      cubuk.insertBefore(sek, cubuk.firstChild);
    });
  }

  function araclar() {
    doc.querySelectorAll('.kart .suzgec-cubuk').forEach(aracKur);
  }

  /* ── 3c · Satır eylemleri (DH .row-acts: görüntüle · düzenle · sil · diğer) ──
     "Her listede görüntüle, düzenle, sil + diğer" (DH CLAUDE.md Tutarlılık).
     Satırdaki asıl düğmeler yerinde kalır, yalnız SIRALANIR; dördüncü
     sıradan sonraki işlemler "•••" menüsüne vekil olarak girer (tıklama
     asıl düğmeye gider — kit ve sayfa betikleri satırı `closest('tr')`
     ile bulduğu için düğmeler satırdan çıkarılmaz). Listede karşılığı
     olmayan işlem pasif düğmeyle gösterilir; davranış uydurulmaz. */
  var ROL = [
    ['goz', /fa-eye\b|fa-magnifying-glass\b/],
    ['kalem', /fa-pen\b|fa-pen-to-square\b|fa-pencil\b/],
    ['cop', /fa-trash\b|fa-trash-can\b|fa-lock\b/]
  ];
  var ROL_AD = { goz: 'Görüntüle', kalem: 'Düzenle', cop: 'Sil' };
  var ROL_IKON = { goz: 'fa-eye', kalem: 'fa-pen', cop: 'fa-trash-can' };
  function eylemAdi(el) {
    return (el.getAttribute('aria-label') || el.getAttribute('title') || el.getAttribute('data-ipucu') || el.textContent || '').trim();
  }
  function rolu(el) {
    if (el.getAttribute('data-islem') === 'sil') return 'cop';
    if (el.getAttribute('data-islem') === 'duzenle') return 'kalem';
    var i = el.querySelector('i'); var c = i ? i.className : '';
    for (var k = 0; k < ROL.length; k++) if (ROL[k][1].test(c)) return ROL[k][0];
    return null;
  }
  var satirMenu = null, satirMenuSahip = null;
  function satirMenuKapat() { if (satirMenu) { satirMenu.hidden = true; if (satirMenuSahip) satirMenuSahip.setAttribute('aria-expanded', 'false'); satirMenuSahip = null; } }
  function satirMenuAc(btn, ekler) {
    if (!satirMenu) {
      satirMenu = ek('div', 'dh-satir-menu acilir-yuzey'); satirMenu.setAttribute('role', 'menu'); satirMenu.hidden = true;
      doc.body.appendChild(satirMenu);
      doc.addEventListener('click', function (e) { if (!e.target.closest('.dh-satir-menu, .dh-diger-btn')) satirMenuKapat(); });
      doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') satirMenuKapat(); });
      window.addEventListener('scroll', satirMenuKapat, { passive: true });
    }
    if (satirMenuSahip === btn) { satirMenuKapat(); return; }
    satirMenu.innerHTML = '';
    ekler.forEach(function (asil) {
      var k = ek('button', 'acilir-kalem'); k.type = 'button'; k.setAttribute('role', 'menuitem');
      var i = asil.querySelector('i'); if (i) k.appendChild(i.cloneNode(true));
      k.appendChild(doc.createTextNode(' ' + eylemAdi(asil)));
      if (asil.disabled || asil.getAttribute('aria-disabled') === 'true') k.disabled = true;
      k.addEventListener('click', function () { satirMenuKapat(); asil.click(); });
      satirMenu.appendChild(k);
    });
    satirMenu.hidden = false;
    var r = btn.getBoundingClientRect(), mw = satirMenu.offsetWidth, mh = satirMenu.offsetHeight;
    var sol = Math.max(8, Math.min(r.right - mw, innerWidth - mw - 8));
    var ust = r.bottom + 6 + mh > innerHeight - 8 ? r.top - mh - 6 : r.bottom + 6;
    satirMenu.style.left = sol + 'px'; satirMenu.style.top = ust + 'px';
    satirMenuSahip = btn; btn.setAttribute('aria-expanded', 'true');
  }
  function eylemHucresi(kap) {
    if (kap.hasAttribute('data-dh-eylem')) return;
    var dugmeler = [].filter.call(kap.querySelectorAll('a, button'), function (b) {
      return !b.closest('.dh-pasif') && !b.classList.contains('dh-diger-btn') && !b.closest('.acilir-yuzey') && (b.querySelector('i') || b.classList.contains('ikon-dugme'));
    });
    if (!dugmeler.length) return;
    kap.setAttribute('data-dh-eylem', '');
    kap.classList.add('dh-row-acts');
    var yer = { goz: null, kalem: null, cop: null }, ekler = [];
    dugmeler.forEach(function (b) {
      var r = rolu(b);
      if (r && !yer[r]) yer[r] = b; else ekler.push(b);
    });
    /* görüntüle yoksa: "üye yüzünde aç" (dış bağlantı) görüntüle yerine geçer, simgesi göz olur */
    if (!yer.goz) {
      var dis = ekler.filter(function (b) { var i = b.querySelector('i'); return i && /fa-arrow-up-right-from-square/.test(i.className); })[0];
      if (dis) { yer.goz = dis; ekler.splice(ekler.indexOf(dis), 1); var ii = dis.querySelector('i'); ii.classList.remove('fa-arrow-up-right-from-square'); ii.classList.add('fa-eye'); }
    }
    /* DOM sırası da değişir (hücre tablo hücresiyse `order` işlemez);
       düğmeler aynı kapta kaldığı için `closest('tr')` bağları korunur */
    var sira = 0;
    ['goz', 'kalem', 'cop'].forEach(function (r) {
      var b = yer[r];
      var kilitli = false;
      if (!b) {
        /* antrenör paneliyle aynı kalıp (antrenor-panel/_ortak/liste.js satirEylem):
           silinemeyen satır → kilit + "Silinemez: neden" bildirimi;
           düzenlenemeyen → soluk kalem, "Düzenlenemez: neden";
           görüntüle karşılığı yoksa soluk göz. Neden, listenin kartında
           `data-dh-kilit` / `data-dh-duzenlenemez` ile bildirilir. */
        var bil = kap.closest('[data-dh-kilit], [data-dh-duzenlenemez]') ||
                  (kap.closest('.kart') || doc).querySelector('table[data-dh-kilit], table[data-dh-duzenlenemez]') || doc.body;
        var neden = r === 'cop' ? bil.getAttribute('data-dh-kilit') : r === 'kalem' ? bil.getAttribute('data-dh-duzenlenemez') : null;
        b = ek('button', 'ikon-dugme'); b.type = 'button';
        if (r === 'cop') {
          kilitli = true;
          neden = neden || 'bu kayıt listeden kaldırılamaz';
          b.setAttribute('aria-disabled', 'true'); b.setAttribute('data-dh-kilit', neden);
          b.setAttribute('aria-label', 'Silinemez'); b.setAttribute('title', 'Silinemez: ' + neden);
          b.innerHTML = '<i class="fa-solid fa-lock" aria-hidden="true"></i>';
        } else {
          b.classList.add('dh-pasif'); b.disabled = true;
          var et = r === 'kalem' ? 'Düzenlenemez' : 'Görüntülenemez';
          b.setAttribute('aria-label', et); b.setAttribute('title', neden ? et + ': ' + neden : et);
          b.innerHTML = '<i class="fa-solid ' + ROL_IKON[r] + '" aria-hidden="true"></i>';
        }
        kap.appendChild(b);
      }
      b.classList.add('ikon-dugme'); if (r === 'cop' && !kilitli) b.classList.add('tehlike');
      b.style.order = ++sira;
      kap.appendChild(b);
    });
    ekler.forEach(function (b) { b.classList.add('dh-menude'); kap.appendChild(b); });
    var d = ek('button', 'ikon-dugme dh-diger-btn', '<i class="fa-solid fa-ellipsis" aria-hidden="true"></i>');
    d.type = 'button'; d.setAttribute('aria-label', 'Diğer işlemler'); d.setAttribute('aria-haspopup', 'menu'); d.setAttribute('aria-expanded', 'false');
    d.style.order = 4;
    if (!ekler.length) { d.disabled = true; d.setAttribute('title', 'Başka işlem yok'); }
    d.addEventListener('click', function (e) { e.stopPropagation(); satirMenuAc(d, ekler); });
    kap.appendChild(d);
  }
  doc.addEventListener('click', function (e) {
    var k = e.target.closest('.dh-row-acts [data-dh-kilit]'); if (!k) return;
    e.preventDefault(); e.stopPropagation();
    var t = window.DM_TOAST || window.AP_TOAST;
    if (t) t('Silinemez: ' + k.getAttribute('data-dh-kilit'), 'uyari');
  }, true);
  function satirEylemleri(kok) {
    (kok || doc).querySelectorAll('.kart .tablo tbody').forEach(function (tb) {
      if (!tb.closest('.kart').querySelector('.suzgec-cubuk')) return;
      tb.querySelectorAll('td.eylem').forEach(function (td) {
        var kap = td.querySelector(':scope > .satir-eylem, :scope > .satir-islem') || td;
        eylemHucresi(kap);
      });
      if (!tb._dhGoz) {
        tb._dhGoz = new MutationObserver(function () { setTimeout(function () { satirEylemleri(tb.closest('.kart')); }, 0); });
        tb._dhGoz.observe(tb, { childList: true });
      }
    });
  }

  /* ── 3d · Sayfalama (DH .pager.kb-sayfala) ─────────────────────────
     Sol "1.284 sonuçtan 1–14 · 92 sayfa" · orta ilk/önceki/en çok 5
     numara/sonraki/son (uçta pasif, gizlenmez) · sağ boş. Tek sayfada
     düğmeler görünmez, yükseklik aynı. Telefonda "1–14 / 1.284" ve "1 / 92".
     Sayılar kartın kendi bilgi satırından okunur (toplam, ilk aralık);
     yoksa tablodaki satır sayısı. Maket verisi tek sayfa olduğu için —
     kitin `sayfala` eylemi gibi — yalnız durum döner, satırlar durur. */
  function sayiOku(t) { return parseInt(String(t).replace(/\./g, ''), 10); }
  function sayiYaz(n) { return n.toLocaleString('tr-TR'); }
  function pagerBilgi(kart, eski) {
    var metin = eski ? eski.textContent.replace(/\s+/g, ' ') : '';
    var a = null, b = null, toplam = null;
    var m = metin.match(/(\d[\d.]*)\s*[–-]\s*(\d[\d.]*)/);
    if (m) { a = sayiOku(m[1]); b = sayiOku(m[2]); metin = metin.replace(m[0], ' '); }
    var t = metin.match(/\d[\d.]*/);
    if (t) toplam = sayiOku(t[0]);
    var satir = kart.querySelectorAll('.tablo tbody tr:not([hidden])').length;
    if (toplam == null || isNaN(toplam)) toplam = satir;
    if (a == null) { a = toplam ? 1 : 0; b = toplam; }
    var boy = Math.max(1, b - a + 1);
    return { toplam: toplam, boy: boy };
  }
  function sayfalamaKur(kart) {
    if (kart.hasAttribute('data-dh-sayfa')) return;
    var tablo = kart.querySelector('.tablo'); if (!tablo) return;
    kart.setAttribute('data-dh-sayfa', '');
    var eski = kart.querySelector('.sayfalama');
    var B = pagerBilgi(kart, eski && eski.querySelector('.sayfalama-bilgi'));
    var S = { sayfa: 1, son: Math.max(1, Math.ceil(B.toplam / B.boy)) };
    var p = eski || ek('div');
    if (!eski) { var tk = tablo.closest('.tablo-kap') || tablo; tk.parentNode.insertBefore(p, tk.nextSibling); }
    p.className = 'sayfalama kart-ayagi dh-sayfala';
    p.innerHTML = '<div class="sayfalama-bilgi" aria-live="polite"><span class="dh-pi-uzun"></span><span class="dh-pi-kisa"></span></div>' +
      '<nav class="dugmeler" aria-label="Sayfalar">' +
      '<button type="button" class="sayfa-dugme dh-uc" data-dh-pg="ilk" aria-label="İlk sayfa"><i class="fa-solid fa-angles-left" aria-hidden="true"></i></button>' +
      '<button type="button" class="sayfa-dugme dh-uc" data-dh-pg="onceki" aria-label="Önceki sayfa"><i class="fa-solid fa-angle-left" aria-hidden="true"></i></button>' +
      '<span class="dh-pg-sayilar"></span><span class="dh-pg-kisa"></span>' +
      '<button type="button" class="sayfa-dugme dh-uc" data-dh-pg="sonraki" aria-label="Sonraki sayfa"><i class="fa-solid fa-angle-right" aria-hidden="true"></i></button>' +
      '<button type="button" class="sayfa-dugme dh-uc" data-dh-pg="son" aria-label="Son sayfa"><i class="fa-solid fa-angles-right" aria-hidden="true"></i></button>' +
      '</nav><div class="dh-pager-sag" aria-hidden="true"></div>';
    function ciz() {
      var a = B.toplam ? (S.sayfa - 1) * B.boy + 1 : 0, b = Math.min(B.toplam, S.sayfa * B.boy);
      p.querySelector('.dh-pi-uzun').textContent = B.toplam ? sayiYaz(B.toplam) + ' sonuçtan ' + sayiYaz(a) + '–' + sayiYaz(b) + ' · ' + sayiYaz(S.son) + ' sayfa' : 'Sonuç yok';
      p.querySelector('.dh-pi-kisa').textContent = B.toplam ? sayiYaz(a) + '–' + sayiYaz(b) + ' / ' + sayiYaz(B.toplam) : 'Sonuç yok';
      p.classList.toggle('dh-tek', S.son <= 1);
      var k = Math.min(5, S.son), bas = Math.max(1, Math.min(S.sayfa - 2, S.son - k + 1)), h = '';
      for (var i = 0; i < k; i++) { var x = bas + i; h += '<button type="button" class="sayfa-dugme' + (x === S.sayfa ? ' aktif" aria-current="page"' : '"') + ' data-dh-pg="' + x + '" aria-label="Sayfa ' + x + '">' + x + '</button>'; }
      p.querySelector('.dh-pg-sayilar').innerHTML = h;
      p.querySelector('.dh-pg-kisa').textContent = S.sayfa + ' / ' + S.son;
      [['ilk', S.sayfa <= 1], ['onceki', S.sayfa <= 1], ['sonraki', S.sayfa >= S.son], ['son', S.sayfa >= S.son]].forEach(function (z) {
        var d = p.querySelector('[data-dh-pg="' + z[0] + '"]'); d.disabled = z[1]; d.setAttribute('aria-disabled', z[1] ? 'true' : 'false');
      });
    }
    p.addEventListener('click', function (e) {
      var d = e.target.closest('[data-dh-pg]'); if (!d || d.disabled) return;
      var g = d.getAttribute('data-dh-pg'), eskiS = S.sayfa;
      S.sayfa = g === 'ilk' ? 1 : g === 'son' ? S.son : g === 'onceki' ? S.sayfa - 1 : g === 'sonraki' ? S.sayfa + 1 : +g;
      if (S.sayfa === eskiS) return;
      ciz();
      var o = /^\d+$/.test(g) ? p.querySelector('.sayfa-dugme.aktif') : d;
      if (!o || o.disabled) o = p.querySelector('.sayfa-dugme.aktif'); if (o) o.focus();
    });
    ciz();
    /* tek sayfalık listede görünen satır sayısı değişince (durum çipi) bilgi yenilenir */
    p._dhToplam = function (n) { if (S.son > 1 && B.toplam !== n && n > B.boy) return; B.toplam = n; B.boy = Math.max(1, n); S.sayfa = 1; S.son = 1; ciz(); };
  }
  function sayfalamalar() {
    doc.querySelectorAll('.kart').forEach(function (k) {
      if (!k.querySelector(':scope > .suzgec-cubuk, :scope > * > .suzgec-cubuk')) return;
      if (!k.querySelector('.tablo tbody tr')) return;
      sayfalamaKur(k);
    });
  }

  /* ── 3b · Sayfa başı eylemleri hep görünür (DH .ph-actions) ─────────
     Kit (§1b) 1280 altında ve sığmayınca ikincil düğmeleri "•••" menüsüne
     indiriyor; DH'de menü yok: masaüstünde satır, telefonda sarar. Kit
     her yeniden ölçümde düğmeleri menüye taşır; bu gözcü geri getirir. */
  function eylemleriGeriAl(tasma) {
    var yuzey = tasma.querySelector('.eylem-tasma-yuzey');
    if (!yuzey) return;
    /* kit ikincilleri sondan başa indirir; geri dönüşte birincilin ÖNÜNE
       konur ki sıra DH'deki gibi kalsın: geri bağı ilk, birincil son */
    var serit = tasma.parentNode, bir = serit.querySelector(':scope > .birincil');
    while (yuzey.firstChild) serit.insertBefore(yuzey.firstChild, bir || tasma);
    if (!tasma.hidden) tasma.hidden = true;   /* koşulsuz yazım gözcüyü sonsuz döngüye sokar */
  }
  function eylemTasmasi() {
    doc.querySelectorAll('.panel-bas > .eylem-satiri > .eylem-tasma').forEach(function (t) {
      eylemleriGeriAl(t);
      if (t._dhGoz) return;
      t._dhGoz = new MutationObserver(function () { eylemleriGeriAl(t); });
      t._dhGoz.observe(t, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    });
  }

  /* ── 3g · Tablo sığdırma (DH .ptable td nowrap + .kb-kisalt) ───────
     Hücreler satır kırmaz (Haber). Tablo kabından taşarsa en geniş metin
     sütunları 240px'te üç noktayla kısaltılır (DH td.kb-kisalt); tam metin
     hücrenin `title`ında. Telefonda (≤640) Haber gibi yatay kaydırılır. */
  function tabloSigdir() {
    doc.querySelectorAll('.tablo-kap, .tablo').forEach(function (k) {
      if (k.parentElement && k.parentElement.closest('.tablo-kap')) return;
      var t = k.querySelector('table'); if (!t || !k.offsetWidth) return;
      [].forEach.call(t.querySelectorAll('td.dh-kisalt'), function (td) { td.classList.remove('dh-kisalt'); });
      [].forEach.call(t.querySelectorAll('.dh-gizle-oto'), function (c) { c.classList.remove('dh-gizle-oto'); });
      if (innerWidth <= 640 || k.scrollWidth <= k.clientWidth + 2) return;
      var ths = [].filter.call(t.querySelectorAll('thead tr:last-child > th'), function (th) {
        return th.offsetWidth > 240 && !th.matches('.sec, .eylem, .num');
      }).sort(function (a, b) { return b.offsetWidth - a.offsetWidth; });
      for (var i = 0; i < ths.length && k.scrollWidth > k.clientWidth + 2; i++) {
        var ix = ths[i].cellIndex;
        [].forEach.call(t.tBodies, function (tb) {
          [].forEach.call(tb.rows, function (tr) {
            var td = tr.cells[ix]; if (!td || td.colSpan > 1) return;
            td.classList.add('dh-kisalt');
            if (!td.title) td.title = td.textContent.replace(/\s+/g, ' ').trim();
          });
        });
      }
      /* ≤1024 hâlâ taşıyorsa ikincil sütunlar sağdan sola gizlenir (DH .kb-gizle-t);
         ad sütunu, durum, seçim ve işlem kalır */
      if (innerWidth > 1024) return;
      var veri = [].filter.call(t.querySelectorAll('thead tr:last-child > th'), function (th) { return th.offsetWidth && !th.matches('.sec, .eylem'); });
      var aday = veri.slice(1).filter(function (th) { return !/^durum$/i.test(th.textContent.trim()); }).reverse();
      for (var j = 0; j < aday.length && k.scrollWidth > k.clientWidth + 2; j++) {
        var cx = aday[j].cellIndex;
        aday[j].classList.add('dh-gizle-oto');
        [].forEach.call(t.tBodies, function (tb) { [].forEach.call(tb.rows, function (tr) { var td = tr.cells[cx]; if (td && td.colSpan === 1) td.classList.add('dh-gizle-oto'); }); });
      }
    });
  }
  var sigZam = 0;
  window.addEventListener('resize', function () { clearTimeout(sigZam); sigZam = setTimeout(tabloSigdir, 150); });

  /* ── 3f · Formun başlık alanı büyük (DH .finput.kb-buyuk: 52px · 17/700) ──
     Haber'in her kayıt formunda ilk alan "Başlık" ve büyük girdi. Fit'te
     form sayfasının ilk metin girdisi etiketi başlık / ad ise aynı rol. */
  function baslikAlani() {
    if (!doc.querySelector('.form-eylem') || /admin-ayarlar\.html/.test(location.pathname)) return;   /* ayarlar bir kayıt formu değil */
    var girdi = [].filter.call(doc.querySelectorAll('.panel-sayfa input.alan-girdi[type="text"]'), function (g) {
      return !g.readOnly && !g.hasAttribute('data-girdi') && g.offsetWidth;
    })[0];
    if (!girdi) return;
    var et = girdi.id && doc.querySelector('label[for="' + girdi.id + '"]');
    var ad = et ? et.textContent.replace(/\s+/g, ' ').trim() : '';
    /* kaydın adı/başlığı olan alan; "Gerekçe", "Son güncelleme" gibi alanlar değil */
    var kimlik = /başlı[kğ]|(^|\s)adı(?=\s|\*|$)|^ad soyad|^(terim|soru|anahtar)(?=\s|\*|$)|^kupon kodu|^arama kelimesi/i;
    if (kimlik.test(ad) || /^(baslik|ad)$/.test(girdi.name || '')) girdi.classList.add('dh-buyuk');
  }

  /* ── 3e · Kanon metinlerinde "maket" ibaresi (kanon salt okunur) ─────
     Kit ve editör bazı bildirimlerde verinin maket olduğunu söylüyor;
     Fit panelinde veri gerçekmiş gibi durur (kullanıcı kararı 2026-12-11).
     Metin, ekrana düştüğü anda Fit tarafında düzeltilir. */
  var METIN = [
    ['Sayılar listedeki sütunlardan okunur — maket verisi, canlı ölçüm değil.', 'Sayılar listedeki sütunlardan okunur.'],
    ['Video önizlemesi hazır. Bu makette dosya sunucuya yüklenmez.', 'Video önizlemesi hazır.'],
    ['Görsel eklendi — maket, dosya sunucuya YÜKLENMEDİ.', 'Görsel eklendi.'],
    ['prototip kapsamı dışıdır', 'bu rehberin kapsamı dışıdır'],
    ['kaydının alanları bu panelde tanımlı değil; form boş açıldı.', 'kaydı bulunamadı; form boş açıldı.']
  ];
  function metinDuzelt(kok) {
    if (!kok) return;
    if (kok.nodeType === 3) { var v = kok.nodeValue, y = v; METIN.forEach(function (m) { if (y.indexOf(m[0]) !== -1) y = y.split(m[0]).join(m[1]); }); if (y !== v) kok.nodeValue = y; return; }
    if (kok.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(kok.tagName)) return;
    var w = doc.createTreeWalker(kok, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) metinDuzelt(n);
  }
  function metinGozcu() {
    (function sablon(o) {   /* DM_SABLONLAR (kanon/admin-veri.js) forma değer olarak yazılır */
      if (!o || typeof o !== 'object') return;
      Object.keys(o).forEach(function (k) {
        if (typeof o[k] === 'string') METIN.forEach(function (m) { if (o[k].indexOf(m[0]) !== -1) o[k] = o[k].split(m[0]).join(m[1]); });
        else sablon(o[k]);
      });
    })(window.DM_SABLONLAR);
    metinDuzelt(doc.body);   /* gözcüden önce ekrana düşmüş metinler */
    new MutationObserver(function (kayit) {
      kayit.forEach(function (r) {
        if (r.type === 'characterData') metinDuzelt(r.target);
        else r.addedNodes.forEach(metinDuzelt);
      });
    }).observe(doc.body, { childList: true, subtree: true, characterData: true });
  }

  /* ── 4 · `?id=` ile açılan, kayıt kümesinde olmayan kayıt ──────────
     Kit (§19 formDoldur) "…tanımlı değil; form boş açıldı" notunu formun
     İLK `.form-bolum`üne ekliyor; Fit'te o gizli yükleme iskeleti → not
     görünmüyordu. Not ilk GÖRÜNÜR form bölümüne taşınır. */
  function notuGoster() {
    doc.querySelectorAll('.uyari-kutu.bilgi-notu').forEach(function (not) {
      if (!/tanımlı değil|kaydı bulunamadı/.test(not.textContent) || !not.closest('[hidden]')) return;
      var form = not.closest('form') || doc;
      var b = [].filter.call(form.querySelectorAll('.form-bolum'), function (x) { return !x.closest('[hidden]') && !x.contains(not); })[0];
      if (b) { b.insertBefore(not, b.firstChild); not.setAttribute('role', 'status'); }
    });
  }

  imzaTasi();
  menuGruplari();
  hazir(function () {
    imzaTasi();
    menuGruplari();
    /* kit ve panel.js DOMContentLoaded'da kurulur; yerleşim bir tur sonra */
    setTimeout(function () { durumCipleri(); araclar(); satirEylemleri(); sayfalamalar(); notuGoster(); eylemTasmasi(); metinGozcu(); baslikAlani(); tabloSigdir(); }, 0);
    window.addEventListener('load', function () { setTimeout(tabloSigdir, 50); });
    window.addEventListener('load', eylemTasmasi);
  });
})();
