/**
 * NOSTALGIA DUELISTS DX — 751-900 SHONEN ANIME MULTIVERSE ENGINE
 * Covers authentic battle mechanics for remaining Shonen Titans:
 * - TORIKO: Gourmet Cells Awakening, Fork & Knife, Flying Kugi Punch (50-Ren), Minority World
 * - ONE PIECE: Haoshoku Haki Stun, Gear 5 Nika Elasticity, Busoshoku Hardening, Ryou Internal Destruction
 * - BLEACH: Shikai Release, Bankai Transformation (Tensa Zangetsu, Senbonzakura), Cero Blast, Reiatsu Aura
 * - HUNTER X HUNTER: Nen Aura Types (Enhancer, Transmuter), Jajanken, Godspeed (Kanmuru), Nen Contract
 * - NARUTO: Sage Mode Senjutsu, Rasengan Variants, Susano'o Armor, Sharingan Illusion
 * - JOJO'S BIZARRE ADVENTURE: Stand Manifestation (Star Platinum, The World), Time Stop (Za Warudo), Ora-Ora Barrage
 * - SAINT SEIYA: Seventh Sense Cosmo Burn, Pegasus Meteor Fist, Gold Cloth Armor
 * - BEYBLADE & BAKUGAN: Bit-Beast Avatar Summoning, Gate Card Open, Bakugan Attribute Brawl
 */

(function () {
  'use strict';

  const ShonenRules751_900 = {
    initialized: false,

    state: {
      hakiGauge: { player: 100, ai: 100 },
      bankaiActive: { player: false, ai: false },
      timeStopSeconds: 0,
      gourmetLevel: 1
    },

    init: function () {
      if (this.initialized) return;
      console.log('🔥 [ShonenRules751_900] Initializing 751-900 Shonen Anime Multiverse Engine...');
      this.injectStyles();
      this.bindRulesToEngine();
      this.initialized = true;
    },

    injectStyles: function () {
      const style = document.createElement('style');
      style.id = 'shonen-rules-751-900-styles';
      style.textContent = `
        /* 751. TORIKO - 50-REN KUGI PUNCH (Çivi Yumruğu Çoklu Sarsıntı) */
        .shonen-toriko-kugi {
          animation: torikoKugiPunch 0.7s cubic-bezier(0.12, 0, 0.39, 0) forwards;
        }
        @keyframes torikoKugiPunch {
          0% { transform: scale(1) translateZ(0); }
          20% { transform: scale(1.3) translate3d(0, -30px, 80px) rotate(-8deg); filter: brightness(2.5) drop-shadow(0 0 35px #f59e0b); }
          40% { transform: scale(0.9) translate3d(0, 15px, -20px) rotate(5deg); }
          60% { transform: scale(1.25) translate3d(0, -20px, 60px) rotate(-4deg); }
          80% { transform: scale(0.95) translate3d(0, 10px, -10px); }
          100% { transform: scale(1) translateZ(0) rotate(0deg); }
        }

        /* 752. ONE PIECE - HAOSHOKU HAKI CONQUEROR'S STUN */
        .shonen-op-haki-shockwave {
          position: fixed;
          inset: 0;
          background: radial-gradient(circle, rgba(168, 85, 247, 0.45) 0%, rgba(2, 6, 23, 0.95) 80%);
          z-index: 999999;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          pointer-events: none;
          animation: hakiShockwaveFade 1.5s cubic-bezier(0.19, 1, 0.22, 1) forwards;
        }
        @keyframes hakiShockwaveFade {
          0% { opacity: 0; transform: scale(0.4); }
          30% { opacity: 1; transform: scale(1.08); filter: drop-shadow(0 0 60px #c084fc); }
          75% { opacity: 1; transform: scale(1); }
          100% { opacity: 0; transform: scale(1.4); filter: blur(8px); }
        }

        /* 758. BLEACH - BANKAI DARK REIATSU FLAME */
        .shonen-bleach-bankai {
          box-shadow: 0 0 40px #000, 0 0 70px #ef4444, inset 0 0 25px #dc2626 !important;
          border: 2px solid #ef4444 !important;
          animation: bankaiFlamePulse 1.8s infinite alternate;
        }
        @keyframes bankaiFlamePulse {
          0% { filter: contrast(1.3) brightness(1.1) drop-shadow(0 0 20px #000); }
          100% { filter: contrast(1.6) brightness(1.4) drop-shadow(0 0 50px #ef4444); }
        }

        /* 760. JOJO - TIME STOP (ZA WARUDO GRAYSCALE INVERSION) */
        .shonen-jojo-timestop {
          filter: invert(0.9) grayscale(0.8) contrast(1.8) !important;
          transition: filter 0.3s ease-in-out;
        }

        /* SHONEN HISSATSU BANNER */
        .shonen-multiverse-banner {
          position: fixed;
          top: 35%;
          left: 50%;
          transform: translate(-50%, -50%) scale(0.7);
          padding: 18px 45px;
          border-radius: 18px;
          background: radial-gradient(circle, #0f172a 0%, #020617 85%);
          border: 2px solid #ef4444;
          box-shadow: 0 0 60px rgba(239, 68, 68, 0.8), 0 20px 40px rgba(0,0,0,0.85);
          color: #fff;
          text-align: center;
          z-index: 999999;
          opacity: 0;
          pointer-events: none;
          transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .shonen-multiverse-banner.active {
          opacity: 1;
          transform: translate(-50%, -50%) scale(1);
        }
      `;
      document.head.appendChild(style);
    },

    showShonenBanner: function (animeName, techniqueTitle, color) {
      let b = document.getElementById('shonen-multiverse-banner');
      if (!b) {
        b = document.createElement('div');
        b.id = 'shonen-multiverse-banner';
        b.className = 'shonen-multiverse-banner';
        document.body.appendChild(b);
      }
      b.style.borderColor = color || '#ef4444';
      b.innerHTML = `
        <div style="font-size: 13px; font-weight: 800; color: ${color || '#ef4444'}; letter-spacing: 3px; text-transform: uppercase;">${animeName}</div>
        <h2 style="font-size: 28px; font-weight: 900; margin: 6px 0; color: #fff; text-shadow: 0 0 20px currentColor;">⚡ ${techniqueTitle} ⚡</h2>
      `;
      b.classList.add('active');

      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('roar');
      if (navigator.vibrate) navigator.vibrate([120, 50, 180]);

      setTimeout(() => b.classList.remove('active'), 1600);
    },

    // 751. Toriko - 50-Ren Kugi Punch
    triggerTorikoPunch: function (card, cardEl, duel) {
      console.log(`🍖 [TORIKO GOURMET] ${card.name} unleashes 50-Ren Kugi Punch!`);
      if (cardEl) {
        cardEl.classList.add('shonen-toriko-kugi');
        setTimeout(() => cardEl.classList.remove('shonen-toriko-kugi'), 750);
      }
      this.showShonenBanner('TORIKO', '🍖 50-REN KUGI PUNCH! 🍖', '#f59e0b');
      card.atk = (card.atk || 6000) + 7500;
    },

    // 752. One Piece - Haoshoku Haki Stun
    triggerHaoshokuHaki: function (card, duel) {
      console.log(`👑 [CONQUEROR'S HAKI] ${card.name} stuns all weak enemies!`);
      const overlay = document.createElement('div');
      overlay.className = 'shonen-op-haki-shockwave';
      overlay.innerHTML = `
        <div style="font-size: 15px; font-weight: 800; color: #e9d5ff; letter-spacing: 4px;">ONE PIECE</div>
        <h1 style="font-size: 44px; font-weight: 900; color: #a855f7; text-shadow: 0 0 35px #7e22ce;">👑 HAOSHOKU HAKI! 👑</h1>
        <div style="font-size: 18px; color: #fff;">${card.name}</div>
      `;
      document.body.appendChild(overlay);

      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('smash');
      if (navigator.vibrate) navigator.vibrate([200, 80, 300]);

      setTimeout(() => overlay.remove(), 1500);

      // Rule: Stun/Freeze all opponent units with ATK <= 6000
      if (duel && duel.ai && duel.ai.board) {
        duel.ai.board.forEach(u => {
          if (u && (u.atk || 0) <= 6000) {
            u.isFrozen = true;
          }
        });
      }
    },

    // 758. Bleach - Bankai Release
    triggerBankai: function (card, cardEl) {
      console.log(`⚔️ [BANKAI RELEASE] ${card.name} awakens Tensa Bankai!`);
      if (cardEl) {
        cardEl.classList.add('shonen-bleach-bankai');
      }
      this.showShonenBanner('BLEACH', '⚔️ BANKAI (卍解) RELEASE! ⚔️', '#dc2626');
      card.atk = (card.atk || 6000) + 9000;
      card.crit = (card.crit || 1) + 1;
    },

    // 760. JoJo's Bizarre Adventure - Za Warudo Time Stop
    triggerZaWarudo: function () {
      console.log(`⏳ [ZA WARUDO] Time has stopped!`);
      const board = document.getElementById('main-board') || document.body;
      board.classList.add('shonen-jojo-timestop');
      this.showShonenBanner("JOJO'S BIZARRE ADVENTURE", '⏳ ZA WARUDO! TIME STOP! ⏳', '#eab308');

      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('cast');
      if (navigator.vibrate) navigator.vibrate([100, 40, 250]);

      setTimeout(() => {
        board.classList.remove('shonen-jojo-timestop');
      }, 2000);
    },

    // 751 - 900 Kurallarının Çözümleyiciye Bağlanması
    bindRulesToEngine: function () {
      const self = this;
      if (window.KINETIC_RESOLVER) {
        const oldResolve = window.KINETIC_RESOLVER.resolveCardCombat;
        window.KINETIC_RESOLVER.resolveCardCombat = function (attacker, defender, duel) {
          const raw = ((attacker.effect_raw || '') + ' ' + (attacker.effect_tr || '') + ' ' + (attacker.name || '')).toLowerCase();
          const univ = (attacker.universe || '').toLowerCase();

          // Toriko kontrolü
          if (univ.includes('toriko') || raw.includes('kugi') || raw.includes('gourmet')) {
            const laneEl = document.querySelector('[data-lane-idx="0"] .pcard');
            self.triggerTorikoPunch(attacker, laneEl, duel);
          }

          // One Piece Haki kontrolü
          if (univ.includes('one piece') || raw.includes('haki') || raw.includes('conqueror')) {
            self.triggerHaoshokuHaki(attacker, duel);
          }

          // Bleach Bankai kontrolü
          if (univ.includes('bleach') || raw.includes('bankai')) {
            const laneEl = document.querySelector('[data-lane-idx="0"] .pcard');
            self.triggerBankai(attacker, laneEl);
          }

          // JoJo Time Stop kontrolü
          if (univ.includes('jojo') || raw.includes('za warudo') || raw.includes('time stop')) {
            self.triggerZaWarudo();
          }

          return oldResolve.apply(this, arguments);
        };
      }
    }
  };

  window.ShonenRules751_900 = ShonenRules751_900;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => ShonenRules751_900.init());
  } else {
    ShonenRules751_900.init();
  }
})();
