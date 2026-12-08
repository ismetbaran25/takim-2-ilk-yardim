// src/app/saglik-karti.tsx
// Kişisel sağlık kartı: ad soyad, alerjiler, kan grubu, acil durumda aranacak kişi.
// Bilgiler yalnızca bu cihazda saklanır (src/lib/saglikKarti.ts); sunucuya ve yapay zekâya gönderilmez.
// Acil kişiyi arama her zaman onay ister.
import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { Belir, Ekran, Etiket, GradientDugme, IlkYardimIsareti, Panel } from '@/components/arayuz';
import { ThemedText } from '@/components/themed-text';
import Uyari from '@/components/Uyari';
import { useTheme } from '@/hooks/use-theme';
import { useYaziOlcegi } from '@/lib/yaziBoyutu';
import {
  BOS_KART,
  KAN_GRUPLARI,
  kaliciMi,
  kartiKaydet,
  kartiOku,
  kartiSil,
  telefonGecerliMi,
  telefonSadelestir,
  type SaglikKarti,
} from '@/lib/saglikKarti';
import { onayIste } from '@/lib/onay';

function Alan({ etiket, ...rest }: TextInputProps & { etiket: string }) {
  const t = useTheme();
  const olcek = useYaziOlcegi();
  const [odak, setOdak] = useState(false);
  return (
    <View style={styles.alan}>
      <ThemedText style={[styles.alanEtiket, { color: t.textSecondary }]}>{etiket}</ThemedText>
      <TextInput
        {...rest}
        onFocus={() => setOdak(true)}
        onBlur={() => setOdak(false)}
        placeholderTextColor={t.textSecondary}
        style={[
          styles.girdi,
          { fontSize: 16 * olcek },
          rest.multiline && styles.girdiCok,
          {
            backgroundColor: t.background,
            borderColor: odak ? t.primary : t.border,
            color: t.text,
            boxShadow: odak ? `0px 0px 0px 3px ${t.primarySoft}` : undefined,
          },
        ]}
      />
    </View>
  );
}

function KartSatiri({ ikon, etiket, deger, vurgu }: { ikon: string; etiket: string; deger: string; vurgu?: boolean }) {
  const t = useTheme();
  return (
    <View style={styles.satir}>
      <ThemedText style={styles.satirIkon}>{ikon}</ThemedText>
      <View style={styles.flex}>
        <ThemedText style={[styles.satirEtiket, { color: t.textSecondary }]}>{etiket}</ThemedText>
        <ThemedText style={[styles.satirDeger, vurgu && { color: t.danger }]}>{deger}</ThemedText>
      </View>
    </View>
  );
}

export default function SaglikKartiEkrani() {
  const t = useTheme();
  const [yuklendi, setYuklendi] = useState(false);
  const [kayitli, setKayitli] = useState<SaglikKarti | null>(null);
  const [form, setForm] = useState<SaglikKarti>(BOS_KART);
  const [duzenle, setDuzenle] = useState(false);
  const [hata, setHata] = useState('');
  const [kalici, setKalici] = useState(true);

  // Kayıt sayfa açıldıktan sonra okunur (web'de sunucu ve tarayıcı çıktısı aynı kalsın diye).
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const k = kartiOku();
      setKayitli(k);
      setForm(k ?? BOS_KART);
      setDuzenle(k === null);
      setKalici(kaliciMi());
      setYuklendi(true);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const degis = (alan: keyof SaglikKarti) => (deger: string) => setForm((f) => ({ ...f, [alan]: deger }));

  function kaydet() {
    const temiz: SaglikKarti = {
      ad: form.ad.trim(),
      soyad: form.soyad.trim(),
      alerjiler: form.alerjiler.trim(),
      kanGrubu: form.kanGrubu,
      acilKisiAd: form.acilKisiAd.trim(),
      acilKisiTelefon: form.acilKisiTelefon.trim(),
    };
    if (!temiz.ad || !temiz.soyad) return setHata('Ad ve soyad gerekli.');
    if (temiz.acilKisiTelefon && !telefonGecerliMi(temiz.acilKisiTelefon))
      return setHata('Acil durum kişisinin telefon numarası geçerli görünmüyor (ör. 0532 000 00 00).');
    if (temiz.acilKisiTelefon && !temiz.acilKisiAd) return setHata('Acil durum kişisinin adını da yazın.');
    setHata('');
    kartiKaydet(temiz);
    setKayitli(temiz);
    setForm(temiz);
    setDuzenle(false);
  }

  function sil() {
    onayIste('Sağlık kartınızdaki tüm bilgiler bu cihazdan silinecek. Emin misiniz?', () => {
      kartiSil();
      setKayitli(null);
      setForm(BOS_KART);
      setDuzenle(true);
    });
  }

  function acilKisiyiAra() {
    if (!kayitli?.acilKisiTelefon) return;
    const numara = telefonSadelestir(kayitli.acilKisiTelefon);
    onayIste(`${kayitli.acilKisiAd} (${kayitli.acilKisiTelefon}) aranacak. Devam etmek istiyor musunuz?`, () => {
      Linking.openURL(`tel:${numara}`);
    });
  }

  const gizlilik = (
    <ThemedText style={[styles.gizlilik, { color: t.textSecondary }]}>
      🔒 Bilgileriniz yalnızca bu cihazda saklanır; sunucuya ya da yapay zekâya gönderilmez.
      {kalici
        ? ' Ortak kullanılan bir bilgisayarda kaydetmeyin.'
        : ' Telefon uygulamasında şimdilik yalnızca uygulama açıkken tutulur.'}
    </ThemedText>
  );

  if (!yuklendi) return <Ekran>{null}</Ekran>;

  // ---------- Kart görünümü ----------
  if (kayitli && !duzenle) {
    const alerjiVar = kayitli.alerjiler !== '';
    return (
      <Ekran>
        <Belir>
          <View style={[styles.kart, { backgroundColor: t.primary, backgroundImage: t.gradient, boxShadow: t.heroShadow }]}>
            <View style={styles.kartUst}>
              <View style={styles.flex}>
                <ThemedText style={[styles.kartEtiket, { color: t.onPrimary }]}>SAĞLIK KARTI</ThemedText>
                <ThemedText style={[styles.kartAd, { color: t.onPrimary }]}>
                  {kayitli.ad} {kayitli.soyad.toLocaleUpperCase('tr')}
                </ThemedText>
              </View>
              <IlkYardimIsareti boyut={44} ters />
            </View>
            <View style={styles.kanKutu}>
              <ThemedText style={[styles.kanEtiket, { color: t.primaryText }]}>KAN GRUBU</ThemedText>
              <ThemedText style={[styles.kanDeger, { color: t.primary }]}>{kayitli.kanGrubu || '—'}</ThemedText>
            </View>
          </View>
        </Belir>

        <Belir sira={1}>
          <Panel style={styles.bilgiler}>
            <KartSatiri
              ikon={alerjiVar ? '⚠️' : '✅'}
              etiket="Alerjiler"
              deger={alerjiVar ? kayitli.alerjiler : 'Bilinen alerji yok'}
              vurgu={alerjiVar}
            />
            <View style={[styles.ayrac, { backgroundColor: t.border }]} />
            <KartSatiri
              ikon="👤"
              etiket="Acil durumda aranacak kişi"
              deger={kayitli.acilKisiAd ? `${kayitli.acilKisiAd}\n${kayitli.acilKisiTelefon}` : 'Eklenmedi'}
            />
          </Panel>
        </Belir>

        {kayitli.acilKisiTelefon !== '' && (
          <Belir sira={2}>
            <GradientDugme onPress={acilKisiyiAra} accessibilityLabel={`${kayitli.acilKisiAd} kişisini ara`}>
              <ThemedText style={[styles.dugmeMetin, { color: t.onPrimary }]}>📞  {kayitli.acilKisiAd} kişisini ara</ThemedText>
            </GradientDugme>
          </Belir>
        )}

        <Belir sira={3}>
          <View style={styles.altDugmeler}>
            <Pressable
              onPress={() => setDuzenle(true)}
              accessibilityRole="button"
              style={[styles.ikincil, { borderColor: t.primaryBorder, backgroundColor: t.primarySoft }]}>
              <ThemedText style={[styles.ikincilMetin, { color: t.primaryText }]}>✏️  Düzenle</ThemedText>
            </Pressable>
            <Pressable
              onPress={sil}
              accessibilityRole="button"
              style={[styles.ikincil, { borderColor: t.border, backgroundColor: t.backgroundElement }]}>
              <ThemedText style={[styles.ikincilMetin, { color: t.danger }]}>🗑️  Bilgilerimi sil</ThemedText>
            </Pressable>
          </View>
        </Belir>

        {gizlilik}
        <Uyari />
      </Ekran>
    );
  }

  // ---------- Form ----------
  return (
    <Ekran>
      <Belir>
        <Panel style={styles.panel}>
          <Etiket>Sağlık Kartı</Etiket>
          <ThemedText style={styles.baslik}>{kayitli ? 'Bilgilerinizi düzenleyin' : 'Sağlık kartınızı oluşturun'}</ThemedText>
          <ThemedText style={[styles.aciklama, { color: t.textSecondary }]}>
            Acil bir durumda yardım eden kişinin bilmesi gerekenler: alerjileriniz, kan grubunuz ve kime haber verileceği.
          </ThemedText>

          <View style={styles.ikili}>
            <View style={styles.flex}>
              <Alan etiket="Ad" value={form.ad} onChangeText={degis('ad')} placeholder="Adınız" maxLength={60} autoComplete="given-name" />
            </View>
            <View style={styles.flex}>
              <Alan
                etiket="Soyad"
                value={form.soyad}
                onChangeText={degis('soyad')}
                placeholder="Soyadınız"
                maxLength={60}
                autoComplete="family-name"
              />
            </View>
          </View>

          <Alan
            etiket="Alerjisi olduğu şeyler"
            value={form.alerjiler}
            onChangeText={degis('alerjiler')}
            placeholder="Ör. penisilin, fıstık, arı sokması. Yoksa boş bırakın."
            multiline
            maxLength={300}
          />

          <View style={styles.alan}>
            <ThemedText style={[styles.alanEtiket, { color: t.textSecondary }]}>Kan grubu</ThemedText>
            <View style={styles.kanSecenekler}>
              {KAN_GRUPLARI.map((k) => {
                const secili = form.kanGrubu === k;
                return (
                  <Pressable
                    key={k}
                    onPress={() => degis('kanGrubu')(secili ? '' : k)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: secili }}
                    style={[
                      styles.kanSecenek,
                      k === 'Bilmiyorum' && styles.kanSecenekGenis,
                      {
                        backgroundColor: secili ? t.primary : t.backgroundElement,
                        borderColor: secili ? t.primary : t.border,
                      },
                    ]}>
                    <ThemedText style={[styles.kanSecenekMetin, { color: secili ? t.onPrimary : t.text }]}>{k}</ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={[styles.ayrac, { backgroundColor: t.border }]} />
          <ThemedText style={styles.altBaslik}>Acil durumda aranacak kişi</ThemedText>
          <Alan
            etiket="Adı soyadı"
            value={form.acilKisiAd}
            onChangeText={degis('acilKisiAd')}
            placeholder="Ör. Ayşe Yılmaz (annem)"
            maxLength={80}
          />
          <Alan
            etiket="Telefon numarası"
            value={form.acilKisiTelefon}
            onChangeText={degis('acilKisiTelefon')}
            placeholder="0532 000 00 00"
            keyboardType="phone-pad"
            autoComplete="tel"
            maxLength={20}
          />

          {hata !== '' && <ThemedText style={[styles.hata, { color: t.danger }]}>{hata}</ThemedText>}

          <GradientDugme onPress={kaydet}>
            <ThemedText style={[styles.dugmeMetin, { color: t.onPrimary }]}>💾  Kaydet</ThemedText>
          </GradientDugme>
          {kayitli && (
            <Pressable
              onPress={() => {
                setForm(kayitli);
                setHata('');
                setDuzenle(false);
              }}
              style={styles.vazgec}>
              <ThemedText style={[styles.vazgecMetin, { color: t.textSecondary }]}>Vazgeç</ThemedText>
            </Pressable>
          )}
          {gizlilik}
        </Panel>
      </Belir>
      <Uyari />
    </Ekran>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  panel: { padding: 22, gap: 14 },
  baslik: { fontSize: 24, lineHeight: 30, fontWeight: '800', letterSpacing: -0.4 },
  aciklama: { fontSize: 14.5, lineHeight: 21 },
  ikili: { flexDirection: 'row', gap: 10 },
  alan: { gap: 6 },
  alanEtiket: { fontSize: 13, fontWeight: '700' },
  girdi: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, fontSize: 16 },
  girdiCok: { minHeight: 76, textAlignVertical: 'top' },
  kanSecenekler: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  kanSecenek: { borderWidth: 1, borderRadius: 12, paddingVertical: 9, flexBasis: '22%', flexGrow: 1, alignItems: 'center' },
  kanSecenekGenis: { flexBasis: '100%' },
  kanSecenekMetin: { fontSize: 14.5, fontWeight: '800' },
  altBaslik: { fontSize: 16, fontWeight: '800' },
  ayrac: { height: 1 },
  hata: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
  dugmeMetin: { fontSize: 16, fontWeight: '800' },
  vazgec: { alignSelf: 'center', padding: 6 },
  vazgecMetin: { fontSize: 14.5, fontWeight: '600' },
  gizlilik: { fontSize: 12.5, lineHeight: 18 },
  kart: { borderRadius: 24, padding: 22, gap: 18 },
  kartUst: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  kartEtiket: { fontSize: 12, fontWeight: '900', letterSpacing: 2, opacity: 0.9 },
  kartAd: { fontSize: 26, lineHeight: 32, fontWeight: '900', letterSpacing: -0.3, marginTop: 4 },
  kanKutu: { alignSelf: 'flex-start', backgroundColor: '#FFFFFF', borderRadius: 16, paddingVertical: 8, paddingHorizontal: 16 },
  kanEtiket: { fontSize: 11, fontWeight: '900', letterSpacing: 1.2 },
  kanDeger: { fontSize: 28, lineHeight: 34, fontWeight: '900' },
  bilgiler: { gap: 14 },
  satir: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  satirIkon: { fontSize: 22, lineHeight: 28 },
  satirEtiket: { fontSize: 12.5, fontWeight: '700' },
  satirDeger: { fontSize: 16.5, lineHeight: 24, fontWeight: '700', marginTop: 2 },
  altDugmeler: { flexDirection: 'row', gap: 10 },
  ikincil: { flex: 1, borderWidth: 1, borderRadius: 14, paddingVertical: 12, alignItems: 'center' },
  ikincilMetin: { fontSize: 14.5, fontWeight: '700' },
});
