// src/components/ReelOynatici.web.tsx
// Web: YouTube'un gizlilik odaklı (youtube-nocookie) gömülü oynatıcısı. Yeni paket gerekmez.
// Oynat/duraklat ve ses, YouTube'un oynatıcı komutlarıyla (postMessage) kontrol edilir.
// Kaydırma ve dokunma, oynatıcının üstündeki şeffaf katmanda yakalanır (bkz. src/app/izle.tsx).
import { useEffect, useRef } from 'react';

const OYNATICI_KOKENI = 'https://www.youtube-nocookie.com';

type Props = { videoId: string; baslik: string; oynat: boolean; sessiz: boolean };

export default function ReelOynatici({ videoId, baslik, oynat, sessiz }: Props) {
  const cerceve = useRef<HTMLIFrameElement | null>(null);

  function komut(func: string) {
    // Güvenlik: komut yalnızca YouTube oynatıcısının adresine gönderilir ('*' yerine).
    cerceve.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args: [] }), OYNATICI_KOKENI);
  }

  useEffect(() => {
    komut(oynat ? 'playVideo' : 'pauseVideo');
  }, [oynat]);

  useEffect(() => {
    komut(sessiz ? 'mute' : 'unMute');
  }, [sessiz]);

  // Tarayıcılar sesli otomatik oynatmaya izin vermediği için video sessiz başlar; ses düğmesiyle açılır.
  const src =
    `${OYNATICI_KOKENI}/embed/${encodeURIComponent(videoId)}` +
    `?autoplay=1&mute=1&playsinline=1&loop=1&playlist=${encodeURIComponent(videoId)}&controls=0&rel=0&modestbranding=1&enablejsapi=1`;

  function yuklendi() {
    // Oynatıcı hazır olunca mevcut ses/oynatma durumunu uygula.
    setTimeout(() => {
      komut(sessiz ? 'mute' : 'unMute');
      komut(oynat ? 'playVideo' : 'pauseVideo');
    }, 400);
  }

  return (
    <iframe
      ref={cerceve}
      src={src}
      title={baslik}
      allow="autoplay; encrypted-media; picture-in-picture"
      referrerPolicy="strict-origin-when-cross-origin"
      onLoad={yuklendi}
      style={{ border: 0, width: '100%', height: '100%', display: 'block', backgroundColor: '#000' }}
    />
  );
}
