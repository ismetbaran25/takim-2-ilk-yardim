// src/lib/acil.ts
// Çok ciddi vakaların algılanması ve onaylı 112 araması.
// Algılama yalnızca kullanıcının yazdığı metne bakar; AI çıktısı hiçbir zaman bu fonksiyonlara verilmez.
import { Linking } from 'react-native';
import { ARAMA_MADDELERI } from '@/data/aramaRehberi';
import { ciddiVakalar, type CiddiVaka } from '@/data/ciddiVakalar';
import { c } from '@/i18n/diller';
import { onayIste } from '@/lib/onay';

/** Küçük harfe çevirir ve Türkçe karakterleri sadeleştirir: "Nefes ALMIYOR" ve "nefes almiyor" aynı sayılır. */
export function sadelestir(metin: string) {
  return metin
    .toLocaleLowerCase('tr')
    .replace(/ı/g, 'i')
    .replace(/ş/g, 's')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/\s+/g, ' ');
}

/**
 * Metin çok ciddi bir vakayı anlatıyorsa o vakayı, anlatmıyorsa null döndürür.
 * İfade bir kelimenin başından eşleşmelidir: "inme" yakalanır ama "binmeden", "dinmedi" yakalanmaz.
 */
export function acilVakaBul(metin: string): CiddiVaka | null {
  const m = ' ' + sadelestir(metin).replace(/[^a-z0-9]+/g, ' ');
  if (m.trim() === '') return null;
  return ciddiVakalar.find((v) => v.anahtarlar.some((a) => m.includes(' ' + sadelestir(a)))) ?? null;
}

/** Bu kart çok ciddi vakalardan biri mi? */
export function ciddiMi(id: string | number) {
  return ciddiVakalar.some((v) => String(v.id) === String(id));
}

/** 112'yi aramadan önce her zaman onay ister. Pencerede "112'yi ararken ne söylenir?" maddeleri de gösterilir. */
export function ara112() {
  const rehber = ARAMA_MADDELERI.map((m, i) => `${i + 1}. ${c(m)}`).join('\n');
  const mesaj = `${c('112 Acil Çağrı Merkezi aranacak. Yalnızca gerçek bir acil durumda arayın. Devam etmek istiyor musunuz?')}\n\n${c("112'yi ararken ne söylenir?")}\n${rehber}`;
  onayIste(mesaj, () => {
    Linking.openURL('tel:112');
  });
}
