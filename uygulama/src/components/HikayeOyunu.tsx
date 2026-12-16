// Seçimli hikâye oyunu (web sitesindeki "Elif'e Nefes Ol" gibi): sahne sahne karar verilir,
// her seçimden sonra kartın ilgili cümlesi gösterilir. Hikâyeler: src/data/oyunHikayeleri.ts
import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { GradientDugme } from '@/components/arayuz';
import KartGorseli from '@/components/KartGorseli';
import Oyun112, { ciddiKart } from '@/components/Oyun112';
import SahneCizimi, { MiniInsan, sahneyiAnlat, type Gorunum } from '@/components/SahneCizimi';
import { ThemedText } from '@/components/themed-text';
import { adimGorseli } from '@/data/gorseller';
import { kartlar } from '@/data/kartlar';
import { HIKAYELER, type Hikaye, type HikayeSecenegi } from '@/data/oyunHikayeleri';
import { useTheme } from '@/hooks/use-theme';
import { useCeviri } from '@/lib/ayarlar';
import { karistir } from '@/lib/oyunlar';

const BASLANGIC = 30;
const ADIM_PUANI = 14;

const kartBul = (id: string) => kartlar.find((k) => String(k.id) === id);

/** Kartın "Ne yapılır" bölümündeki n. adımın metni (görselin altında ne gösterdiğini yazmak için). */
function adimMetni(kartId: string, n: number) {
  const satir = (kartBul(kartId)?.metin ?? '').split('\n').find((s) => s.trim().startsWith(`${n}. `));
  return satir ? satir.trim().slice(String(n).length + 2) : '';
}

/** Kartın "Ne zaman 112" paragrafı (yoksa boş). */
function ne112(kartId: string) {
  const metin = kartBul(kartId)?.metin ?? '';
  return metin.split(/\n\s*\n/).find((p) => p.trim().startsWith('Ne zaman 112'))?.trim() ?? '';
}

// ---------------- Sahne ----------------
// Çizilmiş insan figürleriyle sahne (src/components/SahneCizimi.tsx); altında sahnede ne olduğu yazıyla anlatılır.
function Sahne({ hikaye, gorunum, durum, kalabalik, arandi, bitti }: { hikaye: Hikaye; gorunum: Gorunum; durum: number; kalabalik: 'yakin' | 'uzak'; arandi: boolean; bitti: boolean }) {
  const t = useTheme();
  const c = useCeviri();
  const renk = durum < 40 ? t.danger : durum < 70 ? t.warning : t.success;
  const anlatim = sahneyiAnlat(gorunum, c(hikaye.kisiAdi), kalabalik, arandi, bitti, c);

  return (
    <View>
      <View style={[styles.sahne, { borderColor: t.border }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <SahneCizimi zemin={hikaye.zemin} renk={hikaye.renk} gorunum={gorunum} kalabalik={kalabalik} arandi={arandi} bitti={bitti} yer={hikaye.yer} />
      </View>
      <ThemedText style={[styles.anlatim, { color: t.textSecondary }]} accessibilityLiveRegion="polite">
        {c('🎬  Sahnede: ')}
        {anlatim}
      </ThemedText>
      <View style={styles.cubukSatir}>
        <ThemedText style={[styles.kucuk, { color: t.textSecondary }]}>{c('{ad} için durum', { ad: c(hikaye.kisiAdi) })}</ThemedText>
        <ThemedText style={[styles.kucuk, { color: renk }]}>{durum}%</ThemedText>
      </View>
      <View style={[styles.cubuk, { backgroundColor: t.backgroundElement }]}>
        <View style={[styles.cubukDolu, { width: `${durum}%`, backgroundColor: renk }]} />
      </View>
    </View>
  );
}

// ---------------- Seçimden sonraki açıklama ----------------
// Yanlış seçimde, kart ciddi vaka kartıysa ya da sahnede 112'yi aramak gerekiyorsa 112 kutusu çıkar.
function Aciklama({ secenek, acil }: { secenek: HikayeSecenegi; acil: boolean }) {
  const t = useTheme();
  const c = useCeviri();
  const kart = kartBul(secenek.kartId);
  // Alıntı kartta birebir geçmiyorsa (kart güncellendiyse) uydurma açıklama göstermek yerine karta yönlendirilir.
  const alintiGecerli = !!kart && kart.metin.includes(secenek.kartCumlesi);
  const gorselYeri = secenek.gorsel ?? (secenek.adim ? { kartId: secenek.kartId, adim: secenek.adim } : undefined);
  const gorsel = gorselYeri ? adimGorseli(gorselYeri.kartId, gorselYeri.adim) : undefined;
  const gorselKarti = gorselYeri ? kartBul(gorselYeri.kartId) : undefined;
  const gorselAdimi = gorselYeri ? adimMetni(gorselYeri.kartId, gorselYeri.adim) : '';
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.geri, { backgroundColor: secenek.dogru ? t.successSoft : t.dangerSoft, borderColor: secenek.dogru ? t.success : t.danger }]}>
      <ThemedText style={[styles.geriBaslik, { color: secenek.dogru ? t.success : t.danger }]}>
        {secenek.dogru ? c('✅  Doğru karar!') : c('❌  Bu doğru değil.')}
      </ThemedText>
      {!secenek.dogru && acil && <Oyun112 />}
      {alintiGecerli && (
        <ThemedText style={styles.geriMetin}>
          {c('İlk yardım kartında:')} <ThemedText style={styles.kalin}>“{secenek.kartCumlesi}”</ThemedText>
        </ThemedText>
      )}
      {gorsel && gorselKarti && gorselAdimi !== '' && (
        <>
          <ThemedText style={[styles.gorselBaslik, { color: t.textSecondary }]}>
            {c('🖼  Görselde: “{kart}” kartı, {n}. adım: {metin}', { kart: gorselKarti.durum, n: gorselYeri!.adim, metin: gorselAdimi })}
          </ThemedText>
          <KartGorseli gorsel={gorsel} enFazla={220} />
        </>
      )}
      {kart && (
        <Link href={{ pathname: '/cards/[id]', params: { id: String(kart.id) } }} asChild>
          <Pressable accessibilityRole="link">
            <ThemedText style={[styles.kartLink, { color: t.primaryText }]}>{c('📇  Kartı aç: {ad} ›', { ad: kart.durum })}</ThemedText>
          </Pressable>
        </Link>
      )}
    </View>
  );
}

// ---------------- Oyun ----------------
type Kayit = { metin: string; dogru: boolean };

function Oyna({ hikaye, cik }: { hikaye: Hikaye; cik: () => void }) {
  const t = useTheme();
  const c = useCeviri();
  const [sira, setSira] = useState(0);
  // Seçeneklerin sırası her sahnede karışık (doğru cevap hep üstte olmasın); sayfa açıldıktan sonra karıştırılır.
  const [siralar, setSiralar] = useState<HikayeSecenegi[][] | null>(null);
  const [secilen, setSecilen] = useState<HikayeSecenegi | null>(null);
  const [durum, setDurum] = useState(BASLANGIC);
  const [kalabalik, setKalabalik] = useState<'yakin' | 'uzak'>('yakin');
  const [arandi, setArandi] = useState(false);
  const [kayit, setKayit] = useState<Kayit[]>([]);
  const [sonGorunum, setSonGorunum] = useState<Gorunum | null>(null);

  useEffect(() => {
    const id = requestAnimationFrame(() => setSiralar(hikaye.sahneler.map((s) => karistir(s.secenekler))));
    return () => cancelAnimationFrame(id);
  }, [hikaye]);

  const bitti = sira >= hikaye.sahneler.length;
  // Çizim: sahnenin başlangıç hâli; seçim yapılınca o seçimin sonucu (doğruysa doğrusu, yanlışsa yanlışı) canlandırılır.
  const suanki = hikaye.sahneler[Math.min(sira, hikaye.sahneler.length - 1)];
  const temel: Gorunum = { kisi: suanki.kisi, yardimci: suanki.yardimci, esya: suanki.esya };
  const gorunum: Gorunum = secilen?.sonra ? { ...temel, ...secilen.sonra, kisi: secilen.sonra.kisi ?? temel.kisi } : temel;

  function sec(s: HikayeSecenegi) {
    if (secilen) return;
    setSecilen(s);
    setKayit([...kayit, { metin: s.metin, dogru: s.dogru }]);
    setDurum(Math.max(0, Math.min(100, durum + (s.dogru ? ADIM_PUANI : -ADIM_PUANI))));
    if (s.dogru && s.kalabalik) setKalabalik(s.kalabalik);
    if (s.dogru && s.aranir) setArandi(true);
  }

  function devam() {
    // Yanlış seçimde de hikâye ilerler; ama 112 doğru seçilmediyse ikinci sahnede birisi arar (gerçek hayatta da aranmalı).
    if (!arandi && secilen && !secilen.dogru && hikaye.sahneler[sira].secenekler.some((x) => x.aranir)) setArandi(true);
    if (sira + 1 >= hikaye.sahneler.length) setSonGorunum(gorunum);
    setSecilen(null);
    setSira(sira + 1);
  }

  function yeniden() {
    setSiralar(hikaye.sahneler.map((s) => karistir(s.secenekler)));
    setSira(0);
    setSecilen(null);
    setDurum(BASLANGIC);
    setKalabalik('yakin');
    setArandi(false);
    setKayit([]);
    setSonGorunum(null);
  }

  if (!siralar) return <ThemedText style={{ color: t.textSecondary }}>{c('Hazırlanıyor…')}</ThemedText>;

  if (bitti) {
    const dogru = kayit.filter((k) => k.dogru).length;
    const n = hikaye.sahneler.length;
    const [unvan, yorum] =
      dogru === n
        ? [c('🏅 Kampüs Kahramanı'), c('Her adımda doğru kararı verdin. Kartlardaki bilgiyi gerçekten öğrenmişsin.')]
        : dogru >= n - 2
          ? [c('👍 İyi iş, ama eksikler var'), c('Çoğu kararın doğruydu. Yanlış yaptığın adımların kartına göz atıp tekrar dene.')]
          : [c('⚠️ Zor bir gün'), c('Sorun değil: oyun bunu öğrenmek için var. Kartları okuyup tekrar dene.')];
    const yuzOnIki = ne112(hikaye.sonKartId);
    return (
      <View style={styles.oyun}>
        <Sahne hikaye={hikaye} gorunum={sonGorunum ?? gorunum} durum={durum} kalabalik="uzak" arandi bitti />
        <ThemedText style={styles.senaryo}>{c(hikaye.sonMetin)}</ThemedText>
        <ThemedText style={styles.unvan}>{unvan}</ThemedText>
        <ThemedText style={[styles.aciklama, { color: t.textSecondary }]}>
          {yorum} ({dogru} / {n})
        </ThemedText>
        <View style={styles.kayitlar}>
          {kayit.map((k, i) => (
            <ThemedText key={i} style={styles.kayit}>
              {k.dogru ? '✅' : '❌'} {k.metin}
            </ThemedText>
          ))}
        </View>
        {yuzOnIki !== '' && (
          <View style={[styles.geri, { backgroundColor: t.dangerSoft, borderColor: t.danger }]}>
            <ThemedText style={[styles.geriBaslik, { color: t.danger }]}>🚑  {c('Kartta yazan:')}</ThemedText>
            <ThemedText style={styles.geriMetin}>{yuzOnIki}</ThemedText>
          </View>
        )}
        <GradientDugme onPress={yeniden}>
          <ThemedText style={[styles.dugmeMetin, { color: t.onPrimary }]}>{c('🔁  Tekrar oyna')}</ThemedText>
        </GradientDugme>
        <Pressable onPress={cik} accessibilityRole="button" style={styles.geriDon}>
          <ThemedText style={[styles.kartLink, { color: t.primaryText }]}>{c('‹  Başka hikâye seç')}</ThemedText>
        </Pressable>
      </View>
    );
  }

  const sahne = hikaye.sahneler[sira];
  return (
    <View style={styles.oyun}>
      <View style={styles.cubukSatir}>
        <Pressable onPress={cik} accessibilityRole="button">
          <ThemedText style={[styles.kartLink, { color: t.primaryText }]}>{c('‹  Hikâyeler')}</ThemedText>
        </Pressable>
        <ThemedText style={[styles.kucuk, { color: t.textSecondary }]}>{c('Sahne {i} / {n}', { i: sira + 1, n: hikaye.sahneler.length })}</ThemedText>
      </View>
      <Sahne hikaye={hikaye} gorunum={gorunum} durum={durum} kalabalik={kalabalik} arandi={arandi} bitti={false} />
      <View style={[styles.kutu, { borderColor: t.border, backgroundColor: t.backgroundElement }]}>
        <ThemedText style={[styles.kim, { color: t.danger }]}>{c(sahne.kim)}</ThemedText>
        <ThemedText style={styles.senaryo}>{c(sahne.metin)}</ThemedText>
      </View>
      {siralar[sira].map((s, i) => {
        const cevaplandi = secilen !== null;
        const bu = secilen === s;
        const cizgi = !cevaplandi ? t.border : s.dogru ? t.success : bu ? t.danger : t.border;
        return (
          <Pressable
            key={i}
            disabled={cevaplandi}
            onPress={() => sec(s)}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.secenek,
              {
                borderColor: cizgi,
                backgroundColor: cevaplandi && s.dogru ? t.successSoft : bu ? t.dangerSoft : t.backgroundElement,
                opacity: pressed ? 0.85 : 1,
                transform: [{ translateX: pressed ? 3 : 0 }],
              },
            ]}>
            <ThemedText style={styles.secenekMetin}>
              <ThemedText style={[styles.kalin, { color: t.danger }]}>{cevaplandi ? (s.dogru ? '✅' : bu ? '❌' : '•') : i + 1} </ThemedText>
              {c(s.metin)}
            </ThemedText>
          </Pressable>
        );
      })}
      {secilen && (
        <>
          <Aciklama secenek={secilen} acil={ciddiKart(secilen.kartId) || sahne.secenekler.some((x) => x.aranir)} />
          <GradientDugme onPress={devam}>
            <ThemedText style={[styles.dugmeMetin, { color: t.onPrimary }]}>{sira + 1 < hikaye.sahneler.length ? c('Devam ›') : c('Sonucu gör')}</ThemedText>
          </GradientDugme>
        </>
      )}
    </View>
  );
}

export default function HikayeOyunu() {
  const t = useTheme();
  const c = useCeviri();
  const [secili, setSecili] = useState<Hikaye | null>(null);

  if (secili) return <Oyna key={secili.id} hikaye={secili} cik={() => setSecili(null)} />;

  return (
    <View style={styles.oyun}>
      <ThemedText style={[styles.aciklama, { color: t.textSecondary }]}>
        {c('Bir hikâye seç. Her sahnede bir karar ver; kararından sonra ilk yardım kartında ne yazdığını görürsün.')}
      </ThemedText>
      {HIKAYELER.map((h) => (
        <Pressable
          key={h.id}
          onPress={() => setSecili(h)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.hikayeKart, { borderColor: t.border, backgroundColor: t.backgroundElement, opacity: pressed ? 0.85 : 1 }]}>
          <MiniInsan renk={h.renk} boy={48} />
          <View style={styles.flex}>
            <ThemedText style={styles.hikayeBaslik}>{c(h.baslik)}</ThemedText>
            <ThemedText style={[styles.aciklama, { color: t.textSecondary }]}>{c(h.ozet)}</ThemedText>
          </View>
          <ThemedText style={[styles.ok, { color: t.primaryText }]}>›</ThemedText>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  oyun: { gap: 12 },
  sahne: { borderRadius: 18, borderWidth: 1, overflow: 'hidden' },
  anlatim: { fontSize: 14, lineHeight: 20, marginTop: 8 },
  cubukSatir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  cubuk: { height: 10, borderRadius: 99, overflow: 'hidden', marginTop: 4 },
  cubukDolu: { height: '100%', borderRadius: 99 },
  kucuk: { fontSize: 13, fontWeight: '700' },
  kutu: { borderWidth: 1, borderRadius: 16, padding: 16, gap: 6 },
  kim: { fontSize: 12, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
  senaryo: { fontSize: 16, lineHeight: 24 },
  secenek: { borderWidth: 1.5, borderRadius: 14, padding: 14 },
  secenekMetin: { fontSize: 16, lineHeight: 23 },
  kalin: { fontWeight: '800' },
  geri: { borderWidth: 1, borderRadius: 16, padding: 14, gap: 8 },
  geriBaslik: { fontSize: 15, lineHeight: 22, fontWeight: '800' },
  geriMetin: { fontSize: 15, lineHeight: 22 },
  kartLink: { fontSize: 14, fontWeight: '700' },
  gorselBaslik: { fontSize: 13.5, lineHeight: 19, fontWeight: '600' },
  dugmeMetin: { fontSize: 16, fontWeight: '700' },
  unvan: { fontSize: 24, lineHeight: 30, fontWeight: '900' },
  aciklama: { fontSize: 14.5, lineHeight: 21 },
  kayitlar: { gap: 4 },
  kayit: { fontSize: 14.5, lineHeight: 21 },
  geriDon: { alignSelf: 'center', paddingVertical: 6 },
  hikayeKart: { flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1, borderRadius: 16, padding: 14 },
  hikayeBaslik: { fontSize: 17, fontWeight: '800' },
  ok: { fontSize: 24, lineHeight: 26, fontWeight: '600' },
});
