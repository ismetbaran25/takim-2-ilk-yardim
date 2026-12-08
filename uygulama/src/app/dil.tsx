// src/app/dil.tsx
// Dil seçimi ekranı: üst çubuktaki 🌐 düğmesiyle açılır. Dil seçilince önceki ekrana dönülür.
import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';
import { Belir, Ekran, Etiket, Panel } from '@/components/arayuz';
import DilSecici from '@/components/DilSecici';
import { ThemedText } from '@/components/themed-text';
import Uyari from '@/components/Uyari';
import { useTheme } from '@/hooks/use-theme';
import { useCeviri } from '@/lib/ayarlar';

export default function DilEkrani() {
  const t = useTheme();
  const c = useCeviri();
  const router = useRouter();

  return (
    <Ekran>
      <Belir>
        <Panel style={styles.panel}>
          <Etiket>🌐 Dil · Language · Sprache · Язык</Etiket>
          <ThemedText style={styles.baslik}>{c('Dil / Language')}</ThemedText>
          <ThemedText style={[styles.aciklama, { color: t.textSecondary }]}>
            {c('Uygulamanın dilini seçin. Seçim hemen uygulanır.')}
          </ThemedText>
        </Panel>
      </Belir>
      <Belir sira={1}>
        <DilSecici secilince={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      </Belir>
      <Uyari />
    </Ekran>
  );
}

const styles = StyleSheet.create({
  panel: { padding: 22, gap: 10 },
  baslik: { fontSize: 26, lineHeight: 32, fontWeight: '800', letterSpacing: -0.5 },
  aciklama: { fontSize: 14.5, lineHeight: 21 },
});
