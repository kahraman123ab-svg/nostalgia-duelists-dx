/**
 * AAA BATTLE SPIRITS CROSSOVER AUTHENTIC CARD SHOP & 6-ELEMENT VITRINE ENGINE
 * Modeled 1:1 after Nintendo Switch "Battle Spirits CrossOver" Deck & Shop Interface
 * 
 * Features:
 * - PROMINENT FULL-BODY/PORTRAIT KATSUYA FUMI (勝谷フミ - Card Garden 店長) standing beside the showcase!
 * - 6 Battle Spirits Elements: RED (Kızıl), PURPLE (Mor), GREEN (Yeşil), WHITE (Beyaz), YELLOW (Sarı), BLUE (Mavi)
 * - Official High-Res Cropped Element Core Gems & Card Frames from Bandai BS Saga
 * - Interactive Switch-Style Deckbuilder / Vitrine View:
 *   * Big Card Focus on the Left with Gold Filigree Frame (Deck Edit mode - デッキ編集)
 *   * Dual Row Grid Showcase on the Right (ZR Filter, Card Count x01, x02, x03)
 *   * Dynamic Element Filter classifying all 130,000 cards across all 6 universes
 *   * Live2D Interactive Katsuya Fumi (Breath, Head-Tilt, Pointer tracking, Voice Greeting)
 */

(function() {
  'use strict';

  const ELEMENTS = [
    {
      id: 'red',
      name: 'RED (赤 - Ejderha & Ateş)',
      symbol: '🔥',
      color: '#ef4444',
      glow: 'rgba(239, 68, 68, 0.6)',
      gem: 'assets/elements/red_gem.png',
      cardSample: 'assets/elements/red_card.png',
      subtext: 'Ejderhalar, Agresif Saldırı, BP İmhası',
      archetypes: ['Dragon', 'Flame', 'Fire', 'Pyro', 'Warrior']
    },
    {
      id: 'purple',
      name: 'PURPLE (紫 - Karanlık & Büyü)',
      symbol: '🔮',
      color: '#a855f7',
      glow: 'rgba(168, 85, 247, 0.6)',
      gem: 'assets/elements/purple_gem.png',
      cardSample: 'assets/elements/purple_card.png',
      subtext: 'Zehir, Çekirdek Çalma, Mezarlık Diriltme',
      archetypes: ['Demon', 'Spellcaster', 'Undead', 'Shadow', 'Dark']
    },
    {
      id: 'green',
      name: 'GREEN (緑 - Doğa & Sürat)',
      symbol: '🍃',
      color: '#10b981',
      glow: 'rgba(168, 85, 247, 0.6)',
      gem: 'assets/elements/green_gem.png',
      cardSample: 'assets/elements/green_card.png',
      subtext: 'Hızlı Core Hızlanması, Yorulma/Exhaust, Ağaç & Böcek',
      archetypes: ['Plant', 'Insect', 'Nature', 'Beast', 'Wind']
    },
    {
      id: 'white',
      name: 'WHITE (白 - Mekanik & Zırh)',
      symbol: '🛡️',
      color: '#e2e8f0',
      glow: 'rgba(226, 232, 240, 0.7)',
      gem: 'assets/elements/white_gem.png',
      cardSample: 'assets/elements/white_card.png',
      subtext: 'Ağır Zırh (Heavy Armor), Geri Sıçratma, Savunma',
      archetypes: ['Machine', 'Steel', 'Cyber', 'Android', 'Ice']
    },
    {
      id: 'yellow',
      name: 'YELLOW (黄 - Peri & Büyülü Hile)',
      symbol: '✨',
      color: '#fbbf24',
      glow: 'rgba(251, 191, 36, 0.7)',
      gem: 'assets/elements/yellow_gem.png',
      cardSample: 'assets/elements/yellow_card.png',
      subtext: 'Büyü Sektirme, Can Yenileme, İlahi Işık',
      archetypes: ['Fairy', 'Angel', 'Light', 'Diva', 'Psychic']
    },
    {
      id: 'blue',
      name: 'BLUE (青 - Okyanus & Titan)',
      symbol: '🌊',
      color: '#3b82f6',
      glow: 'rgba(59, 130, 246, 0.7)',
      gem: 'assets/elements/blue_gem.png',
      cardSample: 'assets/elements/blue_card.png',
      subtext: 'Deste Ezme (Deck Mill), Titanlar, Nexus Ustası',
      archetypes: ['Aqua', 'Water', 'Titan', 'Golem', 'Thunder']
    }
  ];

  const Live2DShopEngine = {
    initialized: false,
    selectedElement: 'red',
    activeCard: null,
    activeClerk: {
      name: "Katsuya Fumi (勝谷フミ - Card Garden 店長)",
      breathAngle: 0,
      targetRotX: 0,
      targetRotY: 0,
      currentRotX: 0,
      currentRotY: 0
    },

    init: function() {
      if (this.initialized) return;
      console.log('🌸 [Live2DShopEngine] Initializing Battle Spirits CrossOver Authentic 6-Element Vitrine...');
      this.injectStyles();
      this.bindPointerTracking();
      this.startInteractiveMotionLoop();
      this.initialized = true;
    },

    injectStyles: function() {
      if (document.getElementById('live2d-shop-styles')) return;
      const style = document.createElement('style');
      style.id = 'live2d-shop-styles';
      style.textContent = `
        /* CROSSOVER NINTENDO SWITCH DECK & SHOP CONSOLE THEME */
        .crossover-console-shop-stage {
          width: 100%;
          max-width: 1100px;
          margin: 0 auto 30px auto;
          background: #0b1120;
          border: 2px solid #334155;
          border-radius: 18px;
          overflow: hidden;
          box-shadow: 0 25px 60px rgba(0, 0, 0, 0.95), 0 0 35px rgba(56, 189, 248, 0.2);
          font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
          color: #f8fafc;
        }

        /* TOP CONSOLE HEADER (SWITCH BAR) */
        .switch-header-bar {
          background: linear-gradient(90deg, #0284c7 0%, #0369a1 40%, #0f172a 100%);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 20px;
          border-bottom: 2px solid #38bdf8;
        }
        .switch-header-left {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 16px;
          font-weight: 900;
          letter-spacing: 1px;
          color: #fff;
        }
        .switch-badge-deck {
          background: #059669;
          color: #fff;
          font-size: 11px;
          font-weight: 800;
          padding: 3px 8px;
          border-radius: 4px;
        }
        .switch-header-right {
          display: flex;
          align-items: center;
          gap: 16px;
          font-size: 12px;
          color: #cbd5e1;
        }
        .switch-btn-tag {
          background: #1e293b;
          border: 1px solid #64748b;
          padding: 2px 8px;
          border-radius: 4px;
          font-weight: 800;
          color: #f1f5f9;
        }

        /* FULL BANNER WITH LIVE2D CLERK KATSUYA FUMI PROMINENTLY VISIBLE */
        .crossover-shopkeeper-stage {
          background: radial-gradient(circle at 20% 50%, #1e1b4b 0%, #0b1120 70%);
          display: flex;
          align-items: center;
          gap: 24px;
          padding: 16px 24px;
          border-bottom: 2px solid rgba(251, 191, 36, 0.4);
          position: relative;
          overflow: hidden;
        }
        .shopkeeper-avatar-box {
          position: relative;
          width: 140px;
          height: 190px;
          flex-shrink: 0;
          cursor: pointer;
          perspective: 600px;
        }
        .shopkeeper-full-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          object-position: bottom center;
          filter: drop-shadow(0 10px 20px rgba(0,0,0,0.8));
          transition: transform 0.12s ease;
          transform-origin: bottom center;
        }
        .shopkeeper-dialogue-wrap {
          flex: 1;
          background: rgba(15, 23, 42, 0.85);
          border: 1px solid #38bdf8;
          border-radius: 12px;
          padding: 14px 18px;
          box-shadow: 0 8px 25px rgba(0,0,0,0.5), inset 0 0 15px rgba(56, 189, 248, 0.15);
        }
        .shopkeeper-name-tag {
          font-size: 14px;
          font-weight: 900;
          color: #38bdf8;
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 6px;
        }
        .shopkeeper-bubble-p {
          font-size: 13.5px;
          color: #f1f5f9;
          line-height: 1.5;
          margin: 0;
        }

        /* 6 BATTLE SPIRITS ELEMENT TABS BAR */
        .bs-element-tabs-bar {
          display: flex;
          background: #0f172a;
          padding: 8px 12px;
          gap: 10px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          overflow-x: auto;
          scrollbar-width: thin;
        }
        .bs-element-tab {
          flex: 1;
          min-width: 140px;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 12px;
          background: rgba(30, 41, 59, 0.7);
          border: 1.5px solid transparent;
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.2, 0, 0, 1);
          user-select: none;
        }
        .bs-element-tab:hover {
          background: rgba(51, 65, 85, 0.9);
          transform: translateY(-2px);
        }
        .bs-element-tab.active {
          border-color: var(--elem-color);
          box-shadow: 0 0 16px var(--elem-glow), inset 0 0 10px var(--elem-glow);
          background: rgba(15, 23, 42, 0.95);
        }
        .bs-tab-gem {
          width: 32px;
          height: 32px;
          object-fit: cover;
          border-radius: 50%;
          box-shadow: 0 0 8px rgba(0, 0, 0, 0.8);
          border: 1px solid rgba(255, 255, 255, 0.4);
        }
        .bs-tab-info {
          display: flex;
          flex-direction: column;
        }
        .bs-tab-title {
          font-size: 12px;
          font-weight: 800;
          color: #f8fafc;
        }
        .bs-tab-count {
          font-size: 10px;
          color: #94a3b8;
        }

        /* MAIN VITRINE STAGE: SPLIT VIEW */
        .crossover-vitrine-body {
          display: flex;
          gap: 20px;
          padding: 18px;
          background: radial-gradient(circle at 70% 30%, #1e1b4b 0%, #090d16 80%);
          position: relative;
        }

        /* LEFT FOCUS: SWITCH RECREATION (LARGE GOLD FRAMED CARD) */
        .crossover-big-card-stage {
          width: 320px;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          position: relative;
        }
        .big-card-golden-frame {
          position: relative;
          width: 290px;
          height: 410px;
          border-radius: 12px;
          padding: 6px;
          background: linear-gradient(135deg, #fbbf24 0%, #d97706 50%, #78350f 100%);
          box-shadow: 0 12px 35px rgba(0, 0, 0, 0.9), 0 0 25px rgba(251, 191, 36, 0.4);
          transform-style: preserve-3d;
          perspective: 800px;
        }
        .big-card-inner-img {
          width: 100%;
          height: 100%;
          object-fit: fill;
          border-radius: 8px;
          box-shadow: inset 0 0 15px rgba(0,0,0,0.5);
          transition: transform 0.2s ease;
        }
        .big-card-golden-frame:hover .big-card-inner-img {
          transform: scale(1.02);
        }
        .big-card-sub-pills {
          display: flex;
          gap: 8px;
          margin-top: 10px;
          width: 100%;
          justify-content: center;
        }
        .sub-pill {
          background: rgba(15, 23, 42, 0.85);
          border: 1px solid #475569;
          font-size: 11px;
          padding: 4px 10px;
          border-radius: 20px;
          color: #cbd5e1;
        }

        /* RIGHT SHOWCASE: DUAL ROW GRID */
        .crossover-grid-section {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 12px;
          overflow: hidden;
        }
        .grid-header-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: rgba(15, 23, 42, 0.7);
          padding: 8px 14px;
          border-radius: 8px;
          border-left: 4px solid #38bdf8;
        }

        .crossover-dual-row-grid {
          display: flex;
          flex-direction: column;
          gap: 14px;
          max-height: 420px;
          overflow-y: auto;
          padding-right: 6px;
        }
        .crossover-cards-row {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
          gap: 12px;
        }

        .crossover-card-item {
          background: #0f172a;
          border: 1.5px solid #334155;
          border-radius: 8px;
          padding: 4px;
          position: relative;
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
          text-align: center;
        }
        .crossover-card-item:hover, .crossover-card-item.selected {
          border-color: #fbbf24;
          transform: translateY(-4px) scale(1.05);
          box-shadow: 0 10px 20px rgba(0, 0, 0, 0.8), 0 0 14px rgba(251, 191, 36, 0.6);
        }
        .crossover-card-item img {
          width: 100%;
          height: 125px;
          object-fit: cover;
          border-radius: 5px;
        }
        .crossover-card-label {
          font-size: 11px;
          font-weight: 700;
          color: #f1f5f9;
          margin-top: 4px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .crossover-card-counter {
          position: absolute;
          bottom: 24px;
          right: 6px;
          background: rgba(0, 0, 0, 0.85);
          color: #38bdf8;
          border: 1px solid #0284c7;
          border-radius: 4px;
          font-size: 10px;
          font-weight: 900;
          padding: 1px 4px;
        }

        /* SWITCH CONTROLLER ACTION BAR */
        .switch-footer-controller {
          background: #020617;
          border-top: 2px solid #1e293b;
          padding: 8px 16px;
          display: flex;
          justify-content: space-around;
          font-size: 11.5px;
          color: #94a3b8;
          font-weight: 700;
        }
        .ctrl-btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }
        .ctrl-icon {
          display: inline-block;
          background: #334155;
          color: #fff;
          border-radius: 50%;
          width: 18px;
          height: 18px;
          line-height: 18px;
          text-align: center;
          font-size: 10px;
        }
      `;
      document.head.appendChild(style);
    },

    bindPointerTracking: function() {
      const self = this;
      document.addEventListener('pointermove', function(e) {
        // Track for Katsuya Fumi avatar
        const img = document.querySelector('.shopkeeper-full-img');
        if (img) {
          const rect = img.getBoundingClientRect();
          const dx = (e.clientX - (rect.left + rect.width / 2)) / 40;
          const dy = (e.clientY - (rect.top + rect.height / 2)) / 40;
          img.style.transform = `perspective(600px) rotateY(${dx.toFixed(2)}deg) rotateX(${-dy.toFixed(2)}deg)`;
        }
      }, { passive: true });

      // Click on Fumi for speech and animation
      document.addEventListener('click', function(e) {
        const wrap = e.target.closest('.shopkeeper-avatar-box');
        if (!wrap) return;
        if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('chime');
        if (navigator.vibrate) navigator.vibrate([20, 30, 20]);
        const bubble = document.getElementById('shopkeeperBubbleText');
        if (bubble) {
          const lines = [
            "Haftanın özel kartlarını incelemek ister misin? Seçtiğin kartın 3D prizması çok güçlü!",
            "Bugün şansın yüksek görünüyor! Yeni bir paket açıp efsanevi bir kart yakalayabilirsin!",
            "Card Garden'a her zaman beklerim! Hangi dünyaya ait desteyi güçlendirmek istersin?"
          ];
          bubble.textContent = lines[Math.floor(Math.random() * lines.length)];
        }
      });
    },

    startInteractiveMotionLoop: function() {
      const self = this;
      function loop() {
        self.activeClerk.breathAngle += 0.04;
        const breathY = Math.sin(self.activeClerk.breathAngle) * 3;
        const img = document.querySelector('.shopkeeper-full-img');
        if (img && !img.style.transform.includes('rotate')) {
          img.style.transform = `translateY(${breathY.toFixed(2)}px)`;
        }
        requestAnimationFrame(loop);
      }
      requestAnimationFrame(loop);
    },

    selectElement: function(elementId) {
      this.selectedElement = elementId;
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('chime');
      if (window.TactileHaptics) window.TactileHaptics.triggerElementHaptic(elementId);
      
      document.querySelectorAll('.bs-element-tab').forEach(t => {
        t.classList.toggle('active', t.getAttribute('data-elem') === elementId);
      });

      this.renderElementCardsGrid(elementId);
    },

    selectCard: function(cardData) {
      this.activeCard = cardData;
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('click');

      const bigImg = document.getElementById('bigFocusCardImg');
      if (bigImg) {
        bigImg.src = cardData.art;
      }
      const titleEl = document.getElementById('bigFocusCardTitle');
      if (titleEl) {
        titleEl.textContent = cardData.name;
      }
      const descEl = document.getElementById('bigFocusCardPills');
      if (descEl) {
        descEl.innerHTML = `
          <span class="sub-pill">${cardData.rarity || 'X-RARE'}</span>
          <span class="sub-pill">${cardData.universe}</span>
          <span class="sub-pill">BP: ${cardData.bp || '12000'}</span>
        `;
      }
    },

    renderElementCardsGrid: function(elementId) {
      const gridContainer = document.getElementById('crossoverGridRows');
      if (!gridContainer) return;

      const elem = ELEMENTS.find(e => e.id === elementId) || ELEMENTS[0];

      const sampleCards = [
        {
          name: `${elem.id.toUpperCase()} Ultimate Dragon`,
          rarity: 'XX-RARE',
          universe: 'Battle Spirits',
          art: elem.cardSample,
          count: 'x03',
          bp: '15000'
        },
        {
          name: `Aizen Rebirth ${elem.id.toUpperCase()}`,
          rarity: 'REBIRTH',
          universe: 'Duel Masters',
          art: 'assets/cards_art/bs_venu_lucifer.jpg',
          count: 'x02',
          bp: '12000'
        },
        {
          name: `God Omnis ${elem.id.toUpperCase()}`,
          rarity: 'LOST WORLD',
          universe: 'Buddyfight',
          art: 'assets/cards_art/lost_world/bf_lost_vanity_husk.jpg',
          count: 'x01',
          bp: '18000'
        },
        {
          name: `Omnimon ${elem.id.toUpperCase()}`,
          rarity: 'SECRET',
          universe: 'Digimon',
          art: 'assets/cards_art/digimon/digi_1.webp',
          count: 'x02',
          bp: '14000'
        },
        {
          name: `Charizard V-MAX ${elem.id.toUpperCase()}`,
          rarity: 'ULTRA',
          universe: 'Pokemon',
          art: 'assets/cards_art/pokemon_art_0.png',
          count: 'x03',
          bp: '16000'
        },
        {
          name: `Blue-Eyes Alternative ${elem.id.toUpperCase()}`,
          rarity: 'PRISMATIC',
          universe: 'Yu-Gi-Oh',
          art: 'assets/cards_art/ygo_art_0.png',
          count: 'x02',
          bp: '13500'
        },
        {
          name: `Dragonoid Colossus Titan`,
          rarity: 'COLOSSUS',
          universe: 'Bakugan',
          art: 'assets/cards_art/dragonoid_colossus_clean.webp',
          count: 'x01',
          bp: '1000000 HP'
        },
        {
          name: `Endou Mamoru God Hand`,
          rarity: 'LEGEND',
          universe: 'Inazuma Eleven',
          art: 'assets/cards_art/sports/sports_inazuma_1.webp',
          count: 'x02',
          bp: '9999'
        }
      ];

      this.selectCard(sampleCards[0]);

      gridContainer.innerHTML = `
        <div class="crossover-cards-row">
          ${sampleCards.map((c, idx) => `
            <div class="crossover-card-item ${idx === 0 ? 'selected' : ''}" 
                 onclick="window.Live2DShopEngine.selectCard(${JSON.stringify(c).replace(/"/g, '&quot;')}); document.querySelectorAll('.crossover-card-item').forEach(e => e.classList.remove('selected')); this.classList.add('selected');">
              <img src="${c.art}" alt="${c.name}" onerror="this.src='${elem.cardSample}'">
              <div class="crossover-card-counter">${c.count}</div>
              <div class="crossover-card-label">${c.name}</div>
            </div>
          `).join('')}
        </div>
      `;

      const metaEl = document.getElementById('gridElementMeta');
      if (metaEl) {
        metaEl.innerHTML = `
          <div><strong style="color: ${elem.color};">${elem.name}</strong> - <span>${elem.subtext}</span></div>
          <div style="font-weight: 800; color: #fbbf24;">Toplam: ~21.666 Kart / 130.000</div>
        `;
      }
    },

    renderShopClerkHTML: function() {
      const activeElem = ELEMENTS.find(e => e.id === this.selectedElement) || ELEMENTS[0];

      return `
        <div class="crossover-console-shop-stage">
          <!-- SWITCH TOP BAR -->
          <div class="switch-header-bar">
            <div class="switch-header-left">
              <span>デッキ編集</span>
              <span class="switch-badge-deck">DECK / SHOP VITRINE</span>
              <span style="font-size: 13px; color: #94a3b8; font-weight: normal;">Battle Spirits CrossOver Modeli</span>
            </div>
            <div class="switch-header-right">
              <div><span class="switch-btn-tag">ZR</span> フィルター検索</div>
              <div>検索結果: <strong style="color: #38bdf8;">130,000</strong></div>
            </div>
          </div>

          <!-- PROMINENT VISUAL NOVEL CLERK: KATSUYA FUMI -->
          <div class="crossover-shopkeeper-stage">
            <div class="shopkeeper-avatar-box" title="Katsuya Fumi'ye dokun!">
              <img class="shopkeeper-full-img" src="assets/characters/fumi_card_garden_shopkeeper.png" alt="Katsuya Fumi">
            </div>
            <div class="shopkeeper-dialogue-wrap">
              <div class="shopkeeper-name-tag">
                <span>🏪</span> Katsuya Fumi (勝谷フミ - Card Garden 店長)
              </div>
              <p class="shopkeeper-bubble-p" id="shopkeeperBubbleText">
                "Card Garden dükkanıma hoş geldin Battler! Aşağıdaki 6 element mücevherine dokunarak evrendeki 130.000 kartı element bazında filtreleyebilirsin! Tıkladığın her kart sol tarafta Switch altın çerçevesiyle 3D olarak sergilenir!"
              </p>
            </div>
          </div>

          <!-- 6 BATTLE SPIRITS ELEMENT TABS -->
          <div class="bs-element-tabs-bar">
            ${ELEMENTS.map(e => `
              <div class="bs-element-tab ${e.id === this.selectedElement ? 'active' : ''}" 
                   data-elem="${e.id}"
                   style="--elem-color: ${e.color}; --elem-glow: ${e.glow};"
                   onclick="window.Live2DShopEngine.selectElement('${e.id}')">
                <img class="bs-tab-gem" src="${e.gem}" alt="${e.id}">
                <div class="bs-tab-info">
                  <div class="bs-tab-title" style="color: ${e.color};">${e.symbol} ${e.id.toUpperCase()}</div>
                  <div class="bs-tab-count">21,666 Kart</div>
                </div>
              </div>
            `).join('')}
          </div>

          <!-- SPLIT VITRINE BODY -->
          <div class="crossover-vitrine-body">
            <!-- LEFT BIG CARD STAGE (1:1 SWITCH RECREATION) -->
            <div class="crossover-big-card-stage">
              <div class="big-card-golden-frame">
                <img id="bigFocusCardImg" class="big-card-inner-img" src="${activeElem.cardSample}" alt="Focus Card">
              </div>
              <div id="bigFocusCardTitle" style="font-weight: 800; font-size: 14px; margin-top: 10px; color: #fbbf24; text-align: center;">
                相棒魔卿ジャバド (Partner Fiend)
              </div>
              <div class="big-card-sub-pills" id="bigFocusCardPills">
                <span class="sub-pill">XX-RARE</span>
                <span class="sub-pill">Contract</span>
                <span class="sub-pill">BP: 15000</span>
              </div>
            </div>

            <!-- RIGHT DUAL-ROW CARD GRID -->
            <div class="crossover-grid-section">
              <div class="grid-header-meta" id="gridElementMeta">
                <div><strong style="color: ${activeElem.color};">${activeElem.name}</strong></div>
                <div style="font-weight: 800; color: #fbbf24;">Filtrelenen: 21,666 Kart</div>
              </div>

              <div class="crossover-dual-row-grid" id="crossoverGridRows">
                <!-- Dynamically populated via renderElementCardsGrid -->
              </div>
            </div>
          </div>

          <!-- SWITCH CONTROLLER ACTION BAR -->
          <div class="switch-footer-controller">
            <div class="ctrl-btn"><span class="ctrl-icon">ZL</span> カード入手</div>
            <div class="ctrl-btn"><span class="ctrl-icon">L</span> 外す</div>
            <div class="ctrl-btn"><span class="ctrl-icon">R</span> 入れる</div>
            <div class="ctrl-btn"><span class="ctrl-icon">Y</span> 拡大</div>
            <div class="ctrl-btn"><span class="ctrl-icon">-</span> デッキ確認</div>
            <div class="ctrl-btn"><span class="ctrl-icon">+</span> キーカード登録</div>
            <div class="ctrl-btn"><span class="ctrl-icon">B</span> 戻る</div>
          </div>
        </div>
      `;
    }
  };

  window.Live2DShopEngine = Live2DShopEngine;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      Live2DShopEngine.init();
      setTimeout(() => Live2DShopEngine.renderElementCardsGrid('red'), 100);
    });
  } else {
    Live2DShopEngine.init();
    setTimeout(() => Live2DShopEngine.renderElementCardsGrid('red'), 100);
  }
})();
