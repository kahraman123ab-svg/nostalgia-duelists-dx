/**
 * OFFICIAL BATTLE SPIRITS CROSSOVER: NEXUS, MAGIC/SPELL & BURST TRAP ENGINE
 * Implements the exact 4-step console mechanics observed in CrossOver Switch:
 * 1. NEXUS DEPLOYMENT & PERMANENT AMBIENT AURA (Sahada kalıcı alan/çevre aurası)
 * 2. MAGIC / SPELL CAST & FLASH TIMING (Elden doğrudan büyü fırlatma, ekranda dev büyü çemberi)
 * 3. BURST SET & TRIGGER ACTIVATION (Kapalı Burst tuzağı kurma, şartta 'BURST HAKUDATSU' ters çevrilip patlama)
 */
(function () {
  window.BSC_MAGIC_NEXUS_SYSTEM = {
    // 1. Play Magic/Spell from Hand directly onto the field
    castMagicSpell(duel, side, card, targetEl, onComplete) {
      if (!card || !duel) {
        if (onComplete) onComplete();
        return;
      }

      // Visual Magic Circle Expansion
      const circle = document.createElement("div");
      circle.className = "bsc-magic-spell-circle";
      circle.innerHTML = `
        <div class="bsc-spell-rune outer"></div>
        <div class="bsc-spell-rune inner"></div>
        <div class="bsc-spell-center">⚡ MAGIC ⚡</div>
      `;
      document.body.appendChild(circle);

      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx("cast");

      // Show official Crossover Holographic Rule Banner on left
      if (window.BSC_CROSSOVER && window.BSC_CROSSOVER.showHoloBanner) {
        window.BSC_CROSSOVER.showHoloBanner(card);
      }

      setTimeout(() => {
        circle.classList.add("fade-out");
        
        // Execute rule through Universal Engines
        if (window.GRAMMATICAL_ENGINE) {
          window.GRAMMATICAL_ENGINE.dispatchEvent("EVENT_ON_ENTER", { duel, side, card, targetEl });
        }
        if (window.UNIVERSAL_1515_ENGINE) {
          window.UNIVERSAL_1515_ENGINE.resolveCardMechanics(duel, side, null, card, targetEl);
        }

        if (duel.addLog) {
          duel.addLog(`✨ [BÜYÜ KULLANILDI / MAGIC CAST]: ${card.name_tr || card.name_en} büyü efekti başarıyla çözümlendi!`);
        }

        setTimeout(() => {
          circle.remove();
          if (onComplete) onComplete();
        }, 300);
      }, 700);
    },

    // 2. Deploy Nexus Card to Backrow / Field
    deployNexus(duel, side, card, slotIdx, onComplete) {
      if (!card || !duel) {
        if (onComplete) onComplete();
        return;
      }

      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx("fanfare");

      // Trigger Field Ambient AOE Wave
      const board = document.querySelector(".bsc-arena-root");
      if (board) {
        board.classList.add("bsc-nexus-active-environment");
      }

      // Left Holo Banner
      if (window.BSC_CROSSOVER && window.BSC_CROSSOVER.showHoloBanner) {
        window.BSC_CROSSOVER.showHoloBanner(card);
      }

      if (duel.addLog) {
        duel.addLog(`🏛️ [NEXUS ALANI DEVREDE]: ${card.name_tr || card.name_en} sahaya yerleşti; sürekli çevre etkisi yayıyor!`);
      }

      if (onComplete) onComplete();
    },

    // 3. Set Burst (Facedown Trap) & Trigger on Condition
    setBurstCard(duel, side, card) {
      if (!card || !duel) return;
      duel._burstCard = card;
      duel._burstSide = side;

      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx("shield");
      if (duel.addLog) {
        duel.addLog(`💥 [BURST KURULDU / SET]: ${side === "player" ? "Oyuncu" : "Rakip"} kapalı bir Burst tuzağı yerleştirdi!`);
      }

      const burstStatusEl = document.querySelector(".bsc-burst-count");
      if (burstStatusEl) {
        burstStatusEl.innerHTML = "💥 1 SET (HAZIR)";
        burstStatusEl.classList.add("is-armed");
      }
    },

    // Trigger Burst Activation when Life decreases or on Attack
    checkAndTriggerBurst(duel, triggerReason) {
      if (!duel || !duel._burstCard) return;
      const burstCard = duel._burstCard;
      const burstSide = duel._burstSide;

      // Animate Burst Flip & Explosion!
      const overlay = document.createElement("div");
      overlay.className = "bsc-burst-activation-overlay";
      overlay.innerHTML = `
        <div class="bsc-burst-flash-title">💥 BURST HATSU DÖNÜŞÜ (BURST TRIGGER)!</div>
        <div class="bsc-burst-card-reveal">
          <img src="${burstCard.art || burstCard.fullArt}" alt="">
          <div class="bsc-burst-subtext">${burstCard.name_tr || burstCard.name_en}</div>
        </div>
      `;
      document.body.appendChild(overlay);

      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx("summon");

      setTimeout(() => {
        overlay.classList.add("fade-out");
        duel._burstCard = null;

        // Execute burst effect
        if (window.GRAMMATICAL_ENGINE) {
          window.GRAMMATICAL_ENGINE.dispatchEvent("EVENT_ON_ENTER", { duel, side: burstSide, card: burstCard });
        }
        if (window.UNIVERSAL_1515_ENGINE) {
          window.UNIVERSAL_1515_ENGINE.resolveCardMechanics(duel, burstSide, null, burstCard, null);
        }

        if (duel.addLog) {
          duel.addLog(`💥 [BURST PATLADI!]: ${burstCard.name_tr || burstCard.name_en} (${triggerReason}) şartıyla aktifleşti ve alanı sarstı!`);
        }

        const burstStatusEl = document.querySelector(".bsc-burst-count");
        if (burstStatusEl) {
          burstStatusEl.innerHTML = "0 SET";
          burstStatusEl.classList.remove("is-armed");
        }

        setTimeout(() => overlay.remove(), 400);
      }, 1400);
    }
  };
})();
