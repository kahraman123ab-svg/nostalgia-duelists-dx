/**
 * BATTLE SPIRITS CROSSOVER OFFICIAL FIELD & KINEMATICS ENGINE
 * Implements:
 * 1. (05:17-05:21) Summon Tweening: UI layer -> Scene layer with cubic-bezier ease-in + scale-up bounce
 * 2. (05:24-05:31) Effect Pivot Lighting: Child particle system bound to card transform
 * 3. (05:33) State Notification HUD: Cyan holographic rule banner on left
 * 4. (06:42) 3D Attack Rotation: 3D orientation transform towards target
 * 5. (06:55-07:16) Nexus Ambient AOE vs Battle Unit Target Destruction with alpha fade & spark burst
 */
(function () {
  window.BSC_CROSSOVER = {
    // 1. Summon Grammar: Tweening from Hand UI layer to Scene Board
    animateSummon(cardEl, targetSlotEl, cardData, onComplete) {
      if (!cardEl || !targetSlotEl) {
        if (onComplete) onComplete();
        return;
      }

      const startRect = cardEl.getBoundingClientRect();
      const targetRect = targetSlotEl.getBoundingClientRect();

      const dx = targetRect.left + targetRect.width / 2 - (startRect.left + startRect.width / 2);
      const dy = targetRect.top + targetRect.height / 2 - (startRect.top + startRect.height / 2);

      // Create holographic proxy
      const proxy = cardEl.cloneNode(true);
      proxy.classList.add("bsc-summon-proxy");
      proxy.style.position = "fixed";
      proxy.style.left = `${startRect.left}px`;
      proxy.style.top = `${startRect.top}px`;
      proxy.style.width = `${startRect.width}px`;
      proxy.style.height = `${startRect.height}px`;
      proxy.style.zIndex = "9999";
      proxy.style.transition = "transform 0.42s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.42s ease";
      proxy.style.transform = "scale(1.05)";
      proxy.style.boxShadow = "0 0 35px #00e5a8, 0 0 70px rgba(0, 229, 168, 0.6)";

      document.body.appendChild(proxy);

      requestAnimationFrame(() => {
        proxy.style.transform = `translate(${dx}px, ${dy}px) scale(1.15) rotate(2deg)`;
        
        setTimeout(() => {
          // Snap down with scale-up settling
          proxy.style.transform = `translate(${dx}px, ${dy}px) scale(1.0) rotate(0deg)`;
          
          setTimeout(() => {
            // (05:24 - 05:31) Effect Triggering Light Burst at Pivot
            this.spawnPivotBurst(targetSlotEl, "#00e5a8");
            
            // (05:33) State Notification HUD Box
            this.showHoloBanner(cardData);

            proxy.remove();
            if (onComplete) onComplete();
          }, 140);
        }, 300);
      });
    },

    // 2. Pivot Particle Burst
    spawnPivotBurst(targetEl, color = "#00e5a8") {
      if (!targetEl) return;
      const rect = targetEl.getBoundingClientRect();
      const burst = document.createElement("div");
      burst.className = "bsc-pivot-burst";
      burst.style.position = "fixed";
      burst.style.left = `${rect.left + rect.width / 2}px`;
      burst.style.top = `${rect.top + rect.height / 2}px`;
      burst.style.setProperty("--burst-col", color);
      burst.innerHTML = `
        <div class="bsc-burst-core"></div>
        <div class="bsc-burst-ring ring-1"></div>
        <div class="bsc-burst-ring ring-2"></div>
        <div class="bsc-burst-sparks"></div>
      `;
      document.body.appendChild(burst);
      setTimeout(() => burst.remove(), 750);
    },

    // 3. Official Holo Rule Banner (Exact replica of Switch / Crossover UI on left)
    showHoloBanner(cardData) {
      if (!cardData) return;
      let existing = document.getElementById("bsc-holo-sidebanner");
      if (existing) existing.remove();

      const el = document.createElement("div");
      el.id = "bsc-holo-sidebanner";
      el.className = "bsc-holo-sidebanner";
      
      const typeLabel = (cardData.subtype && cardData.subtype.includes("Nexus")) || cardData.type === "NEXUS" ? "ネクサス (NEXUS)" : "スピリット (SPIRIT)";
      const rawText = cardData.effect_tr || cardData.effect_en || "Battle Spirits Crossover Effect Active";
      
      el.innerHTML = `
        <div class="bsc-holo-header">
          <span class="bsc-holo-tag">効果 (EFFECT)</span>
          <span class="bsc-holo-name">${escapeHtml(cardData.name_jp || cardData.name_tr || cardData.name_en)}</span>
          <span class="bsc-holo-type">${typeLabel}</span>
        </div>
        <div class="bsc-holo-body">
          ${escapeHtml(rawText)}
        </div>
      `;
      document.body.appendChild(el);

      setTimeout(() => {
        el.classList.add("fade-out");
        setTimeout(() => el.remove(), 350);
      }, 3400);
    },

    // 4. (06:42) 3D Attack Rotation & Slash Sequence
    animateAttack3D(attackerEl, targetEl, onImpact, cardData) {
      if (window.UNIVERSAL_KINETIC_MOTION && typeof window.UNIVERSAL_KINETIC_MOTION.executeKineticCardAction === "function") {
        window.UNIVERSAL_KINETIC_MOTION.executeKineticCardAction(attackerEl, targetEl, cardData, onImpact);
        return;
      }
      if (!attackerEl) {
        if (onImpact) onImpact();
        return;
      }
      attackerEl.style.transition = "transform 0.24s cubic-bezier(0.4, 0, 0.2, 1)";
      attackerEl.style.transform = "scale(1.2) rotate(-8deg) translateZ(50px)";
      attackerEl.style.boxShadow = "0 0 40px #f43f5e";

      setTimeout(() => {
        attackerEl.style.transform = "scale(1.3) translateY(-40px) rotate(12deg)";
        if (targetEl) {
          this.spawnPivotBurst(targetEl, "#ff3366");
          targetEl.classList.add("bsc-hit-shake");
          setTimeout(() => targetEl.classList.remove("bsc-hit-shake"), 400);
        }
        if (onImpact) onImpact();

        setTimeout(() => {
          attackerEl.style.transform = "";
          attackerEl.style.boxShadow = "";
        }, 220);
      }, 240);
    },

    // 5. (07:11-07:16) Destruction Alpha Fade & Particle Obliteration
    animateDestruction(targetEl, onDone) {
      if (!targetEl) {
        if (onDone) onDone();
        return;
      }
      this.spawnPivotBurst(targetEl, "#a855f7");
      targetEl.style.transition = "opacity 0.45s ease-out, transform 0.45s ease-out, filter 0.45s ease";
      targetEl.style.opacity = "0";
      targetEl.style.transform = "scale(0.8) rotate(15deg)";
      targetEl.style.filter = "brightness(2.5) contrast(2)";

      setTimeout(() => {
        targetEl.style.opacity = "";
        targetEl.style.transform = "";
        targetEl.style.filter = "";
        if (onDone) onDone();
      }, 480);
    },

    // 6. Nexus Ambient AOE Wave
    triggerNexusAmbient() {
      const board = document.querySelector(".bsc-arena-root");
      if (!board) return;
      board.classList.add("bsc-nexus-aoe-glow");
      setTimeout(() => board.classList.remove("bsc-nexus-aoe-glow"), 1200);
    }
  };

  function escapeHtml(str) {
    if (!str) return "";
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
})();
