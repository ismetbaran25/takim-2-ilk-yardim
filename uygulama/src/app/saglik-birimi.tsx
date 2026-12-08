// src/app/saglik-birimi.tsx
// Kampüs sağlık birimi: çalışma saatleri, konum, iletişim. Veri: src/data/veri.json → "birim" (örnek veri).
import { Pressable, StyleSheet, View } from 'react-native';
import AcilSerit from '@/components/AcilSerit';
import { BolumBasligi, Belir, Ekran, IlkYardimIsareti, Panel } from '@/components/arayuz';
import BirimDurumu from '@/components/BirimDurumu';
import { ThemedText } from '@/components/themed-text';
import Uyari from '@/components/Uyari';
import { useTheme } from '@/hooks/use-theme';
import { birim, birimEposta, birimiAra, birimNumarasi } from '@/lib/birim';
import { useCeviri } from '@/lib/ayarlar';

const telefonGorunen = birim.iletisim.match(/Telefon:\s*([\d\s]+)/)?.[1]?.trim() ?? '';
const ornekVeri = /örnek/i.test(birim.iletisim);

function BilgiSatiri({ ikon, etiket, deger }: { ikon: string; etiket: string; deger: string }) {
  const t = useTheme();
  return (
    <View style={styles.satir}>
      <View style={[styles.satirIkon, { backgroundColor: t.primarySoft }]}>
        <ThemedText style={styles.satirIkonMetin}>{ikon}</ThemedText>
      </View>
      <View style={styles.satirMetinler}>
        <ThemedText style={[styles.satirEtiket, { color: t.textSecondary }]}>{etiket}</ThemedText>
        <ThemedText style={styles.satirDeger}>{deger}</ThemedText>
      </View>
    </View>
  );
}

export default function SaglikBirimi() {
  const t = useTheme();
  const c = useCeviri();
  return (
    <Ekran>
      <Belir>
        <View style={[styles.hero, { backgroundColor: t.primary, backgroundImage: t.gradient, boxShadow: t.heroShadow }]}>
          <IlkYardimIsareti boyut={48} ters />
          <ThemedText style={[styles.heroBaslik, { color: t.onPrimary }]}>{birim.ad}</ThemedText>
          <View style={[styles.heroDurum, { backgroundColor: t.backgroundElement }]}>
            <BirimDurumu />
          </View>
        </View>
      </Belir>

      <Belir sira={1}>
        <Panel style={styles.bilgiler}>
          <BilgiSatiri ikon="🕘" etiket={c('Çalışma saatleri')} deger={birim.saatler} />
          <View style={[styles.ayrac, { backgroundColor: t.border }]} />
          <BilgiSatiri ikon="📍" etiket={c('Konum')} deger={birim.konum} />
          {telefonGorunen !== '' && (
            <>
              <View style={[styles.ayrac, { backgroundColor: t.border }]} />
              <BilgiSatiri ikon="📞" etiket={c('Telefon')} deger={telefonGorunen} />
            </>
          )}
          {birimEposta !== '' && (
            <>
              <View style={[styles.ayrac, { backgroundColor: t.border }]} />
              <BilgiSatiri ikon="✉️" etiket={c('E-posta')} deger={birimEposta} />
            </>
          )}
          {ornekVeri && (
            <ThemedText style={[styles.ornek, { color: t.textSecondary }]}>
              {c('Bu bilgiler ders projesi için hazırlanmış örnek bilgilerdir.')}
            </ThemedText>
          )}
        </Panel>
      </Belir>

      {birimNumarasi !== '' && (
        <Belir sira={2}>
          <Pressable
            onPress={birimiAra}
            accessibilityRole="button"
            accessibilityLabel={c('Sağlık birimini ara')}
            style={({ pressed }) => [
              styles.araDugme,
              {
                backgroundColor: t.primary,
                backgroundImage: t.gradient,
                boxShadow: t.buttonShadow,
                transform: [{ scale: pressed ? 0.97 : 1 }],
              },
            ]}>
            <ThemedText style={[styles.araMetin, { color: t.onPrimary }]}>{c('📞  Sağlık Birimini Ara')}</ThemedText>
          </Pressable>
        </Belir>
      )}

      <Belir sira={3}>
        <BolumBasligi>{c('Acil durum')}</BolumBasligi>
      </Belir>
      <Belir sira={4}>
        <AcilSerit />
      </Belir>

      <Uyari />
    </Ekran>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: 24, padding: 22, gap: 10, alignItems: 'flex-start' },
  heroBaslik: { fontSize: 26, lineHeight: 32, fontWeight: '800', letterSpacing: -0.5 },
  heroDurum: { borderRadius: 999 },
  bilgiler: { gap: 12 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  satirIkon: { width: 44, height: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  satirIkonMetin: { fontSize: 20, lineHeight: 26 },
  satirMetinler: { flex: 1, gap: 1 },
  satirEtiket: { fontSize: 12.5, fontWeight: '600' },
  satirDeger: { fontSize: 15.5, lineHeight: 22, fontWeight: '600' },
  ayrac: { height: 1 },
  ornek: { fontSize: 12.5, lineHeight: 18, fontStyle: 'italic' },
  araDugme: { borderRadius: 16, paddingVertical: 15, alignItems: 'center' },
  araMetin: { fontSize: 16, fontWeight: '800' },
});
