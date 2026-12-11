/* SALONLAR — liste davranışı. Düzen ve sınıflar Dada Gurme "Mekânlar" ile aynıdır;
   Gurme'de süzme sunucuda yapılır, bu makette aynı arayüz tarayıcıda süzer.
   Veri kartların data-* özniteliklerinden okunur; hepsi örnek veridir. */
(function () {
  'use strict';
  var d = document, grid = d.getElementById('slGrid'); if (!grid) return;
  function hepsi(s, k) { return [].slice.call((k || d).querySelectorAll(s)); }
  var kartlar = hepsi('.mkl-card', grid), form = d.getElementById('filterForm');
  var q = d.getElementById('mklHeroQ'), konum = d.getElementById('mklHeroKonum');
  var near1 = d.getElementById('mklNearMe'), near2 = d.getElementById('mklNearMeFct');
  var dist = d.getElementById('mklDist'), distBar = d.getElementById('mklDistBar');
  var bos = d.getElementById('lstEmpty'), sum = d.getElementById('lstSum'), apply = d.getElementById('sheetApply');
  var durum = { brans: 'all', sira: 'pop', gorunum: 'liste' };

  function tr(s) { return (s || '').toLocaleLowerCase('tr'); }
  function secili(ad) { return hepsi('input[name="' + ad + '"]:checked', form).map(function (i) { return i.value; }); }
  function uyar(k) {
    var a = k.dataset;
    if (durum.brans !== 'all' && (' ' + a.brans + ' ').indexOf(' ' + durum.brans + ' ') < 0) return false;
    var br = secili('brans'); if (br.length && !br.some(function (v) { return (' ' + a.brans + ' ').indexOf(' ' + v + ' ') > -1; })) return false;
    var oz = secili('ozellik'); if (!oz.every(function (v) { return (' ' + a.ozellik + ' ').indexOf(' ' + v + ' ') > -1; })) return false;
    var fy = secili('fiyat'); if (fy.length && fy.indexOf(a.fiyat) < 0) return false;
    if (q && q.value.trim() && tr(a.ad + ' ' + a.yer + ' ' + a.bransad).indexOf(tr(q.value.trim())) < 0) return false;
    if (konum && konum.value.trim() && tr(a.yer).indexOf(tr(konum.value.trim())) < 0) return false;
    if (near1 && near1.checked && (!a.km || +a.km > +dist.value)) return false;
    return true;
  }
  function sirala(l) {
    var s = durum.sira;
    return l.slice().sort(function (x, y) {
      var a = x.dataset, b = y.dataset;
      if (s === 'yakin') return (+a.km || 999) - (+b.km || 999);
      if (s === 'yeni') return +b.yeni - +a.yeni;
      if (s === 'fiyat') return +a.fiyat - +b.fiyat;
      if (s === 'acik') return (b.ozellik.indexOf('acik') > -1) - (a.ozellik.indexOf('acik') > -1) || +b.pop - +a.pop;
      return +b.pop - +a.pop;
    });
  }
  function ciz() {
    var uy = kartlar.filter(uyar), n = uy.length;
    kartlar.forEach(function (k) { k.hidden = uy.indexOf(k) < 0; });
    sirala(uy).forEach(function (k) { grid.appendChild(k); });
    sum.innerHTML = '<b>' + n + ' salon</b> listeleniyor';
    if (apply) apply.textContent = n + ' Salonu Göster';
    bos.classList.toggle('show', n === 0);
    grid.hidden = n === 0 || durum.gorunum !== 'liste';
    var hw = d.getElementById('slHarita'); if (hw) hw.hidden = durum.gorunum !== 'harita' || n === 0;
    hepsi('.fct', form).forEach(function (f) { var c = hepsi('input:checked', f).length, t = f.querySelector('.fct-dot'); if (t) { t.textContent = c; f.classList.toggle('has-active', c > 0); } });
    var top = hepsi('.fct input:checked', form).length, fc = d.getElementById('filCount'); if (fc) { fc.textContent = top; fc.hidden = top === 0; }
    hepsi('#typeStripTrack .subcat').forEach(function (s) { var on = s.getAttribute('data-brans') === durum.brans; s.classList.toggle('active', on); s.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    if (durum.gorunum === 'harita') haritaCiz(uy);
  }
  /* yakınımdakiler: banner ve panel kutusu eşlenir; mesafe çubuğu yalnız açıkken görünür */
  function yakin(ac) {
    [near1, near2].forEach(function (n) { if (n) n.checked = ac; });
    /* 2026-12-11: mesafe çubuğu Gurme'deki gibi HEP görünür; açıkken süzer, kapalıyken ipucu gösterir */
    if (distBar) distBar.classList.toggle('is-on', ac);
    var not = d.getElementById('slKonumNot'); if (not) not.textContent = ac ? 'Konumun yalnızca bu süzme için kullanılır, kaydedilmez' : 'Konumunu paylaşınca mesafeye göre süzülür';
    ciz();
  }
  [near1, near2].forEach(function (n) { if (n) n.addEventListener('change', function () { yakin(n.checked); }); });
  if (dist) dist.addEventListener('change', function () { if (near1 && !near1.checked) yakin(true); });
  if (dist) dist.addEventListener('input', function () {
    d.getElementById('mklDistVal').textContent = dist.value + ' km';
    d.getElementById('mklDistFill').style.width = ((dist.value - dist.min) / (dist.max - dist.min) * 100) + '%'; ciz();
  });
  if (form) { form.addEventListener('change', function (e) { if (e.target.matches('.fct-row input[type="checkbox"]') && e.target !== near2) ciz(); }); form.addEventListener('submit', function (e) { e.preventDefault(); kapatSheet(); }); }
  var hs = d.getElementById('mklHeroSearch');
  if (hs) { hs.addEventListener('submit', function (e) { e.preventDefault(); ciz(); d.getElementById('paneSalon').scrollIntoView({ behavior: 'smooth', block: 'start' }); }); hs.addEventListener('input', function (e) { if (e.target.matches('input[type="text"]')) ciz(); }); }
  /* akordeon */
  hepsi('.fct-head').forEach(function (h) { h.addEventListener('click', function () { var f = h.closest('.fct'); f.classList.toggle('open'); h.setAttribute('aria-expanded', f.classList.contains('open') ? 'true' : 'false'); }); });
  /* branş şeridi */
  var serit = d.getElementById('typeStripTrack');
  if (serit) serit.addEventListener('click', function (e) { var s = e.target.closest('.subcat'); if (!s) return; e.preventDefault(); durum.brans = s.getAttribute('data-brans'); ciz(); });
  /* temizle */
  hepsi('[data-temizle]').forEach(function (t) { t.addEventListener('click', function (e) {
    e.preventDefault(); hepsi('input[type="checkbox"]', form).forEach(function (i) { i.checked = false; });
    if (q) q.value = ''; if (konum) konum.value = ''; durum.brans = 'all'; yakin(false);
  }); });
  /* sıralama menüsü */
  var dd = d.getElementById('sortDd'), sb = d.getElementById('sortBtn');
  if (dd) {
    sb.addEventListener('click', function (e) { e.stopPropagation(); var o = dd.classList.toggle('open'); sb.setAttribute('aria-expanded', o ? 'true' : 'false'); });
    d.addEventListener('click', function (e) { if (!e.target.closest('#sortDd')) { dd.classList.remove('open'); sb.setAttribute('aria-expanded', 'false'); } });
    hepsi('.sort-menu a', dd).forEach(function (a) { a.addEventListener('click', function (e) {
      e.preventDefault(); durum.sira = a.getAttribute('data-sira');
      hepsi('.sort-menu a', dd).forEach(function (x) { x.classList.toggle('active', x === a); });
      d.getElementById('sortCur').textContent = a.textContent.trim(); dd.classList.remove('open'); sb.setAttribute('aria-expanded', 'false'); ciz();
    }); });
  }
  /* mobil filtre çekmecesi */
  var side = d.getElementById('lstSide'), ov = d.getElementById('sheetOverlay');
  function acSheet() { side.classList.add('open'); ov.classList.add('open'); d.body.style.overflow = 'hidden'; }
  function kapatSheet() { side.classList.remove('open'); ov.classList.remove('open'); d.body.style.overflow = ''; }
  var bf = d.getElementById('btnFilter'); if (bf) bf.addEventListener('click', acSheet);
  [d.getElementById('sheetClose'), ov].forEach(function (x) { if (x) x.addEventListener('click', kapatSheet); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') kapatSheet(); });
  /* görünüm: liste / harita */
  hepsi('#mklViewSeg .vs-btn').forEach(function (b) { b.addEventListener('click', function () {
    durum.gorunum = b.getAttribute('data-view');
    hepsi('#mklViewSeg .vs-btn').forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    ciz();
  }); });
  var harita, katman;
  function satir(k) { var a = k.dataset; return '<div class="mp-item"><h4>' + a.ad + '</h4><div class="mp-meta"><span>' + a.bransad + '</span><span>' + a.yer + '</span></div><a class="btn btn-primary" style="margin-top:8px" href="' + k.querySelector('.mkl-card-link').getAttribute('href') + '">Detayı incele</a></div>'; }
  function haritaCiz(l) {
    var kap = d.getElementById('slMap'); if (!kap) return;
    if (!window.L) { kap.innerHTML = '<div class="lst-empty show" role="status"><span class="le-ico"><i class="fa-solid fa-map" aria-hidden="true"></i></span><h3>Harita yüklenemedi</h3><p>Liste görünümünden devam edebilirsin.</p></div>'; return; }
    if (!harita) {
      harita = L.map(kap, { zoomControl: true }).setView([40.99, 29.03], 11);
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',{maxZoom:19,subdomains:'abcd',attribution:'&copy; OpenStreetMap katkıcıları &copy; CARTO'}).addTo(harita);
      katman = L.layerGroup().addTo(harita);
    }
    katman.clearLayers(); var nok = [];
    l.forEach(function (k) {
      var a = k.dataset; if (!a.lat) return; nok.push([+a.lat, +a.lng]);
      L.marker([+a.lat, +a.lng], { icon: L.divIcon({ className: 'mkl-vpin', html: '<span class="vp"><i class="fa-solid fa-dumbbell" aria-hidden="true"></i></span>', iconSize: [30, 30], iconAnchor: [15, 15] }), title: a.ad })
        .bindPopup('<div class="mkl-popup">' + satir(k) + '</div>').addTo(katman);
    });
    setTimeout(function () { harita.invalidateSize(); if (nok.length) harita.fitBounds(nok, { padding: [40, 40], maxZoom: 13 }); }, 60);
  }
  /* kaydet (kalp) */
  grid.addEventListener('click', function (e) { var k = e.target.closest('.mkl-save'); if (!k) return; var on = k.getAttribute('aria-pressed') !== 'true'; k.setAttribute('aria-pressed', on ? 'true' : 'false'); k.classList.toggle('saved', on); k.querySelector('i').className = (on ? 'fa-solid' : 'fa-regular') + ' fa-heart'; });
  /* şerit: sürükleyerek kaydırma yerine oklar yok; yalnız yatay kaydırma */
  yakin(false);
  window.FIT_SALON = { ciz: ciz, durum: durum };
  /* Salon Öner penceresi (Gurme "Mekân Öner" kurgusu): ortada açılır, il seçilince ilçe açılır, gönderince teşekkür durumu. */
  (function () {
    var m = d.getElementById('soModal'), o = d.getElementById('soOverlay'), ac = d.getElementById('salonOnerBtn'); if (!m || !ac) return;
    var f = d.getElementById('soForm'), tm = d.getElementById('soTamam'), il = d.getElementById('soIl'), ilce = d.getElementById('soIlce'), ipucu = d.getElementById('soIpucu'), hata = d.getElementById('soHata');
    var ILCE = {}; try { ILCE = JSON.parse(m.getAttribute('data-ilce')); } catch (e) {}
    function goster() { f.hidden = false; tm.hidden = true; hata.hidden = true; m.classList.add('show'); o.classList.add('show'); d.body.style.overflow = 'hidden'; setTimeout(function () { d.getElementById('soAd').focus(); }, 60); }
    function kapat() { m.classList.remove('show'); o.classList.remove('show'); d.body.style.overflow = ''; ac.focus(); }
    d.body.appendChild(o); d.body.appendChild(m);   /* yuvarlak gövdenin katman bağlamından çıkar: pencere her şeyin üstünde açılır */
    ac.addEventListener('click', goster); o.addEventListener('click', kapat);
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('#soKapat,#soVazgec,#soTamamKapat')) kapat(); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && m.classList.contains('show')) kapat(); });
    il.addEventListener('change', function () { var l = ILCE[il.value] || []; ilce.innerHTML = '<option value="">' + (l.length ? 'İlçe seç' : 'Önce il seç') + '</option>' + l.map(function (x) { return '<option>' + x + '</option>'; }).join(''); ilce.disabled = !l.length; ipucu.hidden = !!l.length; });
    d.getElementById('soDosya').addEventListener('change', function () { var b = d.getElementById('soUpAd'), u = d.getElementById('soUp'); var v = this.files && this.files[0]; b.textContent = v ? v.name : b.getAttribute('data-varsayilan'); u.classList.toggle('has-file', !!v); });
    f.addEventListener('input', function () { hata.hidden = true; }); f.addEventListener('change', function () { hata.hidden = true; });
    f.addEventListener('submit', function (e) { e.preventDefault(); var ok = d.getElementById('soAd').value.trim() && il.value && ilce.value && d.getElementById('soNeden').value.trim(); hata.hidden = !!ok; if (!ok) return; f.reset(); ilce.disabled = true; ipucu.hidden = false; f.hidden = true; tm.hidden = false; });
  })();
  /* Karttaki harita düğmesi: liste sayfasında harita görünümüne geçer (başka sayfalarda bağlantı salon adresine gider). */
  d.addEventListener('click', function (e) {
    var h = e.target.closest('[data-harita]'); if (!h) return; var vb = d.querySelector('.vs-btn[data-view="harita"]'); if (!vb) return;
    e.preventDefault(); if (vb.getAttribute('aria-pressed') !== 'true') vb.click();
    var m = d.getElementById('slHarita'); if (m) setTimeout(function () { m.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 80);
  });
  /* Salon Bul (iki adım): seçimler soldaki filtrelere ve konum alanına yazılır, liste aynı kartlarla süzülür. */
  d.addEventListener('click', function (e) {
    var g = e.target.closest('#sbGoster'); if (!g) return;
    var p = d.getElementById('slBul'); if (!p || !form) return;
    hepsi('.fct-row input[type="checkbox"]', form).forEach(function (i) { if (i !== near2) i.checked = false; });
    function isaret(ad, deg) { var i = form.querySelector('input[name="' + ad + '"][value="' + deg + '"]'); if (i) i.checked = true; }
    hepsi('input[name="sbBrans"]:checked', p).forEach(function (i) { isaret('brans', i.value); });
    hepsi('input[name="sbOz"]:checked', p).forEach(function (i) { isaret('ozellik', i.value); });
    var fy = p.querySelector('#sbFiyat'), kn = p.querySelector('#sbKonum'), FYD = { 'Uygun': '1', 'Orta': '2', 'Üst': '3' };
    if (fy && FYD[fy.value]) isaret('fiyat', FYD[fy.value]);
    if (q) q.value = ''; if (konum) konum.value = (kn && kn.value && kn.value !== 'Fark etmez') ? kn.value : '';
    durum.brans = 'all'; hepsi('.subcat').forEach(function (x) { var on = x.getAttribute('data-brans') === 'all'; x.classList.toggle('active', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    ciz();
    var k = p.querySelector('[data-kapat]'); if (k) k.click();
    var bar = d.querySelector('.lst-bar'); if (bar) setTimeout(function () { bar.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
  });
})();
