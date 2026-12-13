/* =====================================================================
   DadaFit · ARAMA SAYFASI (fit-ara-v1.html) — istemci tarafı arama
   ---------------------------------------------------------------------
   KAYNAKLAR (uydurma kayıt yok):
     window.FIT_ARAMA_DIZIN  → egzersiz · program · challenge · antrenör ·
                               salon · fit testi · hareket rehberi
                               (assets/js/fit-arama-dizin.js, üretilmiş)
     window.SOZLUK.TERIMLER  → spor sözlüğü (sozluk-veri.js)
     window.FIT_ETKINLIK     → etkinlikler (fit-etkinlik-veri.js)
     window.FIT_ROTA         → rotalar (fit-rota-veri.js)

   DURUM URL'DEN OKUNUR: ?q=sorgu&tab=tür&sayfa=N. Arama formu GET ile
   gönderilir (her arama ayrı geçmiş kaydı → geri tuşu önceki aramaya
   döner); sekme ve sayfa değişimi pushState ile yazılır, popstate ile
   geri okunur.

   SAYFALAMA (kural: kart gösteren her sayfada): tür sekmesinde 24'lük
   sayfa — Gourmet /gourmet-ara `nav.pagi` (24 kart/sayfa). Bileşen ortak:
   `nav.pagi > button.pg`, motor FIT_SAYFALAMA_BAGLA (fit-sayfalama-bagla.js,
   *-v1'de FIT_PAGI'ye bağlanır). Adresi bu betik yazar (param:false), çünkü
   sayfa numarası sekmeyle birlikte tek durumdur. "Tümü" görünümü grup
   özetidir (grup başına 8 + "Tamamını Gör"), sayfalanmaz — Gastro/Gourmet.

   EŞLEŞTİRME: Türkçe harfler ve büyük/küçük harf yok sayılır
   (İ/I/ı → i · ş → s · ğ → g · ü → u · ö → o · ç → c · â/î/û → a/i/u).
   Sorgunun HER kelimesi kaydın metninde geçmeli (VE). Puan: adla tam
   eşleşme > adın başı > ad içinde kelime başı > ad içinde > alt satır >
   açıklama.

   SON ARAMALAR: localStorage `dm_fit_recent` ([{q,t}], en çok 8). Anahtar
   eski fit-arama.html ile aynı → geçmiş kaybolmaz.

   Bu betik fit-shell.js'ten ÖNCE yüklenir: kabuğun hero → panel dikişi
   hangi bölümün görünür olduğunu sayfa açılırken ölçüyor.
   ===================================================================== */
(function () {
  'use strict';
  var d = document, w = window;
  var $ = function (id) { return d.getElementById(id); };

  /* ---- 1 · NORMALİZASYON ------------------------------------------- */
  var HARF = { 'İ': 'i', 'I': 'i', 'ı': 'i', 'Ş': 's', 'ş': 's', 'Ğ': 'g', 'ğ': 'g', 'Ü': 'u', 'ü': 'u',
    'Ö': 'o', 'ö': 'o', 'Ç': 'c', 'ç': 'c', 'Â': 'a', 'â': 'a', 'Î': 'i', 'î': 'i', 'Û': 'u', 'û': 'u' };
  /* karakter karakter (1:1) — vurgulama için konumlar korunur */
  function sade11(s) {
    s = String(s == null ? '' : s);
    var o = '';
    for (var i = 0; i < s.length; i++) {
      var c = s[i], h = HARF[c];
      if (h === undefined) {
        h = c.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
        if (h.length !== 1) h = h.charAt(0) || ' ';
        if (!/[a-z0-9]/.test(h)) h = ' ';
      }
      o += h;
    }
    return o;
  }
  function sade(s) { return sade11(s).replace(/\s+/g, ' ').trim(); }
  function kacis(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---- 2 · TÜRLER (grup sırası = ekran sırası) ---------------------- */
  var TURLER = [
    { k: 'egzersiz', ad: 'Egzersizler', tekil: 'Egzersiz', ik: 'fa-dumbbell' },
    { k: 'program', ad: 'Programlar', tekil: 'Program', ik: 'fa-clipboard-list' },
    { k: 'challenge', ad: 'Challenge’lar', tekil: 'Challenge', ik: 'fa-trophy' },
    { k: 'antrenor', ad: 'Antrenörler', tekil: 'Antrenör', ik: 'fa-user-tie' },
    { k: 'salon', ad: 'Salonlar', tekil: 'Salon', ik: 'fa-location-dot' },
    { k: 'etkinlik', ad: 'Etkinlikler', tekil: 'Etkinlik', ik: 'fa-calendar-days', filtre: 'etkinlikler-v1.html', filtreAd: 'Etkinlikleri filtrele' },
    { k: 'rota', ad: 'Rotalar', tekil: 'Rota', ik: 'fa-route', filtre: 'rotalar-v1.html', filtreAd: 'Rotaları filtrele' },
    { k: 'rehber', ad: 'Hareket Rehberi', sek: 'Rehberler', tekil: 'Rehber', ik: 'fa-book-open' },
    { k: 'test', ad: 'Fit Testleri', sek: 'Testler', tekil: 'Fit testi', ik: 'fa-clipboard-check' },
    { k: 'sozluk', ad: 'Spor Sözlüğü', sek: 'Sözlük', tekil: 'Sözlük', ik: 'fa-book', filtre: 'sozluk-v1.html', filtreAd: 'Sözlükte filtrele' }
  ];
  var TUR = {}; TURLER.forEach(function (t) { TUR[t.k] = t; });

  /* Etiketler fit-kesif.js'teki süzgeç tablolarından birebir (T.kategori /
     T.gruplar). O dosya yüklenince sayfayı kuruyor, burada yalnız ad lazım. */
  var ETK_KAT = { 'kosu-maraton': 'Koşu & Maraton', 'grup-antrenman': 'Grup Antrenmanları', 'yoga-pilates': 'Yoga & Pilates',
    'outdoor-doga': 'Outdoor & Doğa Sporları', 'wellness-nefes': 'Wellness & Nefes Kampları', 'bisiklet-triatlon': 'Bisiklet & Triatlon',
    'fuar-zirve': 'Spor Fuarları & Zirveler' };
  var BRANS = { kosu: 'Koşu', yuruyus: 'Yürüyüş', trekking: 'Doğa Yürüyüşü', trail: 'Patika Koşusu', 'yol-bisikleti': 'Yol Bisikleti',
    mtb: 'Dağ Bisikleti', 'acik-su': 'Açık Su Yüzme', triatlon: 'Triatlon', kano: 'Kano & Kürek', kis: 'Kayak & Kış', tirmanis: 'Tırmanış' };
  var ZORLUK = { kolay: 'Kolay', orta: 'Orta', zor: 'Zor', teknik: 'Teknik' };
  var AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  function tarih(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
    return m ? (+m[3]) + ' ' + AY[+m[2] - 1] + ' ' + m[1] : '';
  }
  function km(n) { return n == null ? '' : String(n).replace('.', ',') + ' km'; }

  /* ---- 3 · DİZİN ---------------------------------------------------- */
  var DIZIN = [];
  function ekle(o) {
    o.adS = sade(o.ad); o.altS = sade(o.alt);
    o.tumS = sade([o.ad, o.alt, o.ozet, o.ek].join(' '));
    DIZIN.push(o);
  }
  (w.FIT_ARAMA_DIZIN || []).forEach(function (x) {
    ekle({ tur: x.tur, ad: x.ad, alt: x.alt, ozet: x.ozet, ek: x.ek, href: x.href, gorsel: x.gorsel });
  });
  (w.FIT_ETKINLIK || []).forEach(function (e) {
    ekle({ tur: 'etkinlik', ad: e.ad, alt: [tarih(e.bas) || 'Tarih açıklanmadı', [e.sehir, e.ulke].filter(Boolean).join(', ')].join(' · '),
      ozet: e.ozet, ek: [ETK_KAT[e.kategori], e.mesafe].join(' '), href: 'etkinlik-detay-v1.html?slug=' + encodeURIComponent(e.slug), gorsel: '' });
  });
  (w.FIT_ROTA || []).forEach(function (r) {
    ekle({ tur: 'rota', ad: r.ad, alt: [BRANS[r.brans], km(r.km), ZORLUK[r.zorluk], r.sehir].filter(Boolean).join(' · '),
      ozet: r.ozet, ek: [r.ulke, r.zemin].join(' '), href: 'rota-detay-v1.html?slug=' + encodeURIComponent(r.slug), gorsel: '' });
  });
  var S = w.SOZLUK;
  if (S && S.TERIMLER) S.TERIMLER.forEach(function (t) {
    var k = S.kategori ? S.kategori(t.kategori) : null;
    ekle({ tur: 'sozluk', ad: t.terim, alt: [t.ingilizce, k && k.ad].filter(Boolean).join(' · '), ozet: t.tanim, ek: '',
      href: 'sozluk-detay-v1.html?slug=' + encodeURIComponent(t.slug), gorsel: '' });
  });

  /* ---- 4 · ARAMA ---------------------------------------------------- */
  function ara(q) {
    var qs = sade(q); if (!qs) return [];
    var kel = qs.split(' ');
    var out = [];
    DIZIN.forEach(function (r) {
      for (var i = 0; i < kel.length; i++) if (r.tumS.indexOf(kel[i]) < 0) return;
      var p;
      if (r.adS === qs) p = 1000;
      else if (r.adS.indexOf(qs) === 0) p = 600;
      else if ((' ' + r.adS).indexOf(' ' + qs) > -1) p = 400;
      else if (r.adS.indexOf(qs) > -1) p = 300;
      else if (kel.every(function (k) { return r.adS.indexOf(k) > -1; })) p = 200;
      else if (r.altS.indexOf(qs) > -1 || kel.every(function (k) { return r.altS.indexOf(k) > -1; })) p = 80;
      else p = 20;
      out.push({ r: r, p: p });
    });
    out.sort(function (a, b) { return b.p - a.p || a.r.ad.localeCompare(b.r.ad, 'tr'); });
    return out.map(function (x) { return x.r; });
  }
  function grupla(liste) {
    var g = {}; TURLER.forEach(function (t) { g[t.k] = []; });
    liste.forEach(function (r) { if (g[r.tur]) g[r.tur].push(r); });
    return g;
  }
  /* sorgunun kelimelerini başlıkta işaretle (normalize metinde konum bul) */
  function vurgula(metin, q) {
    var kel = sade(q).split(' ').filter(Boolean), n = sade11(metin), isa = [];
    kel.forEach(function (k) { var i = n.indexOf(k); if (i > -1) isa.push([i, i + k.length]); });
    if (!isa.length) return kacis(metin);
    isa.sort(function (a, b) { return a[0] - b[0]; });
    var o = '', son = 0;
    isa.forEach(function (a) {
      if (a[0] < son) return;
      o += kacis(metin.slice(son, a[0])) + '<mark>' + kacis(metin.slice(a[0], a[1])) + '</mark>'; son = a[1];
    });
    return o + kacis(metin.slice(son));
  }

  /* ---- 5 · ÇİZİM ---------------------------------------------------- */
  var GRUP_KART = 8, SAYFA = 24;
  function bas(ad) { var m = /[A-Za-zÇĞİÖŞÜçğıöşü]/.exec(ad || ''); return m ? m[0].toLocaleUpperCase('tr') : '•'; }
  function kart(r, q) {
    var t = TUR[r.tur];
    /* antrenör → kişi kartı (Gastro "Şefler"): yuvarlak avatar, ad, uzmanlık */
    if (r.tur === 'antrenor') {
      var av = r.gorsel
        ? '<span class="arm-avatar" style="background-image:url(\'' + kacis(r.gorsel) + '\')" aria-hidden="true"></span>'
        : '<span class="arm-avatar" aria-hidden="true">' + kacis(bas(r.ad)) + '</span>';
      return '<a class="arm-kart kisi" href="' + kacis(r.href) + '">' + av +
        '<div class="arm-govde"><h3>' + vurgula(r.ad, q) + '</h3>' + (r.alt ? '<p>' + kacis(r.alt) + '</p>' : '') + '</div></a>';
    }
    var rozet = '<span class="arm-rozet"><i class="fa-solid ' + t.ik + '" aria-hidden="true"></i> ' + kacis(t.tekil) + '</span>';
    var kapak = r.gorsel
      ? '<div class="arm-kapak" style="background-image:url(\'' + kacis(r.gorsel) + '\')">' + rozet + '</div>'
      : '<div class="arm-kapak yuzey"><i class="fa-solid ' + t.ik + '" aria-hidden="true"></i>' + rozet + '</div>';
    var alt = r.alt || r.ozet || '';
    return '<a class="arm-kart" href="' + kacis(r.href) + '">' + kapak +
      '<div class="arm-govde"><h3>' + vurgula(r.ad, q) + '</h3>' + (alt ? '<p>' + kacis(alt) + '</p>' : '') +
      '<span class="arm-git">İncele <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span></div></a>';
  }
  function adres(q, tab, sayfa) {
    var p = new URLSearchParams(); p.set('q', q); if (tab && tab !== 'tumu') p.set('tab', tab);
    if (tab && tab !== 'tumu' && sayfa > 1) p.set('sayfa', String(sayfa));
    return 'fit-ara-v1.html?' + p.toString();
  }

  var girdi = $('armGirdi'), temizle = $('armTemizle');
  var durum = { q: '', tab: 'tumu', sonuc: [], grup: null, sayfa: 1 };

  function sekmeleriCiz() {
    var h = '<button class="arm-sekme" type="button" role="tab" id="armSekmeTumu" data-tab="tumu" aria-selected="' + (durum.tab === 'tumu') + '">Tümü <span class="n">' + durum.sonuc.length + '</span></button>';
    TURLER.forEach(function (t) {
      /* Gastro gibi: sonucu 0 olan tür de görünür (sayı 0, pasif tonda), tıklanabilir.
         11 sekme 1440'ta tek satıra sığsın diye uzun adların sekmede kısası (sek) yazılır. */
      var n = durum.grup[t.k].length;
      h += '<button class="arm-sekme' + (n ? '' : ' sifir') + '" type="button" role="tab" data-tab="' + t.k + '" aria-selected="' + (durum.tab === t.k) + '"' + (t.sek ? ' aria-label="' + kacis(t.ad) + ', ' + n + ' sonuç"' : '') + '>' + kacis(t.sek || t.ad) + ' <span class="n">' + n + '</span></button>';
    });
    var kap = $('armSekmeler'); kap.innerHTML = h;
    /* dar ekranda ray yatay kayar — seçili sekme görünür alana çekilir */
    var sec = kap.querySelector('[aria-selected="true"]');
    if (sec && kap.scrollWidth > kap.clientWidth) kap.scrollLeft = Math.max(0, sec.offsetLeft - (kap.clientWidth - sec.offsetWidth) / 2);
  }
  function panoCiz() {
    var q = durum.q, pano = $('armPano'), h = '';
    if (durum.tab === 'tumu') {
      TURLER.forEach(function (t) {
        var l = durum.grup[t.k]; if (!l.length) return;
        h += '<section class="arm-grup" aria-label="' + kacis(t.ad) + '">' +
          '<h2 class="arm-grup-bas"><b>' + kacis(t.ad) + '</b> · ' + l.length + ' sonuç' +
          '<a class="arm-gor" href="' + kacis(adres(q, t.k)) + '" data-tab="' + t.k + '">Tamamını Gör <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a></h2>' +
          '<div class="arm-izgara serit">' + l.slice(0, GRUP_KART).map(function (r) { return kart(r, q); }).join('') + '</div></section>';
      });
    } else {
      var t = TUR[durum.tab], l = durum.grup[durum.tab];
      h = '<section class="arm-grup" aria-label="' + kacis(t.ad) + '">' +
        '<h2 class="arm-grup-bas"><b>' + kacis(t.ad) + '</b> · ' + l.length + ' sonuç</h2>' +
        (l.length
          ? '<div class="arm-izgara" id="armIzgara"></div><nav class="pagi" id="armPagi" aria-label="Sonuç sayfaları"></nav>'
          : '<p class="arm-tur-bos">Bu türde eşleşme yok.</p>') + '</section>';
    }
    pano.innerHTML = h;
    if (durum.tab !== 'tumu' && durum.grup[durum.tab].length) sayfalaKur(durum.grup[durum.tab], q);
    var aktif = d.querySelector('.arm-sekme[aria-selected="true"]');
    pano.setAttribute('aria-labelledby', aktif && aktif.id ? aktif.id : 'armSekmeTumu');
  }
  /* tür sekmesinin kart listesi + ortak sayfalama */
  function sayfalaKur(l, q) {
    var kap = $('armPagi'), iz = $('armIzgara');
    function ciz(g) { iz.innerHTML = g.map(function (r) { return kart(r, q); }).join(''); }
    if (typeof w.FIT_SAYFALAMA_BAGLA !== 'function') { ciz(l); kap.hidden = true; return; }
    var son = Math.max(1, Math.ceil(l.length / SAYFA));
    durum.sayfa = Math.min(Math.max(1, durum.sayfa || 1), son);
    /* adresteki geçersiz sayfa (?sayfa=9 / 0 / yazı) → geçerli olanla değiştir */
    var ad = oku();
    if (ad.tab === durum.tab && ad.sayfa !== durum.sayfa) history.replaceState(history.state, '', adres(durum.q, durum.tab, durum.sayfa));
    var p = w.FIT_SAYFALAMA_BAGLA({ kap: kap, ust: null, sayfaBoy: SAYFA, birim: 'sonuç', param: false,
      liste: function () { return l; }, ciz: ciz });
    p.yenile(); if (durum.sayfa > 1) p.git(durum.sayfa);
    kap.addEventListener('click', function (e) {
      if (!e.target.closest('button')) return;
      var a = kap.querySelector('[aria-current="page"]'), n = a ? (parseInt(a.textContent, 10) || 1) : 1;
      if (n === durum.sayfa) return;
      durum.sayfa = n;
      history.pushState({ arm: 1 }, '', adres(durum.q, durum.tab, n));
      listeBasinaDon(true);
    });
  }
  /* ray yapışmışsa (kullanıcı aşağıdaysa) listenin başına dön:
     rayın akıştaki yeri = panelin üstü + üst dolgu − ray dolgusu */
  function listeBasinaDon() {
    var pan = $('armSonuc'), cs = getComputedStyle(pan), ray = $('armRay');
    var bas = w.scrollY + pan.getBoundingClientRect().top + parseFloat(cs.paddingTop) + parseFloat(getComputedStyle(ray).marginTop);
    var ust = parseFloat(getComputedStyle(ray).top) || 0;
    if (w.scrollY + ust > bas) w.scrollTo({ top: bas - ust, behavior: 'smooth' });
  }
  function notCiz() {
    var q = durum.q, f = TURLER.filter(function (t) { return t.filtre && durum.grup[t.k].length; });
    $('armNot').innerHTML = 'Aradığın: <b>' + kacis(q) + '</b> — türlere göz atmak için sekmeleri kullan.' +
      (f.length ? '<span class="arm-filtreler">' + f.map(function (t) {
        return '<a class="arm-gor" href="' + t.filtre + '?q=' + encodeURIComponent(q) + '">' + t.filtreAd + ' <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>';
      }).join('') + '</span>' : '');
  }

  function oku() {
    var p = new URLSearchParams(location.search);
    var q = (p.get('q') || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    var tab = p.get('tab') || 'tumu';
    return { q: q, tab: tab, sayfa: parseInt(p.get('sayfa'), 10) || 1 };
  }
  function kur(ilk) {
    var u = oku();
    durum.q = u.q; durum.sayfa = u.sayfa;
    girdi.value = u.q; temizle.hidden = !u.q;
    var baslik = $('armBaslik'), giris = $('armGiris'), ozet = $('armOzet');
    if (!u.q) {
      $('armRay').hidden = true; $('armSonuc').hidden = true; $('armPop').hidden = false;
      d.title = 'DadaFit — Arama';
      return;
    }
    durum.sonuc = ara(u.q); durum.grup = grupla(durum.sonuc);
    durum.tab = (u.tab !== 'tumu' && durum.grup[u.tab]) ? u.tab : 'tumu';
    giris.hidden = true;
    if (durum.sonuc.length) {
      baslik.innerHTML = '“<span class="sorgu"></span>” için sonuçlar';
      ozet.innerHTML = '<b>' + durum.sonuc.length + ' sonuç</b> bulundu · <span class="sorgu"></span> için.';
      $('armRay').hidden = false; $('armSonuc').hidden = false; $('armNot').hidden = false; $('armPano').hidden = false;
      $('armBos').hidden = true; $('armPop').hidden = true;
      sekmeleriCiz(); notCiz(); panoCiz();
    } else {
      baslik.innerHTML = '“<span class="sorgu"></span>” için sonuç yok';
      ozet.innerHTML = '<b>0 sonuç</b> — yazımı kontrol et ya da önerilere göz at.';
      $('armRay').hidden = true; $('armSonuc').hidden = false; $('armNot').hidden = true;
      $('armPano').innerHTML = ''; $('armPano').hidden = true; $('armBos').hidden = false; $('armBosQ').textContent = u.q; $('armPop').hidden = false;
    }
    baslik.querySelector('.sorgu').textContent = u.q;
    ozet.querySelector('.sorgu') && (ozet.querySelector('.sorgu').textContent = u.q);
    d.title = 'DadaFit — Arama: ' + u.q;
    if (ilk) sonaEkle(u.q);
  }

  /* ---- 6 · SEKME / GERİ TUŞU --------------------------------------- */
  function sekmeyeGec(tab, odak) {
    history.pushState({ arm: 1 }, '', adres(durum.q, tab));
    durum.tab = tab; durum.sayfa = 1;
    sekmeleriCiz(); panoCiz();
    listeBasinaDon();
    if (odak) { var b = d.querySelector('.arm-sekme[data-tab="' + tab + '"]'); if (b) b.focus(); }
  }
  $('armSekmeler').addEventListener('click', function (e) {
    var b = e.target.closest('.arm-sekme'); if (!b || b.getAttribute('aria-selected') === 'true') return;
    sekmeyeGec(b.getAttribute('data-tab'), false);
  });
  $('armSekmeler').addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    var l = [].slice.call(d.querySelectorAll('.arm-sekme')), i = l.indexOf(d.activeElement); if (i < 0) return;
    e.preventDefault();
    var n = l[(i + (e.key === 'ArrowRight' ? 1 : -1) + l.length) % l.length];
    sekmeyeGec(n.getAttribute('data-tab'), true);
  });
  $('armPano').addEventListener('click', function (e) {
    var a = e.target.closest('.arm-gor[data-tab]');
    if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); sekmeyeGec(a.getAttribute('data-tab'), false); return; }
  });
  w.addEventListener('popstate', function () {
    var u = oku();
    if (u.q !== durum.q) { kur(false); return; }
    durum.tab = (u.tab !== 'tumu' && durum.grup && durum.grup[u.tab]) ? u.tab : 'tumu';
    durum.sayfa = u.sayfa;
    if (durum.grup) { sekmeleriCiz(); panoCiz(); }
  });

  /* ---- 7 · FORM ----------------------------------------------------- */
  $('armForm').addEventListener('submit', function (e) {
    var v = girdi.value.replace(/\s+/g, ' ').trim();
    if (!v) { e.preventDefault(); girdi.value = ''; girdi.focus(); return; }
    girdi.value = v;            /* GET → fit-ara-v1.html?q=… (tab düşer) */
  });
  girdi.addEventListener('input', function () { temizle.hidden = !girdi.value; });
  temizle.addEventListener('click', function () { girdi.value = ''; temizle.hidden = true; girdi.focus(); });

  /* ---- 8 · SON ARAMALAR (localStorage) ------------------------------ */
  var ANAHTAR = 'dm_fit_recent', EN_COK = 8;
  function sonOku() {
    try { var a = JSON.parse(localStorage.getItem(ANAHTAR) || '[]'); return Array.isArray(a) ? a.filter(function (x) { return x && typeof x.q === 'string' && x.q.trim(); }) : []; }
    catch (e) { return []; }
  }
  function sonYaz(a) { try { if (a.length) localStorage.setItem(ANAHTAR, JSON.stringify(a.slice(0, EN_COK))); else localStorage.removeItem(ANAHTAR); } catch (e) { } }
  function sonaEkle(q) {
    var s = sade(q), a = sonOku().filter(function (x) { return sade(x.q) !== s; });
    a.unshift({ q: q, t: Date.now() }); sonYaz(a); sonCiz();
  }
  function ne(t) {
    var f = Date.now() - (+t || 0), dk = 60000, gun = 86400000;
    if (f < dk) return 'az önce';
    if (f < 60 * dk) return Math.floor(f / dk) + ' dk önce';
    if (f < gun) return 'bugün';
    if (f < 2 * gun) return 'dün';
    return Math.floor(f / gun) + ' gün önce';
  }
  function sonCiz() {
    var a = sonOku(), ul = $('armSon');
    ul.innerHTML = a.map(function (x, i) {
      return '<li><a href="' + kacis(adres(x.q)) + '"><i class="fa-solid fa-clock-rotate-left" aria-hidden="true"></i><span>' + kacis(x.q) + '</span><small>' + ne(x.t) + '</small></a>' +
        '<button type="button" class="arm-son-sil" data-sil="' + i + '" aria-label="“' + kacis(x.q) + '” aramasını geçmişten sil"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></li>';
    }).join('');
    ul.hidden = !a.length; $('armSonBos').hidden = !!a.length; $('armSonTemizle').hidden = !a.length;
  }
  $('armSon').addEventListener('click', function (e) {
    var b = e.target.closest('[data-sil]'); if (!b) return;
    var i = +b.getAttribute('data-sil'), a = sonOku(); a.splice(i, 1); sonYaz(a); sonCiz();
    var kalan = d.querySelectorAll('.arm-son-sil');
    (kalan[Math.min(i, kalan.length - 1)] || girdi).focus();
  });
  $('armSonTemizle').addEventListener('click', function () { sonYaz([]); sonCiz(); girdi.focus(); });

  /* ---- 9 · ÖNERİ ÇİPLERİ ------------------------------------------
     Aday kelimeler sitedeki içerikten (egzersiz adı, program ekseni,
     branş, şehir, sözlük terimi). Ekrana yalnız GERÇEKTEN sonuç veren
     basılır — boş sonuca götüren öneri yok. */
  var ONERI = ['squat', 'plank', 'mobilite', 'kettlebell', 'pilates', 'maraton', 'core', 'denge', 'HIIT', 'İstanbul', 'yeni başlayan', 'esneme'];
  $('armCipler').innerHTML = ONERI.filter(function (q) { return ara(q).length > 0; }).slice(0, 10).map(function (q) {
    return '<a class="arm-cip" href="' + kacis(adres(q)) + '">' + kacis(q) + '</a>';
  }).join('');

  sonCiz();
  kur(true);
  /* bfcache'ten dönüşte son aramalar listesi tazelensin */
  w.addEventListener('pageshow', function (e) { if (e.persisted) sonCiz(); });

  /* test/geliştirme kancası — konsoldan sorgu denemek için */
  w.FIT_ARAMA = { ara: ara, sade: sade, dizin: DIZIN };
})();
