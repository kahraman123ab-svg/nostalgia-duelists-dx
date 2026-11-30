// Campaign Boss Tower, Quick Duel Setup & Achievements Screen
(function () {
  let quickFaction = "BATTLE_SPIRITS";
  let quickDiff = "normal";
  let customAiDeckId = "AUTO";

  function launchBoss(bossId) {
    const boss = window.BOSSES.find(b => b.id === bossId);
    if (!boss) return;
    window.AUDIO.sfx("click");
    window.UI_DUEL.startDuel({
      aiName: window.I18N.bossName(boss),
      aiFaction: boss.faction,
      aiHp: boss.hp,
      aiDeckIds: boss.deckIds,
      bossObj: boss,
    });
  }

  function launchQuickDuel() {
    try {
      window.AUDIO.sfx("click");
      
      // Ensure active deck is valid
      const S = window.APP_STATE;
      let activeDeck = window.STORE.getActiveDeck();
      if (!activeDeck || !activeDeck.cardIds || activeDeck.cardIds.length === 0) {
        // Fallback to first available deck or auto-fill
        if (S.decks && S.decks.length > 0) {
          activeDeck = S.decks[0];
          S.activeDeckId = activeDeck.id;
          window.STORE.save();
        }
      }

      // If active deck has fewer than 20 cards, top it up from available cards so duel never hangs or fails!
      if (activeDeck && Array.isArray(activeDeck.cardIds) && activeDeck.cardIds.length < 20) {
        const fillPool = window.CARDS || [];
        while (activeDeck.cardIds.length < 24 && fillPool.length > 0) {
          activeDeck.cardIds.push(fillPool[Math.floor(Math.random() * Math.min(100, fillPool.length))].id);
        }
        window.STORE.save();
      }

      let aiDeckCards = [];
      let aiDeckName = `${window.I18N.factionName(quickFaction)} (${quickDiff.toUpperCase()})`;
      if (customAiDeckId && customAiDeckId !== "AUTO") {
        const chosen = S.decks.find(d => d.id === customAiDeckId);
        if (chosen && Array.isArray(chosen.cardIds) && chosen.cardIds.length > 0) {
          aiDeckCards = chosen.cardIds.slice();
          aiDeckName = `AI [${window.I18N.deckTitle(chosen)}]`;
        }
      }
      const pool = (window.CARDS || []).filter(c => c.faction === quickFaction);
      const maxAllowed = quickDiff === "easy"
        ? ["COMMON", "RARE"]
        : (quickDiff === "normal" ? ["COMMON", "RARE", "EPIC"] : ["EPIC", "LEGENDARY", "MYTHIC"]);
      let filtered = pool.filter(c => maxAllowed.includes(c.rarity));
      if (filtered.length < 8) filtered = pool;
      if (filtered.length === 0) filtered = window.CARDS || [];
      const deck = [];
      for (let i = 0; i < 24; i++) {
        const randCard = filtered[Math.floor(Math.random() * filtered.length)];
        deck.push(randCard ? randCard.id : (window.CARDS[0] ? window.CARDS[0].id : 1));
      }
      const aiHp = quickDiff === "hard" ? 120 : (quickDiff === "normal" ? 100 : 90);
      window.UI_DUEL.startDuel({
        aiName: aiDeckName,
        aiDeckIds: aiDeckCards.length >= 10 ? aiDeckCards : deck,
        aiFaction: quickFaction,
        aiHp,
        aiDeckIds: deck,
        difficulty: quickDiff,
        bossObj: null,
      });
    } catch (err) {
      console.error("launchQuickDuel Error:", err);
      // Hard fallback
      window.UI_DUEL.startDuel({
        aiName: "Eğitim Ustası",
        aiFaction: "BATTLE_SPIRITS",
        aiHp: 100,
        aiDeckIds: (window.CARDS || []).slice(0, 24).map(c => c.id),
        difficulty: "normal",
        bossObj: null
      });
    }
  }

  function renderCampaign() {
    const root = document.getElementById("main-view");
    const T = window.I18N.T.bind(window.I18N);
    const R = window.RENDERER;
    const S = window.APP_STATE;

    const renderAct = (actNum, titleKey) => {
      const list = window.BOSSES.filter(b => b.act === actNum);
      return `
        <div class="act-section">
          <h3 class="act-title">${T(titleKey)}</h3>
          <div class="boss-grid">
            ${list.map(b => {
              const wins = S.bossWins[b.id] || 0;
              return `
                <div class="boss-card" style="border-color:${window.STORE.FACTION_COLORS[b.faction]}">
                  <div class="boss-portrait" style="${R.bossPortraitStyle(b)}"></div>
                  <div class="boss-info">
                    <div class="boss-name">${R.escapeHtml(window.I18N.bossName(b))}</div>
                    <div class="boss-meta">
                      <span class="pill" style="border-color:${window.STORE.FACTION_COLORS[b.faction]}">${window.I18N.factionName(b.faction)}</span>
                      <span class="pill">♥ ${b.hp}</span>
                      ${wins > 0 ? `<span class="pill txt-green">✓ ${T("defeated")} x${wins}</span>` : ""}
                    </div>
                    <p class="boss-quote">"${R.escapeHtml(window.I18N.bossQuote(b))}"</p>
                    <div class="boss-reward">${T("reward")}: 🪙 ${b.rewardGold} + 📦 ${b.rewardPacks}</div>
                  </div>
                  <button class="px-btn px-btn-gold" onclick="window.UI_CAMPAIGN.launchBoss('${b.id}')">⚔️ ${T("challengeBoss")}</button>
                </div>`;
            }).join("")}
          </div>
        </div>`;
    };

    root.innerHTML = `
      <div class="screen-wrap">
        <div class="screen-header"><h2>${T("navCampaign")}</h2></div>
        ${renderAct(1, "act1")}
        ${renderAct(2, "act2")}
        ${renderAct(3, "act3")}
        ${renderAct(4, "act4")}
        ${renderAct(5, "act5")}
        ${renderAct(6, "act6")}
        ${renderAct(7, "act7")}
        ${renderAct(8, "act8")}
        ${renderAct(9, "act9")}
        ${renderAct(10, "act10")}
        ${renderAct(11, "act11")}
        ${renderAct(12, "act12")}
        ${renderAct(13, "act13")}
        ${renderAct(14, "act14")}
      </div>`;
  }

  function renderQuickDuel() {
    const root = document.getElementById("main-view");
    const T = window.I18N.T.bind(window.I18N);
    const S = window.APP_STATE;
    const activeDeck = window.STORE.getActiveDeck();

    root.innerHTML = `
      <div class="screen-wrap">
        <div class="screen-header"><h2>${T("quickDuelTitle")}</h2></div>
        <div class="quick-panel">
          <div class="qp-block">
            <label>👤 ${T("activeDeck")} (Senin Desten)</label>
            <select class="px-select" onchange="window.UI_CAMPAIGN.setActiveDeck(this.value)">
              ${S.decks.map(d => `<option value="${d.id}" ${d.id === S.activeDeckId ? "selected" : ""}>${d.universe ? "[" + d.universe + "] " : ""}${window.RENDERER.escapeHtml(window.I18N.deckTitle(d))} (${d.cardIds ? d.cardIds.length : (d.cards ? d.cards.length : 0)} Kart)</option>`).join("")}
            </select>
          </div>
          <div class="qp-block" style="border: 2px solid #38bdf8; background: linear-gradient(180deg, rgba(15,23,42,0.95), rgba(30,41,59,0.95)); padding: 12px; border-radius: 10px; margin: 12px 0; box-shadow: 0 4px 20px rgba(56,189,248,0.25);">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
              <label style="color:#38bdf8;font-weight:900;font-size:13px;display:flex;align-items:center;gap:6px;margin:0;">
                🎴 DESTE KILIFI (SLEEVE) SEÇ:
              </label>
              <span id="qp-sleeve-selected-name" style="font-size:11px;color:#fbbf24;font-weight:bold;">
                ${((window.BUDDYFIGHT_SLEEVE_GALLERY || []).find(sl => sl.id === ((S.settings && S.settings.activeSleeve) || 'bf_sleeve1')) || {}).name || 'Vol.1: Traditional backing card'}
              </span>
            </div>

            <!-- Horizontal Visual Scrolling Sleeve Selector -->
            <div style="display:flex;gap:10px;overflow-x:auto;padding:8px 4px 12px;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;">
              ${(window.BUDDYFIGHT_SLEEVE_GALLERY || []).map(sl => {
                const cur = (S.settings && S.settings.activeSleeve) || 'bf_sleeve1';
                const isSel = sl.id === cur;
                return `
                  <div onclick="window.UI_CAMPAIGN.onSleeveChanged('${sl.id}')"
                       style="flex:0 0 65px;scroll-snap-align:start;cursor:pointer;border-radius:6px;padding:4px;background:${isSel ? '#0284c7' : '#0f172a'};border:2px solid ${isSel ? '#fbbf24' : '#334155'};transform:${isSel ? 'scale(1.08)' : 'scale(1)'};transition:all 0.15s ease;text-align:center;">
                    <img src="${sl.art}" alt="${sl.name}" style="width:100%;height:85px;object-fit:cover;border-radius:4px;box-shadow:0 3px 8px rgba(0,0,0,0.8);">
                    <div style="font-size:9px;color:${isSel ? '#fff' : '#94a3b8'};font-weight:bold;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                      ${isSel ? '✓ SEÇİLİ' : sl.file.replace('.png','')}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
          <div class="qp-block">
            <label>🤖 Yapay Zekanın Destesi (AI Deste Seçimi):</label>
            <select class="px-select" onchange="window.UI_CAMPAIGN.setCustomAiDeck(this.value)" style="border: 2px solid #a855f7; background: #1e1b4b; color: #facc15; font-weight: bold;">
              <option value="AUTO" ${customAiDeckId === "AUTO" ? "selected" : ""}>⚡ Otomatik Akıllı Deste (Seçilen Fraksiyondan)</option>
              ${S.decks.map(d => `<option value="${d.id}" ${d.id === customAiDeckId ? "selected" : ""}>[AI Destesi] ${d.universe ? "[" + d.universe + "] " : ""}${window.RENDERER.escapeHtml(window.I18N.deckTitle(d))}</option>`).join("")}
            </select>
          </div>
          <div class="qp-block">
            <label>${T("chooseOppFaction")}</label>
            <div class="faction-pick-grid">
              ${window.STORE.FACTIONS.map(f => `
                <button class="px-btn ${quickFaction === f ? "px-btn-gold" : ""}" style="border-left:5px solid ${window.STORE.FACTION_COLORS[f]}"
                        onclick="window.UI_CAMPAIGN.setQuickFaction('${f}')">
                  ${window.I18N.factionName(f)}
                </button>`).join("")}
            </div>
          </div>
          <div class="qp-block">
            <label>${T("chooseDifficulty")}</label>
            <div class="diff-pick-row">
              <button class="px-btn ${quickDiff === "easy" ? "px-btn-gold" : ""}" onclick="window.UI_CAMPAIGN.setQuickDiff('easy')">${T("diffEasy")}</button>
              <button class="px-btn ${quickDiff === "normal" ? "px-btn-gold" : ""}" onclick="window.UI_CAMPAIGN.setQuickDiff('normal')">${T("diffNormal")}</button>
              <button class="px-btn ${quickDiff === "hard" ? "px-btn-gold" : ""}" onclick="window.UI_CAMPAIGN.setQuickDiff('hard')">${T("diffHard")}</button>
            </div>
          </div>
          <div class="qp-actions">
            <button class="px-btn px-btn-lg px-btn-gold"  onclick="window.UI_CAMPAIGN.launchQuick()">
              ⚔️ ${T("startDuel")}
            </button>
          </div>
        </div>
      </div>`;
  }

  function renderAchievements() {
    const root = document.getElementById("main-view");
    const T = window.I18N.T.bind(window.I18N);
    const S = window.APP_STATE;
    const lang = window.I18N.lang;

    root.innerHTML = `
      <div class="screen-wrap">
        <div class="screen-header">
          <h2>${T("navAchievements")}</h2>
          <div class="muted">${Object.keys(S.unlockedAchievements).length} / ${window.ACHIEVEMENTS.length}</div>
        </div>
        <div class="ach-grid">
          ${window.ACHIEVEMENTS.map(a => {
            const done = !!S.unlockedAchievements[a.id];
            return `
              <div class="ach-card ${done ? "ach-done" : ""}">
                <div class="ach-icon">${a.icon}</div>
                <div class="ach-body">
                  <div class="ach-title">${lang === "tr" ? a.tr : a.en}</div>
                  <div class="ach-desc">${lang === "tr" ? a.desc_tr : a.desc_en}</div>
                </div>
                <div class="ach-reward">${done ? "✓" : `🪙 ${a.rewardGold}`}</div>
              </div>`;
          }).join("")}
        </div>
      </div>`;
  }

  window.UI_CAMPAIGN = {
    renderCampaign,
    renderQuickDuel,
    renderAchievements,
    launchBoss,
    launchQuick: launchQuickDuel,
    setQuickFaction: (f) => { quickFaction = f; window.AUDIO.sfx("click"); renderQuickDuel(); },
    setQuickDiff: (d) => { quickDiff = d; window.AUDIO.sfx("click"); renderQuickDuel(); },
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
      window.AUDIO.sfx('click');
      renderQuickDuel();
    },
    setActiveDeck: (id) => { window.APP_STATE.activeDeckId = id; window.STORE.save(); renderQuickDuel(); },
    setCustomAiDeck: (id) => { customAiDeckId = id; window.AUDIO.sfx("click"); renderQuickDuel(); },
  };
})();
