/**
 * UNIVERSAL MULTIVERSE EVOLUTION & TRANSFORMATION MATRIX
 * Dynamically covers ALL universes and ALL evolution mechanics:
 * 1. BATTLE SPIRITS: Rebirth (Tensei 180° Flip), Kourin/Advent, Mirage, Burst, Level Up
 * 2. BUDDYFIGHT: Lost World Belost Deck Shift, Omni-Lord Mode, Transform/Ride, Impact Call
 * 3. DIGIMON: Digivolve (Rookie->Champion->Ultimate->Mega), Warp Digivolve, DNA Jogress
 * 4. POKEMON: Mega Evolution, Dynamax/VMAX Gigantamax Scale, VSTAR Power Burst
 * 5. DUEL MASTERS: S-Invasion, Revolution Change, Hyper Mode, Dokindam Forbidden Release
 * 6. VANGUARD & YU-GI-OH: Stride G-Unit Transcendence, Synchro/Xyz/Link Overlay
 * 
 * HOOKED DIRECTLY INTO DUEL ENGINE: Every card played or attacking checks for evolution keywords!
 */

(function() {
  'use strict';

  const MultiverseEvolutionMatrix = {
    initialized: false,

    init: function() {
      if (this.initialized) return;
      console.log('🌌 [MultiverseEvolutionMatrix] Booting Dynamic Multi-Universe Evolution Engine...');
      this.injectStyles();
      this.bindDuelSummonHook();
      this.initialized = true;
    },

    injectStyles: function() {
      if (document.getElementById('multiverse-evolution-matrix-styles')) return;
      const style = document.createElement('style');
      style.id = 'multiverse-evolution-matrix-styles';
      style.textContent = `
        /* FULLSCREEN CINEMATIC EVOLUTION OVERLAY */
        #crossover-evo-overlay {
          position: fixed;
          inset: 0;
          z-index: 99999;
          background: rgba(2, 6, 23, 0.88);
          backdrop-filter: blur(12px);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          pointer-events: none;
          animation: evoFadeIn 0.3s ease-out forwards;
        }
        @keyframes evoFadeIn {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }

        .evo-cinematic-card-box {
          position: relative;
          width: 260px;
          height: 380px;
          perspective: 1200px;
          transform-style: preserve-3d;
        }
        .evo-cinematic-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 14px;
          box-shadow: 0 0 60px var(--evo-glow, #fbbf24);
        }

        .evo-cinematic-banner {
          margin-top: 24px;
          text-align: center;
          animation: bannerSlideUp 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        @keyframes bannerSlideUp {
          from { transform: translateY(30px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .evo-type-title {
          font-size: 26px;
          font-weight: 900;
          letter-spacing: 2px;
          color: #fff;
          text-shadow: 0 0 25px var(--evo-glow, #38bdf8);
        }
        .evo-card-name {
          font-size: 18px;
          font-weight: 800;
          color: #fbbf24;
          margin-top: 6px;
        }

        /* 3D EVOLUTION ANIMATIONS */
        .evo-anim-rebirth {
          animation: animRebirth 1.1s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }
        @keyframes animRebirth {
          0% { transform: rotateY(0deg) scale(0.8); }
          50% { transform: rotateY(180deg) scale(1.25) translateZ(80px); filter: brightness(2.5) contrast(1.2); }
          100% { transform: rotateY(360deg) scale(1); filter: brightness(1.1); }
        }

        .evo-anim-digivolve {
          animation: animDigivolve 1.2s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
        @keyframes animDigivolve {
          0% { transform: scale(0.5) rotate(0deg); opacity: 0; }
          40% { transform: scale(1.3) rotate(360deg); filter: brightness(3) drop-shadow(0 0 45px #38bdf8); opacity: 1; }
          100% { transform: scale(1) rotate(720deg); filter: brightness(1); }
        }

        .evo-anim-vmax {
          animation: animVMax 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
        }
        @keyframes animVMax {
          0% { transform: translateY(100px) scale(0.6); opacity: 0; }
          60% { transform: translateY(-30px) scale(1.4); filter: drop-shadow(0 0 50px #ef4444); opacity: 1; }
          100% { transform: translateY(0) scale(1); }
        }

        .evo-anim-lostworld {
          animation: animLostWorld 1.3s ease-in-out forwards;
        }
        @keyframes animLostWorld {
          0% { transform: scale(1); filter: invert(0); }
          40% { transform: scale(1.35) rotate(-5deg); filter: invert(1) contrast(2) drop-shadow(0 0 50px #a855f7); }
          100% { transform: scale(1) rotate(0deg); filter: invert(0); }
        }
      `;
      document.head.appendChild(style);
    },

    // DUEL ESNASINDA ÇAĞRILAN KARTLARI YAKALAYIP EVOLUTION ANİMASYONUNU PATLATAN HOOK
    bindDuelSummonHook: function() {
      const self = this;
      const oldTrigger = window.TRIGGER_CARD_ANIMATION;

      window.TRIGGER_CARD_ANIMATION = function(card, targetEl) {
        if (oldTrigger) oldTrigger.apply(this, arguments);

        if (!card) return;
        const text = ((card.name || '') + ' ' + (card.name_tr || '') + ' ' + (card.name_en || '') + ' ' + (card.effect_raw || '') + ' ' + (card.rarity || '') + ' ' + (card.faction || '')).toLowerCase();

        // Evrenlere göre Evolution tespiti:
        if (text.includes('rebirth') || text.includes('tensei') || text.includes('advent') || text.includes('kourin') || card.faction === 'BATTLE_SPIRITS') {
          self.playEvolutionCinematic(card, 'BATTLE SPIRITS: REBIRTH / KOURIN ÇAĞRISI', '#f59e0b', 'evo-anim-rebirth');
        } else if (text.includes('digivol') || text.includes('warp') || text.includes('mega') || card.faction === 'DIGIMON') {
          self.playEvolutionCinematic(card, 'DIGIMON: WARP DIGIVOLUTION (DİJİ-EVRİM)', '#38bdf8', 'evo-anim-digivolve');
        } else if (text.includes('vmax') || text.includes('v-max') || text.includes('vstar') || text.includes('gigantamax') || card.faction === 'POKEMON') {
          self.playEvolutionCinematic(card, 'POKEMON: GIGANTAMAX / V-MAX DÖNÜŞÜMÜ', '#ef4444', 'evo-anim-vmax');
        } else if (text.includes('lost') || text.includes('belost') || text.includes('omni') || card.faction === 'BUDDYFIGHT') {
          self.playEvolutionCinematic(card, 'BUDDYFIGHT: LOST WORLD KADER DEĞİŞİMİ', '#a855f7', 'evo-anim-lostworld');
        } else if (text.includes('revolution') || text.includes('invasion') || card.faction === 'DUEL_MASTERS') {
          self.playEvolutionCinematic(card, 'DUEL MASTERS: DEVRİM DEĞİŞİMİ (REVOLUTION CHANGE)', '#10b981', 'evo-anim-rebirth');
        } else {
          // Herhangi bir crossover destesinde efsanevi/güçlü kart çağrıldığında
          if (card.bp >= 8000 || card.atk >= 2500 || card.rarity === 'XX-RARE' || card.rarity === 'SECRET') {
            self.playEvolutionCinematic(card, 'CROSSOVER: MULTIVERSE TRANSFORMATION', '#fbbf24', 'evo-anim-rebirth');
          }
        }
      };
    },

    playEvolutionCinematic: function(card, title, glowColor, animClass) {
      if (document.getElementById('crossover-evo-overlay')) return;

      // Haptic ve Ses
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('summon_legendary');
      if (window.TactileHaptics) window.TactileHaptics.triggerFrictionGrain('rare');
      if (navigator.vibrate) navigator.vibrate([40, 60, 80, 40]);

      const overlay = document.createElement('div');
      overlay.id = 'crossover-evo-overlay';
      overlay.style.setProperty('--evo-glow', glowColor);

      const art = card.art || card.image || (card.cardArt) || 'assets/playmat/bf_cardback.webp';
      const name = card.name_tr || card.name || card.name_en || 'Efsanevi Canavar';

      overlay.innerHTML = `
        <div class="evo-cinematic-card-box ${animClass}">
          <img class="evo-cinematic-img" src="${art}" alt="${name}" onerror="this.src='assets/playmat/bf_cardback.webp'">
        </div>
        <div class="evo-cinematic-banner">
          <div class="evo-type-title">${title}</div>
          <div class="evo-card-name">✨ ${name} ✨</div>
        </div>
      `;

      document.body.appendChild(overlay);

      setTimeout(() => {
        overlay.style.opacity = '0';
        overlay.style.transition = 'opacity 0.25s ease';
        setTimeout(() => overlay.remove(), 260);
      }, 1400);
    }
  };

  window.MultiverseEvolutionMatrix = MultiverseEvolutionMatrix;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => MultiverseEvolutionMatrix.init());
  } else {
    MultiverseEvolutionMatrix.init();
  }
})();
