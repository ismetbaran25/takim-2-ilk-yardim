// src/lib/oyunlar.ts
// Eğitici oyunların soruları. Sorular yazılmaz, ilk yardım kartlarından (Feyza'nın kontrol ettiği metinler) üretilir:
// - "Ne yapılır" adımları → doğru davranış (✅ Yapılır)
// - "Ne yapılmaz" cümleleri olumlu hâle getirilir ("Başı geriye yatırma." → "Başı geriye yatır.") → yanlış davranış (⛔ Yapılmaz)
// Olumlu hâle getirme yalnızca güvenli cümlelerde yapılır (tek fiil, virgül/"ya da"/"hiç" yok); şüpheli cümle oyuna girmez.
// Böylece oyunlarda kartlarda olmayan hiçbir tıbbi bilgi yer almaz.
import { kartlar } from '@/data/kartlar';
import { OYUN_SENARYOLARI } from '@/data/oyunSenaryolari';

/** Yanlış cevapta gösterilen açıklama da karttan gelir: kartın asıl cümlesi ve doğru adımlar. */
type KartBilgisi = {
  kartId: string;
  kartAdi: string;
  /** Durumu anlatan kampüs sahnesi (src/data/oyunSenaryolari.ts); yoksa kartın adı. */
  senaryo: string;
  /** Kartın "Ne yapılır" adımları (açıklamada "doğrusu" olarak gösterilir). */
  adimlar: string[];
};
export type Ifade = KartBilgisi & {
  metin: string;
  yapilir: boolean;
  /** Yapılmaz cümlesinin karttaki asıl hâli, ör. "Başı geriye yatırma." */
  kaynak?: string;
  /** Yapılır adımının karttaki sırası (1'den başlar). */
  adimNo?: number;
};
export type VakaSorusu = KartBilgisi & { secenekler: { metin: string; dogru: boolean; kaynak?: string }[] };

/** Kart metnini "Ne yapılır" adımları ve "Ne yapılmaz" cümleleri olarak ayırır. */
export function kartBolumleri(metin: string) {
  const yapilir: string[] = [];
  const yapilmaz: string[] = [];
  for (const p of metin.split(/\n\s*\n/)) {
    const m = p.trim().match(/^([^:\n]{2,40}):\s*([\s\S]*)$/);
    if (!m) continue;
    const baslik = m[1].toLocaleLowerCase('tr');
    if (baslik.startsWith('ne yapılmaz')) {
      m[2]
        .replace(/\.\s+/g, '.\n')
        .split('\n')
        .map((c) => c.trim())
        .filter(Boolean)
        .forEach((c) => yapilmaz.push(c));
    } else if (baslik.startsWith('ne yapılır')) {
      for (const satir of m[2].split('\n')) {
        const adim = satir.match(/^\s*\d+\.\s*(.+)$/);
        if (adim) yapilir.push(adim[1].trim());
      }
    }
  }
  return { yapilir, yapilmaz };
}

/**
 * "Başı geriye yatırma." → "Başı geriye yatır." Olumsuz emri olumluya çevirir.
 * Güvenli değilse (birden çok fiil olabilir, "hiç/asla" gibi olumsuz kelime var) null döner ve cümle oyunda kullanılmaz.
 */
export function olumla(cumle: string): string | null {
  const c = cumle.trim().replace(/\.$/, '');
  if (/[,;]| ya da | veya | ve |hiç|asla|kimse|hemen/i.test(c)) return null;
  const kelimeler = c.split(' ');
  const son = kelimeler[kelimeler.length - 1];
  if (!/(ma|me)$/.test(son) || son.length < 4) return null;
  kelimeler[kelimeler.length - 1] = son.slice(0, -2);
  return kelimeler.join(' ') + '.';
}

const KARTLAR = kartlar.map((k) => ({ id: String(k.id), ad: k.durum, ...kartBolumleri(k.metin) }));

const kartBilgisi = (k: (typeof KARTLAR)[number]): KartBilgisi => ({
  kartId: k.id,
  kartAdi: k.ad,
  senaryo: OYUN_SENARYOLARI[k.id] ?? k.ad,
  adimlar: k.yapilir,
});

/** "Yapılır mı, yapılmaz mı?" oyununun tüm ifadeleri. */
export function ifadeler(): Ifade[] {
  return KARTLAR.flatMap((k) => [
    ...k.yapilir.map((m, i) => ({ ...kartBilgisi(k), metin: m, yapilir: true, adimNo: i + 1 })),
    ...k.yapilmaz.flatMap((c) => {
      const o = olumla(c);
      return o ? [{ ...kartBilgisi(k), metin: o, yapilir: false, kaynak: c }] : [];
    }),
  ]);
}

/** "Sen olsan ne yapardın?" soruları: her kart için 1 doğru adım + aynı karttan 2 yanlış davranış. */
export function vakaSorulari(): VakaSorusu[] {
  return KARTLAR.flatMap((k) => {
    const yanlislar = k.yapilmaz.flatMap((c) => {
      const o = olumla(c);
      return o ? [{ metin: o, kaynak: c }] : [];
    });
    if (yanlislar.length < 2 || k.yapilir.length === 0) return [];
    // 112'yi aramak her kartta doğru olduğu için ayırt edici değil; mümkünse başka bir adım seçilir.
    const adaylar = k.yapilir.filter((a) => !/^hemen 112/i.test(a));
    const dogru = karistir(adaylar.length ? adaylar : k.yapilir)[0];
    return [
      {
        ...kartBilgisi(k),
        secenekler: karistir([
          { metin: dogru, dogru: true },
          ...karistir(yanlislar)
            .slice(0, 2)
            .map((y) => ({ ...y, dogru: false })),
        ]),
      },
    ];
  });
}

/** Diziyi karıştırır (yeni dizi döner). Yalnızca olay işleyicilerinde/sayfa açıldıktan sonra çağrılır. */
export function karistir<T>(dizi: T[]): T[] {
  const a = [...dizi];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
