/* =====================================================================
   FIT_HIKAYE — "Hikâyede paylaş" (Instagram hikâyesi, tek dokunuş)
   ---------------------------------------------------------------------
   Ne yapar
     [data-hikaye] taşıyan düğmeye dokununca 1080×1920 hikâye görseli
     canvas ile üretilir ve:
       1. Web Share API Level 2 (navigator.canShare({files})) varsa
          görsel DOSYA olarak paylaşım sayfasına verilir. Mobilde
          Instagram → "Hikâye" hedefi buradan seçilir. Tek dokunuş.
       2. Yoksa (masaüstü) önizlemeli küçük modal: "Görseli indir" +
          "Telefonda aç" yönergesi. Hata fırlatmaz.

   Neden önceden üretiyor
     iOS Safari navigator.share'i yalnız kullanıcı hareketinin içinde
     kabul eder; canvas.toBlob asenkron olduğundan tıklamada üretip
     sonra paylaşmak "NotAllowedError" verebilir. Görsel sayfa açılınca
     boşta üretilir; tıklamada hazır dosya EŞZAMANLI paylaşılır.

   Instagram şeması
     `instagram-stories://share` Facebook App ID ister (source_application).
     Prototipte App ID UYDURULMAZ; bu dosya şemayı kullanmaz. Gerçek
     mobil uygulamada bağlanma notu raporda.

   Gizlilik
     Rota varsa VARSAYILAN: başlangıç ve bitişin ilk/son ~%12'si
     (yaklaşık 250 m) çizilmez, işaret konmaz. "Rotayı göster" açılırsa
     tam rota ve başlangıç/bitiş işareti çizilir.

   Kullanım
     <button class="btn btn-fit hk-dugme" type="button"
             data-hikaye='{"tur":"yuruyus","ana":"2,1","birim":"km", ...}'>
     Aynı kapta [data-hikaye-rota] onay kutusu varsa rota seçimi ondan okunur.
     Alanlar: tur (yuruyus|antrenman) · baslik · ana · birim · etiket ·
     metrikler [[deger,etiket],…] · bolumler [[isin|yuru|kos,süre],…] ·
     rota ("ornek") · hareket (sayı) · hareketToplam · seri · tarih (ISO) ·
     dosya (dosya adı kökü)
   ===================================================================== */
(function (kok) {
  'use strict';
  var d = kok.document;
  var W = 1080, H = 1920, X0 = 96, X1 = W - 96;

  /* ── Marka varlıkları (kanon/varlik/dadafit-kelime.svg · dadafit-isaret.svg)
     Dosyayı <img> ile çizmek file:// altında canvas'ı "kirletir" (toBlob
     SecurityError). Yollar buraya kopyalandı; kaynak değişirse güncelle. */
  var KELIME_VB = [948.855, 2308.020, 1129.594, 288.296];
  var KELIME = [
    "M 1695.21 2455.36 C 1717.14 2455.36 1731.76 2472.28 1731.76 2492.67 C 1731.76 2512.68 1717.14 2529.60 1695.21 2529.60 C 1673.29 2529.60 1658.66 2512.68 1658.66 2492.67 C 1658.66 2472.28 1673.29 2455.36 1695.21 2455.36 M 1683.67 2594.62 C 1705.98 2594.62 1723.30 2587.31 1735.61 2574.62 L 1735.61 2588.85 L 1801.01 2588.85 L 1801.01 2492.29 C 1801.01 2433.43 1756.76 2390.34 1695.21 2390.34 C 1635.20 2390.34 1589.42 2436.51 1589.42 2492.29 C 1589.42 2548.46 1627.50 2594.62 1683.67 2594.62 ",
    "M 1481.69 2455.75 C 1503.62 2455.75 1518.24 2472.67 1518.24 2492.67 C 1518.24 2513.07 1503.62 2529.60 1481.69 2529.60 C 1459.76 2529.60 1445.14 2513.07 1445.14 2492.67 C 1445.14 2472.67 1459.76 2455.75 1481.69 2455.75 M 1481.69 2594.62 C 1543.24 2594.62 1587.49 2551.92 1587.49 2493.06 L 1587.49 2308.01 L 1518.24 2308.01 L 1518.24 2401.50 C 1506.31 2394.96 1492.08 2390.73 1477.84 2390.73 C 1416.67 2390.73 1375.90 2431.51 1375.90 2493.06 C 1375.90 2548.84 1421.68 2594.62 1481.69 2594.62 ",
    "M 1268.16 2455.36 C 1290.10 2455.36 1304.72 2472.28 1304.72 2492.67 C 1304.72 2512.68 1290.10 2529.60 1268.16 2529.60 C 1246.24 2529.60 1231.62 2512.68 1231.62 2492.67 C 1231.62 2472.28 1246.24 2455.36 1268.16 2455.36 M 1256.62 2594.62 C 1278.94 2594.62 1296.25 2587.31 1308.56 2574.62 L 1308.56 2588.85 L 1373.96 2588.85 L 1373.96 2492.29 C 1373.96 2433.43 1329.72 2390.34 1268.16 2390.34 C 1208.16 2390.34 1162.37 2436.51 1162.37 2492.29 C 1162.37 2548.46 1200.46 2594.62 1256.62 2594.62 ",
    "M 1054.64 2455.75 C 1076.57 2455.75 1091.19 2472.67 1091.19 2492.67 C 1091.19 2513.07 1076.57 2529.60 1054.64 2529.60 C 1032.72 2529.60 1018.10 2513.07 1018.10 2492.67 C 1018.10 2472.67 1032.72 2455.75 1054.64 2455.75 M 1054.64 2594.62 C 1116.20 2594.62 1160.44 2551.92 1160.44 2493.06 L 1160.44 2308.01 L 1091.19 2308.01 L 1091.19 2401.50 C 1079.26 2394.96 1065.03 2390.73 1050.80 2390.73 C 989.63 2390.73 948.85 2431.51 948.85 2493.06 C 948.85 2548.84 994.63 2594.62 1054.64 2594.62 ",
    "M 1931.20 2389.45 C 1900.49 2386.91 1885.61 2399.58 1885.61 2429.96 L 1885.61 2436.30 L 1931.20 2436.30 L 1931.20 2456.55 L 1885.61 2456.55 L 1885.61 2594.57 L 1864.72 2594.57 L 1864.72 2456.55 L 1837.82 2456.55 L 1837.82 2436.30 L 1864.72 2436.30 L 1864.72 2429.96 C 1864.72 2388.50 1888.46 2366.34 1931.20 2369.19 Z M 1931.20 2389.45 ",
    "M 1943.86 2436.30 L 1964.75 2436.30 L 1964.75 2594.57 L 1943.86 2594.57 Z M 1941.96 2409.07 C 1935.31 2402.42 1935.31 2391.03 1941.96 2384.38 C 1948.61 2377.73 1960.00 2377.73 1966.65 2384.38 C 1973.30 2391.03 1973.30 2402.42 1966.65 2409.07 C 1960.00 2415.72 1948.61 2415.72 1941.96 2409.07 ",
    "M 2078.44 2456.55 L 2032.86 2456.55 L 2032.86 2552.47 C 2032.86 2579.69 2048.06 2577.48 2078.44 2576.21 L 2078.44 2594.57 C 2034.13 2601.22 2011.97 2589.19 2011.97 2552.47 L 2011.97 2456.55 L 1978.73 2456.55 L 1978.73 2436.30 L 2011.97 2436.30 L 2011.97 2398.31 L 2032.86 2391.98 L 2032.86 2436.30 L 2078.44 2436.30 Z M 2078.44 2456.55 "
  ];
  var SIMSEK = 'M25 8 L13.6 26 H19.8 L18.2 36 L30.4 17.6 H23.8 Z';  /* 44×44 kutuda */

  var XB = '"GilroyXB","GilroyBd","Gilroy",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  var MD = '"Gilroy",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';

  /* ── Token çözümü: var(--x) → rgb(). color-mix() vb. tarayıcıya çözdürülür. */
  var renkOnbellek = {};
  function renk(ad, yedek) {
    if (renkOnbellek[ad]) return renkOnbellek[ad];
    var s = yedek;
    try {
      var p = d.createElement('i');
      p.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden;color:' + yedek;
      p.style.color = 'var(' + ad + ',' + yedek + ')';
      (d.body || d.documentElement).appendChild(p);
      var c = getComputedStyle(p).color; p.remove();
      var m = /^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)/.exec(c);
      if (m) c = 'rgb(' + [m[1], m[2], m[3]].map(function (v) { return Math.round(v * 255); }).join(',') + ')';
      if (/^rgba?\(/.test(c)) s = c;
    } catch (e) { /* yedek kalır */ }
    return (renkOnbellek[ad] = s);
  }
  function alfa(rgb, a) {
    var m = /rgba?\(([^)]+)\)/.exec(rgb); if (!m) return rgb;
    var p = m[1].split(',').slice(0, 3).join(',');
    return 'rgba(' + p + ',' + a + ')';
  }
  function palet() {
    return {
      aksan: renk('--marka', '#0093D0'),
      parlak: renk('--marka-parlak', '#4ab2de'),
      parlak3: renk('--marka-parlak-3', '#87cce9'),
      murekkep: renk('--marka-murekkep', '#00628A'),
      zemin: renk('--marka-koyu-zemin-yesil', '#0b2b3d'),
      zemin2: renk('--marka-koyu-zemin-2', '#1b1913')
    };
  }

  /* ── Yazı yüzü: canvas, yüklenmemiş yüzü sessizce yedekle çizer. */
  var fontSoz = null;
  function fontHazir() {
    if (fontSoz) return fontSoz;
    if (!d.fonts || !d.fonts.load) return (fontSoz = Promise.resolve());
    var yukle = Promise.all([
      d.fonts.load('800 100px GilroyXB'), d.fonts.load('500 100px Gilroy')
    ]).catch(function () {});
    var bekle = new Promise(function (r) { setTimeout(r, 1800); });
    return (fontSoz = Promise.race([yukle, bekle]));
  }

  /* ── Yardımcılar */
  function yuvarlak(c, x, y, w, h, r) {
    c.beginPath();
    if (c.roundRect) { c.roundRect(x, y, w, h, r); return; }
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function aralik(c, px) { if ('letterSpacing' in c) c.letterSpacing = px + 'px'; }
  function sigdir(c, metin, maxW, boyut, aile, agirlik) {
    var b = boyut;
    do { c.font = agirlik + ' ' + b + 'px ' + aile; b -= 4; } while (c.measureText(metin).width > maxW && b > 24);
  }
  function tarihMetni(iso) {
    var t = iso ? new Date(iso + (iso.length <= 10 ? 'T12:00:00' : '')) : new Date();
    if (isNaN(t)) t = new Date();
    try {
      return new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' }).format(t);
    } catch (e) { return t.toLocaleDateString(); }
  }

  function kelimeCiz(c, x, y, h, renkDeger) {
    var s = h / KELIME_VB[3];
    c.save(); c.translate(x, y); c.scale(s, s); c.translate(-KELIME_VB[0], -KELIME_VB[1]);
    c.fillStyle = renkDeger;
    KELIME.forEach(function (p) { c.fill(new Path2D(p)); });
    c.restore();
    return KELIME_VB[2] * s;
  }
  function isaretCiz(c, x, y, boy, zeminRenk, simsekRenk) {
    var s = boy / 44;
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = zeminRenk; yuvarlak(c, 2, 2, 40, 40, 11.5); c.fill();
    c.fillStyle = simsekRenk; c.fill(new Path2D(SIMSEK));
    c.restore();
  }

  /* ── Örnek rota: evden sokakla parka, parkta tur, aynı yoldan dönüş.
     Gerçek uygulamada GPS izi gelir; prototipte deterministik örnek. */
  function ornekRota() {
    var n = [], i, a;
    var sokak = [[0, 0], [0, -1.1], [0.9, -1.1], [0.9, -2.2], [1.6, -2.6]];
    sokak.forEach(function (p) { n.push(p); });
    var cx = 2.6, cy = -3.6;
    var a0 = Math.atan2(-2.6 - cy, 1.6 - cx);
    for (i = 0; i <= 64; i++) {
      a = a0 + (i / 64) * Math.PI * 2;
      var r = 1.25 + 0.18 * Math.sin(3 * a + 0.6) + 0.08 * Math.cos(7 * a);
      n.push([cx + Math.cos(a) * r * 1.15, cy + Math.sin(a) * r * 0.9]);
    }
    for (i = sokak.length - 1; i >= 0; i--) n.push([sokak[i][0] + 0.06, sokak[i][1]]);
    /* sokak köşelerini sıklaştır (kırpma düzgün olsun) */
    var yogun = [];
    for (i = 0; i < n.length - 1; i++) {
      var p = n[i], q = n[i + 1], k = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.05));
      for (var j = 0; j < k; j++) yogun.push([p[0] + (q[0] - p[0]) * j / k, p[1] + (q[1] - p[1]) * j / k]);
    }
    yogun.push(n[n.length - 1]);
    return yogun;
  }
  function kirp(noktalar, oran) {
    var L = [0], i;
    for (i = 1; i < noktalar.length; i++) L.push(L[i - 1] + Math.hypot(noktalar[i][0] - noktalar[i - 1][0], noktalar[i][1] - noktalar[i - 1][1]));
    var top = L[L.length - 1], bas = top * oran, son = top * (1 - oran);
    return noktalar.filter(function (p, k) { return L[k] >= bas && L[k] <= son; });
  }

  function rotaCiz(c, P, kutu, tam) {
    var nok = tam ? P.r : kirp(P.r, 0.12);
    /* ölçek: GÖRÜNEN parçaya sığdır (gizli uçlar kutu yerleşimini ele vermesin) */
    var minx = Infinity, miny = Infinity, maxx = -Infinity, maxy = -Infinity;
    nok.forEach(function (p) { minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]); });
    var ic = 48, ust = 84, bw = kutu.w - ic * 2, bh = kutu.h - ust - 36;
    var s = Math.min(bw / (maxx - minx || 1), bh / (maxy - miny || 1));
    var ox = kutu.x + ic + (bw - (maxx - minx) * s) / 2, oy = kutu.y + ust + (bh - (maxy - miny) * s) / 2;
    function px(p) { return [ox + (p[0] - minx) * s, oy + (p[1] - miny) * s]; }

    c.save();
    yuvarlak(c, kutu.x, kutu.y, kutu.w, kutu.h, 40); c.clip();
    /* harita hissi: soluk ızgara */
    c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = 2;
    for (var gx = kutu.x + 30; gx < kutu.x + kutu.w; gx += 72) { c.beginPath(); c.moveTo(gx, kutu.y); c.lineTo(gx, kutu.y + kutu.h); c.stroke(); }
    for (var gy = kutu.y + 30; gy < kutu.y + kutu.h; gy += 72) { c.beginPath(); c.moveTo(kutu.x, gy); c.lineTo(kutu.x + kutu.w, gy); c.stroke(); }

    c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); nok.forEach(function (p, k) { var q = px(p); if (k) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); });
    c.shadowColor = alfa(P.renk.aksan, 0.9); c.shadowBlur = 36;
    c.strokeStyle = P.renk.parlak; c.lineWidth = 16; c.stroke();
    c.shadowBlur = 0; c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke();

    if (tam) {
      var b = px(nok[0]);
      c.beginPath(); c.arc(b[0], b[1], 22, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill();
      c.beginPath(); c.arc(b[0], b[1], 11, 0, Math.PI * 2); c.fillStyle = P.renk.aksan; c.fill();
    }
    c.restore();

    c.font = '500 30px ' + MD; c.fillStyle = 'rgba(255,255,255,.62)'; c.textBaseline = 'alphabetic';
    c.fillText(tam ? 'Başlangıç ve bitiş işaretli' : 'Başlangıç ve bitiş gizli', kutu.x + 40, kutu.y + 56);
  }

  function bolumCiz(c, P, bolumler, y, h) {
    var top = bolumler.reduce(function (t, b) { return t + (+b[1] || 0); }, 0) || 1;
    var x = X0, w = X1 - X0, ara = 8;
    var renkler = { isin: 'rgba(255,255,255,.34)', soguma: 'rgba(255,255,255,.34)', yuru: P.renk.parlak, kos: '#fff' };
    var genis = w - ara * (bolumler.length - 1);
    bolumler.forEach(function (b) {
      var bw = genis * (+b[1] || 0) / top;
      c.fillStyle = renkler[b[0]] || P.renk.aksan; yuvarlak(c, x, y, bw, h, h / 2); c.fill();
      x += bw + ara;
    });
    /* lejant */
    var lx = X0, ly = y + h + 52;
    c.font = '500 30px ' + MD; c.textBaseline = 'alphabetic';
    [['yuru', 'Yürüyüş'], ['kos', 'Koşu'], ['isin', 'Isınma · soğuma']].forEach(function (l) {
      c.fillStyle = renkler[l[0]]; c.beginPath(); c.arc(lx + 10, ly - 10, 10, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,.72)'; c.fillText(l[1], lx + 30, ly); lx += 30 + c.measureText(l[1]).width + 44;
    });
  }

  function hareketCiz(c, P, adet, toplam, y) {
    toplam = Math.max(1, toplam || adet); adet = Math.min(adet, toplam);
    c.font = '500 34px ' + MD; c.fillStyle = 'rgba(255,255,255,.72)'; c.textBaseline = 'alphabetic';
    c.fillText('Hareketler', X0, y);
    c.textAlign = 'right'; c.fillStyle = '#fff'; c.font = '800 34px ' + XB;
    c.fillText(adet + '/' + toplam, X1, y); c.textAlign = 'left';
    var ara = 14, w = (X1 - X0 - ara * (toplam - 1)) / toplam, yy = y + 30;
    for (var i = 0; i < toplam; i++) {
      c.fillStyle = i < adet ? P.renk.parlak : 'rgba(255,255,255,.14)';
      yuvarlak(c, X0 + i * (w + ara), yy, w, 26, 13); c.fill();
    }
  }

  function metrikCiz(c, metrikler, y, h) {
    var n = metrikler.length; if (!n) return;
    var ara = 24, w = (X1 - X0 - ara * (n - 1)) / n; h = h || 180;
    metrikler.forEach(function (m, i) {
      var x = X0 + i * (w + ara);
      c.fillStyle = 'rgba(255,255,255,.07)'; yuvarlak(c, x, y, w, h, 32); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#fff'; sigdir(c, String(m[0]), w - 64, 64, XB, 800); aralik(c, -1);
      c.fillText(String(m[0]), x + 32, y + h / 2 + 8); aralik(c, 0);
      c.font = '500 30px ' + MD; c.fillStyle = 'rgba(255,255,255,.68)';
      c.fillText(String(m[1]), x + 32, y + h - 28);
    });
  }

  /* ── Ana çizim. veri: yukarıdaki şema · secenek: { rota: bool } */
  function ciz(veri, secenek) {
    veri = veri || {}; secenek = secenek || {};
    var yuru = veri.tur === 'yuruyus';
    var cv = d.createElement('canvas'); cv.width = W; cv.height = H;
    var c = cv.getContext('2d');
    var R = palet(), P = { renk: R };

    /* zemin: koyu mavi perde + marka parıltısı */
    var g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, R.zemin); g.addColorStop(1, '#05121b');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    var r1 = c.createRadialGradient(W * 0.88, 120, 0, W * 0.88, 120, 980);
    r1.addColorStop(0, alfa(R.aksan, 0.62)); r1.addColorStop(1, alfa(R.aksan, 0));
    c.fillStyle = r1; c.fillRect(0, 0, W, H);
    var r2 = c.createRadialGradient(0, H * 0.78, 0, 0, H * 0.78, 900);
    r2.addColorStop(0, alfa(R.murekkep, 0.45)); r2.addColorStop(1, alfa(R.murekkep, 0));
    c.fillStyle = r2; c.fillRect(0, 0, W, H);
    /* filigran şimşek — Instagram'ın alt yanıt alanında, içerikle çakışmaz */
    c.save(); c.globalAlpha = 0.06; c.translate(W - 480, H - 470); c.scale(14, 14);
    c.fillStyle = '#fff'; c.fill(new Path2D(SIMSEK)); c.restore();

    c.textBaseline = 'alphabetic'; c.textAlign = 'left';

    /* üst sıra: kelime markası + tür hapı (Instagram üst çubuğunun altında: y≥250) */
    kelimeCiz(c, X0, 222, 62, '#fff');
    var tur = (veri.turEtiket || (yuru ? 'Yürüyüş' : 'Antrenman')).toLocaleUpperCase('tr-TR');
    c.font = '800 28px ' + XB; aralik(c, 4);
    var tw = c.measureText(tur).width + 4, hx = X1 - tw - 56;
    c.strokeStyle = alfa(R.parlak, 0.6); c.lineWidth = 3; yuvarlak(c, hx, 218, tw + 56, 68, 34); c.stroke();
    c.fillStyle = R.parlak3; c.fillText(tur, hx + 28, 263); aralik(c, 0);

    /* tarih + başlık */
    c.font = '500 40px ' + MD; c.fillStyle = 'rgba(255,255,255,.72)';
    c.fillText(tarihMetni(veri.tarih), X0, 392);
    c.fillStyle = '#fff'; sigdir(c, veri.baslik || (yuru ? 'Bugünkü yürüyüşüm' : 'Antrenman tamam'), X1 - X0, 76, XB, 800);
    aralik(c, -1); c.fillText(veri.baslik || (yuru ? 'Bugünkü yürüyüşüm' : 'Antrenman tamam'), X0, 478); aralik(c, 0);

    /* büyük metrik */
    var ana = String(veri.ana || (yuru ? '0' : '0')), birim = veri.birim || (yuru ? 'km' : 'dk');
    c.fillStyle = '#fff'; sigdir(c, ana, 700, 360, XB, 800); aralik(c, -10);
    c.fillText(ana, X0 - 12, 790); var aw = c.measureText(ana).width; aralik(c, 0);
    c.font = '800 120px ' + XB; c.fillStyle = R.parlak; c.fillText(birim, X0 + aw + 8, 790);
    if (veri.etiket) { c.font = '500 36px ' + MD; c.fillStyle = 'rgba(255,255,255,.72)'; c.fillText(veri.etiket, X0, 894); }

    var mets = (veri.metrikler || []).slice(0, 3);
    if (yuru) {
      var kutu = { x: X0, y: 940, w: X1 - X0, h: 300 };
      if (veri.rota) {
        c.fillStyle = 'rgba(255,255,255,.06)'; yuvarlak(c, kutu.x, kutu.y, kutu.w, kutu.h, 40); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 2; c.stroke();
        P.r = ornekRota(); rotaCiz(c, P, kutu, !!secenek.rota);
      }
      if (veri.bolumler && veri.bolumler.length) bolumCiz(c, P, veri.bolumler, veri.rota ? 1272 : 980, 24);
      metrikCiz(c, mets, veri.rota ? 1384 : 1100, 160);
    } else {
      if (veri.hareket) hareketCiz(c, P, +veri.hareket, +(veri.hareketToplam || veri.hareket), 990);
      metrikCiz(c, mets, 1100, 180);
      if (veri.seri) {
        var st = 'Seri · ' + veri.seri; c.font = '800 34px ' + XB;
        var sw = c.measureText(st).width + 72;
        c.fillStyle = alfa(R.aksan, 0.22); yuvarlak(c, X0, 1330, sw, 76, 38); c.fill();
        c.fillStyle = R.parlak3; c.fillText(st, X0 + 36, 1380);
      }
    }

    /* alt imza (güvenli alan içinde, y≤1670) */
    isaretCiz(c, X0 - 4, 1574, 84, R.aksan, '#fff');
    c.font = '800 36px ' + XB; c.fillStyle = '#fff'; c.fillText('Dada Fit ile kaydedildi', X0 + 104, 1610);
    c.font = '500 30px ' + MD; c.fillStyle = 'rgba(255,255,255,.62)'; c.fillText('dadafit.com.tr', X0 + 104, 1650);
    return cv;
  }

  /* ── Üretim + önbellek */
  var onbellek = new Map();
  function veriOku(btn) {
    try { return JSON.parse(btn.getAttribute('data-hikaye') || '{}'); } catch (e) { return {}; }
  }
  function rotaKutusu(btn) {
    var kap = btn.closest('[data-hikaye-kap]') || btn.parentElement;
    return kap ? kap.querySelector('[data-hikaye-rota]') : null;
  }
  function rotaAcik(btn) { var k = rotaKutusu(btn); return !!(k && k.checked); }
  function anahtar(btn, rota) { return (btn.__hkId || (btn.__hkId = Math.random().toString(36).slice(2))) + (rota ? ':tam' : ':gizli'); }
  function dosyaAdi(veri) {
    var t = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; };
    return (veri.dosya || ('dadafit-' + (veri.tur === 'yuruyus' ? 'yuruyus' : 'antrenman'))) + '-' + t.getFullYear() + z(t.getMonth() + 1) + z(t.getDate()) + '.png';
  }
  function uret(btn, rota) {
    var k = anahtar(btn, rota);
    if (onbellek.has(k)) return onbellek.get(k).soz;
    var veri = veriOku(btn), kayit = {};
    kayit.soz = fontHazir().then(function () {
      var cv = ciz(veri, { rota: rota });
      return new Promise(function (coz, red) {
        cv.toBlob(function (b) {
          if (!b) { red(new Error('görsel üretilemedi')); return; }
          var ad = dosyaAdi(veri), dosya = null;
          try { dosya = new File([b], ad, { type: 'image/png' }); } catch (e) { /* eski tarayıcı */ }
          kayit.sonuc = { blob: b, dosya: dosya, ad: ad, veri: veri, rota: rota };
          coz(kayit.sonuc);
        }, 'image/png');
      });
    });
    kayit.soz.catch(function () { onbellek.delete(k); });
    onbellek.set(k, kayit);
    return kayit.soz;
  }
  function paylasilabilir(s) {
    try { return !!(s && s.dosya && navigator.canShare && navigator.share && navigator.canShare({ files: [s.dosya] })); }
    catch (e) { return false; }
  }
  function paylas(s, btn) {
    /* Yalnız dosya + başlık: bazı Android hedefleri metin/URL eklenince dosyayı düşürüyor. */
    navigator.share({ files: [s.dosya], title: 'Dada Fit' }).catch(function (e) {
      if (e && e.name === 'AbortError') return;     /* kullanıcı vazgeçti */
      modalAc(s, btn);
    });
  }

  function tikla(btn) {
    var rota = rotaAcik(btn), k = anahtar(btn, rota), kayit = onbellek.get(k);
    if (kayit && kayit.sonuc) {            /* hazır: kullanıcı hareketi içinde eşzamanlı */
      if (paylasilabilir(kayit.sonuc)) paylas(kayit.sonuc, btn); else modalAc(kayit.sonuc, btn);
      return;
    }
    btn.setAttribute('aria-busy', 'true');
    uret(btn, rota).then(function (s) {
      btn.removeAttribute('aria-busy');
      if (paylasilabilir(s)) paylas(s, btn); else modalAc(s, btn);
    }, function () {
      btn.removeAttribute('aria-busy');
      bildir('Görsel hazırlanamadı. Sayfayı yenileyip tekrar dene.');
    });
  }

  /* ── Masaüstü yedeği: önizlemeli modal (native <dialog>: Esc + odak tuzağı) */
  var M = null, aktif = null, nesneUrl = null;
  function modalKur() {
    if (M) return M;
    var dl = d.createElement('dialog');
    dl.className = 'hk-modal';
    dl.setAttribute('aria-labelledby', 'hkBaslik');
    dl.innerHTML =
      '<div class="hk-kutu">' +
        '<div class="hk-bas"><h2 id="hkBaslik"><i class="fa-brands fa-instagram" aria-hidden="true"></i> Hikâyede paylaş</h2>' +
          '<button class="simge-dugme" type="button" data-hk-kapat aria-label="Kapat"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></div>' +
        '<div class="hk-govde">' +
          '<figure class="hk-onizleme"><img alt="" width="1080" height="1920"></figure>' +
          '<div class="hk-yan">' +
            '<p class="hk-not">Bu tarayıcı görseli doğrudan Instagram\'a gönderemiyor. Görsel hazır; telefonundan paylaşabilirsin.</p>' +
            '<div class="hk-rota-satir" hidden><label class="anahtar"><input type="checkbox" data-hk-rota> Rotayı göster</label>' +
              '<small>Kapalıyken başlangıç ve bitiş noktası görselde yer almaz.</small></div>' +
            '<a class="btn btn-fit hk-indir" href="#" download><i class="fa-solid fa-download" aria-hidden="true"></i> Görseli indir</a>' +
            '<div class="hk-telefon"><b><i class="fa-solid fa-mobile-screen-button" aria-hidden="true"></i> Telefonda aç</b>' +
              '<ol><li>Görseli telefonuna gönder (AirDrop, e-posta ya da mesaj).</li>' +
              '<li>Instagram\'da <b>Hikâye</b>yi aç, galeriden görseli seç.</li></ol>' +
              '<p>Ya da bu sayfayı telefonunda açıp <b>Hikâyede paylaş</b>a dokun; paylaşım menüsünden Instagram\'ı seç.</p>' +
              '<button class="btn btn-ghost hk-kopya" type="button"><i class="fa-solid fa-link" aria-hidden="true"></i> Sayfa bağlantısını kopyala</button>' +
              '<span class="hk-durum" role="status" aria-live="polite"></span></div>' +
          '</div>' +
        '</div>' +
      '</div>';
    d.body.appendChild(dl);
    var img = dl.querySelector('.hk-onizleme img'), indir = dl.querySelector('.hk-indir'),
        rotaSatir = dl.querySelector('.hk-rota-satir'), rotaKut = dl.querySelector('[data-hk-rota]'),
        durum = dl.querySelector('.hk-durum');
    dl.addEventListener('click', function (e) {
      if (e.target === dl || e.target.closest('[data-hk-kapat]')) dl.close();
    });
    dl.addEventListener('close', function () {
      d.documentElement.classList.remove('hk-kilit');
      if (nesneUrl) { URL.revokeObjectURL(nesneUrl); nesneUrl = null; }
      if (aktif && aktif.btn && aktif.btn.isConnected) aktif.btn.focus();
      aktif = null;
    });
    rotaKut.addEventListener('change', function () {
      if (!aktif) return;
      var dis = rotaKutusu(aktif.btn); if (dis) dis.checked = rotaKut.checked;
      uret(aktif.btn, rotaKut.checked).then(function (s) { goster(s); });
    });
    dl.querySelector('.hk-kopya').addEventListener('click', function () {
      var url = location.href;
      var bitti = function (ok) { durum.textContent = ok ? 'Bağlantı kopyalandı.' : 'Kopyalanamadı: ' + url; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { bitti(true); }, function () { bitti(false); });
      else bitti(false);
    });
    function goster(s) {
      if (nesneUrl) URL.revokeObjectURL(nesneUrl);
      nesneUrl = URL.createObjectURL(s.blob);
      img.src = nesneUrl;
      img.alt = 'Hikâye görseli önizlemesi: ' + (s.veri.baslik || '') + ', ' + (s.veri.ana || '') + ' ' + (s.veri.birim || '');
      indir.href = nesneUrl; indir.setAttribute('download', s.ad);
    }
    M = { dl: dl, goster: goster, rotaSatir: rotaSatir, rotaKut: rotaKut, durum: durum };
    return M;
  }
  function modalAc(s, btn) {
    var m = modalKur();
    aktif = { btn: btn };
    m.durum.textContent = '';
    m.rotaSatir.hidden = !s.veri.rota;
    m.rotaKut.checked = !!s.rota;
    m.goster(s);
    d.documentElement.classList.add('hk-kilit');
    if (m.dl.showModal) { if (!m.dl.open) m.dl.showModal(); } else m.dl.setAttribute('open', '');
    var ilk = m.dl.querySelector('.hk-indir'); if (ilk) ilk.focus();
  }

  function bildir(metin) {
    var b = d.querySelector('.hk-bildirim');
    if (!b) { b = d.createElement('div'); b.className = 'hk-bildirim'; b.setAttribute('role', 'status'); d.body.appendChild(b); }
    b.textContent = metin; b.classList.add('acik');
    clearTimeout(b.__t); b.__t = setTimeout(function () { b.classList.remove('acik'); }, 4000);
  }

  /* ── Kurulum */
  function onceden() {
    var dugmeler = d.querySelectorAll('[data-hikaye]');
    var i = 0;
    (function sonraki() {
      if (i >= dugmeler.length) return;
      var b = dugmeler[i++];
      uret(b, rotaAcik(b)).then(sonraki, sonraki);
    })();
  }
  function kur() {
    d.addEventListener('click', function (e) {
      var b = e.target.closest('[data-hikaye]');
      if (!b) return;
      e.preventDefault(); tikla(b);
    });
    d.addEventListener('change', function (e) {
      var k = e.target.closest && e.target.closest('[data-hikaye-rota]');
      if (!k) return;
      var kap = k.closest('[data-hikaye-kap]') || k.parentElement;
      var b = kap && kap.querySelector('[data-hikaye]');
      if (b) uret(b, k.checked);      /* yeni seçimi tıklamadan önce hazırla */
    });
    var bos = kok.requestIdleCallback || function (f) { return setTimeout(f, 300); };
    bos(onceden);
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', kur); else kur();

  kok.FIT_HIKAYE = { ciz: ciz, uret: uret, ac: tikla, fontHazir: fontHazir };
})(window);
