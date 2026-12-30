// Oyunlarda ciddi bir vakada yanlış cevap verilince çıkan 112 kutusu.
// Oyun olduğu için "ACİL DURUM" uyarısı yerine "gerçek hayatta 112'yi ara" denir; düğme aramadan önce onay ister.
import { Pressable, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ciddiVakalar } from '@/data/ciddiVakalar';
import { useTheme } from '@/hooks/use-theme';
import { ara112 } from '@/lib/acil';
import { useCeviri } from '@/lib/ayarlar';

/** Kart, hemen 112 gerektiren "çok ciddi vaka" kartlarından mı? */
export const ciddiKart = (kartId: string) => ciddiVakalar.some((v) => String(v.id) === kartId);

export default function Oyun112() {
  const t = useTheme();
  const c = useCeviri();
  return (
    <View style={[styles.kutu, { backgroundColor: t.primary, backgroundImage: t.gradient }]}>
      <ThemedText style={[styles.baslik, { color: t.onPrimary }]}>{c('🚨  Gerçek hayatta bu durumda hemen 112\'yi ara!')}</ThemedText>
      <ThemedText style={[styles.metin, { color: t.onPrimary }]}>
        {c('Bu hayati tehlike taşıyan bir durum. İlk iş 112; sonra görevlinin söylediklerini uygula.')}
      </ThemedText>
      <Pressable
        onPress={ara112}
        accessibilityRole="button"
        accessibilityLabel={c('112 Acil Çağrı Merkezini ara')}
        style={({ pressed }) => [styles.dugme, { opacity: pressed ? 0.85 : 1 }]}>
        <ThemedText style={[styles.dugmeMetin, { color: t.primary }]}>{c("📞  112'yi Ara")}</ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  kutu: { borderRadius: 16, padding: 14, gap: 8 },
  baslik: { fontSize: 16, lineHeight: 22, fontWeight: '900' },
  metin: { fontSize: 14, lineHeight: 20, opacity: 0.95 },
  dugme: { backgroundColor: '#FFFFFF', borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  dugmeMetin: { fontSize: 17, fontWeight: '900' },
});
