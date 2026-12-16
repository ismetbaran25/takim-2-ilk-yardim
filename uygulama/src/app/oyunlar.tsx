// src/app/oyunlar.tsx
// Eğitici oyunlar (web sitesindeki oyunlara benzer). Sorular ilk yardım kartlarından üretilir (src/lib/oyunlar.ts);
// kartlarda olmayan hiçbir tıbbi bilgi gösterilmez. Yanlış cevapta "Neden yanlış?" açıklaması da karttan gelir
// (kartın asıl cümlesi ve doğru adımlar). Durumlar kısa kampüs sahneleriyle anlatılır (src/data/oyunSenaryolari.ts).
// 1) Yapılır mı, yapılmaz mı? — 10 cümle; seri yapınca ❤️ hızlanır, en iyi seri bu cihazda hatırlanır.
// 2) Sen olsan ne yapardın? — 5 durum; 3 seçenekten doğru davranışı bul.
// 3) Hikâye oyunu — sahne sahne karar verilen seçimli hikâyeler (src/components/HikayeOyunu.tsx).
// Ciddi vaka kartından gelen soruda yanlış cevap verilirse 112'yi ara kutusu çıkar (src/components/Oyun112.tsx).
// Sorunun kartında görseli olan bir adım varsa (src/data/gorseller.ts), cevaptan sonra eğitici görsel gösterilir.
import { Link, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { Belir, BolumBasligi, Ekran, Etiket, GradientDugme, Panel } from '@/components/arayuz';
import HikayeOyunu from '@/components/HikayeOyunu';
import KartGorseli from '@/components/KartGorseli';
import OyunKarnesi, { HataSatiri } from '@/components/OyunKarnesi';
import Oyun112, { ciddiKart } from '@/components/Oyun112';
import { ThemedText } from '@/components/themed-text';
import Uyari from '@/components/Uyari';
import { adimGorseli } from '@/data/gorseller';
import { useTheme } from '@/hooks/use-theme';
import { useAyarlar, useCeviri } from '@/lib/ayarlar';
import { hataKaydet, seriKaydet, vakaTamKaydet, type Hata } from '@/lib/oyunIlerleme';
import { ifadeler, ifadeyiCevir, karistir, vakaSorulari, vakayiCevir, type Ifade, type VakaSorusu } from '@/lib/oyunlar';

const OYUN_TURLERI = ['yapilir', 'vaka', 'hikaye'] as const;
type OyunTuru = (typeof OYUN_TURLERI)[number];

const SERI_ANAHTAR = 'kampus-saglik:oyun-en-iyi-seri';
const TUR_UZUNLUGU = 10;
const VAKA_SAYISI = 5;

function depo(): Storage | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Yarısı "yapılır", yarısı "yapılmaz" olan karışık bir tur; aynı cümle iki kez gelmez. */
function yeniTur(): Ifade[] {
  const tekil = (liste: Ifade[]) => liste.filter((x, i) => liste.findIndex((y) => y.metin === x.metin) === i);
  const hepsi = ifadeler();
  const yarim = TUR_UZUNLUGU / 2;
  return karistir([
    ...karistir(tekil(hepsi.filter((x) => x.yapilir))).slice(0, yarim),
    ...karistir(tekil(hepsi.filter((x) => !x.yapilir))).slice(0, yarim),
  ]);
}

/** Sorunun kartındaki görsel (önce sorulan adımın görseli, yoksa kartın görselli ilk adımı). */
function soruGorseli(kartId: string, adimSayisi: number, adimNo?: number) {
  const adimlar = Array.from({ length: adimSayisi }, (_, i) => i + 1);
  if (adimNo) adimlar.unshift(adimNo);
  for (const n of adimlar) {
    const g = adimGorseli(kartId, n);
    if (g) return g;
  }
  return undefined;
}

function KartBaglantisi({ id, ad }: { id: string; ad: string }) {
  const t = useTheme();
  const c = useCeviri();
  return (
    <Link href={{ pathname: '/cards/[id]', params: { id } }} asChild>
      <Pressable accessibilityRole="link">
        <ThemedText style={[styles.kartLink, { color: t.primaryText }]}>{c('📇  Kartı aç: {ad} ›', { ad })}</ThemedText>
      </Pressable>
    </Link>
  );
}

/**
 * Yanlış cevapta gösterilen açıklama. Tamamı karttan gelir:
 * - yapılmaması gereken bir şey seçildiyse kartın "Ne yapılmaz" cümlesi,
 * - doğru bir adım reddedildiyse adımın karttaki sırası,
 * ardından kartın doğru adımları (ilgili adım vurgulanır).
 */
function NedenYanlis({ kartId, adimlar, kaynak, adimNo }: { kartId: string; adimlar: string[]; kaynak?: string; adimNo?: number }) {
  const t = useTheme();
  const c = useCeviri();
  const gorsel = soruGorseli(kartId, adimlar.length, adimNo);
  return (
    <View style={[styles.neden, { borderColor: t.border, backgroundColor: t.backgroundElement }]}>
      <ThemedText style={styles.nedenBaslik}>{c('❓  Neden yanlış?')}</ThemedText>
      {kaynak ? (
        <ThemedText style={styles.nedenMetin}>
          {c('İlk yardım kartının "Ne yapılmaz" bölümünde şöyle yazıyor:')} <ThemedText style={styles.kalin}>“{kaynak}”</ThemedText>
        </ThemedText>
      ) : (
        <ThemedText style={styles.nedenMetin}>
          {c('Bu, ilk yardım kartının "Ne yapılır" bölümündeki {n}. adım; yani yapılması gereken bir şey.', { n: adimNo ?? 0 })}
        </ThemedText>
      )}
      <ThemedText style={[styles.nedenAlt, { color: t.success }]}>{c('✅  Kartta doğrusu:')}</ThemedText>
      {adimlar.map((a, i) => (
        <ThemedText key={i} style={[styles.nedenAdim, i + 1 === adimNo && { fontWeight: '800', color: t.success }]}>
          {i + 1}. {a}
        </ThemedText>
      ))}
      {gorsel && <KartGorseli gorsel={gorsel} enFazla={220} />}
    </View>
  );
}

/** Doğru cevaptan sonra, kartta görsel varsa onu gösterir. */
function DogruGorseli({ kartId, adimlar, adimNo }: { kartId: string; adimlar: string[]; adimNo?: number }) {
  const gorsel = soruGorseli(kartId, adimlar.length, adimNo);
  return gorsel ? <KartGorseli gorsel={gorsel} enFazla={220} /> : null;
}

type TurHatasi = Pick<Hata, 'kartId' | 'cumle' | 'tur'>;

/** Tur bitince o turda yanlış yapılan konular (kartın doğru cümlesiyle). */
function TurHatalari({ hatalar }: { hatalar: TurHatasi[] }) {
  const t = useTheme();
  const c = useCeviri();
  const tekil = hatalar.filter((h, i) => hatalar.findIndex((x) => x.kartId === h.kartId && x.cumle === h.cumle) === i);
  if (tekil.length === 0) return null;
  return (
    <View style={styles.oyun}>
      <ThemedText style={[styles.geriBaslik, { color: t.danger }]}>{c('⚠️  Bu turda dikkat etmen gerekenler')}</ThemedText>
      {tekil.map((h) => (
        <HataSatiri key={h.kartId + h.cumle} hata={h} />
      ))}
    </View>
  );
}

// ---------------- 1) Yapılır mı, yapılmaz mı? ----------------
function YapilirMi() {
  const t = useTheme();
  const c = useCeviri();
  const { dil } = useAyarlar();
  const [tur, setTur] = useState<Ifade[] | null>(null);
  const [sira, setSira] = useState(0);
  const [secim, setSecim] = useState<boolean | null>(null);
  const [puan, setPuan] = useState(0);
  const [seri, setSeri] = useState(0);
  const [enIyi, setEnIyi] = useState(0);
  const [turHatalari, setTurHatalari] = useState<TurHatasi[]>([]);

  // Sorular sayfa açıldıktan sonra karıştırılır (web'de sunucu ve tarayıcı çıktısı aynı kalsın diye).
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setTur(yeniTur());
      setEnIyi(Number(depo()?.getItem(SERI_ANAHTAR)) || 0);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  if (!tur) return <ThemedText style={{ color: t.textSecondary }}>{c('Hazırlanıyor…')}</ThemedText>;

  function cevapla(yapilir: boolean) {
    if (!tur || secim !== null) return;
    setSecim(yapilir);
    if (yapilir === tur[sira].yapilir) {
      const yeniSeri = seri + 1;
      setPuan(puan + 1);
      setSeri(yeniSeri);
      if (yeniSeri > enIyi) {
        setEnIyi(yeniSeri);
        seriKaydet(yeniSeri);
      }
    } else {
      setSeri(0);
      // Yanlışta kartın doğru cümlesi kaydedilir: yapılmazsa "Ne yapılmaz" cümlesi, yapılırsa adımın kendisi.
      const soru = tur[sira];
      const cumle = soru.yapilir ? soru.adimlar[(soru.adimNo ?? 1) - 1] : soru.kaynak;
      if (cumle) {
        hataKaydet(soru.kartId, cumle);
        setTurHatalari([...turHatalari, { kartId: soru.kartId, cumle, tur: soru.yapilir ? 'unutma' : 'yapma' }]);
      }
    }
  }

  function yeniden() {
    setTur(yeniTur());
    setSira(0);
    setSecim(null);
    setPuan(0);
    setSeri(0);
    setTurHatalari([]);
  }

  // Tur bitti
  if (sira >= tur.length) {
    return (
      <View style={styles.oyun}>
        <ThemedText style={styles.sonucBuyuk}>
          {puan} / {tur.length}
        </ThemedText>
        <ThemedText style={[styles.aciklama, { color: t.textSecondary }]}>
          {puan >= 8 ? c('Harika! Kartları çok iyi biliyorsun.') : puan >= 5 ? c('İyi gidiyorsun; kartlara bir göz atıp tekrar dene.') : c('Kartları okuyup tekrar dene; her denemede yeni cümleler gelir.')}
        </ThemedText>
        <ThemedText style={[styles.aciklama, { color: t.textSecondary }]}>{c('En iyi seri: {n}', { n: enIyi })}</ThemedText>
        <TurHatalari hatalar={turHatalari} />
        <GradientDugme onPress={yeniden}>
          <ThemedText style={[styles.dugmeMetin, { color: t.onPrimary }]}>{c('🔁  Tekrar oyna')}</ThemedText>
        </GradientDugme>
      </View>
    );
  }

  // Soru Türkçe tutulur (hatalar Türkçe kaydedilir); ekranda seçilen dilde gösterilir.
  const soru = ifadeyiCevir(tur[sira], dil);
  const dogruMu = secim !== null && secim === soru.yapilir;
  // Seri arttıkça kalp büyür ("kalp hızlanır").
  const kalpBoyutu = 18 + Math.min(seri, 8) * 3;

  return (
    <View style={styles.oyun}>
      <View style={styles.ustSatir}>
        <ThemedText style={[styles.kucuk, { color: t.textSecondary }]}>
          {c('Soru {i} / {n}', { i: sira + 1, n: tur.length })} · {c('Puan: {p}', { p: puan })}
        </ThemedText>
        <ThemedText style={{ fontSize: kalpBoyutu, lineHeight: kalpBoyutu + 6 }} sabitBoyut accessibilityLabel={c('Seri: {n}', { n: seri })}>
          ❤️ <ThemedText style={styles.kucuk}>{seri}</ThemedText>
        </ThemedText>
      </View>

      <View style={[styles.ifadeKutu, { borderColor: t.border, backgroundColor: t.backgroundElement }]}>
        <ThemedText style={[styles.kucuk, { color: t.textSecondary }]}>{c('📍  Durum')}</ThemedText>
        <ThemedText style={styles.senaryo}>{soru.senaryo}</ThemedText>
        <ThemedText style={[styles.kucuk, { color: t.textSecondary }]}>{c('Bu durumda şunu yapmak doğru mu?')}</ThemedText>
        <ThemedText style={styles.ifade}>“{soru.metin}”</ThemedText>
      </View>

      {secim === null ? (
        <View style={styles.ikili}>
          <SecimDugmesi yazi={c('✅  Yapılır')} renk={t.success} onPress={() => cevapla(true)} />
          <SecimDugmesi yazi={c('⛔  Yapılmaz')} renk={t.danger} onPress={() => cevapla(false)} />
        </View>
      ) : (
        <View accessibilityLiveRegion="polite" style={[styles.geriBildirim, { backgroundColor: dogruMu ? t.successSoft : t.dangerSoft, borderColor: dogruMu ? t.success : t.danger }]}>
          <ThemedText style={[styles.geriBaslik, { color: dogruMu ? t.success : t.danger }]}>
            {dogruMu ? c('Doğru!') : c('Yanlış.')}{' '}
            {soru.yapilir ? c('Bu kartta yapılması gereken bir adım.') : c('Bu kartta yapılmaması gerekenler arasında.')}
          </ThemedText>
          {!dogruMu && ciddiKart(soru.kartId) && <Oyun112 />}
          {!dogruMu && <NedenYanlis kartId={soru.kartId} adimlar={soru.adimlar} kaynak={soru.kaynak} adimNo={soru.adimNo} />}
          {dogruMu && <DogruGorseli kartId={soru.kartId} adimlar={soru.adimlar} adimNo={soru.adimNo} />}
          <KartBaglantisi id={soru.kartId} ad={soru.kartAdi} />
          <GradientDugme
            onPress={() => {
              setSira(sira + 1);
              setSecim(null);
            }}>
            <ThemedText style={[styles.dugmeMetin, { color: t.onPrimary }]}>{sira + 1 < tur.length ? c('Sonraki ›') : c('Sonucu gör')}</ThemedText>
          </GradientDugme>
        </View>
      )}
    </View>
  );
}

function SecimDugmesi({ yazi, renk, onPress }: { yazi: string; renk: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.secim, { borderColor: renk, opacity: pressed ? 0.8 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
      <ThemedText style={[styles.secimMetin, { color: renk }]}>{yazi}</ThemedText>
    </Pressable>
  );
}

// ---------------- 2) Sen olsan ne yapardın? ----------------
function NeYapardin() {
  const t = useTheme();
  const c = useCeviri();
  const { dil } = useAyarlar();
  const [sorular, setSorular] = useState<VakaSorusu[] | null>(null);
  const [sira, setSira] = useState(0);
  const [secilen, setSecilen] = useState<number | null>(null);
  const [puan, setPuan] = useState(0);
  const [turHatalari, setTurHatalari] = useState<TurHatasi[]>([]);

  useEffect(() => {
    const id = requestAnimationFrame(() => setSorular(karistir(vakaSorulari()).slice(0, VAKA_SAYISI)));
    return () => cancelAnimationFrame(id);
  }, []);

  if (!sorular) return <ThemedText style={{ color: t.textSecondary }}>{c('Hazırlanıyor…')}</ThemedText>;

  if (sira >= sorular.length) {
    return (
      <View style={styles.oyun}>
        <ThemedText style={styles.sonucBuyuk}>
          {puan} / {sorular.length}
        </ThemedText>
        <ThemedText style={[styles.aciklama, { color: t.textSecondary }]}>
          {puan === sorular.length ? c('Hepsini doğru bildin! 👏') : c('Yanlış yaptığın durumların kartlarına göz at.')}
        </ThemedText>
        <TurHatalari hatalar={turHatalari} />
        <GradientDugme
          onPress={() => {
            setSorular(karistir(vakaSorulari()).slice(0, VAKA_SAYISI));
            setSira(0);
            setSecilen(null);
            setPuan(0);
            setTurHatalari([]);
          }}>
          <ThemedText style={[styles.dugmeMetin, { color: t.onPrimary }]}>{c('🔁  Tekrar oyna')}</ThemedText>
        </GradientDugme>
      </View>
    );
  }

  const asil = sorular[sira];
  const soru = vakayiCevir(asil, dil);
  return (
    <View style={styles.oyun}>
      <ThemedText style={[styles.kucuk, { color: t.textSecondary }]}>
        {c('Durum {i} / {n}', { i: sira + 1, n: sorular.length })} · {c('Puan: {p}', { p: puan })}
      </ThemedText>
      <View style={[styles.ifadeKutu, { borderColor: t.border, backgroundColor: t.backgroundElement }]}>
        <ThemedText style={[styles.kucuk, { color: t.textSecondary }]}>{c('📍  Durum')}</ThemedText>
        <ThemedText style={styles.senaryo}>{soru.senaryo}</ThemedText>
      </View>
      <ThemedText style={styles.vakaSoru}>{c('Sen olsan hangisini yaparsın?')}</ThemedText>
      {soru.secenekler.map((s, i) => {
        const cevaplandi = secilen !== null;
        const renk = !cevaplandi ? t.border : s.dogru ? t.success : i === secilen ? t.danger : t.border;
        return (
          <Pressable
            key={i}
            disabled={cevaplandi}
            onPress={() => {
              setSecilen(i);
              if (s.dogru) {
                setPuan(puan + 1);
                if (puan + 1 === sorular.length && sira + 1 === sorular.length) vakaTamKaydet();
              } else {
                // Yanlışta: seçilen davranış kartın "Ne yapılmaz" cümlesinden geldiyse o, yoksa doğru seçenek (kartın adımı).
                // Hata Türkçe cümleyle kaydedilir; gösterilirken seçilen dile çevrilir.
                const tr = asil.secenekler[i];
                const cumle = tr.kaynak ?? asil.secenekler.find((x) => x.dogru)?.metin;
                if (cumle) {
                  hataKaydet(asil.kartId, cumle);
                  setTurHatalari([...turHatalari, { kartId: asil.kartId, cumle, tur: tr.kaynak ? 'yapma' : 'unutma' }]);
                }
              }
            }}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.secenek,
              {
                borderColor: renk,
                backgroundColor: cevaplandi && s.dogru ? t.successSoft : cevaplandi && i === secilen ? t.dangerSoft : t.backgroundElement,
                opacity: pressed ? 0.85 : 1,
              },
            ]}>
            <ThemedText style={styles.secenekMetin}>
              {cevaplandi ? (s.dogru ? '✅  ' : i === secilen ? '⛔  ' : '') : ''}
              {s.metin}
            </ThemedText>
          </Pressable>
        );
      })}
      {secilen !== null && (
        <View accessibilityLiveRegion="polite" style={styles.oyun}>
          <ThemedText style={[styles.geriBaslik, { color: soru.secenekler[secilen].dogru ? t.success : t.danger }]}>
            {soru.secenekler[secilen].dogru ? c('Doğru!') : c('Yanlış. Doğru davranış yeşil olan.')}
          </ThemedText>
          {!soru.secenekler[secilen].dogru && ciddiKart(soru.kartId) && <Oyun112 />}
          {!soru.secenekler[secilen].dogru && <NedenYanlis kartId={soru.kartId} adimlar={soru.adimlar} kaynak={soru.secenekler[secilen].kaynak} />}
          {soru.secenekler[secilen].dogru && <DogruGorseli kartId={soru.kartId} adimlar={soru.adimlar} />}
          <KartBaglantisi id={soru.kartId} ad={soru.kartAdi} />
          <GradientDugme
            onPress={() => {
              setSira(sira + 1);
              setSecilen(null);
            }}>
            <ThemedText style={[styles.dugmeMetin, { color: t.onPrimary }]}>{sira + 1 < sorular.length ? c('Sonraki ›') : c('Sonucu gör')}</ThemedText>
          </GradientDugme>
        </View>
      )}
    </View>
  );
}

export default function Oyunlar() {
  const t = useTheme();
  const c = useCeviri();
  const { dil } = useAyarlar();
  // Ana sayfadaki oyun kutularından gelinirse ilgili oyun açık başlar (/oyunlar?oyun=hikaye).
  const { oyun: istenen } = useLocalSearchParams<{ oyun?: string }>();
  const [oyun, setOyun] = useState<OyunTuru>(OYUN_TURLERI.includes(istenen as OyunTuru) ? (istenen as OyunTuru) : 'yapilir');

  return (
    <Ekran>
      <Belir>
        <Panel style={styles.panel}>
          <Etiket>{c('Eğitici oyunlar')}</Etiket>
          <ThemedText style={styles.baslik}>{c('Oynayarak öğren')}</ThemedText>
          <ThemedText style={[styles.aciklama, { color: t.textSecondary }]}>
            {c('Sorular uygulamadaki ilk yardım kartlarından gelir. Her cevaptan sonra ilgili kartı açabilirsin.')}
            {dil !== 'tr' ? ' ' + c('Oyun metinleri otomatik çevrildi ve henüz kontrol edilmedi; Türkçesi asıl geçerlidir.') : ''}
          </ThemedText>
          <View style={styles.sekmeler}>
            {(
              [
                ['yapilir', c('✅⛔  Yapılır mı?')],
                ['vaka', c('🧠  Sen olsan ne yapardın?')],
                ['hikaye', c('🎭  Hikâye oyunu')],
              ] as const
            ).map(([id, yazi]) => {
              const secili = oyun === id;
              return (
                <Pressable
                  key={id}
                  onPress={() => setOyun(id)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: secili }}
                  style={[styles.sekme, { backgroundColor: secili ? t.primary : t.backgroundElement, borderColor: secili ? t.primary : t.border }]}>
                  <ThemedText style={[styles.sekmeMetin, { color: secili ? t.onPrimary : t.text }]}>{yazi}</ThemedText>
                </Pressable>
              );
            })}
          </View>
        </Panel>
      </Belir>

      <Belir sira={1}>
        <Panel style={styles.panel}>
          <OyunKarnesi />
        </Panel>
      </Belir>

      <Belir sira={1}>
        <BolumBasligi>{oyun === 'yapilir' ? c('Yapılır mı, yapılmaz mı?') : oyun === 'vaka' ? c('Sen olsan ne yapardın?') : c('Hikâye oyunu')}</BolumBasligi>
      </Belir>
      <Belir sira={2}>
        <Panel style={styles.panel}>{oyun === 'yapilir' ? <YapilirMi /> : oyun === 'vaka' ? <NeYapardin /> : <HikayeOyunu />}</Panel>
      </Belir>

      <Uyari />
    </Ekran>
  );
}

const styles = StyleSheet.create({
  panel: { padding: 20, gap: 12 },
  baslik: { fontSize: 26, lineHeight: 32, fontWeight: '800', letterSpacing: -0.5 },
  aciklama: { fontSize: 14.5, lineHeight: 21 },
  sekmeler: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  sekme: { borderWidth: 1, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 14 },
  sekmeMetin: { fontSize: 14, fontWeight: '700' },
  oyun: { gap: 12 },
  ustSatir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kucuk: { fontSize: 13, fontWeight: '600' },
  ifadeKutu: { borderWidth: 1, borderRadius: 16, padding: 16, gap: 6 },
  ifade: { fontSize: 19, lineHeight: 27, fontWeight: '700' },
  ikili: { flexDirection: 'row', gap: 10 },
  secim: { flex: 1, borderWidth: 2, borderRadius: 16, paddingVertical: 16, alignItems: 'center' },
  secimMetin: { fontSize: 17, fontWeight: '800' },
  geriBildirim: { borderWidth: 1, borderRadius: 16, padding: 14, gap: 10 },
  geriBaslik: { fontSize: 15, lineHeight: 22, fontWeight: '800' },
  kartLink: { fontSize: 14, fontWeight: '700' },
  dugmeMetin: { fontSize: 16, fontWeight: '700' },
  sonucBuyuk: { fontSize: 40, lineHeight: 48, fontWeight: '900', textAlign: 'center' },
  vakaSoru: { fontSize: 18, lineHeight: 26, fontWeight: '700' },
  senaryo: { fontSize: 16, lineHeight: 23 },
  neden: { borderWidth: 1, borderRadius: 14, padding: 14, gap: 6 },
  nedenBaslik: { fontSize: 15, fontWeight: '800' },
  nedenMetin: { fontSize: 15, lineHeight: 22 },
  nedenAlt: { fontSize: 14, fontWeight: '800', marginTop: 4 },
  nedenAdim: { fontSize: 14.5, lineHeight: 21 },
  kalin: { fontWeight: '800' },
  secenek: { borderWidth: 1.5, borderRadius: 14, padding: 14 },
  secenekMetin: { fontSize: 16, lineHeight: 23 },
});
