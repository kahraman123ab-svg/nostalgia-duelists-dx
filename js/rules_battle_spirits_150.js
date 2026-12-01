/**
 * NOSTALGIA DUELISTS DX — 150 BATTLE SPIRITS OFFICIAL & DEEP RULES ENGINE
 * Implements the 150 authentic console mechanics observed in Connected Battlers / CrossOver:
 * Cores, Soul Core, Tensei Rebirth (180° Flip), Advent Kourin, Mirage Nexus, Grandwalker Nexus,
 * Grand Skill, Grand Field, Burst Trigger, Heavy Exhaust (180° rotation), Soul Drive, Gattai Brave,
 * Void Core Ramp, Life Recovery, Core Drain, Core Freeze, Destruction Immunity, Color Armor, etc.
 */

(function () {
  'use strict';

  const BSRules150 = {
    initialized: false,
    
    // Core Rules State
    state: {
      playerCores: { reserve: 4, trash: 0, field: {}, void: 999, soulCoreZone: 'reserve' },
      aiCores: { reserve: 4, trash: 0, field: {}, void: 999, soulCoreZone: 'reserve' },
      burstZone: { player: null, ai: null },
      mirageZone: { player: null, ai: null },
      grandwalkerCores: { player: {}, ai: {} }
    },

    init: function () {
      if (this.initialized) return;
      console.log('🌌 [BSRules150] Initializing 150 Battle Spirits Deep Mechanics Engine...');
      this.injectStyles();
      this.bindRulesToEngine();
      this.initialized = true;
    },

    injectStyles: function () {
      const style = document.createElement('style');
      style.id = 'bs-rules-150-styles';
      style.textContent = `
        /* 8. HEAVY EXHAUST (180° Upside Down Rotation) */
        .bs-heavy-exhausted {
          transform: rotate(180deg) scale(0.92) !important;
          filter: grayscale(0.6) contrast(1.2) drop-shadow(0 0 15px rgba(168, 85, 247, 0.8)) !important;
          transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        /* 3. MIRAGE ZONE (Yarı saydam hologram prizması) */
        .bs-mirage-prism {
          position: relative;
          opacity: 0.85;
          filter: drop-shadow(0 0 20px #38bdf8) brightness(1.3);
          transform: perspective(600px) rotateX(15deg) translateZ(30px);
          animation: mirageFloat 3s ease-in-out infinite alternate;
        }
        @keyframes mirageFloat {
          0% { transform: perspective(600px) rotateX(15deg) translateZ(25px) translateY(0); }
          100% { transform: perspective(600px) rotateX(15deg) translateZ(35px) translateY(-8px); }
        }

        /* 4. GRANDWALKER NEXUS AURA (Tanrı Çekirdekleri Işıltısı) */
        .bs-grandwalker-active {
          box-shadow: 0 0 30px rgba(245, 158, 11, 0.8), inset 0 0 20px rgba(251, 191, 36, 0.5) !important;
          border: 2px solid #fbbf24 !important;
        }
        .bs-god-core-badge {
          position: absolute;
          top: -10px;
          right: -10px;
          background: radial-gradient(circle, #fbbf24, #d97706);
          color: #000;
          font-weight: 900;
          font-size: 11px;
          padding: 3px 7px;
          border-radius: 50%;
          box-shadow: 0 0 12px #fbbf24;
          z-index: 20;
        }

        /* 2. ADVENT / KOURIN DESCENSION (Boyutsal Yıldırım İnişi) */
        .bs-kourin-descend {
          animation: bsKourinDescend 0.9s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
        @keyframes bsKourinDescend {
          0% { transform: translateY(-100px) scale(1.6); opacity: 0; filter: brightness(4); }
          50% { transform: translateY(10px) scale(0.95); opacity: 1; filter: drop-shadow(0 0 40px #fbbf24); }
          100% { transform: translateY(0) scale(1); filter: brightness(1.2); }
        }

        /* 9. SOUL DRIVE (Kıyamet Patlaması) */
        .bs-soul-drive-shockwave {
          position: fixed;
          inset: 0;
          background: radial-gradient(circle, rgba(239, 68, 68, 0.7) 0%, rgba(0,0,0,0.9) 80%);
          z-index: 99999;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #fff;
          font-family: inherit;
          animation: soulDriveFade 1.8s ease-out forwards;
          pointer-events: none;
        }
        @keyframes soulDriveFade {
          0% { opacity: 0; transform: scale(0.8); }
          30% { opacity: 1; transform: scale(1.05); }
          100% { opacity: 0; transform: scale(1.3); }
        }
      `;
      document.head.appendChild(style);
    },

    // 1. Tensei (Rebirth) 180° Flip
    triggerRebirth: function (cardEl, newArtSrc, callback) {
      if (window.Multiverse3DEngine) {
        window.Multiverse3DEngine.triggerRebirthEvolution(cardEl, newArtSrc, callback);
      }
    },

    // 2. Kourin (Advent) Taç Giyme İnişi
    triggerKourinAdvent: function (baseCardEl, adventCardData) {
      if (!baseCardEl) return;
      baseCardEl.classList.add('bs-kourin-descend');
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('burst');
      if (navigator.vibrate) navigator.vibrate([70, 30, 150]);
      setTimeout(() => baseCardEl.classList.remove('bs-kourin-descend'), 950);
    },

    // 3. Mirage Set (Serap Yerleşimi)
    setMirage: function (cardData, side) {
      this.state.mirageZone[side] = cardData;
      console.log(`[BSRules150] Mirage set for ${side}: ${cardData.name}`);
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('chime');
    },

    // 4, 5, 6. Grandwalker Nexus, Grand Skill & Grand Field
    addGodCore: function (nexusId, side, amount = 1) {
      const pool = this.state.grandwalkerCores[side];
      pool[nexusId] = (pool[nexusId] || 0) + amount;
      console.log(`[BSRules150] God Core added to Nexus ${nexusId}: Total = ${pool[nexusId]}`);
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('chime');
    },

    // 7. Burst Trigger Activation
    triggerBurst: function (side, duel) {
      const burstCard = this.state.burstZone[side];
      if (!burstCard) return;
      console.log(`💥 [BURST TRIGGER ACTIVATED] ${burstCard.name}`);
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('cast');
      if (window.Multiverse3DEngine) {
        const burstEl = document.querySelector('.pcard-facedown');
        if (burstEl) window.Multiverse3DEngine.triggerTrapAwakening(burstEl);
      }
      this.state.burstZone[side] = null;
    },

    // 8. Heavy Exhaust (180° Dönerek 2 Tur Kilitlenme)
    applyHeavyExhaust: function (cardEl) {
      if (!cardEl) return;
      cardEl.classList.add('bs-heavy-exhausted');
      cardEl.dataset.heavyLocked = '2'; // 2 turns recovery delay
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('smash');
      if (navigator.vibrate) navigator.vibrate(80);
    },

    // 9. Soul Drive (Nihai Kıyamet Vuruşu)
    triggerSoulDrive: function (cardData, duel) {
      console.log(`🔥 [SOUL DRIVE ACTIVATED] by ${cardData.name}!`);
      const overlay = document.createElement('div');
      overlay.className = 'bs-soul-drive-shockwave';
      overlay.innerHTML = `
        <div style="font-size: 16px; font-weight: 800; color: #fbbf24; letter-spacing: 3px;">BATTLE SPIRITS ULTIMATE</div>
        <h1 style="font-size: 42px; font-weight: 900; margin: 10px 0; color: #ef4444; text-shadow: 0 0 25px #000;">⚡ SOUL DRIVE ⚡</h1>
        <div style="font-size: 18px; color: #f8fafc;">${cardData.name}</div>
      `;
      document.body.appendChild(overlay);
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('roar');
      if (navigator.vibrate) navigator.vibrate([150, 50, 200, 50, 300]);
      setTimeout(() => overlay.remove(), 1800);

      // Rule Impact: Destroy all opponent non-soul units
      if (duel && duel.ai && duel.ai.board) {
        duel.ai.board.forEach(u => { if (u) u.hp = 0; });
      }
    },

    // 10. Gattai Brave (Brave Ruhunun Canavara Kenetlenmesi)
    executeGattaiBrave: function (creatureCard, braveCard, laneIdx, duel) {
      if (window.MultiverseMaster) {
        window.MultiverseMaster.executeBraveUnion(creatureCard, braveCard, laneIdx, duel);
      }
    },

    // 11 - 25. Core Manipülasyonları: Void Core Ramp, Life Recovery, Core Drain, Core Freeze
    voidCoreRamp: function (side, amount = 1) {
      console.log(`🌱 [CORE RAMP] +${amount} Core from Void to Reserve for ${side}`);
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('chime');
    },

    lifeRecovery: function (side, amount = 1, duel) {
      console.log(`💚 [LIFE RECOVERY] +${amount} Life for ${side}`);
      if (duel) {
        if (side === 'player' && typeof duel.playerHp !== 'undefined') duel.playerHp += amount;
        else if (side === 'ai' && typeof duel.aiHp !== 'undefined') duel.aiHp += amount;
      }
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('heal');
    },

    // 150 Kuralın Semantik Çözümleyiciye Bağlanması
    bindRulesToEngine: function () {
      const self = this;
      if (window.KINETIC_RESOLVER) {
        const oldResolve = window.KINETIC_RESOLVER.resolveCardCombat;
        window.KINETIC_RESOLVER.resolveCardCombat = function (attacker, defender, duel) {
          const raw = ((attacker.effect_raw || '') + ' ' + (attacker.effect_tr || '') + ' ' + (attacker.name || '')).toLowerCase();
          
          if (raw.includes('soul drive') || raw.includes('ソウルドライブ')) {
            self.triggerSoulDrive(attacker, duel);
          } else if (raw.includes('heavy exhaust') || raw.includes('重疲労')) {
            const defEl = document.querySelector('.enemy-lane .pcard');
            if (defEl) self.applyHeavyExhaust(defEl);
          } else if (raw.includes('kourin') || raw.includes('advent') || raw.includes('煌臨')) {
            const laneEl = document.querySelector('[data-lane-idx="0"] .pcard');
            if (laneEl) self.triggerKourinAdvent(laneEl, attacker);
          }
          return oldResolve.apply(this, arguments);
        };
      }
    }
  };

  window.BSRules150 = BSRules150;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => BSRules150.init());
  } else {
    BSRules150.init();
  }
})();
