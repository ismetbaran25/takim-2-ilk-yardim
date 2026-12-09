// src/lib/birim.ts
// Sağlık birimi bilgisi (veri.json) üzerine ortak yardımcılar: numara, onaylı arama ve "şu an açık mı".
import { useEffect, useState } from 'react';
import { Linking } from 'react-native';
import veri from '@/data/veri.json';
import { c } from '@/i18n/diller';
import { onayIste } from '@/lib/onay';

export const birim = veri.birim;

// Numara yalnızca veri.json'daki iletişim bilgisinden alınır; rakamlar dışında her şey atılır.
export const birimNumarasi = (birim.iletisim.match(/Telefon:\s*([\d\s]+)/)?.[1] ?? '').replace(/\D/g, '');
export const birimEposta = birim.iletisim.match(/E-posta:\s*([^\s()]+@[^\s()]+)/)?.[1] ?? '';

export function birimiAra() {
  if (!birimNumarasi) return;
  onayIste(c('{ad} aranacak ({saatler}). Devam etmek istiyor musunuz?', { ad: birim.ad, saatler: birim.saatler }), () => {
    Linking.openURL(`tel:${birimNumarasi}`);
  });
}

/** "Hafta içi 08.30–17.00" gibi bir metni okur; okunamazsa null döner. */
function saatleriOku(metin: string) {
  const m = metin.match(/(\d{1,2})[.:](\d{2})\s*[–-]\s*(\d{1,2})[.:](\d{2})/);
  if (!m) return null;
  return {
    yalnizcaHaftaIci: /hafta içi/i.test(metin),
    acilis: Number(m[1]) * 60 + Number(m[2]),
    kapanis: Number(m[3]) * 60 + Number(m[4]),
  };
}

export function acikMi(simdi: Date): boolean | null {
  const s = saatleriOku(birim.saatler);
  if (!s) return null;
  const gun = simdi.getDay(); // 0 pazar, 6 cumartesi
  if (s.yalnizcaHaftaIci && (gun === 0 || gun === 6)) return false;
  const dakika = simdi.getHours() * 60 + simdi.getMinutes();
  return dakika >= s.acilis && dakika < s.kapanis;
}

/**
 * Birimin şu an açık olup olmadığını cihaz saatine göre verir ve her dakika günceller.
 * İlk çizimde null döner: web'de sunucu ve tarayıcı çıktısı aynı kalsın diye saat sayfa açıldıktan sonra okunur.
 */
export function useBirimAcik(): boolean | null {
  const [acik, setAcik] = useState<boolean | null>(null);
  useEffect(() => {
    const guncelle = () => setAcik(acikMi(new Date()));
    const ilk = requestAnimationFrame(guncelle);
    const zamanlayici = setInterval(guncelle, 60_000);
    return () => {
      cancelAnimationFrame(ilk);
      clearInterval(zamanlayici);
    };
  }, []);
  return acik;
}
