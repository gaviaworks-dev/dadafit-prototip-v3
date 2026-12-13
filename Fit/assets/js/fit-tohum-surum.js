/* ==== TOHUM SÜRÜMÜ ====
   Tarayıcı deposunda eski bir sürümün tohum kayıtları kalmış olabilir
   (eski mekân/etkinlik adları "Örnek …", eski antrenör "Elif Şahin" ·
   slug elif-sahin). Bu betik sayfadaki her şeyden ÖNCE, <head>'de bir kez
   koşar: sürüm eskiyse tohum kaynaklı adları ve slug'ları yeniler,
   sürümü yazar. Hiçbir kayıt SİLİNMEZ; kullanıcının kendi girdiği değerler
   (fatura bilgisi, yorum metni, son aramalar, ayarlar) okunmaz bile.

   Etkilenen anahtarlar (yalnız varsa):
     dm_fit                 → randevular[].antrenor / slug
     dm_fit_mesaj_v1        → sohbetler{slug}.antrenor / slug (anahtar da taşınır)
     dm_fit_kayit_v1        → kayitlar[].ad / slug / href / meta
     dm_fit_challenge_v1    → ad içeren alanlar
   Sürüm: dm_fit_tohum_surum = 2 */
(function () {
  'use strict';
  var SURUM_ANAHTAR = 'dm_fit_tohum_surum', SURUM = 2, LS;
  try { LS = window.localStorage; if ((+LS.getItem(SURUM_ANAHTAR) || 0) >= SURUM) return; } catch (e) { return; }

  /* Eski → yeni (uzun olan önce). */
  var ADLAR = [
    ['Örnek Spor Merkezi, Kadıköy merkezde', 'Kadıköy Spor Merkezi, ilçe merkezinde'],
    ['Örnek Mah. Örnek Cad. No:1', 'Osmanağa Mah. Söğütlüçeşme Cad. No:1'],
    ['Örnek Dövüş Sporları', 'Hasanpaşa Dövüş Sporları'],
    ['Örnek Spor Merkezi', 'Kadıköy Spor Merkezi'],
    ['Örnek Pilates Stüdyosu', 'Moda Pilates Stüdyosu'],
    ['Örnek Yüzme Havuzu', 'Fikirtepe Yüzme Havuzu'],
    ['Örnek Yoga Evi', 'Çankaya Yoga Evi'],
    ['Örnek Crossfit Kutusu', 'Bornova Crossfit Kutusu'],
    ['Örnek Spor Kulübü', 'Sahil Koşu Kulübü'],
    ['Örnek Belediye', 'İlçe Belediyesi'],
    ['Örnek Dernek', 'Bisiklet Derneği'],
    ['Örnek Federasyon', 'Koşu Derneği'],
    ['Örnek Kulüp', 'Su Sporları Kulübü'],
    ['Örnek Düzenleyen', 'Koşu Topluluğu'],
    ['Örnek Kullanıcı', 'Elif Şahin'],
    ['Örnek Antrenör', 'Selin Aksoy'],
    ['Örnek Uzman', 'Dada Fit Uzmanı']
  ];
  var SLUGLAR = { 'elif-sahin': { slug: 'melis-karaca', ad: 'Melis Karaca' } };
  var AD_ALANLARI = { ad: 1, antrenor: 1, baslik: 1, t: 1, title: 1, meta: 1, alt: 1, ozet: 1, kurum: 1, duzenleyen: 1 };

  function metin(v, alan) {
    var y = v;
    ADLAR.forEach(function (c) { if (y.indexOf(c[0]) > -1) y = y.split(c[0]).join(c[1]); });
    if (alan && AD_ALANLARI[alan] && /^Örnek /.test(y)) y = y.replace(/^Örnek /, '');
    if (alan === 'ozet' && y === 'Örnek veri') y = 'Spor salonu';
    y = y.replace(/([?&](?:slug|antrenor)=)elif-sahin\b/g, '$1melis-karaca');
    return y;
  }
  function gez(o) {
    if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) o[i] = deger(o[i], null); return o; }
    var eski = o.slug && SLUGLAR[o.slug];
    Object.keys(o).forEach(function (k) { o[k] = deger(o[k], k); });
    if (eski) {
      o.slug = eski.slug;
      ['ad', 'antrenor'].forEach(function (k) { if (o[k] === 'Elif Şahin') o[k] = eski.ad; });
    }
    return o;
  }
  function deger(v, alan) {
    if (typeof v === 'string') return metin(v, alan);
    if (v && typeof v === 'object') return gez(v);
    return v;
  }
  function yenile(anahtar, ek) {
    var ham; try { ham = LS.getItem(anahtar); } catch (e) { return; }
    if (!ham) return;
    var d; try { d = JSON.parse(ham); } catch (e) { return; }
    if (!d || typeof d !== 'object') return;
    d = gez(d);
    if (ek) ek(d);
    var yeni = JSON.stringify(d);
    if (yeni !== ham) { try { LS.setItem(anahtar, yeni); } catch (e) {} }
  }

  yenile('dm_fit');
  yenile('dm_fit_mesaj_v1', function (d) {
    var s = d.sohbetler; if (!s) return;
    Object.keys(SLUGLAR).forEach(function (eski) {
      if (!s[eski]) return;
      var yeni = SLUGLAR[eski].slug;
      if (!s[yeni]) s[yeni] = s[eski];
      else {                                   /* ikisi de varsa eski sohbetteki mesajlar kaybolmaz */
        var var_ = {}, h = s[yeni].mesajlar || (s[yeni].mesajlar = []);
        h.forEach(function (m) { var_[m.id] = 1; });
        (s[eski].mesajlar || []).forEach(function (m) { if (!var_[m.id]) h.push(m); });
        h.sort(function (a, b) { return String(a.tarih).localeCompare(String(b.tarih)); });
      }
      delete s[eski];
    });
  });
  yenile('dm_fit_kayit_v1');
  yenile('dm_fit_challenge_v1');
  try { LS.setItem(SURUM_ANAHTAR, String(SURUM)); } catch (e) {}
})();
