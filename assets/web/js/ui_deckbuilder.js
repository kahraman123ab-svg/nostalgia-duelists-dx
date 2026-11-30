// Deck Builder with Mana Curve, Validation & Import/Export
(function () {
  const PAGE_SIZE = 36;
  let editingDeckId = null;
  let activeTab = "pool";
  function switchTab(t) { activeTab = t; render(); }
  let draftCardIds = [];
  let draftName = "";
  let filters = { q: "", faction: "ALL", civ: "ALL", type: "ALL", race: "ALL", bf_world: "ALL", page: 0 };

  function ensureDraft() {
    const decks = window.APP_STATE.decks;
    if (!editingDeckId || !decks.find(d => d.id === editingDeckId)) {
      const active = window.STORE.getActiveDeck() || decks[0];
      editingDeckId = active.id;
      draftCardIds = active.cardIds.slice();
      draftName = window.I18N.deckTitle(active);
    }
  }

  function loadDeck(deckId) {
    const d = window.APP_STATE.decks.find(x => x.id === deckId);
    if (!d) return;
    editingDeckId = d.id;
    draftCardIds = d.cardIds.slice();
    draftName = window.I18N.deckTitle(d);
    window.AUDIO.sfx("click");
    render();
  }

  function countInDeck(cardId) {
    let n = 0;
    const targetStr = String(cardId);
    for (const id of draftCardIds) if (String(id) === targetStr) n++;
    return n;
  }

  function maxAllowed(card) {
    const owned = window.STORE.getOwnedCount(card.id);
    const ruleMax = window.STORE.getMaxCopyRule(card);
    return Math.min(owned, ruleMax);
  }

  function addCard(cardId) {
    const c = window.CARDS_BY_ID[cardId];
    if (!c) return;
    if (draftCardIds.length >= 200) { window.AUDIO.sfx("error"); return; }
    if (countInDeck(cardId) >= maxAllowed(c)) { window.AUDIO.sfx("error"); return; }
    draftCardIds.push(cardId);
    window.AUDIO.sfx("draw");
    render();
  }

  function removeCard(cardId) {
    const targetStr = String(cardId);
    let idx = -1;
    for (let i = draftCardIds.length - 1; i >= 0; i--) {
      if (String(draftCardIds[i]) === targetStr) {
        idx = i;
        break;
      }
    }
    if (idx < 0) return;
    draftCardIds.splice(idx, 1);
    window.AUDIO.sfx("click");
    render();
  }

  
  function buildRaceTemplateDeck(raceCode) {
    if (!raceCode || raceCode === "ALL") return;
    const raceObj = (window.STORE.RACES || []).find(r => r.code === raceCode);
    if (!raceObj) return;
    
    // Find all cards matching this race
    const raceCards = window.CARDS.filter(c => c.raceCode === raceCode && window.STORE.getOwnedCount(c.id) > 0);
    if (raceCards.length === 0) {
      alert("Bu ırka ait sahip olunan kart bulunamadı.");
      return;
    }
    
    draftCardIds = [];
    draftName = (raceObj.icon || "🛡️") + " " + raceObj.label_tr + " Destesi";
    
    // Sort cards by rarity and cost to construct a balanced competitive deck
    const sorted = raceCards.slice().sort((a, b) => {
      const rarityWeight = { MYTHIC: 4, LEGENDARY: 3, EPIC: 2, RARE: 1, COMMON: 0 };
      const rwA = rarityWeight[a.rarity] || 0;
      const rwB = rarityWeight[b.rarity] || 0;
      return rwB - rwA || (a.cost - b.cost);
    });
    
    // Fill up to 30-36 cards
    for (const c of sorted) {
      if (draftCardIds.length >= 32) break;
      const maxC = maxAllowed(c);
      const want = Math.min(maxC, (c.rarity === "MYTHIC" || c.rarity === "LEGENDARY") ? 2 : 3);
      for (let i = 0; i < want && draftCardIds.length < 32; i++) {
        draftCardIds.push(c.id);
      }
    }
    
    // If fewer than 24, fill with synergistic creatures / spells of the same race
    if (draftCardIds.length < 24) {
      for (const c of sorted) {
        if (draftCardIds.length >= 24) break;
        while (draftCardIds.length < 24 && countInDeck(c.id) < maxAllowed(c)) {
          draftCardIds.push(c.id);
        }
      }
    }
    
    filters.race = raceCode;
    window.AUDIO.sfx("draw");
    saveDraft();
    render();
  }

  function autoFill() {
    const pool = window.CARDS.filter(c => {
      if (filters.bf_world && filters.bf_world !== "ALL") {
        if (c.bf_world !== filters.bf_world) return false;
      }
      if (filters.universe && filters.universe !== "ALL") {
        const uTarget = String(filters.universe).toLowerCase();
        const cUniv = String(c.universe || "").toLowerCase();
        if (cUniv !== uTarget && !cUniv.includes(uTarget)) return false;
      }
      if (filters.faction !== "ALL" && c.faction !== filters.faction) return false;
      if (filters.race !== "ALL" && c.raceCode !== filters.race) return false;
      return window.STORE.getOwnedCount(c.id) > 0;
    });
    const shuffled = pool.slice().sort(() => Math.random() - 0.5);
    for (const c of shuffled) {
      if (draftCardIds.length >= 24) break;
      while (draftCardIds.length < 24 && countInDeck(c.id) < maxAllowed(c)) {
        draftCardIds.push(c.id);
      }
    }
    // If single franchise has < 24 cards, round out with remaining owned cards
    if (draftCardIds.length < 24) {
      const rest = window.CARDS.filter(c => window.STORE.getOwnedCount(c.id) > 0).sort(() => Math.random() - 0.5);
      for (const c of rest) {
        if (draftCardIds.length >= 24) break;
        while (draftCardIds.length < 24 && countInDeck(c.id) < maxAllowed(c)) {
          draftCardIds.push(c.id);
        }
      }
    }
    window.AUDIO.sfx("fanfare");
    render();
  }

  function saveDeck(setActive = false) {
    if (draftCardIds.length < 20 || draftCardIds.length > 200) {
      window.AUDIO.sfx("error");
      alert(window.I18N.T("deckRules"));
      return;
    }
    const existing = window.APP_STATE.decks.find(d => d.id === editingDeckId);
    if (existing) {
      existing.cardIds = draftCardIds.slice();
      existing.name = draftName.trim() || window.I18N.deckTitle(existing);
    }
    if (setActive) {
      window.APP_STATE.activeDeckId = editingDeckId;
    }
    window.STORE.save();
    window.AUDIO.sfx("fanfare");
    render();
  }

  function createNewDeck() {
    const id = "custom_" + Date.now();
    const name = window.I18N.lang === "tr" ? `Özel Deste ${window.APP_STATE.decks.length + 1}` : `Custom Deck ${window.APP_STATE.decks.length + 1}`;
    window.APP_STATE.decks.push({
      id,
      name,
      faction: "BATTLE_SPIRITS",
      cardIds: [],
      isStarter: false,
    });
    editingDeckId = id;
    draftCardIds = [];
    draftName = name;
    window.STORE.save();
    window.AUDIO.sfx("click");
    render();
  }

  function deleteDeck() {
    if (window.APP_STATE.decks.length <= 1) { window.AUDIO.sfx("error"); return; }
    window.APP_STATE.decks = window.APP_STATE.decks.filter(d => d.id !== editingDeckId);
    if (window.APP_STATE.activeDeckId === editingDeckId) {
      window.APP_STATE.activeDeckId = window.APP_STATE.decks[0].id;
    }
    editingDeckId = null;
    window.STORE.save();
    window.AUDIO.sfx("slash");
    render();
  }

  function exportCode() {
    const payload = btoa(JSON.stringify({ n: draftName, c: draftCardIds }));
    navigator.clipboard?.writeText(payload).catch(() => {});
    prompt(window.I18N.T("exportCode"), payload);
  }

  function importCode() {
    const raw = prompt(window.I18N.T("importCode"));
    if (!raw) return;
    try {
      const parsed = JSON.parse(atob(raw.trim()));
      if (Array.isArray(parsed.c) && parsed.c.length >= 1) {
        draftCardIds = parsed.c.filter(id => window.CARDS_BY_ID[id]).slice(0, 40);
        if (parsed.n) draftName = String(parsed.n).slice(0, 40);
        window.AUDIO.sfx("fanfare");
        render();
      }
    } catch (e) {
      window.AUDIO.sfx("error");
    }
  }

  function render() {
    ensureDraft();
    const root = document.getElementById("main-view");
    const T = window.I18N.T.bind(window.I18N);
    const R = window.RENDERER;
    const S = window.APP_STATE;

    // Pool filter
    const q = filters.q.trim().toLowerCase();
    const pool = window.CARDS.filter(c => {
      if (window.STORE.getOwnedCount(c.id) <= 0) return false;
      if (filters.universe && filters.universe !== "ALL") {
        const uTarget = String(filters.universe).toLowerCase();
        const cUniv = String(c.universe || "").toLowerCase();
        if (cUniv !== uTarget && !cUniv.includes(uTarget)) return false;
      }
      if (filters.faction !== "ALL" && c.faction !== filters.faction) return false;
      if (filters.race !== "ALL" && c.raceCode !== filters.race) return false;
      if (filters.civ !== "ALL") {
        const hasCiv = Array.isArray(c.bsCivs) ? c.bsCivs.includes(filters.civ) : (c.bsCiv === filters.civ);
        if (!hasCiv) return false;
      }
      if (filters.type !== "ALL" && c.type !== filters.type) return false;
      if (filters.race !== "ALL" && c.raceCode !== filters.race) return false;
      if (q) {
        const searchCorpus = `${c.name || ""} ${c.name_tr || ""} ${c.name_en || ""} ${c.name_jp || ""} ${c.code || ""} ${c.universe || ""} ${c.race || ""} ${c.raceLabel_tr || ""} ${c.tribe || ""} ${c.subtype || ""} ${c.civLabel_tr || ""} ${c.civLabel_en || ""} ${c.effect || ""} ${c.effect_tr || ""} ${c.effect_en || ""}`.toLowerCase();
        if (!searchCorpus.includes(q)) return false;
      }
      return true;
    });
    const totalPages = Math.max(1, Math.ceil(pool.length / PAGE_SIZE));
    if (filters.page >= totalPages) filters.page = totalPages - 1;
    const slice = pool.slice(filters.page * PAGE_SIZE, (filters.page + 1) * PAGE_SIZE);

    // Group draft cards
    const counts = {};
    for (const id of draftCardIds) counts[id] = (counts[id] || 0) + 1;
    const uniqueDeckCards = Object.keys(counts)
      .map(id => ({ card: window.CARDS_BY_ID[id] || window.CARDS_BY_ID[String(id)] || window.CARDS_BY_ID[Number(id)], qty: counts[id] }))
      .filter(x => x.card)
      .sort((a, b) => a.card.cost - b.card.cost || a.card.id - b.card.id);

    // Mana Curve
    const curve = [0, 0, 0, 0, 0, 0, 0]; // 1..6, 7+
    for (const id of draftCardIds) {
      const c = window.CARDS_BY_ID[id];
      if (c) curve[Math.min(6, Math.max(0, c.cost - 1))]++;
    }
    const maxCurve = Math.max(1, ...curve);

    const isActive = S.activeDeckId === editingDeckId;
    const validLen = draftCardIds.length >= 20 && draftCardIds.length <= 200;

    root.innerHTML = `
      <div class="screen-wrap deckbuilder-wrap">
        <div class="screen-header">
          <div>
            <h2>${T("navDeckBuilder")}</h2>
            <div class="muted">${T("deckRules")}</div>
          </div>
          <div class="deck-top-controls">
            <div style="display:flex;align-items:center;gap:8px;margin:6px 0;padding:6px 10px;background:#0f172a;border:1.5px solid #38bdf8;border-radius:6px;">
                <img id="db-sleeve-preview" src="${(window.FASHION_ENGINE && window.FASHION_ENGINE.getActiveSleeveArt()) || 'assets/sleeves/Sleeve1.png'}" 
                     style="width:36px;height:50px;object-fit:cover;border-radius:3px;border:1.5px solid #fbbf24;">
                <div style="flex:1;">
                  <div style="font-size:11px;color:#38bdf8;font-weight:900;">🎴 DESTEYE KILIF (SLEEVE) SEÇ:</div>
                  <select class="px-select" style="width:100%;font-size:12px;background:#090d16;color:#fff;border:1px solid #64748b;"
                          onchange="window.UI_DECKS.onSleeveChanged(this.value)">
                    ${(window.BUDDYFIGHT_SLEEVE_GALLERY || []).map(sl => {
                      const cur = (window.APP_STATE.settings && window.APP_STATE.settings.activeSleeve) || 'bf_sleeve1';
                      return `<option value="${sl.id}" ${sl.id === cur ? 'selected' : ''}>${sl.name}</option>`;
                    }).join('')}
                  </select>
                </div>
              </div>
              <select class="px-select" onchange="window.UI_DECKS.loadDeck(this.value)">
              ${S.decks.map(d => `<option value="${d.id}" ${d.id === editingDeckId ? "selected" : ""}>${R.escapeHtml(window.I18N.deckTitle(d))} ${d.id === S.activeDeckId ? "★" : ""} (${d.cardIds.length})</option>`).join("")}
            </select>
            <button class="px-btn px-btn-sm" onclick="window.UI_DECKS.createNewDeck()">+ ${T("newDeck")}</button>
            <button class="px-btn px-btn-sm" onclick="window.UI_DECKS.exportCode()">📋 ${T("exportCode")}</button>
            <button class="px-btn px-btn-sm" onclick="window.UI_DECKS.importCode()">📥 ${T("importCode")}</button>
          </div>
        </div>

        <!-- MOBILE TAB SWITCHER: NO COMPRESSION, CLEAN SEPARATION -->
        <div class="deckbuilder-split">
          <!-- LEFT: CARD POOL -->
          <div class="db-pool-pane">
            <!-- BUDDYFIGHT OFFICIAL ALL-WORLDS FLAG TEMPLATE SELECTOR -->
        <div class="db-buddyfight-worlds-bar" style="margin-bottom: 12px; background: rgba(15, 23, 42, 0.9); padding: 10px 14px; border-radius: 12px; border: 1px solid rgba(234, 179, 8, 0.4);">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
            <span style="font-weight: 800; font-size: 13px; color: #fef08a; text-shadow: 0 0 10px #ca8a04;">
              🚩 BUDDYFIGHT DÜNYALAR ŞABLONU (TÜM EVRENLERİN KARTLARI DÜNYALARA ATANDI)
            </span>
            <span style="font-size: 11px; color: #94a3b8;">130.000 Kart Sistematik Atama</span>
          </div>
          <div class="db-universe-chips-bar" style="display: flex; gap: 8px; overflow-x: auto; padding-bottom: 4px;">
            <button class="db-chip ${!filters.bf_world || filters.bf_world === 'ALL' ? 'is-active' : ''}" 
                    style="background: #334155; color: #fff;" onclick="window.UI_DECKS.setFilter('bf_world', 'ALL')">
              🌐 TÜM DÜNYALAR
            </button>
            <button class="db-chip ${filters.bf_world === 'Dragon World' ? 'is-active' : ''}" 
                    style="background: linear-gradient(135deg, #b91c1c, #991b1b); color: #fff; border: 1px solid #f87171;" 
                    onclick="window.UI_DECKS.setFilter('bf_world', 'Dragon World')">
              🐉 Dragon World (Ejderler & Ateş)
            </button>
            <button class="db-chip ${filters.bf_world === 'Darkness Dragon World' ? 'is-active' : ''}" 
                    style="background: linear-gradient(135deg, #4c1d95, #3b0764); color: #fff; border: 1px solid #c084fc;" 
                    onclick="window.UI_DECKS.setFilter('bf_world', 'Darkness Dragon World')">
              💀 Darkness Dragon World (Vampir & Gölge)
            </button>
            <button class="db-chip ${filters.bf_world === 'Magic World' ? 'is-active' : ''}" 
                    style="background: linear-gradient(135deg, #0284c7, #0369a1); color: #fff; border: 1px solid #38bdf8;" 
                    onclick="window.UI_DECKS.setFilter('bf_world', 'Magic World')">
              🪄 Magic World (Büyü & Simya)
            </button>
            <button class="db-chip ${filters.bf_world === 'Katana World' ? 'is-active' : ''}" 
                    style="background: linear-gradient(135deg, #15803d, #166534); color: #fff; border: 1px solid #4ade80;" 
                    onclick="window.UI_DECKS.setFilter('bf_world', 'Katana World')">
              🗡️ Katana World (Ninja & Samuray)
            </button>
            <button class="db-chip ${filters.bf_world === 'Danger World' ? 'is-active' : ''}" 
                    style="background: linear-gradient(135deg, #c2410c, #9a3412); color: #fff; border: 1px solid #fb923c;" 
                    onclick="window.UI_DECKS.setFilter('bf_world', 'Danger World')">
              ⚔️ Danger World (Vahşi Savaşçılar)
            </button>
            <button class="db-chip ${filters.bf_world === 'Ancient World' ? 'is-active' : ''}" 
                    style="background: linear-gradient(135deg, #854d0e, #713f12); color: #fff; border: 1px solid #facc15;" 
                    onclick="window.UI_DECKS.setFilter('bf_world', 'Ancient World')">
              🦕 Ancient World (Dinozor & Titan)
            </button>
            <button class="db-chip ${filters.bf_world === 'Dungeon World' ? 'is-active' : ''}" 
                    style="background: linear-gradient(135deg, #0f766e, #115e59); color: #fff; border: 1px solid #2dd4bf;" 
                    onclick="window.UI_DECKS.setFilter('bf_world', 'Dungeon World')">
              🏰 Dungeon World (Maceracı & Şövalye)
            </button>
            <button class="db-chip ${filters.bf_world === 'Hero World' ? 'is-active' : ''}" 
                    style="background: linear-gradient(135deg, #e11d48, #be123c); color: #fff; border: 1px solid #fb7185;" 
                    onclick="window.UI_DECKS.setFilter('bf_world', 'Hero World')">
              🦸 Hero World (Süper Kahramanlar)
            </button>
            <button class="db-chip ${filters.bf_world === 'Star Dragon World' ? 'is-active' : ''}" 
                    style="background: linear-gradient(135deg, #4338ca, #3730a3); color: #fff; border: 1px solid #818cf8;" 
                    onclick="window.UI_DECKS.setFilter('bf_world', 'Star Dragon World')">
              ⭐ Star Dragon World (Uzay & Kozmik)
            </button>
            <button class="db-chip ${filters.bf_world === 'Lost World' ? 'is-active' : ''}" 
                    style="background: linear-gradient(135deg, #18181b, #09090b); color: #fff; border: 1px solid #ef4444;" 
                    onclick="window.UI_DECKS.setFilter('bf_world', 'Lost World')">
              🕳️ Lost World (Kaos & Boyut Yırtığı)
            </button>
          </div>
        </div>

        <!-- PROMINENT UNIVERSE & CATEGORY CHIPS (MOBILE FRIENDLY) -->
        <div class="db-universe-chips-bar">
          <button class="db-chip ${!filters.universe || filters.universe === 'ALL' ? 'is-active' : ''}" onclick="window.UI_DECKS.setFilter('universe', 'ALL')">
            🌌 TÜM EVRENLER (${window.CARDS ? window.CARDS.length : '19.4K+'})
          </button>
          <button class="db-chip" style="background: linear-gradient(135deg, #ea580c, #c2410c); color: #fff; border: 1px solid #fed7aa;" onclick="window.UI_DECKS.setFilter('universe', 'Katekyo Hitman Reborn!')">
            🔥 Katekyo Hitman Reborn! CCG
          </button>
          <button class="db-chip" style="background: linear-gradient(135deg, #ec4899, #be185d); color: #fff; border: 1px solid #fbcfe8;" onclick="window.UI_DECKS.setFilter('universe', 'WIXOSS')">
            ✨ WIXOSS
          </button>
          <button class="db-chip" style="background: linear-gradient(135deg, #e11d48, #9f1239); color: #fff; border: 1px solid #fecdd3;" onclick="window.UI_DECKS.setFilter('universe', 'Build Divide')">
            ⚔️ Build Divide (1.087+ Kart)
          </button>
          <button class="db-chip" style="background: linear-gradient(135deg, #8b5cf6, #6d28d9); color: #fff; border: 1px solid #ddd6fe;" onclick="window.UI_DECKS.setFilter('universe', 'Force of Will')">
            📜 Force of Will
          </button>
          <button class="db-chip" style="background: linear-gradient(135deg, #06b6d4, #0e7490); color: #fff; border: 1px solid #a5f3fc;" onclick="window.UI_DECKS.setFilter('universe', 'Shadowverse')">
            🔮 Shadowverse
          </button>
          <button class="db-chip" style="background: linear-gradient(135deg, #f97316, #c2410c); color: #fff; border: 1px solid #fed7aa;" onclick="window.UI_DECKS.setFilter('universe', 'DIGIMON')">
            🦖 Digimon TCG
          </button>
          <button class="db-chip chip-beyblade ${filters.universe === 'BEYBLADE' ? 'is-active' : ''}" onclick="window.UI_DECKS.setFilter('universe', 'BEYBLADE')">
            🌀 Beyblade (279 Bit Beast)
          </button>
          <button class="db-chip ${filters.universe === 'Bakugan' || filters.universe === 'BAKUGAN' ? 'is-active' : ''}" style="background: linear-gradient(135deg, #ef4444, #b91c1c); color: #fff; border: 1px solid #fca5a5;" onclick="window.UI_DECKS.setFilter('universe', 'Bakugan')">
            🔴 Bakugan (317 Vestroia Canavarı)
          </button>
          <button class="db-chip ${filters.universe === 'Zatch Bell' || filters.universe === 'ZATCH_BELL' ? 'is-active' : ''}" style="background: linear-gradient(135deg, #eab308, #ca8a04); color: #fff; border: 1px solid #fef08a;" onclick="window.UI_DECKS.setFilter('universe', 'Zatch Bell')">
            ⚡ Zatch Bell (891 Büyü Kitabı Kartı)
          </button>
          <button class="db-chip ${filters.universe && filters.universe.toLowerCase().includes('toriko') ? 'is-active' : ''}" style="background: linear-gradient(135deg, #f97316, #c2410c); color: #fff; border: 1px solid #fed7aa;" onclick="window.UI_DECKS.setFilter('universe', 'Toriko')">
            🍖 Toriko (1.247 Gurme Avcısı)
          </button>
          <button class="db-chip chip-danmachi ${filters.universe === 'DANMACHI' ? 'is-active' : ''}" onclick="window.UI_DECKS.setFilter('universe', 'DANMACHI')">
            🗡️ DanMachi (50 Karakter)
          </button>
          <button class="db-chip chip-onepiece ${filters.universe === 'ONE_PIECE' ? 'is-active' : ''}" onclick="window.UI_DECKS.setFilter('universe', 'ONE_PIECE')">
            🏴‍☠️ One Piece (1.457 Karakter)
          </button>
          <button class="db-chip chip-opm ${filters.universe === 'ONE_PUNCH_MAN' ? 'is-active' : ''}" onclick="window.UI_DECKS.setFilter('universe', 'ONE_PUNCH_MAN')">
            👊 One Punch Man (78 Karakter)
          </button>
          <button class="db-chip chip-iruma ${filters.universe === 'IRUMA_KUN' ? 'is-active' : ''}" onclick="window.UI_DECKS.setFilter('universe', 'IRUMA_KUN')">
            😈 Iruma-kun (55 Karakter)
          </button>
          <button class="db-chip chip-foodwars ${filters.universe === 'FOOD_WARS' ? 'is-active' : ''}" onclick="window.UI_DECKS.setFilter('universe', 'FOOD_WARS')">
            🍳 Food Wars (1.072 Kart)
          </button>
          <button class="db-chip chip-magi ${filters.universe === 'MAGI' ? 'is-active' : ''}" onclick="window.UI_DECKS.setFilter('universe', 'MAGI')">
            🔮 Magi Labyrinth (37 Kart)
          </button>
          <button class="db-chip chip-fairytail ${filters.universe === 'FAIRY_TAIL' ? 'is-active' : ''}" onclick="window.UI_DECKS.setFilter('universe', 'FAIRY_TAIL')">
            🧚 Fairy Tail (225 Kart)
          </button>
          <button class="db-chip chip-sea ${filters.universe === 'SEA_CREATURES' ? 'is-active' : ''}" onclick="window.UI_DECKS.setFilter('universe', 'SEA_CREATURES')">
            🌊 Deniz Canlıları (100 Kart)
          </button>
          <button class="db-chip chip-dragonball ${filters.universe === 'DRAGON_BALL' ? 'is-active' : ''}" onclick="window.UI_DECKS.setFilter('universe', 'DRAGON_BALL')">
            🐉 Dragon Ball (1.050 Kart)
          </button>
          <button class="db-chip chip-mha ${filters.universe === 'MY_HERO_ACADEMIA' ? 'is-active' : ''}" onclick="window.UI_DECKS.setFilter('universe', 'MY_HERO_ACADEMIA')">
            💥 My Hero Academia (600 Kart)
          </button>
        </div>
        <div class="filter-bar">
              <input id="db-search-input" class="px-input" type="text" value="${R.escapeHtml(filters.q)}" placeholder="${T("searchPlaceholder")}"
                     oninput="window.UI_DECKS.onSearch(this.value)">
              <select class="px-select" onchange="window.UI_DECKS.setFilter('universe', this.value)" style="border: 2px solid #00e5a8; background: #0f172a; color: #fff; font-weight: bold; font-size: 14px; padding: 6px 10px;">
                <option value="ALL">🌌 TÜM EVRENLER (${window.CARDS ? window.CARDS.length.toLocaleString() : '19.7K+'})</option>
                <option value="Katekyo Hitman Reborn!" ${filters.universe === 'Katekyo Hitman Reborn!' ? 'selected' : ''}>🔥 Katekyo Hitman Reborn! CCG</option>
                <option value="WIXOSS" ${filters.universe === 'WIXOSS' ? 'selected' : ''}>✨ WIXOSS TCG</option>
                <option value="Build Divide" ${filters.universe === 'Build Divide' ? 'selected' : ''}>⚔️ Build Divide TCG (1.087+ Kart)</option>
                <option value="Force of Will" ${filters.universe === 'Force of Will' ? 'selected' : ''}>📜 Force of Will TCG</option>
                <option value="Shadowverse" ${filters.universe === 'Shadowverse' ? 'selected' : ''}>🔮 Shadowverse TCG</option>
                <option value="DIGIMON" ${filters.universe === 'DIGIMON' ? 'selected' : ''}>🦖 Digimon TCG (1.190+ Kart)</option>
                <option value="BEYBLADE" ${filters.universe === 'BEYBLADE' ? 'selected' : ''}>🌀 Beyblade (279 Kutsal Canavar & Bit Beast)</option>
                <option value="Bakugan" ${filters.universe === 'Bakugan' || filters.universe === 'BAKUGAN' ? 'selected' : ''}>🔴 Bakugan (317 Vestroia & Küre Canavarı)</option>
                <option value="Zatch Bell" ${filters.universe === 'Zatch Bell' || filters.universe === 'ZATCH_BELL' ? 'selected' : ''}>⚡ Zatch Bell! The Card Battle (891 Kart)</option>
                <option value="MAGI" ${filters.universe === 'MAGI' ? 'selected' : ''}>🔮 Magi: The Labyrinth of Magic (37 Kart)</option>
                <option value="DANMACHI" ${filters.universe === 'DANMACHI' ? 'selected' : ''}>🗡️ DanMachi (50 Karakter)</option>
                <option value="ONE_PIECE" ${filters.universe === 'ONE_PIECE' ? 'selected' : ''}>🏴‍☠️ One Piece (1.457 Karakter)</option>
                <option value="ONE_PUNCH_MAN" ${filters.universe === 'ONE_PUNCH_MAN' ? 'selected' : ''}>👊 One Punch Man (78 Karakter)</option>
                <option value="IRUMA_KUN" ${filters.universe === 'IRUMA_KUN' ? 'selected' : ''}>😈 Iruma-kun (55 Karakter)</option>
                <option value="FOOD_WARS" ${filters.universe === 'FOOD_WARS' ? 'selected' : ''}>🍳 Food Wars (1.072 Kart)</option>
                <option value="FAIRY_TAIL" ${filters.universe === 'FAIRY_TAIL' ? 'selected' : ''}>🧚 Fairy Tail (225 Kart)</option>
                <option value="SEA_CREATURES" ${filters.universe === 'SEA_CREATURES' ? 'selected' : ''}>🌊 Deniz Canlıları (100 Kart)</option>
                <option value="DRAGON_BALL" ${filters.universe === 'DRAGON_BALL' ? 'selected' : ''}>🐉 Dragon Ball Super (1.050 Kart)</option>
                <option value="MY_HERO_ACADEMIA" ${filters.universe === 'MY_HERO_ACADEMIA' ? 'selected' : ''}>💥 My Hero Academia (600 Kart)</option>
              </select>
              <select class="px-select" onchange="window.UI_DECKS.setFilter('faction', this.value)">
                <option value="ALL">${T("allFactions")}</option>
                ${window.STORE.FACTIONS.map(f => `<option value="${f}" ${filters.faction === f ? "selected" : ""}>${window.I18N.factionName(f)}</option>`).join("")}
              </select>
              <select class="px-select" onchange="window.UI_DECKS.setFilter('civ', this.value)">
                <option value="ALL">${T("allCivs")}</option>
                ${(window.STORE.CIVS || []).map(cv => `<option value="${cv}" ${filters.civ === cv ? "selected" : ""}>${window.I18N.civName(cv)}</option>`).join("")}
              </select>
              <select class="px-select" onchange="window.UI_DECKS.setFilter('type', this.value)">
                <option value="ALL">${T("allTypes")}</option>
                ${window.STORE.TYPES.map(t => `<option value="${t}" ${filters.type === t ? "selected" : ""}>${window.I18N.typeName(t)}</option>`).join("")}
              </select>
              <select class="px-select px-select-race" onchange="window.UI_DECKS.setFilter('race', this.value)" style="border: 1px solid #a855f7; background: #1e1b4b; color: #f3e8ff; font-weight: bold;">
                <option value="ALL">🧬 ${T("allRaces")}</option>
                ${(window.STORE.RACES || []).map(r => `<option value="${r.code}" ${filters.race === r.code ? "selected" : ""}>${r.icon} ${r.label_tr}</option>`).join("")}
              </select>
            </div>
            <!-- QUICK RACE TEMPLATES CAROUSEL -->
            <div class="race-templates-bar" style="display: flex; gap: 6px; overflow-x: auto; padding: 6px 2px; margin-bottom: 8px; border-bottom: 1px solid #334155;">
              <span style="font-size: 11px; color: #a855f7; display: flex; align-items: center; white-space: nowrap; font-weight: bold;">🧬 Irk Şablonu:</span>
              ${(window.STORE.RACES || []).map(r => `
                <button class="px-btn px-btn-xs" style="white-space: nowrap; font-size: 10px; padding: 2px 8px; background: ${filters.race === r.code ? '#7c3aed' : '#1e293b'}; border: 1px solid ${filters.race === r.code ? '#c084fc' : '#475569'}; color: #fff;"
                        onclick="window.UI_DECKS.applyRaceTemplate('${r.code}')" title="${r.desc_tr}">
                  ${r.icon} ${r.label_tr}
                </button>
              `).join("")}
            </div>
            <div class="pager-bar">
              <button class="px-btn px-btn-xs" ${filters.page === 0 ? "disabled" : ""} onclick="window.UI_DECKS.setPage(${filters.page - 1})">◀</button>
              <span>${filters.page + 1} / ${totalPages} (${pool.length})</span>
              <button class="px-btn px-btn-xs" ${filters.page >= totalPages - 1 ? "disabled" : ""} onclick="window.UI_DECKS.setPage(${filters.page + 1})">▶</button>
            </div>
            <div class="db-pool-grid">
              ${slice.map(c => {
                const inDeck = countInDeck(c.id);
                const max = maxAllowed(c);
                return `
                  <div class="db-card-slot" onclick="window.UI_DECKS.addCard('${c.id}')">
                    ${R.renderCardHtml(c, { size: "sm", dim: inDeck >= max, ownedCount: max })}
                    ${inDeck > 0 ? `<div class="db-in-deck">${inDeck}/${max}</div>` : ""}
                  </div>`;
              }).join("")}
            </div>
          </div>

          <!-- RIGHT: CURRENT DECK -->
          <div class="db-deck-pane">
            <input class="px-input" type="text" value="${R.escapeHtml(draftName)}" oninput="window.UI_DECKS.setDraftName(this.value)">
            <div class="deck-count-row">
              <span class="${validLen ? "txt-green" : "txt-red"}"><b>${draftCardIds.length}</b> / 20-200</span>
              ${isActive ? `<span class="pill txt-gold">★ ${T("activeDeck")}</span>` : ""}
            </div>
            <div class="mana-curve">
              ${curve.map((cnt, i) => `
                <div class="curve-col">
                  <div class="curve-bar" style="height:${Math.round((cnt / maxCurve) * 44)}px"></div>
                  <span class="curve-val">${cnt}</span>
                  <span class="curve-lbl">${i === 6 ? "7+" : i + 1}</span>
                </div>`).join("")}
            </div>
            <div class="deck-actions-row">
              <button class="px-btn px-btn-xs" onclick="window.UI_DECKS.autoFill()">⚡ ${T("autoFill")}</button>
              <button class="px-btn px-btn-xs px-btn-danger" onclick="window.UI_DECKS.clearDeck()">🗑 ${T("clearDeck")}</button>
            </div>
            <div class="deck-list-scroll">
              ${uniqueDeckCards.map(({ card, qty }) => `
                <div class="deck-list-item" style="border-left:4px solid ${window.STORE.FACTION_COLORS[card.faction]}"
                     onclick="window.UI_DECKS.removeCard('${card.id}')">
                  <span class="dl-cost">${card.cost}</span>
                  <span class="dl-name">${R.escapeHtml(window.I18N.cardName(card))}</span>
                  <span class="dl-qty">x${qty}</span>
                </div>`).join("")}
            </div>
            <div class="deck-save-row">
              <button class="px-btn px-btn-gold" ${!validLen ? "disabled" : ""} onclick="window.UI_DECKS.saveDeck(true)">💾 ${T("saveDeck")} & ${T("setActiveDeck")}</button>
              <button class="px-btn px-btn-sm px-btn-danger" onclick="window.UI_DECKS.deleteDeck()">${T("deleteDeck")}</button>
            </div>
          </div>
        </div>
      </div>`;
  }

  window.UI_DECKS = {
    render,
    loadDeck,
    onSleeveChanged: (sleeveId) => {
      const sleeves = window.BUDDYFIGHT_SLEEVE_GALLERY || [];
      const item = sleeves.find(s => s.id === sleeveId);
      const art = item ? item.art : 'assets/sleeves/Sleeve1.png';
      if (!window.APP_STATE.settings) window.APP_STATE.settings = {};
      window.APP_STATE.settings.activeSleeve = sleeveId;
      window.APP_STATE.settings.activeSleeveArt = art;
      if (window.STORE) {
        window.STORE.activeSleeve = sleeveId;
        window.STORE.activeSleeveArt = art;
        window.STORE.save();
      }
      const prev = document.getElementById('db-sleeve-preview');
      if (prev) prev.src = art;
      window.AUDIO.sfx('click');
    },
    addCard,
    removeCard,
    autoFill,
    applyRaceTemplate: (code) => { filters.race = code; filters.page = 0; render(); },
    buildRaceTemplateDeck,
    buildRaceTemplate: (code) => buildRaceTemplateDeck(code),
    generateDeckWithAI,
    clearDeck: () => { draftCardIds = []; window.AUDIO.sfx("click"); render(); },
    saveDeck,
    switchTab,
    createNewDeck,
    deleteDeck,
    exportCode,
    importCode,
    setDraftName: (v) => { draftName = v; },
    onSearch: (v) => {
      window.__DB_SEARCH_FOCUSED__ = true;
      const el = document.getElementById("db-search-input");
      if (el) window.__DB_CURSOR_POS__ = el.selectionStart;
      filters.q = v;
      filters.page = 0;
      clearTimeout(window.__DB_SEARCH_TIMER__);
      window.__DB_SEARCH_TIMER__ = setTimeout(() => {
        render();
      }, 150);
    },
    setFilter: (k, v) => { filters[k] = v; filters.page = 0; render(); },
    setPage: (p) => { filters.page = Math.max(0, p); render(); },
  };
})();
  function generateDeckWithAI() {
    const input = document.getElementById("ai-deck-prompt-input");
    const promptText = input ? input.value.trim() : "";
    if (!promptText) {
      alert("Lütfen yapay zekaya nasıl bir deste istediğinizi yazın!\nÖrnek: 'bana korsan kartları kur', 'karanlık ejderhalar', 'inazuma futbol takımı'");
      return;
    }

    if (!window.AI_DECK_ARCHITECT) {
      alert("AI Deck Architect motoru yükleniyor...");
      return;
    }

    const result = window.AI_DECK_ARCHITECT.composeDeckFromPrompt(promptText, window.CARDS);
    if (!result || !result.cardIds || result.cardIds.length === 0) {
      alert("Bu temaya uygun kart bulunamadı!");
      return;
    }

    // Apply to current deck and immediately save & activate it
    draftCardIds = result.cardIds;
    draftName = result.name;
    const nameInput = document.getElementById("deck-name-input");
    if (nameInput) nameInput.value = draftName;

    // Immediately save and set as active deck so Duel starts without hanging
    const existing = window.APP_STATE.decks.find(d => d.id === editingDeckId);
    if (existing) {
      existing.cardIds = draftCardIds.slice();
      existing.name = draftName;
    }
    window.APP_STATE.activeDeckId = editingDeckId;
    window.STORE.save();

    if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx("fanfare");
    if (window.UI_DUEL && window.UI_DUEL.showPlaymatToast) {
      window.UI_DUEL.showPlaymatToast(`🤖 AI DESTE KURDU: ${result.cardIds.length} Kart!`);
    } else {
      alert(`🤖 YAPAY ZEKA DESTEYİ KURDU!\n"${promptText}" için ${result.cardIds.length} adet mükemmel kart seçildi ve destenize yüklendi!`);
    }
    render();
  }




  window.UI_DECKBUILDER = window.UI_DECKS;
  window.generateDeckWithAI = window.UI_DECKS.generateDeckWithAI;
