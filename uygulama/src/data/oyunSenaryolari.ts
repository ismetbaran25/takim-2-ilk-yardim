// src/data/oyunSenaryolari.ts
// Eğitici oyunlarda her kartın durumunu anlatan kısa kampüs sahneleri.
// Sahneler YALNIZCA durumu anlatır; ne yapılacağını söylemez (o bilgi kartlardan gelir).
// Sahneleri Claude örnek olarak yazdı; Feyza'nın kontrolüne gönderilecek.
export const OYUN_SENARYOLARI: Record<string, string> = {
  // Ciddi vakalar
  c01: 'Kampüste biri birden yere yığıldı. Seslendiğinde tepki vermiyor ve göğsü inip kalkmıyor.',
  c02: 'Arkadaşın cam kapıya çarptı. Kolundaki yaradan kan fışkırıyor ve durmuyor.',
  c03: 'Arkadaşının yüzünün bir tarafı birden kaydı, konuşması bozuldu ve kolunu kaldıramıyor.',
  c04: 'Hocan ders sırasında göğsünde sıkışma olduğunu söylüyor. Ağrı koluna yayılıyor ve soğuk soğuk terliyor.',
  c05: 'Arkadaşının yemekten sonra dudakları ve dili şişti; nefes almakta zorlanıyor.',
  c06: 'Yurtta arkadaşın yanlışlıkla çamaşır suyu içti.',
  // İlk yardım kartları
  i01: 'Basketbol oynarken arkadaşının bileği burkuldu. Bileği şişiyor ve üzerine basınca acıyor.',
  i02: 'Kafeteryada arkadaşının eline sıcak çay döküldü; eli kızardı ve yanıyor.',
  i03: 'Ders sırasında arkadaşının burnu aniden kanamaya başladı.',
  i04: 'Uzun bir kuyrukta beklerken arkadaşın birden bayılıp yere düştü.',
  i05: 'Bahçede otururken arkadaşını arı soktu; sokulan yer şişmeye başladı.',
  i06: 'Atölyede çalışırken arkadaşın maket bıçağıyla parmağını kesti; parmağı kanıyor.',
  i07: 'Yemekhanede arkadaşının boğazına lokma kaçtı; öksürmeye çalışıyor.',
  i08: 'Sıcak bir günde uzun süre güneşte kalan arkadaşının cildi çok sıcak, bilinci bulanıklaşıyor.',
  i09: 'Kütüphanede bir öğrenci birden yere düştü; kolları ve bacakları kasılıyor.',
  i10: 'Rüzgârlı havada arkadaşının gözüne bir şey kaçtı; gözü sulanıyor ve ovmak istiyor.',
};
