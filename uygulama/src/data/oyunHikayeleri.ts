// src/data/oyunHikayeleri.ts
// "Seçimli hikâye" oyunları (web sitesindeki "Elif'e Nefes Ol" oyununa benzer).
// Sahneleri Claude yazdı; Feyza'nın kontrolü bekleniyor.
// Tıbbi bilgi yalnızca kartlardan gelir: her seçeneğin açıklaması, kartın Türkçe metninden BİREBİR alıntıdır
// (kartCumlesi). Kart metni değişirse alıntı kartta bulunamaz ve o seçenek açıklamasız kalmasın diye
// oyun ekranı alıntıyı kartta arar; bulamazsa kartın kendisini göstermeye yönlendirir.

export type KisiPozu =
  | 'ayakta' | 'gogusTutuyor' | 'bogazTutuyor' | 'egik' | 'hafifEgik'
  | 'oturuyor' | 'kamburOturuyor' | 'yariOturur' | 'bayginOturur'
  | 'yerde' | 'bacaklarYukari' | 'yanYatar' | 'kasilma';
/** "Sen" figürünün duruşu; 'yok' = sahnede değilsin. */
export type YardimciPozu = 'ayakta' | 'yaninda' | 'telefon' | 'dizCokmus' | 'kalpMasaji' | 'enjektor' | 'sirtVurus' | 'heimlich' | 'yok';
export type Esya = 'mont';
export type Zemin = 'sinif' | 'kantin' | 'yemekhane' | 'kutuphane' | 'acik';
export type InsanRengi = { gomlek: string; pantolon: string; ten: string; sac: string };
/** Sahne çiziminde kişinin ve senin duruşun (src/components/SahneCizimi.tsx). */
export type SahneGorunumu = { kisi?: KisiPozu; yardimci?: YardimciPozu; esya?: Esya };

export type HikayeSecenegi = {
  metin: string;
  dogru: boolean;
  /** Açıklamanın alındığı kart. */
  kartId: string;
  /** Kartın Türkçe metninden birebir alıntı. */
  kartCumlesi: string;
  /** Bu kart adımının görseli gösterilsin mi (src/data/gorseller.ts). */
  adim?: number;
  /** Görsel başka bir kartın adımından geliyorsa (ör. görevlinin isteyebileceği kalp masajı). */
  gorsel?: { kartId: string; adim: number };
  /** Sahnedeki kalabalık bu seçimle ne olur. */
  kalabalik?: 'yakin' | 'uzak';
  /** Bu seçimle 112 aranmış olur (sahnede "112 arandı" görünür). */
  aranir?: boolean;
  /** Seçimden sonra çizimde ne değişir (doğru seçimde doğrusu, yanlış seçimde yanlışı canlandırılır). */
  sonra?: SahneGorunumu;
};

export type HikayeSahnesi = {
  /** Sahne başlarken çizim. */
  kisi: KisiPozu;
  yardimci?: YardimciPozu;
  esya?: Esya;
  kim: string;
  metin: string;
  secenekler: HikayeSecenegi[];
};

export type Hikaye = {
  id: string;
  baslik: string;
  ozet: string;
  /** Sahnedeki kişinin kıyafet/ten/saç renkleri ve mekân. */
  renk: InsanRengi;
  zemin: Zemin;
  kisiAdi: string;
  yer: string;
  sahneler: HikayeSahnesi[];
  /** Bitişte gösterilen "Ne zaman 112?" kartı. */
  sonKartId: string;
  sonMetin: string;
};

export const HIKAYELER: Hikaye[] = [
  {
    id: 'hoca',
    baslik: 'Hocana Destek Ol',
    ozet: 'Derste hocan birden göğsünü tutuyor. Sınıfı yönet, doğru kararları ver, ambulans gelene kadar yanında ol.',
    renk: { gomlek: '#7c3aed', pantolon: '#374151', ten: '#f0c8a8', sac: '#9ca3af' },
    zemin: 'sinif',
    kisiAdi: 'Ayşe Hoca',
    yer: 'B blok, 204 numaralı sınıf',
    sonKartId: 'c04',
    sonMetin: 'Ambulans ekibi sınıfa geldi. Hocanın nasıl başladığını ve neler yaptığınızı kısaca anlattın.',
    sahneler: [
      {
        kisi: 'gogusTutuyor', yardimci: 'ayakta',
        kim: 'Anlatıcı',
        metin:
          'Ders sırasında Ayşe Hoca birden konuşmayı kesiyor ve bir eliyle göğsünü tutuyor. Yüzü solgun, alnında soğuk ter var. "Göğsüm sıkışıyor, sol koluma da vuruyor…" diyor. Sınıf bir anda sessizleşti.',
        secenekler: [
          { metin: 'Hemen 112\'yi ara.', dogru: true, kartId: 'c04', kartCumlesi: 'Ne zaman 112: Hemen. Göğüste baskı, sıkışma ya da ağrı; ağrının kola, çeneye, sırta yayılması; soğuk terleme, nefes darlığı varsa.', aranir: true, sonra: { yardimci: 'telefon' } },
          { metin: '"Biraz dinlenin hocam, geçer" deyip yerine otur.', dogru: false, kartId: 'c04', kartCumlesi: 'Ne zaman 112: Hemen. Göğüste baskı, sıkışma ya da ağrı; ağrının kola, çeneye, sırta yayılması; soğuk terleme, nefes darlığı varsa.' },
        ],
      },
      {
        kisi: 'gogusTutuyor', yardimci: 'telefon',
        kim: 'Ayşe Hoca',
        metin: '"Ambulansa gerek yok, ben aşağı inip arabamla hastaneye giderim. Siz derse devam edin."',
        secenekler: [
          { metin: '"Lütfen burada kalın hocam, 112 yolda." Gitmesine izin verme.', dogru: true, kartId: 'c04', kartCumlesi: 'Kendi başına hastaneye gitmesine izin vermeyin.', sonra: { kisi: 'kamburOturuyor', yardimci: 'yaninda' } },
          { metin: 'Koluna girip merdivenlerden arabasına kadar götür.', dogru: false, kartId: 'c04', kartCumlesi: 'Kişiyi yürütmeyin ya da merdiven çıkartmayın.', sonra: { kisi: 'ayakta', yardimci: 'yaninda' } },
        ],
      },
      {
        kisi: 'kamburOturuyor', yardimci: 'yaninda',
        kim: 'Sen',
        metin: 'Hoca sandalyesinde öne doğru kamburlaşmış, nefesi daralıyor. Gömleğinin yakası ve kemeri sıkı görünüyor.',
        secenekler: [
          { metin: 'Yarı oturur şekilde yaslanmasını sağla, yakasını ve kemerini gevşet.', dogru: true, kartId: 'c04', kartCumlesi: 'Kişiyi yarı oturur şekilde dinlendirin, sıkan giysilerini gevşetin.', sonra: { kisi: 'yariOturur' } },
          { metin: '"Biraz hava alın" deyip koridorda yürüt.', dogru: false, kartId: 'c04', kartCumlesi: 'Kişiyi yürütmeyin ya da merdiven çıkartmayın.', sonra: { kisi: 'ayakta', yardimci: 'yaninda' } },
        ],
      },
      {
        kisi: 'yariOturur', yardimci: 'yaninda',
        kim: 'Sınıftan biri',
        metin: '"Çantamda annemin kalp ilacı var! Hocaya verelim mi, belki iyi gelir?"',
        secenekler: [
          { metin: '"Hayır, vermeyelim. 112 görevlisi ne derse onu yapacağız."', dogru: true, kartId: 'c04', kartCumlesi: 'Doktorun vermediği bir ilacı vermeyin.' },
          { metin: '"Olur, ver; zararı olmaz."', dogru: false, kartId: 'c04', kartCumlesi: 'Doktorun vermediği bir ilacı vermeyin.' },
        ],
      },
      {
        kisi: 'yariOturur', yardimci: 'yaninda',
        kim: 'Anlatıcı',
        metin: 'Sınıfın yarısı hocanın etrafına toplandı. Herkes aynı anda konuşuyor, biri telefonla video çekiyor. Hoca daha da huzursuzlanıyor.',
        secenekler: [
          { metin: 'Sakin bir sesle arkadaşlarından geri çekilmelerini iste; sen hocanın yanında kal ve onunla sakin konuş.', dogru: true, kartId: 'c04', kartCumlesi: 'Sakin kalmasını sağlayın, yanından ayrılmayın.', kalabalik: 'uzak' },
          { metin: 'Hocayı sınıfta bırakıp sağlık birimine koşarak haber ver.', dogru: false, kartId: 'c04', kartCumlesi: 'Sakin kalmasını sağlayın, yanından ayrılmayın.', sonra: { yardimci: 'yok' } },
        ],
      },
      {
        kisi: 'bayginOturur', yardimci: 'telefon',
        kim: 'Anlatıcı',
        metin: 'Hoca birden yanıt vermiyor, başı yana düştü. Normal nefes alıp almadığı belli değil. Telefonda 112 görevlisi hâlâ hatta.',
        secenekler: [
          { metin: 'Durumu görevliye hemen söyle ve onun söylediklerini adım adım uygula.', dogru: true, kartId: 'c04', kartCumlesi: 'Bilinci kapanır ve nefesi durursa 112 görevlisinin söylediklerini uygulayın.', gorsel: { kartId: 'c01', adim: 3 }, sonra: { kisi: 'yerde', yardimci: 'kalpMasaji' } },
          { metin: 'Omuzlarından tutup sarsarak uyandırmaya çalış.', dogru: false, kartId: 'c01', kartCumlesi: 'Sarsarak uyandırmaya çalışmayın.', gorsel: { kartId: 'c01', adim: 3 } },
        ],
      },
    ],
  },
  {
    id: 'kantin',
    baslik: 'Kantinde Bir Lokma',
    ozet: 'Arkadaşın Mert yemek yerken bir şey boğazına kaçıyor. Doğru sırayla doğru hareketi yap.',
    renk: { gomlek: '#2563eb', pantolon: '#1e293b', ten: '#e2b48f', sac: '#1f1f1f' },
    zemin: 'kantin',
    kisiAdi: 'Mert',
    yer: 'Kantin',
    sonKartId: 'i07',
    sonMetin: 'Mert seninle birlikte sağlık birimine gitti; hemşire onu kontrol ediyor.',
    sahneler: [
      {
        kisi: 'bogazTutuyor', yardimci: 'ayakta',
        kim: 'Anlatıcı',
        metin: 'Kantinde Mert simit yerken birden öksürmeye başlıyor, eliyle boğazını gösteriyor. Ama güçlü öksürebiliyor ve "Bir şey kaçtı!" diyebiliyor.',
        secenekler: [
          { metin: 'Öksürmeye devam etmesini söyle ve yanında bekle.', dogru: true, kartId: 'i07', kartCumlesi: 'Kişi öksürebiliyor ve konuşabiliyorsa öksürmeye devam etmesini söyleyin, yanında bekleyin.', sonra: { yardimci: 'yaninda' } },
          { metin: 'Hemen sırtına sert sert vur.', dogru: false, kartId: 'i07', kartCumlesi: 'Kişi güçlü öksürebiliyorsa sırtına vurmayın.', sonra: { yardimci: 'sirtVurus' } },
        ],
      },
      {
        kisi: 'bogazTutuyor', yardimci: 'yaninda',
        kim: 'Anlatıcı',
        metin: 'Öksürük birden kesildi. Mert artık konuşamıyor, nefes alamıyor; yüzü kızarıyor, gözleri korkuyla sana bakıyor. Etrafa insanlar toplanıyor.',
        secenekler: [
          { metin: 'Birine 112\'yi aramasını söyle; Mert\'i önüne eğdir ve kürek kemiklerinin arasına avuç topuğunla 5 kez vur.', dogru: true, kartId: 'i07', kartCumlesi: 'Konuşamıyor, nefes alamıyor ya da öksüremiyorsa: önüne eğdirin, kürek kemiklerinin arasına avuç topuğuyla 5 kez vurun.', aranir: true, sonra: { kisi: 'egik', yardimci: 'sirtVurus' } },
          { metin: 'Bir bardak su ver; belki lokma aşağı iner.', dogru: false, kartId: 'i07', kartCumlesi: 'Su veya ekmek yedirmeyin.' },
        ],
      },
      {
        kisi: 'egik', yardimci: 'yaninda',
        kim: 'Anlatıcı',
        metin: 'Beş sırt darbesinden sonra lokma çıkmadı. Mert hâlâ nefes alamıyor.',
        secenekler: [
          { metin: 'Arkasına geç, yumruğunu göbeğinin biraz üstüne koy ve 5 kez içe ve yukarı doğru bastır.', dogru: true, kartId: 'i07', kartCumlesi: 'Cisim çıkmazsa arkasına geçin, yumruğunuzu göbeğin biraz üstüne koyun, 5 kez içe ve yukarı doğru bastırın (Heimlich).', adim: 3, sonra: { kisi: 'hafifEgik', yardimci: 'heimlich' } },
          { metin: 'Ağzına parmağını sokup lokmayı bulmaya çalış.', dogru: false, kartId: 'i07', kartCumlesi: 'Ağzına parmak sokup körlemesine cisim aramayın.', adim: 3 },
        ],
      },
      {
        kisi: 'hafifEgik', yardimci: 'heimlich',
        kim: 'Anlatıcı',
        metin: 'Lokma hâlâ çıkmadı. Kalabalıktan biri "Bırak, kendi kendine çıkar" diyor.',
        secenekler: [
          { metin: 'Lokma çıkana kadar 5 sırt darbesi ve 5 karın baskısını sırayla sürdür; Mert\'in yanından ayrılma.', dogru: true, kartId: 'i07', kartCumlesi: 'Cisim çıkana kadar 5 sırt darbesi – 5 karın baskısını sırayla sürdürün; biri 112’yi arasın.', kalabalik: 'uzak' },
          { metin: 'Biraz bekle, kendi kendine çıkar diye Mert\'i kendi hâline bırak.', dogru: false, kartId: 'i07', kartCumlesi: 'Kişiyi yalnız bırakmayın.', sonra: { yardimci: 'yok' } },
        ],
      },
      {
        kisi: 'ayakta', yardimci: 'yaninda',
        kim: 'Mert',
        metin: 'Lokma çıktı! Mert yeniden nefes alıyor ama sesi kısık, arada öksürüyor. "İyiyim ya, derse yetişeyim" diyor.',
        secenekler: [
          { metin: '"Önce sağlık birimine gidelim; karın baskısı yaptık, kontrol olman gerekiyor."', dogru: true, kartId: 'i07', kartCumlesi: 'Cisim çıksa bile karın baskısı yapıldıysa ya da öksürük, ses kısıklığı sürüyorsa sağlık birimine götürün.' },
          { metin: '"Tamam, lokma çıktı; artık bir şeyin kalmadı, git derse."', dogru: false, kartId: 'i07', kartCumlesi: 'Cisim çıksa bile karın baskısı yapıldıysa ya da öksürük, ses kısıklığı sürüyorsa sağlık birimine götürün.', sonra: { yardimci: 'ayakta' } },
        ],
      },
    ],
  },
  {
    id: 'alerji',
    baslik: 'Yemekhanede Alerji',
    ozet: 'Zeynep tatlısını yedikten sonra dudakları şişiyor, nefesi daralıyor. Dakikalar önemli: doğru sırayla hareket et.',
    renk: { gomlek: '#db2777', pantolon: '#334155', ten: '#f3d0b5', sac: '#6b3e1f' },
    zemin: 'yemekhane',
    kisiAdi: 'Zeynep',
    yer: 'Yemekhane',
    sonKartId: 'c05',
    sonMetin: 'Ambulans ekibi geldi. Oto-enjektörün ne zaman kullanıldığını ve neler yaptığınızı ekibe anlattın.',
    sahneler: [
      {
        kisi: 'oturuyor', yardimci: 'ayakta',
        kim: 'Anlatıcı',
        metin: 'Yemekhanede Zeynep fıstıklı tatlısını yedikten birkaç dakika sonra dudakları şişmeye başlıyor. Sesi kısılıyor, nefes alırken hırıltı duyuluyor; kollarında kaşıntılı kızarıklıklar var.',
        secenekler: [
          { metin: 'Hemen 112\'yi ara.', dogru: true, kartId: 'c05', kartCumlesi: 'Ne zaman 112: Hemen. Dudak, dil ya da boğazda şişme; nefes darlığı, hırıltı; yaygın kaşıntılı döküntüyle birlikte baş dönmesi varsa.', aranir: true, sonra: { yardimci: 'telefon' } },
          { metin: '"Alerjidir, biraz bekleyelim geçer" de.', dogru: false, kartId: 'c05', kartCumlesi: '"Geçer" diye beklemeyin.' },
        ],
      },
      {
        kisi: 'oturuyor', yardimci: 'telefon',
        kim: 'Zeynep',
        metin: 'Zorlukla çantasını gösteriyor: "Çantamda… kalem gibi… iğnem var…" Çantada doktorunun ona yazdığı adrenalin oto-enjektörü duruyor.',
        secenekler: [
          { metin: 'Oto-enjektörü çantadan çıkar ve Zeynep\'in kullanmasına yardım et.', dogru: true, kartId: 'c05', kartCumlesi: 'Kişinin kendisine reçete edilmiş adrenalin oto-enjektörü varsa kullanmasına yardımcı olun.', adim: 2, sonra: { yardimci: 'enjektor' } },
          { metin: '"Dokunmayalım, ambulans gelince onlar bakar" de.', dogru: false, kartId: 'c05', kartCumlesi: 'Kişinin kendisine reçete edilmiş adrenalin oto-enjektörü varsa kullanmasına yardımcı olun.', adim: 2 },
        ],
      },
      {
        kisi: 'oturuyor', yardimci: 'yaninda',
        kim: 'Masadan biri',
        metin: '"Su içsin, boğazı açılır! Ya da bende alerji hapı var, onu verelim."',
        secenekler: [
          { metin: '"Hayır, ağzından hiçbir şey vermeyelim."', dogru: true, kartId: 'c05', kartCumlesi: 'Ağızdan bir şey vermeyin.' },
          { metin: 'Önce su, sonra da hapı ver.', dogru: false, kartId: 'c05', kartCumlesi: 'Ağızdan bir şey vermeyin.' },
        ],
      },
      {
        kisi: 'ayakta', yardimci: 'yaninda',
        kim: 'Anlatıcı',
        metin: 'Zeynep nefes almakta zorlanıyor. "Lavaboya gidip yüzümü yıkayayım" diye kalkmaya çalışıyor.',
        secenekler: [
          { metin: 'Gitmesine izin verme; yanında kal ve oturmasını sağla.', dogru: true, kartId: 'c05', kartCumlesi: 'Nefes almakta zorlanıyorsa oturtun; baygınlık hissi varsa yatırıp bacaklarını kaldırın.', kalabalik: 'uzak', sonra: { kisi: 'oturuyor', yardimci: 'yaninda' } },
          { metin: 'Lavaboya tek başına gitsin, sen masada bekle.', dogru: false, kartId: 'c05', kartCumlesi: 'Kişiyi yalnız bırakmayın.', sonra: { yardimci: 'yok' } },
        ],
      },
      {
        kisi: 'yerde', yardimci: 'telefon',
        kim: 'Anlatıcı',
        metin: 'Zeynep birden yanıt vermiyor, gözleri kapandı. Nefesi durmuş gibi görünüyor. 112 görevlisi hâlâ telefonda.',
        secenekler: [
          { metin: 'Durumu görevliye hemen söyle ve onun söylediklerini adım adım uygula.', dogru: true, kartId: 'c05', kartCumlesi: 'Bilinci kapanırsa ve nefesi durursa 112 görevlisinin söylediklerini uygulayın.', sonra: { yardimci: 'dizCokmus' } },
          { metin: 'Omuzlarından tutup sarsarak uyandırmaya çalış.', dogru: false, kartId: 'c01', kartCumlesi: 'Sarsarak uyandırmaya çalışmayın.' },
        ],
      },
    ],
  },
  {
    id: 'nobet',
    baslik: 'Kütüphanede Nöbet',
    ozet: 'Can ders çalışırken birden yere düşüyor ve kasılmaya başlıyor. Etraf panik içinde; sakin kalan sen ol.',
    renk: { gomlek: '#ea580c', pantolon: '#1e3a8a', ten: '#c58c63', sac: '#111111' },
    zemin: 'kutuphane',
    kisiAdi: 'Can',
    yer: 'Merkez kütüphane, 2. kat',
    sonKartId: 'i09',
    sonMetin: 'Can kendine geldi; ambulans ekibine nöbetin kaç dakika sürdüğünü söyledin.',
    sahneler: [
      {
        kisi: 'kasilma', yardimci: 'ayakta',
        kim: 'Anlatıcı',
        metin: 'Kütüphanede Can birden sandalyesinden yere düşüyor. Kolları ve bacakları kasılıp gevşiyor, gözleri bir noktaya sabitlenmiş. Biri çığlık atıyor.',
        secenekler: [
          { metin: 'Sakin kal ve saate bak; nöbetin ne kadar sürdüğünü takip et.', dogru: true, kartId: 'i09', kartCumlesi: 'Sakin kalın, saate bakın ve nöbetin ne kadar sürdüğünü takip edin.', sonra: { yardimci: 'yaninda' } },
          { metin: 'Kollarını ve bacaklarını sıkıca tutup kasılmaları durdurmaya çalış.', dogru: false, kartId: 'i09', kartCumlesi: 'Kasılmaları tutarak durdurmaya çalışmayın.', sonra: { yardimci: 'dizCokmus' } },
        ],
      },
      {
        kisi: 'kasilma', yardimci: 'yaninda',
        kim: 'Anlatıcı',
        metin: 'Can\'ın başı masanın ayağına ve sandalyelere çarpıp duruyor. Gözlüğü hâlâ yüzünde.',
        secenekler: [
          { metin: 'Sandalyeleri ve sert eşyaları uzaklaştır, başının altına montunu koy.', dogru: true, kartId: 'i09', kartCumlesi: 'Çevredeki sert ve keskin eşyaları uzaklaştırın; başının altına mont gibi yumuşak bir şey koyun.', sonra: { esya: 'mont' } },
          { metin: 'Arkadaşının uzattığı kolonyayı Can\'a koklat.', dogru: false, kartId: 'i09', kartCumlesi: 'Su vermeyin, kolonya ya da soğan koklatmayın.' },
        ],
      },
      {
        kisi: 'kasilma', yardimci: 'yaninda', esya: 'mont',
        kim: 'Kalabalıktan biri',
        metin: '"Dilini yutacak! Çabuk ağzına bir kalem sokalım!"',
        secenekler: [
          { metin: '"Hayır! Ağzına hiçbir şey sokmuyoruz." Onun yerine gözlüğünü çıkar, yakasını gevşet.', dogru: true, kartId: 'i09', kartCumlesi: 'Ağzına hiçbir şey sokmayın, ağzını zorla açmayın.', kalabalik: 'uzak' },
          { metin: 'Kalemi alıp Can\'ın dişlerinin arasına yerleştir.', dogru: false, kartId: 'i09', kartCumlesi: 'Ağzına hiçbir şey sokmayın, ağzını zorla açmayın.' },
        ],
      },
      {
        kisi: 'kasilma', yardimci: 'yaninda', esya: 'mont',
        kim: 'Sen',
        metin: 'Saate bakıyorsun: kasılmalar 6 dakikadır sürüyor ve durmuyor.',
        secenekler: [
          { metin: 'Hemen 112\'yi ara.', dogru: true, kartId: 'i09', kartCumlesi: 'Ne zaman 112 / sağlık birimi: Nöbet 5 dakikadan uzun sürerse, nöbetler arka arkaya gelirse ve kişi arada kendine gelmezse, kişi ilk kez nöbet geçiriyorsa, suda olduysa, yaralandıysa veya nefes almakta zorlanıyorsa.', aranir: true, sonra: { yardimci: 'telefon' } },
          { metin: '"Kendiliğinden geçer" deyip beklemeye devam et.', dogru: false, kartId: 'i09', kartCumlesi: 'Ne zaman 112 / sağlık birimi: Nöbet 5 dakikadan uzun sürerse, nöbetler arka arkaya gelirse ve kişi arada kendine gelmezse, kişi ilk kez nöbet geçiriyorsa, suda olduysa, yaralandıysa veya nefes almakta zorlanıyorsa.' },
        ],
      },
      {
        kisi: 'yerde', yardimci: 'yaninda', esya: 'mont',
        kim: 'Anlatıcı',
        metin: 'Kasılmalar sonunda durdu. Can nefes alıyor ama çok uykulu, henüz tam kendine gelmedi.',
        secenekler: [
          { metin: 'Can\'ı yan yatır ve kendine gelene kadar yanında kal.', dogru: true, kartId: 'i09', kartCumlesi: 'Kasılmalar bitince kişiyi yan yatırın ve kendine gelene kadar yanında kalın.', adim: 4, sonra: { kisi: 'yanYatar', yardimci: 'dizCokmus' } },
          { metin: 'Yüzüne su serp, omuzlarından sarsarak uyandır.', dogru: false, kartId: 'i09', kartCumlesi: 'Sarsarak uyandırmaya çalışmayın.', adim: 4, sonra: { yardimci: 'dizCokmus' } },
        ],
      },
    ],
  },
  {
    id: 'bayilma',
    baslik: 'Şenlikte Bayılma',
    ozet: 'Bahar şenliğinde sıcakta uzun süre ayakta bekleyen Selin birden yere yığılıyor. Kalabalığın ortasında ne yaparsın?',
    renk: { gomlek: '#eab308', pantolon: '#475569', ten: '#f5d5bc', sac: '#b45309' },
    zemin: 'acik',
    kisiAdi: 'Selin',
    yer: 'Bahar şenliği, konser alanı',
    sonKartId: 'i04',
    sonMetin: 'Ambulans ekibi geldi ve Selin\'i kontrol ediyor. Neler olduğunu ekibe kısaca anlattın.',
    sahneler: [
      {
        kisi: 'yerde', yardimci: 'ayakta',
        kim: 'Anlatıcı',
        metin: 'Bahar şenliğinde güneşin altında uzun süre ayakta bekleyen Selin birden yere yığılıyor. Gözleri kapalı, sesine tepki vermiyor.',
        secenekler: [
          { metin: 'Selin\'i sırt üstü yatır ve başını yana çevir.', dogru: true, kartId: 'i04', kartCumlesi: 'Kişiyi sırt üstü yatırın, başını yana çevirin.', sonra: { yardimci: 'dizCokmus' } },
          { metin: 'Yanağına hafif tokatlar atarak uyandırmaya çalış.', dogru: false, kartId: 'i04', kartCumlesi: 'Tokat atmayın, sarsmayın.', sonra: { yardimci: 'dizCokmus' } },
        ],
      },
      {
        kisi: 'yerde', yardimci: 'dizCokmus',
        kim: 'Arkadaşı',
        metin: '"Bende kolonya var, koklatalım hemen ayılır!" Selin\'in bacakları yerde düz duruyor.',
        secenekler: [
          { metin: 'Kolonyayı geri çevir; Selin\'in ayaklarını çantanın üstüne koyup yaklaşık 30 cm yukarı kaldır.', dogru: true, kartId: 'i04', kartCumlesi: 'Ayaklarını yaklaşık 30 cm yukarı kaldırın (çanta veya mont üstüne koyabilirsiniz).', sonra: { kisi: 'bacaklarYukari' } },
          { metin: 'Kolonyayı al ve Selin\'e koklat.', dogru: false, kartId: 'i04', kartCumlesi: 'Kolonya, soğan gibi şeyler koklatmayın.' },
        ],
      },
      {
        kisi: 'bacaklarYukari', yardimci: 'dizCokmus',
        kim: 'Anlatıcı',
        metin: 'Etrafa bir kalabalık toplandı, hava iyice sıcak. Selin\'in kemeri ve gömleğinin yakası sıkı.',
        secenekler: [
          { metin: 'Kemerini ve yakasını gevşet; kalabalıktan geri çekilmesini iste.', dogru: true, kartId: 'i04', kartCumlesi: 'Yaka, kemer gibi sıkan giysileri gevşetin; ortamı havalandırın, kalabalığı dağıtın.', kalabalik: 'uzak' },
          { metin: '"Herkes etrafında dursun, gölge yapsın" de.', dogru: false, kartId: 'i04', kartCumlesi: 'Yaka, kemer gibi sıkan giysileri gevşetin; ortamı havalandırın, kalabalığı dağıtın.' },
        ],
      },
      {
        kisi: 'bacaklarYukari', yardimci: 'dizCokmus',
        kim: 'Anlatıcı',
        metin: 'Selin hâlâ kendine gelmedi. Biri elinde su şişesiyle koşarak geliyor.',
        secenekler: [
          { metin: 'Nefes alıp almadığına bak ve 112\'yi ara.', dogru: true, kartId: 'i04', kartCumlesi: 'Nefes alıp almadığını kontrol edin ve 112’yi arayın.', aranir: true, sonra: { yardimci: 'telefon' } },
          { metin: 'Selin\'in ağzına biraz su dök, kendine gelsin.', dogru: false, kartId: 'i04', kartCumlesi: 'Su veya başka bir şey içirmeye çalışmayın.' },
        ],
      },
      {
        kisi: 'bacaklarYukari', yardimci: 'dizCokmus',
        kim: 'Selin',
        metin: 'Gözlerini açıyor: "Ne oldu? Ben iyiyim, kalkayım, konser başlıyor…"',
        secenekler: [
          { metin: '"Hemen kalkma; biraz daha yat, ambulansı birlikte bekleyelim."', dogru: true, kartId: 'i04', kartCumlesi: 'Kendine gelir gelmez hemen ayağa kaldırmayın.' },
          { metin: 'Kolundan tutup hemen ayağa kaldır.', dogru: false, kartId: 'i04', kartCumlesi: 'Kendine gelir gelmez hemen ayağa kaldırmayın.', sonra: { kisi: 'ayakta', yardimci: 'yaninda' } },
        ],
      },
    ],
  },
];
