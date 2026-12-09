// src/data/cantaListesi.ts
// PROTOTİP: İlk yardım çantası kontrol listesi. Fotoğraf analizinde AI yalnızca bu listedeki kimliklerden
// hangilerinin göründüğünü söyler; ekrandaki açıklama ve öneriler her zaman bu dosyadan gelir.
// İlaç listede yoktur (uygulama ilaç önermez). İçerik ekibi (Feyza) kontrol edecek.

export type Malzeme = {
  id: string;
  ad: string;
  /** Neden gerekli: eksikse öneri olarak gösterilir. */
  neden: string;
  /** temel: her çantada olmalı; onerilen: olması iyi olur. */
  onem: 'temel' | 'onerilen';
};

export const cantaListesi: Malzeme[] = [
  { id: 'gazli-bez', ad: 'Steril gazlı bez', neden: 'Kanayan yarayı kapatmak ve üzerine bastırmak için.', onem: 'temel' },
  { id: 'sargi-bezi', ad: 'Sargı bezi (rulo bandaj)', neden: 'Gazlı bezi yaranın üzerinde tutmak için.', onem: 'temel' },
  { id: 'yara-bandi', ad: 'Yara bandı', neden: 'Küçük kesik ve sıyrıkları kapatmak için.', onem: 'temel' },
  { id: 'flaster', ad: 'Flaster (tıbbi bant)', neden: 'Sargıyı ve gazlı bezi sabitlemek için.', onem: 'temel' },
  { id: 'eldiven', ad: 'Tek kullanımlık eldiven', neden: 'Kan ve vücut sıvılarından korunmak için.', onem: 'temel' },
  { id: 'makas', ad: 'Küt uçlu makas', neden: 'Sargı, bant ya da giysiyi güvenle kesmek için.', onem: 'temel' },
  { id: 'ucgen-sargi', ad: 'Üçgen sargı (askı bezi)', neden: 'Kolu askıya almak ve sabitlemek için.', onem: 'temel' },
  { id: 'elastik-bandaj', ad: 'Elastik bandaj', neden: 'Burkulmada eklemi desteklemek için.', onem: 'temel' },
  { id: 'antiseptik', ad: 'Antiseptik solüsyon ya da mendil', neden: 'Yara çevresini temizlemek için.', onem: 'temel' },
  { id: 'cimbiz', ad: 'Cımbız', neden: 'Kıymık ya da arı iğnesini çıkarmak için.', onem: 'onerilen' },
  { id: 'soguk-kompres', ad: 'Anlık soğuk kompres', neden: 'Burkulma ve darbede buz yerine kullanmak için.', onem: 'onerilen' },
  { id: 'termal-battaniye', ad: 'Termal (folyo) battaniye', neden: 'Kişinin üşümesini önlemek için.', onem: 'onerilen' },
  { id: 'cep-maskesi', ad: 'Suni solunum cep maskesi', neden: 'Kalp masajı ve suni solunumda korunmak için.', onem: 'onerilen' },
  { id: 'cengelli-igne', ad: 'Çengelli iğne', neden: 'Sargı ve askıyı sabitlemek için.', onem: 'onerilen' },
];
