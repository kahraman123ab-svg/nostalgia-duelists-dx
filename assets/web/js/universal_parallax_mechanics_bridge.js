/**
 * AAA MULTIVERSE 3D PARALLAX INJECTION MOTOR
 * Tüm kartları, oyun matını, saldırı hamlelerini ve eldeki kartları
 * canlı jiroskop + parmak dokunuşuyla 3D uzayda eşzamanlı olarak hareket ettirir.
 */

(function() {
  'use strict';

  const ParallaxInfusion = {
    initialized: false,
    tiltX: 0,
    tiltY: 0,
    currentX: 0,
    currentY: 0,

    init: function() {
      if (this.initialized) return;
      console.log('🌌 [ParallaxInfusion] Infusing 3D depth into cards, playmats, and combat...');
      this.bindSensors();
      this.startLoop();
      this.bindCardInteractions();
      this.initialized = true;
    },

    bindSensors: function() {
      const self = this;

      // 1. Parmak / Mouse Takibi (Canlı Parallax Sürükleme)
      document.addEventListener('pointermove', function(e) {
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight / 2;
        const dx = (e.clientX - cx) / cx;
        const dy = (e.clientY - cy) / cy;

        self.tiltX = dy * -16; // Pitch
        self.tiltY = dx * 18;  // Roll
      }, { passive: true });

      // 2. Jiroskopik Cihaz Sensörü (OPPO / ColorOS Gyro)
      if (window.DeviceOrientationEvent) {
        window.addEventListener('deviceorientation', function(e) {
          if (e.gamma !== null && e.beta !== null) {
            const roll = Math.max(-25, Math.min(25, e.gamma));
            const pitch = Math.max(-20, Math.min(20, e.beta - 40));
            self.tiltY = (roll / 25) * 20;
            self.tiltX = (pitch / 20) * -16;
          }
        }, { passive: true });
      }
    },

    bindCardInteractions: function() {
      // Karta dokunulduğunda doğrudan o karta özel lokal 3D dönme
      document.addEventListener('pointermove', function(e) {
        const card = e.target.closest('.card, .crossover-card-item, .bsc-lane-creature');
        if (!card) return;

        const rect = card.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const localX = (e.clientX - cx) / (rect.width / 2);
        const localY = (e.clientY - cy) / (rect.height / 2);

        const rotX = -localY * 18;
        const rotY = localX * 18;

        card.style.transform = `perspective(800px) rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg) translateZ(40px)`;

        // Işık yansımasını (glare) parmağın tersine kaydır
        const glare = card.querySelector('.card-glare') || card;
        glare.style.setProperty('--glare-x', `${(localX * 50 + 50).toFixed(1)}%`);
        glare.style.setProperty('--glare-y', `${(localY * 50 + 50).toFixed(1)}%`);
      }, { passive: true });

      document.addEventListener('pointerleave', function(e) {
        const card = e.target.closest('.card, .crossover-card-item, .bsc-lane-creature');
        if (card) {
          card.style.transform = '';
        }
      }, { passive: true });
    },

    startLoop: function() {
      const self = this;

      function loop() {
        // Yumuşak LERP enterpolasyonu
        self.currentX += (self.tiltX - self.currentX) * 0.08;
        self.currentY += (self.tiltY - self.currentY) * 0.08;

        // Oyun matına derinlik uygula
        const playmat = document.querySelector('.bsc-field-perspective, .duel-field-center, .bsc-board-center');
        if (playmat) {
          playmat.style.transform = `rotateX(${(25 + self.currentX).toFixed(2)}deg) rotateY(${self.currentY.toFixed(2)}deg) scale(0.96)`;
        }

        requestAnimationFrame(loop);
      }
      requestAnimationFrame(loop);
    }
  };

  window.ParallaxInfusion = ParallaxInfusion;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => ParallaxInfusion.init());
  } else {
    ParallaxInfusion.init();
  }
})();
