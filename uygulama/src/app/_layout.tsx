// Tüm sayfaların ortak çerçevesi.
// Stack: her sayfa üstte başlık ve "geri" düğmesiyle açılır.
// src/app içine eklenen her dosya (ör. kartlar.tsx) kendiliğinden bir sayfa olur.
// Sayfa başlığını değiştirmek için aşağıya <Stack.Screen name="..." options={{ title: '...' }} /> ekleyin.
import { DefaultTheme, Link, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, Text } from 'react-native';
import { Colors } from '@/constants/theme';
import { YaziBoyutuSaglayici, useYaziOlcegi } from '@/lib/yaziBoyutu';

// İlk yardım teması: kırmızı başlık çubuğu, beyaz yazı. Uygulama her zaman açık (beyaz) temadadır.
const t = Colors.light;

// Her ekranın sağ üstündeki ⚙️ Ayarlar düğmesi.
function AyarlarDugmesi() {
  return (
    <Link href="/ayarlar" asChild>
      <Pressable accessibilityRole="button" accessibilityLabel="Ayarlar" hitSlop={10} style={{ paddingHorizontal: 8 }}>
        <Text style={{ fontSize: 20, lineHeight: 24 }}>⚙️</Text>
      </Pressable>
    </Link>
  );
}

export default function RootLayout() {
  return (
    <YaziBoyutuSaglayici>
      <Gezinti />
    </YaziBoyutuSaglayici>
  );
}

function Gezinti() {
  const olcek = useYaziOlcegi();
  return (
    <ThemeProvider value={DefaultTheme}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: t.header },
          headerTintColor: t.onPrimary,
          headerTitleStyle: { color: t.onPrimary, fontWeight: '700', fontSize: Math.round(17 * olcek) },
          headerRight: () => <AyarlarDugmesi />,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: t.background },
        }}>
        <Stack.Screen name="index" options={{ title: 'Kampüs Sağlık Asistanı' }} />
        <Stack.Screen name="sor" options={{ title: 'Soru Sor' }} />
        <Stack.Screen name="videolar" options={{ title: 'Videolar' }} />
        <Stack.Screen name="duyurular" options={{ title: 'Duyurular' }} />
        <Stack.Screen name="saglik-birimi" options={{ title: 'Sağlık Birimi' }} />
        <Stack.Screen name="agri-haritasi" options={{ title: 'Ağrı Haritası' }} />
        <Stack.Screen name="reels" options={{ title: 'Reels' }} />
        <Stack.Screen name="canta-kontrol" options={{ title: 'Çanta Kontrolü' }} />
        <Stack.Screen name="saglik-karti" options={{ title: 'Sağlık Kartım' }} />
        <Stack.Screen name="ayarlar" options={{ title: 'Ayarlar', headerRight: () => null }} />
        <Stack.Screen name="izle" options={{ headerShown: false, presentation: 'fullScreenModal', animation: 'fade' }} />
      </Stack>
    </ThemeProvider>
  );
}
