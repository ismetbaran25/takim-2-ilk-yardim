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
      'Ne yapılır:\n1. Hemen 112\'yi arayın ya da birine aratın; telefonu hoparlöre alın ve görevlinin söylediklerini yapın.\n2. Kişiyi sert ve düz bir zemine sırt üstü yatırın.\n3. Görevli söylerse göğsün ortasına iki elinizle, dakikada 100–120 kez, güçlü ve hızlı bası yapın.\n4. Yakında otomatik dış defibrilatör (OED) varsa getirtin ve cihazın sesli komutlarını uygulayın.\n\nNe yapılmaz: Kişiyi yalnız bırakmayın. Ağzından su ya da ilaç vermeyin. Sarsarak uyandırmaya çalışmayın.\n\nNe zaman 112: Hemen. Kişi tepki vermiyorsa ve normal nefes almıyorsa beklemeden arayın.',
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
      'Ne yapılır:\n1. Hemen 112\'yi arayın ya da birine aratın.\n2. Varsa eldiven giyin; yaranın üzerine temiz bir bez koyup avucunuzla sürekli ve güçlü bastırın.\n3. Bez kanla ıslanırsa kaldırmayın; üstüne yeni bez ekleyip bastırmaya devam edin.\n4. Kişiyi yatırın, üşümemesi için üzerini örtün.\n5. Kol ya da bacakta bastırmaya rağmen durmayan kanamada, eğitimi olan biri varsa turnike uygulayabilir; turnikenin takıldığı saati not edin.\n\nNe yapılmaz: Yaraya saplanmış cismi çıkarmayın. Bastırmayı ara ara bırakıp yarayı kontrol etmeyin. Yaraya toz, kahve gibi şeyler koymayın.\n\nNe zaman 112: Hemen. Kan fışkırıyorsa ya da bastırmaya rağmen durmuyorsa.',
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
      'Ne yapılır:\n1. Hemen 112\'yi arayın; belirtilerin başladığı saati ya da kişinin en son normal görüldüğü saati söyleyin.\n2. Kişiyi rahat bir pozisyonda dinlendirin, yanından ayrılmayın.\n3. Bilinci kapanırsa ve nefes alıyorsa yan yatırın.\n\nNe yapılmaz: Yiyecek, içecek ya da ilaç vermeyin. Kişiyi yürütmeye çalışmayın. "Geçer" diye beklemeyin.\n\nNe zaman 112: Hemen. Yüzün bir tarafı kayıyorsa, bir kol ya da bacak güçsüzleştiyse, konuşma bozulduysa.',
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
      'Ne yapılır:\n1. Hemen 112\'yi arayın.\n2. Kişiyi yarı oturur şekilde dinlendirin, sıkan giysilerini gevşetin.\n3. Sakin kalmasını sağlayın, yanından ayrılmayın.\n4. Bilinci kapanır ve nefesi durursa 112 görevlisinin söylediklerini uygulayın.\n\nNe yapılmaz: Kişiyi yürütmeyin ya da merdiven çıkartmayın. Kendi başına hastaneye gitmesine izin vermeyin. Doktorun vermediği bir ilacı vermeyin.\n\nNe zaman 112: Hemen. Göğüste baskı, sıkışma ya da ağrı; ağrının kola, çeneye, sırta yayılması; soğuk terleme, nefes darlığı varsa.',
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
      'Ne yapılır:\n1. Hemen 112\'yi arayın.\n2. Kişinin kendisine reçete edilmiş adrenalin oto-enjektörü varsa kullanmasına yardımcı olun.\n3. Nefes almakta zorlanıyorsa oturtun; baygınlık hissi varsa yatırıp bacaklarını kaldırın.\n4. Bilinci kapanırsa ve nefesi durursa 112 görevlisinin söylediklerini uygulayın.\n\nNe yapılmaz: Kişiyi yalnız bırakmayın. "Geçer" diye beklemeyin. Ağızdan bir şey vermeyin.\n\nNe zaman 112: Hemen. Dudak, dil ya da boğazda şişme; nefes darlığı, hırıltı; yaygın kaşıntılı döküntüyle birlikte baş dönmesi varsa.',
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
      'Ne yapılır:\n1. Hemen 112\'yi arayın.\n2. Kişinin ne aldığını, ne kadar aldığını ve ne zaman aldığını öğrenin; kutusunu ya da şişesini saklayın.\n3. Kişi bilinçliyse dinlendirin ve yanından ayrılmayın.\n4. Bilinci kapanır ve nefes alıyorsa yan yatırın.\n\nNe yapılmaz: Kusturmaya çalışmayın. Süt, su, yoğurt gibi şeyler içirmeyin. Kimyasala çıplak elle dokunmayın.\n\nNe zaman 112: Hemen. İlaç, kimyasal, temizlik ürünü, mantar ya da bilinmeyen bir madde yutulduysa veya solunduysa.',
    kaynak: KAYNAK_PROTOTIP,
    anahtarlar: [
      'zehirlen', 'çamaşır suyu içti', 'kimyasal içti', 'kimyasal yuttu', 'fazla ilaç', 'çok ilaç içti',
      'ilaç yuttu', 'mantar zehir', 'gaz zehir',
    ],
  },
];
