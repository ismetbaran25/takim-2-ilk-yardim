import { Link } from 'expo-router';
import { Linking, Pressable, StyleSheet } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import veri from '@/data/veri.json';
import { onayIste } from '@/lib/onay';

// Numara yalnızca veri.json'daki sağlık birimi bilgisinden alınır; içindeki rakamlar dışında her şey atılır.
const birim = veri.birim;
const birimNumarasi = (birim.iletisim.match(/Telefon:\s*([\d\s]+)/)?.[1] ?? '').replace(/\D/g, '');

function birimiAra() {
  if (!birimNumarasi) return;
  onayIste(`${birim.ad} aranacak (${birim.saatler}). Devam etmek istiyor musunuz?`, () => {
    Linking.openURL(`tel:${birimNumarasi}`);
  });
}

export default function AnaSayfa() {
  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title" style={styles.title}>
        Kampüs Sağlık Asistanı
      </ThemedText>

      <Link href="/cards" asChild>
        <Pressable style={styles.button}>
          <ThemedText style={styles.buttonText}>İlk Yardım Kartları</ThemedText>
        </Pressable>
      </Link>

      <Link href="/sor" asChild>
        <Pressable style={styles.button}>
          <ThemedText style={styles.buttonText}>Soru Sor</ThemedText>
        </Pressable>
      </Link>

      {birimNumarasi !== '' && (
        <Pressable style={[styles.button, styles.birimButton]} onPress={birimiAra}>
          <ThemedText style={styles.buttonText}>Sağlık Birimini Ara</ThemedText>
        </Pressable>
      )}

      <ThemedText style={styles.note}>
        Bu uygulama teşhis koymaz, ilaç önermez. Acil durumda 112'yi arayın.
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 },
  title: { textAlign: 'center', marginBottom: 16 },
  button: {
    backgroundColor: '#2563eb',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 10,
    minWidth: 240,
    alignItems: 'center',
  },
  birimButton: { backgroundColor: '#059669' },
  buttonText: { color: '#fff', fontWeight: '600' },
  note: { textAlign: 'center', marginTop: 24 },
});