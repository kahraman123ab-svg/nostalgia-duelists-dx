// Booster Pack Opener & Shop with 60 FPS Reveal FX
(function () {
  let selectedFaction = "YUGIOH";
  let lastOpened = null; // { cards: [{ card, isNew, dust }], flipped: [bool...] }

  function rollRarity(mode) {
    const r = Math.random();
    if (mode === "mythic") {
      if (r < 0.25) return "MYTHIC";
      if (r < 0.55) return "LEGENDARY";
      if (r < 0.82) return "EPIC";
      return "RARE";
    }
    if (r < 0.12) return "MYTHIC";
    if (r < 0.30) return "LEGENDARY";
    if (r < 0.62) return "EPIC";
    return "RARE";
  }

  function openPack(mode, costGold = 0, useOwned = false) {
    const S = window.APP_STATE;
    if (useOwned) {
      if (S.packs <= 0) { window.AUDIO.sfx("error"); return; }
      S.packs -= 1;
    } else {
      if (S.gold < costGold) { window.AUDIO.sfx("error"); return; }
      S.gold -= costGold;
    }

    const pulls = [];
    for (let i = 0; i < 5; i++) {
      let rar = rollRarity(mode);
      const pool = window.CARDS.filter(c => {
        if (mode === "faction" && c.faction !== selectedFaction) return false;
        return c.rarity === rar;
      });
      const fallbackPool = mode === "faction" ? window.CARDS.filter(c => c.faction === selectedFaction) : window.CARDS;
      const pick = pool[Math.floor(Math.random() * pool.length)] || fallbackPool[Math.floor(Math.random() * fallbackPool.length)] || window.CARDS[0];
      const prevOwned = S.collection[pick.id] || 0;
      const res = window.STORE.addCardToCollection(pick.id, 1);
      pulls.push({ card: pick, isNew: prevOwned === 0 && res.added > 0, dustGained: res.dustGained });
    }

    S.stats.packsOpened += 1;
    window.STORE.checkAchievements();
    window.STORE.save();
    window.APP.updateTopBar();

    window.AUDIO.sfx("pack");
    const cx = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    window.RENDERER.fx.spawnBurst(cx, "#fbbf24", 36);
    window.RENDERER.fx.shake(8, 0.22);

    lastOpened = { cards: pulls, flipped: [false, false, false, false, false] };
    render();
  }

  function flipCard(idx) {
    if (!lastOpened || lastOpened.flipped[idx]) return;
    lastOpened.flipped[idx] = true;
    const item = lastOpened.cards[idx];
    const el = document.querySelector(`[data-pack-card="${idx}"]`);
    const rCol = window.STORE.RARITY_COLORS[item.card.rarity] || "#fff";
    if (["EPIC", "LEGENDARY", "MYTHIC"].includes(item.card.rarity)) {
      window.AUDIO.sfx("fanfare");
      window.RENDERER.fx.spawnBurst(el, rCol, 32);
      window.RENDERER.fx.shake(5, 0.15);
    } else {
      window.AUDIO.sfx("draw");
      window.RENDERER.fx.spawnBurst(el, rCol, 12);
    }
    render();
  }

  function flipAll() {
    if (!lastOpened) return;
    for (let i = 0; i < lastOpened.cards.length; i++) {
      lastOpened.flipped[i] = true;
    }
    window.AUDIO.sfx("fanfare");
    window.RENDERER.fx.spawnBurst({ x: window.innerWidth / 2, y: window.innerHeight / 2 }, "#c084fc", 35);
    render();
  }

  function render() {
    const root = document.getElementById("main-view");
    const T = window.I18N.T.bind(window.I18N);
    const R = window.RENDERER;
    const S = window.APP_STATE;

    root.innerHTML = `
      <div class="screen-wrap">
        <div class="screen-header">
          <div>
            <h2>${T("navPacks")}</h2>
            <div class="muted">🪙 ${S.gold} ${T("gold")} • ✨ ${S.dust} ${T("dust")} • 📦 ${S.packs} ${T("packs")}</div>
          </div>
          ${S.packs > 0 ? `<button class="px-btn px-btn-gold" onclick="window.UI_PACKS.openOwned()">📦 ${T("openOwnedPack")} (${S.packs})</button>` : ""}
        </div>

        <div class="packs-shop-grid">
          <div class="pack-offer pack-core">
            <div class="pack-art">📦</div>
            <h3>${T("packCoreName")}</h3>
            <p>${T("packCoreDesc")}</p>
            <button class="px-btn px-btn-gold" ${S.gold < 100 ? "disabled" : ""} onclick="window.UI_PACKS.buy('core', 100)">
              ${T("buyPack")} (🪙 100)
            </button>
          </div>

          <div class="pack-offer pack-faction" style="border-color:${window.STORE.FACTION_COLORS[selectedFaction]}">
            <div class="pack-art">🎴</div>
            <h3>${T("packFactionName")}</h3>
            <p>${T("packFactionDesc")}</p>
            <select class="px-select" onchange="window.UI_PACKS.setFaction(this.value)">
              ${window.STORE.FACTIONS.map(f => `<option value="${f}" ${f === selectedFaction ? "selected" : ""}>${window.I18N.factionName(f)}</option>`).join("")}
            </select>
            <button class="px-btn px-btn-gold" ${S.gold < 120 ? "disabled" : ""} onclick="window.UI_PACKS.buy('faction', 120)">
              ${T("buyPack")} (🪙 120)
            </button>
          </div>

          <div class="pack-offer pack-mythic">
            <div class="pack-art">💎</div>
            <h3>${T("packMythicName")}</h3>
            <p>${T("packMythicDesc")}</p>
            <button class="px-btn px-btn-gold" ${S.gold < 250 ? "disabled" : ""} onclick="window.UI_PACKS.buy('mythic', 250)">
              ${T("buyPack")} (🪙 250)
            </button>
          </div>
        </div>

        <!-- LIVE2D SHOP CLERK GREETING -->
        <div style="margin: 20px 0;">
          ${window.Live2DShopEngine ? window.Live2DShopEngine.renderShopClerkHTML('Hoş geldin şampiyon! Bugün kart vitrinimiz ışıl ışıl parlıyor. Nadir bir paket açmak ister misin?') : ''}
        </div>

        <!-- HAUTE COUTURE FASHION SHOP & SLEEVES -->
        <div class="fashion-shop-section">
          <div class="fashion-shop-title">
            <span>✨ HAUTE COUTURE MODA ATÖLYESİ (ÖZEL KENARLIKLAR & SLEEVES)</span>
          </div>
          <div style="font-size: 13px; color: #94a3b8; margin-bottom: 14px;">
            Altın dikişli, ipek dokulu, dantel işlemeli ve gökkuşağı folyolu özel kart kenarlıkları ile One Piece, Toriko ve Eyeshield 21 özel kart arkalıklarını satın alıp donatın!
          </div>

          <h4 style="color:#38bdf8;margin:10px 0 6px;">👗 Özel Kart Kenarlıkları (Fashion Frames)</h4>
          <div class="fashion-grid">
            ${(window.FASHION_ENGINE ? window.FASHION_ENGINE.frames : []).map(fr => {
              const unlocked = (S.unlockedCosmetics && S.unlockedCosmetics.frames && S.unlockedCosmetics.frames.includes(fr.id)) || fr.id === 'frame_gold_stitch';
              const isEquipped = S.settings && S.settings.activeFrame === fr.id;
              return `
                <div class="fashion-item-card">
                  <div class="fashion-preview-box ${fr.cssClass}" style="background: ${fr.previewColor};">
                    <span style="font-size:28px;">🎴</span>
                  </div>
                  <strong style="color:#f8fafc;font-size:14px;">${fr.name_tr}</strong>
                  <p style="font-size:11px;color:#94a3b8;margin:4px 0 8px;">${fr.desc_tr}</p>
                  ${isEquipped 
                    ? `<button class="px-btn px-btn-sm" style="background:#10b981;color:#fff;" disabled>Kuşanıldı ✓</button>`
                    : (unlocked 
                      ? `<button class="px-btn px-btn-sm px-btn-gold" onclick="window.FASHION_ENGINE.equipFrame('${fr.id}');window.UI_PACKS.render();">Kullan</button>`
                      : `<button class="px-btn px-btn-sm px-btn-gold" onclick="window.FASHION_ENGINE.buyItem('frame', '${fr.id}', ${fr.cost});window.UI_PACKS.render();">Satın Al (🪙 ${fr.cost})</button>`
                    )}
                </div>
              `;
            }).join('')}
          </div>

          <!-- BUDDYFIGHT OFFICIAL 127 SLEEVES FULL GALLERY -->
          <h4 style="color:#fef08a;margin:24px 0 8px;display:flex;align-items:center;justify-content:space-between;">
            <span>🚩 Future Card Buddyfight Resmi Sleeve Galerisi (Tüm Dünyalar & Bayraklar)</span>
            <span style="font-size:12px;color:#94a3b8;">127 Resmi Klonlanmış Sleeve</span>
          </h4>
          <div style="font-size:12px;color:#cbd5e1;margin-bottom:10px;">
            Dragon World, Darkness Dragon, Katana, Magic, Ancient, Dungeon, Hero, Star Dragon ve Lost World dahil tüm resmi Bushiroad bayrak ve karakter kart arkalıklarını seçip anında kuşanın:
          </div>
          <div class="fashion-grid" style="max-height: 480px; overflow-y: auto; padding-right: 6px; border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 12px; background: rgba(0,0,0,0.35);">
            ${(window.BUDDYFIGHT_SLEEVE_GALLERY || []).map(sl => {
              const isEquipped = S.settings && S.settings.activeSleeve === sl.id;
              return `
                <div class="fashion-item-card" style="padding: 8px;">
                  <div class="fashion-preview-box" style="background-image: url('${sl.art}'); background-size: contain; background-repeat: no-repeat; background-position: center; border: 1px solid #64748b; width: 85px; height: 120px;">
                  </div>
                  <strong style="color:#f8fafc;font-size:12px;line-height:1.2;margin-top:4px;">${sl.name}</strong>
                  ${sl.is_flag ? '<span style="font-size:10px;background:#b91c1c;color:#fff;padding:2px 6px;border-radius:4px;margin:3px 0;">DÜNYA BAYRAĞI</span>' : ''}
                  <div style="margin-top: auto; padding-top: 6px;">
                    ${isEquipped 
                      ? `<button class="px-btn px-btn-sm" style="background:#10b981;color:#fff;font-size:11px;" disabled>Kuşanıldı ✓</button>`
                      : `<button class="px-btn px-btn-sm px-btn-gold" style="font-size:11px;" onclick="window.FASHION_ENGINE.equipSleeve('${sl.id}');window.UI_PACKS.render();">Kullan</button>`
                    }
                  </div>
                </div>
              `;
            }).join("")}
          </div>

          <h4 style="color:#38bdf8;margin:20px 0 6px;">⚓ Tematik Kart Arkalıkları (Custom Sleeves)</h4>
          <div class="fashion-grid">
            ${(window.FASHION_ENGINE ? window.FASHION_ENGINE.sleeves : []).map(sl => {
              const unlocked = (S.unlockedCosmetics && S.unlockedCosmetics.sleeves && S.unlockedCosmetics.sleeves.includes(sl.id)) || sl.cost === 0;
              const isEquipped = (S.settings && S.settings.activeSleeve === sl.id) || (!S.settings.activeSleeve && sl.id === 'sleeve_classic_bf');
              return `
                <div class="fashion-item-card">
                  <div class="fashion-preview-box" style="background-image: url('${sl.art}'); border: 2px solid #e2e8f0;">
                  </div>
                  <strong style="color:#f8fafc;font-size:14px;">${sl.name_tr}</strong>
                  <p style="font-size:11px;color:#94a3b8;margin:4px 0 8px;">${sl.desc_tr}</p>
                  ${isEquipped 
                    ? `<button class="px-btn px-btn-sm" style="background:#10b981;color:#fff;" disabled>Kuşanıldı ✓</button>`
                    : (unlocked 
                      ? `<button class="px-btn px-btn-sm px-btn-gold" onclick="window.FASHION_ENGINE.equipSleeve('${sl.id}');window.UI_PACKS.render();">Kullan</button>`
                      : `<button class="px-btn px-btn-sm px-btn-gold" onclick="window.FASHION_ENGINE.buyItem('sleeve', '${sl.id}', ${sl.cost});window.UI_PACKS.render();">Satın Al (🪙 ${sl.cost})</button>`
                    )}
                </div>
              `;
            }).join('')}
          </div>
        </div>

        ${lastOpened ? `
          <div class="pack-reveal-stage">
            <div class="pack-reveal-head">
              <h3>${T("openPackBtn")}</h3>
              <button class="px-btn px-btn-sm px-btn-gold" onclick="window.UI_PACKS.flipAll()">✨ FLIP ALL</button>
            </div>
            <div class="pack-cards-row">
              ${lastOpened.cards.map((item, idx) => {
                const flipped = lastOpened.flipped[idx];
                const rCol = window.STORE.RARITY_COLORS[item.card.rarity];
                return `
                  <div class="pack-reveal-slot" data-pack-card="${idx}" onclick="window.UI_PACKS.flip(${idx})"
                       style="--rcol:${rCol}">
                    ${flipped
                      ? R.renderCardHtml(item.card, { size: "md" }) +
                        `<div class="pull-tag">${item.isNew ? '<span class="txt-gold">NEW!</span>' : (item.dustGained ? `<span class="txt-cyan">+${item.dustGained} ✨</span>` : '<span class="txt-green">+1</span>')}</div>`
                      : `<div class="pcard pcard-md pcard-facedown pack-unflipped" style="border-color:${rCol};box-shadow:0 0 18px ${rCol}">
                           <div class="pcard-back-sigil">★</div>
                           <div class="pcard-back-label">${window.I18N.rarityName(item.card.rarity)}</div>
                         </div>`}
                  </div>`;
              }).join("")}
            </div>
          </div>` : ""}
      </div>`;
  }

  window.UI_PACKS = {
    render,
    setFaction: (f) => { selectedFaction = f; render(); },
    buy: (mode, cost) => openPack(mode, cost, false),
    openOwned: () => openPack("core", 0, true),
    flip: flipCard,
    flipAll,
  };
})();
