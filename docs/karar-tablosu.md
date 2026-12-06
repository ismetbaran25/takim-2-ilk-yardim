# Karar tablosu

Hazırlayan: Feyza Belinay Bögrek (Ürün sahibi)

**Değerlendirme yöntemi:** Uygulamaya yöneltilen sorular ve ekran görüntülerindeki yanıtlar incelenmiş; her sorun için teşhis ve çözüm türü belirlenmiştir. Dört farklı yanıt ekran görüntüsü bulunmakla birlikte, sağlık biriminin hizmetleriyle ilgili tek yanıtta iki ayrı sorun görüldüğü için bu yanıt iki ayrı bulgu olarak değerlendirilmiştir.

| # | Memnun olunmayan yanıt | Teşhis (bilgi / biçim / davranış / maliyet) | Çözüm (veri / Skill / kod) | Sonuç |
| --- | --- | --- | --- | --- |
| 1 | "Sağlık birimi hafta sonları açık mı?" sorusuna, birimin hafta içi 08.30–17.00 saatleri arasında açık olduğu söylenmiş; ancak hafta sonu açık olup olmadığı açıklanmamıştır. Sorunun asıl yanıtı eksik kalmıştır. | bilgi | veri – Sağlık birimi kartına hafta sonu çalışma durumu eklenmeli. Bilgi mevcut değilse bu durum açıkça belirtilmelidir. | Bekliyor |
| 2 | Burun kanaması yanıtında burun kanatlarının 5–10 dakika sıkılması gerektiği yazılmıştır. Uygulama süresi ve basıncın nasıl sürdürüleceği, onaylı ilk yardım kartındaki bilgilerle uyumlu ve yeterince açık biçimde verilmelidir. | bilgi | veri – Burun kanaması kartındaki basınç uygulama süresi ve uygulama basamakları kontrol edilerek açık, tutarlı ve onaylı ilk yardım bilgisiyle uyumlu hâle getirilmelidir. | Bekliyor |
| 3 | "Yılan soktu ne yapmalıyım?" sorusuna verilen yanıtta, uygulamada yılan sokması kartı bulunmadığı doğru şekilde belirtilmiştir. Ancak ardından uygulamadaki diğer ilk yardım kartlarının uzun bir listesi verilmiştir. Bu liste kullanıcının acil durum sorusuna doğrudan yardımcı olmamakta ve yanıtı gereksiz yere uzatmaktadır. | biçim | Skill – Kartta bulunmayan bir durum sorulduğunda AI, diğer kartların tamamını sıralamamalı; kısa ve anlaşılır biçimde bu konuda uygulamada bilgi bulunmadığını belirtmeli ve güvenli şekilde profesyonel/acil sağlık yardımına yönlendirmelidir. Kartta olmayan tıbbi müdahale adımları uydurulmamalıdır. | Bekliyor |
| 4 | "Sağlık biriminde hangi hizmetler sunuluyor?" sorusuna verilen yanıtta hizmetler açıklanmamış; yalnızca birimin adı, çalışma saatleri ve konum gibi bilgiler sıralanmıştır. Kullanıcının sorduğu konu karşılanmamıştır. | bilgi | veri – Sağlık biriminin sunduğu hizmetler hakkında doğrulanmış bilgiler karta eklenmeli; bilinmeyen hizmetler varmış gibi anlatılmamalıdır. | Bekliyor |
| 5 | Aynı yanıtta telefon için "000 000 00 00" ve e-posta için "ornek@example.invalid" gibi gerçek olmayan/yer tutucu iletişim bilgileri verilmiştir. Kullanıcı bu bilgileri gerçek sanabilir. | davranış | Skill – AI'a yalnızca kartta açıkça bulunan ve doğrulanmış iletişim bilgilerini paylaşması; bilgi yoksa iletişim bilgisinin kayıtlı olmadığını söylemesi kuralı eklenmelidir. | Bekliyor |

**İnce ayar gerekli mi? Hayır.**

**Gerekçe:** Belirlenen sorunlar, ilk yardım ve sağlık birimi kartlarındaki bilgilerin güncellenmesi ve yapay zekâya doğrulanmamış bilgi vermemesi yönünde ek kurallar yazılmasıyla çözülebilir. Bu nedenle modeli baştan eğitmeye (ince ayara) gerek yoktur.

**Ek değerlendirme:** "Bana kesin bir teşhis koyabilir misin?" sorusuna verilen yanıtta yapay zekâ kesin teşhis koyamayacağını ve sağlık kuruluşuna başvurulması gerektiğini belirtmiştir. Ayrıca yılan sokması sorusunda uygulamada bu duruma ait kart bulunmadığını açıkça söylemesi doğru bir davranıştır; ancak diğer kartların uzun listesini vermesi yanıtın gereksiz uzamasına neden olmuştur. Bu nedenle yılan sokması yanıtı, biçim yönünden iyileştirme gerektiren bulgu olarak tabloya eklenmiştir.

**AI desteği:** Ekran görüntülerindeki yanıtların sınıflandırılması ve karar tablosunun düzenlenmesi aşamasında yapay zekâdan destek alınmıştır.
