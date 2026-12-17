// src/data/gorseller.ts
// Oyunlardaki sorularda gösterilen eğitici görseller (kart sayfalarında gösterilmez).
// Her görsel bir kartın bir adımına bağlıdır; o kartın sorusu cevaplanınca görünür.
// Hepsi Wikimedia Commons'tan, serbest lisanslı: ikisi kamu malı, biri CC0, biri (oto-enjektör) CC BY-SA 4.0;
// lisans, yazar ve kaynak sayfası her görselin yanında.
// Görsel yalnızca adımı canlandırır; geçerli olan kartın yazısıdır. Feyza'nın onayı bekleniyor.
//
// Yeni görsel eklemek için: dosyayı assets/images/ilk-yardim/ klasörüne koy, aşağıya bir satır ekle.
// Lisansı CC0, kamu malı, CC BY ya da CC BY-SA olmalı (CC BY-SA görseller değiştirilmeden, yalnızca küçültülerek kullanılır);
// yazar, lisans ve sayfa bilgisi boş bırakılmaz.
export type Gorsel = {
  /** require(...) ile eklenen yerel dosya. */
  dosya: number;
  /** En / boy oranı (genişlik / yükseklik). */
  oran: number;
  /** Ekran okuyucu için görselin ne gösterdiği. */
  aciklama: string;
  yazar: string;
  lisans: string;
  sayfa: string;
  /** Hangi kartın hangi "Ne yapılır" adımına ait olduğu. */
  yerler: { kartId: string; adim: number }[];
};

export const gorseller: Gorsel[] = [
  {
    dosya: require('@/assets/images/ilk-yardim/kalp-masaji.jpg'),
    oran: 400 / 413,
    aciklama: 'Yerde sırt üstü yatan kişinin yanında diz çökmüş biri, kollarını düz tutarak iki eliyle göğsün ortasına bası yapıyor.',
    yazar: 'US Army Corps of Engineers',
    lisans: 'Kamu malı',
    sayfa: 'https://commons.wikimedia.org/wiki/File:Cardiopulmonary_Resuscitation_Adult.jpg',
    yerler: [{ kartId: 'c01', adim: 3 }],
  },
  {
    dosya: require('@/assets/images/ilk-yardim/heimlich.jpg'),
    oran: 584 / 532,
    aciklama: 'Yardım eden kişi boğulan kişinin arkasında duruyor; yumruğunu onun göbeğinin biraz üstüne koymuş, öbür eliyle kavramış. Ok, baskının içe ve yukarı doğru yapıldığını gösteriyor.',
    yazar: 'US Army Medical Department Center and School',
    lisans: 'Kamu malı',
    sayfa: 'https://commons.wikimedia.org/wiki/File:Abdominal_thrusts_against_choking_(cropped).jpg',
    yerler: [{ kartId: 'i07', adim: 3 }],
  },
  {
    dosya: require('@/assets/images/ilk-yardim/oto-enjektor.jpg'),
    oran: 1,
    aciklama: 'Adrenalin oto-enjektörünü tutan bir el: kalem gibi bir cihaz, bir uçta mavi güvenlik kapağı, diğer uçta turuncu iğne ucu.',
    yazar: 'AngelHM',
    lisans: 'CC BY-SA 4.0',
    sayfa: 'https://commons.wikimedia.org/wiki/File:Adrenalina_autoinyector9.JPG',
    yerler: [{ kartId: 'c05', adim: 2 }],
  },
  {
    dosya: require('@/assets/images/ilk-yardim/yan-yatirma.png'),
    oran: 640 / 435,
    aciklama: 'Yan yatırılmış kişi: üstteki bacağı dizden bükülüp öne alınmış, üstteki eli yanağının altında.',
    yazar: 'Mrmw',
    lisans: 'CC0',
    sayfa: 'https://commons.wikimedia.org/wiki/File:Recovery_position_02.svg',
    yerler: [
      { kartId: 'c03', adim: 3 },
      { kartId: 'c06', adim: 4 },
      { kartId: 'i09', adim: 4 },
    ],
  },
];

/** Bir kartın belirli adımına ait görsel (yoksa undefined). */
export function adimGorseli(kartId: string, adim: number): Gorsel | undefined {
  return gorseller.find((g) => g.yerler.some((y) => y.kartId === kartId && y.adim === adim));
}
