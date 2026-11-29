// Real Official Card Archive, Codex & Full-Scan Inspector
(function () {
  const PAGE_SIZE = 48;
  let filters = {
    q: "",
    faction: "ALL",
    civ: "ALL",
    type: "ALL",
    rarity: "ALL",
    batch: "ALL",
    cost: "ALL",
    ownedOnly: false,
    page: 0,
  };

  function getFilteredCards() {
    const q = filters.q.trim().toLowerCase();
    const res = [];
    for (const c of window.CARDS) {
      if (filters.faction !== "ALL" && c.faction !== filters.faction) continue;
      if (filters.civ !== "ALL") {
        const hasCiv = Array.isArray(c.bsCivs) ? c.bsCivs.includes(filters.civ) : (c.bsCiv === filters.civ);
        if (!hasCiv) continue;
      }
      if (filters.type !== "ALL" && c.type !== filters.type) continue;
      if (filters.rarity !== "ALL" && c.rarity !== filters.rarity) continue;
      if (filters.batch !== "ALL" && (c.batch || "LUCIFER") !== filters.batch) continue;
      if (filters.cost !== "ALL") {
        if (filters.cost === "7+" && c.cost < 7) continue;
        else if (filters.cost !== "7+" && c.cost !== Number(filters.cost)) continue;
      }
      if (filters.ownedOnly && window.STORE.getOwnedCount(c.id) === 0) continue;
      if (q) {
        const hay = `${c.name || ""} ${c.name_tr || ""} ${c.name_en || ""} ${c.name_jp || ""} ${c.effect || ""} ${c.effect_tr || ""} ${c.effect_en || ""} ${c.code || ""} ${c.race || ""} ${c.tribe || ""} ${c.universe || ""}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      res.push(c);
    }
    return res;
  }

  function inspectCard(cardId) {
    const c = window.CARDS_BY_ID[cardId];
    if (!c) return;
    window.AUDIO.sfx("click");
    const T = window.I18N.T.bind(window.I18N);
    const R = window.RENDERER;
    const owned = window.APP_STATE.collection[c.id] || 0;
    const maxCopy = window.STORE.getMaxCopyRule(c);
    const canCraft = owned < maxCopy && window.APP_STATE.dust >= c.craft;
    const canDisenchant = owned > 0;

    const modal = document.getElementById("modal-root");
    modal.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this)this.remove()">
        <div class="modal-box modal-inspect">
          <div class="inspect-left">
            <div class="fullscan-box">
              <img id="inspect-main-img" class="fullscan-img" src="${R.escapeHtml(R.playmatAssetUrl(c.fullArt || c.art) || R.buddyfightFallback(c))}"
                   data-remote="${R.escapeHtml(c.remoteFullArt || c.remoteArt || "")}"
                   onerror="if(this.dataset.remote&&!this.dataset.tried){this.dataset.tried=1;this.src=this.dataset.remote;}else if(window.RENDERER&&window.RENDERER.buddyfightFallback){this.onerror=null;this.src=window.RENDERER.buddyfightFallback(${c.id});}"
                   alt="${R.escapeHtml(window.I18N.cardName(c))}">
            </div>
            ${(Array.isArray(c.altArts) && c.altArts.length > 1) ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;justify-content:center">${c.altArts.map((fa, i) => `<button class="px-btn px-btn-xs" onclick="const im=document.getElementById('inspect-main-img');if(im){im.dataset.tried='';im.dataset.remote='${R.escapeHtml(fa.remote || '')}';im.src='${R.escapeHtml(R.playmatAssetUrl(fa.art) || '')}';}">${R.escapeHtml(fa.label || ('Face ' + (i+1)))}</button>`).join("")}</div>` : ""}
          </div>
          <div class="inspect-right">
            <div class="modal-head">
              <div>
                <h3>${R.escapeHtml(window.I18N.cardName(c))}</h3>
                ${c.name_jp ? `<div class="inspect-jp">${R.escapeHtml(c.name_jp)} • ${R.escapeHtml(c.name_en)}</div>` : ""}
              </div>
              <button class="px-btn px-btn-sm" onclick="document.getElementById('modal-root').innerHTML=''">✕</button>
            </div>
            <div class="inspect-meta">
              <span class="pill">${R.escapeHtml(c.code)}</span>
              <span class="pill" style="border-color:${window.STORE.FACTION_COLORS[c.faction]}">${R.escapeHtml(c.universe)}</span>
              ${(Array.isArray(c.bsCivs) && c.bsCivs.length) ? c.bsCivs.map(cv => `<span class="pill" style="border-color:${window.STORE.CIV_COLORS[cv] || "#94a3b8"}">${R.escapeHtml(window.I18N.civName(cv))}</span>`).join("") : ""}
              <span class="pill" style="border-color:${window.STORE.RARITY_COLORS[c.rarity]}">${window.I18N.rarityName(c.rarity)}</span>
              <span class="pill">${R.escapeHtml(c.subtype || window.I18N.typeName(c.type))}</span>
            </div>
            ${c.type === "CREATURE" ? `<div class="inspect-meta" style="margin-top:6px"><span class="pill">⚔ ATK: <b>${R.fmtStat(c.atk)}</b></span><span class="pill">★ CRIT: <b>${c.crit || 1}</b></span><span class="pill">🛡 DEF: <b>${R.fmtStat(c.def ?? c.hp)}</b></span><span class="pill">💎 ${c.cost}</span></div>` : `<div class="inspect-meta" style="margin-top:6px"><span class="pill">💎 ${c.cost}</span></div>`}
            ${c.origStats ? `<div class="inspect-orig-stats">📜 ${R.escapeHtml(c.origStats)}</div>` : ""}
            <p class="inspect-effect">${R.escapeHtml(window.I18N.cardEffect(c))}</p>
            <p class="inspect-lore">"${R.escapeHtml(window.I18N.cardLore(c))}"</p>
            <div class="inspect-owned">
              ${T("owned")}: <b>${owned} / ${maxCopy}</b>
              ${window.APP_STATE.creativeMode ? `<span class="pill txt-gold">${T("creativeMode")}</span>` : ""}
            </div>
            <div class="inspect-actions">
              <button class="px-btn px-btn-gold" ${!canCraft ? "disabled" : ""} onclick="window.UI_CODEX.craft(${c.id})">
                ✨ ${T("craft")} (${c.craft} ${T("dust")})
              </button>
              <button class="px-btn px-btn-danger" ${!canDisenchant ? "disabled" : ""} onclick="window.UI_CODEX.disenchant(${c.id})">
                🔨 ${T("disenchant")} (+${c.dust} ${T("dust")})
              </button>
            </div>
          </div>
        </div>
      </div>`;
  }

  function craft(cardId) {
    const c = window.CARDS_BY_ID[cardId];
    if (!c) return;
    const cur = window.APP_STATE.collection[cardId] || 0;
    const maxCopy = window.STORE.getMaxCopyRule(c);
    if (cur >= maxCopy || window.APP_STATE.dust < c.craft) {
      window.AUDIO.sfx("error");
      return;
    }
    window.APP_STATE.dust -= c.craft;
    window.APP_STATE.collection[cardId] = cur + 1;
    window.AUDIO.sfx("fanfare");
    window.STORE.checkAchievements();
    window.STORE.save();
    window.APP.updateTopBar();
    inspectCard(cardId);
    renderGridOnly();
  }

  function disenchant(cardId) {
    const c = window.CARDS_BY_ID[cardId];
    if (!c) return;
    const cur = window.APP_STATE.collection[cardId] || 0;
    if (cur <= 0) return;
    if (cur === 1) delete window.APP_STATE.collection[cardId];
    else window.APP_STATE.collection[cardId] = cur - 1;
    window.APP_STATE.dust += c.dust;
    window.AUDIO.sfx("slash");
    window.STORE.save();
    window.APP.updateTopBar();
    inspectCard(cardId);
    renderGridOnly();
  }

  function renderGridOnly() {
    const list = getFilteredCards();
    const total = window.CARDS.length;
    const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    if (filters.page >= totalPages) filters.page = totalPages - 1;
    const slice = list.slice(filters.page * PAGE_SIZE, (filters.page + 1) * PAGE_SIZE);

    const grid = document.getElementById("codex-grid");
    const pager = document.getElementById("codex-pager");
    const countEl = document.getElementById("codex-count");
    if (countEl) countEl.textContent = `${list.length} / ${total}`;

    if (grid) {
      grid.innerHTML = slice.map(c => {
        const owned = window.STORE.getOwnedCount(c.id);
        return `
          <div class="codex-item" onclick="window.UI_CODEX.inspect(${c.id})">
            ${window.RENDERER.renderCardHtml(c, { size: "md", dim: owned === 0, ownedCount: owned })}
          </div>`;
      }).join("");
    }
    if (pager) {
      pager.innerHTML = `
        <button class="px-btn px-btn-sm" ${filters.page === 0 ? "disabled" : ""} onclick="window.UI_CODEX.setPage(${filters.page - 1})">◀</button>
        <span>${filters.page + 1} / ${totalPages}</span>
        <button class="px-btn px-btn-sm" ${filters.page >= totalPages - 1 ? "disabled" : ""} onclick="window.UI_CODEX.setPage(${filters.page + 1})">▶</button>
      `;
    }
  }

  function render() {
    const root = document.getElementById("main-view");
    const T = window.I18N.T.bind(window.I18N);
    const S = window.APP_STATE;
    const total = window.CARDS.length;
    const uniqueOwned = Object.keys(S.collection).length;

    root.innerHTML = `
      <div class="screen-wrap">
        <div class="screen-header">
          <div>
            <h2>${T("navCodex")} <span id="codex-count" class="pill">${total}</span></h2>
            <div class="muted">${T("cardsCollected")}: <b>${uniqueOwned} / ${total}</b></div>
          </div>
          <label class="toggle-chip">
            <input type="checkbox" ${S.creativeMode ? "checked" : ""} onchange="window.UI_CODEX.toggleCreative(this.checked)">
            <span>${T("creativeMode")}</span>
          </label>
        </div>

        <div class="filter-bar">
          <input id="codex-q" class="px-input" type="text" value="${window.RENDERER.escapeHtml(filters.q)}"
                 placeholder="${T("searchPlaceholder")}" oninput="window.UI_CODEX.onSearch(this.value)">
          <select class="px-select" onchange="window.UI_CODEX.setFilter('faction', this.value)">
            <option value="ALL">${T("allFactions")}</option>
            ${window.STORE.FACTIONS.map(f => `<option value="${f}" ${filters.faction === f ? "selected" : ""}>${window.I18N.factionName(f)}</option>`).join("")}
          </select>
          <select class="px-select" onchange="window.UI_CODEX.setFilter('civ', this.value)">
            <option value="ALL">${T("allCivs")}</option>
            ${(window.STORE.CIVS || []).map(cv => `<option value="${cv}" ${filters.civ === cv ? "selected" : ""}>${window.I18N.civName(cv)}</option>`).join("")}
          </select>
          <select class="px-select" onchange="window.UI_CODEX.setFilter('type', this.value)">
            <option value="ALL">${T("allTypes")}</option>
            ${window.STORE.TYPES.map(t => `<option value="${t}" ${filters.type === t ? "selected" : ""}>${window.I18N.typeName(t)}</option>`).join("")}
          </select>
          <select class="px-select" onchange="window.UI_CODEX.setFilter('rarity', this.value)">
            <option value="ALL">${T("allRarities")}</option>
            ${window.STORE.RARITIES.map(r => `<option value="${r}" ${filters.rarity === r ? "selected" : ""}>${window.I18N.rarityName(r)}</option>`).join("")}
          </select>
          <select class="px-select" onchange="window.UI_CODEX.setFilter('batch', this.value)">
            <option value="ALL">${T("allBatches")} (${total})</option>
            ${(() => {
              const counts = {};
              for (const c of window.CARDS) {
                const b = c.batch || "LUCIFER";
                counts[b] = (counts[b] || 0) + 1;
              }
              const order = Object.keys(counts).sort((a, b) => {
                const pa = a.startsWith("VDISK_") ? 0 : (a === "GREEN_HAIR" ? 1 : (a === "LUCIFER" ? 2 : 3));
                const pb = b.startsWith("VDISK_") ? 0 : (b === "GREEN_HAIR" ? 1 : (b === "LUCIFER" ? 2 : 3));
                return pa !== pb ? pa - pb : a.localeCompare(b);
              });
              return order.map(b => `<option value="${b}" ${filters.batch === b ? "selected" : ""}>${window.RENDERER.escapeHtml(window.I18N.batchLabel(b, counts[b]))}</option>`).join("");
            })()}
          </select>
          <select class="px-select" onchange="window.UI_CODEX.setFilter('cost', this.value)">
            <option value="ALL">${T("allCosts")}</option>
            ${[1,2,3,4,5,6].map(n => `<option value="${n}" ${filters.cost === String(n) ? "selected" : ""}>${n} Mana</option>`).join("")}
            <option value="7+" ${filters.cost === "7+" ? "selected" : ""}>7+ Mana</option>
          </select>
          <label class="toggle-chip">
            <input type="checkbox" ${filters.ownedOnly ? "checked" : ""} onchange="window.UI_CODEX.setFilter('ownedOnly', this.checked)">
            <span>${T("ownedOnly")}</span>
          </label>
        </div>

        <div id="codex-pager" class="pager-bar"></div>
        <div id="codex-grid" class="codex-grid"></div>
      </div>`;
    renderGridOnly();
  }

  window.UI_CODEX = {
    render,
    inspect: inspectCard,
    craft,
    disenchant,
    onSearch: (v) => {
      filters.q = v;
      filters.page = 0;
      clearTimeout(window.__CDX_SEARCH_TIMER__);
      window.__CDX_SEARCH_TIMER__ = setTimeout(() => {
        renderGridOnly();
      }, 150);
    },
    setFilter: (k, v) => { filters[k] = v; filters.page = 0; window.AUDIO.sfx("click"); renderGridOnly(); },
    setPage: (p) => { filters.page = Math.max(0, p); window.AUDIO.sfx("click"); renderGridOnly(); },
    toggleCreative: (on) => { window.APP_STATE.creativeMode = on; window.STORE.save(); renderGridOnly(); },
  };
})();
