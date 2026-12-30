// Kart adımına ait eğitici görseli, ekran okuyucu açıklaması ve lisans/kaynak satırıyla gösterir.
import { Image } from 'expo-image';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import type { Gorsel } from '@/data/gorseller';
import { useTheme } from '@/hooks/use-theme';
import { useCeviri } from '@/lib/ayarlar';

export default function KartGorseli({ gorsel, enFazla = 320 }: { gorsel: Gorsel; enFazla?: number }) {
  const t = useTheme();
  const c = useCeviri();
  return (
    <View style={[styles.kutu, { borderColor: t.border }]}>
      {/* Görseller beyaz zeminli çizimler; koyu temada da okunabilsin diye zemin beyaz kalır. */}
      <View style={styles.zemin}>
        <Image
          source={gorsel.dosya}
          style={[styles.resim, { aspectRatio: gorsel.oran, maxWidth: enFazla * gorsel.oran, maxHeight: enFazla }]}
          contentFit="contain"
          accessible
          accessibilityRole="image"
          accessibilityLabel={c(gorsel.aciklama)}
          alt={c(gorsel.aciklama)}
        />
      </View>
      <Pressable
        onPress={() => Linking.openURL(gorsel.sayfa)}
        accessibilityRole="link"
        accessibilityLabel={c('Görselin kaynağını aç: {y}, {l}', { y: gorsel.yazar, l: gorsel.lisans })}>
        <ThemedText style={[styles.kaynak, { color: t.textSecondary }]}>
          {c('🖼  Görsel: {y} · Wikimedia Commons · {l}', { y: gorsel.yazar, l: c(gorsel.lisans) })}
        </ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  kutu: { borderWidth: 1, borderRadius: 14, overflow: 'hidden', marginTop: 4 },
  zemin: { backgroundColor: '#ffffff', alignItems: 'center', padding: 8 },
  resim: { width: '100%' },
  kaynak: { fontSize: 12, lineHeight: 17, paddingHorizontal: 10, paddingVertical: 6 },
});
