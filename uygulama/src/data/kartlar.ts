import { ciddiVakalar } from './ciddiVakalar';
import cevirilerJson from './kartCevirileri.json';
import veri from './veri.json';
import type { Dil } from '@/i18n/diller';

export type Kart = {
  id: string | number;
  durum: string;
  metin: string;
  kaynak: string;
};

// Geçici örnek kartlar: veri.json'daki "kartlar" boşken gösterilir.
const ornekKartlar: Kart[] = [
  {
    id: 1,
    durum: 'Burkulma',
    metin:
      'Eklemi dinlendir, 15-20 dakika bezle sarılı buz uygula, hafifçe sar ve yukarıda tut.',
    kaynak: 'Örnek veri (geçici)',
  },
  {
    id: 2,
    durum: 'Yanık',
    metin:
      'Yanan bölgeyi 10-15 dakika serin akan suyun altında tut, temiz bir bezle hafifçe kapat.',
    kaynak: 'Örnek veri (geçici)',
  },
  {
    id: 3,
    durum: 'Bayılma',
    metin:
      'Kişiyi sırt üstü yatır, ayaklarını kaldır, sıkan giysileri gevşet. Kendine gelmezse 112\'yi ara.',
    kaynak: 'Örnek veri (geçici)',
  },
];

const gercekKartlar = (veri as unknown as { kartlar?: Kart[] }).kartlar ?? [];

const temelKartlar: Kart[] = gercekKartlar.length > 0 ? gercekKartlar : ornekKartlar;

// PROTOTİP: Çok ciddi vakalar listenin başında gösterilir (src/data/ciddiVakalar.ts).
export const kartlar: Kart[] = [
  ...ciddiVakalar.map(({ id, durum, metin, kaynak }) => ({ id, durum, metin, kaynak })),
  ...temelKartlar,
];

// ---- Kartların İngilizce, Almanca ve Rusça çevirileri (src/data/kartCevirileri.json) ----
// Türkçe metin asıldır; çevirisi olmayan kart Türkçe görünür. Kaynak satırı çevrilmez.
type Ceviri = { durum: string; metin: string };
const ceviriler = cevirilerJson as Record<string, Partial<Record<Exclude<Dil, 'tr'>, Ceviri>>>;

/** Kartı seçili dile çevirir (id ve kaynak aynı kalır). */
export function kartiCevir<T extends Kart>(kart: T, dil: Dil): T {
  if (dil === 'tr') return kart;
  const c = ceviriler[String(kart.id)]?.[dil];
  return c ? { ...kart, durum: c.durum, metin: c.metin } : kart;
}

/** Kartın seçili dilde bir çevirisi var mı? (Varsa ekranda "otomatik çeviri" notu gösterilir.) */
export const ceviriVar = (kart: Kart, dil: Dil) => dil !== 'tr' && !!ceviriler[String(kart.id)]?.[dil];

/** Tüm kartlar, seçili dilde. */
export const kartlarDilde = (dil: Dil): Kart[] => kartlar.map((k) => kartiCevir(k, dil));
