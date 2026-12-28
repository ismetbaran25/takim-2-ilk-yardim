// src/lib/anaEkran.ts
// Yalnızca web: "Ana ekrana ekle" bilgileri (uygulama bilgisi dosyası public/manifest.webmanifest, iPhone simgesi,
// kırmızı tema rengi). Telefonda ana ekrandan açılınca tarayıcı çubukları olmadan, uygulama gibi açılır.
// Etiketler sayfa açıldıktan sonra eklenir: özel bir HTML iskeleti (+html.tsx) sunucuda sayfa stillerini
// düşürdüğü için kullanılmadı. Safari "Ana Ekrana Ekle" derken sayfanın o anki hâlini okur.
import { Platform } from 'react-native';

const ETIKETLER: { etiket: 'link' | 'meta'; nitelik: Record<string, string> }[] = [
  { etiket: 'link', nitelik: { rel: 'manifest', href: '/manifest.webmanifest' } },
  { etiket: 'link', nitelik: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' } },
  { etiket: 'meta', nitelik: { name: 'theme-color', content: '#B91C1C' } },
  { etiket: 'meta', nitelik: { name: 'apple-mobile-web-app-capable', content: 'yes' } },
  { etiket: 'meta', nitelik: { name: 'mobile-web-app-capable', content: 'yes' } },
  { etiket: 'meta', nitelik: { name: 'apple-mobile-web-app-title', content: 'Kampüs Sağlık' } },
];

export function anaEkranBilgileriniEkle() {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;
  for (const { etiket, nitelik } of ETIKETLER) {
    const anahtar = etiket === 'link' ? `link[rel="${nitelik.rel}"]` : `meta[name="${nitelik.name}"]`;
    if (document.head.querySelector(anahtar)) continue;
    const el = document.createElement(etiket);
    for (const [k, v] of Object.entries(nitelik)) el.setAttribute(k, v);
    document.head.appendChild(el);
  }
}
