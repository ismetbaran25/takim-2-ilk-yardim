// Tüm sayfaların ortak çerçevesi.
// Stack: her sayfa üstte başlık ve "geri" düğmesiyle açılır.
// src/app içine eklenen her dosya (ör. kartlar.tsx) kendiliğinden bir sayfa olur.
// Sayfa başlığını değiştirmek için aşağıya <Stack.Screen name="..." options={{ title: '...' }} /> ekleyin.
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '@/constants/theme';

// İlk yardım teması: kırmızı başlık çubuğu, beyaz yazı. Uygulama her zaman açık (beyaz) temadadır.
const t = Colors.light;

export default function RootLayout() {
  return (
    <ThemeProvider value={DefaultTheme}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: t.header },
          headerTintColor: t.onPrimary,
          headerTitleStyle: { color: t.onPrimary, fontWeight: '700' },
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
        <Stack.Screen name="izle" options={{ headerShown: false, presentation: 'fullScreenModal', animation: 'fade' }} />
      </Stack>
    </ThemeProvider>
  );
}
