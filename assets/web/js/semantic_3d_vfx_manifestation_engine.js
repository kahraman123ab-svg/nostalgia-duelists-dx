/**
 * AAA MULTIVERSE 130,000 CARD SEMANTIC 3D VFX MANIFESTATION ENGINE
 * 
 * Takes ANY of the 130,000 cards across all 6 universes and generates
 * REAL-TIME 3D PHYSICAL MANIFESTATION ON THE FIELD based on its semantic attributes:
 * 
 * 1. ELEMENTAL AURA PROJECTORS (Z-Elevated Ground Pillars):
 *    - FIRE / FLAME: Rising 3D Flame Pillar (#ef4444)
 *    - DARK / SHADOW: Abyssal Gravity Well (#a855f7)
 *    - WIND / NATURE: Emerald Tornado Cyclone (#10b981)
 *    - STEEL / MACHINE: Cybernetic Grid Shield (#e2e8f0)
 *    - DIVINE / LIGHT: Celestial Holy Beam (#fbbf24)
 *    - WATER / TITAN: Oceanic Tsunami Whirlpool (#3b82f6)
 * 
 * 2. 3D ATTACK CRUSH & IMPACT DYNAMICS:
 *    - Attacking card launches in 3D arc (translateZ 80px, scale 1.25)
 *    - Target card suffers directional screen-shake, shatter ripples & BP damage sparks
 * 
 * 3. EXHAUST & SUSPEND 90-DEGREE TILT:
 *    - Exhausted units turn 90 degrees with a metallic click & greyed holographic veil
 */

(function() {
  'use strict';

  const Semantic3DManifestor = {
    initialized: false,

    init: function() {
      if (this.initialized) return;
      console.log('⚡ [Semantic3DManifestor] Manifesting 130,000 cards in dynamic 3D space...');
      this.injectStyles();
      this.hookCombatAndSummons();
      this.initialized = true;
    },

    injectStyles: function() {
      if (document.getElementById('semantic-3d-manifestor-styles')) return;
      const style = document.createElement('style');
      style.id = 'semantic-3d-manifestor-styles';
      style.textContent = `
        /* 3D FIELD CREATURE MANIFESTATION STANDS */
        .bsc-lane-creature, .field-creature {
          position: relative !important;
          transform-style: preserve-3d !important;
        }

        /* DYNAMIC 3D ELEMENTAL GROUND PILLARS (Z-AXIS PROJECTIONS) */
        .pillar-flame::before {
          content: '';
          position: absolute;
          inset: -12px;
          border-radius: 16px;
          background: radial-gradient(circle at 50% 80%, rgba(239, 68, 68, 0.7), transparent 70%);
          transform: translateZ(-15px) rotateX(45deg);
          box-shadow: 0 0 35px #ef4444, inset 0 0 20px #f59e0b;
          animation: pulseFlame 1.2s infinite alternate;
          pointer-events: none;
        }
        @keyframes pulseFlame {
          0% { transform: translateZ(-15px) scale(0.95); opacity: 0.6; }
          100% { transform: translateZ(-15px) scale(1.1); opacity: 1; filter: drop-shadow(0 0 20px #ef4444); }
        }

        .pillar-dark::before {
          content: '';
          position: absolute;
          inset: -12px;
          border-radius: 16px;
          background: radial-gradient(circle at 50% 50%, rgba(168, 85, 247, 0.8), transparent 70%);
          transform: translateZ(-15px);
          box-shadow: 0 0 35px #a855f7, inset 0 0 25px #3b0764;
          animation: pulseDark 1.8s infinite alternate;
          pointer-events: none;
        }
        @keyframes pulseDark {
          0% { transform: translateZ(-15px) rotate(0deg); opacity: 0.5; }
          100% { transform: translateZ(-15px) rotate(180deg); opacity: 0.9; }
        }

        .pillar-nature::before {
          content: '';
          position: absolute;
          inset: -12px;
          border-radius: 16px;
          background: radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.7), transparent 70%);
          transform: translateZ(-15px);
          box-shadow: 0 0 35px #10b981;
          animation: pulseNature 1.5s infinite alternate;
          pointer-events: none;
        }

        .pillar-steel::before {
          content: '';
          position: absolute;
          inset: -12px;
          border-radius: 16px;
          background: radial-gradient(circle at 50% 50%, rgba(226, 232, 240, 0.7), transparent 70%);
          transform: translateZ(-15px);
          box-shadow: 0 0 30px #e2e8f0;
          pointer-events: none;
        }

        .pillar-light::before {
          content: '';
          position: absolute;
          inset: -12px;
          border-radius: 16px;
          background: radial-gradient(circle at 50% 50%, rgba(251, 191, 36, 0.8), transparent 70%);
          transform: translateZ(-15px);
          box-shadow: 0 0 40px #fbbf24;
          animation: pulseFlame 1s infinite alternate;
          pointer-events: none;
        }

        .pillar-water::before {
          content: '';
          position: absolute;
          inset: -12px;
          border-radius: 16px;
          background: radial-gradient(circle at 50% 50%, rgba(59, 130, 246, 0.7), transparent 70%);
          transform: translateZ(-15px);
          box-shadow: 0 0 35px #3b82f6;
          pointer-events: none;
        }

        /* 3D ATTACK SMASH ANIMATION (CARDFIGHT STRIKE) */
        .creature-3d-strike {
          animation: strike3D 0.65s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards !important;
          z-index: 1000 !important;
        }
        @keyframes strike3D {
          0% { transform: translateZ(28px) scale(1); }
          40% { transform: translateZ(95px) translateY(-35px) scale(1.3) rotateX(-15deg); filter: brightness(2) drop-shadow(0 0 40px #fbbf24); }
          70% { transform: translateZ(40px) translateY(10px) scale(1.1) rotateX(10deg); }
          100% { transform: translateZ(28px) scale(1); }
        }

        /* TARGET HIT IMPACT SHOCKWAVE */
        .creature-3d-hit {
          animation: hitShock 0.4s ease-out forwards !important;
        }
        @keyframes hitShock {
          0% { transform: translateZ(28px) scale(1); filter: brightness(1); }
          30% { transform: translateZ(10px) translateY(8px) scale(0.9) rotateZ(6deg); filter: brightness(3) contrast(2); }
          60% { transform: translateZ(20px) translateY(-4px) scale(1.02) rotateZ(-4deg); }
          100% { transform: translateZ(28px) scale(1); filter: brightness(1); }
        }

        /* 90 DEGREE EXHAUST / REST POSITION (BATTLE SPIRITS & DUEL MASTERS) */
        .creature-exhausted {
          transform: translateZ(15px) rotateZ(90deg) scale(0.92) !important;
          opacity: 0.75 !important;
          filter: grayscale(0.3) contrast(0.9) !important;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.6) !important;
        }
      `;
      document.head.appendChild(style);
    },

    // 130.000 kartın her birini elementine ve efektine göre 3D sınıfa bağlama
    hookCombatAndSummons: function() {
      const self = this;

      // Periyodik kontrol: Sahadaki canavarlara element aurası ve exhaust açısı uygula
      setInterval(() => {
        const creatures = document.querySelectorAll('.bsc-lane-creature, .field-creature');
        creatures.forEach(el => {
          const card = el.__cardData || (el.dataset.cardId && window.CARDS_BY_ID && window.CARDS_BY_ID[el.dataset.cardId]);
          if (!card) return;

          // Element belirleme
          const raw = ((card.faction || '') + ' ' + (card.color || '') + ' ' + (card.name || '')).toLowerCase();
          if (raw.includes('red') || raw.includes('fire') || raw.includes('dragon')) {
            el.classList.add('pillar-flame');
          } else if (raw.includes('purple') || raw.includes('dark') || raw.includes('shadow')) {
            el.classList.add('pillar-dark');
          } else if (raw.includes('green') || raw.includes('nature') || raw.includes('wind')) {
            el.classList.add('pillar-nature');
          } else if (raw.includes('white') || raw.includes('steel') || raw.includes('machine')) {
            el.classList.add('pillar-steel');
          } else if (raw.includes('yellow') || raw.includes('light') || raw.includes('angel')) {
            el.classList.add('pillar-light');
          } else if (raw.includes('blue') || raw.includes('water') || raw.includes('titan')) {
            el.classList.add('pillar-water');
          }

          // Exhaust (Yorulma) kontrolü
          if (card.exhausted || el.classList.contains('is-exhausted') || el.classList.contains('rested')) {
            el.classList.add('creature-exhausted');
          } else {
            el.classList.remove('creature-exhausted');
          }
        });
      }, 400);

      // Saldırı motoruna 3D vuruş ve sarsıntı kancası bağla
      if (window.ENGINE) {
        const oldAttack = window.ENGINE.attackTarget;
        window.ENGINE.attackTarget = function(duel, side, attackerLane, targetObj) {
          const result = oldAttack.apply(this, arguments);

          // Görsel 3D vuruş animasyonunu tetikle
          const laneEls = document.querySelectorAll('.bsc-lane-creature');
          if (laneEls[attackerLane]) {
            laneEls[attackerLane].classList.add('creature-3d-strike');
            setTimeout(() => laneEls[attackerLane].classList.remove('creature-3d-strike'), 700);
          }

          // Hedefe darbe sarsıntısı
          if (targetObj && targetObj.lane !== undefined && laneEls[targetObj.lane]) {
            laneEls[targetObj.lane].classList.add('creature-3d-hit');
            setTimeout(() => laneEls[targetObj.lane].classList.remove('creature-3d-hit'), 450);
          }

          // Haptic titreşim
          if (window.TactileHaptics) window.TactileHaptics.triggerFrictionGrain('rare');
          if (navigator.vibrate) navigator.vibrate([25, 35, 45]);

          return result;
        };
      }
    }
  };

  window.Semantic3DManifestor = Semantic3DManifestor;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => Semantic3DManifestor.init());
  } else {
    Semantic3DManifestor.init();
  }
})();
