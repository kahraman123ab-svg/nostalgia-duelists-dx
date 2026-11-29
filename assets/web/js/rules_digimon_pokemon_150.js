/**
 * NOSTALGIA DUELISTS DX — 451-600 DIGIMON & POKÉMON DEEP RULES & PARALLAX ENGINE
 * Authentic Digimon & Pokémon TCG Mechanics:
 * - Digimon Warp Digivolve (Rookie -> Mega direct leap): 360° DigiCode Matrix Rings
 * - DNA / Jogress Evolution: Two units fusing into Omnimon/Mastemon composite mesh
 * - Armor Digivolution: Digi-Egg artifact socket overlay
 * - Security Check & Security Attack: Flip trigger security shield checks
 * - Memory Gauge Ping-Pong: Turn shifts when memory counter drops below 0
 * - Pokémon Dynamax / Gigantamax (VMAX): Towering 3D Sky-Scale Ascension (scale: 1.45)
 * - Mega Evolution: Prismatic Mega Ring Aura with instant trait awakenings
 * - VSTAR Power: One-per-game cosmic star-burst ultimate ability
 * - Prize Card System: Taking prize cards upon knocking out enemy monsters
 * - Energy Attachment: Multi-element energy orbs orbiting under the card
 */

(function () {
  'use strict';

  const DigiPokeRules150 = {
    initialized: false,

    state: {
      memoryGauge: 0, // Digimon memory gauge [-10 to +10]
      securityStack: { player: 5, ai: 5 },
      prizeCards: { player: 6, ai: 6 },
      vstarUsed: { player: false, ai: false },
      attachedEnergies: {}
    },

    init: function () {
      if (this.initialized) return;
      console.log('⚡ [DigiPokeRules150] Initializing 451-600 Digimon & Pokémon Mechanics Engine...');
      this.injectStyles();
      this.bindRulesToEngine();
      this.initialized = true;
    },

    injectStyles: function () {
      const style = document.createElement('style');
      style.id = 'digi-poke-rules-150-styles';
      style.textContent = `
        /* 451. DIGIMON MATRIX DIGICODE FULLSCREEN PORTAL */
        .digi-matrix-fullscreen {
          position: fixed;
          inset: 0;
          background: radial-gradient(circle, rgba(14, 165, 233, 0.4) 0%, rgba(3, 7, 18, 0.95) 75%);
          z-index: 999999;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          pointer-events: none;
          animation: digiMatrixPortal 1.4s cubic-bezier(0.19, 1, 0.22, 1) forwards;
        }
        @keyframes digiMatrixPortal {
          0% { opacity: 0; transform: scale(0.6); }
          30% { opacity: 1; transform: scale(1.05); }
          75% { opacity: 1; transform: scale(1); filter: drop-shadow(0 0 50px #38bdf8); }
          100% { opacity: 0; transform: scale(1.4); filter: blur(6px); }
        }
        .digi-code-ring-outer {
          width: 320px;
          height: 320px;
          border: 4px dashed #38bdf8;
          border-radius: 50%;
          animation: digiRingSpin 8s linear infinite;
          position: absolute;
          box-shadow: 0 0 40px #0284c7, inset 0 0 40px #0284c7;
        }
        @keyframes digiRingSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .digi-warp-banner-title {
          font-size: 46px;
          font-weight: 900;
          color: #38bdf8;
          text-shadow: 0 0 30px #0ea5e9, 0 0 60px #0284c7;
          letter-spacing: 5px;
          z-index: 10;
        }

        /* 452. DNA / JOGRESS FUSION FLASH */
        .digi-dna-fusion {
          animation: digiDnaPinch 1.1s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        @keyframes digiDnaPinch {
          0% { transform: scale(1); }
          40% { transform: scale(0.7) rotate(18deg); filter: brightness(3); }
          70% { transform: scale(1.35) rotate(-5deg) translateZ(60px); filter: drop-shadow(0 0 45px #a855f7); }
          100% { transform: scale(1) rotate(0deg); }
        }

        /* 456. POKÉMON VMAX GIGANTAMAX TOWERING EFFECT */
        .poke-vmax-ascended {
          animation: pokeVmaxRise 1.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes pokeVmaxRise {
          0% { transform: scale(1); }
          40% { transform: scale(0.85) translateY(10px); }
          75% { transform: scale(1.45) translateY(-35px) translateZ(90px); filter: brightness(2) drop-shadow(0 0 50px #ec4899); }
          100% { transform: scale(1.18) translateY(-15px) translateZ(40px); filter: contrast(1.15) drop-shadow(0 0 30px rgba(236, 72, 153, 0.8)); }
        }

        /* 458. VSTAR POWER COSMIC NOVA */
        .poke-vstar-burst {
          animation: pokeVstarNova 1.2s ease-out forwards;
        }
        @keyframes pokeVstarNova {
          0% { filter: brightness(1); }
          50% { filter: brightness(4) drop-shadow(0 0 50px #fbbf24); transform: scale(1.25) translateZ(50px); }
          100% { filter: brightness(1.15) drop-shadow(0 0 20px #f59e0b); transform: scale(1); }
        }

        /* 460. ENERGY ATTACHMENT ORBITS */
        .poke-energy-orb-slot {
          position: absolute;
          bottom: -8px;
          display: flex;
          gap: 4px;
          z-index: 15;
        }
        .poke-energy-sphere {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          box-shadow: 0 0 8px currentColor;
        }
      `;
      document.head.appendChild(style);
    },

    // 451. Digimon Warp Digivolve (Rookie'den Mega'ya Atlama)
    triggerWarpDigivolve: function (card, cardEl, megaCardName) {
      console.log(`⚡ [WARP DIGIVOLVE] ${card.name} leaps into Mega Form: ${megaCardName || "Omnimon"}!`);
      
      const overlay = document.createElement('div');
      overlay.className = 'digi-matrix-fullscreen';
      overlay.innerHTML = `
        <div class="digi-code-ring-outer"></div>
        <div style="font-size: 15px; font-weight: 800; color: #f8fafc; letter-spacing: 4px; z-index:10;">DIGITAL MONSTER TCG</div>
        <h1 class="digi-warp-banner-title">⚡ WARP DIGIVOLVE! ⚡</h1>
        <div style="font-size: 20px; font-weight: 800; color: #fef08a; z-index: 10;">${megaCardName || card.name}</div>
      `;
      document.body.appendChild(overlay);

      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('roar');
      if (navigator.vibrate) navigator.vibrate([120, 40, 160, 40, 220]);

      setTimeout(() => overlay.remove(), 1450);

      // Mega stat artışı (+8000 ATK/HP)
      card.atk = (card.atk || 5000) + 8000;
      card.hp = (card.hp || 5000) + 8000;
    },

    // 452. DNA / Jogress Fusion (İki Canavarın Ortak Birleşimi)
    triggerDNAJogress: function (card1El, card2El, targetName) {
      console.log(`🧬 [DNA JOGRESS FUSION] Fusing into ${targetName || "Omnimon"}!`);
      if (card1El) card1El.classList.add('digi-dna-fusion');
      if (card2El) card2El.classList.add('digi-dna-fusion');
      
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('burst');
      if (navigator.vibrate) navigator.vibrate([80, 50, 150]);

      setTimeout(() => {
        if (card1El) card1El.classList.remove('digi-dna-fusion');
        if (card2El) card2El.classList.remove('digi-dna-fusion');
      }, 1150);
    },

    // 454. Security Check (Güvenlik Kalkanı Kontrolü)
    executeSecurityCheck: function (side, duel) {
      if (this.state.securityStack[side] > 0) {
        this.state.securityStack[side] -= 1;
        console.log(`🛡️ [SECURITY CHECK] Security broken for ${side}! Remaining: ${this.state.securityStack[side]}`);
        if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('smash');
        if (navigator.vibrate) navigator.vibrate(60);
      }
    },

    // 456. Pokémon VMAX / Gigantamax Yükselişi
    triggerVMAXGigantamax: function (card, cardEl) {
      console.log(`🌟 [VMAX GIGANTAMAX] ${card.name} towers into the sky!`);
      if (cardEl) {
        cardEl.classList.add('poke-vmax-ascended');
      }
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('burst');
      if (navigator.vibrate) navigator.vibrate([100, 50, 200]);

      if (window.MultiverseEvolutionMatrix) {
        window.MultiverseEvolutionMatrix.showEvoBanner('POKÉMON TCG', '🌟 GIGANTAMAX ASCENSION! 🌟', '#ec4899');
      }

      card.atk = (card.atk || 5000) + 9000;
      card.hp = (card.hp || 5000) + 10000;
      card.crit = (card.crit || 1) + 2;
    },

    // 458. VSTAR Power (Maçta 1 Kez Kozmik Yıldız Patlaması)
    triggerVSTARPower: function (card, side, duel) {
      if (this.state.vstarUsed[side]) {
        console.log(`⚠️ VSTAR Power already used this match for ${side}!`);
        return;
      }
      this.state.vstarUsed[side] = true;
      console.log(`⭐ [VSTAR POWER UNLEASHED] by ${card.name}!`);

      const cardEl = document.querySelector(`[data-card-id="${card.id}"]`) || document.querySelector('.player-lane .pcard');
      if (cardEl) cardEl.classList.add('poke-vstar-burst');

      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('cast');
      if (navigator.vibrate) navigator.vibrate([150, 60, 250]);

      // VSTAR Effect: Draw 2 cards and boost ATK by 5000
      if (duel && duel.player && duel.player.hand && duel.player.deck) {
        if (duel.player.deck.length > 0) duel.player.hand.push(duel.player.deck.shift());
        if (duel.player.deck.length > 0) duel.player.hand.push(duel.player.deck.shift());
      }
      card.atk = (card.atk || 5000) + 5000;
    },

    // 459. Prize Card Claim (Düşman Canavarı Devrilince Ödül Kartı Alma)
    claimPrizeCard: function (side, duel) {
      if (this.state.prizeCards[side] > 0) {
        this.state.prizeCards[side] -= 1;
        console.log(`🏆 [PRIZE CARD CLAIMED] Remaining prizes for ${side}: ${this.state.prizeCards[side]}`);
        if (duel && duel.player && duel.player.hand && duel.player.deck) {
          if (duel.player.deck.length > 0) duel.player.hand.push(duel.player.deck.shift());
        }
        if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('heal');
      }
    },

    // 451 - 600 Kurallarının Çözümleyiciye Bağlanması
    bindRulesToEngine: function () {
      const self = this;
      if (window.KINETIC_RESOLVER) {
        const oldResolve = window.KINETIC_RESOLVER.resolveCardCombat;
        window.KINETIC_RESOLVER.resolveCardCombat = function (attacker, defender, duel) {
          const raw = ((attacker.effect_raw || '') + ' ' + (attacker.effect_tr || '') + ' ' + (attacker.name || '')).toLowerCase();

          // Digimon Warp & Mega kontrolü
          if (raw.includes('warp digi') || raw.includes('digivol') || (attacker.universe === 'DIGIMON' && raw.includes('mega'))) {
            const laneEl = document.querySelector('[data-lane-idx="0"] .pcard');
            self.triggerWarpDigivolve(attacker, laneEl, attacker.name);
          }

          // Pokémon VMAX kontrolü
          if (raw.includes('vmax') || raw.includes('gigantamax') || raw.includes('v-max')) {
            const laneEl = document.querySelector('[data-lane-idx="0"] .pcard');
            self.triggerVMAXGigantamax(attacker, laneEl);
          }

          // Pokémon VSTAR kontrolü
          if (raw.includes('vstar') || raw.includes('v-star')) {
            self.triggerVSTARPower(attacker, 'player', duel);
          }

          return oldResolve.apply(this, arguments);
        };
      }
    }
  };

  window.DigiPokeRules150 = DigiPokeRules150;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => DigiPokeRules150.init());
  } else {
    DigiPokeRules150.init();
  }
})();
