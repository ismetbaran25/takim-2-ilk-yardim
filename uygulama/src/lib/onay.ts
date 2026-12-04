// src/lib/onay.ts
// Telefon araması gibi işlemlerden önce kullanıcıdan onay ister.
// Web'de Alert düğmeleri çalışmadığı için window.confirm kullanılır.
import { Alert, Platform } from 'react-native';

export function onayIste(mesaj: string, onay: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(mesaj)) onay();
    return;
  }
  Alert.alert('Onay', mesaj, [
    { text: 'Vazgeç', style: 'cancel' },
    { text: 'Evet', onPress: onay },
  ]);
}
