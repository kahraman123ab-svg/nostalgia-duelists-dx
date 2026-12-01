/* APK & PWA Asynchronous Chunked Bootloader for 116,633 Official Cards (Low-Memory Mobile Safe) */
(function () {
  const SAVE_KEY = "lucifer_chronicles_tcg_save_v1";
  const MODULES = [
    "js/buddyfight_sleeve_gallery.js",
    "js/buddyfight_wiki_engine.js",
    "js/i18n.js",
    "js/audio.js",
    "js/state.js",
    "js/subconscious_kernel.js",
    "js/anti_hesitation_engine.js",
    "js/infinite_canvas_animator.js",
    "js/infinite_mechanic_animator.js",
    "js/master_300_engine.js",
    "js/ultra_sfx_synthesizer.js",
    "js/ultra_vfx.js",
    "js/archetype_engine.js",
    "js/universal_1515_executor.js",
    "js/scg_engine.js",
    "js/grammatical_rules_engine.js",
    "js/bsc_level_evolution.js",
    "js/bsc_magic_nexus_system.js",
    "js/bsc_crossover_motion.js",
    "js/rule_interpreter.js",
    "js/universal_motion_engine.js",
    "js/renderer.js",
    "js/engine.js",
    "js/ai.js",
    "js/ui_duel.js",
    "js/ui_codex.js",
    "js/ui_deckbuilder.js",
    "js/ndx_shop.js",
    "js/ui_packs.js",
    "js/ui_campaign.js",
    "js/story_visual_novel_engine.js",
    "js/app.js",
    "js/apk_features.js"
  ];

  let bootDone = false;
  const strPool = new Map();
  function intern(s) {
    if (typeof s !== "string" || s.length === 0) return s;
    let v = strPool.get(s);
    if (v === undefined) {
      strPool.set(s, s);
      v = s;
    }
    return v;
  }


  /* TEMBEL YUKLEME: vdisk parcalarini arka planda yukle */
  async function loadVdiskBackground() {
    try {
      const manifest = await fetchJsonSmart("data/vdisk_chunks/manifest.json", null);
      const chunkCount = (manifest && manifest.chunks) || 0;
      if (!chunkCount) return;
      const bar = document.getElementById("ndx-vdisk-bar");
      const txt = document.getElementById("ndx-vdisk-txt");
      for (let i = 0; i < chunkCount; i++) {
        const pad = String(i).padStart(2, "0");
        const chunkArr = await fetchJsonSmart(
          `data/vdisk_chunks/c${pad}.json`,
          `data/vdisk_chunks/c${pad}.json.gz`
        );
        if (Array.isArray(chunkArr)) {
          for (let j = 0; j < chunkArr.length; j++) {
            window.CHRONICLE_CARDS.push(hydrateVdiskCard(chunkArr[j]));
          }
        }
        if (txt) txt.textContent = "Kart arsivi: " + window.CHRONICLE_CARDS.length.toLocaleString() + " (" + (i + 1) + "/" + chunkCount + ")";
        if (bar) bar.style.width = Math.round(((i + 1) / chunkCount) * 100) + "%";
        await tick();
      }
      strPool.clear();
      if (window.APP && window.APP.navigate) {
        const a = document.querySelector(".nav-btn.active");
        try { window.APP.navigate(a ? a.getAttribute("data-route") : "hub"); } catch (e) {}
      }
    } catch (e) { console.warn("vdisk arka plan:", e); }
  }

  function hydrateVdiskCard(c) {
    c.vdisk = true;
    if (c.name_tr === undefined) c.name_tr = c.name_en;
    if (c.fullArt === undefined) c.fullArt = c.art;
    if (c.remoteFullArt === undefined) c.remoteFullArt = c.remoteArt;
    if (c.def === undefined) c.def = c.hp;
    if (c.combatScale === undefined) c.combatScale = 1;
    if (c.crit === undefined) c.crit = 1;
    if (c.keywords === undefined) c.keywords = [];
    // Share repeated strings in V8 heap so 102,411 cards use minimal mobile RAM
    c.batch = intern(c.batch);
    c.faction = intern(c.faction);
    c.universe = intern(c.universe);
    c.type = intern(c.type);
    c.subtype = intern(c.subtype);
    c.rarity = intern(c.rarity);
    c.tribe = intern(c.tribe);
    c.raceCode = intern(c.raceCode);
    c.raceLabel_tr = intern(c.raceLabel_tr);
    c.raceIcon = intern(c.raceIcon);
    c.lore_tr = intern(c.lore_tr);
    c.lore_en = intern(c.lore_en);

    // DYNAMIC 130,000 CARDS BUDDYFIGHT WORLD DIAGNOSIS & ASSIGNMENT
    if (!c.bf_world) {
      const name = String(c.name || c.name_en || c.name_tr || "").toLowerCase();
      const sub = String(c.subtype || "").toLowerCase();
      const tribe = String(c.tribe || "").toLowerCase();
      const race = String(c.raceCode || "").toLowerCase();
      const univ = String(c.universe || c.faction || "").toLowerCase();
      const blob = name + " " + sub + " " + tribe + " " + race + " " + univ;

      if (/ninja|shinobi|samurai|kunoichi|katana|kendo|iaido|bushido|shuriken|kunai|blade|sword|assassin|suikast|karakuri|shiranui|mayakashi|bujin|six samurai/i.test(blob)) {
        c.bf_world = "Katana World";
      } else if (/vampire|vampir|undead|zombie|ghoul|skeleton|bleach|hollow|shinigami|soul reaper|zanpakuto|arrancar|espada|death|abyss|shadow|curse dragon|black dragon|darkness dragon/i.test(blob)) {
        c.bf_world = "Darkness Dragon World";
      } else if (/spellcaster|wizard|witch|sorcerer|magi|wixoss|72 pillars|solomon|grimoire|alchemy|incantation|büyücü|cadı|magic/i.test(blob)) {
        c.bf_world = "Magic World";
      } else if (/superhero|my hero academia|one punch man|saitama|hero|villain|justice|darkhero|transform|avenger|tokusatsu|sentai|kahraman|cyborg/i.test(blob)) {
        c.bf_world = "Hero World";
      } else if (/adventurer|danmachi|quest|rpg|party|chest|mimic|goblin|dungeon|zindan|maceracı|folktale|fairy tail/i.test(blob)) {
        c.bf_world = "Dungeon World";
      } else if (/star dragon|neodragon|dragonarms|astrodragon|galaxy|cosmic|space|redline|meteor|uzay|yıldız ejderi|cyber/i.test(blob)) {
        c.bf_world = "Star Dragon World";
      } else if (/ancient world|dinosaur|dinozo|wild dragon|primitive|toriko|gourmet|bishokuya|colossus|titan|behemoth|mammoth|kadim/i.test(blob)) {
        c.bf_world = "Ancient World";
      } else if (/danger world|duel dragon|tyrant|armorknight|berserker|brawler|gladiator|kengan|savage|vahşi|beast|canavar|eyeshield|boxing|wrestling/i.test(blob)) {
        c.bf_world = "Danger World";
      } else if (/lost world|dimension dragon|lostvader|chaos|void|hiçlik|corrupt|apocalypse|interdimensional/i.test(blob)) {
        c.bf_world = "Lost World";
      } else {
        c.bf_world = "Dragon World";
      }
      c.bf_world = intern(c.bf_world);
    }

    return c;
  }

  function setBootProgress(pct, msg, isErr) {
    const safePct = Math.max(0, Math.min(100, pct));
    const bar = document.getElementById("apk-boot-bar");
    const ball = document.getElementById("loading-soccer-ball");
    const trail = document.getElementById("ball-trail");
    const st = document.getElementById("apk-boot-status");

    if (bar) bar.style.width = safePct + "%";
    if (ball) ball.style.left = safePct + "%";
    if (trail) trail.style.width = safePct + "%";

    if (st && msg) {
      st.textContent = msg;
      if (isErr) st.style.color = "#f43f5e";
    }
  }

  function tick() {
    return new Promise((r) => setTimeout(r, 8));
  }

  window.addEventListener("error", (ev) => {
    if (!bootDone) {
      setBootProgress(100, "Hata: " + (ev.message || "Bilinmeyen JS hatası"), true);
    }
  });
  window.addEventListener("unhandledrejection", (ev) => {
    if (!bootDone) {
      const m = ev.reason && ev.reason.message ? ev.reason.message : String(ev.reason || "Promise hatası");
      setBootProgress(100, "Hata: " + m, true);
    }
  });

  async function gunzipResponse(resp) {
    if (typeof DecompressionStream === "function" && resp.body) {
      const ds = new DecompressionStream("gzip");
      const stream = resp.body.pipeThrough(ds);
      const txt = await new Response(stream).text();
      return JSON.parse(txt);
    }
    throw new Error("DecompressionStream unavailable");
  }

  async function fetchJsonSmart(plainUrl, gzUrl) {
    try {
      const resp = await fetch(plainUrl, { cache: "no-store" });
      if (resp.ok) {
        return await resp.json();
      }
    } catch (e) {}
    if (!gzUrl) throw new Error("Failed loading " + plainUrl);
    const gzResp = await fetch(gzUrl, { cache: "no-store" });
    if (!gzResp.ok) {
      throw new Error("Failed loading " + gzUrl + " (" + gzResp.status + ")");
    }
    return await gunzipResponse(gzResp);
  }

  function loadScriptSequentially(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.async = false;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("Script load failed: " + src));
      document.body.appendChild(s);
    });
  }

  function restoreNativeBackupIfNeeded() {
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.restoreBackupSaveJson === "function") {
        const cur = localStorage.getItem(SAVE_KEY);
        if (!cur) {
          const bak = window.AndroidBridge.restoreBackupSaveJson();
          if (bak && bak.length > 20 && bak.trim().startsWith("{")) {
            localStorage.setItem(SAVE_KEY, bak);
          }
        }
      }
    } catch (e) {}
  }

  function registerSwLater() {
    setTimeout(() => {
      try {
        if ("serviceWorker" in navigator && location.protocol === "https:") {
          navigator.serviceWorker.register("./sw.js").catch(() => {});
        }
      } catch (e) {}
    }, 1500);
  }

  window.APK_ENSURE_REMOTE_MAP = async function () {
    if (window.CHRONICLE_REMOTE_ASSETS && Object.keys(window.CHRONICLE_REMOTE_ASSETS).length > 1000) {
      return window.CHRONICLE_REMOTE_ASSETS;
    }
    try {
      const rm = await fetchJsonSmart("data/remote_assets.json", "data/remote_assets.json.gz");
      for (const c of (window.CHRONICLE_CARDS || [])) {
        if (c.art && c.remoteArt && !rm[c.art]) rm[c.art] = c.remoteArt;
        if (c.fullArt && c.remoteFullArt && !rm[c.fullArt]) rm[c.fullArt] = c.remoteFullArt;
      }
      window.CHRONICLE_REMOTE_ASSETS = rm;
      return rm;
    } catch (e) {
      window.CHRONICLE_REMOTE_ASSETS = window.CHRONICLE_REMOTE_ASSETS || {};
      return window.CHRONICLE_REMOTE_ASSETS;
    }
  };

  async function boot() {
    window.__IS_APK__ = true;
    restoreNativeBackupIfNeeded();

    try {
      setBootProgress(8, "Evrenler & Boss Meta verileri yükleniyor...");
      const vm = await fetchJsonSmart("data/vdisk_meta.json", "data/vdisk_meta.json.gz");
      if (vm) {
        if (Array.isArray(vm.starter_decks)) {
          window.CHRONICLE_STARTER_DECKS = (window.CHRONICLE_STARTER_DECKS || []).concat(vm.starter_decks);
        }
        if (Array.isArray(vm.bosses)) {
          window.CHRONICLE_BOSSES = (window.CHRONICLE_BOSSES || []).concat(vm.bosses);
        }
      }

      setBootProgress(16, "712 Temel Resmi Kart yükleniyor...");
      const baseCards = await fetchJsonSmart("data/cards.json", "data/cards.json.gz");
      window.CHRONICLE_CARDS = (Array.isArray(baseCards) ? baseCards : []).map(c => {
        if (!c.name_tr) c.name_tr = c.name || c.name_en || "Kart";
        if (!c.name_en) c.name_en = c.name || c.name_tr || "Card";
        if (!c.effect_tr) c.effect_tr = c.effect || c.effect_en || "";
        if (!c.effect_en) c.effect_en = c.effect || c.effect_tr || "";
        if (!c.raceCode) c.raceCode = String(c.race || c.universe || "GENERIC").toUpperCase().replace(/\s+/g, "_");
        return c;
      });

      setBootProgress(22, "Arayüz başlatılıyor...");

      // MODÜLLER ÖNCE — arayüz hemen açılsın (Protokol: vdisk arka planda)
      for (let i = 0; i < MODULES.length; i++) {
        const mod = MODULES[i];
        const pct = 24 + Math.round(((i + 1) / MODULES.length) * 56);
        setBootProgress(pct, "Modül başlatılıyor: " + mod.replace("js/", ""));
        await loadScriptSequentially(mod);
      }

      bootDone = true;
      setBootProgress(100, window.CHRONICLE_CARDS.length.toLocaleString() + " Kart Hazır!");
      if (window.AndroidBridge && typeof window.AndroidBridge.onBootComplete === "function") {
        window.AndroidBridge.onBootComplete();
      }
      registerSwLater();

      // vdisk kart arsivini ARKA PLANDA yukle
      setTimeout(function () { loadVdiskBackground(); }, 600);

      const ov = document.getElementById("apk-boot-overlay");
      if (ov) {
        ov.classList.add("is-hidden");
        setTimeout(() => {
          if (ov.parentNode) ov.parentNode.removeChild(ov);
          
        }, 320);
      }
    } catch (err) {
      setBootProgress(100, "Hata: " + (err && err.message ? err.message : err), true);
      console.error("APK Boot Error:", err);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
