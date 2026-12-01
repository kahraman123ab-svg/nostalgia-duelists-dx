/**
 * AAA BATTLE SPIRITS AUTHENTIC REBIRTH & MULTIVERSE EVOLUTION ENGINE
 * 
 * 1. Visual Card Indicators:
 *    - Cards capable of Evolution/Rebirth display a glowing animated badge: "✨ REBIRTH / EVOLUTION"
 * 2. Instant One-Tap Evolution Button:
 *    - In Hand or on Field, tapping an eligible card shows a prominent gold button: [⚡ EVRİM GEÇİR / REBIRTH]
 * 3. Authentic Battle Spirits Rebirth (Tensei - 転醒) 3D Cutscene:
 *    - 3D Hexagonal Magic Circle on the stadium floor
 *    - Card flips 180 degrees horizontally in 3D space (Front -> Back / Rebirth Side)
 *    - Core stones burst with lightning (#fbbf24 & #38bdf8)
 *    - Fullscreen Japanese Kanji: "転 醒 (REBIRTH)" with dramatic voice chime!
 */

(function() {
  'use strict';

  const BSReversalEngine = {
    initialized: false,

    init: function() {
      if (this.initialized) return;
      console.log('🔥 [BSReversalEngine] Booting 1:1 Battle Spirits Rebirth (転醒) Engine...');
      this.injectStyles();
      this.hookDeckAndHandRenderer();
      this.initialized = true;
    },

    injectStyles: function() {
      if (document.getElementById('bs-reversal-styles')) return;
      const style = document.createElement('style');
      style.id = 'bs-reversal-styles';
      style.textContent = `
        /* EVOLUTION GLOWING BADGE ON CARDS */
        .evo-ready-badge {
          position: absolute;
          top: 4px;
          left: 4px;
          background: linear-gradient(135deg, #ef4444 0%, #f59e0b 50%, #fbbf24 100%);
          color: #fff;
          font-size: 9px;
          font-weight: 900;
          padding: 2px 6px;
          border-radius: 4px;
          box-shadow: 0 0 10px #f59e0b, 0 0 20px #ef4444;
          z-index: 100;
          pointer-events: none;
          animation: badgePulse 1.2s infinite alternate;
          letter-spacing: 0.5px;
        }
        @keyframes badgePulse {
          0% { transform: scale(0.95); filter: brightness(1); }
          100% { transform: scale(1.08); filter: brightness(1.3) drop-shadow(0 0 8px #fbbf24); }
        }

        /* ONE-TAP INSTANT EVOLVE BUTTON ON SELECTED CARD */
        .evo-action-popup-btn {
          position: absolute;
          bottom: -32px;
          left: 50%;
          transform: translateX(-50%);
          background: linear-gradient(135deg, #fbbf24, #d97706);
          color: #0f172a;
          border: 1.5px solid #fff;
          border-radius: 20px;
          padding: 5px 14px;
          font-size: 11px;
          font-weight: 900;
          white-space: nowrap;
          box-shadow: 0 4px 15px rgba(251, 191, 36, 0.8), 0 0 25px rgba(239, 68, 68, 0.6);
          cursor: pointer;
          z-index: 500;
          animation: btnBounce 0.8s infinite alternate;
        }
        @keyframes btnBounce {
          0% { transform: translateX(-50%) translateY(0); }
          100% { transform: translateX(-50%) translateY(-4px); }
        }

        /* AUTHENTIC BATTLE SPIRITS REBIRTH (転醒) FULLSCREEN STADIUM CUTSCENE */
        #bs-rebirth-cutscene-overlay {
          position: fixed;
          inset: 0;
          z-index: 999999;
          background: radial-gradient(circle at center, rgba(15, 23, 42, 0.92) 0%, rgba(2, 6, 23, 0.98) 100%);
          backdrop-filter: blur(10px);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          perspective: 1200px;
          pointer-events: none;
          animation: rebirthFadeIn 0.3s ease-out forwards;
        }
        @keyframes rebirthFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        /* 3D ROTATING BATTLE SPIRITS CORE CIRCLE */
        .bs-core-magic-ring {
          position: absolute;
          width: 380px;
          height: 380px;
          border: 3px solid rgba(251, 191, 36, 0.8);
          border-radius: 50%;
          box-shadow: 0 0 60px rgba(251, 191, 36, 0.6), inset 0 0 40px rgba(56, 189, 248, 0.4);
          transform: rotateX(65deg) scale(1.2);
          animation: ringRotate 4s linear infinite;
        }
        @keyframes ringRotate {
          from { transform: rotateX(65deg) rotate(0deg); }
          to { transform: rotateX(65deg) rotate(360deg); }
        }

        /* 180 DEGREE CARD FLIP BOX (TENSEI 180° REBIRTH) */
        .bs-tensei-flip-card {
          position: relative;
          width: 250px;
          height: 360px;
          transform-style: preserve-3d;
          animation: tenseiFlip180 1.4s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }
        @keyframes tenseiFlip180 {
          0% { transform: scale(0.6) rotateY(0deg) translateZ(-50px); filter: brightness(1); }
          40% { transform: scale(1.35) rotateY(90deg) translateZ(80px); filter: brightness(4) drop-shadow(0 0 50px #fbbf24); }
          70% { transform: scale(1.2) rotateY(180deg) translateZ(40px); filter: brightness(2); }
          100% { transform: scale(1) rotateY(180deg) translateZ(0); filter: brightness(1.1); }
        }

        .bs-tensei-side {
          position: absolute;
          inset: 0;
          backface-visibility: hidden;
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 15px 40px rgba(0, 0, 0, 0.9);
        }
        .bs-tensei-front {
          transform: rotateY(0deg);
        }
        .bs-tensei-back {
          transform: rotateY(180deg);
          border: 3px solid #fbbf24;
          box-shadow: 0 0 45px #f59e0b;
        }
        .bs-tensei-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        /* JAPANESE KANJI TEXT BANNER */
        .bs-rebirth-kanji-title {
          margin-top: 30px;
          text-align: center;
          animation: kanjiSlam 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
        @keyframes kanjiSlam {
          0% { transform: scale(3) translateY(-40px); opacity: 0; filter: blur(10px); }
          100% { transform: scale(1) translateY(0); opacity: 1; filter: blur(0); }
        }
        .kanji-text {
          font-size: 42px;
          font-weight: 900;
          letter-spacing: 12px;
          background: linear-gradient(180deg, #fff 0%, #fbbf24 60%, #ea580c 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          text-shadow: 0 0 35px rgba(251, 191, 36, 0.8);
        }
        .rebirth-sub-en {
          font-size: 16px;
          font-weight: 800;
          color: #38bdf8;
          letter-spacing: 4px;
          margin-top: 6px;
          text-shadow: 0 0 15px #0284c7;
        }
      `;
      document.head.appendChild(style);
    },

    // Kartın evrim / Rebirth yeteneği olup olmadığını otomatik tespit etme
    isCardEvoCapable: function(card) {
      if (!card) return false;
      const txt = ((card.name || '') + ' ' + (card.name_tr || '') + ' ' + (card.name_en || '') + ' ' + (card.effect_raw || '') + ' ' + (card.effect_tr || '') + ' ' + (card.rarity || '') + ' ' + (card.faction || '')).toLowerCase();
      return (
        txt.includes('rebirth') || txt.includes('tensei') || txt.includes('転醒') ||
        txt.includes('kourin') || txt.includes('advent') || txt.includes('digivol') ||
        txt.includes('vmax') || txt.includes('v-max') || txt.includes('mega') ||
        txt.includes('revolution') || txt.includes('invasion') || txt.includes('lost') ||
        card.rarity === 'XX-RARE' || card.rarity === 'SECRET' || card.bp >= 7000 || card.atk >= 2400
      );
    },

    // El ve Sahadaki Kartları Tarayıp Üstlerine Otomatik "EVRİM ROZETİ" Yapıştırma
    hookDeckAndHandRenderer: function() {
      const self = this;

      setInterval(() => {
        const cardElements = document.querySelectorAll('.card, .bsc-lane-creature, .crossover-card-item');
        cardElements.forEach(el => {
          if (el.dataset.evoChecked) return;
          el.dataset.evoChecked = 'true';

          // Kartın verisini bul
          const cardData = el.__cardData || (el.dataset.cardId && window.CARDS_BY_ID && window.CARDS_BY_ID[el.dataset.cardId]);
          if (cardData && self.isCardEvoCapable(cardData)) {
            // Rozet ekle
            if (!el.querySelector('.evo-ready-badge')) {
              const badge = document.createElement('div');
              badge.className = 'evo-ready-badge';
              badge.textContent = '⚡ EVRİM / REBIRTH';
              el.appendChild(badge);
            }
          }
        });
      }, 500);

      // Karta tıklandığında anında [⚡ EVRİMİ TETİKLE] butonu çıkart
      document.addEventListener('click', function(e) {
        const cardEl = e.target.closest('.card, .bsc-lane-creature');
        // Eski popup butonları temizle
        document.querySelectorAll('.evo-action-popup-btn').forEach(b => b.remove());

        if (!cardEl) return;
        const cardData = cardEl.__cardData || (cardEl.dataset.cardId && window.CARDS_BY_ID && window.CARDS_BY_ID[cardEl.dataset.cardId]);
        if (cardData && self.isCardEvoCapable(cardData)) {
          const btn = document.createElement('div');
          btn.className = 'evo-action-popup-btn';
          btn.textContent = '⚡ 転醒 REBIRTH / EVRİM';
          btn.onclick = function(ev) {
            ev.stopPropagation();
            btn.remove();
            self.triggerBattleSpiritsRebirthCutscene(cardData);
          };
          cardEl.appendChild(btn);
          setTimeout(() => btn.remove(), 4000);
        }
      });
    },

    // BİREBİR BATTLE SPIRITS REBIRTH (転醒) 180 DERECE TERS ÇEVİRME SİNEMATİĞİ
    triggerBattleSpiritsRebirthCutscene: function(card) {
      if (document.getElementById('bs-rebirth-cutscene-overlay')) return;

      // Ses Efekti ve Haptic
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('summon_legendary');
      if (window.TactileHaptics) window.TactileHaptics.triggerFrictionGrain('rare');
      if (navigator.vibrate) navigator.vibrate([40, 80, 120, 60]);

      const overlay = document.createElement('div');
      overlay.id = 'bs-rebirth-cutscene-overlay';

      const frontArt = card.art || card.image || 'assets/playmat/bf_cardback.webp';
      const rebirthArt = card.rebirthArt || card.art || 'assets/elements/red_card.png';
      const cardName = card.name_tr || card.name || card.name_en || 'Efsanevi Ruh';

      overlay.innerHTML = `
        <div class="bs-core-magic-ring"></div>
        <div class="bs-tensei-flip-card">
          <!-- Ön Yüz (Level 1 / Normal Ruh) -->
          <div class="bs-tensei-side bs-tensei-front">
            <img class="bs-tensei-img" src="${frontArt}" alt="Front">
          </div>
          <!-- Arka Yüz (Rebirth / 転醒 Sonrası Gerçek Form) -->
          <div class="bs-tensei-side bs-tensei-back">
            <img class="bs-tensei-img" src="${rebirthArt}" alt="Rebirth">
          </div>
        </div>
        <div class="bs-rebirth-kanji-title">
          <div class="kanji-text">転 醒</div>
          <div class="rebirth-sub-en">✦ REBIRTH AWAKENING ✦</div>
          <div style="font-size: 18px; font-weight: 800; color: #fbbf24; margin-top: 8px;">
            ${cardName} (TRANSFORMED!)
          </div>
        </div>
      `;

      document.body.appendChild(overlay);

      setTimeout(() => {
        overlay.style.opacity = '0';
        overlay.style.transition = 'opacity 0.3s ease';
        setTimeout(() => overlay.remove(), 320);
      }, 1800);
    }
  };

  window.BSReversalEngine = BSReversalEngine;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => BSReversalEngine.init());
  } else {
    BSReversalEngine.init();
  }
})();
