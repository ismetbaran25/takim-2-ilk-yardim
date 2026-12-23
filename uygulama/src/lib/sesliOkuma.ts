// src/lib/sesliOkuma.ts
// Sesli rehberin okuma tarafı (yalnızca web). Seçili dilde okur (Türkçe, İngilizce, Almanca, Rusça); yeni paket gerekmez:
// tarayıcının kendi konuşma motoru (speechSynthesis) kullanılır. Ses cihazda üretilir, dışarı gönderilmez.
// Telefon uygulamasında (APK) bunun yerine telefonun ekran okuyucusu (TalkBack / VoiceOver) kullanılır.
import { Platform } from 'react-native';
import { DILLER, c, gecerliDiliAl, type Dil } from '@/i18n/diller';

/** Sesli rehberin kendi düğmeleri okunmasın diye bu kimlikle işaretlenir. */
export const REHBER_KIMLIGI = 'sesli-rehber';

export const okumaDestegi = () =>
  Platform.OS === 'web' && typeof window !== 'undefined' && 'speechSynthesis' in window;

/** Okunan metinden emoji ve süs işaretlerini atar (motor bunları "kırmızı daire" gibi okumasın). */
function temizle(s: string) {
  return s
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{20E3}]/gu, ' ')
    .replace(/[‹›▶■●•·→←↑↓]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Okuma hızı (Ayarlar → Sesli rehber ses hızı). AyarlarSaglayici günceller.
let hiz = 1;
export const sesHiziniAyarla = (h: number) => {
  hiz = h;
};

/** Uzun metni cümlelere böler (konus ile parça parça okunsun diye). */
export const cumlelereBol = (metin: string) =>
  metin
    .replace(/([.!?])\s+/g, '$1\n') // geriye bakan düzenli ifade eski Safari'de yok; bu yol her tarayıcıda çalışır
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

/** Bir parça hâlâ çok uzunsa (ör. noktasız uzun adım) virgül ve boşluklardan ~180 harflik parçalara böler. */
function kisalt(metin: string, sinir = 180): string[] {
  if (metin.length <= sinir) return [metin];
  const sonuc: string[] = [];
  let kalan = metin;
  while (kalan.length > sinir) {
    let kes = Math.max(kalan.lastIndexOf(', ', sinir), kalan.lastIndexOf('; ', sinir), kalan.lastIndexOf(': ', sinir));
    if (kes < sinir / 3) kes = kalan.lastIndexOf(' ', sinir);
    if (kes <= 0) kes = sinir;
    sonuc.push(kalan.slice(0, kes + 1).trim());
    kalan = kalan.slice(kes + 1).trim();
  }
  if (kalan) sonuc.push(kalan);
  return sonuc;
}

// Okuma zinciri. Parçalar tarayıcıya tek seferde verilmez: biri bitince sıradaki başlatılır.
// Neden: Chrome ~15 sn'yi geçen parçada sessizce kesilip tüm sırayı düşürüyor; Safari de sıradaki parçalar
// bellekten silinince okumayı yarıda bırakıyor. Okunan parça `tutulan`da tutulur ki silinmesin.
let kusak = 0;
const tutulan: { u: SpeechSynthesisUtterance | null } = { u: null };

/**
 * Metni seçili dilde (ya da verilen dilde) okur. Parçalar sırayla, biri bitince öteki okunur;
 * uzun parçalar cümlelere bölünür (uzun metinler tarayıcıda yarıda kesilmesin diye).
 * @param bitince Okuma bitince ya da durdurulunca çağrılır (ör. "Durdur" düğmesini geri "Sesli oku" yapmak için).
 * @param dil Okuma dili; verilmezse uygulamanın seçili dili. Ör. asistanın Türkçe gelen yanıtı Türkçe sesle okunur.
 */
export function konus(parcalar: string | string[], bitince?: () => void, dil: Dil = gecerliDiliAl()) {
  if (!okumaDestegi()) return;
  const s = window.speechSynthesis;
  const benim = ++kusak;
  s.cancel();
  const kod = DILLER.find((d) => d.id === dil)?.konusma ?? 'tr-TR';
  const ses = s.getVoices().find((v) => v.lang.toLowerCase().startsWith(dil));
  const kuyruk = (Array.isArray(parcalar) ? parcalar : [parcalar])
    .flatMap((p) => cumlelereBol(temizle(p)))
    .flatMap((p) => kisalt(p));
  let i = 0;
  let bitti = false;
  const bitir = () => {
    if (bitti) return;
    bitti = true;
    bitince?.();
  };

  function sirdaki() {
    if (benim !== kusak) return bitir(); // araya yeni okuma ya da Dur girdi
    if (i >= kuyruk.length) return bitir();
    const u = new SpeechSynthesisUtterance(kuyruk[i++]);
    u.lang = kod;
    if (ses) u.voice = ses;
    u.rate = hiz;
    u.onend = sirdaki;
    u.onerror = (e) => (e.error === 'interrupted' || e.error === 'canceled' ? bitir() : sirdaki());
    tutulan.u = u;
    s.speak(u);
  }
  // cancel()'dan hemen sonra verilen ilk parçayı bazı tarayıcılar yutuyor; kısa bir bekleme bunu önler.
  setTimeout(sirdaki, 60);
}

export function sustur() {
  kusak++;
  tutulan.u = null;
  if (okumaDestegi()) window.speechSynthesis.cancel();
}

const ETKILESIMLI =
  'a, button, input, textarea, select, [role="button"], [role="link"], [role="switch"], [role="checkbox"], [role="radio"], [role="tab"]';

/** Düğme, bağlantı, anahtar veya yazı kutusunu sesli tarif eder: "Kartlar, düğme". */
export function ogeyiTarifEt(el: Element): string {
  const etiket = el.getAttribute('aria-label') ?? '';
  const rol = el.getAttribute('role') ?? el.tagName.toLowerCase();
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    const ad = temizle(etiket || el.placeholder || '');
    const yazilan = temizle(el.value);
    return `${ad}, ${c('yazı kutusu')}, ${yazilan ? c('yazılan: {metin}', { metin: yazilan }) : c('boş')}`;
  }
  const ad = temizle(etiket || (el as HTMLElement).innerText || '');
  if (!ad) return '';
  if (rol === 'switch' || rol === 'checkbox') {
    return `${ad}, ${c('anahtar')}, ${el.getAttribute('aria-checked') === 'true' ? c('açık') : c('kapalı')}`;
  }
  return `${ad}, ${c('düğme')}`;
}

type Bolge = 'ust' | 'ekran' | 'asagi' | 'yukari';

type Oge = { bolge: Bolge; metin: string; dugme: boolean };

function ogeleriTopla(): Oge[] {
  if (!okumaDestegi() || typeof document === 'undefined') return [];
  const ogeler: Oge[] = [];
  const yukseklik = window.innerHeight;

  function bolgesi(r: DOMRect, kaydirmaIcinde: boolean): Bolge {
    if (!kaydirmaIcinde) return 'ust';
    if (r.bottom <= 0) return 'yukari';
    if (r.top >= yukseklik) return 'asagi';
    return 'ekran';
  }

  function ekle(bolge: Bolge, metin: string, dugme = false) {
    const t = temizle(metin);
    if (!t || /^[\s\p{P}\p{S}]*$/u.test(t)) return;
    const son = ogeler[ogeler.length - 1];
    if (son && son.metin === t) return;
    ogeler.push({ bolge, metin: t, dugme });
  }

  function gez(dugum: Node, kaydirmaIcinde: boolean) {
    if (dugum.nodeType === Node.TEXT_NODE) {
      const ebeveyn = dugum.parentElement;
      if (ebeveyn && dugum.textContent?.trim()) {
        ekle(bolgesi(ebeveyn.getBoundingClientRect(), kaydirmaIcinde), dugum.textContent);
      }
      return;
    }
    if (!(dugum instanceof HTMLElement)) return;
    if (dugum.id === REHBER_KIMLIGI || dugum.getAttribute('aria-hidden') === 'true') return;
    if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'IFRAME', 'svg'].includes(dugum.tagName)) return;
    const stil = getComputedStyle(dugum);
    if (stil.display === 'none' || stil.visibility === 'hidden') return;

    if (dugum.matches(ETKILESIMLI)) {
      ekle(bolgesi(dugum.getBoundingClientRect(), kaydirmaIcinde), ogeyiTarifEt(dugum), true);
      return; // düğmenin içindeki yazılar ayrıca okunmaz
    }
    const kaydirma = kaydirmaIcinde || stil.overflowY === 'auto' || stil.overflowY === 'scroll';
    dugum.childNodes.forEach((n) => gez(n, kaydirma));
  }

  gez(document.body, false);
  return ogeler;
}

/** Sayfanın başlığı (üst çubuktaki yazı), ör. "Kampüs Sağlık Asistanı". Sayfa açılınca yalnızca bu okunur. */
export function sayfaBasligi(): string {
  return ogeleriTopla().find((o) => o.bolge === 'ust' && !o.dugme)?.metin ?? '';
}

/**
 * Ekranda görünen sayfanın tamamını okunacak parçalara çevirir ve yerini söyler (Oku düğmesi, Alt+O, "oku" komutu).
 * Arkadaki sayfalar web'de display:none olduğu için otomatik olarak atlanır.
 */
export function ekraniOkunacakHaleGetir(): string[] {
  const ogeler = ogeleriTopla();

  const BASLIKLAR: Record<Bolge, string> = {
    ust: c('Üst çubukta:'),
    yukari: c('Yukarıda, kaydırıp geçtiğiniz kısımda:'),
    ekran: c('Ekranda:'),
    asagi: c('Aşağı kaydırınca:'),
  };
  const parcalar: string[] = [];
  for (const b of ['ust', 'yukari', 'ekran', 'asagi'] as Bolge[]) {
    const grup = ogeler.filter((o) => o.bolge === b);
    if (grup.length === 0) continue;
    parcalar.push(BASLIKLAR[b]);
    for (const o of grup) parcalar.push(o.metin);
  }
  return parcalar;
}
