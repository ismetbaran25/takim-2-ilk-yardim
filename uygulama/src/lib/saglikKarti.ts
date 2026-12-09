// src/lib/saglikKarti.ts
// Kişisel sağlık kartı: yalnızca BU CİHAZDA saklanır. Sunucuya, yapay zekâya ya da başka bir yere gönderilmez.
// Web: tarayıcının yerel deposu (localStorage). Telefon (APK): kalıcı depolama için paket gerekir (kurulmadı);
// orada bilgiler yalnızca uygulama açıkken tutulur.
import { Platform } from 'react-native';

export const KAN_GRUPLARI = ['A Rh+', 'A Rh−', 'B Rh+', 'B Rh−', 'AB Rh+', 'AB Rh−', '0 Rh+', '0 Rh−', 'Bilmiyorum'] as const;

export type SaglikKarti = {
  ad: string;
  soyad: string;
  alerjiler: string;
  kanGrubu: string;
  acilKisiAd: string;
  acilKisiTelefon: string;
};

export const BOS_KART: SaglikKarti = {
  ad: '',
  soyad: '',
  alerjiler: '',
  kanGrubu: '',
  acilKisiAd: '',
  acilKisiTelefon: '',
};

const ANAHTAR = 'kampus-saglik:saglik-karti';
let bellek: SaglikKarti | null = null; // telefonda (APK) yalnızca uygulama açıkken

function depo(): Storage | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export const kaliciMi = () => depo() !== null;

/** Kayıtlı kartı okur; bozuk ya da eksik alanlar boş metne çevrilir. */
export function kartiOku(): SaglikKarti | null {
  const d = depo();
  if (!d) return bellek;
  try {
    const ham = d.getItem(ANAHTAR);
    if (!ham) return null;
    const j = JSON.parse(ham) as Partial<Record<keyof SaglikKarti, unknown>>;
    const kart = { ...BOS_KART };
    (Object.keys(BOS_KART) as (keyof SaglikKarti)[]).forEach((k) => {
      if (typeof j[k] === 'string') kart[k] = (j[k] as string).slice(0, 500);
    });
    return kart;
  } catch {
    return null;
  }
}

export function kartiKaydet(kart: SaglikKarti) {
  const d = depo();
  if (!d) {
    bellek = kart;
    return;
  }
  d.setItem(ANAHTAR, JSON.stringify(kart));
}

export function kartiSil() {
  bellek = null;
  depo()?.removeItem(ANAHTAR);
}

/** Telefonda yalnızca rakamlar ve başta + kalır: "0 (532) 000 00 00" → "05320000000". */
export function telefonSadelestir(tel: string) {
  const t = tel.trim();
  return (t.startsWith('+') ? '+' : '') + t.replace(/\D/g, '');
}

/** 10–13 haneli numaraları geçerli sayar (0532..., 532..., +90532...). */
export function telefonGecerliMi(tel: string) {
  const s = telefonSadelestir(tel).replace(/^\+/, '');
  return s.length >= 10 && s.length <= 13;
}
