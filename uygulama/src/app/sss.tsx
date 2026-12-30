// src/app/sss.tsx
// Sık sorulan sorular. Sorular ve yanıtlar tanıtım sitesindeki "Sık sorulan sorular" bölümünden alındı
// (uygulamanın diliyle "siz" hitabına çevrildi); uygulamaya özgü iki soru eklendi: bilgilerin nerede
// saklandığı ve çevirilerin durumu. Tıbbi bilgi yoktur; yalnızca uygulamanın nasıl çalıştığını anlatır.
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Belir, Ekran, Etiket, Panel } from '@/components/arayuz';
import { ThemedText } from '@/components/themed-text';
import Uyari from '@/components/Uyari';
import { useTheme } from '@/hooks/use-theme';
import { useCeviri } from '@/lib/ayarlar';

const SORULAR: { soru: string; yanit: string }[] = [
  {
    soru: 'Teşhis koyar mı, ilaç önerir mi?',
    yanit: "Hayır. Asistan tanı koymaz, ilaç önermez; sizi doğru ilk yardım kartına, gerektiğinde sağlık birimine ya da 112'ye yönlendirir.",
  },
  {
    soru: 'Yanıtları nereden alıyor?',
    yanit: 'Yalnızca uygulamadaki ilk yardım kartlarından. 10 temel kart hemşirelik kontrolünden geçti; kartta olmayan durumlarda yanıt kısıtlıdır.',
  },
  {
    soru: 'Ciddi bir durumda ne olur?',
    yanit: '"Nefes almıyor" gibi ifadelerde yanıt beklenmeden 112 uyarısı ve onaylı arama düğmesi çıkar.',
  },
  {
    soru: 'Bilgilerim nerede saklanıyor?',
    yanit:
      "Sağlık Kartım'a yazdıklarınız, ayarlarınız ve oyun ilerlemeniz yalnızca bu cihazda saklanır. Soru Sor'a yazdığınız soru, yanıt hazırlanabilsin diye sunucuya gönderilir.",
  },
  {
    soru: 'Yapay zekâ anahtarı telefonda mı duruyor?',
    yanit: 'Hayır. Uygulama yapay zekâya doğrudan bağlanmaz; istek sunucudaki bir API route’tan geçer, anahtar yalnızca sunucuda durur.',
  },
  {
    soru: 'Hangi cihazlarda çalışır?',
    yanit: "Web'de ve Android'de çalışır (Expo ile tek kod). iPhone'da Safari'de açıp Paylaş → Ana Ekrana Ekle ile kurabilirsiniz.",
  },
  {
    soru: 'Yabancı dildeki metinler kontrol edildi mi?',
    yanit: 'Hayır. İngilizce, Almanca ve Rusça metinler otomatik çevrildi ve henüz kontrol edilmedi; Türkçe asıl geçerlidir.',
  },
  {
    soru: 'Gerçek bir acil durumda buna güvenebilir miyim?',
    yanit: "Hayır. Bu bir ders projesidir ve bilgilendirme amaçlıdır; acil durumda önce 112'yi arayın.",
  },
];

function SoruKutusu({ soru, yanit }: { soru: string; yanit: string }) {
  const t = useTheme();
  const c = useCeviri();
  const [acik, setAcik] = useState(false);
  return (
    <Pressable
      onPress={() => setAcik((a) => !a)}
      accessibilityRole="button"
      accessibilityState={{ expanded: acik }}
      accessibilityLabel={c(soru)}
      style={({ pressed }) => [
        styles.soru,
        {
          backgroundColor: acik ? t.primarySoft : t.backgroundElement,
          borderColor: acik ? t.primaryBorder : t.border,
          boxShadow: t.panelShadow,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
      ]}>
      <View style={styles.soruSatir}>
        <ThemedText style={styles.soruMetin}>{c(soru)}</ThemedText>
        <ThemedText sabitBoyut style={[styles.isaret, { color: t.primaryText }]}>
          {acik ? '−' : '+'}
        </ThemedText>
      </View>
      {acik && <ThemedText style={[styles.yanit, { color: t.textSecondary }]}>{c(yanit)}</ThemedText>}
    </Pressable>
  );
}

export default function SikSorulanSorular() {
  const t = useTheme();
  const c = useCeviri();
  return (
    <Ekran>
      <Belir>
        <Panel style={styles.panel}>
          <Etiket>{c('Merak edilenler')}</Etiket>
          <ThemedText style={styles.baslik}>{c('Sık sorulan sorular')}</ThemedText>
          <ThemedText style={[styles.aciklama, { color: t.textSecondary }]}>
            {c('Uygulamanın nasıl çalıştığı hakkında kısa yanıtlar. Yanıtı görmek için soruya dokunun.')}
          </ThemedText>
        </Panel>
      </Belir>
      {SORULAR.map((s, i) => (
        <Belir key={s.soru} sira={i + 1}>
          <SoruKutusu {...s} />
        </Belir>
      ))}
      <Uyari />
    </Ekran>
  );
}

const styles = StyleSheet.create({
  panel: { gap: 10 },
  baslik: { fontSize: 26, lineHeight: 32, fontWeight: '800' },
  aciklama: { fontSize: 14.5, lineHeight: 21 },
  soru: { borderWidth: 1, borderRadius: 18, padding: 16, gap: 10 },
  soruSatir: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  soruMetin: { flex: 1, fontSize: 16, lineHeight: 22, fontWeight: '700' },
  isaret: { fontSize: 24, lineHeight: 26, fontWeight: '700', width: 20, textAlign: 'center' },
  yanit: { fontSize: 15, lineHeight: 22 },
});
