// src/lib/kartHizalama.ts
// Türkçe kart cümlesinin, kartın çevirisindeki karşılığını bulur (oyunlarda "kartta yazan" cümlenin seçilen dilde
// gösterilmesi için). Çeviriler kartla aynı düzende: aynı bölümler, aynı sayıda numaralı adım.
// - Numaralı adım → çevirideki aynı numaralı adım.
// - Bölümdeki bir cümle → cümle sayıları tutuyorsa aynı sıradaki cümle; tutmuyorsa (çeviri bir cümleyi ikiye
//   bölmüşse) o bölümün tamamı. Böylece hiçbir zaman yanlış cümle gösterilmez.
// - Bölümün tamamı → çevirideki bölümün tamamı.
import type { Dil } from '@/i18n/diller';
import { kartiCevir, kartlar } from '@/data/kartlar';

type Bolum = { tam: string; govde: string; adimlar: string[]; cumleler: string[] };

/** "o. Ä.", "z. B.", "т. п." gibi kısaltmaları bölmeden cümlelere ayırır. */
export function cumlelereAyir(metin: string): string[] {
  const parcalar = metin.trim().split(/\s+/);
  const cumleler: string[] = [];
  let simdiki: string[] = [];
  parcalar.forEach((p, i) => {
    simdiki.push(p);
    const sonraki = parcalar[i + 1];
    if (!sonraki || !/[.!?]["”»]?$/.test(p)) return;
    const kisaltmaParcasi = /^\p{L}\.$/u.test(sonraki); // "Ä." / "п." gibi: kısaltma sürüyor
    const buyukHarf = /^["„«“]?\p{Lu}/u.test(sonraki);
    if (!kisaltmaParcasi && buyukHarf) {
      cumleler.push(simdiki.join(' '));
      simdiki = [];
    }
  });
  if (simdiki.length) cumleler.push(simdiki.join(' '));
  return cumleler;
}

function bolumler(metin: string): Bolum[] {
  return metin
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((tam) => {
      const ilkSatir = tam.split('\n')[0];
      const baslikli = /^[^:\n]{2,60}:/.test(ilkSatir);
      const govde = baslikli ? tam.slice(tam.indexOf(':') + 1).trim() : tam;
      const satirlar = govde.split('\n').map((s) => s.trim()).filter(Boolean);
      const adimlar = satirlar.map((s) => s.match(/^\d+\.\s*(.+)$/)?.[1]).filter((s): s is string => !!s);
      return { tam, govde, adimlar, cumleler: adimlar.length ? [] : cumlelereAyir(govde) };
    });
}

const onbellek = new Map<string, Bolum[]>();
function kartBolumleri(kartId: string, dil: Dil): Bolum[] | null {
  const anahtar = `${kartId}:${dil}`;
  const kayitli = onbellek.get(anahtar);
  if (kayitli) return kayitli;
  const asil = kartlar.find((k) => String(k.id) === kartId);
  if (!asil) return null;
  const b = bolumler(kartiCevir(asil, dil).metin);
  onbellek.set(anahtar, b);
  return b;
}

/** Türkçe kart cümlesinin seçilen dildeki karşılığı; bulunamazsa null. */
export function kartCumlesiniCevir(kartId: string, trCumle: string, dil: Dil): string | null {
  const aranan = trCumle.trim();
  if (dil === 'tr') return aranan;
  const tr = kartBolumleri(kartId, 'tr');
  const hedef = kartBolumleri(kartId, dil);
  if (!tr || !hedef || tr.length !== hedef.length) return null;
  for (let i = 0; i < tr.length; i++) {
    const a = tr[i];
    const b = hedef[i];
    if (a.tam === aranan) return b.tam;
    if (a.govde === aranan) return b.govde;
    const adim = a.adimlar.indexOf(aranan);
    if (adim >= 0) return a.adimlar.length === b.adimlar.length ? b.adimlar[adim] : null;
    const cumle = a.cumleler.indexOf(aranan);
    if (cumle >= 0) return a.cumleler.length === b.cumleler.length ? b.cumleler[cumle] : b.govde;
  }
  return null;
}

/** Kartın seçilen dildeki numaralı adımları (ilk bölüm). */
export function kartAdimlari(kartId: string, dil: Dil): string[] {
  return kartBolumleri(kartId, dil)?.find((b) => b.adimlar.length)?.adimlar ?? [];
}

/** Kartın seçilen dildeki "Ne zaman 112" bölümü (son bölüm). */
export function kartNe112(kartId: string, dil: Dil): string {
  const b = kartBolumleri(kartId, dil);
  return b && b.length >= 3 ? b[b.length - 1].tam : '';
}

/** Kartın seçilen dildeki adı. */
export function kartAdi(kartId: string, dil: Dil): string {
  const asil = kartlar.find((k) => String(k.id) === kartId);
  return asil ? kartiCevir(asil, dil).durum : '';
}
