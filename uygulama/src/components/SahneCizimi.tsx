// Hikâye oyunundaki sahne çizimi: emoji yerine basit insan figürleri (çubuk-insan, yuvarlak uçlu uzuvlar).
// Yeni paket gerekmez; her uzuv döndürülmüş bir View'dur. Pozlar 100×100'lük bir kutuda eklem noktalarıyla tanımlanır
// (y aşağı doğru artar, zemin y≈96). Kişi sağa bakar. Sahnenin ne gösterdiği altında yazıyla da anlatılır.
import { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import type { Esya, InsanRengi, KisiPozu, YardimciPozu, Zemin } from '@/data/oyunHikayeleri';
import { useCeviri } from '@/lib/ayarlar';

type Nokta = [number, number];
type Iskelet = {
  bas: Nokta;
  boyun: Nokta;
  kalca: Nokta;
  dirsek1: Nokta;
  el1: Nokta;
  dirsek2: Nokta;
  el2: Nokta;
  diz1: Nokta;
  ayak1: Nokta;
  diz2: Nokta;
  ayak2: Nokta;
};

const kaydir = (p: Iskelet, dx: number, dy = 0): Iskelet =>
  Object.fromEntries(Object.entries(p).map(([k, [x, y]]) => [k, [x + dx, y + dy]])) as Iskelet;

// ---------------- Pozlar ----------------
const AYAKTA: Iskelet = {
  bas: [50, 12], boyun: [50, 22], kalca: [50, 54],
  dirsek1: [46, 38], el1: [45, 53], dirsek2: [54, 38], el2: [55, 53],
  diz1: [48, 75], ayak1: [47, 96], diz2: [52, 75], ayak2: [53, 96],
};
const OTURAN_BACAK = { diz1: [62, 62] as Nokta, ayak1: [62, 96] as Nokta, diz2: [60, 63] as Nokta, ayak2: [59, 96] as Nokta };
const YERDE: Iskelet = {
  bas: [13, 86], boyun: [22, 88], kalca: [52, 89],
  dirsek1: [34, 93], el1: [46, 94], dirsek2: [33, 91], el2: [44, 91],
  diz1: [70, 89], ayak1: [88, 90], diz2: [70, 90], ayak2: [88, 91],
};

const KISI: Record<KisiPozu, Iskelet> = {
  ayakta: AYAKTA,
  gogusTutuyor: {
    bas: [53, 14], boyun: [51, 23], kalca: [48, 55],
    dirsek1: [60, 40], el1: [52, 31], dirsek2: [42, 40], el2: [40, 53],
    diz1: [47, 76], ayak1: [45, 96], diz2: [51, 76], ayak2: [54, 96],
  },
  bogazTutuyor: { ...AYAKTA, dirsek1: [60, 31], el1: [52, 24], dirsek2: [41, 31], el2: [49, 24] },
  egik: {
    bas: [74, 31], boyun: [66, 36], kalca: [45, 55],
    dirsek1: [66, 48], el1: [64, 60], dirsek2: [70, 46], el2: [71, 38],
    diz1: [45, 76], ayak1: [43, 96], diz2: [49, 76], ayak2: [50, 96],
  },
  hafifEgik: {
    bas: [63, 18], boyun: [58, 26], kalca: [50, 55],
    dirsek1: [60, 40], el1: [64, 52], dirsek2: [56, 40], el2: [60, 52],
    diz1: [49, 76], ayak1: [48, 96], diz2: [53, 76], ayak2: [54, 96],
  },
  oturuyor: { bas: [43, 20], boyun: [42, 30], kalca: [42, 62], dirsek1: [48, 46], el1: [58, 56], dirsek2: [46, 46], el2: [56, 54], ...OTURAN_BACAK },
  kamburOturuyor: { bas: [61, 31], boyun: [54, 36], kalca: [42, 62], dirsek1: [56, 50], el1: [60, 61], dirsek2: [52, 46], el2: [55, 38], ...OTURAN_BACAK },
  yariOturur: { bas: [34, 22], boyun: [36, 32], kalca: [44, 62], dirsek1: [42, 50], el1: [52, 57], dirsek2: [40, 48], el2: [50, 55], ...OTURAN_BACAK, diz1: [64, 62] },
  bayginOturur: { bas: [29, 31], boyun: [36, 34], kalca: [44, 62], dirsek1: [40, 54], el1: [40, 74], dirsek2: [43, 54], el2: [44, 74], ...OTURAN_BACAK, diz1: [64, 62] },
  yerde: YERDE,
  bacaklarYukari: { ...YERDE, diz1: [68, 83], ayak1: [84, 74], diz2: [68, 84], ayak2: [84, 75] },
  yanYatar: {
    bas: [13, 84], boyun: [22, 86], kalca: [52, 86],
    dirsek1: [28, 78], el1: [17, 89], dirsek2: [32, 92], el2: [42, 94],
    diz1: [64, 78], ayak1: [70, 94], diz2: [70, 89], ayak2: [88, 91],
  },
  kasilma: { ...YERDE, dirsek1: [34, 82], el1: [40, 90], dirsek2: [30, 80], el2: [37, 86], diz1: [68, 84], ayak1: [86, 90], diz2: [70, 85], ayak2: [88, 91] },
};

type Cizilen = Exclude<YardimciPozu, 'yok'>;
const YARDIMCI: Record<Cizilen, Iskelet> = {
  ayakta: kaydir(AYAKTA, -40),
  yaninda: kaydir(AYAKTA, -33),
  telefon: { ...kaydir(AYAKTA, -40), dirsek1: [17, 32], el1: [13, 15] },
  // Yanında diz çökmüş, eli omzunda (yalnızca yanında olduğunu gösterir).
  dizCokmus: {
    bas: [36, 42], boyun: [34, 52], kalca: [32, 74],
    dirsek1: [30, 70], el1: [24, 89], dirsek2: [34, 70], el2: [28, 89],
    diz1: [42, 86], ayak1: [20, 87], diz2: [40, 87], ayak2: [18, 88],
  },
  // Görevli söylediği için göğsün ortasına bası: kollar düz, eller göğüste.
  kalpMasaji: {
    bas: [40, 46], boyun: [38, 56], kalca: [33, 76],
    dirsek1: [38, 72], el1: [38, 89], dirsek2: [40, 72], el2: [40, 89],
    diz1: [44, 87], ayak1: [22, 88], diz2: [42, 88], ayak2: [20, 89],
  },
  enjektor: {
    bas: [24, 38], boyun: [24, 48], kalca: [20, 72],
    dirsek1: [36, 58], el1: [50, 62], dirsek2: [32, 60], el2: [46, 64],
    diz1: [32, 92], ayak1: [10, 95], diz2: [30, 92], ayak2: [8, 96],
  },
  sirtVurus: {
    bas: [26, 13], boyun: [27, 23], kalca: [28, 54],
    dirsek1: [40, 24], el1: [54, 34], dirsek2: [34, 40], el2: [44, 46],
    diz1: [26, 75], ayak1: [25, 96], diz2: [30, 75], ayak2: [31, 96],
  },
  heimlich: {
    bas: [37, 13], boyun: [38, 23], kalca: [38, 54],
    dirsek1: [47, 38], el1: [56, 46], dirsek2: [45, 40], el2: [55, 47],
    diz1: [36, 75], ayak1: [35, 96], diz2: [40, 75], ayak2: [41, 96],
  },
};

// ---------------- Çizim parçaları ----------------
function Cizgi({ a, b, k, renk, o, saydam }: { a: Nokta; b: Nokta; k: number; renk: string; o: number; saydam?: boolean }) {
  const [ax, ay, bx, by] = [a[0] * o, a[1] * o, b[0] * o, b[1] * o];
  const kalinlik = k * o;
  const uzunluk = Math.hypot(bx - ax, by - ay) + kalinlik;
  return (
    <View
      style={{
        position: 'absolute',
        left: (ax + bx) / 2 - uzunluk / 2,
        top: (ay + by) / 2 - kalinlik / 2,
        width: uzunluk,
        height: kalinlik,
        borderRadius: kalinlik / 2,
        backgroundColor: renk,
        opacity: saydam ? 0.72 : 1,
        transform: [{ rotate: `${Math.atan2(by - ay, bx - ax)}rad` }],
      }}
    />
  );
}

function Insan({ p, renk, o, sol, ust }: { p: Iskelet; renk: InsanRengi; o: number; sol: number; ust: number }) {
  const r = 7.5 * o;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: sol, top: ust, width: 100 * o, height: 100 * o }}>
      {/* Arkadaki kol ve bacak biraz soluk: derinlik hissi */}
      <Cizgi a={p.boyun} b={p.dirsek2} k={4.5} renk={renk.gomlek} o={o} saydam />
      <Cizgi a={p.dirsek2} b={p.el2} k={4} renk={renk.ten} o={o} saydam />
      <Cizgi a={p.kalca} b={p.diz2} k={6} renk={renk.pantolon} o={o} saydam />
      <Cizgi a={p.diz2} b={p.ayak2} k={5.5} renk={renk.pantolon} o={o} saydam />
      <Cizgi a={p.boyun} b={p.kalca} k={11} renk={renk.gomlek} o={o} />
      <Cizgi a={p.kalca} b={p.diz1} k={6} renk={renk.pantolon} o={o} />
      <Cizgi a={p.diz1} b={p.ayak1} k={5.5} renk={renk.pantolon} o={o} />
      <Cizgi a={p.boyun} b={p.dirsek1} k={4.5} renk={renk.gomlek} o={o} />
      <Cizgi a={p.dirsek1} b={p.el1} k={4} renk={renk.ten} o={o} />
      <View style={{ position: 'absolute', left: p.bas[0] * o - r, top: p.bas[1] * o - r, width: r * 2, height: r * 2, borderRadius: r, backgroundColor: renk.ten, overflow: 'hidden' }}>
        <View style={{ height: r * 0.85, backgroundColor: renk.sac }} />
      </View>
    </View>
  );
}

/** Küçük, tek başına bir figür (hikâye listesindeki simge için). */
export function MiniInsan({ renk, boy = 44 }: { renk: InsanRengi; boy?: number }) {
  const o = boy / 100;
  return (
    <View style={{ width: boy * 0.6, height: boy, overflow: 'visible' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Insan p={AYAKTA} renk={renk} o={o} sol={-boy * 0.2} ust={0} />
    </View>
  );
}

function Kutu({ x, y, g, y2, renk, r = 2 }: { x: number; y: number; g: number; y2: number; renk: string; r?: number }) {
  return <View style={{ position: 'absolute', left: x, top: y, width: g, height: y2, backgroundColor: renk, borderRadius: r }} />;
}

// ---------------- Mekânlar ----------------
const GENISLIK = 320;
const YUKSEKLIK = 190;
const ZEMIN_Y = 150;

function Arkaplan({ zemin }: { zemin: Zemin }) {
  const duvar = { sinif: '#e6edf2', kantin: '#f4ece2', yemekhane: '#f1efe6', kutuphane: '#efe7da', acik: '#bfe3f7' }[zemin];
  const yer = { sinif: '#c8b08a', kantin: '#d5d1ca', yemekhane: '#cfd8d3', kutuphane: '#b59f82', acik: '#86c46f' }[zemin];
  return (
    <>
      <Kutu x={0} y={0} g={GENISLIK} y2={YUKSEKLIK} renk={duvar} r={0} />
      {zemin === 'sinif' && (
        <>
          <Kutu x={18} y={16} g={150} y2={56} renk="#2f5d46" />
          <Kutu x={18} y={72} g={150} y2={4} renk="#9c7a54" />
          <Kutu x={30} y={30} g={60} y2={2} renk="#dfe9e2" />
          <Kutu x={30} y={40} g={90} y2={2} renk="#dfe9e2" />
          <Kutu x={30} y={50} g={44} y2={2} renk="#dfe9e2" />
        </>
      )}
      {(zemin === 'kantin' || zemin === 'yemekhane') && (
        <>
          <Kutu x={10} y={20} g={110} y2={40} renk={zemin === 'kantin' ? '#f6c56b' : '#a8d5c2'} />
          <Kutu x={16} y={28} g={50} y2={3} renk="#ffffff" />
          <Kutu x={16} y={38} g={80} y2={3} renk="#ffffff" />
          <Kutu x={0} y={108} g={86} y2={8} renk="#8f6a4e" />
          <Kutu x={10} y={116} g={5} y2={34} renk="#8f6a4e" />
          <Kutu x={70} y={116} g={5} y2={34} renk="#8f6a4e" />
          <Kutu x={22} y={100} g={14} y2={8} renk="#ffffff" />
          <Kutu x={48} y={102} g={10} y2={6} renk="#e07a5f" />
        </>
      )}
      {zemin === 'kutuphane' && (
        <>
          <Kutu x={8} y={10} g={96} y2={140} renk="#7b5236" />
          {[0, 1, 2, 3].map((raf) => (
            <View key={raf}>
              <Kutu x={12} y={44 + raf * 34} g={88} y2={4} renk="#5d3d27" />
              {['#c0392b', '#2e86c1', '#f1c40f', '#27ae60', '#8e44ad', '#e67e22', '#16a085'].map((r, i) => (
                <Kutu key={i} x={14 + i * 12} y={20 + raf * 34} g={9} y2={24} renk={r} r={1} />
              ))}
            </View>
          ))}
        </>
      )}
      {zemin === 'acik' && (
        <>
          <View style={{ position: 'absolute', left: 262, top: 14, width: 34, height: 34, borderRadius: 17, backgroundColor: '#ffd54f' }} />
          <Kutu x={14} y={70} g={120} y2={60} renk="#5b6b8c" />
          <Kutu x={10} y={64} g={128} y2={8} renk="#3e4a63" />
          {['#e74c3c', '#f1c40f', '#3498db', '#2ecc71', '#9b59b6', '#e67e22'].map((r, i) => (
            <View key={i} style={{ position: 'absolute', left: 150 + i * 18, top: 18, width: 0, height: 0, borderLeftWidth: 7, borderRightWidth: 7, borderTopWidth: 12, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: r }} />
          ))}
          <Kutu x={146} y={17} g={112} y2={2} renk="#7f8c8d" />
        </>
      )}
      <Kutu x={0} y={ZEMIN_Y} g={GENISLIK} y2={YUKSEKLIK - ZEMIN_Y} renk={yer} r={0} />
    </>
  );
}

function Ambulans() {
  return (
    <View style={{ position: 'absolute', left: 240, top: 118 }}>
      <Kutu x={0} y={0} g={58} y2={30} renk="#ffffff" r={4} />
      <Kutu x={58} y={10} g={18} y2={20} renk="#ffffff" r={4} />
      <Kutu x={61} y={13} g={10} y2={8} renk="#9ad0f5" />
      <Kutu x={0} y={18} g={76} y2={4} renk="#e53935" r={0} />
      <Kutu x={23} y={4} g={4} y2={12} renk="#e53935" r={0} />
      <Kutu x={19} y={8} g={12} y2={4} renk="#e53935" r={0} />
      <View style={{ position: 'absolute', left: 8, top: 26, width: 12, height: 12, borderRadius: 6, backgroundColor: '#263238' }} />
      <View style={{ position: 'absolute', left: 54, top: 26, width: 12, height: 12, borderRadius: 6, backgroundColor: '#263238' }} />
      <Kutu x={30} y={-6} g={10} y2={6} renk="#1e88e5" />
    </View>
  );
}

const SEN: InsanRengi = { gomlek: '#16a34a', pantolon: '#1f2937', ten: '#f2c7a5', sac: '#3b2a20' };
const KALABALIK_RENK: InsanRengi[] = [
  { gomlek: '#64748b', pantolon: '#334155', ten: '#e8b996', sac: '#2b2b2b' },
  { gomlek: '#a78bfa', pantolon: '#3f3f46', ten: '#f3d2b8', sac: '#7a4b2a' },
  { gomlek: '#f59e0b', pantolon: '#1e3a8a', ten: '#c99872', sac: '#111111' },
  { gomlek: '#38bdf8', pantolon: '#374151', ten: '#f1c6a4', sac: '#d4a017' },
  { gomlek: '#f472b6', pantolon: '#27272a', ten: '#deb38f', sac: '#4a2c1a' },
  { gomlek: '#94a3b8', pantolon: '#1f2937', ten: '#efc9ab', sac: '#5b3a1e' },
];
// Kalabalık: yakında kişinin hemen arkasında, uzakta sahnenin kenarlarında.
const YAKIN_X = [62, 86, 238, 262, 40, 286];
const UZAK_X = [-4, 16, 290, 310, -24, 330];

export type Gorunum = { kisi: KisiPozu; yardimci?: YardimciPozu; esya?: Esya };

/** Sahnenin yazıyla anlatımı (ekranda ve ekran okuyucuda). */
export function sahneyiAnlat(g: Gorunum, ad: string, kalabalik: 'yakin' | 'uzak', arandi: boolean, bitti: boolean, c: (m: string, d?: Record<string, string | number>) => string) {
  const kisi: Record<KisiPozu, string> = {
    ayakta: '{ad} ayakta duruyor.',
    gogusTutuyor: '{ad} ayakta, eliyle göğsünü tutuyor.',
    bogazTutuyor: '{ad} elleriyle boğazını tutuyor.',
    egik: '{ad} öne eğilmiş.',
    hafifEgik: '{ad} hafif öne eğilmiş duruyor.',
    oturuyor: '{ad} sandalyede oturuyor.',
    kamburOturuyor: '{ad} sandalyede öne doğru kamburlaşmış, eli göğsünde.',
    yariOturur: '{ad} sandalyede arkasına yaslanmış, yarı oturur şekilde dinleniyor.',
    bayginOturur: '{ad} sandalyede, başı yana düşmüş; yanıt vermiyor.',
    yerde: '{ad} yerde sırt üstü yatıyor.',
    bacaklarYukari: '{ad} sırt üstü yatıyor; ayakları çantanın üstünde, yukarıda.',
    yanYatar: '{ad} yan yatırılmış.',
    kasilma: '{ad} yerde; kolları ve bacakları kasılıyor.',
  };
  const yardimci: Record<YardimciPozu, string> = {
    yok: 'Sen yanında değilsin.',
    kalpMasaji: 'Sen 112 görevlisinin söylediği gibi göğsünün ortasına bası yapıyorsun.',
    ayakta: 'Sen biraz ötede duruyorsun.',
    yaninda: 'Sen hemen yanındasın.',
    telefon: 'Sen telefonda 112 ile konuşuyorsun.',
    dizCokmus: 'Sen yanında diz çökmüşsün.',
    enjektor: 'Sen oto-enjektörü kullanmasına yardım ediyorsun.',
    sirtVurus: 'Sen arkasından, kürek kemiklerinin arasına vuruyorsun.',
    heimlich: 'Sen arkasında durup karın baskısı yapıyorsun.',
  };
  const parcalar = [c(kisi[g.kisi], { ad })];
  if (g.yardimci) parcalar.push(c(yardimci[g.yardimci]));
  if (g.esya === 'mont') parcalar.push(c('Başının altında bir mont var.'));
  parcalar.push(kalabalik === 'yakin' ? c('Etrafına kalabalık toplanmış.') : c('Kalabalık geri çekildi.'));
  if (bitti) parcalar.push(c('Ambulans geldi.'));
  else if (arandi) parcalar.push(c('112 arandı, ambulans yolda.'));
  return parcalar.join(' ');
}

export default function SahneCizimi({
  zemin,
  renk,
  gorunum,
  kalabalik,
  arandi,
  bitti,
  yer,
}: {
  zemin: Zemin;
  renk: InsanRengi;
  gorunum: Gorunum;
  kalabalik: 'yakin' | 'uzak';
  arandi: boolean;
  bitti: boolean;
  yer: string;
}) {
  const c = useCeviri();
  const [genislik, setGenislik] = useState(GENISLIK);
  const olcek = Math.min(1.8, genislik / GENISLIK);
  const [uzaklik] = useState(() => new Animated.Value(kalabalik === 'yakin' ? 0 : 1));
  const [titreme] = useState(() => new Animated.Value(0));
  const kasiliyor = gorunum.kisi === 'kasilma';

  useEffect(() => {
    Animated.timing(uzaklik, { toValue: kalabalik === 'yakin' ? 0 : 1, duration: 900, useNativeDriver: false }).start();
  }, [kalabalik, uzaklik]);

  // Nöbet sırasında kişi hafifçe titrer.
  useEffect(() => {
    if (!kasiliyor) {
      titreme.setValue(0);
      return;
    }
    const dongu = Animated.loop(
      Animated.sequence([
        Animated.timing(titreme, { toValue: 1, duration: 70, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(titreme, { toValue: -1, duration: 70, useNativeDriver: Platform.OS !== 'web' }),
      ]),
    );
    dongu.start();
    return () => dongu.stop();
  }, [kasiliyor, titreme]);

  const KISI_O = 1.2;
  const KISI_SOL = 118;
  const KISI_UST = ZEMIN_Y + 28 - 96 * KISI_O;
  const kisiIskelet = KISI[gorunum.kisi];
  const oturuyor = ['oturuyor', 'kamburOturuyor', 'yariOturur', 'bayginOturur'].includes(gorunum.kisi);
  const o = KISI_O;
  // Kişi yerde yatarken ayaktaki "sen" biraz sola çekilir (üst üste binmesin); diz çöken "sen" ise bir tık arkada
  // durur ve kişiden önce çizilir (dizleri kişinin arkasında kalsın).
  const yatiyor = ['yerde', 'bacaklarYukari', 'yanYatar', 'kasilma'].includes(gorunum.kisi);
  const yardimci = gorunum.yardimci && gorunum.yardimci !== 'yok' ? gorunum.yardimci : undefined;
  const ayaktaYardimci = yardimci === 'ayakta' || yardimci === 'yaninda' || yardimci === 'telefon';
  const dizCoken = yardimci === 'dizCokmus' || yardimci === 'kalpMasaji';
  const yDx = yatiyor && ayaktaYardimci ? -24 : 0;
  const yDy = dizCoken ? -5 : 0;
  const senCizimi = yardimci ? <Insan p={YARDIMCI[yardimci]} renk={SEN} o={o} sol={KISI_SOL + yDx * o} ust={KISI_UST + yDy * o} /> : null;
  const px = (x: number) => KISI_SOL + x * o;
  const py = (y: number) => KISI_UST + y * o;

  return (
    <View onLayout={(e: LayoutChangeEvent) => setGenislik(e.nativeEvent.layout.width)} style={[styles.dis, { height: YUKSEKLIK * olcek }]}>
      <View style={[styles.ic, { left: Math.max(0, (genislik - GENISLIK * olcek) / 2), transform: [{ scale: olcek }] }]}>
        <Arkaplan zemin={zemin} />

        {/* Kalabalık (arkada, biraz küçük) */}
        {KALABALIK_RENK.map((r, i) => (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              top: ZEMIN_Y + 8 - 96 * 0.72,
              left: uzaklik.interpolate({ inputRange: [0, 1], outputRange: [YAKIN_X[i] - 36, UZAK_X[i] - 36] }),
            }}>
            <Insan p={AYAKTA} renk={r} o={0.72} sol={0} ust={0} />
          </Animated.View>
        ))}

        {/* Eşyalar: sandalye, çanta, mont */}
        {oturuyor && (
          <>
            <Kutu x={px(33)} y={py(30)} g={4 * o} y2={36 * o} renk="#6d4c41" />
            <Kutu x={px(33)} y={py(63)} g={27 * o} y2={4 * o} renk="#6d4c41" />
            <Kutu x={px(35)} y={py(66)} g={3 * o} y2={30 * o} renk="#5d4037" />
            <Kutu x={px(56)} y={py(66)} g={3 * o} y2={30 * o} renk="#5d4037" />
          </>
        )}
        {gorunum.kisi === 'bacaklarYukari' && <Kutu x={px(76)} y={py(77)} g={18 * o} y2={19 * o} renk="#c0392b" r={4} />}
        {gorunum.esya === 'mont' && <Kutu x={px(2)} y={py(88)} g={22 * o} y2={8 * o} renk="#34495e" r={5} />}

        {dizCoken && senCizimi}

        {/* Kişi */}
        <Animated.View style={{ position: 'absolute', left: 0, top: 0, transform: [{ translateX: titreme.interpolate({ inputRange: [-1, 1], outputRange: [-1.6, 1.6] }) }] }}>
          <Insan p={kisiIskelet} renk={renk} o={o} sol={KISI_SOL} ust={KISI_UST} />
        </Animated.View>

        {/* Sen */}
        {!dizCoken && senCizimi}
        {yardimci === 'telefon' && <Kutu x={px(11 + yDx)} y={py(8)} g={5 * o} y2={10 * o} renk="#111827" r={2} />}
        {gorunum.yardimci === 'enjektor' && (
          <>
            <Kutu x={px(46)} y={py(58)} g={12 * o} y2={4 * o} renk="#f5f5f5" r={2} />
            <Kutu x={px(57)} y={py(58)} g={3 * o} y2={4 * o} renk="#f57c00" r={1} />
          </>
        )}

        {bitti && <Ambulans />}

        <View style={styles.yerEtiketi}>
          <ThemedText style={styles.yerMetni} sabitBoyut>
            {c(yer)}
          </ThemedText>
        </View>
        {arandi && !bitti && (
          <View style={styles.rozet}>
            <ThemedText style={styles.rozetMetni} sabitBoyut>
              {c('112 arandı')}
            </ThemedText>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dis: { width: '100%', borderRadius: 18, overflow: 'hidden' },
  ic: { position: 'absolute', left: 0, top: 0, width: GENISLIK, height: YUKSEKLIK, transformOrigin: 'top left', overflow: 'hidden' },
  yerEtiketi: { position: 'absolute', left: 8, top: 6, backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  yerMetni: { fontSize: 11, lineHeight: 15, fontWeight: '700', color: '#ffffff' },
  rozet: { position: 'absolute', right: 8, top: 8, backgroundColor: '#dc2626', borderRadius: 99, paddingHorizontal: 9, paddingVertical: 3 },
  rozetMetni: { fontSize: 11, lineHeight: 15, fontWeight: '800', color: '#ffffff' },
});
