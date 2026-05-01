// ── MOCK DATA ────────────────────────────────────────────────────────────────

export const TALEPLER = [
  { id:'T-2841', kanal:'CİMER', oncelik:'kritik', durum:'acik', konu:'İşyeri açma ruhsatı 45. günü aştı', birim:'Sanayi Sicil Müdürlüğü', atanan:'Ayşe Kaya', tarih:'2026-05-01 09:41', sla:2, slaKalan:-18, benzer:7, ozet:'Ankara ilindeki üretim tesisi için başvurulan ruhsat süreci 45. gününü aşmış. Başvuru sahibi 2. kez CİMER bildirimi yapmış.', kategori:'Ruhsat & İzin', aiOneri:'Sanayi Sicil + Hukuk birimine yönlendir. 72 saat içinde yanıt protokolü devreye alınmalı.', aiGuven:91 },
  { id:'T-2840', kanal:'EBYS', oncelik:'yuksek', durum:'islemde', konu:'Teşvik belgesi revize talebi — kapasite artışı', birim:'Yatırım Teşvik Dairesi', atanan:'Mehmet Demir', tarih:'2026-05-01 09:17', sla:5, slaKalan:62, benzer:12, ozet:'Kapasite artışı yapan tesisin teşvik belgesi revize edilmesi için EBYS üzerinden resmi yazı iletildi.', kategori:'Teşvik & Destek', aiOneri:'Revize prosedürü standart — Yatırım Teşvik Dairesi. Eksiksiz belge listesi otomatik gönderilebilir.', aiGuven:87 },
  { id:'T-2839', kanal:'E-Posta', oncelik:'orta', durum:'acik', konu:'Bursa 2. OSB elektrik altyapı şikayeti', birim:'OSB Genel Müdürlüğü', atanan:'—', tarih:'2026-05-01 08:55', sla:3, slaKalan:14, benzer:3, ozet:'Bursa 2. OSB\'de elektrik altyapısında aksaklık; 12 firma etkileniyor. TEDAŞ ile koordinasyon gerekiyor.', kategori:'OSB & Altyapı', aiOneri:'OSB GM + TEDAŞ yazışması başlatılmalı. Benzer vaka Haz 2023\'te 3 ayda çözüldü.', aiGuven:78 },
  { id:'T-2838', kanal:'Santral', oncelik:'kritik', durum:'acik', konu:'Acil: Konya tekstil fabrikası yangın önlemi', birim:'İş Sağlığı ve Güvenliği', atanan:'Ali Yıldız', tarih:'2026-05-01 08:30', sla:1, slaKalan:-45, benzer:0, ozet:'Konya\'da tekstil fabrikası yangın tahliyesi sonrası acil önlem danışmanlığı. Kayıt altına alındı.', kategori:'İş Güvenliği', aiOneri:'İSG Birimi + saha ekibi acil müdahale. 24 saat hat aktive edilmeli.', aiGuven:95 },
  { id:'T-2837', kanal:'CİMER', oncelik:'yuksek', durum:'kapali', konu:'İthalat lisans süresi dolması', birim:'Dış Ticaret Müdürlüğü', atanan:'Fatma Şahin', tarih:'2026-04-30 14:22', sla:5, slaKalan:0, benzer:21, ozet:'Ham madde ithalatında lisans süresi doldu, üretim durma noktasına geldi.', kategori:'Dış Ticaret', aiOneri:'Geçici muafiyet belgesi + 60 gün uzatma. Standart prosedür.', aiGuven:93 },
  { id:'T-2836', kanal:'E-Posta', oncelik:'dusuk', durum:'kapali', konu:'KOBİ destek başvurusu yanlış yönlendirme', birim:'KOBİ Müdürlüğü', atanan:'Hasan Çelik', tarih:'2026-04-30 11:05', sla:7, slaKalan:120, benzer:45, ozet:'KOBİ destek başvurusu yanlış birime iletilmiş, yönlendirme talep ediliyor.', kategori:'KOBİ & Destek', aiOneri:'KOBİ Müdürlüğü\'ne otomatik yönlendirme + form şablonu gönderildi.', aiGuven:99 },
  { id:'T-2835', kanal:'EBYS', oncelik:'yuksek', durum:'islemde', konu:'Çevre izni ihlali raporu', birim:'Çevre Uyum Birimi', atanan:'Zeynep Arslan', tarih:'2026-04-29 16:40', sla:3, slaKalan:28, benzer:5, ozet:'Denetleme sonrası çevre izni yenileme sürecini ihmal eden tesis raporlandı.', kategori:'Çevre & Denetim', aiOneri:'Çevre Uyum Birimi + hukuk. 15 iş günü uyarı süresi tanınmalı.', aiGuven:82 },
  { id:'T-2834', kanal:'Sosyal Medya', oncelik:'orta', durum:'acik', konu:'Sanayi endeksi verisi yanlış yorumlanıyor', birim:'İstatistik Dairesi', atanan:'—', tarih:'2026-04-29 10:15', sla:4, slaKalan:36, benzer:2, ozet:'Twitter\'da bakanlık açıklaması viral oluyor, yanlış yorumlama iddiaları var.', kategori:'Medya & İletişim', aiOneri:'Basın & İletişim birimi acil açıklama. İstatistik Dairesi teknik not hazırlamalı.', aiGuven:74 },
];

export const BIRIMLER = [
  { id:1, ad:'Sanayi Sicil Müdürlüğü',    sorumlu:'Ayşe Kaya',    aktifTalep:8,  kapaliTalep:124, slaBasari:88, kanallar:['CİMER','EBYS'] },
  { id:2, ad:'Yatırım Teşvik Dairesi',     sorumlu:'Mehmet Demir', aktifTalep:5,  kapaliTalep:87,  slaBasari:94, kanallar:['EBYS','E-Posta'] },
  { id:3, ad:'OSB Genel Müdürlüğü',        sorumlu:'Selin Aydın',  aktifTalep:3,  kapaliTalep:56,  slaBasari:79, kanallar:['E-Posta','Santral'] },
  { id:4, ad:'İş Sağlığı ve Güvenliği',   sorumlu:'Ali Yıldız',   aktifTalep:2,  kapaliTalep:43,  slaBasari:96, kanallar:['Santral','CİMER'] },
  { id:5, ad:'Dış Ticaret Müdürlüğü',     sorumlu:'Fatma Şahin',  aktifTalep:6,  kapaliTalep:98,  slaBasari:91, kanallar:['CİMER','E-Posta'] },
  { id:6, ad:'KOBİ Müdürlüğü',            sorumlu:'Hasan Çelik',  aktifTalep:11, kapaliTalep:201, slaBasari:97, kanallar:['E-Posta','CİMER'] },
  { id:7, ad:'Çevre Uyum Birimi',          sorumlu:'Zeynep Arslan',aktifTalep:4,  kapaliTalep:31,  slaBasari:85, kanallar:['EBYS'] },
  { id:8, ad:'İstatistik Dairesi',         sorumlu:'Can Öztürk',   aktifTalep:1,  kapaliTalep:12,  slaBasari:100,kanallar:['Sosyal Medya','E-Posta'] },
];

export const DECISION_FLOW = [
  {
    id:'df1', ad:'Varsayılan Yönlendirme Kuralları', aktif:true,
    kurallar:[
      { id:'k1', sira:1, kosul:'Kategori = "Ruhsat & İzin"',       eylem:'Sanayi Sicil Müdürlüğü\'ne ata', oncelikOvrd:'—',    slaOvrd:'48 saat', aktif:true  },
      { id:'k2', sira:2, kosul:'Kategori = "İş Güvenliği" VE Öncelik = "Kritik"', eylem:'İSG Birimi + Yönetici bildir', oncelikOvrd:'Kritik', slaOvrd:'4 saat',  aktif:true  },
      { id:'k3', sira:3, kosul:'Kanal = "CİMER" VE Kategori = "Teşvik & Destek"', eylem:'Yatırım Teşvik Dairesi\'ne ata', oncelikOvrd:'—',    slaOvrd:'72 saat', aktif:true  },
      { id:'k4', sira:4, kosul:'Kategori = "KOBİ & Destek"',         eylem:'KOBİ Müdürlüğü\'ne ata',       oncelikOvrd:'—',    slaOvrd:'5 gün',   aktif:true  },
      { id:'k5', sira:5, kosul:'Kategori = "Dış Ticaret"',           eylem:'Dış Ticaret Müdürlüğü\'ne ata',oncelikOvrd:'—',    slaOvrd:'3 gün',   aktif:true  },
      { id:'k6', sira:6, kosul:'Kategori = "Medya & İletişim"',      eylem:'İstatistik Dairesi + Basın ata',oncelikOvrd:'Orta', slaOvrd:'24 saat', aktif:false },
      { id:'k7', sira:7, kosul:'Eşleşme yok (varsayılan)',           eylem:'Genel havuza at + yönetici bildir',oncelikOvrd:'—', slaOvrd:'5 gün',   aktif:true  },
    ]
  }
];

export const TREND_DATA = [
  {gun:'2 Nis',acilan:12,kapatilanV:8,slaIhlal:1},
  {gun:'5 Nis',acilan:18,kapatilanV:14,slaIhlal:2},
  {gun:'8 Nis',acilan:9, kapatilanV:11,slaIhlal:0},
  {gun:'11 Nis',acilan:22,kapatilanV:16,slaIhlal:3},
  {gun:'14 Nis',acilan:15,kapatilanV:18,slaIhlal:1},
  {gun:'17 Nis',acilan:28,kapatilanV:20,slaIhlal:4},
  {gun:'20 Nis',acilan:19,kapatilanV:22,slaIhlal:2},
  {gun:'23 Nis',acilan:31,kapatilanV:25,slaIhlal:3},
  {gun:'26 Nis',acilan:24,kapatilanV:28,slaIhlal:1},
  {gun:'29 Nis',acilan:20,kapatilanV:19,slaIhlal:2},
  {gun:'1 May',acilan:14,kapatilanV:10,slaIhlal:1},
];

export const ONCELIK_DATA = [
  {label:'Kritik', sayi:3, renk:'#dc2626'},
  {label:'Yüksek', sayi:12, renk:'#f59e0b'},
  {label:'Orta',   sayi:28, renk:'#3b82f6'},
  {label:'Düşük',  sayi:41, renk:'#6b7280'},
];

export const KANAL_DATA = [
  {label:'CİMER',       sayi:312, renk:'#dc2626'},
  {label:'EBYS',        sayi:187, renk:'#0ea5e9'},
  {label:'E-Posta',     sayi:428, renk:'#8b5cf6'},
  {label:'Santral',     sayi:143, renk:'#f59e0b'},
  {label:'Sosyal Medya',sayi:89,  renk:'#10b981'},
];

