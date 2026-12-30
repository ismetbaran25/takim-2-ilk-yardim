// Tüm sayfaların ortak çerçevesi.
// Stack: her sayfa üstte başlık ve "geri" düğmesiyle açılır.
// src/app içine eklenen her dosya (ör. kartlar.tsx) kendiliğinden bir sayfa olur.
// Sayfa başlığını değiştirmek için aşağıya <Stack.Screen name="..." options={{ title: c('Başlık') }} /> ekleyin (c: çeviri, src/i18n).
import { useContext, useEffect } from 'react';
import { DarkTheme, DefaultTheme, Link, Stack, ThemeProvider, useRouter } from 'expo-router';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { Platform, Pressable, Text, useWindowDimensions, View, type TextStyle } from 'react-native';
import SesliRehber, { rehberAcilisi } from '@/components/SesliRehber';
import { YaziTipiHazir } from '@/components/themed-text';
import { BaslikYazisi } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { AyarlarSaglayici, useAyarlar, useCeviri, useKoyuMod, useYaziOlcegi } from '@/lib/ayarlar';
import { anaEkranBilgileriniEkle } from '@/lib/anaEkran';
import { konus } from '@/lib/sesliOkuma';

// İlk yardım teması: kırmızı başlık çubuğu, beyaz yazı. Koyu mod Ayarlar'dan açılır.

// Her ekranın sol üstündeki "‹ Geri" düğmesi: bir önceki ekrana döner.
// Sayfa doğrudan bağlantıyla açıldıysa (geride ekran yoksa) ana sayfaya gider.
function GeriDugmesi() {
  const router = useRouter();
  const c = useCeviri();
  return (
    <Pressable
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      accessibilityRole="button"
      accessibilityLabel={c('Geri')}
      hitSlop={8}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
        paddingVertical: 6,
        paddingLeft: 4,
        paddingRight: 12,
        marginLeft: 4,
        borderRadius: 999,
        backgroundColor: pressed ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.16)',
      })}>
      <Text style={{ color: '#FFFFFF', fontSize: 24, lineHeight: 26, fontWeight: '700', marginTop: -2 }}>‹</Text>
      <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '700' }}>{c('Geri')}</Text>
    </Pressable>
  );
}

// 🔊 Sesli rehber düğmesi (görme engelliler için; web, her dilde). Açınca ekran seçili dilde sesli okunur
// (src/components/SesliRehber.tsx). Sesli komutlar yalnızca Türkçede.
function SesliRehberDugmesi() {
  const { dil, sesli, sesliSec } = useAyarlar();
  const c = useCeviri();
  if (Platform.OS !== 'web') return null;
  return (
    <Pressable
      onPress={() => {
        sesliSec(!sesli);
        konus(sesli ? c('Sesli rehber kapatıldı.') : rehberAcilisi(dil));
      }}
      accessibilityRole="switch"
      accessibilityState={{ checked: sesli }}
      accessibilityLabel={c('Sesli rehber, görme engelliler için')}
      hitSlop={8}
      style={{
        paddingHorizontal: 5,
        paddingVertical: 2,
        borderRadius: 999,
        backgroundColor: sesli ? 'rgba(255,255,255,0.3)' : 'transparent',
      }}>
      <Text style={{ fontSize: 20, lineHeight: 24 }}>{sesli ? '🔊' : '🔈'}</Text>
    </Pressable>
  );
}

// Üst çubuk başlığı: sağdaki düğmelere (SSS, 🔈, 🌐, ⚙️) ve soldaki Geri düğmesine yer kalsın diye
// genişliği sınırlanır; sığmayan başlık "…" ile kısalır (dar telefonlarda düğmelerin altına girmesin).
// Sağdaki düğmelerin yaklaşık genişliği (px): SSS hapı ~62, her simge ~32, boşluklar dahil.
const SAG = { hepsi: 176, sssYok: 114, ayarlarYok: 144, yok: 16 } as const;
const GERI_DUGMESI = 96;
function UstBaslik({
  children,
  stil,
  sag = SAG.hepsi,
  geriVar = true,
}: {
  children: string;
  stil: TextStyle;
  sag?: number;
  geriVar?: boolean;
}) {
  const { width } = useWindowDimensions();
  const pay = sag + (geriVar ? GERI_DUGMESI : 16);
  // Web'de genişlik CSS ile hesaplanır: sunucuda ekran genişliği bilinmediği için sayı kullanılırsa
  // sayfa ilk açılırken başlık gereğinden kısa görünürdü.
  const enFazla = (Platform.OS === 'web' ? `calc(100vw - ${pay}px)` : Math.max(96, width - pay)) as TextStyle['maxWidth'];
  return (
    <Text numberOfLines={1} style={[stil, { maxWidth: enFazla }]}>
      {children}
    </Text>
  );
}

// Her ekranın sağ üstündeki SSS, 🔊 Sesli rehber, 🌐 Dil ve ⚙️ Ayarlar düğmeleri.
function UstDugmeler({ ayarlarDahil = true, sssDahil = true }: { ayarlarDahil?: boolean; sssDahil?: boolean }) {
  const c = useCeviri();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {sssDahil && (
        <Link href="/sss" asChild>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={c('Sık sorulan sorular')}
            hitSlop={8}
            style={{
              marginRight: 2,
              paddingHorizontal: 6,
              paddingVertical: 3,
              borderRadius: 999,
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.55)',
            }}>
            {/* Beyaz daire içinde "?" (kırmızı ❓ emojisi kırmızı çubukta görünmüyordu); kısaltma her dilde ayrı: SSS / FAQ / ЧаВо */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
              <View
                style={{
                  width: 15,
                  height: 15,
                  borderRadius: 8,
                  backgroundColor: '#FFFFFF',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <Text style={{ color: '#B91C1C', fontSize: 11, lineHeight: 13, fontWeight: '900' }}>?</Text>
              </View>
              <Text style={{ color: '#FFFFFF', fontSize: 13, lineHeight: 18, fontWeight: '800', letterSpacing: 0.3 }}>{c('SSS')}</Text>
            </View>
          </Pressable>
        </Link>
      )}
      <SesliRehberDugmesi />
      <Link href="/dil" asChild>
        <Pressable accessibilityRole="button" accessibilityLabel={c('Dil / Language')} hitSlop={8} style={{ paddingHorizontal: 5 }}>
          <Text style={{ fontSize: 20, lineHeight: 24 }}>🌐</Text>
        </Pressable>
      </Link>
      {ayarlarDahil && (
        <Link href="/ayarlar" asChild>
          <Pressable accessibilityRole="button" accessibilityLabel={c('Ayarlar')} hitSlop={8} style={{ paddingHorizontal: 5 }}>
            <Text style={{ fontSize: 20, lineHeight: 24 }}>⚙️</Text>
          </Pressable>
        </Link>
      )}
    </View>
  );
}

export default function RootLayout() {
  // Tanıtım sitesiyle aynı başlık yazı tipi; yüklenene kadar sistem yazı tipi görünür (sayfa beklemez).
  const [yaziTipi] = useFonts({
    [BaslikYazisi.kalin]: require('../../assets/fonts/PlusJakartaSans-Bold.ttf'),
    [BaslikYazisi.ekstra]: require('../../assets/fonts/PlusJakartaSans-ExtraBold.ttf'),
  });
  // "Ana ekrana ekle" için simge, tema rengi ve uygulama bilgisi (yalnızca web).
  useEffect(anaEkranBilgileriniEkle, []);
  return (
    <AyarlarSaglayici>
      <YaziTipiHazir.Provider value={yaziTipi}>
        <Gezinti />
      </YaziTipiHazir.Provider>
    </AyarlarSaglayici>
  );
}

function Gezinti() {
  const olcek = useYaziOlcegi();
  const koyu = useKoyuMod();
  const t = useTheme();
  const c = useCeviri();
  const { dil, okunakli } = useAyarlar();
  const hazir = useContext(YaziTipiHazir);
  const baslikYazisi = hazir && dil !== 'ru' && !okunakli ? { fontFamily: BaslikYazisi.ekstra, fontWeight: 'normal' as const } : { fontWeight: '700' as const };
  const baslikStili: TextStyle = { color: t.onPrimary, ...baslikYazisi, fontSize: Math.round(17 * olcek) };
  return (
    <ThemeProvider value={koyu ? DarkTheme : DefaultTheme}>
      <StatusBar style="light" />
      <View style={{ flex: 1 }}>
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: t.header },
            // Tanıtım sitesindeki gibi kırmızı geçişli üst çubuk, altında hafif kırmızı ışıltı.
            headerBackground: () => (
              <View style={{ flex: 1, backgroundColor: t.header, backgroundImage: t.headerGradient, boxShadow: t.buttonShadow }} />
            ),
            headerTintColor: t.onPrimary,
            headerTitle: ({ children }) => <UstBaslik stil={baslikStili}>{children}</UstBaslik>,
            headerRight: () => <UstDugmeler />,
            headerLeft: () => <GeriDugmesi />,
            headerBackVisible: false,
            headerShadowVisible: false,
            contentStyle: { backgroundColor: t.background },
            // Telefonda ekranlar sağdan kayarak açılır (web'de içerik zaten yumuşakça belirir).
            animation: 'slide_from_right',
          }}>
          <Stack.Screen
            name="index"
            options={{
              title: c('Kampüs Sağlık Asistanı'),
              headerLeft: () => null,
              headerTitle: ({ children }) => (
                <UstBaslik stil={baslikStili} geriVar={false}>
                  {children}
                </UstBaslik>
              ),
            }}
          />
          <Stack.Screen name="sor" options={{ title: c('Soru Sor') }} />
          <Stack.Screen name="videolar" options={{ title: c('Videolar') }} />
          <Stack.Screen name="duyurular" options={{ title: c('Duyurular') }} />
          <Stack.Screen name="saglik-birimi" options={{ title: c('Sağlık Birimi') }} />
          <Stack.Screen name="agri-haritasi" options={{ title: c('Ağrı Haritası') }} />
          <Stack.Screen name="reels" options={{ title: c('Reels') }} />
        <Stack.Screen name="oyunlar" options={{ title: c('Oyunlar') }} />
          <Stack.Screen name="canta-kontrol" options={{ title: c('Çanta Kontrolü') }} />
          <Stack.Screen name="saglik-karti" options={{ title: c('Sağlık Kartım') }} />
          <Stack.Screen name="saglik-kuruluslari" options={{ title: c('Sağlık Kuruluşları') }} />
          <Stack.Screen
            name="sss"
            options={{
              title: c('Sık sorulan sorular'),
              headerRight: () => <UstDugmeler sssDahil={false} />,
              headerTitle: ({ children }) => (
                <UstBaslik stil={baslikStili} sag={SAG.sssYok}>
                  {children}
                </UstBaslik>
              ),
            }}
          />
          <Stack.Screen
            name="ayarlar"
            options={{
              title: c('Ayarlar'),
              headerRight: () => <UstDugmeler ayarlarDahil={false} />,
              headerTitle: ({ children }) => (
                <UstBaslik stil={baslikStili} sag={SAG.ayarlarYok}>
                  {children}
                </UstBaslik>
              ),
            }}
          />
          <Stack.Screen
            name="dil"
            options={{
              title: c('Dil'),
              headerRight: () => null,
              headerTitle: ({ children }) => (
                <UstBaslik stil={baslikStili} sag={SAG.yok}>
                  {children}
                </UstBaslik>
              ),
            }}
          />
          <Stack.Screen name="izle" options={{ headerShown: false, presentation: 'fullScreenModal', animation: 'fade' }} />
        </Stack>
        <SesliRehber />
      </View>
    </ThemeProvider>
  );
}
