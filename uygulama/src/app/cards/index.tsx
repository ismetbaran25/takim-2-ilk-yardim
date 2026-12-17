import { Link, Stack } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, TextInput, View } from 'react-native';
import AcilUyari from '@/components/AcilUyari';
import { Belir, Etiket, PanelDugme } from '@/components/arayuz';
import { ThemedText } from '@/components/themed-text';
import MikrofonDugmesi from '@/components/MikrofonDugmesi';
import Uyari from '@/components/Uyari';
import { kartlar, kartlarDilde } from '@/data/kartlar';
import { useTheme } from '@/hooks/use-theme';
import { useAyarlar, useCeviri, useYaziOlcegi } from '@/lib/ayarlar';
import { acilVakaBul, ciddiMi } from '@/lib/acil';
import { useDikte } from '@/lib/dikte';

// Listede kartın ilk adımını kısa önizleme olarak gösterir ("Ne yapılır:\n1. ..." → "...").
function onizleme(metin: string) {
  const ilkAdim = metin.match(/1\.\s*(.+)/)?.[1];
  return ilkAdim ?? metin;
}

const kucuk = (s: string) => s.toLocaleLowerCase('tr');

export default function KartListesi() {
  const t = useTheme();
  const c = useCeviri();
  const { dil } = useAyarlar();
  const olcek = useYaziOlcegi();
  const [arama, setArama] = useState('');
  const [odak, setOdak] = useState(false);
  // Sesle arama: söylenen, aramanın yerine geçer (sondaki nokta vb. atılır).
  const dikte = useDikte((soylenen) => setArama(soylenen.replace(/[.,!?]+$/, '')));
  const aranan = kucuk(arama.trim());
  // Kartlar seçili dilde gösterilir; arama hem seçili dilde hem Türkçe asılda yapılır.
  const dildeKartlar = kartlarDilde(dil);
  const sonuc = aranan
    ? dildeKartlar.filter((k, i) =>
        [k.durum, k.metin, kartlar[i].durum, kartlar[i].metin].some((m) => kucuk(m).includes(aranan)),
      )
    : dildeKartlar;
  // Arama çok ciddi bir vakayı anlatıyorsa liste üstünde 112 uyarısı çıkar.
  const acilVaka = acilVakaBul(arama);

  return (
    <View style={[styles.flex, { backgroundColor: t.background, backgroundImage: t.glow }]}>
      <Stack.Screen options={{ title: c('İlk Yardım Kartları') }} />
      <FlatList
        data={sonuc}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={styles.ust}>
            <Etiket>{c('{n} ilk yardım kartı', { n: kartlar.length })}</Etiket>
            {dil !== 'tr' && (
              <ThemedText style={{ fontSize: 13, lineHeight: 18, color: t.textSecondary }}>🌐  {c('Otomatik çeviri, kontrol edilmedi; Türkçe asıl geçerlidir.')}</ThemedText>
            )}
            <View>
              <TextInput
                value={arama}
                onChangeText={setArama}
                onFocus={() => setOdak(true)}
                onBlur={() => setOdak(false)}
                placeholder={dikte.destek ? c('🔍  Kart ara ya da 🎤 ile söyle') : c('🔍  Kart ara (ör. burkulma, yanık)')}
                placeholderTextColor={t.textSecondary}
                style={[
                  styles.arama,
                  { fontSize: 16 * olcek },
                  dikte.destek && styles.aramaMikrofonlu,
                  {
                    backgroundColor: t.backgroundElement,
                    borderColor: odak || dikte.dinliyor ? t.primary : t.border,
                    color: t.text,
                    boxShadow: odak ? `0px 0px 0px 3px ${t.primarySoft}` : undefined,
                  },
                ]}
              />
              {dikte.destek && (
                <View style={styles.mikrofon}>
                  <MikrofonDugmesi dinliyor={dikte.dinliyor} onBaslat={dikte.baslat} onDurdur={dikte.durdur} boyut={38} />
                </View>
              )}
            </View>
            {dikte.dinliyor && (
              <ThemedText style={[styles.dikteDurum, { color: t.primaryText }]}>{c('● Dinleniyor… Aradığınız durumu söyleyin.')}</ThemedText>
            )}
            {dikte.hata !== '' && !dikte.dinliyor && (
              <ThemedText style={[styles.dikteDurum, { color: t.danger }]}>{dikte.hata}</ThemedText>
            )}
            {dil !== 'tr' && (
              <ThemedText style={[styles.dikteDurum, { color: t.textSecondary }]}>
                {c('Kart içerikleri şimdilik yalnızca Türkçe; arama da Türkçe kelimelerle yapılır.')}
              </ThemedText>
            )}
            {acilVaka && <AcilUyari vaka={acilVaka} />}
          </View>
        }
        ListEmptyComponent={
          <ThemedText style={[styles.bos, { color: t.textSecondary }]}>
            {c('Bu aramayla eşleşen kart yok. Sor ekranından sorabilir ya da sağlık birimine başvurabilirsiniz.')}
          </ThemedText>
        }
        ListFooterComponent={<Uyari />}
        renderItem={({ item, index }) => {
          const ciddi = ciddiMi(item.id);
          return (
            <Belir sira={index}>
              <Link href={{ pathname: '/cards/[id]', params: { id: String(item.id) } }} asChild>
                {/* Ciddi vakalar: solda kalın kırmızı şerit ve açık kırmızı zemin, listede ilk bakışta ayrılsın. */}
                <PanelDugme
                  style={StyleSheet.flatten([
                    styles.card,
                    ciddi && { borderColor: t.primary, borderWidth: 1.5, borderLeftWidth: 7, backgroundColor: t.dangerSoft },
                  ])}>
                  <View
                    style={[
                      styles.rozet,
                      ciddi
                        ? { backgroundColor: t.primary, borderColor: t.primary }
                        : { backgroundColor: t.primarySoft, borderColor: t.primaryBorder },
                    ]}>
                    <ThemedText style={[styles.rozetMetin, { color: ciddi ? t.onPrimary : t.primaryText }]}>
                      {ciddi ? '🚨' : String(index + 1).padStart(2, '0')}
                    </ThemedText>
                  </View>
                  <View style={styles.flex}>
                    {ciddi && (
                      <ThemedText style={[styles.cokAcil, { color: t.primary }]}>{c('ÇOK ACİL · 112')}</ThemedText>
                    )}
                    <ThemedText style={styles.baslik}>{item.durum}</ThemedText>
                    <ThemedText numberOfLines={2} style={[styles.onizleme, { color: t.textSecondary }]}>
                      {onizleme(item.metin)}
                    </ThemedText>
                  </View>
                  <ThemedText style={[styles.ok, { color: t.primaryText }]}>›</ThemedText>
                </PanelDugme>
              </Link>
            </Belir>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { padding: 20, paddingBottom: 40, gap: 12, width: '100%', maxWidth: 620, alignSelf: 'center' },
  ust: { gap: 12, marginBottom: 2 },
  aramaMikrofonlu: { paddingRight: 56 },
  mikrofon: { position: 'absolute', right: 6, top: 0, bottom: 0, justifyContent: 'center' },
  dikteDurum: { fontSize: 13, fontWeight: '600' },
  arama: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13, fontSize: 16 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 18 },
  rozet: { width: 42, height: 42, borderRadius: 13, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  rozetMetin: { fontWeight: '800', fontSize: 14 },
  baslik: { fontSize: 17, fontWeight: '700' },
  cokAcil: { fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  onizleme: { fontSize: 14, lineHeight: 20 },
  ok: { fontSize: 26, lineHeight: 28, fontWeight: '600' },
  bos: { textAlign: 'center', paddingVertical: 24 },
});
