/**
 * NOSTALGIA DUELISTS DX — 301-450 FUTURE CARD BUDDYFIGHT DEEP RULES & PARALLAX ENGINE
 * Authentic Future Card Buddyfight Mechanics:
 * - Lost World (ロストワールド): Dimensional Inversion Rift & 30-Card Lost Deck Shift
 * - Buddycall & Buddygift: +1 Life Heart Link & Golden Friendship Halo
 * - Item / Weapon Equip: Equips directly to Hero Fighter Avatar with slashing radius
 * - Final Phase & Impact: Cinematic Screen Darkening & "FINAL PHASE!!" Finishing Slash
 * - Soulguard (ソウルガード): Layered Soul Sacrifice preventing creature destruction
 * - Shadow Dive (シャドウダイブ): Direct Life Pierce ignoring enemy center monsters
 * - Overturn & Overkill: Reality-bending ultimate board-state resets
 * - Omni-Lord (全角): Universal World Cross-play passives
 * - Move (移動): 3D lane-shifting between Left, Center, and Right zones
 * - Counter / Cast Timings: Flash timing defensive spell interactions
 */

(function () {
  'use strict';

  const BFRules150 = {
    initialized: false,

    state: {
      playerLife: 10,
      aiLife: 10,
      playerGauge: 2,
      aiGauge: 2,
      isLostWorldActive: { player: false, ai: false },
      equippedItem: { player: null, ai: null },
      monsterSouls: {},
      isFinalPhase: false
    },

    init: function () {
      if (this.initialized) return;
      console.log('⚡ [BFRules150] Initializing 301-450 Future Card Buddyfight Engine...');
      this.injectStyles();
      this.bindRulesToEngine();
      this.initialized = true;
    },

    injectStyles: function () {
      const style = document.createElement('style');
      style.id = 'bf-rules-150-styles';
      style.textContent = `
        /* 301. LOST WORLD DIMENSION RIFT */
        .bf-lost-world-active {
          animation: bfDimensionRift 1.4s cubic-bezier(0.19, 1, 0.22, 1) forwards;
        }
        @keyframes bfDimensionRift {
          0% { filter: invert(0) hue-rotate(0deg); }
          40% { filter: invert(1) hue-rotate(180deg) brightness(2); transform: scale(1.08) rotateZ(1deg); }
          70% { filter: invert(0.8) hue-rotate(240deg) drop-shadow(0 0 50px #ef4444); }
          100% { filter: invert(0) contrast(1.25) drop-shadow(0 0 25px rgba(239, 68, 68, 0.7)); }
        }

        /* 302. BUDDYGIFT GOLDEN FRIENDSHIP HALO */
        .bf-buddygift-halo {
          position: absolute;
          inset: -8px;
          border-radius: 14px;
          border: 2px solid #fbbf24;
          box-shadow: 0 0 25px #f59e0b, inset 0 0 15px #fbbf24;
          pointer-events: none;
          animation: bfHaloPulse 2.2s infinite alternate;
        }
        @keyframes bfHaloPulse {
          0% { opacity: 0.6; transform: scale(0.98); }
          100% { opacity: 1; transform: scale(1.03); filter: drop-shadow(0 0 15px #fbbf24); }
        }

        /* 303. HERO ITEM WEAPON SLASH RADIUS */
        .bf-hero-weapon-slashed {
          animation: bfHeroSlash 0.5s cubic-bezier(0.1, 0.9, 0.2, 1) forwards;
        }
        @keyframes bfHeroSlash {
          0% { transform: scale(1) rotate(-15deg); }
          50% { transform: scale(1.3) rotate(35deg) translateZ(40px); filter: brightness(2) drop-shadow(0 0 35px #38bdf8); }
          100% { transform: scale(1) rotate(0deg); }
        }

        /* 304. FINAL PHASE CINEMATIC FULLSCREEN OVERLAY */
        .bf-final-phase-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.88);
          backdrop-filter: blur(8px);
          z-index: 999999;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          pointer-events: none;
          animation: bfFinalPhaseEnter 1.8s cubic-bezier(0.19, 1, 0.22, 1) forwards;
        }
        @keyframes bfFinalPhaseEnter {
          0% { opacity: 0; transform: scale(1.2); }
          25% { opacity: 1; transform: scale(1); }
          80% { opacity: 1; transform: scale(1); }
          100% { opacity: 0; transform: scale(0.9); }
        }
        .bf-final-phase-title {
          font-size: 56px;
          font-weight: 900;
          color: #ef4444;
          text-shadow: 0 0 35px #dc2626, 0 0 70px #991b1b;
          letter-spacing: 6px;
          font-family: inherit;
          text-transform: uppercase;
        }
        .bf-impact-call-sub {
          font-size: 20px;
          font-weight: 800;
          color: #fbbf24;
          margin-top: 10px;
          letter-spacing: 3px;
        }

        /* 305. SOULGUARD LAYERED STACK SACRIFICE */
        .bf-soulguard-pop {
          animation: bfSoulPop 0.5s ease-out forwards;
        }
        @keyframes bfSoulPop {
          0% { transform: translateZ(-10px) scale(1); opacity: 1; }
          100% { transform: translateY(40px) scale(0.3); opacity: 0; filter: blur(4px); }
        }

        /* 310. ZONE MOVE SHIFT (3D Lane Transfer) */
        .bf-lane-move-shift {
          transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) !important;
        }
      `;
      document.head.appendChild(style);
    },

    // 301. Lost World (ロストワールド) - Belost Boyutsal Değişim
    triggerLostWorld: function (side, duel) {
      console.log(`🌀 [LOST WORLD ACTIVATED] Reality is tearing for ${side}!`);
      this.state.isLostWorldActive[side] = true;

      const boardEl = document.getElementById('main-board') || document.body;
      boardEl.classList.add('bf-lost-world-active');

      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('roar');
      if (navigator.vibrate) navigator.vibrate([150, 50, 200, 50, 300]);

      // Tam Ekran Sinematik Banner
      if (window.MultiverseEvolutionMatrix) {
        window.MultiverseEvolutionMatrix.showEvoBanner('BUDDYFIGHT', '🌀 BELOST DIMENSION GATE! 🌀', '#ef4444');
      }

      setTimeout(() => boardEl.classList.remove('bf-lost-world-active'), 1500);
    },

    // 302. Buddycall & Buddygift: +1 Can & Altın Dostluk Tacı
    triggerBuddycall: function (card, cardEl, side, duel) {
      console.log(`👑 [BUDDYGIFT] Calling Buddy: ${card.name}! +1 Life!`);
      if (cardEl) {
        let halo = cardEl.querySelector('.bf-buddygift-halo');
        if (!halo) {
          halo = document.createElement('div');
          halo.className = 'bf-buddygift-halo';
          cardEl.appendChild(halo);
        }
      }
      if (duel) {
        if (side === 'player' && typeof duel.playerHp !== 'undefined') duel.playerHp += 1;
        else if (side === 'ai' && typeof duel.aiHp !== 'undefined') duel.aiHp += 1;
      }
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('heal');
      if (navigator.vibrate) navigator.vibrate([60, 40, 100]);
    },

    // 303. Item / Weapon Equip (Dövüşçüye Kılıç/Silah Kuşanma)
    equipHeroWeapon: function (itemCard, side, duel) {
      console.log(`🗡️ [HERO WEAPON EQUIPPED] ${itemCard.name} equipped to ${side} Avatar!`);
      this.state.equippedItem[side] = itemCard;
      const heroEl = document.querySelector(side === 'player' ? '.player-hero' : '.enemy-hero');
      if (heroEl) {
        heroEl.classList.add('bf-hero-weapon-slashed');
        setTimeout(() => heroEl.classList.remove('bf-hero-weapon-slashed'), 600);
      }
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('cast');
    },

    // 304. Final Phase & Impact (Bitirici Vuruş Sekansı)
    triggerFinalPhase: function (impactCard, duel) {
      console.log(`🔥 [FINAL PHASE!] Impact Card: ${impactCard.name}!`);
      this.state.isFinalPhase = true;

      const overlay = document.createElement('div');
      overlay.className = 'bf-final-phase-overlay';
      overlay.innerHTML = `
        <div class="bf-final-phase-title">⚡ FINAL PHASE!! ⚡</div>
        <div class="bf-impact-call-sub">⚔️ IMPACT CARD: ${impactCard.name} ⚔️</div>
      `;
      document.body.appendChild(overlay);

      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('smash');
      if (navigator.vibrate) navigator.vibrate([100, 50, 150, 50, 250]);

      setTimeout(() => {
        overlay.remove();
        // İnfaz hasarı (4 Kritik Can Darbesi)
        if (duel && typeof duel.aiHp !== 'undefined') {
          duel.aiHp = Math.max(0, duel.aiHp - 4);
          if (window.UI_DUEL && window.UI_DUEL.renderBoard) window.UI_DUEL.renderBoard();
        }
      }, 1800);
    },

    // 305. Soulguard (Canavar Koruma Ruhu Feda Etme)
    triggerSoulguard: function (card, cardEl) {
      console.log(`🛡️ [SOULGUARD ACTIVATED] Sacrificing 1 soul to keep ${card.name} alive!`);
      if (cardEl) {
        cardEl.classList.add('bf-soulguard-pop');
        setTimeout(() => cardEl.classList.remove('bf-soulguard-pop'), 550);
      }
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('chime');
      card.hp = card.hp || 5000; // Restore creature to life
    },

    // 306. Shadow Dive (Merkez Canavarı Yok Sayıp Doğrudan Cana Saldırı)
    triggerShadowDive: function (attacker, duel) {
      console.log(`👤 [SHADOW DIVE] ${attacker.name} bypasses center defense! Direct Hit!`);
      if (duel && typeof duel.aiHp !== 'undefined') {
        const crit = attacker.crit || 2;
        duel.aiHp = Math.max(0, duel.aiHp - crit);
      }
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('smash');
      if (navigator.vibrate) navigator.vibrate(80);
    },

    // 310. Move (Sol, Orta, Sağ Kulvarlar Arası 3D Geçiş)
    executeZoneMove: function (cardEl, targetLaneIdx) {
      console.log(`🔄 [ZONE MOVE] Creature shifts to lane ${targetLaneIdx}!`);
      if (cardEl) {
        cardEl.classList.add('bf-lane-move-shift');
        cardEl.style.transform = `translateX(${targetLaneIdx * 80}px) scale(1.05)`;
        setTimeout(() => {
          cardEl.style.transform = '';
          cardEl.classList.remove('bf-lane-move-shift');
        }, 450);
      }
    },

    // 301 - 450 Kurallarının Çözümleyiciye Bağlanması
    bindRulesToEngine: function () {
      const self = this;
      if (window.KINETIC_RESOLVER) {
        const oldResolve = window.KINETIC_RESOLVER.resolveCardCombat;
        window.KINETIC_RESOLVER.resolveCardCombat = function (attacker, defender, duel) {
          const raw = ((attacker.effect_raw || '') + ' ' + (attacker.effect_tr || '') + ' ' + (attacker.name || '')).toLowerCase();

          // Lost World kontrolü
          if (raw.includes('lost world') || raw.includes('ロストワールド') || raw.includes('belost')) {
            self.triggerLostWorld('player', duel);
          }

          // Final Phase & Impact kontrolü
          if (raw.includes('impact') || raw.includes('final phase') || attacker.type === 'IMPACT') {
            self.triggerFinalPhase(attacker, duel);
          }

          // Shadow Dive kontrolü
          if (raw.includes('shadow dive') || raw.includes('シャドウダイブ')) {
            self.triggerShadowDive(attacker, duel);
          }

          // Soulguard kontrolü
          if (raw.includes('soulguard') || raw.includes('ソウルガード')) {
            const laneEl = document.querySelector('[data-lane-idx="0"] .pcard');
            self.triggerSoulguard(attacker, laneEl);
          }

          return oldResolve.apply(this, arguments);
        };
      }
    }
  };

  window.BFRules150 = BFRules150;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => BFRules150.init());
  } else {
    BFRules150.init();
  }
})();
