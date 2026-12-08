// src/data/agriHaritasi.ts
// PROTOTİP: Ağrı Haritası verisi. Vücut bölgeleri, her bölgede seçilebilecek ağrı türleri ve öneri kartları.
// Öneriler genel ilk yardım bilgisidir: tanı koymaz, ilaç önermez. İçerik ekibi (Feyza, hemşirelik) kontrol edecek.

export type Oneri = {
  /** Ne yapılabilir: numaralı adımlar. */
  yapilir: string[];
  /** Ne yapılmamalı. */
  yapilmaz: string[];
  /** Ne zaman sağlık birimine ya da 112'ye başvurulmalı. */
  neZaman: string;
  /** Konuyla ilgili ilk yardım kartı (src/data/veri.json veya ciddiVakalar.ts). */
  kartId?: string;
  /** Doluysa öneri yerine doğrudan 112 uyarısı gösterilir (ciddiVakalar.ts id'si). */
  acilVakaId?: string;
};

export type AgriTuru = { id: string; ad: string; aciklama: string; oneri: Oneri };

const AGRILAR = {
  kas: {
    id: 'kas',
    ad: 'Kas ağrısı',
    aciklama: 'Zorlanma, spor ya da ağır kaldırma sonrası',
    oneri: {
      yapilir: [
        'Bölgeyi 1–2 gün zorlamadan dinlendir.',
        'İlk 48 saatte beze sarılı buzu 15–20 dakika, günde birkaç kez uygula.',
        'Ağrı hafifleyince bölgeyi yavaş ve hafif hareketlerle esnet.',
      ],
      yapilmaz: [
        'Buzu doğrudan cilde koyma.',
        'Ağrı varken ağır egzersiz ya da spor yapma.',
        'Bölgeyi sert ovma.',
      ],
      neZaman: 'Ağrı birkaç günde azalmıyorsa, şişlik ya da morarma artıyorsa, bölgede uyuşma veya güçsüzlük varsa sağlık birimine başvur.',
    },
  },
  kramp: {
    id: 'kramp',
    ad: 'Kas krampı',
    aciklama: 'Kasın aniden kasılıp sertleşmesi',
    oneri: {
      yapilir: [
        'Yaptığın hareketi hemen bırak.',
        'Kasılan kası yavaşça ve nazikçe ger (baldırda ayak ucunu kendine doğru çek).',
        'Kasa hafifçe masaj yap.',
        'Sıcakta ya da terlediysen su iç.',
      ],
      yapilmaz: ['Kasılmış kası sert ve ani hareketlerle çekme.', 'Kramp geçmeden spora devam etme.'],
      neZaman: 'Kramp sık tekrarlıyorsa, çok uzun sürüyorsa ya da bölgede şişlik, kızarıklık ve ısı artışı varsa sağlık birimine başvur.',
    },
  },
  tendon: {
    id: 'tendon',
    ad: 'Tendon ağrısı',
    aciklama: 'Eklem çevresinde, hareketle artan ağrı',
    oneri: {
      yapilir: [
        'Ağrıyı artıran hareketi bırak, bölgeyi dinlendir.',
        'Beze sarılı buzu 15–20 dakika uygula.',
        'Ağrı geçene kadar spora ve aynı hareketi tekrarlamaya ara ver.',
      ],
      yapilmaz: ['Ağrıya rağmen aynı hareketi tekrarlama.', 'Buzu doğrudan cilde koyma.'],
      neZaman: 'Ani bir "kopma" sesi ya da hissi olduysa, eklemi hareket ettiremiyorsan, şişlik belirginse ya da ağrı bir haftada geçmiyorsa sağlık birimine başvur.',
    },
  },
  burkulma: {
    id: 'burkulma',
    ad: 'Burkulma / incinme',
    aciklama: 'Eklem ters döndü ya da zorlandı',
    oneri: {
      yapilir: [
        'Eklemi hareket ettirme, üzerine yük bindirme.',
        'Beze sarılı buzu 15–20 dakika şişen bölgeye koy.',
        'Mümkünse bölgeyi kalp seviyesinin üstünde tut.',
        'Yüzük, saat, bileklik ya da sıkan ayakkabıyı şişlik artmadan çıkar veya gevşet.',
      ],
      yapilmaz: ['Eklemi ovma, çekiştirme ya da "yerine oturtmaya" çalışma.', 'Sıcak uygulama yapma.'],
      neZaman: 'Eklemde şekil bozukluğu varsa, hiç hareket ettiremiyor ya da basamıyorsan, şişlik hızla artıyorsa, uyuşma veya morarma varsa sağlık birimine başvur; çok şiddetliyse 112\'yi ara.',
      kartId: 'i01',
    },
  },
  darbe: {
    id: 'darbe',
    ad: 'Darbe / morluk',
    aciklama: 'Çarpma, düşme ya da top isabeti',
    oneri: {
      yapilir: [
        'Beze sarılı buzu 10–20 dakika uygula.',
        'Bölgeyi dinlendir; mümkünse yukarıda tut.',
        'Morluğun büyüyüp büyümediğini takip et.',
      ],
      yapilmaz: ['İlk gün sıcak uygulama yapma.', 'Bölgeyi sert ovma ya da ezme.'],
      neZaman: 'Şekil bozukluğu, hareket ettirememe, hızla artan şişlik ya da dayanılmaz ağrı varsa sağlık birimine başvur; kemik kırığından şüpheleniyorsan 112\'yi ara.',
    },
  },
  basAgrisi: {
    id: 'basAgrisi',
    ad: 'Baş ağrısı',
    aciklama: 'Zonklama, baskı ya da gerginlik',
    oneri: {
      yapilir: [
        'Sessiz ve loş bir ortamda dinlen.',
        'Su iç; uzun süredir bir şey yemediysen hafif bir şeyler ye.',
        'Ekrana uzun süre baktıysan mola ver.',
      ],
      yapilmaz: ['Ağrıyla birlikte yeni belirtiler varsa "geçer" diye bekleme.'],
      neZaman: 'Aniden başlayan, hayatının en şiddetli baş ağrısıysa; yüzde kayma, konuşma bozukluğu, kol ya da bacakta güçsüzlük, bilinç bulanıklığı veya ateşle birlikte ense sertliği varsa hemen 112\'yi ara.',
    },
  },
  basDarbe: {
    id: 'basDarbe',
    ad: 'Başa darbe',
    aciklama: 'Başını çarptı ya da düştü',
    oneri: {
      yapilir: [
        'Kişiyi oturtup dinlendir, yalnız bırakma.',
        'Şişen yere beze sarılı buzu 10–20 dakika uygula.',
        'Sonraki 24 saat boyunca kişiyi gözlemle.',
      ],
      yapilmaz: ['Kişiyi aynı gün spora ya da maça geri gönderme.', 'Uyku hali varsa yalnız bırakma.'],
      neZaman: 'Kısa da olsa bilinç kaybı olduysa, kusma, aşırı uyku hali, bulanık görme, kulak ya da burundan kan veya sıvı gelmesi, nöbet varsa hemen 112\'yi ara.',
    },
  },
  omurgaDarbe: {
    id: 'omurgaDarbe',
    ad: 'Düşme / çarpma sonrası',
    aciklama: 'Yüksekten düşme, kaza ya da sert darbe',
    oneri: {
      yapilir: [
        'Kişiyi hareket ettirme; olduğu gibi kalmasını söyle.',
        'Başını ve boynunu düz tutmasına yardım et.',
        'Hemen 112\'yi ara.',
      ],
      yapilmaz: ['Kişiyi kaldırmaya, oturtmaya ya da başını çevirmeye çalışma.'],
      neZaman: 'Düşme ya da kaza sonrası boyun veya sırt ağrısı, kol ve bacaklarda uyuşma, karıncalanma ya da güçsüzlük varsa hemen 112\'yi ara.',
    },
  },
  gogus: {
    id: 'gogus',
    ad: 'Göğüs ağrısı / sıkışma',
    aciklama: 'Baskı, sıkışma ya da yanma hissi',
    oneri: { yapilir: [], yapilmaz: [], neZaman: '', acilVakaId: 'c04' },
  },
  karin: {
    id: 'karin',
    ad: 'Karın ağrısı',
    aciklama: 'Kramp, sancı ya da hassasiyet',
    oneri: {
      yapilir: [
        'Rahat bir pozisyonda dinlen.',
        'Ağrı geçene kadar ağır yemek yeme; küçük yudumlarla su iç.',
        'Ağrının yerini ve nasıl değiştiğini takip et.',
      ],
      yapilmaz: ['Doktorun vermediği bir ilacı alma.', 'Karna sert bastırma.'],
      neZaman: 'Ağrı şiddetliyse ya da giderek artıyorsa, karın sertleştiyse, kanlı kusma, siyah dışkı ya da yüksek ateş varsa sağlık birimine başvur; çok şiddetliyse 112\'yi ara.',
    },
  },
} satisfies Record<string, AgriTuru>;

export type BolgeTuru =
  | 'bas'
  | 'boyun'
  | 'omuz'
  | 'gogus'
  | 'karin'
  | 'ustKol'
  | 'dirsek'
  | 'onKol'
  | 'elBilek'
  | 'uyluk'
  | 'diz'
  | 'baldir'
  | 'ayak'
  | 'sirt';

/** Bölge türüne göre seçilebilecek ağrılar. */
export const BOLGE_AGRILARI: Record<BolgeTuru, AgriTuru[]> = {
  bas: [AGRILAR.basAgrisi, AGRILAR.basDarbe],
  boyun: [{ ...AGRILAR.kas, ad: 'Boyun tutulması', aciklama: 'Kötü uyuma, uzun süre eğik durma' }, AGRILAR.omurgaDarbe],
  omuz: [AGRILAR.kas, AGRILAR.tendon, AGRILAR.burkulma, AGRILAR.darbe],
  gogus: [AGRILAR.gogus],
  karin: [AGRILAR.karin, AGRILAR.darbe],
  ustKol: [AGRILAR.kas, AGRILAR.kramp, AGRILAR.darbe],
  dirsek: [AGRILAR.tendon, AGRILAR.burkulma, AGRILAR.darbe],
  onKol: [AGRILAR.kas, AGRILAR.tendon, AGRILAR.darbe],
  elBilek: [AGRILAR.burkulma, AGRILAR.tendon, AGRILAR.darbe],
  uyluk: [AGRILAR.kas, AGRILAR.kramp, AGRILAR.darbe],
  diz: [AGRILAR.burkulma, AGRILAR.tendon, AGRILAR.darbe],
  baldir: [AGRILAR.kas, AGRILAR.kramp, AGRILAR.tendon, AGRILAR.darbe],
  ayak: [AGRILAR.burkulma, AGRILAR.tendon, AGRILAR.darbe],
  sirt: [{ ...AGRILAR.kas, ad: 'Bel / sırt ağrısı', aciklama: 'Ağır kaldırma, uzun oturma' }, AGRILAR.omurgaDarbe],
};

export type Bolge = {
  id: string;
  ad: string;
  tur: BolgeTuru;
  /** Figür üzerindeki konum (240 × 410'luk çizim alanında, piksel). */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Köşe yuvarlaklığı. */
  r: number;
};

// Figür karşıdan görünür: kişinin sağ tarafı ekranın solundadır.
export const BOLGELER: Bolge[] = [
  { id: 'bas', ad: 'Baş', tur: 'bas', x: 92, y: 0, w: 56, h: 60, r: 28 },
  { id: 'boyun', ad: 'Boyun', tur: 'boyun', x: 108, y: 62, w: 24, h: 14, r: 6 },
  { id: 'sag-omuz', ad: 'Sağ omuz', tur: 'omuz', x: 52, y: 78, w: 34, h: 28, r: 14 },
  { id: 'sol-omuz', ad: 'Sol omuz', tur: 'omuz', x: 154, y: 78, w: 34, h: 28, r: 14 },
  { id: 'gogus', ad: 'Göğüs', tur: 'gogus', x: 88, y: 78, w: 64, h: 56, r: 12 },
  { id: 'karin', ad: 'Karın', tur: 'karin', x: 88, y: 136, w: 64, h: 58, r: 12 },
  { id: 'sag-ust-kol', ad: 'Sağ üst kol', tur: 'ustKol', x: 56, y: 108, w: 26, h: 62, r: 12 },
  { id: 'sol-ust-kol', ad: 'Sol üst kol', tur: 'ustKol', x: 158, y: 108, w: 26, h: 62, r: 12 },
  { id: 'sag-dirsek', ad: 'Sağ dirsek', tur: 'dirsek', x: 56, y: 172, w: 26, h: 22, r: 11 },
  { id: 'sol-dirsek', ad: 'Sol dirsek', tur: 'dirsek', x: 158, y: 172, w: 26, h: 22, r: 11 },
  { id: 'sag-on-kol', ad: 'Sağ ön kol', tur: 'onKol', x: 57, y: 196, w: 24, h: 58, r: 11 },
  { id: 'sol-on-kol', ad: 'Sol ön kol', tur: 'onKol', x: 159, y: 196, w: 24, h: 58, r: 11 },
  { id: 'sag-el', ad: 'Sağ el ve bilek', tur: 'elBilek', x: 55, y: 256, w: 28, h: 34, r: 12 },
  { id: 'sol-el', ad: 'Sol el ve bilek', tur: 'elBilek', x: 157, y: 256, w: 28, h: 34, r: 12 },
  { id: 'sag-uyluk', ad: 'Sağ uyluk', tur: 'uyluk', x: 89, y: 196, w: 30, h: 82, r: 13 },
  { id: 'sol-uyluk', ad: 'Sol uyluk', tur: 'uyluk', x: 121, y: 196, w: 30, h: 82, r: 13 },
  { id: 'sag-diz', ad: 'Sağ diz', tur: 'diz', x: 90, y: 280, w: 28, h: 24, r: 12 },
  { id: 'sol-diz', ad: 'Sol diz', tur: 'diz', x: 122, y: 280, w: 28, h: 24, r: 12 },
  { id: 'sag-baldir', ad: 'Sağ baldır', tur: 'baldir', x: 91, y: 306, w: 26, h: 74, r: 12 },
  { id: 'sol-baldir', ad: 'Sol baldır', tur: 'baldir', x: 123, y: 306, w: 26, h: 74, r: 12 },
  { id: 'sag-ayak', ad: 'Sağ ayak bileği ve ayak', tur: 'ayak', x: 82, y: 382, w: 34, h: 26, r: 12 },
  { id: 'sol-ayak', ad: 'Sol ayak bileği ve ayak', tur: 'ayak', x: 124, y: 382, w: 34, h: 26, r: 12 },
];

/** Figürde görünmeyen arka bölge: ayrı düğmeyle seçilir. */
export const SIRT: Bolge = { id: 'sirt', ad: 'Sırt ve bel', tur: 'sirt', x: 0, y: 0, w: 0, h: 0, r: 0 };

export const FIGUR_GENISLIK = 240;
export const FIGUR_YUKSEKLIK = 410;
