# Sürüm notları

## 10. hafta (v0.1)

- Repo, Expo projesi (SDK 58, web çıktısı server modu), .gitignore, README iskeleti (İsmet Baran Kargaoğlu)
- Gemini SDK, ilk talimat ve /api/sor API route iskeleti (İsmet Baran Kargaoğlu)
- /api/sor gerçek Gemini anahtarıyla denendi; kılavuzdaki gemini-3.8-flash yoğunluk hatası (503) verdiği için model gemini-4-hydrogen yapıldı (İsmet Baran Kargaoğlu)
- Tanıtım sayfası GitHub Pages'te yayında: https://burgedag21-hub.github.io/takim-2-site/ (Bürge Dağ)

## 11. hafta (v0.2)

- Web uygulaması ve /api/sor EAS Hosting'de yayında: https://takim-2-ilk-yardim.expo.app (İsmet Baran Kargaoğlu)
- Uygulamanın adı "Kampüs Sağlık Asistanı" yapıldı (İsmet Baran Kargaoğlu)
- Gemini modeli gemini-3.5-flash-lite yapıldı: yanıt süresi 24–137 sn'den 2–3 sn'ye indi (İsmet Baran Kargaoğlu)
- YouTube kanalı açıldı ve Short 1 yayınlandı: https://www.youtube.com/shorts/ojJh-AvQC1M (Beren Doğan)
- Expo şablonu temizlendi: sekme çubuğu, Explore sayfası ve reset-project betiği kaldırıldı; sayfa düzeni Stack yapıldı (İsmet Baran Kargaoğlu)
- Sor ekranı ve 60 sn süre sınırı yayında (Sude Etyemez); 10 ilk yardım kartı ve sağlık birimi bilgisi eklendi (Feyza Belinay Bögrek)

## 12. hafta (v0.3)

- İlk Android APK derlendi (EAS Build, preview profili): https://expo.dev/artifacts/eas/quik-1u9adEGfQnCI_D3VxeUDtu6GZj-EoGwXkPx3sM.apk (İsmet Baran Kargaoğlu)
- Kart detayına "Benzer kartlar" alanı eklendi; ana sayfadaki "Sağlık Birimini Ara" düğmesi önce onay istiyor (Sude Etyemez)
- Uygulamanın tasarımı yenilendi: açık/koyu tema renkleri, her ekranda sağlık uyarısı, kart arama, detayda "Ne yapılır / Ne yapılmaz / 112" kutuları, Sor ekranında örnek sorular (Sude Etyemez)
- Uygulamanın teması tanıtım sayfasıyla aynı renklere getirildi: ışıklı zemin, cam paneller, geçişli düğmeler, numaralı ilk yardım adımları ve giriş animasyonları (Sude Etyemez)
- Sor ekranında Enter ile gönderme eklendi; web'de Shift+Enter yeni satır (Sude Etyemez)
- Tema beyaz-kırmızı ilk yardım temasına çevrildi; başlık çubuğu kırmızı, ana sayfada ilk yardım işareti (Sude Etyemez)
- Uygulamaya YouTube Shorts videoları için "Videolar" ekranı eklendi; videoya dokununca YouTube'da açılır (Sude Etyemez)
- "Acil Kırmızı" teması: ana sayfada kırmızı giriş bloğu, koyu kırmızı başlık çubuğu, onaylı 112 şeridi; düğme geçişi okunaklılık için #DC2626 → #991B1B (Sude Etyemez)
- Duyurular ekranı eklendi: veri.json'daki duyurular yeniden eskiye sıralanır, dokununca açılır; duyuru yokken boş durum gösterilir (Sude Etyemez)
- Sağlık Birimi ekranı eklendi: çalışma saatleri, konum, iletişim, cihaz saatine göre "şu an açık/kapalı" rozeti, onaylı arama (Sude Etyemez)
- Videolar ekranına Short 2 linki eklendi (Sude Etyemez)
- Sor ekranına ve kart aramasına mikrofonla sesle yazma (dikte) eklendi: 🎤 düğmesine basıp konuşunca metin kutuya yazılır; web'de tarayıcının ses tanıması (tr-TR), yeni paket yok; telefonda klavyenin dikte mikrofonu kullanılır (Sude Etyemez)
- PROTOTİP: 6 çok ciddi vaka kartı eklendi (nefes almama, şiddetli kanama, inme, göğüs ağrısı, anafilaksi, zehirlenme); Sor ekranında ya da kart aramasında bu durumlar yazılınca AI yanıtı beklenmeden "Hemen 112 ile iletişime geçin" uyarısı ve onaylı 112 düğmesi çıkar; kart metinleri içerik ekibinin kontrolünü bekliyor (Sude Etyemez)
- Ana sayfanın üstündeki 112 şeridi kaldırıldı; 112 uyarısı her ekranın altındaki sağlık uyarısında zaten var (Sude Etyemez)
- PROTOTİP: Ağrı Haritası ekranı eklendi: insan figüründe 22 bölge ve sırt/bel seçilebilir; bölge seçilince ağrı türleri (kas ağrısı, kramp, tendon ağrısı, burkulma, darbe vb.) çıkar, seçilen ağrı için altta ilk yardım öneri kartı gösterilir; göğüs ağrısında doğrudan 112 uyarısı çıkar; ilaç önerilmez, içerik ekibinin kontrolünü bekliyor (Sude Etyemez)
- Ana sayfadaki Hızlı erişim küçültüldü: 3 sütunlu küçük kutular (Sude Etyemez)
- Reels ekranı eklendi: videolar 3 kategori sütununda (İlk Yardım, Acil Durumlar, Uygulama); dokununca tam ekran oynatıcı açılır, yukarı-aşağı kaydırarak sonraki videoya geçilir; web'de youtube-nocookie gömülü oynatıcı, telefonda YouTube'da açılır; yeni paket yok (Sude Etyemez)
- Reels'te "Uygulama" sütunu yerine "Evde Tedaviler" sütunu eklendi; uygulama tanıtım videoları yalnızca Videolar ekranında kaldı (Sude Etyemez)
