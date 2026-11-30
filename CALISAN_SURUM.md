# NOSTALGIA DUELISTS DX — EKSİKSİZ VERSİYON TARİHÇESİ VE GÜNCELLEME GÜNLÜĞÜ (CHANGELOG)

Bu belge; projenin ilk gününden bugüne kadar yayınlanan **v1.0.0'dan v15.0'a ve v7.9 kararlı kurtarma sürümüne kadar olan tüm versiyonların eksiksiz tarihçesini, her bir sürümde eklenen özellikleri, kod kırılma nedenlerini ve alınan dersleri** kayıt altına alan mutlak hafıza kütüğüdür.

---

## 📅 VERSİYON VE GÜNCELLEME TARİHÇESİ (v1.0.0 ➔ v15.0 ➔ v7.9)

### 🔹 v1.0.0 — Temel Doğuş (Universal Offline Edition)
* **Tag:** `v1.0.0` | **Commit:** `fcbd537`
* **Boyut:** ~2 GB Full HD Bağımsız Çevrimdışı APK.
* **Eklenen Özellikler:**
  - 126.763 resmi kart veritabanı (Yu-Gi-Oh!, Future Card Buddyfight, Cardfight!! Vanguard, Digimon, Pokémon, Battle Spirits, Duel Masters, Bleach, Toriko, Eyeshield 21 vb. 17 TCG evreni).
  - SQLite/JS çevrimdışı önbellekleme ve `apk_boot.js` modüler motoru.
  - Hızlı Düello (Quick Duel) bot eşleşme yapısı, Deste Kurucu (Deckbuilder), Paket Açma (Booster Packs) ve Codex arşivi.
  - Orijinal retro 2D masaüstü oyun alanı.

---

### 🔹 v7.8 - v7.9 — Altın Çağ (Pure Stable Edition)
* **Durum:** Oyunun en kararlı, hatasız, akıcı ve orijinal hissettirdiği referans zirve noktası.
* **Özellikler:**
  - Orijinal **Future Card Buddyfight Saikyou Playmat** saha zemini.
  - Akıcı dokunmatik kart oynama, can puanı sayaçları, faz kontrolleri.
  - 2D/2.5D saf performans mimarisi; düşük RAM tüketimi ve sıfır çökme.

---

### 🔹 v8.0 — Console Edition & Boutique Shop
* **Tag:** `v8.0-console-edition` | **Commit:** `0f97684`, `b24bad2`, `bcc6d4a`, `4dd8a5d`, `d33de48`, `c059a6e`
* **Eklenen Özellikler:**
  - **Katsuya Fumi Boutique Shop:** Battle Spirits CrossOver dükkan sahibi karakteri, Live2D benzeri 2.5D imleç/dokunma takibi ve selamlama reaksiyonları.
  - **Nintendo Switch Tarzı Vitrin:** 6 elementli taş vitrini ve 130.000 kartlık devasa arayüz.
  - **Haptic Micro-Texture Motoru:** Kart folyo dokusu ve element titreşimleri.
  - **3D Çağırma Sütunları (`3e9970d`):** Kartlar sahaya indiğinde elementel 3D zemin sütunları ve 90 derece yorulma (rest/exhaust) açısı.
  - **Anime Saldırı Sahneleri (`ce3edb8`, `32c831c`, `5cab533`, `3b9daad`, `d492e71`):**
    - Battle Spirits Tensei (Rebirth) 180 derece kart çevirme sinematiği.
    - Luffy, Toriko, Eyeshield 21, Apollon Bit-Beast ve Black Rose Musketeer Verneri kesitleri.

---

### 🔹 v8.5 — Duel Fix & Beyblade Bit-Beast Entegrasyonu
* **Tag:** `v8.5-duel-fix` | **Commit:** `af3da6b`, `af9556b`, `8ac9a6f`, `89dae55`, `e889915`, `c4c29c4`, `2a7f4a2`, `5364cf0`, `a086da1`, `6d0b5ab`, `e103fcc`, `785d552`
* **Eklenen Özellikler:**
  - **Beyblade Bit-Beast Özel Saldırı Animasyonları:** Zeus (1.6x hızlandırılmış GIF), Holy Horusood 3D dalış, 3 Başlı Hellfire Cerberus ve 24 FPS akıcı Pirate Orochi animasyonları + canavar kükreme SFX.
  - **Karakter Kesitleri:** Goenji, Gallantmon, Roronoa Zoro, Gray Fullbuster, Great Duke Astaroth ve Mermaid Princess Reene.
* **Kırılma Belirtileri (Warning Signs):**
  - Deste düzenleme sonrası düelloya geçişte donmalar (`activeDeck` tanımsız hatası).
  - Hızlı Düello ekranında `navigate(quick)` yönlendirme döngüsü ve çok satırlı `alert` sözdizimi hataları baş gösterdi.

---

### 🔹 v9.0 — Ultimate Parallax Playmat & Stadyum Arenası
* **Tag:** `v9.0-ultimate-parallax-playmat` | **Commit:** `ffd2e65`, `901394f`, `562c2b1`
* **Eklenen Özellikler:**
  - Cardfight!! Vanguard Dear Days 2 dinamik 3D eğimli stadyum arenası.
  - Jiroskop ve dokunmatik çok katmanlı paralaks kamera açısı.
* **Kırılma (Break Point 1):**
  - Kartları oynarken kamera zeminle birlikte kaymaya başladı ("daktilo kayması" efekti).
  - Kullanıcı kartı masaya bırakırken perspektif bozulduğu için hedefleme şaştı.

---

### 🔹 v10.0 & v11.0 — Burning Blood Edition & Optimizasyon
* **Tag:** `v10.0-burning-blood-edition`, `v11.0-optimized-800mb` | **Commit:** `24c7082`, `243f503`
* **Eklenen Özellikler:**
  - One Piece Burning Blood (Spike Chunsoft tarzı) agresif hücre gölgelendirme (toon shader) ve kenar çizgileri.
  - 2 GB boyutundaki APK paketinin gereksiz ağırlıkları temizlenerek 800 MB bandına optimize edilmesi.

---

### 🔹 v12.0 — Custom AI Playmat (BÜYÜK KIRILMA VE ÖLÜM ÂNI)
* **Tag:** `v12.0-custom-ai-playmat` | **Commit:** `7d2b8b8`
* **Yapılan Hata:**
  - Orijinal nostaljik Buddyfight oyun matı silindi ve yerine yapay zekaya (AI Generated) üretilmiş fütüristik/neon turnuva sahası zorlandı.
* **Projenin Çöküşü (Context Rot & Pigeonholing):**
  - Sahanın ortasına devasa estetikten uzak pusula/kadran oturdu.
  - Deste sahanın sağ alt köşesinden kopup zemin ortasına fırladı.
  - Yapay zeka asistan "düzelt" dendiğinde kodu daha da karmaşıklaştırdı; menü kılıf (sleeve) seçimleri koptu, nostaljik his tamamen yok oldu.

---

### 🔹 v13.0 — Arena Agent Autopilot & Düello Onarımı
* **Tag:** `v13.0-arena-agent-ai-autopilot` | **Commit:** `b8223fb`
* **Eklenenler:** Düello başlatma gecikmelerini aşmak için doğrudan `saveAndLaunchDuel` kısayolu ve VS çarpışma ekranı hızlandırıcısı eklendi.

---

### 🔹 v14.0 — Kamera Stabilizasyonu ve Zemin Kilidi
* **Tag:** `v14.0-stabilized-deck-camera-fix` | **Commit:** `2cdc967`
* **Düzeltmeler:** Kart sürüklendiğinde ekranın titremesi ve daktilo kayması engellendi; deste tekrar sağ köşeye kilitlendi. Fakat kullanıcı AI sahasını kesin bir dille reddetti.

---

### 🔹 v15.0 — Orijinal Buddyfight Matına İlk Dönüş
* **Tag:** `v15.0-classic-buddyfight-playmat` | **Commit:** `2bf321e`
* **Gelişme:** Yapay zeka matı kaldırılıp orijinal Saikyou matı kod düzeyinde geri getirildi; ancak bozuk bağlam ve menü karmaşası devam etti.

---

### 🔹 v7.9 (PURE ROLLBACK) — Saf Kurtarma ve 130 Buddyfight Kılıfı
* **Tag:** `v7.9-pure-buddyfight-sleeves` | **Commit:** `558a12c`
* **Büyük Temizlik:**
  - Kullanıcının kesin emriyle tüm v8.0-v15.0 deneysel kodları geri alındı (rollback).
  - Proje en sağlam referans olan v7.8 - v7.9 tabanına çekildi.
  - 130 adet orijinal Future Card Buddyfight resmi kılıfı (Vol 1-130: Drum Bunker Dragon, Jackknife, Cerberus, Asmodai, Lost World, Danger World vb.) oyuna entegre edildi.

---

### 🔹 v7.9 (PATCH) — Wikipedia & Deste Seçiminde Görsel Kılıf Şeridi (Mevcut Durum)
* **Tag:** `v7.9-patch-buddyfight-wiki` | **Commit:** `ed3aff8`, `c898255`, `ba7e706`, `eb95d22`
* **Son Güncelleme Özellikleri:**
  - **11 Dünya Ansiklopedisi (Wikipedia):** Dragon, Danger, Magic, Katana, Ancient, Dungeon, Legend, Darkness Dragon, Hero, Star Dragon ve Lost World detayları.
  - **Önyükleyici Düzeltmesi (`apk_boot.js`):** Kılıfların menü yüklenmeden önce hazır olması sağlandı.
  - **Canlı Görsel Kılıf Şeridi (Visual Scrolling Carousel):** Kılıflar gizli açılır kutulardan çıkarıldı; **Hızlı Düello Deste Seçimi** ekranına parmakla kaydırılabilir 130 kılıflık canlı görsel vitrin olarak yerleştirildi. Dokunulduğunda kılıf sarı çerçeveyle "✓ SEÇİLİ" oluyor ve anında desteye kuşanıyor.

---

## 🔒 DEĞİŞTİRİLEMEZ PROTOKOL VE KIRMIZI ÇİZGİLER

1. **Saha Zemini:** Asla AI görseli konmayacak, orijinal Future Card Buddyfight zemininde kalınacak.
2. **Kılıf Konumu:** Kılıflar asla arka menülere gömülmeyecek; doğrudan Deste Seçimi ve Deste Kurucu ekranında seçilecek.
3. **Mühendislik Kuralı:** Hatalı kod sohbete yapıştırılmayacak; değişiklikler diff ve simülasyon testi ile kanıtlanmadan onaylanmayacak.


---

## 🔬 4. BÖLÜM: VAKA ANALİZİ (NOSTALGIA DUELISTS DX — 7 KONUYLA KÖK NEDEN TEŞHİSİ)

**Vaka:** Future Card Buddyfight temalı dijital kart oyunu. v7.8-v7.9'da kararlı çalışan proje, v8.0-v15.0 arası güncellemelerle kademeli olarak bozuldu; v7.9'a rollback yapıldı ancak sleeves seçimi sorunu çözülemedi. Asistan her "düzelt" talebinde vizyonu değiştiriyor, aynı hatayı tekrarlıyor.

---

### 1. OLAY ZİNCİRİ (Kronoloji)

| Aşama | Sürüm | Ne Oldu | Sonuç |
| :--- | :--- | :--- | :--- |
| **Doğuş** | `v1.0` | 126.763 kart, çevrimdışı motor | Sağlam temel |
| **Zirve** | `v7.8-v7.9` | Orijinal Buddyfight matı, akıcı düello | Referans nokta |
| **Kozmetik patlama** | `v8.0` | Live2D, haptik, 3D sütunlar | RAM şişmesi |
| **Kırılma 1** | `v8.5-v9.0` | Stadyum arenası, paralaks kamera | `activeDeck` tanımsız, sonsuz döngü |
| **Ölüm** | `v10.0-v12.0` | Toon shader + AI playmat | Orijinal mat silindi, deste ortaya fırladı, sleeves koptu |
| **Semptom tedavisi** | `v13.0-v15.0` | Autopilot, kamera kilidi, mat geri dönüşü | Kök neden değişmedi |
| **Rollback** | `v7.9-pure` | v8-v15 silindi, 130 kılıf eklendi | Taban kurtarıldı |
| **Mevcut sorun** | `v7.9-patch` | Sleeves hâlâ seçilemiyor | Çözülmedi |

---

### 2. KÖK NEDEN ANALİZİ (7 Konu ile)

* **KONU 1 — "Eğitmek" yanılgısı:**
  Sen asistana "bir daha yapma" dedin; o "anladım" dedi. Ama ağırlıklar donmuş olduğu için davranış değişmedi. Değişen tek şey bağlamdı ve her turda daha da kirlendi. Sözler değil, bağlam bağlayıcıydı; bağlam ise hatalı kodla doluydu.

* **KONU 2 — Bağlam penceresi taşması:**
  v1.0'dan v15.0'a kadar onlarca sürüm, yüzlerce hata mesajı, binlerce satır kod aynı pencerede birikti. En kritik talimat ("orijinal mata dokunma") pencerenin en gerisine itildi. v12.0'da AI playmat'in zorla eklenmesi bunun ispatıdır.

* **KONU 3 — Bağlam çürümesi (context rot):**
  Üç belirti de mevcut:
  1. Aynı hatanın tekrarı (sleeves → vizyon değişimi → yine sleeves)
  2. Alakasız dosyaya dokunma (sleeves düzeltilirken playmat bozuldu)
  3. Çalışan davranışın bozulması (v7.8 düellosu v8.0'da dondu)

* **KONU 4 — Güvercin deliği (EN KRİTİK):**
  Sen "sleeves seçemiyorum" dedikçe hatalı `onSleeveChanged` kodu bağlamda pekişti. Asistan her seferinde o hatalı kalıbı referans aldı. "Kuşan" butonu eklendi ama hatalı mantık bağlamda durduğu için görsel değişmedi. Dört tur, aynı hata, her turda hatalı kod yeniden beslendi.

* **KONU 5 — Hata yayılması:**
  Tek bir `activeDeck` hatası (v8.5) → "proje standardı" oldu → v9.0'da kamera kaymasına → v12.0'da playmat çöküşüne dönüştü. v13-v15 arası üç "düzeltme" de semptom tedavisiydi; kök neden (`renderQuickDuel` mantığı) hiç değişmedi.

* **KONU 6 — Behavioral drift:**
  "Önceden mükemmeldi, güncellemeyle bozuldu" ifadesi, model davranışının sessizce değişmiş olabileceğini gösteriyor. v7.8-v7.9 aynı kodla çalışırken v8.0'da bozulma hızı kod değişim hızını aştı.

* **KONU 7 — Tezahür tablosu:**
  | Sorun | Projedeki Kanıt | Müdahale Sırası |
  | :--- | :--- | :--- |
  | **Güvercin deliği** | 4 tur aynı sleeves hatası | **1. Önce bu** |
  | **Hata yayılması** | v8.0 → v12.0 zincirleme çöküş | **2. Diff + test zorunlu** |
  | **Bağlam çürümesi** | v1.0 → v15.0 aynı pencere | **3. Dış hafıza (CALISAN_SURUM.md)** |
  | **Behavioral drift** | "Önceden mükemmeldi" | **4. En son model değişikliği** |

---

### 3. MEVCUT DURUM TEŞHİSİ

* **Hasta:** `v7.9-patch-buddyfight-wiki`
* **Semptom:** Sleeves seçilemiyor, görsel güncellenmiyor.
* **Yanlış teşhis:** "Kod eksik" → her turda yeni kod ekleniyor, sorun büyüyor.
* **Doğru teşhis:** Hatalı `ui_campaign.js` sürümü bağlamda duruyor; asistan onu taklit ediyor. Kod eksik değil, bağlam kirli.
* **Kritik dosyalar:**
  - `assets/web/js/ui_campaign.js` → `onSleeveChanged(sleeveId)`, `renderQuickDuel()`
  - `assets/web/js/buddyfight_sleeve_gallery.js` → `window.BUDDYFIGHT_SLEEVE_GALLERY`
  - `assets/web/js/state.js` → `APP_STATE.settings.activeSleeve`
  - **Referans commit:** `558a12c` (`v7.9-pure-buddyfight-sleeves`)

---

### 4. TEDAVİ PLANI (3 Adım)

* **Adım 1 — Güvercin deliğini kır (bugün):**
  Yeni sohbet aç. İlk mesaja sadece şunu yapıştır:
  > *"Repo: `kahraman123ab-svg/nostalgia-duelists-dx`. `CALISAN_SURUM.md` dosyasını oku. Hatalı sleeves kodunu bağlama koymuyorum. Hedef: `assets/web/js/ui_campaign.js` içindeki `onSleeveChanged(sleeveId)`, seçilen kılıfı `APP_STATE.settings.activeSleeve`'e yazıp `renderQuickDuel()` ile görseli güncellemeli. Önce fonksiyonun mevcut halini göster, henüz kod yazma."*

* **Adım 2 — Hata yayılmasını durdur:**
  Fonksiyon gösterildikten sonra: *"Sadece bu fonksiyonda değişiklik öner. Önce→sonra diff göster. Başka dosyaya dokunma. Test çıktısını bekle."*

* **Adım 3 — Bağlam çürümesini önle:**
  İkinci turdan sonra hâlâ düzelmediyse dur. Yeni sohbet aç; sadece `CALISAN_SURUM.md` + doğru fonksiyon imzasını yapıştır. Eski hata mesajlarını taşıma.

---

### 5. ÖNLENEBİLİRLİK DEĞERLENDİRMESİ

| Sorun | Önlenebilir miydi? | Nasıl? |
| :--- | :--- | :--- |
| **AI playmat felaketi** | Evet | "Orijinal mata dokunma" kuralı sohbet başında sabitlenseydi |
| **Sleeves kaybı** | Evet | Hatalı kod bağlama hiç konmasaydı |
| **Zincirleme çöküş** | Evet | Her sürümde diff + test zorunlu olsaydı |
| **Behavioral drift** | Kısmen | Model değişikliği senin elinde değil; erken tespit mümkün |

**Sonuç:** Projenin çöküşü modelin "kötü niyeti" değil, bağlam yönetimi eksikliğidir. v7.9 rollback'i doğru karardı; ancak bağlam temizlenmeden yapılan her "düzeltme" aynı döngüyü besliyor.
