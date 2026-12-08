// src/data/saglikKuruluslari.ts
// SENTETİK VERİ: Alanya'daki sağlık kuruluşları ekranı için uydurma kayıtlar (kılavuz: yalnızca sentetik veri).
// Adlar, adresler ve saatler gerçek değildir; konumlar Alanya'nın kara tarafında rastgele seçilmiştir.
// Telefon numarası bilerek yoktur (uygulamadaki numaralar yalnızca veri.json'dan gelir).

export type KurulusTuru = 'hastane' | 'asm' | 'dis' | 'eczane' | 'acil' | 'poliklinik';

export type Kurulus = {
  id: string;
  ad: string;
  tur: KurulusTuru;
  adres: string;
  saatler: string;
  enlem: number;
  boylam: number;
};

export const TURLER: Record<KurulusTuru, { ad: string; ikon: string; renk: string }> = {
  hastane: { ad: 'Hastane', ikon: '🏥', renk: '#DC2626' },
  acil: { ad: 'Acil sağlık istasyonu', ikon: '🚑', renk: '#991B1B' },
  asm: { ad: 'Aile sağlığı merkezi', ikon: '🩺', renk: '#2563EB' },
  poliklinik: { ad: 'Poliklinik', ikon: '⚕️', renk: '#7C3AED' },
  dis: { ad: 'Ağız ve diş sağlığı', ikon: '🦷', renk: '#0891B2' },
  eczane: { ad: 'Eczane', ikon: '💊', renk: '#15803D' },
};

/** Haritanın açılış merkezi: Alanya. */
export const ALANYA = { enlem: 36.5585, boylam: 32.012 };

export const kuruluslar: Kurulus[] = [
  { id: 'k01', ad: 'Alanya Örnek Devlet Hastanesi', tur: 'hastane', adres: 'Örnek Cad. No: 1, Alanya', saatler: '7/24', enlem: 36.5622, boylam: 32.0218 },
  { id: 'k02', ad: 'Sahil Örnek Özel Hastanesi', tur: 'hastane', adres: 'Örnek Bulvarı No: 48, Alanya', saatler: '7/24', enlem: 36.5531, boylam: 31.9925 },
  { id: 'k03', ad: 'Örnek Acil Sağlık İstasyonu', tur: 'acil', adres: 'İstasyon Sk. No: 3, Alanya', saatler: '7/24', enlem: 36.5668, boylam: 32.0463 },
  { id: 'k04', ad: 'Narenciye Aile Sağlığı Merkezi', tur: 'asm', adres: 'Narenciye Sk. No: 12, Alanya', saatler: 'Hafta içi 08.00–17.00', enlem: 36.5604, boylam: 32.0012 },
  { id: 'k05', ad: 'Muz Bahçesi Aile Sağlığı Merkezi', tur: 'asm', adres: 'Bahçe Cad. No: 27, Alanya', saatler: 'Hafta içi 08.00–17.00', enlem: 36.5712, boylam: 32.0301 },
  { id: 'k06', ad: 'Yokuş Aile Sağlığı Merkezi', tur: 'asm', adres: 'Yokuş Sk. No: 5, Alanya', saatler: 'Hafta içi 08.00–17.00', enlem: 36.5559, boylam: 32.0607 },
  { id: 'k07', ad: 'Örnek Ağız ve Diş Sağlığı Merkezi', tur: 'dis', adres: 'Gülüş Cad. No: 9, Alanya', saatler: 'Hafta içi 08.00–17.00', enlem: 36.5648, boylam: 32.0097 },
  { id: 'k08', ad: 'Kıyı Örnek Polikliniği', tur: 'poliklinik', adres: 'Kıyı Sk. No: 21, Alanya', saatler: 'Her gün 09.00–21.00', enlem: 36.5513, boylam: 32.0389 },
  { id: 'k09', ad: 'Papatya Eczanesi', tur: 'eczane', adres: 'Papatya Sk. No: 2, Alanya', saatler: 'Hafta içi 08.30–19.00', enlem: 36.5579, boylam: 32.0164 },
  { id: 'k10', ad: 'Limon Eczanesi', tur: 'eczane', adres: 'Limon Cad. No: 14, Alanya', saatler: 'Hafta içi 08.30–19.00', enlem: 36.5693, boylam: 32.0068 },
  { id: 'k11', ad: 'Defne Eczanesi', tur: 'eczane', adres: 'Defne Sk. No: 7, Alanya', saatler: 'Hafta içi 08.30–19.00', enlem: 36.5547, boylam: 32.0512 },
];
