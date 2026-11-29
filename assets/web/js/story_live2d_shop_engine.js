/**
 * AAA BATTLE SPIRITS CROSSOVER AUTHENTIC CARD SHOP ENGINE
 * Modeled 1:1 after FuRyu's official Card Garden & Katsuya Fumi (勝谷フミ):
 * - Authentic High-Resolution Anime Portrait (fumi_card_garden_shopkeeper.png)
 * - Full 2.5D Interactive Kinetic Motion:
 *   1. Sine-wave breathing (Nefes alma)
 *   2. Head & Eye Pointer Tracking (Parmağı/fareyi gözleriyle ve başıyla takip etme)
 *   3. Touch/Click Reaction (Dokununca selam verme ve tatlı tepki)
 *   4. Idle floating bobbing
 */

(function() {
  'use strict';

  const Live2DShopEngine = {
    initialized: false,
    activeClerk: {
      name: "Katsuya Fumi (勝谷フミ - Card Garden 店長)",
      mood: "WELCOMING",
      breathAngle: 0,
      targetRotX: 0,
      targetRotY: 0,
      currentRotX: 0,
      currentRotY: 0
    },

    init: function() {
      if (this.initialized) return;
      console.log('🌸 [Live2DShopEngine] Initializing Battle Spirits CrossOver Interactive Clerk...');
      this.injectStyles();
      this.bindPointerTracking();
      this.startInteractiveMotionLoop();
      this.initialized = true;
    },

    injectStyles: function() {
      const style = document.createElement('style');
      style.id = 'live2d-shop-styles';
      style.textContent = `
        /* BATTLE SPIRITS CROSSOVER "CARD GARDEN" BOUTIQUE STAGE */
        .shop-luxury-stage {
          position: relative;
          width: 100%;
          max-width: 980px;
          margin: 0 auto 30px auto;
          background: radial-gradient(circle at 50% 25%, #1e1b4b 0%, #0f172a 60%, #020617 100%);
          border-radius: 24px;
          border: 2px solid rgba(251, 191, 36, 0.5);
          box-shadow: 0 25px 60px rgba(0, 0, 0, 0.85), inset 0 0 50px rgba(245, 158, 11, 0.15);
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
            radial-gradient(ellipse at top left, rgba(56, 189, 248, 0.2), transparent 50%),
            radial-gradient(ellipse at top right, rgba(236, 72, 153, 0.2), transparent 50%);
          pointer-events: none;
        }

        .clerk-display-stage {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 32px;
          width: 100%;
          z-index: 5;
        }

        /* 2.5D INTERACTIVE CHARACTER WRAPPER */
        .clerk-anime-wrap {
          position: relative;
          width: 230px;
          height: 320px;
          flex-shrink: 0;
          transform-style: preserve-3d;
          perspective: 1000px;
          cursor: pointer;
        }

        .clerk-anime-portrait-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          filter: drop-shadow(0 15px 30px rgba(0, 0, 0, 0.8));
          transition: transform 0.08s ease-out;
          transform-origin: bottom center;
          will-change: transform;
        }

        /* DOKUNUNCA SELAM VERME / REAKSİYON */
        .clerk-bow-reaction {
          animation: clerkBowAnim 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        @keyframes clerkBowAnim {
          0% { transform: scale(1) rotateX(0deg); }
          40% { transform: scale(1.08) translateY(12px) rotateX(-12deg); filter: brightness(1.2) drop-shadow(0 0 25px #fbbf24); }
          100% { transform: scale(1) translateY(0) rotateX(0deg); }
        }

        /* 3D GLASS VITRINE SHOWCASE */
        .shop-vitrine-container {
          flex: 1;
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.02));
          border: 1px solid rgba(255, 255, 255, 0.25);
          backdrop-filter: blur(14px);
          border-radius: 18px;
          padding: 16px 22px;
          box-shadow: inset 0 0 30px rgba(255, 255, 255, 0.08), 0 15px 35px rgba(0, 0, 0, 0.6);
          position: relative;
          overflow: hidden;
        }

        .vitrine-glass-glare {
          position: absolute;
          top: -60%;
          left: -60%;
          width: 220%;
          height: 220%;
          background: linear-gradient(115deg, transparent 40%, rgba(255, 255, 255, 0.12) 46%, rgba(255, 255, 255, 0.25) 50%, transparent 56%);
          pointer-events: none;
          transform: rotate(-15deg);
        }

        .vitrine-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid rgba(251, 191, 36, 0.35);
          padding-bottom: 8px;
          margin-bottom: 14px;
        }
        .vitrine-title {
          font-size: 15px;
          font-weight: 800;
          color: #fbbf24;
          text-shadow: 0 0 12px rgba(251, 191, 36, 0.6);
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .vitrine-cards-row {
          display: flex;
          gap: 16px;
          justify-content: space-around;
          align-items: center;
        }

        .vitrine-card-pedestal {
          position: relative;
          background: rgba(15, 23, 42, 0.9);
          border: 1px solid rgba(56, 189, 248, 0.5);
          border-radius: 12px;
          padding: 8px;
          width: 105px;
          text-align: center;
          transform-style: preserve-3d;
          transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease;
          cursor: pointer;
        }
        .vitrine-card-pedestal:hover {
          transform: perspective(600px) translateZ(30px) translateY(-10px) rotateX(10deg);
          box-shadow: 0 18px 35px rgba(56, 189, 248, 0.6), 0 0 20px rgba(251, 191, 36, 0.7);
          border-color: #fbbf24;
        }
        .vitrine-card-img {
          width: 100%;
          height: 130px;
          object-fit: cover;
          border-radius: 6px;
          box-shadow: 0 5px 12px rgba(0,0,0,0.7);
        }
        .vitrine-pedestal-label {
          font-size: 11.5px;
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

        /* DIALOGUE SPEECH BAR */
        .clerk-speech-bar {
          width: 100%;
          margin-top: 18px;
          background: rgba(15, 23, 42, 0.96);
          border: 1px solid rgba(16, 185, 129, 0.7);
          border-radius: 14px;
          padding: 14px 20px;
          box-shadow: 0 0 30px rgba(16, 185, 129, 0.3);
          display: flex;
          align-items: center;
          gap: 16px;
          z-index: 10;
        }
        .clerk-speech-text {
          color: #f1f5f9;
          font-size: 14px;
          line-height: 1.5;
        }
      `;
      document.head.appendChild(style);
    },

    bindPointerTracking: function() {
      const self = this;

      // 1. Mouse & Touch Tracker (Karakter parmağınızı takip eder)
      document.addEventListener('pointermove', function(e) {
        const wrap = document.querySelector('.clerk-anime-wrap');
        if (!wrap) return;

        const rect = wrap.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const dx = (e.clientX - centerX) / (window.innerWidth / 2);
        const dy = (e.clientY - centerY) / (window.innerHeight / 2);

        // Max 10 deg yaw/pitch
        self.activeClerk.targetRotY = Math.max(-12, Math.min(12, dx * 14));
        self.activeClerk.targetRotX = Math.max(-8, Math.min(8, -dy * 10));
      }, { passive: true });

      // 2. Karakterin Üzerine Dokunulduğunda Reaksiyon (Tıklama / Dokunma)
      document.addEventListener('click', function(e) {
        const wrap = e.target.closest('.clerk-anime-wrap');
        if (!wrap) return;

        const img = wrap.querySelector('.clerk-anime-portrait-img');
        if (img) {
          img.classList.add('clerk-bow-reaction');
          if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('chime');
          if (navigator.vibrate) navigator.vibrate([40, 30, 60]);

          const dialogEl = document.querySelector('.clerk-speech-text');
          if (dialogEl) {
            const lines = [
              "Haftanın özel kartlarını incelemek ister misin? Seçtiğin kartın 3D prizması çok güçlü!",
              "Bugün şansın yüksek görünüyor! Yeni bir paket açıp efsanevi bir kart yakalayabilirsin!",
              "Card Garden'a her zaman beklerim! Hangi dünyaya ait desteyi güçlendirmek istersin?"
            ];
            const picked = lines[Math.floor(Math.random() * lines.length)];
            dialogEl.innerHTML = `<strong style="color: #38bdf8;">Katsuya Fumi:</strong> "${picked}"`;
          }

          setTimeout(() => img.classList.remove('clerk-bow-reaction'), 750);
        }
      });
    },

    startInteractiveMotionLoop: function() {
      const self = this;

      function loop() {
        // A. Nefes Alma Salınımı
        self.activeClerk.breathAngle += 0.04;
        const breathY = Math.sin(self.activeClerk.breathAngle) * 3.5;

        // B. LERP Yumuşatma (Göz ve Baş Takibi)
        self.activeClerk.currentRotX += (self.activeClerk.targetRotX - self.activeClerk.currentRotX) * 0.1;
        self.activeClerk.currentRotY += (self.activeClerk.targetRotY - self.activeClerk.currentRotY) * 0.1;

        const imgEl = document.querySelector('.clerk-anime-portrait-img');
        if (imgEl && !imgEl.classList.contains('clerk-bow-reaction')) {
          imgEl.style.transform = `
            translateY(${breathY.toFixed(2)}px)
            rotateX(${self.activeClerk.currentRotX.toFixed(2)}deg)
            rotateY(${self.activeClerk.currentRotY.toFixed(2)}deg)
          `;
        }

        requestAnimationFrame(loop);
      }
      requestAnimationFrame(loop);
    },

    renderShopClerkHTML: function(dialogueText) {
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
            <!-- INTERACTIVE 2.5D KINETIC ANIME CLERK: KATSUYA FUMI -->
            <div class="clerk-anime-wrap" title="Katsuya Fumi'ye dokunarak selam ver!">
              <img class="clerk-anime-portrait-img" src="assets/characters/fumi_card_garden_shopkeeper.png" alt="Katsuya Fumi (Card Garden)">
            </div>

            <!-- 3D GLASS VITRINE SHOWCASE -->
            <div class="shop-vitrine-container">
              <div class="vitrine-glass-glare"></div>
              <div class="vitrine-header">
                <div class="vitrine-title">
                  <span>✨</span> CARD GARDEN VİTRİN STANDI (HAFTANIN EFSANELERİ)
                </div>
                <div style="font-size: 11px; color: #94a3b8;">Canlı 3D Parallax İnceleme</div>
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
            <div style="font-size: 26px;">🏪</div>
            <div class="clerk-speech-text">
              <strong style="color: #38bdf8;">Katsuya Fumi:</strong> "${dialogueText || 'Card Garden dükkanıma hoş geldin Battler! Vitrindeki kristal kaidelerde sergilediğim efsanevi kartlara dokunarak inceleyebilir veya aşağıdaki resmi 127 Buddyfight sleeve\'i ile Haute Couture moda çerçevelerini donatabilirsin!'}"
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
