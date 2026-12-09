// src/components/MikrofonDugmesi.tsx
// Sesle yazma düğmesi: dinlerken kırmızıya döner ve nabız gibi atar; tekrar basınca durur.
import { useEffect, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { useCeviri } from '@/lib/ayarlar';

type Props = { dinliyor: boolean; onBaslat: () => void; onDurdur: () => void; boyut?: number };

export default function MikrofonDugmesi({ dinliyor, onBaslat, onDurdur, boyut = 44 }: Props) {
  const t = useTheme();
  const c = useCeviri();
  const [nabiz] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!dinliyor) {
      nabiz.setValue(0);
      return;
    }
    const dongu = Animated.loop(
      Animated.sequence([
        Animated.timing(nabiz, { toValue: 1, duration: 700, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(nabiz, { toValue: 0, duration: 700, useNativeDriver: Platform.OS !== 'web' }),
      ]),
    );
    dongu.start();
    return () => dongu.stop();
  }, [dinliyor, nabiz]);

  return (
    <Pressable
      onPress={dinliyor ? onDurdur : onBaslat}
      accessibilityRole="button"
      accessibilityLabel={dinliyor ? c('Dinlemeyi durdur') : c('Sesle yaz')}
      accessibilityState={{ selected: dinliyor }}
      hitSlop={6}
      style={{ width: boyut, height: boyut }}>
      {dinliyor && (
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              borderRadius: boyut / 2,
              backgroundColor: t.primary,
              opacity: nabiz.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0] }),
              transform: [{ scale: nabiz.interpolate({ inputRange: [0, 1], outputRange: [1, 1.6] }) }],
            },
          ]}
        />
      )}
      <Animated.View
        style={[
          styles.daire,
          {
            borderRadius: boyut / 2,
            backgroundColor: dinliyor ? t.primary : t.primarySoft,
            borderColor: dinliyor ? t.primary : t.primaryBorder,
          },
        ]}>
        <ThemedText style={[styles.ikon, { color: dinliyor ? t.onPrimary : t.primary }]}>{dinliyor ? '■' : '🎤'}</ThemedText>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  daire: { flex: 1, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  ikon: { fontSize: 18, lineHeight: 22 },
});
