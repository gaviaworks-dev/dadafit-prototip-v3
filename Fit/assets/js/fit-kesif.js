/* DADA FIT · KEŞİF MOTORU — Etkinlikler + Rotalar (liste ve detay)
   Sayfa `window.KESIF = {tip:'etkinlik'|'rota', sayfa:'liste'|'detay'}` verir. Veri: FIT_ETKINLIK / FIT_ROTA.
   Süzme, sıralama, görünüm ve sayfalama URL sorgu parametreleriyle eşlenir (?sayfa=2&sehir=istanbul …). */
(function () {
  'use strict';
  var d = document, C = window.KESIF; if (!C) return;
  var PLAN_AC = /[?&]plan=1/.test(location.search);
  var DEMO_ACIK = true; try { DEMO_ACIK = localStorage.getItem('dm_fit_demo_v1') !== '0'; } catch (e0) { }
  function demoSuz(l) { return (l || []).filter(function (x) { return DEMO_ACIK || !x.demo; }); }
  if (window.FIT_ETKINLIK) window.FIT_ETKINLIK = demoSuz(window.FIT_ETKINLIK); if (window.FIT_ROTA) window.FIT_ROTA = demoSuz(window.FIT_ROTA);
  var ETK = C.tip === 'etkinlik', VERI = (ETK ? window.FIT_ETKINLIK : window.FIT_ROTA) || [];
  var SAYFA_BOYU = C.sayfaBoyu || 12 /* kart ızgarası 12/sayfa — kullanıcı kararı 2026-12-11 (önce 30) */, AD = ETK ? 'etkinlik' : 'rota';
  var LISTE = ETK ? 'etkinlikler-v1.html' : 'rotalar-v1.html', DETAY = ETK ? 'etkinlik-detay-v1.html' : 'rota-detay-v1.html';
  function $(s, k) { return (k || d).querySelector(s); }
  function $$(s, k) { return Array.prototype.slice.call((k || d).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ik(a, t) { return '<i class="fa-' + (t || 'solid') + ' fa-' + a + '" aria-hidden="true"></i>'; }
  function slug(s) { return String(s || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function sade(s) { return slug(s).replace(/-/g, ' '); }
  function sayi(n) { return String(n).replace('.', ','); }
  function binlik(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function oku(k, v) { try { var x = JSON.parse(localStorage.getItem(k)); return x == null ? v : x; } catch (e) { return v; } }
  function yaz(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function uye() { return d.body.classList.contains('is-auth'); }
  function kapi(b, c) { if (uye()) return true; if (window.__lgGate) window.__lgGate(b, c); return false; }
  function bildir(m) {
    var t = $('#ksToast'); if (!t) { t = d.createElement('div'); t.id = 'ksToast'; t.setAttribute('role', 'status'); t.style.cssText = 'position:fixed;left:50%;bottom:110px;transform:translateX(-50%);z-index:120;background:#1b1913;color:#fff;padding:12px 18px;border-radius:12px;font-size:14px;font-weight:600;box-shadow:0 10px 30px rgba(0,0,0,.25);max-width:calc(100vw - 32px);text-align:center;transition:opacity .25s;pointer-events:none'; d.body.appendChild(t); }
    t.textContent = m; t.style.opacity = '1'; clearTimeout(t._z); t._z = setTimeout(function () { t.style.opacity = '0'; }, 2600);
  }

  /* ---------- tanımlar ---------- */
  var T = ETK ? {
    kategori: [['kosu-maraton', 'Koşu & Maraton', 'person-running'], ['grup-antrenman', 'Grup Antrenmanları', 'people-group'], ['yoga-pilates', 'Yoga & Pilates', 'spa'], ['outdoor-doga', 'Outdoor & Doğa Sporları', 'mountain-sun'], ['wellness-nefes', 'Wellness & Nefes Kampları', 'wind'], ['bisiklet-triatlon', 'Bisiklet & Triatlon', 'person-biking'], ['raket-dovus', 'Raket & Dövüş Sporları', 'table-tennis-paddle-ball'], ['yarisma-turnuva', 'Yarışmalar & Turnuvalar', 'trophy'], ['fuar-zirve', 'Spor Fuarları & Zirveler', 'building-columns'], ['cocuk-aile', 'Çocuk & Aile Sporları', 'children']],
    gruplar: [
      { p: 'tarih', ad: 'Tarih', tek: true, s: [['bugun', 'Bugün'], ['yarin', 'Yarın'], ['bu-hafta', 'Bu hafta'], ['hafta-sonu', 'Bu hafta sonu'], ['gelecek-hafta', 'Gelecek hafta'], ['bu-ay', 'Bu ay'], ['gecmis', 'Geçmiş etkinlikler']] },
      { p: 'konum', ad: 'Konum', konum: true },
      { p: 'tur', ad: 'Etkinlik Türü', s: [['maraton-yaris', 'Maraton / Yarış'], ['acik-hava-antrenman', 'Açık Hava Antrenmanı'], ['atolye', 'Atölye / Workshop'], ['kamp', 'Kamp / Retreat'], ['turnuva', 'Turnuva'], ['fuar-expo', 'Fuar / Expo'], ['soylesi', 'Söyleşi / Seminer'], ['topluluk', 'Topluluk Buluşması'], ['online', 'Online Seans']] },
      { p: 'profil', ad: 'Katılımcı Profili & Seviye', s: [['herkese-acik', 'Herkese Açık'], ['baslangic', 'Başlangıç Seviyesi'], ['orta-ileri', 'Orta / İleri Seviye'], ['profesyonel', 'Profesyonel Sporcular'], ['kadin', 'Kadınlara Özel'], ['cocuk-aile', 'Çocuk & Aile'], ['arkadas', 'Arkadaş Grupları'], ['kurumsal', 'Kurumsal / Ekip'], ['antrenor-sektor', 'Antrenör & Sektör Profesyonelleri']] },
      { p: 'ucret', ad: 'Ücret', s: [['ucretsiz', 'Ücretsiz'], ['0-500', '₺500’ye kadar'], ['500-1000', '₺500–₺1.000'], ['1000-2500', '₺1.000–₺2.500'], ['2500', '₺2.500 ve üzeri']] },
      { p: 'diger', ad: 'Diğer Filtreler', kapali: true, s: [['kontenjan', 'Kontenjanı bulunan'], ['aninda-kayit', 'Anında kayıt / rezervasyon'], ['sertifikali', 'Sertifikalı / Madalyalı'], ['acik-hava', 'Açık hava'], ['kapali-alan', 'Kapalı alan'], ['ekipman', 'Ekipman dahil'], ['erisilebilir', 'Erişilebilir'], ['cocuk-dostu', 'Çocuk dostu'], ['onerilen', 'Dada’nın önerdiği'], ['pro', 'Pro avantajı bulunan']] }
    ],
    sira: [['onerilen', 'Önerilen', 'wand-magic-sparkles'], ['yeni', 'En Yeni', 'calendar-plus'], ['fiyat', 'Fiyat: Düşükten Yükseğe', 'arrow-up-short-wide'], ['acik', 'Şimdi Açık', 'clock'], ['rezervasyon', 'Rezervasyon Uygunluğu', 'calendar-check']]
  } : {
    kategori: [['kosu-yuruyus', 'Koşu & Yürüyüş', 'person-running'], ['yuzme', 'Yüzme (Açık Su & Kıyı)', 'person-swimming'], ['bisiklet', 'Bisiklet (Yol & MTB)', 'person-biking'], ['trail-doga', 'Trail & Doğa Yürüyüşü', 'mountain-sun'], ['triatlon', 'Triatlon & Çoklu Branş', 'medal'], ['sehir-ici', 'Şehir İçi Parkurlar', 'city']],
    gruplar: [
      { p: 'konum', ad: 'Konum', konum: true },
      { p: 'brans', ad: 'Aktivite', s: [['kosu', 'Koşu'], ['yuruyus', 'Yürüyüş'], ['trekking', 'Doğa Yürüyüşü'], ['trail', 'Patika Koşusu'], ['yol-bisikleti', 'Yol Bisikleti'], ['mtb', 'Dağ Bisikleti'], ['acik-su', 'Açık Su Yüzme'], ['triatlon', 'Triatlon'], ['kano', 'Kano & Kürek'], ['kis', 'Kayak & Kış'], ['tirmanis', 'Tırmanış']] },
      { p: 'zorluk', ad: 'Zorluk', s: [['kolay', 'Kolay (Başlangıç)'], ['orta', 'Orta'], ['zor', 'Zor (İleri)'], ['teknik', 'Teknik / Uzman']] },
      { p: 'mesafe', ad: 'Mesafe', s: [['0-5', '5 km’ye kadar'], ['5-10', '5–10 km'], ['10-21', '10–21 km'], ['21', '21 km ve üzeri']] },
      { p: 'zemin', ad: 'Zemin / Ortam', s: [['asfalt', 'Asfalt / Sahil Yolu'], ['tartan', 'Tartan / Pist'], ['orman', 'Orman / Toprak'], ['dag', 'Dağ / Kayalık'], ['deniz', 'Deniz / Açık Su'], ['gol', 'Göl / Baraj']] },
      { p: 'ozellik', ad: 'Rota Özellikleri', kapali: true, s: [['dongu', 'Döngüsel (Loop)'], ['gidis-donus', 'Gidiş–Dönüş'], ['tek-yon', 'Tek Yön'], ['aydinlatma', 'Aydınlatmalı'], ['su', 'Su / Çeşme Noktalı'], ['toplu-tasima', 'Toplu Taşımaya Yakın'], ['aile', 'Aile & Çocuk Dostu'], ['gpx', 'GPX İndirilebilir'], ['onerilen', 'Dada’nın Önerdiği']] }
    ],
    sira: [['onerilen', 'Önerilen', 'wand-magic-sparkles'], ['yakin', 'En Yakın', 'location-crosshairs'], ['populer', 'En Popüler', 'fire'], ['kisa', 'Mesafe: Kısadan Uzuna', 'arrow-up-short-wide'], ['uzun', 'Mesafe: Uzundan Kısaya', 'arrow-down-wide-short'], ['zorluk', 'Zorluk: Kolaydan Zora', 'gauge-high']]
  };
  var ETIKET = {}; T.gruplar.forEach(function (g) { (g.s || []).forEach(function (s) { ETIKET[g.p + ':' + s[0]] = s[1]; }); });
  var KAT = {}; T.kategori.forEach(function (k) { KAT[k[0]] = k; });
  var GRUP_IK = { tarih: 'calendar-days', konum: 'location-dot', tur: 'tag', profil: 'user-group', ucret: 'coins', diger: 'sliders', brans: 'person-running', zorluk: 'gauge-high', mesafe: 'route', zemin: 'layer-group', ozellik: 'list-check' };
  /* stok görseller (Unsplash demo bağlantıları): rota → aktiviteye, etkinlik → kategoriye göre */
  var GORSEL = { kosu: '1476480862126-209bfaa8edc8', yuruyus: '1476480862126-209bfaa8edc8', 'yol-bisikleti': '1541625602330-2277a4c46182', mtb: '1541625602330-2277a4c46182', triatlon: '1517649763962-0c623066013b', 'acik-su': '1530549387789-4c1017266635', trekking: '1551632811-561732d1e306', trail: '1464822759023-fed622ff2c3b',
    'kosu-maraton': '1552674605-db6ffd4facb5', 'bisiklet-triatlon': '1517649763962-0c623066013b', 'outdoor-doga': '1464822759023-fed622ff2c3b', 'fuar-zirve': '1540575467063-178a50c2df87', 'grup-antrenman': '1518611012118-696072aa579a', 'yoga-pilates': '1544367567-0f2fcb009e0b', 'wellness-nefes': '1544367567-0f2fcb009e0b', 'raket-dovus': '1549719386-74dfcbf7dbed', 'yarisma-turnuva': '1571019613454-1cb2f99b2d8b', 'cocuk-aile': '1552674605-db6ffd4facb5', kano: '1530549387789-4c1017266635', kis: '1464822759023-fed622ff2c3b', tirmanis: '1551632811-561732d1e306' };
  function kucukGorsel(x) { var g = GORSEL[ETK ? x.kategori : x.brans]; return g ? "background-image:linear-gradient(180deg,rgba(27,25,19,.12),rgba(27,25,19,.5)),url('https://images.unsplash.com/photo-" + g + "?w=640&q=70&auto=format&fit=crop')" : ''; }
  function gorselUrl(x) { var g = GORSEL[ETK ? x.kategori : x.brans]; return g ? "url('https://images.unsplash.com/photo-" + g + "?w=1800&q=70&auto=format&fit=crop')" : ''; }
  var ZKISA = { kolay: 'Kolay', orta: 'Orta', zor: 'Zor', teknik: 'Teknik' };
  var ZSIRA = { kolay: 1, orta: 2, zor: 3, teknik: 4 };
  var BRANS_IK = { kosu: 'person-running', yuruyus: 'person-walking', 'acik-su': 'person-swimming', 'yol-bisikleti': 'person-biking', mtb: 'bicycle', trail: 'mountain-sun', trekking: 'person-hiking', triatlon: 'medal', kano: 'sailboat', kis: 'person-skiing', tirmanis: 'mountain' };
  var BRANS_AD = { triatlon: 'Triatlon' };

  /* ---------- tarih ---------- */
  function gun(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function bugun() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
  function ekle(t, n) { var x = new Date(t); x.setDate(x.getDate() + n); return x; }
  function iso(t) { return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); }
  function tr(s) { var p = s.split('-'); return p[2] + '.' + p[1] + '.' + p[0]; }
  function tarihMetni(e) { if (!e.bas) return e.beklenen || 'Tarih bekleniyor'; return e.bit && e.bit !== e.bas ? tr(e.bas) + ' – ' + tr(e.bit) : tr(e.bas); }
  function gecmisMi(e) { return !!e.bas && gun(e.bit || e.bas) < bugun(); }
  function kesisir(e, a, b) { if (!e.bas) return false; var x = gun(e.bas), y = gun(e.bit || e.bas); return x <= b && y >= a; }
  function araliklar() {
    var t = bugun(), g = (t.getDay() + 6) % 7, pzt = ekle(t, -g), paz = ekle(pzt, 6);
    return { bugun: [t, t], yarin: [ekle(t, 1), ekle(t, 1)], 'bu-hafta': [t, paz], 'hafta-sonu': [g === 6 ? t : ekle(pzt, 5), paz], 'gelecek-hafta': [ekle(pzt, 7), ekle(pzt, 13)], 'bu-ay': [t, new Date(t.getFullYear(), t.getMonth() + 1, 0)] };
  }

  /* ---------- kayıt alanları ---------- */
  function ulkeAna(x) { return x.ulkeAna || x.ulke; }
  function sehirler(x) { return [x.sehir]; }
  function ucretMetni(e) { var u = e.ucret || {}; return u.tip === 'ucretsiz' ? 'Ücretsiz' : u.tip === 'tutar' ? '₺' + binlik(u.tl) : u.tip === 'metin' ? u.metin : 'Ücret için düzenleyiciye bak'; }
  function ucretUzun(e) { var u = e.ucret || {}; return u.metin || ucretMetni(e); }
  function kmMetni(r) { return r.km >= 100 ? binlik(r.km) + ' km' : sayi(r.km) + ' km'; }
  function zeminAd(r) { return r.zeminMetin || (r.zemin ? ETIKET['zemin:' + r.zemin] : null); }
  function bransAd(r) { return ETIKET['brans:' + r.brans] || BRANS_AD[r.brans] || r.brans; }
  function tipAd(r) { return r.tip ? ETIKET['ozellik:' + r.tip] : null; }
  function degerler(x, p) {
    if (ETK) {
      if (p === 'tur') return [x.tur]; if (p === 'profil') return x.profil; if (p === 'diger') return (x.diger || []).concat(x.kayitUrl ? ['aninda-kayit'] : []);
      if (p === 'ucret') { var u = x.ucret || {}; if (u.tip === 'ucretsiz') return ['ucretsiz']; if (u.tip !== 'tutar') return []; var t = u.tl; return [t <= 500 ? '0-500' : t <= 1000 ? '500-1000' : t <= 2500 ? '1000-2500' : '2500']; }
    } else {
      if (p === 'brans') return [x.brans]; if (p === 'zorluk') return [x.zorluk]; if (p === 'zemin') return x.zemin ? [x.zemin] : [];
      if (p === 'mesafe') return [x.km <= 5 ? '0-5' : x.km <= 10 ? '5-10' : x.km <= 21 ? '10-21' : '21'];
      if (p === 'ozellik') return (x.ozellik || []).concat(x.gpx ? ['gpx'] : []);
    }
    return [];
  }
  function gorsel(x) { return ETK ? (KAT[x.kategori] || [0, 0, 'calendar-days'])[2] : (BRANS_IK[x.brans] || 'route'); }

  /* ---------- konum (yalnız bu oturumda saklanır; adrese yazılmaz) ---------- */
  var KONUM = null; try { KONUM = JSON.parse(sessionStorage.getItem('dm_fit_konum')); } catch (e) { }
  function km2(a, b) { var R = 6371, f = Math.PI / 180, dA = (b[0] - a[0]) * f, dB = (b[1] - a[1]) * f, h = Math.sin(dA / 2) * Math.sin(dA / 2) + Math.cos(a[0] * f) * Math.cos(b[0] * f) * Math.sin(dB / 2) * Math.sin(dB / 2); return 2 * R * Math.asin(Math.sqrt(h)); }
  function uzak(x) { return KONUM ? km2(KONUM, x.bas) : null; }
  function uzakMetni(k) { return k < 1 ? '1 km içinde' : '≈ ' + binlik(k) + ' km uzakta'; }
  var HAREKETSIZ = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  /* ---------- rota çizgisi (şematik, dekoratif; gerçek güzergâh değildir) ---------- */
  function tohum(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; }
  function cizgi(ad, kapali, W, H, ozel) {
    if (ozel) return cizgiSvg(ozel.d, ozel.bas, ozel.bit, kapali, W, H, ozel.arka || '');
    var r = tohum(ad), P = [], n, i, pad = 26;
    if (kapali) { n = 9; for (i = 0; i < n; i++) { var a = Math.PI + i / n * 2 * Math.PI, q = .62 + r() * .38; P.push([W / 2 + Math.cos(a) * (W / 2 - pad) * q, H / 2 + Math.sin(a) * (H / 2 - pad) * q]); } P[0] = [pad + 8, H / 2]; P.push(P[0]); }
    else { n = 8; for (i = 0; i < n; i++) P.push([pad + i / (n - 1) * (W - 2 * pad), pad + r() * (H - 2 * pad)]); P[0][1] = H - pad - 6; }
    var d = 'M' + P[0][0].toFixed(1) + ' ' + P[0][1].toFixed(1);
    for (i = 1; i < P.length - 1; i++) { var mx = (P[i][0] + P[i + 1][0]) / 2, my = (P[i][1] + P[i + 1][1]) / 2; d += ' Q' + P[i][0].toFixed(1) + ' ' + P[i][1].toFixed(1) + ' ' + mx.toFixed(1) + ' ' + my.toFixed(1); }
    var s = P[P.length - 1]; d += ' T' + s[0].toFixed(1) + ' ' + s[1].toFixed(1);
    return cizgiSvg(d, P[0], s, kapali, W, H, '');
  }
  function cizgiSvg(d, b, s, kapali, W, H, arka) {
    var dama = ''; for (var a2 = 0; a2 < 3; a2++) for (var b2 = 0; b2 < 3; b2++) if ((a2 + b2) % 2 === 0) dama += '<rect x="' + (s[0] - 12 + a2 * 8) + '" y="' + (s[1] - 12 + b2 * 8) + '" width="8" height="8" rx="1.5"/>';
    return '<svg class="rt-cizgi" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">' + arka + '<path class="rt-cizgi-iz" d="' + d + '"/><path class="rt-cizgi-yol" pathLength="1" d="' + d + '"/>' + (kapali ? '' : '<g class="rt-cizgi-dama">' + dama + '</g>') + '<g class="rt-cizgi-bas" transform="translate(' + (+b[0]).toFixed(1) + ' ' + (+b[1]).toFixed(1) + ')"><circle r="17"/><path d="M-5 -8v16M-5 -8h11l-3 4 3 4h-11"/></g>' + (HAREKETSIZ ? '' : '<circle class="rt-cizgi-nokta" r="6"><animateMotion dur="5.5s" begin="0.4s" repeatCount="indefinite" path="' + d + '"/></circle>') + '</svg>';
  }
  /* ---------- şehir silüetleri (özgün, sade çizim; taban y=230) ve yaklaşık güzergâh biçimleri ---------- */
  var SIL = (function () {
    function k(x, w, h) { return 'M' + x + ' 230v-' + h + 'h' + w + 'v' + h + 'z'; }
    function kubbe(cx, r, taban) { return 'M' + (cx - r) + ' 230v-' + taban + 'a' + r + ' ' + r + ' 0 0 1 ' + (2 * r) + ' 0v' + taban + 'z'; }
    function sivri(x, w, h, uc) { return 'M' + x + ' 230v-' + h + 'l' + (w / 2) + ' -' + uc + 'l' + (w / 2) + ' ' + uc + 'v' + h + 'z'; }
    function sogan(cx, r, h) { return 'M' + (cx - r * .6) + ' 230v-' + h + 'c-' + r + ' -' + r + ' ' + (r * .2) + ' -' + (r * 1.7) + ' ' + (r * .6) + ' -' + (r * 2.4) + 'c' + (r * .4) + ' ' + (r * .7) + ' ' + (r * 1.6) + ' ' + (r * 1.4) + ' ' + (r * .6) + ' ' + (r * 2.4) + 'v' + h + 'z'; }
    function alev(x, w, h) { return 'M' + x + ' 230c-6 -' + (h * .5) + ' ' + (w * .1) + ' -' + (h * .85) + ' ' + (w * .7) + ' -' + h + 'c' + (w * .5) + ' ' + (h * .35) + ' ' + (w * .45) + ' ' + (h * .7) + ' ' + (w * .3) + ' ' + h + 'z'; }
    function kopru(x1, x2, y, kule) { var m = (x1 + x2) / 2; return 'M' + x1 + ' ' + y + 'h' + (x2 - x1) + 'v5h-' + (x2 - x1) + 'z ' + 'M' + (x1 + 40) + ' ' + y + 'v-' + kule + 'h6v' + kule + 'z M' + (x2 - 46) + ' ' + y + 'v-' + kule + 'h6v' + kule + 'z'; }
    var S = {
      'İstanbul': [kubbe(120, 34, 26), kubbe(78, 15, 22), kubbe(162, 15, 22), sivri(40, 7, 78, 16), sivri(196, 7, 78, 16), sivri(60, 6, 60, 14), sivri(178, 6, 60, 14), k(250, 26, 30), sivri(292, 24, 62, 22), k(330, 40, 24), k(382, 22, 36), kopru(400, 620, 196, 58)].join(' '),
      'New York': [k(30, 34, 70), k(70, 28, 104), sivri(104, 30, 120, 44), k(140, 36, 84), k(182, 26, 132), sivri(212, 22, 150, 36), k(240, 40, 96), k(286, 30, 118), k(322, 44, 66), k(372, 28, 100), k(406, 34, 54), kopru(440, 620, 200, 52)].join(' '),
      'Londra': [sivri(60, 20, 112, 22), k(86, 60, 34), k(150, 40, 46), kubbe(240, 30, 40), sivri(232, 16, 86, 14), k(290, 36, 52), sivri(336, 34, 130, 38), k(378, 30, 70), k(540, 40, 40)].join(' '),
      'Moskova': [sogan(90, 13, 46), sogan(124, 17, 62), sogan(160, 13, 42), k(76, 98, 30), sivri(220, 22, 104, 30), k(250, 46, 44), sivri(318, 40, 96, 34), sivri(332, 12, 150, 26), k(366, 60, 52), sogan(470, 14, 50), k(500, 70, 36)].join(' '),
      'Bakü': [k(40, 50, 30), kubbe(120, 20, 50), k(160, 60, 26), alev(300, 46, 150), alev(350, 50, 176), alev(406, 44, 138), k(470, 40, 44), k(520, 60, 28)].join(' ')
    };
    var CARK = '<circle cx="470" cy="150" r="52" fill="none" stroke-width="5"/><circle cx="470" cy="150" r="6"/><path d="M470 98v104M418 150h104M433 113l74 74M507 113l-74 74" fill="none" stroke-width="2"/><path d="M452 230l18 -80 18 80z"/>';
    return function (sehir) { return S[sehir] ? '<g class="rt-siluet">' + '<path d="' + S[sehir] + '"/>' + (sehir === 'Londra' ? '<g class="rt-siluet-cizgi">' + CARK + '</g>' : '') + '</g>' : ''; };
  })();
  var CIZIM = {
    'bebek-ortakoy-sahili': { d: 'M72 60 C96 92 150 84 176 108 S214 150 268 140 S330 96 388 110 S470 150 548 112', bas: [72, 60], bit: [548, 112] },
    'central-park-tam-tur': { d: 'M150 128 L428 52 Q470 42 480 72 L486 92 Q490 116 455 126 L192 172 Q152 178 146 152 Z', bas: [150, 128], bit: [150, 128] },
    'hyde-park-kensington-cevre-turu': { d: 'M112 96 Q112 54 150 52 L470 46 Q512 46 512 80 L510 128 Q508 156 474 157 L152 162 Q114 162 112 130 Z', bas: [112, 96], bit: [112, 96] },
    'gorki-parki-kosu-parkuru': { d: 'M540 50 C486 40 434 60 392 96 S312 160 240 150 S140 112 84 142', bas: [540, 50], bit: [84, 142] },
    'baku-sahil-bulvari': { d: 'M76 56 C88 118 170 162 292 158 S474 128 548 78', bas: [76, 56], bit: [548, 78] }
  };
  function sayAnim(el, hedef, bicim) { if (HAREKETSIZ || !window.requestAnimationFrame) { el.textContent = bicim(hedef); return; } var t0 = null; function ad(t) { if (!t0) t0 = t; var o = Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - o, 3); el.textContent = bicim(hedef * e); if (o < 1) requestAnimationFrame(ad); else el.textContent = bicim(hedef); } requestAnimationFrame(ad); }

  /* ---------- kart ---------- */
  function kayitli(s) { return oku('dm_fit_kayit_' + AD, []).indexOf(s) > -1; }
  function kart(x) {
    var href = DETAY + '?slug=' + x.slug, ks = kayitli(x.slug);
    var kalp = '<button class="disc-save r-save' + (ks ? ' saved' : '') + '" type="button" data-kaydet="' + x.slug + '" data-lg-gate data-lg-title="Kaydetmek için giriş yap" data-lg-desc="' + (ETK ? 'Etkinlikleri' : 'Rotaları') + ' kaydetmek için üye girişi gerekir." aria-pressed="' + ks + '" aria-label="' + esc(x.ad) + ' — kaydet">' + ik('heart', ks ? 'solid' : 'regular') + '</button>';
    if (ETK) {
      var g = gecmisMi(x), tur = ETIKET['tur:' + x.tur];
      return '<article class="disc-card ev-card' + (g ? ' is-past' : '') + '" data-slug="' + x.slug + '"><a class="disc-card-link" href="' + href + '"><div class="disc-fig"><div class="bg ev-fig-ico ks-fig-foto" style="' + kucukGorsel(x) + '">' + ik(gorsel(x)) + '</div><div class="disc-badges"><span class="disc-badge">' + ik('tag') + ' ' + esc(tur) + '</span></div><div class="m-types"><span class="mt disc-price-pill">' + esc(ucretMetni(x)) + '</span></div></div>' +
        '<span class="disc-cat">' + esc((KAT[x.kategori] || [])[1] || '') + '</span><h3>' + esc(x.ad) + '</h3><p>' + esc(x.ozet) + '</p>' +
        '<div class="disc-meta ev-meta"><span class="disc-when ev-when">' + ik('calendar', 'regular') + ' <span class="dw-txt">' + esc(tarihMetni(x)) + '</span></span><span class="ev-meta-sep" aria-hidden="true">·</span><span class="disc-where">' + ik('location-dot') + ' <span class="dw-txt">' + esc(x.sehir + ', ' + x.ulke) + '</span></span></div>' +
        '<span class="ks-durum">' + ik(g ? 'flag-checkered' : x.bas ? 'circle-check' : 'hourglass-half') + ' ' + esc(x.durumNot) + '</span></a>' + kalp +
        '<div class="disc-card-foot"><a class="btn btn-sm btn-ghost" href="' + href + '">Detayı incele</a>' + (x.kayitUrl && !g ? '<a class="btn btn-sm btn-primary" href="' + esc(x.kayitUrl) + '" target="_blank" rel="noopener">' + ik('ticket') + ' Bilet / Rezervasyon</a>' : '') + '</div></article>';
    }
    /* rota kartı (2026-12-11) — antrenör kartı (.coach-card) anatomisi; stil: fit-sayfa-rotalar.css (.rk-*)
       görsel (branş stok görseli; yoksa/yüklenmezse branş ikonu) · üstte branş rozeti + zorluk durumu · görsel altında ad + konum
       · etiket satırı (uzaklık, zemin, rota tipi — yalnız veride olan) · bilgi satırı (mesafe, irtifa) · tam genişlik düğme */
    var u = uzak(x), fg = kucukGorsel(x), etk = [];
        if (u != null) etk.push('<span class="rk-uzak">' + ik('location-crosshairs') + ' ' + uzakMetni(u) + '</span>');
    if (zeminAd(x)) etk.push('<span>' + esc(zeminAd(x)) + '</span>');
    if (tipAd(x)) etk.push('<span>' + esc(tipAd(x)) + '</span>');
    return '<article class="rk-kart" data-slug="' + x.slug + '"><a class="rk-link" href="' + href + '">' +
      '<div class="rk-medya"><span class="rk-yedek" aria-hidden="true">' + ik(gorsel(x)) + '</span>' + (fg ? '<span class="rk-foto" style="' + fg + '" aria-hidden="true"></span>' : '') +
      '<div class="rk-rozetler etiket-serit"><span class="rk-brans">' + ik(gorsel(x)) + ' ' + esc(bransAd(x)) + '</span><span class="rk-durum rk-zor-' + x.zorluk + '"><span class="dot" aria-hidden="true"></span> ' + esc(ZKISA[x.zorluk] || x.zorluk) + '</span></div>' +
      '<div class="rk-id"><h3>' + esc(x.ad) + '</h3><span>' + ik('location-dot') + ' ' + esc(x.sehir + ', ' + x.ulke) + '</span></div></div>' +
      '<div class="rk-govde"><div class="rk-etiket etiket-serit">' + etk.join('') + '</div>' +
      '<div class="rk-bilgi"><span class="m">' + ik('route') + ' <b>' + kmMetni(x) + '</b></span><span class="m">' + ik('arrow-trend-up') + (x.irtifa == null ? ' İrtifa bilgisi yakında' : ' <b>+' + binlik(x.irtifa) + ' m</b> irtifa') + '</span></div></div></a>' + kalp +
      '<div class="disc-card-foot rk-ayak"><a class="btn btn-primary rk-cta" href="' + href + '">Parkuru incele ' + ik('arrow-right') + '</a></div></article>';
  }
  d.addEventListener('click', function (e) {
    var b = e.target.closest('[data-kaydet]'); if (!b) return; e.preventDefault(); if (!uye()) return;
    var k = 'dm_fit_kayit_' + AD, l = oku(k, []), s = b.getAttribute('data-kaydet'), i = l.indexOf(s);
    if (i > -1) l.splice(i, 1); else l.push(s); yaz(k, l);
    $$('[data-kaydet="' + s + '"]').forEach(function (x) { var v = i < 0; x.classList.toggle('saved', v); x.setAttribute('aria-pressed', v); var ic = x.querySelector('i'); if (ic && x.classList.contains('disc-save')) ic.className = 'fa-' + (v ? 'solid' : 'regular') + ' fa-heart'; var m = x.querySelector('[data-m]'); if (m) m.textContent = v ? 'Kaydedildi' : (ETK ? 'Kaydet' : 'Rotayı Kaydet'); });
    bildir(i < 0 ? 'Kaydedildi' : 'Kayıt kaldırıldı');
  });

  /* ---------- öner modalı (liste) ---------- */
  function modalKur() {
    var m = $('#ksModal'), o = $('#ksOverlay'), ac = $('#ksOnerBtn'); if (!m || !ac) return;
    var f = $('#ksForm'), tm = $('#ksTamam'), hata = $('#ksHata'), son = null, S = window.FIT_SHELL || {};
    function acik(v) { m.classList.toggle('show', v); o.classList.toggle('show', v); m.setAttribute('aria-hidden', !v); if (v) { if (S.lockScroll) S.lockScroll(); f.hidden = false; tm.hidden = true; hata.hidden = true; setTimeout(function () { var i = f.querySelector('input,select'); if (i) i.focus(); }, 60); } else { if (S.unlockScroll) S.unlockScroll(); if (son) son.focus(); } }
    ac.addEventListener('click', function () { if (!kapi(ETK ? 'Etkinlik önermek için giriş yap' : 'Rota önermek için giriş yap', 'Önerin editör onayına gider; takibi için üye girişi gerekir.')) return; son = ac; acik(true); });
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('[data-kapat]')) acik(false); });
    o.addEventListener('click', function () { acik(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && m.classList.contains('show')) acik(false); });
    var dosya = $('#ksDosya'), dAd = $('#ksDosyaAd'); if (dosya) dosya.addEventListener('change', function () { dAd.textContent = dosya.files[0] ? dosya.files[0].name : dAd.getAttribute('data-varsayilan'); });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var eksik = $$('[required]', f).filter(function (i) { return !i.value.trim(); });
      if (eksik.length) { hata.hidden = false; eksik[0].focus(); return; }
      var k = 'dm_fit_oneri_' + AD, l = oku(k, []), kayit = {}; $$('input:not([type=file]),select,textarea', f).forEach(function (i) { kayit[i.id] = i.value.trim(); }); kayit.zaman = new Date().toISOString(); l.push(kayit); yaz(k, l);
      f.reset(); if (dAd) dAd.textContent = dAd.getAttribute('data-varsayilan'); f.hidden = true; tm.hidden = false; var kb = tm.querySelector('button'); if (kb) kb.focus();
    });
  }

  /* ================= LİSTE ================= */
  function liste() {
    var grid = $('#ksGrid'); if (!grid) return;
    var S = { q: '', bolge: 'turkiye', kategori: '', ulke: '', sehir: '', sirala: 'onerilen', gorunum: 'liste', sayfa: 1 };
    T.gruplar.forEach(function (g) { if (!g.konum) S[g.p] = []; });
    var harita = null, katman = null, takvimAy = null, takvimGun = null;

    function urlOku() {
      var p = new URLSearchParams(location.search);
      S.q = p.get('q') || ''; S.kategori = KAT[p.get('kategori')] ? p.get('kategori') : ''; S.ulke = p.get('ulke') || ''; S.sehir = p.get('sehir') || '';
      S.sirala = T.sira.some(function (s) { return s[0] === p.get('sirala'); }) ? p.get('sirala') : 'onerilen';
      S.gorunum = ['liste', 'harita'].concat(ETK ? ['takvim'] : []).indexOf(p.get('gorunum')) > -1 ? p.get('gorunum') : 'liste';
      S.sayfa = Math.max(1, parseInt(p.get('sayfa'), 10) || 1);
      var b = p.get('bolge'); if (b !== 'turkiye' && b !== 'global') { var ornek = S.sehir ? VERI.filter(function (x) { return slug(x.sehir) === S.sehir; })[0] : null; b = S.ulke ? (S.ulke === 'turkiye' ? 'turkiye' : 'global') : ornek ? (ulkeAna(ornek) === 'Türkiye' ? 'turkiye' : 'global') : 'turkiye'; } S.bolge = b;
      T.gruplar.forEach(function (g) { if (g.konum) return; var v = (p.get(g.p) || '').split(',').filter(function (x) { return ETIKET[g.p + ':' + x]; }); S[g.p] = g.tek ? v.slice(0, 1) : v; });
    }
    function urlYaz(it) {
      var p = new URLSearchParams();
      if (S.bolge === 'global') p.set('bolge', 'global'); if (S.q) p.set('q', S.q); if (S.kategori) p.set('kategori', S.kategori); if (S.ulke) p.set('ulke', S.ulke); if (S.sehir) p.set('sehir', S.sehir);
      T.gruplar.forEach(function (g) { if (!g.konum && S[g.p].length) p.set(g.p, S[g.p].join(',')); });
      if (S.sirala !== 'onerilen') p.set('sirala', S.sirala); if (S.gorunum !== 'liste') p.set('gorunum', S.gorunum); if (S.sayfa > 1) p.set('sayfa', S.sayfa);
      var q = p.toString().replace(/%2C/g, ','), u = location.pathname + (q ? '?' + q : '');
      try { history[it ? 'pushState' : 'replaceState'](null, '', u); } catch (e) { }
    }
    function uyar(x, haric) {
      if (S.q) { var m = sade([x.ad, x.sehir, x.ulke, x.ozet, ETK ? (KAT[x.kategori] || [])[1] + ' ' + ETIKET['tur:' + x.tur] + ' ' + (x.organizator || '') : bransAd(x) + ' ' + (KAT[x.grup] || [])[1]].join(' ')); if (!sade(S.q).split(' ').every(function (w) { return m.indexOf(w) > -1; })) return false; }
      if (haric !== 'bolge' && (ulkeAna(x) === 'Türkiye') !== (S.bolge === 'turkiye')) return false;
      if (haric !== 'kategori' && S.kategori && (ETK ? x.kategori : x.grup) !== S.kategori) return false;
      if (haric !== 'konum') { if (S.ulke && slug(ulkeAna(x)) !== S.ulke) return false; if (S.sehir && slug(x.sehir) !== S.sehir) return false; }
      if (ETK && haric !== 'tarih') { var t = S.tarih[0]; if (t === 'gecmis') { if (!gecmisMi(x)) return false; } else { if (gecmisMi(x)) return false; if (t) { var a = araliklar()[t]; if (!kesisir(x, a[0], a[1])) return false; } } }
      for (var i = 0; i < T.gruplar.length; i++) { var g = T.gruplar[i]; if (g.konum || g.p === 'tarih' || g.p === haric || !S[g.p].length) continue; var v = degerler(x, g.p); if (!S[g.p].some(function (s) { return v.indexOf(s) > -1; })) return false; }
      return true;
    }
    function sirala(l) {
      var s = S.sirala, t = iso(bugun()), f;
      if (ETK) {
        var yakin = function (a, b) { var g = S.tarih[0] === 'gecmis'; if (!a.bas || !b.bas) return (a.bas ? 0 : 1) - (b.bas ? 0 : 1); return g ? (a.bas < b.bas ? 1 : -1) : (a.bas < b.bas ? -1 : a.bas > b.bas ? 1 : 0); };
        f = s === 'yeni' ? function (a, b) { return (b.bas || '9') < (a.bas || '9') ? -1 : 1; } : s === 'fiyat' ? function (a, b) { var x = a.ucret.tip === 'ucretsiz' ? 0 : a.ucret.tl, y = b.ucret.tip === 'ucretsiz' ? 0 : b.ucret.tl; return (x == null ? 1e9 : x) - (y == null ? 1e9 : y) || yakin(a, b); } : s === 'acik' ? function (a, b) { var x = a.bas && a.bas <= t && (a.bit || a.bas) >= t ? 0 : 1, y = b.bas && b.bas <= t && (b.bit || b.bas) >= t ? 0 : 1; return x - y || yakin(a, b); } : s === 'rezervasyon' ? function (a, b) { return (a.kayitUrl ? 0 : 1) - (b.kayitUrl ? 0 : 1) || yakin(a, b); } : yakin;
      } else {
        var on = function (a) { return a.ozellik.indexOf('onerilen') > -1 ? 0 : 1; };
        f = s === 'yakin' && KONUM ? function (a, b) { return uzak(a) - uzak(b); } : s === 'kisa' ? function (a, b) { return a.km - b.km; } : s === 'uzun' ? function (a, b) { return b.km - a.km; } : s === 'zorluk' ? function (a, b) { return ZSIRA[a.zorluk] - ZSIRA[b.zorluk] || a.km - b.km; } : function (a, b) { return on(a) - on(b) || VERI.indexOf(a) - VERI.indexOf(b); };
      }
      return l.slice().sort(f);
    }

    /* --- filtre paneli --- */
    function panelKur() {
      var h = '';
      T.gruplar.forEach(function (g) {
        h += '<div class="fct' + (g.kapali ? '' : ' open') + (g.konum ? ' mkl-fct-location' : '') + '" data-grup="' + g.p + '"><button class="fct-head" type="button" aria-expanded="' + !g.kapali + '">' + ik(GRUP_IK[g.p] + ' fct-ik') + g.ad + ' <span class="fct-dot">0</span>' + ik('chevron-down fct-car') + '</button><div class="fct-body">';
        if (g.konum) h += '<label class="search-input ks-konum-ara"><span class="sr-only">Ülke veya şehir ara</span>' + ik('magnifying-glass') + '<input type="text" id="ksKonumAra" placeholder="Ülke veya şehir ara" autocomplete="off"></label><div id="ksKonumListe"></div>';
        else g.s.forEach(function (s) { h += '<label class="fct-row"><input type="' + (g.tek ? 'radio' : 'checkbox') + '" name="' + g.p + '" value="' + s[0] + '"><span class="cbx"></span><span class="ft">' + s[1] + '</span><span class="fcnt" data-sayac="' + g.p + ':' + s[0] + '">0</span></label>'; });
        h += '</div></div>';
      });
      $('#ksGruplar').innerHTML = h;
      $$('#ksGruplar .fct-head').forEach(function (b) { b.addEventListener('click', function () { var a = b.parentNode.classList.toggle('open'); b.setAttribute('aria-expanded', a); }); });
      $('#ksGruplar').addEventListener('click', function (e) {
        var r = e.target.closest('input[type=radio]'); if (r && S[r.name][0] === r.value) { r.checked = false; S[r.name] = []; S.sayfa = 1; ciz(true); return; }
        var k = e.target.closest('[data-ulke],[data-sehir]'); if (k) { e.preventDefault(); if (k.hasAttribute('data-sehir')) { var sv = k.getAttribute('data-sehir'); S.sehir = S.sehir === sv ? '' : sv; S.ulke = k.getAttribute('data-ust'); } else { var uv = k.getAttribute('data-ulke'); S.ulke = S.ulke === uv && !S.sehir ? '' : uv; S.sehir = ''; } S.sayfa = 1; ciz(true); return; }
        var cok = e.target.closest('[data-daha]'); if (cok) { e.preventDefault(); cok.parentNode.classList.add('hepsi'); cok.remove(); }
      });
      $('#ksGruplar').addEventListener('change', function (e) { var i = e.target; if (!i.name || !(i.name in S)) return; S[i.name] = $$('input[name="' + i.name + '"]:checked').map(function (x) { return x.value; }); S.sayfa = 1; ciz(true); });
      $('#ksGruplar').addEventListener('input', function (e) { if (e.target.id === 'ksKonumAra') konumCiz(); });
    }
    function konumCiz() {
      var kutu = $('#ksKonumListe'); if (!kutu) return; var ara = sade(($('#ksKonumAra') || {}).value || ''), agac = {}, taban = VERI.filter(function (x) { return uyar(x, 'konum'); });
      taban.forEach(function (x) { var u = ulkeAna(x); agac[u] = agac[u] || { n: 0, s: {} }; agac[u].n++; agac[u].s[x.sehir] = (agac[u].s[x.sehir] || 0) + 1; });
      var ulkeler = Object.keys(agac).sort(function (a, b) { return (a === 'Türkiye' ? -1 : b === 'Türkiye' ? 1 : 0) || agac[b].n - agac[a].n || a.localeCompare(b, 'tr'); }), h = '', gosterilen = 0, SINIR = 6;
      ulkeler.forEach(function (u) {
        var sl = Object.keys(agac[u].s).sort(function (a, b) { return agac[u].s[b] - agac[u].s[a] || a.localeCompare(b, 'tr'); }), uUyar = !ara || sade(u).indexOf(ara) > -1, sU = sl.filter(function (s) { return uUyar || sade(s).indexOf(ara) > -1; });
        if (!uUyar && !sU.length) return; gosterilen++;
        var us = slug(u), acik = S.ulke === us || !!ara || u === 'Türkiye';
        h += '<div class="ks-ulke' + (gosterilen > SINIR && !ara ? ' fazla' : '') + '"><a href="#" class="fct-row ks-ulke-ad' + (S.ulke === us && !S.sehir ? ' secili' : '') + '" data-ulke="' + us + '" role="button" aria-pressed="' + (S.ulke === us && !S.sehir) + '"><span class="cbx"></span><span class="ft">' + esc(u) + '</span><span class="fcnt">' + agac[u].n + '</span>' + ik('chevron-' + (acik ? 'up' : 'down') + ' ks-ulke-ok') + '</a>';
        if (acik) { h += '<div class="ks-sehirler">'; sU.forEach(function (s, i) { var ss = slug(s); h += '<a href="#" class="fct-row ks-sehir' + (S.sehir === ss ? ' secili' : '') + (i >= 5 && !ara && S.sehir !== ss ? ' fazla' : '') + '" data-sehir="' + ss + '" data-ust="' + us + '" role="button" aria-pressed="' + (S.sehir === ss) + '"><span class="cbx"></span><span class="ft">' + esc(s) + '</span><span class="fcnt">' + agac[u].s[s] + '</span></a>'; }); if (sU.length > 5 && !ara) h += '<a href="#" class="ks-daha" data-daha>' + (sU.length - 5) + ' şehir daha</a>'; h += '</div>'; }
        h += '</div>';
      });
      if (gosterilen > SINIR && !ara) h += '<a href="#" class="ks-daha" data-daha>' + (gosterilen - SINIR) + ' ülke daha</a>';
      kutu.innerHTML = h || '<p class="muted" style="font-size:13px;padding:6px 2px">Eşleşen konum yok.</p>';
    }
    function panelEsle(sonuc) {
      T.gruplar.forEach(function (g) {
        var f = $('.fct[data-grup="' + g.p + '"]'), n = g.konum ? (S.ulke || S.sehir ? 1 : 0) : S[g.p].length; f.classList.toggle('has-active', n > 0); f.querySelector('.fct-dot').textContent = n;
        if (g.konum) return; var taban = VERI.filter(function (x) { return uyar(x, g.p); }), tarihA = g.p === 'tarih' ? araliklar() : null;
        g.s.forEach(function (s) {
          var c = g.p === 'tarih' ? VERI.filter(function (x) { return uyar(x, 'tarih') && (s[0] === 'gecmis' ? gecmisMi(x) : !gecmisMi(x) && kesisir(x, tarihA[s[0]][0], tarihA[s[0]][1])); }).length : taban.filter(function (x) { return degerler(x, g.p).indexOf(s[0]) > -1; }).length;
          var sp = $('[data-sayac="' + g.p + ':' + s[0] + '"]'), inp = $('input[name="' + g.p + '"][value="' + s[0] + '"]'); sp.textContent = c; inp.checked = S[g.p].indexOf(s[0]) > -1; inp.closest('.fct-row').classList.toggle('bos', c === 0 && !inp.checked);
        });
      });
      konumCiz();
      var aktif = T.gruplar.reduce(function (t, g) { return t + (g.konum ? (S.ulke || S.sehir ? 1 : 0) : S[g.p].length); }, 0) + (S.kategori ? 1 : 0) + (S.q ? 1 : 0), fc = $('#filCount');
      fc.hidden = !aktif; fc.textContent = aktif; $('#sheetApply').textContent = sonuc + (ETK ? ' Etkinliği Göster' : ' Rotayı Göster');
      $$('#ksSerit [data-kat]').forEach(function (c) { var k = c.getAttribute('data-kat'), on = k === (S.kategori || 'all'); c.classList.toggle('active', on); c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); var n = VERI.filter(function (x) { return uyar(x, 'kategori') && (k === 'all' || (ETK ? x.kategori : x.grup) === k); }).length, sp = c.querySelector('[data-n]'); if (sp) sp.textContent = n; c.classList.toggle('sifir', n === 0 && !on); });
      $$('#ksBolge [data-bolge]').forEach(function (b) { var k = b.getAttribute('data-bolge'), on = k === S.bolge; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.querySelector('[data-n]').textContent = VERI.filter(function (x) { return uyar(x, 'bolge') && (ulkeAna(x) === 'Türkiye') === (k === 'turkiye'); }).length; });
      $$('#ksAktivite [data-brans]').forEach(function (c) { var k = c.getAttribute('data-brans'), on = k === 'all' ? !S.brans.length : S.brans.length === 1 && S.brans[0] === k; c.classList.toggle('active', on); c.setAttribute('aria-pressed', on); var n = VERI.filter(function (x) { return uyar(x, 'brans') && (k === 'all' || x.brans === k); }).length; c.querySelector('[data-n]').textContent = n; c.classList.toggle('sifir', n === 0 && !on); });
      konumDurum();
      var q = $('#ksAra'); if (q && d.activeElement !== q) q.value = S.q;
      $('#sortCur').textContent = T.sira.filter(function (s) { return s[0] === S.sirala; })[0][1];
      $$('#sortDd .sort-menu a').forEach(function (a) { a.classList.toggle('active', a.getAttribute('data-sira') === S.sirala); });
      $$('#ksGorunum .vs-btn').forEach(function (b) { var on = b.getAttribute('data-view') === S.gorunum; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    }

    /* --- görünümler --- */
    /* sayfalama — biçim kabuk motoru FIT_PAGI ile aynı (2026-12-11, sayfalama tutarlılığı):
       «  ‹  1 … N  ›  »  + not; ray TEK SAYFADA DA görünür (kullanıcı kuralı). Durum/adres/tıklama aynı (S.sayfa, data-sayfa). */
    function sayfalama(n, top) {
      var p = $('#pagi'); if (S.gorunum !== 'liste' || !n) { p.hidden = true; p.innerHTML = ''; return; } p.hidden = false;
      var h = '', s = S.sayfa, no = [], bas = (s - 1) * SAYFA_BOYU;
      function ok(hedef, kapali, ad, ikon) { return '<button class="pg arrow" type="button" data-sayfa="' + hedef + '"' + (kapali ? ' disabled' : '') + ' aria-label="' + ad + '">' + ik(ikon) + '</button>'; }
      for (var i = 1; i <= top; i++) if (i === 1 || i === top || Math.abs(i - s) <= 1) no.push(i);
      {
        h += ok(1, s === 1, 'İlk sayfa', 'angles-left') + ok(s - 1, s === 1, 'Önceki sayfa', 'chevron-left');
        no.forEach(function (i, k) { if (k && i - no[k - 1] > 1) h += '<span class="pg-dots" aria-hidden="true">…</span>'; h += '<button class="pg' + (i === s ? ' active' : '') + '" type="button" data-sayfa="' + i + '"' + (i === s ? ' aria-current="page"' : '') + ' aria-label="' + i + '. sayfa">' + i + '</button>'; });
        h += ok(s + 1, s === top, 'Sonraki sayfa', 'chevron-right') + ok(top, s === top, 'Son sayfa', 'angles-right');
      }
      p.innerHTML = h + '<span class="pagi-note" aria-live="polite">' + n + ' ' + AD + ' · ' + (bas + 1) + '–' + Math.min(bas + SAYFA_BOYU, n) + ' gösteriliyor · sayfa ' + s + ' / ' + top + '</span>';
    }
    function haritaCiz(l) {
      var kap = $('#ksHarita'); if (!window.L) { kap.innerHTML = '<p class="muted" style="padding:24px">Harita yüklenemedi.</p>'; return; }
      if (!harita) { harita = L.map('ksMap', { scrollWheelZoom: false }).setView([39, 35], 5); L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', { maxZoom: 19, subdomains: 'abcd', attribution: '&copy; OpenStreetMap katkıcıları &copy; CARTO' }).addTo(harita); katman = L.layerGroup().addTo(harita); }
      katman.clearLayers(); var uc = [];
      l.forEach(function (x) { var ll = ETK ? (x.lat != null ? [x.lat, x.lng] : null) : x.bas; if (!ll) return; uc.push(ll); L.marker(ll, { icon: igne(gorsel(x)), title: x.ad }).addTo(katman).bindPopup('<b>' + esc(x.ad) + '</b><br>' + esc(ETK ? tarihMetni(x) : kmMetni(x) + ' · ' + bransAd(x)) + '<br>' + esc(x.sehir + ', ' + x.ulke) + '<br><a href="' + DETAY + '?slug=' + x.slug + '">' + (ETK ? 'Detayı incele' : 'Parkuru incele') + '</a>'); });
      setTimeout(function () { harita.invalidateSize(); if (uc.length) harita.fitBounds(uc, { padding: [40, 40], maxZoom: 11 }); }, 60);
    }
    var AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
    function takvimCiz(l) {
      var kap = $('#ksTakvim'), t = bugun(); if (!takvimAy) { var ilk = l.filter(function (x) { return x.bas && gun(x.bit || x.bas) >= t; }).sort(function (a, b) { return a.bas < b.bas ? -1 : 1; })[0]; var b = ilk ? gun(ilk.bas) : t; if (b < t) b = t; takvimAy = new Date(b.getFullYear(), b.getMonth(), 1); }
      var y = takvimAy.getFullYear(), m = takvimAy.getMonth(), bas = ekle(takvimAy, -((takvimAy.getDay() + 6) % 7)), h = '<div class="ev-cal"><div class="ev-cal-head"><h3>' + AYLAR[m] + ' ' + y + '</h3><div class="ev-cal-nav"><a href="#" data-ay="-1" role="button" aria-label="Önceki ay">' + ik('chevron-left') + '</a><a href="#" class="today-link" data-ay="0" role="button">Bugün</a><a href="#" data-ay="1" role="button" aria-label="Sonraki ay">' + ik('chevron-right') + '</a></div></div><div class="ev-cal-grid">';
      ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].forEach(function (g) { h += '<div class="ev-cal-dow">' + g + '</div>'; });
      for (var i = 0; i < 42; i++) { var g2 = ekle(bas, i); if (i >= 35 && g2.getMonth() !== m) break; var ev = l.filter(function (x) { return kesisir(x, g2, g2); }), k = iso(g2); h += '<button type="button" class="ev-cal-day' + (g2.getMonth() !== m ? ' is-out' : '') + (+g2 === +t ? ' is-today' : '') + (ev.length ? ' has-events' : '') + (takvimGun === k ? ' is-active' : '') + '" data-gun="' + k + '" aria-label="' + g2.getDate() + ' ' + AYLAR[g2.getMonth()] + (ev.length ? ' — ' + ev.length + ' etkinlik' : '') + '"><span class="ecd-num">' + g2.getDate() + '</span>' + (ev.length ? '<span class="ecd-dots">' + ev.slice(0, 3).map(function () { return '<span class="ecd-dot"></span>'; }).join('') + (ev.length > 3 ? '<span class="ecd-more">+' + (ev.length - 3) + '</span>' : '') + '</span>' : '') + '</button>'; }
      h += '</div>';
      var tarihsiz = l.filter(function (x) { return !x.bas; });
      if (takvimGun) { var gl = l.filter(function (x) { var g3 = gun(takvimGun); return kesisir(x, g3, g3); }); h += '<div class="ev-cal-daylist"><h4>' + tr(takvimGun) + ' · ' + gl.length + ' etkinlik</h4>' + (gl.length ? '<div class="disc-grid">' + gl.map(kart).join('') + '</div>' : '<p class="muted">Bu gün için etkinlik yok.</p>') + '</div>'; }
      else h += '<div class="ev-cal-daylist"><p class="muted" style="font-size:13.5px">Noktalı bir güne dokun; o günün etkinlikleri burada açılır.</p></div>';
      if (tarihsiz.length) h += '<div class="ev-cal-daylist"><h4>Tarihi henüz duyurulmayanlar · ' + tarihsiz.length + '</h4><div class="disc-grid">' + tarihsiz.map(kart).join('') + '</div></div>';
      kap.innerHTML = h + '</div>';
    }
    function ciz(it, kaydir) {
      var l = sirala(VERI.filter(function (x) { return uyar(x); })), n = l.length, top = Math.max(1, Math.ceil(n / SAYFA_BOYU)); if (S.sayfa > top) S.sayfa = top;
      $('#lstSum').innerHTML = '<b>' + n + ' ' + AD + '</b> listeleniyor';
      var gH = $('#ksHarita'), gT = $('#ksTakvim'); grid.hidden = S.gorunum !== 'liste'; gH.hidden = S.gorunum !== 'harita'; if (gT) gT.hidden = S.gorunum !== 'takvim';
      if (S.gorunum === 'liste') grid.innerHTML = n ? l.slice((S.sayfa - 1) * SAYFA_BOYU, S.sayfa * SAYFA_BOYU).map(kart).join('') : '<div class="ks-bos lib-empty show"><div class="ico">' + ik('filter-circle-xmark') + '</div><h3>Bu seçimlere uyan ' + AD + ' yok</h3><p>Filtreleri gevşet ya da tümünü temizle.' + (ETK && S.tarih[0] !== 'gecmis' ? ' Takvimde yalnız kaynağı doğrulanmış etkinlikler yer alır.' : '') + '</p><a class="btn btn-ghost" href="#" data-temizle>Tümünü Temizle</a></div>';
      else if (S.gorunum === 'harita') haritaCiz(l); else takvimCiz(l);
      sayfalama(n, top); panelEsle(n); urlYaz(it);
      if (kaydir) { var b = $('.lst-bar'); if (b) window.scrollTo({ top: b.getBoundingClientRect().top + window.pageYOffset - 110, behavior: 'smooth' }); }
    }
    function konumDurum() {
      var kutu = $('#ksKonumDurum'); if (!kutu) return; var btn = $('#ksKonumBtn');
      if (!KONUM) { kutu.innerHTML = 'Konumunu paylaşırsan sana en yakın rotalar öne gelir. Konumun kaydedilmez.'; btn.querySelector('[data-m]').textContent = 'Yakınımdakileri göster'; btn.setAttribute('aria-pressed', 'false'); return; }
      var en = VERI.slice().sort(function (a, b) { return uzak(a) - uzak(b); })[0], k = uzak(en);
      kutu.innerHTML = (k <= 60 ? '<b>' + esc(en.sehir) + ' çevresindesin.</b> En yakın rota: ' : '<b>Yakınında kayıtlı rota henüz yok.</b> En yakını: ') + '<a href="' + DETAY + '?slug=' + en.slug + '">' + esc(en.ad) + '</a> · ' + uzakMetni(k) + '. <a href="#" data-konum-sil>Konumu kaldır</a>';
      btn.querySelector('[data-m]').textContent = 'Yakınımdakiler açık'; btn.setAttribute('aria-pressed', 'true');
    }
    function konumUygula(ll, it) { KONUM = ll; try { sessionStorage.setItem('dm_fit_konum', JSON.stringify(ll)); } catch (e) { } var en = VERI.slice().sort(function (a, b) { return uzak(a) - uzak(b); })[0]; S.bolge = ulkeAna(en) === 'Türkiye' ? 'turkiye' : 'global'; S.ulke = ''; S.sehir = ''; S.sirala = 'yakin'; S.sayfa = 1; ciz(it); }
    function konumIste(sessiz) {
      if (!navigator.geolocation) { if (!sessiz) bildir('Bu tarayıcı konum paylaşımını desteklemiyor'); return; }
      navigator.geolocation.getCurrentPosition(function (p) { konumUygula([p.coords.latitude, p.coords.longitude], !sessiz); if (!sessiz) bildir('Rotalar konumuna göre sıralandı'); }, function () { if (!sessiz) bildir('Konum alınamadı. Şehir arayarak ya da Konum filtresinden seçebilirsin'); }, { timeout: 8000, maximumAge: 600000 });
    }
    function temizle() { S.q = ''; S.kategori = ''; S.ulke = ''; S.sehir = ''; S.sayfa = 1; T.gruplar.forEach(function (g) { if (!g.konum) S[g.p] = []; }); var k = $('#ksKonumAra'); if (k) k.value = ''; ciz(true); }

    /* --- olaylar --- */
    panelKur(); urlOku();
    d.addEventListener('click', function (e) {
      var t = e.target, x;
      if ((x = t.closest('#ksBolge [data-bolge]'))) { S.bolge = x.getAttribute('data-bolge'); S.ulke = ''; S.sehir = ''; S.sayfa = 1; takvimAy = null; takvimGun = null; ciz(true); return; }
      if ((x = t.closest('[data-temizle]'))) { e.preventDefault(); temizle(); return; }
      if ((x = t.closest('#ksAktivite [data-brans]'))) { e.preventDefault(); var bk = x.getAttribute('data-brans'); S.brans = bk === 'all' || (S.brans.length === 1 && S.brans[0] === bk) ? [] : [bk]; S.sayfa = 1; ciz(true); return; }
      if (t.closest('#ksKonumBtn')) { if (KONUM) { S.sirala = 'yakin'; S.sayfa = 1; ciz(true, true); } else konumIste(false); return; }
      if (t.closest('[data-konum-sil]')) { e.preventDefault(); KONUM = null; try { sessionStorage.removeItem('dm_fit_konum'); } catch (er) { } if (S.sirala === 'yakin') S.sirala = 'onerilen'; ciz(true); return; }
      if ((x = t.closest('#ksSerit [data-kat]'))) { e.preventDefault(); var k = x.getAttribute('data-kat'); S.kategori = k === 'all' || S.kategori === k ? '' : k; S.sayfa = 1; ciz(true); return; }
      if ((x = t.closest('#pagi [data-sayfa]'))) { if (x.disabled) return; S.sayfa = +x.getAttribute('data-sayfa'); ciz(true, true); return; }
      if ((x = t.closest('#ksGorunum .vs-btn'))) { S.gorunum = x.getAttribute('data-view'); ciz(true); return; }
      if ((x = t.closest('#sortDd .sort-menu a'))) { e.preventDefault(); if (x.getAttribute('data-sira') === 'yakin' && !KONUM) { $('#sortDd').classList.remove('open'); konumIste(false); return; } S.sirala = x.getAttribute('data-sira'); S.sayfa = 1; $('#sortDd').classList.remove('open'); $('#sortBtn').setAttribute('aria-expanded', 'false'); ciz(true); return; }
      if (t.closest('#sortBtn')) { var a = $('#sortDd').classList.toggle('open'); $('#sortBtn').setAttribute('aria-expanded', a); return; }
      if (!t.closest('#sortDd')) { $('#sortDd').classList.remove('open'); $('#sortBtn').setAttribute('aria-expanded', 'false'); }
      if ((x = t.closest('#ksTakvim [data-ay]'))) { e.preventDefault(); var n = +x.getAttribute('data-ay'); takvimAy = n ? new Date(takvimAy.getFullYear(), takvimAy.getMonth() + n, 1) : new Date(bugun().getFullYear(), bugun().getMonth(), 1); takvimGun = null; ciz(false); return; }
      if ((x = t.closest('#ksTakvim [data-gun]'))) { takvimGun = takvimGun === x.getAttribute('data-gun') ? null : x.getAttribute('data-gun'); ciz(false); var dl = $('#ksTakvim .ev-cal-daylist'); return; }
    });
    var form = $('#ksAraForm'); form.addEventListener('submit', function (e) { e.preventDefault(); S.q = $('#ksAra').value.trim(); S.sayfa = 1;
      var yer = $('#ksYer'); if (yer && yer.value.trim()) { var ys = slug(yer.value), sh = VERI.filter(function (x) { return slug(x.sehir).indexOf(ys) > -1; })[0], ul = VERI.filter(function (x) { return slug(ulkeAna(x)).indexOf(ys) > -1; })[0], bul = sh || ul;
        if (bul) { S.bolge = ulkeAna(bul) === 'Türkiye' ? 'turkiye' : 'global'; S.ulke = slug(ulkeAna(bul)); S.sehir = sh ? slug(sh.sehir) : ''; yer.value = sh ? sh.sehir : ulkeAna(ul); } else { S.ulke = ''; S.sehir = ''; S.q = (S.q + ' ' + yer.value.trim()).trim(); bildir('Bu konumda kayıtlı rota yok; tüm rotalarda arandı'); } }
      ciz(true, true); });
    $('#filterForm').addEventListener('submit', function (e) { e.preventDefault(); cekmece(false); });
    var side = $('#lstSide'), ov = $('#sheetOverlay'), SH = window.FIT_SHELL || {};
    function cekmece(v) { if (side.classList.contains('open') === v) return; side.classList.toggle('open', v); ov.classList.toggle('open', v); if (v) { if (SH.lockScroll) SH.lockScroll(); else d.documentElement.style.overflow = 'hidden'; } else { if (SH.unlockScroll) SH.unlockScroll(); else d.documentElement.style.overflow = ''; $('#btnFilter').focus(); } }
    $('#btnFilter').addEventListener('click', function () { cekmece(true); }); $('#sheetClose').addEventListener('click', function () { cekmece(false); }); ov.addEventListener('click', function () { cekmece(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') cekmece(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 1024) cekmece(false); });
    window.addEventListener('popstate', function () { urlOku(); ciz(false); });
    /* canlı sayaçlar (hero) */
    var yak = VERI.filter(function (x) { return !ETK || !gecmisMi(x); }), st = $('#ksSayac');
    if (st) { var seh = {}, br = {}; yak.forEach(function (x) { seh[x.sehir] = 1; br[ETK ? '' : x.brans] = 1; }); var u = ETK ? yak.filter(function (x) { return x.ucret.tip === 'ucretsiz'; }).length : Object.keys(br).length; st.innerHTML = '<div class="st"><b>' + yak.length + '</b><span>' + (ETK ? 'yaklaşan etkinlik' : 'rota') + '</span></div><div class="st"><b>' + Object.keys(seh).length + '</b><span>şehir</span></div><div class="st"><b>' + u + '</b><span>' + (ETK ? 'ücretsiz etkinlik' : 'branş') + '</span></div>'; }
    modalKur(); planKur(); ciz(false);
    var sahne = $('#ksSahne'); if (sahne) sahne.innerHTML = cizgi('dadafit-rotalar', false, 520, 240);
    if (PLAN_AC && $('#ksPlanBtn')) $('#ksPlanBtn').click();
    if (!ETK && $('#ksKonumBtn') && !location.search && !PLAN_AC) { if (KONUM) konumUygula(KONUM, false); else if (navigator.permissions && navigator.permissions.query) navigator.permissions.query({ name: 'geolocation' }).then(function (r) { if (r.state === 'granted') konumIste(true); }, function () { }); }
    /* --- Parkurunu Planla: üç adım, sonuç = filtre --- */
    function planKur() {
      var m = $('#ksPlan'), o = $('#ksPlanOverlay'), ac = $('#ksPlanBtn'); if (!m || !ac) return;
      var SH2 = window.FIT_SHELL || {}, adim = 0, sec = { brans: '', mesafe: '', zorluk: '' }, AD = ['brans', 'mesafe', 'zorluk'], BAS = ['Hangi aktivite?', 'Ne kadar mesafe?', 'Zorluk seviyen?'];
      function uyan(s2) { return VERI.filter(function (x) { return (ulkeAna(x) === 'Türkiye') === (S.bolge === 'turkiye') && (!s2.brans || x.brans === s2.brans) && (!s2.mesafe || degerler(x, 'mesafe')[0] === s2.mesafe) && (!s2.zorluk || x.zorluk === s2.zorluk); }); }
      function ciz2() {
        var p = AD[adim], g = T.gruplar.filter(function (q) { return q.p === p; })[0], h = '';
        g.s.forEach(function (s) { var dn = {}; dn.brans = sec.brans; dn.mesafe = sec.mesafe; dn.zorluk = sec.zorluk; dn[p] = s[0]; var n = uyan(dn).length; if (!n && p === 'brans') return; h += '<button type="button" class="pl-sec' + (sec[p] === s[0] ? ' on' : '') + '" data-pl="' + s[0] + '" aria-pressed="' + (sec[p] === s[0]) + '"' + (n ? '' : ' disabled') + '>' + (p === 'brans' ? ik(BRANS_IK[s[0]] || 'route') : '') + '<b>' + s[1] + '</b><small>' + n + ' rota</small></button>'; });
        $('#ksPlanAdim').textContent = 'Adım ' + (adim + 1) + ' / 3'; $('#ksPlanBas').textContent = BAS[adim]; $('#ksPlanSec').innerHTML = h;
        $$('#ksPlanIz i').forEach(function (e2, i2) { e2.classList.toggle('on', i2 <= adim); });
        var n2 = uyan(sec).length, ileri = $('#ksPlanIleri'); $('#ksPlanGeri').hidden = adim === 0;
        ileri.disabled = !sec[p]; ileri.innerHTML = adim < 2 ? 'Devam ' + ik('arrow-right') : n2 + ' Rotayı Göster';
      }
      function acik(v) { m.classList.toggle('show', v); o.classList.toggle('show', v); m.setAttribute('aria-hidden', !v); if (v) { adim = 0; sec = { brans: '', mesafe: '', zorluk: '' }; ciz2(); if (SH2.lockScroll) SH2.lockScroll(); setTimeout(function () { var b = m.querySelector('.pl-sec'); if (b) b.focus(); }, 60); } else { if (SH2.unlockScroll) SH2.unlockScroll(); ac.focus(); } }
      ac.addEventListener('click', function () { acik(true); }); o.addEventListener('click', function () { acik(false); });
      d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && m.classList.contains('show')) acik(false); });
      m.addEventListener('click', function (e) {
        var x = e.target.closest('[data-pl]'); if (x) { sec[AD[adim]] = x.getAttribute('data-pl'); ciz2(); return; }
        if (e.target === m || e.target.closest('[data-kapat]')) { acik(false); return; }
        if (e.target.closest('#ksPlanGeri')) { adim--; ciz2(); return; }
        if (e.target.closest('#ksPlanIleri')) { if (adim < 2) { adim++; ciz2(); return; } S.brans = [sec.brans]; S.mesafe = [sec.mesafe]; S.zorluk = [sec.zorluk]; S.kategori = ''; S.q = ''; S.ulke = ''; S.sehir = ''; S.ozellik = []; S.zemin = []; S.sayfa = 1; S.gorunum = 'liste'; acik(false); ciz(true, true); }
      });
    }
  }

  /* ================= DETAY ================= */
  function ics(e) {
    var b = e.bas.replace(/-/g, ''), s = iso(ekle(gun(e.bit || e.bas), 1)).replace(/-/g, ''), t = function (x) { return String(x).replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n'); };
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dada Fit//Etkinlikler//TR', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', 'UID:' + e.slug + '@dadafit', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'DTSTART;VALUE=DATE:' + b, 'DTEND;VALUE=DATE:' + s, 'SUMMARY:' + t(e.ad), 'LOCATION:' + t(e.sehir + ', ' + e.ulke), 'DESCRIPTION:' + t(e.ozet), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  }
  function gcal(e) { var b = e.bas.replace(/-/g, ''), s = iso(ekle(gun(e.bit || e.bas), 1)).replace(/-/g, ''); return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(e.ad) + '&dates=' + b + '/' + s + '&location=' + encodeURIComponent(e.sehir + ', ' + e.ulke) + '&details=' + encodeURIComponent(e.ozet); }
  function satir(i, b, v, t) { return v ? '<div class="evd-row">' + ik(i, t) + '<div><b>' + b + '</b><span>' + v + '</span></div></div>' : ''; }
  function paylas(ad) { var u = location.href; if (navigator.share) { navigator.share({ title: ad, url: u }).catch(function () { }); return; } if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(function () { bildir('Bağlantı kopyalandı'); }, function () { bildir('Bağlantı kopyalanamadı'); }); else bildir('Bağlantı: ' + u); }
  function igne(ic) { return L.divIcon({ className: 'mkl-vpin', html: '<span class="vp">' + ik(ic) + '</span>', iconSize: [30, 30], iconAnchor: [15, 15] }); }
  function ikili(k, s) { var l = oku(k, []), i = l.indexOf(s); if (i > -1) l.splice(i, 1); else l.push(s); yaz(k, l); return i < 0; }

  function detay() {
    var kok = $('#ksDetay'); if (!kok) return;
    var sl = new URLSearchParams(location.search).get('slug'), x = VERI.filter(function (v) { return v.slug === sl; })[0];
    if (!x && !sl) x = ETK ? VERI.filter(function (v) { return v.bas && !gecmisMi(v); }).sort(function (a, b) { return a.bas < b.bas ? -1 : 1; })[0] || VERI[0] : VERI[0];
    var ROTA = window.FIT_ROTA || [], ETL = window.FIT_ETKINLIK || [];
    if (!x) { $('#ksBaslik').textContent = ETK ? 'Etkinlik bulunamadı' : 'Rota bulunamadı'; $('#ksKirinti').textContent = 'Bulunamadı'; kok.innerHTML = '<section class="evd-sec"><div class="wrap"><div class="lib-empty show"><div class="ico">' + ik('circle-question') + '</div><h3>Bu bağlantıda bir ' + AD + ' yok</h3><p>Bağlantı eski ya da hatalı olabilir.</p><a class="btn btn-primary" href="' + LISTE + '">' + (ETK ? 'Tüm Takvim' : 'Tüm Rotalar') + '</a></div></div></section>'; return; }
    d.title = x.ad + ' · Dada Fit'; $('#ksBaslik').textContent = x.ad;
    var ust0 = $('.ks-detay-top'), gu = gorselUrl(x); if (ust0 && gu) { ust0.style.setProperty('--ks-gorsel', gu); ust0.classList.add('gorselli'); }
    var kaynak = x.demo ? '' : '<p class="evd-kaynak">' + ik('circle-info') + ' Bilgi kaynağı: ' + x.kaynak.map(esc).join(' · ') + ' — 11.12.2026 taraması. Güncel bilgi için ' + (ETK ? 'organizatörün' : 'yerel yönetimin') + ' resmî duyurusunu kontrol et.</p>';
    var p = function (a) { return (a || []).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join(''); };

    if (ETK) {
      var g = gecmisMi(x), tur = ETIKET['tur:' + x.tur], kat = (KAT[x.kategori] || [])[1];
      $('#ksKirinti').textContent = x.ad;
      $('#ksRozet').innerHTML = '<span class="disc-badge">' + ik('tag') + ' ' + esc(tur) + '</span>' + (g ? '<span class="disc-badge zorluk">' + ik('flag-checkered') + ' Bu etkinlik sona erdi</span>' : '');
      $('#ksMeta').innerHTML = '<span class="evd-chip">' + ik('calendar-days') + ' ' + esc(tarihMetni(x)) + '</span><span class="evd-chip">' + ik('location-dot') + ' ' + esc(x.sehir + ', ' + x.ulke) + '</span><span class="evd-chip">' + ik('calendar-days') + ' Spor &amp; Hareket Takvimi</span>';
      var kat1 = oku('dm_fit_katil', []).indexOf(x.slug) > -1, ks = kayitli(x.slug), hat = oku('dm_fit_hatirlat', {})[x.slug] || { s: [], ozel: '' };
      var gate = function (b) { return ' data-lg-gate data-lg-title="' + b + ' için giriş yap" data-lg-desc="Bu işlem üyelik gerektirir."'; };
      var rota = ROTA.filter(function (r) { return r.slug === x.rotaSlug; })[0], sehirRota = ROTA.filter(function (r) { return slug(r.sehir) === slug(x.sehir); });
      var diger = VERI.filter(function (v) { return v !== x && !gecmisMi(v); }).sort(function (a, b) { var ka = (a.kategori === x.kategori ? 0 : 1) - (b.kategori === x.kategori ? 0 : 1); if (ka) return ka; if (!a.bas || !b.bas) return (a.bas ? 0 : 1) - (b.bas ? 0 : 1); return a.bas < b.bas ? -1 : 1; }).slice(0, 3);
      kok.innerHTML = '<section class="evd-sec" id="evdBody"><div class="wrap">' +
        '<div class="evd-acts" role="toolbar" aria-label="Etkinlik aksiyonları">' +
        (g ? '' : '<button class="btn btn-primary" type="button" id="ksKatil" aria-pressed="' + kat1 + '"' + gate('Katılım') + '>' + ik('circle-check') + ' <span>' + (kat1 ? 'Katılıyorum' : 'Katılacağım') + '</span></button>') +
        (x.bas && !g ? '<div class="evd-hatirlat"><button class="btn btn-ghost" type="button" id="ksTakvimBtn" aria-haspopup="true" aria-expanded="false">' + ik('calendar-plus') + ' Takvime Ekle</button><div class="evd-hatirlat-kutu" id="ksTakvimKutu" hidden><a class="btn btn-ghost" href="#" id="ksIcs">' + ik('file-arrow-down') + ' .ics dosyası indir</a><a class="btn btn-ghost" href="' + gcal(x) + '" target="_blank" rel="noopener">' + ik('google', 'brands') + ' Google Takvim</a></div></div>' +
          '<div class="evd-hatirlat"><button class="btn btn-ghost" type="button" id="ksHatBtn" aria-haspopup="true" aria-expanded="false"' + gate('Hatırlatma') + '>' + ik('bell', 'regular') + ' <span>Hatırlatma' + (hat.s.length || hat.ozel ? ' · ' + (hat.s.length + (hat.ozel ? 1 : 0)) : '') + '</span></button><div class="evd-hatirlat-kutu" id="ksHatKutu" hidden>' + [['1h', '1 hafta önce'], ['3g', '3 gün önce'], ['1g', '1 gün önce'], ['3s', '3 saat önce']].map(function (o) { return '<label><input type="checkbox" value="' + o[0] + '"' + (hat.s.indexOf(o[0]) > -1 ? ' checked' : '') + '> ' + o[1] + '</label>'; }).join('') + '<label><input type="checkbox" id="ksOzelSec"' + (hat.ozel ? ' checked' : '') + '> Özel zaman belirle</label><input type="datetime-local" id="ksOzel" aria-label="Özel hatırlatma zamanı" value="' + esc(hat.ozel) + '"' + (hat.ozel ? '' : ' hidden') + '><button class="btn btn-primary" type="button" id="ksHatKaydet">Hatırlatmaları Kaydet</button></div></div>'
          : (!g ? '<span class="ks-durum">' + ik('hourglass-half') + ' Tarih duyurulunca takvime eklenebilir</span>' : '')) +
        '<button class="btn btn-ghost' + (ks ? ' saved' : '') + '" type="button" data-kaydet="' + x.slug + '" aria-pressed="' + ks + '"' + gate('Kaydetmek') + '>' + ik('bookmark', 'regular') + ' <span data-m>' + (ks ? 'Kaydedildi' : 'Kaydet') + '</span></button>' +
        '<button class="btn btn-ghost" type="button" id="ksPaylas">' + ik('share-nodes') + ' Paylaş</button></div>' +
        '<div class="evd-layout"><div class="evd-main"><div class="evd-about"><span class="eyebrow">' + ik('calendar-days') + ' ' + esc(kat) + '</span><h2>Etkinlik hakkında</h2><p><strong>' + esc(x.ozet) + '</strong></p>' + p(x.hakkinda) + kaynak + '</div>' +
        '<div class="evd-program"><h3>' + ik('calendar-check', 'regular') + ' Program &amp; Katılım</h3><p>' + (g ? 'Bu etkinlik tamamlandı. Yeni edisyon duyurulduğunda takvimde yer alır.' : 'Detaylı program, saat ve katılım koşulları organizatör tarafından duyurulduğunda burada yer alacak. Güncel bilgi için organizatörün resmî duyurularını takip edebilirsin.') + '</p><div class="evd-status">' + ik(g ? 'flag-checkered' : x.bas ? 'circle-check' : 'hourglass-half') + ' ' + esc(x.durumNot) + '</div></div>' +
        '<div class="evd-program"><h3>' + ik('user-group') + ' Kimler Katılabilir?</h3><div class="evd-tag-row">' + x.profil.map(function (pr) { return '<span class="chip">' + esc(ETIKET['profil:' + pr]) + '</span>'; }).join('') + '</div></div></div>' +
        '<aside class="evd-side"><div class="evd-card"><h4>Bir bakışta</h4>' + satir('tag', 'Tür', esc(tur)) + satir('calendar', 'Tarih', esc(tarihMetni(x)), 'regular') + satir('location-dot', 'Yer', esc(x.sehir + ', ' + x.ulke)) + satir('building-user', 'Organizatör', x.organizator ? esc(x.organizator) : 'Doğrulanmadı') + satir('ruler-horizontal', 'Mesafe', x.mesafe ? esc(x.mesafe) : '') + satir('coins', 'Ücret', esc(ucretUzun(x))) + satir('users', 'Kontenjan', x.kontenjan ? esc(x.kontenjan) : '') +
        (x.kayitUrl && !g ? '<a class="btn btn-primary" href="' + esc(x.kayitUrl) + '" target="_blank" rel="noopener">' + ik('ticket') + ' Bilet / Rezervasyon</a>' : '<span class="ks-durum" style="margin-top:14px">' + ik('circle-info') + ' ' + (g ? 'Kayıt kapandı' : 'Kayıt için düzenleyicinin duyurusunu takip et') + '</span>') + '</div></aside></div></div></section>' +
        '<section class="evd-bridge-sec"><div class="wrap"><div class="evd-bridge"><div><h3>Etkinliğe en iyi formunla hazırlan</h3><p>' + (rota ? 'Bu etkinliğin parkurunu incele; hazırlık için Dada Fit programlarına ve egzersizlerine göz at.' : sehirRota.length ? esc(x.sehir) + ' çevresindeki rotalarda antrenman yap; hazırlık için Dada Fit programlarına göz at.' : 'Hazırlık için Dada Fit programlarına ve rotalarına göz at.') + '</p></div><div class="evd-bridge-acts"><a class="btn btn-light" href="' + (rota ? 'rota-detay-v1.html?slug=' + rota.slug : sehirRota.length ? 'rotalar-v1.html?sehir=' + slug(x.sehir) : 'rotalar-v1.html') + '">' + ik('route') + ' ' + (rota ? 'Parkuru İncele' : sehirRota.length ? esc(x.sehir) + ' Rotaları' : 'Rotaları Keşfet') + '</a><a class="btn btn-glass" href="program-liste-v1.html">' + ik('clipboard-list') + ' Programlar</a></div></div></div></section>' +
        (diger.length ? '<section class="evd-others"><div class="wrap"><div class="sec-head"><div><h2>Takvimdeki diğer etkinlikler</h2></div><div class="sec-tools"><a class="see-all" href="' + LISTE + '">Tüm Takvim ' + ik('arrow-right') + '</a></div></div><div class="disc-grid">' + diger.map(kart).join('') + '</div></div></section>' : '');
      var kb = $('#ksKatil'); if (kb) kb.addEventListener('click', function () { if (!uye()) return; var v = ikili('dm_fit_katil', x.slug); kb.setAttribute('aria-pressed', v); kb.querySelector('span').textContent = v ? 'Katılıyorum' : 'Katılacağım'; bildir(v ? 'Katılım listene eklendi' : 'Katılım kaldırıldı'); });
      var kutular = [['ksTakvimBtn', 'ksTakvimKutu'], ['ksHatBtn', 'ksHatKutu']];
      function kapatHepsi(h) { kutular.forEach(function (k) { var b = $('#' + k[0]), q = $('#' + k[1]); if (b && q && k[1] !== h) { q.hidden = true; b.setAttribute('aria-expanded', 'false'); } }); }
      kutular.forEach(function (k) { var b = $('#' + k[0]), q = $('#' + k[1]); if (!b) return; b.addEventListener('click', function () { if (b.hasAttribute('data-lg-gate') && !uye()) return; kapatHepsi(k[1]); q.hidden = !q.hidden; b.setAttribute('aria-expanded', !q.hidden); }); });
      d.addEventListener('click', function (e) { if (!e.target.closest('.evd-hatirlat') && !e.target.closest('.evd-actbar') && !e.target.closest('.evd-hatirlat-kutu')) kapatHepsi(); });
      d.addEventListener('keydown', function (e) { if (e.key === 'Escape') kapatHepsi(); });
      var ib = $('#ksIcs'); if (ib) ib.addEventListener('click', function (e) { e.preventDefault(); var a = d.createElement('a'); a.href = URL.createObjectURL(new Blob([ics(x)], { type: 'text/calendar;charset=utf-8' })); a.download = x.slug + '.ics'; d.body.appendChild(a); a.click(); a.remove(); bildir('.ics dosyası indirildi'); kapatHepsi(); });
      var os = $('#ksOzelSec'); if (os) os.addEventListener('change', function () { $('#ksOzel').hidden = !os.checked; if (os.checked) $('#ksOzel').focus(); });
      var hk = $('#ksHatKaydet'); if (hk) hk.addEventListener('click', function () { var tum = oku('dm_fit_hatirlat', {}), s = $$('#ksHatKutu input[type=checkbox][value]:checked').map(function (i) { return i.value; }), oz = os.checked ? $('#ksOzel').value : ''; if (os.checked && !oz) { bildir('Özel zaman için tarih ve saat seç'); $('#ksOzel').focus(); return; } tum[x.slug] = { s: s, ozel: oz }; yaz('dm_fit_hatirlat', tum); var n = s.length + (oz ? 1 : 0); $('#ksHatBtn span').textContent = 'Hatırlatma' + (n ? ' · ' + n : ''); kapatHepsi(); bildir(n ? n + ' hatırlatma kaydedildi' : 'Hatırlatmalar kaldırıldı'); });
    } else {
      var grup = KAT[x.grup] || [], br = bransAd(x), zr = ETIKET['zorluk:' + x.zorluk], ks2 = kayitli(x.slug), tam = oku('dm_fit_rota_tamam', []).indexOf(x.slug) > -1, yokT = 'Doğrulanmadı';
      $('#ksKirinti').innerHTML = '<a href="' + LISTE + '?kategori=' + x.grup + '">' + esc(grup[1] || br) + '</a> ' + ik('chevron-right') + ' <b>' + esc(x.ad) + '</b>';
      $('#ksRozet').innerHTML = '<span class="disc-badge">' + ik(gorsel(x)) + ' ' + esc(br) + '</span><span class="disc-badge zorluk">' + esc(zr) + '</span>';
      $('#ksMeta').innerHTML = '<span class="evd-chip">' + ik('location-dot') + ' ' + esc(x.sehir + ', ' + x.ulke) + '</span><span class="evd-chip">' + ik('route') + ' ' + kmMetni(x) + '</span>';
      var sah = $('#ksSahne'); if (sah) { sah.innerHTML = '<div class="rt-sahne-olcu"><span><small>Mesafe</small><b id="ksOlcuKm">0</b></span><span><small>İrtifa +</small><b id="ksOlcuIr"' + (x.irtifa == null ? ' class="yok">—' : '>0') + '</b></span><span><small>Zorluk</small><b class="rt-zor rt-zor-' + x.zorluk + '">' + esc(ZKISA[x.zorluk]) + '</b></span></div>' + cizgi(x.slug, x.tip === 'dongu', 1100, 190) + '<p class="rt-sahne-not">' + ik('circle-info') + ' Çizgi şematiktir; gerçek güzergâhı göstermez.</p>';
        sayAnim($('#ksOlcuKm'), x.km, function (v) { return v === x.km ? kmMetni(x) : x.km >= 100 ? binlik(v) + ' km' : sayi(Math.round(v * 10) / 10) + ' km'; }); if (x.irtifa != null) sayAnim($('#ksOlcuIr'), x.irtifa, function (v) { return binlik(v) + ' m'; }); }
      var gate2 = function (b) { return ' data-lg-gate data-lg-title="' + b + ' için giriş yap" data-lg-desc="Bu işlem üyelik gerektirir."'; };
      var osm = 'https://www.openstreetmap.org/?mlat=' + x.bas[0] + '&mlon=' + x.bas[1] + '#map=13/' + x.bas[0] + '/' + x.bas[1];
      var etk = ETL.filter(function (e) { return e.slug === x.etkinlikSlug; })[0], sehirEtk = ETL.filter(function (e) { return slug(e.sehir) === slug(x.sehir) && !(e.bas && gun(e.bit || e.bas) < bugun()); });
      var yakin = VERI.filter(function (v) { return v !== x; }).map(function (v) { var dx = v.bas[0] - x.bas[0], dy = (v.bas[1] - x.bas[1]) * Math.cos(x.bas[0] * Math.PI / 180); return [Math.sqrt(dx * dx + dy * dy), v]; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, 3).map(function (v) { return v[1]; });
      var gpx = x.gpx ? '<a class="btn btn-ghost" href="' + esc(x.gpxUrl) + '" download>' + ik('file-arrow-down') + ' GPX İndir</a>' : '';
      kok.innerHTML = '<section class="evd-sec" id="evdBody"><div class="wrap">' +
        '<div class="evd-acts" role="toolbar" aria-label="Rota aksiyonları"><button class="btn btn-primary' + (ks2 ? ' saved' : '') + '" type="button" data-kaydet="' + x.slug + '" aria-pressed="' + ks2 + '"' + gate2('Rotayı kaydetmek') + '>' + ik('bookmark', 'regular') + ' <span data-m>' + (ks2 ? 'Kaydedildi' : 'Rotayı Kaydet') + '</span></button><button class="btn btn-ghost" type="button" id="ksTamam" aria-pressed="' + tam + '"' + gate2('Tamamladım demek') + '>' + ik('flag-checkered') + ' <span>' + (tam ? 'Tamamlandı' : 'Tamamladım') + '</span></button>' + gpx + '<button class="btn btn-ghost" type="button" id="ksPaylas">' + ik('share-nodes') + ' Paylaş</button>' + (x.gpx ? '' : '<span class="ks-durum">' + ik('circle-info') + ' GPX dosyası yakında</span>') + '</div>' +
        '<div class="evd-layout"><div class="evd-main">' +
        '<div class="evd-about"><span class="eyebrow">' + ik('map-location-dot') + ' Harita &amp; İrtifa Profili</span><div class="rt-harita" id="ksRotaMap" role="img" aria-label="' + esc(x.ad) + ' başlangıç' + (x.bit ? ' ve bitiş noktaları' : ' noktası') + '"></div>' +
        '<span class="ks-durum" style="margin-top:10px">' + ik('circle-info') + ' Haritada ' + (x.bit ? 'başlangıç ve bitiş noktaları yaklaşık olarak' : 'başlangıç noktası yaklaşık olarak') + ' gösterilir · Rota çizimi GPX verisi eklenince gelecek</span>' +
        '<div class="rt-irtifa"><h4>' + ik('chart-area') + ' İrtifa</h4>' + (x.irtifa == null ? '<span class="ks-durum">' + ik('hourglass-half') + ' İrtifa profili yakında eklenecek</span>' : '<div class="rt-irtifa-cubuk"><b>+' + binlik(x.irtifa) + ' m</b><span>toplam irtifa kazanımı · ' + kmMetni(x) + (x.irtifa && x.km && x.tip === 'tek-yon' ? ' · ortalama %' + sayi(Math.round(x.irtifa / x.km) / 10) + ' eğim' : '') + '</span></div><span class="ks-durum" style="margin-top:12px">' + ik('circle-info') + ' Nokta nokta profil grafiği GPX verisi eklenince gelecek</span>') + '</div></div>' +
        '<div class="evd-about"><h2>Parkur Hakkında</h2><p><strong>' + esc(x.ozet) + '</strong></p>' + p(x.hakkinda) + (zeminAd(x) ? '<p><b>Zemin:</b> ' + esc(zeminAd(x)) + '</p>' : '') + (x.guvenlik ? '<div class="evd-allergen-note">' + ik('triangle-exclamation') + '<span><b>Güvenlik ve ekipman:</b> ' + esc(x.guvenlik) + '</span></div>' : '') + kaynak + '</div>' +
        '<div class="evd-program"><h3>' + ik('sun', 'regular') + ' En İyi Zaman &amp; Koşullar</h3>' + (x.zaman ? '<p>' + esc(x.zaman) + '</p>' : '<p>Bu rota için mevsim ve saat önerisi yakında eklenecek.</p><div class="evd-status">' + ik('hourglass-half') + ' Koşul bilgisi hazırlanıyor</div>') + '</div></div>' +
        '<aside class="evd-side"><div class="evd-card"><h4>Bir bakışta</h4>' + satir(gorsel(x), 'Branş', esc(br)) + satir('route', 'Mesafe', kmMetni(x)) + satir('arrow-trend-up', 'İrtifa Kazanımı', x.irtifa == null ? yokT : '+' + binlik(x.irtifa) + ' m') + satir('clock', 'Tahmini Süre', x.sure ? esc(x.sure) : yokT, 'regular') + satir('gauge-high', 'Zorluk', esc(zr)) + satir('arrows-rotate', 'Rota Tipi', tipAd(x) ? esc(tipAd(x)) : yokT) + satir('layer-group', 'Zemin', zeminAd(x) ? esc(zeminAd(x)) : yokT) + satir('location-dot', 'Konum', esc(x.sehir + ', ' + x.ulke)) +
        '<a class="btn btn-primary" href="' + osm + '" target="_blank" rel="noopener">' + ik('map-location-dot') + ' Haritada Aç</a>' + gpx + '</div></aside></div></div></section>' +
        '<section class="evd-bridge-sec"><div class="wrap"><div class="evd-bridge"><div><h3>' + (etk ? 'Bu parkurda koşulan etkinlik' : esc(x.sehir) + ' çevresindeki etkinlikler') + '</h3><p>' + (etk ? esc(etk.ad) + ' · ' + esc(tarihMetni(etk)) : sehirEtk.length ? 'Takvimde bu şehir için ' + sehirEtk.length + ' yaklaşan etkinlik var.' : 'Takvimde bu şehir için yaklaşan etkinlik yok; tüm takvime göz at.') + '</p></div><div class="evd-bridge-acts"><a class="btn btn-light" href="' + (etk ? 'etkinlik-detay-v1.html?slug=' + etk.slug : sehirEtk.length ? 'etkinlikler-v1.html?sehir=' + slug(x.sehir) : 'etkinlikler-v1.html') + '">' + ik('calendar-days') + ' ' + (etk ? 'Etkinliği İncele' : sehirEtk.length ? 'Şehirdeki Etkinlikler' : 'Etkinlik Takvimi') + '</a><a class="btn btn-glass" href="program-liste-v1.html">' + ik('clipboard-list') + ' Programlar</a></div></div></div></section>' +
        '<section class="evd-others"><div class="wrap"><div class="sec-head"><div><h2>Yakındaki diğer rotalar</h2></div><div class="sec-tools"><a class="see-all" href="' + LISTE + '">Tüm Rotalar ' + ik('arrow-right') + '</a></div></div><div class="disc-grid">' + yakin.map(kart).join('') + '</div></div></section>';
      var tb = $('#ksTamam'); tb.addEventListener('click', function () { if (!uye()) return; var v = ikili('dm_fit_rota_tamam', x.slug); tb.setAttribute('aria-pressed', v); tb.querySelector('span').textContent = v ? 'Tamamlandı' : 'Tamamladım'; bildir(v ? 'Rota tamamlananlara eklendi' : 'Tamamlandı işareti kaldırıldı'); });
      if (window.L) { var mp = L.map('ksRotaMap', { scrollWheelZoom: false }).setView(x.bas, 12); L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', { maxZoom: 19, subdomains: 'abcd', attribution: '&copy; OpenStreetMap katkıcıları &copy; CARTO' }).addTo(mp); L.marker(x.bas, { icon: igne('play'), title: 'Başlangıç' }).addTo(mp).bindPopup('<b>Başlangıç</b><br>' + esc(x.ad)); if (x.bit) { L.marker(x.bit, { icon: igne('flag-checkered'), title: 'Bitiş' }).addTo(mp).bindPopup('<b>Bitiş</b><br>' + esc(x.ad)); mp.fitBounds([x.bas, x.bit], { padding: [50, 50] }); } }
    }
    var pb = $('#ksPaylas'); if (pb) pb.addEventListener('click', function () { paylas(x.ad); });
    hapKur(x);
  }

  function hapKur(x) {
    var ust = $('.evd-acts'); if (!ust) return;
    var kalem = ETK ? [['#ksKatil', 'circle-check', 'regular'], ['#ksTakvimBtn', 'calendar-plus'], ['#ksHatBtn', 'bell'], ['.evd-acts [data-kaydet]', 'heart', 'regular'], ['#ksPaylas', 'share-nodes']] : [['.evd-acts [data-kaydet]', 'bookmark', 'regular'], ['#ksTamam', 'flag-checkered'], ['#ksPaylas', 'share-nodes']];
    var bar = d.createElement('div'); bar.className = 'evd-actbar'; bar.id = 'evdActbar'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', (ETK ? 'Etkinlik' : 'Rota') + ' aksiyonları');
    var h = '<div class="evd-actbar__name"><span class="evd-actbar__thumb ks-hap-ik">' + ik(gorsel(x)) + '</span><b>' + esc(x.ad) + '</b></div>';
    kalem.forEach(function (k, i) { var o = $(k[0]); if (!o) return; h += '<button type="button" class="evd-actbar__act" data-hap="' + i + '">' + ik(k[1], k[2]) + ' <span></span></button>'; });
    bar.innerHTML = h; d.body.appendChild(bar);
    function esle() { $$('[data-hap]', bar).forEach(function (b) { var o = $(kalem[+b.getAttribute('data-hap')][0]); if (!o) return; var m = o.querySelector('span'); b.querySelector('span').textContent = (m ? m.textContent : o.textContent).trim().replace(/ · \d+$/, ''); b.classList.toggle('saved', o.getAttribute('aria-pressed') === 'true'); }); }
    function yuzer(v) { $$('.evd-hatirlat-kutu').forEach(function (q) { if (v && !q._ev) { q._ev = q.parentNode; d.body.appendChild(q); } else if (!v && q._ev) { q._ev.appendChild(q); q._ev = null; } q.classList.toggle('yuzer', v); q.style.bottom = v ? Math.round(bar.offsetHeight + (parseFloat(getComputedStyle(bar).bottom) || 22) + 10) + 'px' : ''; q.style.maxHeight = v ? 'calc(100vh - ' + Math.round(window.innerHeight - bar.getBoundingClientRect().top + 30) + 'px)' : ''; q.style.overflowY = v ? 'auto' : ''; }); }
    bar.addEventListener('click', function (e) { var b = e.target.closest('[data-hap]'); if (!b) return; e.stopPropagation(); var o = $(kalem[+b.getAttribute('data-hap')][0]); haptan = true; yuzer(true); o.click(); haptan = false; setTimeout(esle, 30); });
    var haptan = false; ust.addEventListener('click', function () { if (!haptan) yuzer(false); setTimeout(esle, 30); }, true);
    function olc() { var r = ust.getBoundingClientRect(); var v = r.bottom < 70; bar.classList.toggle('show', v); if (!v) yuzer(false); d.body.style.setProperty('--hap-pay', Math.round(bar.offsetHeight + (parseFloat(getComputedStyle(bar).bottom) || 22) + 12) + 'px'); }
    window.addEventListener('scroll', olc, { passive: true }); window.addEventListener('resize', olc); esle(); olc();
    d.addEventListener('click', function () { setTimeout(esle, 30); });
  }
  /* ================= ANA SAYFA VİTRİNİ ================= */
  function vitrin() {
    var kok = $('#rotaVitrin'); if (!kok) return;
    var seh = {}, br = {}; VERI.forEach(function (x) { seh[x.sehir] = 1; br[x.brans] = (br[x.brans] || 0) + 1; });
    var akt = T.gruplar.filter(function (g) { return g.p === 'brans'; })[0].s.filter(function (s) { return br[s[0]]; });
    $('#rvAkt').innerHTML = akt.map(function (s) { return '<a href="rotalar-v1.html?brans=' + s[0] + '"><span>' + ik(BRANS_IK[s[0]]) + '</span><b>' + s[1] + '</b></a>'; }).join('');
    var olcu = [[VERI.length, 'rota'], [Object.keys(seh).length, 'şehir'], [akt.length, 'aktivite']];
    $('#rvOlcu').innerHTML = olcu.map(function (o, i) { return '<span><b data-i="' + i + '">0</b><small>' + o[1] + '</small></span>'; }).join('');
    /* şehir kartı: her şehirden bir öne çıkan rota; başlangıç–bitiş adları kaynaktan */
    var L = VERI.filter(function (x) { return x.vitrin; }), sira = 0, zaman = null, dur = false;
    $('#rvSehir').innerHTML = L.map(function (x, i) { return '<button type="button" data-i="' + i + '" aria-pressed="false">' + esc(x.sehir) + '</button>'; }).join('');
    function goster(i, odak) {
      sira = (i + L.length) % L.length; var x = L[sira], dongu = x.tip === 'dongu';
      $$('#rvSehir button').forEach(function (b, n) { b.classList.toggle('on', n === sira); b.setAttribute('aria-pressed', n === sira); });
      $('#rvKart').innerHTML = '<div class="rv-kart-ust"><span class="rv-kart-ik">' + ik('route') + '</span><span class="rv-kart-ad"><b>' + esc(x.sehir) + ' Rotaları</b><span>' + esc(x.ad) + '</span></span><span class="rv-kart-rozet">' + ik('circle-info') + ' Önerilen rota</span></div>' +
        '<div class="rv-kart-cizgi"><span class="rv-kart-filigran" aria-hidden="true">' + esc(x.sehir) + '</span>' + cizgi(x.slug, dongu, 620, 230, CIZIM[x.slug] ? { d: CIZIM[x.slug].d, bas: CIZIM[x.slug].bas, bit: CIZIM[x.slug].bit, arka: SIL(x.sehir) } : null) + '</div><p class="rv-kart-not">' + ik('circle-info') + ' Silüet ve güzergâh çizimi yaklaşıktır.</p>' +
        '<div class="rv-kart-uc"><span><small>Başlangıç</small><b>' + esc(x.uc[0]) + '</b></span><i aria-hidden="true"></i><span><small>' + (dongu ? 'Döngü' : 'Bitiş') + '</small><b>' + esc(dongu ? kmMetni(x) : x.uc[1]) + '</b></span></div>' +
        '<div class="rv-kart-olcu"><span>' + ik(gorsel(x)) + ' ' + esc(bransAd(x)) + '</span><span>' + ik('route') + ' ' + kmMetni(x) + '</span><span class="rt-zor rt-zor-' + x.zorluk + '">' + esc(ZKISA[x.zorluk]) + '</span></div>' +
        '<a class="rv-kart-git" href="' + DETAY + '?slug=' + x.slug + '">' + ik('map-location-dot') + ' Rotayı aç</a>';
      if (odak) { var g = $('#rvKart .rv-kart-git'); }
    }
    function kurZaman() { clearInterval(zaman); if (HAREKETSIZ || L.length < 2) return; zaman = setInterval(function () { if (!dur && !d.hidden) goster(sira + 1); }, 6500); }
    $('#rvSehir').addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (!b) return; goster(+b.getAttribute('data-i'), true); kurZaman(); });
    ['mouseenter', 'focusin'].forEach(function (o) { kok.addEventListener(o, function () { dur = true; }); }); ['mouseleave', 'focusout'].forEach(function (o) { kok.addEventListener(o, function () { dur = false; }); });
    function baslat() { goster(0); kurZaman(); $$('#rvOlcu b').forEach(function (b) { sayAnim(b, olcu[+b.getAttribute('data-i')][0], function (v) { return String(Math.round(v)); }); }); }
    if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (g) { if (g[0].isIntersecting) { io.disconnect(); baslat(); } }, { threshold: .2 }); io.observe(kok); } else baslat();
  }
  function kur() { if (C.sayfa === 'vitrin') vitrin(); else if (C.sayfa === 'liste') liste(); else detay(); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', kur); else kur();
})();
