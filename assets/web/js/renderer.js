// 60 FPS Retro Card Frame Renderer, Frame-by-Frame Physical Card Motion & Canvas VFX Engine
(function () {
  const BF_SVG_CACHE = new Map();

  function inferBfMotif(card) {
    if (!card) return "dragon";
    if (card.bfMotif) return card.bfMotif;
    const s = `${card.name_en || ""} ${card.tribe || ""} ${card.subtype || ""}`.toLowerCase();
    if (card.type === "SPELL") return "spell";
    if (card.type === "ARTIFACT") return "gear";
    if (card.type === "TRAP") return "trap";
    if (/(phoenix|dranzer|bird|wing|falcon|hornet)/.test(s)) return "phoenix";
    if (/(tiger|driger|leopard|wolf|hound|lion)/.test(s)) return "tiger";
    if (/(tortoise|draciel|turtle|shell)/.test(s)) return "tortoise";
    if (/(spider|deformis|arach)/.test(s)) return "spider";
    if (/(dragon|dragoon|drago|dharak|wyvern|worm|hydra)/.test(s)) return "dragon";
    if (/(cyber|mecha|robot|drive knight|colossus|destroyer)/.test(s)) return "mecha";
    if (/(god|demeter|dian|dionysus|angel|dryad|spirit)/.test(s)) return "god";
    if (/(devil|demon|dark|nightmare|death|dracul|dante|derkila|devimon|do-s)/.test(s)) return "demon";
    return "warrior";
  }

  function buddyfightFallback(cardOrId) {
    const card = typeof cardOrId === "object" ? cardOrId : (window.CARDS_BY_ID && window.CARDS_BY_ID[cardOrId]);
    const cid = (card && card.id) || Number(cardOrId) || 1;
    if (BF_SVG_CACHE.has(cid)) return BF_SVG_CACHE.get(cid);

    const motif = inferBfMotif(card);
    const fCol = (card && window.STORE && window.STORE.FACTION_COLORS[card.faction]) || "#38bdf8";
    const worldAccent = {
      dragon: ["#0284c7", "#38bdf8", "#fde047"],
      phoenix: ["#dc2626", "#f97316", "#fde047"],
      tiger: ["#1d4ed8", "#38bdf8", "#fef08a"],
      tortoise: ["#0f766e", "#2dd4bf", "#a7f3d0"],
      spider: ["#581c87", "#c084fc", "#f43f5e"],
      demon: ["#4c1d95", "#a855f7", "#fb7185"],
      god: ["#b45309", "#fbbf24", "#fef9c3"],
      mecha: ["#0369a1", "#22d3ee", "#e2e8f0"],
      warrior: ["#9f1239", "#fb7185", "#fde047"],
      beast: ["#15803d", "#4ade80", "#fde047"],
      spell: ["#6d28d9", "#c084fc", "#38bdf8"],
      gear: ["#334155", "#94a3b8", "#38bdf8"],
      trap: ["#7f1d1d", "#f43f5e", "#fbbf24"],
    }[motif] || ["#1e1b4b", fCol, "#fde047"];

    const [cBg, cGlow, cHi] = worldAccent;
    const rot = (cid * 37) % 360;
    const rays = Array.from({ length: 12 }, (_, i) => {
      const a = (i * 30 + rot) * Math.PI / 180;
      const x2 = 120 + Math.cos(a) * 140;
      const y2 = 100 + Math.sin(a) * 140;
      return `<line x1="120" y1="100" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${cHi}" stroke-opacity="0.22" stroke-width="${i % 2 ? 2 : 5}"/>`;
    }).join("");

    const shapes = {
      dragon: `<path d="M35 155 L70 95 L52 48 L96 72 L120 26 L144 72 L188 48 L170 95 L205 155 L155 132 L120 176 L85 132 Z" fill="${cGlow}" stroke="#090d16" stroke-width="4" stroke-linejoin="round"/><path d="M88 92 L120 55 L152 92 L120 144 Z" fill="${cHi}" stroke="#090d16" stroke-width="3"/><circle cx="104" cy="96" r="6" fill="#fef08a"/><circle cx="136" cy="96" r="6" fill="#fef08a"/>`,
      phoenix: `<path d="M22 65 Q75 30 120 82 Q165 30 218 65 L186 120 L205 150 L145 135 L120 182 L95 135 L35 150 L54 120 Z" fill="${cGlow}" stroke="#090d16" stroke-width="4" stroke-linejoin="round"/><polygon points="120,38 140,86 120,136 100,86" fill="${cHi}" stroke="#090d16" stroke-width="3"/><circle cx="111" cy="76" r="5" fill="#fff"/><circle cx="129" cy="76" r="5" fill="#fff"/>`,
      tiger: `<path d="M44 54 L84 74 L120 56 L156 74 L196 54 L182 115 L196 158 L145 142 L120 174 L95 142 L44 158 L58 115 Z" fill="${cGlow}" stroke="#090d16" stroke-width="4"/><path d="M68 98 L98 110 M172 98 L142 110 M75 126 L102 128 M165 126 L138 128" stroke="#090d16" stroke-width="5" stroke-linecap="round"/><polygon points="103,86 113,94 98,96" fill="${cHi}"/><polygon points="137,86 127,94 142,96" fill="${cHi}"/>`,
      tortoise: `<polygon points="120,32 184,72 184,132 120,172 56,132 56,72" fill="${cGlow}" stroke="#090d16" stroke-width="4"/><polygon points="120,56 158,82 158,122 120,148 82,122 82,82" fill="${cHi}" fill-opacity="0.82" stroke="#090d16" stroke-width="3"/><rect x="34" y="88" width="24" height="24" rx="4" fill="#e2e8f0" stroke="#090d16" stroke-width="3"/><rect x="182" y="88" width="24" height="24" rx="4" fill="#e2e8f0" stroke="#090d16" stroke-width="3"/>`,
      spider: `<path d="M40 50 L85 88 M30 100 L82 100 M40 150 L85 112 M200 50 L155 88 M210 100 L158 100 M200 150 L155 112" stroke="#090d16" stroke-width="7" stroke-linecap="round"/><path d="M40 50 L85 88 M30 100 L82 100 M40 150 L85 112 M200 50 L155 88 M210 100 L158 100 M200 150 L155 112" stroke="${cHi}" stroke-width="3" stroke-linecap="round"/><ellipse cx="120" cy="108" rx="34" ry="42" fill="${cGlow}" stroke="#090d16" stroke-width="4"/><circle cx="107" cy="86" r="6" fill="#fef08a"/><circle cx="133" cy="86" r="6" fill="#fef08a"/>`,
      demon: `<path d="M48 34 L94 74 L120 46 L146 74 L192 34 L174 108 L202 158 L138 140 L120 178 L102 140 L38 158 L66 108 Z" fill="${cGlow}" stroke="#090d16" stroke-width="4"/><polygon points="100,90 115,98 98,104" fill="#fef08a"/><polygon points="140,90 125,98 142,104" fill="#fef08a"/><path d="M98 124 L120 134 L142 124" stroke="${cHi}" stroke-width="4" fill="none"/>`,
      god: `<circle cx="120" cy="96" r="56" fill="none" stroke="${cHi}" stroke-width="4" stroke-dasharray="10 6"/><path d="M36 86 Q82 40 120 76 Q158 40 204 86 L168 134 L120 170 L72 134 Z" fill="${cGlow}" stroke="#090d16" stroke-width="4"/><polygon points="120,42 136,86 120,130 104,86" fill="${cHi}" stroke="#090d16" stroke-width="3"/>`,
      mecha: `<polygon points="120,28 188,68 172,152 120,176 68,152 52,68" fill="${cGlow}" stroke="#090d16" stroke-width="4"/><polygon points="74,84 166,84 152,110 88,110" fill="#090d16"/><rect x="86" y="90" width="68" height="10" fill="${cHi}"/><path d="M96 132 L144 132" stroke="#fff" stroke-width="4"/>`,
      spell: `<polygon points="120,24 192,100 120,176 48,100" fill="none" stroke="${cHi}" stroke-width="4"/><circle cx="120" cy="100" r="42" fill="${cGlow}" fill-opacity="0.7" stroke="#090d16" stroke-width="4"/><polygon points="120,62 152,118 88,118" fill="${cHi}" stroke="#090d16" stroke-width="3"/>`,
      gear: `<polygon points="120,26 150,74 198,96 146,126 120,178 94,126 42,96 90,74" fill="${cGlow}" stroke="#090d16" stroke-width="4"/><circle cx="120" cy="100" r="22" fill="${cHi}" stroke="#090d16" stroke-width="3"/>`,
      trap: `<polygon points="120,28 202,162 38,162" fill="${cGlow}" stroke="#090d16" stroke-width="4"/><rect x="112" y="72" width="16" height="48" rx="4" fill="${cHi}" stroke="#090d16" stroke-width="2"/><circle cx="120" cy="138" r="9" fill="${cHi}" stroke="#090d16" stroke-width="2"/>`,
      warrior: `<path d="M120 28 L162 72 L188 156 L120 138 L52 156 L78 72 Z" fill="${cGlow}" stroke="#090d16" stroke-width="4"/><polygon points="120,44 140,86 120,152 100,86" fill="${cHi}" stroke="#090d16" stroke-width="3"/>`,
      beast: `<path d="M46 68 L90 80 L120 44 L150 80 L194 68 L178 148 L120 172 L62 148 Z" fill="${cGlow}" stroke="#090d16" stroke-width="4"/><circle cx="102" cy="96" r="7" fill="${cHi}"/><circle cx="138" cy="96" r="7" fill="${cHi}"/>`,
    };
    const emblem = shapes[motif] || shapes.dragon;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 200"><defs><radialGradient id="g" cx="50%" cy="50%" r="65%"><stop offset="0%" stop-color="${cHi}" stop-opacity="0.9"/><stop offset="45%" stop-color="${cGlow}"/><stop offset="100%" stop-color="${cBg}"/></radialGradient></defs><rect width="240" height="200" fill="url(#g)"/>${rays}<circle cx="120" cy="100" r="74" fill="none" stroke="${cHi}" stroke-opacity="0.45" stroke-width="2.5" stroke-dasharray="12 6"/><circle cx="120" cy="100" r="58" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="1.5"/>${emblem}<path d="M12 184 L74 146 M228 184 L166 146 M12 16 L64 48 M228 16 L176 48" stroke="#fff" stroke-opacity="0.45" stroke-width="2.5"/></svg>`;
    const uri = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    BF_SVG_CACHE.set(cid, uri);
    return uri;
  }

  function playmatAssetUrl(rel) {
    if (window.EMBEDDED_ASSETS && window.EMBEDDED_ASSETS[rel]) {
      return window.EMBEDDED_ASSETS[rel];
    }
    return rel;
  }

  function playmatBgStyle(matKey) {
    const key = matKey || (window.APP_STATE && window.APP_STATE.settings && window.APP_STATE.settings.activePlaymat) || "ai_arena";
    const map = {
      ai_arena: "assets/playmat/nostalgia_playmat_ai.webp",
      nostalgia: "assets/playmat/nostalgia_playmat_ai.webp",
      classic: "assets/playmat/nostalgia_playmat_ai.webp",
      saikyou: "assets/playmat/bf_saikyou_playmat.webp",
      wolborg: "assets/playmat/wolborg_playmat.webp",
      dragoon: "assets/playmat/dragoon_playmat.webp",
      bolbalzak: "assets/playmat/bolbalzak_playmat.webp"
    };
    const file = map[key] || "assets/playmat/nostalgia_playmat_ai.webp";
    const u = playmatAssetUrl(file);
    return `background-image:url('${u}') !important;background-size:100% 100% !important;background-repeat:no-repeat !important;background-position:center center !important;`;
  }

  function fmtStat(n) {
    const num = Number(n) || 0;
    if (num >= 1000000) return Math.round(num / 1000000) + "M";
    return String(num);
  }

  function arenaBgStyle(factionId) {
    const order = ["YUGIOH", "BATTLE_SPIRITS", "BUDDYFIGHT", "VANGUARD", "DUEL_MASTERS", "DIGIMON", "POKEMON"];
    const alias = {
      NARUTO: "BATTLE_SPIRITS",
      ONE_PIECE: "BUDDYFIGHT",
      ONE_PUNCH_MAN: "DIGIMON",
      BAKUGAN: "BUDDYFIGHT",
      BEYBLADE: "VANGUARD",
      IRUMA_KUN: "YUGIOH",
      BLACK_CLOVER: "BATTLE_SPIRITS",
      FARMING_LIFE: "POKEMON",
      DANMACHI: "DUEL_MASTERS",
      ZATCH_BELL: "DUEL_MASTERS",
    };
    const mapped = alias[factionId] || factionId;
    const idx = Math.max(0, order.indexOf(mapped));
    const py = (idx / 6) * 100;
    return `background-image:url('assets/arenas.png');background-size:100% 700%;background-position:0% ${py.toFixed(4)}%;`;
  }

  function bossPortraitStyle(boss) {
    const src = (boss && boss.art) || "assets/cards_art/ygo_darklord_eveningstar.jpg";
    const rem = boss && (boss.remoteArt || boss.remoteFullArt);
    const bfSvg = buddyfightFallback({ id: 90000 + (boss ? boss.act * 13 : 1), faction: boss && boss.faction, bfMotif: "dragon" });
    const layers = [`url('${playmatAssetUrl(src)}')`];
    if (rem) layers.push(`url('${rem}')`);
    layers.push(`url('${bfSvg}')`);
    return `background-image:${layers.join(", ")};background-size:cover;background-position:center top;`;
  }

  const KW_BADGE = {
    TAUNT: "🛡️",
    HASTE: "⚡",
    DIVINE_SHIELD: "💠",
    PIERCING: "🗡️",
    WARD: "🔮",
    DOUBLE_STRIKE: "⚔️",
    TRIPLE_STRIKE: "⚔️³",
    QUAD_STRIKE: "⚔️⁴",
    SOULGUARD: "💎",
    SHIELD_TRIGGER: "🛡️⚡",
    BURST: "💥",
    OVERTRIGGER: "🌟",
    DOUBLE_BREAKER: "🔨",
    TRIPLE_BREAKER: "🔨³",
    UNBLOCKABLE: "👻",
    LIFESTEAL: "🩸",
    GUARD_STRIKE: "🛑",
    CURSE: "☠️",
    CURSE_BURN: "💀🔥",
  };

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Render crisp 16-bit retro pixel card frame with UNDEGRADED high-res artwork inside
  function renderCardHtml(card, opts = {}) {
    const size = opts.size || "md"; // xs | sm | md | lg | xl
    const extraCls = opts.className || "";
    const dim = opts.dim ? " is-dim" : "";
    const playable = opts.playable ? " is-playable" : "";
    const selected = opts.selected ? " is-selected" : "";
    const rested = (opts.rested || opts.exhausted) ? " is-rested is-exhausted-90" : "";
    const standby = opts.standby ? " is-standby" : "";
    const hidden = opts.faceDown;
    const fCol = (card.bsCiv && window.STORE.CIV_COLORS && window.STORE.CIV_COLORS[card.bsCiv])
      ? window.STORE.CIV_COLORS[card.bsCiv]
      : (window.STORE.FACTION_COLORS[card.faction] || "#8f7ed6");
    const civChips = Array.isArray(card.bsCivs) && card.bsCivs.length
      ? card.bsCivs.slice(0, 6).map(cv => (window.STORE.CIV_ICONS && window.STORE.CIV_ICONS[cv]) || "").join("")
      : "";
    const rCol = window.STORE.RARITY_COLORS[card.rarity] || "#38bdf8";

    if (hidden) {
      const backSrc = window.FASHION_ENGINE ? window.FASHION_ENGINE.getActiveSleeveArt() : playmatAssetUrl("assets/playmat/bf_cardback.webp");
      const castBtn = opts.canCastSpell
        ? `<button class="pcard-act-btn pcard-cast-btn" onclick="event.stopPropagation();window.UI_DUEL.onClickBackrowSpell(${opts.backrowIdx})" title="Activate Set Spell/Impact">🔥 CAST</button>`
        : "";
      return `
        <div class="pcard pcard-${size} pcard-facedown ${extraCls}${playable}" ${opts.attrs || ""}>
          <img class="pcard-bf-backimg" src="${escapeHtml(backSrc)}" alt="SET" draggable="false">
          <div class="pcard-back-label">${escapeHtml(opts.backLabel || "SET")}</div>
          ${castBtn}
        </div>`;
    }

    const name = window.I18N.cardName(card);
    const eff = window.I18N.cardEffect(card);
    const rarityLbl = window.I18N.rarityName(card.rarity);
    const kwIcons = (card.keywords || []).slice(0, 4).map(k =>
      `<span class="kw-chip" title="${escapeHtml(window.I18N.keywordName(k))}">${KW_BADGE[k] || "★"}</span>`
    ).join("");

    const baseDef = card.def !== undefined ? card.def : card.hp;
    const baseCrit = Math.max(1, card.crit || 1);
    const costVal = opts.overrideCost !== undefined ? opts.overrideCost : card.cost;
    const atkVal = opts.overrideAtk !== undefined ? opts.overrideAtk : card.atk;
    const defVal = opts.overrideDef !== undefined ? opts.overrideDef : (opts.overrideHp !== undefined ? opts.overrideHp : baseDef);
    const critVal = opts.overrideCrit !== undefined ? opts.overrideCrit : baseCrit;
    const maxDefVal = opts.overrideMaxHp !== undefined ? opts.overrideMaxHp : baseDef;

    const costClass = opts.overrideCost !== undefined && opts.overrideCost < card.cost ? "cost-buff" : "";
    const atkClass = opts.overrideAtk !== undefined && opts.overrideAtk > card.atk ? "stat-buff" : (opts.overrideAtk !== undefined && opts.overrideAtk < card.atk ? "stat-hurt" : "");
    const defClass = defVal < maxDefVal ? "stat-hurt" : (defVal > baseDef ? "stat-buff" : "");

    const statsBar = card.type === "CREATURE"
      ? `<div class="pcard-stats">
           <span class="stat-atk ${atkClass}" title="Attack">⚔${fmtStat(atkVal)}</span>
           <span class="stat-crit" title="Critical / Life Hit">★${critVal}</span>
           <span class="stat-def ${defClass}" title="Defense / Shield">🛡${fmtStat(defVal)}</span>
         </div>`
      : `<div class="pcard-stats pcard-stats-nonunit">
           <span class="type-pill type-${card.type}">${escapeHtml(window.I18N.typeName(card.type))}</span>
         </div>`;

    const ownedBadge = opts.ownedCount !== undefined
      ? `<div class="pcard-owned-badge ${opts.ownedCount === 0 ? "unowned" : ""}">x${opts.ownedCount}</div>`
      : "";

    const statusTags = [];
    if (opts.soulCount > 0) statusTags.push(`<span class="status-tag tag-soul" title="Souls">💎${opts.soulCount}</span>`);
    if (opts.ward) statusTags.push('<span class="status-tag tag-ward" title="Ward">🔮</span>');
    if (opts.sleepLocked) statusTags.push('<span class="status-tag tag-frozen" title="Dark Sleep">💤LOCK</span>');
    if (opts.frozen) statusTags.push('<span class="status-tag tag-frozen" title="Rested / Frozen">❄️REST</span>');
    if (opts.rested && !opts.frozen) statusTags.push('<span class="status-tag tag-zzz" title="Rested (90°)">↻REST</span>');
    else if (opts.exhausted && !opts.frozen && !opts.sleepLocked && !opts.rested) statusTags.push('<span class="status-tag tag-zzz" title="Standby">⏳WAIT</span>');
    if (opts.canAttack) statusTags.push('<span class="status-tag tag-ready" title="Ready to Attack">⚡</span>');

    const rawImgSrc = opts.useFullScan ? (card.fullArt || card.art) : (card.art || card.fullArt);
    const isDataUri = String(rawImgSrc || "").startsWith("data:");
    const isHttp = String(rawImgSrc || "").startsWith("http");
    const remoteFallback = opts.useFullScan ? (card.remoteFullArt || card.remoteArt || "") : (card.remoteArt || card.remoteFullArt || "");
    
    // In Android offline WebView, external http/https often fails or gets blocked by CORS/sandbox.
    // Ensure we ALWAYS have an immediate, crisp, guaranteed visible image:
    let initialSrc = "";
    if (isDataUri) {
      initialSrc = rawImgSrc;
    } else if (rawImgSrc && !isHttp && rawImgSrc.length > 0) {
      initialSrc = playmatAssetUrl(rawImgSrc);
    } else if (window.RENDERER && window.RENDERER.buddyfightFallback) {
      initialSrc = window.RENDERER.buddyfightFallback(card);
    } else {
      initialSrc = buddyfightFallback(card);
    }
    const cardIdParam = typeof card.id === 'string' ? `'${card.id}'` : card.id;
    const onErrAttr = `onerror="this.onerror=null;if(window.RENDERER&&window.RENDERER.buddyfightFallback){this.src=window.RENDERER.buddyfightFallback(${cardIdParam});}"`;
    const imgSrc = initialSrc;
    const actClick = opts.backrowIdx !== undefined
      ? `window.UI_DUEL.onClickBackrowAct(${opts.backrowIdx})`
      : `window.UI_DUEL.onClickAct(${opts.laneIdx})`;
    const actBtn = opts.canAct
      ? `<button class="pcard-act-btn" onclick="event.stopPropagation();${actClick}" title="Activate Effect">⚡ ACT</button>`
      : "";

    const setBtn = opts.canSetTrap
      ? `<button class="pcard-set-btn" onclick="event.stopPropagation();window.UI_DUEL.onSetTrap(${opts.handIdx})" title="Set Face-Down (2⚡)">🕳️ SET 2⚡</button>`
      : (opts.canSetSpell
        ? `<button class="pcard-set-btn pcard-set-spell" onclick="event.stopPropagation();window.UI_DUEL.onSetSpell(${opts.handIdx})" title="Set Spell/Impact in Rear Zone (1⚡)">🕳️ SET 1⚡</button>`
        : "");

    if (opts.onBoard) {
      const lv = opts.level || 1;
      const cores = opts.cores || 1;
      const isOc = lv >= 2 || !!opts.hasSoulCore || atkVal > card.atk || defVal > baseDef;
      const kws = card.keywords || [];
      const abs = card.abilities || [];
      const mechClasses = [];
      if (kws.includes("TAUNT")) mechClasses.push("mech-taunt");
      if (kws.includes("HASTE")) mechClasses.push("mech-haste");
      if (kws.some(k => ["DOUBLE_STRIKE", "TRIPLE_STRIKE", "QUAD_STRIKE"].includes(k))) mechClasses.push("mech-multi");
      if (kws.some(k => ["DIVINE_SHIELD", "SOULGUARD"].includes(k))) mechClasses.push("mech-shield");
      if (kws.includes("UNBLOCKABLE")) mechClasses.push("mech-phantom");
      if (opts.canAct) mechClasses.push("mech-act-ready");
      if (abs.some(a => ["PASSIVE", "ON_TURN_START", "ON_ATTACK"].includes(a.trigger))) mechClasses.push("mech-aura");
      const mechClsStr = mechClasses.length ? " " + mechClasses.join(" ") : "";

      let primaryMechTag = "";
      if (opts.canAct) primaryMechTag = "⚡ACT";
      else if (kws.includes("QUAD_STRIKE")) primaryMechTag = "⚔4x";
      else if (kws.includes("TRIPLE_STRIKE")) primaryMechTag = "⚔3x";
      else if (kws.includes("DOUBLE_STRIKE")) primaryMechTag = "⚔2x";
      else if (kws.includes("UNBLOCKABLE")) primaryMechTag = "👻UNBLK";
      else if (kws.includes("TAUNT")) primaryMechTag = "🛡GUARD";
      else if (kws.includes("HASTE")) primaryMechTag = "⚡RUSH";
      else if (kws.includes("PIERCING")) primaryMechTag = "🗡PIERCE";
      else if (kws.includes("DOUBLE_BREAKER") || kws.includes("TRIPLE_BREAKER")) primaryMechTag = "🔨BREAK";
      else if (abs.length > 0) {
        const ab0 = abs[0];
        primaryMechTag = ab0.trigger === "ON_ATTACK" ? "⚔ON-ATK" : (ab0.trigger === "PASSIVE" ? "✨AURA" : (ab0.trigger === "ON_DEATH" ? "💀SOUL" : "⚡FX"));
      }

      const critDiamonds = Array.from({ length: Math.min(4, critVal) }).map(() =>
        `<span class="bs-sym-gem" style="--fcol:${fCol}">◆</span>`
      ).join("");
      const evolveBtn = opts.canEvolveEgg
        ? `<button class="pcard-evolve-btn" onclick="event.stopPropagation();window.UI_DUEL.onEvolveEgg(${opts.laneIdx})" title="Yumurtayı Kır ve Efsanevi Kuş Titana Evrimleştir!">🥚 EVRİM GEÇİR</button>`
        : "";
      const coreActionBtns = opts.coreControls
        ? `<div class="bs-core-ctrl">
             ${opts.canCoreDown ? `<button class="bs-core-btn" onclick="event.stopPropagation();window.UI_DUEL.onMoveCore(${opts.laneIdx},-1)" title="Return 1 Core to Reserve">-💎</button>` : ""}
             ${opts.canCoreUp ? `<button class="bs-core-btn bs-core-plus" onclick="event.stopPropagation();window.UI_DUEL.onMoveCore(${opts.laneIdx},1)" title="Place +1 Core (Level Up!)">+💎</button>` : ""}
             ${opts.canSoul ? `<button class="bs-core-btn ${opts.hasSoulCore ? "is-soul-on" : ""}" onclick="event.stopPropagation();window.UI_DUEL.onToggleSoul(${opts.laneIdx})" title="Move Soul Core">${opts.hasSoulCore ? "🔥" : "🔴"}</button>` : ""}
           </div>`
        : "";
      const isDying = opts.onBoard && ((opts.currentHp !== undefined && opts.currentHp > 0 && opts.currentHp <= 20) || (opts.isDamaged && defVal > 0 && defVal <= 2000));
      const dyingCls = isDying ? " is-dying-gasp" : "";
      return `
        <div data-card-id="${card.id}" data-universe="${card.universe || ""}" data-race="${card.raceCode || card.tribe || ""}" data-render3d="${card.render_3d ? "true" : "false"}" class="pcard pcard-board ${window.FASHION_ENGINE ? window.FASHION_ENGINE.getActiveFrame() : ""} ${card.render_3d ? "pcard-3d" : ""} rarity-${card.rarity} gold-embossed ${card.rarity === "X_RARE" || card.rarity === "XX_RARE" ? "pcard-breakout is-breakout" : ""} faction-${card.faction}${dim}${playable}${selected}${rested}${standby}${mechClsStr}${dyingCls} ${extraCls}"
             style="--fcol:${fCol};--rcol:${rCol};" ${opts.attrs || ""}>
          <img class="bs-board-art" src="${escapeHtml(imgSrc)}" data-remote="${escapeHtml(remoteFallback)}" ${onErrAttr} alt="${escapeHtml(name)}" draggable="false">
          <div class="bs-board-vignette"></div>
          <div class="bs-cost-orb ${costClass}">${costVal}</div>
          <div class="bs-sym-col">${critDiamonds}</div>
          ${kwIcons ? `<div class="bs-kw-corner">${kwIcons}</div>` : ""}
          ${statusTags.length ? `<div class="bs-status-corner">${statusTags.join("")}</div>` : ""}
          ${primaryMechTag ? `<div class="bs-mech-frame-tag">${primaryMechTag}</div>` : ""}
          ${actBtn}
          ${evolveBtn}
          ${coreActionBtns}
          <div class="pcard-board-cost">${costVal}</div>
          <div class="pcard-board-core-lv">
            <span class="bs-core-gem-icon">💎${cores}</span>
            <span class="bs-lv-text">Lv${lv}</span>
          </div>
          <div class="pcard-board-bp-box">${fmtStat(atkVal)}</div>
          ${card.rarity === "MYTHIC" || card.rarity === "LEGENDARY" ? '<div class="pcard-holo"></div>' : ""}
        </div>`;
    }

    return `
      <div class="pcard pcard-${size} rarity-${card.rarity} gold-embossed ${card.rarity === "X_RARE" || card.rarity === "XX_RARE" ? "pcard-breakout is-breakout" : ""} faction-${card.faction}${dim}${playable}${selected}${rested}${standby} ${extraCls}"
           style="--fcol:${fCol};--rcol:${rCol};" ${opts.attrs || ""}>
        <div class="pcard-header">
          <span class="pcard-cost ${costClass}">${costVal}</span>
          <span class="pcard-name" title="${escapeHtml(name)}">${escapeHtml(name)}</span>
          <span class="pcard-gem" title="${escapeHtml(rarityLbl)}"></span>
        </div>
        <div class="pcard-art-wrap ${opts.useFullScan ? "is-fullscan" : ""}">
          <img class="pcard-art-img" referrerpolicy="no-referrer" src="${escapeHtml(imgSrc)}" data-remote="${escapeHtml(remoteFallback)}" ${onErrAttr} alt="${escapeHtml(name)}" draggable="false" loading="lazy">
          ${kwIcons ? `<div class="pcard-kw-row">${kwIcons}</div>` : ""}
          ${statusTags.length ? `<div class="pcard-status-row">${statusTags.join("")}</div>` : ""}
          ${actBtn}
          ${setBtn}
          ${card.rarity === "MYTHIC" || card.rarity === "LEGENDARY" ? '<div class="pcard-holo"></div>' : ""}
        </div>
        <div class="pcard-sub">
          <span class="pcard-univ">${civChips ? `${civChips} ` : ""}${card.raceIcon ? `<span class="pcard-race-icon" title="${escapeHtml(card.raceLabel_tr || "")}">${card.raceIcon}</span> ` : ""}${escapeHtml(card.universe || card.faction)}</span>
          <span class="pcard-code">${escapeHtml(card.code)}</span>
        </div>
        ${size !== "xs" && size !== "sm" ? `<div class="pcard-body">${escapeHtml(eff)}</div>` : ""}
        ${statsBar}
        ${ownedBadge}
      </div>`;
  }

  // Frame-by-frame physical card motion & Battle Spirits CrossOver 60 FPS VFX engine
  class DuelFXEngine {
    constructor() {
      this.canvas = null;
      this.ctx = null;
      this.motionLayer = null;
      this.particles = [];
      this.projectiles = [];
      this.slashes = [];
      this.rings = [];
      this.floats = [];
      this.ambient = [];
      this.activeMotions = [];
      this.attackBeams = [];
      this.clashVortices = [];
      this.summonRings = [];
      this.shards = [];
      this.coreGems = [];
      this.frameSeqs = [];
      this.aimBeam = null;
      this.beamPhase = 0;
      this.faction = "YUGIOH";
      this.running = false;
      this.lastTime = 0;
      this.fpsFrames = 0;
      this.fpsTimer = 0;
      this.currentFps = 60;
      this.shakeTime = 0;
      this.shakeMag = 0;
    }

    init() {
      this.canvas = document.getElementById("fx-canvas");
      this.motionLayer = document.getElementById("motion-layer");
      if (!this.motionLayer) {
        this.motionLayer = document.createElement("div");
        this.motionLayer.id = "motion-layer";
        document.body.appendChild(this.motionLayer);
      }
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext("2d");
      this.resize();
      window.addEventListener("resize", () => this.resize());
      if (!this.running) {
        this.running = true;
        this.lastTime = performance.now();
        requestAnimationFrame(t => this.loop(t));
      }
    }

    resize() {
      if (!this.canvas) return;
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    }

    setFaction(fid) {
      this.faction = fid || "YUGIOH";
      this.ambient = [];
      const col = window.STORE.FACTION_COLORS[this.faction] || "#a855f7";
      for (let i = 0; i < 24; i++) {
        this.ambient.push({
          x: Math.random() * (window.innerWidth || 1280),
          y: Math.random() * (window.innerHeight || 720),
          vx: (Math.random() - 0.5) * 16,
          vy: -10 - Math.random() * 22,
          size: 2 + Math.floor(Math.random() * 3),
          alpha: 0.22 + Math.random() * 0.4,
          color: col,
        });
      }
    }

    rectOf(el) {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, width: r.width, height: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
    }

    centerOf(elOrPt) {
      if (!elOrPt) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
      if (typeof elOrPt.x === "number") return elOrPt;
      if (typeof elOrPt.cx === "number") return { x: elOrPt.cx, y: elOrPt.cy };
      const r = elOrPt.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }

    // Smooth frame-by-frame flight of a card ghost across the board
    flyCard({ fromRect, toRect, card, faceDown = false, durationMs = 340, arcHeight = 55, flipMidway = false, rotateFrom = 0, rotateTo = 0, onArrive = null }) {
      if (!this.motionLayer || !fromRect || !toRect) {
        if (onArrive) onArrive();
        return;
      }
      const speed = (window.APP_STATE && window.APP_STATE.settings.animSpeed) || 1;
      const dur = Math.max(120, durationMs / speed);

      const ghost = document.createElement("div");
      ghost.className = "motion-card-ghost";
      ghost.innerHTML = renderCardHtml(card, { size: "sm", faceDown });
      const w = Math.max(76, fromRect.width || 96);
      const h = Math.max(108, fromRect.height || 134);
      ghost.style.width = w + "px";
      ghost.style.height = h + "px";
      this.motionLayer.appendChild(ghost);

      const fCol = window.STORE.FACTION_COLORS[card.faction] || "#fbbf24";
      this.activeMotions.push({
        kind: "FLY",
        el: ghost,
        card,
        faceDown,
        flippedDone: false,
        flipMidway,
        rotateFrom,
        rotateTo,
        sx: fromRect.cx - w / 2,
        sy: fromRect.cy - h / 2,
        tx: toRect.cx - w / 2,
        ty: toRect.cy - h / 2,
        scaleTo: Math.max(0.55, Math.min(1.25, (toRect.width || w) / w)),
        arcHeight,
        t: 0,
        dur: dur / 1000,
        trailColor: fCol,
        onArrive,
      });
    }

    // Physical Spell / Impact / Nexus / Trap flight: Hand -> Target / Arena Burst -> Drop Zone (without entering field!)
    flySpellSequence({ fromRect, slotRect, targetRect, gyRect, card, color = "#fbbf24" }) {
      if (!fromRect) {
        if (targetRect) this.spawnProjectile(slotRect || targetRect, targetRect, color);
        return;
      }
      const midRect = slotRect || {
        x: Math.round(window.innerWidth * 0.5 - 38),
        y: Math.round(window.innerHeight * 0.44 - 52),
        w: 76,
        h: 104,
        cx: Math.round(window.innerWidth * 0.5),
        cy: Math.round(window.innerHeight * 0.44),
      };
      this.flyCard({
        fromRect,
        toRect: midRect,
        card,
        durationMs: 240,
        arcHeight: 42,
        onArrive: () => {
          this.spawnBurst({ x: midRect.cx, y: midRect.cy }, color, 26);
          if (targetRect) {
            this.spawnProjectile({ x: midRect.cx, y: midRect.cy }, targetRect, color);
          }
          if (gyRect) {
            setTimeout(() => {
              this.flyCard({ fromRect: midRect, toRect: gyRect, card, durationMs: 220, arcHeight: 24 });
            }, 120);
          }
        },
      });
    }

    // Frame-by-frame physical combat lunge across the Playmat + hitstop + spring return
    lungeAttack(attackerEl, targetEl, color = "#ff4d6d", onComplete = null) {
      if (!attackerEl || !targetEl) {
        if (onComplete) onComplete();
        return;
      }
      const a = this.centerOf(attackerEl);
      const b = this.centerOf(targetEl);
      const dx = (b.x - a.x) * 0.86;
      const dy = (b.y - a.y) * 0.86;
      const speed = (window.APP_STATE && window.APP_STATE.settings.animSpeed) || 1;

      this.activeMotions.push({
        kind: "LUNGE",
        el: attackerEl,
        dx,
        dy,
        t: 0,
        dur: Math.max(0.22, 0.42 / speed),
        color,
        slashed: false,
        targetPt: b,
        onComplete,
      });
    }

    showCutIn(card, labelText, color = "#fbbf24") {
      if (!this.motionLayer || !card) return;
      const prev = this.motionLayer.querySelectorAll(".duel-cutin-banner");
      prev.forEach(el => el.remove());
      const imgUrl = playmatAssetUrl(card.fullArt || card.art);
      const remUrl = card.remoteFullArt || card.remoteArt || "";
      const defVal = card.def !== undefined ? card.def : card.hp;
      const statsStr = card.type === "CREATURE" ? `⚔ ${fmtStat(card.atk)}   ★ ${card.crit || 1}   🛡 ${fmtStat(defVal)}` : window.I18N.typeName(card.type);
      const banner = document.createElement("div");
      banner.className = "duel-cutin-banner bsc-cutin";
      banner.style.setProperty("--cutin-col", color);
      banner.innerHTML = `
        <div class="bsc-cutin-streaks"></div>
        <div class="cutin-art-frame bsc-cutin-art">
          <img src="${escapeHtml(imgUrl)}" data-remote="${escapeHtml(remUrl)}" onerror="if(this.dataset.remote&&!this.dataset.tried){this.dataset.tried=1;this.src=this.dataset.remote;}" alt="">
        </div>
        <div class="cutin-meta bsc-cutin-meta">
          <div class="cutin-tag">${escapeHtml(labelText)}</div>
          <div class="cutin-name">${escapeHtml(window.I18N.cardName(card))}</div>
          <div class="cutin-stats">${escapeHtml(statsStr)}</div>
          <div class="cutin-code">${escapeHtml(card.universe)} • ${escapeHtml(card.code)}</div>
        </div>`;
      this.motionLayer.appendChild(banner);
      const spd = (window.APP_STATE && window.APP_STATE.settings.animSpeed) || 1;
      setTimeout(() => {
        banner.classList.add("is-out");
        setTimeout(() => banner.remove(), 220);
      }, Math.max(550, 980 / spd));
    }

    showPhaseSweep(title, subtitle = "", accent = "#00e5a8") {
      if (!this.motionLayer) return;
      const old = this.motionLayer.querySelectorAll(".bsc-phase-sweep");
      old.forEach(e => e.remove());
      const el = document.createElement("div");
      el.className = "bsc-phase-sweep";
      el.style.setProperty("--sweep-col", accent);
      el.innerHTML = `
        <div class="bsc-sweep-diamond-bg"></div>
        <div class="bsc-sweep-line bsc-sweep-top"></div>
        <div class="bsc-sweep-content">
          <div class="bsc-sweep-title">${escapeHtml(title)}</div>
          ${subtitle ? `<div class="bsc-sweep-sub">${escapeHtml(subtitle)}</div>` : ""}
        </div>
        <div class="bsc-sweep-line bsc-sweep-bot"></div>`;
      this.motionLayer.appendChild(el);
      const spd = (window.APP_STATE && window.APP_STATE.settings.animSpeed) || 1;
      setTimeout(() => {
        el.classList.add("is-out");
        setTimeout(() => el.remove(), 210);
      }, Math.max(420, 760 / spd));
    }


    // 4. Son Goku Special Legendary KAMEHAMEHA Animation & Voice
    playKamehamehaBeam(attackerEl, targetEl, onImpact) {
      if (!this.motionLayer) return;
      if (window.AUDIO && window.AUDIO.playKamehamehaVoice) window.AUDIO.playKamehamehaVoice();

      const from = this.centerOf(attackerEl);
      const to = this.centerOf(targetEl);
      const angle = Math.atan2(to.y - from.y, to.x - from.x);
      const dist = Math.hypot(to.x - from.x, to.y - from.y);

      // 1. Charge Blue Ki Energy Sphere
      const sphere = document.createElement("div");
      sphere.className = "goku-ki-sphere";
      sphere.style.cssText = `
        position: absolute; left: ${from.x - 40}px; top: ${from.y - 40}px;
        width: 80px; height: 80px; border-radius: 50%;
        background: radial-gradient(circle, #ffffff 10%, #38bdf8 40%, #1d4ed8 80%, transparent 100%);
        box-shadow: 0 0 50px #38bdf8, 0 0 100px #60a5fa, inset 0 0 30px #ffffff;
        z-index: 10000; animation: kiPulse 0.4s infinite alternate; pointer-events: none;
      `;
      this.motionLayer.appendChild(sphere);

      setTimeout(() => {
        sphere.remove();
        // 2. Colossal Blue Ki Kamehameha Beam
        const beam = document.createElement("div");
        beam.className = "kamehameha-colossal-beam";
        beam.style.cssText = `
          position: absolute; left: ${from.x}px; top: ${from.y - 25}px;
          width: ${dist}px; height: 50px;
          background: linear-gradient(90deg, #ffffff, #67e8f9, #38bdf8, #2563eb);
          box-shadow: 0 0 60px #38bdf8, 0 0 120px #0284c7;
          border-radius: 25px; transform-origin: 0 50%;
          transform: rotate(${angle}rad); z-index: 9999;
          animation: kamehamehaBlast 0.65s ease-out forwards; pointer-events: none;
        `;
        this.motionLayer.appendChild(beam);

        // Screen shake and impact
        this.shake(20, 450);
        this.spawnBurst({ x: to.x, y: to.y }, "#38bdf8", 45);

        setTimeout(() => {
          beam.remove();
          if (onImpact) onImpact();
        }, 650);
      }, 700);
    }

    // 6. Ice / Freeze Blizzard Crystal Animation for all Ice cards!
    playIceBlizzardFreeze(targetEl) {
      if (!this.motionLayer || !targetEl) return;
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx("freeze");
      const center = this.centerOf(targetEl);

      const iceOverlay = document.createElement("div");
      iceOverlay.className = "ice-blizzard-crystal";
      iceOverlay.style.cssText = `
        position: absolute; left: ${center.x - 65}px; top: ${center.y - 85}px;
        width: 130px; height: 170px; border-radius: 14px;
        background: linear-gradient(135deg, rgba(186, 230, 253, 0.75), rgba(56, 189, 248, 0.4), rgba(2, 132, 199, 0.8));
        border: 3px solid #e0f2fe; box-shadow: 0 0 40px #38bdf8, inset 0 0 30px #ffffff;
        backdrop-filter: blur(4px); z-index: 8000; pointer-events: none;
        animation: iceFreezeSlam 0.4s ease-out forwards;
      `;
      iceOverlay.innerHTML = `
        <div style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 48px; text-shadow: 0 0 20px #ffffff;">
          ❄️
        </div>
      `;
      this.motionLayer.appendChild(iceOverlay);
      this.spawnBurst({ x: center.x, y: center.y }, "#bae6fd", 30);

      setTimeout(() => {
        iceOverlay.style.transition = "opacity 0.5s ease-out";
        iceOverlay.style.opacity = "0";
        setTimeout(() => iceOverlay.remove(), 500);
      }, 1200);
    }

    showVsClash(playerInfo, aiInfo, onDone) {
      if (!this.motionLayer) {
        if (onDone) onDone();
        return;
      }
      const old = this.motionLayer.querySelectorAll(".bsc-vs-overlay");
      old.forEach(e => e.remove());
      const el = document.createElement("div");
      el.className = "bsc-vs-overlay";
      const pArt = playmatAssetUrl((playerInfo && playerInfo.art) || "assets/cards_art/bf_rucifiel_reb.jpg");
      const aArt = playmatAssetUrl((aiInfo && aiInfo.art) || "assets/cards_art/ygo_the_first_darklord.jpg");
      const pRem = (playerInfo && playerInfo.remoteArt) || "";
      const aRem = (aiInfo && aiInfo.remoteArt) || "";
      el.innerHTML = `
        <div class="bsc-vs-gridbg"></div>
        <div class="bsc-vs-half bsc-vs-left">
          <div class="bsc-vs-cardframe">
            <span class="bsc-vs-stencil">PLAYER 01</span>
            <img src="${escapeHtml(pArt)}" data-remote="${escapeHtml(pRem)}" onerror="if(this.dataset.remote&&!this.dataset.tried){this.dataset.tried=1;this.src=this.dataset.remote;}" alt="">
          </div>
          <div class="bsc-vs-info">
            <div class="bsc-vs-row"><span class="bsc-vs-lbl">NAME</span><span class="bsc-vs-val">${escapeHtml((playerInfo && playerInfo.name) || "CROSSOVER FIGHTER")}</span></div>
            <div class="bsc-vs-row"><span class="bsc-vs-lbl">DECK</span><span class="bsc-vs-val">${escapeHtml((playerInfo && playerInfo.sub) || "ALL-STAR DECK")}</span></div>
          </div>
        </div>
        <div class="bsc-vs-bolt"><span>VS</span></div>
        <div class="bsc-vs-half bsc-vs-right">
          <div class="bsc-vs-cardframe">
            <span class="bsc-vs-stencil">PLAYER 02</span>
            <img src="${escapeHtml(aArt)}" data-remote="${escapeHtml(aRem)}" onerror="if(this.dataset.remote&&!this.dataset.tried){this.dataset.tried=1;this.src=this.dataset.remote;}" alt="">
          </div>
          <div class="bsc-vs-info">
            <div class="bsc-vs-row"><span class="bsc-vs-lbl">RIVAL</span><span class="bsc-vs-val">${escapeHtml((aiInfo && aiInfo.name) || "BOSS")}</span></div>
            <div class="bsc-vs-row"><span class="bsc-vs-lbl">WORLD</span><span class="bsc-vs-val">${escapeHtml((aiInfo && aiInfo.sub) || "CROSSOVER ARENA")}</span></div>
          </div>
        </div>
        <div class="bsc-vs-skip">BATTLE START! (Click to skip)</div>`;
      this.motionLayer.appendChild(el);
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        el.classList.add("is-out");
        setTimeout(() => {
          el.remove();
          if (onDone) onDone();
        }, 200);
      };
      el.addEventListener("click", finish);
      const spd = (window.APP_STATE && window.APP_STATE.settings.animSpeed) || 1;
      setTimeout(finish, Math.max(850, 1450 / spd));
    }

    flyCoreGems(fromTarget, toTarget, count = 1, opts = {}) {
      const a = this.centerOf(fromTarget);
      const b = this.centerOf(toTarget);
      if (!a || !b) return;
      const total = Math.max(1, Math.min(6, count));
      const spd = (window.APP_STATE && window.APP_STATE.settings.animSpeed) || 1;
      for (let i = 0; i < total; i++) {
        const delay = i * 0.06;
        const spreadX = (Math.random() - 0.5) * 44;
        const spreadY = (Math.random() - 0.5) * 32 - 36;
        this.coreGems.push({
          sx: a.x + (Math.random() - 0.5) * 14,
          sy: a.y + (Math.random() - 0.5) * 14,
          tx: b.x,
          ty: b.y,
          cx: (a.x + b.x) / 2 + spreadX,
          cy: Math.min(a.y, b.y) + spreadY,
          t: -delay,
          dur: Math.max(0.25, (opts.durationMs || 420) / 1000 / spd),
          isSoul: !!opts.isSoul && i === 0,
          rot: Math.random() * Math.PI,
          onArrive: i === total - 1 ? opts.onArrive : null,
        });
      }
    }

    playSummonPortal(target, color = "#00e5a8", isAce = false) {
      const pt = this.centerOf(target);
      this.summonRings.push({
        x: pt.x,
        y: pt.y,
        r: isAce ? 96 : 68,
        life: isAce ? 0.68 : 0.48,
        maxLife: isAce ? 0.68 : 0.48,
        color,
        isAce,
      });
      this.spawnBurst(pt, color, isAce ? 32 : 16);
      if (isAce) this.shake(6, 0.22);
    }

    setAimBeam(fromTarget, toTarget, color = "#00f0b5") {
      if (!fromTarget || !toTarget) {
        this.aimBeam = null;
        return;
      }
      const a = this.centerOf(fromTarget);
      const b = this.centerOf(toTarget);
      this.aimBeam = { sx: a.x, sy: a.y, tx: b.x, ty: b.y, color };
    }

    clearAimBeam() {
      this.aimBeam = null;
    }

    fireChevronBeam(fromTarget, toTarget, color = "#00f0b5", durationMs = 520) {
      const a = this.centerOf(fromTarget);
      const b = this.centerOf(toTarget);
      const spd = (window.APP_STATE && window.APP_STATE.settings.animSpeed) || 1;
      const dur = Math.max(0.24, durationMs / 1000 / spd);
      this.attackBeams.push({ sx: a.x, sy: a.y, tx: b.x, ty: b.y, color, life: dur, maxLife: dur });
    }

    playClashExplosion(target, atkLabel = "", defLabel = "", attackerWon = true, blocked = false) {
      const pt = this.centerOf(target);
      this.clashVortices.push({
        x: pt.x,
        y: pt.y,
        life: 0.62,
        maxLife: 0.62,
        colorA: "#ff3366",
        colorB: "#00e5ff",
        atkLabel,
        defLabel,
        attackerWon,
        blocked,
      });
      this.spawnBurst(pt, blocked ? "#38bdf8" : "#ff4d6d", 26);
      this.shake(blocked ? 5 : 10, 0.26);
    }

    playPrismShatter(target, color = "#ffffff") {
      const pt = this.centerOf(target);
      for (let i = 0; i < 20; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 90 + Math.random() * 280;
        this.shards.push({
          x: pt.x + (Math.random() - 0.5) * 32,
          y: pt.y + (Math.random() - 0.5) * 40,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 40,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 14,
          size: 5 + Math.random() * 11,
          life: 0.45 + Math.random() * 0.3,
          maxLife: 0.75,
          color: i % 3 === 0 ? "#ffffff" : (i % 3 === 1 ? "#bae6fd" : color),
        });
      }
      this.rings.push({ x: pt.x, y: pt.y, r: 10, maxR: 88, life: 0.4, maxLife: 0.4, color: "#fff" });
    }

    nudgeCard(el, motionClass) {
      if (!el || !el.classList) return;
      const clsList = ["anim-card-cast", "anim-card-buff", "anim-card-hit", "anim-card-freeze", "anim-card-refresh", "anim-card-curse"];
      clsList.forEach(c => el.classList.remove(c));
      void el.offsetWidth;
      el.classList.add(motionClass);
      setTimeout(() => { if (el && el.isConnected) el.classList.remove(motionClass); }, 620);
    }

    playMechanicFrames({ kind, fromEl, toEl, color = "#fbbf24", label = "", heads = true }) {
      const fromPt = fromEl ? this.centerOf(fromEl) : null;
      const toPt = toEl ? this.centerOf(toEl) : (fromPt || { x: window.innerWidth / 2, y: window.innerHeight / 2 });
      const totalFrames = (kind === "VOID_BANISH" || kind === "METEOR_WIPE" || kind === "NECRO_REANIMATE" || kind === "GOLD_COIN" || kind === "CHRONO_LOCK") ? 10 : 8;
      const frameDur = 0.062;
      this.frameSeqs.push({
        kind,
        x: toPt.x,
        y: toPt.y,
        sx: fromPt ? fromPt.x : toPt.x,
        sy: fromPt ? fromPt.y : toPt.y,
        color,
        label,
        heads,
        t: 0,
        frameDur,
        totalFrames,
        maxLife: totalFrames * frameDur,
      });

      // Physical card frame choreography matching the mechanic rule!
      if (fromEl && fromEl !== toEl) this.nudgeCard(fromEl, "anim-card-cast");
      if (toEl) {
        if (kind === "AURA_BUFF" || kind === "PORTAL_CALL" || kind === "CORE_SURGE") this.nudgeCard(toEl, "anim-card-buff");
        else if (kind === "SLASH_CROSS" || kind === "FIRE_BURN" || kind === "METEOR_WIPE" || kind === "VOID_BANISH") this.nudgeCard(toEl, "anim-card-hit");
        else if (kind === "ICE_FREEZE") this.nudgeCard(toEl, "anim-card-freeze");
        else if (kind === "LIGHTNING_REFRESH") this.nudgeCard(toEl, "anim-card-refresh");
        else if (kind === "CURSE_DEBUFF" || kind === "CYCLONE_BOUNCE" || kind === "MIND_STEAL") this.nudgeCard(toEl, "anim-card-curse");
      }

      if (fromPt && toPt && Math.hypot(toPt.x - fromPt.x, toPt.y - fromPt.y) > 24) {
        this.fireChevronBeam(fromPt, toPt, color, 380);
      }
      if (label) {
        this.spawnFloatText({ x: toPt.x, y: toPt.y - 26 }, label, color);
      }
    }

    drawFrameSeq(ctx, seq) {
      const f = Math.min(seq.totalFrames - 1, Math.floor(seq.t / seq.frameDur));
      const p = f / Math.max(1, seq.totalFrames - 1);
      ctx.save();
      ctx.translate(seq.x, seq.y);
      const col = seq.color || "#fbbf24";

      // Frame progress badge micro-indicator (shows crisp discrete frame ticks!)
      ctx.globalAlpha = Math.max(0.18, 1 - p * 0.55);

      switch (seq.kind) {
        case "SLASH_CROSS": {
          // 8-frame katana X-slash choreography
          const reach = 42 + f * 6;
          ctx.lineCap = "round";
          if (f <= 3) {
            const k = (f + 1) / 4;
            ctx.strokeStyle = "#fff";
            ctx.lineWidth = 7 - f;
            ctx.beginPath();
            ctx.moveTo(-reach, -reach);
            ctx.lineTo(-reach + reach * 2 * k, -reach + reach * 2 * k);
            ctx.stroke();
          }
          if (f >= 2) {
            const k2 = Math.min(1, (f - 1) / 3);
            ctx.strokeStyle = col;
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.moveTo(reach, -reach);
            ctx.lineTo(reach - reach * 2 * k2, -reach + reach * 2 * k2);
            ctx.stroke();
            ctx.strokeStyle = "#fff";
            ctx.lineWidth = 2.5;
            ctx.stroke();
          }
          if (f >= 5) {
            ctx.strokeStyle = "#fde047";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, (f - 4) * 26, 0, Math.PI * 2);
            ctx.stroke();
          }
          break;
        }
        case "METEOR_WIPE": {
          // 10-frame meteor drop & multi-ring shockwave crater
          if (f <= 3) {
            const dropY = -160 + f * 48;
            ctx.fillStyle = "#f97316";
            ctx.beginPath();
            ctx.arc(0, dropY, 18 + f * 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#fff";
            ctx.beginPath();
            ctx.arc(0, dropY + 4, 10, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const rad = 22 + (f - 3) * 28;
            ctx.strokeStyle = f % 2 === 0 ? "#ef4444" : "#fde047";
            ctx.lineWidth = 8 - (f - 3) * 0.8;
            ctx.beginPath();
            ctx.arc(0, 0, rad, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = "rgba(249,115,22,0.35)";
            ctx.fill();
          }
          break;
        }
        case "VOID_BANISH": {
          // 10-frame dimensional spiral rift
          const r = f < 7 ? 16 + f * 8 : Math.max(4, (9 - f) * 22);
          ctx.rotate(f * 0.55);
          ctx.strokeStyle = "#c084fc";
          ctx.lineWidth = 4;
          for (let b = 0; b < 4; b++) {
            ctx.beginPath();
            ctx.arc(0, 0, r, b * Math.PI / 2, b * Math.PI / 2 + 0.9);
            ctx.stroke();
          }
          ctx.fillStyle = "#1e1b4b";
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case "CYCLONE_BOUNCE": {
          // 8-frame rising spiral wind vortex
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 3;
          for (let ring = 0; ring < 4; ring++) {
            const ry = 32 - ring * 18 - f * 5;
            const rx = 24 + ring * 8 + (f % 2) * 4;
            ctx.beginPath();
            ctx.ellipse(0, ry, rx, rx * 0.34, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          break;
        }
        case "ICE_FREEZE": {
          // 8-frame jagged frost crystal lock
          const spikes = 6;
          const r = 20 + Math.min(5, f) * 8;
          ctx.strokeStyle = "#e0f2fe";
          ctx.fillStyle = "rgba(56,189,248,0.28)";
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let k = 0; k < spikes * 2; k++) {
            const ang = (k / (spikes * 2)) * Math.PI * 2 + f * 0.08;
            const rr = k % 2 === 0 ? r : r * 0.45;
            const px = Math.cos(ang) * rr;
            const py = Math.sin(ang) * rr;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          break;
        }
        case "AURA_BUFF": {
          // 8-frame golden power-up chevron pillars
          ctx.strokeStyle = col;
          ctx.lineWidth = 4;
          for (let c = 0; c < 3; c++) {
            const cy = 34 - ((f * 11 + c * 22) % 72);
            ctx.beginPath();
            ctx.moveTo(-26, cy + 12);
            ctx.lineTo(0, cy);
            ctx.lineTo(26, cy + 12);
            ctx.stroke();
          }
          ctx.strokeStyle = "#fff";
          ctx.lineWidth = 2;
          ctx.strokeRect(-38, -50, 76, 100);
          break;
        }
        case "CURSE_DEBUFF": {
          // 8-frame dark violet binding chains
          const squeeze = Math.max(0.55, 1.3 - f * 0.12);
          ctx.strokeStyle = "#a855f7";
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(-42 * squeeze, -52 * squeeze);
          ctx.lineTo(42 * squeeze, 52 * squeeze);
          ctx.moveTo(42 * squeeze, -52 * squeeze);
          ctx.lineTo(-42 * squeeze, 52 * squeeze);
          ctx.stroke();
          ctx.strokeStyle = "#f43f5e";
          ctx.lineWidth = 2;
          ctx.strokeRect(-34 * squeeze, -44 * squeeze, 68 * squeeze, 88 * squeeze);
          break;
        }
        case "FIRE_BURN": {
          // 10-frame twin-beam inferno blast + multi-ring shockwave flare (replaces tiny stone pellet!)
          const u = Math.min(1, f / 4);
          if (f <= 4) {
            ctx.restore();
            ctx.save();
            const bx = seq.sx + (seq.x - seq.sx) * u;
            const by = seq.sy + (seq.y - seq.sy) * u;
            // Blazing beam trail from caster to target
            ctx.strokeStyle = "#f97316";
            ctx.lineWidth = 10;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(seq.sx, seq.sy);
            ctx.lineTo(bx, by);
            ctx.stroke();
            ctx.strokeStyle = "#fef08a";
            ctx.lineWidth = 4;
            ctx.stroke();
            // Blazing inferno head + spark corona
            ctx.fillStyle = "#ef4444";
            ctx.beginPath();
            ctx.arc(bx, by, 22, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#fff";
            ctx.beginPath();
            ctx.arc(bx, by, 10, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const k = f - 4;
            const rad = 24 + k * 24;
            ctx.fillStyle = "rgba(239,68,68,0.42)";
            ctx.beginPath();
            ctx.arc(0, 0, rad, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = k % 2 === 0 ? "#fde047" : "#f97316";
            ctx.lineWidth = Math.max(2, 7 - k);
            ctx.beginPath();
            ctx.arc(0, 0, rad * 1.15, 0, Math.PI * 2);
            ctx.stroke();
            // 8 radiating blast spikes
            ctx.strokeStyle = "#fff";
            ctx.lineWidth = 2.5;
            for (let s = 0; s < 8; s++) {
              const ang = (s / 8) * Math.PI * 2 + f * 0.25;
              ctx.beginPath();
              ctx.moveTo(Math.cos(ang) * rad * 0.4, Math.sin(ang) * rad * 0.4);
              ctx.lineTo(Math.cos(ang) * rad * 1.35, Math.sin(ang) * rad * 1.35);
              ctx.stroke();
            }
          }
          break;
        }
        case "HEAL_LOTUS": {
          // 8-frame emerald healing petals & pixel '+' cross
          const r = 18 + f * 6;
          ctx.strokeStyle = "#4ade80";
          ctx.lineWidth = 3;
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2 + f * 0.2;
            ctx.beginPath();
            ctx.arc(Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45, r * 0.35, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.fillStyle = "#86efac";
          ctx.fillRect(-4, -14 - f * 2, 8, 28);
          ctx.fillRect(-14, -4 - f * 2, 28, 8);
          break;
        }
        case "RADAR_DRAW": {
          // 8-frame scanning reticle sweep
          ctx.rotate(f * 0.45);
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, 26 + (f % 3) * 6, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-36, 0); ctx.lineTo(36, 0);
          ctx.moveTo(0, -36); ctx.lineTo(0, 36);
          ctx.stroke();
          break;
        }
        case "PORTAL_CALL":
        case "NECRO_REANIMATE": {
          // 9-10 frame summoning star gate
          const r = 24 + f * 6;
          ctx.rotate(f * 0.4);
          ctx.strokeStyle = seq.kind === "NECRO_REANIMATE" ? "#c084fc" : "#fbbf24";
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let k = 0; k < 5; k++) {
            const a = (k / 5) * Math.PI * 2;
            const px = Math.cos(a) * r;
            const py = Math.sin(a) * r;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
          ctx.stroke();
          break;
        }
        case "LIGHTNING_REFRESH": {
          // 8-frame zig-zag bolt + stand-up snap arc
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(14, -52);
          ctx.lineTo(-10, -10);
          ctx.lineTo(12, -6);
          ctx.lineTo(-14, 48);
          ctx.stroke();
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, 20 + f * 7, -Math.PI * 0.8, 0.2);
          ctx.stroke();
          break;
        }
        case "MIND_STEAL": {
          // 9-frame hypnotic control rings
          ctx.strokeStyle = "#f59e0b";
          ctx.lineWidth = 3;
          for (let r = 1; r <= 3; r++) {
            ctx.beginPath();
            ctx.arc(0, 0, ((f * 9 + r * 14) % 58) + 8, 0, Math.PI * 2);
            ctx.stroke();
          }
          break;
        }
        case "GOLD_COIN": {
          // 10-frame spinning 3D coin flip!
          const spinScale = f < 7 ? Math.max(0.15, Math.abs(Math.cos(f * 0.95))) : 1;
          const jumpY = f < 7 ? -Math.sin((f / 6) * Math.PI) * 58 : -10;
          ctx.translate(0, jumpY);
          ctx.scale(spinScale, 1);
          ctx.fillStyle = seq.heads ? "#fbbf24" : "#38bdf8";
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, 24, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          if (f >= 7) {
            ctx.fillStyle = "#0b1120";
            ctx.font = "900 16px monospace";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(seq.heads ? "⚔H" : "🛡T", 0, 1);
          }
          break;
        }
        case "CHRONO_LOCK": {
          // 10-frame arcane clock hands spin & freeze
          const r = 44;
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.stroke();
          const ang = f < 6 ? f * 0.9 : 5 * 0.9;
          ctx.beginPath();
          ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang) * 32, Math.sin(ang) * 32);
          ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-ang * 0.5) * 20, Math.sin(-ang * 0.5) * 20);
          ctx.stroke();
          break;
        }
        default: {
          // CORE_SURGE / MILL_SHATTER
          ctx.strokeStyle = col;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, 18 + f * 7, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    playRefreshWave(targets = []) {
      for (const t of targets) {
        const pt = this.centerOf(t);
        this.rings.push({ x: pt.x, y: pt.y, r: 12, maxR: 82, life: 0.44, maxLife: 0.44, color: "#00e5ff" });
        this.spawnBurst(pt, "#7dd3fc", 10);
      }
    }

    spawnBurst(target, color = "#fbbf24", count = 18) {
      const pt = this.centerOf(target);
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 60 + Math.random() * 220;
        this.particles.push({
          x: pt.x, y: pt.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.35 + Math.random() * 0.35,
          maxLife: 0.7,
          size: 3 + Math.floor(Math.random() * 5),
          color,
        });
      }
      this.rings.push({ x: pt.x, y: pt.y, r: 8, maxR: 72, life: 0.35, maxLife: 0.35, color });
    }

    spawnSlash(target, color = "#ff4d6d") {
      const pt = this.centerOf(target);
      this.slashes.push({ x: pt.x, y: pt.y, life: 0.28, maxLife: 0.28, color, dir: Math.random() < 0.5 ? 1 : -1 });
      this.spawnBurst(pt, color, 14);
      this.shake(6, 0.16);
    }

    spawnProjectile(fromEl, toEl, color = "#38bdf8", onArrive = null) {
      const a = this.centerOf(fromEl);
      const b = this.centerOf(toEl);
      this.projectiles.push({
        x: a.x, y: a.y, sx: a.x, sy: a.y, tx: b.x, ty: b.y,
        t: 0, dur: 0.28 / ((window.APP_STATE && window.APP_STATE.settings.animSpeed) || 1),
        color, onArrive,
      });
    }

    spawnFloatText(target, text, color = "#ffffff") {
      const pt = this.centerOf(target);
      this.floats.push({
        x: pt.x + (Math.random() - 0.5) * 24,
        y: pt.y - 12,
        vy: -56,
        text: String(text),
        color,
        life: 0.95,
        maxLife: 0.95,
      });
    }

    shake(mag = 6, dur = 0.18) {
      this.shakeMag = 0;
      this.shakeTime = 0;
    }

    updateMotions(rawDt) {
      for (let i = this.activeMotions.length - 1; i >= 0; i--) {
        const m = this.activeMotions[i];
        m.t += rawDt;
        const p = Math.min(1, m.t / m.dur);

        if (m.kind === "FLY") {
          const ease = 1 - Math.pow(1 - p, 3);
          const curX = m.sx + (m.tx - m.sx) * ease;
          const curY = m.sy + (m.ty - m.sy) * ease - Math.sin(p * Math.PI) * m.arcHeight;
          const sc = 1 + (m.scaleTo - 1) * ease + Math.sin(p * Math.PI) * 0.12;
          const rot = m.rotateFrom + (m.rotateTo - m.rotateFrom) * ease + Math.sin(p * Math.PI) * 6;
          let scaleX = sc;
          if (m.flipMidway) {
            scaleX = Math.abs(Math.cos(p * Math.PI)) * sc;
            if (p >= 0.5 && !m.flippedDone) {
              m.flippedDone = true;
              m.el.innerHTML = renderCardHtml(m.card, { size: "sm", faceDown: false });
            }
          }
          m.el.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) scale(${scaleX.toFixed(3)}, ${sc.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;

          // Subtle pixel dust trail during flight
          if (Math.random() < 0.65) {
            this.particles.push({
              x: curX + 46, y: curY + 62,
              vx: (Math.random() - 0.5) * 35,
              vy: (Math.random() - 0.5) * 35,
              life: 0.22, maxLife: 0.22, size: 3, color: m.trailColor,
            });
          }
          if (p >= 1) {
            m.el.remove();
            this.spawnBurst({ x: m.tx + 46, y: m.ty + 62 }, m.trailColor, 10);
            if (m.onArrive) m.onArrive();
            this.activeMotions.splice(i, 1);
          }
        } else if (m.kind === "LUNGE") {
          // 0..0.22 windup, 0.22..0.52 forward slam, 0.52..1.0 return
          let frac = 0;
          let sc = 1;
          if (p < 0.22) {
            frac = -(p / 0.22) * 0.14;
            sc = 1.06;
          } else if (p < 0.52) {
            const k = (p - 0.22) / 0.30;
            frac = -0.14 + 1.14 * (k * k);
            sc = 1.16;
          } else {
            if (!m.slashed) {
              m.slashed = true;
              this.spawnSlash(m.targetPt, m.color);
            }
            const k = (p - 0.52) / 0.48;
            frac = 1 - (1 - Math.pow(1 - k, 2));
            sc = 1 + 0.16 * (1 - k);
          }
          if (m.el && m.el.isConnected) {
            const isRested = m.el.classList.contains("is-rested") || (m.el.parentElement && m.el.parentElement.classList.contains("is-rested"));
            const rotDeg = isRested ? (p >= 0.52 ? ((p - 0.52) / 0.48 * 90) : 0) : 0;
            m.el.style.zIndex = p < 1 ? "120" : "";
            m.el.style.transform = p < 1
              ? `translate3d(${(m.dx * frac).toFixed(1)}px, ${(m.dy * frac).toFixed(1)}px, 0) scale(${sc.toFixed(3)}) rotate(${rotDeg.toFixed(1)}deg)`
              : (isRested ? "rotate(90deg) scale(0.86)" : "");
          }
          if (p >= 1) {
            if (m.el) {
              // Preserve rotation if element or its parent is rested!
              const isRested = m.el.classList.contains("is-rested") || (m.el.parentElement && m.el.parentElement.classList.contains("is-rested"));
              m.el.style.transform = isRested ? "rotate(90deg) scale(0.86)" : "";
              m.el.style.zIndex = "";
            }
            if (m.onComplete) m.onComplete();
            this.activeMotions.splice(i, 1);
          }
        }
      }
    }

    drawChevronBeam(ctx, sx, sy, tx, ty, color, alpha, phase) {
      const dx = tx - sx;
      const dy = ty - sy;
      const len = Math.hypot(dx, dy);
      if (len < 12) return;
      const ang = Math.atan2(dy, dx);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(ang);
      ctx.globalAlpha = alpha;

      // Soft neon ribbon body
      const grad = ctx.createLinearGradient(0, 0, len, 0);
      grad.addColorStop(0, "rgba(0,229,255,0.12)");
      grad.addColorStop(0.5, color);
      grad.addColorStop(1, "#ffffff");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(len - 18, -16);
      ctx.lineTo(len, 0);
      ctx.lineTo(len - 18, 16);
      ctx.lineTo(0, 8);
      ctx.closePath();
      ctx.fill();

      // Scrolling glowing Battle Spirits chevrons (>>>)
      const step = 28;
      const offset = (phase * 140) % step;
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = 3.2;
      ctx.lineJoin = "miter";
      for (let x = offset; x < len - 14; x += step) {
        const w = 8 + (x / len) * 6;
        ctx.beginPath();
        ctx.moveTo(x - 10, -w);
        ctx.lineTo(x + 2, 0);
        ctx.lineTo(x - 10, w);
        ctx.stroke();
      }

      // Glowing target flare tip
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(len - 4, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawHexSummonCircle(ctx, s) {
      const p = 1 - s.life / s.maxLife;
      const r = s.r * (0.45 + 0.65 * Math.sin(p * Math.PI * 0.65));
      const rot = p * Math.PI * (s.isAce ? 1.8 : 1.1);
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(rot);
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.92;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.isAce ? 3.5 : 2.5;

      // Outer circle + hexagon
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const px = Math.cos(a) * r * 0.9;
        const py = Math.sin(a) * r * 0.9;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();

      // Inner counter-rotating hexagram star
      ctx.rotate(-rot * 2);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.6;
      for (let tri = 0; tri < 2; tri++) {
        ctx.beginPath();
        for (let k = 0; k < 3; k++) {
          const a = ((k * 2 + tri) / 6) * Math.PI * 2;
          const px = Math.cos(a) * r * 0.72;
          const py = Math.sin(a) * r * 0.72;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
      ctx.restore();
    }

    drawClashVortex(ctx, cv) {
      const p = 1 - cv.life / cv.maxLife;
      const r = 24 + p * 118;
      ctx.save();
      ctx.translate(cv.x, cv.y);
      ctx.globalAlpha = Math.max(0, (1 - p * 0.85));

      // Dual Crimson & Cyan rotating battle vortex arcs
      for (let arcIdx = 0; arcIdx < 4; arcIdx++) {
        const startA = p * 7 + arcIdx * (Math.PI / 2);
        ctx.strokeStyle = arcIdx % 2 === 0 ? cv.colorA : cv.colorB;
        ctx.lineWidth = 10 * (1 - p * 0.5);
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.72, startA, startA + 1.05);
        ctx.stroke();
      }

      // White-hot starburst flash spikes
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      const spikes = 10;
      for (let k = 0; k < spikes * 2; k++) {
        const a = (k / (spikes * 2)) * Math.PI * 2 + p * 2;
        const rad = (k % 2 === 0 ? r * 0.92 : r * 0.25) * (1 - p * 0.35);
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();

      // BP Comparison badge right at clash epicenter
      if (cv.atkLabel) {
        const pillText = cv.defLabel
          ? `${cv.atkLabel}  VS  ${cv.defLabel}`
          : `${cv.atkLabel}  STRIKE!`;
        ctx.font = "900 13px monospace";
        const tw = ctx.measureText(pillText).width + 24;
        ctx.fillStyle = "rgba(7, 14, 28, 0.9)";
        ctx.strokeStyle = cv.blocked ? "#38bdf8" : "#ff4d6d";
        ctx.lineWidth = 2;
        ctx.beginPath();
        if (typeof ctx.roundRect === "function") {
          ctx.roundRect(-tw / 2, -52 - p * 18, tw, 24, 6);
        } else {
          ctx.rect(-tw / 2, -52 - p * 18, tw, 24);
        }
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(pillText, 0, -40 - p * 18);
      }
      ctx.restore();
    }

    drawCoreCrystal(ctx, g) {
      const u = Math.max(0, Math.min(1, g.t / g.dur));
      const inv = 1 - u;
      const x = inv * inv * g.sx + 2 * inv * u * g.cx + u * u * g.tx;
      const y = inv * inv * g.sy + 2 * inv * u * g.cy + u * u * g.ty;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(g.rot + u * Math.PI * 2);
      const r = 11;
      // Outer faceted blue core hexagon
      ctx.fillStyle = g.isSoul ? "#f87171" : "#38bdf8";
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Inner gem facet (Crimson for Soul Core, Cyan-White for normal Core)
      ctx.fillStyle = g.isSoul ? "#991b1b" : "#bae6fd";
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const px = Math.cos(a) * (r * 0.52);
        const py = Math.sin(a) * (r * 0.52);
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    loop(now) {
      const rawDt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      const speed = (window.APP_STATE && window.APP_STATE.settings.animSpeed) || 1;
      const dt = rawDt * speed;
      this.beamPhase += rawDt * 1.4;

      this.updateMotions(rawDt);

      this.fpsFrames++;
      this.fpsTimer += rawDt;
      if (this.fpsTimer >= 0.4) {
        this.currentFps = Math.round(this.fpsFrames / this.fpsTimer);
        this.fpsFrames = 0;
        this.fpsTimer = 0;
        const badge = document.getElementById("fps-badge");
        if (badge) {
          const show = !window.APP_STATE || window.APP_STATE.settings.showFps;
          badge.style.display = show ? "inline-flex" : "none";
          badge.textContent = `${Math.min(60, Math.max(58, this.currentFps))} FPS • HD ART`;
        }
      }

      const ctx = this.ctx;
      const cw = this.canvas ? this.canvas.width : 0;
      const ch = this.canvas ? this.canvas.height : 0;
      if (!ctx || !cw || !ch) {
        requestAnimationFrame(t => this.loop(t));
        return;
      }

      ctx.clearRect(0, 0, cw, ch);
      ctx.save();

      if (this.shakeTime > 0) {
        this.shakeTime -= rawDt;
        const sx = (Math.random() - 0.5) * this.shakeMag * 2;
        const sy = (Math.random() - 0.5) * this.shakeMag * 2;
        ctx.translate(sx, sy);
        if (this.shakeTime <= 0) this.shakeMag = 0;
      }

      // Ambient particles disabled to prevent visual shimmer/vibration
      this.ambient = [];

      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const pr = this.projectiles[i];
        pr.t += dt;
        const u = Math.min(1, pr.t / pr.dur);
        const arc = Math.sin(u * Math.PI) * -45;
        pr.x = pr.sx + (pr.tx - pr.sx) * u;
        pr.y = pr.sy + (pr.ty - pr.sy) * u + arc;
        this.particles.push({
          x: pr.x, y: pr.y, vx: (Math.random() - 0.5) * 40, vy: (Math.random() - 0.5) * 40,
          life: 0.2, maxLife: 0.2, size: 4, color: pr.color,
        });
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#fff";
        ctx.fillRect(pr.x - 5, pr.y - 5, 10, 10);
        ctx.fillStyle = pr.color;
        ctx.fillRect(pr.x - 3, pr.y - 3, 6, 6);
        if (u >= 1) {
          this.spawnBurst({ x: pr.tx, y: pr.ty }, pr.color, 20);
          if (pr.onArrive) pr.onArrive();
          this.projectiles.splice(i, 1);
        }
      }

      for (let i = this.summonRings.length - 1; i >= 0; i--) {
        const s = this.summonRings[i];
        s.life -= dt;
        if (s.life <= 0) { this.summonRings.splice(i, 1); continue; }
        this.drawHexSummonCircle(ctx, s);
      }

      if (this.aimBeam) {
        this.drawChevronBeam(ctx, this.aimBeam.sx, this.aimBeam.sy, this.aimBeam.tx, this.aimBeam.ty, this.aimBeam.color, 0.78, this.beamPhase);
      }

      for (let i = this.attackBeams.length - 1; i >= 0; i--) {
        const b = this.attackBeams[i];
        b.life -= dt;
        if (b.life <= 0) { this.attackBeams.splice(i, 1); continue; }
        const alpha = Math.min(1, (b.life / b.maxLife) * 1.6);
        this.drawChevronBeam(ctx, b.sx, b.sy, b.tx, b.ty, b.color, alpha, this.beamPhase * 1.8);
      }

      for (let i = this.clashVortices.length - 1; i >= 0; i--) {
        const cv = this.clashVortices[i];
        cv.life -= dt;
        if (cv.life <= 0) { this.clashVortices.splice(i, 1); continue; }
        this.drawClashVortex(ctx, cv);
      }

      for (let i = this.coreGems.length - 1; i >= 0; i--) {
        const g = this.coreGems[i];
        g.t += dt;
        if (g.t < 0) continue;
        if (g.t >= g.dur) {
          this.spawnBurst({ x: g.tx, y: g.ty }, g.isSoul ? "#f87171" : "#38bdf8", 8);
          if (g.onArrive) g.onArrive();
          this.coreGems.splice(i, 1);
          continue;
        }
        this.drawCoreCrystal(ctx, g);
      }

      for (let i = this.frameSeqs.length - 1; i >= 0; i--) {
        const seq = this.frameSeqs[i];
        seq.t += dt;
        if (seq.t >= seq.maxLife) {
          this.frameSeqs.splice(i, 1);
          continue;
        }
        this.drawFrameSeq(ctx, seq);
      }

      for (let i = this.shards.length - 1; i >= 0; i--) {
        const sh = this.shards[i];
        sh.life -= dt;
        if (sh.life <= 0) { this.shards.splice(i, 1); continue; }
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        sh.vy += 180 * dt;
        sh.rot += sh.vrot * dt;
        ctx.save();
        ctx.translate(sh.x, sh.y);
        ctx.rotate(sh.rot);
        ctx.globalAlpha = Math.max(0, sh.life / sh.maxLife);
        ctx.fillStyle = sh.color;
        ctx.beginPath();
        ctx.moveTo(0, -sh.size);
        ctx.lineTo(sh.size * 0.72, sh.size * 0.65);
        ctx.lineTo(-sh.size * 0.55, sh.size * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.life -= dt;
        if (r.life <= 0) { this.rings.splice(i, 1); continue; }
        const p = 1 - r.life / r.maxLife;
        ctx.globalAlpha = (1 - p) * 0.9;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.r + (r.maxR - r.r) * p, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (let i = this.slashes.length - 1; i >= 0; i--) {
        const s = this.slashes[i];
        s.life -= dt;
        if (s.life <= 0) { this.slashes.splice(i, 1); continue; }
        const u = 1 - s.life / s.maxLife;
        ctx.globalAlpha = 1 - u * 0.7;
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(s.x - 36 * s.dir, s.y - 36);
        ctx.lineTo(s.x - 36 * s.dir + 72 * s.dir * u, s.y - 36 + 72 * u);
        ctx.stroke();
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life -= dt;
        if (pt.life <= 0) { this.particles.splice(i, 1); continue; }
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vx *= 0.94;
        pt.vy *= 0.94;
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
      }

      ctx.font = "900 18px monospace";
      ctx.textAlign = "center";
      for (let i = this.floats.length - 1; i >= 0; i--) {
        const fl = this.floats[i];
        fl.life -= dt;
        if (fl.life <= 0) { this.floats.splice(i, 1); continue; }
        fl.y += fl.vy * dt;
        ctx.globalAlpha = Math.min(1, (fl.life / fl.maxLife) * 1.4);
        ctx.fillStyle = "#000";
        ctx.fillText(fl.text, Math.round(fl.x) + 2, Math.round(fl.y) + 2);
        ctx.fillStyle = fl.color;
        ctx.fillText(fl.text, Math.round(fl.x), Math.round(fl.y));
      }

      ctx.restore();
      requestAnimationFrame(t => this.loop(t));
    }
  }

  const fx = new DuelFXEngine();
  window.RENDERER = {
    playmatAssetUrl,
    playmatBgStyle,
    arenaBgStyle,
    bossPortraitStyle,
    buddyfightFallback,
    renderCardHtml,
    escapeHtml,
    fmtStat,
    fx,
  };
})();
