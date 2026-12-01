/**
 * UNIVERSAL MULTIVERSE EVOLUTION & TRANSFORMATION MATRIX
 * Dynamically covers ALL universes and ALL evolution mechanics:
 * 1. BATTLE SPIRITS: Rebirth (Tensei 180° Flip), Kourin/Advent, Mirage, Burst, Level Up
 * 2. BUDDYFIGHT: Lost World Belost Deck Shift, Omni-Lord Mode, Transform/Ride, Impact Call
 * 3. DIGIMON: Digivolve (Rookie->Champion->Ultimate->Mega), Warp Digivolve, DNA Jogress
 * 4. POKEMON: Mega Evolution, Dynamax/VMAX Gigantamax Scale, VSTAR Power Burst
 * 5. DUEL MASTERS: S-Invasion, Revolution Change, Hyper Mode, Dokindam Forbidden Release
 * 6. VANGUARD & YU-GI-OH: Stride G-Unit Transcendence, Synchro/Xyz/Link Overlay
 */

(function() {
  'use strict';

  const MultiverseEvolutionMatrix = {
    initialized: false,

    init: function() {
      if (this.initialized) return;
      console.log('🌌 [MultiverseEvolutionMatrix] Booting Dynamic Multi-Universe Evolution Engine...');
      this.injectStyles();
      this.bindUniversalParser();
      this.initialized = true;
    },

    injectStyles: function() {
      const style = document.createElement('style');
      style.id = 'multiverse-evolution-matrix-styles';
      style.textContent = `
        /* DIGIMON WARP DIGIVOLVE 3D */
        .evo-digimon-warp {
          animation: digiWarp3D 1.1s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
        @keyframes digiWarp3D {
          0% { transform: scale(1) rotateY(0deg); filter: brightness(1); }
          50% { transform: scale(1.3) rotateY(360deg) translateZ(60px); filter: brightness(3) drop-shadow(0 0 35px #38bdf8); }
          100% { transform: scale(1) rotateY(720deg) translateZ(0px); filter: brightness(1.2); }
        }

        /* POKEMON VMAX / GIGANTAMAX 3D TOWERING */
        .evo-pokemon-vmax {
          animation: pokeVmaxTower 1.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        @keyframes pokeVmaxTower {
          0% { transform: scale(1) translateZ(0); }
          40% { transform: scale(0.8) translateZ(-20px); filter: drop-shadow(0 0 10px #ec4899); }
          70% { transform: scale(1.45) translateZ(90px) translateY(-25px); filter: brightness(2) drop-shadow(0 0 45px #f43f5e); }
          100% { transform: scale(1.15) translateZ(30px) translateY(-10px); filter: brightness(1.15); }
        }

        /* BUDDYFIGHT LOST WORLD DIMENSION SHIFT */
        .evo-buddyfight-lost {
          animation: bfLostDimension 1.2s ease-in-out forwards;
        }
        @keyframes bfLostDimension {
          0% { transform: scale(1); filter: invert(0); }
          50% { transform: scale(1.25) rotateZ(15deg) translateZ(70px); filter: invert(0.9) drop-shadow(0 0 40px #ef4444); }
          100% { transform: scale(1) rotateZ(0deg) translateZ(0px); filter: invert(0); }
        }

        /* DUEL MASTERS INVASION (SHINRYAKU SLAM) */
        .evo-duelmasters-invasion {
          animation: dmInvasionSlam 0.75s cubic-bezier(0.2, 0, 0, 1) forwards;
        }
        @keyframes dmInvasionSlam {
          0% { transform: translate3d(0, -120px, 120px) scale(1.4); opacity: 0; }
          65% { transform: translate3d(0, 5px, -15px) scale(0.95); opacity: 1; filter: drop-shadow(0 0 30px #f59e0b); }
          100% { transform: translate3d(0, 0, 10px) scale(1); opacity: 1; }
        }

        /* EVOLUTION CINEMATIC BANNER */
        .multiverse-evo-banner {
          position: fixed;
          top: 30%;
          left: 50%;
          transform: translate(-50%, -50%) scale(0.7);
          padding: 16px 36px;
          border-radius: 16px;
          background: rgba(15, 23, 42, 0.95);
          border: 2px solid #38bdf8;
          box-shadow: 0 0 50px rgba(56, 189, 248, 0.7), 0 20px 40px rgba(0,0,0,0.8);
          color: #fff;
          text-align: center;
          z-index: 99999;
          opacity: 0;
          pointer-events: none;
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          font-family: inherit;
        }
        .multiverse-evo-banner.active {
          opacity: 1;
          transform: translate(-50%, -50%) scale(1);
        }
        .evo-banner-universe {
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 2px;
          text-transform: uppercase;
        }
        .evo-banner-title {
          font-size: 24px;
          font-weight: 900;
          margin: 4px 0;
          text-shadow: 0 0 15px currentColor;
        }
      `;
      document.head.appendChild(style);
    },

    showEvoBanner: function(universe, title, color) {
      let b = document.getElementById('multiverse-evo-banner');
      if (!b) {
        b = document.createElement('div');
        b.id = 'multiverse-evo-banner';
        b.className = 'multiverse-evo-banner';
        document.body.appendChild(b);
      }
      b.style.borderColor = color || '#38bdf8';
      b.innerHTML = `
        <div class="evo-banner-universe" style="color:${color || '#38bdf8'}">${universe}</div>
        <div class="evo-banner-title" style="color:${color || '#ffffff'}">${title}</div>
      `;
      b.classList.add('active');
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('roar');
      if (navigator.vibrate) navigator.vibrate([100, 50, 150]);

      setTimeout(() => {
        b.classList.remove('active');
      }, 1600);
    },

    /**
     * Universal Evolution Dispatcher
     * Determines the exact mechanics based on card universe & effect text!
     */
    triggerEvolution: function(card, laneIdx, duel) {
      if (!card) return;

      const universe = (card.universe || "").toUpperCase();
      const rawText = ((card.effect_raw || '') + ' ' + (card.effect_tr || '') + ' ' + (card.effect_en || '') + ' ' + (card.name || '')).toLowerCase();

      const laneEl = document.querySelector(`[data-lane-idx="${laneIdx}"]`);
      const cardEl = laneEl ? laneEl.querySelector('.pcard') : null;

      // 1. DIGIMON EVOLUTION (Warp Digivolve, Mega, Armor, DNA)
      if (universe.includes('DIGIMON') || rawText.includes('digivol') || rawText.includes('mega')) {
        this.showEvoBanner('DIGIMON TCG', '⚡ WARP DIGIVOLUTION! ⚡', '#38bdf8');
        if (cardEl) {
          cardEl.classList.add('evo-digimon-warp');
          setTimeout(() => cardEl.classList.remove('evo-digimon-warp'), 1200);
        }
        card.atk = (card.atk || 5000) + 7000;
        card.hp = (card.hp || 5000) + 7000;
        return;
      }

      // 2. POKEMON (Mega Evolution, VMAX, VSTAR, Gigantamax)
      if (universe.includes('POKEMON') || rawText.includes('vmax') || rawText.includes('mega') || rawText.includes('vstar')) {
        this.showEvoBanner('POKÉMON TCG', '🌟 GIGANTAMAX / VMAX ASCENSION! 🌟', '#ec4899');
        if (cardEl) {
          cardEl.classList.add('evo-pokemon-vmax');
          setTimeout(() => cardEl.classList.remove('evo-pokemon-vmax'), 1400);
        }
        card.atk = (card.atk || 4000) + 8000;
        card.hp = (card.hp || 4000) + 9000;
        return;
      }

      // 3. BUDDYFIGHT (Lost World Belost, Omni-Lord, Transform)
      if (universe.includes('BUDDYFIGHT') || rawText.includes('lost world') || rawText.includes('belost') || rawText.includes('transform')) {
        this.showEvoBanner('BUDDYFIGHT', '🌀 BELOST DIMENSIONAL SHIFT! 🌀', '#ef4444');
        if (cardEl) {
          cardEl.classList.add('evo-buddyfight-lost');
          setTimeout(() => cardEl.classList.remove('evo-buddyfight-lost'), 1300);
        }
        card.atk = (card.atk || 6000) + 10000;
        card.crit = (card.crit || 2) + 2;
        return;
      }

      // 4. DUEL MASTERS (Invasion, S-Invasion, Revolution Change, Hyper Mode)
      if (universe.includes('DUEL MASTERS') || rawText.includes('invasion') || rawText.includes('revolution change') || rawText.includes('hyper mode')) {
        this.showEvoBanner('DUEL MASTERS', '💥 S-INVASION SHINRYAKU! 💥', '#f59e0b');
        if (cardEl) {
          cardEl.classList.add('evo-duelmasters-invasion');
          setTimeout(() => cardEl.classList.remove('evo-duelmasters-invasion'), 850);
        }
        card.atk = (card.atk || 5000) + 6000;
        return;
      }

      // 5. BATTLE SPIRITS (Rebirth 180° Flip, Advent Kourin, Mirage)
      if (universe.includes('BATTLE SPIRITS') || rawText.includes('rebirth') || rawText.includes('tensei') || rawText.includes('advent') || rawText.includes('kourin')) {
        this.showEvoBanner('BATTLE SPIRITS', '✨ REBIRTH TENSEI (転醒) 180° ✨', '#10b981');
        if (window.MultiverseMaster) {
          window.MultiverseMaster.executeRebirthEvolution(card, laneIdx, duel);
        }
        return;
      }

      // 6. DEFAULT GENERAL EVOLUTION (Yu-Gi-Oh Extra Deck, Vanguard Stride, etc.)
      this.showEvoBanner(card.universe || 'MULTIVERSE', '🔱 ASCENDANT AWAKENING! 🔱', '#a855f7');
      if (cardEl && window.Multiverse3DEngine) {
        window.Multiverse3DEngine.triggerRebirthEvolution(cardEl, null, () => {
          card.atk = (card.atk || 4000) + 5000;
        });
      }
    },

    bindUniversalParser: function() {
      // Connect to KINETIC_RESOLVER so all 130,000 cards automatically trigger evolution
      if (window.KINETIC_RESOLVER) {
        const self = this;
        const oldResolve = window.KINETIC_RESOLVER.resolveCardCombat;
        window.KINETIC_RESOLVER.resolveCardCombat = function(attacker, defender, duel) {
          const raw = ((attacker.effect_raw || '') + ' ' + (attacker.effect_tr || '') + ' ' + (attacker.name || '')).toLowerCase();
          if (raw.includes('evolv') || raw.includes('digivol') || raw.includes('rebirth') || raw.includes('vmax') || raw.includes('mega') || raw.includes('advent') || raw.includes('invasion')) {
            self.triggerEvolution(attacker, 0, duel);
          }
          return oldResolve.apply(this, arguments);
        };
      }
    }
  };

  window.MultiverseEvolutionMatrix = MultiverseEvolutionMatrix;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => MultiverseEvolutionMatrix.init());
  } else {
    MultiverseEvolutionMatrix.init();
  }
})();
