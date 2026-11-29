/**
 * MINIKAGO NOSTALGIA TURKISH VOICE & QUOTE SYSTEM
 * Pure, natural authentic Turkish anime dubbing quotes without metallic/robotic synthesis.
 * Uses native Web Speech API (tr-TR / Turkish Natural Voice) with speech rate, pitch tuning
 * and an on-screen animated visual Voice Shout Toast!
 */
(function() {
  const MINIKAGO_QUOTES = {
    // Inazuma Eleven (Raimon & Inazuma Japan)
    "endou": [
      "Futbol oynamaktan asla vazgeçmeyeceğiz!",
      "Hadi çocuklar, son düdüğe kadar pes etmek yok!",
      "Tanrının Eli! Bu kaleyi kimse geçemez!"
    ],
    "gouenji": [
      "Ateş Kasırgası! Ağları delip geçeceğiz!",
      "Benim ateşim asla sönmez!",
      "Bakugou Koetetsu! Ateşin gücünü hisset!"
    ],
    "kidou": [
      "Tüm sahayı okuyorum! Taktik İmparatoru sahada!",
      "İllüzyon Topu! Şimdi atağa kalkıyoruz!"
    ],
    "fubuki": [
      "Buzul Şutu! Soğuk rüzgarlar arkamızda!",
      "Rüzgar ol, kar ol, durdurulamaz ol!"
    ],
    "tsurugi": [
      "Ölüm Kılıcı! Bu şut karanlığı bile yırtar!",
      "Kaybetmek benim kitabımda yok!"
    ],
    "kageyama": [
      "Bu maçı kazanmak için her şey mübahtır!",
      "Karanlık strateji başladı!"
    ],
    "inazuma": [
      "Raimon ruhu asla pes etmez!",
      "Hep birlikte, zafere doğru!"
    ],

    // Beyblade (Bakuten Shoot, Metal Fight, Burst)
    "takao": [
      "Hadi Dragoon! Kasırganın gücünü göster!",
      "Beyblade sevgim asla yenilmeyecek!"
    ],
    "dragoon": [
      "Hadi Dragoon! Göklerin fırtınasıyla saldır!",
      "Ejderha Kasırgası! Bütün gücünle dön!"
    ],
    "kai": [
      "Dranzer, alevlerinle küle çevir!",
      "Beni yenebileceğini mi sandın? Dranzer, Alev Oku!"
    ],
    "dranzer": [
      "Dranzer! Kızıl ankanın ateşiyle parla!",
      "Alev Kasırgası!"
    ],
    "ray": [
      "Driger, beyaz kaplanın pençesini göster!",
      "Işık hızında saldırı, Driger!"
    ],
    "max": [
      "Draciel, su kalkanını aç! Savunma bizim işimiz!"
    ],
    "ginga": [
      "Pegasus! Yıldız Parçası Saldırısı!",
      "Blader ruhumuz göklere yükseliyor!"
    ],
    "pegasus": [
      "Uç Pegasus! Gökyüzünü yararak saldır!",
      "Yıldız Fırtınası!"
    ],
    "ryuga": [
      "L-Drago! Karanlığın ejderhası tüm enerjiyi yutacak!",
      "Sadece en güçlüler ayakta kalır!"
    ],
    "kyoya": [
      "Leone! Kral Aslanın Yele Fırtınası!",
      "Kaya gibi sağlamız!"
    ],
    "valt": [
      "Valtryek! Rush Launch ile hızlı başla!",
      "Patlatmalı Bitiş ile kazanacağız!"
    ],
    "shu": [
      "Spryzen, Çift Yönlü Karşı Saldırı!",
      "Mükemmel dönüş, kusursuz teknik!"
    ],
    "beyblade": [
      "3, 2, 1... Hadi Fırla!",
      "Kutsal Canavarın uyanışını izle!"
    ],

    // Monsuno
    "chase": [
      "Monsuno fırla! Lock, göster gücünü!",
      "Çekirdek aktifleşti! Savaş başlasın!"
    ],
    "lock": [
      "Kükre Lock! Ayı pençesiyle ez geç!"
    ],
    "monsuno": [
      "Monsuno Çekirdeği devrede! Fırla!"
    ],

    // Slugterra
    "eli": [
      "Hadi Burpy! Alev patlaması zamanı!",
      "Sülük Fırlatıcı hazır, hedef kilitlendi!"
    ],
    "slug": [
      "100 mil hızla fırla!",
      "Sülük enerjisi maksimumda!"
    ],

    // Gormiti
    "gormiti": [
      "Elementlerin Lordları uyandı!",
      "Toprak, Hava, Deniz ve Orman adına!"
    ],

    // Scan2Go & Digimon & Pokémon (Minika Kuşağı)
    "scan2go": [
      "Kart okutuldu! Turbo motorları ateşle!"
    ],
    "pokemon": [
      "Seni seçtim! Sahaya çık ve tüm gücünle savaş!"
    ],
    "digimon": [
      "Dijital evrim tamamlandı! Saldırıya geç!"
    ],

    // Generic MinikaGO Anthem
    "default_minikago": [
      "MinikaGO efsaneleri sahada! Zafere doğru!",
      "Heyecan dorukta, maç şimdi başlıyor!"
    ]
  };

  function findQuoteForCard(card) {
    if (!card) return null;
    const name = ((card.name || "") + " " + (card.name_tr || "") + " " + (card.universe || "") + " " + (card.race || "")).toLowerCase();

    for (const key of Object.keys(MINIKAGO_QUOTES)) {
      if (name.includes(key)) {
        const arr = MINIKAGO_QUOTES[key];
        return arr[Math.floor(Math.random() * arr.length)];
      }
    }

    // Check if card belongs to MinikaGO universes
    const u = (card.universe || "").toLowerCase();
    if (u.includes("inazuma") || u.includes("beyblade") || u.includes("monsuno") || u.includes("slugterra") || u.includes("gormiti") || u.includes("scan2go") || u.includes("pokemon") || u.includes("digimon")) {
      const defs = MINIKAGO_QUOTES["default_minikago"];
      return defs[Math.floor(Math.random() * defs.length)];
    }
    return null;
  }

  function showDubbingToast(speakerName, quoteText) {
    let container = document.getElementById("minikago-dub-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "minikago-dub-container";
      container.style = `
        position: fixed; bottom: 85px; left: 50%; transform: translateX(-50%);
        z-index: 9999999; pointer-events: none; display: flex; flex-direction: column;
        align-items: center; gap: 8px; width: 92%; max-width: 580px;
      `;
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = "minikago-dub-toast";
    toast.style = `
      background: linear-gradient(135deg, rgba(249, 115, 22, 0.95), rgba(30, 58, 138, 0.95));
      border: 2px solid #fbbf24; border-radius: 12px; padding: 10px 18px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.6), 0 0 15px rgba(249, 115, 22, 0.5);
      color: #fff; display: flex; align-items: center; gap: 14px;
      animation: dubPopIn 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      backdrop-filter: blur(8px);
    `;

    toast.innerHTML = `
      <div style="font-size: 28px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.4));">🎙️</div>
      <div style="display: flex; flex-direction: column; text-align: left;">
        <span style="font-size: 11px; font-weight: bold; color: #fde047; text-transform: uppercase; letter-spacing: 1px;">
          📺 MINIKAGO DUBLAJ • ${speakerName}
        </span>
        <span style="font-size: 15px; font-weight: 700; color: #ffffff; text-shadow: 0 1px 3px rgba(0,0,0,0.7); line-height: 1.3;">
          "${quoteText}"
        </span>
      </div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.transition = "opacity 0.4s ease, transform 0.4s ease";
      toast.style.opacity = "0";
      toast.style.transform = "translateY(15px) scale(0.95)";
      setTimeout(() => toast.remove(), 420);
    }, 2800);
  }

  window.MINIKAGO_VOICE_SYSTEM = {
    speakCard(card) {
      if (!card) return;
      const quote = findQuoteForCard(card);
      if (!quote) return;

      const speaker = card.name_tr || card.name || "Kahraman";
      // 1. Show Visual Cinematic Dubbing Toast
      showDubbingToast(speaker, quote);

      // 2. Play Pure Natural Human Voice via Web Speech API (NO robotic/metallic sound)
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel(); // Stop overlap
          const u = new SpeechSynthesisUtterance(quote);
          u.lang = "tr-TR";
          u.rate = 1.08; // Energetic anime dubbing pace
          u.pitch = 1.05; // Natural hero pitch

          // Pick best Turkish human voice if installed on Android/Chrome
          const voices = window.speechSynthesis.getVoices();
          const trVoice = voices.find(v => v.lang === "tr-TR" || v.lang.startsWith("tr"));
          if (trVoice) u.voice = trVoice;

          window.speechSynthesis.speak(u);
        } catch (e) {
          console.warn("Speech synthesis non-critical fallback:", e);
        }
      }
    }
  };

  // Add animation keyframes
  if (!document.getElementById("minikago-dub-style")) {
    const st = document.createElement("style");
    st.id = "minikago-dub-style";
    st.textContent = `
      @keyframes dubPopIn {
        from { opacity: 0; transform: translateY(20px) scale(0.85); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
    `;
    document.head.appendChild(st);
  }
})();
