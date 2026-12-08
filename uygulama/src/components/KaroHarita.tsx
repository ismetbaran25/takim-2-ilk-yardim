// src/components/KaroHarita.tsx
// Paketsiz harita: OpenStreetMap karolarını (256 px'lik görseller) yan yana dizer, işaretleri üstüne yerleştirir.
// Web'de ve telefonda aynı çalışır. Parmakla / fareyle sürüklenir, +/− ile yakınlaşır.
// OSM kullanım koşulu: "© OpenStreetMap katkıda bulunanlar" yazısı haritada görünmelidir.
import { useState } from 'react';
import { Image, PanResponder, Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

export type Isaret = { id: string; enlem: number; boylam: number; ikon: string; renk: string; etiket: string };

type Props = {
  merkez: { enlem: number; boylam: number };
  isaretler: Isaret[];
  seciliId: string | null;
  sec: (id: string) => void;
  yukseklik?: number;
  /** Bu değer değişince harita seçili işarete kayar. */
  odak?: { enlem: number; boylam: number; anahtar: number } | null;
};

const KARO = 256;
const EN_AZ = 12;
const EN_COK = 17;

// Web Mercator: enlem/boylam → dünya pikseli (yakınlık z'de).
function piksel(enlem: number, boylam: number, z: number) {
  const olcek = KARO * 2 ** z;
  const sin = Math.sin((enlem * Math.PI) / 180);
  return {
    x: ((boylam + 180) / 360) * olcek,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * olcek,
  };
}

export default function KaroHarita({ merkez, isaretler, seciliId, sec, yukseklik = 360, odak }: Props) {
  const t = useTheme();
  const [genislik, setGenislik] = useState(0);
  const [z, setZ] = useState(14);
  // Haritanın merkezi dünya pikseli olarak tutulur; sürükleme bunu kaydırır.
  const [orta, setOrta] = useState(() => piksel(merkez.enlem, merkez.boylam, 14));
  const [kayma, setKayma] = useState({ x: 0, y: 0 });
  const [sonOdak, setSonOdak] = useState<number | null>(null);

  // Liste'den bir kuruluş seçilince harita ona kayar.
  if (odak && odak.anahtar !== sonOdak) {
    setSonOdak(odak.anahtar);
    setOrta(piksel(odak.enlem, odak.boylam, z));
  }

  const [surukle] = useState(() =>
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) + Math.abs(g.dy) > 4,
      onPanResponderMove: (_, g) => setKayma({ x: g.dx, y: g.dy }),
      onPanResponderRelease: (_, g) => {
        setOrta((o) => ({ x: o.x - g.dx, y: o.y - g.dy }));
        setKayma({ x: 0, y: 0 });
      },
      onPanResponderTerminate: () => setKayma({ x: 0, y: 0 }),
    }),
  );

  function yakinlas(yeniZ: number) {
    if (yeniZ < EN_AZ || yeniZ > EN_COK) return;
    const carpan = 2 ** (yeniZ - z);
    setOrta({ x: orta.x * carpan, y: orta.y * carpan });
    setZ(yeniZ);
  }

  function ortala() {
    setOrta(piksel(merkez.enlem, merkez.boylam, z));
  }

  const sol = orta.x - kayma.x - genislik / 2;
  const ust = orta.y - kayma.y - yukseklik / 2;

  const karolar: { x: number; y: number; url: string }[] = [];
  if (genislik > 0) {
    const n = 2 ** z;
    for (let ky = Math.floor(ust / KARO); ky <= Math.floor((ust + yukseklik) / KARO); ky++) {
      for (let kx = Math.floor(sol / KARO); kx <= Math.floor((sol + genislik) / KARO); kx++) {
        if (ky < 0 || ky >= n) continue;
        const sx = ((kx % n) + n) % n;
        karolar.push({ x: kx * KARO - sol, y: ky * KARO - ust, url: `https://tile.openstreetmap.org/${z}/${sx}/${ky}.png` });
      }
    }
  }

  return (
    <View
      style={[styles.kap, { height: yukseklik, borderColor: t.border, backgroundColor: '#E5E3DF' }]}
      onLayout={(e: LayoutChangeEvent) => setGenislik(e.nativeEvent.layout.width)}
      {...surukle.panHandlers}>
      {karolar.map((k) => (
        <Image
          key={`${z}-${k.url}`}
          source={{ uri: k.url }}
          style={[styles.karo, { left: k.x, top: k.y }]}
        />
      ))}

      {genislik > 0 &&
        isaretler.map((i) => {
          const p = piksel(i.enlem, i.boylam, z);
          const x = p.x - sol;
          const y = p.y - ust;
          if (x < -30 || y < -30 || x > genislik + 30 || y > yukseklik + 30) return null;
          const secili = i.id === seciliId;
          const boyut = secili ? 44 : 34;
          return (
            <Pressable
              key={i.id}
              onPress={() => sec(i.id)}
              accessibilityRole="button"
              accessibilityLabel={i.etiket}
              style={[
                styles.isaret,
                {
                  left: x - boyut / 2,
                  top: y - boyut,
                  width: boyut,
                  height: boyut,
                  borderRadius: boyut / 2,
                  backgroundColor: i.renk,
                  borderColor: '#FFFFFF',
                  zIndex: secili ? 3 : 2,
                  boxShadow: secili ? '0px 0px 0px 4px rgba(220,38,38,0.35)' : '0px 3px 8px rgba(0,0,0,0.35)',
                },
              ]}>
              <ThemedText sabitBoyut style={{ fontSize: secili ? 20 : 15, lineHeight: secili ? 26 : 20 }}>
                {i.ikon}
              </ThemedText>
            </Pressable>
          );
        })}

      <View style={styles.dugmeler}>
        <Pressable onPress={() => yakinlas(z + 1)} accessibilityRole="button" accessibilityLabel="+" style={styles.dugme}>
          <ThemedText sabitBoyut style={styles.dugmeMetin}>+</ThemedText>
        </Pressable>
        <Pressable onPress={() => yakinlas(z - 1)} accessibilityRole="button" accessibilityLabel="−" style={styles.dugme}>
          <ThemedText sabitBoyut style={styles.dugmeMetin}>−</ThemedText>
        </Pressable>
        <Pressable onPress={ortala} accessibilityRole="button" accessibilityLabel="⌖" style={styles.dugme}>
          <ThemedText sabitBoyut style={styles.dugmeMetin}>⌖</ThemedText>
        </Pressable>
      </View>

      <View style={styles.atif} pointerEvents="none">
        <ThemedText sabitBoyut style={styles.atifMetin}>
          © OpenStreetMap
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  kap: { width: '100%', overflow: 'hidden', borderRadius: 20, borderWidth: 1, cursor: 'grab', userSelect: 'none' },
  karo: { position: 'absolute', width: KARO, height: KARO, pointerEvents: 'none' },
  isaret: { position: 'absolute', alignItems: 'center', justifyContent: 'center', borderWidth: 2.5 },
  dugmeler: { position: 'absolute', right: 10, top: 10, gap: 6, zIndex: 4 },
  dugme: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 2px 8px rgba(0,0,0,0.25)',
  },
  dugmeMetin: { color: '#1F2937', fontSize: 20, lineHeight: 24, fontWeight: '800' },
  atif: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.8)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderTopLeftRadius: 8,
    zIndex: 4,
  },
  atifMetin: { color: '#374151', fontSize: 10.5, lineHeight: 14 },
});
