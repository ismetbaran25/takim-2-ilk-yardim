// src/lib/oyunlar.ts
// Eğitici oyunların soruları. Sorular yazılmaz, ilk yardım kartlarından (Feyza'nın kontrol ettiği metinler) üretilir:
// - "Ne yapılır" adımları → doğru davranış (✅ Yapılır)
// - "Ne yapılmaz" cümleleri olumlu hâle getirilir ("Başı geriye yatırmayın." → "Başı geriye yatırın.") → yanlış davranış (⛔ Yapılmaz)
// Olumlu hâle getirme yalnızca güvenli cümlelerde yapılır (tek fiil, virgül/"ya da"/"hiç" yok); şüpheli cümle oyuna girmez.
// Böylece oyunlarda kartlarda olmayan hiçbir tıbbi bilgi yer almaz.
import { kartlar } from '@/data/kartlar';
import { oyunMetni, oyunMetniVar } from '@/data/oyunCevirileri';
import { OYUN_SENARYOLARI } from '@/data/oyunSenaryolari';
import type { Dil } from '@/i18n/diller';
import { kartAdi, kartAdimlari, kartCumlesiniCevir } from '@/lib/kartHizalama';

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
  /** Yapılmaz cümlesinin karttaki asıl hâli, ör. "Başı geriye yatırmayın." */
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
 * "Başı geriye yatırmayın." → "Başı geriye yatırın." Olumsuz emri olumluya çevirir (kartlar "-mayın/-meyin" ile yazılır).
 * Güvenli değilse (birden çok fiil olabilir, "hiç/asla" gibi olumsuz kelime var) null döner ve cümle oyunda kullanılmaz.
 */
export function olumla(cumle: string): string | null {
  const c = cumle.trim().replace(/\.$/, '');
  if (/[,;]| ya da | veya | ve |hiç|asla|kimse|hemen/i.test(c)) return null;
  const kelimeler = c.split(' ');
  const son = kelimeler[kelimeler.length - 1];
  const m = son.match(/^(.+)(mayın|meyin)$/);
  if (!m || m[1].length < 2) return null;
  let kok = m[1];
  if (kok === 'et' || kok === 'git') kok = kok.slice(0, -1) + 'd'; // "kontrol etmeyin" → "kontrol edin"
  const unluler = kok.match(/[aeıioöuü]/g);
  if (!unluler) return null;
  const sonUnlu = unluler[unluler.length - 1];
  const ek = 'aı'.includes(sonUnlu) ? 'ın' : 'ei'.includes(sonUnlu) ? 'in' : 'ou'.includes(sonUnlu) ? 'un' : 'ün';
  kelimeler[kelimeler.length - 1] = kok + (/[aeıioöuü]$/.test(kok) ? 'y' : '') + ek;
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

// ---------------- Seçilen dilde gösterme ----------------
// Sorular Türkçe üretilir ve hatalar Türkçe kaydedilir; ekranda seçilen dile çevrilir:
// - kartın kendi cümleleri (adımlar, "Ne yapılmaz" cümleleri, kart adı) kartın çevirisinden (src/lib/kartHizalama.ts),
// - sahneler ve "yapılmaz" cümlelerinin olumlu hâlleri src/data/oyunCevirileri.ts'ten.

const karttaki = (kartId: string, tr: string, dil: Dil) => kartCumlesiniCevir(kartId, tr, dil) ?? tr;

function bilgiyiCevir<T extends KartBilgisi>(b: T, dil: Dil): T {
  const adimlar = kartAdimlari(b.kartId, dil);
  return {
    ...b,
    kartAdi: kartAdi(b.kartId, dil) || b.kartAdi,
    senaryo: oyunMetniVar(b.senaryo, dil) ? oyunMetni(b.senaryo, dil) : kartAdi(b.kartId, dil) || b.senaryo,
    adimlar: adimlar.length === b.adimlar.length ? adimlar : b.adimlar,
  };
}

/** "Yapılır mı?" ifadesinin seçilen dildeki hâli. */
export function ifadeyiCevir(f: Ifade, dil: Dil): Ifade {
  if (dil === 'tr') return f;
  return {
    ...bilgiyiCevir(f, dil),
    metin: f.yapilir ? karttaki(f.kartId, f.metin, dil) : oyunMetni(f.metin, dil),
    kaynak: f.kaynak ? karttaki(f.kartId, f.kaynak, dil) : undefined,
  };
}

/** "Sen olsan ne yapardın?" sorusunun seçilen dildeki hâli (seçeneklerin sırası değişmez). */
export function vakayiCevir(v: VakaSorusu, dil: Dil): VakaSorusu {
  if (dil === 'tr') return v;
  return {
    ...bilgiyiCevir(v, dil),
    secenekler: v.secenekler.map((s) => ({
      ...s,
      metin: s.kaynak ? oyunMetni(s.metin, dil) : karttaki(v.kartId, s.metin, dil),
      kaynak: s.kaynak ? karttaki(v.kartId, s.kaynak, dil) : undefined,
    })),
  };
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
