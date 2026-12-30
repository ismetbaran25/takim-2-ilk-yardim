// src/components/arayuz.tsx
// Uygulamanın ortak görünüm parçaları ("Acil Kırmızı" teması):
// ışıklı zemin, panel, kırmızı geçişli düğme, ilk yardım işareti, etiket (chip) ve giriş animasyonu.
import { useEffect, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

// Web'de panelin arkasını bulanıklaştırır (sayfadaki backdrop-filter); telefonda yok sayılır.
const camEfekti = Platform.select<ViewStyle>({
  web: { backdropFilter: 'blur(18px)' } as ViewStyle,
  default: {},
});

/** Işık halkalı zeminle kaydırılabilir ekran. */
export function Ekran({ children }: { children: ReactNode }) {
  const t = useTheme();
  return (
    <View style={[styles.flex, { backgroundColor: t.background, backgroundImage: t.glow }]}>
      <ScrollView contentContainerStyle={styles.icerik} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </View>
  );
}

/** Sayfadaki .panel: yarı saydam, ince çerçeveli, gölgeli kutu. */
export function Panel({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return (
    <View
      style={[
        styles.panel,
        camEfekti,
        { backgroundColor: t.backgroundElement, borderColor: t.border, boxShadow: t.panelShadow },
        style,
      ]}>
      {children}
    </View>
  );
}

/** Panel gibi görünen, basılınca hafifçe küçülen dokunulabilir kutu. */
export function PanelDugme({ children, style, ...rest }: PressableProps & { style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return (
    <Pressable
      {...rest}
      style={({ pressed }) => [
        styles.panel,
        camEfekti,
        {
          backgroundColor: t.backgroundElement,
          borderColor: pressed ? t.primaryBorder : t.border,
          boxShadow: t.panelShadow,
          transform: [{ scale: pressed ? 0.96 : 1 }],
        },
        style,
      ]}>
      {children}
    </Pressable>
  );
}

/**
 * Telefonda/bilgisayarda "Hareketi azalt" açıksa true. Süzülme ve nabız gibi süs hareketleri o zaman yapılmaz
 * (baş dönmesi yaşayan kullanıcılar için).
 */
export function useHareketAzalt() {
  const [azalt, setAzalt] = useState(false);
  useEffect(() => {
    let acik = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => acik && setAzalt(v))
      .catch(() => {});
    const abonelik = AccessibilityInfo.addEventListener('reduceMotionChanged', setAzalt);
    return () => {
      acik = false;
      abonelik.remove();
    };
  }, []);
  return azalt;
}

/** Sürekli tekrarlanan yumuşak hareket değeri (0 → 1 → 0). Hareketi azalt açıksa 0'da durur. */
export function useNabiz(sure = 1600) {
  const [deger] = useState(() => new Animated.Value(0));
  const azalt = useHareketAzalt();
  useEffect(() => {
    if (azalt) {
      deger.setValue(0);
      return;
    }
    const dongu = Animated.loop(
      Animated.sequence([
        Animated.timing(deger, { toValue: 1, duration: sure, easing: Easing.inOut(Easing.quad), useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(deger, { toValue: 0, duration: sure, easing: Easing.inOut(Easing.quad), useNativeDriver: Platform.OS !== 'web' }),
      ]),
    );
    dongu.start();
    return () => dongu.stop();
  }, [azalt, deger, sure]);
  return deger;
}

/** Tanıtım sitesindeki logo gibi hafifçe yukarı aşağı süzülür. */
export function Suzul({ children }: { children: ReactNode }) {
  const deger = useNabiz(2200);
  return (
    <Animated.View style={{ transform: [{ translateY: deger.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }) }] }}>
      {children}
    </Animated.View>
  );
}

/** Sayfadaki .btn-main: maviden camgöbeğine geçişli, parlayan düğme. */
export function GradientDugme({
  children,
  disabled,
  ...rest
}: PressableProps & { children: ReactNode }) {
  const t = useTheme();
  return (
    <Pressable
      {...rest}
      disabled={disabled}
      style={({ pressed }) => [
        styles.dugme,
        {
          backgroundImage: t.gradient,
          backgroundColor: t.primary,
          boxShadow: disabled ? undefined : t.buttonShadow,
          opacity: disabled ? 0.5 : 1,
          transform: [{ scale: pressed ? 0.97 : 1 }],
        },
      ]}>
      {children}
    </Pressable>
  );
}

/**
 * Uygulamanın logosu: kırmızı kare içinde beyaz hilal.
 * Kızılay amblemi (beyaz zemin üstünde kırmızı hilal) korunan bir işaret olduğu için logo hiçbir zaman
 * beyaz zemin üstünde kırmızı hilal olarak çizilmez; hilal her zaman beyazdır.
 * Uygulama ikonları aynı geometriyle üretildi (assets/images, assets/expo.icon).
 */
export function IlkYardimIsareti({ boyut = 72, ters = false }: { boyut?: number; ters?: boolean }) {
  const t = useTheme();
  // ters: kırmızı zemin üzerinde kullanmak için daha koyu kırmızı rozet + ince beyaz çerçeve.
  const zemin = ters ? '#991B1B' : t.primary;
  const B = boyut;
  const daire = (cx: number, cy: number, r: number, renk: string) => (
    <View style={{ position: 'absolute', left: (cx - r) * B, top: (cy - r) * B, width: 2 * r * B, height: 2 * r * B, borderRadius: r * B, backgroundColor: renk }} />
  );
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Kampüs Sağlık Asistanı"
      style={{
        width: B,
        height: B,
        borderRadius: B * 0.28,
        backgroundColor: zemin,
        borderWidth: ters ? 1.5 : 0,
        borderColor: 'rgba(255,255,255,0.55)',
        boxShadow: ters ? undefined : t.buttonShadow,
        overflow: 'hidden',
      }}>
      {daire(0.5, 0.5, 0.31, '#FFFFFF')}
      {daire(0.625, 0.455, 0.255, zemin)}
    </View>
  );
}

/** Sayfadaki .chip: parlayan noktalı küçük etiket. */
export function Etiket({ children }: { children: string }) {
  const t = useTheme();
  return (
    <View style={[styles.etiket, { backgroundColor: t.primarySoft, borderColor: t.primaryBorder }]}>
      <View style={[styles.nokta, { backgroundColor: t.primary, boxShadow: `0px 0px 10px ${t.primary}` }]} />
      <ThemedText style={[styles.etiketMetin, { color: t.primaryText }]}>{children}</ThemedText>
    </View>
  );
}

/** Sayfadaki .sec-label: büyük harfli, aralıklı küçük bölüm başlığı. */
export function BolumBasligi({ children }: { children: string }) {
  const t = useTheme();
  return (
    <View style={styles.bolumSatir}>
      <View style={[styles.bolumCizgi, { backgroundColor: t.primary, backgroundImage: t.vurgu }]} />
      <ThemedText style={[styles.bolumBasligi, { color: t.textSecondary }]}>{children}</ThemedText>
    </View>
  );
}

/** Öğeleri sırayla, aşağıdan yukarı süzülerek gösterir. */
export function Belir({ children, sira = 0 }: { children: ReactNode; sira?: number }) {
  const [deger] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(deger, {
      toValue: 1,
      duration: 420,
      delay: Math.min(sira, 10) * 60,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [deger, sira]);
  return (
    <Animated.View
      style={{
        opacity: deger,
        transform: [{ translateY: deger.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
      }}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  icerik: { padding: 20, paddingBottom: 40, gap: 14, width: '100%', maxWidth: 620, alignSelf: 'center' },
  panel: { borderWidth: 1, borderRadius: 22, padding: 18 },
  dugme: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 22,
  },
  etiket: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 5,
    paddingHorizontal: 12,
  },
  nokta: { width: 7, height: 7, borderRadius: 4 },
  etiketMetin: { fontSize: 12.5, fontWeight: '600' },
  bolumSatir: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6, flexShrink: 1 },
  bolumCizgi: { width: 18, height: 3, borderRadius: 2 },
  bolumBasligi: { fontSize: 12.5, fontWeight: '700', letterSpacing: 1.1, textTransform: 'uppercase', flexShrink: 1 },
});
