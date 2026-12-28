// src/lib/ayarlar.tsx
// Uygulama ayarları; seçimler tüm uygulamaya anında uygulanır ve yalnızca bu cihazda saklanır.
// - Yazı boyutu (yaşlılar ve görme zorluğu yaşayanlar için): ThemedText ve metin kutuları bu ölçekle çarpar.
// - Koyu mod: useTheme() koyu paleti döndürür (src/constants/theme.ts → KoyuKirmizi).
// - Dil: arayüz metinleri useCeviri() ile seçilen dile çevrilir (src/i18n).
// - Yüksek kontrast: süssüz, keskin renkler (src/constants/theme.ts → KONTRAST).
// - Okunaklı yazı: süslü başlık yazı tipi yerine sistem yazı tipi, harf aralığı biraz açık (ThemedText).
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';
import { DILLER, cevir, gecerliDiliAyarla, type Dil } from '@/i18n/diller';
import { sesHiziniAyarla } from '@/lib/sesliOkuma';

export const YAZI_SECENEKLERI = [
  { id: 'normal', ad: 'Normal', olcek: 1 },
  { id: 'buyuk', ad: 'Büyük', olcek: 1.2 },
  { id: 'cokBuyuk', ad: 'Çok büyük', olcek: 1.4 },
] as const;

export type YaziSecimi = (typeof YAZI_SECENEKLERI)[number]['id'];

const ANAHTAR = 'kampus-saglik:yazi-boyutu';
const KOYU_ANAHTAR = 'kampus-saglik:koyu-mod';
const DIL_ANAHTAR = 'kampus-saglik:dil';
const SESLI_ANAHTAR = 'kampus-saglik:sesli-rehber';
const HIZ_ANAHTAR = 'kampus-saglik:ses-hizi';
const KONTRAST_ANAHTAR = 'kampus-saglik:yuksek-kontrast';
const OKUNAKLI_ANAHTAR = 'kampus-saglik:okunakli-yazi';

/** Sesli rehberin okuma hızları (Ayarlar ekranı). */
export const SES_HIZLARI = [
  { id: 'yavas', ad: 'Yavaş', hiz: 0.75 },
  { id: 'normal', ad: 'Normal', hiz: 1 },
  { id: 'hizli', ad: 'Hızlı', hiz: 1.3 },
  { id: 'cok-hizli', ad: 'Çok hızlı', hiz: 1.6 },
] as const;
export type SesHizi = (typeof SES_HIZLARI)[number]['id'];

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
  dil: Dil;
  dilSec: (dil: Dil) => void;
  /** Sesli rehber (görme engelliler için, yalnızca Türkçe): ekranı sesli okur, sesli komut alır. */
  sesli: boolean;
  sesliSec: (acik: boolean) => void;
  sesHizi: SesHizi;
  sesHiziSec: (h: SesHizi) => void;
  /** Yüksek kontrast: düz zemin, koyu yazı, belirgin çerçeveler; ışıltı ve renk geçişi yok. */
  kontrast: boolean;
  kontrastSec: (acik: boolean) => void;
  /** Okunaklı yazı: başlıklarda sistem yazı tipi, biraz açık harf aralığı. */
  okunakli: boolean;
  okunakliSec: (acik: boolean) => void;
};

const Baglam = createContext<Deger>({
  secim: 'normal',
  olcek: 1,
  sec: () => {},
  koyu: false,
  koyuSec: () => {},
  dil: 'tr',
  dilSec: () => {},
  sesli: false,
  sesliSec: () => {},
  sesHizi: 'normal',
  sesHiziSec: () => {},
  kontrast: false,
  kontrastSec: () => {},
  okunakli: false,
  okunakliSec: () => {},
});

export function AyarlarSaglayici({ children }: { children: ReactNode }) {
  const [secim, setSecim] = useState<YaziSecimi>('normal');
  const [koyu, setKoyu] = useState(false);
  const [dil, setDil] = useState<Dil>('tr');
  const [sesli, setSesli] = useState(false);
  const [sesHizi, setSesHizi] = useState<SesHizi>('normal');
  const [kontrast, setKontrast] = useState(false);
  const [okunakli, setOkunakli] = useState(false);

  // Kayıtlı seçim sayfa açıldıktan sonra okunur (web'de sunucu ve tarayıcı çıktısı aynı kalsın diye).
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const kayit = depo()?.getItem(ANAHTAR);
      if (YAZI_SECENEKLERI.some((s) => s.id === kayit)) setSecim(kayit as YaziSecimi);
      if (depo()?.getItem(KOYU_ANAHTAR) === '1') setKoyu(true);
      const kayitliDil = depo()?.getItem(DIL_ANAHTAR);
      if (DILLER.some((d) => d.id === kayitliDil)) dilSec(kayitliDil as Dil);
      if (depo()?.getItem(SESLI_ANAHTAR) === '1') setSesli(true);
      const kayitliHiz = SES_HIZLARI.find((h) => h.id === depo()?.getItem(HIZ_ANAHTAR));
      if (kayitliHiz) sesHiziSec(kayitliHiz.id);
      if (depo()?.getItem(KONTRAST_ANAHTAR) === '1') setKontrast(true);
      if (depo()?.getItem(OKUNAKLI_ANAHTAR) === '1') setOkunakli(true);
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

  function sesliSec(acik: boolean) {
    setSesli(acik);
    depo()?.setItem(SESLI_ANAHTAR, acik ? '1' : '0');
  }

  function kontrastSec(acik: boolean) {
    setKontrast(acik);
    depo()?.setItem(KONTRAST_ANAHTAR, acik ? '1' : '0');
  }

  function okunakliSec(acik: boolean) {
    setOkunakli(acik);
    depo()?.setItem(OKUNAKLI_ANAHTAR, acik ? '1' : '0');
  }

  function sesHiziSec(h: SesHizi) {
    setSesHizi(h);
    sesHiziniAyarla(SES_HIZLARI.find((s) => s.id === h)?.hiz ?? 1);
    depo()?.setItem(HIZ_ANAHTAR, h);
  }

  function dilSec(d: Dil) {
    gecerliDiliAyarla(d);
    setDil(d);
    depo()?.setItem(DIL_ANAHTAR, d);
    if (Platform.OS === 'web' && typeof document !== 'undefined') document.documentElement.lang = d;
  }

  const olcek = YAZI_SECENEKLERI.find((s) => s.id === secim)?.olcek ?? 1;
  return (
    <Baglam.Provider
      value={{
        secim,
        olcek,
        sec,
        koyu,
        koyuSec,
        dil,
        dilSec,
        sesli,
        sesliSec,
        sesHizi,
        sesHiziSec,
        kontrast,
        kontrastSec,
        okunakli,
        okunakliSec,
      }}>
      {children}
    </Baglam.Provider>
  );
}

export const useAyarlar = () => useContext(Baglam);
export const useYaziBoyutu = () => useContext(Baglam);
export const useKoyuMod = () => useContext(Baglam).koyu;
export const useYaziOlcegi = () => useContext(Baglam).olcek;

/** Arayüz çevirisi: const c = useCeviri(); c('Gönder') → seçili dilde "Send". Dil değişince ekran yenilenir. */
export function useCeviri() {
  const { dil } = useContext(Baglam);
  return (metin: string, degerler?: Record<string, string | number>) => cevir(dil, metin, degerler);
}
