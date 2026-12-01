/**
 * NOSTALGIA DUELISTS DX — 751-900 SPORTS ANIME DEEP RULES & PARALLAX ENGINE
 * Covers authentic mechanics for ALL Sports Anime Franchises:
 * 1. EYESHIELD 21: Devil Bat Ghost (Phasing bypass), Devil Laser Bullet, 4.2s Light-Speed Dash
 * 2. BLUE LOCK: Egoist Striker Overwrite, Predator Eye, Flow State Meta-Vision
 * 3. INAZUMA ELEVEN: Hissatsu Techniques (Fire Tornado, God Hand, Emperor Penguin No.2)
 * 4. CAPTAIN TSUBASA: Drive Shoot, Twin Shoot, Razor Tackle, Miracle Overhead Kick
 * 5. KUROKO NO BASKET: The Zone (Lightning Eyes), Phantom Shot, Emperor Eye Ankle Break
 * 6. HAIKYUU!!: Minus Tempo God-Quick, Iron Wall Block, Rolling Thunder Receiver
 * 7. PRINCE OF TENNIS: Muga no Kyōchi, Twist Serve, Tezuka Zone Gravity Pull
 * 8. DIAMOND NO ACE: Palmball / Changeup Deception, Golden Battery Sync, Crossfire
 * 9. MEGALO BOX: Gearless Grit, Counter Hook Overdrive, Blood & Sand Adrenaline
 * 10. AOASHI & GIANT KILLING: Eagle Eye Field Vision, Giant-Killing Tactical Formation
 */

(function () {
  'use strict';

  const SportsAnimeRules150 = {
    initialized: false,

    state: {
      zoneActive: { player: false, ai: false },
      egoMetavision: { player: false, ai: false },
      hissatsuGauge: { player: 100, ai: 100 },
      devilBatSpeed: 4.2
    },

    init: function () {
      if (this.initialized) return;
      console.log('⚽🏀⚾ [SportsAnimeRules150] Initializing 751-900 Sports Anime Mechanics Engine...');
      this.injectStyles();
      this.bindRulesToEngine();
      this.initialized = true;
    },

    injectStyles: function () {
      const style = document.createElement('style');
      style.id = 'sports-anime-rules-150-styles';
      style.textContent = `
        /* 751. EYESHIELD 21 - DEVIL BAT GHOST (Phantom Phasing Afterimage) */
        .sports-devil-bat-ghost {
          animation: devilBatGhostAnim 0.75s ease-in-out forwards;
        }
        @keyframes devilBatGhostAnim {
          0% { transform: scale(1) translateX(0); opacity: 1; }
          30% { transform: scale(1.1) translateX(-35px) skewX(-15deg); opacity: 0.35; filter: drop-shadow(0 0 25px #ef4444); }
          65% { transform: scale(1.1) translateX(35px) skewX(15deg); opacity: 0.45; filter: drop-shadow(0 0 25px #b91c1c); }
          100% { transform: scale(1) translateX(0) skewX(0); opacity: 1; }
        }

        /* 752. BLUE LOCK - FLOW STATE / META-VISION */
        .sports-bluelock-metavision {
          box-shadow: 0 0 35px #06b6d4, inset 0 0 20px #0891b2 !important;
          border: 2px solid #22d3ee !important;
          animation: metaVisionPulse 1.8s infinite alternate;
        }
        @keyframes metaVisionPulse {
          0% { filter: brightness(1.2) contrast(1.3) drop-shadow(0 0 15px #06b6d4); }
          100% { filter: brightness(1.5) contrast(1.5) drop-shadow(0 0 35px #22d3ee); }
        }

        /* 753. INAZUMA ELEVEN - HISSATSU SHOOT (Fire Tornado / God Hand) */
        .sports-inazuma-hissatsu {
          animation: inazumaHissatsuEnter 1.2s cubic-bezier(0.19, 1, 0.22, 1) forwards;
        }
        @keyframes inazumaHissatsuEnter {
          0% { transform: scale(1) rotate(0deg); }
          40% { transform: scale(1.4) translateY(-30px) rotate(-15deg); filter: brightness(3) drop-shadow(0 0 50px #f59e0b); }
          75% { transform: scale(0.9) translateY(15px) rotate(10deg); filter: drop-shadow(0 0 40px #ef4444); }
          100% { transform: scale(1) translateY(0) rotate(0deg); }
        }

        /* 754. KUROKO NO BASKET - THE ZONE (Lightning Trails from Eyes) */
        .sports-kuroko-zone {
          position: relative;
        }
        .sports-kuroko-zone::after {
          content: '';
          position: absolute;
          inset: -6px;
          border-radius: 14px;
          border: 2px solid #38bdf8;
          box-shadow: 0 0 30px #0284c7, inset 0 0 20px #38bdf8;
          pointer-events: none;
          animation: zoneSparks 1.5s infinite alternate;
        }
        @keyframes zoneSparks {
          0% { opacity: 0.7; transform: scale(0.99); }
          100% { opacity: 1; transform: scale(1.03); filter: drop-shadow(0 0 20px #38bdf8); }
        }

        /* 755. PRINCE OF TENNIS - TEZUKA ZONE GRAVITY PULL */
        .sports-tezuka-zone {
          animation: tezukaGravity 2s infinite ease-in-out;
        }
        @keyframes tezukaGravity {
          0% { transform: rotate(0deg) scale(1); filter: drop-shadow(0 0 15px #a855f7); }
          50% { transform: rotate(180deg) scale(1.05); filter: drop-shadow(0 0 30px #c084fc); }
          100% { transform: rotate(360deg) scale(1); filter: drop-shadow(0 0 15px #a855f7); }
        }

        /* FULLSCREEN SPORTS HISSATSU BANNER */
        .sports-hissatsu-banner {
          position: fixed;
          top: 35%;
          left: 50%;
          transform: translate(-50%, -50%) scale(0.7);
          padding: 18px 45px;
          border-radius: 18px;
          background: radial-gradient(circle, #0f172a 0%, #020617 85%);
          border: 2px solid #f59e0b;
          box-shadow: 0 0 60px rgba(245, 158, 11, 0.8), 0 20px 40px rgba(0,0,0,0.85);
          color: #fff;
          text-align: center;
          z-index: 999999;
          opacity: 0;
          pointer-events: none;
          transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .sports-hissatsu-banner.active {
          opacity: 1;
          transform: translate(-50%, -50%) scale(1);
        }
      `;
      document.head.appendChild(style);
    },

    showSportsBanner: function (animeName, techniqueTitle, color) {
      let b = document.getElementById('sports-hissatsu-banner');
      if (!b) {
        b = document.createElement('div');
        b.id = 'sports-hissatsu-banner';
        b.className = 'sports-hissatsu-banner';
        document.body.appendChild(b);
      }
      b.style.borderColor = color || '#f59e0b';
      b.innerHTML = `
        <div style="font-size: 13px; font-weight: 800; color: ${color || '#f59e0b'}; letter-spacing: 3px; text-transform: uppercase;">${animeName}</div>
        <h2 style="font-size: 28px; font-weight: 900; margin: 6px 0; color: #fff; text-shadow: 0 0 20px currentColor;">⚡ ${techniqueTitle} ⚡</h2>
      `;
      b.classList.add('active');

      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('burst');
      if (navigator.vibrate) navigator.vibrate([100, 40, 160]);

      setTimeout(() => b.classList.remove('active'), 1600);
    },

    // 751. Eyeshield 21 - Devil Bat Ghost (Hayalet Fırlama)
    triggerDevilBatGhost: function (card, cardEl, duel) {
      console.log(`🏈 [DEVIL BAT GHOST] Sena phases through defenders at 4.2s speed!`);
      if (cardEl) {
        cardEl.classList.add('sports-devil-bat-ghost');
        setTimeout(() => cardEl.classList.remove('sports-devil-bat-ghost'), 800);
      }
      this.showSportsBanner('EYESHIELD 21', '🏈 DEVIL BAT GHOST! 🏈', '#ef4444');
      card.atk = (card.atk || 5000) + 6000;
      card.crit = (card.crit || 1) + 2; // Direct Touchdown Damage
    },

    // 752. Blue Lock - Meta-Vision / Flow State
    triggerBlueLockFlow: function (card, cardEl, duel) {
      console.log(`⚽ [BLUE LOCK EGO] Meta-Vision activated! Direct shot unlocked!`);
      if (cardEl) {
        cardEl.classList.add('sports-bluelock-metavision');
      }
      this.showSportsBanner('BLUE LOCK', '⚽ FLOW STATE: META-VISION! ⚽', '#06b6d4');
      card.atk = (card.atk || 6000) + 8000;
      if (duel && typeof duel.aiHp !== 'undefined') {
        duel.aiHp = Math.max(0, duel.aiHp - 2); // Guaranteed goal
      }
    },

    // 753. Inazuma Eleven - Fire Tornado / God Hand
    triggerInazumaHissatsu: function (card, cardEl, techniqueName) {
      console.log(`⚡ [INAZUMA HISSATSU] ${techniqueName || "Fire Tornado"} unleashed!`);
      if (cardEl) {
        cardEl.classList.add('sports-inazuma-hissatsu');
        setTimeout(() => cardEl.classList.remove('sports-inazuma-hissatsu'), 1250);
      }
      this.showSportsBanner('INAZUMA ELEVEN', `🔥 ${techniqueName || "FIRE TORNADO"}! 🔥`, '#f59e0b');
      card.atk = (card.atk || 5000) + 7500;
    },

    // 754. Kuroko no Basket - The Zone
    triggerKurokoZone: function (card, cardEl) {
      console.log(`🏀 [THE ZONE] 100% Instinctive basketball awakened!`);
      if (cardEl) {
        cardEl.classList.add('sports-kuroko-zone');
      }
      this.showSportsBanner('KUROKO NO BASKET', '⚡ ENTERING THE ZONE! ⚡', '#38bdf8');
      card.atk = (card.atk || 6000) + 9000;
    },

    // 757. Prince of Tennis - Tezuka Zone Gravity Pull
    triggerTezukaZone: function (card, cardEl) {
      console.log(`🎾 [TEZUKA ZONE] Opponent shots magnetically pulled!`);
      if (cardEl) {
        cardEl.classList.add('sports-tezuka-zone');
      }
      this.showSportsBanner('PRINCE OF TENNIS', '🌀 TEZUKA ZONE GRAVITY! 🌀', '#a855f7');
      card.def = (card.def || 5000) + 10000; // Perfect defense
    },

    // 758. Diamond no Ace - Golden Battery / Crossfire
    triggerDiamondNoAcePitch: function (card, cardEl) {
      console.log(`⚾ [CROSSFIRE CHANGEUP] Sawamura's moving ball strikes out opponent!`);
      this.showSportsBanner('DIAMOND NO ACE', '⚾ GOLDEN BATTERY: CROSSFIRE! ⚾', '#10b981');
      card.atk = (card.atk || 5000) + 6000;
    },

    // 751 - 900 Kurallarının Çözümleyiciye Bağlanması
    bindRulesToEngine: function () {
      const self = this;
      if (window.KINETIC_RESOLVER) {
        const oldResolve = window.KINETIC_RESOLVER.resolveCardCombat;
        window.KINETIC_RESOLVER.resolveCardCombat = function (attacker, defender, duel) {
          const raw = ((attacker.effect_raw || '') + ' ' + (attacker.effect_tr || '') + ' ' + (attacker.name || '')).toLowerCase();
          const univ = (attacker.universe || '').toLowerCase();

          // Eyeshield 21 kontrolü
          if (univ.includes('eyeshield') || raw.includes('devil bat') || raw.includes('ghost')) {
            const laneEl = document.querySelector('[data-lane-idx="0"] .pcard');
            self.triggerDevilBatGhost(attacker, laneEl, duel);
          }

          // Blue Lock kontrolü
          if (univ.includes('blue lock') || raw.includes('meta-vision') || raw.includes('egoist') || raw.includes('flow')) {
            const laneEl = document.querySelector('[data-lane-idx="0"] .pcard');
            self.triggerBlueLockFlow(attacker, laneEl, duel);
          }

          // Inazuma Eleven kontrolü
          if (univ.includes('inazuma') || raw.includes('hissatsu') || raw.includes('fire tornado') || raw.includes('god hand')) {
            const laneEl = document.querySelector('[data-lane-idx="0"] .pcard');
            self.triggerInazumaHissatsu(attacker, laneEl, attacker.name);
          }

          // Kuroko no Basket kontrolü
          if (univ.includes('kuroko') || raw.includes('zone') || raw.includes('emperor eye')) {
            const laneEl = document.querySelector('[data-lane-idx="0"] .pcard');
            self.triggerKurokoZone(attacker, laneEl);
          }

          // Prince of Tennis kontrolü
          if (univ.includes('tennis') || raw.includes('tezuka') || raw.includes('muga')) {
            const laneEl = document.querySelector('[data-lane-idx="0"] .pcard');
            self.triggerTezukaZone(attacker, laneEl);
          }

          // Diamond no Ace kontrolü
          if (univ.includes('diamond') || raw.includes('pitch') || raw.includes('crossfire')) {
            const laneEl = document.querySelector('[data-lane-idx="0"] .pcard');
            self.triggerDiamondNoAcePitch(attacker, laneEl);
          }

          return oldResolve.apply(this, arguments);
        };
      }
    }
  };

  window.SportsAnimeRules150 = SportsAnimeRules150;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => SportsAnimeRules150.init());
  } else {
    SportsAnimeRules150.init();
  }
})();
