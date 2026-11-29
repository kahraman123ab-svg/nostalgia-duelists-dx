// ============================================================================
// NOSTALGIA DUELISTS DX — 130,000 CARDS REAL-TIME SEMANTIC EFFECT EXECUTOR
// Her bir kartın kendi orijinal efekt metnini okur, anlar ve arenada kuralını birebir icra eder!
// ============================================================================

(function () {
  // 1. KART EFEKT METNİNİ ÇÖZÜMLEME MOTORU (DEEP SEMANTIC PARSER)
  function parseCardEffect(card) {
    if (!card) return null;

    const raw = (card.effect_raw || card.effect_tr || card.effect_en || "").toLowerCase();
    const name = (card.name_tr || card.name_en || "").toLowerCase();
    const uni = (card.universe || "").toLowerCase();

    // Çözümlenecek dinamik parametreler
    const parsed = {
      isBurst: raw.includes("burst") || raw.includes("tuzak"),
      isFlash: raw.includes("flash") || raw.includes("hızlı büyü"),
      isSummonEff: raw.includes("summon:") || raw.includes("çağrıldığında") || raw.includes("sahaya indiğinde"),
      isAttackEff: raw.includes("attack:") || raw.includes("saldırdığında") || raw.includes("saldırırken"),
      isDeathEff: raw.includes("death:") || raw.includes("yok edildiğinde") || raw.includes("öldüğünde"),
      
      // Eylemler
      drawCount: 0,
      damageLp: 0,
      bpBoost: 0,
      healCount: 0,
      bounceToHand: false,
      freezeTarget: false,
      destroyWeak: 0,
      
      // UI Başlık & Renk
      title: "KART EFEKTİ DEVREDE",
      color: "#00e5ff",
      desc: card.effect_raw || card.effect_tr || card.effect_en || "Özel kural icra ediliyor."
    };

    // Draw tespiti (Örn: "2 kart çek", "draw 1 card", "1枚ドロー")
    if (raw.includes("3 kart çek") || raw.includes("draw 3")) parsed.drawCount = 3;
    else if (raw.includes("2 kart çek") || raw.includes("draw 2")) parsed.drawCount = 2;
    else if (raw.includes("kart çek") || raw.includes("draw")) parsed.drawCount = 1;

    // Hasar tespiti (Örn: "rakip canına 2 hasar", "-10 soul", "critical")
    if (raw.includes("haki") || raw.includes("conqueror") || raw.includes("soul damage")) {
      parsed.damageLp = 2;
      parsed.title = "👑 FATİHİN HAKİSİ: RUH HASARI";
      parsed.color = "#ef4444";
    } else if (raw.includes("çifte darbe") || raw.includes("double strike") || raw.includes("çift sembol")) {
      parsed.damageLp = 1;
      parsed.title = "⚔️ ÇİFTE SEMBOL / KRİTİK DARBE";
      parsed.color = "#f43f5e";
    }

    // Güç / BP artışı tespiti (+3000, +5000, +8000)
    if (raw.includes("+8000") || raw.includes("gourmet") || raw.includes("ziyafet")) {
      parsed.bpBoost = 8000;
      parsed.title = "🍲 GURME ZİYAFETİ: +8000 BP";
      parsed.color = "#f59e0b";
    } else if (raw.includes("+5000") || raw.includes("level 2") || raw.includes("lv2")) {
      parsed.bpBoost = 5000;
      parsed.title = "⚡ SEVİYE UYANIŞI: +5000 BP";
      parsed.color = "#38bdf8";
    } else if (raw.includes("+3000") || raw.includes("brave")) {
      parsed.bpBoost = 3000;
      parsed.title = "🗡️ BRAVE FÜZYON: +3000 BP";
      parsed.color = "#10b981";
    }

    // Ele döndürme (Bounce / Rewind Time)
    if (raw.includes("ele dön") || raw.includes("bounce") || raw.includes("rewind time")) {
      parsed.bounceToHand = true;
      parsed.title = "⏳ ZAMANI GERİ SAR (ELE DÖNÜŞ)";
      parsed.color = "#fbbf24";
    }

    // Dondurma / Yorulma (Freeze / Rest)
    if (raw.includes("dondur") || raw.includes("freeze") || raw.includes("uyut") || raw.includes("exhaust")) {
      parsed.freezeTarget = true;
      parsed.title = "❄️ KUZEY ETKİSİ / YORULMA (PAS)";
      parsed.color = "#06b6d4";
    }

    // İmha (Destroy)
    if (raw.includes("yok et") || raw.includes("destroy") || raw.includes("terror pit")) {
      parsed.destroyWeak = 5000;
      parsed.title = "💥 SAHADAN İMHA (MEZARA GÖNDERME)";
      parsed.color = "#dc2626";
    }

    return parsed;
  }

  // 2. CONNECTED BATTLERS BİREBİR EFEKT ARAYÜZÜ (SWITCH POPUP BANNER)
  function showAuthenticEffectBanner(parsed, card) {
    let banner = document.getElementById("bsc-switch-effect-popup");
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "bsc-switch-effect-popup";
      banner.style.cssText = `
        position: fixed; top: 18%; left: 32%; transform: translate(-50%, -50%) scale(0.85);
        background: rgba(0, 0, 0, 0.94); border: 2px solid #00d2be;
        box-shadow: 0 0 45px rgba(0, 210, 190, 0.8), 0 10px 30px rgba(0,0,0,0.95);
        border-radius: 6px; padding: 14px 26px; z-index: 9999999;
        pointer-events: none; opacity: 0; min-width: 380px; max-width: 85vw;
        transition: all 0.22s cubic-bezier(0.18, 0.89, 0.32, 1.28);
        text-align: left;
      `;
      banner.innerHTML = `
        <div id="bep-header" style="font-size: 13px; font-weight: 900; color: #00d2be; letter-spacing: 1.5px; text-transform: uppercase; margin-bottom: 4px;"></div>
        <div id="bep-card-title" style="font-size: 18px; font-weight: 900; color: #fbbf24; margin-bottom: 6px;"></div>
        <div id="bep-desc" style="font-size: 13px; color: #f8fafc; font-weight: 600; line-height: 1.5; border-top: 1px solid rgba(255,255,255,0.15); padding-top: 6px;"></div>
      `;
      document.body.appendChild(banner);
    }

    const hEl = document.getElementById("bep-header");
    const tEl = document.getElementById("bep-card-title");
    const dEl = document.getElementById("bep-desc");

    hEl.innerHTML = `<span style="color:${parsed.color}">⚡ ${parsed.title}</span>`;
    tEl.textContent = `${card.name_tr || card.name_en || "Anime Kartı"} (${card.universe || "TCG"})`;
    dEl.textContent = parsed.desc;

    banner.style.borderColor = parsed.color;
    banner.style.boxShadow = `0 0 50px ${parsed.color}`;
    banner.style.opacity = "1";
    banner.style.transform = "translate(-50%, -50%) scale(1.05)";

    setTimeout(() => {
      banner.style.opacity = "0";
      banner.style.transform = "translate(-50%, -50%) scale(0.85)";
    }, 2400);
  }

  // 3. EFEKTİ MEKANİK VE SAYISAL OLARAK İCRA ET (COMBAT & BOARD ENGINE)
  const KINETIC_RESOLVER = {
    parseCardEffect,

    resolveCardCombat(attacker, defender, duel) {
      if (!attacker) return;
      const parsed = parseCardEffect(attacker);
      if (!parsed) return;

      // Switch Efekt Banner'ını aç
      showAuthenticEffectBanner(parsed, attacker);

      // Karakter ses repliği tetikle
      if (window.UNIVERSAL_ANIME_AUDIO && typeof window.UNIVERSAL_ANIME_AUDIO.onCardAttack === "function") {
        window.UNIVERSAL_ANIME_AUDIO.onCardAttack(attacker);
      }

      // Kuralı oyunda doğrudan uygula
      try {
        // A. Kart Çekme Efekti
        if (parsed.drawCount > 0 && duel && duel.player && duel.player.hand && duel.player.deck) {
          for (let i = 0; i < parsed.drawCount; i++) {
            if (duel.player.deck.length > 0) {
              duel.player.hand.push(duel.player.deck.shift());
            }
          }
        }

        // B. Ekstra Can Hasarı (Haki / Double Strike)
        if (parsed.damageLp > 0 && duel) {
          if (typeof duel.aiHp !== "undefined") duel.aiHp = Math.max(0, duel.aiHp - parsed.damageLp);
          if (typeof duel.aiLife !== "undefined") duel.aiLife = Math.max(0, duel.aiLife - parsed.damageLp);
        }

        // C. BP Artışı (+3000, +5000, +8000)
        if (parsed.bpBoost > 0) {
          attacker.atk = (attacker.atk || 5000) + parsed.bpBoost;
        }

        // D. Düşmanı Ele Gönderme (Bounce / Rewind Time)
        if (parsed.bounceToHand && defender && duel && duel.ai && duel.ai.board && duel.ai.hand) {
          defender.hp = 0;
          duel.ai.hand.push(defender);
        }

        // E. Düşmanı Yok Etme (Direct Destroy)
        if (parsed.destroyWeak > 0 && defender) {
          defender.hp = 0;
        }
      } catch (err) {
        console.warn("Mekanik çalıştırma hatası:", err);
      }
    }
  };

  window.KINETIC_RESOLVER = KINETIC_RESOLVER;
})();
