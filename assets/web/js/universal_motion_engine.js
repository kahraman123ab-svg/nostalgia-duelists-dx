// 106,000 Cards Natural Language Trigger & 60 FPS Mechanical VFX Engine
(function () {
  const FX_MAP = {
    SUMMON_BURST: { name: "✨ ÇAĞRI PATLAMASI (Summon Nova)", col: "#38bdf8", icon: "💥", sound: "cast" },
    ATTACK_AURA: { name: "⚔️ KRİTİK KESİŞ (Slash Crit)", col: "#f43f5e", icon: "⚔️", sound: "attack" },
    OBLITERATE: { name: "🌌 BOYUT KARADELİĞİ (Obliterate)", col: "#a855f7", icon: "🕳️", sound: "destroy" },
    DRAW_CARD: { name: "🃏 KART ÇEKME IŞILTISI (Card Sparkle)", col: "#eab308", icon: "✨", sound: "draw" },
    POWER_SURGE: { name: "⚡ GÜÇ DALGASI (Power Surge)", col: "#10b981", icon: "⚡", sound: "buff" },
    SHIELD_PRISM: { name: "🛡️ PRİZMA KALKANI (Shield Prism)", col: "#0ea5e9", icon: "🛡️", sound: "shield" },
    FLAME_BURST: { name: "🔥 CEHENNEM ALEVİ (Flame Burst)", col: "#ea580c", icon: "🔥", sound: "impact" },
    DIVINE_HEAL: { name: "💖 İLAHİ İYİLEŞME (Divine Heal)", col: "#ec4899", icon: "💖", sound: "heal" }
  };

  window.TRIGGER_CARD_ANIMATION = function (card, targetEl) {
    if (!card || !window.RENDERER || !window.RENDERER.motionLayer) return;
    const triggers = card.animTriggers || [];
    if (!triggers.length) return;

    const primary = triggers[0];
    const meta = FX_MAP[primary.type] || FX_MAP.POWER_SURGE;

    // 1. Play sound
    if (window.AUDIO && window.AUDIO.sfx) {
      window.AUDIO.sfx(meta.sound || "click");
    }

    // 2. Play mechanical banner
    if (window.RENDERER.fx && window.RENDERER.fx.showPhaseSweep) {
      window.RENDERER.fx.showPhaseSweep(
        `${meta.icon} ${card.name_tr || card.name_en}`,
        meta.name,
        meta.col
      );
    }

    // 3. Target Element Particle Pulse
    if (targetEl) {
      targetEl.classList.add("card-nlp-pulse");
      targetEl.style.boxShadow = `0 0 28px ${meta.col}, 0 0 50px ${meta.col}`;
      setTimeout(() => {
        targetEl.classList.remove("card-nlp-pulse");
        targetEl.style.boxShadow = "";
      }, 700);
    }
  };
})();
