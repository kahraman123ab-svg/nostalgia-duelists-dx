/**
 * BATTLE SPIRITS OFFICIAL LEVEL 1 / 2 / 3 CORE EVOLUTION & RUNE SHIFT ENGINE
 * Whenever Core is moved onto a Spirit/Card:
 * - Calculates Level: Lv1 (1 Core), Lv2 (2-3 Cores), Lv3 (4+ Cores)
 * - Dynamically unlocks Lv1, Lv2, or Lv3 mechanics & stats
 * - Fires CrossOver 10s kinetic Canvas Particle Loop & Holographic Level Banner!
 */
(function () {
  const LEVEL_TIERS = {
    1: { name: "LV1: ÇAĞRI FORMU", boost: 0, fx: "#38bdf8", anim: "bsc-lv1-aura" },
    2: { name: "LV2: RUHANİ GÜÇLENME", boost: 3000, fx: "#fbbf24", anim: "bsc-lv2-aura" },
    3: { name: "LV3: NİHAİ SOUL DRIVE", boost: 6000, fx: "#f43f5e", anim: "bsc-lv3-aura" }
  };

  window.BSC_LEVEL_EVOLUTION = {
    calculateLevel(cores) {
      if (cores >= 4) return 3;
      if (cores >= 2) return 2;
      return 1;
    },

    onCoreLevelShift(duel, side, creature, newLevel, card, targetEl) {
      if (!creature || !card) return;
      const tier = LEVEL_TIERS[newLevel] || LEVEL_TIERS[1];

      // 1. Stat Evolution
      creature.level = newLevel;
      const baseAtk = card.atk || 5000;
      creature.atk = baseAtk + tier.boost;

      // 2. Sound fanfare
      if (window.AUDIO && window.AUDIO.sfx) {
        window.AUDIO.sfx(newLevel === 3 ? "fanfare" : "summon");
      }

      // 3. Show Left Holographic Tier Notification Banner
      if (window.BSC_CROSSOVER && window.BSC_CROSSOVER.showHoloBanner) {
        const evoCard = Object.assign({}, card, {
          name_tr: `[Lv${newLevel}] ${card.name_tr || card.name_en}`,
          effect_tr: `💎 [CORE EVOLUTION -> LV${newLevel}] ${tier.name}! Sahada +${tier.boost} ek güç ve Lv${newLevel} kuralı kilitlendi!`
        });
        window.BSC_CROSSOVER.showHoloBanner(evoCard);
      }

      // 4. Kinetic 10s Procedural Visual Loop on Canvas
      this.triggerKinetic10sShader(targetEl, tier.fx);

      // 5. Duel Log
      if (duel && duel.addLog) {
        duel.addLog(`💎 [LEVEL ${newLevel} AKTİF]: ${card.name_tr || card.name_en} -> ${tier.name}! (Yeni Güç: ${creature.atk} BP)`);
      }
    },

    // Lightweight 10s Kinetic Particle Shader (HTML5 Canvas Micro-Loop)
    triggerKinetic10sShader(targetEl, color) {
      const canvas = document.getElementById("fx-canvas");
      if (!canvas || !canvas.getContext) return;
      const ctx = canvas.getContext("2d");
      
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      const rect = targetEl ? targetEl.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      let frame = 0;
      const maxFrames = 180; // 3 to 4 seconds high intensity loop

      function drawRays() {
        if (frame > maxFrames) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          return;
        }
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((frame * 2.5 * Math.PI) / 180);

        for (let i = 0; i < 12; i++) {
          ctx.rotate((30 * Math.PI) / 180);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(120 + Math.sin(frame * 0.1) * 40, 15);
          ctx.lineTo(120 + Math.sin(frame * 0.1) * 40, -15);
          ctx.fillStyle = color;
          ctx.globalAlpha = Math.max(0, 1 - frame / maxFrames) * 0.55;
          ctx.fill();
        }
        ctx.restore();

        frame++;
        requestAnimationFrame(drawRays);
      }

      drawRays();
    }
  };
})();
