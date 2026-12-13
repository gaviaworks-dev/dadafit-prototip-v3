/* =====================================================================
   DadaFit · ANTRENÖR PANELİ · LİSTE MOTORU
   Dada Haber liste kartının (.pnl-card[data-liste]) karşılığı; bütün
   liste sayfaları aynı motoru kullanır:
     araç satırı  → durum çipleri (sayılı) · arama · "Etiket: Değer ⌄"
                    açılır seçimleri · Süzgeçleri temizle
     tablo        → süzülmüş + sıralanmış + sayfalanmış satırlar
     boş durum    → süzgeç sonuçsuzsa
     sayfalama    → "X sonuçtan 1–N · K sayfa" · « ‹ 1 2 › » (tek sayfada gizli, DH is-tek)
     satır işlemi → göz · kalem · çöp (silinemezse kilit) · ••• (DH .row-acts)
   Ölçü yazılmaz: çizim kanon + ../admin/_ortak/panel-haber.css sınıflarından.

   ⚠ admin-kit ile çakışma: kit `.suzgec-cubuk` içindeki aramayı ve
   `[data-deger]` seçeneklerini SAYFANIN İLK tablosunda satır gizleyerek
   uygular (sayfalamayı bilmez, birden çok tabloyu karıştırır). Bu yüzden
   arama olayı kart düzeyinde durdurulur ve seçenekler `data-liste-deger`
   taşır. Süzgeç durumu adres çubuğuna yazılmaz (kit `?param`ı da süzer).
   ===================================================================== */
(function () {
  'use strict';
  var A = window.AP, e = A.esc, n = 0;
  function tr(s) { return String(s == null ? '' : s).toLocaleLowerCase('tr-TR'); }

  /* ---- satır işlemleri (DH .row-acts · görüntüle · düzenle · sil · •••) --- */
  function nit(o) {
    var h = '';
    for (var k in o) if (o[k] != null) h += ' ' + k + '="' + e(o[k]) + '"';
    return h;
  }
  function dugme(i, sinif, etiket, ozel) {
    ozel = ozel || {};
    var a = { 'aria-label': etiket, title: etiket };
    for (var k in ozel) if (k !== 'href') a[k] = ozel[k];
    return ozel.href
      ? '<a class="ikon-dugme' + sinif + '" href="' + e(ozel.href) + '"' + nit(a) + '><i class="fa-solid ' + i + '" aria-hidden="true"></i></a>'
      : '<button class="ikon-dugme' + sinif + '" type="button"' + nit(a) + '><i class="fa-solid ' + i + '" aria-hidden="true"></i></button>';
  }
  /* s = { gor:{href|…}, duzenle:{…}|{pasif:'neden'}, sil:{…} | kilit:'neden', diger:[{ikon, metin, href|…}] }
     Her nesnenin `etiket`i yoksa DH etiketi yazılır. */
  A.satirEylem = function (s) {
    var h = '';
    if (s.gor) h += dugme('fa-eye', '', s.gor.etiket || 'Görüntüle', omit(s.gor));
    if (s.duzenle) h += s.duzenle.pasif
      ? dugme('fa-pen', '', 'Düzenlenemez', { disabled: '', title: 'Düzenlenemez: ' + s.duzenle.pasif })
      : dugme('fa-pen', '', s.duzenle.etiket || 'Düzenle', omit(s.duzenle));
    if (s.sil) h += dugme('fa-trash', ' tehlike', s.sil.etiket || 'Çöpe taşı', omit(s.sil));
    else if (s.kilit) h += dugme('fa-lock', '', 'Silinemez', { 'aria-disabled': 'true', 'data-liste-kilit': s.kilit, title: 'Silinemez: ' + s.kilit });
    if (s.diger && s.diger.length) {
      var id = 'apsm' + (++n);
      h += '<button class="ikon-dugme dh-diger-btn" type="button" data-liste-menu aria-haspopup="menu" aria-expanded="false" aria-controls="' + id + '" aria-label="Diğer işlemler" title="Diğer"><i class="fa-solid fa-ellipsis" aria-hidden="true"></i></button>' +
        '<div class="acilir-yuzey dh-satir-menu" id="' + id + '" role="menu" hidden>' + s.diger.map(function (x) {
          var a = omit(x); a.role = 'menuitem'; a['data-kapat-sonra'] = '';
          var ic = '<i class="fa-solid ' + x.ikon + '" aria-hidden="true"></i> ' + e(x.metin);
          return x.href ? '<a class="acilir-kalem" href="' + e(x.href) + '"' + nit(a) + '>' + ic + '</a>'
                        : '<button class="acilir-kalem" type="button"' + nit(a) + '>' + ic + '</button>';
        }).join('') + '</div>';
    }
    /* data-dh-eylem: panel-haber.js'in satır eylemi kurucusu bu hücreyi hazır sayar */
    return '<td class="eylem"><div class="satir-eylem dh-row-acts" data-dh-eylem>' + h + '</div></td>';
  };
  function omit(o) { var r = {}; for (var k in o) if (k !== 'etiket' && k !== 'ikon' && k !== 'metin' && k !== 'pasif') r[k] = o[k]; return r; }

  /* Satır menüsü tablo kabının taşma kesmesine takılmasın: açılınca
     tetiğin altına sabit konumlanır; kaydırma/yeniden boyutta kapanır. */
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-liste-menu]'); if (!t) return;
    requestAnimationFrame(function () {
      var y = document.getElementById(t.getAttribute('aria-controls'));
      if (!y || y.hidden) return;
      var r = t.getBoundingClientRect();
      y.style.position = 'fixed'; y.style.right = 'auto'; y.style.bottom = 'auto';
      var w = y.offsetWidth, hgt = y.offsetHeight;
      var ust = r.bottom + 6; if (ust + hgt > innerHeight - 8) ust = Math.max(8, r.top - 6 - hgt);
      y.style.top = ust + 'px'; y.style.left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8)) + 'px';
    });
  });
  function menuKapat() { var a = document.querySelector('[data-liste-menu][aria-expanded="true"]'); if (a && window.AP_ACILIR_KAPAT) AP_ACILIR_KAPAT(); }
  window.addEventListener('scroll', menuKapat, true);
  window.addEventListener('resize', menuKapat);
  document.addEventListener('click', function (ev) {
    var k = ev.target.closest('[data-liste-kilit]'); if (!k) return;
    ev.preventDefault(); AP_TOAST('Silinemez: ' + k.getAttribute('data-liste-kilit'));
  });

  /* ---- liste ---------------------------------------------------------------
     o = {
       kok        : kart/sekme paneli (seçici ya da öğe). İçinde:
                    [data-liste-arac] · tbody[data-liste-govde] · [data-liste-bos] · [data-liste-sayfa]
       veri()     : kayıt dizisi (her çizimde okunur)
       cip        : { ad, anahtar(x)→anahtar, secenek:[[anahtar, etiket]], varsayilan }
       secimler   : [{ ad, etiket, anahtar(x)→anahtar, secenek:[[anahtar, etiket]] }]
       ara(x)     : aranacak metin · ipucu · aramaAd
       sira       : { kolonNo: x→değer }  (th.sirali düğmeleri; ilk değer varsayılan)
       satir(x)   : <tr>…</tr>
       boyut (DH: sayfa başı sabit), sonra(süzülmüş, sayfadaki)
     } */
  A.liste = function (o) {
    var kok = typeof o.kok === 'string' ? document.querySelector(o.kok) : o.kok;
    var on = 'apl' + (++n);
    var arac = kok.querySelector('[data-liste-arac]'), govde = kok.querySelector('[data-liste-govde]');
    var bos = kok.querySelector('[data-liste-bos]'), sayfaK = kok.querySelector('[data-liste-sayfa]');
    var tablo = govde.closest('table'), tabloKap = govde.closest('.tablo-kap') || tablo;
    var secimler = o.secimler || [];
    var d = { cip: o.cip ? (o.cip.varsayilan || '') : '', secim: {}, q: '', sayfa: 1, boyut: o.boyut || 10, siraK: null, siraYon: 1 };
    secimler.forEach(function (s) { d.secim[s.ad] = ''; });
    if (o.sira) {
      var ilk = Object.keys(o.sira)[0]; d.siraK = +ilk;
      var th0 = tablo.tHead.rows[0].cells[d.siraK];
      d.siraYon = th0 && th0.getAttribute('aria-sort') === 'descending' ? -1 : 1;
    }

    /* araç satırı */
    var h = '';
    /* çipler: panel-haber.js aracKur'un DH çip sözleşmesi (.sekmeler > .sekme + .sekme-sayi;
       role=tab yok → panel.js sekme sürücüsü karışmaz) */
    if (o.cip) h += '<div class="sekmeler dh-cipler ap-liste-cipler" role="group" aria-label="' + e(o.cip.ad) + '">' + o.cip.secenek.map(function (c) {
      return '<button class="sekme" type="button" aria-pressed="false" data-liste-cip="' + e(c[0]) + '">' + e(c[1]) + ' <span class="sekme-sayi" data-cip-sayi="' + e(c[0]) + '">0</span></button>';
    }).join('') + '</div>';
    h += '<div class="panel-arama ap-liste-ara"><label class="yalniz-okuyucu" for="' + on + 'q">' + e(o.aramaAd || 'Listede ara') + '</label>' +
      '<i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><input type="search" class="panel-arama-girdi" id="' + on + 'q" placeholder="' + e(o.ipucu || 'Ara') + '" autocomplete="off"></div>';
    h += '<div class="sag">';
    secimler.forEach(function (s, i) {
      var yid = on + 's' + i;
      h += '<div class="acilir-kap ap-liste-secim" data-dh-suzgec><button class="suzgec-dugme" type="button" aria-haspopup="listbox" aria-expanded="false" aria-controls="' + yid + '" data-liste-secim="' + e(s.ad) + '">' +
        '<span class="ap-secim-etk">' + e(s.etiket) + ':</span> <b data-liste-etiket>Tümü</b><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>' +
        '<div class="acilir-yuzey" id="' + yid + '" role="listbox" aria-label="' + e(s.etiket) + '" hidden>' +
        [['', s.tumu || 'Tümü']].concat(s.secenek).map(function (x) {
          return '<button class="acilir-kalem' + (x[0] === '' ? ' aktif' : '') + '" type="button" role="option" aria-selected="' + (x[0] === '' ? 'true' : 'false') + '"' + (x[0] === '' ? ' data-cip-tumu' : '') + ' data-kapat-sonra data-dh-secenek data-liste-deger="' + e(x[0]) + '" data-ad="' + e(x[0] === '' ? 'Tümü' : x[1]) + '">' + e(x[1]) + '</button>';
        }).join('') + '</div></div>';
    });
    h += '<button class="suzgec-temizle" type="button" data-liste-temizle hidden>Süzgeçleri temizle</button></div>';
    arac.classList.add('suzgec-cubuk', 'ap-liste-arac');
    arac.innerHTML = h;

    /* sayfalama: panel-haber.css §11f (DH .pager.kb-sayfala) markup'ı; sağ bölüm boş.
       data-dh-sayfa: panel-haber.js'in yalnız-görüntü sayfalayıcısı bu kartı hazır sayar. */
    var kart = kok.closest('.kart') || kok; kart.setAttribute('data-dh-sayfa', '');
    sayfaK.className = 'sayfalama kart-ayagi dh-sayfala';
    sayfaK.innerHTML = '<div class="sayfalama-bilgi" aria-live="polite"><span class="dh-pi-uzun"></span><span class="dh-pi-kisa"></span></div>' +
      '<nav class="dugmeler" aria-label="Sayfalar"></nav><div class="dh-pager-sag" aria-hidden="true"></div>';

    function suz(cipHaric) {
      var q = tr(d.q);
      return o.veri().filter(function (x) {
        if (!cipHaric && o.cip && d.cip && o.cip.anahtar(x) !== d.cip) return false;
        for (var i = 0; i < secimler.length; i++) {
          var s = secimler[i], v = d.secim[s.ad];
          if (v && String(s.anahtar(x)) !== v) return false;
        }
        return !q || tr(o.ara ? o.ara(x) : JSON.stringify(x)).indexOf(q) > -1;
      });
    }
    function sayfaDugmeleri(s, top) {
      function b(hedef, ic, etiket, pasif, sinif) {
        return '<button class="sayfa-dugme' + (sinif || '') + '" type="button" data-liste-git="' + hedef + '" aria-label="' + etiket + '"' +
          (pasif ? ' disabled aria-disabled="true"' : '') + (sinif === ' aktif' ? ' aria-current="page"' : '') + '>' + ic + '</button>';
      }
      var k = Math.min(5, top), ilk = Math.max(1, Math.min(s - 2, top - k + 1)), say = '';
      for (var i = 0; i < k; i++) say += b(ilk + i, ilk + i, 'Sayfa ' + (ilk + i), false, ilk + i === s ? ' aktif' : '');
      return b(1, '<i class="fa-solid fa-angles-left" aria-hidden="true"></i>', 'İlk sayfa', s <= 1, ' dh-uc') +
             b(s - 1, '<i class="fa-solid fa-angle-left" aria-hidden="true"></i>', 'Önceki sayfa', s <= 1, ' dh-uc') +
             '<span class="dh-pg-sayilar">' + say + '</span><span class="dh-pg-kisa">' + s + ' / ' + top + '</span>' +
             b(s + 1, '<i class="fa-solid fa-angle-right" aria-hidden="true"></i>', 'Sonraki sayfa', s >= top, ' dh-uc') +
             b(top, '<i class="fa-solid fa-angles-right" aria-hidden="true"></i>', 'Son sayfa', s >= top, ' dh-uc');
    }

    function ciz(sifirla) {
      if (sifirla) d.sayfa = 1;
      var l = suz(false), top = l.length;
      if (d.siraK != null && o.sira[d.siraK]) {
        var f = o.sira[d.siraK];
        l.sort(function (a, b) { return String(f(a)).localeCompare(String(f(b)), 'tr', { numeric: true }) * d.siraYon; });
      }
      var sSay = Math.max(1, Math.ceil(top / d.boyut));
      if (d.sayfa > sSay) d.sayfa = sSay;
      var bas = (d.sayfa - 1) * d.boyut, parca = l.slice(bas, bas + d.boyut);
      govde.innerHTML = parca.map(o.satir).join('');
      /* DH kb-gizle-t/-m: başlıktaki gizleme sınıfı aynı sütunun hücrelerine geçer */
      [].forEach.call(tablo.tHead.rows[0].cells, function (th, i) {
        var g = ['dh-gizle-t', 'dh-gizle-m'].filter(function (c) { return th.classList.contains(c); });
        if (g.length) [].forEach.call(govde.rows, function (tr) { var td = tr.cells[i]; if (td) g.forEach(function (c) { td.classList.add(c); }); });
      });

      if (o.cip) {
        var t = suz(true);
        arac.querySelectorAll('[data-liste-cip]').forEach(function (c) {
          var k = c.getAttribute('data-liste-cip'), on = k === d.cip;
          c.classList.toggle('aktif', on); c.setAttribute('aria-pressed', String(on));
          c.querySelector('[data-cip-sayi]').textContent = k ? t.filter(function (x) { return o.cip.anahtar(x) === k; }).length : t.length;
        });
      }
      var acik = !!d.q || secimler.some(function (s) { return d.secim[s.ad]; });
      arac.querySelector('[data-liste-temizle]').hidden = !acik;
      if (bos) {
        bos.hidden = top > 0;
        var bt = bos.querySelector('[data-liste-temizle]'); if (bt) bt.hidden = !(acik || (o.cip && d.cip !== (o.cip.varsayilan || '')));
      }
      if (tabloKap) tabloKap.hidden = top === 0;
      sayfaK.hidden = top === 0;
      var a1 = top ? bas + 1 : 0, b1 = bas + parca.length;
      sayfaK.querySelector('.dh-pi-uzun').textContent = top + ' sonuçtan ' + a1 + '–' + b1 + ' · ' + sSay + ' sayfa';
      sayfaK.querySelector('.dh-pi-kisa').textContent = a1 + '–' + b1 + ' / ' + top;
      sayfaK.querySelector('.dugmeler').innerHTML = sayfaDugmeleri(d.sayfa, sSay);
      sayfaK.classList.toggle('dh-tek', sSay <= 1);
      if (o.sonra) o.sonra(l, parca);
    }

    /* olaylar — kart düzeyinde; arama kit'in belge düzeyi süzgecine ulaşmaz */
    kok.addEventListener('input', function (ev) {
      if (!ev.target.matches('.ap-liste-ara input')) return;
      ev.stopPropagation(); d.q = ev.target.value.trim(); ciz(true);
    });
    /* çip tıkı yakalama evresinde: ortak katman (panel-haber.js) dar ekranda çipleri "Diğer"
       menüsüne taşıyor ve menü tıkı stopPropagation'la kesiyor — kabarcık evresi buraya ulaşmaz */
    kok.addEventListener('click', function (ev) {
      var c = ev.target.closest('[data-liste-cip]');
      if (c && arac.contains(c)) { d.cip = c.getAttribute('data-liste-cip'); ciz(true); }
    }, true);
    kok.addEventListener('click', function (ev) {
      var s = ev.target.closest('[data-liste-deger]');
      if (s && arac.contains(s)) {
        var y = s.closest('.acilir-yuzey'), tet = arac.querySelector('[aria-controls="' + y.id + '"]');
        /* açılırı kapalıyken gelen tık = ortak katmanın "Filtreler" penceresindeki vekil
           (panel-haber.js); belgeye çıkmasın, yoksa pencere seçim sırasında kapanır (DH: Uygula'ya dek açık) */
        if (y.hidden) ev.stopPropagation();
        d.secim[tet.getAttribute('data-liste-secim')] = s.getAttribute('data-liste-deger');
        y.querySelectorAll('[data-liste-deger]').forEach(function (x) { x.setAttribute('aria-selected', String(x === s)); x.classList.toggle('aktif', x === s); });
        tet.querySelector('[data-liste-etiket]').textContent = s.getAttribute('data-ad');
        tet.classList.toggle('dolu', !!s.getAttribute('data-liste-deger'));
        ciz(true); return;
      }
      if (ev.target.closest('[data-liste-temizle]')) { if (!ev.target.closest('[data-liste-temizle]').offsetParent) ev.stopPropagation(); temizle(!arac.contains(ev.target)); return; }
      var g = ev.target.closest('[data-liste-git]');
      if (g && sayfaK.contains(g) && !g.disabled) {
        d.sayfa = +g.getAttribute('data-liste-git'); ciz(false);
        var ak = sayfaK.querySelector('[aria-current]'); if (ak) ak.focus();
        return;
      }
      var th = ev.target.closest('th.sirali > button');
      if (th && o.sira && tablo.contains(th)) {
        var hucre = th.parentElement, i = hucre.cellIndex;
        if (!o.sira[i]) return;
        ev.stopPropagation();          /* panel.js'in yalnız-sayfa sıralaması koşmasın */
        d.siraYon = d.siraK === i ? -d.siraYon : 1; d.siraK = i;
        [].forEach.call(hucre.parentElement.cells, function (x) { if (x !== hucre) x.removeAttribute('aria-sort'); });
        hucre.setAttribute('aria-sort', d.siraYon > 0 ? 'ascending' : 'descending');
        ciz(true);
      }
    });

    function temizle(cipDe) {
      d.q = ''; arac.querySelector('.ap-liste-ara input').value = '';
      secimler.forEach(function (s) { d.secim[s.ad] = ''; });
      arac.querySelectorAll('[data-liste-secim]').forEach(function (t) {
        t.querySelector('[data-liste-etiket]').textContent = 'Tümü'; t.classList.remove('dolu');
        var y = document.getElementById(t.getAttribute('aria-controls'));
        y.querySelectorAll('[data-liste-deger]').forEach(function (x) { var b = !x.getAttribute('data-liste-deger'); x.setAttribute('aria-selected', String(b)); x.classList.toggle('aktif', b); });
      });
      if (cipDe && o.cip) d.cip = '';
      ciz(true);
    }

    ciz(true);
    return {
      ciz: ciz,
      cipSec: function (k) { d.cip = k || ''; ciz(true); },
      secimYap: function (ad, v) {
        var t = arac.querySelector('[data-liste-secim="' + ad + '"]'); if (!t) return;
        var x = document.getElementById(t.getAttribute('aria-controls')).querySelector('[data-liste-deger="' + v + '"]');
        if (x) x.click();
      },
      durum: d
    };
  };
})();
