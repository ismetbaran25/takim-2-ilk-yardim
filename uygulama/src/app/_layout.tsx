// Tüm sayfaların ortak çerçevesi.
// Stack: her sayfa üstte başlık ve "geri" düğmesiyle açılır.
// src/app içine eklenen her dosya (ör. kartlar.tsx) kendiliğinden bir sayfa olur.
// Sayfa başlığını değiştirmek için aşağıya <Stack.Screen name="..." options={{ title: '...' }} /> ekleyin.
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useColorScheme } from 'react-native';
import { Colors } from '@/constants/theme';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const t = Colors[colorScheme === 'dark' ? 'dark' : 'light'];
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: t.background },
          headerTintColor: t.primary,
          headerTitleStyle: { color: t.text, fontWeight: '700' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: t.background },
        }}>
        <Stack.Screen name="index" options={{ title: 'Kampüs Sağlık Asistanı' }} />
        <Stack.Screen name="sor" options={{ title: 'Soru Sor' }} />
      </Stack>
    </ThemeProvider>
  );
}
