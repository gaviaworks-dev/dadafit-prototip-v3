/* =====================================================================
   DadaFit · ANTRENÖR PANELİ · SOHBET DEPOSU
   ---------------------------------------------------------------------
   ÜYE TARAFI İLE AYNI VERİ BİÇİMİ (assets/js/fit-mesaj.js "MESAJ ŞEMASI"):
     { id, yon:'uye'|'antrenor', metin, tarih(ISO), ek:{ad,boyut,tur}|null }

   OKUMA (salt okunur — üye deposuna YAZILMAZ):
     · localStorage['dm_fit_mesaj_v1'].sohbetler['selin-aksoy']  → Elif Şahin
     · FIT_MESAJ.DEMO — üye ekranındaki sabit açılış demosu; üye tarafıyla
       AYNI kuralla eklenir: yalnız dm_fit.randevular'ın İLK antrenörü
       Selin Aksoy ise (fit-mesaj.js `mesajlar()`).
     · Diğer danışanlar → AP.sohbetler (örnek, aynı şema)

   YAZMA (antrenörün yanıtları) — AYRI anahtar, aynı şema:
     localStorage['dm_fit_antrenor_mesaj_v1'] = {
       surum:1, sohbetler:{ '<danisan-id>': { okundu: ISO|null, mesajlar:[Mesaj] } } }
     ⚠ VARSAYIM: gerçek sistemde iki taraf tek sohbet kaydını paylaşır.
       Prototipte üye deposu salt okunur tutulduğu için antrenör yanıtı
       üyeye İLETİLMEZ; ekran bunu yazar.

   Program/antrenman kartı paylaşımı şemaya alan EKLEMEDEN `ek` ile taşınır:
     ek:{ ad:'Evde İlk Adım…', boyut:0, tur:'dadafit/program', ref:'prg-…' }
     (`ref` isteğe bağlı ek alan; fit-mesaj.js göçü bilinmeyen alanı silmez.)
   ===================================================================== */
window.AP_MESAJ = (function () {
  'use strict';
  var UYE_ANAHTAR = 'dm_fit_mesaj_v1';
  var ANAHTAR = 'dm_fit_antrenor_mesaj_v1';
  var UYE_SLUG = 'selin-aksoy';          /* üyenin deposunda bu antrenörün anahtarı */
  var UYE_DANISAN = 'elif-sahin';        /* o deponun sahibi (örnek üye) */

  function oku(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function depo() {
    var d = oku(ANAHTAR);
    if (!d || typeof d !== 'object') d = { surum: 1, sohbetler: {} };
    if (!d.sohbetler) d.sohbetler = {};
    return d;
  }
  function yaz(d) { try { localStorage.setItem(ANAHTAR, JSON.stringify(d)); return true; } catch (e) { return false; } }
  function kullanilabilir() {
    try { localStorage.setItem('__ap_msj__', '1'); localStorage.removeItem('__ap_msj__'); return true; } catch (e) { return false; }
  }

  /* Üye tarafının demo kuralı: listedeki ilk antrenör Selin ise demo görünür. */
  function demoVarMi() {
    var r = oku('dm_fit'); var l = (r && r.randevular) || [];
    for (var i = 0; i < l.length; i++) if (l[i] && l[i].slug && l[i].antrenor) return l[i].slug === UYE_SLUG;
    /* Depoda hiç randevu yoksa kabuğun tohumu Selin'i yazar (fit-shell.js) */
    return true;
  }

  function uyeMesajlari() {
    var u = oku(UYE_ANAHTAR);
    var c = u && u.sohbetler && u.sohbetler[UYE_SLUG];
    var kendi = (c && Array.isArray(c.mesajlar)) ? c.mesajlar.filter(function (m) {
      return m && (m.yon === 'uye' || m.yon === 'antrenor') && typeof m.tarih === 'string';
    }) : [];
    var demo = (window.FIT_MESAJ && demoVarMi()) ? window.FIT_MESAJ.DEMO.slice() : [];
    return demo.concat(kendi).map(function (m) { var k = {}; for (var x in m) k[x] = m[x]; k.kaynak = 'uye'; return k; });
  }

  function mesajlar(id) {
    var temel = id === UYE_DANISAN ? uyeMesajlari() : ((window.AP && AP.sohbetler[id]) || []).slice();
    var c = depo().sohbetler[id];
    var kendi = c ? c.mesajlar.map(function (m) { var k = {}; for (var x in m) k[x] = m[x]; k.kaynak = 'antrenor-deposu'; return k; }) : [];
    return temel.concat(kendi).sort(function (a, b) { return String(a.tarih).localeCompare(String(b.tarih)); });
  }

  /* Antrenör için okunmamış: danışandan gelen (yon:'uye') ve son okuma anından yeni. */
  function okunmamis(id) {
    /* Antrenörün kendi son mesajı da "okudu" sayılır: yanıt yazdığı
       sohbette ondan önceki mesajlar okunmamış görünmez. */
    var c = depo().sohbetler[id]; var ok = c ? c.okundu : null;
    var l = mesajlar(id);
    l.forEach(function (m) { if (m.yon === 'antrenor' && (!ok || String(m.tarih) > String(ok))) ok = m.tarih; });
    return l.filter(function (m) { return m.yon === 'uye' && (!ok || String(m.tarih) > String(ok)); }).length;
  }
  function toplamOkunmamis() {
    if (!window.AP) return 0;
    return AP.danisanlar.reduce(function (t, d) { return t + okunmamis(d.id); }, 0);
  }
  function okunduIsaretle(id) {
    var d = depo();
    if (!d.sohbetler[id]) d.sohbetler[id] = { okundu: null, mesajlar: [] };
    d.sohbetler[id].okundu = new Date().toISOString();
    yaz(d); haber(id);
  }
  function gonder(id, metin, ek) {
    var t = String(metin || '').trim();
    if (!t && !ek) return null;
    var d = depo();
    if (!d.sohbetler[id]) d.sohbetler[id] = { okundu: null, mesajlar: [] };
    var m = { id: 'm_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7),
      yon: 'antrenor', metin: t, tarih: new Date().toISOString(), ek: ek || null };
    d.sohbetler[id].mesajlar.push(m);
    if (!yaz(d)) return null;
    haber(id);
    return m;
  }
  function haber(id) {
    try { window.dispatchEvent(new CustomEvent('ap-mesaj-degisti', { detail: { id: id } })); } catch (e) {}
  }

  return { UYE_ANAHTAR: UYE_ANAHTAR, ANAHTAR: ANAHTAR, UYE_DANISAN: UYE_DANISAN,
    mesajlar: mesajlar, okunmamis: okunmamis, toplamOkunmamis: toplamOkunmamis,
    okunduIsaretle: okunduIsaretle, gonder: gonder, kullanilabilir: kullanilabilir };
})();
