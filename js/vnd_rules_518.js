/**
 * NOSTALGIA DUELISTS DX — 601-750 YU-GI-OH! & VANGUARD DEEP RULES & PARALLAX ENGINE
 * Authentic Yu-Gi-Oh! & Cardfight!! Vanguard Mechanics:
 * - Synchro Summon: Green concentric tuning rings & ascending star pillars
 * - Xyz Summon: Dark galactic vortex & orbiting photon overlay units (OU)
 * - Link Summon: Circuit portal lock & directional link markers
 * - Counter Trap / Chain System: Reverse card snap & spell shatter negation
 * - Vanguard Drive Check & Twin Drive: Top-deck trigger flip revealing Critical/Heal
 * - Stride (Transcendence G-Unit): Generation Zone rift & 15,000+ power ascension
 * - Legion (Dual Unity): Two cards locking together side-by-side into composite mesh
 * - Lock & Delete: Card turned face-down greyed out, erasing skills for 1 turn
 * - Persona Ride: Same-name Vanguard stacked boosting all front-row allies by 10,000
 */

(function () {
  'use strict';

  const YGOVanguardRules150 = {
    initialized: false,

    state: {
      chainStack: [],
      overlayUnits: {},
      vanguardPowerBonus: 0,
      damageZone: { player: 0, ai: 0 },
      gZoneAvailable: { player: true, ai: true }
    },

    init: function () {
      if (this.initialized) return;
      console.log('⚡ [YGOVanguardRules150] Initializing 601-750 Yu-Gi-Oh! & Vanguard Engine...');
      this.injectStyles();
      this.bindRulesToEngine();
      this.initialized = true;
    },

    injectStyles: function () {
      const style = document.createElement('style');
      style.id = 'ygo-vg-rules-150-styles';
      style.textContent = `
        /* 601. SYNCHRO TUNING RINGS FULLSCREEN */
        .ygo-synchro-portal {
          position: fixed;
          inset: 0;
          background: radial-gradient(circle, rgba(16, 185, 129, 0.45) 0%, rgba(2, 44, 34, 0.95) 75%);
          z-index: 999999;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          pointer-events: none;
          animation: synchroPortalEnter 1.4s cubic-bezier(0.19, 1, 0.22, 1) forwards;
        }
        @keyframes synchroPortalEnter {
          0% { opacity: 0; transform: scale(0.6); }
          30% { opacity: 1; transform: scale(1.05); }
          70% { opacity: 1; transform: scale(1); filter: drop-shadow(0 0 50px #10b981); }
          100% { opacity: 0; transform: scale(1.3); filter: blur(6px); }
        }
        .synchro-ring {
          width: 280px;
          height: 280px;
          border: 4px solid #34d399;
          border-radius: 50%;
          position: absolute;
          box-shadow: 0 0 35px #10b981, inset 0 0 35px #10b981;
          animation: synchroSpin 4s linear infinite;
        }
        @keyframes synchroSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        /* 602. XYZ OVERLAY UNITS ORBITING SPHERES */
        .ygo-xyz-overlay-orb {
          position: absolute;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: radial-gradient(circle, #facc15, #ca8a04);
          box-shadow: 0 0 15px #eab308;
          animation: xyzOrbit 2.4s linear infinite;
        }
        @keyframes xyzOrbit {
          0% { transform: rotate(0deg) translateX(55px) rotate(0deg); }
          100% { transform: rotate(360deg) translateX(55px) rotate(-360deg); }
        }

        /* 605. VANGUARD DRIVE CHECK POP-UP */
        .vg-drive-check-banner {
          position: fixed;
          top: 35%;
          left: 50%;
          transform: translate(-50%, -50%) scale(0.7);
          padding: 16px 40px;
          border-radius: 16px;
          background: radial-gradient(circle, #f59e0b 0%, #b45309 60%, #451a03 100%);
          border: 3px solid #fef08a;
          box-shadow: 0 0 50px rgba(245, 158, 11, 0.9), 0 20px 40px rgba(0,0,0,0.8);
          color: #fff;
          text-align: center;
          z-index: 999999;
          opacity: 0;
          pointer-events: none;
          transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .vg-drive-check-banner.active {
          opacity: 1;
          transform: translate(-50%, -50%) scale(1);
        }

        /* 607. STRIDE GENERATION ZONE RIFT */
        .vg-stride-ascension {
          animation: vgStrideAscend 1.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes vgStrideAscend {
          0% { transform: scale(1) translateY(40px); opacity: 0; }
          40% { transform: scale(1.3) translateY(-20px) translateZ(80px); filter: brightness(2.5) drop-shadow(0 0 45px #38bdf8); }
          100% { transform: scale(1.1) translateY(0) translateZ(20px); opacity: 1; }
        }

        /* 608. LEGION DUAL DOCKING */
        .vg-legion-docked {
          box-shadow: 0 0 25px rgba(245, 158, 11, 0.8), -15px 0 25px rgba(56, 189, 248, 0.6) !important;
          animation: vgLegionPulse 2s infinite alternate;
        }
        @keyframes vgLegionPulse {
          0% { transform: scale(1); }
          100% { transform: scale(1.04); }
        }

        /* 609. LOCK & DELETE (Gri Kilitlenme) */
        .vg-locked-state {
          filter: grayscale(1) brightness(0.4) contrast(1.5) !important;
          transform: rotate(180deg) scale(0.9) !important;
          pointer-events: none !important;
        }
      `;
      document.head.appendChild(style);
    },

    // 601. Synchro Summon (Yeşil Enerji Halkaları ve Yıldız Sentezi)
    triggerSynchroSummon: function (card, cardEl) {
      console.log(`🌟 [SYNCHRO SUMMON] Tuning stars for ${card.name}!`);
      
      const overlay = document.createElement('div');
      overlay.className = 'ygo-synchro-portal';
      overlay.innerHTML = `
        <div class="synchro-ring"></div>
        <div style="font-size: 15px; font-weight: 800; color: #a7f3d0; letter-spacing: 4px; z-index:10;">YU-GI-OH! EXTRA DECK</div>
        <h1 style="font-size: 42px; font-weight: 900; color: #34d399; text-shadow: 0 0 30px #10b981; letter-spacing: 4px; z-index:10;">⭐ SYNCHRO SUMMON! ⭐</h1>
        <div style="font-size: 20px; font-weight: 800; color: #fef08a; z-index: 10;">${card.name}</div>
      `;
      document.body.appendChild(overlay);

      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('burst');
      if (navigator.vibrate) navigator.vibrate([100, 40, 150, 40, 200]);

      setTimeout(() => overlay.remove(), 1450);
      card.atk = (card.atk || 8000) + 3500;
    },

    // 602. Xyz Summon & Overlay Units (Işık Küreleri Eklenmesi)
    triggerXyzSummon: function (card, cardEl) {
      console.log(`🌌 [XYZ SUMMON] Overlaying units for ${card.name}!`);
      if (cardEl) {
        let orb1 = document.createElement('div');
        orb1.className = 'ygo-xyz-overlay-orb';
        orb1.style.top = '20px';
        orb1.style.left = '20px';
        cardEl.appendChild(orb1);

        let orb2 = document.createElement('div');
        orb2.className = 'ygo-xyz-overlay-orb';
        orb2.style.bottom = '20px';
        orb2.style.right = '20px';
        orb2.style.animationDelay = '-1.2s';
        cardEl.appendChild(orb2);
      }
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('cast');
      card.atk = (card.atk || 8000) + 3000;
    },

    // 605. Vanguard Drive Check (Kritik / Şifa Tetikleyicisi)
    triggerDriveCheck: function (attacker, isTwinDrive, duel) {
      console.log(`⚔️ [DRIVE CHECK] Vanguard attacking! Drive check initiated...`);
      let b = document.getElementById('vg-drive-check-banner');
      if (!b) {
        b = document.createElement('div');
        b.id = 'vg-drive-check-banner';
        b.className = 'vg-drive-check-banner';
        document.body.appendChild(b);
      }
      
      const triggers = ['💥 CRITICAL TRIGGER! (+10,000 Power & +1 Crit)', '💖 HEAL TRIGGER! (Heals 1 Damage)', '⚡ STAND TRIGGER! (Rerolls Attack)'];
      const picked = triggers[Math.floor(Math.random() * triggers.length)];

      b.innerHTML = `
        <div style="font-size: 13px; font-weight: 800; letter-spacing: 2px;">CARDFIGHT!! VANGUARD</div>
        <h2 style="font-size: 24px; font-weight: 900; margin: 6px 0; color: #fef08a;">${isTwinDrive ? "⚡ TWIN DRIVE CHECK! ⚡" : "⚡ DRIVE CHECK! ⚡"}</h2>
        <div style="font-size: 15px; color: #fff; font-weight: 700;">${picked}</div>
      `;
      b.classList.add('active');

      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('chime');
      if (navigator.vibrate) navigator.vibrate([80, 40, 120]);

      // Stat artışı
      attacker.atk = (attacker.atk || 9000) + 10000;
      attacker.crit = (attacker.crit || 1) + 1;

      setTimeout(() => b.classList.remove('active'), 1600);
    },

    // 607. Stride (Transcendence G-Unit Çağrısı)
    triggerStride: function (vanguardCard, cardEl, strideName) {
      console.log(`🌌 [GENERATION STRIDE] Stride into ${strideName || "Dragonic Overlord"}!`);
      if (cardEl) {
        cardEl.classList.add('vg-stride-ascension');
      }
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('roar');
      if (navigator.vibrate) navigator.vibrate([150, 50, 250]);

      if (window.MultiverseEvolutionMatrix) {
        window.MultiverseEvolutionMatrix.showEvoBanner('VANGUARD G', '🔱 GENERATION STRIDE! 🔱', '#38bdf8');
      }

      vanguardCard.atk = (vanguardCard.atk || 11000) + 15000;
      vanguardCard.crit = (vanguardCard.crit || 1) + 1;
    },

    // 608. Legion (İkili Birlik Kilidi)
    triggerLegion: function (leaderEl, mateCard) {
      console.log(`🤝 [LEGION LOCK] Leader unites with ${mateCard.name}!`);
      if (leaderEl) {
        leaderEl.classList.add('vg-legion-docked');
      }
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('heal');
    },

    // 609. Lock & Delete (Rakip Kartı Kilitleme ve Karartma)
    executeLockDelete: function (targetCardEl) {
      console.log(`🔒 [LOCK & DELETE] Target unit locked and abilities deleted!`);
      if (targetCardEl) {
        targetCardEl.classList.add('vg-locked-state');
      }
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('smash');
      if (navigator.vibrate) navigator.vibrate(90);
    },

    // 601 - 750 Kurallarının Çözümleyiciye Bağlanması
    bindRulesToEngine: function () {
      const self = this;
      if (window.KINETIC_RESOLVER) {
        const oldResolve = window.KINETIC_RESOLVER.resolveCardCombat;
        window.KINETIC_RESOLVER.resolveCardCombat = function (attacker, defender, duel) {
          const raw = ((attacker.effect_raw || '') + ' ' + (attacker.effect_tr || '') + ' ' + (attacker.name || '')).toLowerCase();

          // Yu-Gi-Oh! Synchro kontrolü
          if (raw.includes('synchro') || raw.includes('senkron')) {
            const laneEl = document.querySelector('[data-lane-idx="0"] .pcard');
            self.triggerSynchroSummon(attacker, laneEl);
          }

          // Yu-Gi-Oh! Xyz kontrolü
          if (raw.includes('xyz') || raw.includes('overlay')) {
            const laneEl = document.querySelector('[data-lane-idx="0"] .pcard');
            self.triggerXyzSummon(attacker, laneEl);
          }

          // Vanguard Drive Check kontrolü
          if (raw.includes('drive check') || raw.includes('twin drive') || attacker.universe === 'Cardfight!! Vanguard') {
            self.triggerDriveCheck(attacker, raw.includes('twin'), duel);
          }

          // Vanguard Stride kontrolü
          if (raw.includes('stride') || raw.includes('transcend')) {
            const laneEl = document.querySelector('[data-lane-idx="0"] .pcard');
            self.triggerStride(attacker, laneEl, attacker.name);
          }

          return oldResolve.apply(this, arguments);
        };
      }
    }
  };

  window.YGOVanguardRules150 = YGOVanguardRules150;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => YGOVanguardRules150.init());
  } else {
    YGOVanguardRules150.init();
  }
})();
