// src/components/KameraCek.web.tsx
// Web: tarayıcının kamerasını açar (getUserMedia), fotoğraf çeker. Kamera yoksa ya da izin verilmezse
// "Fotoğraf seç" ile dosyadan seçilir (telefonda bu da doğrudan kamerayı açar). Yeni paket gerekmez.
// Fotoğraf en fazla 1024 piksele küçültülüp JPEG'e çevrilir: dosya küçülür, konum (EXIF) bilgisi silinir.
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { useCeviri } from '@/lib/ayarlar';

type Props = { onCek: (jpegDataUrl: string) => void };

const EN_BUYUK = 1024;

function kucult(kaynak: CanvasImageSource, w: number, h: number) {
  const oran = Math.min(1, EN_BUYUK / Math.max(w, h));
  const tuval = document.createElement('canvas');
  tuval.width = Math.round(w * oran);
  tuval.height = Math.round(h * oran);
  tuval.getContext('2d')?.drawImage(kaynak, 0, 0, tuval.width, tuval.height);
  return tuval.toDataURL('image/jpeg', 0.8);
}

export default function KameraCek({ onCek }: Props) {
  const t = useTheme();
  const c = useCeviri();
  const video = useRef<HTMLVideoElement | null>(null);
  const dosya = useRef<HTMLInputElement | null>(null);
  const [akis, setAkis] = useState<MediaStream | null>(null);
  const [hata, setHata] = useState('');

  // Akış başlayınca görüntüyü video öğesine bağla; ekrandan çıkınca kamerayı kapat.
  useEffect(() => {
    if (akis && video.current) {
      video.current.srcObject = akis;
      video.current.play().catch(() => {});
    }
    return () => akis?.getTracks().forEach((iz) => iz.stop());
  }, [akis]);

  async function kamerayiAc() {
    setHata('');
    if (!navigator.mediaDevices?.getUserMedia) {
      dosya.current?.click();
      return;
    }
    try {
      const a = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      setAkis(a);
    } catch {
      setHata(c('Kameraya erişilemedi. Tarayıcıdan kamera izni verin ya da "Fotoğraf seç" ile yükleyin.'));
    }
  }

  function cek() {
    const v = video.current;
    if (!v || !v.videoWidth) return;
    onCek(kucult(v, v.videoWidth, v.videoHeight));
    setAkis(null);
  }

  function dosyaSecildi(e: { target: HTMLInputElement }) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (!f.type.startsWith('image/')) {
      setHata(c('Lütfen bir fotoğraf seçin.'));
      return;
    }
    const url = URL.createObjectURL(f);
    const img = new window.Image();
    img.onload = () => {
      onCek(kucult(img, img.naturalWidth, img.naturalHeight));
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      setHata(c('Fotoğraf açılamadı.'));
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }

  return (
    <View style={styles.kap}>
      {akis ? (
        <View style={styles.kameraKutu}>
          <video ref={video} playsInline muted style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          <View style={styles.kameraAlt}>
            <Pressable onPress={() => setAkis(null)} accessibilityRole="button" style={styles.ikincil}>
              <ThemedText style={styles.ikincilMetin}>{c('Vazgeç')}</ThemedText>
            </Pressable>
            <Pressable onPress={cek} accessibilityRole="button" accessibilityLabel={c('Fotoğraf çek')} style={styles.deklansor}>
              <View style={styles.deklansorIc} />
            </Pressable>
            <View style={styles.bosluk} />
          </View>
        </View>
      ) : (
        <View style={styles.dugmeler}>
          <Pressable
            onPress={kamerayiAc}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.ana,
              { backgroundColor: t.primary, backgroundImage: t.gradient, boxShadow: t.buttonShadow, transform: [{ scale: pressed ? 0.97 : 1 }] },
            ]}>
            <ThemedText style={[styles.anaMetin, { color: t.onPrimary }]}>{c('📷  Kamerayı aç')}</ThemedText>
          </Pressable>
          <Pressable
            onPress={() => dosya.current?.click()}
            accessibilityRole="button"
            style={[styles.ikinciDugme, { borderColor: t.primaryBorder, backgroundColor: t.primarySoft }]}>
            <ThemedText style={[styles.ikinciMetin, { color: t.primaryText }]}>{c('🖼️  Fotoğraf seç')}</ThemedText>
          </Pressable>
        </View>
      )}
      {hata !== '' && <ThemedText style={[styles.hata, { color: t.danger }]}>{hata}</ThemedText>}
      <input ref={dosya} type="file" accept="image/*" capture="environment" onChange={dosyaSecildi} style={{ display: 'none' }} />
    </View>
  );
}

const styles = StyleSheet.create({
  kap: { gap: 10 },
  dugmeler: { gap: 10 },
  ana: { borderRadius: 16, paddingVertical: 16, alignItems: 'center' },
  anaMetin: { fontSize: 17, fontWeight: '800' },
  ikinciDugme: { borderRadius: 16, borderWidth: 1, paddingVertical: 12, alignItems: 'center' },
  ikinciMetin: { fontSize: 15, fontWeight: '700' },
  kameraKutu: { width: '100%', aspectRatio: 3 / 4, borderRadius: 20, overflow: 'hidden', backgroundColor: '#000' },
  kameraAlt: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 18,
    backgroundImage: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.6) 100%)',
  },
  ikincil: { width: 80, paddingVertical: 8 },
  ikincilMetin: { color: '#fff', fontWeight: '700' },
  deklansor: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 4,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deklansorIc: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#fff' },
  bosluk: { width: 80 },
  hata: { fontSize: 13.5, lineHeight: 19, fontWeight: '600' },
});
