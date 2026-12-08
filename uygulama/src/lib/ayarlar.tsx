// src/lib/ayarlar.tsx
// Uygulama ayarları; seçimler tüm uygulamaya anında uygulanır ve yalnızca bu cihazda saklanır.
// - Yazı boyutu (yaşlılar ve görme zorluğu yaşayanlar için): ThemedText ve metin kutuları bu ölçekle çarpar.
// - Koyu mod: useTheme() koyu paleti döndürür (src/constants/theme.ts → KoyuKirmizi).
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';

export const YAZI_SECENEKLERI = [
  { id: 'normal', ad: 'Normal', olcek: 1 },
  { id: 'buyuk', ad: 'Büyük', olcek: 1.2 },
  { id: 'cokBuyuk', ad: 'Çok büyük', olcek: 1.4 },
] as const;

export type YaziSecimi = (typeof YAZI_SECENEKLERI)[number]['id'];

const ANAHTAR = 'kampus-saglik:yazi-boyutu';
const KOYU_ANAHTAR = 'kampus-saglik:koyu-mod';

function depo(): Storage | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

type Deger = {
  secim: YaziSecimi;
  olcek: number;
  sec: (s: YaziSecimi) => void;
  koyu: boolean;
  koyuSec: (koyu: boolean) => void;
};

const Baglam = createContext<Deger>({ secim: 'normal', olcek: 1, sec: () => {}, koyu: false, koyuSec: () => {} });

export function AyarlarSaglayici({ children }: { children: ReactNode }) {
  const [secim, setSecim] = useState<YaziSecimi>('normal');
  const [koyu, setKoyu] = useState(false);

  // Kayıtlı seçim sayfa açıldıktan sonra okunur (web'de sunucu ve tarayıcı çıktısı aynı kalsın diye).
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const kayit = depo()?.getItem(ANAHTAR);
      if (YAZI_SECENEKLERI.some((s) => s.id === kayit)) setSecim(kayit as YaziSecimi);
      if (depo()?.getItem(KOYU_ANAHTAR) === '1') setKoyu(true);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  function sec(s: YaziSecimi) {
    setSecim(s);
    depo()?.setItem(ANAHTAR, s);
  }

  function koyuSec(k: boolean) {
    setKoyu(k);
    depo()?.setItem(KOYU_ANAHTAR, k ? '1' : '0');
  }

  const olcek = YAZI_SECENEKLERI.find((s) => s.id === secim)?.olcek ?? 1;
  return <Baglam.Provider value={{ secim, olcek, sec, koyu, koyuSec }}>{children}</Baglam.Provider>;
}

export const useAyarlar = () => useContext(Baglam);
export const useYaziBoyutu = () => useContext(Baglam);
export const useKoyuMod = () => useContext(Baglam).koyu;
export const useYaziOlcegi = () => useContext(Baglam).olcek;
