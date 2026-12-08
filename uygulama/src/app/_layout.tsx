// Tüm sayfaların ortak çerçevesi.
// Stack: her sayfa üstte başlık ve "geri" düğmesiyle açılır.
// src/app içine eklenen her dosya (ör. kartlar.tsx) kendiliğinden bir sayfa olur.
// Sayfa başlığını değiştirmek için aşağıya <Stack.Screen name="..." options={{ title: c('Başlık') }} /> ekleyin (c: çeviri, src/i18n).
import { DarkTheme, DefaultTheme, Link, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from '@/hooks/use-theme';
import { AyarlarSaglayici, useCeviri, useKoyuMod, useYaziOlcegi } from '@/lib/ayarlar';

// İlk yardım teması: kırmızı başlık çubuğu, beyaz yazı. Koyu mod Ayarlar'dan açılır.

// Her ekranın sağ üstündeki 🌐 Dil ve ⚙️ Ayarlar düğmeleri.
function UstDugmeler({ ayarlarDahil = true }: { ayarlarDahil?: boolean }) {
  const c = useCeviri();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Link href="/dil" asChild>
        <Pressable accessibilityRole="button" accessibilityLabel={c('Dil / Language')} hitSlop={8} style={{ paddingHorizontal: 8 }}>
          <Text style={{ fontSize: 20, lineHeight: 24 }}>🌐</Text>
        </Pressable>
      </Link>
      {ayarlarDahil && (
        <Link href="/ayarlar" asChild>
          <Pressable accessibilityRole="button" accessibilityLabel={c('Ayarlar')} hitSlop={8} style={{ paddingHorizontal: 8 }}>
            <Text style={{ fontSize: 20, lineHeight: 24 }}>⚙️</Text>
          </Pressable>
        </Link>
      )}
    </View>
  );
}

export default function RootLayout() {
  return (
    <AyarlarSaglayici>
      <Gezinti />
    </AyarlarSaglayici>
  );
}

function Gezinti() {
  const olcek = useYaziOlcegi();
  const koyu = useKoyuMod();
  const t = useTheme();
  const c = useCeviri();
  return (
    <ThemeProvider value={koyu ? DarkTheme : DefaultTheme}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: t.header },
          headerTintColor: t.onPrimary,
          headerTitleStyle: { color: t.onPrimary, fontWeight: '700', fontSize: Math.round(17 * olcek) },
          headerRight: () => <UstDugmeler />,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: t.background },
        }}>
        <Stack.Screen name="index" options={{ title: c('Kampüs Sağlık Asistanı') }} />
        <Stack.Screen name="sor" options={{ title: c('Soru Sor') }} />
        <Stack.Screen name="videolar" options={{ title: c('Videolar') }} />
        <Stack.Screen name="duyurular" options={{ title: c('Duyurular') }} />
        <Stack.Screen name="saglik-birimi" options={{ title: c('Sağlık Birimi') }} />
        <Stack.Screen name="agri-haritasi" options={{ title: c('Ağrı Haritası') }} />
        <Stack.Screen name="reels" options={{ title: c('Reels') }} />
        <Stack.Screen name="canta-kontrol" options={{ title: c('Çanta Kontrolü') }} />
        <Stack.Screen name="saglik-karti" options={{ title: c('Sağlık Kartım') }} />
        <Stack.Screen name="saglik-kuruluslari" options={{ title: c('Sağlık Kuruluşları') }} />
        <Stack.Screen name="ayarlar" options={{ title: c('Ayarlar'), headerRight: () => <UstDugmeler ayarlarDahil={false} /> }} />
        <Stack.Screen name="dil" options={{ title: c('Dil'), headerRight: () => null }} />
        <Stack.Screen name="izle" options={{ headerShown: false, presentation: 'fullScreenModal', animation: 'fade' }} />
      </Stack>
    </ThemeProvider>
  );
}
