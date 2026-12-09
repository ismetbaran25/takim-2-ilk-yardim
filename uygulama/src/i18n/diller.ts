// src/i18n/diller.ts
// Uygulamanın dilleri. Kaynak dil Türkçedir: arayüz metinleri Türkçe yazılır, c('…') ile çevrilir.
// Çevirisi olmayan metin Türkçe görünür (boş kalmaz).
// NOT: Tıbbi içerik (ilk yardım kartları, ağrı önerileri, ciddi vaka adımları, duyurular) bilerek çevrilmedi:
// uzman kontrolü olmadan çevrilen tıbbi metin yanlış bilgi riski taşır. Bu içerik Türkçe gösterilir.
import { SATIRLAR } from './sozluk';

export const DILLER = [
  { id: 'tr', ad: 'Türkçe', bayrak: '🇹🇷', konusma: 'tr-TR' },
  { id: 'en', ad: 'English', bayrak: '🇬🇧', konusma: 'en-US' },
  { id: 'de', ad: 'Deutsch', bayrak: '🇩🇪', konusma: 'de-DE' },
  { id: 'ru', ad: 'Русский', bayrak: '🇷🇺', konusma: 'ru-RU' },
] as const;

export type Dil = (typeof DILLER)[number]['id'];

const SIRA: Record<Exclude<Dil, 'tr'>, number> = { en: 1, de: 2, ru: 3 };

const TABLOLAR: Record<Exclude<Dil, 'tr'>, Map<string, string>> = {
  en: new Map(),
  de: new Map(),
  ru: new Map(),
};
for (const satir of SATIRLAR) {
  (Object.keys(SIRA) as Exclude<Dil, 'tr'>[]).forEach((d) => {
    if (satir[SIRA[d]]) TABLOLAR[d].set(satir[0], satir[SIRA[d]]);
  });
}

/** Türkçe metni seçili dile çevirir; {ad} gibi yer tutucuları doldurur. */
export function cevir(dil: Dil, metin: string, degerler?: Record<string, string | number>) {
  let sonuc = dil === 'tr' ? metin : (TABLOLAR[dil].get(metin) ?? metin);
  if (degerler) {
    for (const [k, v] of Object.entries(degerler)) sonuc = sonuc.split(`{${k}}`).join(String(v));
  }
  return sonuc;
}

// Bileşen dışındaki kod (ör. onay pencereleri) için geçerli dil; AyarlarSaglayici günceller.
let gecerliDil: Dil = 'tr';
export const gecerliDiliAyarla = (d: Dil) => {
  gecerliDil = d;
};
export const gecerliDiliAl = () => gecerliDil;
/** Bileşen dışında kullanım: o anki dile çevirir. */
export const c = (metin: string, degerler?: Record<string, string | number>) => cevir(gecerliDil, metin, degerler);
