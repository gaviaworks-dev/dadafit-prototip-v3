#!/usr/bin/env node
/* =====================================================================
   DadaFit · ARAMA DİZİNİ ÜRETİCİ
   ---------------------------------------------------------------------
   Çalıştır:  node "Fit/assets/arac/fit-arama-dizin-uret.js"
   Çıktı:     Fit/assets/js/fit-arama-dizin.js  (window.FIT_ARAMA_DIZIN)

   Neden üretici: egzersiz, program, antrenör, salon, fit testi ve hareket
   rehberi kayıtları ayrı bir .js dosyasında değil, kendi sayfalarının
   içinde duruyor (VERI nesneleri, kart öznitelikleri). Statik prototip
   file:// ile de açıldığı için arama sayfası bu sayfaları fetch edemez;
   o yüzden kayıtlar buradan BİR KEZ okunup dizine yazılır. HİÇBİR KAYIT
   UYDURULMAZ — her alan aşağıda adı geçen sayfadan/dosyadan gelir.
   Sayfalardaki veri değişirse bu betik yeniden çalıştırılır.

   Ayrı .js dosyasında zaten duran üç kaynak (sözlük, etkinlik, rota)
   buraya KOPYALANMAZ; arama sayfası onları kendisi yükler, böylece
   o dosyalar değişince arama da kendiliğinden güncel kalır.
   ===================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const FIT = path.resolve(__dirname, '..', '..');
const oku = (f) => fs.readFileSync(path.join(FIT, f), 'utf8');
const IMG = '?w=700&q=80&auto=format&fit=crop&exp=7&gam=6&sat=-12';

/* `var AD = {` / `var AD = [` ile başlayan literal'i parantez sayarak çıkar
   ve izole bir bağlamda değerlendir (dosyanın geri kalanı çalıştırılmaz). */
function literal(src, ad) {
  const m = new RegExp('var\\s+' + ad + '\\s*=\\s*([\\[{])').exec(src);
  if (!m) throw new Error(ad + ' bulunamadı');
  const ac = m[1], kapa = ac === '{' ? '}' : ']';
  let i = m.index + m[0].length - 1, d = 0, str = null;
  for (let j = i; j < src.length; j++) {
    const c = src[j];
    if (str) { if (c === '\\') { j++; continue; } if (c === str) str = null; continue; }
    if (c === '"' || c === "'" || c === '`') { str = c; continue; }
    if (c === '/' && src[j + 1] === '*') { j = src.indexOf('*/', j + 2) + 1; continue; }
    if (c === '/' && src[j + 1] === '/') { j = src.indexOf('\n', j); continue; }
    if (c === ac) d++;
    else if (c === kapa) { d--; if (!d) return vm.runInNewContext('(' + src.slice(i, j + 1) + ')'); }
  }
  throw new Error(ad + ' kapanmadı');
}
const varlik = (s) => String(s || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const etiketsiz = (s) => varlik(String(s || '').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
const oz = (html, ad) => { const m = new RegExp('\\s' + ad + '="([^"]*)"').exec(html); return m ? varlik(m[1]) : ''; };

const dizin = [];
const ekle = (o) => { dizin.push(o); };

/* 1 · EGZERSİZ — egzersiz-detay-v1.html · VERI (detay sayfasının kendi kaydı) */
{
  const V = literal(oku('egzersiz-detay-v1.html'), 'VERI');
  Object.keys(V).forEach((slug) => {
    const v = V[slug];
    ekle({
      tur: 'egzersiz', ad: etiketsiz(v.ad), alt: etiketsiz([v.bolge, v.seviye, v.ekipman].filter(Boolean).join(' · ')),
      ozet: etiketsiz(v.ozet), href: 'egzersiz-detay-v1.html?slug=' + slug,
      gorsel: v.gorsel ? 'https://images.unsplash.com/' + v.gorsel + IMG : '',
      ek: etiketsiz([v.kategori, (v.birincil || []).join(' '), (v.ikincil || []).join(' ')].join(' '))
    });
  });
}

/* 2 · PROGRAM — program-detay-v1.html · VERI. Liste sayfasındaki kart adları
   bu slug'larla birebir örtüşmüyor (bkz. rapor); varılan sayfanın kendi
   adı esas alınır ki sonuç kartı ile açılan sayfa aynı şeyi söylesin. */
{
  const V = literal(oku('program-detay-v1.html'), 'VERI');
  Object.keys(V).forEach((slug) => {
    const v = V[slug];
    ekle({ tur: 'program', ad: etiketsiz(v.ad), alt: etiketsiz(v.tur), ozet: '', href: 'program-detay-v1.html?slug=' + slug, gorsel: '', ek: '' });
  });
}

/* 2b · DÖNEM PROGRAMLARI — ad donem-detay-v1.html'in kendi başlığından
   (`[data-d] h3`), tarih ve açıklama donem-programlari-v1.html afişinden. */
{
  const det = oku('donem-detay-v1.html'), lst = oku('donem-programlari-v1.html');
  const gor = {};
  det.replace(/<div data-d="([a-z]+)"><div class="kutu-bas"><h3>([^<]+)<\/h3>/g, (m, d, h) => {
    if (gor[d]) return m; gor[d] = 1;
    const a = new RegExp('<a class="dn-afis" href="donem-detay-v1\\.html\\?durum=' + d + '"[\\s\\S]*?</a>').exec(lst);
    const tarih = a ? (/<small>([^<]*)<\/small>/.exec(a[0]) || [])[1] : '';
    const ack = a ? (/<span class="dn-afis-ack">([^<]*)<\/span>/.exec(a[0]) || [])[1] : '';
    ekle({ tur: 'program', ad: etiketsiz(h), alt: ['Dönem programı', etiketsiz(tarih)].filter(Boolean).join(' · '),
      ozet: etiketsiz(ack), href: 'donem-detay-v1.html?durum=' + d, gorsel: '', ek: '' });
    return m;
  });
}

/* 3 · CHALLENGE — assets/js/fit-challenge.js · KATALOG (tek kaynak) */
{
  const K = literal(oku('assets/js/fit-challenge.js'), 'KATALOG');
  K.forEach((k) => {
    ekle({
      tur: 'challenge', ad: etiketsiz(k.ad), alt: etiketsiz([k.kategoriAd, k.gun ? k.gun + ' gün' : '', k.gunlukSure].filter(Boolean).join(' · ')),
      ozet: etiketsiz(k.ozet), href: 'challenge-v1.html?slug=' + k.slug, gorsel: k.gorsel || '',
      ek: etiketsiz((k.adimlar || []).map((a) => a.ad).join(' '))
    });
  });
}

/* 4 · ANTRENÖR — antrenor-detay-v1.html · VERI (12 profil) + dizin kartı
   (antrenorler-v1.html · .coach-card: görsel, uzmanlık satırı, etiketler) */
{
  const V = literal(oku('antrenor-detay-v1.html'), 'VERI');
  const liste = oku('antrenorler-v1.html');
  const kart = {};
  liste.replace(/<a class="coach-card" href="antrenor-detay-v1\.html\?slug=([a-z-]+)"[\s\S]*?<\/a>/g, (blok, slug) => {
    const img = /background-image:url\('([^']+)'\)/.exec(blok);
    const uz = /<div class="coach-id"><b>[^<]*<\/b><span>([^<]*)<\/span>/.exec(blok);
    const tags = (/<div class="coach-tags"[^>]*>([\s\S]*?)<\/div>/.exec(blok) || [])[1] || '';
    kart[slug] = { gorsel: img ? img[1] : '', uz: uz ? etiketsiz(uz[1]) : '', tags: etiketsiz(tags.replace(/<\/span>/g, ' ')) };
    return blok;
  });
  Object.keys(V).forEach((slug) => {
    const v = V[slug], k = kart[slug] || {};
    ekle({
      tur: 'antrenor', ad: etiketsiz(v.ad), alt: k.uz || etiketsiz(v.unvan), ozet: etiketsiz(v.unvan),
      href: 'antrenor-detay-v1.html?slug=' + slug, gorsel: k.gorsel || '', ek: k.tags || ''
    });
  });
}

/* 5 · SALON — salonlar-v1.html · article.mkl-card (örnek veri; sayfanın kendi etiketiyle) */
{
  const s = oku('salonlar-v1.html');
  s.replace(/<article class="disc-card mkl-card[^"]*"[^>]*>[\s\S]*?<\/article>/g, (blok) => {
    const bas = blok.slice(0, blok.indexOf('>') + 1);
    const href = /<a class="disc-card-link[^"]*" href="([^"]+)"/.exec(blok);
    const img = /background-image:url\(&quot;(.*?)&quot;\)/.exec(blok);
    ekle({
      tur: 'salon', ad: oz(bas, 'data-ad'), alt: [oz(bas, 'data-bransad'), oz(bas, 'data-yer')].filter(Boolean).join(' · '),
      ozet: 'Spor salonu', href: href ? varlik(href[1]) : 'salon-detay-v1.html', gorsel: img ? img[1] : '', ek: oz(bas, 'data-brans')
    });
    return blok;
  });
}

/* 6 · FİT TESTİ — fit-testleri-v1.html · kaydet düğmesinin öznitelikleri */
/* 7 · HAREKET REHBERİ — hareket-*-v1.html · aynı öznitelikler */
{
  const dosyalar = ['fit-testleri-v1.html'].concat(fs.readdirSync(FIT).filter((f) => /^hareket-[a-z-]+-v1\.html$/.test(f)).sort());
  const gorulen = {};
  dosyalar.forEach((f) => {
    const s = oku(f);
    (s.match(/<button[^>]*data-kaydet[^>]*>/g) || []).forEach((b) => {
      const tur = oz(b, 'data-tur'), href = oz(b, 'data-href');
      if ((tur !== 'test' && tur !== 'rehber') || gorulen[href]) return;
      gorulen[href] = 1;
      let ozet = '';
      /* rehber: özet = sayfanın kendi banner alt metni (.lib-sub). Dokuz rehberin
         kaydet görseli AYNI fotoğraf → kartta görsel yerine ikon yüzeyi. */
      if (tur === 'rehber') { const m = /<p class="lib-sub">([\s\S]*?)<\/p>/.exec(s); ozet = m ? etiketsiz(m[1]) : ''; }
      ekle({ tur: tur === 'test' ? 'test' : 'rehber', ad: oz(b, 'data-ad'), alt: oz(b, 'data-meta'), ozet: ozet, href: href, gorsel: tur === 'test' ? oz(b, 'data-gorsel') : '', ek: '' });
    });
  });
}

const cikti = path.join(FIT, 'assets/js/fit-arama-dizin.js');
const sayim = dizin.reduce((a, x) => { a[x.tur] = (a[x.tur] || 0) + 1; return a; }, {});
fs.writeFileSync(cikti,
  '/* DadaFit · ARAMA DİZİNİ — ÜRETİLMİŞ DOSYA, ELLE DÜZENLEME.\n' +
  '   Üretici: assets/arac/fit-arama-dizin-uret.js · ' + new Date().toISOString().slice(0, 10) + '\n' +
  '   Kayıtlar: ' + JSON.stringify(sayim) + '\n' +
  '   Sözlük, etkinlik ve rota burada YOK: arama sayfası sozluk-veri.js,\n' +
  '   fit-etkinlik-veri.js ve fit-rota-veri.js dosyalarını doğrudan okur. */\n' +
  'window.FIT_ARAMA_DIZIN = ' + JSON.stringify(dizin, null, 0).replace(/},{/g, '},\n{') + ';\n');
console.log('yazıldı:', path.relative(FIT, cikti), sayim);
