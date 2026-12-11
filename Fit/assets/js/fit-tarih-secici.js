/* ==================================================================
   FIT · TARİH VE SAAT SEÇİCİ — paylaşılan tek bileşen (revize 9, 2026-12-11)
   Eşi: assets/css/fit-tarih-secici.css

   NE YAPAR
   Tarayıcının kendi date/time açılır seçicisinin yerine sistem diline
   uygun bir pano açar. `<input type="date|time" data-fts>` taşıyan her
   alan kendiliğinden bağlanır (sonradan innerHTML ile basılanlar da:
   MutationObserver). Elle bağlamak için: FitTarihSecici.bagla(input).

   MEVCUT KAYIT DAVRANIŞI DEĞİŞMEZ
   - Asıl <input> DOM'da, aynı id ve aynı türle kalır; yalnız görünmez
     olur. Değer yine ISO biçimindedir (tarih YYYY-MM-DD, saat HH:MM).
   - Seçim yapılınca input.value yazılır, ardından `input` ve `change`
     olayları (kabarcıklı) gönderilir: sayfanın kendi dinleyicileri,
     delegasyonlu olanlar dahil, eskisi gibi çalışır.
   - Sayfa kodu `input.value = …` yazarsa tetik düğmesi kendini günceller;
     `input.focus()` çağrısı tetik düğmesine yönlenir.
   - `min` / `max` öznitelikleri açılış anında okunur. Tarihte `min` yoksa
     bugün kabul edilir: geçmiş günler seçilemez. Saatte `step` (saniye)
     dakika adımını belirler (yoksa 5 dk).

   ERİŞİLEBİLİRLİK
   Tetik: <button aria-haspopup="dialog" aria-expanded>. Etiket (label for)
   tetiğe yönlendirilir. Pano role="dialog". Takvim: ok tuşları gün/hafta,
   Home/End hafta başı/sonu, PageUp/PageDown ay (Shift ile yıl), Enter/Boşluk
   seçer. Saat: ↑/↓ sütun içinde, ←/→ sütunlar arası, Enter onaylar.
   Esc ve dışarı tıklama kapatır, odak tetiğe döner.
   Telefonda (≤560px) pano alttan açılan sayfa olur, ekrandan taşmaz.
   ================================================================== */
(function (kok, d) {
  'use strict';
  if (kok.FitTarihSecici) return;

  var AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var GUN_KISA = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
  var GUN_TAM = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
  var DEGER = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  var sayac = 0;
  var acik = null;          /* { girdi, tetik, pano, perde, tur, ... } */

  /* ---------- yardımcılar ---------- */
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(t) { return t.getFullYear() + '-' + p2(t.getMonth() + 1) + '-' + p2(t.getDate()); }
  function ayrist(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function bugun() { var t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); }
  function gunEkle(t, n) { return new Date(t.getFullYear(), t.getMonth(), t.getDate() + n); }
  function ayEkle(t, n) {
    var y = new Date(t.getFullYear(), t.getMonth() + n, 1);
    var son = new Date(y.getFullYear(), y.getMonth() + 1, 0).getDate();
    return new Date(y.getFullYear(), y.getMonth(), Math.min(t.getDate(), son));
  }
  function haftaGunu(t) { return (t.getDay() + 6) % 7; }           /* 0 = Pazartesi */
  function tarihUzun(t) { return t.getDate() + ' ' + AYLAR[t.getMonth()] + ' ' + t.getFullYear() + ', ' + GUN_TAM[haftaGunu(t)]; }
  function tarihKisa(t) { return t.getDate() + ' ' + AYLAR[t.getMonth()] + ' ' + t.getFullYear() + ' · ' + GUN_KISA[haftaGunu(t)]; }
  function saatAyrist(s) { var m = /^(\d{1,2}):(\d{2})/.exec(s || ''); return m ? { s: +m[1], d: +m[2] } : null; }
  function deger(g) { return DEGER.get.call(g); }
  function ik(ad) { return '<i class="fa-solid fa-' + ad + '" aria-hidden="true"></i>'; }

  function etiketMetni(g) {
    var e = g.getAttribute('aria-label');
    if (e) return e.trim();
    var l = g.labels && g.labels[0];
    if (l) {
      var k = l.cloneNode(true);
      Array.prototype.forEach.call(k.querySelectorAll('input,button,.fts-tetik,.req'), function (x) { x.remove(); });
      return k.textContent.replace(/\s+/g, ' ').trim();
    }
    return g._fts.tur === 'time' ? 'Saat' : 'Tarih';
  }

  /* ---------- tetik düğmesi ---------- */
  function guncelle(g) {
    var b = g._fts && g._fts.tetik; if (!b) return;
    var v = deger(g), metin, bos = !v;
    if (g._fts.tur === 'time') metin = v ? v.slice(0, 5) : 'Saat seç';
    else { var t = ayrist(v); metin = t ? tarihKisa(t) : 'Tarih seç'; bos = !t; }
    b.querySelector('.fts-deger').textContent = metin;
    b.classList.toggle('is-bos', bos);
    var uzun = bos ? 'seçilmedi' : (g._fts.tur === 'time' ? v.slice(0, 5) : tarihUzun(ayrist(v)));
    b.setAttribute('aria-label', etiketMetni(g) + ': ' + uzun);
  }

  function bagla(g) {
    if (!g || g._fts || g.tagName !== 'INPUT') return;
    var tur = (g.getAttribute('type') || '').toLowerCase();
    if (tur !== 'date' && tur !== 'time') return;
    var odakta = d.activeElement === g;
    var b = d.createElement('button');
    b.type = 'button';
    b.id = (g.id || ('fts' + (++sayac))) + '-secici';
    b.className = 'fts-tetik' + (g.classList.contains('fk-input') || g.classList.contains('alan-girdi') ? ' fts-tam' : '');
    b.setAttribute('aria-haspopup', 'dialog');
    b.setAttribute('aria-expanded', 'false');
    b.innerHTML = ik(tur === 'time' ? 'clock' : 'calendar-days') + '<span class="fts-deger"></span>' + ik('chevron-down fts-ok-imi');
    g._fts = { tur: tur, tetik: b };

    /* etiket tetiğe: `for` ile bağlıysa yönlendir; sarmalıyorsa tetik
       girdiden önce durur ve etiketin ilk denetimi olur */
    Array.prototype.forEach.call(g.labels || [], function (l) { if (l.htmlFor === g.id) l.htmlFor = b.id; });
    g.parentNode.insertBefore(b, g);
    g.classList.add('fts-gizli');
    g.setAttribute('tabindex', '-1');
    g.setAttribute('aria-hidden', 'true');
    if (g.disabled) b.disabled = true;

    Object.defineProperty(g, 'value', {
      configurable: true,
      get: function () { return DEGER.get.call(this); },
      set: function (v) { DEGER.set.call(this, v); guncelle(this); }
    });
    g.focus = function (o) { b.focus(o); };
    g.showPicker = function () { ac(g); };
    g.addEventListener('change', function () { guncelle(g); });
    new MutationObserver(function () { b.disabled = g.disabled; guncelle(g); })
      .observe(g, { attributes: true, attributeFilter: ['disabled', 'value', 'aria-label'] });

    b.addEventListener('click', function () {
      if (acik && acik.girdi === g) kapat(true); else ac(g);
    });
    b.addEventListener('keydown', function (e) {
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !(acik && acik.girdi === g)) { e.preventDefault(); ac(g); }
    });
    guncelle(g);
    if (odakta) b.focus({ preventScroll: true });
  }

  /* ---------- pano: ortak ---------- */
  function ac(g) {
    if (acik) kapat(false);
    var tur = g._fts.tur, b = g._fts.tetik;
    var pano = d.createElement('div');
    pano.className = 'fts-pano fts-' + (tur === 'time' ? 'saat' : 'tarih');
    pano.id = b.id + '-pano';
    pano.setAttribute('role', 'dialog');
    pano.setAttribute('aria-modal', 'false');
    pano.setAttribute('aria-label', etiketMetni(g) + ' — ' + (tur === 'time' ? 'saat seç' : 'tarih seç'));
    var perde = d.createElement('div'); perde.className = 'fts-perde';
    d.body.appendChild(perde); d.body.appendChild(pano);
    acik = { girdi: g, tetik: b, pano: pano, perde: perde, tur: tur };
    b.setAttribute('aria-expanded', 'true'); b.setAttribute('aria-controls', pano.id);
    if (tur === 'time') saatKur(); else tarihKur();
    konumla();
    requestAnimationFrame(function () { if (acik) { pano.classList.add('is-acik'); perde.classList.add('is-acik'); } });
  }

  function kapat(odakGeri) {
    if (!acik) return;
    var a = acik; acik = null;
    a.tetik.setAttribute('aria-expanded', 'false'); a.tetik.removeAttribute('aria-controls');
    a.pano.remove(); a.perde.remove();
    if (odakGeri) a.tetik.focus({ preventScroll: true });
  }

  function yaz(v) {
    var g = acik.girdi;
    kapat(true);
    DEGER.set.call(g, v); guncelle(g);
    g.dispatchEvent(new Event('input', { bubbles: true }));
    g.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function telefon() { return kok.innerWidth <= 560; }
  function konumla() {
    if (!acik) return;
    var p = acik.pano, r = acik.tetik.getBoundingClientRect();
    var alt = telefon();
    p.classList.toggle('fts-alttan', alt); acik.perde.classList.toggle('fts-alttan', alt);
    if (alt) { p.style.top = p.style.left = ''; return; }
    var W = kok.innerWidth, H = kok.innerHeight, w = p.offsetWidth, h = p.offsetHeight;
    var ust = r.bottom + 8;
    if (ust + h > H - 12 && r.top - 8 - h >= 12) ust = r.top - 8 - h;    /* altta yer yoksa üstte */
    ust = Math.max(12, Math.min(ust, H - h - 12));
    var sol = Math.max(12, Math.min(r.left, W - w - 12));
    p.style.top = Math.round(ust) + 'px'; p.style.left = Math.round(sol) + 'px';
  }

  /* ---------- TARİH ---------- */
  function sinirlar() {
    var g = acik.girdi;
    var min = ayrist(g.getAttribute('min')) || bugun();
    var max = ayrist(g.getAttribute('max'));
    return { min: min, max: max };
  }
  function secilebilir(t, s) { return t >= s.min && (!s.max || t <= s.max); }

  function tarihKur() {
    var s = sinirlar(), sec = ayrist(deger(acik.girdi));
    var odak = sec && secilebilir(sec, s) ? sec : (secilebilir(bugun(), s) ? bugun() : s.min);
    acik.odak = odak; acik.sec = sec;
    acik.pano.innerHTML =
      '<div class="fts-bas">' +
        '<button type="button" class="fts-ok" data-ay="-1" aria-label="Önceki ay">' + ik('chevron-left') + '</button>' +
        '<b class="fts-baslik" id="' + acik.pano.id + '-b" aria-live="polite"></b>' +
        '<button type="button" class="fts-ok" data-ay="1" aria-label="Sonraki ay">' + ik('chevron-right') + '</button>' +
      '</div>' +
      '<table class="fts-takvim" role="grid" aria-labelledby="' + acik.pano.id + '-b"><thead><tr>' +
        GUN_KISA.map(function (k, i) { return '<th scope="col" abbr="' + GUN_TAM[i] + '"><span aria-hidden="true">' + k + '</span><span class="fts-sr">' + GUN_TAM[i] + '</span></th>'; }).join('') +
      '</tr></thead><tbody></tbody></table>' +
      '<div class="fts-alt">' +
        '<button type="button" class="fts-metin" data-hizli="bugun">' + ik('calendar-check') + ' Bugün</button>' +
        '<button type="button" class="fts-metin" data-kapat>Kapat</button>' +
      '</div>';
    acik.pano.addEventListener('click', tarihTik);
    acik.pano.addEventListener('keydown', tarihTus);
    ayCiz(true);
  }

  function ayCiz(odakla) {
    var a = acik, s = sinirlar(), o = a.odak, by = bugun();
    var ilk = new Date(o.getFullYear(), o.getMonth(), 1);
    var gunSay = new Date(o.getFullYear(), o.getMonth() + 1, 0).getDate();
    var bos = haftaGunu(ilk), html = '<tr>', h = 0;
    for (var i = 0; i < bos; i++, h++) html += '<td></td>';
    for (var g = 1; g <= gunSay; g++, h++) {
      if (h && h % 7 === 0) html += '</tr><tr>';
      var t = new Date(o.getFullYear(), o.getMonth(), g), y = ymd(t), ok = secilebilir(t, s);
      var secili = a.sec && ymd(a.sec) === y;
      html += '<td role="gridcell"' + (secili ? ' aria-selected="true"' : '') + '><button type="button" class="fts-gun' +
        (secili ? ' is-secili' : '') + (y === ymd(by) ? ' is-bugun' : '') + '" data-t="' + y + '" tabindex="' + (y === ymd(o) ? '0' : '-1') + '"' +
        (ok ? '' : ' disabled aria-disabled="true"') + (y === ymd(by) ? ' aria-current="date"' : '') +
        ' aria-label="' + tarihUzun(t) + (y === ymd(by) ? ', bugün' : '') + (secili ? ', seçili' : '') + '">' + g + '</button></td>';
    }
    while (h % 7) { html += '<td></td>'; h++; }
    a.pano.querySelector('tbody').innerHTML = html + '</tr>';
    a.pano.querySelector('.fts-baslik').textContent = AYLAR[o.getMonth()] + ' ' + o.getFullYear();
    var oncekiAySonu = new Date(o.getFullYear(), o.getMonth(), 0);
    var sonrakiAyIlk = new Date(o.getFullYear(), o.getMonth() + 1, 1);
    a.pano.querySelector('[data-ay="-1"]').disabled = oncekiAySonu < s.min;
    a.pano.querySelector('[data-ay="1"]').disabled = !!(s.max && sonrakiAyIlk > s.max);
    var hb = a.pano.querySelector('[data-hizli="bugun"]'); if (hb) hb.disabled = !secilebilir(by, s);
    if (odakla) { var f = a.pano.querySelector('.fts-gun[tabindex="0"]'); if (f) f.focus({ preventScroll: true }); }
    konumla();
  }

  function odakGit(t) {
    var s = sinirlar();
    if (t < s.min) t = s.min;
    if (s.max && t > s.max) t = s.max;
    acik.odak = t; ayCiz(true);
  }

  function tarihTik(e) {
    var x = e.target.closest('button'); if (!x || x.disabled) return;
    if (x.hasAttribute('data-kapat')) { kapat(true); return; }
    if (x.hasAttribute('data-ay')) {
      var yeni = ayEkle(acik.odak, +x.getAttribute('data-ay')), s = sinirlar();
      if (yeni < s.min) yeni = s.min;
      acik.odak = yeni; ayCiz(false); x.focus({ preventScroll: true });
      if (x.disabled) { var f = acik.pano.querySelector('.fts-gun[tabindex="0"]'); if (f) f.focus(); }
      return;
    }
    if (x.getAttribute('data-hizli') === 'bugun') { yaz(ymd(bugun())); return; }
    if (x.hasAttribute('data-t')) yaz(x.getAttribute('data-t'));
  }

  function tarihTus(e) {
    var x = e.target;
    if (!x.classList || !x.classList.contains('fts-gun')) return;
    var t = ayrist(x.getAttribute('data-t')), n = null;
    switch (e.key) {
      case 'ArrowLeft': n = gunEkle(t, -1); break;
      case 'ArrowRight': n = gunEkle(t, 1); break;
      case 'ArrowUp': n = gunEkle(t, -7); break;
      case 'ArrowDown': n = gunEkle(t, 7); break;
      case 'Home': n = gunEkle(t, -haftaGunu(t)); break;
      case 'End': n = gunEkle(t, 6 - haftaGunu(t)); break;
      case 'PageUp': n = ayEkle(t, e.shiftKey ? -12 : -1); break;
      case 'PageDown': n = ayEkle(t, e.shiftKey ? 12 : 1); break;
      default: return;
    }
    e.preventDefault(); odakGit(n);
  }

  /* ---------- SAAT ---------- */
  function saatKur() {
    var g = acik.girdi, v = saatAyrist(deger(g));
    var adim = parseInt(g.getAttribute('step'), 10);
    adim = adim >= 60 ? Math.max(1, Math.round(adim / 60)) : 5;
    var dk = []; for (var m = 0; m < 60; m += adim) dk.push(m);
    if (v && dk.indexOf(v.d) < 0) { dk.push(v.d); dk.sort(function (a, b) { return a - b; }); }
    acik.s = v ? v.s : null; acik.d = v ? v.d : null;
    function sutun(ad, liste, sec, anahtar) {
      return '<div class="fts-sutun"><span class="fts-sutun-ad" id="' + acik.pano.id + '-' + anahtar + '">' + ad + '</span>' +
        '<div class="fts-liste" role="listbox" aria-labelledby="' + acik.pano.id + '-' + anahtar + '" data-sutun="' + anahtar + '">' +
        liste.map(function (n) {
          return '<button type="button" role="option" class="fts-sec' + (n === sec ? ' is-secili' : '') + '" data-v="' + n + '" aria-selected="' + (n === sec) + '" tabindex="-1">' + p2(n) + '</button>';
        }).join('') + '</div></div>';
    }
    var saatler = []; for (var s = 0; s < 24; s++) saatler.push(s);
    acik.pano.innerHTML =
      '<div class="fts-bas fts-bas-saat"><b class="fts-baslik">Saat seç</b><output class="fts-okuma" aria-live="polite"></output></div>' +
      '<div class="fts-sutunlar">' + sutun('Saat', saatler, acik.s, 's') + '<span class="fts-iki-nokta" aria-hidden="true">:</span>' + sutun('Dakika', dk, acik.d, 'd') + '</div>' +
      '<div class="fts-alt">' +
        '<button type="button" class="fts-metin" data-temizle>Temizle</button>' +
        '<button type="button" class="fts-tamam" data-tamam>' + ik('check') + ' Tamam</button>' +
      '</div>';
    acik.pano.addEventListener('click', saatTik);
    acik.pano.addEventListener('keydown', saatTus);
    saatOku();
    ['s', 'd'].forEach(function (k) {
      var l = acik.pano.querySelector('[data-sutun="' + k + '"]');
      var hedef = l.querySelector('.is-secili') || l.querySelector(k === 's' ? '[data-v="' + new Date().getHours() + '"]' : '.fts-sec');
      hedef.setAttribute('tabindex', '0');
      requestAnimationFrame(function () { if (acik) ortala(l, hedef); });
    });
    var ilk = acik.pano.querySelector('[data-sutun="s"] [tabindex="0"]');
    if (ilk) ilk.focus({ preventScroll: true });
  }

  function ortala(l, x) {
    var lr = l.getBoundingClientRect(), xr = x.getBoundingClientRect();
    l.scrollTop += (xr.top - lr.top) - (l.clientHeight - xr.height) / 2;
  }

  function saatOku() {
    var a = acik, ok = a.s !== null && a.d !== null;
    a.pano.querySelector('.fts-okuma').textContent = (a.s === null ? '--' : p2(a.s)) + ':' + (a.d === null ? '--' : p2(a.d));
    a.pano.querySelector('[data-tamam]').disabled = !ok;
  }

  function saatSec(x) {
    var l = x.parentNode, k = l.getAttribute('data-sutun'), v = +x.getAttribute('data-v');
    Array.prototype.forEach.call(l.children, function (o) {
      var on = o === x; o.classList.toggle('is-secili', on); o.setAttribute('aria-selected', on); o.setAttribute('tabindex', on ? '0' : '-1');
    });
    acik[k] = v;
    if (k === 's' && acik.d === null) {                 /* dakika boşsa ilkini öner */
      var ilkD = acik.pano.querySelector('[data-sutun="d"] .fts-sec'); if (ilkD) saatSec(ilkD);
    }
    saatOku();
  }

  function saatTik(e) {
    var x = e.target.closest('button'); if (!x || x.disabled) return;
    if (x.hasAttribute('data-tamam')) { yaz(p2(acik.s) + ':' + p2(acik.d)); return; }
    if (x.hasAttribute('data-temizle')) { yaz(''); return; }
    if (x.classList.contains('fts-sec')) { saatSec(x); x.focus({ preventScroll: true }); }
  }

  function saatTus(e) {
    var x = e.target;
    if (!x.classList || !x.classList.contains('fts-sec')) return;
    var l = x.parentNode, n = null;
    if (e.key === 'ArrowDown') n = x.nextElementSibling;
    else if (e.key === 'ArrowUp') n = x.previousElementSibling;
    else if (e.key === 'Home') n = l.firstElementChild;
    else if (e.key === 'End') n = l.lastElementChild;
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      var diger = acik.pano.querySelector('[data-sutun="' + (l.getAttribute('data-sutun') === 's' ? 'd' : 's') + '"]');
      var f = diger.querySelector('[tabindex="0"]') || diger.firstElementChild; e.preventDefault(); f.focus(); return;
    } else if (e.key === 'Enter') {
      e.preventDefault(); saatSec(x);
      if (acik.s !== null && acik.d !== null) yaz(p2(acik.s) + ':' + p2(acik.d));
      return;
    } else return;
    e.preventDefault();
    if (n) { saatSec(n); n.focus(); n.scrollIntoView({ block: 'nearest' }); }
  }

  /* ---------- genel kapanış olayları ---------- */
  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && acik) { e.preventDefault(); e.stopPropagation(); kapat(true); }
  }, true);
  d.addEventListener('pointerdown', function (e) {
    if (!acik) return;
    if (acik.pano.contains(e.target) || acik.tetik.contains(e.target)) return;
    kapat(false);
  }, true);
  d.addEventListener('focusin', function (e) {
    if (!acik) return;
    if (acik.pano.contains(e.target) || acik.tetik === e.target) return;
    kapat(false);
  });
  kok.addEventListener('resize', konumla);
  kok.addEventListener('scroll', function () { if (acik && !telefon()) konumla(); }, true);

  /* ---------- kendiliğinden bağlanma ---------- */
  function tara(kap) {
    if (!kap || !kap.querySelectorAll) return;
    if (kap.matches && kap.matches('input[data-fts]')) bagla(kap);
    Array.prototype.forEach.call(kap.querySelectorAll('input[data-fts]'), bagla);
  }
  function basla() {
    tara(d);
    new MutationObserver(function (k) {
      for (var i = 0; i < k.length; i++) for (var j = 0; j < k[i].addedNodes.length; j++) {
        var n = k[i].addedNodes[j]; if (n.nodeType === 1) tara(n);
      }
      if (acik && !d.body.contains(acik.tetik)) kapat(false);
    }).observe(d.documentElement, { childList: true, subtree: true });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', basla); else basla();

  kok.FitTarihSecici = { bagla: bagla, kapat: function () { kapat(true); }, tara: tara };
})(window, document);
