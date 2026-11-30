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
