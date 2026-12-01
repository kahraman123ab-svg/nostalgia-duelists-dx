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


  // ============ DESTE ACILISI (Shopier satin alma sonrasi) ============
  // NDX_SHOP DECKS'teki her deste icin gercek kart havuzu tanimi.
  // Kart verisi VDISK chunk'larindan, code oneki + isim eslesmesiyle secilir.
  var DECK_POOLS = {
    garga: {
      ad: "NDX Impact Destesi",
      test: function (c) {
        var n = String(c.name_en || "");
        var k = String(c.code || "");
        return /Gargantua|Impact/i.test(n) || k.indexOf("TD01/") === 0 || k.indexOf("BT01/") === 0;
      },
      limit: 52
    },
    lost: {
      ad: "NDX Lost Dimension Destesi",
      test: function (c) {
        var n = String(c.name_en || "");
        return /Lost|Dimension|Chaos/i.test(n);
      },
      limit: 30
    },
    anniversary: {
      ad: "NDX 10. Yil Koleksiyon Seti",
      // 10th/* resmi 10. yil seti + tum "Re:B" / "Re:S" yeniden basimlar
      test: function (c) {
        return String(c.code || "").indexOf("10th/") === 0 || /"Re:[BS]"/.test(String(c.name_en || ""));
      },
      limit: 60
    },
    vol3: {
      ad: "NDX Vol.3 Yukseltme Paketi (50 TL)",
      test: function (c) {
        var k = String(c.code || "");
        return k.indexOf("DZ-") === 0 || k.indexOf("D-BT") === 0 || k.indexOf("D-CBT") === 0;
      },
      limit: 10
    },
    buddy_again: {
      ad: "NDX Test Urunu (1 TL)",
      test: function (c) { return String(c.code || "").indexOf("DZ-TB01/") === 0; },
      limit: 10
    }
  };

  function desteHavuzu(key) {
    var P = DECK_POOLS[key];
    if (!P || !window.CARDS) return [];
    var out = [];
    for (var i = 0; i < window.CARDS.length && out.length < P.limit * 4; i++) {
      var c = window.CARDS[i];
      if (!c) continue;
      var bf = c.faction === "BUDDYFIGHT" || String(c.universe || "").indexOf("Buddyfight") >= 0;
      if (!bf) continue;
      try { if (P.test(c)) out.push(c); } catch (e) {}
    }
    return out;
  }

  function renderDeckOpen(key) {
    var SHOP = window.NDX_SHOP;
    var d = SHOP && SHOP.DECKS ? SHOP.DECKS.filter(function (x) { return x.key === key; })[0] : null;
    if (!d) return;

    var havuz = desteHavuzu(key);
    if (!havuz.length) {
      alert(d.name + " icin kart havuzu bulunamadi. Lutfen destek ekibine bildirin.");
      return;
    }

    // Karistir ve ilk N karti al
    var kopya = havuz.slice();
    for (var i = kopya.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = kopya[i]; kopya[i] = kopya[j]; kopya[j] = t;
    }
    var secilen = kopya.slice(0, Math.min(d.cards, kopya.length));

    // ENVANTERE EKLE (premium kartlar artik gercekten ACILIYOR)
    var S = window.APP_STATE;
    var yeni = 0, toz = 0;
    secilen.forEach(function (c) {
      var once = (S.collection && S.collection[c.id]) || 0;
      var r = window.STORE.addCardToCollection(c.id, 1);
      if (once === 0 && r.added > 0) yeni++;
      toz += r.dustGained || 0;
    });

    if (S.stats) S.stats.packsOpened = (S.stats.packsOpened || 0) + 1;
    window.STORE.checkAchievements();
    window.STORE.save();
    if (window.APP && window.APP.updateTopBar) window.APP.updateTopBar();

    // Animasyon + ses
    try {
      window.AUDIO.sfx("fanfare");
      if (window.RENDERER && window.RENDERER.fx) {
        window.RENDERER.fx.spawnBurst({ x: window.innerWidth / 2, y: window.innerHeight / 2 }, "#fbbf24", 60);
        window.RENDERER.fx.shake(8, 0.3);
      }
    } catch (e) {}

    // Acilis ekranini goster
    var eski = document.getElementById("ndx-deck-open");
    if (eski) eski.remove();
    var kat = document.createElement("div");
    kat.id = "ndx-deck-open";
    kat.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(4,7,18,.96);overflow:auto;padding:24px;display:flex;flex-direction:column;align-items:center;gap:14px;font-family:system-ui,sans-serif";

    var kartHTML = secilen.map(function (c, idx) {
      var g = c.art ? window.RENDERER.playmatAssetUrl(c.art) : (c.remoteArt || "");
      var yedek = (window.RENDERER && window.RENDERER.buddyfightFallback) ? window.RENDERER.buddyfightFallback(c) : "";
      return '<div style="width:120px;text-align:center">' +
        '<img src="' + g + '" data-remote="' + (c.remoteArt || "") + '" ' +
        'onerror="if(this.dataset.remote&&!this.dataset.tried){this.dataset.tried=\'1\';this.src=this.dataset.remote;}else{this.onerror=null;this.src=\'' + yedek + '\';}" ' +
        'style="width:120px;height:168px;object-fit:cover;border-radius:8px;border:2px solid ' +
        (window.STORE.RARITY_COLORS[c.rarity] || "#444") + '" loading="lazy">' +
        '<div style="font-size:9px;color:#cbd5e1;margin-top:3px;line-height:1.2">' + String(c.name_en || "").slice(0, 22) + '</div>' +
        '</div>';
    }).join("");

    kat.innerHTML =
      '<h2 style="color:#fbbf24;margin:8px 0 0;font-size:26px">' + d.name + ' ACILDI</h2>' +
      '<div style="color:#94a3b8;font-size:14px">' + secilen.length + ' kart envanterine eklendi' +
      (yeni ? ' &middot; <b style="color:#34d399">' + yeni + ' YENI</b>' : '') +
      (toz ? ' &middot; ' + toz + ' toz' : '') + '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;max-width:1100px">' + kartHTML + '</div>' +
      '<button onclick="document.getElementById(\'ndx-deck-open\').remove()" ' +
      'style="margin:16px 0 30px;padding:12px 34px;background:#fbbf24;color:#111;border:0;border-radius:10px;font-weight:800;font-size:16px;cursor:pointer">TAMAM</button>';

    document.body.appendChild(kat);
  }

  // Oyun kodu seridi — musteri kopyalayip Shopier not alanina yapistirsin
  function kodSeridi() {
    var kod = "";
    try {
      if (window.NDX_SHOP && window.NDX_SHOP.getCode) kod = window.NDX_SHOP.getCode();
    } catch (e) {}
    if (!kod) return "";
    return '<div id="ndx-code-strip" style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;' +
        'background:linear-gradient(135deg,#1e293b,#0f172a);border:2px solid #fbbf24;border-radius:12px;' +
        'padding:14px 20px;margin:0 0 18px">' +
      '<div style="font-size:13px;color:#94a3b8;line-height:1.35">' +
        '<b style="color:#fbbf24;font-size:15px">OYUN KODUN</b><br>' +
        'Satın alırken Shopier <b>sipariş notu</b> alanına bu kodu yapıştır.' +
      '</div>' +
      '<code id="game-code" style="font-family:ui-monospace,monospace;font-size:20px;font-weight:800;' +
        'letter-spacing:2px;color:#fde047;background:#020617;padding:8px 16px;border-radius:8px;' +
        'border:1px solid #475569;user-select:all">' + kod + '</code>' +
      '<button onclick="navigator.clipboard.writeText(document.getElementById(\'game-code\').textContent);' +
        'this.textContent=\'KOPYALANDI ✓\';this.style.background=\'#22c55e\';setTimeout(()=>{this.textContent=\'KOPYALA\';this.style.background=\'#fbbf24\'},1800)" ' +
        'style="padding:10px 22px;background:#fbbf24;color:#111;border:0;border-radius:8px;' +
        'font-weight:800;font-size:14px;cursor:pointer">KOPYALA</button>' +
      '</div>';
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

        ${kodSeridi()}

        <div class="packs-shop-grid">
          ${(window.NDX_SHOP ? window.NDX_SHOP.renderDeckCards(S) : "")}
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
    renderDeckOpen: renderDeckOpen,
    DECK_POOLS: DECK_POOLS,
  };
})();
