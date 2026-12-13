// src/lib/dikte.ts
// Sesle yazma (dikte). Web'de tarayıcının Web Speech API'sini kullanır (Chrome, Edge, Safari); yeni paket gerekmez.
// Telefon uygulamasında (APK) bu API yoktur: orada düğme gizlenir, klavyenin kendi dikte mikrofonu kullanılır.
// Not: Tarayıcı, konuşmayı metne çevirmek için sesi kendi sunucusuna (Google veya Apple) gönderebilir.
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { DILLER, c, gecerliDiliAl } from '@/i18n/diller';

type TanimaSonucu = { isFinal: boolean; 0: { transcript: string } };
type TanimaOlayi = { resultIndex: number; results: ArrayLike<TanimaSonucu> };
type Tanima = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((olay: TanimaOlayi) => void) | null;
  onerror: ((olay: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type TanimaSinifi = new () => Tanima;

export function tanimaSinifi(): TanimaSinifi | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: TanimaSinifi; webkitSpeechRecognition?: TanimaSinifi };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const HATA_METINLERI: Record<string, string> = {
  'not-allowed': 'Mikrofon izni verilmedi. Tarayıcının adres çubuğundan mikrofona izin verin.',
  'service-not-allowed': 'Tarayıcı ses tanımaya izin vermiyor.',
  'no-speech': 'Ses algılanamadı. Mikrofona yakın konuşup tekrar deneyin.',
  'audio-capture': 'Mikrofon bulunamadı.',
  network: 'Ses tanıma için internet bağlantısı gerekiyor.',
};

/**
 * Sesle yazma kancası.
 * @param metniYaz Konuşma metne çevrildikçe çağrılır; `metin` o ana kadar söylenenlerin tamamıdır.
 */
export function useDikte(metniYaz: (metin: string) => void) {
  const [destek, setDestek] = useState(false);
  const [dinliyor, setDinliyor] = useState(false);
  const [hata, setHata] = useState('');
  const tanima = useRef<Tanima | null>(null);
  const geriCagri = useRef(metniYaz);

  useEffect(() => {
    geriCagri.current = metniYaz;
  }, [metniYaz]);

  // Destek, sayfa açıldıktan sonra kontrol edilir (web'de sunucu ve tarayıcı çıktısı aynı kalsın diye).
  useEffect(() => {
    const id = requestAnimationFrame(() => setDestek(tanimaSinifi() !== null));
    return () => {
      cancelAnimationFrame(id);
      tanima.current?.abort();
    };
  }, []);

  function baslat() {
    const Sinif = tanimaSinifi();
    if (!Sinif || dinliyor) return;
    const r = new Sinif();
    // Konuşma tanıma dili, uygulamanın seçili diline uyar.
    r.lang = DILLER.find((d) => d.id === gecerliDiliAl())?.konusma ?? 'tr-TR';
    r.interimResults = true; // konuşurken metin canlı olarak görünsün
    r.continuous = false; // kullanıcı susunca kendiliğinden durur
    r.onresult = (olay) => {
      let metin = '';
      for (let i = 0; i < olay.results.length; i++) metin += olay.results[i][0].transcript;
      geriCagri.current(metin.trim());
    };
    r.onerror = (olay) => {
      if (olay.error !== 'aborted') setHata(c(HATA_METINLERI[olay.error] ?? 'Ses tanıma şu an çalışmıyor.'));
    };
    r.onend = () => {
      setDinliyor(false);
      tanima.current = null;
    };
    setHata('');
    tanima.current = r;
    try {
      r.start();
      setDinliyor(true);
    } catch {
      setHata(c('Ses tanıma başlatılamadı.'));
      tanima.current = null;
    }
  }

  function durdur() {
    tanima.current?.stop();
  }

  return { destek, dinliyor, hata, baslat, durdur };
}
