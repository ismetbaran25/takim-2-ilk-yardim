// src/data/ciddiVakalar.ts
// PROTOTİP: Hayati tehlike taşıyan "çok ciddi" vakalar.
// Bu kartlar sorulduğunda (Sor ekranı, kart araması) ekranda hemen "112 ile iletişime geçin" uyarısı çıkar.
// Kart 1–5 Feyza Belinay Bögrek (hemşirelik) tarafından kontrol edildi; kart 6'nın yeni metni bekleniyor. veri.json'a ve AI'a verilmez.
// Algılama yalnızca kullanıcının yazdığı metne bakar; AI çıktısı hiçbir zaman uyarıyı ya da aramayı tetiklemez.
import type { Kart } from './kartlar';

export type CiddiVaka = Kart & {
  /** Kullanıcının sorusunda geçerse acil uyarısını açan ifadeler (küçük harf; Türkçe karaktersiz yazım da yakalanır). */
  anahtarlar: string[];
};

const KAYNAK =
  'T.C. Sağlık Bakanlığı Temel İlk Yardım Uygulamaları Eğitim Kitabı; içerik Feyza Belinay Bögrek (hemşirelik) tarafından kontrol edildi';
// Kart 6 (Zehirlenme): Feyza'nın birleştirilmiş yeni metni (ve MEB kaynağı) bekleniyor; o gelene kadar eski kaynak notu kalır.
const KAYNAK_PROTOTIP =
  'Prototip — T.C. Sağlık Bakanlığı Temel İlk Yardım Uygulamaları Eğitim Kitabı esas alındı; içerik ekibi kontrol edecek';

export const ciddiVakalar: CiddiVaka[] = [
  {
    id: 'c01',
    durum: 'Bilinç kaybı ve nefes almama',
    metin:
      'Ne yapılır:\n1. Hemen 112\'yi ara ya da birine arat; telefonu hoparlöre al ve görevlinin söylediklerini yap.\n2. Kişiyi sert ve düz bir zemine sırt üstü yatır.\n3. Görevli söylerse göğsün ortasına iki elinle, dakikada 100–120 kez, güçlü ve hızlı bası yap.\n4. Yakında otomatik dış defibrilatör (OED) varsa getirt ve cihazın sesli komutlarını uygula.\n\nNe yapılmaz: Kişiyi yalnız bırakma. Ağzından su ya da ilaç verme. Sarsarak uyandırmaya çalışma.\n\nNe zaman 112: Hemen. Kişi tepki vermiyorsa ve normal nefes almıyorsa beklemeden ara.',
    kaynak: KAYNAK,
    anahtarlar: [
      'nefes almıyor', 'nefes almiyor', 'nefesi yok', 'nefes yok', 'kalp durdu', 'kalbi durdu', 'kalp masajı',
      'bilinci yok', 'bilinçsiz', 'tepki vermiyor', 'yanıt vermiyor', 'kendine gelmiyor', 'uyanmıyor',
    ],
  },
  {
    id: 'c02',
    durum: 'Durdurulamayan şiddetli kanama',
    metin:
      'Ne yapılır:\n1. Hemen 112\'yi ara ya da birine arat.\n2. Varsa eldiven giy; yaranın üzerine temiz bir bez koyup avucunla sürekli ve güçlü bastır.\n3. Bez kanla ıslanırsa kaldırma; üstüne yeni bez ekleyip bastırmaya devam et.\n4. Kişiyi yatır, üşümemesi için üzerini ört.\n5. Kol ya da bacakta bastırmaya rağmen duramayan kanamada, eğitimi olan biri varsa turnike uygulayabilir; turnikenin takıldığı saati not et.\n\nNe yapılmaz: Yaraya saplanmış cismi çıkarma. Bastırmayı ara ara bırakıp yarayı kontrol etme. Yaraya toz, kahve gibi şeyler koyma.\n\nNe zaman 112: Hemen. Kan fışkırıyorsa ya da bastırmaya rağmen durmuyorsa.',
    kaynak: KAYNAK,
    anahtarlar: [
      'şiddetli kanama', 'kanama durmuyor', 'kan durmuyor', 'durmayan kanama', 'kan fışkırıyor', 'kan fışkır',
      'çok kan kaybı', 'çok kan kaybediyor', 'kan kaybediyor',
    ],
  },
  {
    id: 'c03',
    durum: 'İnme (felç) belirtileri',
    metin:
      'Ne yapılır:\n1. Hemen 112\'yi ara; belirtilerin başladığı saati ya da kişinin en son normal görüldüğü saati söyle.\n2. Kişiyi rahat bir pozisyonda dinlendir, yanından ayrılma.\n3. Bilinci kapanırsa ve nefes alıyorsa yan yatır.\n\nNe yapılmaz: Yiyecek, içecek ya da ilaç verme. Kişiyi yürütmeye çalışma. "Geçer" diye bekleme.\n\nNe zaman 112: Hemen. Yüzün bir tarafı kayıyorsa, bir kol ya da bacak güçsüzleştiyse, konuşma bozulduysa.',
    kaynak: KAYNAK,
    anahtarlar: [
      'inme', 'felç', 'yüzü kaydı', 'ağzı kaydı', 'yüzü kaymış', 'ağzı kaymış', 'konuşması bozuldu',
      'konuşamıyor', 'kolunu kaldıramıyor', 'bir tarafı tutmuyor', 'tek tarafı uyuştu',
    ],
  },
  {
    id: 'c04',
    durum: 'Göğüs ağrısı (kalp krizi şüphesi)',
    metin:
      'Ne yapılır:\n1. Hemen 112\'yi ara.\n2. Kişiyi yarı oturur şekilde dinlendir, sıkan giysilerini gevşet.\n3. Sakin kalmasını sağla, yanından ayrılma.\n4. Bilinci kapanır ve nefesi durursa 112 görevlisinin söylediklerini uygula.\n\nNe yapılmaz: Kişiyi yürütme ya da merdiven çıkartma. Kendi başına hastaneye gitmesine izin verme. Doktorun vermediği bir ilacı verme.\n\nNe zaman 112: Hemen. Göğüste baskı, sıkışma ya da ağrı; ağrının kola, çeneye, sırta yayılması; soğuk terleme, nefes darlığı varsa.',
    kaynak: KAYNAK,
    anahtarlar: [
      'göğüs ağrısı', 'göğsü ağrıyor', 'göğsümde ağrı', 'göğsünde ağrı', 'göğsüm sıkışıyor', 'göğsü sıkışıyor',
      'kalp krizi', 'kalbi sıkışıyor',
    ],
  },
  {
    id: 'c05',
    durum: 'Ciddi alerjik tepki (anafilaksi)',
    metin:
      'Ne yapılır:\n1. Hemen 112\'yi ara.\n2. Kişinin kendisine reçete edilmiş adrenalin oto-enjektörü varsa kullanmasına yardımcı ol.\n3. Nefes almakta zorlanıyorsa oturt; baygınlık hissi varsa yatırıp bacaklarını kaldır.\n4. Bilinci kapanırsa ve nefesi durursa 112 görevlisinin söylediklerini uygula.\n\nNe yapılmaz: Kişiyi yalnız bırakma. "Geçer" diye bekleme. Ağızdan bir şey verme.\n\nNe zaman 112: Hemen. Dudak, dil ya da boğazda şişme; nefes darlığı, hırıltı; yaygın kaşıntılı döküntüyle birlikte baş dönmesi varsa.',
    kaynak: KAYNAK,
    anahtarlar: [
      'anafilaksi', 'alerjik şok', 'boğazı şişti', 'boğazım şişti', 'dili şişti', 'dudakları şişti',
      'boğazı kapanıyor', 'nefes alamıyor', 'nefes alamıyorum',
    ],
  },
  {
    id: 'c06',
    durum: 'Zehirlenme',
    metin:
      'Ne yapılır:\n1. Hemen 112\'yi ara.\n2. Kişinin ne aldığını, ne kadar aldığını ve ne zaman aldığını öğren; kutusunu ya da şişesini sakla.\n3. Kişi bilinçliyse dinlendir ve yanından ayrılma.\n4. Bilinci kapanır ve nefes alıyorsa yan yatır.\n\nNe yapılmaz: Kusturmaya çalışma. Süt, su, yoğurt gibi şeyler içirme. Kimyasala çıplak elle dokunma.\n\nNe zaman 112: Hemen. İlaç, kimyasal, temizlik ürünü, mantar ya da bilinmeyen bir madde yutulduysa veya solunduysa.',
    kaynak: KAYNAK_PROTOTIP,
    anahtarlar: [
      'zehirlen', 'çamaşır suyu içti', 'kimyasal içti', 'kimyasal yuttu', 'fazla ilaç', 'çok ilaç içti',
      'ilaç yuttu', 'mantar zehir', 'gaz zehir',
    ],
  },
];
