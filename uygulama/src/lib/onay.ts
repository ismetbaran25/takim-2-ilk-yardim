// src/lib/onay.ts
// Telefon araması gibi işlemlerden önce kullanıcıdan onay ister.
// Web'de Alert düğmeleri çalışmadığı için window.confirm kullanılır.
import { Alert, Platform } from 'react-native';
import { c } from '@/i18n/diller';

export function onayIste(mesaj: string, onay: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(mesaj)) onay();
    return;
  }
  Alert.alert(c('Onay'), mesaj, [
    { text: c('Vazgeç'), style: 'cancel' },
    { text: c('Evet'), onPress: onay },
  ]);
}
