/**
 * CARDFIGHT!! VANGUARD DEAR DAYS 2 - DYNAMIC 3D CAMERA & PARALLAX MOTOR
 * 
 * Actively tracks gyroscope (device tilt) and finger touch pan:
 * - Dynamically rotates the arena on X and Y axis in real-time (Cardfight 3D tilt)
 * - Elevates attacking cards towards the camera lens (Dramatic Attack Zoom)
 * - Produces Dear Days 2 "DRIVE CHECK!" & "OVERTRIGGER" flash bursts
 */

(function() {
  'use strict';

  const Vanguard3DCamera = {
    initialized: false,
    basePitch: 24, // 24 degrees Dear Days camera angle
    targetRotX: 24,
    targetRotY: 0,
    currentRotX: 24,
    currentRotY: 0,

    init: function() {
      if (this.initialized) return;
      console.log('⚔️ [Vanguard3DCamera] Cardfight!! Vanguard Dear Days 2 3D Engine Booted.');
      this.bindControls();
      this.startCameraRenderLoop();
      this.initialized = true;
    },

    bindControls: function() {
      const self = this;

      // 1. Dokunma / Parmağı sürüklerken arenayı 3D döndürme (Touch Drag Camera Tilt)
      let isDragging = false;
      let startX = 0, startY = 0;

      document.addEventListener('pointerdown', function(e) {
        if (e.target.closest('.card, button, .px-btn, input, select')) return;
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
      }, { passive: true });

      document.addEventListener('pointermove', function(e) {
        // Canlı Parallax imleç/parmak takibi
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight / 2;
        const normX = (e.clientX - cx) / cx;
        const normY = (e.clientY - cy) / cy;

        // Dear Days 2 kamera yaw/pitch açıları (Max +-14 deg)
        self.targetRotY = normX * 14;
        self.targetRotX = self.basePitch + (-normY * 10);
      }, { passive: true });

      document.addEventListener('pointerup', function() {
        isDragging = false;
      }, { passive: true });

      // 2. Jiroskopik Cihaz Eğimi (Telefonu sağa-sola eğince arena döner)
      if (window.DeviceOrientationEvent) {
        window.addEventListener('deviceorientation', function(e) {
          if (e.gamma !== null && e.beta !== null) {
            const tiltLR = Math.max(-25, Math.min(25, e.gamma));
            const tiltFB = Math.max(-20, Math.min(20, e.beta - 45));
            self.targetRotY = (tiltLR / 25) * 16;
            self.targetRotX = self.basePitch + (tiltFB / 20) * 12;
          }
        }, { passive: true });
      }
    },

    startCameraRenderLoop: function() {
      const self = this;

      function renderLoop() {
        // Pürüzsüz LERP yumuşatma (Smooth 60 FPS Camera Float)
        self.currentRotX += (self.targetRotX - self.currentRotX) * 0.08;
        self.currentRotY += (self.targetRotY - self.currentRotY) * 0.08;

        const field = document.querySelector('.bsc-field-perspective, .duel-field-center, .bsc-board-center');
        if (field) {
          field.style.transform = `rotateX(${self.currentRotX.toFixed(2)}deg) rotateY(${self.currentRotY.toFixed(2)}deg) scale(0.96)`;
        }

        requestAnimationFrame(renderLoop);
      }
      requestAnimationFrame(renderLoop);
    },

    // DEAR DAYS 2 "DRIVE CHECK!" VEYA "CRITICAL TRIGGER" ANİMASYONU
    triggerDriveCheck: function(triggerType, cardName) {
      if (document.querySelector('.vanguard-drive-check-flash')) return;
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('summon_legendary');
      if (navigator.vibrate) navigator.vibrate([30, 40, 60]);

      const banner = document.createElement('div');
      banner.className = 'vanguard-drive-check-flash';
      banner.innerHTML = `🔥 DRIVE CHECK: ${triggerType || 'CRITICAL TRIGGER!'} 🔥<br><span style="font-size:16px;color:#fef08a;">${cardName || 'Vanguard Güç Artışı (+10,000)'}</span>`;
      document.body.appendChild(banner);

      setTimeout(() => banner.remove(), 950);
    }
  };

  window.Vanguard3DCamera = Vanguard3DCamera;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => Vanguard3DCamera.init());
  } else {
    Vanguard3DCamera.init();
  }
})();
