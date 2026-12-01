/**
 * AAA MULTIVERSE TACTILE HAPTIC TEXTURE ENGINE (Dokusal Titreşim & Sürtünme Hissi)
 * 
 * Simulates micro-texture friction and physical card feel:
 * 1. Micro-Friction (Karta parmak sürtünce zımpara / holografik kabartma hissi)
 * 2. Edge Resistance (Kartın kenarına gelince kütük takılma hissi)
 * 3. Element Texture Variations (Ateş pürüzü, Su akışkanlığı, Kristal tıkırtısı)
 * 4. Rare Holographic Shimmer Haptic (Parladıkça tıkırdayan altın doku)
 */

(function() {
  'use strict';

  const TactileHaptics = {
    enabled: true,
    lastX: 0,
    lastY: 0,
    accumulatedDistance: 0,
    tickThreshold: 18, // Her 18 pikselde bir mikro sürtünme pürüzü (Texture Grain)
    lastTickTime: 0,

    init: function() {
      if (!('vibrate' in navigator)) {
        console.warn('⚠️ [TactileHaptics] Navigator vibration API not supported on this platform.');
        return;
      }
      console.log('🎮 [TactileHaptics] Micro-texture & friction haptic engine activated.');
      this.bindCardTactileListeners();
    },

    // 1. MİKRO SÜRTÜNME & DOKU HİSSİ (Parmağı kartta gezdirirken pürüzlü kabartma tıkırtısı)
    triggerFrictionGrain: function(intensity) {
      if (!this.enabled || !navigator.vibrate) return;
      const now = performance.now();
      if (now - this.lastTickTime < 16) return; // 60hz limitini koru
      this.lastTickTime = now;

      // 4-8 ms'lik ultra ince mikro tıkırtı (dokusal pürüz hissi)
      const duration = intensity === 'rare' ? 12 : 7;
      navigator.vibrate(duration);
    },

    // 2. KART KENARI VE ÇERÇEVE DİRENCİ (Edge Resistance)
    triggerEdgeThud: function() {
      if (!this.enabled || !navigator.vibrate) return;
      // İki kademeli mini şok (Kartın kenarından çıkınca takılma hissi)
      navigator.vibrate([15, 30, 20]);
    },

    // 3. ELEMENTE ÖZEL DOKU TİTREŞİMLERİ
    triggerElementHaptic: function(elemType) {
      if (!this.enabled || !navigator.vibrate) return;
      switch(elemType) {
        case 'red': // Ateş: Çatırdayan sert tıkırtı
          navigator.vibrate([12, 10, 8, 10, 14]);
          break;
        case 'purple': // Zehir / Büyü: Nabız gibi derin dalgalanma
          navigator.vibrate([25, 40, 15]);
          break;
        case 'green': // Doğa / Yaprak: Süratli fısıltı tıkırtısı
          navigator.vibrate([6, 12, 6, 12, 6]);
          break;
        case 'white': // Çelik / Mekanik: Ağır metalik çekiç vuruşu
          navigator.vibrate([35, 20, 10]);
          break;
        case 'yellow': // Peri / Işık: Şıkırdayan kristal zil tıkırtısı
          navigator.vibrate([8, 15, 8, 15, 8]);
          break;
        case 'blue': // Okyanus / Titan: Ağır derin dalga
          navigator.vibrate([20, 25, 20]);
          break;
        default:
          navigator.vibrate(10);
      }
    },

    bindCardTactileListeners: function() {
      const self = this;

      // Tüm kart elemanlarına dokunulduğunda ve parmak sürüklendiğinde mikro titreşim
      document.addEventListener('pointerdown', function(e) {
        const card = e.target.closest('.card, .crossover-card-item, .big-card-golden-frame, .vitrine-card-pedestal');
        if (card) {
          self.lastX = e.clientX;
          self.lastY = e.clientY;
          self.accumulatedDistance = 0;
          // Karta ilk basıldığında tok temas hissi
          if (navigator.vibrate) navigator.vibrate(14);
        }
      }, { passive: true });

      document.addEventListener('pointermove', function(e) {
        const card = e.target.closest('.card, .crossover-card-item, .big-card-golden-frame, .vitrine-card-pedestal');
        if (!card) return;

        const dx = e.clientX - self.lastX;
        const dy = e.clientY - self.lastY;
        const dist = Math.hypot(dx, dy);

        self.lastX = e.clientX;
        self.lastY = e.clientY;
        self.accumulatedDistance += dist;

        // Belli bir mesafe parmak sürüklendikçe (kabartma folyo pürüzü)
        if (self.accumulatedDistance >= self.tickThreshold) {
          const isHolo = card.classList.contains('holo') || card.classList.contains('big-card-golden-frame');
          self.triggerFrictionGrain(isHolo ? 'rare' : 'normal');
          self.accumulatedDistance = 0;
        }
      }, { passive: true });

      // Karttan elini kaldırınca yumuşak bırakma hissi
      document.addEventListener('pointerup', function(e) {
        const card = e.target.closest('.card, .crossover-card-item, .big-card-golden-frame, .vitrine-card-pedestal');
        if (card && navigator.vibrate) {
          navigator.vibrate(8);
        }
      }, { passive: true });
    }
  };

  window.TactileHaptics = TactileHaptics;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => TactileHaptics.init());
  } else {
    TactileHaptics.init();
  }
})();
