/**
 * AAA ULTRA-AESTHETIC LIVE2D CARD SHOP & PARALLAX SHOWCASE ENGINE
 * Designed with anime-style anime boutique aesthetics, glowing glass vitrine,
 * multi-layer depth lighting, breathing cycle, eye blinks, and dynamic card showcase.
 */
(function() {
  'use strict';

  const Live2DShopEngine = {
    initialized: false,
    activeClerk: {
      name: "Aoi (Efsanevi Kart Dükkanı Yöneticisi)",
      mood: "HAPPY",
      lastBlink: Date.now(),
      blinkInterval: 3200,
      breathAngle: 0
    },

    init: function() {
      if (this.initialized) return;
      console.log('💎 [Live2DShopEngine] Initializing AAA Aesthetic Card Shop & Vitrine...');
      this.injectStyles();
      this.setupInteractiveClerk();
      this.startAnimationLoop();
      this.initialized = true;
    },

    injectStyles: function() {
      const style = document.createElement('style');
      style.id = 'live2d-shop-styles';
      style.textContent = `
        .shop-luxury-stage {
          position: relative;
          width: 100%;
          max-width: 960px;
          margin: 0 auto 30px auto;
          background: radial-gradient(circle at 50% 30%, #1e1b4b 0%, #0f172a 65%, #020617 100%);
          border-radius: 20px;
          border: 1px solid rgba(245, 158, 11, 0.4);
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.8), inset 0 0 40px rgba(245, 158, 11, 0.15);
          overflow: hidden;
          perspective: 1200px;
          padding: 24px 20px 20px 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        
        .shop-shelves-ambient {
          position: absolute;
          inset: 0;
          background-image: 
            radial-gradient(ellipse at top left, rgba(56, 189, 248, 0.15), transparent 50%),
            radial-gradient(ellipse at top right, rgba(236, 72, 153, 0.15), transparent 50%);
          pointer-events: none;
        }

        .clerk-display-stage {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 30px;
          width: 100%;
          z-index: 5;
        }

        .clerk-live2d-avatar-wrap {
          position: relative;
          width: 200px;
          height: 290px;
          flex-shrink: 0;
          transform-style: preserve-3d;
        }

        .clerk-live2d-svg {
          width: 100%;
          height: 100%;
          filter: drop-shadow(0 15px 25px rgba(0,0,0,0.7));
          transition: transform 0.15s ease-out;
        }

        .clerk-eye-pupil {
          transform-origin: center;
          transition: transform 0.08s ease-in-out;
        }
        .clerk-eye-closed {
          transform: scaleY(0.08) !important;
        }

        /* CARD SHOWCASE VITRINE (CAM VİTRİN) */
        .shop-vitrine-container {
          flex: 1;
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.02));
          border: 1px solid rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(12px);
          border-radius: 16px;
          padding: 16px 20px;
          box-shadow: inset 0 0 25px rgba(255, 255, 255, 0.06), 0 10px 30px rgba(0, 0, 0, 0.5);
          position: relative;
          overflow: hidden;
        }

        .vitrine-glass-glare {
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: linear-gradient(115deg, transparent 40%, rgba(255, 255, 255, 0.15) 45%, rgba(255, 255, 255, 0.25) 50%, transparent 55%);
          pointer-events: none;
          transform: rotate(-15deg);
        }

        .vitrine-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid rgba(245, 158, 11, 0.3);
          padding-bottom: 8px;
          margin-bottom: 14px;
        }
        .vitrine-title {
          font-size: 15px;
          font-weight: 800;
          color: #fbbf24;
          text-shadow: 0 0 10px rgba(245, 158, 11, 0.5);
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .vitrine-cards-row {
          display: flex;
          gap: 14px;
          justify-content: space-around;
          align-items: center;
        }

        .vitrine-card-pedestal {
          position: relative;
          background: rgba(15, 23, 42, 0.85);
          border: 1px solid rgba(56, 189, 248, 0.4);
          border-radius: 12px;
          padding: 8px;
          width: 100px;
          text-align: center;
          transform-style: preserve-3d;
          transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease;
          cursor: pointer;
        }
        .vitrine-card-pedestal:hover {
          transform: perspective(600px) translateZ(25px) translateY(-8px) rotateX(8deg);
          box-shadow: 0 15px 30px rgba(56, 189, 248, 0.5), 0 0 15px rgba(245, 158, 11, 0.6);
          border-color: #fbbf24;
        }
        .vitrine-card-img {
          width: 100%;
          height: 125px;
          object-fit: cover;
          border-radius: 6px;
          box-shadow: 0 4px 10px rgba(0,0,0,0.6);
        }
        .vitrine-pedestal-label {
          font-size: 11px;
          font-weight: 700;
          color: #f8fafc;
          margin-top: 6px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .vitrine-pedestal-badge {
          display: inline-block;
          font-size: 9px;
          padding: 2px 6px;
          background: linear-gradient(90deg, #f59e0b, #ef4444);
          color: #fff;
          font-weight: 800;
          border-radius: 4px;
          margin-top: 4px;
        }

        /* CLERK SPEECH BUBBLE */
        .clerk-speech-bar {
          width: 100%;
          margin-top: 16px;
          background: rgba(15, 23, 42, 0.95);
          border: 1px solid rgba(16, 185, 129, 0.6);
          border-radius: 12px;
          padding: 12px 18px;
          box-shadow: 0 0 25px rgba(16, 185, 129, 0.25);
          display: flex;
          align-items: center;
          gap: 14px;
          z-index: 10;
        }
        .clerk-speech-text {
          color: #f1f5f9;
          font-size: 13.5px;
          line-height: 1.5;
        }
      `;
      document.head.appendChild(style);
    },

    setupInteractiveClerk: function() {
      // High-grade Anime Vector SVG for Clerk Aoi
      this.clerkTemplate = `
        <svg class="clerk-live2d-svg" viewBox="0 0 200 290" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="hairGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#4c1d95"/>
              <stop offset="50%" stop-color="#6d28d9"/>
              <stop offset="100%" stop-color="#8b5cf6"/>
            </linearGradient>
            <linearGradient id="suitGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#0f766e"/>
              <stop offset="100%" stop-color="#115e59"/>
            </linearGradient>
            <linearGradient id="ribbonGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#f59e0b"/>
              <stop offset="100%" stop-color="#d97706"/>
            </linearGradient>
          </defs>

          <!-- Back Hair -->
          <path d="M40 90 C30 180, 50 250, 60 270 C90 280, 110 280, 140 270 C150 250, 170 180, 160 90 Z" fill="#3b0764"/>
          
          <!-- Torso / Boutique Vest -->
          <path d="M50 180 L150 180 L165 290 L35 290 Z" fill="url(#suitGrad)" stroke="#042f2e" stroke-width="2.5"/>
          <!-- Inner White Shirt & Gold Collar -->
          <polygon points="100,180 80,140 120,140" fill="#f8fafc"/>
          <polygon points="100,175 92,150 108,150" fill="url(#ribbonGrad)"/>
          
          <!-- Neck -->
          <rect x="90" y="130" width="20" height="30" fill="#fed7aa"/>
          
          <!-- Face Contour -->
          <path d="M65 95 C65 145, 135 145, 135 95 C135 60, 65 60, 65 95 Z" fill="#ffedd5"/>
          
          <!-- Eyes (Blinking Group) -->
          <g id="clerk-eyes-group">
            <!-- Left Eye -->
            <ellipse class="clerk-eye-pupil" id="eye-left-clerk" cx="82" cy="98" rx="8" ry="11" fill="#1e1b4b"/>
            <circle cx="85" cy="95" r="3.5" fill="#ffffff"/>
            <circle cx="80" cy="102" r="1.5" fill="#38bdf8"/>
            <!-- Right Eye -->
            <ellipse class="clerk-eye-pupil" id="eye-right-clerk" cx="118" cy="98" rx="8" ry="11" fill="#1e1b4b"/>
            <circle cx="121" cy="95" r="3.5" fill="#ffffff"/>
            <circle cx="116" cy="102" r="1.5" fill="#38bdf8"/>
          </g>

          <!-- Soft Anime Cheeks (Blush) -->
          <ellipse cx="73" cy="112" rx="7" ry="4" fill="#fb7185" opacity="0.5"/>
          <ellipse cx="127" cy="112" rx="7" ry="4" fill="#fb7185" opacity="0.5"/>

          <!-- Cute Smile -->
          <path d="M93 118 Q100 127 107 118" stroke="#be123c" stroke-width="2.5" stroke-linecap="round" fill="none"/>

          <!-- Front Bangs & Highlights -->
          <path d="M55 75 Q90 40 145 75 Q125 105 100 95 Q75 105 55 75 Z" fill="url(#hairGrad)"/>
          <path d="M70 70 Q100 50 130 70" stroke="#c084fc" stroke-width="2" fill="none" opacity="0.7"/>

          <!-- Hairpin / Accessory -->
          <polygon points="62,68 70,60 78,68 70,76" fill="#fbbf24"/>
        </svg>
      `;
    },

    startAnimationLoop: function() {
      const self = this;
      function loop() {
        const now = Date.now();

        // 1. Göz Kırpma (Blinking)
        if (now - self.activeClerk.lastBlink > self.activeClerk.blinkInterval) {
          self.triggerBlink();
          self.activeClerk.lastBlink = now;
          self.activeClerk.blinkInterval = 2800 + Math.random() * 2200;
        }

        // 2. Nefes Alma ve Hafif Salınım (Sine breathing)
        self.activeClerk.breathAngle += 0.035;
        const breathY = Math.sin(self.activeClerk.breathAngle) * 3.5;
        const svgEl = document.querySelector('.clerk-live2d-svg');
        if (svgEl) {
          svgEl.style.transform = `translateY(${breathY.toFixed(2)}px)`;
        }

        requestAnimationFrame(loop);
      }
      requestAnimationFrame(loop);
    },

    triggerBlink: function() {
      const eyes = document.querySelectorAll('.clerk-eye-pupil');
      eyes.forEach(e => e.classList.add('clerk-eye-closed'));
      setTimeout(() => {
        eyes.forEach(e => e.classList.remove('clerk-eye-closed'));
      }, 130);
    },

    /**
     * Renders the complete luxury card boutique & showcase vitrine
     */
    renderShopClerkHTML: function(dialogueText) {
      // 3 Showcase Cards with real local art
      const showcaseCards = [
        {
          name: "Venu-Lucifer",
          rarity: "X-RARE",
          art: "assets/cards_art/bs_venu_lucifer.jpg",
          badge: "👑 POPÜLER",
          univ: "Battle Spirits"
        },
        {
          name: "Vanity Husk Destroyer",
          rarity: "LOST WORLD",
          art: "assets/cards_art/lost_world/bf_lost_vanity_husk.jpg",
          badge: "⚔️ TANRI KATİLİ",
          univ: "Buddyfight"
        },
        {
          name: "Dragonoid Colossus",
          rarity: "TITAN BOSS",
          art: "assets/cards_art/dragonoid_colossus_clean.webp",
          badge: "🔥 1M HP PATRON",
          univ: "Bakugan"
        }
      ];

      return `
        <div class="shop-luxury-stage">
          <div class="shop-shelves-ambient"></div>
          
          <div class="clerk-display-stage">
            <!-- LIVE2D CLERK AOI -->
            <div class="clerk-live2d-avatar-wrap">
              ${this.clerkTemplate}
            </div>

            <!-- PARALLAX GLASS VITRINE -->
            <div class="shop-vitrine-container">
              <div class="vitrine-glass-glare"></div>
              <div class="vitrine-header">
                <div class="vitrine-title">
                  <span>✨</span> HAFTANIN EFSANEVİ VİTRİN KARTLARI
                </div>
                <div style="font-size: 11px; color: #94a3b8;">Canlı Parallax İnceleme</div>
              </div>

              <div class="vitrine-cards-row">
                ${showcaseCards.map(c => `
                  <div class="vitrine-card-pedestal" onclick="if(window.AUDIO)window.AUDIO.sfx('chime');" title="${c.univ} - ${c.name}">
                    <img class="vitrine-card-img" src="${c.art}" alt="${c.name}" onerror="this.src='assets/playmat/bf_cardback.webp'">
                    <div class="vitrine-pedestal-label">${c.name}</div>
                    <div class="vitrine-pedestal-badge">${c.badge}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- DIALOGUE SPEECH BAR -->
          <div class="clerk-speech-bar">
            <div style="font-size: 24px;">🏪</div>
            <div class="clerk-speech-text">
              <strong style="color: #38bdf8;">Aoi:</strong> "${dialogueText || 'Kart dükkanına hoş geldin Şampiyon! Vitrindeki kristal standlara dokunarak kartları yakından inceleyebilir veya aşağıdaki Haute Couture reyonundan altın dikişli çerçeveleri kuşanabilirsin!'}"
            </div>
          </div>
        </div>
      `;
    }
  };

  window.Live2DShopEngine = Live2DShopEngine;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => Live2DShopEngine.init());
  } else {
    Live2DShopEngine.init();
  }
})();
