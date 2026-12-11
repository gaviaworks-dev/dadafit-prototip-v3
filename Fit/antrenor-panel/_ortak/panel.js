/* =====================================================================
   DadaFit · ANTRENÖR PANELİ · KABUK DAVRANIŞI
   ---------------------------------------------------------------------
   Kanon kitinin (kanon/admin-kit.js) getirmediği kabuk davranışları:
     · dar ekran menü çekmecesi (body.panel-acik)
     · açılırlar: aria-expanded + aria-controls (tek açık, dışarı tık, Esc)
     · sekmeler: role=tablist (tık + ok tuşları + Home/End)
     · modal: [data-modal="#id"] açar, [data-modal-kapat] kapatır
     · üst çubuk araması (ekranlar + danışanlar)
     · menü sayaçları (okunmamış mesaj, onay bekleyen randevu)
     · tablo sıralama (th.sirali > button)
   Toast ve onay kapısı kitten gelir (window.DM_TOAST / DM_ONAY).
   ⚠ Maket: hiçbir eylem sunucuya gitmez.
   ===================================================================== */
(function () {
  'use strict';
  var B = document.body;

  /* ---- toast / onay: kit varsa kitten, yoksa sade yedek ---------------- */
  window.AP_TOAST = function (metin, tur) {
    if (window.DM_TOAST) return window.DM_TOAST(metin, tur);
    var t = document.createElement('div'); t.className = 'ap-toast-yedek'; t.textContent = metin;
    B.appendChild(t); setTimeout(function () { t.remove(); }, 3500);
  };
  window.AP_ONAY = function (baslik, metin, dugme, cb) {
    if (window.DM_ONAY) return window.DM_ONAY(baslik, metin, dugme, cb);
    cb(window.confirm(baslik + '\n\n' + metin));
  };

  /* ---- menü çekmecesi -------------------------------------------------- */
  document.addEventListener('click', function (e) {
    var ac = e.target.closest('.panel-ac');
    if (ac) {
      e.preventDefault();
      var acik = B.classList.toggle('panel-acik');
      ac.setAttribute('aria-expanded', String(acik));
      if (acik) { var a = document.querySelector('.panel-menu-link.aktif'); if (a && a.scrollIntoView) a.scrollIntoView({ block: 'center' }); }
      return;
    }
    if (B.classList.contains('panel-acik')) {
      var m = document.querySelector('.panel-menu'), r = document.querySelector('.panel-ray');
      var ic = (m && m.contains(e.target)) || (r && r.contains(e.target));
      if (!ic || e.target.closest('.panel-menu-link')) {
        B.classList.remove('panel-acik');
        var d = document.querySelector('.panel-ac'); if (d) d.setAttribute('aria-expanded', 'false');
      }
    }
  });

  /* ---- açılırlar ------------------------------------------------------- */
  var acik = null;
  function kapat(t) {
    if (!t) return;
    var y = document.getElementById(t.getAttribute('aria-controls'));
    t.setAttribute('aria-expanded', 'false'); if (y) y.hidden = true;
    if (acik === t) acik = null;
  }
  function ac(t) {
    var y = document.getElementById(t.getAttribute('aria-controls')); if (!y) return;
    if (acik && acik !== t) kapat(acik);
    t.setAttribute('aria-expanded', 'true'); y.hidden = false; acik = t;
    var g = y.querySelector('input,button,a'); if (g && y.hasAttribute('data-odak')) g.focus();
  }
  window.AP_ACILIR_KAPAT = function () { if (acik) kapat(acik); };
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[aria-expanded][aria-controls]');
    /* Kendi açılır davranışını yöneten bileşenler hariç: paylaşılan tarih/saat
       seçicisinin tetiği (.fts-tetik, aria-haspopup="dialog") da aria-controls
       taşır; burada yakalanınca pano açılır açılmaz gizleniyordu. */
    if (t && !t.classList.contains('panel-ac') && !t.hasAttribute('role') &&
        !t.classList.contains('fts-tetik') && t.getAttribute('aria-haspopup') !== 'dialog') {
      e.preventDefault();
      (t.getAttribute('aria-expanded') === 'true' ? kapat : ac)(t);
      return;
    }
    if (acik) {
      var y = document.getElementById(acik.getAttribute('aria-controls'));
      if (!y || !y.contains(e.target) || e.target.closest('[data-kapat-sonra]')) kapat(acik);
    }
  });

  /* ---- sekmeler -------------------------------------------------------- */
  function sekmeSec(sekme, odak) {
    var liste = sekme.closest('[role="tablist"]');
    [].slice.call(liste.querySelectorAll('[role="tab"]')).forEach(function (s) {
      var bu = s === sekme;
      s.classList.toggle('aktif', bu);
      s.setAttribute('aria-selected', String(bu));
      s.tabIndex = bu ? 0 : -1;
      var p = document.getElementById(s.getAttribute('aria-controls'));
      if (p && liste.getAttribute('data-suzgec') === null) p.hidden = !bu;
    });
    if (odak) sekme.focus();
    liste.dispatchEvent(new CustomEvent('ap-sekme', { bubbles: true, detail: { deger: sekme.getAttribute('data-deger') || sekme.id } }));
  }
  window.AP_SEKME_SEC = sekmeSec;
  document.addEventListener('click', function (e) {
    var s = e.target.closest('[role="tab"]'); if (!s) return;
    e.preventDefault(); sekmeSec(s);
  });
  document.addEventListener('keydown', function (e) {
    var s = e.target.closest && e.target.closest('[role="tab"]'); if (!s) return;
    var l = [].slice.call(s.closest('[role="tablist"]').querySelectorAll('[role="tab"]'));
    var i = l.indexOf(s), y = null;
    if (e.key === 'ArrowRight') y = l[(i + 1) % l.length];
    else if (e.key === 'ArrowLeft') y = l[(i - 1 + l.length) % l.length];
    else if (e.key === 'Home') y = l[0];
    else if (e.key === 'End') y = l[l.length - 1];
    if (y) { e.preventDefault(); sekmeSec(y, true); }
  });
  /* Adresteki #sekme-id ile açılış */
  if (location.hash) {
    var hs = document.querySelector('[role="tab"][data-hash="' + location.hash.slice(1) + '"]');
    if (hs) sekmeSec(hs);
  }

  /* ---- modal ----------------------------------------------------------- */
  var onceOdak = null, acikModal = null;
  function modalAc(id, kaynak) {
    var m = document.getElementById(id); if (!m) return;
    onceOdak = kaynak || document.activeElement;
    m.hidden = false; acikModal = m; B.classList.add('ap-modal-acik');
    m.dispatchEvent(new CustomEvent('ap-modal-acildi', { detail: { kaynak: kaynak } }));
    /* Odak pencerenin kendisine (aria-labelledby başlığı okutur). İlk alana
       odaklanmak, kitin "blur'da denetle" kuralıyla kullanıcı dokunmadan
       "Bu alan zorunlu." yazdırıyordu. [autofocus] isteyen alan yine alır. */
    var g = m.querySelector('[autofocus]') || m.querySelector('.kit-kapi-kutu');
    if (g) { if (!g.hasAttribute('autofocus') && !g.hasAttribute('tabindex')) g.setAttribute('tabindex', '-1'); g.focus(); }
  }
  function modalKapat() {
    if (!acikModal) return;
    acikModal.hidden = true; acikModal = null; B.classList.remove('ap-modal-acik');
    if (onceOdak && document.contains(onceOdak)) onceOdak.focus();
  }
  window.AP_MODAL_AC = modalAc; window.AP_MODAL_KAPAT = modalKapat;
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-modal]');
    if (a) { e.preventDefault(); modalAc(a.getAttribute('data-modal'), a); return; }
    if (e.target.closest('[data-modal-kapat]') || (acikModal && e.target === acikModal)) { e.preventDefault(); modalKapat(); }
  });
  /* Modal içindeki onay düğmesi: zorunlu alanları denetler, toast basar */
  document.addEventListener('click', function (e) {
    var d = e.target.closest('[data-modal-onay]'); if (!d) return;
    e.preventDefault();
    var m = d.closest('.ap-modal'); var eksik = null;
    if (m) m.querySelectorAll('[required]').forEach(function (g) {
      var bos = g.type === 'checkbox' ? !g.checked : !String(g.value || '').trim();
      g.classList.toggle('hatali', bos);
      var al = g.closest('.alan'); if (al) al.classList.toggle('hatali', bos);
      if (bos && !eksik) eksik = g;
    });
    if (eksik) { eksik.focus(); AP_TOAST('Zorunlu alanları doldur.', 'hata'); return; }
    var ev = new CustomEvent('ap-onaylandi', { cancelable: true, detail: { modal: m, dugme: d } });
    (m || document).dispatchEvent(ev);
    modalKapat();
    AP_TOAST(d.getAttribute('data-modal-onay') + ' (maket: kaydedilmedi)');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (acikModal) { modalKapat(); return; }
    if (acik) { var t = acik; kapat(t); t.focus(); return; }
    if (B.classList.contains('panel-acik')) {
      B.classList.remove('panel-acik');
      var d = document.querySelector('.panel-ac'); if (d) { d.setAttribute('aria-expanded', 'false'); d.focus(); }
    }
  });

  /* ---- tablo sıralama -------------------------------------------------- */
  document.addEventListener('click', function (e) {
    var d = e.target.closest('.tablo th.sirali > button'); if (!d) return;
    var th = d.parentElement, tablo = th.closest('table');
    var bas = [].slice.call(tablo.querySelectorAll('thead th'));
    var i = bas.indexOf(th), artan = th.getAttribute('aria-sort') !== 'ascending';
    bas.forEach(function (x) { if (x !== th) x.removeAttribute('aria-sort'); });
    th.setAttribute('aria-sort', artan ? 'ascending' : 'descending');
    var g = tablo.tBodies[0]; if (!g) return;
    var m = function (tr) { var h = tr.children[i]; return h ? (h.getAttribute('data-sira') || h.textContent || '').trim() : ''; };
    [].slice.call(g.rows).sort(function (a, b) { return m(a).localeCompare(m(b), 'tr', { numeric: true }) * (artan ? 1 : -1); })
      .forEach(function (tr) { g.appendChild(tr); });
  });

  /* ---- üst çubuk araması ---------------------------------------------- */
  var EKRANLAR = [
    ['genel-bakis.html', 'fa-gauge-high', 'Genel Bakış'], ['danisanlar.html', 'fa-users', 'Danışanlar'],
    ['programlar.html', 'fa-clipboard-list', 'Programlar'], ['program-ata.html', 'fa-plus', 'Program ata'],
    ['randevular.html', 'fa-calendar-days', 'Randevular'], ['mesajlar.html', 'fa-comments', 'Mesajlar'],
    ['hizmetler.html', 'fa-box-open', 'Hizmetlerim'], ['hizmet-form.html', 'fa-plus', 'Yeni hizmet paketi'],
    ['kazanclar.html', 'fa-wallet', 'Kazançlar ve Ödemeler'], ['degerlendirmeler.html', 'fa-star', 'Değerlendirmeler'],
    ['profilim.html', 'fa-id-card', 'Profilim'], ['ayarlar.html', 'fa-sliders', 'Ayarlar']
  ];
  var ara = document.getElementById('apUstAra'), sonuc = document.getElementById('apUstAraSonuc');
  function tr(s) { return String(s).toLocaleLowerCase('tr-TR'); }
  function araBas() {
    if (!ara || !sonuc) return;
    var q = tr(ara.value.trim()), h = '';
    var ek = EKRANLAR.filter(function (x) { return !q || tr(x[2]).indexOf(q) > -1; });
    var dn = (window.AP ? AP.danisanlar : []).filter(function (d) { return q && tr(d.ad).indexOf(q) > -1; });
    if (ek.length) h += '<div class="acilir-bas">Ekranlar</div>' + ek.map(function (x) {
      return '<a class="acilir-kalem" role="option" href="' + x[0] + '"><i class="fa-solid ' + x[1] + '" aria-hidden="true"></i>' + x[2] + '<span class="yan">Ekran</span></a>';
    }).join('');
    if (dn.length) h += '<div class="acilir-bas">Danışanlar</div>' + dn.map(function (d) {
      return '<a class="acilir-kalem" role="option" href="danisan-detay.html?d=' + d.id + '"><i class="fa-solid fa-user" aria-hidden="true"></i>' + AP.esc(d.ad) + '<span class="yan">' + AP.esc(d.paket) + '</span></a>';
    }).join('');
    if (!h) h = '<div class="acilir-bos">“' + (window.AP ? AP.esc(ara.value) : '') + '” için sonuç yok.</div>';
    sonuc.innerHTML = h;
  }
  if (ara && sonuc) {
    ara.addEventListener('focus', function () { araBas(); sonuc.hidden = false; ara.setAttribute('aria-expanded', 'true'); });
    ara.addEventListener('input', function () { araBas(); sonuc.hidden = false; });
    ara.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { var a = sonuc.querySelector('a'); if (a) location.href = a.getAttribute('href'); }
      if (e.key === 'Escape') { sonuc.hidden = true; ara.setAttribute('aria-expanded', 'false'); }
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.panel-arama')) { sonuc.hidden = true; ara.setAttribute('aria-expanded', 'false'); }
    });
  }
  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && ara) { e.preventDefault(); ara.focus(); }
  });

  /* ---- menü sayaçları -------------------------------------------------- */
  function sayaclar() {
    var m = document.querySelector('[data-sayac="mesaj"]');
    if (m && window.AP_MESAJ) {
      var n = AP_MESAJ.toplamOkunmamis();
      m.textContent = n; m.hidden = n === 0;
      var l = m.closest('a'); if (l) l.setAttribute('aria-label', 'Mesajlar, ' + n + ' okunmamış');
    }
    var r = document.querySelector('[data-sayac="randevu"]');
    if (r && window.AP) {
      var k = AP.randevular.filter(function (x) { return x.durum === 'onay-bekliyor'; }).length;
      r.textContent = k; r.hidden = k === 0;
    }
  }
  window.AP_SAYAC_TAZELE = sayaclar;
  sayaclar();
  window.addEventListener('ap-mesaj-degisti', sayaclar);
  window.addEventListener('storage', sayaclar);
})();
