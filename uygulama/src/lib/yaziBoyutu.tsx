// src/lib/yaziBoyutu.tsx
// Yazı boyutu ayarı (yaşlılar ve görme zorluğu yaşayanlar için). Seçim tüm uygulamaya anında uygulanır:
// ThemedText ve metin kutuları yazı boyutunu bu ölçekle çarpar. Seçim yalnızca bu cihazda saklanır.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';

export const YAZI_SECENEKLERI = [
  { id: 'normal', ad: 'Normal', olcek: 1 },
  { id: 'buyuk', ad: 'Büyük', olcek: 1.2 },
  { id: 'cokBuyuk', ad: 'Çok büyük', olcek: 1.4 },
] as const;

export type YaziSecimi = (typeof YAZI_SECENEKLERI)[number]['id'];

const ANAHTAR = 'kampus-saglik:yazi-boyutu';

function depo(): Storage | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

type Deger = { secim: YaziSecimi; olcek: number; sec: (s: YaziSecimi) => void };

const Baglam = createContext<Deger>({ secim: 'normal', olcek: 1, sec: () => {} });

export function YaziBoyutuSaglayici({ children }: { children: ReactNode }) {
  const [secim, setSecim] = useState<YaziSecimi>('normal');

  // Kayıtlı seçim sayfa açıldıktan sonra okunur (web'de sunucu ve tarayıcı çıktısı aynı kalsın diye).
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const kayit = depo()?.getItem(ANAHTAR);
      if (YAZI_SECENEKLERI.some((s) => s.id === kayit)) setSecim(kayit as YaziSecimi);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  function sec(s: YaziSecimi) {
    setSecim(s);
    depo()?.setItem(ANAHTAR, s);
  }

  const olcek = YAZI_SECENEKLERI.find((s) => s.id === secim)?.olcek ?? 1;
  return <Baglam.Provider value={{ secim, olcek, sec }}>{children}</Baglam.Provider>;
}

export const useYaziBoyutu = () => useContext(Baglam);
export const useYaziOlcegi = () => useContext(Baglam).olcek;
