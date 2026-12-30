// src/components/SesliRehber.tsx
// Görme engelliler için sesli rehber (web). Üst çubuktaki 🔊 düğmesiyle açılır.
// Okuma seçili dilde yapılır (Türkçe, İngilizce, Almanca, Rusça). Sesli komutlar (🎤) yalnızca Türkçede var;
// diğer dillerde Komut düğmesi ve Alt+K gösterilmez (komut sözcükleri yalnızca Türkçe yazıldı).
// - Sayfa açılınca yalnızca sayfanın başlığını söyler (ör. "Kampüs Sağlık Asistanı"); devamını okumaz.
// - Oku düğmesi / Alt+O / "oku" komutu: ekranda ne yazdığını ve nerede olduğunu okur (üst çubuk / ekran / aşağıda).
// - Tab tuşuyla bir düğmeye gelince o düğmeyi okur.
// - 🎤 Komut ile sesli komut alır: "oku", "dur", "geri", "kartlar", "yanık", "112", "yardım"…
// - Klavye: Alt+O oku, Alt+K komut ver, Esc sustur.
// Güvenlik: komutlar sabit kurallarla çözülür (yapay zekâ yok); 112 komutu aramaz, yalnızca onay penceresini açar.
import { usePathname, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { ara112 } from '@/lib/acil';
import { useAyarlar, useCeviri } from '@/lib/ayarlar';
import type { Dil } from '@/i18n/diller';
import { c as cevirDisarida } from '@/i18n/diller';
import { tanimaSinifi } from '@/lib/dikte';
import { KOMUT_LISTESI, komutuCoz } from '@/lib/sesliKomut';
import {
  REHBER_KIMLIGI,
  ekraniOkunacakHaleGetir,
  konus,
  ogeyiTarifEt,
  okumaDestegi,
  sayfaBasligi,
  sustur,
} from '@/lib/sesliOkuma';

const REHBER_ACILIS =
  'Sesli rehber açıldı. Her sayfa açıldığında sayfanın adını söyleyeceğim. Ekranda ne yazdığını duymak için Oku düğmesine ya da Alt artı O tuşlarına basın. Sesli komut için Komut düğmesine ya da Alt artı K tuşlarına basın. Komutları duymak için yardım deyin.';
const REHBER_ACILIS_KOMUTSUZ =
  'Sesli rehber açıldı. Her sayfa açıldığında sayfanın adını söyleyeceğim. Ekranda ne yazdığını duymak için Oku düğmesine ya da Alt artı O tuşlarına basın.';

/** Rehber açılınca söylenen cümle; sesli komut yalnızca Türkçede olduğu için diğer dillerde komutlardan bahsedilmez. */
export const rehberAcilisi = (dil: Dil) => (dil === 'tr' ? REHBER_ACILIS : cevirDisarida(REHBER_ACILIS_KOMUTSUZ));

export default function SesliRehber() {
  const t = useTheme();
  const router = useRouter();
  const yol = usePathname();
  const { dil, sesli } = useAyarlar();
  const c = useCeviri();
  const [destek, setDestek] = useState(false);
  const [dinliyor, setDinliyor] = useState(false);
  const [durum, setDurum] = useState('');
  const oncekiYol = useRef(yol);
  const etkin = destek && sesli;
  // Sesli komut sözcükleri (src/lib/sesliKomut.ts) yalnızca Türkçe.
  const komutVar = dil === 'tr';

  // Destek, sayfa açıldıktan sonra kontrol edilir (web'de sunucu ve tarayıcı çıktısı aynı kalsın diye).
  useEffect(() => {
    const id = requestAnimationFrame(() => setDestek(okumaDestegi()));
    return () => cancelAnimationFrame(id);
  }, []);

  function ekraniOku() {
    konus(ekraniOkunacakHaleGetir());
  }

  function isle(soylenen: string) {
    const k = komutuCoz(soylenen);
    setDurum(`Duyulan: ${soylenen}`);
    switch (k.tur) {
      case 'oku':
        return ekraniOku();
      case 'dur':
        return sustur();
      case 'yardim':
        return konus(KOMUT_LISTESI);
      case 'geri':
        konus('Geri dönülüyor.');
        return router.canGoBack() ? router.back() : router.replace('/');
      case 'git':
        konus(`${k.ad} açılıyor.`);
        return router.push(k.yol as never);
      case 'ara112':
        // Arama yapılmaz; yalnızca onay penceresi açılır, kararı kullanıcı verir.
        konus("112 için onay penceresi açılıyor. Aramak için Tamam'a, vazgeçmek için İptal'e basın.");
        setTimeout(ara112, 3500);
        return;
      default:
        return konus(`${soylenen}, anlaşılmadı. Komutları duymak için yardım deyin.`);
    }
  }

  function komutDinle() {
    const Sinif = tanimaSinifi();
    if (!Sinif) {
      konus('Bu tarayıcı sesli komutu desteklemiyor. Chrome, Edge ya da Safari kullanın.');
      return;
    }
    if (dinliyor) return;
    sustur(); // mikrofon uygulamanın kendi sesini duymasın
    const r = new Sinif();
    r.lang = 'tr-TR';
    r.interimResults = false;
    r.continuous = false;
    r.onresult = (olay) => {
      const son = olay.results[olay.results.length - 1];
      if (son?.isFinal) isle(son[0].transcript.trim());
    };
    r.onerror = (olay) => {
      if (olay.error === 'not-allowed') konus('Mikrofon izni verilmedi.');
      else if (olay.error === 'no-speech') konus('Ses duyulmadı. Tekrar deneyin.');
    };
    r.onend = () => setDinliyor(false);
    try {
      r.start();
      setDinliyor(true);
      setDurum('Dinliyorum… Komutunuzu söyleyin.');
    } catch {
      setDinliyor(false);
    }
  }

  // Sayfa değişince yalnızca yeni sayfanın başlığı söylenir; ekranın tamamı Oku ile okunur.
  useEffect(() => {
    if (!etkin || oncekiYol.current === yol) return;
    oncekiYol.current = yol;
    const id = setTimeout(() => konus(sayfaBasligi()), 900);
    return () => clearTimeout(id);
  }, [etkin, yol]);

  // Tab ile bir düğmeye gelince o düğme okunur; Alt+O / Alt+K / Esc kısayolları.
  useEffect(() => {
    if (!etkin) return;
    function odak(e: FocusEvent) {
      if (e.target instanceof Element) {
        const tarif = ogeyiTarifEt(e.target);
        if (tarif) konus(tarif);
      }
    }
    function tus(e: KeyboardEvent) {
      if (e.key === 'Escape') sustur();
      else if (e.altKey && e.code === 'KeyO') {
        e.preventDefault();
        ekraniOku();
      } else if (komutVar && e.altKey && e.code === 'KeyK') {
        e.preventDefault();
        komutDinle();
      }
    }
    document.addEventListener('focusin', odak);
    window.addEventListener('keydown', tus);
    return () => {
      document.removeEventListener('focusin', odak);
      window.removeEventListener('keydown', tus);
    };
  });

  // Rehber kapanınca okuma susar.
  useEffect(() => {
    if (!etkin) sustur();
  }, [etkin]);

  if (!etkin || yol === '/izle') return null;

  return (
    <View nativeID={REHBER_KIMLIGI} style={styles.kap} pointerEvents="box-none">
      {durum !== '' && (
        <View accessibilityLiveRegion="polite" style={[styles.durum, { backgroundColor: t.backgroundElement, borderColor: t.border }]}>
          <ThemedText style={styles.durumMetin} sabitBoyut>
            {durum}
          </ThemedText>
        </View>
      )}
      <View style={styles.satir}>
        <Dugme ikon="🔊" yazi={c('Oku')} etiket={c('Ekranı sesli oku')} onPress={ekraniOku} renk={t.primary} />
        <Dugme ikon="⏹" yazi={c('Dur')} etiket={c('Okumayı durdur')} onPress={sustur} renk="#374151" />
        {komutVar && (
          <Dugme
            ikon="🎤"
            yazi={dinliyor ? 'Dinliyor' : 'Komut'}
            etiket="Sesli komut ver"
            onPress={komutDinle}
            renk={dinliyor ? '#16A34A' : t.primary}
          />
        )}
      </View>
    </View>
  );
}

function Dugme({ ikon, yazi, etiket, onPress, renk }: { ikon: string; yazi: string; etiket: string; onPress: () => void; renk: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={etiket}
      style={({ pressed }) => [styles.dugme, { backgroundColor: renk, opacity: pressed ? 0.85 : 1 }]}>
      <ThemedText style={styles.dugmeIkon} sabitBoyut>
        {ikon}
      </ThemedText>
      <ThemedText style={styles.dugmeYazi} sabitBoyut>
        {yazi}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  kap: { position: 'absolute', right: 12, bottom: 16, alignItems: 'flex-end', gap: 8 },
  satir: { flexDirection: 'row', gap: 8 },
  durum: { maxWidth: 260, borderWidth: 1, borderRadius: 12, paddingVertical: 6, paddingHorizontal: 10 },
  durumMetin: { fontSize: 13, lineHeight: 18 },
  dugme: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 6px 18px rgba(0,0,0,0.25)',
  },
  dugmeIkon: { fontSize: 22, lineHeight: 26 },
  dugmeYazi: { color: '#FFFFFF', fontSize: 12, lineHeight: 15, fontWeight: '800' },
});
