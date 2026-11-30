# NOSTALGIA DUELISTS DX — VERSİYON TARİHÇESİ, KIRILMA VE ÖLÜM RAPORU (CALISAN_SURUM.md)

Bu belge; projenin doğumundan (v1.0), zirve yaptığı kararlı haline (v7.8 - v7.9), aşırı yükleme ve bağlam çürümesi nedeniyle "kırıldığı ve öldüğü" aşamalara (v8.0 - v15.0) ve nihayet kurtarılıp stabilize edildiği bugüne kadarki **tüm versiyon numaralarını, eklenen özellikleri, hata nedenlerini ve kilit kuralları** kayıt altına alır.

---

## 📜 1. BÖLÜM: VERSİYON GELİŞİM ÇİZELGESİ VE ÖZELLİKLER

### 🟢 v1.0.0 — Temel Doğuş (Universal Offline Edition)
- **Boyut / Altyapı:** ~2 GB Full HD Universal Offline APK.
- **Temel Özellikler:** 
  - 126.763 resmi kart arşivi (17 TCG evreni: Yu-Gi-Oh, Buddyfight, Vanguard, Digimon, Pokémon, Battle Spirits, Duel Masters, vb.).
  - Çevrimdışı SQLite/JS tabanlı kart motoru (`apk_boot.js`).
  - Hızlı Düello (Quick Duel), Deste Kurucu ve Paket Açma (Booster Packs) çekirdek arayüzü.

### 🟢 v7.8 - v7.9 — Altın Çağ (Zirve ve En Kararlı Çalışan Sürüm)
- **Durum:** Oyunun en pürüzsüz, en hızlı ve hatasız çalıştığı referans taban.
- **Özellikler:**
  - Orijinal klasik **Future Card Buddyfight Saikyou Playmat** saha zemini.
  - Kararlı Hızlı Düello yapay zeka eşleşmesi.
  - Kart sürükle-bırak mekaniği, can puanı hesaplayıcı ve akıcı anime ses efektleri.
  - Hafifletilmiş, kasmayan saf 2D/2.5D masaüstü hissi.

### 🟡 v8.0 — "Console Edition" & Kozmetik Patlaması
- **Commit:** `0f97684` / `b24bad2` / `4dd8a5d`
- **Eklenenler:**
  - Battle Spirits CrossOver Katsuya Fumi görsel roman mağaza animasyonları (Live2D benzeri etkileşim).
  - Nintendo Switch tarzı 6 element vitrini ve dokunsal titreşim (Haptics micro-texture).
  - 130.000 kartlık semantik 3D çağırma sütunları (`3e9970d`).
- **İlk Belirtiler:** Arayüz ağırlaşmaya başladı; RAM tüketimi arttı.

### 🔴 v8.5 - v9.0 — "Ultimate Parallax" ve Kırılma Başlangıcı
- **Commit:** `ffd2e65` / `562c2b1` / `785d552`
- **Ne Oldu?:** Vanguard Dear Days 2 dinamik 3D eğimli stadyum arenası ve jiroskopik kamera entegre edildi.
- **Kırılma (Break Point):** 
  - Kartları sahaya sürüklerken daktilo gibi kamera kayması (typewriter camera shift) başladı.
  - `ui_duel.js` içinde sözdizimi (SyntaxError) ve `activeDeck` tanımsız hataları oluştu.
  - Hızlı Düello ekranında açılır kutularda sonsuz döngü (infinite redirect freeze) meydana geldi.

### 🔴 v10.0 - v12.0 — "Burning Blood & AI Playmat" (Projenin Ölüm Ânı)
- **Commit:** `24c7082` / `7d2b8b8`
- **Ne Oldu?:** Spike Chunsoft One Piece Burning Blood toon shader motoru eklendi; ardından orijinal saha kaldırılıp yerine yapay zeka üretimi (AI Generated) turnuva playmat'ı zorlandı.
- **Ölüm Nedeni (Death Point - Güvercin Deliği & Bağlam Çürümesi):**
  - Orijinal nostaljik atmosfer tamamen yok oldu.
  - Deste zeminine devasa pusulalar/kadranlar oturdu, deste sağ köşeden kayıp sahanın ortasına fırladı.
  - Yapay zeka asistana "düzelt" dendiğinde vizyonu değiştirdi ama mantığı bozdu; kılıflar tamamen kayboldu ve oyun oynanamaz hale geldi.

### 🟢 v13.0 - v15.0 → Geri Dönüş ve Temizlenme (Rollback)
- **Kullanıcı Müdahalesi:** Kullanıcı tüm bozuk AI sürümlerini sildirdi; `v7.8 - v7.9` saf kararlı tabanına geri çekilme emri verdi.
- **Kurtarma Adımları:**
  - AI Playmat tamamen kazındı, orijinal klasik Buddyfight sahası restore edildi (`2bf321e`).
  - 130 adet Future Card Buddyfight kılıfı projeye dahil edildi.
  - Kod tabanı `v7.9-pure-buddyfight-sleeves` ve `v7.9-patch-buddyfight-wiki` olarak mühürlendi.

---

## 📌 2. BÖLÜM: MEVCUT DURUM VE KİLİTLİ KURALLAR (KIRMIZI ÇİZGİLER)

1. **PLAYMAT KURALI:**
   - Asla yapay zeka üretimi saha görseli kullanılmayacak.
   - Orijinal Future Card Buddyfight zeminine kesinlikle dokunulmayacak.
2. **KILIF (SLEEVES) KURALI:**
   - Kılıflar Hub, Wiki veya Paket menülerinin arkasına saklanmayacak.
   - Doğrudan **Deste Seçimi (Hızlı Düello)** ve **Deste Kurucu** ekranında görsel vitrin olarak yer alacak.
3. **MÜHENDİSLİK PROTOKOLÜ:**
   - Hatalı kod bağlama yapıştırılmayacak.
   - Değişiklik yapılmadan önce ve sonra sadece `diff` gösterilecek.
   - Simülasyon / Test kanıtı sunulmadan hiçbir APK "düzelttim" denilerek yüklenmeyecek.

---

## 🛠️ 3. BÖLÜM: HEDEF KOD VE ÇALIŞMA ODAĞI

- **Dosya:** `assets/web/js/ui_campaign.js` (Hızlı Düello Arayüzü)
- **Fonksiyon:** `onSleeveChanged(sleeveId)` ve `renderQuickDuel()`
- **Veri Kaynağı:** `assets/web/js/buddyfight_sleeve_gallery.js` (`window.BUDDYFIGHT_SLEEVE_GALLERY`)
- **Amaç:** Oyuncunun yatay şeritten dokunduğu kılıfın anında hem belleğe (`APP_STATE.settings.activeSleeve`) hem de görsel önizlemeye kaydedilip maçta sahaya yansıması.
