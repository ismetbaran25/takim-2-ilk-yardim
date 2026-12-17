// src/lib/sesliKomut.ts
// Sesli rehberin komutları (yalnızca Türkçe). Söylenen cümleyi bir işleme çevirir.
// Kurallar sabittir; yapay zekâ kullanılmaz. 112 komutu bile aramaz, yalnızca onay penceresini açar.
import { kartlar } from '@/data/kartlar';
import { acilVakaBul, sadelestir } from '@/lib/acil';

export type Komut =
  | { tur: 'oku' }
  | { tur: 'dur' }
  | { tur: 'geri' }
  | { tur: 'yardim' }
  | { tur: 'ara112' }
  | { tur: 'git'; yol: string; ad: string }
  | { tur: 'bilinmiyor' };

/** Sesle gidilebilen sayfalar. Sıra önemlidir: "sağlık kartım", "kartlar"dan önce denenir. */
const SAYFALAR: { ad: string; yol: string; ifadeler: string[] }[] = [
  { ad: 'Ana sayfa', yol: '/', ifadeler: ['ana sayfa', 'anasayfa', 'baslangic'] },
  { ad: 'Sağlık Kartım', yol: '/saglik-karti', ifadeler: ['saglik kart'] },
  { ad: 'Ağrı Haritası', yol: '/agri-haritasi', ifadeler: ['agri harita', 'agri'] },
  { ad: 'Sağlık Kuruluşları', yol: '/saglik-kuruluslari', ifadeler: ['saglik kurulus', 'hastane', 'harita'] },
  { ad: 'Sağlık Birimi', yol: '/saglik-birimi', ifadeler: ['saglik birim', 'revir'] },
  { ad: 'Soru Sor', yol: '/sor', ifadeler: ['soru sor', 'soru', 'asistan'] },
  { ad: 'İlk Yardım Kartları', yol: '/cards', ifadeler: ['ilk yardim kart', 'kartlar', 'kart'] },
  { ad: 'Çanta Kontrolü', yol: '/canta-kontrol', ifadeler: ['canta'] },
  { ad: 'Oyunlar', yol: '/oyunlar', ifadeler: ['oyun'] },
  { ad: 'Reels', yol: '/reels', ifadeler: ['reels', 'rils'] },
  { ad: 'Videolar', yol: '/videolar', ifadeler: ['video'] },
  { ad: 'Duyurular', yol: '/duyurular', ifadeler: ['duyuru'] },
  { ad: 'Ayarlar', yol: '/ayarlar', ifadeler: ['ayar'] },
  { ad: 'Dil seçimi', yol: '/dil', ifadeler: ['dil sec', 'dili degistir'] },
];

/** Komutların sesli listesi ("yardım" deyince okunur). */
export const KOMUT_LISTESI = [
  'Söyleyebileceğiniz komutlar:',
  'Oku: ekranda ne yazdığını okur.',
  'Dur: okumayı durdurur.',
  'Geri: önceki sayfaya döner.',
  'Ana sayfa, Kartlar, Soru sor, Sağlık kartım, Ağrı haritası, Sağlık kuruluşları, Oyunlar, Videolar, Ayarlar: o sayfayı açar.',
  'Bir durumun adı, örneğin Yanık ya da Burun kanaması: o ilk yardım kartını açar.',
  '112: arama için onay penceresini açar.',
];

/** Metin, ifadeyle başlayan bir kelime içeriyor mu? ("kartlar" → "kart" eşleşir, "dur" → "durum" eşleşmez.) */
function kelimeyleBaslar(m: string, ifade: string) {
  return m.includes(' ' + ifade);
}
/** Metin, ifadeyi tam kelime olarak içeriyor mu? */
function tamKelime(m: string, ifade: string) {
  return m.includes(' ' + ifade + ' ');
}

// Kart adlarının sade hâli: "Göze yabancı cisim kaçması" → "goze yabanci cisim kacmasi"; parantez içi atılır.
const KART_ADLARI = kartlar.map((k) => ({
  id: String(k.id),
  ad: k.durum,
  sade: sadelestir(k.durum.replace(/\(.*?\)/g, ''))
    .replace(/[^a-z0-9]+/g, ' ')
    .trim(),
}));

/** Söylenen cümleyi komuta çevirir. */
export function komutuCoz(soylenen: string): Komut {
  const m = ' ' + sadelestir(soylenen).replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  if (m.trim() === '') return { tur: 'bilinmiyor' };

  if (['dur', 'durdur', 'sus', 'kes', 'yeter'].some((k) => tamKelime(m, k))) return { tur: 'dur' };
  // "ilk yardım kartları" yardım komutu sayılmaz.
  if (['yardim', 'komutlar', 'komut'].some((k) => tamKelime(m.replace(' ilk yardim', ' '), k))) return { tur: 'yardim' };
  if (['geri', 'geri don', 'onceki'].some((k) => kelimeyleBaslar(m, k))) return { tur: 'geri' };
  if (tamKelime(m, '112') || kelimeyleBaslar(m, 'ambulans') || kelimeyleBaslar(m, 'acil ara'))
    return { tur: 'ara112' };

  // Çok ciddi bir vaka anlatılıyorsa o kart açılır (kartın üstünde 112 uyarısı çıkar).
  const acil = acilVakaBul(soylenen);
  if (acil) return { tur: 'git', yol: `/cards/${acil.id}`, ad: acil.durum };

  // Bir ilk yardım kartının adı söylendiyse o kart: önce tam ad, sonra adın ilk kelimesi
  // (4 harf ve üstüyse kelime başı, "arı" gibi kısaysa tam kelime olarak).
  const kart =
    KART_ADLARI.find((k) => k.sade && m.includes(' ' + k.sade)) ??
    KART_ADLARI.find((k) => {
      const ilk = k.sade.split(' ')[0];
      return ilk.length >= 4 ? kelimeyleBaslar(m, ilk) : ilk.length === 3 && tamKelime(m, ilk);
    });
  // Hem kart hem başka bir sayfa adı geçiyorsa ("sağlık kartım") sayfa kazanır; "yanık kartı" ise kartı açar.
  const sayfa = SAYFALAR.find((s) => s.ifadeler.some((i) => kelimeyleBaslar(m, i)));
  if (kart && !(sayfa && sayfa.yol !== '/cards')) return { tur: 'git', yol: `/cards/${kart.id}`, ad: kart.ad };
  if (sayfa) return { tur: 'git', yol: sayfa.yol, ad: sayfa.ad };

  if (['oku', 'okur musun', 'ne yaziyor', 'ekrani oku', 'neredeyim'].some((k) => kelimeyleBaslar(m, k)))
    return { tur: 'oku' };
  return { tur: 'bilinmiyor' };
}
