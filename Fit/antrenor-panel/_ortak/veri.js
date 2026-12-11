/* =====================================================================
   DadaFit · ANTRENÖR PANELİ · ÖRNEK VERİ (tek kaynak)
   ---------------------------------------------------------------------
   Tüm ekranlar bu diziden okur; hiçbir ekran kendi listesini elle yazmaz.

   KAYNAKLAR (mevcut prototipten, uydurulmadı):
     · antrenör künyesi  → antrenor-detay-v1.html (Selin Aksoy)
     · danışanlar        → antrenor-panelim-v1.html "Aktif danışanların"
                            (Elif Ş., Mert K., Zeynep A., Burak T., Deniz Y.,
                            Ayşe D.; biten: Selim O., Gizem V.) — soyadlar
                            ÖRNEK, panelim yalnız baş harfi veriyor
     · hizmetler         → admin/admin-hizmetler.html p-401/402/403 +
                            antrenor-panelim-v1.html paketleri
     · programlar        → antrenor-detay-v1.html "Selin'in Programları"
     · değerlendirmeler  → antrenor-detay-v1.html (A/B metinleri)
     · randevu durumları → assets/js/fit-shell.js randevuEtiket/randevuRozet

   VARSAYIM olarak işaretli alanlar (`varsayim:true` ya da metinde):
     · komisyon %10, alt sınır 1.000 ₺ → admin-hizmetler "Para parametreleri"
       örnek değerleri; antrenor-panelim-v1 bu değerleri BOŞ gösteriyor.
     · randevu tarihleri 11 Aralık 2026 etrafına kuruldu (örnek takvim).
   ===================================================================== */
window.AP = (function () {
  'use strict';

  var antrenor = {
    slug: 'selin-aksoy', ad: 'Selin Aksoy', kisa: 'SA',
    unvan: 'Egzersiz ve spor bilimleri uzmanı',
    sehir: 'İstanbul', ilce: 'Kadıköy',
    calisma: ['Online', 'Hibrit'], konum: 'İstanbul · yüz yüze (Kadıköy)',
    deneyim: 8, puan: 4.9, degerlendirmeSay: 120, danisanToplam: '180+',
    tavsiye: 96, besYildiz: 88, yanit: '~3 saat', saatler: 'Hafta içi 09:00–20:00',
    diller: ['Türkçe', 'İngilizce'],
    kisaTanitim: 'Egzersiz ve spor bilimleri uzmanı olarak çalışan DadaFit onaylı antrenör. Hedefini dinleyip programı sana göre kurar; seans aralarında takip ve geri bildirimle ilerlemeni izler.',
    profilMetni: 'Antrenman, kendini kötü hissettiren bir ceza değil; hayatına oturan bir alışkanlık olmalı. Danışanlarımla önce hedefini, günlük rutinini ve evindeki imkanları konuşuyoruz — pahalı ekipman ya da spor salonu üyeliği şart değil. Sonra haftalık olarak güncellenen, sürdürülebilir ve senin tempona uygun bir plan kuruyoruz.',
    uzmanlik: ['Güç & Kondisyon', 'Evde Antrenman', 'Kilo Yönetimi', 'Başlangıç Seviyesi', 'Ekipmansız Çalışma', 'Alışkanlık Kurma'],
    farklar: [
      { ikon: 'fa-solid fa-rotate', baslik: 'Haftalık revizyon', metin: 'Plan, ilerlemene ve geri bildirimine göre her hafta yeniden ayarlanır.' },
      { ikon: 'fa-solid fa-house', baslik: 'Evinde çalış', metin: 'Salon gerekmez — vücut ağırlığı ve evindeki birkaç eşya yeterli.' },
      { ikon: 'fa-solid fa-comments', baslik: 'Seans arası destek', metin: 'Sorularına mesajla genelde 3 saat içinde dönüş yaparım.' },
      { ikon: 'fa-solid fa-heart', baslik: 'Beden-pozitif yaklaşım', metin: 'Karşılaştırma değil, kendi ilerlemen. Herkesi olduğu yerden kabul ederim.' }
    ],
    belgeler: [
      { ad: 'Spor Bilimleri (Lisans)', kurum: 'Marmara Üniversitesi', yil: '', durum: 'dogrulandi' },
      { ad: 'NASM Kişisel Antrenörlük', kurum: 'NASM', yil: '2017', durum: 'dogrulandi' }
    ],
    yeniDanisan: true
  };

  /* kademe: 'ucretsiz' | 'pro' | 'promax' — FIT_PAKET anahtarları.
     Elif Şahin'in kademesi UYDURULMAZ: üye tarafının kaydından
     (FIT_PAKET.aktifKademe → localStorage.dm_user.paket) okunur. */
  var danisanlar = [
    { id: 'elif-sahin', ad: 'Elif Şahin', kisa: 'Elif Ş.', kademe: 'uye-deposu', durum: 'aktif',
      paket: 'Sürdürülebilir Rutin', seans: { kalan: 7, toplam: 12 }, paketBitis: '2027-01-02',
      sonEtkilesim: '2 gün önce', baslangic: '2026-10-02', calisma: 'Online',
      hedef: 'Düzenli hareket alışkanlığı ve kilo yönetimi', seviye: 'Başlangıç',
      program: 'prg-evde-ilk-adim', hafta: 3, uyum: 83, uyeDeposu: true,
      paylasim: { gecmis: true, agri: true, enerji: false, olcum: false },
      kisit: 'Sol dizde hafif hassasiyet; derin squat yerine kutuya oturuş.',
      etiket: [] },
    { id: 'mert-kaya', ad: 'Mert Kaya', kisa: 'Mert K.', kademe: 'promax', durum: 'aktif',
      paket: 'Başlangıç Paketi', seans: { kalan: 2, toplam: 4 }, paketBitis: '2026-12-28',
      sonEtkilesim: 'dün', baslangic: '2026-11-28', calisma: 'Yüz yüze',
      hedef: 'Kuvvet temeli', seviye: 'Orta', program: 'prg-kuvvet-temeli', hafta: 2, uyum: 92,
      paylasim: { gecmis: true, agri: true, enerji: true, olcum: true }, kisit: '', etiket: [] },
    { id: 'zeynep-arslan', ad: 'Zeynep Arslan', kisa: 'Zeynep A.', kademe: 'pro', durum: 'aktif',
      paket: 'Sürdürülebilir Rutin', seans: { kalan: 10, toplam: 12 }, paketBitis: '2027-02-20',
      sonEtkilesim: '5 gün önce', baslangic: '2026-11-20', calisma: 'Online',
      hedef: 'Postür ve sırt ağrısını azaltmak', seviye: 'Başlangıç', program: 'prg-kilo-yonetimi', hafta: 1, uyum: 70,
      paylasim: { gecmis: true, agri: true, enerji: false, olcum: true }, kisit: 'Masa başı çalışıyor; boyun-omuz gerginliği.', etiket: [] },
    { id: 'burak-tunc', ad: 'Burak Tunç', kisa: 'Burak T.', kademe: 'ucretsiz', durum: 'aktif',
      paket: 'Başlangıç Paketi', seans: { kalan: 3, toplam: 4 }, paketBitis: '2026-12-20',
      sonEtkilesim: '3 hafta önce', baslangic: '2026-11-20', calisma: 'Online',
      hedef: 'Koşuya başlamak', seviye: 'Başlangıç', program: null, hafta: 0, uyum: 25,
      paylasim: { gecmis: false, agri: false, enerji: false, olcum: false }, kisit: '', etiket: ['etkilesim-yok'] },
    { id: 'deniz-yalcin', ad: 'Deniz Yalçın', kisa: 'Deniz Y.', kademe: 'pro', durum: 'aktif',
      paket: 'Sürdürülebilir Rutin', seans: { kalan: 4, toplam: 12 }, paketBitis: '2027-01-10',
      sonEtkilesim: 'bugün', baslangic: '2026-10-10', calisma: 'Hibrit',
      hedef: 'Kilo yönetimi', seviye: 'Orta', program: 'prg-kilo-yonetimi', hafta: 6, uyum: 88,
      paylasim: { gecmis: true, agri: true, enerji: true, olcum: true }, kisit: '', etiket: [] },
    { id: 'ayse-dogan', ad: 'Ayşe Doğan', kisa: 'Ayşe D.', kademe: 'ucretsiz', durum: 'aktif',
      paket: 'Başlangıç Paketi', seans: { kalan: 1, toplam: 4 }, paketBitis: '2026-12-14',
      sonEtkilesim: '6 gün önce', baslangic: '2026-11-14', calisma: 'Online',
      hedef: 'Doğum sonrası güvenli dönüş', seviye: 'Başlangıç', program: 'prg-evde-ilk-adim', hafta: 4, uyum: 64,
      paylasim: { gecmis: true, agri: true, enerji: false, olcum: false }, kisit: 'Doğum sonrası 6. ay; karın içi basıncı artıran hareketler yok.', etiket: ['paket-bitiyor'] },
    { id: 'selim-oral', ad: 'Selim Oral', kisa: 'Selim O.', kademe: 'pro', durum: 'tamamlandi',
      paket: 'Sürdürülebilir Rutin', seans: { kalan: 0, toplam: 12 }, paketBitis: '2026-07-04', bitisMetni: '4 Temmuz 2026',
      sonEtkilesim: '5 ay önce', baslangic: '2026-04-04', calisma: 'Online', hedef: 'Kondisyon', seviye: 'Orta',
      program: 'prg-kilo-yonetimi', hafta: 8, uyum: 95, paylasim: { gecmis: false, agri: false, enerji: false, olcum: false }, kisit: '', etiket: [] },
    { id: 'gizem-vural', ad: 'Gizem Vural', kisa: 'Gizem V.', kademe: 'ucretsiz', durum: 'suresi-doldu',
      paket: 'Başlangıç Paketi', seans: { kalan: 2, toplam: 4 }, paketBitis: '2026-06-18', bitisMetni: '18 Haziran 2026',
      sonEtkilesim: '6 ay önce', baslangic: '2026-05-18', calisma: 'Online', hedef: 'Esneklik', seviye: 'Başlangıç',
      program: null, hafta: 0, uyum: 40, paylasim: { gecmis: false, agri: false, enerji: false, olcum: false }, kisit: '', etiket: [] }
  ];

  /* Yeni danışan talepleri: profilden gelen, henüz onaylanmamış randevu
     talepleri ("onay-bekliyor"). Kişi henüz danışan değildir. */
  var talepler = [
    { id: 't-ece', ad: 'Ece Korkmaz', kisa: 'Ece K.', kademe: 'pro', hizmet: 'Tanışma Görüşmesi', tarih: '2026-12-12', saat: '11:00', not: 'Ofis çalışanıyım, akşamları 30 dk ayırabilirim.', gelis: '2 saat önce' },
    { id: 't-baris', ad: 'Barış Yılmaz', kisa: 'Barış Y.', kademe: 'ucretsiz', hizmet: 'Tanışma Görüşmesi', tarih: '2026-12-15', saat: '18:00', not: 'İlk 5K hedefim var, nereden başlamalıyım?', gelis: 'dün' },
    { id: 't-cansu', ad: 'Cansu Er', kisa: 'Cansu E.', kademe: 'promax', hizmet: 'Aylık Paket', tarih: '2026-12-16', saat: '09:00', not: 'Yapay zekâ planımı bir antrenörle birlikte uyarlamak istiyorum.', gelis: 'dün' }
  ];

  /* fiyat:null → "Ücret onay bekliyor" (panelim ile aynı dil) */
  var hizmetler = [
    { id: 'p-401', ad: 'Tanışma Görüşmesi', tip: 'Görüşme', kapsam: '15 dk görüntülü görüşme', sure: '15 dk', seans: 1, gecerlilik: '—', yer: 'Online', fiyat: 0, durum: 'yayinda', satis30: 9, kullanan: 0, aciklama: 'Hedef ve hareket geçmişi konuşulur.' },
    { id: 'p-402', ad: 'Birebir Seans', tip: 'Tek seans', kapsam: '60 dk görüntülü antrenman', sure: '60 dk', seans: 1, gecerlilik: '—', yer: 'Online', fiyat: 450, durum: 'yayinda', satis30: 12, kullanan: 0, aciklama: 'Kişiye özel, o gün için uyarlanır.' },
    { id: 'p-403', ad: 'Aylık Paket', tip: 'Aylık paket', kapsam: '4 seans / ay', sure: '4 seans / ay', seans: 4, gecerlilik: '1 ay', yer: 'Online', fiyat: 1600, durum: 'yayinda', satis30: 5, kullanan: 0, aciklama: 'Haftalık plan takibi ve mesajla destek.' },
    { id: 'pk-baslangic', ad: 'Başlangıç Paketi', tip: 'Seans paketi', kapsam: '4 seans · 1 ay içinde', sure: '4 seans', seans: 4, gecerlilik: '1 ay', yer: 'Online', fiyat: null, durum: 'yayinda', satis30: 2, kullanan: 3, aciklama: 'Hareket taraması ve ilk dört haftalık plan.' },
    { id: 'pk-rutin', ad: 'Sürdürülebilir Rutin', tip: 'Seans paketi', kapsam: '12 seans · 3 ay içinde', sure: '12 seans', seans: 12, gecerlilik: '3 ay', yer: 'Online + yüz yüze', fiyat: null, durum: 'yayinda', satis30: 1, kullanan: 3, aciklama: 'Üç ay boyunca haftalık revizyonlu plan.' },
    { id: 'pk-tek', ad: 'Tek Seans', tip: 'Tek seans', kapsam: '1 seans · 50 dk', sure: '50 dk', seans: 1, gecerlilik: '—', yer: 'Online', fiyat: null, durum: 'taslak', satis30: 0, kullanan: 0, aciklama: 'Dizinde görünmüyor.' },
    { id: 'pk-donusum', ad: '8 Haftalık Dönüşüm Paketi', tip: 'Program', kapsam: '8 hafta · antrenör + diyetisyen + Gastro menüsü', sure: '8 hafta', seans: 8, gecerlilik: '8 hafta', yer: 'Online', fiyat: null, durum: 'onay-bekliyor', satis30: 0, kullanan: 0, aciklama: 'antrenor-detay-v1 "Koçluk paketleri" bölümünden; fiyatı antrenör belirler.' }
  ];

  /* seviye: Başlangıç/Orta/İleri · kademe: programın üye tarafındaki kilidi
     (fit-paket.js "Çok haftalık programların tamamı" → Pro). */
  var programlar = [
    { id: 'prg-evde-ilk-adim', ad: 'Evde İlk Adım: Ekipmansız Güç', seviye: 'Başlangıç', hafta: 6, gun: 3, dk: '20–30 dk', ekipman: 'Ekipmansız', kademe: 'pro', ozet: 'Salona gitmeden, evinde vücut ağırlığıyla temel kuvvet ve hareket alışkanlığı kur.' },
    { id: 'prg-kilo-yonetimi', ad: 'Sürdürülebilir Kilo Yönetimi', seviye: 'Orta', hafta: 8, gun: 4, dk: '30–40 dk', ekipman: 'Online takip', kademe: 'pro', ozet: 'Tempolu kardiyo ile kuvveti dengeleyen, günlük hayata oturan bir hareket düzeni.' },
    { id: 'prg-kuvvet-temeli', ad: 'Kuvvet Temeli', seviye: 'Orta', hafta: 4, gun: 3, dk: '40 dk', ekipman: 'Dambıl', kademe: 'pro', ozet: 'Dört seanslık paketle birlikte verilen temel kuvvet planı.' },
    { id: 'prg-yeni-baslayan', ad: 'Yeni Başlayanlar 4 Haftalık Program', seviye: 'Başlangıç', hafta: 4, gun: 3, dk: '20 dk', ekipman: 'Ekipmansız', kademe: 'ucretsiz', ozet: 'Ücretsiz kademede açık olan tek çok haftalık program.' }
  ];

  /* Antrenman günleri — antrenor-detay-v1 "Örnek program" (Gün 1/2/3)
     egzersiz adları admin-hareketler kataloğundan ve genel adlardan */
  var gunler = [
    { ad: 'Gün 1 · Tüm vücut', dk: 30, ekipman: 'Ekipmansız', hareketler: [
      { ad: 'Vücut ağırlığıyla squat', set: 3, tekrar: '12', dinlenme: '60 sn' },
      { ad: 'Dizden şınav', set: 3, tekrar: '8–10', dinlenme: '60 sn' },
      { ad: 'Glute köprü', set: 3, tekrar: '15', dinlenme: '45 sn' },
      { ad: 'Dead Bug (Ölü Böcek)', set: 3, tekrar: '10 / taraf', dinlenme: '45 sn' }
    ] },
    { ad: 'Gün 2 · Mobilite', dk: 15, ekipman: 'Mat', hareketler: [
      { ad: 'Kedi-deve', set: 2, tekrar: '10', dinlenme: '—' },
      { ad: '90/90 kalça mobilitesi', set: 2, tekrar: '8 / taraf', dinlenme: '—' },
      { ad: 'Göğüs açma (duvar)', set: 2, tekrar: '30 sn', dinlenme: '—' }
    ] },
    { ad: 'Gün 3 · Alt vücut', dk: 30, ekipman: 'Ekipmansız', hareketler: [
      { ad: 'Geri lunge', set: 3, tekrar: '10 / bacak', dinlenme: '60 sn' },
      { ad: 'Kutuya oturuş', set: 3, tekrar: '12', dinlenme: '60 sn' },
      { ad: 'Dağ Tırmanışı (Mountain Climber)', set: 3, tekrar: '30 sn', dinlenme: '45 sn' }
    ] }
  ];

  var atamalar = [
    { id: 'at-1', danisan: 'elif-sahin', program: 'prg-evde-ilk-adim', baslangic: '2026-11-23', gunler: ['Pzt', 'Çar', 'Cum'], hafta: 3, uyum: 83, durum: 'devam' },
    { id: 'at-2', danisan: 'elif-sahin', program: 'prg-kilo-yonetimi', baslangic: '2026-10-02', gunler: ['Sal', 'Per', 'Cmt', 'Paz'], hafta: 8, uyum: 76, durum: 'tamamlandi' },
    { id: 'at-3', danisan: 'mert-kaya', program: 'prg-kuvvet-temeli', baslangic: '2026-12-01', gunler: ['Pzt', 'Çar', 'Cum'], hafta: 2, uyum: 92, durum: 'devam' },
    { id: 'at-4', danisan: 'zeynep-arslan', program: 'prg-kilo-yonetimi', baslangic: '2026-12-07', gunler: ['Sal', 'Per', 'Cmt'], hafta: 1, uyum: 70, durum: 'devam' },
    { id: 'at-5', danisan: 'deniz-yalcin', program: 'prg-kilo-yonetimi', baslangic: '2026-10-30', gunler: ['Pzt', 'Sal', 'Per', 'Cmt'], hafta: 6, uyum: 88, durum: 'devam' },
    { id: 'at-6', danisan: 'ayse-dogan', program: 'prg-evde-ilk-adim', baslangic: '2026-11-16', gunler: ['Pzt', 'Çar', 'Cum'], hafta: 4, uyum: 64, durum: 'duraklatildi' }
  ];

  /* durum anahtarları fit-shell.js ile AYNI:
     onay-bekliyor · onaylandi · tamamlandi · iptal · ertelendi · gelmedi */
  var randevular = [
    { id: 'r-01', danisan: 'deniz-yalcin', hizmet: 'Sürdürülebilir Rutin · seans', tarih: '2026-12-11', saat: '10:00', sure: 50, yer: 'Online', durum: 'tamamlandi' },
    { id: 'r-02', danisan: 'elif-sahin', hizmet: 'Sürdürülebilir Rutin · seans', tarih: '2026-12-11', saat: '18:00', sure: 50, yer: 'Online', durum: 'onaylandi' },
    { id: 'r-03', danisan: 'mert-kaya', hizmet: 'Başlangıç Paketi · seans', tarih: '2026-12-11', saat: '19:30', sure: 50, yer: 'Yüz yüze · Kadıköy', durum: 'onaylandi' },
    { id: 'r-04', talep: 't-ece', hizmet: 'Tanışma Görüşmesi', tarih: '2026-12-12', saat: '11:00', sure: 15, yer: 'Online', durum: 'onay-bekliyor' },
    { id: 'r-05', danisan: 'zeynep-arslan', hizmet: 'Sürdürülebilir Rutin · seans', tarih: '2026-12-14', saat: '09:00', sure: 50, yer: 'Online', durum: 'onaylandi' },
    { id: 'r-06', talep: 't-baris', hizmet: 'Tanışma Görüşmesi', tarih: '2026-12-15', saat: '18:00', sure: 15, yer: 'Online', durum: 'onay-bekliyor' },
    { id: 'r-07', danisan: 'ayse-dogan', hizmet: 'Başlangıç Paketi · seans', tarih: '2026-12-16', saat: '19:00', sure: 50, yer: 'Online', durum: 'ertelendi', not: '9 Aralık\'tan ertelendi (danışan, 24 saatten önce)' },
    { id: 'r-08', talep: 't-cansu', hizmet: 'Aylık Paket · ilk seans', tarih: '2026-12-16', saat: '09:00', sure: 60, yer: 'Online', durum: 'onay-bekliyor' },
    { id: 'r-09', danisan: 'elif-sahin', hizmet: 'Sürdürülebilir Rutin · seans', tarih: '2026-12-17', saat: '18:00', sure: 50, yer: 'Online', durum: 'onaylandi' },
    { id: 'r-10', danisan: 'deniz-yalcin', hizmet: 'Birebir Seans', tarih: '2026-12-18', saat: '08:00', sure: 60, yer: 'Yüz yüze · Kadıköy', durum: 'onaylandi' },
    { id: 'r-11', danisan: 'elif-sahin', hizmet: 'Sürdürülebilir Rutin · seans', tarih: '2026-12-09', saat: '18:00', sure: 50, yer: 'Online', durum: 'tamamlandi' },
    { id: 'r-12', danisan: 'burak-tunc', hizmet: 'Başlangıç Paketi · seans', tarih: '2026-12-08', saat: '19:00', sure: 50, yer: 'Online', durum: 'gelmedi' },
    { id: 'r-13', danisan: 'ayse-dogan', hizmet: 'Başlangıç Paketi · seans', tarih: '2026-12-05', saat: '19:00', sure: 50, yer: 'Online', durum: 'iptal', not: 'Son 24 saatte iptal — seans kullanılmış sayıldı' },
    { id: 'r-14', danisan: 'mert-kaya', hizmet: 'Başlangıç Paketi · seans', tarih: '2026-12-04', saat: '19:30', sure: 50, yer: 'Yüz yüze · Kadıköy', durum: 'tamamlandi' }
  ];

  var notlar = {
    'elif-sahin': [
      { tarih: '2026-12-09', metin: 'Kutuya oturuşta diz hizası iyi. Gelecek hafta tempo 3-1-1 deneyelim.' },
      { tarih: '2026-07-31', metin: 'Diz açısına dikkat; 2 hafta ağırlığı sabit tut.' }
    ],
    'mert-kaya': [{ tarih: '2026-12-04', metin: 'Dambıl RDL formu oturdu, 12 kg → 14 kg.' }],
    'ayse-dogan': [{ tarih: '2026-11-21', metin: 'Doktor onayı alındı (danışan beyanı). Karın içi basıncı artıran hareketler yok.' }]
  };

  var gecmis = {
    'elif-sahin': [
      { tarih: '2026-12-10', ad: 'Gün 3 · Alt vücut', dk: 31, kaynak: 'Ölçüldü' },
      { tarih: '2026-12-08', ad: 'Gün 2 · Mobilite', dk: 16, kaynak: 'Ölçüldü' },
      { tarih: '2026-12-05', ad: 'Gün 1 · Tüm vücut', dk: 28, kaynak: 'Beyan' },
      { tarih: '2026-12-03', ad: 'Gün 3 · Alt vücut', dk: 30, kaynak: 'Ölçüldü' },
      { tarih: '2026-12-01', ad: 'Gün 2 · Mobilite', dk: 15, kaynak: 'Cihaz' }
    ]
  };

  /* Elif dışındaki sohbetler: fit-mesaj.js MESAJ ŞEMASI ile AYNI biçim
     {id, yon:'uye'|'antrenor', metin, tarih, ek:{ad,boyut,tur}|null}.
     Elif Şahin'in sohbeti burada YOK — üye deposundan okunur. */
  var sohbetler = {
    'mert-kaya': [
      { id: 'mk-1', yon: 'antrenor', metin: 'Cuma 19:30 seansında RDL\'ye 14 kg ile başlayalım.', tarih: '2026-12-09T15:10:00.000Z', ek: null },
      { id: 'mk-2', yon: 'uye', metin: 'Tamam hocam. Bu hafta iki antrenmanı tamamladım.', tarih: '2026-12-10T17:42:00.000Z', ek: null },
      { id: 'mk-3', yon: 'uye', metin: 'Squat videomu ekledim, sırtım düz mü?', tarih: '2026-12-10T17:44:00.000Z', ek: { ad: 'squat-form.mp4', boyut: 18350080, tur: 'video/mp4' } }
    ],
    'zeynep-arslan': [
      { id: 'za-1', yon: 'uye', metin: 'Masa başında boynum çok kasılıyor, araya ne ekleyebilirim?', tarih: '2026-12-06T09:20:00.000Z', ek: null },
      { id: 'za-2', yon: 'antrenor', metin: 'Her saat başı 2 dakikalık göğüs açma ve boyun mobilitesi ekleyelim. Programına not düştüm.', tarih: '2026-12-06T11:05:00.000Z', ek: null }
    ],
    'deniz-yalcin': [
      { id: 'dy-1', yon: 'uye', metin: 'Bugünkü seans çok iyiydi, teşekkürler!', tarih: '2026-12-11T11:02:00.000Z', ek: null },
      { id: 'dy-2', yon: 'uye', metin: 'Bu haftanın ölçümlerini paylaştım.', tarih: '2026-12-11T11:03:00.000Z', ek: { ad: 'olcum-aralik.pdf', boyut: 184320, tur: 'application/pdf' } }
    ],
    'ayse-dogan': [
      { id: 'ad-1', yon: 'antrenor', metin: 'Paketinde 1 seans kaldı. Devam etmek istersen yeni paket profilimde.', tarih: '2026-12-05T10:00:00.000Z', ek: null },
      { id: 'ad-2', yon: 'uye', metin: 'Çarşamba seansını erteleyebilir miyiz? Bebek hastalandı.', tarih: '2026-12-08T20:15:00.000Z', ek: null }
    ],
    'burak-tunc': [
      { id: 'bt-1', yon: 'antrenor', metin: 'Pazartesi seansında seni göremedim, her şey yolunda mı?', tarih: '2026-11-20T19:20:00.000Z', ek: null }
    ]
  };

  var hazirYanitlar = [
    { id: 'hy-1', baslik: 'Seans hatırlatma', metin: 'Merhaba! Yarınki seansımızı hatırlatmak istedim. Spor ayakkabın ve suyun yanında olsun.' },
    { id: 'hy-2', baslik: 'Program güncellendi', metin: 'Bu haftanın programını güncelledim; Programlarım ekranında yeni günleri görebilirsin.' },
    { id: 'hy-3', baslik: 'Form videosu iste', metin: 'Bu hareketi yaparken yandan kısa bir video çekip gönderebilir misin? Formuna birlikte bakalım.' },
    { id: 'hy-4', baslik: 'Erteleme kuralı', metin: 'Seans saatinden 24 saat önceye kadar ertelersen seans paketine geri sayılır; son 24 saatte iptal edilen seans kullanılmış sayılır.' },
    { id: 'hy-5', baslik: 'Paket bitiyor', metin: 'Paketinde son seansın kaldı. Devam etmek istersen profilimden yeni bir paket seçebilirsin; planın ve mesaj geçmişin kesintisiz sürer.' }
  ];

  /* Kazanç — komisyon %10 VARSAYIM (admin-hizmetler örneği). Fiyatı
     onaylanmamış paket satışları toplama katılmaz, "—" basılır. */
  var para = { komisyon: 10, altSinir: 1000, faturaEsigi: 10000, odemeGunu: 'Ay sonu, toplu', varsayim: true,
    iban: 'TR•• •••• •••• •••• •••• 4410', hesapAdi: 'Selin Aksoy' };
  var donemler = [
    { ad: 'Aralık 2026', brut: 2250, satis: 5, durum: 'acik', odeme: '31 Aralık 2026 (beklenen)' },
    { ad: 'Kasım 2026', brut: 6850, satis: 11, durum: 'odendi', odeme: '30 Kasım 2026' },
    { ad: 'Ekim 2026', brut: 4300, satis: 8, durum: 'odendi', odeme: '31 Ekim 2026' },
    { ad: 'Eylül 2026', brut: 900, satis: 2, durum: 'birikti', odeme: 'Ekim dönemine eklendi' }
  ];
  var satislar = [
    { tarih: '2026-12-11', danisan: 'Deniz Y.', hizmet: 'Birebir Seans', tutar: 450, durum: 'tahsil' },
    { tarih: '2026-12-10', danisan: 'Mert K.', hizmet: 'Birebir Seans', tutar: 450, durum: 'tahsil' },
    { tarih: '2026-12-07', danisan: 'Zeynep A.', hizmet: 'Birebir Seans', tutar: 450, durum: 'tahsil' },
    { tarih: '2026-12-04', danisan: 'Deniz Y.', hizmet: 'Birebir Seans', tutar: 450, durum: 'tahsil' },
    { tarih: '2026-12-02', danisan: 'Mert K.', hizmet: 'Birebir Seans', tutar: 450, durum: 'tahsil' },
    { tarih: '2026-11-28', danisan: 'Mert K.', hizmet: 'Başlangıç Paketi', tutar: null, durum: 'tahsil' },
    { tarih: '2026-11-20', danisan: 'Zeynep A.', hizmet: 'Sürdürülebilir Rutin', tutar: null, durum: 'tahsil' },
    { tarih: '2026-11-18', danisan: 'Deniz Y.', hizmet: 'Aylık Paket', tutar: 1600, durum: 'tahsil' },
    { tarih: '2026-11-14', danisan: 'Ayşe D.', hizmet: 'Başlangıç Paketi', tutar: null, durum: 'tahsil' },
    { tarih: '2026-11-03', danisan: 'Gizem V.', hizmet: 'Birebir Seans', tutar: 450, durum: 'iade', not: 'İade: hakedişten düşer, komisyon geri gelmez' }
  ];

  var degerlendirmeler = [
    { id: 'dg-1', kisi: 'Selim O.', puan: 5, tarih: '2026-07-06', paket: 'Sürdürülebilir Rutin', metin: 'Planı hayatıma uydurdu; mesajlara aynı gün dönüyor.', yanit: 'Teşekkürler Selim, 12 seansın tamamını bitiren az kişi var!' },
    { id: 'dg-2', kisi: 'Deniz Y.', puan: 5, tarih: '2026-12-02', paket: 'Sürdürülebilir Rutin', metin: 'Form videolarına verdiği geri bildirim çok işime yaradı.', yanit: null },
    { id: 'dg-3', kisi: 'Zeynep A.', puan: 4, tarih: '2026-11-29', paket: 'Sürdürülebilir Rutin', metin: 'Masa başı için verdiği küçük molalar boyun ağrımı azalttı. Seans saatleri biraz daha esnek olabilirdi.', yanit: null },
    { id: 'dg-4', kisi: 'Gizem V.', puan: 4, tarih: '2026-06-20', paket: 'Başlangıç Paketi', metin: 'Program iyiydi, ben aksattım. Hatırlatmaları nazikti.', yanit: 'Kapı her zaman açık Gizem, hazır olduğunda devam ederiz.' },
    { id: 'dg-5', kisi: 'Mert K.', puan: 5, tarih: '2026-12-09', paket: 'Başlangıç Paketi', metin: 'Yüz yüze seanslarda tekniğe çok dikkat ediyor, kendimi güvende hissettim.', yanit: null }
  ];

  /* ---- yardımcılar --------------------------------------------------- */
  var AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var AY_KISA = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  var GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function tarihObj(t) { var p = String(t).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function tarihMetni(t, gunlu) {
    var d = tarihObj(t);
    return d.getDate() + ' ' + AYLAR[d.getMonth()] + (gunlu ? ', ' + GUNLER[d.getDay()] : ' ' + d.getFullYear());
  }
  function tarihKisa(t) { var d = tarihObj(t); return d.getDate() + ' ' + AY_KISA[d.getMonth()]; }
  function para_(n) {
    if (n === null || n === undefined) return '—';
    return n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺';
  }
  function bul(dizi, id) { for (var i = 0; i < dizi.length; i++) if (dizi[i].id === id) return dizi[i]; return null; }
  function monogram(ad) {
    var p = String(ad || '').trim().split(/\s+/);
    return ((p[0] || '?')[0] + (p.length > 1 ? p[p.length - 1][0] : '')).toLocaleUpperCase('tr-TR');
  }

  /* Kademe — Elif için üye deposundan, diğerleri veriden */
  function kademe(d) {
    var k = d.kademe;
    if (k === 'uye-deposu') {
      try { k = window.FIT_PAKET ? window.FIT_PAKET.aktifKademe() : 'ucretsiz'; } catch (e) { k = 'ucretsiz'; }
    }
    return k;
  }
  function kademeAd(k) {
    if (window.FIT_PAKET) { var t = window.FIT_PAKET.kademe(k); if (t) return t.ad; }
    return { ucretsiz: 'Ücretsiz', pro: 'Pro', promax: 'Pro Max' }[k] || k;
  }
  function kademeRozet(k, kaynakNotu) {
    var sinif = { ucretsiz: 'pasif', pro: 'olumlu', promax: 'dolu' }[k] || 'pasif';
    var ikon = { ucretsiz: 'fa-user', pro: 'fa-bolt', promax: 'fa-gem' }[k] || 'fa-user';
    return '<span class="rozet ikonlu ap-kademe ' + sinif + '"' + (kaynakNotu ? ' title="Üye tarafındaki kademe kaydından (dm_user.paket) okunur"' : '') +
      '><i class="fa-solid ' + ikon + '" aria-hidden="true"></i> ' + esc(kademeAd(k)) + '</span>';
  }

  var RANDEVU = {
    etiket: { 'onay-bekliyor': 'Onay bekliyor', onaylandi: 'Onaylandı', tamamlandi: 'Tamamlandı', iptal: 'İptal edildi', ertelendi: 'Ertelendi', gelmedi: 'Gelinmedi' },
    rozet: { 'onay-bekliyor': 'bekleme', onaylandi: 'olumlu', tamamlandi: 'olumlu', iptal: 'pasif', ertelendi: 'bekleme', gelmedi: 'durdu' },
    ikon: { 'onay-bekliyor': 'fa-hourglass-half', onaylandi: 'fa-circle-check', tamamlandi: 'fa-flag-checkered', iptal: 'fa-ban', ertelendi: 'fa-clock-rotate-left', gelmedi: 'fa-user-xmark' }
  };
  function randevuRozet(durum) {
    return '<span class="rozet ikonlu ' + (RANDEVU.rozet[durum] || 'pasif') + '"><i class="fa-solid ' + (RANDEVU.ikon[durum] || 'fa-circle') +
      '" aria-hidden="true"></i> ' + esc(RANDEVU.etiket[durum] || durum) + '</span>';
  }
  function randevuKisi(r) {
    if (r.danisan) { var d = bul(danisanlar, r.danisan); return { ad: d.ad, kisa: d.kisa, id: d.id, kademe: kademe(d), danisan: true }; }
    var t = bul(talepler, r.talep); return { ad: t.ad, kisa: t.kisa, id: t.id, kademe: t.kademe, danisan: false };
  }

  /* Üye tarafındaki randevular (dm_fit.randevular, slug selin-aksoy) —
     SALT OKUNUR; kabuğun tohumu "Online Koçluk · 2026-09-10" yazar. */
  function uyeRandevulari() {
    try {
      var d = JSON.parse(localStorage.getItem('dm_fit') || 'null');
      return ((d && d.randevular) || []).filter(function (x) { return x && x.slug === antrenor.slug; });
    } catch (e) { return []; }
  }

  var BUGUN = '2026-12-11';

  return {
    BUGUN: BUGUN, antrenor: antrenor, danisanlar: danisanlar, talepler: talepler, hizmetler: hizmetler,
    programlar: programlar, gunler: gunler, atamalar: atamalar, randevular: randevular, notlar: notlar,
    gecmis: gecmis, sohbetler: sohbetler, hazirYanitlar: hazirYanitlar, para: para, donemler: donemler,
    satislar: satislar, degerlendirmeler: degerlendirmeler, RANDEVU: RANDEVU,
    esc: esc, tarihObj: tarihObj, tarihMetni: tarihMetni, tarihKisa: tarihKisa, para_: para_, bul: bul,
    monogram: monogram, kademe: kademe, kademeAd: kademeAd, kademeRozet: kademeRozet,
    randevuRozet: randevuRozet, randevuKisi: randevuKisi, uyeRandevulari: uyeRandevulari
  };
})();
