// src/data/vakalar.ts
// Sor ekranındaki "Örnek vakalar": her vaka bir ilk yardım kartındaki duruma dayanır.
// Vakalar sentetiktir (gerçek kişi yok). Yanıt AI'dan, AI yanıt veremezse kartın kendisinden gelir.
// Not: Vaka metinleri ürün sahibi (Feyza) tarafından kontrol edilmelidir.
import { kartlar, type Kart } from './kartlar';

export type Vaka = {
  kartId: string;
  ikon: string;
  baslik: string;
  soru: string;
};

const tumVakalar: Vaka[] = [
  {
    kartId: 'i01',
    ikon: '🏀',
    baslik: 'Spor salonunda burkulma',
    soru: 'Basketbol oynarken arkadaşımın bileği burkuldu ve şişmeye başladı. Ne yapmalıyım?',
  },
  {
    kartId: 'i02',
    ikon: '☕',
    baslik: 'Yurtta kaynar su yanığı',
    soru: 'Yurtta çay demlerken kaynar su elime döküldü ve yanıyor. Ne yapmalıyım?',
  },
  {
    kartId: 'i03',
    ikon: '📚',
    baslik: 'Derste burun kanaması',
    soru: 'Derste yanımdaki arkadaşımın burnu aniden kanamaya başladı. Ne yapmalıyım?',
  },
  {
    kartId: 'i04',
    ikon: '🍽️',
    baslik: 'Kantinde bayılma',
    soru: 'Kantinde sırada bekleyen biri birden yere yığıldı ve bayıldı. Ne yapmalıyım?',
  },
  {
    kartId: 'i05',
    ikon: '🐝',
    baslik: 'Bahçede arı sokması',
    soru: 'Kampüs bahçesinde otururken arkadaşımı arı soktu. Ne yapmalıyım?',
  },
  {
    kartId: 'i06',
    ikon: '🧪',
    baslik: 'Laboratuvarda cam kesiği',
    soru: 'Laboratuvarda bir cam kırıldı ve parmağım kesildi, kanıyor. Ne yapmalıyım?',
  },
  {
    kartId: 'i07',
    ikon: '🥪',
    baslik: 'Yemekhanede boğulma',
    soru: 'Yemekhanede arkadaşımın boğazına yemek kaçtı, öksürüyor. Ne yapmalıyım?',
  },
  {
    kartId: 'i08',
    ikon: '☀️',
    baslik: 'Açık havada sıcak çarpması',
    soru: 'Sıcak bir günde açık hava etkinliğinde arkadaşımın başı döndü, cildi kızardı ve çok sıcak. Ne yapmalıyım?',
  },
  {
    kartId: 'i09',
    ikon: '📖',
    baslik: 'Kütüphanede nöbet',
    soru: 'Kütüphanede biri yere düştü ve vücudu kasılmaya başladı. Ne yapmalıyım?',
  },
  {
    kartId: 'i10',
    ikon: '💨',
    baslik: 'Gözüne toz kaçması',
    soru: 'Rüzgârlı havada gözüme toz kaçtı, batıyor ve yanıyor. Ne yapmalıyım?',
  },
];

/** Yalnızca kartı uygulamada bulunan vakalar. */
const gecerliVakalar = tumVakalar.filter((v) => kartlar.some((k) => String(k.id) === v.kartId));

/** Vakalardan rastgele `adet` tanesini, tekrarsız seçer. */
export function rastgeleVakalar(adet = 3): Vaka[] {
  const liste = [...gecerliVakalar];
  for (let i = liste.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [liste[i], liste[j]] = [liste[j], liste[i]];
  }
  return liste.slice(0, adet);
}

export function vakaninKarti(vaka: Vaka): Kart | undefined {
  return kartlar.find((k) => String(k.id) === vaka.kartId);
}
