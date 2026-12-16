// src/lib/oyunIlerleme.ts
// Oyun ilerlemesi: rozetler ve "dikkat etmen gereken hatalar". Yalnızca bu cihazda (web'de localStorage) tutulur;
// hiçbir yere gönderilmez. Kayıt bozuk ya da elle değiştirilmişse yok sayılır.
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import { kartlar } from '@/data/kartlar';

const ANAHTAR = 'kampus-saglik:oyun-ilerleme';
const SERI_ANAHTAR = 'kampus-saglik:oyun-en-iyi-seri';
const EN_FAZLA_HATA = 30;

/** tur: kartın "Ne yapılmaz" bölümünden mi ("yapma"), yoksa yapılması gerekenlerden mi ("unutma"). */
export type Hata = { kartId: string; cumle: string; tur: 'yapma' | 'unutma'; sayi: number; son: number };
export type HikayeSonucu = { dogru: number; toplam: number };
export type Ilerleme = {
  hatalar: Hata[];
  hikayeler: Record<string, HikayeSonucu>;
  vakaTam: boolean;
  enIyiSeri: number;
};

const BOS: Ilerleme = { hatalar: [], hikayeler: {}, vakaTam: false, enIyiSeri: 0 };

function depo(): Storage | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

const sayiMi = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && x >= 0;
const kartVar = (id: unknown) => typeof id === 'string' && kartlar.some((k) => String(k.id) === id);

function ayikla(ham: unknown): Omit<Ilerleme, 'enIyiSeri'> {
  const v = (ham && typeof ham === 'object' ? ham : {}) as Record<string, unknown>;
  const hatalar = Array.isArray(v.hatalar)
    ? v.hatalar
        .filter(
          (h): h is Hata =>
            !!h &&
            typeof h === 'object' &&
            kartVar((h as Hata).kartId) &&
            typeof (h as Hata).cumle === 'string' &&
            (h as Hata).cumle.length < 400 &&
            ((h as Hata).tur === 'yapma' || (h as Hata).tur === 'unutma') &&
            sayiMi((h as Hata).sayi) &&
            sayiMi((h as Hata).son),
        )
        .slice(0, EN_FAZLA_HATA)
    : [];
  const hikayeler: Record<string, HikayeSonucu> = {};
  if (v.hikayeler && typeof v.hikayeler === 'object') {
    for (const [id, s] of Object.entries(v.hikayeler as Record<string, HikayeSonucu>)) {
      if (/^[a-z0-9-]{1,30}$/.test(id) && s && sayiMi(s.dogru) && sayiMi(s.toplam) && s.dogru <= s.toplam) hikayeler[id] = { dogru: s.dogru, toplam: s.toplam };
    }
  }
  return { hatalar, hikayeler, vakaTam: v.vakaTam === true };
}

let onbellek: Ilerleme | null = null;
const dinleyiciler = new Set<() => void>();

function oku(): Ilerleme {
  if (onbellek) return onbellek;
  const d = depo();
  if (!d) return BOS;
  let kayitli: Omit<Ilerleme, 'enIyiSeri'> = BOS;
  try {
    kayitli = ayikla(JSON.parse(d.getItem(ANAHTAR) ?? '{}'));
  } catch {
    kayitli = ayikla({});
  }
  onbellek = { ...kayitli, enIyiSeri: Number(d.getItem(SERI_ANAHTAR)) || 0 };
  return onbellek;
}

function yaz(degistir: (i: Ilerleme) => Ilerleme) {
  const yeni = degistir(oku());
  onbellek = yeni;
  const { enIyiSeri: _seri, ...kayit } = yeni;
  try {
    depo()?.setItem(ANAHTAR, JSON.stringify(kayit));
  } catch {
    // Depolama dolu ya da kapalıysa ilerleme yalnızca bu oturumda kalır.
  }
  dinleyiciler.forEach((f) => f());
}

function abone(f: () => void) {
  dinleyiciler.add(f);
  return () => dinleyiciler.delete(f);
}

/** Oyun ilerlemesini okur; değişince bileşeni yeniler. Sunucuda boş döner. */
export function useOyunIlerleme(): Ilerleme {
  return useSyncExternalStore(abone, oku, () => BOS);
}

/** Cümlenin kartta "Ne yapılmaz" bölümünde olup olmadığına bakar. */
function turBul(kartId: string, cumle: string): Hata['tur'] {
  const metin = kartlar.find((k) => String(k.id) === kartId)?.metin ?? '';
  const bolum = metin.split(/\n\s*\n/).find((p) => p.includes(cumle)) ?? '';
  return bolum.trim().startsWith('Ne yapılmaz') ? 'yapma' : 'unutma';
}

/** Yanlış cevapta, kartta doğrusunu söyleyen cümle kaydedilir (aynı cümle tekrar gelirse sayısı artar). */
export function hataKaydet(kartId: string, cumle: string) {
  if (!cumle) return;
  yaz((i) => {
    const var_ = i.hatalar.find((h) => h.kartId === kartId && h.cumle === cumle);
    const simdi = Date.now();
    const hatalar = var_
      ? i.hatalar.map((h) => (h === var_ ? { ...h, sayi: h.sayi + 1, son: simdi } : h))
      : [{ kartId, cumle, tur: turBul(kartId, cumle), sayi: 1, son: simdi }, ...i.hatalar].slice(0, EN_FAZLA_HATA);
    return { ...i, hatalar };
  });
}

export function hatalariTemizle() {
  yaz((i) => ({ ...i, hatalar: [] }));
}

/** Hikâye bitince en iyi sonuç saklanır. */
export function hikayeBitti(id: string, dogru: number, toplam: number) {
  yaz((i) => {
    const eski = i.hikayeler[id];
    if (eski && eski.dogru >= dogru) return i;
    return { ...i, hikayeler: { ...i.hikayeler, [id]: { dogru, toplam } } };
  });
}

export function vakaTamKaydet() {
  yaz((i) => (i.vakaTam ? i : { ...i, vakaTam: true }));
}

/** "Yapılır mı?" en iyi serisi kendi anahtarında tutulur; değişince rozetler yenilensin. */
export function seriKaydet(seri: number) {
  if (seri <= oku().enIyiSeri) return;
  try {
    depo()?.setItem(SERI_ANAHTAR, String(seri));
  } catch {
    // yok say
  }
  yaz((i) => ({ ...i, enIyiSeri: seri }));
}
