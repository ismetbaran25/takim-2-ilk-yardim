// src/data/videolar.ts
// Takımın YouTube Shorts videoları (içerik ve yayın sorumlusu: Beren Doğan).
// Yeni video yüklenince "url" alanına YouTube linkini yazmak yeterli; boş "url" ekranda "Yakında" olarak görünür.
// Yabancı dildeki videolara "dil" yazılır (en/de/ru); Reels yalnızca uygulamada seçili dildeki videoları gösterir.
import type { Dil } from '@/i18n/diller';

// Reels ekranındaki üç sütun. Sıra, ekrandaki soldan sağa sıradır.
export const KATEGORILER = ['İlk Yardım', 'Acil Durumlar', 'Evde Bakım'] as const;
export type Kategori = (typeof KATEGORILER)[number];

export type Video = {
  baslik: string;
  aciklama: string;
  url: string;
  /** Reels ekranında hangi sütunda görüneceği; boşsa video yalnızca Videolar ekranında görünür. */
  kategori?: Kategori;
  /** Videonun dili; boşsa Türkçe. Reels ekranı 🌐 ile seçilen dildeki videoları gösterir. */
  dil?: Dil;
};

export const KANAL_URL = 'https://www.youtube.com/@Tak%C4%B1m2Kamp%C3%BCsSa%C4%9Fl%C4%B1kAsistan%C4%B1';

export const videolar: Video[] = [
  {
    baslik: 'İlk yardımda en sık yapılan 3 hata',
    aciklama: 'Short 1 · Burun kanaması, yanık ve bayılmada yapılan yaygın hatalar',
    url: 'https://www.youtube.com/shorts/ojJh-AvQC1M',
    kategori: 'İlk Yardım',
  },
  {
    baslik: 'Kampüs Sağlık Asistanı tanıtımı',
    aciklama: 'Short 2 · Uygulamanın ekranları ve kullanımı',
    url: 'https://www.youtube.com/shorts/aFrXOAvttN4',
    // Uygulama tanıtımı: Reels kategorilerine girmez, yalnızca Videolar ekranında.
  },
  {
    baslik: 'Öğrencinin kampüste bir günü',
    aciklama: 'Tanıtım videosu · Uygulamanın tam akışı',
    url: '',
  },
  {
    baslik: 'Eliniz mi yanıyor?',
    aciklama: 'Short · Yanıkta ilk yardım, Kampüs Sağlık Asistanı ile',
    url: 'https://www.youtube.com/shorts/UaZxCzfGs2k',
    kategori: 'İlk Yardım',
  },
  {
    baslik: 'Hangi bölgeniz ağrıyor?',
    aciklama: 'Short · Cevabı Ağrı Haritası’nda',
    url: 'https://www.youtube.com/shorts/GbS8GbfylsA',
    kategori: 'Evde Bakım',
  },
  {
    baslik: 'Kampüs Sağlık Asistanı uygulama tanıtımı',
    aciklama: 'Short · Uygulamanın tanıtımı',
    url: 'https://www.youtube.com/shorts/LkYVSN-sEf8',
    // Uygulama tanıtımı: Reels kategorilerine girmez, yalnızca Videolar ekranında.
  },
  // ---- Yabancı dildeki videolar (Reels'te o dil seçilince görünür) ----
  {
    baslik: 'What to Do When You Sprain Your Ankle?',
    aciklama: 'Short · Ankle sprain',
    url: 'https://www.youtube.com/shorts/rM7d3yDZIyo',
    kategori: 'Evde Bakım',
    dil: 'en',
  },
  {
    baslik: 'What to Do When You Have a Nosebleed?',
    aciklama: 'Short · Nosebleed',
    url: 'https://www.youtube.com/shorts/Oep3p0UED70',
    kategori: 'İlk Yardım',
    dil: 'en',
  },
  {
    baslik: 'What to Do When Someone Faints?',
    aciklama: 'Short · Fainting',
    url: 'https://www.youtube.com/shorts/Fd38APkMliU',
    kategori: 'İlk Yardım',
    dil: 'en',
  },
  {
    baslik: 'Was tun bei einer Knöchelverstauchung?',
    aciklama: 'Short · Verstauchter Knöchel',
    url: 'https://www.youtube.com/shorts/4uczw__lpsE',
    kategori: 'Evde Bakım',
    dil: 'de',
  },
  {
    baslik: 'Was tun, wenn jemand ohnmächtig wird?',
    aciklama: 'Short · Ohnmacht',
    url: 'https://www.youtube.com/shorts/htVbhXKufQ8',
    kategori: 'İlk Yardım',
    dil: 'de',
  },
  {
    baslik: 'Что делать при растяжении связок голеностопа?',
    aciklama: 'Short · Растяжение голеностопа',
    url: 'https://www.youtube.com/shorts/7k7ZJH0qrb4',
    kategori: 'Evde Bakım',
    dil: 'ru',
  },
  {
    baslik: 'Что делать, если кто-то потерял сознание?',
    aciklama: 'Short · Обморок',
    url: 'https://www.youtube.com/shorts/YsUUV5wQ7tg',
    kategori: 'İlk Yardım',
    dil: 'ru',
  },
];

/** Videonun dili (boşsa Türkçe). */
export const videoDili = (v: Video): Dil => v.dil ?? 'tr';

/**
 * YouTube linkinden video kimliğini çıkarır (shorts, watch?v=, embed ve youtu.be biçimleri).
 * Güvenlik: yalnızca https YouTube adresleri ve tam 11 karakterlik kimlik kabul edilir; başka her şey null döner.
 * Uygulama videoyu açarken ya da gömerken asıl linki değil, bu kimlikten yeniden kurulan adresi kullanır
 * (izleme parametreleri, ör. "?si=", de böylece dışarıda kalır).
 */
export function videoKimligi(url: string): string | null {
  const m = url.match(
    /^https:\/\/(?:(?:www\.|m\.)?youtube\.com\/(?:shorts\/|watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#/]|$)/,
  );
  return m ? m[1] : null;
}

/** Videonun YouTube'daki güvenli adresi (yalnızca doğrulanmış kimlikten kurulur). */
export function izlemeAdresi(url: string): string | null {
  const id = videoKimligi(url);
  return id ? `https://www.youtube.com/shorts/${id}` : null;
}

/** Videonun YouTube kapak görseli. */
export function kapakGorseli(url: string): string | null {
  const id = videoKimligi(url);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
}

/**
 * Reels oynatıcısında kaydırma sırası: yalnızca seçili dildeki videolar;
 * kategoriler soldan sağa, her kategoride yukarıdan aşağı. Yalnızca linki olan videolar oynatılır.
 */
export function reelSirasiAl(dil: Dil): (Video & { id: string })[] {
  return KATEGORILER.flatMap((k) =>
    videolar.filter((v) => v.kategori === k && videoDili(v) === dil).flatMap((v) => {
      const id = videoKimligi(v.url);
      return id ? [{ ...v, id }] : [];
    }),
  );
}
