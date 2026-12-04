// src/components/arayuz.tsx
// Tanıtım sayfasının görünümünü uygulamaya taşıyan ortak parçalar:
// ışıklı zemin, cam panel, geçişli düğme, etiket (chip) ve giriş animasyonu.
import { useEffect, useState, type ReactNode, type Ref } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type PressableProps,
  type ScrollViewInstance,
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
export function Ekran({ children, kaydirma }: { children: ReactNode; kaydirma?: Ref<ScrollViewInstance> }) {
  const t = useTheme();
  return (
    <View style={[styles.flex, { backgroundColor: t.background, backgroundImage: t.glow }]}>
      <ScrollView ref={kaydirma} contentContainerStyle={styles.icerik} keyboardShouldPersistTaps="handled">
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
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
        style,
      ]}>
      {children}
    </Pressable>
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

/** İlk yardım işareti: kırmızı kare içinde beyaz artı. */
export function IlkYardimIsareti({ boyut = 72 }: { boyut?: number }) {
  const t = useTheme();
  const kalinlik = boyut * 0.2;
  const uzunluk = boyut * 0.58;
  return (
    <View
      style={{
        width: boyut,
        height: boyut,
        borderRadius: boyut * 0.28,
        backgroundColor: t.primary,
        backgroundImage: t.gradient,
        boxShadow: t.buttonShadow,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <View style={{ position: 'absolute', width: uzunluk, height: kalinlik, borderRadius: 3, backgroundColor: t.onPrimary }} />
      <View style={{ position: 'absolute', width: kalinlik, height: uzunluk, borderRadius: 3, backgroundColor: t.onPrimary }} />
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
  return <ThemedText style={[styles.bolumBasligi, { color: t.textSecondary }]}>{children}</ThemedText>;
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
  bolumBasligi: { fontSize: 12.5, fontWeight: '700', letterSpacing: 1.1, textTransform: 'uppercase', marginTop: 6 },
});
