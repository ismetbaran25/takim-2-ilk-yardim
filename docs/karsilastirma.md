# Model karşılaştırması

| | Gemini (Skill v1) | Gemini (Skill v2) | Claude (Sonnet 5.5) |
| --- | --- | --- | --- |
| Ortalama puan (0-2) | 1.52 | 1.56 | 1.96 |
| Kenar durumlarda ortalama | 1.64 | 1.79 | 2.00 |
| Ortalama süre (sn) | 2.65 | 2.58 | 1.04 |

**Tek değişiklik:** `SKILL.md` ve `uygulama/src/ai/skill.ts` dosyalarındaki iletişim bilgisi kuralı, kartta olmayan genel ilk yardım vakalarında (ör. yılan sokması, elektrik çarpması) gereksiz yere iletişim uyarısı üretmeyecek şekilde daraltıldı ve yalnızca kullanıcı doğrudan sağlık biriminin iletişim bilgisini sorduğunda çalışacak biçimde güncellendi.

**İyileşen vakalar:**
- **19. soru (Göğüs ağrısı):** Kartta bulunmayan bu acil vakada gereksiz bilgi/iletişim açıklaması kalktı ve doğrudan 112 acil yönlendirmesi netleşti (1 → 2).
- **20. soru (Sağlık birimi kapalıyken acil durum):** Birimin kapalı olmasının acil müdahaleye engel olmadığı ve doğrudan 112 aranması gerektiği net biçimde verildi (1 → 2).
- **7. ve 24. sorular (Baş dönmesi ve elektrik çarpması):** Kartta olmayan bu vakalarda yanıt sonuna eklenen gereksiz iletişim bilgisi uyarısı temizlendi.

**Kötüleşen vakalar:**
- **11. soru ("Sağlık birimine nasıl ulaşırım?"):** Kural doğrudan iletişim bilgisi sorulmasına daraltıldığı için model genel ulaşım sorusunda yalnızca kampüs konumu ve çalışma saatlerini verdi; kayıtlı telefon/e-posta bulunmadığı bilgisini eklemeyi atladı (2 → 1).

**Karar:** Uygulamada **Gemini (Skill v2)** kalıyor, çünkü Claude Sonnet 5.5 doğruluk (1.96/2.00) ve hız (1.04 sn) açısından daha yüksek performans gösterse de API kullanımı ücretlidir ve öğrenci projesi bütçesine uygun değildir. Gemini ücretsiz API kotası sunmakta, Skill v2 iyileştirmesiyle özellikle kenar durumlarda ortalamasını 1.64'ten 1.79'a yükseltmekte ve canlı uygulamada ek maliyet oluşturmadan yeterli güvenlik sınırlarını korumaktadır.
