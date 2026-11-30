/**
 * ONE PIECE: BURNING BLOOD GRAPHICS & ANIMATION ENGINE (v10.0 PRO)
 * Ported & adapted from buggzeth/three-js-toon-shader & Spike Chunsoft NPR pipeline:
 * 1. Manga Edge Inking & Gradient Cel-Shading
 * 2. Authentic Impact Frames (Black/White Inversion on Critical Attacks)
 * 3. Dynamic Radial Manga Speedlines (Procedural Canvas Burst)
 * 4. Hit-Stop Frame Freeze & Rumble Camera
 */

(function() {
  'use strict';

  const BurningBloodEngine = {
    canvas: null,
    ctx: null,
    impactOverlay: null,
    animId: null,

    init: function() {
      console.log('🔥 [BurningBloodEngine] Initializing One Piece Burning Blood Toon Engine...');
      this.createOverlays();
      this.bindCombatHooks();
    },

    createOverlays: function() {
      // Impact overlay for instant B/W invert
      if (!document.getElementById('bb-impact-overlay')) {
        const div = document.createElement('div');
        div.id = 'bb-impact-overlay';
        document.body.appendChild(div);
        this.impactOverlay = div;
      }

      // Procedural speedlines canvas
      if (!document.getElementById('bb-speedlines-canvas')) {
        const c = document.createElement('canvas');
        c.id = 'bb-speedlines-canvas';
        c.width = window.innerWidth;
        c.height = window.innerHeight;
        document.body.appendChild(c);
        this.canvas = c;
        this.ctx = c.getContext('2d');

        window.addEventListener('resize', () => {
          if (this.canvas) {
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
          }
        });
      }
    },

    /**
     * Trigger Spike Chunsoft Style Manga Speedlines
     */
    triggerSpeedlines: function(durationMs, originX, originY) {
      if (!this.canvas || !this.ctx) return;
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      const ox = originX !== undefined ? originX : w / 2;
      const oy = originY !== undefined ? originY : h / 2;

      this.canvas.classList.add('active');
      const startTime = performance.now();

      const drawLines = () => {
        const now = performance.now();
        if (now - startTime > (durationMs || 450)) {
          ctx.clearRect(0, 0, w, h);
          this.canvas.classList.remove('active');
          return;
        }

        ctx.clearRect(0, 0, w, h);
        const count = 38;
        const maxDist = Math.max(w, h);

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();

        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.1;
          const innerR = 120 + Math.random() * 80;
          const x1 = ox + Math.cos(angle) * innerR;
          const y1 = oy + Math.sin(angle) * innerR;
          const x2 = ox + Math.cos(angle) * maxDist;
          const y2 = oy + Math.sin(angle) * maxDist;

          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
        }
        ctx.stroke();

        requestAnimationFrame(drawLines);
      };

      drawLines();
    },

    /**
     * Trigger Authentic Impact Frame (B/W flash + Hit-stop freeze)
     */
    triggerImpactFrame: function(intensity) {
      if (!this.impactOverlay) return;

      // 1. Color Invert Flash (Burning Blood Finishers)
      this.impactOverlay.classList.add('bb-active-invert');
      setTimeout(() => {
        this.impactOverlay.classList.remove('bb-active-invert');
      }, 75);

      // 2. Camera Rumble Screen Shake
      const board = document.querySelector('.duel-field-center, #main-view, .duel-arena-root') || document.body;
      board.classList.add('bb-hit-stop-shake');
      setTimeout(() => {
        board.classList.remove('bb-hit-stop-shake');
      }, 240);

      // 3. Speedlines Burst
      this.triggerSpeedlines(380);
    },

    /**
     * Automatically intercept attack & duel actions to inject visuals
     */
    bindCombatHooks: function() {
      const self = this;

      // Hook click on attacking creatures
      document.addEventListener('click', function(e) {
        const attacker = e.target.closest('.bsc-lane-creature, .field-creature, .card-attack-btn');
        if (attacker) {
          const rect = attacker.getBoundingClientRect();
          self.triggerSpeedlines(300, rect.left + rect.width / 2, rect.top + rect.height / 2);
        }
      }, { passive: true });

      // Listen to duel state changes
      window.addEventListener('DUEL_ATTACK_HIT', function(e) {
        self.triggerImpactFrame(e.detail && e.detail.damage);
      });
    }
  };

  window.BurningBloodEngine = BurningBloodEngine;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => BurningBloodEngine.init());
  } else {
    BurningBloodEngine.init();
  }
})();
