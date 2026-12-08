// src/data/videolar.ts
// Takımın YouTube Shorts videoları (içerik ve yayın sorumlusu: Beren Doğan).
// Yeni video yüklenince "url" alanına YouTube linkini yazmak yeterli; boş "url" ekranda "Yakında" olarak görünür.

// Reels ekranındaki üç sütun. Sıra, ekrandaki soldan sağa sıradır.
export const KATEGORILER = ['İlk Yardım', 'Acil Durumlar', 'Evde Tedaviler'] as const;
export type Kategori = (typeof KATEGORILER)[number];

export type Video = {
  baslik: string;
  aciklama: string;
  url: string;
  /** Reels ekranında hangi sütunda görüneceği; boşsa video yalnızca Videolar ekranında görünür. */
  kategori?: Kategori;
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
];

/** YouTube linkinden video kimliğini çıkarır (shorts, watch?v= ve youtu.be biçimleri). */
export function videoKimligi(url: string): string | null {
  const m = url.match(/(?:shorts\/|watch\?v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{6,})/);
  return m ? m[1] : null;
}

/** Videonun YouTube kapak görseli. */
export function kapakGorseli(url: string): string | null {
  const id = videoKimligi(url);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
}

/**
 * Reels oynatıcısında kaydırma sırası: kategoriler soldan sağa, her kategoride yukarıdan aşağı.
 * Yalnızca linki olan videolar oynatılır.
 */
export const reelSirasi: (Video & { id: string })[] = KATEGORILER.flatMap((k) =>
  videolar.filter((v) => v.kategori === k).flatMap((v) => {
    const id = videoKimligi(v.url);
    return id ? [{ ...v, id }] : [];
  }),
);
