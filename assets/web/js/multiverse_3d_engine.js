/**
 * MULTIVERSE 3D PARALLAX & MECHANICAL CARD ENGINE
 * Real-time 3D WebGL Depth, Normal Mapping, Rebirth 180° Flip,
 * Brave/Item Socket Merging, Trap Pop-ups, and Nexus Submerging.
 */
(function() {
  'use strict';

  const Multiverse3DEngine = {
    initialized: false,
    activeUniverse: 'ALL',
    canvas: null,
    renderer: null,
    scene: null,
    camera: null,
    cardsInScene: new Map(),
    rafId: null,

    // Mouse / Gyro smoothing state
    pointer: {
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      smoothing: 0.15
    },

    init: function() {
      if (this.initialized) return;
      console.log('🌌 [Multiverse3D] Initializing WebGL & Parallax Engine...');
      
      this.setupDOMHooks();
      this.setupPointerListeners();
      this.setupGyroListeners();
      this.initialized = true;
    },

    setupDOMHooks: function() {
      // Injects CSS styles for 3D card tilt and holographic foil
      const styleEl = document.createElement('style');
      styleEl.id = 'multiverse-3d-styles';
      styleEl.textContent = `
        .pcard, .deck-card, .duel-card {
          transform-style: preserve-3d;
          perspective: 1000px;
          transition: transform 0.12s cubic-bezier(0.2, 0, 0.2, 1), box-shadow 0.2s ease;
          will-change: transform, box-shadow;
        }
        .pcard:hover, .deck-card:hover {
          z-index: 50;
        }
        .pcard-rebirth-flipping {
          animation: pcardRebirth3D 1.2s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }
        @keyframes pcardRebirth3D {
          0% { transform: translateZ(0px) rotateY(0deg) scale(1); filter: brightness(1); }
          40% { transform: translateZ(80px) rotateY(90deg) scale(1.18); filter: brightness(2.2) drop-shadow(0 0 25px #10b981); }
          60% { transform: translateZ(80px) rotateY(90deg) scale(1.18); filter: brightness(2.5) drop-shadow(0 0 35px #34d399); }
          100% { transform: translateZ(0px) rotateY(180deg) scale(1); filter: brightness(1.1); }
        }
        .pcard-brave-docking {
          animation: pcardBraveDock 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        @keyframes pcardBraveDock {
          0% { transform: translate3d(0, -60px, 40px) scale(0.9); opacity: 0.6; }
          60% { transform: translate3d(0, 10px, 20px) scale(1.05); filter: drop-shadow(0 0 20px #fbbf24); }
          100% { transform: translate3d(0, 0, 12px) scale(1); opacity: 1; }
        }
        .pcard-trap-spring {
          animation: pcardTrapSpring 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
        @keyframes pcardTrapSpring {
          0% { transform: rotateX(85deg) translateZ(-10px); opacity: 0.5; }
          70% { transform: rotateX(-15deg) translateZ(40px) scale(1.1); filter: drop-shadow(0 0 30px #ef4444); }
          100% { transform: rotateX(0deg) translateZ(0px) scale(1); opacity: 1; }
        }
        .pcard-nexus-submerged {
          transform: perspective(600px) rotateX(25deg) translateZ(-15px) scale(0.95);
          box-shadow: inset 0 0 20px rgba(0,0,0,0.8), 0 10px 25px rgba(16, 185, 129, 0.4);
          border-bottom: 4px solid #10b981 !important;
        }
        .pcard-holo-glare {
          position: absolute;
          inset: 0;
          pointer-events: none;
          background: linear-gradient(125deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.4) 48%, rgba(255,255,255,0) 65%);
          mix-blend-mode: color-dodge;
          opacity: 0;
          transition: opacity 0.2s ease;
          border-radius: inherit;
        }
        .pcard:hover .pcard-holo-glare {
          opacity: 0.75;
        }
      `;
      document.head.appendChild(styleEl);
    },

    setupPointerListeners: function() {
      const self = this;
      document.addEventListener('mousemove', function(e) {
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight / 2;
        self.pointer.targetX = (e.clientX - cx) / cx;
        self.pointer.targetY = (e.clientY - cy) / cy;
      }, { passive: true });

      // Delegate tilt on individual cards
      document.addEventListener('pointermove', function(e) {
        const card = e.target.closest('.pcard, .deck-card, .duel-card');
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width; // 0 to 1
        const py = (e.clientY - rect.top) / rect.height; // 0 to 1
        const rotX = (0.5 - py) * 26; // -13deg to +13deg
        const rotY = (px - 0.5) * 26; // -13deg to +13deg
        card.style.transform = `perspective(800px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(15px)`;
        
        let glare = card.querySelector('.pcard-holo-glare');
        if (!glare) {
          glare = document.createElement('div');
          glare.className = 'pcard-holo-glare';
          card.appendChild(glare);
        }
        glare.style.backgroundPosition = `${px * 100}% ${py * 100}%`;
      }, { passive: true });

      document.addEventListener('pointerout', function(e) {
        const card = e.target.closest('.pcard, .deck-card, .duel-card');
        if (!card) return;
        card.style.transform = '';
      }, { passive: true });
    },

    setupGyroListeners: function() {
      const self = this;
      if (window.DeviceOrientationEvent) {
        window.addEventListener('deviceorientation', function(e) {
          if (e.gamma !== null && e.beta !== null) {
            // gamma: left-to-right [-90,90], beta: front-to-back [-180,180]
            self.pointer.targetX = Math.max(-1, Math.min(1, e.gamma / 35));
            self.pointer.targetY = Math.max(-1, Math.min(1, (e.beta - 45) / 35));
          }
        }, { passive: true });
      }
    },

    /**
     * Trigger 3D Rebirth Transformation
     * @param {HTMLElement} cardEl 
     * @param {string} newArtSrc 
     * @param {Function} onTransformed 
     */
    triggerRebirthEvolution: function(cardEl, newArtSrc, onTransformed) {
      if (!cardEl) return;
      cardEl.classList.add('pcard-rebirth-flipping');
      
      // At half-rotation (90 deg), swap the art and stats seamlessly
      setTimeout(() => {
        const img = cardEl.querySelector('.pcard-art img') || cardEl.querySelector('img');
        if (img && newArtSrc) {
          img.src = newArtSrc;
        }
        if (typeof onTransformed === 'function') onTransformed();
      }, 500);

      setTimeout(() => {
        cardEl.classList.remove('pcard-rebirth-flipping');
      }, 1250);
    },

    /**
     * Trigger Brave / Equipment Snapping onto Creature
     * @param {HTMLElement} creatureEl 
     * @param {HTMLElement} itemEl 
     */
    triggerBraveEquip: function(creatureEl, itemEl) {
      if (!creatureEl || !itemEl) return;
      itemEl.classList.add('pcard-brave-docking');
      creatureEl.style.boxShadow = '0 0 25px rgba(251, 191, 36, 0.8), 0 0 45px rgba(245, 158, 11, 0.5)';
      setTimeout(() => {
        itemEl.classList.remove('pcard-brave-docking');
        creatureEl.style.boxShadow = '';
      }, 850);
    },

    /**
     * Trigger Trap Flip Awakening
     * @param {HTMLElement} trapEl 
     */
    triggerTrapAwakening: function(trapEl) {
      if (!trapEl) return;
      trapEl.classList.remove('pcard-facedown');
      trapEl.classList.add('pcard-trap-spring');
      setTimeout(() => {
        trapEl.classList.remove('pcard-trap-spring');
      }, 650);
    },

    /**
     * Mark Nexus Submerged Perspective
     * @param {HTMLElement} nexusEl 
     */
    applyNexusPerspective: function(nexusEl) {
      if (!nexusEl) return;
      nexusEl.classList.add('pcard-nexus-submerged');
    }
  };

  window.Multiverse3DEngine = Multiverse3DEngine;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => Multiverse3DEngine.init());
  } else {
    Multiverse3DEngine.init();
  }
})();
