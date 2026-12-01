/**
 * NOSTALGIA DUELISTS DX — 151-300 DUEL MASTERS DEEP RULES & PARALLAX ENGINE
 * Authentic Duel Masters Mechanics:
 * - Invasion (侵略 - Shinryaku): Kinetic Hammer Drop Slam
 * - S-Invasion & Revolution Change (革命チェンジ): Swapping Flip Animation
 * - Hyper Mode (ハイパーモード): Golden Solar Flare & Extra Breaker
 * - Shield Trigger (S・トリガー): Instant Counter Burst on Shield Break
 * - Strike Back (ストライク・バック): Discard Counter on hand-bounce
 * - Dokindam X Forbidden Release (封印 - 6 Sealing Cards Peeling)
 * - Gacharange (GR Summon): Dice Roll Extra Deck Creature Launcher
 * - Double / Triple / World Breaker: Multi-Shield Shockwave Shatter
 * - Guerrilla Command (Goril Yere Vurma): Tap Trigger Smash & Taunt Lock
 * - Mana Zone Summoning & Mana Burst (Kinkong Beast Army)
 */

(function () {
  'use strict';

  const DMRules150 = {
    initialized: false,
    
    state: {
      playerShields: 5,
      aiShields: 5,
      manaZone: { player: [], ai: [] },
      forbiddenSeals: { player: 6, ai: 6 },
      grDeck: { player: 12, ai: 12 }
    },

    init: function () {
      if (this.initialized) return;
      console.log('💥 [DMRules150] Initializing 151-300 Duel Masters Invasion & Shield Engine...');
      this.injectStyles();
      this.bindRulesToEngine();
      this.initialized = true;
    },

    injectStyles: function () {
      const style = document.createElement('style');
      style.id = 'dm-rules-150-styles';
      style.textContent = `
        /* 151. INVASION (SHINRYAKU) HAMMER DROP SLAM */
        .dm-invasion-slam {
          animation: dmInvasionHammer 0.75s cubic-bezier(0.19, 1, 0.22, 1) forwards;
        }
        @keyframes dmInvasionHammer {
          0% { transform: translate3d(0, -140px, 150px) scale(1.5) rotateX(25deg); opacity: 0; }
          60% { transform: translate3d(0, 10px, -20px) scale(0.95) rotateX(-5deg); opacity: 1; filter: drop-shadow(0 0 35px #f59e0b); }
          100% { transform: translate3d(0, 0, 15px) scale(1) rotateX(0deg); opacity: 1; }
        }

        /* 153. REVOLUTION CHANGE (HAVADA TAKLA ATARAK YER DEĞİŞTİRME) */
        .dm-revolution-change {
          animation: dmRevChange 0.85s ease-in-out forwards;
        }
        @keyframes dmRevChange {
          0% { transform: scale(1) rotateY(0deg); }
          50% { transform: scale(1.3) rotateY(180deg) translateZ(80px); filter: brightness(2.5) drop-shadow(0 0 40px #ef4444); }
          100% { transform: scale(1) rotateY(360deg) translateZ(0); filter: brightness(1.1); }
        }

        /* 154. HYPER MODE (ALTIN GÜNEŞ ALEVİ & ENERJİ MODU) */
        .dm-hyper-mode {
          box-shadow: 0 0 35px #fbbf24, 0 0 70px #f59e0b, inset 0 0 25px #d97706 !important;
          border: 3px solid #fef08a !important;
          animation: dmHyperPulse 2s infinite alternate;
        }
        @keyframes dmHyperPulse {
          0% { filter: brightness(1.2) drop-shadow(0 0 20px #f59e0b); }
          100% { filter: brightness(1.5) drop-shadow(0 0 45px #fbbf24); }
        }

        /* 155. SHIELD TRIGGER INSTANT FLASH */
        .dm-shield-trigger-flash {
          position: fixed;
          top: 40%;
          left: 50%;
          transform: translate(-50%, -50%) scale(0.6);
          padding: 20px 45px;
          border-radius: 18px;
          background: radial-gradient(circle, #f59e0b 0%, #b45309 60%, #451a03 100%);
          border: 3px solid #fef08a;
          box-shadow: 0 0 60px rgba(245, 158, 11, 0.9), 0 20px 50px rgba(0,0,0,0.85);
          color: #fff;
          text-align: center;
          z-index: 99999;
          opacity: 0;
          pointer-events: none;
          transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .dm-shield-trigger-flash.active {
          opacity: 1;
          transform: translate(-50%, -50%) scale(1);
        }

        /* 157. DOKINDAM FORBIDDEN SEALS PEELED */
        .dm-seal-peeling {
          animation: dmSealPeel 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }
        @keyframes dmSealPeel {
          0% { transform: scale(1) rotate(0deg); opacity: 1; }
          100% { transform: translateY(-80px) rotate(45deg) scale(0.4); opacity: 0; }
        }

        /* 158. GACHA (GR SUMMON) DICE LAUNCH */
        .dm-gr-launch {
          animation: dmGrLaunch 0.9s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
        @keyframes dmGrLaunch {
          0% { transform: scale(0.2) translateY(100px) rotate(-180deg); opacity: 0; }
          70% { transform: scale(1.15) translateY(-20px) rotate(15deg); opacity: 1; filter: drop-shadow(0 0 30px #38bdf8); }
          100% { transform: scale(1) translateY(0) rotate(0deg); opacity: 1; }
        }

        /* 159. GORILLA TAP & SMASH IMPACT */
        .dm-gorilla-smash {
          animation: dmGorillaImpact 0.4s cubic-bezier(0.36, 0.07, 0.19, 0.97) forwards;
        }
        @keyframes dmGorillaImpact {
          0% { transform: scale(1) rotate(0deg); }
          40% { transform: scale(1.2) translateY(-25px) rotate(-10deg); filter: brightness(1.8); }
          70% { transform: scale(0.9) translateY(15px) rotate(90deg); filter: drop-shadow(0 0 40px #22c55e); }
          100% { transform: scale(1) translateY(0) rotate(90deg); }
        }
      `;
      document.head.appendChild(style);
    },

    // 151. Invasion (Shinryaku) Balyoz İnişi
    triggerInvasion: function (hostCardEl, invaderCardData) {
      if (!hostCardEl) return;
      console.log(`💥 [S-INVASION] ${invaderCardData.name} slams onto battle zone!`);
      hostCardEl.classList.add('dm-invasion-slam');
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('smash');
      if (navigator.vibrate) navigator.vibrate([120, 40, 160]);
      setTimeout(() => hostCardEl.classList.remove('dm-invasion-slam'), 800);
    },

    // 153. Revolution Change (Yer Değiştirme)
    triggerRevolutionChange: function (attackerEl, newDragonData) {
      if (!attackerEl) return;
      console.log(`🔄 [REVOLUTION CHANGE] Swapping into ${newDragonData.name}!`);
      attackerEl.classList.add('dm-revolution-change');
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('burst');
      setTimeout(() => attackerEl.classList.remove('dm-revolution-change'), 900);
    },

    // 154. Hyper Mode (Aşırı Güç Modu)
    activateHyperMode: function (cardEl, cardData) {
      if (!cardEl) return;
      console.log(`☀️ [HYPER MODE ACTIVATED] for ${cardData.name}!`);
      cardEl.classList.add('dm-hyper-mode');
      cardData.atk = (cardData.atk || 6000) + 9000;
      cardData.breaksExtra = 1;
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('roar');
      if (navigator.vibrate) navigator.vibrate([80, 50, 120]);
    },

    // 155. Shield Trigger (Kalkan Kırıldığında Bedava Kart)
    triggerShieldTrigger: function (shieldCardData, duel) {
      console.log(`🛡️⚡ [S-TRIGGER ACTIVATED] ${shieldCardData.name}!`);
      let b = document.getElementById('dm-shield-trigger-flash');
      if (!b) {
        b = document.createElement('div');
        b.id = 'dm-shield-trigger-flash';
        b.className = 'dm-shield-trigger-flash';
        document.body.appendChild(b);
      }
      b.innerHTML = `
        <div style="font-size: 13px; font-weight: 800; letter-spacing: 2px;">DUEL MASTERS</div>
        <h2 style="font-size: 28px; font-weight: 900; margin: 6px 0; color: #fef08a;">⚡ S・TRIGGER ACTIVATED! ⚡</h2>
        <div style="font-size: 16px; color: #fff;">${shieldCardData.name}</div>
      `;
      b.classList.add('active');
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('cast');
      if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
      setTimeout(() => b.classList.remove('active'), 1700);
    },

    // 157. Dokindam X Mühür Çözme (Forbidden Release)
    peelForbiddenSeal: function (dokindamCard, side) {
      if (this.state.forbiddenSeals[side] > 0) {
        this.state.forbiddenSeals[side] -= 1;
        console.log(`🔓 [SEAL PEELED] Remaining seals for Dokindam: ${this.state.forbiddenSeals[side]}`);
        if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('chime');
        if (this.state.forbiddenSeals[side] === 0) {
          console.log(`🔥 [FORBIDDEN RELEASED] Dokindam awakens!`);
          if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('roar');
          dokindamCard.atk = 99999;
        }
      }
    },

    // 158. Gacharange (GR Summon)
    executeGRSummon: function (laneIdx, grCardData) {
      console.log(`🎲 [GR SUMMON] Rolling Gacharange: ${grCardData.name}`);
      const laneEl = document.querySelector(`[data-lane-idx="${laneIdx}"]`);
      if (laneEl) {
        laneEl.classList.add('dm-gr-launch');
        if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('burst');
        setTimeout(() => laneEl.classList.remove('dm-gr-launch'), 950);
      }
    },

    // 159. Bolshack Gorilla Dragon & Guerrilla Launcher Tap Smash
    executeGorillaTapSmash: function (gorillaCard, cardEl, duel) {
      console.log(`🦍 [GORILLA TAP TRIGGER] ${gorillaCard.name} smashes the ground!`);
      if (cardEl) {
        cardEl.classList.add('dm-gorilla-smash');
      }
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('smash');
      if (navigator.vibrate) navigator.vibrate([100, 30, 200]);

      // Power <= 3000 rakip canavarını ezme
      if (duel && duel.ai && duel.ai.board) {
        const weak = duel.ai.board.find(c => c && (c.atk || 0) <= 3000 && c.hp > 0);
        if (weak) {
          console.log(`💥 Gorilla crushed weak creature: ${weak.name}`);
          weak.hp = 0;
          if (window.UI_DUEL && window.UI_DUEL.renderBoard) window.UI_DUEL.renderBoard();
        }
      }
    },

    // 160. Double / Triple / World Breaker Kalkan Kırma
    executeBreakerShockwave: function (attacker, count, duel) {
      console.log(`💥 [BREAKER x${count}] Cracking ${count} shields!`);
      if (navigator.vibrate) navigator.vibrate( count > 1 ? [80, 40, 120] : 60 );
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('smash');

      if (duel && typeof duel.aiHp !== 'undefined') {
        duel.aiHp = Math.max(0, duel.aiHp - count);
      }
    },

    // 151 - 300 Kurallarının Çözümleyiciye Bağlanması
    bindRulesToEngine: function () {
      const self = this;
      if (window.KINETIC_RESOLVER) {
        const oldResolve = window.KINETIC_RESOLVER.resolveCardCombat;
        window.KINETIC_RESOLVER.resolveCardCombat = function (attacker, defender, duel) {
          const raw = ((attacker.effect_raw || '') + ' ' + (attacker.effect_tr || '') + ' ' + (attacker.name || '')).toLowerCase();

          // Goril / Gorilla tap kontrolü
          if (raw.includes('gorilla') || raw.includes('キンコング') || raw.includes('ゲリランチャー') || raw.includes('guerrilla')) {
            const laneEl = document.querySelector('[data-lane-idx="0"] .pcard');
            self.executeGorillaTapSmash(attacker, laneEl, duel);
          }

          // Invasion / Shinryaku kontrolü
          if (raw.includes('invasion') || raw.includes('侵略') || raw.includes('s・侵略')) {
            const laneEl = document.querySelector('[data-lane-idx="0"] .pcard');
            self.triggerInvasion(laneEl, attacker);
          }

          // Hyper Mode kontrolü
          if (raw.includes('hyper mode') || raw.includes('ハイパーモード')) {
            const laneEl = document.querySelector('[data-lane-idx="0"] .pcard');
            self.activateHyperMode(laneEl, attacker);
          }

          // Double / Triple Breaker kontrolü
          if (raw.includes('triple breaker') || raw.includes('t・ブレイカー')) {
            self.executeBreakerShockwave(attacker, 3, duel);
          } else if (raw.includes('double breaker') || raw.includes('w・ブレイカー')) {
            self.executeBreakerShockwave(attacker, 2, duel);
          }

          return oldResolve.apply(this, arguments);
        };
      }
    }
  };

  window.DMRules150 = DMRules150;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => DMRules150.init());
  } else {
    DMRules150.init();
  }
})();
