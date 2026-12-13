/* =====================================================================
   fit-programlarim · kart eylemleri (••• menüsü, Duraklat / Sürdür /
   Bırak / Geri al) — 2026-12-11 · sayfalar
   · Durum yalnız bu cihazda (localStorage) tutulur; ağ isteği yok.
   · Girişsiz kullanıcıda menü kalemleri kabuğun giriş kapısını açar
     (data-lg-gate, capture aşamasında keser) — bu dosya o tıklamayı görmez.
   · Bırak onay ister. Duraklatılan kart "Duraklatıldı" rozeti alır ve ana
     eylemi "Sürdür" olur; kart tıklaması o durumda programı sürdürür.
   ===================================================================== */
(function () {
  'use strict';
  var ANAHTAR = 'dadafit-programlarim-kart-durum';
  var kartlar = [].slice.call(document.querySelectorAll('.pk-kart[data-pk]'));
  if (!kartlar.length) return;

  function oku() { try { return JSON.parse(localStorage.getItem(ANAHTAR)) || {}; } catch (e) { return {}; } }
  function yaz(d) { try { localStorage.setItem(ANAHTAR, JSON.stringify(d)); } catch (e) {} }
  var durumlar = oku();

  var ETIKET = {
    devam: { go: 'Devam Et' },
    duraklatildi: { rozet: 'Duraklatıldı', sinif: 'wait', ikon: 'fa-circle-pause', go: 'Sürdür' },
    birakildi: { rozet: 'Bırakıldı', sinif: 'off', ikon: 'fa-circle-xmark', go: 'Özeti Gör' }
  };

  function ciz(kart) {
    var d = durumlar[kart.getAttribute('data-pk')] || 'devam';
    var e = ETIKET[d] || ETIKET.devam;
    kart.classList.toggle('is-duraklatildi', d === 'duraklatildi');
    kart.classList.toggle('is-birakildi', d === 'birakildi');
    var r = kart.querySelector('.pk-durum');
    if (r) {
      r.hidden = !e.rozet;
      r.className = 'fp-badge pk-durum' + (e.sinif ? ' ' + e.sinif : '');
      r.innerHTML = e.rozet ? '<i class="fa-solid ' + e.ikon + '" aria-hidden="true"></i> ' + e.rozet : '';
    }
    var go = kart.querySelector('.pk-go-t');
    if (go) go.textContent = e.go;
    var goster = { durakla: d === 'devam', surdur: d === 'duraklatildi', birak: d !== 'birakildi', geri: d === 'birakildi' };
    [].forEach.call(kart.querySelectorAll('[data-pk-eylem]'), function (b) {
      b.hidden = !goster[b.getAttribute('data-pk-eylem')];
    });
  }

  function menuKapat(kart, odakDugmeye) {
    var btn = kart.querySelector('.pk-menu-btn'), l = kart.querySelector('.pk-menu-liste');
    if (!l || l.hidden) return;
    l.hidden = true; btn.setAttribute('aria-expanded', 'false');
    if (odakDugmeye) btn.focus();
  }
  function hepsiniKapat(haric) { kartlar.forEach(function (k) { if (k !== haric) menuKapat(k); }); }
  function gorunenKalemler(kart) {
    return [].filter.call(kart.querySelectorAll('[data-pk-eylem]'), function (b) { return !b.hidden; });
  }
  function menuAc(kart) {
    hepsiniKapat(kart);
    var btn = kart.querySelector('.pk-menu-btn'), l = kart.querySelector('.pk-menu-liste');
    l.hidden = false; btn.setAttribute('aria-expanded', 'true');
    var k = gorunenKalemler(kart); if (k[0]) k[0].focus();
  }
  function durumYap(kart, d) {
    var ad = kart.getAttribute('data-pk');
    if (d === 'devam') delete durumlar[ad]; else durumlar[ad] = d;
    yaz(durumlar); ciz(kart);
  }
  function onayAc(kart) {
    var o = kart.querySelector('.pk-onay'); if (!o) return;
    o.hidden = false;
    var b = o.querySelector('[data-pk-onay="hayir"]'); if (b) b.focus();
  }
  function onayKapat(kart) {
    var o = kart.querySelector('.pk-onay'); if (o) o.hidden = true;
    kart.querySelector('.pk-menu-btn').focus();
  }

  kartlar.forEach(function (kart) {
    ciz(kart);
    var btn = kart.querySelector('.pk-menu-btn');
    btn.addEventListener('click', function () {
      var l = kart.querySelector('.pk-menu-liste');
      if (l.hidden) menuAc(kart); else menuKapat(kart);
    });
    kart.addEventListener('click', function (e) {
      var k = e.target.closest('[data-pk-eylem]');
      if (k) {
        var ey = k.getAttribute('data-pk-eylem');
        menuKapat(kart);
        if (ey === 'durakla') { durumYap(kart, 'duraklatildi'); btn.focus(); }
        else if (ey === 'surdur' || ey === 'geri') { durumYap(kart, 'devam'); btn.focus(); }
        else if (ey === 'birak') onayAc(kart);
        return;
      }
      var o = e.target.closest('[data-pk-onay]');
      if (o) {
        if (o.getAttribute('data-pk-onay') === 'evet') { durumYap(kart, 'birakildi'); }
        onayKapat(kart);
        return;
      }
      /* duraklatılmış kartta ana eylem "Sürdür": kart tıklaması sürdürür, sayfa değişmez.
         Girişsizde kabuğun kapısı açılır (durum değişmez). */
      var a = e.target.closest('a.hub-card');
      if (a && kart.classList.contains('is-duraklatildi')) {
        e.preventDefault();
        if (!document.body.classList.contains('is-auth') && window.__lgGate) {
          window.__lgGate('Program durumunu değiştirmek için giriş yap', 'Programı sürdürmek için hesabına giriş yapman gerekiyor.');
          return;
        }
        durumYap(kart, 'devam');
      }
    });
    kart.addEventListener('keydown', function (e) {
      var l = kart.querySelector('.pk-menu-liste');
      if (e.key === 'Escape') {
        if (!l.hidden) { menuKapat(kart, true); e.stopPropagation(); }
        else if (!kart.querySelector('.pk-onay').hidden) { onayKapat(kart); e.stopPropagation(); }
        return;
      }
      if (l.hidden || !l.contains(document.activeElement)) return;
      var k = gorunenKalemler(kart), i = k.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); k[(i + 1) % k.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); k[(i - 1 + k.length) % k.length].focus(); }
      else if (e.key === 'Home') { e.preventDefault(); k[0].focus(); }
      else if (e.key === 'End') { e.preventDefault(); k[k.length - 1].focus(); }
      else if (e.key === 'Tab') { menuKapat(kart); }
    });
  });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.pk-menu')) hepsiniKapat(null);
  });
})();
