/* APK Features: 1-Click Save Export/Import, Persistent Offline Card Art Pre-Downloader & Android Back Navigation */
(function () {
  const SAVE_KEY = "lucifer_chronicles_tcg_save_v1";
  let downloadState = {
    running: false,
    stopRequested: false,
    total: 0,
    done: 0,
    cached: 0,
    failed: 0,
    label: "",
  };
  let activeTab = "save"; // "save" | "cache"

  function hasBridge() {
    return !!(window.AndroidBridge && typeof window.AndroidBridge.getCacheStatsJson === "function");
  }

  function isTr() {
    return !(window.I18N && window.I18N.lang === "en");
  }

  function escapeHtml(s) {
    return window.RENDERER ? window.RENDERER.escapeHtml(s) : String(s || "").replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[m]));
  }

  function syncBackupToNative() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw && window.AndroidBridge && typeof window.AndroidBridge.backupSaveJson === "function") {
        window.AndroidBridge.backupSaveJson(raw);
      }
    } catch (e) {}
  }

  // Wrap STORE.save so every progress update auto-backs up to Android internal storage
  if (window.STORE && typeof window.STORE.save === "function" && !window.STORE.__apkWrapped) {
    const origSave = window.STORE.save;
    window.STORE.save = function () {
      origSave.apply(this, arguments);
      syncBackupToNative();
    };
    window.STORE.__apkWrapped = true;
    syncBackupToNative();
  }

  function getNativeCacheStats() {
    if (hasBridge()) {
      try {
        return JSON.parse(window.AndroidBridge.getCacheStatsJson());
      } catch (e) {}
    }
    return { files: 0, sizeMB: 0, freeMB: 0, embeddedCount: 1444 };
  }

  function encodeTransferCode(rawJson) {
    const bytes = new TextEncoder().encode(rawJson);
    let bin = "";
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return "LC_SAVE_V1:" + btoa(bin);
  }

  function decodeTransferInput(text) {
    let s = String(text || "").trim();
    if (!s) throw new Error(isTr() ? "Boş veri girdisi." : "Empty input.");
    if (s.startsWith("LC_SAVE_V1:")) {
      const b64 = s.slice("LC_SAVE_V1:".length).trim();
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      s = new TextDecoder().decode(bytes);
    }
    // Also tolerate accidental quotes around JSON string copied from devtools
    if (s.startsWith('"') && s.endsWith('"')) {
      try {
        const unwrapped = JSON.parse(s);
        if (typeof unwrapped === "string") s = unwrapped;
      } catch (e) {}
    }
    const obj = JSON.parse(s);
    if (!obj || typeof obj !== "object" || (!obj.collection && !obj.decks && typeof obj.gold !== "number")) {
      throw new Error(isTr() ? "Geçerli bir Lucifer Chronicles kayıt dosyası değil." : "Not a valid Lucifer Chronicles save JSON.");
    }
    return obj;
  }

  function applyImportedSave(imported, mode) {
    const cur = window.APP_STATE || {};
    let finalSave;
    if (mode === "merge") {
      const mergedCol = { ...(cur.collection || {}) };
      if (imported.collection && typeof imported.collection === "object") {
        for (const [k, v] of Object.entries(imported.collection)) {
          mergedCol[k] = Math.max(Number(mergedCol[k] || 0), Number(v || 0));
        }
      }
      const deckMap = new Map();
      for (const d of (cur.decks || [])) if (d && d.id) deckMap.set(d.id, d);
      for (const d of (imported.decks || [])) {
        if (!d || !d.id) continue;
        if (!d.isStarter || !deckMap.has(d.id)) {
          deckMap.set(d.id, d);
        }
      }
      const mergedBoss = { ...(cur.bossWins || {}) };
      for (const [k, v] of Object.entries(imported.bossWins || {})) {
        mergedBoss[k] = Math.max(Number(mergedBoss[k] || 0), Number(v || 0));
      }
      const mergedAch = { ...(cur.unlockedAchievements || {}), ...(imported.unlockedAchievements || {}) };
      const mergedStats = { ...(cur.stats || {}) };
      for (const [k, v] of Object.entries(imported.stats || {})) {
        mergedStats[k] = Math.max(Number(mergedStats[k] || 0), Number(v || 0));
      }
      finalSave = {
        ...cur,
        ...imported,
        gold: Math.max(Number(cur.gold || 0), Number(imported.gold || 0)),
        dust: Math.max(Number(cur.dust || 0), Number(imported.dust || 0)),
        packs: Math.max(Number(cur.packs || 0), Number(imported.packs || 0)),
        collection: mergedCol,
        decks: Array.from(deckMap.values()),
        bossWins: mergedBoss,
        unlockedAchievements: mergedAch,
        stats: mergedStats,
        settings: { ...(cur.settings || {}), ...(imported.settings || {}) },
      };
    } else {
      finalSave = imported;
    }

    const jsonStr = JSON.stringify(finalSave);
    localStorage.setItem(SAVE_KEY, jsonStr);
    if (window.AndroidBridge && typeof window.AndroidBridge.backupSaveJson === "function") {
      window.AndroidBridge.backupSaveJson(jsonStr);
    }
    toast(isTr() ? "✅ Kayıt yüklendi! Yeniden başlatılıyor..." : "✅ Save imported! Reloading...");
    setTimeout(() => location.reload(), 650);
  }

  function toast(msg) {
    if (window.AndroidBridge && typeof window.AndroidBridge.showToast === "function") {
      window.AndroidBridge.showToast(msg);
    }
    const el = document.getElementById("apk-modal-feedback");
    if (el) el.textContent = msg;
  }

  function exportSaveAsFile() {
    window.STORE.save();
    const raw = localStorage.getItem(SAVE_KEY) || JSON.stringify(window.APP_STATE || {});
    const fname = "lucifer_tcg_save_" + new Date().toISOString().slice(0, 10) + ".json";
    if (window.AndroidBridge && typeof window.AndroidBridge.exportSaveFile === "function") {
      window.AndroidBridge.exportSaveFile(raw, fname);
      toast(isTr() ? "📤 Kayıt dışa aktarma penceresi açıldı." : "📤 Save export dialog opened.");
      return;
    }
    const blob = new Blob([raw], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fname;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast(isTr() ? "✅ Kayıt dosyası indirildi: " + fname : "✅ Downloaded: " + fname);
  }

  async function copySaveToClipboard(asCompactCode) {
    window.STORE.save();
    const raw = localStorage.getItem(SAVE_KEY) || JSON.stringify(window.APP_STATE || {});
    const payload = asCompactCode ? encodeTransferCode(raw) : raw;
    if (window.AndroidBridge && typeof window.AndroidBridge.copyText === "function") {
      window.AndroidBridge.copyText(payload);
      toast(isTr() ? "📋 Kayıt panoya kopyalandı (" + Math.round(payload.length / 1024) + " KB)!" : "📋 Save copied to clipboard!");
      return;
    }
    try {
      await navigator.clipboard.writeText(payload);
      toast(isTr() ? "📋 Kayıt panoya kopyalandı!" : "📋 Save copied!");
    } catch (e) {
      const box = document.getElementById("apk-save-io-box");
      if (box) {
        box.value = payload;
        box.focus();
        box.select();
        document.execCommand("copy");
        toast(isTr() ? "📋 Kopyalandı!" : "📋 Copied!");
      }
    }
  }

  function collectArtTasks(scope, factionFilter, limit) {
    const remoteMap = window.CHRONICLE_REMOTE_ASSETS || {};
    const seen = new Set();
    const tasks = [];

    function pushCard(c) {
      if (!c) return;
      const pairs = [
        [c.art, c.remoteArt || c.remoteFullArt],
        [c.fullArt, c.remoteFullArt || c.remoteArt],
      ];
      for (const [key, fallbackUrl] of pairs) {
        if (!key || seen.has(key)) continue;
        const entry = remoteMap[key];
        const url = (typeof entry === "string" ? entry : (entry && entry.url)) || fallbackUrl;
        if (url) {
          seen.add(key);
          tasks.push({ rel: key, url });
        }
      }
    }

    if (scope === "active_deck") {
      const d = window.STORE.getActiveDeck();
      if (d && Array.isArray(d.cardIds)) {
        for (const id of d.cardIds) pushCard(window.CARDS_BY_ID[id]);
      }
    } else if (scope === "all_decks_bosses") {
      for (const d of (window.APP_STATE.decks || [])) {
        for (const id of (d.cardIds || [])) pushCard(window.CARDS_BY_ID[id]);
      }
      for (const b of (window.BOSSES || [])) {
        if (b && b.art && remoteMap[b.art]) {
          const e = remoteMap[b.art];
          const url = typeof e === "string" ? e : (e && e.url);
          if (url && !seen.has(b.art)) {
            seen.add(b.art);
            tasks.push({ rel: b.art, url });
          }
        }
        for (const id of (b.deckIds || [])) pushCard(window.CARDS_BY_ID[id]);
      }
    } else if (scope === "faction") {
      for (const c of (window.CARDS || [])) {
        if (factionFilter === "ALL" || c.faction === factionFilter) {
          pushCard(c);
          if (limit > 0 && tasks.length >= limit) break;
        }
      }
    }
    return limit > 0 ? tasks.slice(0, limit) : tasks;
  }

  async function runArtPreDownload(scope, factionFilter, limit) {
    if (downloadState.running) return;
    if (window.APK_ENSURE_REMOTE_MAP) {
      toast(isTr() ? "⏳ Görsel haritası hazırlanıyor..." : "⏳ Loading art manifest...");
      await window.APK_ENSURE_REMOTE_MAP();
    }
    const tasks = collectArtTasks(scope, factionFilter, limit);
    if (!tasks.length) {
      toast(isTr() ? "ℹ️ Bu seçimde indirilecek uzak görsel yok (tümü zaten gömülü olabilir)." : "ℹ️ No remote images needed for this selection.");
      return;
    }

    downloadState = {
      running: true,
      stopRequested: false,
      total: tasks.length,
      done: 0,
      cached: 0,
      failed: 0,
      label: scope + (factionFilter ? " (" + factionFilter + ")" : ""),
    };
    renderModalBody();

    let idx = 0;
    const CONCURRENCY = 4;

    async function worker() {
      while (idx < tasks.length && !downloadState.stopRequested) {
        const myIdx = idx++;
        const item = tasks[myIdx];
        let ok = false;
        try {
          if (window.AndroidBridge && typeof window.AndroidBridge.cacheCardImage === "function") {
            ok = !!window.AndroidBridge.cacheCardImage(item.rel, item.url);
          } else {
            const r = await fetch(item.rel);
            ok = r.ok;
          }
        } catch (e) {
          ok = false;
        }
        downloadState.done++;
        if (ok) downloadState.cached++;
        else downloadState.failed++;
        if (downloadState.done % 4 === 0 || downloadState.done === downloadState.total) {
          updateProgressDom();
        }
      }
    }

    await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
    downloadState.running = false;
    updateProgressDom();
    renderModalBody();
    toast(
      isTr()
        ? `✅ Tamamlandı: ${downloadState.cached}/${downloadState.total} görsel kalıcı önbelleğe alındı!`
        : `✅ Done: ${downloadState.cached}/${downloadState.total} images cached offline!`
    );
  }

  function updateProgressDom() {
    const bar = document.getElementById("apk-dl-bar");
    const txt = document.getElementById("apk-dl-txt");
    if (bar && downloadState.total > 0) {
      bar.style.width = Math.round((downloadState.done / downloadState.total) * 100) + "%";
    }
    if (txt) {
      txt.textContent = `${downloadState.done} / ${downloadState.total} (${isTr() ? "Başarılı" : "Cached"}: ${downloadState.cached}, ${isTr() ? "Hata" : "Failed"}: ${downloadState.failed})`;
    }
  }

  function openTransferAndCacheModal(defaultTab) {
    if (defaultTab) activeTab = defaultTab;
    if (window.AUDIO) window.AUDIO.sfx("click");
    let root = document.getElementById("modal-root");
    if (!root) return;
    root.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this)window.APK_TOOLS.closeModal()">
        <div class="modal-box" style="max-width:680px;width:95vw;">
          <div class="modal-head">
            <h3>📱 ${isTr() ? "APK Kayıt Transferi & Offline Önbellek" : "APK Save Transfer & Offline Art Cache"}</h3>
            <button class="px-btn px-btn-sm" onclick="window.APK_TOOLS.closeModal()">✕</button>
          </div>
          <div class="apk-tab-row">
            <button class="px-btn ${activeTab === "save" ? "px-btn-gold" : ""}" onclick="window.APK_TOOLS.switchTab('save')">📤 ${isTr() ? "Kayıt Aktar (Export/Import)" : "Save Export / Import"}</button>
            <button class="px-btn ${activeTab === "cache" ? "px-btn-gold" : ""}" onclick="window.APK_TOOLS.switchTab('cache')">💾 ${isTr() ? "Offline Görsel Önbellek" : "Offline Art Cache"}</button>
          </div>
          <div id="apk-modal-dynamic"></div>
          <div id="apk-modal-feedback" class="muted" style="font-size:12px;margin-top:8px;min-height:18px;color:#4ade80;"></div>
          <div class="settings-footer" style="margin-top:10px;">
            <button class="px-btn px-btn-gold" onclick="window.APK_TOOLS.closeModal()">${window.I18N ? window.I18N.T("close") : "Close"}</button>
          </div>
        </div>
      </div>`;
    renderModalBody();
  }

  function renderModalBody() {
    const dyn = document.getElementById("apk-modal-dynamic");
    if (!dyn) return;
    const tr = isTr();

    if (activeTab === "save") {
      const S = window.APP_STATE || {};
      const colLen = Object.keys(S.collection || {}).length;
      const deckLen = (S.decks || []).length;
      dyn.innerHTML = `
        <div class="apk-panel-box">
          <h4>1. ${tr ? "Mevcut İlerlemeni Dışa Aktar" : "Export Current Progress"}</h4>
          <p class="muted" style="font-size:12px;margin:0 0 8px 0;">
            ${tr
              ? `Mevcut Kayıt: <b>${colLen.toLocaleString()}</b> kart • <b>${deckLen}</b> deste • 🪙 ${S.gold || 0} • ✨ ${S.dust || 0}`
              : `Current Save: <b>${colLen.toLocaleString()}</b> cards • <b>${deckLen}</b> decks • 🪙 ${S.gold || 0} • ✨ ${S.dust || 0}`}
          </p>
          <div class="apk-btn-grid">
            <button class="px-btn px-btn-gold" onclick="window.APK_TOOLS.exportSaveFile()">📤 ${tr ? "Dosya İndir / Paylaş (.json)" : "Export / Share File (.json)"}</button>
            <button class="px-btn" onclick="window.APK_TOOLS.copySave(true)">📋 ${tr ? "Transfer Kodu Kopyala" : "Copy Transfer Code"}</button>
            <button class="px-btn" onclick="window.APK_TOOLS.copySave(false)">📄 ${tr ? "Ham JSON Kopyala" : "Copy Raw JSON"}</button>
          </div>
        </div>

        <div class="apk-panel-box">
          <h4>2. ${tr ? "Web Tarayıcıdan / Dosyadan Kayıt İçe Aktar" : "Import Save from Browser / File"}</h4>
          <p class="muted" style="font-size:12px;margin:0 0 6px 0;">
            ${tr
              ? "Web sürümünden kaydını tek komutta almak için tarayıcı konsolunda (F12) bunu çalıştırıp çıktıyı aşağıya yapıştırabilir veya .json dosyası seçebilirsin:"
              : "To grab your web browser save, run this in DevTools (F12) and paste below, or pick a .json file:"}
          </p>
          <div class="apk-code-pill">copy(localStorage.getItem('lucifer_chronicles_tcg_save_v1'))</div>
          <div style="margin:8px 0;">
            <label class="px-btn" style="display:inline-block;cursor:pointer;">
              📁 ${tr ? ".json Kayıt Dosyası Seç" : "Pick .json Save File"}
              <input type="file" accept=".json,application/json,text/plain" style="display:none;" onchange="window.APK_TOOLS.onFilePicked(this)">
            </label>
          </div>
          <textarea id="apk-save-io-box" class="apk-textarea" placeholder="${tr ? "Buraya LC_SAVE_V1:... kodunu veya ham JSON kaydını yapıştır..." : "Paste LC_SAVE_V1:... code or raw save JSON here..."}"></textarea>
          <div class="apk-btn-grid" style="margin-top:8px;">
            <button class="px-btn px-btn-gold" onclick="window.APK_TOOLS.importFromTextarea('merge')">🔀 ${tr ? "Mevcut Kayıtla Birleştir (Güvenli)" : "Merge with Current Save (Safe)"}</button>
            <button class="px-btn px-btn-danger" onclick="window.APK_TOOLS.importFromTextarea('replace')">♻️ ${tr ? "Üzerine Yaz (Tam Değiştir)" : "Replace Current Save"}</button>
          </div>
        </div>
      `;
    } else {
      const stats = getNativeCacheStats();
      const factions = (window.STORE && window.STORE.FACTIONS) || [];
      const pct = downloadState.total > 0 ? Math.round((downloadState.done / downloadState.total) * 100) : 0;
      dyn.innerHTML = `
        <div class="apk-panel-box">
          <h4>💾 ${tr ? "Kalıcı Offline Görsel Önbellek Durumu" : "Persistent Offline Art Cache Status"}</h4>
          <p style="font-size:12px;margin:4px 0;">
            • ${tr ? "APK İçi Gömülü Temel Sanat + Ses + Playmat:" : "Bundled Core Art + Audio + Playmat:"} <b>722 kart + MP3 (%100 Offline)</b><br>
            • ${tr ? "Cihaz Disk Önbelleği (filesDir/card_cache):" : "Device Disk Cache (filesDir/card_cache):"} <b>${stats.files || 0} ${tr ? "görsel" : "images"} • ${stats.sizeMB || 0} MB</b><br>
            • ${tr ? "Cihaz Boş Depolama:" : "Free Storage:"} <b>${stats.freeMB || 0} MB</b>
          </p>
        </div>

        <div class="apk-panel-box">
          <h4>📥 ${tr ? "Toplu Offline Görsel İndirici (Wi-Fi Önerilir)" : "Batch Offline Art Pre-Downloader"}</h4>
          <p class="muted" style="font-size:12px;margin:0 0 8px 0;">
            ${tr
              ? "Seçtiğin destelerdeki veya evrenlerdeki yüksek kaliteli resmi kart taramalarını kalıcı olarak telefona indirir; internetsiz oynarken anında açılır."
              : "Permanently caches high-res official card art to internal storage so duels & codex work 100% offline."}
          </p>
          <div class="apk-btn-grid">
            <button class="px-btn px-btn-gold" ${downloadState.running ? "disabled" : ""} onclick="window.APK_TOOLS.startDownload('active_deck', '', 0)">
              🃏 ${tr ? "Aktif Destemi İndir" : "Cache Active Deck"}
            </button>
            <button class="px-btn px-btn-gold" ${downloadState.running ? "disabled" : ""} onclick="window.APK_TOOLS.startDownload('all_decks_bosses', '', 0)">
              👑 ${tr ? "Tüm Desteler + Boss'ları İndir" : "Cache All Decks & Bosses"}
            </button>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;align-items:center;">
            <select id="apk-dl-faction" class="px-select" style="flex:1;min-width:150px;">
              <option value="ALL">${tr ? "Tüm Evrenler (74,598 Uzak Kart)" : "All Universes (74,598 Remote)"}</option>
              ${factions.map((f) => `<option value="${escapeHtml(f)}">${escapeHtml(f)}</option>`).join("")}
            </select>
            <select id="apk-dl-limit" class="px-select">
              <option value="200">200 ${tr ? "Kart" : "Cards"}</option>
              <option value="500">500 ${tr ? "Kart" : "Cards"}</option>
              <option value="1500">1,500 ${tr ? "Kart" : "Cards"}</option>
              <option value="0">${tr ? "Tümü" : "All"}</option>
            </select>
            <button class="px-btn" ${downloadState.running ? "disabled" : ""} onclick="window.APK_TOOLS.startSelectedFactionDownload()">
              📥 ${tr ? "Evreni İndir" : "Download Set"}
            </button>
          </div>

          ${(downloadState.running || downloadState.total > 0) ? `
          <div style="margin-top:10px;">
            <div class="apk-progress-wrap" style="height:14px;">
              <div id="apk-dl-bar" class="apk-progress-bar" style="width:${pct}%"></div>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <span id="apk-dl-txt" style="font-size:11px;color:#38bdf8;">${downloadState.done} / ${downloadState.total} (${tr ? "Başarılı" : "Cached"}: ${downloadState.cached}, ${tr ? "Hata" : "Failed"}: ${downloadState.failed})</span>
              ${downloadState.running ? `<button class="px-btn px-btn-xs px-btn-danger" onclick="window.APK_TOOLS.stopDownload()">⏹ ${tr ? "Durdur" : "Stop"}</button>` : ""}
            </div>
          </div>` : ""}

          <div style="margin-top:12px;">
            <button class="px-btn px-btn-danger px-btn-xs" ${downloadState.running ? "disabled" : ""} onclick="window.APK_TOOLS.clearCache()">
              🗑 ${tr ? "İndirilen Görsel Önbelleğini Temizle" : "Clear Downloaded Art Cache"}
            </button>
          </div>
        </div>
      `;
    }
  }

  // Hook openSettings & renderHub cleanly so APK tools are 1-click accessible everywhere
  if (window.APP && !window.APP.__apkHooksInstalled) {
    const origOpenSettings = window.APP.openSettings;
    window.APP.openSettings = function () {
      origOpenSettings.apply(this, arguments);
      const footer = document.querySelector("#modal-root .settings-footer");
      if (footer && !document.getElementById("apk-settings-transfer-row")) {
        const row = document.createElement("div");
        row.id = "apk-settings-transfer-row";
        row.className = "apk-btn-grid";
        row.style.marginBottom = "10px";
        row.innerHTML = `
          <button class="px-btn px-btn-gold" onclick="window.APK_TOOLS.openModal('save')">📤 ${isTr() ? "Kayıt Aktar (Export/Import)" : "Save Export / Import"}</button>
          <button class="px-btn" onclick="window.APK_TOOLS.openModal('cache')">💾 ${isTr() ? "Offline Görsel Önbellek" : "Offline Art Cache"}</button>
        `;
        footer.parentNode.insertBefore(row, footer);
      }
    };

    const origNav = window.APP.navigate;
    window.APP.navigate = function (route) {
      origNav.apply(this, arguments);
      if (route === "hub") injectHubTiles();
    };
    window.APP.__apkHooksInstalled = true;
    injectHubTiles();
  }

  function injectHubTiles() {
    const grid = document.querySelector("#main-view .hub-actions-grid");
    if (!grid || document.getElementById("apk-hub-save-tile")) return;
    // Remove web-server-only download tiles inside native APK
    grid.querySelectorAll("a.tile-download, button[onclick*='openCopyHtmlModal']").forEach((el) => el.remove());
    const stats = getNativeCacheStats();
    const tr = isTr();
    const saveTile = document.createElement("button");
    saveTile.id = "apk-hub-save-tile";
    saveTile.className = "hub-tile";
    saveTile.onclick = () => openTransferAndCacheModal("save");
    saveTile.innerHTML = `
      <span class="tile-icon">📤</span>
      <span class="tile-title">${tr ? "KAYIT AKTARIMI" : "SAVE EXPORT / IMPORT"}</span>
      <span class="tile-sub">${tr ? "Tarayıcı ↔ APK 1-Tık Yedek" : "Browser ↔ APK 1-Click Backup"}</span>
    `;
    const cacheTile = document.createElement("button");
    cacheTile.id = "apk-hub-cache-tile";
    cacheTile.className = "hub-tile";
    cacheTile.onclick = () => openTransferAndCacheModal("cache");
    cacheTile.innerHTML = `
      <span class="tile-icon">💾</span>
      <span class="tile-title">${tr ? "OFFLINE GÖRSEL ÖNBELLEK" : "OFFLINE ART CACHE"}</span>
      <span class="tile-sub">${stats.files || 0} ${tr ? "İndirilmiş" : "Cached"} • ${stats.sizeMB || 0} MB</span>
    `;
    grid.appendChild(saveTile);
    grid.appendChild(cacheTile);
  }

  // Disable HTML5 draggable="true" on touch devices so dragging fingers on cards scrolls smoothly instead of hijacking touch!
  function disableTouchDragHijack() {
    if (!("ontouchstart" in window) && !(navigator.maxTouchPoints > 0)) return;
    document.querySelectorAll("[draggable='true']").forEach((el) => {
      el.removeAttribute("draggable");
      el.ondragstart = null;
    });
  }
  if (typeof MutationObserver === "function" && document.body) {
    new MutationObserver(() => disableTouchDragHijack()).observe(document.body, { childList: true, subtree: true });
    disableTouchDragHijack();
  }

  // Android Hardware Back Button Handler
  window.__APK_ON_BACK__ = function () {
    const modalRoot = document.getElementById("modal-root");
    if (modalRoot && modalRoot.innerHTML.trim()) {
      modalRoot.innerHTML = "";
      return true;
    }
    const isDuel = document.body.classList.contains("in-duel");
    if (isDuel) {
      // Do not abruptly lose duel; confirm back to hub
      if (confirm(isTr() ? "Düellodan çıkıp Karargâh'a dönülsün mü?" : "Leave duel and return to Hub?")) {
        window.APP.navigate("hub");
      }
      return true;
    }
    const activeNav = document.querySelector(".nav-btn.active");
    if (activeNav && activeNav.getAttribute("data-route") !== "hub") {
      window.APP.navigate("hub");
      return true;
    }
    return false;
  };

  window.APK_TOOLS = {
    openModal: openTransferAndCacheModal,
    closeModal: () => {
      const mr = document.getElementById("modal-root");
      if (mr) mr.innerHTML = "";
    },
    switchTab: (t) => {
      activeTab = t;
      renderModalBody();
      // Refresh active button highlight
      document.querySelectorAll("#modal-root .apk-tab-row button").forEach((b, i) => {
        b.classList.toggle("px-btn-gold", (i === 0 && activeTab === "save") || (i === 1 && activeTab === "cache"));
      });
    },
    exportSaveFile: exportSaveAsFile,
    copySave: copySaveToClipboard,
    onFilePicked: (input) => {
      const f = input && input.files && input.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        const box = document.getElementById("apk-save-io-box");
        if (box) box.value = String(reader.result || "");
        toast(isTr() ? `📁 "${f.name}" yüklendi. Şimdi Birleştir veya Üzerine Yaz seçin.` : `📁 Loaded "${f.name}". Choose Merge or Replace.`);
      };
      reader.readAsText(f);
    },
    importFromTextarea: (mode) => {
      const box = document.getElementById("apk-save-io-box");
      if (!box) return;
      try {
        const obj = decodeTransferInput(box.value);
        if (mode === "replace" && !confirm(isTr() ? "Mevcut kaydın tamamen üzerine yazılsın mı?" : "Overwrite current save completely?")) {
          return;
        }
        applyImportedSave(obj, mode);
      } catch (err) {
        toast("❌ " + (err && err.message ? err.message : err));
      }
    },
    startDownload: runArtPreDownload,
    startSelectedFactionDownload: () => {
      const fEl = document.getElementById("apk-dl-faction");
      const lEl = document.getElementById("apk-dl-limit");
      const fac = fEl ? fEl.value : "ALL";
      const lim = lEl ? Number(lEl.value) : 200;
      runArtPreDownload("faction", fac, lim);
    },
    stopDownload: () => {
      downloadState.stopRequested = true;
    },
    clearCache: async () => {
      if (!confirm(isTr() ? "İndirilen tüm offline kart görselleri temizlensin mi? (Gömülü 722 kart silinmez)" : "Clear all downloaded offline card art? (722 bundled cards remain)")) {
        return;
      }
      if (window.AndroidBridge && typeof window.AndroidBridge.clearCardCache === "function") {
        window.AndroidBridge.clearCardCache();
      }
      try {
        if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
          navigator.serviceWorker.controller.postMessage({ type: "CLEAR_ART_CACHE" });
        }
        if (window.caches) {
          await caches.delete("lucifer-card-art-v1");
        }
      } catch (e) {}
      renderModalBody();
      toast(isTr() ? "🗑 İndirilen görsel önbelleği temizlendi." : "🗑 Downloaded art cache cleared.");
    },
  };
})();
