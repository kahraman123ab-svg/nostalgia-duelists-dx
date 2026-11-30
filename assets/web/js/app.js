// Main Application Router, Hub & Global Settings Controller
(function () {
  let currentRoute = "hub";
  let lastVdiskStatus = null;
  let vdiskDismissedLevel = "";

  async function refreshVdiskStatus() {
    const elPill = document.getElementById("top-vdisk");
    const elBanner = document.getElementById("vdisk-warn-banner");
    const isOffline = location.protocol === "file:" || !!window.__IS_SINGLEFILE__;
    if (isOffline) {
      if (elPill) elPill.textContent = "💾 OFFLINE";
      if (elBanner) elBanner.style.display = "none";
      return null;
    }
    try {
      const resp = await fetch("/api/vdisk-status", { cache: "no-store" });
      if (!resp.ok) return null;
      const st = await resp.json();
      lastVdiskStatus = st;
      if (elPill) {
        const ovTxt = st.overflowMB > 0 ? `+${Math.round(st.overflowMB)}M` : "+16G";
        elPill.textContent = `💾 ${Math.round(st.cachedMB)}/${st.maxVdiskMB}M (${ovTxt})`;
        elPill.title = `RAM: ${st.cachedMB}/${st.maxVdiskMB} MB | 16 GB Taşma (/var/tmp): ${st.overflowMB || 0}/${st.maxOverflowMB || 16384} MB`;
        elPill.classList.remove("res-pill-warn", "res-pill-full");
        if (st.status === "FULL") elPill.classList.add("res-pill-full");
        else if (st.status === "WARNING") elPill.classList.add("res-pill-warn");
      }
      if (elBanner) {
        if (st.status !== "OK" && vdiskDismissedLevel !== st.status) {
          const isTr = window.I18N.lang !== "en";
          const msg = isTr ? (st.warning_tr || "") : (st.warning_en || "");
          elBanner.classList.toggle("is-full", st.status === "FULL");
          elBanner.innerHTML = `<span>${window.RENDERER.escapeHtml(msg)}</span><button class="px-btn px-btn-xs" onclick="window.APP.dismissVdiskWarn('${st.status}')">✕</button>`;
          elBanner.style.display = "flex";
        } else if (st.status === "OK") {
          elBanner.style.display = "none";
          vdiskDismissedLevel = "";
        }
      }
      return st;
    } catch (e) {
      return null;
    }
  }

  function dismissVdiskWarn(lvl) {
    vdiskDismissedLevel = lvl;
    const elBanner = document.getElementById("vdisk-warn-banner");
    if (elBanner) elBanner.style.display = "none";
  }

  function updateTopBar() {
    const T = window.I18N.T.bind(window.I18N);
    const S = window.APP_STATE;
    const elGold = document.getElementById("top-gold");
    const elDust = document.getElementById("top-dust");
    const elPacks = document.getElementById("top-packs");
    const elCol = document.getElementById("top-col");
    if (elGold) elGold.textContent = `🪙 ${S.gold}`;
    if (elDust) elDust.textContent = `✨ ${S.dust}`;
    if (elPacks) elPacks.textContent = `📦 ${S.packs}`;
    if (elCol) elCol.textContent = `📚 ${Object.keys(S.collection).length}/${window.CARDS.length}`;

    // Update nav labels dynamically on language switch
    document.querySelectorAll("[data-i18n]").forEach(el => {
      el.textContent = T(el.getAttribute("data-i18n"));
    });
    document.body.classList.toggle("crt-on", !!S.settings.crtScanlines);
  }

  function navigate(route) {
    document.body.classList.remove("in-duel");
    currentRoute = route;
    window.AUDIO.sfx("click");
    if (route === "hub") {
      window.AUDIO.playBgm("title");
      renderHub();
    } else if (route === "campaign") {
      window.AUDIO.playBgm("hub");
      window.UI_CAMPAIGN.renderCampaign();
    } else if (route === "map" || route === "buddyfight_map") {
      window.AUDIO.playBgm("hub");
      if (window.STORY_ENGINE) window.STORY_ENGINE.renderBuddyfightMap();
    } else if (route === "quick") {
      window.AUDIO.playBgm("hub");
      window.UI_CAMPAIGN.renderQuickDuel();
    } else if (route === "decks") {
      window.AUDIO.playBgm("hub");
      window.UI_DECKS.render();
    } else if (route === "codex") {
      window.AUDIO.playBgm("hub");
      window.UI_CODEX.render();
    } else if (route === "packs") {
      window.AUDIO.playBgm("hub");
      window.UI_PACKS.render();
    } else if (route === "achievements") {
      window.AUDIO.playBgm("hub");
      window.UI_CAMPAIGN.renderAchievements();
    }
    document.querySelectorAll(".nav-btn").forEach(b => {
      b.classList.toggle("active", b.getAttribute("data-route") === route);
    });
    updateTopBar();
    refreshVdiskStatus();
  }

  function toggleLang() {
    const S = window.APP_STATE;
    S.settings.lang = S.settings.lang === "tr" ? "en" : "tr";
    window.STORE.save();
    window.AUDIO.sfx("click");
    updateTopBar();
    if (document.getElementById("duel-screen")) {
      window.UI_DUEL.render();
    } else {
      navigate(currentRoute);
    }
  }

  function openSettings() {
    const T = window.I18N.T.bind(window.I18N);
    const S = window.APP_STATE.settings;
    window.AUDIO.sfx("click");
    const modal = document.getElementById("modal-root");
    modal.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this)this.remove()">
        <div class="modal-box">
          <div class="modal-head">
            <h3>⚙ ${T("settingsTitle")}</h3>
            <button class="px-btn px-btn-sm" onclick="document.getElementById('modal-root').innerHTML=''">✕</button>
          </div>
          <div class="settings-list">
            <label class="set-row">
              <span>${T("crtToggle")}</span>
              <input type="checkbox" ${S.crtScanlines ? "checked" : ""} onchange="window.APP.setSetting('crtScanlines', this.checked)">
            </label>
            <label class="set-row">
              <span>${T("fpsToggle")}</span>
              <input type="checkbox" ${S.showFps ? "checked" : ""} onchange="window.APP.setSetting('showFps', this.checked)">
            </label>
            <label class="set-row">
              <span>${T("muteAll")}</span>
              <input type="checkbox" ${S.muted ? "checked" : ""} onchange="window.APP.setSetting('muted', this.checked)">
            </label>
            <label class="set-row">
              <span>${T("bgmVol")}</span>
              <input type="range" min="0" max="1" step="0.05" value="${S.bgmVol}" oninput="window.APP.setSetting('bgmVol', Number(this.value))">
            </label>
            <label class="set-row">
              <span>${T("sfxVol")}</span>
              <input type="range" min="0" max="1" step="0.05" value="${S.sfxVol}" oninput="window.APP.setSetting('sfxVol', Number(this.value))">
            </label>
            <label class="set-row">
              <span>${T("animSpeed")}</span>
              <select class="px-select" onchange="window.APP.setSetting('animSpeed', Number(this.value))">
                <option value="1" ${S.animSpeed === 1 ? "selected" : ""}>1x</option>
                <option value="1.5" ${S.animSpeed === 1.5 ? "selected" : ""}>1.5x</option>
                <option value="2" ${S.animSpeed === 2 ? "selected" : ""}>2x</option>
              </select>
            </label>
            <label class="set-row">
              <span>${T("creativeMode")}</span>
              <input type="checkbox" ${window.APP_STATE.creativeMode ? "checked" : ""} onchange="window.APP_STATE.creativeMode=this.checked;window.STORE.save();">
            </label>
            ${lastVdiskStatus ? `
            <div class="set-row" style="flex-direction:column;align-items:flex-start;gap:4px;">
              <span>💾 Hızlı RAM VDisk (/dev/shm): <b>${lastVdiskStatus.cachedMB} / ${lastVdiskStatus.maxVdiskMB} MB (${lastVdiskStatus.usagePct}%)</b> • ${lastVdiskStatus.cachedFiles} dosya</span>
              <span>🗄️ 16 GB Taşma VDisk (/var/tmp): <b>${lastVdiskStatus.overflowMB || 0} / ${lastVdiskStatus.maxOverflowMB || 16384} MB</b> • ${lastVdiskStatus.overflowFiles || 0} dosya (/dev/root boş: ${lastVdiskStatus.rootFreeMB ?? "?"} MB)</span>
              <span class="muted" style="font-size:11px;">Durum: <b>${lastVdiskStatus.status}</b> • /dev/shm Boş: ${lastVdiskStatus.shmFreeMB ?? "?"} MB${lastVdiskStatus.spilledFiles ? ` • Taşınan: ${lastVdiskStatus.spilledFiles} (${lastVdiskStatus.spilledMB} MB)` : ""}${lastVdiskStatus.evictedFiles ? ` • Silinen: ${lastVdiskStatus.evictedFiles}` : ""}</span>
            </div>` : ""}
          </div>
          <div class="settings-footer">
            <button class="px-btn px-btn-danger" onclick="if(confirm('Reset save?')){window.STORE.resetSave();location.reload();}">${T("resetSave")}</button>
            <button class="px-btn px-btn-gold" onclick="document.getElementById('modal-root').innerHTML=''">${T("close")}</button>
          </div>
        </div>
      </div>`;
  }

  function renderHub() {
    const root = document.getElementById("main-view");
    const T = window.I18N.T.bind(window.I18N);
    const R = window.RENDERER;
    const S = window.APP_STATE;
    const activeDeck = window.STORE.getActiveDeck();

    // Pick iconic Mythic Lucifer, Emperor & God cards across all 6 TCG universes!
    const pickEmp = (fac) => window.CARDS.find(c => c.batch === "EMPEROR" && c.faction === fac && c.rarity === "MYTHIC")
      || window.CARDS.find(c => c.batch === "EMPEROR" && c.faction === fac);
    const vdiskCount = window.CARDS.filter(c => c.vdisk).length;
    const showcase = [
      window.CARDS_BY_SLUG["naruto_sasuke_n014"],
      window.CARDS_BY_SLUG["op_sanji_op06_119"],
      window.CARDS_BY_SLUG["opm_tanktop_master_sr"],
      window.CARDS_BY_SLUG["poke_arceus_vstar"] || window.CARDS_BY_SLUG["poke_arceus_&_dialga_&_palkia-gx"],
      window.CARDS_BY_SLUG["bf_rucifiel_reb"],
      window.CARDS_BY_SLUG["ygo_the_first_darklord"],
    ].filter(Boolean);

    const isFileProto = location.protocol === "file:";

    root.innerHTML = `
      <div class="hub-screen">
        <div class="hub-hero">
          <div class="hub-title-badge">${window.STORE.FACTIONS.length} OFFICIAL TCG WORLDS • ${window.CARDS.length} OFFICIAL CARDS (${window.CARDS.length - vdiskCount} LOCAL + ${vdiskCount} VIRTUAL DISK)</div>
          <h1 class="hub-title">${T("gameTitle")}</h1>
          <p class="hub-sub">${window.CARDS.length} Official Cards • 712 Offline + ${vdiskCount} RAM Virtual Disk • 16-Bit Retro Frame</p>
          <div class="hub-showcase">
            ${showcase.map(c => `
              <div class="showcase-card" onclick="window.UI_CODEX.inspect(${c.id})">
                ${R.renderCardHtml(c, { size: "md" })}
              </div>`).join("")}
          </div>
          <div class="hub-quick-launch">
            <button class="px-btn px-btn-lg" style="background: linear-gradient(135deg, #f59e0b, #b45309); color: #fff; border: 2px solid #fde047; box-shadow: 0 0 15px rgba(250, 204, 21, 0.6);" onclick="window.STORY_ENGINE.startVisualNovel()">
              ✨ YENİ OYUN: RESİMLİ ROMAN (EYESHIELD VS ONE PIECE)
            </button>
            <button class="px-btn px-btn-lg" style="background: linear-gradient(135deg, #3b82f6, #1d4ed8); color: #fff; border: 1px solid #93c5fd;" onclick="window.APP.navigate('map')">
              🗺️ BUDDYFIGHT SEZON HARİTALARI
            </button>
            <button class="px-btn px-btn-lg px-btn-gold" onclick="window.UI_CAMPAIGN.launchQuick()">
              ⚔️ ${window.I18N.lang === "tr" ? "HIZLI DÜELLO" : "QUICK DUEL"}
            </button>
            <button class="px-btn px-btn-lg" style="background: linear-gradient(135deg, #111827, #7f1d1d); color: #fff; border: 2px solid #ef4444; box-shadow: 0 0 15px rgba(239, 68, 68, 0.6);" onclick="window.APP.launchBleachDirect()">
              🗡️ BLEACH: BANKAI SAVAŞI (KISAYOL)
            </button>
            <button class="px-btn px-btn-lg" style="background: linear-gradient(135deg, #78350f, #ca8a04); color: #fff; border: 2px solid #facc15; box-shadow: 0 0 15px rgba(250, 204, 21, 0.6);" onclick="window.APP.launchPokemonDirect()">
              ⚡ POKÉMON TCG: CHARIZARD & ARCEUS (KISAYOL)
            </button>
            <button class="px-btn px-btn-lg" style="background: linear-gradient(135deg, #064e3b, #047857); color: #fff; border: 2px solid #10b981; box-shadow: 0 0 15px rgba(16, 185, 129, 0.6);" onclick="window.APP.launchDigimonDirect()">
              🦖 DIGIMON BANDAI RESMİ KLONLARI (KISAYOL)
            </button>
          </div>
        </div>

        <div class="hub-actions-grid">
          <button class="hub-tile" style="border: 2px solid #38bdf8; background: linear-gradient(135deg,#0c1d37,#1e1b4b);" onclick="window.BuddyfightWiki.openWikiModal()"><span class="tile-icon">📖</span><span class="tile-title">BUDDYFIGHT WİKİ</span><span class="tile-sub">130 Kılıf & Ansiklopedi</span></button>
<button class="hub-tile tile-primary" onclick="window.APP.navigate('campaign')">
            <span class="tile-icon">🏰</span>
            <span class="tile-title">${T("playCampaign")}</span>
            <span class="tile-sub">${window.BOSSES.length} Boss • ${Math.max(1, ...window.BOSSES.map(b => b.act || 1))} Acts</span>
          </button>
          <button class="hub-tile" onclick="window.APP.navigate('quick')">
            <span class="tile-icon">⚔️</span>
            <span class="tile-title">${T("playQuick")}</span>
            <span class="tile-sub">${T("activeDeck")}: ${R.escapeHtml(window.I18N.deckTitle(activeDeck))}</span>
          </button>
          <button class="hub-tile" onclick="window.APP.navigate('packs')">
            <span class="tile-icon">📦</span>
            <span class="tile-title">${T("openPacks")}</span>
            <span class="tile-sub">${S.packs} ${T("packs")} • 🪙 ${S.gold}</span>
          </button>
          <button class="hub-tile" onclick="window.APP.navigate('decks')">
            <span class="tile-icon">🃏</span>
            <span class="tile-title">${T("buildDeck")}</span>
            <span class="tile-sub">${S.decks.length} Decks</span>
          </button>
          <button class="hub-tile" onclick="window.APP.navigate('codex')">
            <span class="tile-icon">📖</span>
            <span class="tile-title">${T("browseAllCards")}</span>
            <span class="tile-sub">${Object.keys(S.collection).length} / ${window.CARDS.length}</span>
          </button>
          ${!isFileProto ? `
            <a class="hub-tile tile-download" href="/download-offline.zip" download="LuciferChronicles_Offline.zip">
              <span class="tile-icon">💾</span>
              <span class="tile-title">${T("downloadOffline")}</span>
              <span class="tile-sub">HTML/JS + ${window.CARDS.length} HD Art + MP3</span>
            </a>
            <a class="hub-tile tile-download" href="/download-play.html" download="LuciferChronicles_Play.html">
              <span class="tile-icon">📄</span>
              <span class="tile-title">${window.I18N.lang === "tr" ? "TEK DOSYA HTML İNDİR" : "DOWNLOAD SINGLE HTML"}</span>
              <span class="tile-sub">LuciferChronicles_Play.html (~4.5 MB)</span>
            </a>
            <button class="hub-tile" onclick="window.APP.openCopyHtmlModal()">
              <span class="tile-icon">📋</span>
              <span class="tile-title">${window.I18N.lang === "tr" ? "HTML KODUNU KOPYALA" : "COPY HTML SOURCE"}</span>
              <span class="tile-sub">${window.I18N.lang === "tr" ? "Panoya kopyala / seç" : "Copy to clipboard"}</span>
            </button>` : `
            <button class="hub-tile" onclick="window.APP.navigate('achievements')">
              <span class="tile-icon">🏆</span>
              <span class="tile-title">${T("navAchievements")}</span>
              <span class="tile-sub">${Object.keys(S.unlockedAchievements).length}/${window.ACHIEVEMENTS.length}</span>
            </button>`}
        </div>

        <div class="hub-guide">
          <h3>📘 ${T("howToPlayTitle")}</h3>
          <p>${R.escapeHtml(T("howToPlayText")).replace(/\n/g, "<br>")}</p>
        </div>
      </div>`;
  }

  async function openCopyHtmlModal() {
    window.AUDIO.sfx("click");
    const isTr = window.I18N.lang !== "en";
    const modal = document.getElementById("modal-root");
    modal.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this)this.remove()">
        <div class="modal-box">
          <div class="modal-head">
            <h3>📋 LuciferChronicles_Play.html</h3>
            <button class="px-btn px-btn-sm" onclick="document.getElementById('modal-root').innerHTML=''">✕</button>
          </div>
          <p id="copy-html-status" class="muted" style="margin-bottom:8px;">${isTr ? "HTML kaynağı yükleniyor (~4.5 MB)..." : "Loading HTML source (~4.5 MB)..."}</p>
          <textarea id="copy-html-box" class="px-input" rows="8" readonly style="width:100%;font-family:monospace;font-size:11px;"></textarea>
          <div class="settings-footer" style="margin-top:10px;">
            <button class="px-btn px-btn-gold" id="copy-html-btn" disabled>${isTr ? "📋 Tüm HTML'i Panoya Kopyala" : "📋 Copy Full HTML"}</button>
            <a class="px-btn" href="/download-play.html" download="LuciferChronicles_Play.html">📄 ${isTr ? "Dosya İndir" : "Download File"}</a>
            <button class="px-btn" onclick="document.getElementById('modal-root').innerHTML=''">${window.I18N.T("close")}</button>
          </div>
        </div>
      </div>`;
    try {
      const resp = await fetch("/LuciferChronicles_Play.html");
      const text = await resp.text();
      const box = document.getElementById("copy-html-box");
      const st = document.getElementById("copy-html-status");
      const btn = document.getElementById("copy-html-btn");
      if (!box || !btn) return;
      box.value = text;
      st.textContent = `${isTr ? "Hazır" : "Ready"}: ${(text.length / (1024 * 1024)).toFixed(2)} MB (${text.length.toLocaleString()} karakter)`;
      btn.disabled = false;
      btn.onclick = async () => {
        try {
          await navigator.clipboard.writeText(text);
        } catch (e) {
          box.focus();
          box.select();
          document.execCommand("copy");
        }
        st.textContent = isTr ? "✅ Tüm LuciferChronicles_Play.html panoya kopyalandı!" : "✅ Copied full LuciferChronicles_Play.html to clipboard!";
        window.AUDIO.sfx("fanfare");
      };
    } catch (err) {
      const st = document.getElementById("copy-html-status");
      if (st) st.textContent = "Error: " + err.message;
    }
  }

  function init() {
    window.RENDERER.fx.init();
    window.RENDERER.fx.setFaction("YUGIOH");
    updateTopBar();
    navigate("hub");
    refreshVdiskStatus();
    if (location.protocol !== "file:" && !window.__IS_SINGLEFILE__) {
      setInterval(refreshVdiskStatus, 25000);
    }
  }

  
  function launchBleachDirect() {
    const d = (window.APP_STATE.decks || []).find(x => x.id === 'deck_bleach_tybw_bankai_council') || (window.APP_STATE.decks || [])[1];
    if (d) {
      window.APP_STATE.activeDeckId = d.id;
      if (window.STORE) window.STORE.save();
      if (window.UI_CAMPAIGN) window.UI_CAMPAIGN.launchQuick();
    }
  }

  function launchDigimonDirect() {
    const d = (window.APP_STATE.decks || []).find(x => x.id === 'deck_bandai_official_digimon_cloned') || (window.APP_STATE.decks || [])[0];
    if (d) {
      window.APP_STATE.activeDeckId = d.id;
      if (window.STORE) window.STORE.save();
      if (window.UI_CAMPAIGN) window.UI_CAMPAIGN.launchQuick();
    }
  }

  
  function launchPokemonDirect() {
    const d = (window.APP_STATE.decks || []).find(x => x.id === 'deck_pokemon_tcg_allstars') || (window.APP_STATE.decks || [])[1];
    if (d) {
      window.APP_STATE.activeDeckId = d.id;
      if (window.STORE) window.STORE.save();
      if (window.UI_CAMPAIGN) window.UI_CAMPAIGN.launchQuick();
    }
  }

  window.APP = {
    launchPokemonDirect,
    launchBleachDirect,
    launchDigimonDirect,
    init,
    navigate,
    toggleLang,
    openSettings,
    openCopyHtmlModal,
    updateTopBar,
    refreshVdiskStatus,
    dismissVdiskWarn,
    setSetting: (k, v) => {
      window.APP_STATE.settings[k] = v;
      window.STORE.save();
      window.AUDIO.applyVolume();
      updateTopBar();
    },
  };

  if (document.readyState === "loading") {
    window.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
