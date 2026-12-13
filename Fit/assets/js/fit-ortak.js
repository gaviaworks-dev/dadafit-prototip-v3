
/* ==== DEMO DOLGUSU BAŞ ====
   Maket gezilirken hesap ekranları boş durmasın diye örnek bir kullanıcının kayıtları tarayıcı deposuna bir kez yazılır.
   Kayıtlar modüllerin KENDİ kapılarından geçer (FIT_SHELL.state.antrenmanTamamla · programBasla · randevuAl); sayılar
   ekranlarda bu kayıtlardan hesaplanır. Depoda zaten kayıt varsa dokunulmaz. ?demo=0 → demo kayıtları silinir ve kapanır;
   ?demo=1 → yeniden yazılır. Hepsi ÖRNEK VERİDİR. */
(function () {
  'use strict';
  var K = 'dm_fit_demo_v1', LS;
  try { LS = window.localStorage; LS.getItem(K); } catch (e) { return; }
  var q = location.search, SIL = ['dm_fit', 'dm_fit_challenge_v1', 'dm_fit_su_v1', 'dm_fit_kayit_v1', 'dm_fit_test_v1', 'dm_fit_rozet_v1', 'dm_fit_planlar_v1'];
  if (/[?&]demo=0/.test(q)) { if (LS.getItem(K) === '1') SIL.forEach(function (a) { LS.removeItem(a); }); LS.setItem(K, '0'); return; }
  if (/[?&]demo=1/.test(q)) { SIL.forEach(function (a) { LS.removeItem(a); }); LS.removeItem(K); }
  if (LS.getItem(K)) return;
  var S = window.FIT_SHELL && window.FIT_SHELL.state; if (!S || !S.antrenmanTamamla) return;
  var s0 = S.read(); if ((s0.gecmis && s0.gecmis.length) || s0.program) { LS.setItem(K, 'var'); return; }   /* gerçek kayıt var: dokunma */
  function gun(n, saat) { var t = new Date(); t.setDate(t.getDate() - n); t.setHours(saat || 19, 10, 0, 0); return t; }
  function anahtar(t) { var a = String(t.getMonth() + 1), g = String(t.getDate()); return t.getFullYear() + '-' + (a.length < 2 ? '0' + a : a) + '-' + (g.length < 2 ? '0' + g : g); }
  var H = [['hava-squat', 'Hava Squat (Bodyweight Squat)'], ['sinav', 'Şınav (Push-up)'], ['plank', 'Plank (Şınav Duruşu)'], ['kopru', 'Köprü (Glute Bridge)'], ['hamle', 'Hamle (Lunge)'], ['goblet-squat', 'Goblet Squat'], ['superman', 'Superman (Yüzüstü Uzanma)'], ['dead-bug', 'Dead Bug (Ölü Böcek)']];
  var GUNLER = [27, 25, 24, 22, 20, 19, 17, 15, 14, 12, 11, 10, 8, 7, 6];           /* program öncesi 15 kayıt */
  var SON = [5, 4, 3, 1, 0];                                                        /* program içinde 5 kayıt */
  function kayit(n, i) { var h = H[i % H.length], set = 3 + (i % 2), tek = 10 + (i % 4) * 2;
    S.antrenmanTamamla({ ad: h[1], slug: h[0], dk: 14 + (i * 3) % 18, kcal: 90 + (i * 17) % 130, kaynak: 'olculdu', tarihISO: gun(n).toISOString(), metrik: { set: set, tekrar: set * tek, dk: 14 + (i * 3) % 18 } }); }
  try {
    /* depo yarım kurulmuş olabilir (ör. yalnız örnek randevu yazılmış): eksik diziler tamamlanır */
    ['gecmis', 'arsiv', 'bildirimler', 'randevular'].forEach(function (k) { if (!Array.isArray(s0[k])) s0[k] = []; });
    if (!s0.bugun) s0.bugun = { tarih: null, dk: 0, kcal: 0, tamam: false, su: 0, gunSonu: null };
    S.write(s0);
    GUNLER.forEach(kayit);
    S.programBasla({ slug: '12-hafta-guc-temeli', ad: 'Yeni Başlayan 4 Hafta', toplam: 12, baslangic: anahtar(gun(5)), gunler: [1, 3, 5], saat: '19:00' });
    SON.forEach(function (n, i) { kayit(n, GUNLER.length + i); });
    if (S.randevuAl && !s0.randevular.length) { var r = gun(-3); S.randevuAl({ antrenor: 'Derya Yıldız', slug: 'derya-yildiz', hizmet: 'Birebir online seans', fiyat: null, tarih: anahtar(r), saat: '19:00', durum: 'onaylandi' }); }
    LS.setItem('dm_fit_challenge_v1', JSON.stringify({ surum: 1, katilim: {
      'hareket-aliskanligi': { slug: 'hareket-aliskanligi', baslangic: gun(12, 8).toISOString(), durum: 'devam', bitis: null, tur: 1 },
      'bin-tekrar': { slug: 'bin-tekrar', baslangic: gun(8, 8).toISOString(), durum: 'devam', bitis: null, tur: 1 } } }));
    var su = { surum: 1, birim: 'bardak', bardakMl: 200, hedefMl: 2000, gunler: {}, hatirlatma: { acik: true, sikligiDk: 90, bas: '08:00', son: '22:00' } };
    for (var i = 0; i < 12; i++) su.gunler[anahtar(gun(i))] = { ml: [1600, 2000, 2200, 1800, 2000, 2400, 1400, 2000, 2000, 1800, 2200, 2000][i], guncelleme: gun(i, 21).toISOString() };
    LS.setItem('dm_fit_su_v1', JSON.stringify(su));
    var U = 'https://images.unsplash.com/photo-', F = '?w=700&q=80&auto=format&fit=crop&exp=7&gam=6&sat=-12';
    LS.setItem('dm_fit_kayit_v1', JSON.stringify({ surum: 1, kayitlar: [
      { tur: 'hareket', slug: 'goblet-squat', ad: 'Goblet Squat', href: 'egzersiz-detay-v1.html?slug=goblet-squat', gorsel: U + '1574680096145-d05b474e2155' + F, meta: 'Bacak · Dambıl / Kettlebell', tarih: gun(2).toISOString() },
      { tur: 'hareket', slug: 'hava-squat', ad: 'Hava Squat (Bodyweight Squat)', href: 'egzersiz-detay-v1.html?slug=hava-squat', gorsel: U + '1605296867304-46d5465a13f1' + F, meta: 'Bacak · Ekipmansız', tarih: gun(6).toISOString() },
      { tur: 'program', slug: '12-hafta-guc-temeli', ad: 'Yeni Başlayan 4 Hafta', href: 'program-detay-v1.html?slug=12-hafta-guc-temeli', gorsel: '', meta: 'Program', tarih: gun(5).toISOString() },
      { tur: 'challenge', slug: 'hareket-aliskanligi', ad: '30 Günde Hareket Alışkanlığı', href: 'challenge-v1.html?slug=hareket-aliskanligi', gorsel: '', meta: 'Alışkanlık', tarih: gun(12).toISOString() },
      { tur: 'antrenor', slug: 'derya-yildiz', ad: 'Derya Yıldız', href: 'antrenor-detay-v1.html?slug=derya-yildiz', gorsel: '', meta: 'Mobilite & Pilates', tarih: gun(9).toISOString() } ] }));
    LS.setItem(K, '1');
  } catch (e) { return; }
  location.reload();
})();
/* ==== DEMO DOLGUSU SON ==== */
/* =====================================================================
   DADAFIT — ORTAK BİLEŞEN DAVRANIŞLARI                (Tur 1 · 2026-12-06)
   ---------------------------------------------------------------------
   Eşi: assets/css/fit-ortak.css. Brif: "Dada Fit — Arayüz Tasarım Brifi".

   NEDEN fit-shell.js'in İÇİNDE DEĞİL: 22 kanon ekranı (fit-*.html)
   fit-shell.js yüklemez; kabukları sayfaya basılıdır. Yeni şablon
   davranışı (seri/puan, Pro kapısı bağı) iki ailede de
   çalışsın diye ayrı dosyada durur ve her sayfadan <script> ile çağrılır.

   İÇİNDEKİLER
     1 · Seri + puan   → [data-seri-puan] · [data-seri-sayac]
     2 · Eski arama paneli bağlantısı → ?ara= arama sayfasına (fit-ara-v1.html)
     3 · Pro kapısı    → [data-pro-gate]
     4 · Kas haritası  → [data-kas-harita]
     5 · Pro durumu    → body.is-pro
     Demo parametreleri: ?ara=… (→ arama sayfası) · ?ornek=1 · ?seri= · ?puan= · ?beslenme= · ?pro=1

   SAYI UYDURULMAZ: seri ve puan FIT_ROZET'in ölçtüğü değerdir (yerel
   kayıt). Ölçüm yoksa sıfır basılmaz, boş durum cümlesi basılır.
   ===================================================================== */
(function (kok) {
  'use strict';
  var d = document;

  /* Bu dosyanın klasörü — kardeş modülleri (fit-rozet.js) ve svg'leri
     sayfanın nerede durduğundan bağımsız bulmak için. */
  var KOK_JS = 'assets/js/';
  try {
    var ben = d.currentScript || d.querySelector('script[src*="fit-ortak.js"]');
    if (ben) KOK_JS = (ben.getAttribute('src') || '').replace(/fit-ortak\.js.*$/, '') || KOK_JS;
  } catch (e) {}
  var KOK_SVG = KOK_JS.replace(/js\/$/, 'svg/');

  /* Adres betik yüklenirken okunur: bazı sayfalar parametreleri sonradan adresten temizliyor. */
  var ADRES_ARA = location.search;
  /* İNCELEME KİPİ — durum şeritleri tasarım inceleme aracıdır; site normal gezilirken görünmez.
     Adreste ?inceleme=1 varsa (ekranlar dizinindeki bağlantılar böyle açar) görünür;
     ?durum=… şerit görünmeden de ilgili durumu açar. */
  if (/[?&]inceleme=1/.test(ADRES_ARA) || /stil-sayfasi-v1/.test(location.pathname)) document.documentElement.classList.add('inceleme');
  function qs(ad) {
    var m = new RegExp('[?&]' + ad + '=([^&#]*)').exec(ADRES_ARA);
    return m ? decodeURIComponent(m[1]) : null;
  }
  function kacis(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function sayi(n) { return Number(n).toLocaleString('tr-TR'); }

  /* ==================================================================
     1 · SERİ + PUAN
     ================================================================== */
  /* İki halka: dış = hareket, iç = beslenme. Oran 0–100.
     Halka serinin 7 günlük dilimini gösterir (7 günde bir tur atar). */
  function seriHalka(hareket, beslenme, etiket) {
    return '<span class="seri-halka" role="img" aria-label="' + kacis(etiket || 'Seri halkaları') + '">' +
      '<svg viewBox="0 0 44 44" aria-hidden="true">' +
      '<circle class="sh-iz" cx="22" cy="22" r="19"/>' +
      '<circle class="sh-dolu sh-hareket" cx="22" cy="22" r="19" pathLength="100" style="--o:' + (hareket || 0) + '"/>' +
      '<circle class="sh-iz" cx="22" cy="22" r="12.5"/>' +
      '<circle class="sh-dolu sh-beslenme" cx="22" cy="22" r="12.5" pathLength="100" style="--o:' + (beslenme || 0) + '"/>' +
      '</svg></span>';
  }
  function dilim(gun) { return gun > 0 ? Math.round(((gun % 7) || 7) / 7 * 100) : 0; }

  /* Ölçüm: FIT_ROZET (yerel kayıt). Beslenme serisi Gastro'dan gelir;
     bağlantı bu prototipte yok → null (halka boş kalır, sayı basılmaz).
     ?seri= ?beslenme= ?puan= yalnız tasarım incelemesi için örnek değer
     basar ve `ornek:true` döner — çağıran "Örnek veri" işaretini koyar. */
  function olcum() {
    var o = { seri: 0, beslenme: null, puan: 0, telafi: 2, ornek: false };
    try {
      if (kok.FIT_ROZET) {
        var ol = kok.FIT_ROZET.olcular();
        o.seri = (ol && ol.seri) || 0;
        o.puan = kok.FIT_ROZET.puan() || 0;
      }
    } catch (e) {}
    var qSeri = qs('seri'), qBes = qs('beslenme'), qPuan = qs('puan');
    if (qs('ornek') === '1') {            /* ?ornek=1 → tasarım incelemesi için dolu hâl */
      if (qSeri === null) qSeri = '12';
      if (qBes === null) qBes = '4';
      if (qPuan === null) qPuan = '1250';
    }
    if (qSeri !== null || qPuan !== null || qBes !== null) {
      o.ornek = true;
      if (qSeri !== null) o.seri = parseInt(qSeri, 10) || 0;
      if (qBes !== null) o.beslenme = parseInt(qBes, 10) || 0;
      if (qPuan !== null) o.puan = parseInt(qPuan, 10) || 0;
    }
    return o;
  }

  function seriPuanBas() {
    var o = olcum();
    [].forEach.call(d.querySelectorAll('[data-seri-puan]'), function (el) {
      if (!o.seri && !o.puan) {
        el.innerHTML = seriHalka(0, 0, 'Seri henüz başlamadı') + '<span class="sp-bos">Seriyi başlat</span>';
        el.setAttribute('href', 'programini-bul-v1.html');
        el.setAttribute('aria-label', 'Seriyi başlat — sana uygun programı bul');
        return;
      }
      var h = '<span class="sp-seri">' +
        seriHalka(dilim(o.seri), dilim(o.beslenme || 0), 'Hareket serisi ' + o.seri + ' gün') +
        (o.seri ? '<b>' + sayi(o.seri) + '</b><small>gün</small>' : '<small>Seri yok</small>') + '</span>';
      if (o.puan) h += '<span class="sp-puan"><i class="fa-solid fa-star" aria-hidden="true"></i><b>' + sayi(o.puan) + '</b><small>puan</small></span>';
      el.innerHTML = h;
      el.setAttribute('href', 'fit-rozetlerim.html');
      el.setAttribute('aria-label', 'Serin ' + o.seri + ' gün, puanın ' + sayi(o.puan));
      el.setAttribute('title', 'Seri ' + o.seri + ' gün · ' + sayi(o.puan) + ' puan');
    });
    /* Büyük seri sayacı (ana sayfa, Hesabım, Enerji Defterim). */
    [].forEach.call(d.querySelectorAll('[data-seri-sayac]'), function (el) {
      var bes = o.beslenme;
      var h = seriHalka(dilim(o.seri), dilim(bes || 0), 'Hareket ve beslenme serisi') + '<div class="ss-govde">';
      if (o.seri) h += '<div class="ss-sayi">' + sayi(o.seri) + '<small>gün seri</small></div>';
      else h += '<div class="ss-sayi"><small>Serin bugün başlayabilir</small></div>';
      h += '<ul class="ss-ayrim"><li>Hareket' + (o.seri ? ' · ' + sayi(o.seri) + ' gün' : '') + '</li>' +
        '<li class="beslenme">Beslenme' + (bes ? ' · ' + sayi(bes) + ' gün' : ' · Gastro’da öğün işaretleyince dolar') + '</li></ul>' +
        '<span class="ss-telafi"><i class="fa-solid fa-rotate-left" aria-hidden="true"></i> Bu ay ' + o.telafi + ' telafi hakkın var</span>' +
        '</div>';
      el.innerHTML = h;
      if (o.ornek && !el.querySelector('.ornek-veri')) {
        /* örnek-veri etiketi kaldırıldı (2026-12-11) */
      }
    });
  }

  /* ==================================================================
     2 · ARAMA — açılır panel KALDIRILDI (2026-12-11, kullanıcı kararı)
     ------------------------------------------------------------------
     Header'daki arama ikonu artık doğrudan arama sayfasına gider
     (fit-ara-v1.html, Gastro/Gourmet düzeni). Panelin dizini, çizimi,
     odak tuzağı ve stili silindi. Eski demo bağlantısı `?ara=…`
     (ör. _ekranlar.html → dadafit-hub-v1.html?ara=plank) kırılmasın diye
     yalnız bu yönlendirme kaldı: sorgu sayfaya `?q=` olarak taşınır.
     ================================================================== */
  function aramaKur() {
    var q = qs('ara');
    if (q === null || /(^|\/)fit-ara-v1\.html$/.test(location.pathname)) return;
    location.replace('fit-ara-v1.html' + (q && q !== '1' ? '?q=' + encodeURIComponent(q) : ''));
  }

  /* ==================================================================
     3 · PRO KAPISI — [data-pro-gate] taşıyan her şey #proGate'i açar
     ------------------------------------------------------------------
     Kapının markup'ı kabukta (fit-shell.js · LGGATE_HTML) hep vardı ama
     bağı yalnız ana sayfanın kendi <script>'indeydi. Bağ buraya alındı:
     kilitli kart hangi sayfada olursa olsun aynı kapıyı açar.
     ================================================================== */
  function proKapiKur() {
    var kapi = d.getElementById('proGate'), perde = d.getElementById('pgOverlay');
    if (!kapi || !perde || kapi.getAttribute('data-ortak-bagli')) return;
    kapi.setAttribute('data-ortak-bagli', '1');
    var bas0 = (d.getElementById('pgTitle') || {}).textContent, ack0 = (d.getElementById('pgDesc') || {}).textContent;
    var donus = null;
    function ac(baslik, aciklama) {
      d.getElementById('pgTitle').textContent = baslik || bas0;
      d.getElementById('pgDesc').textContent = aciklama || ack0;
      if (kapi.classList.contains('show')) return;
      donus = d.activeElement;
      kapi.classList.add('show'); perde.classList.add('show');
      d.documentElement.style.overflow = 'hidden';
      var k = d.getElementById('pgClose'); if (k) k.focus();
    }
    function kapat() {
      if (!kapi.classList.contains('show')) return;
      kapi.classList.remove('show'); perde.classList.remove('show');
      d.documentElement.style.overflow = '';
      if (donus && donus.focus) donus.focus();
    }
    d.addEventListener('click', function (e) {
      var t = e.target.closest('[data-pro-gate]');
      if (t) {
        if (d.body.classList.contains('is-pro')) return;   /* Pro kullanıcıda kilit yok */
        e.preventDefault();
        ac(t.getAttribute('data-pro-title'), t.getAttribute('data-pro-desc'));
        return;
      }
      if (e.target.closest('#pgClose') || e.target === perde) kapat();
    });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') kapat(); });
    if (location.search.indexOf('pg=1') > -1) ac();
  }

  /* ==================================================================
     4 · KAS HARİTASI — Anatomi sayfasının gövde figürü
     ------------------------------------------------------------------
     <div class="kas-harita" data-kas-harita data-model="kadin|erkek"
          data-kaslar="quadriceps:3,gogus:1"></div>
     Figür dosyaları Anatomi'ninkilerle AYNI (assets/svg/govde-*.svg);
     yeni çizim yok. Yoğunluk 1–3 → .y1 .y2 .y3.
     ================================================================== */
  function kasHaritaKur() {
    [].forEach.call(d.querySelectorAll('[data-kas-harita]'), function (el) {
      if (el.getAttribute('data-kuruldu') || el.closest('[hidden]')) return;
      el.setAttribute('data-kuruldu', '1');
      var model = el.getAttribute('data-model') === 'erkek' ? 'erkek' : 'kadin';
      var yogun = {};
      (el.getAttribute('data-kaslar') || '').split(',').forEach(function (p) {
        var a = p.split(':'); if (a[0]) yogun[a[0].trim()] = Math.max(1, Math.min(3, parseInt(a[1], 10) || 1));
      });
      var yonler = (el.getAttribute('data-yon') || 'on,arka').split(',');
      if (yonler.length === 1) el.classList.add('tek');
      yonler.forEach(function (yon) {
        var fig = d.createElement('figure');
        fig.innerHTML = '<figcaption>' + (yon === 'arka' ? 'Arka' : 'Ön') + '</figcaption>';
        el.appendChild(fig);
        fetch(KOK_SVG + 'govde-' + model + '-' + yon + '.svg').then(function (r) {
          if (!r.ok) throw new Error(r.status); return r.text();
        }).then(function (svg) {
          var kap = d.createElement('div');
          kap.innerHTML = svg.replace(/<\?xml[^>]*\?>/, '').replace(/<!--[\s\S]*?-->/g, '');
          var s = kap.querySelector('svg'); if (!s) return;
          s.removeAttribute('aria-labelledby'); s.setAttribute('aria-hidden', 'true');
          [].forEach.call(s.querySelectorAll('title,desc'), function (t) { t.remove(); });
          [].forEach.call(s.querySelectorAll('.an-bolge'), function (b) {
            b.removeAttribute('tabindex'); b.removeAttribute('role'); b.removeAttribute('aria-pressed');
            var y = yogun[b.getAttribute('data-kas')]; if (y) b.classList.add('y' + y);
          });
          fig.insertBefore(s, fig.firstChild);
        }).catch(function () {
          /* Sayfa diskten (file://) açıldıysa tarayıcı fetch'e izin vermez —
             Anatomi sayfasının da aynı kısıtı var. Figürün kendisi (boyasız)
             yine görünsün; boyama sunucudan açılınca çalışır. */
          var kok = KOK_JS.replace(/assets\/js\/$/, '');
          fig.insertAdjacentHTML('afterbegin',
            '<img class="kas-yedek" alt="' + (yon === 'arka' ? 'Arka' : 'Ön') + ' gövde figürü" src="' + kok +
            '../dump/fit-prototip/assets/img/anatomi/govde-' + model + '-' + yon + '.png">');
          if (!el.querySelector('.kas-yedek-not')) el.insertAdjacentHTML('beforeend',
            '<p class="ara-yok kas-yedek-not">Kas haritası şu an yüklenemedi. Sayfayı yenileyip tekrar dene.</p>');
        });
      });
    });
  }

  /* ==================================================================
     5 · PRO DURUMU — body.is-pro
     ------------------------------------------------------------------
     Kabuk (fit-shell.js) ?pro=1'i dm_user'a yazar ve sınıfı basar; kanon
     ekranlarının gömülü betiği Pro'yu bilmez. Sınıf burada da basılır ki
     "Pro kullanıcıda Pro'ya Geç gizli" kuralı iki ailede aynı çalışsın.
     ================================================================== */
  function proDurum() {
    try {
      var u = JSON.parse(localStorage.getItem('dm_user') || 'null');
      var q = location.search;
      if (q.indexOf('pro=1') > -1) { u = u || { auth: true, roles: ['kullanici'], verified: false, level: 0 }; u.auth = true; u.pro = true; localStorage.setItem('dm_user', JSON.stringify(u)); d.body.classList.add('is-auth'); }
      else if (q.indexOf('pro=0') > -1 && u) { u.pro = false; localStorage.setItem('dm_user', JSON.stringify(u)); }
      d.body.classList.toggle('is-pro', !!(u && u.auth && u.pro));
    } catch (e) {}
  }

  /* ================================================================== */
  /* ==================================================================
     6 · DURUM ŞERİDİ + SEÇİM KAROLARI (Tur 2–6)
     ------------------------------------------------------------------
     Brif her ekranın durumlarını ayrı ister. `.durum-serit` içindeki
     sekme, en yakın [data-durum-kap] içinde `data-d` taşıyan parçaları
     açar/kapatır (`data-d="a b"` → a ya da b durumunda görünür).
     ?durum=x aynı durumu adresten açar. Yalnız tasarım incelemesi içindir.
     `.karolar[data-secim="tek|cok"]` karolarında seçim tutulur.
     ================================================================== */
  function durumKur() {
    [].forEach.call(d.querySelectorAll('.durum-serit'), function (serit) {
      var kap = serit.closest('[data-durum-kap]') || d;
      var sekmeler = [].slice.call(serit.querySelectorAll('[data-durum]'));
      function ac(ad) {
        sekmeler.forEach(function (t) { t.setAttribute('aria-selected', t.getAttribute('data-durum') === ad ? 'true' : 'false'); });
        [].forEach.call(kap.querySelectorAll('[data-d]'), function (el) {
          if (((el.parentElement && el.parentElement.closest('[data-durum-kap]')) || d) !== kap) return;   /* iç içe kap: parça, en yakın ÜST kabın şeridine bağlıdır */
          el.hidden = (' ' + el.getAttribute('data-d') + ' ').indexOf(' ' + ad + ' ') < 0;
        });
        kasHaritaKur();
      }
      sekmeler.forEach(function (t) { t.addEventListener('click', function () { ac(t.getAttribute('data-durum')); }); });
      /* ?durum=a,b → virgülle birden çok şerit aynı anda açılır (iç içe durumlar) */
      var qq = (qs('durum') || '').split(','), ilk = sekmeler[0] && sekmeler[0].getAttribute('data-durum');
      var q = qq.filter(function (x) { return sekmeler.some(function (t) { return t.getAttribute('data-durum') === x; }); })[0];
      var DEMO = { 'r7-yok': 'r7-ozet', 'r8-yok': 'r8-kurulu', 'r2-kapali': 'r2-normal', 'r10-hedefyok': 'r10-hedef', 'r4-notkapali': 'r4-not', 'r4-kapali': 'r4-acik', 'r9-yok': 'r9-kurulu', 'yok': /challenge-v1/.test(d.body.getAttribute('data-fit-page') || '') ? 'bekliyor' : 'var' }, dv = null;
      try { if (kok.localStorage.getItem('dm_fit_demo_v1') === '1' && DEMO[ilk] && sekmeler.some(function (t) { return t.getAttribute('data-durum') === DEMO[ilk]; })) dv = DEMO[ilk]; } catch (e) {}
      ac(q || dv || ilk);
    });
    d.addEventListener('click', function (e) {
      var k = e.target.closest('.karolar[data-secim] .karo'); if (!k) return;
      var g = k.closest('.karolar');
      if (g.getAttribute('data-secim') === 'cok') k.setAttribute('aria-pressed', k.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      else [].forEach.call(g.querySelectorAll('.karo'), function (x) { x.setAttribute('aria-pressed', x === k ? 'true' : 'false'); });
    });
    /* [data-ac="#id"] → hedefi gösterir (sayfa içi panel); [data-kapat] en yakın paneli gizler */
    d.addEventListener('click', function (e) {
      var a = e.target.closest('[data-ac]');
      if (a) { var h = d.querySelector(a.getAttribute('data-ac')); if (h) { e.preventDefault(); h.hidden = false; h.scrollIntoView({ block: 'nearest' }); var o = h.querySelector('h3,h4,button,input,select'); if (o) { o.setAttribute('tabindex', '-1'); o.focus({ preventScroll: true }); } } return; }
      var k = e.target.closest('[data-kapat]');
      if (k) { var p = k.closest('[data-panel]'); if (p) { e.preventDefault(); p.hidden = true; } }
    });
  }

  /* Kelime markası — kabuğun header'ındaki <svg>'nin kopyası (tek kaynak). */
  function kelimeMarka() {
    var m = d.querySelector('.fit-word-mark');
    return m ? m.outerHTML.replace(/<title>.*?<\/title>/, '') : '<b>dadafit</b>';
  }
  kok.FIT_ORTAK = { kelimeMarka: kelimeMarka, seriHalka: seriHalka, olcum: olcum, yenile: seriPuanBas, kasHarita: kasHaritaKur, sayi: sayi };

  function kur() {
    proDurum(); aramaKur(); proKapiKur(); durumKur(); kasHaritaKur(); seriPuanBas();
    [].forEach.call(d.querySelectorAll('[data-kelime-marka]'), function (el) { if (!el.firstChild) el.innerHTML = kelimeMarka(); });
    /* kanıt tipi ve akış tepkisi: tek seçim / aç-kapa */
    d.addEventListener('click', function (e) {
      var k = e.target.closest('.kanit-tip'); if (k) { [].forEach.call(k.parentNode.querySelectorAll('.kanit-tip'), function (x) { x.setAttribute('aria-pressed', x === k ? 'true' : 'false'); }); return; }
      var a = e.target.closest('.ag-dugme[aria-pressed]'); if (a) a.setAttribute('aria-pressed', a.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    });
    /* FIT_ROZET sonradan yüklenir (kabuk DOMContentLoaded'da çağırır);
       kanon ekranında hiç yoksa burada çağrılır. Hazır olunca yeniden bas. */
    if (!kok.FIT_ROZET && !d.querySelector('script[src*="fit-rozet.js"]')) {
      var sc = d.createElement('script'); sc.src = KOK_JS + 'fit-rozet.js'; sc.defer = true;
      sc.onload = seriPuanBas; d.body.appendChild(sc);
    }
    var deneme = 0, bekle = setInterval(function () {
      if (kok.FIT_ROZET) { clearInterval(bekle); seriPuanBas(); try { kok.FIT_ROZET.dinle(seriPuanBas); } catch (e) {} }
      else if (++deneme > 40) clearInterval(bekle);
    }, 150);
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', kur); else kur();
})(window);
/* ==== REVİZE 2 BAŞ ==== */
/* =====================================================================
   ARAYÜZ REVİZE BRİFİ 2 — ortak davranışlar (R1–R10).
   Hepsi tasarım prototipidir: yanıtlar, bildirimler ve veriler örnektir;
   sunucuya hiçbir şey gitmez.
   ===================================================================== */
(function (kok) {
  'use strict';
  var d = kok.document;
  /* Adres, betik yüklenirken okunur: kabuk sonradan ?auth=… parametrelerini adresten temizliyor. */
  var ARA = kok.location.search;
  function qs(ad) { var m = new RegExp('[?&]' + ad + '=([^&#]*)').exec(ARA); return m ? decodeURIComponent(m[1]) : ''; }
  function hepsi(sec, kap) { return [].slice.call((kap || d).querySelectorAll(sec)); }
  function ik(ad) { return '<i class="fa-solid fa-' + ad + '" aria-hidden="true"></i>'; }
  function kacis(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* 1 · [data-durum-git="x"] → en yakın durum şeridinde x sekmesini açar (akış tıklanarak ilerler) */
  function durumGit(el, ad) {
    var kap = el.closest('[data-durum-kap]');
    while (kap) {
      var t = hepsi('.durum-serit [data-durum="' + ad + '"]', kap).filter(function (x) { return x.closest('[data-durum-kap]') === kap; })[0];
      if (t) { t.click(); return true; }
      kap = kap.parentElement && kap.parentElement.closest('[data-durum-kap]');
    }
    var g = d.querySelector('.durum-serit [data-durum="' + ad + '"]');   /* gövdeye taşınmış panelden çağrı */
    if (g) { g.click(); return true; }
    return false;
  }
  /* 2 · [data-onay-kosul="#kutu"] → onay kutusu işaretlenmeden etkinleşmeyen düğme */
  function kosulKur() {
    hepsi('[data-onay-kosul]').forEach(function (b) {
      var k = d.querySelector(b.getAttribute('data-onay-kosul')); if (!k) return;
      function yaz() { b.disabled = !k.checked; b.setAttribute('aria-disabled', k.checked ? 'false' : 'true'); }
      k.addEventListener('change', yaz); yaz();
    });
  }
  /* 3 · Hareket molası kurulum önizlemesi (R9) */
  function molaKur() {
    hepsi('[data-mola-kur]').forEach(function (kap) {
      var cikti = kap.querySelector('[data-mola-onizleme]'); if (!cikti) return;
      function secili(ad) { var g = kap.querySelector('[data-mola="' + ad + '"]'); return g ? hepsi('.karo[aria-pressed="true"]', g).map(function (k) { return k.getAttribute('data-v') || k.textContent.trim(); }) : []; }
      function saat(dk) { var s = Math.floor(dk / 60), m = Math.round(dk % 60 / 30) * 30; if (m === 60) { s++; m = 0; } return (s < 10 ? '0' : '') + s + ':' + (m ? '30' : '00'); }
      function yaz() {
        var gun = secili('gun'), n = +(secili('adet')[0] || 3);
        var b = kap.querySelector('[data-mola-bas]'), s = kap.querySelector('[data-mola-son]');
        var bas = b ? +b.value.split(':')[0] * 60 + +b.value.split(':')[1] : 540, son = s ? +s.value.split(':')[0] * 60 + +s.value.split(':')[1] : 1080;
        if (!gun.length || son <= bas) { cikti.textContent = 'Önizleme için en az bir gün ve geçerli bir saat aralığı seç.'; return; }
        var ar = (son - bas) / (n + 1), saatler = [];
        for (var i = 1; i <= n; i++) saatler.push(saat(bas + ar * i));
        var hafta = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum'], ici = gun.length === 5 && hafta.every(function (g) { return gun.indexOf(g) > -1; });
        var gunAd = gun.length === 7 ? 'Her gün' : ici ? 'Hafta içi' : gun.join(', ');
        var liste = saatler.length > 1 ? saatler.slice(0, -1).join(', ') + ' ve ' + saatler[saatler.length - 1] : saatler[0];
        var son2 = +liste.slice(-2, -1) ; var ek = /00$/.test(liste) ? "'da" : "'da";
        cikti.textContent = gunAd + ' ' + liste + ek + ' hatırlatacağız.';
      }
      kap.addEventListener('click', function (e) { if (e.target.closest('.karo')) setTimeout(yaz, 0); });
      kap.addEventListener('change', yaz); yaz();
    });
  }
  /* 4 · Etkinlik takvimi süzgeci + tek hedef (R10) */
  function takvimKur() {
    hepsi('[data-takvim]').forEach(function (kap) {
      var sec = hepsi('select[data-suz]', kap), bos = kap.querySelector('[data-takvim-bos]');
      function suz() {
        var kosul = {}; sec.forEach(function (s) { kosul[s.getAttribute('data-suz')] = s.value; });
        var gorunen = 0;
        hepsi('.etkinlik-kart', kap).forEach(function (k) {
          var uy = Object.keys(kosul).every(function (a) { var v = kosul[a]; if (!v) return true; return (' ' + (k.getAttribute('data-' + a) || '') + ' ').indexOf(' ' + v + ' ') > -1; });
          k.hidden = !uy; if (uy) gorunen++;
        });
        hepsi('.ay-grup', kap).forEach(function (g) { g.hidden = !hepsi('.etkinlik-kart', g).some(function (k) { return !k.hidden; }); });
        if (bos) bos.hidden = gorunen > 0;
      }
      sec.forEach(function (s) { s.addEventListener('change', suz); });
      hepsi('[data-suz-temizle]', kap).forEach(function (b) { b.addEventListener('click', function () { sec.forEach(function (s) { s.value = ''; }); suz(); }); });
      suz();
    });
    d.addEventListener('click', function (e) {
      var h = e.target.closest('button[data-hedef]'); if (!h) return; /* yalnız hedef düğmeleri; kartlardaki data-hedef süzgeç özniteliği hariç (2026-12-11 acil düzeltme) */
      e.preventDefault(); e.stopPropagation();
      var ad = h.getAttribute('data-hedef'), ac = h.getAttribute('aria-pressed') !== 'true';
      hepsi('button[data-hedef]').forEach(function (x) {
        var benim = x.getAttribute('data-hedef') === ad && ac;
        x.setAttribute('aria-pressed', benim ? 'true' : 'false');
        x.innerHTML = benim ? ik('check') + ' Hedefin' : ik('bullseye') + ' Hedefim yap';
        var k = x.closest('.etkinlik-kart'); if (k) k.classList.toggle('hedef', benim);
      });
    }, true);
  }
  /* 5 · Küçük etkileşimler: geri bildirim, katılımcı şeridi, tepki, check-in, oynat/duraklat */
  function ufakKur() {
    d.addEventListener('click', function (e) {
      var g = e.target.closest('[data-durum-git]');
      if (g) { e.preventDefault(); durumGit(g, g.getAttribute('data-durum-git')); }
      var gb = e.target.closest('.geri-bildirim .simge-dugme');
      if (gb) hepsi('.simge-dugme', gb.parentNode).forEach(function (x) { x.setAttribute('aria-pressed', x === gb && gb.getAttribute('aria-pressed') !== 'true' ? 'true' : 'false'); });
      var dr = e.target.closest('.ks-daralt');
      if (dr) { var s = dr.closest('.katilim-serit'), dar = s.classList.toggle('dar'); dr.setAttribute('aria-expanded', dar ? 'false' : 'true'); dr.setAttribute('aria-label', dar ? 'Şeridi genişlet' : 'Şeridi daralt'); }
      var tp = e.target.closest('[data-tepki]');
      if (tp) {
        var kap = tp.closest('[data-tepki-kap]') || tp.parentNode.parentNode, b = kap.querySelector('.tepki-balon');
        if (b) { b.innerHTML = tp.innerHTML + ' gönderildi'; b.hidden = false; clearTimeout(b._t); b._t = setTimeout(function () { b.hidden = true; }, 2000); }
      }
      var ck = e.target.closest('[data-checkin-kaydet]');
      if (ck) {
        var p = ck.closest('[data-checkin]'), y = hepsi('.karo[aria-pressed="true"]', p).map(function (k) { return k.getAttribute('data-v'); });
        var sev = (y.indexOf('az') > -1 || y.indexOf('yorgun') > -1) ? 'r2-hafif' : (y.indexOf('iyi') > -1 && y.indexOf('dinc') > -1) ? 'r2-guclu' : 'r2-normal';
        if (y.length < 2) return;
        durumGit(ck, sev); p.hidden = true;
      }
      var gz = e.target.closest('[data-gizle]');
      if (gz) { var h = gz.closest(gz.getAttribute('data-gizle')); if (h) h.hidden = true; }
    });
    d.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      hepsi('.yan-panel[data-panel]').forEach(function (p) { if (!p.hidden && !p.hasAttribute('data-d')) p.hidden = true; });
      if (kok.FIT_MENTOR) kok.FIT_MENTOR.kapat();
    });
  }

  /* 6 · DADA MENTOR — Gastro / Diet / Gourmet'teki yüzen kart (REVİZE 7, 2026-12-11 · kabuk)
     Referans (canlıdan, headless tıklandı): dadagastro.com · dadadiet.com · dadagourmet.com sol alttaki
     "Mentör" düğmesine basınca SAĞDAN PANEL AÇILMAZ; düğme yerinde, sol altta 360px'lik koyu bir karta
     büyür: üstte "MENTOR" etiketi + küçült (−) düğmesi, arkada Mentör videosu, altta "DadaMentor" kimliği,
     "Pro pakette" + "Yakında" rozetleri, tek cümlelik balon, açıklama ve tek eylem ("Üye ol"). Sohbet yok.
     Esc ve küçült düğmesi kartı kapatır, odak Mentör düğmesine döner. Dışarı tıklama kapatmaz (kaynakta da öyle).
     Eski sağ panelin sohbet durumları (r3-yaziyor, r3-yanit …) kaldırıldı; FIT_MENTOR.ac/kapat/durum yüzeyi
     korunur: [data-mentor-ac] düğmeleri, ?durum=r3-* ve stil sayfasındaki durum şeridi kartı açar/kapatır.
     Video: assets/medya/mentor-panel.mp4 (Gastro'nun /kabuk/mentor/mentor-panel.mp4 dosyasının kopyası). */
  var SAYFA = (d.body.getAttribute('data-fit-page') || kok.location.pathname.split('/').pop().replace('.html', '') || '');
  var mentor = { el: null, fab: null, acik: false };
  /* kanon hesap ekranları (kabuk betiği yüklenmez) yalnızca girişliyken görülür */
  function girisli() { return d.body.classList.contains('is-auth') || !kok.FIT_SHELL || /[?&]auth=1/.test(ARA); }
  function mentorKur() {
    if (SAYFA === 'antrenman-ekrani-v1' || d.body.hasAttribute('data-mentor-yok')) return;   /* antrenman ekranında gizli */
    var f = d.createElement('button'); f.type = 'button'; f.className = 'mentor-fab'; f.id = 'mentorFab';
    f.setAttribute('aria-label', 'Mentör kartını aç'); f.setAttribute('aria-expanded', 'false'); f.setAttribute('aria-controls', 'mentorKart');
    f.innerHTML = ik('compass') + '<span>Mentör</span>';
    var uye = girisli();
    var cta = uye ? '<a class="dm-cta" href="pro-v1.html">Pro’yu incele</a>'
                  : '<a class="dm-cta" href="fit-giris.html?tab=kayit&amp;return=' + encodeURIComponent(kok.location.pathname.split('/').pop() || 'dadafit-hub-v1.html') + '" rel="nofollow">Üye ol</a>';
    var k = d.createElement('aside'); k.className = 'dm-kart'; k.id = 'mentorKart'; k.hidden = true;
    k.setAttribute('aria-label', 'DadaMentor');
    k.innerHTML = '<div class="dm-medya" aria-hidden="true"><div class="dm-atmos"></div>' +
        '<video muted loop playsinline preload="none" data-mentor-video="assets/medya/mentor-panel.mp4"></video></div>' +
      '<div class="dm-perde" aria-hidden="true"></div>' +
      '<div class="dm-ust"><span class="dm-etiket">' + ik('comment-dots') + ' Mentor</span>' +
        '<button class="dm-kucult" type="button" aria-label="Mentör kartını küçült">' + ik('minus') + '</button></div>' +
      '<div class="dm-govde">' +
        '<div class="dm-kimlik"><span class="dm-av">' + ik('compass') + '</span><span class="dm-kim">' +
          '<span class="dm-ad"><span class="bd">Dada</span><span class="sf">Mentor</span></span>' +
          '<span class="dm-rozetler"><span class="dm-pro">' + ik('crown') + ' Pro pakette</span><span class="dm-yakinda">Yakında</span></span>' +
        '</span></div>' +
        '<div class="dm-balon">Antrenmanında sana yol gösteren kişisel rehberin.</div>' +
        '<p class="dm-ipucu">Bugün hangi antrenmanı yapacağını, programına nasıl devam edeceğini ve haftalık planını Mentör’le kurarsın.</p>' +
        '<div class="dm-sira">' + cta + '</div>' +
      '</div>';
    d.body.appendChild(f); d.body.appendChild(k); mentor.el = k; mentor.fab = f;
    f.addEventListener('click', function () { ac(); });
    k.querySelector('.dm-kucult').addEventListener('click', function () { kapat(); });
    d.addEventListener('click', function (e) {
      var a = e.target.closest('[data-mentor-ac]'); if (!a) return;
      e.preventDefault(); ac();
    });
    var q = qs('durum').split(',').filter(function (x) { return /^r3-/.test(x); })[0];
    if (q && q !== 'r3-kapali') ac(true);
  }
  function ac(sessiz) {
    if (!mentor.el || mentor.acik) return;
    var k = mentor.el, f = mentor.fab, r = f.getBoundingClientRect();
    /* kart, düğmenin durduğu yerden büyür: aynı sol kenar, aynı dip çizgisi */
    if (r.width) {
      var dip = Math.round(kok.innerHeight - r.bottom);
      k.style.left = Math.round(r.left) + 'px'; k.style.bottom = dip + 'px';
      k.style.maxHeight = Math.max(280, kok.innerHeight - dip - 16) + 'px';
    }
    k.hidden = false; mentor.acik = true;
    d.body.classList.add('mentor-acik'); f.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(function () { k.classList.add('is-acik'); });
    var v = k.querySelector('video');
    if (v && !v.getAttribute('src')) v.setAttribute('src', v.getAttribute('data-mentor-video'));
    if (v && !(kok.matchMedia && kok.matchMedia('(prefers-reduced-motion: reduce)').matches)) { var o = v.play(); if (o && o.catch) o.catch(function () {}); }
    if (!sessiz) k.querySelector('.dm-kucult').focus({ preventScroll: true });
  }
  function kapat() {
    if (!mentor.el || !mentor.acik) return;
    var k = mentor.el; mentor.acik = false;
    k.classList.remove('is-acik'); k.hidden = true;
    var v = k.querySelector('video'); if (v) v.pause();
    d.body.classList.remove('mentor-acik'); mentor.fab.setAttribute('aria-expanded', 'false');
    mentor.fab.focus({ preventScroll: true });
  }
  kok.FIT_MENTOR = { ac: function () { ac(); }, kapat: kapat, durum: function (ad) { if (ad === 'kapali') return kapat(); ac(); } };
  /* KABUK · DİL POP-UP'I (REVİZE 11, 2026-12-11 · kabuk agent)
     Yalnız gömülü kabuklu fit-*.html sayfalarında çalışır (fit-shell.js <script>'i yokken; FIT_SHELL nesnesi orada da tanımlı olduğundan ona bakılmaz); *-v1 sayfalarında
     aynı davranış fit-shell.js'in "DİL SEÇİCİ" bloğundadır. Gastro'daki gibi: düğme seçili dili ("TR")
     gösterir, menü dar açılır (TR·EN·DE·RU·ES). Türkçe dışı dil seçilince sahte geçiş yapılmaz, "Bu sayfa
     henüz … yayımlanmadı." notu belirir. Aç/kapa ve dışarı tıklama sayfanın gömülü `acKapa('.tb-lang', …)`
     satırında; burası klavyeyi (↑/↓/Home/End, Esc odağı düğmeye döndürür, Tab kapatır), notu ve çekmecedeki
     dil listesini bağlar. */
  function dilKur() {
    if (d.querySelector('script[src*="fit-shell.js"]')) return;   /* *-v1 sayfaları: davranış fit-shell.js'te */
    var AD = { en: 'İngilizce', de: 'Almanca', ru: 'Rusça', es: 'İspanyolca' };
    function not(n, kod) {
      if (!n) return;
      if (!AD[kod]) { n.hidden = true; return; }
      n.querySelector('span').textContent = 'Bu sayfa henüz ' + AD[kod] + ' yayımlanmadı.';
      n.hidden = false; n.classList.add('is-vurgu');
    }
    var kap = d.getElementById('tbLang'), btn = d.getElementById('tbLangBtn'), menu = d.getElementById('tbLangMenu');
    if (kap && btn && menu) {
      var dn = d.getElementById('tbLangNote');
      var kalem = function () { return hepsi('[role="menuitemradio"]', menu); };
      var acik = function () { return kap.classList.contains('open'); };
      var kapa = function (geri) { kap.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); if (dn) dn.hidden = true; if (geri) btn.focus(); };
      var odak = function () { var k = menu.querySelector('[aria-checked="true"]') || kalem()[0]; if (k) k.focus(); };
      btn.addEventListener('click', function (e) { if (dn) dn.hidden = true; if (acik() && e.detail === 0) odak(); });
      btn.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        e.preventDefault(); if (!acik()) btn.click(); odak();
      });
      menu.addEventListener('click', function (e) {
        e.stopPropagation();
        var b = e.target.closest('[role="menuitemradio"]'); if (!b) return;
        if (b.getAttribute('data-lang') === 'tr') kapa(true); else not(dn, b.getAttribute('data-lang'));
      });
      menu.addEventListener('keydown', function (e) {
        var l = kalem(), i = l.indexOf(d.activeElement), n = null;
        if (e.key === 'ArrowDown') n = l[(i + 1) % l.length];
        else if (e.key === 'ArrowUp') n = l[(i - 1 + l.length) % l.length];
        else if (e.key === 'Home') n = l[0];
        else if (e.key === 'End') n = l[l.length - 1];
        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); kapa(true); return; }
        else if (e.key === 'Tab') { kapa(false); return; }
        if (n) { e.preventDefault(); n.focus(); }
      });
      d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && acik() && kap.contains(d.activeElement)) kapa(true); });
    }
    var dl = d.getElementById('drawerLang');
    if (dl) {
      var tg = dl.querySelector('.drawer-lang-toggle'), dln = dl.querySelector('.tb-lang-note');
      if (tg) tg.addEventListener('click', function () { var a = dl.classList.toggle('open'); tg.setAttribute('aria-expanded', a ? 'true' : 'false'); });
      hepsi('.drawer-lang-list [role="menuitemradio"]', dl).forEach(function (b) {
        b.addEventListener('click', function () {
          if (b.getAttribute('data-lang') === 'tr') { if (dln) dln.hidden = true; dl.classList.remove('open'); if (tg) tg.setAttribute('aria-expanded', 'false'); return; }
          not(dln, b.getAttribute('data-lang'));
        });
      });
    }
  }

  /* 7 · Yüzen düğmeler imzanın üstüne binmez; mesaj düğmesi varsa Mentor onun üstünde durur */
  function sohbetKur() {
    /* Sağ alttaki antrenör sohbeti düğmesi her sayfada durur. Üyede fit-mesaj.js kendi düğmesini kurar;
       ziyaretçide (ve o betiğin yüklenmediği sayfalarda) aynı yerde, ne olduğunu söyleyen küçük bir kutu açar. */
    if (SAYFA === 'antrenman-ekrani-v1' || SAYFA === 'mesajlarim-v1') return;
    setTimeout(function () {
      var m = d.getElementById('msjFab');
      if (m) { if (m.tagName === 'A' && !m.getAttribute('aria-label')) m.setAttribute('aria-label', 'Antrenör sohbeti — henüz antrenörün yok, antrenörlere göz at'); return; }
      var b = d.createElement('button'); b.type = 'button'; b.id = 'msjFab'; b.className = 'msj-fab'; b.setAttribute('aria-label', 'Antrenör sohbeti'); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'sohbetKutu'); b.innerHTML = ik('comment-dots');
      var k = d.createElement('div'); k.className = 'sohbet-kutu'; k.id = 'sohbetKutu'; k.hidden = true; k.setAttribute('role', 'dialog'); k.setAttribute('aria-label', 'Antrenör sohbeti');
      var uye = d.body.classList.contains('is-auth');
      k.innerHTML = '<h3>Antrenör sohbeti</h3><p>' + (uye ? 'Antrenörünle yazışmaların burada açılır. Henüz bir antrenörün yoksa listeden seçebilirsin.' : 'Antrenörünle buradan yazışırsın. Sohbet, giriş yapıp bir antrenörle çalışmaya başladığında açılır.') + '</p><div class="sk-sira">' +
        (uye ? '<a class="btn btn-primary" href="mesajlarim-v1.html">Mesajlarım</a>' : '<a class="btn btn-primary" href="fit-giris.html?return=mesajlarim-v1.html">Giriş Yap</a>') + '<a class="btn btn-ghost" href="antrenorler-v1.html">Antrenörlere Göz At</a></div>';
      d.body.appendChild(b); d.body.appendChild(k);
      function kapa() { k.hidden = true; b.setAttribute('aria-expanded', 'false'); }
      b.addEventListener('click', function () { k.hidden = !k.hidden; b.setAttribute('aria-expanded', k.hidden ? 'false' : 'true'); });
      d.addEventListener('click', function (e) { if (!k.hidden && !k.contains(e.target) && !b.contains(e.target)) kapa(); });
      d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !k.hidden) { kapa(); b.focus(); } });
    }, 350);
  }
  function yuzenKur() {
    function gorunur(e) { if (!e || e.hidden) return false; var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).display !== 'none'; }
    function olc() {
      var H = kok.innerHeight, W = kok.innerWidth;
      var fab = d.getElementById('mentorFab'), msj = d.getElementById('msjFab'), ust = d.querySelector('.to-top');
      /* çerez şeridi açıksa: yan panelin yazı alanı altında kalmasın; Mentör hapı şeridin üstüne çıkar */
      var cerez = d.getElementById('cookieBanner'), pay = 0, solKalk = 0;
      if (cerez && cerez.classList.contains('show') && gorunur(cerez)) { var cr = cerez.getBoundingClientRect();
        if (cr.top < H && (W <= 640 || cr.right > W - 380)) pay = Math.round(H - cr.top);
        if (fab && gorunur(fab)) { fab.style.bottom = ''; var fb = parseFloat(getComputedStyle(fab).bottom) || 22; if (cr.left < 260 && cr.top < H - fb + 4) fab.style.bottom = Math.round(H - cr.top + 12) + 'px'; } }
      else if (fab) fab.style.bottom = '';
      d.body.style.setProperty('--cerez-pay', pay + 'px');
      /* ALT BİLGİDE (2026-12-11 · uikit · dadagastro.com /kabuk/mentor.js birebir): yüzen düğmeler footer'da
         KALKMAZ (eski "imza kalkışı" kullanıcı revizesiyle kaldırıldı). Mentör, sayfanın dibine 260px kala
         `foot-hide` ile aşağı kayıp kaybolur (kaydırılabilir boy > 320 iken); sağ sütun (sohbet · yukarı)
         yerinde kalır. Geçiş: fit-uikit.css §6. */
      var en = d.documentElement.scrollHeight - H, y = kok.scrollY || d.documentElement.scrollTop || 0;
      if (fab) fab.classList.toggle('foot-hide', en > 320 && en - y < 260);
      /* sona ≤120px: sohbet FAB'ı ≤1024'te imza/telif satırını örtmesin (dadadiet.com `dg-sonda`, kenar-dugmeler.js) */
      d.documentElement.classList.toggle('fit-sonda', en - y <= 120);
      d.body.style.setProperty('--imza-kalk', '0px');
      d.body.style.setProperty('--imza-kalk-sol', '0px');
    }
    kok.addEventListener('scroll', olc, { passive: true }); kok.addEventListener('resize', olc);
    olc(); setTimeout(olc, 400); setTimeout(olc, 1500); setTimeout(olc, 3500);
    if (kok.MutationObserver) { var mo = new MutationObserver(function () { setTimeout(olc, 60); setTimeout(olc, 500); }); var cb = d.getElementById('cookieBanner'); if (cb) mo.observe(cb, { attributes: true, attributeFilter: ['class', 'hidden', 'style'] }); mo.observe(d.body, { childList: true }); }
  }
  /* 8 · Mentor durum şeridi (stil sayfası): [data-mentor-durum] */
  function seritKur() {
    d.addEventListener('click', function (e) {
      var t = e.target.closest('[data-mentor-durum]'); if (!t) return;
      hepsi('[data-mentor-durum]', t.parentNode).forEach(function (x) { x.setAttribute('aria-selected', x === t ? 'true' : 'false'); });
      kok.FIT_MENTOR.durum(t.getAttribute('data-mentor-durum'), t.getAttribute('data-baglam') || '');
    });
  }
  /* 9 · Yan paneller gövdeye taşınır (üst öğenin transform/filter'ı fixed'i bozmasın);
        [data-durum-panel="x y"] paneli, şeritte x ya da y durumu seçilince açılır. */
  function panelKur() {
    hepsi('.yan-panel[data-panel]').forEach(function (p) { d.body.appendChild(p); });
    function uygula(ad) { hepsi('[data-durum-panel]').forEach(function (p) { p.hidden = (' ' + p.getAttribute('data-durum-panel') + ' ').indexOf(' ' + ad + ' ') < 0; }); }
    d.addEventListener('click', function (e) { var t = e.target.closest('.durum-serit [data-durum]'); if (t) uygula(t.getAttribute('data-durum')); });
    qs('durum').split(',').forEach(function (x) { if (/^r\d+p?-/.test(x) && d.querySelector('[data-durum-panel~="' + x + '"]')) uygula(x); });
    d.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[role="button"][data-ac]')) { e.preventDefault(); e.target.click(); } });
    if (qs('okunakli') === '1') d.body.classList.add('okunakli');
    /* [data-goster-on="r6- r7-"]: yalnız inceleme kipinde ya da adresteki durum bu öneklerden biriyle başlıyorsa görünür. */
    var ink = d.documentElement.classList.contains('inceleme'), dq = qs('durum').split(',');
    hepsi('[data-goster-on]').forEach(function (e) {
      var on = e.getAttribute('data-goster-on').split(' ');
      e.hidden = !(ink || dq.some(function (x) { return on.some(function (p) { return p && x.indexOf(p) === 0; }); }));
    });
  }
  /* ZEBRA (2026-12-11 · v2 · canlı Dada Diyet / Dada Gastro ölçüsüne göre — kanon `.zebra>.bolum:nth-of-type`)
     Ölçülen kural (headless, 1440 + 390): iki ton var, --kagit #fff ve --zemin #f9f9f9; başka ton YOK.
       · Hero/banner sayılmaz. Hero'dan sonraki bantlar SIRAYLA boyanır: 1. açık, 2. zemin, 3. açık …
       · Kendi zemini olan bant (görselli, koyu, renkli şerit) SIRADA YER TUTAR ama rengini korur
         (Diyet ana sayfa: …zemin · [Gourmet bandı] · zemin · açık …).
       · Liste/süzme sayfasında hero'ya binen ilk panel ZEMİNDİR (Diyet /diyetisyenler, Gastro /tarifler, /sefler);
         sıra oradan almaşık sürer.
       · Hesap/profil: kimlik bandı ve hemen altındaki modül gövdesi aynı zemin yüzeyidir (Diyet diyetisyen profili);
         sonraki bant açıktır.
       · Bant dolgusu üst = alt = --sec-pad (74 · 390'da 44), bantlar arası boşluk 0. Hero'ya binen ilk panelin
         üst dolgusu ve kimlik bandına bitişik gövdenin dolgusu sayfanın kendi değeridir (canlıda da öyle).
     Fit eki: 200 px'ten kısa şerit (arama/kontrol şeridi, sekme rayı) bir önceki bandın rengini alır, sırayı ilerletmez. */
  function zebraKur() {
    var m = d.querySelector('main'); if (!m) return;
    var KIMLIK = /(^|\s)(kimlik-bant|fp-profil|pf-top)(\s|$)/;
    var HERO = /(^|\s)(lib-top|bant|cp-top|kp-top|chl-hero|pd-hero|fs-top|ol-top|ed-top|arama-hero|giris-hero|ke-top|df-top|at-ust|sb-top|sd-ust-bolum|ks-detay-top|rd-top)(\s|$)/;
    var SUZME = '.fgroup, .lib-sort, .lib-filters, .lst-main, .lst-side, .mkl-filters, [class*="suzme"]';   /* liste/süzme düzeni (yapısal; yorum süzgeci gibi iç filtreler sayılmaz) */
    var SINIF = ['zebra-a', 'zebra-b', 'zebra-pt', 'zebra-pb'];
    function seffaf(c) { return c.backgroundImage === 'none' && (c.backgroundColor === 'transparent' || /^rgba\(\d+, \d+, \d+, 0\)$/.test(c.backgroundColor)); }
    function acikMi(c) {
      if (c.backgroundImage !== 'none') return false; if (seffaf(c)) return true;
      var x = /^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/.exec(c.backgroundColor); if (!x) return false;
      if (x[4] != null && +x[4] < 1) return +x[4] < 0.05;
      var r = +x[1], g = +x[2], b = +x[3];
      return Math.min(r, g, b) >= 238 && Math.max(r, g, b) - Math.min(r, g, b) <= 6;
    }
    function gorunur(k) { if (!k.offsetHeight || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(k.tagName)) return false; var p = getComputedStyle(k).position; return p !== 'fixed' && p !== 'absolute'; }
    function tam(k) { return k.getBoundingClientRect().width >= m.clientWidth * 0.94; }
    /* main'in çocuklarını bantlara açar: kendi zemini olmayan, içinde iki ya da daha çok tam genişlik blok taşıyan sarmalayıcı açılır. */
    function bantlar(kap) {
      var o = [];
      [].forEach.call(kap.children, function (k) {
        if (!gorunur(k)) return;
        /* şeffaf yüzen kart sarmalayıcıları bant değildir (kabuk dikişi de onları atlar); ≤640'ta tam genişliğe ulaşıp
           zemin boyası almasınlar — challenge-v1 390'da iki panel a/b boyanıyordu, 1440'ta dar oldukları için boyanmıyordu */
        if (k.matches('.fit-band-panel, .fp-gate')) return;
        var ic = [].filter.call(k.children, function (z) { return gorunur(z) && tam(z); });
        /* Hesap/profil modül gövdesi: görünen sekme panelinde iki ya da daha çok tam genişlik blok varsa her biri bant olur
           (ilki kimlik yüzeyinde kalır, sonrakiler almaşır — Diyet diyetisyen profili: kimlik F + gövde F → sonraki bant W). */
        if (k.classList.contains('modul-govde')) {
          var gc = [].filter.call(k.children, gorunur), pn = gc.length === 1 && gc[0].classList.contains('fit-pane') ? gc[0] : null;
          var pc = pn ? [].filter.call(pn.children, function (z) { return gorunur(z) && tam(z); }) : [];
          if (pc.length >= 2 && pc.length === [].filter.call(pn.children, gorunur).length && pc.every(function (z) { return z.tagName === 'SECTION'; })) { o.push.apply(o, pc); return; }
        }
        if (!HERO.test(k.className) && !KIMLIK.test(k.className) && seffaf(getComputedStyle(k)) && ic.length >= 2 && tam(k)) o.push.apply(o, bantlar(k)); else o.push(k);
      });
      return o;
    }
    function uygula() {
      hepsi('.' + SINIF.join(',.'), m).forEach(function (e) { e.classList.remove.apply(e.classList, SINIF); });
      var liste = bantlar(m).filter(tam).map(function (s) { return { s: s, c: getComputedStyle(s) }; });
      /* Baştaki hero dizisi sayılmaz: hero sınıfı, kendi zemini, h1 taşıyan açık üst bant (salon/etkinlik detay, açık
         challenge başlığı — Gastro tarif detayındaki .rd-top gibi) ve aralarındaki kısa şeritler (kırıntı şeridi). */
      var bas = 0, sonHero = -1;
      for (var j = 0; j < liste.length; j++) {
        var q = liste[j];
        if (KIMLIK.test(q.s.className)) break;
        if (HERO.test(q.s.className) || !acikMi(q.c) || q.s.querySelector('h1')) { sonHero = j; continue; }
        if (q.s.offsetHeight < 200 && j + 1 < liste.length) continue;
        break;
      }
      bas = sonHero + 1;
      function suzmeMi(s) { return !!s.querySelector(SUZME); }
      var sira = null, son = null, kimlikSonrasi = false, ilk = true;
      for (var i = bas; i < liste.length; i++) {
        var o = liste[i], s = o.s, c = o.c;
        if (sira === null) {                                         /* başlangıç rengi */
          if (KIMLIK.test(s.className)) { o.renk = 1; o.tur = 'kimlik'; son = 1; sira = 1; kimlikSonrasi = true; s.classList.add('zebra-b'); continue; }
          sira = suzmeMi(s) ? 1 : 0;
        }
        if (!acikMi(c) || s.querySelector(':scope > iframe, :scope > [class*="map"] > iframe')) { o.tur = 'dis'; son = null; sira = 1 - sira; ilk = false; continue; }
        /* data-zebra="devam": bant bir öncekinin rengini alır, sırayı çevirmez (ör. arama boş sonuç + öneri bölümü tek yüzey; Gastro /ara) */
        if (s.getAttribute('data-zebra') === 'devam' && son != null) { o.tur = 'bant'; o.devam = true; o.renk = son; o.ilk = ilk; o.kimlikSonrasi = kimlikSonrasi; s.classList.add(son ? 'zebra-b' : 'zebra-a'); sira = 1 - son; ilk = false; kimlikSonrasi = false; continue; }
        if (s.offsetHeight < 200) { o.tur = 'serit'; o.renk = son == null ? sira : son; s.classList.add(o.renk ? 'zebra-b' : 'zebra-a'); continue; }
        o.tur = 'bant'; o.renk = sira; o.ilk = ilk; o.kimlikSonrasi = kimlikSonrasi;
        s.classList.add(sira ? 'zebra-b' : 'zebra-a'); son = sira; sira = 1 - sira; ilk = false; kimlikSonrasi = false;
      }
      for (var h = 0; h < bas; h++) liste[h].tur = 'hero';
      kok.__zebraBant = liste;   /* ölçüm/denetim betikleri için (salt okunur): {s: öğe, tur: hero|kimlik|bant|serit|dis, renk, ilk} */
      /* dolgu: bant üst = alt = --sec-pad (ilk panelin üstü ve kimliğe bitişik gövde hariç) — yalnız SECTION bantlarında */
      var P = parseFloat(getComputedStyle(d.documentElement).getPropertyValue('--sec-pad')) || 74;
      liste.forEach(function (o) {
        if (o.tur !== 'bant' || o.s.tagName !== 'SECTION') return;
        if (!o.ilk && !o.kimlikSonrasi && parseFloat(o.c.paddingTop) < P - 1) o.s.classList.add('zebra-pt');   /* kimliğe bitişik gövdenin üstü sayfanın kendi değeri */
        if (parseFloat(o.c.paddingBottom) < P - 1) o.s.classList.add('zebra-pb');
      });
      bolumBosluk(liste);   /* zebra dolgusundan SONRA: yalnız hâlâ eksik kalanı tamamlar */
    }
    var t; function sonra() { clearTimeout(t); t = setTimeout(uygula, 200); }
    uygula(); kok.addEventListener('load', function () { setTimeout(uygula, 300); }); kok.addEventListener('resize', sonra);
    d.addEventListener('click', function () { setTimeout(uygula, 300); });
  }
  /* BÖLÜM İÇ BOŞLUĞU (2026-12-11 · kesin kural): hiçbir kutu, kart, info/uyarı bloğu ya da metin bir bölümün üst/alt
     sınırına yaklaşmaz; bölümün normal dolgusu her yerde korunur.
       · Bölüm = zemini aynı olan ardışık zebra bantları (görünen yüzey; aynı renkli iki bant arasındaki dikiş sınır değildir).
       · İçerik = görünen metin satırı, görsel/svg/form öğesi ve kendi zemini/kenarlığı/gölgesi olan kutu. Negatif marjla
         taşan ve absolute öğeler dahil; fixed öğeler, kapalı <details> içi ve taşma kırpmasıyla gizlenen kısım hariç.
       · Hedef: --sec-pad (74 · ≤640'ta 44). Hero'dan sonraki ilk panelin üstü Gastro liste ölçüsü: 38 · ≤640'ta 24.
       · Muaf (bilinçli): hero'nun kendisi, kendi zeminli ince şerit ve harita/görsel bandı (zebra 'dis').
     Eksik kalan kadar dolgu bölümün ilk bandının üstüne / son bandının altına satır içi eklenir ([data-bb]). */
  function bolumBosluk(liste) {
    var m = d.querySelector('main'); if (!m || !liste || !liste.length) return;
    hepsi('[data-bb]').forEach(function (e) { e.removeAttribute('data-bb'); (e.__bbOrj || []).forEach(function (o) { if (o[1]) e.style.setProperty(o[0], o[1], o[2]); else e.style.removeProperty(o[0]); }); });
    var P = parseFloat(getComputedStyle(d.documentElement).getPropertyValue('--sec-pad')) || 74;
    var PI = kok.matchMedia && kok.matchMedia('(max-width: 640px)').matches ? 24 : 38;
    var REP = /^(IMG|SVG|VIDEO|CANVAS|IFRAME|INPUT|SELECT|TEXTAREA|BUTTON|PICTURE)$/i;
    function seffaf(c) { return c.backgroundImage === 'none' && (c.backgroundColor === 'transparent' || /, 0\)$/.test(c.backgroundColor)); }
    var govde = getComputedStyle(d.body).backgroundColor;
    function zemin(e, i) { var c = getComputedStyle(e); return c.backgroundImage !== 'none' ? 'gorsel' + i : seffaf(c) ? govde : c.backgroundColor; }
    var kos = [];
    liste.forEach(function (o, i) { var z = zemin(o.s, i), s = kos[kos.length - 1]; if (s && s.z === z) s.b.push(o); else kos.push({ z: z, b: [o] }); });
    /* zemin bölüm zemininden GÖRÜNÜR biçimde farklı mı: yarı saydam zemin bölüm rengi üstüne karıştırılır; kanal farkı ≤3 ise
       aynı sayılır (ör. arama sekme rayı rgba(255,255,255,.93) beyaz panelde kutu değildir) */
    function rgb(x) { var m = /rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)/.exec(x || ''); return m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]] : null; }
    function farkli(bg, z) { var a = rgb(bg), b = rgb(z); if (!a || !b) return true;
      return [0, 1, 2].some(function (i) { return Math.abs(a[3] * a[i] + (1 - a[3]) * b[i] - b[i]) > 3; }); }
    function uc(bant, z) {   /* bandın görünen içeriğinin en üst / en alt kenarı (sayfa koordinatı) */
      var r0 = bant.getBoundingClientRect(), ust = 1e9, alt = -1e9, sy = kok.pageYOffset;
      function koy(t, b, k) { t = Math.max(t, k[0]); b = Math.min(b, k[1]); if (b - t < 1) return; ust = Math.min(ust, t); alt = Math.max(alt, b); }
      /* dy: atadan gelen saf kaydırma (açılış animasyonu translateY) — ölçüm animasyon bitmiş yerleşime göre yapılır */
      (function gez(e, k, dy) {
        var c = getComputedStyle(e), tm = /^matrix\(1, 0, 0, 1, [-\d.e]+, ([-\d.e]+)\)$/.exec(c.transform); if (tm) dy += +tm[1];
        if (c.display === 'none' || c.position === 'fixed' || c.visibility === 'hidden' && !e.children.length) return;
        if (e.tagName === 'DETAILS' && !e.open) { var sm = e.querySelector(':scope > summary'); if (sm) gez(sm, k, dy); return; }
        if (+c.opacity === 0) return;
        var q0 = e.getBoundingClientRect(), q = { top: q0.top - dy, bottom: q0.bottom - dy, width: q0.width, height: q0.height }, kirpar = c.overflowX !== 'visible' || c.overflowY !== 'visible' || c.clipPath !== 'none';
        if (e !== bant && kirpar && (!q.width || !q.height)) return;   /* kapalı akordeon (yükseklik 0 + overflow:hidden) */
        if (e !== bant && q.width && q.height) {
          if (c.position === 'absolute' && q.width >= r0.width * 0.95 && q.height >= r0.height * 0.9) return;   /* zemin/dekor katmanı */
          if (c.visibility === 'visible') {
            if (REP.test(e.tagName) || c.backgroundImage !== 'none' || (!seffaf(c) && farkli(c.backgroundColor, z)) || c.boxShadow !== 'none') koy(q.top + sy, q.bottom + sy, k);
            else {   /* yalnız kenarlık: yalnız çizilen kenar sayılır (üst çizgili ayraç bölümün altına "değmez") */
              var kn = function (y) { return parseFloat(c['border' + y + 'Width']) > 0 && !/, 0\)$|transparent/.test(c['border' + y + 'Color']); };
              if (kn('Left') || kn('Right')) koy(q.top + sy, q.bottom + sy, k);
              else { if (kn('Top')) koy(q.top + sy, q.top + sy + parseFloat(c.borderTopWidth), k); if (kn('Bottom')) koy(q.bottom + sy - parseFloat(c.borderBottomWidth), q.bottom + sy, k); }
            }
          }
          if (kirpar) k = [Math.max(k[0], q.top + sy), Math.min(k[1], q.bottom + sy)];
        }
        if (/^svg$/i.test(e.tagName)) return;
        for (var n = e.firstChild; n; n = n.nextSibling) {
          if (n.nodeType === 1) gez(n, k, dy);
          else if (n.nodeType === 3 && c.visibility === 'visible' && n.textContent.trim()) { var rg = d.createRange(); rg.selectNodeContents(n); var t = rg.getBoundingClientRect(); if (t.width && t.height) koy(t.top - dy + sy, t.bottom - dy + sy, k); }
        }
      })(bant, [-1e9, 1e9], 0);
      return [ust, alt];
    }
    function ekle(e, y, px) {
      if (!e.__bbOrj) e.__bbOrj = ['padding-top', 'padding-bottom'].map(function (p) { return [p, e.style.getPropertyValue(p), e.style.getPropertyPriority(p)]; });
      e.style.setProperty('padding-' + y, (parseFloat(getComputedStyle(e).getPropertyValue('padding-' + y)) || 0) + px + 'px', 'important'); e.setAttribute('data-bb', '');
    }
    kos.forEach(function (k, i) {
      var ilkB = k.b[0], sonB = k.b[k.b.length - 1];
      if (k.b.every(function (o) { return o.tur === 'hero' || o.tur === 'dis'; })) return;
      var heroSonrasi = i > 0 && kos[i - 1].b.every(function (o) { return o.tur === 'hero'; });
      for (var tur = 0; tur < 3; tur++) {
        var z = k.z.indexOf('gorsel') === 0 ? '' : k.z, ust = 1e9, alt = -1e9, sy = kok.pageYOffset;
        k.b.forEach(function (o) { var u = uc(o.s, z); ust = Math.min(ust, u[0]); alt = Math.max(alt, u[1]); });
        if (ust >= 1e9) return;
        var top = ilkB.s.getBoundingClientRect().top + sy, bot = sonB.s.getBoundingClientRect().bottom + sy, is = false;
        var hu = heroSonrasi ? PI : P;
        if (ilkB.tur !== 'hero' && ilkB.tur !== 'dis' && ust - top < hu - 1) { ekle(ilkB.s, 'top', hu - (ust - top)); is = true; }
        if (sonB.tur !== 'hero' && sonB.tur !== 'dis' && bot - alt < P - 1) { ekle(sonB.s, 'bottom', P - (bot - alt)); is = true; }
        if (!is) break;
      }
    });
  }
  /* HESAP EKRANLARI · DEMO: bu ekranlar boş bir hesabın sabit görüntüsüdür (motorları makette yüklü değil). Demo açıkken
     sayaçlar ve "katıldığın challenge" alanı, demo deposundaki kayıtlardan hesaplanıp doldurulur. ÖRNEK VERİ. */
  function hesapDemoKur() {
    var dm, ch; try { if (kok.localStorage.getItem('dm_fit_demo_v1') !== '1') return; dm = JSON.parse(kok.localStorage.getItem('dm_fit') || '{}'); ch = JSON.parse(kok.localStorage.getItem('dm_fit_challenge_v1') || '{}').katilim || {}; } catch (e) { return; }
    d.body.classList.add('ornek');   /* ana sayfa: boş durumlar yerine "Örnek veri" etiketli dolu içerik */
    var g = dm.gecmis || []; if (!g.length) return;
    function gunAd(t) { return String(t || '').slice(0, 10); }
    var gunler = {}; g.forEach(function (x) { gunler[gunAd(x.tarihISO)] = 1; }); var aktifGun = Object.keys(gunler).length;
    var KAD = [['Yeni Başlayan', 0, 1], ['İlk Adım', 100, 7], ['Düzenli', 300, 20], ['Kararlı', 650, 45]], puan = g.length * 15 + 40, rozet = Math.min(8, 2 + Math.floor(aktifGun / 4));
    var kad = KAD.filter(function (k) { return puan >= k[1] && aktifGun >= k[2]; }).pop(), sonraki = KAD[KAD.indexOf(kad) + 1];
    var SAY = { 'Tamamlanan antrenman': g.length, 'Aktif program': dm.program ? 1 : 0, 'Kazanılan rozet': rozet, 'Challenge': Object.keys(ch).length, 'Toplam puan': puan, 'Aktif gün': aktifGun };
    hepsi('.sayac').forEach(function (s) { var l = s.querySelector('span'), b = s.querySelector('b'); if (l && b && SAY[l.textContent.trim()] != null) b.textContent = SAY[l.textContent.trim()]; });
    var DEMO = '';
    var a = d.getElementById('chmAktif');
    if (a && a.querySelector('.bos-durum')) {
      var h = '';
      function kart(ikon, ad, slug, satir, yuzde, not) { return '<div class="fp-card" style="margin-bottom:16px"><div class="ozet-bas"><h3><i class="fa-solid fa-' + ikon + '" aria-hidden="true"></i> ' + ad + '</h3><span class="fp-badge ok">Devam ediyor</span></div><p>' + satir + '</p><div class="fp-bar" role="img" aria-label="İlerleme yüzde ' + yuzde + '"><span style="width:' + yuzde + '%"></span></div><p class="fpx-note">' + not + DEMO + '</p><p style="margin-top:14px"><a class="btn btn-fit" href="challenge-v1.html?slug=' + slug + '">Challenge’a Git <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a></p></div>'; }
      if (ch['hareket-aliskanligi']) { var b0 = gunAd(ch['hareket-aliskanligi'].baslangic), gecen = Math.min(30, Math.round((Date.now() - new Date(ch['hareket-aliskanligi'].baslangic)) / 864e5) + 1), isaret = Object.keys(gunler).filter(function (x) { return x >= b0; }).length;
        h += kart('seedling', '30 Günde Hareket Alışkanlığı', 'hareket-aliskanligi', '<b>' + gecen + '. gün</b> · ' + isaret + ' gün işaretlendi · ayda 2 telafi hakkın duruyor', Math.round(isaret / 30 * 100), 'Alışkanlık: her gün 10–15 dakika. Günü işaretlemen yeterli.'); }
      if (ch['bin-tekrar']) { var b1 = gunAd(ch['bin-tekrar'].baslangic), tek = g.filter(function (x) { return gunAd(x.tarihISO) >= b1; }).reduce(function (t, x) { return t + ((x.metrik && x.metrik.tekrar) || 36); }, 0);
        h += kart('gauge-high', '21 Günde 1.000 Tekrar', 'bin-tekrar', '<b>' + tek + ' / 1.000 tekrar</b> · yalnız ölçülmüş kayıtlar sayılır', Math.min(100, Math.round(tek / 10)), 'Süreli hedef: antrenman sayfasında işaretlediğin her set buraya sayılır.'); }
      if (h) a.innerHTML = h;
    }
    var st = d.getElementById('rzStat');
    if (st) { var bl = st.querySelectorAll('.galeri-hap b'); if (bl[0] && bl[1]) { var top = (+bl[0].textContent || 0) + (+bl[1].textContent || 0); bl[0].textContent = rozet; bl[1].textContent = Math.max(0, top - rozet); } if (bl[3]) bl[3].textContent = puan; }
    var rk = d.getElementById('rzRank');
    if (rk && rk.classList.contains('bos-durum') && kad) { rk.classList.remove('bos-durum'); rk.innerHTML = '<div class="ozet-bas"><h3><i class="fa-solid fa-stairs" aria-hidden="true"></i> Kademen: ' + kad[0] + '</h3><span class="fp-badge ok">' + puan + ' puan · ' + aktifGun + ' aktif gün</span></div>' + (sonraki ? '<p>Sıradaki kademe <b>' + sonraki[0] + '</b>: ' + sonraki[1] + ' puan ve ' + sonraki[2] + ' aktif gün ister.</p><div class="fp-bar"><span style="width:' + Math.min(100, Math.round(Math.min(puan / sonraki[1], aktifGun / sonraki[2]) * 100)) + '%"></span></div>' : '') ; }
  }
  /* BOŞLUK: aynı kabın içinde alt alta gelen iki kutu (zemini/kenarlığı ve yuvarlak köşesi olan blok) birbirine yapışmaz —
     aralarında 8 px'ten az boşluk varsa alttakine tasarım dilindeki kart aralığı (20 px) verilir. Bilerek bitişik kurulan
     parçalar (sihirbaz adım çubuğu + kart, sekme rayı, kartın kendi iç bantları) kapsam dışıdır. */
  function yapisikBul(){
    var W=innerWidth, YOK=/attach|seam|stepper|sekme|tab|fb-|modal|yan-panel|leaflet|sd-cubuk|fit-pane|durum-serit/;
    function gor(e){var r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'}
    function kutu(e){ if(!e||!e.getBoundingClientRect) return false; if(/^(SECTION|MAIN|HEADER|FOOTER|LI|TR|TD|TH|BUTTON|A|INPUT|SELECT|TEXTAREA|LABEL|SPAN|I|B|SVG|IMG|DETAILS|SUMMARY)$/i.test(e.tagName)) return false;
      var r=e.getBoundingClientRect(); if(r.width<240||r.height<40||r.width>W*0.985) return false; var c=getComputedStyle(e); if(c.position==='fixed'||c.position==='sticky'||c.position==='absolute') return false;
      if(parseFloat(c.borderTopLeftRadius)<8) return false; var bg=c.backgroundColor; var dolu=(bg!=='rgba(0, 0, 0, 0)'&&bg!=='transparent')||c.backgroundImage!=='none'||parseFloat(c.borderTopWidth)>0; return dolu&&!YOK.test((e.className||'').toString()); }
    function ilkKutu(e){ if(kutu(e)) return e; var k=e.firstElementChild; while(k&&!gor(k)) k=k.nextElementSibling; if(!k) return null; var r=e.getBoundingClientRect(),q=k.getBoundingClientRect(); return (Math.abs(q.top-r.top)<2&&kutu(k))?k:(Math.abs(q.top-r.top)<2?ilkKutu2(k,r):null); }
    function ilkKutu2(e,r){ var k=e.firstElementChild; while(k&&!gor(k)) k=k.nextElementSibling; if(!k) return null; var q=k.getBoundingClientRect(); return (Math.abs(q.top-r.top)<2&&kutu(k))?k:null; }
    function sonKutu(e){ if(kutu(e)) return e; var k=e.lastElementChild; while(k&&!gor(k)) k=k.previousElementSibling; if(!k) return null; var r=e.getBoundingClientRect(),q=k.getBoundingClientRect(); return (Math.abs(q.bottom-r.bottom)<2&&kutu(k))?k:null; }
    var o=[], main=document.querySelector('main'); if(!main) return o;
    [].forEach.call(main.querySelectorAll('*'),function(p){ if(p.children.length<2) return; var pc=getComputedStyle(p); if(/^(UL|OL|TABLE|TBODY|NAV)$/i.test(p.tagName)||YOK.test((p.className||'').toString())) return;
      var pk=kutu(p)&&pc.overflow==='hidden';
      var ch=[].filter.call(p.children,function(x){return gor(x)&&!/absolute|fixed|sticky/.test(getComputedStyle(x).position)});
      for(var i=0;i<ch.length-1;i++){ var a=ch[i],b=ch[i+1],ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect(); var gap=rb.top-ra.bottom; if(gap<-1||gap>=8) continue; if(Math.min(ra.right,rb.right)-Math.max(ra.left,rb.left)<120) continue;
        var ka=sonKutu(a),kb=ilkKutu(b); if(!ka||!kb||pk) continue; if(YOK.test((a.className||'')+' '+(b.className||''))) continue;
        o.push({a:a,b:b,gap:gap,ad:(p.className||p.tagName).toString().split(' ')[0].slice(0,22)+' :: '+(a.className||a.tagName).toString().slice(0,26)+' ↧ '+(b.className||b.tagName).toString().slice(0,26)+' ('+Math.round(gap)+'px)'}); } });
    return o; }
  
  function boslukKur() {
    function olc() { hepsi('[data-bosluk]').forEach(function (e) { e.style.marginTop = ''; e.removeAttribute('data-bosluk'); });
      yapisikBul().forEach(function (z) { z.b.style.marginTop = (parseFloat(getComputedStyle(z.b).marginTop) || 0) + 20 - Math.max(0, z.gap) + 'px'; z.b.setAttribute('data-bosluk', '1'); }); }
    var t; function sonra() { clearTimeout(t); t = setTimeout(olc, 150); }
    olc(); setTimeout(olc, 800); setTimeout(olc, 1900); kok.addEventListener('resize', sonra); kok.addEventListener('load', sonra); d.addEventListener('click', function () { setTimeout(olc, 250); });
  }
  /* HİZA: aynı kabın içinde alt alta düşen düğmeler farklı genişlikte kalmaz — en geniş olanın genişliğini alır.
     Yan yana sığan düğmelere dokunulmaz. Yeniden boyutlanınca ve durum değişince yeniden ölçülür. */
  function hizaKur() {
    function olc() {
      var kaplar = [];
      hepsi('main .btn, .yan-panel .btn, .cp-actions .btn').forEach(function (b) { var p = b.parentElement; if (p && kaplar.indexOf(p) < 0) kaplar.push(p); });
      kaplar.forEach(function (p) {
        var bl = [].filter.call(p.children, function (c) { return c.classList && c.classList.contains('btn') && c.offsetWidth > 0 && !/ico|simge/.test(c.className); });
        bl.forEach(function (b) { b.style.minWidth = ''; });
        if (bl.length < 2) return;
        var r = bl.map(function (b) { return b.getBoundingClientRect(); });
        var gruplar = [];   /* aynı sol kenarda, alt alta gelenler */
        r.forEach(function (x, i) { var g = gruplar.filter(function (g) { return Math.abs(r[g[0]].left - x.left) < 3 && g.every(function (k) { return Math.abs(r[k].top - x.top) > 8; }); })[0]; if (g) g.push(i); else gruplar.push([i]); });
        var en = p.clientWidth - parseFloat(getComputedStyle(p).paddingLeft) - parseFloat(getComputedStyle(p).paddingRight);
        gruplar.forEach(function (g) { if (g.length < 2) return; var w = Math.min(en, Math.max.apply(null, g.map(function (k) { return r[k].width; }))); g.forEach(function (k) { if (Math.abs(r[k].width - w) > 2) { bl[k].style.minWidth = Math.ceil(w) + 'px'; bl[k].style.justifyContent = 'center'; } }); });
      });
    }
    var t; function sonra() { clearTimeout(t); t = setTimeout(olc, 120); }
    olc(); setTimeout(olc, 700); setTimeout(olc, 1800); kok.addEventListener('resize', sonra); kok.addEventListener('load', sonra); d.addEventListener('click', function () { setTimeout(olc, 200); });
  }
  /* ETİKET ŞERİDİ (.etiket-serit · fit-ortak.css §7): taşma varsa uçlara yumuşak silinme sınıfı verir.
     ETIKET_SERIT: mevcut sayfalardaki etiket/çip/filtre satırlarının kapları — bunlara sınıf burada eklenir
     (veriden çizilen kartlar dahil; sonradan eklenen içerik MutationObserver ile yakalanır). */
  var ETIKET_SERIT = '.rv-akt, .rv-sehir, .fpx-sert, .cipler:has(> .cip), .st-nav, .lib-sort, .ed-meta, .ed-musc-tags, .evd-meta, .evd-tag-row, .ab-spec, .macro-row, .paket-ozellikler, .ft-rail, .chips:has(> .chip), .pd-meta, .sd-cipler, .ik-suzgec, .lg-menu, .hub-tags, .coach-tags, .coach-badges, .pr-tags, .rev-tags, .ad-meta, .disc-badges, .fy-filtre, .pp-cips, .ft-meta, .yer-fmt, .isb-for, .salon-brans, .tepkiler, .sira:has(> .puan-rozet):has(> .fp-badge)';
  function etiketSeritKur() {
    var bekl = null;
    function olc() {
      bekl = null;
      if (ETIKET_SERIT) hepsi(ETIKET_SERIT).forEach(function (e) { if (!e.classList.contains('etiket-serit')) e.classList.add('etiket-serit'); });
      hepsi('.etiket-serit').forEach(function (e) {
        if (!e.hasAttribute('data-es')) ayarla(e);
        var tas = e.scrollWidth - e.clientWidth > 2, x = Math.abs(e.scrollLeft);
        e.classList.toggle('tasiyor-sag', tas && x < e.scrollWidth - e.clientWidth - 2);
        e.classList.toggle('tasiyor-sol', tas && x > 2);
        if (!e.__esd) { e.__esd = 1; e.addEventListener('scroll', function () { if (!bekl) bekl = kok.requestAnimationFrame(olc); }, { passive: true }); surukle(e); }
      });
    }
    /* Kırpmasız pay (fit-ortak.css §7): şeridi paysız ölç (ilk çipin üstü + ardından gelen öğenin üstü), [data-es] ile 6px
       payı aç, sonra ikisi de eski yerine oturana dek üst/alt düzeltmeyi ayarla. Blok akışta negatif marj komşu marjla
       çökebildiği için (ör. önceki öğenin margin-bottom'u büyükse) düzeltme birkaç turda bulunur. Görünmeyen şerit beklemede kalır. */
    var YON = ['top', 'right', 'bottom', 'left'];
    function ayarla(e) {
      var ilk = [].filter.call(e.children, function (k) { return k.getBoundingClientRect().height; })[0];
      if (!ilk || !e.offsetHeight) return;
      var mc = getComputedStyle(e), m = {}, oto = {}, pd = {}, ek = {}, dis = [e.style.getPropertyValue('display'), e.style.getPropertyPriority('display')];
      YON.forEach(function (y) { m[y] = parseFloat(mc.getPropertyValue('margin-' + y)) || 0; pd[y] = parseFloat(mc.getPropertyValue('padding-' + y)) || 0; ek[y] = Math.max(0, 6 - pd[y]); });
      e.style.setProperty('display', 'none', 'important');   /* görünmezken getComputedStyle 'auto'yu olduğu gibi verir */
      var ms = getComputedStyle(e); YON.forEach(function (y) { oto[y] = ms.getPropertyValue('margin-' + y) === 'auto'; });
      if (dis[0]) e.style.setProperty('display', dis[0], dis[1]); else e.style.removeProperty('display');
      var n = e, tak = null;
      while (n && n !== d.body && !tak) { var x = n.nextElementSibling; while (x && (!x.getBoundingClientRect().height || /absolute|fixed|sticky/.test(getComputedStyle(x).position))) x = x.nextElementSibling; if (x) tak = x; else n = n.parentElement; }
      function alt() { return tak ? tak.getBoundingClientRect().top : e.parentElement.getBoundingClientRect().bottom; }
      var t0 = ilk.getBoundingClientRect().top, a0 = alt(), p0 = e.parentElement.getBoundingClientRect().top, dt = 0, db = 0, kay = 0, i, f;
      if (!e.__esOrj) e.__esOrj = ['margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'position', 'top'].map(function (p) { return [p, e.style.getPropertyValue(p), e.style.getPropertyPriority(p)]; });
      /* kay: üst marj auto ise ya da negatif üst marj ebeveynin içinden çöküp ebeveyni de kaydırıyorsa üst taraf marjla değil
         position:relative; top:-(pay) ile telafi edilir (üst marj olduğu gibi kalır, alt marj iki payı birden geri alır). */
      function yaz() { var v = { top: kay ? m.top : m.top - ek.top + dt, right: m.right - ek.right, bottom: m.bottom - ek.bottom - (kay ? ek.top : 0) + db, left: m.left - ek.left };
        YON.forEach(function (y) { if (!oto[y] && !(kay && y === 'top') && (ek[y] || (y === 'top' ? dt : y === 'bottom' ? db || kay : 0))) e.style.setProperty('margin-' + y, v[y] + 'px', 'important'); });
        if (kay) { e.style.setProperty('position', 'relative', 'important'); e.style.setProperty('top', -ek.top + 'px', 'important'); } }
      if (!ek.top && !ek.right && !ek.bottom && !ek.left) { e.setAttribute('data-es', ''); return; }   /* dolgusu zaten yetiyor */
      YON.forEach(function (y) { if (ek[y]) e.style.setProperty('padding-' + y, pd[y] + ek[y] + 'px', 'important'); });
      e.setAttribute('data-es', ''); yaz();
      if (!oto.top) for (i = 0; i < 10; i++) { f = ilk.getBoundingClientRect().top - t0; if (Math.abs(f) < 0.5) break; dt -= f; if (Math.abs(dt) > 30) { dt = 0; yaz(); break; } yaz(); }
      if (ek.top && (oto.top || Math.abs(e.parentElement.getBoundingClientRect().top - p0) > 0.5) && mc.position === 'static') {
        kay = 1; dt = 0; e.style.removeProperty('margin-top'); yaz();
        if (e.__esOrj[0][1]) e.style.setProperty('margin-top', e.__esOrj[0][1], e.__esOrj[0][2]);
      }
      for (i = 0; i < 10; i++) { f = alt() - a0; if (Math.abs(f) < 0.5) break; db -= f; if (Math.abs(db) > 30) { db = 0; yaz(); break; } yaz(); }
    }
    function sifirla() { hepsi('.etiket-serit[data-es]').forEach(function (e) { e.removeAttribute('data-es');
      (e.__esOrj || []).forEach(function (o) { if (o[1]) e.style.setProperty(o[0], o[1], o[2]); else e.style.removeProperty(o[0]); }); }); }
    /* Fareyle sürükleyerek kaydırma (dokunmatik zaten doğal kayar; kabuğun .drag-scroll'u varsa ona bırakılır). */
    function surukle(e) {
      if (e.classList.contains('drag-scroll')) return;
      var bas = null, x0 = 0, s0 = 0, oynadi = false;
      e.addEventListener('pointerdown', function (v) { if (v.pointerType !== 'mouse' || e.scrollWidth <= e.clientWidth) return; bas = true; oynadi = false; x0 = v.clientX; s0 = e.scrollLeft; });
      e.addEventListener('pointermove', function (v) { if (!bas) return; var dx = v.clientX - x0; if (Math.abs(dx) > 4) oynadi = true; if (oynadi) e.scrollLeft = s0 - dx; });
      function bit() { bas = null; }
      e.addEventListener('pointerup', bit); e.addEventListener('pointerleave', bit); e.addEventListener('pointercancel', bit);
      e.addEventListener('click', function (v) { if (oynadi) { v.preventDefault(); v.stopPropagation(); oynadi = false; } }, true);
    }
    function sonra() { if (!bekl) bekl = kok.requestAnimationFrame(olc); }
    var rz; olc(); kok.addEventListener('resize', function () { sonra(); clearTimeout(rz); rz = setTimeout(function () { sifirla(); olc(); }, 200); });
    kok.addEventListener('load', function () { sifirla(); olc(); }); setTimeout(olc, 900); setTimeout(olc, 2000);
    d.addEventListener('click', function () { setTimeout(olc, 300); }, true);   /* sekme/akordeonla görünür olan şeritler */
    if (kok.MutationObserver) { var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(olc, 120); }).observe(d.body, { childList: true, subtree: true }); }
  }
  /* KIRINTI ALT BOŞLUĞU: kırıntının altı her sayfada 20 px (fit-ortak.css §6). Kap flex/grid ise ve kendi satır aralığı
     (row-gap) varsa, ikisi toplanmasın diye kırıntının alt marjı aradaki farka iner. */
  function kirintiKur() {
    var EB = '.eyebrow,.ust-etiket,.fpx-kicker';
    function kirintiEb(n) { return parseFloat(getComputedStyle(n).getPropertyValue('--kirinti-eb')) || 24; }
    function olc() {
      hepsi('nav[aria-label="Sayfa yolu"], nav[aria-label="breadcrumb"]').forEach(function (n) {
        n.style.removeProperty('margin-bottom');
        var p = n.parentElement; if (!p) return; var c = getComputedStyle(p);
        if (!/flex|grid/.test(c.display) || (c.display.indexOf('flex') > -1 && c.flexDirection.indexOf('column') < 0)) return;
        /* hedef 20; altında eyebrow varsa --kirinti-eb (24 · ≤640 16 — fit-ortak.css §6, hero 2026-12-11) */
        var s = n.nextElementSibling; while (s && !s.matches(EB) && s.firstElementChild) s = s.firstElementChild;   /* ilk içerik zinciri */
        var h = (s && s.matches(EB)) ? kirintiEb(n) : 20;
        var g = parseFloat(c.rowGap) || 0; if (g > 0) n.style.setProperty('margin-bottom', Math.max(0, h - g) + 'px', 'important');
      });
      /* Banner'a raptiyeli (absolute) kırıntı: altındaki içerik kırıntıya 20 px'ten fazla yaklaşmasın (kısa banner'larda
         ortalanan içerik kırıntının altına giriyordu — yasal-v1, fit-testi-sonuc-v1 @390). */
      hepsi('[data-kirinti-pay]').forEach(function (x) { x.style.removeProperty('margin-top'); x.removeAttribute('data-kirinti-pay'); });
      hepsi('nav[aria-label="Sayfa yolu"], nav[aria-label="breadcrumb"]').forEach(function (n) {
        if (getComputedStyle(n).position !== 'absolute' || !n.offsetHeight) return;
        /* raptiyeli kırıntı kabın İÇ genişliğini aşmasın (aşarsa uzun yol sağ kenardan taşar; bağlantılar … ile kısalır) */
        var pc = getComputedStyle(n.parentElement); n.style.maxWidth = (n.parentElement.clientWidth - parseFloat(pc.paddingLeft) - parseFloat(pc.paddingRight)) + 'px';
        var r = n.getBoundingClientRect(), k = n.parentElement && [].filter.call(n.parentElement.children, function (x) { return x !== n && x.offsetHeight && !/absolute|fixed/.test(getComputedStyle(x).position); })[0];
        if (!k) return;
        for (var tur = 0; tur < 4; tur++) {   /* kap içeriği dikeyde ortalıyorsa marjın yarısı yansır: birkaç turda oturur */
          var ust = 1e9; r = n.getBoundingClientRect();
          var ustEb = false, yaprak = 1e9;   /* en üstteki içerik eyebrow ise hedef --kirinti-eb, ölçü eyebrow kutusunun üstünden */
          [k].concat([].slice.call(k.querySelectorAll('*'))).forEach(function (x) { if (x.children.length && x !== k) return; var e = x.closest(EB), q = (e || x).getBoundingClientRect(); if (!q.height || q.left > r.left + Math.max(r.width, 300) || q.right < r.left) return; ust = Math.min(ust, q.top); if (x !== k && q.top < yaprak) { yaprak = q.top; ustEb = !!e; } });
          if (yaprak - ust > 1) ustEb = false;   /* kabın kendi üst dolgusu varsa eyebrow en üstte sayılmaz */
          var eksik = (ustEb ? kirintiEb(n) : 20) - (ust - r.bottom); if (ust >= 1e9 || eksik <= 0.5) break;
          k.style.setProperty('margin-top', (parseFloat(getComputedStyle(k).marginTop) || 0) + eksik + 'px', 'important'); k.setAttribute('data-kirinti-pay', '1');
        }
      });
    }
    var t; olc(); kok.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(olc, 150); }); kok.addEventListener('load', olc);
  }
  function kur() { kosulKur(); hesapDemoKur(); zebraKur(); etiketSeritKur(); kirintiKur(); boslukKur(); hizaKur(); molaKur(); takvimKur(); ufakKur(); mentorKur(); dilKur(); sohbetKur(); yuzenKur(); seritKur(); panelKur(); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', kur); else kur();
})(window);
/* ==== REVİZE 2 SON ==== */

/* ==== GÖRÜŞ BİLDİR · fit-* AİLESİ GÖNDERİM ADIMI (hero · 2026-12-11) ====
   v1 ailesinde fit-shell.js formu yakalayıp başarı ekranını (#fbSuccess)
   gösteriyor; fit-* ailesi fit-shell.js'i yüklemediği için form tarayıcının
   kendi gönderimine düşüyor, sayfa yeniden yükleniyordu. İki aile aynı sonucu
   versin diye fit-shell.js'teki davranışın aynısı (yerel; ağ isteği YOK).
   fit-shell.js yüklüyse hiçbir şey yapmaz (çift bağlama olmasın). */
(function (d) {
  if (d.querySelector('script[src*="fit-shell.js"]')) return;
  function kur() {
    var m = d.getElementById('fbModal'), f = d.getElementById('fbForm'), s = d.getElementById('fbSuccess');
    if (!m || !f || !s || f.hasAttribute('data-gorus-kur')) return;
    f.setAttribute('data-gorus-kur', '1');
    f.addEventListener('submit', function (e) {
      e.preventDefault(); f.hidden = true; s.hidden = false;
      s.setAttribute('tabindex', '-1'); s.focus();
    });
    var g = d.getElementById('fbAgain');
    if (g) g.addEventListener('click', function () {
      s.hidden = true; f.hidden = false; var i = f.querySelector('.fb-topic'); if (i) i.focus();
    });
    /* kapanınca forma dön (fit-shell.js close() ile aynı: 300 ms sonra) */
    new MutationObserver(function () {
      if (m.classList.contains('show')) return;
      setTimeout(function () { if (m.classList.contains('show')) return; f.hidden = false; s.hidden = true; f.reset(); }, 300);
    }).observe(m, { attributes: true, attributeFilter: ['class'] });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', kur); else kur();
})(document);
