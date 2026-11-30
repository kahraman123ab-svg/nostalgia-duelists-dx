// Complete 1-to-1 Faithful Future Card Buddyfight: Oretachi no Saikyou Buddy! Crossover Engine
(function () {
  const MAX_BOARD = 3; // [0] LEFT, [1] CENTER, [2] RIGHT
  const MAX_BACKROW = 3; // [0..2] SPELL / IMPACT / NEXUS / SET directly behind the 3 frontline hexes
  const MAX_HAND = 9;
  const MAX_MANA_CAP = 10;
  const MAX_GAUGE_CAP = 12;
  const ZONE_NAMES = ["LEFT", "CENTER", "RIGHT"];

  const BESPOKE_LUCIFER_SLUGS = new Set([
    "bs_venu_lucifer", "bs_hellrouse_luciferd", "bs_chocodra_lucife",
    "bs_kamen_rider_lucifer", "bs_kamen_rider_lucifer_2",
    "bf_fallen_demon_lord_rucifiel", "bf_rucifiel_reb", "bf_rewind_clock_rucifiel",
    "bf_rebellion_rucifiel", "bf_rockin_teacher_rucifiel",
    "vg_dudley_lucifer", "vg_dudley_lucifer_v", "vg_dudley_lucifer_zero",
    "vg_bringer_of_light_lucifer", "vg_guides_beyond_light_lucifer",
    "vg_rebirth_king_lucifer", "vg_seven_sisters_lucifer_pride", "vg_lost_sicks_lucifer",
    "dm_black_lucifer_sorcerer", "dm_dark_lucifer_gunman", "dm_lulu_and_lucifer",
    "dm_lucifer_spell", "dm_lucifer_battle_card", "dm_black_lucifer_demons_birth",
    "ygo_darklord_morningstar", "ygo_the_first_darklord", "ygo_darklord_eveningstar",
    "ygo_light_bringer_lucifer", "ygo_invitation_dark_sleep",
  ]);

  let uidCounter = 1;
  function nextUid() {
    return "u" + (uidCounter++);
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function oppSide(side) {
    return side === "player" ? "ai" : "player";
  }

  function emit(duel, ev) {
    try { duel.onEvent(ev); } catch (e) {}
  }

  function addLog(duel, msg) {
    duel.log.unshift(`[T${duel.turn}] ${msg}`);
    if (duel.log.length > 90) duel.log.length = 90;
  }

  function cardTitle(card) {
    return window.I18N ? window.I18N.cardName(card) : card.name_en;
  }

  const FACTION_SCALE = {
    BUDDYFIGHT: 1,
    VANGUARD: 1,
    BATTLE_SPIRITS: 1,
    DUEL_MASTERS: 1,
    DIGIMON: 1,
    ONE_PIECE: 1,
    BEYBLADE: 1,
    IRUMA_KUN: 1,
    FARMING_LIFE: 1,
    DANMACHI: 1,
    ZATCH_BELL: 1,
    BLACK_CLOVER: 2,
    YUGIOH: 2.5,
    ONE_PUNCH_MAN: 2,
    BAKUGAN: 10,
    POKEMON: 30,
    NARUTO: 1000,
  };

  function getCardScale(card) {
    return (card && card.combatScale) || FACTION_SCALE[(card && card.faction) || "BUDDYFIGHT"] || 1;
  }

  function convertScaleDelta(amount, fromScale, toScale) {
    if (!amount) return 0;
    const raw = (amount * (fromScale || 1)) / (toScale || 1);
    const sign = amount < 0 ? -1 : 1;
    const abs = Math.abs(raw);
    if ((toScale || 1) >= 100) return sign * Math.max(1, Math.round(abs));
    if ((toScale || 1) >= 20) return sign * Math.max(10, Math.round(abs / 10) * 10);
    return sign * Math.max(1, Math.round(abs));
  }

  function makeCreature(card, opts = {}) {
    const kws = new Set(card.keywords || []);
    const baseAtk = opts.atk !== undefined ? opts.atk : (card.atk || 0);
    const baseDef = opts.hp !== undefined ? opts.hp : (card.def !== undefined ? card.def : (card.hp || 0));
    const baseCrit = Math.max(1, opts.crit !== undefined ? opts.crit : (card.crit || (kws.has("TRIPLE_BREAKER") ? 3 : (kws.has("DOUBLE_BREAKER") ? 2 : 1))));
    return {
      uid: nextUid(),
      card,
      atk: baseAtk,
      hp: baseDef,
      def: baseDef,
      maxHp: baseDef,
      crit: baseCrit,
      turnDamage: 0,
      battleDamage: 0,
      keywords: kws,
      divineShield: kws.has("DIVINE_SHIELD"),
      exhausted: !!(opts.exhausted || opts.isSicksToken),
      rested: false,
      movedThisTurn: false,
      frozen: false,
      silenced: false,
      attackedCount: 0,
      actUsedThisTurn: false,
      soulCount: kws.has("SOULGUARD") ? 2 : (card.slug === "dm_black_lucifer_demons_birth" ? 1 : 0),
      replaceUsed: false,
      chocodraUsed: false,
      rebellionUsedThisTurn: false,
      pressuredThisTurn: false,
      refreshUsedThisTurn: false,
      sleepLockedBy: null,
      isSicksToken: !!opts.isSicksToken,
      isEnemyToken: !!opts.isEnemyToken,
      isGenericToken: !!opts.isGenericToken,
      tempAtkBonus: 0,
      tempHpBonus: 0,
      extraAttacksThisTurn: 0,
      cores: Math.max(1, opts.cores || 1),
      hasSoulCore: !!opts.hasSoulCore,
    };
  }

  function makeSicksToken() {
    const card = {
      id: 9001,
      slug: "vg_lost_sicks_lucifer",
      code: "SIC-TOKEN",
      faction: "VANGUARD",
      universe: "Cardfight!! Vanguard",
      type: "CREATURE",
      subtype: "Contagion Token",
      tribe: "Sicks Token",
      rarity: "RARE",
      cost: 1,
      atk: 0,
      hp: 3000,
      def: 3000,
      crit: 1,
      combatScale: 1,
      keywords: ["TAUNT"],
      abilities: [],
      name_en: "Sicks Token",
      name_tr: "Hastalık Tokeni",
      name_jp: "病鬼トークン",
      effect_en: "Taunt. Cannot attack. Inflicts -2000 ATK aura to all allied creatures while on board.",
      effect_tr: "Siper. Saldıramaz. Sahada durduğu sürece takımındaki tüm birimlere -2000 ATK verir.",
      art: "assets/cards_art/vg_lost_sicks_lucifer.jpg",
      fullArt: "assets/cards/vg_lost_sicks_lucifer.jpg",
    };
    return makeCreature(card, { atk: 0, hp: 3000, isSicksToken: true });
  }

  function makeChallengerToken() {
    const card = {
      id: 9002,
      slug: "dm_lucifer_battle_card",
      code: "ENEMY-4K",
      faction: "DUEL_MASTERS",
      universe: "Duel Masters",
      type: "CREATURE",
      subtype: "Battle Challenger",
      tribe: "Enemy",
      rarity: "RARE",
      cost: 4,
      atk: 4000,
      hp: 4000,
      def: 4000,
      crit: 1,
      combatScale: 1,
      keywords: [],
      abilities: [],
      name_en: "Lucifer's Challenger",
      name_tr: "Lucifer'ın Rakip Savaşçısı",
      name_jp: "〈敵〉クリーチャー",
      effect_en: "Summoned by Lucifer (Battle Card).",
      effect_tr: "Lucifer (Savaş Kartı) tarafından çağrılan meydan okuyucu.",
      art: "assets/cards_art/dm_lucifer_battle_card.jpg",
      fullArt: "assets/cards/dm_lucifer_battle_card.jpg",
    };
    return makeCreature(card, { atk: 4000, hp: 4000, isEnemyToken: true });
  }

  function makeEmperorToken(sourceCard, atk = 3000, hp = 3000) {
    const sc = getCardScale(sourceCard);
    const card = {
      id: 9003,
      slug: "emperor_vassal_token",
      code: "EMP-TOKEN",
      faction: sourceCard.faction || "YUGIOH",
      universe: sourceCard.universe || "Crossover",
      type: "CREATURE",
      subtype: "Emperor Token",
      tribe: "Vassal",
      rarity: "COMMON",
      cost: 2,
      atk,
      hp,
      def: hp,
      crit: 1,
      combatScale: sc,
      keywords: [],
      abilities: [],
      name_en: "Imperial Vassal Token",
      name_tr: "İmparatorluk Muhafız Tokeni",
      name_jp: "皇帝トークン",
      effect_en: `Summoned by ${sourceCard.name_en}.`,
      effect_tr: `${sourceCard.name_tr} tarafından çağrıldı.`,
      art: sourceCard.art || "assets/cards_art/ygo_the_first_darklord.jpg",
      fullArt: sourceCard.fullArt || "assets/cards/ygo_the_first_darklord.jpg",
    };
    return makeCreature(card, { atk, hp, isGenericToken: true });
  }

  function pickBuddyCard(cards) {
    const cr = cards.filter(c => c && c.type === "CREATURE");
    if (!cr.length) return cards[0] || null;
    const rank = { MYTHIC: 5, LEGENDARY: 4, EPIC: 3, RARE: 2, COMMON: 1 };
    return cr.slice().sort((a, b) => {
      const bfA = a.faction === "BUDDYFIGHT" ? 1 : 0;
      const bfB = b.faction === "BUDDYFIGHT" ? 1 : 0;
      const rDiff = (rank[b.rarity] || 0) - (rank[a.rarity] || 0);
      if (rDiff !== 0) return rDiff;
      if (bfB !== bfA) return bfB - bfA;
      return (b.cost || 0) - (a.cost || 0);
    })[0];
  }

  function createDuel({ playerDeckIds, aiDeckIds, playerHp = 100, aiHp = 100, aiName = "AI", aiFaction = "YUGIOH", bossObj = null, onEvent = () => {} }) {
    const makeDeck = ids => {
      if (!Array.isArray(ids)) return [];
      const cards = ids.map(id => {
        return window.CARDS_BY_ID[id] || window.CARDS_BY_ID[String(id)] || window.CARDS_BY_ID[Number(id)];
      }).filter(Boolean);
      return shuffle(cards.length >= 8 ? cards : (window.CARDS || []).slice(0, 24));
    };
    const pDeckCards = makeDeck(playerDeckIds);
    const aDeckCards = makeDeck(aiDeckIds);
    const pBuddy = pickBuddyCard(pDeckCards);
    const aBuddy = pickBuddyCard(aDeckCards);
    const pFlag = pBuddy ? pBuddy.faction : "BUDDYFIGHT";
    const duel = {
      turn: 1,
      activeSide: "player",
      phase: "MAIN",
      step: "MAIN",
      canRedrawTurn1: true,
      winner: null,
      aiName,
      aiFaction,
      bossObj,
      onEvent,
      log: [],
      pendingChoice: null,
      turnSkipRequested: false,
      sides: {
        player: {
          hp: playerHp,
          maxHp: playerHp,
          armor: 0,
          mana: 4,
          maxMana: 4,
          count: 0,
          soulCoreOn: "reserve",
          gauge: [],
          chargedThisTurn: false,
          buddyCard: pBuddy,
          buddyCalled: false,
          flagFaction: pFlag,
          deck: pDeckCards,
          hand: [],
          board: new Array(MAX_BOARD).fill(null),
          backrow: new Array(MAX_BACKROW).fill(null),
          activeDomains: [],
          graveyard: [],
          banished: [],
          castAuras: [],
          castWardTurns: 0,
          counterShields: 0,
          fatigue: 0,
          meteorburnLockTurns: 0,
          manaStealUsedTurn: false,
          guardStrikeUsedTurn: false,
        },
        ai: {
          hp: aiHp,
          maxHp: aiHp,
          armor: 0,
          mana: 4,
          maxMana: 4,
          count: 0,
          soulCoreOn: "reserve",
          gauge: [],
          chargedThisTurn: false,
          buddyCard: aBuddy,
          buddyCalled: false,
          flagFaction: aiFaction,
          deck: aDeckCards,
          hand: [],
          board: new Array(MAX_BOARD).fill(null),
          backrow: new Array(MAX_BACKROW).fill(null),
          activeDomains: [],
          graveyard: [],
          banished: [],
          castAuras: [],
          castWardTurns: 0,
          counterShields: 0,
          fatigue: 0,
          meteorburnLockTurns: 0,
          manaStealUsedTurn: false,
          guardStrikeUsedTurn: false,
        },
      },
    };

    for (let i = 0; i < 5; i++) {
      drawOne(duel, "player", true);
      drawOne(duel, "ai", true);
    }

    addLog(duel, window.I18N && window.I18N.lang === "tr" ? "Battle Spirits Connected Arena Başladı! 5 Ruh Yuvasına ve Burst Haznesine Yerleş!" : "Battle Spirits Connected Arena Started! Deploy onto Spirit Lanes & Set Bursts!");
    emit(duel, { type: "TURN_START", side: "player", turn: 1 });
    return duel;
  }

  function redrawOpeningHand(duel) {
    if (!duel || duel.turn !== 1 || duel.activeSide !== "player" || !duel.canRedrawTurn1) return false;
    duel.canRedrawTurn1 = false;
    const p = duel.sides.player;
    const count = p.hand.length;
    while (p.hand.length > 0) p.deck.push(p.hand.pop().card);
    p.deck = shuffle(p.deck);
    for (let i = 0; i < count; i++) drawOne(duel, "player", false);
    addLog(duel, window.I18N && window.I18N.lang === "tr" ? "Açılış eli yenilendi!" : "Opening hand redrawn!");
    return true;
  }

  function confirmMulligan(duel, swapIndices) {
    if (duel.phase !== "MULLIGAN") {
      if (Array.isArray(swapIndices) && swapIndices.length > 0 && duel.canRedrawTurn1) {
        const p = duel.sides.player;
        const toSwap = Array.from(new Set(swapIndices)).sort((a, b) => b - a);
        const returned = [];
        for (const idx of toSwap) {
          if (idx >= 0 && idx < p.hand.length) returned.push(p.hand.splice(idx, 1)[0].card);
        }
        for (const c of returned) p.deck.push(c);
        p.deck = shuffle(p.deck);
        for (let i = 0; i < returned.length; i++) drawOne(duel, "player", true);
        duel.canRedrawTurn1 = false;
      }
      return;
    }
    const p = duel.sides.player;
    const toSwap = Array.from(new Set(swapIndices)).sort((a, b) => b - a);
    const returned = [];
    for (const idx of toSwap) {
      if (idx >= 0 && idx < p.hand.length) {
        returned.push(p.hand.splice(idx, 1)[0].card);
      }
    }
    for (const c of returned) p.deck.push(c);
    p.deck = shuffle(p.deck);
    for (let i = 0; i < returned.length; i++) {
      drawOne(duel, "player", true);
    }
    duel.phase = "MAIN";
    duel.canRedrawTurn1 = false;
    addLog(duel, window.I18N && window.I18N.lang === "tr" ? "Savaş başladı! Senin turun." : "Battle begun! Your Turn.");
    emit(duel, { type: "TURN_START", side: "player", turn: duel.turn });
  }

  function drawOne(duel, side, silent = false, fromBottom = false) {
    const s = duel.sides[side];
    if (s.deck.length === 0) {
      // Endless Tactical Stamina: Recycle Graveyard when deck is exhausted!
      if (s.graveyard.length > 0) {
        addLog(duel, window.I18N && window.I18N.lang === "tr" 
          ? `🔄 ${side.toUpperCase()} Destesi tükendi! Mezarlıktaki ${s.graveyard.length} kart desteye karıştırıldı!` 
          : `🔄 ${side.toUpperCase()} Deck exhausted! Shuffled ${s.graveyard.length} cards from Graveyard into Deck!`);
        s.deck = s.graveyard.slice().sort(() => Math.random() - 0.5);
        s.graveyard = [];
      } else {
        // Fallback: draw from initial faction cards so duel never stalls!
        const pool = (window.CARDS || []).filter(c => c.faction === s.faction);
        s.deck = (pool.length >= 10 ? pool : window.CARDS).slice(0, 15).sort(() => Math.random() - 0.5);
      }
    }
    let card = fromBottom ? s.deck.pop() : s.deck.shift();
    if (!card) {
      // Fallback valid card
      card = (window.CARDS && window.CARDS[0]) || { id: 1, name_en: 'Universal Soldier', type: 'CREATURE', cost: 1, atk: 1000, def: 1000, hp: 1000, faction: 'BUDDYFIGHT' };
    }
    if (s.hand.length >= MAX_HAND) {
      s.graveyard.push(card);
      addLog(duel, `${side.toUpperCase()} hand full -> ${cardTitle(card)} sent to GY.`);
      return null;
    }
    const item = { uid: nextUid(), card };
    s.hand.push(item);
    if (!silent) {
      emit(duel, { type: "DRAW", side, card, fromBottom });
    }
    return item;
  }

  function getCardCost(duel, side, card, asSetTrap = false) {
    if (!card) return 1;
    if (asSetTrap || card.type === "TRAP") return Math.min(card.cost || 0, 2);
    const s = duel && duel.sides ? duel.sides[side] : null;
    let cost = card.cost || 0;
    if (!s) return cost;

    // 1) Passive card self-discounts
    for (const ab of (card.abilities || [])) {
      if (ab.action === "COST_REDUCE_TRASH") {
        const disc = Math.min(ab.max || 4, Math.floor(s.graveyard.length / (ab.per || 2)) * (ab.value || 1));
        cost -= disc;
      } else if (ab.action === "COST_REDUCE_FACTION") {
        let matches = s.graveyard.filter(g => g.faction === card.faction).length;
        for (const cr of s.board) {
          if (cr && !cr.silenced && cr.card.faction === card.faction) matches++;
        }
        const disc = Math.min(ab.max || 5, Math.floor(matches / (ab.per || 1)) * (ab.value || 1));
        cost -= disc;
      } else if (ab.action === "COST_REDUCE_LOW_HP") {
        if (s.hp <= (ab.hpThreshold || 18)) cost -= (ab.discount || 2);
      } else if (ab.action === "SACRIFICE_DISCOUNT") {
        const hasSac = s.board.some(cr => cr && !cr.isSicksToken && cr.card.cost >= (ab.minCost || 3));
        if (hasSac) cost -= (ab.discount || 3);
      } else if (ab.action === "SACRIFICE_FOR_FREE") {
        const hasSac = s.board.some(cr => cr && !cr.isSicksToken && cr.card.cost >= (ab.minCost || 5));
        if (hasSac && s.mana < cost) cost = 0;
      }
    }

    // 2) Board & face-up Artifact Aura & Battle Spirits Symbol Cost Reduction
    const checkAura = (srcCard, silenced) => {
      if (!srcCard || silenced) return;
      const facOk = (ab) => !ab.faction || ab.faction === card.faction;
      const civOk = (ab) => !ab.civ || (Array.isArray(card.bsCivs) ? card.bsCivs.includes(ab.civ) : card.bsCiv === ab.civ);
      for (const ab of (srcCard.abilities || [])) {
        if (ab.action === "AURA_DISCOUNT_HIGH_COST" && card.cost >= (ab.minCost || 8)) {
          cost -= (ab.discount || 1);
        } else if (srcCard.type === "ARTIFACT" && ab.action === "COST_REDUCE_FACTION" && facOk(ab) && civOk(ab) && card.type === "CREATURE") {
          cost -= Math.min(2, ab.value || 1);
        }
      }
    };
    for (const cr of s.board) {
      if (cr) checkAura(cr.card, cr.silenced);
    }
    let nexusSymbolDisc = 0;
    for (const br of s.backrow) {
      if (br && !br.faceDown && br.kind === "ARTIFACT") {
        checkAura(br.card, false);
        // Authentic Battle Spirits Nexus Symbol Cost Reduction (max 2 total)
        if ((card.type === "CREATURE" || card.type === "SPELL") && card.cost >= 2 && nexusSymbolDisc < 2 && (!br.card.faction || br.card.faction === card.faction)) {
          nexusSymbolDisc += 1;
        }
      }
    }
    cost -= nexusSymbolDisc;
    for (const dom of (s.activeDomains || [])) {
      if (dom && dom.card) checkAura(dom.card, false);
    }
    for (const ca of (s.castAuras || [])) {
      if (ca && ca.card) checkAura(ca.card, false);
    }

    // Buddyfight "Pay X Gauge" law (if explicit gauge pay exceeds base cost, enforce real cost)
    const laws = parseCardLaws(card);
    if (laws && laws.payGauge > 0 && card.type !== "CREATURE") {
      cost = Math.max(cost, laws.payGauge);
    }

    return Math.max(0, cost);
  }

  function getActiveArtifactEntries(duel, side) {
    const s = duel.sides[side];
    const out = [];
    for (let i = 0; i < s.backrow.length; i++) {
      const br = s.backrow[i];
      if (br && !br.faceDown && br.kind === "ARTIFACT" && br.card) {
        out.push({ slotIdx: i, slot: br, card: br.card, cores: br.cores || 1, level: (br.cores || 1) >= 2 ? 2 : 1, isBackrow: true });
      }
    }
    for (let i = 0; i < (s.activeDomains || []).length; i++) {
      const dom = s.activeDomains[i];
      if (dom && dom.card) {
        out.push({ slotIdx: -1, domIdx: i, slot: dom, card: dom.card, cores: dom.cores || 1, level: (dom.cores || 1) >= 2 ? 2 : 1, isBackrow: false });
      }
    }
    return out;
  }

  function getBackrowLevel(slot) {
    if (!slot) return 1;
    return (slot.cores || 1) >= 2 ? 2 : 1;
  }

  // ==================== AUTHENTIC TCG CONDITION & TIMING LAWS ====================
  const _CARD_LAW_CACHE = new Map();

  function parseCardLaws(card) {
    if (!card) return null;
    const cacheKey = card.id || card.slug || card.name_en;
    if (cacheKey && _CARD_LAW_CACHE.has(cacheKey)) return _CARD_LAW_CACHE.get(cacheKey);

    const txt = `${card.effect_en || ""} ${card.effect_tr || ""}`.toLowerCase();
    const kws = new Set(card.keywords || []);
    const abs = card.abilities || [];

    const oppTurnAttackOnly = /during an attack on your opponent'?s turn|only cast this card during an attack on your opponent|when an opponent'?s (spirit|monster|ultimate|unit).*attacks|rakip saldırırken|sadece rakip saldırısında/.test(txt)
      || (card.type === "TRAP" && abs.some(a => a.trigger === "TRAP_ON_OPP_ATTACK") && !/\[main\]/.test(txt) && !/when (your )?opponent summons/.test(txt));

    const hasMain = /\[main\]|\bmain step\b|\bmain phase\b/.test(txt) || kws.has("MAIN");
    const hasFlash = /\[flash\]|\bflash\b/.test(txt) || kws.has("FLASH") || /\bcounter\b/.test(txt) || kws.has("COUNTER");
    const attackPhaseOnly = !oppTurnAttackOnly && !hasMain && (
      /only cast this card during the attack phase|during the attack phase|during an attack on your turn/.test(txt)
      || (card.faction === "BUDDYFIGHT" && /\bcast during.*attack\b/.test(txt))
    );
    const isCounterSpell = /when (your |an )?opponent (casts|activates).*spell|when a spell\/trap card is activated|negate the activation/.test(txt)
      || abs.some(a => a.trigger === "TRAP_ON_OPP_SPELL" || a.action === "COUNTER_SPELL_CANCEL");

    const isCounter = /\bcounter\b/.test(txt) || kws.has("COUNTER") || oppTurnAttackOnly || isCounterSpell;
    const isBurst = kws.has("BURST") || /\[burst[: \]]|\bburst:/i.test(txt);
    const isShieldTrigger = kws.has("SHIELD_TRIGGER");

    // Authentic board & zone requirements
    const requireNoCenter = /do not have a monster on your center|no monsters? on your center|if you have no monster on your center|merkez.*boş/.test(txt);
    const requireOnCenter = !requireNoCenter && /have a monster on your center|monster is on your center|on your center/.test(txt);
    const requireAllyOnField = !requireNoCenter && (
      /if (a|you have a) .{1,45} (is )?on your field|while you control|if you control a|monster on your field|spirit you control/.test(txt)
      || /\btime dragon is on your field\b/.test(txt)
    );

    // Life thresholds (scaled for 20-HP Chronicle Arena)
    let requireLifeLeSelf = 0;
    const mSelf = txt.match(/your life is (\d+) or less/);
    if (mSelf) requireLifeLeSelf = parseInt(mSelf[1], 10);

    let requireLifeLeOpp = 0;
    const mOpp = txt.match(/opponent'?s life is (\d+) or less/);
    if (mOpp) requireLifeLeOpp = parseInt(mOpp[1], 10);

    // Extra life & gauge costs
    let payLife = 0;
    const mPayLife = txt.match(/pay (\d+) life/);
    if (mPayLife) payLife = Math.min(4, Math.max(1, parseInt(mPayLife[1], 10)));

    let payGauge = 0;
    const mPayGauge = txt.match(/pay (\d+) gauge/);
    if (mPayGauge) payGauge = Math.min(4, parseInt(mPayGauge[1], 10));

    const soulCoreBonus = /soul core/.test(txt);

    // Burst / Trap trigger condition alignment (fixes mismatched metadata tags!)
    let burstWhen = null;
    if (isShieldTrigger || /when your life is reduced|your life decreases|life is reduced by/.test(txt)) {
      burstWhen = "LIFE_REDUCED";
    } else if (oppTurnAttackOnly || /\bnullify the attack\b|\bnegate the attack\b|\bstop the attack\b|when an opponent'?s .*attacks/.test(txt)) {
      burstWhen = "OPP_ATTACK";
    } else if (isCounterSpell) {
      burstWhen = "OPP_SPELL";
    } else if (/when (your )?opponent summons|after your opponent summons|opponent calls/.test(txt) || abs.some(a => a.trigger === "TRAP_ON_OPP_SUMMON")) {
      burstWhen = "OPP_SUMMON";
    } else if (card.type === "TRAP" || isBurst) {
      burstWhen = "OPP_ATTACK";
    }

    // Nexus (ARTIFACT) Level & Step laws
    const hasLv2Text = /\[lv2\]|\(lv2\)/i.test(txt);
    const lv2OnlyText = !/\[lv1\]/i.test(txt) && hasLv2Text;
    const yourAttackStep = /\(your attack step\)|during your attack step/.test(txt);
    const oppAttackStep = /\(opposing attack step\)|during your opponent'?s attack step/.test(txt);
    const eitherAttackStep = /\(either attack step\)/.test(txt);
    const onLifeReduced = /when your life is reduced|your life decreases/.test(txt);
    const onSpiritDestroyed = /when your spirit is destroyed|when one of your spirits is destroyed|is destroyed by/.test(txt);
    const onSetBurst = /when you set (a )?burst|after you set (a )?burst/.test(txt);

    const laws = {
      oppTurnAttackOnly,
      attackPhaseOnly,
      hasMain,
      hasFlash,
      isCounterSpell,
      isCounter,
      isBurst,
      isShieldTrigger,
      requireNoCenter,
      requireOnCenter,
      requireAllyOnField,
      requireLifeLeSelf,
      requireLifeLeOpp,
      payLife,
      payGauge,
      soulCoreBonus,
      burstWhen,
      hasLv2Text,
      lv2OnlyText,
      yourAttackStep,
      oppAttackStep,
      eitherAttackStep,
      onLifeReduced,
      onSpiritDestroyed,
      onSetBurst,
    };
    if (cacheKey) _CARD_LAW_CACHE.set(cacheKey, laws);
    return laws;
  }

  function scaleLifeThreshold(n, maxHp) {
    if (!n) return 0;
    return (n <= 6 && maxHp >= 20) ? Math.min(maxHp - 1, n * 2) : n;
  }

  function evaluateCardConditions(duel, side, card, opts = {}) {
    if (!duel || !card) return { ok: false, reason_tr: "Geçersiz kart", reason_en: "Invalid card" };
    const laws = parseCardLaws(card);
    const s = duel.sides[side];
    const opp = duel.sides[oppSide(side)];
    const mode = opts.mode || "CAST_MAIN";

    if (mode === "SET_BACKROW") {
      return { ok: true, laws };
    }

    // 1) Timing Laws FIRST on CAST_MAIN so opp-turn Counter cards always expose preferSet=true cleanly!
    if (mode === "CAST_MAIN") {
      if (laws.oppTurnAttackOnly && (card.type === "SPELL" || card.type === "TRAP")) {
        return {
          ok: false,
          preferSet: true,
          laws,
          reason_tr: "ZAMANLAMA: Rakip Saldırısında çalışır! Arka Yuvaya Set et veya Saldırıda Counter at!",
          reason_en: "TIMING: Opponent's Attack Only! Set in Rear Slot or Counter when attacked!",
        };
      }
      if (laws.attackPhaseOnly && duel.step !== "ATTACK" && (card.type === "SPELL" || card.type === "TRAP")) {
        return {
          ok: false,
          preferSet: canSetAsBackrow(card),
          laws,
          reason_tr: "ZAMANLAMA: Sadece Saldırı Adımında (Attack Phase) oynanabilir!",
          reason_en: "TIMING: Castable only during Attack Phase!",
        };
      }
      if (laws.isCounterSpell && card.type === "TRAP") {
        return {
          ok: false,
          preferSet: true,
          laws,
          reason_tr: "ZAMANLAMA: Rakip Büyüsüne Counter! Arka Yuvaya Set et!",
          reason_en: "TIMING: Spell Counter! Set face-down in Rear Slot!",
        };
      }
    }

    // When summoning a creature onto an open board lane, never block physical deployment
    if (card.type === "CREATURE" && s.board.some(b => b === null)) {
      return { ok: true, laws };
    }

    if (laws.requireNoCenter && s.board[1] !== null) {
      return {
        ok: false,
        laws,
        reason_tr: "KOŞUL: Merkez yuva (CENTER) boş olmalı!",
        reason_en: "REQ: Center Zone must be empty!",
      };
    }
    if (laws.requireOnCenter && s.board[1] === null) {
      return {
        ok: false,
        laws,
        reason_tr: "KOŞUL: Merkez yuvada (CENTER) birimin olmalı!",
        reason_en: "REQ: Must have a unit in Center!",
      };
    }
    if (laws.requireAllyOnField && !s.board.some(Boolean)) {
      return {
        ok: false,
        laws,
        reason_tr: "KOŞUL: Sahada en az 1 dost birimin olmalı!",
        reason_en: "REQ: Must control at least 1 unit on field!",
      };
    }

    if (laws.requireLifeLeSelf > 0) {
      const thr = scaleLifeThreshold(laws.requireLifeLeSelf, s.maxHp || 20);
      if (s.hp > thr) {
        return {
          ok: false,
          laws,
          reason_tr: `KOŞUL: Canın ≤ ${thr} olmalı! (Şu an: ${s.hp})`,
          reason_en: `REQ: Your Life ≤ ${thr}! (Now: ${s.hp})`,
        };
      }
    }
    if (laws.requireLifeLeOpp > 0) {
      const thr = scaleLifeThreshold(laws.requireLifeLeOpp, opp.maxHp || 20);
      if (opp.hp > thr) {
        return {
          ok: false,
          laws,
          reason_tr: `KOŞUL: Rakip Canı ≤ ${thr} olmalı! (Şu an: ${opp.hp})`,
          reason_en: `REQ: Opp Life ≤ ${thr}! (Now: ${opp.hp})`,
        };
      }
    }

    if (laws.payLife > 0 && s.hp <= laws.payLife && mode.startsWith("CAST")) {
      return {
        ok: false,
        laws,
        reason_tr: `BEDEL: ${laws.payLife} Can ödemek için >${laws.payLife} Canın olmalı!`,
        reason_en: `COST: Need >${laws.payLife} Life to pay ${laws.payLife} Life!`,
      };
    }

    if (mode === "CAST_FLASH_SELF") {
      if (card.type !== "SPELL" && !(laws.hasFlash && card.type === "TRAP")) {
        return { ok: false, laws, reason_tr: "Flash büyüsü değil", reason_en: "Not a Flash card" };
      }
      if (laws.oppTurnAttackOnly) {
        return { ok: false, laws, reason_tr: "Sadece Rakip Saldırısında!", reason_en: "Opponent Attack Only!" };
      }
      if (!laws.hasFlash && !laws.attackPhaseOnly && laws.hasMain) {
        return { ok: false, laws, reason_tr: "Sadece Main Step'te!", reason_en: "Main Step Only!" };
      }
    } else if (mode === "CAST_COUNTER_ATTACK") {
      if (card.type === "CREATURE" || card.type === "ARTIFACT") {
        return { ok: false, laws, reason_tr: "Savunma büyüsü/tuzağı değil", reason_en: "Not Counter/Flash" };
      }
      if (!laws.hasFlash && !laws.isCounter && !laws.oppTurnAttackOnly && card.type !== "TRAP") {
        return { ok: false, laws, reason_tr: "Sadece Main Step'te!", reason_en: "Main Step Only!" };
      }
    } else if (mode === "CAST_COUNTER_SPELL") {
      if (!laws.isCounterSpell && !laws.isCounter) {
        return { ok: false, laws, reason_tr: "Counter kartı değil", reason_en: "Not a Counter" };
      }
    } else if (mode === "TRIGGER_ATTACK") {
      if (laws.burstWhen === "OPP_SUMMON" || laws.burstWhen === "OPP_SPELL" || laws.burstWhen === "LIFE_REDUCED") {
        if (card.type !== "TRAP" || !laws.oppTurnAttackOnly) {
          return { ok: false, laws, reason_tr: "Saldırı koşulu değil", reason_en: "Not an Attack trigger" };
        }
      }
    } else if (mode === "TRIGGER_SUMMON") {
      if (laws.oppTurnAttackOnly || laws.burstWhen === "OPP_ATTACK" || laws.burstWhen === "LIFE_REDUCED" || laws.burstWhen === "OPP_SPELL") {
        return { ok: false, laws, reason_tr: "Çağrıda değil kendi koşulunda açılır", reason_en: "Waits for its own trigger" };
      }
    } else if (mode === "TRIGGER_LIFE") {
      if (laws.burstWhen !== "LIFE_REDUCED" && !laws.isShieldTrigger) {
        return { ok: false, laws, reason_tr: "Can azalma Burst'ü değil", reason_en: "Not a Life-Reduced Burst" };
      }
    }

    return { ok: true, laws };
  }

  function triggerStepNexuses(duel, attackerSide, stepKind) {
    if (stepKind !== "ATTACK_STEP") return;
    for (const checkSide of [attackerSide, oppSide(attackerSide)]) {
      const isSelfTurn = checkSide === attackerSide;
      for (const art of getActiveArtifactEntries(duel, checkSide)) {
        const laws = parseCardLaws(art.card);
        const matchesTiming = laws.eitherAttackStep || (isSelfTurn ? laws.yourAttackStep : laws.oppAttackStep);
        if (!matchesTiming) continue;
        if (laws.lv2OnlyText && art.level < 2) {
          addLog(duel, `⏳ [Lv1 NEXUS] ${cardTitle(art.card)} needs Lv2 (2+💎) to activate Attack Step effect!`);
          continue;
        }
        const fired = runGenericAbilities(duel, checkSide, null, -1, ["ON_ATTACK", "ON_TURN_START", "ACT", "ON_PLAY"], { card: art.card });
        if (!fired) {
          const st = duel.sides[checkSide];
          const rawVal = art.level >= 2 ? 2000 : 1000;
          for (let i = 0; i < MAX_BOARD; i++) {
            const u = st.board[i];
            if (u && !u.isSicksToken) {
              const boost = convertScaleDelta(rawVal, 1, getCardScale(u.card));
              u.tempAtkBonus += boost;
              emit(duel, { type: "BUFF", side: checkSide, laneIdx: i, atk: boost, hp: 0 });
            }
          }
          emitMechanicFx(duel, checkSide, -1, art.card, "AURA_BUFF", { targetSide: checkSide, targetType: "ALL_ALLIES", label: `⚙ Lv${art.level} NEXUS STEP (+${rawVal})`, color: "#2dd4bf" });
        }
        addLog(duel, `⚙️ [Lv${art.level} NEXUS • ${isSelfTurn ? "Your Attack Step" : "Opposing Attack Step"}] ${cardTitle(art.card)} triggered!`);
      }
    }
  }

  function cardMatchesAuraFilter(ab, targetCard) {
    if (!ab || !targetCard) return false;
    const facOk = !ab.faction || ab.faction === targetCard.faction;
    const civOk = !ab.civ || (Array.isArray(targetCard.bsCivs) ? targetCard.bsCivs.includes(ab.civ) : targetCard.bsCiv === ab.civ);
    return facOk && civOk;
  }

  function hasWardAura(duel, side) {
    const s = duel.sides[side];
    if ((s.castWardTurns || 0) > 0) return true;
    if (s.board.some(cr => cr && !cr.silenced && (cr.card.abilities || []).some(a => a.action === "AURA_GRANT_WARD"))) return true;
    for (const art of getActiveArtifactEntries(duel, side)) {
      if ((art.card.keywords || []).includes("WARD") || (art.card.abilities || []).some(a => a.action === "AURA_GRANT_WARD")) return true;
    }
    return false;
  }

  function isCreatureWardProtected(duel, side, cr) {
    if (!cr || cr.silenced) return false;
    if (hasWardAura(duel, side)) return true;
    if (cr.keywords.has("WARD")) {
      if (cr.card.slug === "ygo_darklord_morningstar") {
        const others = duel.sides[side].board.filter(x => x && x !== cr).length;
        return others > 0;
      }
      return true;
    }
    return false;
  }

  function artifactHasPressureTheme(card) {
    if (!card) return false;
    return (card.abilities || []).some(ab =>
      ["DEBUFF_TARGET", "DEBUFF_ALL_ENEMIES", "FREEZE_EXHAUST", "DESTROY_TARGET", "DESTROY_ALL_ENEMIES", "BANISH_TARGET", "BURN_HERO", "MILL_TOP", "SILENCE_TARGET", "SILENCE_ALL_LOW_ENEMIES"].includes(ab.action)
    );
  }

  function getBackrowAuraBonuses(duel, side, cr) {
    let atkBonus = 0;
    let hpBonus = 0;
    const s = duel.sides[side];
    const opp = oppSide(side);
    const scTo = getCardScale(cr.card);

    for (const ca of (s.castAuras || [])) {
      if (ca && !cr.isSicksToken) {
        if (cardMatchesAuraFilter(ca, cr.card)) {
          const scFrom = getCardScale(ca.card);
          const rawA = ca.atk || 0;
          const rawH = ca.hp !== undefined ? ca.hp : (ca.def_ || 0);
          atkBonus += convertScaleDelta(rawA, scFrom, scTo);
          hpBonus += convertScaleDelta(rawH, scFrom, scTo);
        }
      }
    }

    for (const art of getActiveArtifactEntries(duel, side)) {
      if (cr.isSicksToken) continue;
      const artCard = art.card;
      const laws = parseCardLaws(artCard);
      // If Nexus's primary passive aura is [LV2] only, Lv1 only gives minor symbol resonance (+500), Lv2 unleashes full power!
      const lvMult = (art.level >= 2) ? 1.45 : (laws.lv2OnlyText ? 0.35 : 1.0);
      const scFrom = getCardScale(artCard);
      let explicitApplied = false;
      for (const ab of (artCard.abilities || [])) {
        if (ab.action === "AURA_FACTION_BUFF" && cardMatchesAuraFilter(ab, cr.card)) {
          const rawA = ab.atk || 0;
          const rawH = ab.hp !== undefined ? ab.hp : (ab.def_ || 0);
          const minFloor = convertScaleDelta(1500, 1, scFrom);
          const effA = Math.round(Math.max(rawA, minFloor) * lvMult);
          const effH = Math.round(Math.max(rawH, minFloor) * lvMult);
          atkBonus += convertScaleDelta(effA, scFrom, scTo);
          hpBonus += convertScaleDelta(effH, scFrom, scTo);
          explicitApplied = true;
        }
      }
      // Every active Nexus / Field Artifact empowers allied creatures on the board!
      if (!explicitApplied) {
        const domainBase = (1600 + Math.min(5, artCard.cost || 2) * 350) * lvMult;
        const mult = (!artCard.faction || artCard.faction === cr.card.faction) ? 1.0 : 0.7;
        const val = convertScaleDelta(Math.round(domainBase * mult), 1, scTo);
        atkBonus += val;
        hpBonus += val;
      }
    }

    // Opposing Nexus / Field Pressure: enemy Artifacts with offensive/curse mechanics weigh down this side's board!
    if (!cr.isSicksToken && duel.sides[opp]) {
      const wardScale = isCreatureWardProtected(duel, side, cr) ? 0.45 : 1.0;
      for (const oppArt of getActiveArtifactEntries(duel, opp)) {
        if (artifactHasPressureTheme(oppArt.card)) {
          const oppLvMult = oppArt.level >= 2 ? 1.4 : 1.0;
          const pressBase = (1000 + Math.min(4, oppArt.card.cost || 2) * 250) * wardScale * oppLvMult;
          const drop = convertScaleDelta(Math.round(pressBase), 1, scTo);
          atkBonus -= drop;
          hpBonus -= Math.round(drop * 0.75);
        }
      }
    }

    // Board passive AURA_FACTION_BUFF too (e.g., Monarch Lords & 6-Civilization Champions)
    for (const ally of s.board) {
      if (ally && ally !== cr && !ally.silenced && !cr.isSicksToken) {
        for (const ab of (ally.card.abilities || [])) {
          if (ab.action === "AURA_FACTION_BUFF" && cardMatchesAuraFilter(ab, cr.card)) {
            const scFrom = getCardScale(ally.card);
            const rawA = ab.atk || 0;
            const rawH = ab.hp !== undefined ? ab.hp : (ab.def_ || 0);
            atkBonus += convertScaleDelta(rawA, scFrom, scTo);
            hpBonus += convertScaleDelta(rawH, scFrom, scTo);
          }
        }
      }
    }
    return { atkBonus, hpBonus };
  }

  function getCreatureLevel(cr) {
    if (!cr) return 1;
    const c = cr.cores || 1;
    if (c >= 3) return 3;
    if (c >= 2) return 2;
    return 1;
  }

  function getCoreLevelBonuses(cr) {
    if (!cr) return { atkBonus: 0, defBonus: 0, critBonus: 0 };
    const lv = getCreatureLevel(cr);
    const sc = getCardScale(cr.card);
    let atkBonus = 0;
    let defBonus = 0;
    let critBonus = 0;
    if (lv === 2) {
      atkBonus += Math.max(convertScaleDelta(500, 1, sc), Math.round((cr.atk || 0) * 0.2));
      defBonus += Math.max(convertScaleDelta(500, 1, sc), Math.round(((cr.def !== undefined ? cr.def : cr.hp) || 0) * 0.2));
    } else if (lv >= 3) {
      atkBonus += Math.max(convertScaleDelta(1500, 1, sc), Math.round((cr.atk || 0) * 0.45));
      defBonus += Math.max(convertScaleDelta(1500, 1, sc), Math.round(((cr.def !== undefined ? cr.def : cr.hp) || 0) * 0.45));
      critBonus += 1;
    }
    if (cr.hasSoulCore) {
      atkBonus += convertScaleDelta(1000, 1, sc);
      defBonus += convertScaleDelta(1000, 1, sc);
    }
    return { atkBonus, defBonus, critBonus };
  }

  function getEffectiveAtk(duel, side, cr) {
    if (!cr) return 0;
    const s = duel.sides[side];
    let atk = cr.atk + (cr.tempAtkBonus || 0) + (cr.atkBonus || 0);
    if (!cr.silenced && cr.card) {
      if (cr.card.slug === "dm_black_lucifer_sorcerer") {
        atk += s.graveyard.filter(g => g.type === "CREATURE").length * 1000;
      }
      const aura = getBackrowAuraBonuses(duel, side, cr);
      atk += aura.atkBonus;
    }
    const coreB = getCoreLevelBonuses(cr);
    atk += coreB.atkBonus;
    const sicksCount = s.board.filter(x => x && x.isSicksToken).length;
    if (sicksCount > 0 && !cr.isSicksToken) {
      const scale = cr.card ? getCardScale(cr.card) : 1;
      atk -= convertScaleDelta(sicksCount * 2000, 1, scale);
    }
    return Math.max(0, atk);
  }

  function getEffectiveDef(duel, side, cr) {
    if (!cr) return 0;
    const aura = cr.silenced ? { hpBonus: 0 } : getBackrowAuraBonuses(duel, side, cr);
    const coreB = getCoreLevelBonuses(cr);
    const baseDef = cr.def !== undefined ? cr.def : cr.hp;
    return Math.max(0, baseDef + (cr.tempHpBonus || 0) + (cr.defBonus || 0) + aura.hpBonus + coreB.defBonus - (cr.turnDamage || 0) - (cr.battleDamage || 0));
  }

  function cardHasInterceptOrGuard(card) {
    if (!card) return false;
    const kws = card.keywords || [];
    if (kws.includes("TAUNT") || kws.includes("GUARD_STRIKE") || kws.includes("INTERCEPT") || kws.includes("BLOCKER") || kws.includes("GUARD")) {
      return true;
    }
    const txt = `${card.effect_en || ""} ${card.effect_tr || ""}`.toLowerCase().replace(/soulguard/g, "");
    return /\b(intercept|blocker|guard|shield|siper|blokla|engelle)\b/.test(txt);
  }

  function getEffectiveHp(duel, side, cr) {
    return getEffectiveDef(duel, side, cr);
  }

  function getEffectiveMaxHp(duel, side, cr) {
    if (!cr) return 0;
    const aura = cr.silenced ? { hpBonus: 0 } : getBackrowAuraBonuses(duel, side, cr);
    const coreB = getCoreLevelBonuses(cr);
    return Math.max(1, (cr.maxHp || cr.def || cr.hp || 1) + (cr.tempHpBonus || 0) + aura.hpBonus + coreB.defBonus);
  }

  function getEffectiveCrit(duel, side, cr) {
    if (!cr) return 0;
    if (cr.isSicksToken) return 0;
    const coreB = getCoreLevelBonuses(cr);
    let artCrit = 0;
    if (!cr.silenced) {
      for (const art of getActiveArtifactEntries(duel, side)) {
        const kws = art.card.keywords || [];
        if ((kws.includes("TRIPLE_BREAKER") || kws.includes("DOUBLE_BREAKER") || (art.card.cost || 0) >= 5) && (!art.card.faction || art.card.faction === cr.card.faction)) {
          artCrit = 1;
          break;
        }
      }
    }
    return Math.max(1, (cr.crit || (cr.card && cr.card.crit) || 1) + coreB.critBonus + artCrit);
  }

  function canMoveCore(duel, side, laneIdx, delta) {
    if (!duel || duel.winner || duel.phase !== "MAIN" || duel.activeSide !== side || duel.pendingChoice) return false;
    const s = duel.sides[side];
    const cr = s.board[laneIdx];
    if (!cr) return false;
    if (delta > 0) return s.mana >= 1 && (cr.cores || 1) < 4;
    if (delta < 0) return (cr.cores || 1) > 1;
    return false;
  }

  function moveCoreToCreature(duel, side, laneIdx, delta) {
    if (!canMoveCore(duel, side, laneIdx, delta)) return false;
    const s = duel.sides[side];
    const cr = s.board[laneIdx];
    const prevLv = getCreatureLevel(cr);
    if (delta > 0) {
      s.mana -= 1;
      cr.cores = (cr.cores || 1) + 1;
    } else {
      cr.cores = Math.max(1, (cr.cores || 1) - 1);
      s.mana = Math.min(MAX_MANA_CAP, s.mana + 1);
    }
    const newLv = getCreatureLevel(cr);
    emit(duel, { type: "CORE_MOVE", side, laneIdx, delta, cores: cr.cores, level: newLv, card: cr.card });
    if (newLv > prevLv) {
      s.count = (s.count || 0) + 1;
      emit(duel, { type: "LEVEL_UP", side, laneIdx, level: newLv, card: cr.card });
      addLog(duel, `${cardTitle(cr.card)} leveled up to Lv${newLv}! (⚔${getEffectiveAtk(duel, side, cr)} / ★${getEffectiveCrit(duel, side, cr)})`);
    }
    return true;
  }

  function toggleSoulCore(duel, side, laneIdx) {
    if (!duel || duel.winner || duel.phase !== "MAIN" || duel.activeSide !== side || duel.pendingChoice) return false;
    const s = duel.sides[side];
    const cr = s.board[laneIdx];
    if (!cr) return false;
    if (cr.hasSoulCore) {
      cr.hasSoulCore = false;
      s.soulCoreOn = "reserve";
      emit(duel, { type: "CORE_MOVE", side, laneIdx, delta: -1, soulCore: true, toReserve: true, cores: cr.cores, level: getCreatureLevel(cr), card: cr.card });
      return true;
    }
    // Remove Soul Core from any other unit on field
    for (let i = 0; i < MAX_BOARD; i++) {
      if (s.board[i] && s.board[i].hasSoulCore) s.board[i].hasSoulCore = false;
    }
    cr.hasSoulCore = true;
    s.soulCoreOn = laneIdx;
    emit(duel, { type: "CORE_MOVE", side, laneIdx, delta: 1, soulCore: true, cores: cr.cores, level: getCreatureLevel(cr), card: cr.card });
    addLog(duel, `Soul Core infused into ${cardTitle(cr.card)} (+1000 scaled ATK/DEF)!`);
    return true;
  }

  function canMoveCoreToBackrow(duel, side, slotIdx, delta) {
    if (!duel || duel.winner || duel.phase !== "MAIN" || duel.activeSide !== side || duel.pendingChoice) return false;
    const s = duel.sides[side];
    const slot = s.backrow[slotIdx];
    if (!slot || slot.faceDown || slot.kind !== "ARTIFACT") return false;
    const c = slot.cores || 1;
    if (delta > 0) return s.mana >= 1 && c < 3;
    if (delta < 0) return c > 1;
    return false;
  }

  function moveCoreToBackrow(duel, side, slotIdx, delta) {
    if (!canMoveCoreToBackrow(duel, side, slotIdx, delta)) return false;
    const s = duel.sides[side];
    const slot = s.backrow[slotIdx];
    const prevLv = getBackrowLevel(slot);
    if (delta > 0) {
      s.mana -= 1;
      slot.cores = (slot.cores || 1) + 1;
    } else {
      slot.cores = Math.max(1, (slot.cores || 1) - 1);
      s.mana = Math.min(MAX_MANA_CAP, s.mana + 1);
    }
    const newLv = getBackrowLevel(slot);
    emit(duel, { type: "CORE_MOVE", side, slotIdx, isBackrow: true, delta, cores: slot.cores, level: newLv, card: slot.card });
    if (newLv > prevLv) {
      s.count = (s.count || 0) + 1;
      emit(duel, { type: "LEVEL_UP", side, slotIdx, isBackrow: true, level: newLv, card: slot.card });
      addLog(duel, `⚙️ NEXUS Lv${newLv} AWAKENED! ${cardTitle(slot.card)} unlocked full Lv${newLv} power!`);
    }
    return true;
  }

  function setStep(duel, stepName) {
    if (!duel || duel.winner) return;
    const prev = duel.step;
    duel.step = stepName;
    emit(duel, { type: "STEP_CHANGE", side: duel.activeSide, step: stepName, turn: duel.turn });
    if (stepName === "ATTACK" && prev !== "ATTACK") {
      triggerStepNexuses(duel, duel.activeSide, "ATTACK_STEP");
    }
  }

  function getArenaAtk(duel, side, cr) {
    return Math.round(getEffectiveAtk(duel, side, cr) * getCardScale(cr && cr.card));
  }

  function getArenaDef(duel, side, cr) {
    return Math.round(getEffectiveDef(duel, side, cr) * getCardScale(cr && cr.card));
  }

  function canSetAsBackrow(card) {
    if (!card) return false;
    const laws = parseCardLaws(card);
    return card.type === "TRAP"
      || (card.keywords || []).includes("BURST")
      || (card.keywords || []).includes("SHIELD_TRIGGER")
      || !!(laws && (laws.isBurst || laws.oppTurnAttackOnly || laws.isCounterSpell));
  }

  function canSetSpellBackrow(duel, side, handIdx) {
    if (duel.winner || duel.phase !== "MAIN" || duel.activeSide !== side || duel.pendingChoice) return false;
    const s = duel.sides[side];
    const entry = s.hand[handIdx];
    if (!entry || (entry.card.type !== "SPELL" && entry.card.type !== "TRAP")) return false;
    if (!s.backrow.some(b => b === null)) return false;
    const reserveCost = entry.card.cost === 0 ? 0 : 1;
    return s.mana >= reserveCost;
  }

  function canPlayCard(duel, side, handIdx, asSetTrap = false) {
    if (duel.winner || duel.phase !== "MAIN" || duel.activeSide !== side || duel.pendingChoice) return false;
    const s = duel.sides[side];
    const entry = s.hand[handIdx];
    if (!entry) return false;
    const card = entry.card;

    if (asSetTrap) {
      if (!canSetAsBackrow(card)) return false;
      if (s.mana < getCardCost(duel, side, card, true)) return false;
      return s.backrow.some(b => b === null);
    }

    const cost = getCardCost(duel, side, card, false);
    // Universal 3-Slot Board Rule: Both Player and AI can ALWAYS deploy creatures into open lanes (Left [0], Center [1], Right [2]) to form a 3-unit front line, even if mana is low!
    const hasEmptyLane = card.type === "CREATURE" && s.board.some(b => b === null);
    if (!hasEmptyLane && s.mana < cost) return false;

    const cond = evaluateCardConditions(duel, side, card, { mode: "CAST_MAIN" });
    if (!cond.ok) return false;

    return true;
  }

  function getPlayBlockReason(duel, side, handIdx) {
    if (!duel || duel.winner) return null;
    const s = duel.sides[side];
    const entry = s.hand[handIdx];
    if (!entry) return null;
    const card = entry.card;
    const cost = getCardCost(duel, side, card, false);
    const hasEmptyLane = card.type === "CREATURE" && s.board.some(b => b === null);
    if (!hasEmptyLane && s.mana < cost) {
      return { ok: false, reason_tr: `Yetersiz Core/Gauge (${s.mana}/${cost})`, reason_en: `Need ${cost} Cores (have ${s.mana})` };
    }
    return evaluateCardConditions(duel, side, card, { mode: "CAST_MAIN" });
  }

  function canCastTimingCard(duel, side, handIdx, timingMode = "CAST_COUNTER_ATTACK") {
    if (!duel || duel.winner || duel.phase !== "MAIN" || duel.pendingChoice) return false;
    const s = duel.sides[side];
    const entry = s.hand[handIdx];
    if (!entry) return false;
    const card = entry.card;
    const cost = getCardCost(duel, side, card, false);
    if (s.mana < cost) return false;
    return evaluateCardConditions(duel, side, card, { mode: timingMode }).ok;
  }

  function castTimingCard(duel, side, handIdx, target = null, timingMode = "CAST_COUNTER_ATTACK") {
    if (!canCastTimingCard(duel, side, handIdx, timingMode)) return false;
    const s = duel.sides[side];
    const entry = s.hand.splice(handIdx, 1)[0];
    const card = entry.card;
    const cost = getCardCost(duel, side, card, false);
    s.mana -= cost;
    if (side === "player" && window.APP_STATE) window.APP_STATE.stats.cardsPlayed += 1;
    emit(duel, { type: "SPELL_CAST", side, card, target, slotIdx: -1, isCounter: true });
    addLog(duel, `⚡ [${timingMode === "CAST_FLASH_SELF" ? "FLASH" : "COUNTER"}] ${cardTitle(card)} cast immediately!`);
    const negated = card.type === "SPELL" ? checkOppTrapOnSpell(duel, side, card) : false;
    if (!negated) {
      resolveSpellEffect(duel, side, card, target);
    }
    s.graveyard.push(card);
    checkWin(duel);
    return true;
  }

  function getValidPlayTargets(duel, side, card) {
    if (!card) return [];
    const opp = oppSide(side);
    const abList = card.abilities || [];
    const allowedTriggers = card.type === "CREATURE"
      ? ["ON_PLAY", "ON_SUMMON", "ON_SUMMON_OR_ATTACK"]
      : ["ON_PLAY", "ON_SUMMON", "ON_ATTACK", "ACT", "SHIELD_TRIGGER", "TRAP_ON_OPP_SUMMON", "TRAP_ON_OPP_ATTACK", "TRAP_ON_OPP_SPELL", "ON_SUMMON_OR_ATTACK"];

    const enemyTargeted = abList.find(a =>
      allowedTriggers.includes(a.trigger) &&
      ["DESTROY_TARGET", "DESTROY_SUMMONED", "BOUNCE_TARGET", "BANISH_TARGET", "FREEZE_EXHAUST", "DEBUFF_TARGET", "SILENCE_TARGET", "STEAL_CREATURE", "ZERO_TARGET_ATK", "SPLASH_DAMAGE"].includes(a.action)
    );
    if (card.slug === "ygo_invitation_dark_sleep" || enemyTargeted) {
      const rawMax = enemyTargeted && enemyTargeted.maxAtk;
      const maxArena = (!rawMax || rawMax === 99 || rawMax >= 99999) ? Infinity : rawMax * getCardScale(card);
      const maxCost = enemyTargeted && enemyTargeted.maxCost ? enemyTargeted.maxCost : 99;
      const exhaustedOnly = !!(enemyTargeted && enemyTargeted.exhaustedOnly);
      const list = [];
      for (let i = 0; i < MAX_BOARD; i++) {
        const cr = duel.sides[opp].board[i];
        if (!cr || isCreatureWardProtected(duel, opp, cr)) continue;
        if (exhaustedOnly && !cr.exhausted) continue;
        if (cr.card.cost > maxCost || getArenaAtk(duel, opp, cr) > maxArena) continue;
        list.push({ type: "CREATURE", side: opp, laneIdx: i });
      }
      return list;
    }

    const allyTargeted = abList.find(a =>
      allowedTriggers.includes(a.trigger) &&
      ["BUFF_ALLY", "GRANT_UNBLOCKABLE", "REFRESH_ALLY"].includes(a.action)
    );
    if (allyTargeted) {
      const needExhausted = allyTargeted.action === "REFRESH_ALLY";
      const list = [];
      for (let i = 0; i < MAX_BOARD; i++) {
        const cr = duel.sides[side].board[i];
        if (cr && !cr.isSicksToken && (!needExhausted || cr.exhausted)) {
          list.push({ type: "CREATURE", side, laneIdx: i });
        }
      }
      return list;
    }

    return [];
  }

  function pickTargetOrBest(duel, targetSide, ctx, opts = {}) {
    if (ctx && ctx.target && ctx.target.type === "CREATURE" && ctx.target.side === targetSide) {
      const tLane = ctx.target.laneIdx;
      const cr = duel.sides[targetSide].board[tLane];
      if (cr && (targetSide === ctx.side || !isCreatureWardProtected(duel, targetSide, cr))) {
        return tLane;
      }
    }
    return pickBestEnemyTarget(duel, targetSide, opts);
  }

  function checkAndSacrificeForCost(duel, side, card, originalCost) {
    const s = duel.sides[side];
    for (const ab of (card.abilities || [])) {
      if (ab.action === "SACRIFICE_FOR_FREE" && originalCost === 0 && s.mana < card.cost) {
        const idx = s.board.findIndex(cr => cr && !cr.isSicksToken && cr.card.cost >= (ab.minCost || 5));
        if (idx >= 0) {
          addLog(duel, `${cardTitle(card)} sacrificed ${cardTitle(s.board[idx].card)} for Flash Free Summon!`);
          destroyCreature(duel, side, idx, true);
          return idx;
        }
      }
      if (ab.action === "SACRIFICE_DISCOUNT") {
        const idx = s.board.findIndex(cr => cr && !cr.isSicksToken && cr.card.cost >= (ab.minCost || 3));
        if (idx >= 0) {
          addLog(duel, `${cardTitle(card)} sacrificed ${cardTitle(s.board[idx].card)} for Tribute/Advent Summon!`);
          destroyCreature(duel, side, idx, true);
          return idx;
        }
      }
    }
    return -1;
  }

  function firstEmptyLane(board) {
    return board.findIndex(x => x === null);
  }

  function pickBestEnemyTarget(duel, opp, { maxAtk = 999999, sourceScale = 1, maxCost = 99, exhaustedOnly = false } = {}) {
    const eBoard = duel.sides[opp].board;
    const maxArena = (!maxAtk || maxAtk === 99 || maxAtk >= 99999) ? Infinity : maxAtk * (sourceScale || 1);
    let best = -1;
    let bestScore = -1;
    for (let i = 0; i < MAX_BOARD; i++) {
      const cr = eBoard[i];
      if (!cr) continue;
      if (isCreatureWardProtected(duel, opp, cr)) continue;
      if (exhaustedOnly && !cr.exhausted) continue;
      if (cr.card.cost > maxCost) continue;
      const arenaAtk = getArenaAtk(duel, opp, cr);
      if (arenaAtk > maxArena) continue;
      const sc = (arenaAtk / 500) + (getArenaDef(duel, opp, cr) / 1000) + (cr.keywords.has("TAUNT") ? 4 : 0);
      if (sc > bestScore) { bestScore = sc; best = i; }
    }
    return best;
  }

  function formatRuleLabel(ab, fallback) {
    if (!ab) return fallback || "";
    const trigMap = {
      ON_SUMMON: "ON SUMMON",
      ON_PLAY: "ON PLAY",
      ON_ATTACK: "ON ATTACK",
      ON_DEATH: "ON DESTROY",
      ON_KILL: "ON KILL",
      ACT: "ACT",
      TRAP_ON_OPP_SUMMON: "BURST / TRAP",
      TRAP_ON_OPP_ATTACK: "FLASH TRAP",
      TRAP_ON_OPP_SPELL: "COUNTER",
      ON_TURN_START: "TURN START",
      ON_TURN_END: "TURN END",
      PASSIVE: "AURA",
    };
    const t = trigMap[ab.trigger] || ab.trigger || "";
    const a = String(ab.action || fallback || "").replace(/_/g, " ");
    return t ? `${t} → ${a}` : a;
  }

  function emitMechanicFx(duel, side, sourceLane, srcCard, kind, extra = {}) {
    emit(duel, {
      type: "MECHANIC_FX",
      side,
      sourceLane: sourceLane !== undefined ? sourceLane : -1,
      sourceSlot: extra.sourceSlot !== undefined ? extra.sourceSlot : -1,
      card: srcCard || null,
      kind,
      targetSide: extra.targetSide || oppSide(side),
      targetLane: extra.targetLane !== undefined ? extra.targetLane : -1,
      targetType: extra.targetType || "CREATURE",
      label: extra.label || "",
      color: extra.color || "",
      heads: extra.heads,
      value: extra.value,
      fromLane: extra.fromLane,
      toLane: extra.toLane,
      card2: extra.card2 || null,
    });
  }

  function executeAbilityAction(duel, side, sourceCr, sourceLane, ab, ctx = {}) {
    const s = duel.sides[side];
    const opp = oppSide(side);
    const depth = ctx.depth || 0;
    const action = ab.action;
    const srcCard = ctx.card || (sourceCr && sourceCr.card) || null;
    const srcScale = getCardScale(srcCard);
    const rLbl = formatRuleLabel(ab);

    switch (action) {
      case "LILITH_SEDUCTION": {
        // Lilith Seduction: Charm opposing strongest creature to attack its own allies!
        const oppS = duel.sides[opp];
        let bestTargetIdx = -1;
        let highestAtk = -1;
        for (let i = 0; i < MAX_BOARD; i++) {
          const eCr = oppS.board[i];
          if (eCr && (eCr.currentAtk || eCr.baseAtk) > highestAtk) {
            highestAtk = eCr.currentAtk || eCr.baseAtk;
            bestTargetIdx = i;
          }
        }

        if (bestTargetIdx >= 0) {
          const charmedCr = oppS.board[bestTargetIdx];
          charmedCr.isCharmed = true;
          // Target other enemy or deal self-confusion damage
          const allyVictimIdx = oppS.board.findIndex((c, idx) => c && idx !== bestTargetIdx);
          if (allyVictimIdx >= 0) {
            const victim = oppS.board[allyVictimIdx];
            victim.currentDef = Math.max(0, (victim.currentDef || victim.baseDef) - (charmedCr.currentAtk || charmedCr.baseAtk));
            addLog(duel, window.I18N && window.I18N.lang === "tr"
              ? `💋 [LILITH'İN CAZİBESİ] ${charmedCr.card.name} baştan çıkarıldı! Kendi müttefiki ${victim.card.name}'e saldırdı!`
              : `💋 [LILITH SEDUCTION] ${charmedCr.card.name} charmed! Attacked its own ally ${victim.card.name}!`);
            if (victim.currentDef <= 0) destroyCreature(duel, opp, allyVictimIdx);
          } else {
            // No other allies -> deals betrayal damage to enemy hero!
            damageHero(duel, opp, 1);
            addLog(duel, window.I18N && window.I18N.lang === "tr"
              ? `💋 [LILITH'İN CAZİBESİ] ${charmedCr.card.name} baştan çıkarılarak kendi efendisine saldırdı! (1 Hasar)`
              : `💋 [LILITH SEDUCTION] ${charmedCr.card.name} charmed! Betrayed its master for 1 Hero damage!`);
          }
          emit(duel, { type: "LILITH_SEDUCTION_CHARM", side, laneIdx: sourceLane, targetSide: opp, targetLane: bestTargetIdx });
        }
        return true;
      }
      case "MELTING_ARMOR": {
        // Magma Armor: attacker loses -3000 DEF for 2 turns!
        if (ctx.targetCr || ctx.attacker) {
          const target = ctx.targetCr || ctx.attacker;
          target.currentDef = Math.max(0, (target.currentDef || target.baseDef || 5000) - 3000);
          addLog(duel, window.I18N && window.I18N.lang === "tr"
            ? `🌋 [Magma Zırhı] ${target.card.name} lavda eriyor! (-3000 DEF, 2 Tur!)`
            : `🌋 [Melting Armor] ${target.card.name} melting in magma! (-3000 DEF for 2 turns!)`);
          emitMechanicFx(duel, side, sourceLane, srcCard, "MAGMA_ARMOR_MELT", { color: "#ff4500", targetCard: target.card });
        }
        return true;
      }
      case "ASHEN_PUMP": {
        // Ashen Invoker: +1000 ATK to all allies per card in GY!
        const gyCount = (s.graveyard || []).length;
        if (gyCount > 0) {
          const boost = gyCount * (ab.amount || 1000);
          s.board.forEach(cr => {
            if (cr) cr.currentAtk = (cr.currentAtk || cr.baseAtk) + boost;
          });
          addLog(duel, window.I18N && window.I18N.lang === "tr"
            ? `🔥 [Kül Şamanı] Mezarlıktaki ${gyCount} karttan güç çekildi! Tüm dost birimlere +${boost} ATK!`
            : `🔥 [Ashen Shaman] Channeled ${gyCount} graveyard cards! Granted +${boost} ATK to all allies!`);
          emitMechanicFx(duel, side, sourceLane, srcCard, "ASHEN_SHAMAN_RITUAL", { color: "#ef4444", boost, gyCount });
        }
        return true;
      }
      case "METEOR_LAKE_FIELD": {
        // Meteor Crater & Lava Lake: vaporize enemy ice cards & grant +4000 ATK
        const oppS = duel.sides[opp];
        oppS.board.forEach(cr => {
          if (cr && ((cr.card.name || "").toLowerCase().includes("ice") || (cr.card.name || "").toLowerCase().includes("buz"))) {
            cr.currentDef = Math.max(1, Math.floor((cr.currentDef || cr.baseDef) * 0.5));
          }
        });
        s.board.forEach(cr => {
          if (cr) cr.currentAtk = (cr.currentAtk || cr.baseAtk) + (ab.amount || 4000);
        });
        addLog(duel, window.I18N && window.I18N.lang === "tr"
          ? `☄️ [Meteor Krateri & Lav Gölü] Sahadaki buzlar eridi, lav dostlarına +4000 ATK!`
          : `☄️ [Meteor Crater & Lava Lake] Melted enemy ice cards and empowered allies with +4000 ATK!`);
        emitMechanicFx(duel, side, sourceLane, srcCard, "METEOR_CRATER_IMPACT", { color: "#ea580c" });
        return true;
      }
      case "DRAW_CARD":
      case "DRAW": {
        const cnt = Math.min(3, Math.max(1, ab.value || 1));
        for (let k = 0; k < cnt; k++) drawOne(duel, side, false, !!ab.fromBottom);
        emitMechanicFx(duel, side, sourceLane, srcCard, "RADAR_DRAW", { targetSide: side, targetType: "DECK", label: rLbl, color: "#38bdf8", value: cnt });
        return true;
      }
      case "DISCARD_DRAW": {
        const dCnt = Math.min(s.hand.length, ab.discard || 1);
        for (let k = 0; k < dCnt; k++) discardCardFromHand(duel, side, 0);
        const dr = Math.min(3, ab.draw || 2);
        for (let k = 0; k < dr; k++) drawOne(duel, side);
        emitMechanicFx(duel, side, sourceLane, srcCard, "RADAR_DRAW", { targetSide: side, targetType: "DECK", label: rLbl, color: "#a855f7", value: dr });
        return true;
      }
      case "SEARCH_TOP_ADD": {
        const look = Math.min(s.deck.length, ab.look || 5);
        if (look <= 0) return false;
        let pickIdx = 0;
        let bestScore = -1;
        for (let i = 0; i < look; i++) {
          const c = s.deck[i];
          const sc = c.cost + (c.type === "CREATURE" ? 2 : 1) + ((c.atk || 0) * getCardScale(c) / 1000);
          if (sc > bestScore) { bestScore = sc; pickIdx = i; }
        }
        const found = s.deck.splice(pickIdx, 1)[0];
        if (s.hand.length < MAX_HAND) {
          s.hand.push({ uid: nextUid(), card: found });
          emit(duel, { type: "DRAW", side, card: found });
          emit(duel, { type: "EFFECT_CALLOUT", side, text: "🔍 SEARCH +1!", color: "#38bdf8" });
          emitMechanicFx(duel, side, sourceLane, srcCard, "RADAR_DRAW", { targetSide: side, targetType: "DECK", label: rLbl, color: "#38bdf8", card2: found });
          addLog(duel, `Searched ${cardTitle(found)} from top ${look} of deck!`);
        } else {
          s.graveyard.push(found);
        }
        s.deck = shuffle(s.deck);
        return true;
      }
      case "TOP_DECK_SUMMON": {
        if (depth >= 2 || firstEmptyLane(s.board) < 0) return false;
        const look = Math.min(s.deck.length, ab.look || 5);
        const maxC = ab.maxCost || 7;
        let pickIdx = -1;
        let bestCost = -1;
        for (let i = 0; i < look; i++) {
          const c = s.deck[i];
          if (c.type === "CREATURE" && c.cost <= maxC && c.cost > bestCost) {
            bestCost = c.cost;
            pickIdx = i;
          }
        }
        if (pickIdx >= 0) {
          const found = s.deck.splice(pickIdx, 1)[0];
          s.deck = shuffle(s.deck);
          emit(duel, { type: "EFFECT_CALLOUT", side, text: "⚡ DECK CALL!", color: "#fbbf24" });
          const resSum = summonCreatureDirect(duel, side, found, -1, { byEffect: true, haste: true, depth: depth + 1 });
          emitMechanicFx(duel, side, sourceLane, srcCard, "PORTAL_CALL", { targetSide: side, targetLane: resSum ? resSum.laneIdx : -1, targetType: "CREATURE", label: rLbl, color: "#fbbf24", card2: found });
          return true;
        }
        return false;
      }
      case "REVIVE_CREATURE":
      case "REANIMATE_GY": {
        if (depth >= 2) return false;
        const count = ab.value || 1;
        const maxC = ab.maxCost || 9;
        let revived = 0;
        for (let pass = 0; pass < count && firstEmptyLane(s.board) >= 0; pass++) {
          let bestIdx = -1;
          let bestCost = -1;
          for (let g = 0; g < s.graveyard.length; g++) {
            const gc = s.graveyard[g];
            if (gc.type === "CREATURE" && gc.cost <= maxC && gc.cost > bestCost) {
              bestCost = gc.cost;
              bestIdx = g;
            }
          }
          if (bestIdx >= 0) {
            const rc = s.graveyard.splice(bestIdx, 1)[0];
            emit(duel, { type: "EFFECT_CALLOUT", side, text: "🕯️ REANIMATE!", color: "#c084fc" });
            const resRev = summonCreatureDirect(duel, side, rc, -1, { byEffect: true, haste: false, depth: depth + 1, skipEffects: depth >= 1 });
            emitMechanicFx(duel, side, sourceLane, srcCard, "NECRO_REANIMATE", { targetSide: side, targetLane: resRev ? resRev.laneIdx : -1, targetType: "GY", label: rLbl, color: "#c084fc", card2: rc });
            revived++;
          } else break;
        }
        return revived > 0;
      }
      case "MILL_DECK":
      case "MILL_TOP": {
        const cnt = Math.min(s.deck.length, ab.value || 3);
        for (let m = 0; m < cnt; m++) s.graveyard.push(s.deck.shift());
        if (cnt > 0) {
          emitMechanicFx(duel, side, sourceLane, srcCard, "MILL_SHATTER", { targetSide: side, targetType: "DECK", label: rLbl, color: "#a855f7", value: cnt });
          addLog(duel, `${side.toUpperCase()} sent top ${cnt} card(s) to GY/Trash.`);
        }
        return cnt > 0;
      }
      case "BUFF_SELF": {
        const rawA = ab.atk !== undefined ? ab.atk : 2500;
        const rawH = ab.hp !== undefined ? ab.hp : (ab.def_ !== undefined ? ab.def_ : 1500);
        if (sourceCr && s.board[sourceLane] === sourceCr) {
          const tSc = getCardScale(sourceCr.card);
          const aVal = convertScaleDelta(rawA, srcScale, tSc);
          const hVal = convertScaleDelta(rawH, srcScale, tSc);
          if (ab.trigger === "ON_SUMMON") {
            sourceCr.atk += aVal;
            sourceCr.def += hVal;
            sourceCr.hp += hVal;
            sourceCr.maxHp += hVal;
          } else {
            sourceCr.tempAtkBonus += aVal;
            sourceCr.tempHpBonus += hVal;
          }
          emit(duel, { type: "BUFF", side, laneIdx: sourceLane, atk: aVal, hp: hVal });
          emitMechanicFx(duel, side, sourceLane, srcCard, "AURA_BUFF", { targetSide: side, targetLane: sourceLane, targetType: "CREATURE", label: rLbl, color: "#fde047" });
          return true;
        } else {
          let hitAlly = false;
          let best = -1, bestA = -1;
          for (let i = 0; i < MAX_BOARD; i++) {
            if (s.board[i] && !s.board[i].isSicksToken) {
              const ea = getArenaAtk(duel, side, s.board[i]);
              if (ea > bestA) { bestA = ea; best = i; }
            }
          }
          if (best >= 0) {
            const tSc = getCardScale(s.board[best].card);
            const aVal = convertScaleDelta(rawA, srcScale, tSc);
            const hVal = convertScaleDelta(rawH, srcScale, tSc);
            s.board[best].tempAtkBonus += aVal;
            s.board[best].tempHpBonus += hVal;
            emit(duel, { type: "BUFF", side, laneIdx: best, atk: aVal, hp: hVal });
            emitMechanicFx(duel, side, sourceLane, srcCard, "AURA_BUFF", { targetSide: side, targetLane: best, targetType: "CREATURE", label: rLbl, color: "#fde047" });
            hitAlly = true;
          }
          if (!hitAlly) {
            // Empty board fallback for BUFF_SELF Spells/Traps: Guard Armor + Mana + Enemy Shock!
            s.armor += 2;
            s.mana = Math.min(MAX_MANA_CAP, s.mana + 1);
            emit(duel, { type: "ARMOR_GAIN", side, amount: 2 });
            emit(duel, { type: "MANA_GAIN", side, amount: 1 });
            const eIdx = pickTargetOrBest(duel, opp, { ...ctx, side });
            if (eIdx >= 0) {
              const eCr = duel.sides[opp].board[eIdx];
              const dVal = convertScaleDelta(2500, 1, getCardScale(eCr.card));
              eCr.tempAtkBonus -= dVal;
              eCr.turnDamage = (eCr.turnDamage || 0) + dVal;
              emit(duel, { type: "CREATURE_DAMAGE", side: opp, laneIdx: eIdx, amount: dVal });
              emitMechanicFx(duel, side, sourceLane, srcCard, "CURSE_DEBUFF", { targetSide: opp, targetLane: eIdx, targetType: "CREATURE", label: rLbl, color: "#fde047" });
              if (getEffectiveDef(duel, opp, eCr) <= 0) destroyCreature(duel, opp, eIdx);
            } else {
              emitMechanicFx(duel, side, sourceLane, srcCard, "CORE_SURGE", { targetSide: side, targetType: "HERO", label: rLbl, color: "#fde047" });
            }
            addLog(duel, `${cardTitle(srcCard)} surged +2 Armor, +1 Core & pressured enemy frontline!`);
          }
          return true;
        }
      }
      case "BUFF_ALLY": {
        const rawA = ab.atk !== undefined ? ab.atk : 2500;
        const rawH = ab.hp !== undefined ? ab.hp : (ab.def_ !== undefined ? ab.def_ : 1500);
        let best = -1;
        if (ctx.target && ctx.target.type === "CREATURE" && ctx.target.side === side && s.board[ctx.target.laneIdx]) {
          best = ctx.target.laneIdx;
        } else {
          let bestScore = -1;
          for (let i = 0; i < MAX_BOARD; i++) {
            if (s.board[i] && !s.board[i].isSicksToken) {
              const sc = getArenaAtk(duel, side, s.board[i]) + (i === sourceLane ? -500 : 1000);
              if (sc > bestScore) { bestScore = sc; best = i; }
            }
          }
        }
        if (best >= 0) {
          const tSc = getCardScale(s.board[best].card);
          const aVal = convertScaleDelta(rawA, srcScale, tSc);
          const hVal = convertScaleDelta(rawH, srcScale, tSc);
          s.board[best].tempAtkBonus += aVal;
          s.board[best].tempHpBonus += hVal;
          emit(duel, { type: "BUFF", side, laneIdx: best, atk: aVal, hp: hVal });
          emitMechanicFx(duel, side, sourceLane, srcCard, "AURA_BUFF", { targetSide: side, targetLane: best, targetType: "CREATURE", label: rLbl, color: "#fde047" });
          return true;
        }
        return false;
      }
      case "BUFF_ALL_ALLIES": {
        const rawA = ab.atk !== undefined ? ab.atk : 2000;
        const rawH = ab.hp !== undefined ? ab.hp : 1000;
        let hit = false;
        for (let i = 0; i < MAX_BOARD; i++) {
          if (s.board[i] && !s.board[i].isSicksToken) {
            const tSc = getCardScale(s.board[i].card);
            const aVal = convertScaleDelta(rawA, srcScale, tSc);
            const hVal = convertScaleDelta(rawH, srcScale, tSc);
            s.board[i].tempAtkBonus += aVal;
            s.board[i].tempHpBonus += hVal;
            emit(duel, { type: "BUFF", side, laneIdx: i, atk: aVal, hp: hVal });
            emitMechanicFx(duel, side, sourceLane, srcCard, "AURA_BUFF", { targetSide: side, targetLane: i, targetType: "CREATURE", label: rLbl, color: "#fde047" });
            hit = true;
          }
        }
        return hit;
      }
      case "BUFF_PER_ALLY": {
        const allies = Math.max(1, s.board.filter(x => x && !x.isSicksToken).length);
        const rawA = (ab.atk || 500) * allies;
        const rawH = (ab.hp !== undefined ? ab.hp : 500) * allies;
        if (sourceCr && s.board[sourceLane] === sourceCr) {
          const tSc = getCardScale(sourceCr.card);
          const aVal = convertScaleDelta(rawA, srcScale, tSc);
          const hVal = convertScaleDelta(rawH, srcScale, tSc);
          sourceCr.tempAtkBonus += aVal;
          sourceCr.tempHpBonus += hVal;
          emit(duel, { type: "BUFF", side, laneIdx: sourceLane, atk: aVal, hp: hVal });
          emitMechanicFx(duel, side, sourceLane, srcCard, "AURA_BUFF", { targetSide: side, targetLane: sourceLane, targetType: "CREATURE", label: rLbl, color: "#fde047" });
          return true;
        }
        return false;
      }
      case "ZERO_TARGET_ATK": {
        const idx = pickTargetOrBest(duel, opp, { ...ctx, side });
        if (idx < 0) return false;
        const eCr = duel.sides[opp].board[idx];
        eCr.atk = 0;
        eCr.tempAtkBonus = 0;
        emit(duel, { type: "FREEZE", side: opp, laneIdx: idx });
        emit(duel, { type: "EFFECT_CALLOUT", side, text: "⬇ ATK -> 0!", color: "#f97316" });
        emitMechanicFx(duel, side, sourceLane, srcCard, "CURSE_DEBUFF", { targetSide: opp, targetLane: idx, targetType: "CREATURE", label: rLbl, color: "#f97316" });
        addLog(duel, `${cardTitle(eCr.card)}'s ATK dropped to 0!`);
        return true;
      }
      case "GRANT_UNBLOCKABLE": {
        let best = -1;
        if (ctx.target && ctx.target.type === "CREATURE" && ctx.target.side === side && s.board[ctx.target.laneIdx]) {
          best = ctx.target.laneIdx;
        } else {
          let bestScore = -1;
          for (let i = 0; i < MAX_BOARD; i++) {
            if (s.board[i] && !s.board[i].isSicksToken) {
              const sc = getArenaAtk(duel, side, s.board[i]);
              if (sc > bestScore) { bestScore = sc; best = i; }
            }
          }
        }
        if (best >= 0) {
          s.board[best].keywords.add("UNBLOCKABLE");
          emit(duel, { type: "BUFF", side, laneIdx: best, atk: 0, hp: 0 });
          emitMechanicFx(duel, side, sourceLane, srcCard, "AURA_BUFF", { targetSide: side, targetLane: best, targetType: "CREATURE", label: rLbl, color: "#22d3ee" });
          addLog(duel, `${cardTitle(s.board[best].card)} gained UNBLOCKABLE!`);
          return true;
        }
        return false;
      }
      case "FREE_SUMMON_HAND":
      case "SUMMON_FROM_HAND": {
        if (depth >= 2 || firstEmptyLane(s.board) < 0) return false;
        const maxC = ab.maxCost || 9;
        const cands = [];
        for (let i = 0; i < s.hand.length; i++) {
          if (s.hand[i].card.type === "CREATURE" && s.hand[i].card.cost <= maxC) {
            cands.push({ handIdx: i, card: s.hand[i].card });
          }
        }
        if (cands.length === 0) return false;
        cands.sort((a, b) => b.card.cost - a.card.cost);
        const pick = cands[0];
        s.hand.splice(pick.handIdx, 1);
        emit(duel, { type: "EFFECT_CALLOUT", side, text: "⚡ HAND CALL!", color: "#38bdf8" });
        const resCall = summonCreatureDirect(duel, side, pick.card, -1, { byEffect: true, haste: false, depth: depth + 1 });
        emitMechanicFx(duel, side, sourceLane, srcCard, "PORTAL_CALL", { targetSide: side, targetLane: resCall ? resCall.laneIdx : -1, targetType: "CREATURE", label: rLbl, color: "#38bdf8", card2: pick.card });
        return true;
      }
      case "SHUFFLE_OPP_HAND_DRAW_5": {
        const os = duel.sides[opp];
        while (os.hand.length > 0) os.deck.push(os.hand.pop().card);
        os.deck = shuffle(os.deck);
        for (let k = 0; k < 5 && os.deck.length > 0; k++) drawOne(duel, opp, true);
        emit(duel, { type: "EFFECT_CALLOUT", side, text: "🃏 OPP HAND RESET (5)!", color: "#38bdf8" });
        emitMechanicFx(duel, side, sourceLane, srcCard, "CYCLONE_BOUNCE", { targetSide: opp, targetType: "HAND", label: rLbl, color: "#38bdf8" });
        addLog(duel, `${opp.toUpperCase()} shuffled hand into deck & drew 5!`);
        return true;
      }
      case "SPLASH_DAMAGE": {
        const idx = pickTargetOrBest(duel, opp, { ...ctx, side });
        if (idx < 0) return false;
        const rawDmg = ab.value || 600;
        const hitLane = (ln, mult) => {
          const eCr = duel.sides[opp].board[ln];
          if (!eCr || isCreatureWardProtected(duel, opp, eCr)) return;
          const d = convertScaleDelta(Math.round(rawDmg * mult), srcScale, getCardScale(eCr.card));
          eCr.turnDamage = (eCr.turnDamage || 0) + d;
          emit(duel, { type: "CREATURE_DAMAGE", side: opp, laneIdx: ln, amount: d });
          emitMechanicFx(duel, side, sourceLane, srcCard, "FIRE_BURN", { targetSide: opp, targetLane: ln, targetType: "CREATURE", label: rLbl, color: "#f97316" });
          if (getEffectiveDef(duel, opp, eCr) <= 0) destroyCreature(duel, opp, ln);
        };
        hitLane(idx, 1);
        if (idx - 1 >= 0) hitLane(idx - 1, 0.5);
        if (idx + 1 < MAX_BOARD) hitLane(idx + 1, 0.5);
        emit(duel, { type: "EFFECT_CALLOUT", side, text: "🪨 SPLASH IMPACT!", color: "#f97316" });
        return true;
      }
      case "DEBUFF_TARGET": {
        const tLane = (ctx.attackerLane !== undefined && ctx.attackerSide === opp) ? ctx.attackerLane : -1;
        const idx = (tLane >= 0 && duel.sides[opp].board[tLane] && !isCreatureWardProtected(duel, opp, duel.sides[opp].board[tLane]))
          ? tLane
          : pickTargetOrBest(duel, opp, { ...ctx, side });
        if (idx < 0) return false;
        const eCr = duel.sides[opp].board[idx];
        const tSc = getCardScale(eCr.card);
        const rawA = ab.atk !== undefined ? ab.atk : 2500;
        const rawH = ab.hp !== undefined ? ab.hp : (ab.def_ !== undefined ? ab.def_ : rawA);
        const aVal = convertScaleDelta(rawA, srcScale, tSc);
        const hVal = convertScaleDelta(rawH, srcScale, tSc);
        eCr.tempAtkBonus -= aVal;
        eCr.turnDamage = (eCr.turnDamage || 0) + hVal;
        emit(duel, { type: "CREATURE_DAMAGE", side: opp, laneIdx: idx, amount: hVal });
        emitMechanicFx(duel, side, sourceLane, srcCard, "CURSE_DEBUFF", { targetSide: opp, targetLane: idx, targetType: "CREATURE", label: rLbl, color: "#c084fc" });
        if (getEffectiveDef(duel, opp, eCr) <= 0) destroyCreature(duel, opp, idx);
        return true;
      }
      case "DEBUFF_ALL_ENEMIES": {
        let hit = false;
        const rawA = ab.atk !== undefined ? ab.atk : 2500;
        const rawH = ab.hp !== undefined ? ab.hp : (ab.def_ !== undefined ? ab.def_ : rawA);
        for (let i = 0; i < MAX_BOARD; i++) {
          const eCr = duel.sides[opp].board[i];
          if (eCr && !isCreatureWardProtected(duel, opp, eCr)) {
            const tSc = getCardScale(eCr.card);
            const aVal = convertScaleDelta(rawA, srcScale, tSc);
            const hVal = convertScaleDelta(rawH, srcScale, tSc);
            eCr.tempAtkBonus -= aVal;
            eCr.turnDamage = (eCr.turnDamage || 0) + hVal;
            emit(duel, { type: "CREATURE_DAMAGE", side: opp, laneIdx: i, amount: hVal });
            emitMechanicFx(duel, side, sourceLane, srcCard, "CURSE_DEBUFF", { targetSide: opp, targetLane: i, targetType: "CREATURE", label: rLbl, color: "#c084fc" });
            if (getEffectiveDef(duel, opp, eCr) <= 0) destroyCreature(duel, opp, i);
            hit = true;
          }
        }
        return hit;
      }
      case "DESTROY_SUMMONED": {
        const tLane = ctx.targetLane !== undefined ? ctx.targetLane : -1;
        if (tLane >= 0 && duel.sides[opp].board[tLane]) {
          const eCr = duel.sides[opp].board[tLane];
          if (!isCreatureWardProtected(duel, opp, eCr)) {
            emitMechanicFx(duel, side, sourceLane, srcCard, "SLASH_CROSS", { targetSide: opp, targetLane: tLane, targetType: "CREATURE", label: rLbl, color: "#f43f5e" });
            addLog(duel, `Trap destroyed summoned ${cardTitle(eCr.card)}!`);
            destroyCreature(duel, opp, tLane);
            return true;
          }
        }
        const idx = pickTargetOrBest(duel, opp, { ...ctx, side }, {
          maxAtk: ab.maxAtk || 999999,
          sourceScale: srcScale,
          maxCost: ab.maxCost || 99,
        });
        if (idx >= 0) {
          emit(duel, { type: "EFFECT_CALLOUT", side, text: "💀 DESTROY!", color: "#f43f5e" });
          emitMechanicFx(duel, side, sourceLane, srcCard, "SLASH_CROSS", { targetSide: opp, targetLane: idx, targetType: "CREATURE", label: rLbl, color: "#f43f5e" });
          destroyCreature(duel, opp, idx);
          return true;
        }
        return false;
      }
      case "DESTROY_TARGET": {
        const tLane = (ctx.attackerLane !== undefined && ctx.attackerSide === opp) ? ctx.attackerLane : -1;
        if (tLane >= 0 && duel.sides[opp].board[tLane] && !isCreatureWardProtected(duel, opp, duel.sides[opp].board[tLane])) {
          const eCr = duel.sides[opp].board[tLane];
          emit(duel, { type: "EFFECT_CALLOUT", side, text: "💀 DESTROY!", color: "#f43f5e" });
          emitMechanicFx(duel, side, sourceLane, srcCard, "SLASH_CROSS", { targetSide: opp, targetLane: tLane, targetType: "CREATURE", label: rLbl, color: "#f43f5e" });
          addLog(duel, `${cardTitle(eCr.card)} was destroyed!`);
          destroyCreature(duel, opp, tLane);
          return true;
        }
        const idx = pickTargetOrBest(duel, opp, { ...ctx, side }, {
          maxAtk: ab.maxAtk || 999999,
          sourceScale: srcScale,
          maxCost: ab.maxCost || 99,
          exhaustedOnly: !!ab.exhaustedOnly,
        });
        if (idx >= 0) {
          const eCr = duel.sides[opp].board[idx];
          emit(duel, { type: "EFFECT_CALLOUT", side, text: "💀 DESTROY!", color: "#f43f5e" });
          emitMechanicFx(duel, side, sourceLane, srcCard, "SLASH_CROSS", { targetSide: opp, targetLane: idx, targetType: "CREATURE", label: rLbl, color: "#f43f5e" });
          addLog(duel, `Destroyed ${cardTitle(eCr.card)}!`);
          destroyCreature(duel, opp, idx);
          return true;
        }
        return false;
      }
      case "DESTROY_ALL_ENEMIES": {
        const rawMax = ab.maxAtk;
        const maxArena = (!rawMax || rawMax === 99 || rawMax >= 99999) ? Infinity : rawMax * srcScale;
        let hit = false;
        emit(duel, { type: "BOARD_WIPE", side: opp });
        emit(duel, { type: "EFFECT_CALLOUT", side, text: "💥 BOARD WIPE!", color: "#f43f5e" });
        emitMechanicFx(duel, side, sourceLane, srcCard, "METEOR_WIPE", { targetSide: opp, targetType: "ALL_ENEMIES", label: rLbl, color: "#f43f5e" });
        for (let i = 0; i < MAX_BOARD; i++) {
          const eCr = duel.sides[opp].board[i];
          if (eCr && getArenaAtk(duel, opp, eCr) <= maxArena && (!isCreatureWardProtected(duel, opp, eCr) || maxArena === Infinity)) {
            destroyCreature(duel, opp, i);
            hit = true;
          }
        }
        return hit;
      }
      case "DESTROY_BACKROW": {
        let count = ab.count || 1;
        let hit = false;
        for (let i = 0; i < MAX_BACKROW && count > 0; i++) {
          if (duel.sides[opp].backrow[i]) {
            const br = duel.sides[opp].backrow[i];
            duel.sides[opp].graveyard.push(br.card);
            duel.sides[opp].backrow[i] = null;
            emit(duel, { type: "BOUNCE_BACKROW", side: opp, slotIdx: i, card: br.card });
            emitMechanicFx(duel, side, sourceLane, srcCard, "VOID_BANISH", { targetSide: opp, targetLane: i, targetType: "BACKROW", label: rLbl, color: "#f97316" });
            count--;
            hit = true;
          }
        }
        return hit;
      }
      case "BANISH_TARGET": {
        const tLane = (ctx.attackerLane !== undefined && ctx.attackerSide === opp && duel.sides[opp].board[ctx.attackerLane] && !isCreatureWardProtected(duel, opp, duel.sides[opp].board[ctx.attackerLane]))
          ? ctx.attackerLane
          : -1;
        const idx = tLane >= 0 ? tLane : pickTargetOrBest(duel, opp, { ...ctx, side });
        if (idx < 0) return false;
        const eCr = duel.sides[opp].board[idx];
        duel.sides[opp].board[idx] = null;
        if (!eCr.isSicksToken && !eCr.isEnemyToken && !eCr.isGenericToken) {
          duel.sides[opp].banished.push(eCr.card);
        }
        emitMechanicFx(duel, side, sourceLane, srcCard, "VOID_BANISH", { targetSide: opp, targetLane: idx, targetType: "CREATURE", label: rLbl, color: "#a855f7", card2: eCr.card });
        emit(duel, { type: "CREATURE_DEATH", side: opp, laneIdx: idx, card: eCr.card, banished: true });
        emit(duel, { type: "EFFECT_CALLOUT", side, text: "🕳️ BANISHED!", color: "#a855f7" });
        addLog(duel, `Banished ${cardTitle(eCr.card)}!`);
        return true;
      }
      case "BOUNCE_TARGET": {
        const tLane = (ctx.attackerLane !== undefined && ctx.attackerSide === opp) ? ctx.attackerLane : -1;
        if (tLane >= 0 && duel.sides[opp].board[tLane]) {
          emitMechanicFx(duel, side, sourceLane, srcCard, "CYCLONE_BOUNCE", { targetSide: opp, targetLane: tLane, targetType: "CREATURE", label: rLbl, color: "#38bdf8" });
          return bounceEnemyCreatures(duel, opp, 1, ab.maxCost || 99, tLane) > 0;
        }
        const idx = pickTargetOrBest(duel, opp, { ...ctx, side }, { maxCost: ab.maxCost || 99 });
        if (idx >= 0) {
          emitMechanicFx(duel, side, sourceLane, srcCard, "CYCLONE_BOUNCE", { targetSide: opp, targetLane: idx, targetType: "CREATURE", label: rLbl, color: "#38bdf8" });
          return bounceEnemyCreatures(duel, opp, 1, ab.maxCost || 99, idx) > 0;
        }
        return false;
      }
      case "BOUNCE_ALL_ENEMIES": {
        emitMechanicFx(duel, side, sourceLane, srcCard, "CYCLONE_BOUNCE", { targetSide: opp, targetType: "ALL_ENEMIES", label: rLbl, color: "#38bdf8" });
        const cnt = bounceEnemyCreatures(duel, opp, 99, 99);
        if (cnt > 0) emit(duel, { type: "EFFECT_CALLOUT", side, text: "🌀 BOUNCE ALL FOES!", color: "#38bdf8" });
        return cnt > 0;
      }
      case "FREEZE_EXHAUST": {
        let cnt = ab.value || 1;
        let hit = false;
        const tTarget = (ctx.target && ctx.target.type === "CREATURE" && ctx.target.side === opp)
          ? ctx.target.laneIdx
          : ((ctx.attackerLane !== undefined && ctx.attackerSide === opp) ? ctx.attackerLane : -1);
        if (tTarget >= 0 && duel.sides[opp].board[tTarget]) {
          const eCr = duel.sides[opp].board[tTarget];
          if (!isCreatureWardProtected(duel, opp, eCr)) {
            eCr.exhausted = true;
            eCr.rested = true;
            if (ab.freeze) eCr.frozen = true;
            emit(duel, { type: "FREEZE", side: opp, laneIdx: tTarget });
            emitMechanicFx(duel, side, sourceLane, srcCard, "ICE_FREEZE", { targetSide: opp, targetLane: tTarget, targetType: "CREATURE", label: rLbl, color: "#38bdf8" });
            cnt--;
            hit = true;
          }
        }
        for (let i = 0; i < MAX_BOARD && cnt > 0; i++) {
          const eCr = duel.sides[opp].board[i];
          if (eCr && (!eCr.exhausted || (ab.freeze && !eCr.frozen)) && !isCreatureWardProtected(duel, opp, eCr)) {
            eCr.exhausted = true;
            eCr.rested = true;
            if (ab.freeze) eCr.frozen = true;
            emit(duel, { type: "FREEZE", side: opp, laneIdx: i });
            emitMechanicFx(duel, side, sourceLane, srcCard, "ICE_FREEZE", { targetSide: opp, targetLane: i, targetType: "CREATURE", label: rLbl, color: "#38bdf8" });
            cnt--;
            hit = true;
          }
        }
        return hit;
      }
      case "BURN_HERO": {
        const cardCost = srcCard ? (srcCard.cost || 2) : 2;
        const isSpellOrTrap = !sourceCr && srcCard && (srcCard.type === "TRAP" || srcCard.type === "SPELL" || srcCard.type === "ARTIFACT");
        const minImpact = isSpellOrTrap ? Math.min(9, Math.max(4, cardCost + 2)) : Math.max(2, ab.value || 2);
        const dmg = Math.max(ab.value || 2, minImpact);

        emitMechanicFx(duel, side, sourceLane, srcCard, "FIRE_BURN", { targetSide: opp, targetType: "HERO", label: rLbl || `🔥 BLAST -${dmg} LIFE`, color: "#ff4d6d", value: dmg });
        addLog(duel, `🔥 ${cardTitle(srcCard)} blasted ${opp.toUpperCase()} Hero for ${dmg} Life!`);
        damageHero(duel, opp, dmg);

        // If this Spell/Trap is firing without another board-impact action, unleash an arena shockwave on opposing creatures too!
        if (isSpellOrTrap) {
          const hasBoardHit = (srcCard.abilities || []).some(a =>
            ["DESTROY_TARGET", "DESTROY_SUMMONED", "DESTROY_ALL_ENEMIES", "BANISH_TARGET", "BOUNCE_TARGET", "BOUNCE_ALL_ENEMIES", "DEBUFF_TARGET", "DEBUFF_ALL_ENEMIES", "FREEZE_EXHAUST", "SPLASH_DAMAGE"].includes(a.action)
          );
          if (!hasBoardHit) {
            const shockBase = 2500 + Math.min(5, cardCost) * 600;
            for (let i = 0; i < MAX_BOARD; i++) {
              const eCr = duel.sides[opp].board[i];
              if (eCr && !isCreatureWardProtected(duel, opp, eCr)) {
                const sDmg = convertScaleDelta(shockBase, 1, getCardScale(eCr.card));
                eCr.tempAtkBonus -= Math.round(sDmg * 0.6);
                eCr.turnDamage = (eCr.turnDamage || 0) + sDmg;
                emit(duel, { type: "CREATURE_DAMAGE", side: opp, laneIdx: i, amount: sDmg });
                emitMechanicFx(duel, side, sourceLane, srcCard, "METEOR_WIPE", { targetSide: opp, targetLane: i, targetType: "CREATURE", label: `SHOCKWAVE -${sDmg}`, color: "#f97316" });
                if (getEffectiveDef(duel, opp, eCr) <= 0) destroyCreature(duel, opp, i);
              }
            }
          }
        }
        return true;
      }
      case "HEAL_HERO": {
        emitMechanicFx(duel, side, sourceLane, srcCard, "HEAL_LOTUS", { targetSide: side, targetType: "HERO", label: rLbl, color: "#4ade80", value: ab.value || 3 });
        healHero(duel, side, ab.value || 3);
        return true;
      }
      case "GAIN_MANA": {
        const g = ab.value || 1;
        s.mana = Math.min(MAX_MANA_CAP, s.mana + g);
        emit(duel, { type: "MANA_GAIN", side, amount: g });
        emitMechanicFx(duel, side, sourceLane, srcCard, "CORE_SURGE", { targetSide: side, targetType: "RESERVE", label: rLbl, color: "#38bdf8", value: g });
        return true;
      }
      case "OPP_DISCARD": {
        const cnt = Math.min(duel.sides[opp].hand.length, ab.value || 1);
        for (let k = 0; k < cnt; k++) {
          const rIdx = Math.floor(Math.random() * duel.sides[opp].hand.length);
          discardCardFromHand(duel, opp, rIdx);
        }
        if (cnt > 0) emitMechanicFx(duel, side, sourceLane, srcCard, "MILL_SHATTER", { targetSide: opp, targetType: "HAND", label: rLbl, color: "#f43f5e", value: cnt });
        return cnt > 0;
      }
      case "SUMMON_TOKEN": {
        const src = ctx.card || (sourceCr && sourceCr.card) || { faction: "YUGIOH", name_en: "Emperor", name_tr: "İmparator" };
        const tAtk = ab.atk !== undefined ? ab.atk : convertScaleDelta(3000, 1, srcScale);
        const tHp = ab.hp !== undefined ? ab.hp : convertScaleDelta(3000, 1, srcScale);
        let summoned = 0;
        const cnt = ab.count || 1;
        for (let k = 0; k < cnt; k++) {
          const lane = firstEmptyLane(s.board);
          if (lane < 0) break;
          const tok = makeEmperorToken(src, tAtk, tHp);
          s.board[lane] = tok;
          emit(duel, { type: "SUMMON", side, laneIdx: lane, card: tok.card, creature: tok, byEffect: true });
          emitMechanicFx(duel, side, sourceLane, srcCard, "PORTAL_CALL", { targetSide: side, targetLane: lane, targetType: "CREATURE", label: rLbl, color: "#fbbf24" });
          summoned++;
        }
        return summoned > 0;
      }
      case "SILENCE_TARGET": {
        const idx = pickTargetOrBest(duel, opp, { ...ctx, side });
        if (idx < 0) return false;
        const eCr = duel.sides[opp].board[idx];
        eCr.silenced = true;
        eCr.keywords.clear();
        emit(duel, { type: "FREEZE", side: opp, laneIdx: idx });
        emit(duel, { type: "EFFECT_CALLOUT", side, text: "🔇 SILENCED!", color: "#94a3b8" });
        emitMechanicFx(duel, side, sourceLane, srcCard, "CURSE_DEBUFF", { targetSide: opp, targetLane: idx, targetType: "CREATURE", label: rLbl, color: "#94a3b8" });
        addLog(duel, `Silenced ${cardTitle(eCr.card)}!`);
        return true;
      }
      case "SILENCE_ALL_LOW_ENEMIES": {
        let hit = false;
        for (let i = 0; i < MAX_BOARD; i++) {
          const eCr = duel.sides[opp].board[i];
          if (eCr && eCr.card.cost <= 4 && !isCreatureWardProtected(duel, opp, eCr)) {
            eCr.silenced = true;
            eCr.keywords.clear();
            emit(duel, { type: "FREEZE", side: opp, laneIdx: i });
            emitMechanicFx(duel, side, sourceLane, srcCard, "CURSE_DEBUFF", { targetSide: opp, targetLane: i, targetType: "CREATURE", label: rLbl, color: "#94a3b8" });
            hit = true;
          }
        }
        return hit;
      }
      case "COIN_FLIP": {
        if (!sourceCr || s.board[sourceLane] !== sourceCr) return false;
        const heads = Math.random() < 0.5;
        emitMechanicFx(duel, side, sourceLane, srcCard, "GOLD_COIN", { targetSide: side, targetLane: sourceLane, targetType: "CREATURE", label: heads ? "🪙 COIN: HEADS (+ATK & DRAW)" : "🪙 COIN: TAILS (+ARMOR)", color: "#fbbf24", heads });
        if (heads) {
          const hAtk = convertScaleDelta(ab.headsAtk || 2500, srcScale, getCardScale(sourceCr.card));
          sourceCr.tempAtkBonus += hAtk;
          emit(duel, { type: "BUFF", side, laneIdx: sourceLane, atk: hAtk, hp: 0 });
          addLog(duel, `COIN FLIP HEADS! ${cardTitle(sourceCr.card)} gains +${hAtk} ATK!`);
          drawOne(duel, side);
        } else {
          s.armor += 1;
          emit(duel, { type: "ARMOR_GAIN", side, amount: 1 });
          addLog(duel, `COIN FLIP TAILS! Gained +1 Armor.`);
        }
        return true;
      }
      case "STEAL_CREATURE": {
        if (firstEmptyLane(s.board) < 0) return false;
        let idx = (ctx.target && ctx.target.type === "CREATURE" && ctx.target.side === opp)
          ? ctx.target.laneIdx
          : pickBestEnemyTarget(duel, opp, { maxCost: 6 });
        if (idx < 0) idx = pickBestEnemyTarget(duel, opp, { maxCost: 99 });
        if (idx < 0 || !duel.sides[opp].board[idx] || isCreatureWardProtected(duel, opp, duel.sides[opp].board[idx])) return false;
        const stolen = duel.sides[opp].board[idx];
        duel.sides[opp].board[idx] = null;
        const newLane = firstEmptyLane(s.board);
        s.board[newLane] = stolen;
        stolen.exhausted = false;
        stolen.rested = false;
        stolen.attackedCount = 0;
        emitMechanicFx(duel, side, sourceLane, srcCard, "MIND_STEAL", { targetSide: opp, targetLane: idx, fromLane: idx, toLane: newLane, targetType: "CREATURE", label: rLbl, color: "#f59e0b", card2: stolen.card });
        emit(duel, { type: "SUMMON", side, laneIdx: newLane, card: stolen.card, creature: stolen, byEffect: true });
        emit(duel, { type: "EFFECT_CALLOUT", side, text: "⛓️ CONTROL STOLEN!", color: "#f59e0b" });
        addLog(duel, `Took control of ${cardTitle(stolen.card)}!`);
        return true;
      }
      case "REFRESH_SELF": {
        if (sourceCr && s.board[sourceLane] === sourceCr && !sourceCr.refreshUsedThisTurn) {
          sourceCr.refreshUsedThisTurn = true;
          sourceCr.exhausted = false;
          sourceCr.rested = false;
          sourceCr.extraAttacksThisTurn += 1;
          emit(duel, { type: "REFRESH", side, laneIdx: sourceLane });
          emitMechanicFx(duel, side, sourceLane, srcCard, "LIGHTNING_REFRESH", { targetSide: side, targetLane: sourceLane, targetType: "CREATURE", label: rLbl, color: "#38bdf8" });
          addLog(duel, `${cardTitle(sourceCr.card)} Refreshes for an extra attack!`);
          return true;
        }
        return false;
      }
      case "REFRESH_ALLY": {
        let allyIdx = (ctx.target && ctx.target.type === "CREATURE" && ctx.target.side === side && s.board[ctx.target.laneIdx] && s.board[ctx.target.laneIdx].exhausted)
          ? ctx.target.laneIdx
          : s.board.findIndex((x, i) => x && i !== sourceLane && x.exhausted && !x.isSicksToken);
        if (allyIdx >= 0) {
          s.board[allyIdx].exhausted = false;
          s.board[allyIdx].rested = false;
          emit(duel, { type: "REFRESH", side, laneIdx: allyIdx });
          emitMechanicFx(duel, side, sourceLane, srcCard, "LIGHTNING_REFRESH", { targetSide: side, targetLane: allyIdx, targetType: "CREATURE", label: rLbl, color: "#38bdf8" });
          addLog(duel, `Refreshed ${cardTitle(s.board[allyIdx].card)}!`);
          return true;
        }
        return false;
      }
      case "CHAOS_EMPEROR_NUKE": {
        let count = 0;
        emit(duel, { type: "CHAOS_NUKE", side });
        emitMechanicFx(duel, side, sourceLane, srcCard, "METEOR_WIPE", { targetSide: opp, targetType: "ALL_ENEMIES", label: rLbl, color: "#f43f5e" });
        for (const sd of ["player", "ai"]) {
          const st = duel.sides[sd];
          for (let i = 0; i < MAX_BOARD; i++) {
            if (st.board[i] && !(sd === side && i === sourceLane)) {
              destroyCreature(duel, sd, i, true);
              count++;
            }
          }
          while (st.hand.length > 0) {
            const disc = st.hand.pop().card;
            st.graveyard.push(disc);
            count++;
          }
        }
        const nukeDmg = Math.min(8, Math.max(2, Math.round(count / 2)));
        addLog(duel, `CHAOS EMPEROR END! Swept ${count} cards & blasted ${opp.toUpperCase()} for ${nukeDmg} damage!`);
        damageHero(duel, opp, nukeDmg);
        return true;
      }
      case "GAIN_SOUL": {
        if (sourceCr && sourceCr.soulCount < (ab.value || 2)) {
          sourceCr.soulCount = ab.value || 2;
        }
        emitMechanicFx(duel, side, sourceLane, srcCard, "AURA_BUFF", { targetSide: side, targetLane: sourceLane, targetType: "CREATURE", label: rLbl, color: "#a855f7" });
        return true;
      }
      case "NEGATE_ATTACK_AND_HEAL": {
        const healVal = Math.max(3, ab.heal || ab.value || 3);
        const armVal = 2;
        s.armor += armVal;
        emit(duel, { type: "ARMOR_GAIN", side, amount: armVal });
        emitMechanicFx(duel, side, sourceLane, srcCard, "HEAL_LOTUS", { targetSide: side, targetType: "HERO", label: rLbl || `🛡 NEGATE +${healVal} HP +${armVal} ARM`, color: "#4ade80", value: healVal });
        healHero(duel, side, healVal);

        // Truly stop/freeze the attacker (or strongest opposing unit if snap-cast) + weaken it!
        let lockLane = (ctx.attackerLane !== undefined && ctx.attackerSide === opp) ? ctx.attackerLane : -1;
        if (lockLane < 0) lockLane = pickTargetOrBest(duel, opp, { ...ctx, side });
        if (lockLane >= 0 && duel.sides[opp].board[lockLane]) {
          const eCr = duel.sides[opp].board[lockLane];
          if (!isCreatureWardProtected(duel, opp, eCr) || ctx.attackerLane === lockLane) {
            eCr.exhausted = true;
            eCr.rested = true;
            eCr.frozen = true;
            const drop = convertScaleDelta(2000, 1, getCardScale(eCr.card));
            eCr.tempAtkBonus -= drop;
            emit(duel, { type: "FREEZE", side: opp, laneIdx: lockLane });
            emitMechanicFx(duel, side, sourceLane, srcCard, "ICE_FREEZE", { targetSide: opp, targetLane: lockLane, targetType: "CREATURE", label: "⛔ ATTACK NEGATED & FROZEN!", color: "#38bdf8" });
            addLog(duel, `⛔ ${cardTitle(srcCard)} NEGATED/FROZE ${cardTitle(eCr.card)} (-${drop} ATK) & +${healVal} Life/+${armVal} Armor!`);
          }
        }
        return true;
      }
      case "GAIN_ARMOR": {
        const arm = ab.value || 2;
        s.armor += arm;
        emit(duel, { type: "ARMOR_GAIN", side, amount: arm });
        emitMechanicFx(duel, side, sourceLane, srcCard, "CORE_SURGE", { targetSide: side, targetType: "HERO", label: rLbl, color: "#38bdf8", value: arm });
        addLog(duel, `${cardTitle(srcCard)} granted +${arm} Armor!`);
        return true;
      }
      case "SKIP_ENEMY_TURN": {
        duel.turnSkipRequested = true;
        emit(duel, { type: "EFFECT_CALLOUT", side, text: "⏳ TIME SKIP!", color: "#fbbf24" });
        emitMechanicFx(duel, side, sourceLane, srcCard, "CHRONO_LOCK", { targetSide: opp, targetType: "HERO", label: rLbl, color: "#fbbf24" });
        addLog(duel, `${cardTitle(srcCard)} triggered Time Stop! Enemy turn will be skipped!`);
        return true;
      }
      case "COUNTER_SPELL_CANCEL": {
        s.counterShields = (s.counterShields || 0) + 1;
        s.armor += 2;
        emit(duel, { type: "ARMOR_GAIN", side, amount: 2 });
        const eIdx = pickTargetOrBest(duel, opp, { ...ctx, side });
        if (eIdx >= 0 && duel.sides[opp].board[eIdx]) {
          const eCr = duel.sides[opp].board[eIdx];
          const d = convertScaleDelta(2000, 1, getCardScale(eCr.card));
          eCr.tempAtkBonus -= d;
          emit(duel, { type: "CREATURE_DAMAGE", side: opp, laneIdx: eIdx, amount: d });
        }
        emitMechanicFx(duel, side, sourceLane, srcCard, "CHRONO_LOCK", { targetSide: opp, targetType: "HERO", label: rLbl, color: "#38bdf8" });
        addLog(duel, `COUNTER SHIELD ACTIVE! +2 Armor & next enemy Spell will be negated!`);
        return true;
      }
      case "AURA_FACTION_BUFF": {
        if (!sourceCr && srcCard) {
          const rawA = ab.atk || 0;
          const rawH = ab.hp !== undefined ? ab.hp : (ab.def_ || 0);
          // Only push to castAuras if this Artifact is NOT already sitting permanently on the board/domains (prevents double counting!)
          const isPersisted = getActiveArtifactEntries(duel, side).some(ent => ent.card === srcCard);
          if (!isPersisted) {
            s.castAuras = s.castAuras || [];
            s.castAuras.push({ faction: ab.faction || null, civ: ab.civ || null, atk: rawA, hp: rawH, def_: rawH, card: srcCard });
          }
          let hit = false;
          for (let i = 0; i < MAX_BOARD; i++) {
            const ally = s.board[i];
            if (ally && !ally.isSicksToken && cardMatchesAuraFilter(ab, ally.card)) {
              const scTo = getCardScale(ally.card);
              const aVal = convertScaleDelta(rawA, srcScale, scTo);
              const hVal = convertScaleDelta(rawH, srcScale, scTo);
              emit(duel, { type: "BUFF", side, laneIdx: i, atk: aVal, hp: hVal });
              emitMechanicFx(duel, side, sourceLane, srcCard, "AURA_BUFF", { targetSide: side, targetLane: i, targetType: "CREATURE", label: rLbl, color: "#2dd4bf" });
              hit = true;
            }
          }
          if (!hit) {
            emitMechanicFx(duel, side, sourceLane, srcCard, "AURA_BUFF", { targetSide: side, targetType: "HERO", label: rLbl, color: "#2dd4bf" });
          }
          addLog(duel, `⚡ NEXUS DOMAIN: ${cardTitle(srcCard)} (+${rawA}/+${rawH}) active!`);
        }
        return true;
      }
      case "AURA_GRANT_WARD": {
        if (!sourceCr && srcCard) {
          s.castWardTurns = Math.max(s.castWardTurns || 0, 2);
          for (let i = 0; i < MAX_BOARD; i++) {
            const ally = s.board[i];
            if (ally && !ally.isSicksToken) {
              ally.keywords.add("WARD");
              emitMechanicFx(duel, side, sourceLane, srcCard, "AURA_BUFF", { targetSide: side, targetLane: i, targetType: "CREATURE", label: rLbl, color: "#38bdf8" });
            }
          }
          addLog(duel, `🛡️ ${cardTitle(srcCard)} granted WARD protection to your team!`);
        }
        return true;
      }
      case "AURA_DISCOUNT_HIGH_COST": {
        if (!sourceCr && srcCard) {
          const isPersisted = getActiveArtifactEntries(duel, side).some(ent => ent.card === srcCard);
          if (!isPersisted) {
            s.castAuras = s.castAuras || [];
            s.castAuras.push({ faction: ab.faction || null, civ: ab.civ || null, atk: 0, hp: 0, card: srcCard });
          }
          emitMechanicFx(duel, side, sourceLane, srcCard, "CORE_SURGE", { targetSide: side, targetType: "RESERVE", label: rLbl, color: "#38bdf8" });
        }
        return true;
      }
      case "COST_REDUCE_FACTION":
      case "COST_REDUCE_TRASH":
      case "COST_REDUCE_LOW_HP":
        return true;
    }
    return false;
  }

  function runGenericAbilities(duel, side, sourceCr, sourceLane, triggerNames, ctx = {}) {
    const card = ctx.card || (sourceCr && sourceCr.card);
    if (!card || (sourceCr && sourceCr.silenced)) return false;
    const triggers = Array.isArray(triggerNames) ? triggerNames : [triggerNames];
    let any = false;
    for (const ab of (card.abilities || [])) {
      if (triggers.includes(ab.trigger)) {
        if (executeAbilityAction(duel, side, sourceCr, sourceLane, ab, ctx)) any = true;
      }
    }
    return any;
  }

  function checkOppBackrowOnSummon(duel, summonerSide, laneIdx, summonedCard) {
    const opp = oppSide(summonerSide);
    const br = duel.sides[opp].backrow;
    for (let i = 0; i < MAX_BACKROW; i++) {
      const slot = br[i];
      if (!slot || !slot.faceDown) continue;
      if (slot.card.slug === "bs_kamen_rider_lucifer_2") {
        const lane = firstEmptyLane(duel.sides[opp].board);
        if (lane >= 0) {
          br[i] = null;
          if (opp === "player" && window.APP_STATE) window.APP_STATE.stats.trapsTriggered += 1;
          emit(duel, { type: "BURST_CUTIN", side: opp, slotIdx: i, card: slot.card });
          addLog(duel, `BURST ACTIVATED! ${cardTitle(slot.card)} summons FREE!`);
          summonCreatureDirect(duel, opp, slot.card, lane, { byEffect: true, haste: false });
          break;
        }
      }
      const isBurstSummon = (slot.card.abilities || []).some(a => a.trigger === "BURST" || a.action === "BURST_SUMMON_ON_OPP_SUMMON");
      if (slot.card.type === "CREATURE" && isBurstSummon) {
        const lane = firstEmptyLane(duel.sides[opp].board);
        if (lane >= 0) {
          br[i] = null;
          if (opp === "player" && window.APP_STATE) window.APP_STATE.stats.trapsTriggered += 1;
          emit(duel, { type: "BURST_CUTIN", side: opp, slotIdx: i, card: slot.card });
          addLog(duel, `BURST ACTIVATED! ${cardTitle(slot.card)} joins battle FREE!`);
          summonCreatureDirect(duel, opp, slot.card, lane, { byEffect: true, haste: false });
          break;
        }
      }
      if (slot.card.type === "TRAP" || slot.kind === "BURST") {
        const cond = evaluateCardConditions(duel, opp, slot.card, { mode: "TRIGGER_SUMMON" });
        if (!cond.ok) continue;
        const hasSummonTrap = (slot.card.abilities || []).some(a =>
          a.trigger === "TRAP_ON_OPP_SUMMON" ||
          ((a.trigger === "ON_PLAY" || a.trigger === "BURST") && ["DESTROY_SUMMONED", "DESTROY_TARGET", "BANISH_TARGET", "BOUNCE_TARGET", "FREEZE_EXHAUST", "DEBUFF_TARGET", "DEBUFF_ALL_ENEMIES", "SILENCE_TARGET"].includes(a.action))
        );
        if (hasSummonTrap) {
          br[i] = null;
          duel.sides[opp].graveyard.push(slot.card);
          if (opp === "player" && window.APP_STATE) window.APP_STATE.stats.trapsTriggered += 1;
          emit(duel, { type: "TRAP_TRIGGERED", side: opp, slotIdx: i, card: slot.card });
          addLog(duel, `💥 SUMMON BURST/TRAP! ${cardTitle(slot.card)} triggered on ${cardTitle(summonedCard)}!`);
          const fired = runGenericAbilities(duel, opp, null, -1, ["TRAP_ON_OPP_SUMMON", "ON_PLAY", "BURST", "SHIELD_TRIGGER"], {
            card: slot.card,
            targetLane: laneIdx,
            target: { type: "CREATURE", side: summonerSide, laneIdx },
          });
          if (!fired) {
            const eCr = duel.sides[summonerSide].board[laneIdx];
            if (eCr && !isCreatureWardProtected(duel, summonerSide, eCr)) {
              eCr.exhausted = true;
              eCr.rested = true;
              eCr.frozen = true;
              emit(duel, { type: "FREEZE", side: summonerSide, laneIdx });
            }
          }
          break;
        }
      }
    }
  }

  function checkOppTrapOnSpell(duel, casterSide, spellCard) {
    const opp = oppSide(casterSide);
    if ((duel.sides[opp].counterShields || 0) > 0) {
      duel.sides[opp].counterShields -= 1;
      emit(duel, { type: "COUNTER_SPELL", side: opp, slotIdx: -1, card: spellCard });
      addLog(duel, `COUNTER SHIELD! ${cardTitle(spellCard)} was NEGATED!`);
      return true;
    }
    const br = duel.sides[opp].backrow;
    for (let i = 0; i < MAX_BACKROW; i++) {
      const slot = br[i];
      if (!slot || !slot.faceDown) continue;
      const laws = parseCardLaws(slot.card);
      const isCounter = laws.isCounterSpell || (slot.card.abilities || []).some(a => a.trigger === "TRAP_ON_OPP_SPELL" || a.action === "COUNTER_SPELL_CANCEL");
      if (isCounter) {
        const cond = evaluateCardConditions(duel, opp, slot.card, { mode: "CAST_COUNTER_SPELL" });
        if (!cond.ok) continue;
        br[i] = null;
        duel.sides[opp].graveyard.push(slot.card);
        if (opp === "player" && window.APP_STATE) window.APP_STATE.stats.trapsTriggered += 1;
        emit(duel, { type: "COUNTER_SPELL", side: opp, slotIdx: i, card: slot.card });
        addLog(duel, `⛔ COUNTER TRAP! ${cardTitle(slot.card)} NEGATED ${cardTitle(spellCard)}!`);
        runGenericAbilities(duel, opp, null, -1, ["TRAP_ON_OPP_SPELL", "ON_PLAY", "BURST"], { card: slot.card });
        return true;
      }
    }
    return false;
  }

  function checkOppTrapOnAttack(duel, attackerSide, attackerLane) {
    const opp = oppSide(attackerSide);
    const br = duel.sides[opp].backrow;
    const atkCr = duel.sides[attackerSide].board[attackerLane];
    for (let i = 0; i < MAX_BACKROW; i++) {
      const slot = br[i];
      if (!slot || !slot.faceDown) continue;
      const laws = parseCardLaws(slot.card);
      const isAttackTriggerCard = slot.card.type === "TRAP" || laws.oppTurnAttackOnly || laws.burstWhen === "OPP_ATTACK" || (slot.kind === "SET_SPELL" && (laws.hasFlash || laws.isCounter));
      if (!isAttackTriggerCard) continue;

      const cond = evaluateCardConditions(duel, opp, slot.card, { mode: "TRIGGER_ATTACK" });
      if (!cond.ok) {
        addLog(duel, `⏳ [${cardTitle(slot.card)}] condition unmet (${cond.reason_en}) — stays Set!`);
        continue;
      }

      const abs = slot.card.abilities || [];
      const hasAttackTrig = abs.some(a => a.trigger === "TRAP_ON_OPP_ATTACK" || a.trigger === "BURST" || a.trigger === "ON_ATTACK") || abs.length > 0 || laws.oppTurnAttackOnly || laws.hasFlash;
      if (!hasAttackTrig) continue;

      br[i] = null;
      duel.sides[opp].graveyard.push(slot.card);
      if (opp === "player" && window.APP_STATE) window.APP_STATE.stats.trapsTriggered += 1;
      emit(duel, { type: "TRAP_TRIGGERED", side: opp, slotIdx: i, card: slot.card });
      addLog(duel, `💥 COUNTER/TRAP ACTIVATED! ${cardTitle(slot.card)} met its condition against ${atkCr ? cardTitle(atkCr.card) : "the attack"}!`);

      if (laws.payLife > 0 && duel.sides[opp].hp > laws.payLife) {
        duel.sides[opp].hp -= laws.payLife;
        emit(duel, { type: "HERO_DAMAGE", side: opp, amount: laws.payLife });
      }

      const desc = `${slot.card.effect_en || ""} ${slot.card.effect_tr || ""}`.toLowerCase();
      const shouldNegate = abs.some(a => ["NEGATE_ATTACK_AND_HEAL", "FREEZE_EXHAUST", "COUNTER_SPELL_CANCEL"].includes(a.action))
        || /\b(nullify|negate|stop the attack|iptal|saldırıyı durdur)\b/.test(desc);
      const isPureNullifyShield = shouldNegate && !/\b(destroy|banish|retire|yok et)\b/.test(desc);

      const allTrapTriggers = ["TRAP_ON_OPP_ATTACK", "TRAP_ON_OPP_SUMMON", "TRAP_ON_OPP_SPELL", "ON_PLAY", "ON_ATTACK", "BURST", "SHIELD_TRIGGER"];
      let fired = false;
      if (isPureNullifyShield && abs.some(a => a.action === "DESTROY_SUMMONED")) {
        // Pure attack-nullifying shield (e.g. -Castra-, Green Dragon Shield) whose legacy tag said DESTROY_SUMMONED:
        // Execute real card rule: Nullify/Freeze attacker & apply its Heal/Buff/Draw effects without falsely destroying attacker!
        for (const ab of abs) {
          if (ab.action === "DESTROY_SUMMONED") {
            const h = ab.heal || 2;
            if (h > 0) healHero(duel, opp, h);
            fired = true;
          } else if (allTrapTriggers.includes(ab.trigger)) {
            if (executeAbilityAction(duel, opp, null, -1, ab, {
              card: slot.card,
              attackerSide,
              attackerLane,
              targetLane: attackerLane,
              target: { type: "CREATURE", side: attackerSide, laneIdx: attackerLane },
            })) fired = true;
          }
        }
      } else {
        fired = runGenericAbilities(duel, opp, null, -1, allTrapTriggers, {
          card: slot.card,
          attackerSide,
          attackerLane,
          targetLane: attackerLane,
          target: { type: "CREATURE", side: attackerSide, laneIdx: attackerLane },
        });
      }

      if (shouldNegate && duel.sides[attackerSide].board[attackerLane] === atkCr && atkCr) {
        atkCr.exhausted = true;
        atkCr.rested = true;
        atkCr.frozen = true;
        emit(duel, { type: "FREEZE", side: attackerSide, laneIdx: attackerLane });
        addLog(duel, `⛔ ATTACK NULLIFIED! ${cardTitle(atkCr.card)} was stopped & frozen!`);
      }

      if (!fired && duel.sides[attackerSide].board[attackerLane] === atkCr && atkCr) {
        atkCr.exhausted = true;
        atkCr.rested = true;
        atkCr.frozen = true;
        const drop = convertScaleDelta(2500, 1, getCardScale(atkCr.card));
        atkCr.tempAtkBonus -= drop;
        duel.sides[opp].armor += 2;
        emit(duel, { type: "FREEZE", side: attackerSide, laneIdx: attackerLane });
        emit(duel, { type: "ARMOR_GAIN", side: opp, amount: 2 });
      }
      return true;
    }
    return false;
  }

  function checkOppMeteorburnEntry(duel, summonerSide, laneIdx) {
    const opp = oppSide(summonerSide);
    if (duel.sides[opp].meteorburnLockTurns > 0) {
      const target = duel.sides[summonerSide].board[laneIdx];
      if (target && !target.isSicksToken) {
        addLog(duel, `MEGA METEORBURN 3! ${cardTitle(target.card)} is destroyed immediately on entry!`);
        emit(duel, { type: "METEORBURN_KILL", side: summonerSide, laneIdx, card: target.card });
        destroyCreature(duel, summonerSide, laneIdx);
      }
    }
  }

  function pickWeakestCallOverLane(board) {
    let best = 0;
    let lowestScore = 99999;
    for (let i = 0; i < MAX_BOARD; i++) {
      const c = board[i];
      if (!c) return i;
      const sc = (c.atk || 0) * 2 + (c.hp || 0) + (c.isSicksToken ? -50 : 0) + (i === 1 ? 3 : 0);
      if (sc < lowestScore) {
        lowestScore = sc;
        best = i;
      }
    }
    return best;
  }

  function summonCreatureDirect(duel, side, card, preferredLane = -1, opts = {}) {
    const s = duel.sides[side];
    let lane = -1;
    if (preferredLane >= 0 && preferredLane < MAX_BOARD) {
      if (s.board[preferredLane] === null) {
        lane = preferredLane;
      } else if (opts.allowCallOver) {
        const oldCr = s.board[preferredLane];
        emit(duel, { type: "CALL_OVER", side, laneIdx: preferredLane, card: oldCr.card });
        addLog(duel, `CALL OVER! ${cardTitle(card)} replaced ${cardTitle(oldCr.card)} in ${ZONE_NAMES[preferredLane]}!`);
        destroyCreature(duel, side, preferredLane, true);
        lane = preferredLane;
      }
    }
    if (lane < 0) {
      lane = firstEmptyLane(s.board);
    }
    if (lane < 0 && opts.allowCallOver) {
      lane = pickWeakestCallOverLane(s.board);
      const oldCr = s.board[lane];
      if (oldCr) {
        emit(duel, { type: "CALL_OVER", side, laneIdx: lane, card: oldCr.card });
        addLog(duel, `CALL OVER! ${cardTitle(card)} replaced ${cardTitle(oldCr.card)} in ${ZONE_NAMES[lane]}!`);
        destroyCreature(duel, side, lane, true);
      }
    }
    if (lane < 0) return null;

    const cr = makeCreature(card, opts);
    s.board[lane] = cr;
    if (["EPIC", "LEGENDARY", "MYTHIC"].includes(card.rarity)) {
      s.count = (s.count || 0) + 1;
    }
    emit(duel, {
      type: "SUMMON",
      side,
      laneIdx: lane,
      card,
      creature: cr,
      byEffect: !!opts.byEffect,
      isAce: ["EPIC", "LEGENDARY", "MYTHIC"].includes(card.rarity) || (s.buddyCard && card.id === s.buddyCard.id),
    });
    addLog(duel, `${side.toUpperCase()} summoned ${cardTitle(card)} -> ${ZONE_NAMES[lane]} (ATK ${cr.atk} / HP ${cr.hp}).`);

    // Authentic Buddyfight Buddy Call Bonus (1x per duel)
    if (s.buddyCard && !s.buddyCalled && card.id === s.buddyCard.id) {
      s.buddyCalled = true;
      healHero(duel, side, 3);
      s.mana = Math.min(MAX_GAUGE_CAP, s.mana + 1);
      emit(duel, { type: "BUDDY_CALL", side, laneIdx: lane, card });
      addLog(duel, `🤝 BUDDY CALL! ${cardTitle(card)} grants +3 Life & +1 Gauge!`);
    }

    if (!opts.skipEffects) {
      runCreatureSummonAbilities(duel, side, lane, cr, opts);
    if (window.ANIME_TRIAD && window.ANIME_TRIAD.dispatchSummon) {
      window.ANIME_TRIAD.dispatchSummon(cr, duel);
    }
    }

    // Active Nexus / Field Domain Ally-Entry Synergy: face-up Artifacts empower & trigger on summoned allies!
    if (!cr.isSicksToken && !cr.isEnemyToken && !cr.isGenericToken && s.board[lane] === cr) {
      for (const art of getActiveArtifactEntries(duel, side)) {
        const scTo = getCardScale(cr.card);
        const isHighCost = (art.card.cost || 0) >= 4;
        const entryBuff = convertScaleDelta(isHighCost ? 1000 : 500, 1, scTo);
        cr.atk += entryBuff;
        cr.def += entryBuff;
        cr.hp += entryBuff;
        cr.maxHp += entryBuff;
        if ((art.card.keywords || []).includes("HASTE") && !cr.keywords.has("HASTE")) {
          cr.keywords.add("HASTE");
          cr.exhausted = false;
        }
        if ((art.card.keywords || []).includes("WARD") && !cr.keywords.has("WARD")) {
          cr.keywords.add("WARD");
        }
        emit(duel, { type: "BUFF", side, laneIdx: lane, atk: entryBuff, hp: entryBuff });
        runGenericAbilities(duel, side, null, -1, ["ON_SUMMON"], { card: art.card, target: { type: "CREATURE", side, laneIdx: lane } });
      }
    }

    if (!cr.isSicksToken && !cr.isEnemyToken && !cr.isGenericToken) {
      checkOppMeteorburnEntry(duel, side, lane);
      if (s.board[lane] === cr) {
        checkOppBackrowOnSummon(duel, side, lane, card);
      if (window.SUBCONSCIOUS_KERNEL) {
        window.SUBCONSCIOUS_KERNEL.logAction(duel.turn, side, "SUMMON", { cardName: card.name_tr || card.name, cost: card.cost });
      }
      if (window.ULTRA_CINEMATIC_ENGINE) { window.ULTRA_CINEMATIC_ENGINE.onCardPlayed(card); }

      if (window.MINIKAGO_VOICE_SYSTEM) {
        window.MINIKAGO_VOICE_SYSTEM.speakCard(card);
      }
      if (window.ARENA_AGENT_COMPANION) {
        if (side === "player") window.ARENA_AGENT_COMPANION.onPlayerCardPlayed(card, lane);
        else window.ARENA_AGENT_COMPANION.onAiCardPlayed(card, lane);
      }
      if (window.TOKEN_ENGINE) {
        window.TOKEN_ENGINE.onSummonTokenCheck(duel, side, lane, card);
      }

      // --- 8. FİKİR: BALLOM KARANLIK İMPARATOR MUTLAK YIKIM FERMANI ---
      if (card.name && card.name.includes("Ballom Emperor")) {
        duel.addLog(`👑 [8. FİKİR • KARANLIK İMPARATOR BALLOM]: Mutlak Yok Oluş Fermanı ilan edildi!`);
        ["player", "ai"].forEach(sKey => {
          const sObj = duel.sides[sKey];
          if (sObj && sObj.board) {
            for (let i = 0; i < sObj.board.length; i++) {
              const unit = sObj.board[i];
              if (unit && unit.card) {
                const uRace = ((unit.card.race || "") + " " + (unit.card.tribe || "") + " " + (unit.card.subtype || "")).toLowerCase();
                const isDark = uRace.includes("dark") || uRace.includes("demon") || uRace.includes("shadow") || (unit.card.faction === "DARK");
                if (!isDark && unit !== cr) {
                  duel.addLog(`💀 [BALLOM İMHA]: ${unit.card.name_tr || unit.card.name} karanlık olmayan varlık olarak yok edildi!`);
                  sObj.board[i] = null;
                }
              }
            }
          }
        });
      }

      // --- ONE PIECE YONKO ALLIANCE: GÖKYÜZÜNÜ YARAN DARBE (SKY SPLITTER) ---
      const kws = card.keywords || [];
      if (kws.includes("YONKO_EMPEROR")) {
        const sideObj = duel.sides[side];
        const otherYonko = (sideObj.board || []).find(u => u && u !== cr && u.card && (u.card.keywords || []).includes("YONKO_EMPEROR"));
        if (otherYonko) {
          duel.addLog(`⚡⚡ [GÖKYÜZÜNÜ YARAN DARBE]: ${card.name_tr || card.name} ile ${otherYonko.card.name_tr || otherYonko.card.name} sahnede buluştu! Hükümdar Hakileri göğü yardı!`);
          const oppSideKey = side === "player" ? "ai" : "player";
          const opp = duel.sides[oppSideKey];
          if (opp) {
            // Shatter shields & destroy enemy board
            if (opp.board) {
              for (let i = 0; i < opp.board.length; i++) {
                if (opp.board[i]) {
                  opp.board[i] = null;
                }
              }
            }
            duel.addLog(`💥 [GÖK YARILDI]: Rakip sahadaki tüm birimler şok dalgasıyla paramparça oldu!`);
          }
        }
      }

      if (window.DARK_PENTAGRAM_ENGINE) {
        const check = window.DARK_PENTAGRAM_ENGINE.checkPentagramTrigger(duel, side);
        if (check && check.ready) {
          window.DARK_PENTAGRAM_ENGINE.triggerAnkhseramAwakening(duel, side, check.pieces);
        }
      }
      }
    }
    return { laneIdx: lane, creature: cr };
  }

  function playCard(duel, side, handIdx, laneIdx = -1, target = null, opts = {}) {
    if (opts.asSetSpell) {
      if (!canSetSpellBackrow(duel, side, handIdx)) return false;
      const s = duel.sides[side];
      const entry = s.hand.splice(handIdx, 1)[0];
      const card = entry.card;
      if (side === "player") {
        duel.canRedrawTurn1 = false;
        if (window.APP_STATE) window.APP_STATE.stats.cardsPlayed += 1;
      }
      const reserveCost = card.cost === 0 ? 0 : 1;
      s.mana -= reserveCost;
      const prefBr = opts.backrowIdx;
      const brIdx = (prefBr >= 0 && prefBr < MAX_BACKROW && s.backrow[prefBr] === null)
        ? prefBr
        : s.backrow.findIndex(b => b === null);
      s.backrow[brIdx] = {
        uid: nextUid(),
        card,
        faceDown: true,
        kind: "SET_SPELL",
        actUsedThisTurn: false,
      };
      emit(duel, { type: "TRAP_SET", side, slotIdx: brIdx, card });
      addLog(duel, `${side.toUpperCase()} Set Spell/Impact ${cardTitle(card)} in Rear Slot ${brIdx + 1} (${reserveCost}⚡).`);
      for (const art of getActiveArtifactEntries(duel, side)) {
        if (parseCardLaws(art.card).onSetBurst) {
          drawOne(duel, side);
          addLog(duel, `⚙️ [NEXUS • ON SET BURST] ${cardTitle(art.card)} drew 1 card!`);
        }
      }
      return true;
    }

    if (!canPlayCard(duel, side, handIdx, !!opts.asSetTrap)) return false;
    const s = duel.sides[side];
    const entry = s.hand.splice(handIdx, 1)[0];
    const card = entry.card;

    if (side === "player") {
      duel.canRedrawTurn1 = false;
      if (window.APP_STATE) window.APP_STATE.stats.cardsPlayed += 1;
    }

    if (opts.asSetTrap) {
      const setCost = getCardCost(duel, side, card, true);
      s.mana -= setCost;
      const prefBr = opts.backrowIdx;
      const brIdx = (prefBr >= 0 && prefBr < MAX_BACKROW && s.backrow[prefBr] === null)
        ? prefBr
        : s.backrow.findIndex(b => b === null);
      s.backrow[brIdx] = {
        uid: nextUid(),
        card,
        faceDown: true,
        kind: card.type === "TRAP" ? "TRAP" : ((card.keywords || []).includes("SHIELD_TRIGGER") ? "SHIELD_TRIGGER" : "BURST"),
        actUsedThisTurn: false,
      };
      emit(duel, { type: "TRAP_SET", side, slotIdx: brIdx, card });
      addLog(duel, `${side.toUpperCase()} Set face-down ${cardTitle(card)} in Rear Slot ${brIdx + 1} (${setCost}⚡).`);
      for (const art of getActiveArtifactEntries(duel, side)) {
        if (parseCardLaws(art.card).onSetBurst) {
          drawOne(duel, side);
          addLog(duel, `⚙️ [NEXUS • ON SET BURST] ${cardTitle(art.card)} drew 1 card!`);
        }
      }
      return true;
    }

    const cost = getCardCost(duel, side, card, false);
    s.mana = Math.max(0, s.mana - cost);

    if (card.type === "CREATURE") {
      checkAndSacrificeForCost(duel, side, card, cost);
      const res = summonCreatureDirect(duel, side, card, laneIdx, { target, byEffect: false, allowCallOver: true });
      if (!res) {
        s.graveyard.push(card);
      }
    } else if (card.type === "ARTIFACT" || card.type === "ITEM" || card.type === "EQUIP" || (target && target.type === "CREATURE")) {
      // UNIVERSAL ITEM & BRAVE FUSION SYSTEM:
      // If target or laneIdx specifies a creature on board, Fuse/Equip this Item directly onto the creature!
      let targetCr = null;
      let targetLane = -1;
      if (target && target.type === "CREATURE" && target.side === side && s.board[target.laneIdx]) {
        targetCr = s.board[target.laneIdx];
        targetLane = target.laneIdx;
      } else if (laneIdx >= 0 && s.board[laneIdx]) {
        targetCr = s.board[laneIdx];
        targetLane = laneIdx;
      }

      if (targetCr) {
        // EQUIP / FUSION ONTO CREATURE
        targetCr.equippedItems = targetCr.equippedItems || [];
        targetCr.equippedItems.push(card);

        // Dynamic Stat Synergy from 1,355+ Items / Weapons / Artifacts
        const sc = getCardScale(card);
        const itemAtk = card.itemAtkBonus || (((card.atk || 0) * sc) || 3000);
        const itemDef = card.itemDefBonus || ((((card.def !== undefined ? card.def : card.hp) || 0) * sc) || 3000);

        targetCr.currentAtk = (targetCr.currentAtk || targetCr.baseAtk) + itemAtk;
        targetCr.currentDef = (targetCr.currentDef || targetCr.baseDef) + itemDef;

        // Transfer all inherent item keywords + extracted synergy keywords
        const kws = (card.keywords || []).concat(card.itemGrantedKeywords || []);
        targetCr.card.keywords = Array.from(new Set([...(targetCr.card.keywords || []), ...kws]));

        addLog(duel, window.I18N && window.I18N.lang === "tr"
          ? `⚔️ [ITEM BİRLEŞİMİ • BRAVE FUSION] ${cardTitle(card)} -> ${targetCr.card.name} ile birleşti! (+${itemAtk} ATK, +${itemDef} DEF)`
          : `⚔️ [ITEM FUSION • BRAVE] ${cardTitle(card)} equipped to ${targetCr.card.name}! (+${itemAtk} ATK, +${itemDef} DEF)`);

        emit(duel, { type: "ITEM_EQUIPPED_FUSION", side, laneIdx: targetLane, itemCard: card, targetCreature: targetCr.card, boostAtk: itemAtk, boostDef: itemDef });
        resolveSpellEffect(duel, side, card, { type: "CREATURE", side, laneIdx: targetLane });
      } else {
        // Fallback: deploy to artifact slot if it's an artifact
        if (card.type === "ARTIFACT") {
      // ARTIFACT (Nexus / Field / Castle / Cross Gear) deploys PERSISTENTLY onto the Rear Nexus Zone with Lv1 (1 Core)!
      let artSlot = -1;
      const prefBr = opts.backrowIdx;
      if (prefBr >= 0 && prefBr < MAX_BACKROW && s.backrow[prefBr] === null) {
        artSlot = prefBr;
      } else {
        for (const cand of [1, 2, 0]) {
          if (s.backrow[cand] === null) { artSlot = cand; break; }
        }
      }
      if (artSlot >= 0) {
        s.backrow[artSlot] = {
          uid: nextUid(),
          card,
          faceDown: false,
          kind: "ARTIFACT",
          cores: 1,
          actUsedThisTurn: false,
        };
      } else {
        s.activeDomains = s.activeDomains || [];
        if (s.activeDomains.length >= 3) {
          const old = s.activeDomains.shift();
          if (old && old.card) s.graveyard.push(old.card);
        }
        s.activeDomains.push({ uid: nextUid(), card, cores: 1, actUsedThisTurn: false });
      }
      emit(duel, { type: "ARTIFACT_PLAYED", side, slotIdx: artSlot, card });
      addLog(duel, `⚙️ NEXUS DEPLOYED (Lv1 • 1💎): ${cardTitle(card)} — add 1 Core for Lv2!`);
      resolveSpellEffect(duel, side, card, target);
        } else {
          s.graveyard.push(card);
        }
      }
    } else {
      // SPELL and direct-cast TRAP execute immediately
      emit(duel, { type: "SPELL_CAST", side, card, target, slotIdx: -1 });
      const negated = card.type === "SPELL" ? checkOppTrapOnSpell(duel, side, card) : false;
      if (!negated) {
        resolveSpellEffect(duel, side, card, target);
      }
      s.graveyard.push(card);
    }

    checkWin(duel);
    return true;
  }

  function resolveSpellEffect(duel, side, card, target) {
    // [RULE_INTERPRETER] Execute EXACT mechanics written in card text
    if (typeof window !== "undefined" && window.RULE_INTERPRETER && card) {
      window.RULE_INTERPRETER.onSpellCast(duel, side, card, target);
    }

    const opp = oppSide(side);
    const s = duel.sides[side];
    const laws = parseCardLaws(card);

    // Enforce authentic Pay-Life cost on spells/impacts
    if (card.type !== "ARTIFACT" && laws && laws.payLife > 0 && s.hp > laws.payLife) {
      s.hp -= laws.payLife;
      emit(duel, { type: "HERO_DAMAGE", side, amount: laws.payLife });
      addLog(duel, `🩸 Paid ${laws.payLife} Life to unleash ${cardTitle(card)}!`);
    }

    if (card.slug === "dm_lucifer_spell") {
      const candidates = [];
      for (let i = 0; i < s.hand.length; i++) {
        const hc = s.hand[i].card;
        if (hc.type === "CREATURE" && hc.cost <= 9) candidates.push({ handIdx: i, card: hc });
      }
      if (candidates.length === 0 || firstEmptyLane(s.board) < 0) {
        addLog(duel, `${cardTitle(card)}: No eligible Cost<=9 creature or empty lane.`);
        return;
      }
      if (side === "player") {
        duel.pendingChoice = {
          kind: "FREE_SUMMON_HAND",
          side,
          title_tr: "Lucifer Büyüsü: Elinden BEDAVA Çağırılacak Birimi Seç (Cost <= 9)",
          title_en: "Lucifer Spell: Choose a Cost<=9 Creature from Hand to Free-Summon",
          options: candidates.map(x => ({ key: String(x.handIdx), card: x.card })),
          optional: true,
        };
      } else {
        candidates.sort((a, b) => b.card.cost - a.card.cost);
        const pick = candidates[0];
        s.hand.splice(pick.handIdx, 1);
        summonCreatureDirect(duel, side, pick.card, -1, { byEffect: true });
      }
      return;
    }

    if (card.slug === "dm_lucifer_battle_card") {
      const oLane = firstEmptyLane(duel.sides[opp].board);
      if (oLane >= 0) {
        const tok = makeChallengerToken();
        duel.sides[opp].board[oLane] = tok;
        emit(duel, { type: "SUMMON", side: opp, laneIdx: oLane, card: tok.card, creature: tok });
        addLog(duel, `${cardTitle(card)} placed a 4000/4000 Challenger onto ${opp}'s field!`);
      } else {
        damageHero(duel, opp, 3);
      }
      let returnedName = null;
      const ownLanes = [];
      for (let i = 0; i < MAX_BOARD; i++) {
        if (s.board[i] && !s.board[i].isSicksToken) ownLanes.push(i);
      }
      if (ownLanes.length > 0) {
        ownLanes.sort((a, b) => s.board[a].atk - s.board[b].atk);
        const idx = ownLanes[0];
        returnedName = cardTitle(s.board[idx].card);
        s.deck.push(s.board[idx].card);
        s.board[idx] = null;
      }
      while (s.graveyard.length > 0) {
        s.deck.push(s.graveyard.pop());
      }
      s.deck = shuffle(s.deck);
      healHero(duel, side, 4);
      s.mana = Math.min(MAX_MANA_CAP, s.mana + 2);
      emit(duel, { type: "MANA_GAIN", side, amount: 2 });
      emitMechanicFx(duel, side, -1, card, "CHRONO_LOCK", { targetSide: side, targetType: "GY", label: "RESET GY -> DECK +4 HP +2⚡", color: "#fde047" });
      addLog(duel, `${cardTitle(card)} reset GY${returnedName ? " & " + returnedName : ""} -> Deck, +4 HP, +2 Mana!`);
      return;
    }

    // Execute all mechanics written on SPELL / ARTIFACT (Nexus) / TRAP immediately
    const allInstantTriggers = card.type === "ARTIFACT"
      ? ["ON_PLAY", "ON_SUMMON", "PASSIVE"]
      : [
          "ON_PLAY",
          "ON_SUMMON",
          "ON_ATTACK",
          "ON_SUMMON_OR_ATTACK",
          "ACT",
          "SHIELD_TRIGGER",
          "BURST",
          "ON_TURN_END",
          "ON_TURN_START",
          "ON_DEATH",
          "TRAP_ON_OPP_SUMMON",
          "TRAP_ON_OPP_ATTACK",
          "TRAP_ON_OPP_SPELL",
          "PASSIVE",
        ];
    const fired = runGenericAbilities(duel, side, null, -1, allInstantTriggers, { target, card });
    if (!fired) {
      if (card.type === "ARTIFACT") {
        // Empower allies on entry if Artifact only had ON_ATTACK / ON_TURN_END / ACT triggers!
        let buffed = false;
        for (let i = 0; i < MAX_BOARD; i++) {
          const ally = s.board[i];
          if (ally && !ally.isSicksToken) {
            const val = convertScaleDelta(1500, 1, getCardScale(ally.card));
            ally.tempAtkBonus += val;
            ally.tempHpBonus += val;
            emit(duel, { type: "BUFF", side, laneIdx: i, atk: val, hp: val });
            buffed = true;
          }
        }
        emitMechanicFx(duel, side, -1, card, "AURA_BUFF", { targetSide: side, targetType: buffed ? "ALL_ALLIES" : "HERO", label: "⚙️ NEXUS DOMAIN ONLINE", color: "#2dd4bf" });
      } else if (card.type === "TRAP") {
        // Tactical Trap fallback: never fizzle into a weak draw — freeze/debuff enemy + guard!
        s.armor += 2;
        emit(duel, { type: "ARMOR_GAIN", side, amount: 2 });
        const eIdx = pickTargetOrBest(duel, opp, { side });
        if (eIdx >= 0 && duel.sides[opp].board[eIdx]) {
          const eCr = duel.sides[opp].board[eIdx];
          eCr.exhausted = true;
          eCr.rested = true;
          eCr.frozen = true;
          const drop = convertScaleDelta(2500, 1, getCardScale(eCr.card));
          eCr.tempAtkBonus -= drop;
          emit(duel, { type: "FREEZE", side: opp, laneIdx: eIdx });
          emitMechanicFx(duel, side, -1, card, "ICE_FREEZE", { targetSide: opp, targetLane: eIdx, targetType: "CREATURE", label: "💥 SNAP TRAP LOCK!", color: "#f43f5e" });
        } else {
          drawOne(duel, side);
        }
      } else {
        drawOne(duel, side);
        addLog(duel, `${cardTitle(card)} cast -> Drew 1 card.`);
      }
    }

    // Authentic Soul Core Bonus (Battle Spirits: when Soul Core pays cost)
    if (card.type === "SPELL" && laws && laws.soulCoreBonus && s.soulCoreOn !== "trash") {
      s.mana = Math.min(MAX_MANA_CAP, s.mana + 1);
      emit(duel, { type: "CORE_STEP", side, amount: 1, totalCores: s.mana });
      addLog(duel, `💎 [SOUL CORE BONUS] ${cardTitle(card)} refunded +1 Core from Soul Core resonance!`);
    }
  }

  function discardCardFromHand(duel, side, handIdx) {
    const s = duel.sides[side];
    if (handIdx < 0 || handIdx >= s.hand.length) return null;
    const removed = s.hand.splice(handIdx, 1)[0];
    s.graveyard.push(removed.card);
    emit(duel, { type: "DISCARD", side, card: removed.card });
    addLog(duel, `${side.toUpperCase()} discarded ${cardTitle(removed.card)}.`);

    for (let i = 0; i < MAX_BOARD; i++) {
      const cr = s.board[i];
      if (cr && !cr.silenced && !cr.rebellionUsedThisTurn && cr.card.slug === "bf_rebellion_rucifiel") {
        cr.rebellionUsedThisTurn = true;
        addLog(duel, `REBELLION RUCIFIEL TRIGGER! Bouncing up to 2 enemy creatures!`);
        bounceEnemyCreatures(duel, oppSide(side), 2);
        break;
      }
    }
    return removed.card;
  }

  function bounceEnemyCreatures(duel, targetSide, count = 1, maxCost = 99, specificLane = -1) {
    const ts = duel.sides[targetSide];
    let bounced = 0;
    const bounceAt = (idx) => {
      const cr = ts.board[idx];
      if (!cr) return false;
      if (cr.card.cost > maxCost) return false;
      if (isCreatureWardProtected(duel, targetSide, cr) && count < 5) return false;
      ts.board[idx] = null;
      if (!cr.isSicksToken && !cr.isEnemyToken && !cr.isGenericToken) {
        if (ts.hand.length < MAX_HAND) ts.hand.push({ uid: nextUid(), card: cr.card });
        else ts.graveyard.push(cr.card);
      }
      emit(duel, { type: "BOUNCE", side: targetSide, laneIdx: idx, card: cr.card });
      addLog(duel, `${cardTitle(cr.card)} returned to ${targetSide}'s hand!`);
      bounced++;
      return true;
    };

    if (specificLane >= 0) {
      bounceAt(specificLane);
    } else {
      for (let i = 0; i < MAX_BOARD && bounced < count; i++) {
        if (ts.board[i]) bounceAt(i);
      }
    }

    if (count >= 5) {
      for (let i = 0; i < MAX_BACKROW; i++) {
        const br = ts.backrow[i];
        if (br) {
          ts.backrow[i] = null;
          if (ts.hand.length < MAX_HAND) ts.hand.push({ uid: nextUid(), card: br.card });
          else ts.graveyard.push(br.card);
          emit(duel, { type: "BOUNCE_BACKROW", side: targetSide, slotIdx: i, card: br.card });
        }
      }
    }
    return bounced;
  }

  function triggerOverTriggerEffect(duel, side, card, targetLane = -1) {
    const s = duel.sides[side];
    emit(duel, { type: "OVERTRIGGER_CUTIN", side, card });
    addLog(duel, `OVERTRIGGER (+100M)! ${cardTitle(card)} activates!`);
    drawOne(duel, side);

    let lane = targetLane;
    if (lane < 0 || !s.board[lane]) {
      let best = -1, bestScore = -1;
      for (let i = 0; i < MAX_BOARD; i++) {
        if (s.board[i] && !s.board[i].isSicksToken) {
          const sc = getEffectiveAtk(duel, side, s.board[i]) + (s.board[i].exhausted ? 0 : 10);
          if (sc > bestScore) { bestScore = sc; best = i; }
        }
      }
      lane = best;
    }

    if (lane >= 0 && s.board[lane]) {
      const otAtk = convertScaleDelta(100000000, 1, getCardScale(s.board[lane].card));
      s.board[lane].tempAtkBonus += otAtk;
      emit(duel, { type: "BUFF", side, laneIdx: lane, atk: otAtk, hp: 0 });
      addLog(duel, `${cardTitle(s.board[lane].card)} gained +100M Power this turn!`);
    }

    if (card.slug === "vg_bringer_of_light_lucifer") {
      healHero(duel, side, 5);
    } else if (card.slug === "vg_rebirth_king_lucifer") {
      if (lane >= 0 && s.board[lane]) {
        s.board[lane].exhausted = false;
        s.board[lane].rested = false;
        s.board[lane].extraAttacksThisTurn += 1;
        emit(duel, { type: "REFRESH", side, laneIdx: lane });
        addLog(duel, `${cardTitle(s.board[lane].card)} Re-Stands for an extra attack!`);
      } else {
        drawOne(duel, side);
        const hcIdx = s.hand.findIndex(x => x.card.type === "CREATURE");
        if (hcIdx >= 0 && firstEmptyLane(s.board) >= 0) {
          const c = s.hand.splice(hcIdx, 1)[0].card;
          summonCreatureDirect(duel, side, c, -1, { byEffect: true, haste: true });
        }
      }
    } else {
      runGenericAbilities(duel, side, s.board[lane], lane, ["ON_SUMMON", "ON_ATTACK"], { card });
    }
  }

  function runCreatureSummonAbilities(duel, side, laneIdx, cr, opts = {}) {
    const s = duel.sides[side];
    const opp = oppSide(side);
    const card = cr.card;

    if (opts.byEffect) {
      if (card.slug === "bf_rockin_teacher_rucifiel") {
        cr.keywords.add("TRIPLE_STRIKE");
        addLog(duel, `${cardTitle(card)} entered by effect -> gained Triple Strike!`);
      }
      if (card.slug === "vg_dudley_lucifer_v") {
        s.mana = Math.min(MAX_MANA_CAP, s.mana + 2);
        emit(duel, { type: "MANA_GAIN", side, amount: 2 });
        addLog(duel, `${cardTitle(card)} Counter-Charged +2 Mana!`);
      }
    }

    if (!BESPOKE_LUCIFER_SLUGS.has(card.slug)) {
      const trigs = opts.byEffect ? ["ON_SUMMON", "ON_SUMMON_OR_ATTACK", "ON_EFFECT_SUMMON"] : ["ON_SUMMON", "ON_SUMMON_OR_ATTACK"];
      runGenericAbilities(duel, side, cr, laneIdx, trigs, { depth: opts.depth || 0, target: opts.target || null, card });
      return;
    }

    switch (card.slug) {
      case "bs_hellrouse_luciferd": {
        let revived = 0;
        for (let g = s.graveyard.length - 1; g >= 0 && revived < 2; g--) {
          if (s.graveyard[g].type === "CREATURE" && firstEmptyLane(s.board) >= 0) {
            const rc = s.graveyard.splice(g, 1)[0];
            const cap = convertScaleDelta(4000, 1, getCardScale(rc));
            summonCreatureDirect(duel, side, rc, -1, { byEffect: true, atk: Math.min(rc.atk, cap), hp: Math.min(rc.def || rc.hp, cap), skipEffects: true });
            revived++;
          }
        }
        break;
      }
      case "bs_chocodra_lucife": {
        drawOne(duel, side, false, true);
        drawOne(duel, side, false, true);
        break;
      }
      case "bs_kamen_rider_lucifer_2": {
        if (!cr.pressuredThisTurn && s.hand.length > 0) {
          cr.pressuredThisTurn = true;
          discardCardFromHand(duel, side, 0);
          drawOne(duel, side);
          drawOne(duel, side);
          coreStripOpp(duel, opp, 2);
        }
        break;
      }
      case "vg_bringer_of_light_lucifer":
      case "vg_rebirth_king_lucifer": {
        triggerOverTriggerEffect(duel, side, card, laneIdx);
        break;
      }
      case "vg_guides_beyond_light_lucifer": {
        const spIdx = s.deck.findIndex(d => d.type === "SPELL" || canSetAsBackrow(d));
        if (spIdx >= 0 && s.hand.length < MAX_HAND) {
          const found = s.deck.splice(spIdx, 1)[0];
          s.hand.push({ uid: nextUid(), card: found });
          s.deck = shuffle(s.deck);
          emit(duel, { type: "DRAW", side, card: found });
          addLog(duel, `${cardTitle(card)} searched ${cardTitle(found)} from deck!`);
        } else {
          s.mana = Math.min(MAX_MANA_CAP, s.mana + 1);
          emit(duel, { type: "MANA_GAIN", side, amount: 1 });
        }
        break;
      }
      case "vg_lost_sicks_lucifer": {
        summonOppSicksToken(duel, opp);
        break;
      }
      case "dm_black_lucifer_sorcerer": {
        for (let m = 0; m < 5 && s.deck.length > 0; m++) {
          s.graveyard.push(s.deck.shift());
        }
        addLog(duel, `${cardTitle(card)} milled 5 cards (now +${s.graveyard.filter(x => x.type === "CREATURE").length} ATK bonus)!`);
        break;
      }
      case "dm_dark_lucifer_gunman": {
        for (let m = 0; m < 3 && s.deck.length > 0; m++) {
          s.graveyard.push(s.deck.shift());
        }
        addLog(duel, `${cardTitle(card)} milled 3 cards.`);
        break;
      }
      case "dm_lulu_and_lucifer": {
        drawOne(duel, side);
        const optsList = [];
        for (let i = 0; i < s.hand.length; i++) {
          if (s.hand[i].card.type === "CREATURE" && s.hand[i].card.cost <= 8) {
            optsList.push({ handIdx: i, card: s.hand[i].card });
          }
        }
        if (optsList.length > 0 && firstEmptyLane(s.board) >= 0) {
          if (side === "player") {
            duel.pendingChoice = {
              kind: "FREE_SUMMON_HAND",
              side,
              title_tr: "Lulu & Lucifer: Elinden Cost <= 8 Birim İndir",
              title_en: "Lulu & Lucifer: Free-Summon Cost <= 8 Creature from Hand",
              options: optsList.map(x => ({ key: String(x.handIdx), card: x.card })),
              optional: true,
            };
          } else {
            optsList.sort((a, b) => b.card.cost - a.card.cost);
            const pick = optsList[0];
            s.hand.splice(pick.handIdx, 1);
            summonCreatureDirect(duel, side, pick.card, -1, { byEffect: true });
          }
        }
        break;
      }
      case "dm_black_lucifer_demons_birth": {
        tuckSoulCards(duel, side, cr, 2);
        break;
      }
      case "ygo_darklord_morningstar": {
        const oppCount = duel.sides[opp].board.filter(Boolean).length;
        let summoned = 0;
        for (let h = s.hand.length - 1; h >= 0 && summoned < oppCount; h--) {
          if (s.hand[h].card.type === "CREATURE" && firstEmptyLane(s.board) >= 0) {
            const ally = s.hand.splice(h, 1)[0].card;
            summonCreatureDirect(duel, side, ally, -1, { byEffect: true });
            summoned++;
          }
        }
        for (let d = s.deck.length - 1; d >= 0 && summoned < oppCount; d--) {
          if (s.deck[d] && s.deck[d].faction === "YUGIOH" && s.deck[d].type === "CREATURE" && firstEmptyLane(s.board) >= 0) {
            const ally = s.deck.splice(d, 1)[0];
            summonCreatureDirect(duel, side, ally, -1, { byEffect: true });
            summoned++;
          }
        }
        if (summoned > 0) s.deck = shuffle(s.deck);
        break;
      }
      case "ygo_the_first_darklord": {
        addLog(duel, `THE FIRST DARKLORD DESCENDS! Annihilating ALL opposing cards!`);
        emit(duel, { type: "BOARD_WIPE", side: opp });
        emit(duel, { type: "EFFECT_CALLOUT", side, text: "🌑 FIRST DARKLORD — BOARD WIPE!", color: "#f43f5e" });
        emitMechanicFx(duel, side, laneIdx, card, "METEOR_WIPE", { targetSide: opp, targetType: "ALL_ENEMIES", label: "ON SUMMON → ANNIHILATE ALL", color: "#f43f5e" });
        for (let i = 0; i < MAX_BOARD; i++) {
          if (duel.sides[opp].board[i]) destroyCreature(duel, opp, i);
        }
        for (let i = 0; i < MAX_BACKROW; i++) {
          if (duel.sides[opp].backrow[i]) {
            duel.sides[opp].graveyard.push(duel.sides[opp].backrow[i].card);
            duel.sides[opp].backrow[i] = null;
          }
        }
        break;
      }
      case "ygo_darklord_eveningstar": {
        emitMechanicFx(duel, side, laneIdx, card, "RADAR_DRAW", { targetSide: side, targetType: "DECK", label: "ON SUMMON → SET/SEARCH 2", color: "#a855f7" });
        let added = 0;
        for (let d = s.deck.length - 1; d >= 0 && added < 2; d--) {
          if (s.deck[d].type === "SPELL" || canSetAsBackrow(s.deck[d])) {
            const fc = s.deck.splice(d, 1)[0];
            const brIdx = s.backrow.findIndex(b => b === null);
            if (canSetAsBackrow(fc) && brIdx >= 0) {
              s.backrow[brIdx] = {
                uid: nextUid(),
                card: fc,
                faceDown: true,
                kind: fc.type === "TRAP" ? "TRAP" : ((fc.keywords || []).includes("SHIELD_TRIGGER") ? "SHIELD_TRIGGER" : "BURST"),
                actUsedThisTurn: false,
              };
              emit(duel, { type: "TRAP_SET", side, slotIdx: brIdx, card: fc });
              added++;
            } else if (s.hand.length < MAX_HAND) {
              s.hand.push({ uid: nextUid(), card: fc });
              emit(duel, { type: "DRAW", side, card: fc });
              added++;
            }
          }
        }
        s.deck = shuffle(s.deck);
        break;
      }
      case "ygo_invitation_dark_sleep": {
        const tgt = opts.target;
        if (tgt && tgt.type === "CREATURE" && duel.sides[tgt.side].board[tgt.laneIdx]) {
          const victim = duel.sides[tgt.side].board[tgt.laneIdx];
          victim.sleepLockedBy = cr.uid;
          emit(duel, { type: "FREEZE", side: tgt.side, laneIdx: tgt.laneIdx });
          emitMechanicFx(duel, side, laneIdx, card, "ICE_FREEZE", { targetSide: tgt.side, targetLane: tgt.laneIdx, targetType: "CREATURE", label: "DARK SLEEP LOCK", color: "#a855f7" });
          addLog(duel, `${cardTitle(victim.card)} fell into Dark Sleep and CANNOT attack!`);
        } else {
          let best = -1, bestAtk = -1;
          for (let i = 0; i < MAX_BOARD; i++) {
            const eCr = duel.sides[opp].board[i];
            if (eCr && !isCreatureWardProtected(duel, opp, eCr)) {
              const a = getEffectiveAtk(duel, opp, eCr);
              if (a > bestAtk) { bestAtk = a; best = i; }
            }
          }
          if (best >= 0) {
            duel.sides[opp].board[best].sleepLockedBy = cr.uid;
            emit(duel, { type: "FREEZE", side: opp, laneIdx: best });
            emitMechanicFx(duel, side, laneIdx, card, "ICE_FREEZE", { targetSide: opp, targetLane: best, targetType: "CREATURE", label: "DARK SLEEP LOCK", color: "#a855f7" });
            addLog(duel, `${cardTitle(duel.sides[opp].board[best].card)} fell into Dark Sleep!`);
          }
        }
        break;
      }
    }
  }

  function coreStripOpp(duel, opp, count = 2) {
    let stripped = 0;
    for (let i = 0; i < MAX_BOARD && stripped < count; i++) {
      const eCr = duel.sides[opp].board[i];
      if (eCr && !isCreatureWardProtected(duel, opp, eCr)) {
        const drop = convertScaleDelta(2000, 1, getCardScale(eCr.card));
        eCr.atk = Math.max(0, eCr.atk - drop);
        eCr.exhausted = true;
        eCr.rested = true;
        emit(duel, { type: "FREEZE", side: opp, laneIdx: i });
        stripped++;
      }
    }
  }

  function summonOppSicksToken(duel, opp) {
    const oLane = firstEmptyLane(duel.sides[opp].board);
    if (oLane >= 0) {
      const tok = makeSicksToken();
      duel.sides[opp].board[oLane] = tok;
      emit(duel, { type: "SUMMON", side: opp, laneIdx: oLane, card: tok.card, creature: tok });
      addLog(duel, `Sicks Token (0/3000 Taunt, -2000 ATK aura) infected ${opp}'s field!`);
    }
  }

  function tuckSoulCards(duel, side, cr, count = 2) {
    const s = duel.sides[side];
    let added = 0;
    if (s.graveyard.length > 0 && added < count) { s.graveyard.pop(); added++; }
    if (s.deck.length > 0 && added < count) { s.deck.pop(); added++; }
    cr.soulCount += added;
    if (added > 0) addLog(duel, `${cardTitle(cr.card)} tucked +${added} Soul Stack(s) (Total: ${cr.soulCount}).`);
  }

  function isSleepLocked(duel, side, cr) {
    if (!cr || !cr.sleepLockedBy) return false;
    const opp = oppSide(side);
    const stillAlive = duel.sides[opp].board.some(e => e && e.uid === cr.sleepLockedBy && !e.silenced);
    if (!stillAlive) {
      cr.sleepLockedBy = null;
      return false;
    }
    return true;
  }

  function canUseBackrowSpell(duel, side, slotIdx) {
    if (duel.winner || duel.phase !== "MAIN" || duel.activeSide !== side || duel.pendingChoice) return false;
    const s = duel.sides[side];
    const slot = s.backrow[slotIdx];
    if (!slot || slot.kind !== "SET_SPELL") return false;
    const fullCost = getCardCost(duel, side, slot.card, false);
    const remainCost = Math.max(0, fullCost - (slot.card.cost === 0 ? 0 : 1));
    if (s.mana < remainCost) return false;
    return evaluateCardConditions(duel, side, slot.card, { mode: duel.step === "ATTACK" ? "CAST_FLASH_SELF" : "CAST_MAIN" }).ok;
  }

  function useBackrowSpell(duel, side, slotIdx, target = null) {
    if (!canUseBackrowSpell(duel, side, slotIdx)) return false;
    const s = duel.sides[side];
    const slot = s.backrow[slotIdx];
    const fullCost = getCardCost(duel, side, slot.card, false);
    const remainCost = Math.max(0, fullCost - (slot.card.cost === 0 ? 0 : 1));
    s.mana -= remainCost;
    s.backrow[slotIdx] = null;
    emit(duel, { type: "SPELL_CAST", side, card: slot.card, target, slotIdx });
    addLog(duel, `${side.toUpperCase()} flipped & cast ${cardTitle(slot.card)} from Rear Slot ${slotIdx + 1}!`);
    const negated = checkOppTrapOnSpell(duel, side, slot.card);
    if (!negated) {
      resolveSpellEffect(duel, side, slot.card, target);
    }
    s.graveyard.push(slot.card);
    checkWin(duel);
    return true;
  }

  function canMoveCreature(duel, side, fromLane, toLane = -1) {
    if (duel.winner || duel.phase !== "MAIN" || duel.activeSide !== side || duel.pendingChoice) return false;
    const s = duel.sides[side];
    if (fromLane < 0 || fromLane >= MAX_BOARD) return false;
    const cr = s.board[fromLane];
    if (!cr || cr.exhausted || cr.rested || cr.frozen || cr.movedThisTurn || cr.isSicksToken) return false;
    if (isSleepLocked(duel, side, cr)) return false;
    if (toLane >= 0) {
      return toLane < MAX_BOARD && toLane !== fromLane && s.board[toLane] === null;
    }
    return s.board.some((b, idx) => idx !== fromLane && b === null);
  }

  function moveCreature(duel, side, fromLane, toLane) {
    if (!canMoveCreature(duel, side, fromLane, toLane)) return false;
    const s = duel.sides[side];
    const cr = s.board[fromLane];
    s.board[toLane] = cr;
    s.board[fromLane] = null;
    cr.movedThisTurn = true;
    emit(duel, { type: "MOVE_CREATURE", side, fromLane, toLane, card: cr.card });
    addLog(duel, `💨 ${cardTitle(cr.card)} moved from ${ZONE_NAMES[fromLane]} -> ${ZONE_NAMES[toLane]}!`);
    return true;
  }

  function canChargeAndDraw(duel, side) {
    if (duel.winner || duel.phase !== "MAIN" || duel.activeSide !== side || duel.pendingChoice) return false;
    const s = duel.sides[side];
    return !s.chargedThisTurn && s.hand.length >= 1;
  }

  function chargeAndDraw(duel, side, handIdx = 0) {
    if (!canChargeAndDraw(duel, side)) return false;
    const s = duel.sides[side];
    if (handIdx < 0 || handIdx >= s.hand.length) return false;
    const charged = s.hand.splice(handIdx, 1)[0].card;
    s.chargedThisTurn = true;
    s.gauge.push(charged);
    if (s.maxMana < MAX_MANA_CAP) s.maxMana += 1;
    s.mana = Math.min(MAX_GAUGE_CAP, s.mana + 1);
    emit(duel, { type: "CHARGE_GAUGE", side, card: charged });
    addLog(duel, `⚡ CHARGE & DRAW! ${cardTitle(charged)} sent to Gauge (+1⚡) & Drew 1!`);
    drawOne(duel, side);
    checkWin(duel);
    return true;
  }

  function canUseBackrowAct(duel, side, slotIdx) {
    if (duel.winner || duel.phase !== "MAIN" || duel.activeSide !== side || duel.pendingChoice) return false;
    const s = duel.sides[side];
    const slot = s.backrow[slotIdx];
    if (!slot || slot.faceDown || slot.kind !== "ARTIFACT" || slot.actUsedThisTurn) return false;
    const actAb = (slot.card.abilities || []).find(a => a.trigger === "ACT");
    const costMana = actAb ? (actAb.costMana || 0) : 1;
    return s.mana >= costMana;
  }

  function useBackrowAct(duel, side, slotIdx) {
    if (!canUseBackrowAct(duel, side, slotIdx)) return false;
    const s = duel.sides[side];
    const opp = oppSide(side);
    const slot = s.backrow[slotIdx];
    const actAb = (slot.card.abilities || []).find(a => a.trigger === "ACT");
    const costMana = actAb ? (actAb.costMana || 0) : 1;
    if (costMana) s.mana = Math.max(0, s.mana - costMana);
    slot.actUsedThisTurn = true;
    emit(duel, { type: "ARTIFACT_PLAYED", side, slotIdx, card: slot.card });
    addLog(duel, `⚙️ ${cardTitle(slot.card)} Nexus ACT activated!`);
    let fired = actAb ? runGenericAbilities(duel, side, null, -1, ["ACT"], { card: slot.card }) : false;
    if (!fired) {
      // Built-in Domain Command ACT so every Nexus/Field on board can actively swing combat!
      for (let i = 0; i < MAX_BOARD; i++) {
        const ally = s.board[i];
        if (ally && !ally.isSicksToken) {
          const boost = convertScaleDelta(2000, 1, getCardScale(ally.card));
          ally.tempAtkBonus += boost;
          ally.tempHpBonus += boost;
          emit(duel, { type: "BUFF", side, laneIdx: i, atk: boost, hp: boost });
          emitMechanicFx(duel, side, slotIdx, slot.card, "AURA_BUFF", { targetSide: side, targetLane: i, targetType: "CREATURE", label: "NEXUS SURGE", color: "#2dd4bf" });
          fired = true;
        }
      }
      const eIdx = pickTargetOrBest(duel, opp, { side });
      if (eIdx >= 0 && duel.sides[opp].board[eIdx]) {
        const eCr = duel.sides[opp].board[eIdx];
        const drop = convertScaleDelta(1500, 1, getCardScale(eCr.card));
        eCr.tempAtkBonus -= drop;
        eCr.turnDamage = (eCr.turnDamage || 0) + drop;
        emit(duel, { type: "CREATURE_DAMAGE", side: opp, laneIdx: eIdx, amount: drop });
        if (getEffectiveDef(duel, opp, eCr) <= 0) destroyCreature(duel, opp, eIdx);
        fired = true;
      }
      if (!fired) drawOne(duel, side);
    }
    checkWin(duel);
    return true;
  }

  function canUseCreatureAct(duel, side, laneIdx) {
    if (duel.winner || duel.phase !== "MAIN" || duel.activeSide !== side || duel.pendingChoice) return false;
    const s = duel.sides[side];
    const opp = oppSide(side);
    const cr = s.board[laneIdx];
    if (!cr || cr.silenced || cr.actUsedThisTurn) return false;

    const actAb = (cr.card.abilities || []).find(a => a.trigger === "ACT");
    if (!actAb) return false;

    if (!BESPOKE_LUCIFER_SLUGS.has(cr.card.slug)) {
      if (actAb.action === "CHAOS_EMPEROR_NUKE") return s.hp > 2;
      return s.mana >= (actAb.costMana || 0);
    }

    switch (actAb.action) {
      case "STEAL_MANA":
        return !s.manaStealUsedTurn && s.graveyard.length >= (actAb.minGy || 3) && duel.sides[opp].mana > 0;
      case "ACT_REWIND_SINGLE":
        return s.hand.length >= 1 && duel.sides[opp].board.some(x => x && x.card.cost <= (actAb.maxCost || 6) && !isCreatureWardProtected(duel, opp, x));
      case "ACT_REWIND_ALL_BUFF":
        return s.hand.length >= 1;
      case "ACT_REWIND_ALL":
        return s.hand.length >= 1 && (duel.sides[opp].board.some(Boolean) || duel.sides[opp].backrow.some(Boolean));
      case "ACT_SELF_BUFF":
        return s.mana >= (actAb.costMana || 1);
      case "ACT_REFRESH_ALLY":
        return s.board.some((x, i) => x && i !== laneIdx && x.exhausted && !x.isSicksToken);
      case "SACRIFICE_SHIELD_BUFF":
        return true;
      case "MORNINGSTAR_MILL_HEAL":
        return s.deck.length >= 1;
      case "QUICK_REVIVE_PAY_HP": {
        const pay = actAb.payHp || 3;
        const hasUnit = s.hand.some(h => h.card.type === "CREATURE") || s.graveyard.some(g => g.type === "CREATURE");
        return s.hp > pay && hasUnit && firstEmptyLane(s.board) >= 0;
      }
      case "EVENINGSTAR_COPY_GY_SPELL": {
        const pay = actAb.payHp || 3;
        const hasSpell = s.graveyard.some(g => g.type === "SPELL");
        return s.hp > pay && hasSpell;
      }
    }
    return false;
  }

  function useCreatureAct(duel, side, laneIdx) {
    if (!canUseCreatureAct(duel, side, laneIdx)) return false;
    const s = duel.sides[side];
    const opp = oppSide(side);
    const cr = s.board[laneIdx];
    const actAb = cr.card.abilities.find(a => a.trigger === "ACT");

    if (!BESPOKE_LUCIFER_SLUGS.has(cr.card.slug)) {
      cr.actUsedThisTurn = true;
      if (actAb.costMana) s.mana = Math.max(0, s.mana - actAb.costMana);
      if (actAb.action === "CHAOS_EMPEROR_NUKE") {
        s.hp -= 2;
        emit(duel, { type: "HERO_DAMAGE", side, amount: 2 });
      }
      addLog(duel, `${cardTitle(cr.card)} activated ACT!`);
      runGenericAbilities(duel, side, cr, laneIdx, ["ACT"], { card: cr.card });
      checkWin(duel);
      return true;
    }

    switch (actAb.action) {
      case "STEAL_MANA": {
        cr.actUsedThisTurn = true;
        s.manaStealUsedTurn = true;
        duel.sides[opp].mana = Math.max(0, duel.sides[opp].mana - 1);
        s.mana = Math.min(MAX_MANA_CAP, s.mana + 1);
        emit(duel, { type: "MANA_GAIN", side, amount: 1 });
        addLog(duel, `${cardTitle(cr.card)} drained 1 Mana from ${opp}!`);
        return true;
      }
      case "ACT_SELF_BUFF": {
        cr.actUsedThisTurn = true;
        s.mana -= (actAb.costMana || 1);
        const addA = actAb.atk || 2000;
        cr.tempAtkBonus += addA;
        emit(duel, { type: "BUFF", side, laneIdx, atk: addA, hp: 0 });
        addLog(duel, `${cardTitle(cr.card)} ACT: +${addA} ATK!`);
        return true;
      }
      case "ACT_REFRESH_ALLY": {
        cr.actUsedThisTurn = true;
        const allyIdx = s.board.findIndex((x, i) => x && i !== laneIdx && x.exhausted && !x.isSicksToken);
        if (allyIdx >= 0) {
          s.board[allyIdx].exhausted = false;
          s.board[allyIdx].rested = false;
          emit(duel, { type: "REFRESH", side, laneIdx: allyIdx });
          addLog(duel, `${cardTitle(cr.card)} refreshed ${cardTitle(s.board[allyIdx].card)}!`);
        }
        return true;
      }
      case "SACRIFICE_SHIELD_BUFF": {
        const arm = actAb.armor || 5;
        s.armor += arm;
        emit(duel, { type: "ARMOR_GAIN", side, amount: arm });
        destroyCreature(duel, side, laneIdx, true);
        const allyIdx = s.board.findIndex(x => x && !x.isSicksToken);
        if (allyIdx >= 0) {
          const addA = convertScaleDelta(actAb.atk || 5000, 1, getCardScale(s.board[allyIdx].card));
          s.board[allyIdx].tempAtkBonus += addA;
          emit(duel, { type: "BUFF", side, laneIdx: allyIdx, atk: addA, hp: 0 });
        }
        addLog(duel, `${cardTitle(cr.card)} sacrificed itself -> +${arm} Hero Armor & +5000 Ally ATK!`);
        return true;
      }
      case "MORNINGSTAR_MILL_HEAL": {
        cr.actUsedThisTurn = true;
        const allies = Math.max(1, s.board.filter(x => x && !x.isSicksToken).length);
        let milled = 0;
        for (let m = 0; m < allies && s.deck.length > 0; m++) {
          s.graveyard.push(s.deck.shift());
          milled++;
        }
        healHero(duel, side, milled * (actAb.healPerCard || 2));
        addLog(duel, `${cardTitle(cr.card)} milled ${milled} & healed +${milled * 2} HP!`);
        return true;
      }
      case "ACT_REWIND_SINGLE": {
        if (side === "player") {
          duel.pendingChoice = {
            kind: "DISCARD_AND_RUN",
            side,
            sourceLane: laneIdx,
            discardNeeded: 1,
            actKey: "REWIND_SINGLE",
            title_tr: "Rucifiel ACT: Atılacak 1 Kartı Seç (Rakip 1 birimi eline yollar)",
            title_en: "Rucifiel ACT: Pick 1 Card to Discard (Bounce 1 enemy unit)",
            options: s.hand.map((h, i) => ({ key: String(i), card: h.card })),
            optional: true,
          };
          return true;
        }
        cr.actUsedThisTurn = true;
        discardCardFromHand(duel, side, 0);
        bounceEnemyCreatures(duel, opp, 1, actAb.maxCost || 6);
        return true;
      }
      case "ACT_REWIND_ALL_BUFF": {
        if (side === "player") {
          duel.pendingChoice = {
            kind: "DISCARD_AND_RUN",
            side,
            sourceLane: laneIdx,
            discardNeeded: 1,
            actKey: "REWIND_ALL_BUFF",
            title_tr: "Rewind Time (Re:B): Atılacak 1 Kartı Seç (TÜM Rakip Sahayı Döndür & +5/+5)",
            title_en: "Rewind Time (Re:B): Pick 1 Card to Discard (Bounce ALL & +5/+5)",
            options: s.hand.map((h, i) => ({ key: String(i), card: h.card })),
            optional: true,
          };
          return true;
        }
        cr.actUsedThisTurn = true;
        discardCardFromHand(duel, side, 0);
        executeRewindAllBuff(duel, side);
        return true;
      }
      case "ACT_REWIND_ALL": {
        if (side === "player") {
          duel.pendingChoice = {
            kind: "DISCARD_AND_RUN",
            side,
            sourceLane: laneIdx,
            discardNeeded: Math.min(2, s.hand.length),
            actKey: "REWIND_ALL",
            title_tr: "Rewind Clock ACT: 2 Kart At -> TÜM Rakip Sahayı Eline Döndür",
            title_en: "Rewind Clock ACT: Discard -> Return ALL opposing field cards",
            options: s.hand.map((h, i) => ({ key: String(i), card: h.card })),
            optional: true,
          };
          return true;
        }
        cr.actUsedThisTurn = true;
        const dc = Math.min(2, s.hand.length);
        for (let k = 0; k < dc; k++) discardCardFromHand(duel, side, 0);
        bounceEnemyCreatures(duel, opp, 99, 99);
        return true;
      }
      case "QUICK_REVIVE_PAY_HP": {
        const optsList = [];
        s.hand.forEach((h, i) => { if (h.card.type === "CREATURE") optsList.push({ key: "H:" + i, card: h.card }); });
        s.graveyard.forEach((g, i) => { if (g.type === "CREATURE") optsList.push({ key: "G:" + i, card: g }); });
        if (optsList.length === 0) return false;
        if (side === "player") {
          duel.pendingChoice = {
            kind: "QUICK_REVIVE_PAY_HP",
            side,
            sourceLane: laneIdx,
            payHp: actAb.payHp || 3,
            title_tr: "İlk Karanlık Lordu AKT (3 Can Öde): El veya Mezarlıktan 1 Birim Dirilt",
            title_en: "First Darklord ACT (Pay 3 HP): Special Summon 1 Creature from Hand/GY",
            options: optsList,
            optional: true,
          };
          return true;
        }
        cr.actUsedThisTurn = true;
        s.hp -= (actAb.payHp || 3);
        optsList.sort((a, b) => b.card.cost - a.card.cost);
        executeRevivePick(duel, side, optsList[0].key);
        return true;
      }
      case "EVENINGSTAR_COPY_GY_SPELL": {
        const optsList = [];
        s.graveyard.forEach((g, i) => { if (g.type === "SPELL") optsList.push({ key: String(i), card: g }); });
        if (optsList.length === 0) return false;
        if (side === "player") {
          duel.pendingChoice = {
            kind: "COPY_GY_SPELL",
            side,
            sourceLane: laneIdx,
            payHp: actAb.payHp || 3,
            title_tr: "Eveningstar AKT (3 Can Öde): Mezarlıktan Kopyalanacak Büyüyü Seç",
            title_en: "Eveningstar ACT (Pay 3 HP): Choose GY Spell to Copy & Shuffle",
            options: optsList,
            optional: true,
          };
          return true;
        }
        cr.actUsedThisTurn = true;
        s.hp -= (actAb.payHp || 3);
        const sp = s.graveyard.splice(Number(optsList[0].key), 1)[0];
        resolveSpellEffect(duel, side, sp, null);
        s.deck.push(sp);
        s.deck = shuffle(s.deck);
        return true;
      }
    }
    return false;
  }

  function executeRewindAllBuff(duel, side) {
    const opp = oppSide(side);
    const s = duel.sides[side];
    bounceEnemyCreatures(duel, opp, 99, 99);
    for (let i = 0; i < MAX_BOARD; i++) {
      if (s.board[i] && s.board[i].card.faction === "BUDDYFIGHT") {
        s.board[i].tempAtkBonus += 5000;
        s.board[i].tempHpBonus += 5000;
        emit(duel, { type: "BUFF", side, laneIdx: i, atk: 5000, hp: 5000 });
      }
    }
    addLog(duel, `Rewind Time Re:B! Opposing field bounced & 72 Pillars gained +5000/+5000!`);
  }

  function executeRevivePick(duel, side, key) {
    const s = duel.sides[side];
    const [zone, idxStr] = key.split(":");
    const idx = Number(idxStr);
    let card = null;
    if (zone === "H" && s.hand[idx]) card = s.hand.splice(idx, 1)[0].card;
    else if (zone === "G" && s.graveyard[idx]) card = s.graveyard.splice(idx, 1)[0];
    if (card) summonCreatureDirect(duel, side, card, -1, { byEffect: true });
  }

  function resolvePendingChoice(duel, chosenKey) {
    const pc = duel.pendingChoice;
    if (!pc) return;
    duel.pendingChoice = null;
    if (chosenKey === null || chosenKey === undefined) return;

    const side = pc.side;
    const s = duel.sides[side];
    const opp = oppSide(side);

    if (pc.kind === "FREE_SUMMON_HAND") {
      const idx = Number(chosenKey);
      if (s.hand[idx]) {
        const card = s.hand.splice(idx, 1)[0].card;
        summonCreatureDirect(duel, side, card, -1, { byEffect: true });
      }
    } else if (pc.kind === "DISCARD_AND_RUN") {
      const idx = Number(chosenKey);
      if (!s.hand[idx]) return;
      const srcCr = s.board[pc.sourceLane];
      if (srcCr) srcCr.actUsedThisTurn = true;
      discardCardFromHand(duel, side, idx);
      if (pc.actKey === "REWIND_ALL" && pc.discardNeeded > 1 && s.hand.length > 0) {
        discardCardFromHand(duel, side, 0);
      }
      if (pc.actKey === "REWIND_SINGLE") bounceEnemyCreatures(duel, opp, 1, 6);
      else if (pc.actKey === "REWIND_ALL_BUFF") executeRewindAllBuff(duel, side);
      else if (pc.actKey === "REWIND_ALL") bounceEnemyCreatures(duel, opp, 99, 99);
    } else if (pc.kind === "QUICK_REVIVE_PAY_HP") {
      const srcCr = s.board[pc.sourceLane];
      if (srcCr) srcCr.actUsedThisTurn = true;
      s.hp -= (pc.payHp || 3);
      emit(duel, { type: "HERO_DAMAGE", side, amount: pc.payHp || 3 });
      executeRevivePick(duel, side, chosenKey);
    } else if (pc.kind === "COPY_GY_SPELL") {
      const idx = Number(chosenKey);
      if (!s.graveyard[idx]) return;
      const srcCr = s.board[pc.sourceLane];
      if (srcCr) srcCr.actUsedThisTurn = true;
      s.hp -= (pc.payHp || 3);
      emit(duel, { type: "HERO_DAMAGE", side, amount: pc.payHp || 3 });
      const sp = s.graveyard.splice(idx, 1)[0];
      resolveSpellEffect(duel, side, sp, null);
      s.deck.push(sp);
      s.deck = shuffle(s.deck);
      addLog(duel, `Eveningstar copied ${cardTitle(sp)} & shuffled it into deck!`);
    }
    checkWin(duel);
  }

  function maxAttacksFor(cr) {
    let max = 1;
    if (cr.keywords.has("DOUBLE_STRIKE")) max = Math.max(max, 2);
    if (cr.keywords.has("TRIPLE_STRIKE")) max = Math.max(max, 3);
    if (cr.keywords.has("QUAD_STRIKE")) max = Math.max(max, 4);
    max += (cr.extraAttacksThisTurn || 0);
    return max;
  }

  function canCreatureAttack(duel, side, laneIdx) {
    if (duel.winner || duel.phase !== "MAIN" || duel.activeSide !== side || duel.pendingChoice) return false;
    const cr = duel.sides[side].board[laneIdx];
    if (!cr || cr.frozen || cr.rested || cr.isSicksToken) return false;
    if (isSleepLocked(duel, side, cr)) return false;
    
    if (getEffectiveAtk(duel, side, cr) <= 0) return false;
    return cr.attackedCount < maxAttacksFor(cr);
  }

  function getValidAttackTargets(duel, side, laneIdx) {
    if (!canCreatureAttack(duel, side, laneIdx)) return [];
    const cr = duel.sides[side].board[laneIdx];
    const opp = oppSide(side);
    const eBoard = duel.sides[opp].board;
    const taunts = [];
    const allUnits = [];
    for (let i = 0; i < MAX_BOARD; i++) {
      if (eBoard[i]) {
        const tgt = { type: "CREATURE", side: opp, laneIdx: i };
        allUnits.push(tgt);
        if (eBoard[i].keywords.has("TAUNT") || eBoard[i].isSicksToken) taunts.push(tgt);
      }
    }
    if (taunts.length > 0 && !cr.keywords.has("UNBLOCKABLE")) return taunts;
    // Authentic Future Card Buddyfight rule: monster in CENTER [1] guards direct Hero attacks!
    const centerGuard = eBoard[1] !== null && !cr.keywords.has("UNBLOCKABLE");
    if (!centerGuard) {
      allUnits.push({ type: "HERO", side: opp });
    }
    return allUnits;
  }

  function runOnAttackTriggers(duel, side, attackerLane, target) {
    const s = duel.sides[side];
    if (window.ANIME_TRIAD && window.ANIME_TRIAD.dispatchAttack) {
      const cr = s.board[attackerLane];
      const opp = oppSide(side);
      const def = (target && typeof target.lane === 'number') ? duel.sides[opp].board[target.lane] : null;
      window.ANIME_TRIAD.dispatchAttack(cr, def, duel);
    }
    const opp = oppSide(side);
    const cr = s.board[attackerLane];
    if (!cr || cr.silenced) return;
    const card = cr.card;

    // CARDFIGHT!! VANGUARD DEAR DAYS AUTHENTIC MECHANICS
    if (card.faction === "VANGUARD" && cr.attackedCount === 0 && s.deck.length > 0) {
      const isVanguardUnit = (attackerLane === 1); // Center Circle is VANGUARD circle
      const atkVal = card.atk || 10000;
      const grade = atkVal >= 13000 ? 3 : (atkVal >= 10000 ? 2 : (atkVal >= 8000 ? 1 : 0));
      const driveCount = isVanguardUnit ? (grade >= 3 ? 2 : 1) : 0;

      if (driveCount > 0) {
        addLog(duel, `⚔️ [CARDFIGHT!! VANGUARD] ${isVanguardUnit ? "VANGUARD" : "REAR-GUARD"} ${cardTitle(card)} (Grade ${grade}) initiates ${driveCount > 1 ? "TWIN DRIVE CHECK!!" : "DRIVE CHECK!"}`);
        emit(duel, { type: "DRIVE_CHECK_START", side, driveCount, laneIdx: attackerLane, card });

        for (let d = 0; d < driveCount; d++) {
          if (s.deck.length === 0) break;
          const revealedCard = s.deck.shift();
          s.hand.push({ uid: nextUid(), card: revealedCard }); // Drive checked card goes to hand!
          addLog(duel, `🔍 [DRIVE CHECK #${d + 1}] Revealed: ${cardTitle(revealedCard)}!`);
          emit(duel, { type: "DRIVE_CHECK_REVEAL", side, driveIdx: d + 1, revealedCard });

          const kws = (revealedCard.keywords || []);
          const isOverTrigger = kws.includes("OVERTRIGGER");
          const isCritTrigger = kws.includes("DOUBLE_BREAKER") || kws.includes("PIERCING") || (revealedCard.crit && revealedCard.crit > 1);
          const isHealTrigger = (revealedCard.type === "SPELL" && revealedCard.name.toLowerCase().includes("heal")) || kws.includes("DIVINE_SHIELD");
          const isDrawTrigger = kws.includes("HASTE");

          if (isOverTrigger) {
            triggerOverTriggerEffect(duel, side, revealedCard, attackerLane);
          } else if (isCritTrigger) {
            addLog(duel, `⚡ [CRITICAL TRIGGER GET!] Power +10,000 & CRITICAL +1 to ${cardTitle(card)}!`);
            cr.tempAtk = (cr.tempAtk || 0) + 10000;
            cr.tempCrit = (cr.tempCrit || 0) + 1;
            emit(duel, { type: "BUFF", side, laneIdx: attackerLane, atk: 10000, hp: 0, text: "CRIT TRIGGER!" });
          } else if (isHealTrigger) {
            addLog(duel, `💖 [HEAL TRIGGER GET!] Power +10,000 & Healing Life Core!`);
            cr.tempAtk = (cr.tempAtk || 0) + 10000;
            s.hp = Math.min(MAX_LIFE, s.hp + 1);
            emit(duel, { type: "BUFF", side, laneIdx: attackerLane, atk: 10000, hp: 0, text: "HEAL TRIGGER!" });
            emit(duel, { type: "MANA_GAIN", side, amount: 1 });
          } else {
            // General Trigger Power Boost (+5000 / +10,000)
            const boost = 5000;
            addLog(duel, `🔥 [TRIGGER POWER!] +${boost} Power to ${cardTitle(card)}!`);
            cr.tempAtk = (cr.tempAtk || 0) + boost;
            emit(duel, { type: "BUFF", side, laneIdx: attackerLane, atk: boost, hp: 0, text: "+5000 POWER" });
          }
        }
      }
    }

    if (!BESPOKE_LUCIFER_SLUGS.has(card.slug)) {
      runGenericAbilities(duel, side, cr, attackerLane, ["ON_ATTACK", "ON_SUMMON_OR_ATTACK"], { target, card });
    }

    // Active Nexus / Field Artifacts trigger their ON_ATTACK abilities whenever an allied unit attacks!
    if (!cr.isSicksToken) {
      for (const art of getActiveArtifactEntries(duel, side)) {
        runGenericAbilities(duel, side, null, -1, ["ON_ATTACK"], {
          card: art.card,
          target: { type: "CREATURE", side, laneIdx: attackerLane },
        });
      }
    }

    if (!BESPOKE_LUCIFER_SLUGS.has(card.slug)) return;

    switch (card.slug) {
      case "bs_venu_lucifer": {
        if ((getArenaAtk(duel, side, cr) >= 7000 || s.graveyard.length >= 3) && s.hand.length > 0 && s.deck.length > 0) {
          discardCardFromHand(duel, side, 0);
          let found = null;
          while (s.deck.length > 0) {
            const top = s.deck.shift();
            if (top.type === "SPELL") { found = top; break; }
            s.graveyard.push(top);
          }
          if (found) {
            addLog(duel, `Venu-Lucifer Flash Cast: ${cardTitle(found)} FREE!`);
            emit(duel, { type: "SPELL_CAST", side, card: found, target: null });
            resolveSpellEffect(duel, side, found, null);
            s.graveyard.push(found);
          }
        }
        break;
      }
      case "bs_hellrouse_luciferd": {
        emitMechanicFx(duel, side, attackerLane, card, "CURSE_DEBUFF", { targetSide: opp, targetType: "ALL_ENEMIES", label: "ON ATTACK → -3000/-3000 ALL", color: "#c084fc" });
        for (let i = 0; i < MAX_BOARD; i++) {
          const eCr = duel.sides[opp].board[i];
          if (eCr) {
            const drop = convertScaleDelta(3000, 1, getCardScale(eCr.card));
            eCr.tempAtkBonus -= drop;
            eCr.turnDamage = (eCr.turnDamage || 0) + drop;
            if (getEffectiveDef(duel, opp, eCr) <= 0) destroyCreature(duel, opp, i);
          }
        }
        addLog(duel, `${cardTitle(card)} Level Suppression: all enemy units suffer -3000/-3000!`);
        break;
      }
      case "bs_chocodra_lucife": {
        if (!cr.chocodraUsed) {
          cr.chocodraUsed = true;
          emitMechanicFx(duel, side, attackerLane, card, "VOID_BANISH", { targetSide: opp, targetType: "ALL_ENEMIES", label: "OVERCOUNT → LOCK & WIPE BACKROW", color: "#a855f7" });
          for (let i = 0; i < MAX_BACKROW; i++) {
            if (duel.sides[opp].backrow[i]) {
              duel.sides[opp].graveyard.push(duel.sides[opp].backrow[i].card);
              duel.sides[opp].backrow[i] = null;
            }
          }
          for (const eCr of duel.sides[opp].board) {
            if (eCr) eCr.silenced = true;
          }
          addLog(duel, `Chocodra-Lucife Overcount Lock! Opposing Backrow destroyed & effects silenced!`);
        }
        break;
      }
      case "bs_kamen_rider_lucifer": {
        const exIdx = duel.sides[opp].board.findIndex(e => e && e.exhausted && !isCreatureWardProtected(duel, opp, e));
        if (exIdx >= 0) {
          emitMechanicFx(duel, side, attackerLane, card, "SLASH_CROSS", { targetSide: opp, targetLane: exIdx, targetType: "CREATURE", label: "ON ATTACK → DESTROY RESTED & DRAW 2", color: "#f43f5e" });
          destroyCreature(duel, opp, exIdx);
        } else {
          emitMechanicFx(duel, side, attackerLane, card, "RADAR_DRAW", { targetSide: side, targetType: "DECK", label: "ON ATTACK → DRAW 2", color: "#38bdf8" });
        }
        drawOne(duel, side);
        drawOne(duel, side);
        addLog(duel, `${cardTitle(card)} destroyed exhausted enemy & drew 2!`);
        break;
      }
      case "bs_kamen_rider_lucifer_2": {
        if (!cr.pressuredThisTurn && s.hand.length > 0) {
          cr.pressuredThisTurn = true;
          discardCardFromHand(duel, side, 0);
          drawOne(duel, side);
          drawOne(duel, side);
          coreStripOpp(duel, opp, 2);
          emitMechanicFx(duel, side, attackerLane, card, "ICE_FREEZE", { targetSide: opp, targetType: "ALL_ENEMIES", label: "ON ATTACK → CORE STRIP & DRAW 2", color: "#38bdf8" });
        }
        if (cr.attackedCount === 0) {
          if (duel.sides[opp].hand.length > 0) {
            discardCardFromHand(duel, opp, 0);
          } else {
            cr.extraAttacksThisTurn += 1;
            emit(duel, { type: "REFRESH", side, laneIdx: attackerLane });
            emitMechanicFx(duel, side, attackerLane, card, "LIGHTNING_REFRESH", { targetSide: side, targetLane: attackerLane, targetType: "CREATURE", label: "PRESSURE → REFRESH!", color: "#38bdf8" });
            addLog(duel, `${cardTitle(card)} Refreshes for a bonus attack!`);
          }
        }
        break;
      }
      case "vg_dudley_lucifer": {
        if (s.hp <= 15 || duel.turn >= 5) {
          const allyIdx = s.board.findIndex((x, i) => x && i !== attackerLane && !x.isSicksToken);
          const dIdx = s.deck.findIndex(d => d.type === "CREATURE");
          if (allyIdx >= 0 && dIdx >= 0) {
            s.graveyard.push(s.board[allyIdx].card);
            s.board[allyIdx] = null;
            const callC = s.deck.splice(dIdx, 1)[0];
            s.deck = shuffle(s.deck);
            const scT = getCardScale(callC);
            summonCreatureDirect(duel, side, callC, allyIdx, {
              byEffect: true,
              haste: true,
              atk: callC.atk + convertScaleDelta(5000, 1, scT),
              hp: (callC.def || callC.hp) + convertScaleDelta(2000, 1, scT),
            });
          }
        }
        break;
      }
      case "vg_dudley_lucifer_v": {
        const allyIdx = s.board.findIndex((x, i) => x && i !== attackerLane && !x.isSicksToken);
        if (s.mana >= 1 && allyIdx >= 0) {
          s.mana -= 1;
          s.graveyard.push(s.board[allyIdx].card);
          s.board[allyIdx] = null;
          drawOne(duel, side);
          const hIdx = s.hand.findIndex(h => h.card.type === "CREATURE");
          if (hIdx >= 0) {
            const callC = s.hand.splice(hIdx, 1)[0].card;
            const scT = getCardScale(callC);
            summonCreatureDirect(duel, side, callC, allyIdx, {
              byEffect: true,
              haste: true,
              atk: callC.atk + convertScaleDelta(5000, 1, scT),
              hp: (callC.def || callC.hp),
            });
          }
        }
        break;
      }
      case "vg_dudley_lucifer_zero": {
        const allyIdx = s.board.findIndex((x, i) => x && i !== attackerLane && !x.isSicksToken);
        if (s.mana >= 1 && allyIdx >= 0) {
          s.mana -= 1;
          s.deck.push(s.board[allyIdx].card);
          s.board[allyIdx] = null;
          s.deck = shuffle(s.deck);
          for (let k = 0; k < 2; k++) {
            const dIdx = s.deck.findIndex(d => d.type === "CREATURE");
            if (dIdx >= 0 && firstEmptyLane(s.board) >= 0) {
              const callC = s.deck.splice(dIdx, 1)[0];
              const scT = getCardScale(callC);
              summonCreatureDirect(duel, side, callC, -1, {
                byEffect: true,
                haste: true,
                atk: callC.atk + convertScaleDelta(3000, 1, scT),
                hp: (callC.def || callC.hp),
              });
            }
          }
        }
        break;
      }
      case "vg_lost_sicks_lucifer": {
        summonOppSicksToken(duel, opp);
        break;
      }
      case "dm_lulu_and_lucifer": {
        const eIdx = duel.sides[opp].board.findIndex(e => e && !e.frozen && !isCreatureWardProtected(duel, opp, e));
        if (eIdx >= 0) {
          duel.sides[opp].board[eIdx].frozen = true;
          duel.sides[opp].board[eIdx].rested = true;
          emit(duel, { type: "FREEZE", side: opp, laneIdx: eIdx });
          addLog(duel, `Lulu & Lucifer tapped/froze ${cardTitle(duel.sides[opp].board[eIdx].card)}!`);
        }
        break;
      }
      case "dm_black_lucifer_demons_birth": {
        if (cr.soulCount >= 3 && s.meteorburnLockTurns <= 0) {
          cr.soulCount -= 3;
          s.meteorburnLockTurns = 1;
          emit(duel, { type: "BUFF", side, laneIdx: attackerLane, atk: 0, hp: 0 });
          addLog(duel, `MEGA METEORBURN 3 ARMED! Opposing summoned creatures will be DESTROYED until next turn!`);
        }
        break;
      }
    }
  }

  function attackTarget(duel, side, attackerLane, target) {
    if (!canCreatureAttack(duel, side, attackerLane)) return false;
    const valid = getValidAttackTargets(duel, side, attackerLane);
    const ok = valid.some(t => t.type === target.type && t.side === target.side && (t.type === "HERO" || t.laneIdx === target.laneIdx));
    if (!ok) return false;

    const s = duel.sides[side];
    const opp = oppSide(side);
    const cr = s.board[attackerLane];
    const enteringAtk = duel.step !== "ATTACK";
    duel.step = "ATTACK";
    if (enteringAtk) {
      triggerStepNexuses(duel, side, "ATTACK_STEP");
    }

    
    // [RULE_INTERPRETER] Trigger unique card attack mechanics
    if (typeof window !== "undefined" && window.RULE_INTERPRETER && cr && cr.card) {
      window.RULE_INTERPRETER.onAttack(duel, side, cr, target);
    }
emit(duel, { type: "ATTACK_START", side, laneIdx: attackerLane, target, card: cr.card });
    checkOppTrapOnAttack(duel, side, attackerLane);

    // If trap destroyed or bounced attacker before impact, abort cleanly
    if (!s.board[attackerLane] || s.board[attackerLane] !== cr || cr.frozen) {
      checkWin(duel);
      return true;
    }

    runOnAttackTriggers(duel, side, attackerLane, target);
    if (!s.board[attackerLane]) {
      checkWin(duel);
      return true;
    }

    cr.attackedCount += 1;
    if (cr.attackedCount >= maxAttacksFor(cr)) {
      cr.exhausted = true;
      cr.rested = true;
    }

    const atkVal = getEffectiveAtk(duel, side, cr);
    const critVal = getEffectiveCrit(duel, side, cr);
    const attArenaAtk = getArenaAtk(duel, side, cr);

    // Auto Intercept / Blocker / Guard: if opponent has a Standing high-DEF unit with Intercept/Block/Guard mechanics,
    // it automatically steps in front of Hero attacks or weaker teammates (unless attacker is UNBLOCKABLE)!
    if (!cr.silenced && !cr.keywords.has("UNBLOCKABLE")) {
      const oppBoard = duel.sides[opp].board;
      const origTargetDef = (target.type === "CREATURE" && oppBoard[target.laneIdx])
        ? getArenaDef(duel, opp, oppBoard[target.laneIdx])
        : -1;
      const origHasGuard = (target.type === "CREATURE" && oppBoard[target.laneIdx])
        ? (oppBoard[target.laneIdx].keywords.has("TAUNT") || cardHasInterceptOrGuard(oppBoard[target.laneIdx].card))
        : false;
      let bestBlockerLane = -1;
      let bestBlockerDef = -1;
      for (let bi = 0; bi < MAX_BOARD; bi++) {
        if (target.type === "CREATURE" && bi === target.laneIdx) continue;
        const blk = oppBoard[bi];
        if (!blk || blk.silenced || blk.frozen || blk.rested || blk.exhausted) continue;
        if (!blk.keywords.has("TAUNT") && !cardHasInterceptOrGuard(blk.card)) continue;
        const blkDef = getArenaDef(duel, opp, blk);
        const isHigherGuard = blkDef > attArenaAtk || (target.type === "CREATURE" && !origHasGuard && blkDef > origTargetDef) || target.type === "HERO";
        if (isHigherGuard && blkDef > bestBlockerDef) {
          bestBlockerDef = blkDef;
          bestBlockerLane = bi;
        }
      }
      if (bestBlockerLane >= 0) {
        const blk = oppBoard[bestBlockerLane];
        blk.rested = true;
        blk.exhausted = true;
        target = { type: "CREATURE", side: opp, laneIdx: bestBlockerLane };
        emit(duel, {
          type: "INTERCEPT_BLOCK",
          side: opp,
          laneIdx: bestBlockerLane,
          attackerSide: side,
          attackerLane,
          card: blk.card,
          attackerCard: cr.card,
        });
        addLog(duel, `🛡 AUTO INTERCEPT / GUARD! ${cardTitle(blk.card)} (🛡${getEffectiveDef(duel, opp, blk)}) otomatik blokladı!`);
      }
    }

    if (target.type === "HERO") {
      // Auto Hand Guard: triggers if opponent holds a GUARD_STRIKE / Intercept / Guard card in hand (1/turn)
      let blockedByGuard = 0;
      const oppState = duel.sides[opp];
      if (!oppState.guardStrikeUsedTurn) {
        const gsEntry = oppState.hand.find(h => (h.card.keywords || []).includes("GUARD_STRIKE"))
          || oppState.hand.find(h => cardHasInterceptOrGuard(h.card));
        if (gsEntry) {
          oppState.guardStrikeUsedTurn = true;
          blockedByGuard = (gsEntry.card.keywords || []).includes("GUARD_STRIKE") ? 2 : 1;
          emit(duel, { type: "GUARD_BLOCK", side: opp, card: gsEntry.card, amount: blockedByGuard });
          addLog(duel, `🛡 AUTO GUARD! ${cardTitle(gsEntry.card)} ${opp.toUpperCase()} hasarını ${blockedByGuard} azalttı!`);
        }
      }
      const totalHeroDmg = Math.max(0, critVal - blockedByGuard);
      emit(duel, {
        type: "ATTACK_CLASH",
        side,
        laneIdx: attackerLane,
        target,
        card: cr.card,
        attAtk: atkVal,
        attCrit: totalHeroDmg,
        attackerWon: true,
        blocked: totalHeroDmg === 0,
      });
      addLog(duel, `${cardTitle(cr.card)} (${atkVal} ATK / ★${critVal} CRIT) hit ${opp.toUpperCase()} Hero for ${totalHeroDmg} Life!`);
      if (totalHeroDmg > 0) {
        damageHero(duel, opp, totalHeroDmg);
        if (!cr.silenced && cr.keywords.has("LIFESTEAL")) healHero(duel, side, totalHeroDmg);
      }
    } else {
      const def = duel.sides[opp].board[target.laneIdx];
      if (def) {
        const defAtkNative = getEffectiveAtk(duel, opp, def);
        const defDefNative = getEffectiveDef(duel, opp, def);
        const attArenaDef = getArenaDef(duel, side, cr);
        const defArenaAtk = getArenaAtk(duel, opp, def);
        const defArenaDef = getArenaDef(duel, opp, def);
        const defStanding = !def.exhausted && !def.rested;
        const attackerBreaks = attArenaAtk >= defArenaDef;
        const counterBreaks = attackerBreaks && defStanding && defArenaAtk >= attArenaDef;

        emit(duel, {
          type: "ATTACK_CLASH",
          side,
          laneIdx: attackerLane,
          target,
          card: cr.card,
          defCard: def.card,
          attAtk: atkVal,
          attDef: getEffectiveDef(duel, side, cr),
          defAtk: defAtkNative,
          defDef: defDefNative,
          attCrit: critVal,
          targetStanding: defStanding,
          attackerWon: attackerBreaks,
          counterWon: counterBreaks,
          blocked: !attackerBreaks,
        });

        addLog(duel, `${cardTitle(cr.card)} (⚔${atkVal}) vs ${cardTitle(def.card)} (${defStanding ? "Standing" : "Rested"} ⚔${defAtkNative} / 🛡${defDefNative})!`);

        if (attackerBreaks) {
          // Offensive break succeeds!
          breakCreatureInBattle(duel, opp, target.laneIdx);
          if (!duel.sides[opp].board[target.laneIdx]) {
            if (s.board[attackerLane] === cr && !cr.silenced) {
              runGenericAbilities(duel, side, cr, attackerLane, ["ON_KILL"], { card: cr.card });
            }
            if (cr.keywords.has("PIERCING")) {
              addLog(duel, `PIERCING! ${cardTitle(cr.card)} deals ${critVal} breakthrough Life damage!`);
              damageHero(duel, opp, critVal);
            }
            if (!cr.silenced && cr.keywords.has("LIFESTEAL")) {
              healHero(duel, side, critVal);
            }
          }
          // Mutual counter-clash if a Standing defender also matched attacker's DEF
          if (counterBreaks && s.board[attackerLane] === cr) {
            addLog(duel, `⚔ COUNTER-CLASH! Standing ${cardTitle(def.card)} breaks ${cardTitle(cr.card)}!`);
            breakCreatureInBattle(duel, side, attackerLane);
          }
          // Defender's Curse (呪撃) triggers even when destroyed in battle
          if (!duel.sides[opp].board[target.laneIdx] && !def.silenced && (def.keywords.has("CURSE") || def.keywords.has("CURSE_BURN"))) {
            if (s.board[attackerLane] === cr && !isCreatureWardProtected(duel, side, cr)) {
              addLog(duel, `☠ CURSE (呪撃)! ${cardTitle(def.card)} dragged ${cardTitle(cr.card)} down in battle!`);
              destroyCreature(duel, side, attackerLane);
              if (def.keywords.has("CURSE_BURN")) damageHero(duel, side, 1);
            }
          }
        } else {
          // New Rule: Lower-power attacker hitting a higher-power defender loses 2/3 of its own HP/DEF;
          // when its remaining HP/DEF hits 0, the card breaks!
          emit(duel, { type: "SHIELD_BREAK", side: opp, laneIdx: target.laneIdx });
          const attMaxHp = getEffectiveMaxHp(duel, side, cr);
          const recoilDmg = Math.max(1, Math.ceil((attMaxHp * 2) / 3));
          cr.battleDamage = (cr.battleDamage || 0) + recoilDmg;
          const remDef = getEffectiveDef(duel, side, cr);
          emit(duel, {
            type: "RECOIL_2_3",
            side,
            laneIdx: attackerLane,
            amount: recoilDmg,
            remaining: remDef,
            broken: remDef <= 0,
          });
          addLog(duel, `💥 DÜŞÜK GÜÇ GERİ TEPMESİ (-2/3)! ${cardTitle(cr.card)} kendi canının 2/3'ünü (-${recoilDmg}) kaybetti! Kalan: 🛡${remDef}`);
          if (remDef <= 0) {
            addLog(duel, `💔 PUAN SIFIR! ${cardTitle(cr.card)} kırıldı!`);
            destroyCreature(duel, side, attackerLane);
          }
          // Battle Spirits Purple signature Curse (呪撃 / 呪滅撃) destroys the opposing blocker/defender!
          if (!cr.silenced && (cr.keywords.has("CURSE") || cr.keywords.has("CURSE_BURN"))) {
            const curDef = duel.sides[opp].board[target.laneIdx];
            if (curDef && !isCreatureWardProtected(duel, opp, curDef)) {
              addLog(duel, `☠ LANET (呪撃)! ${cardTitle(cr.card)} savaşta ${cardTitle(curDef.card)}'i lanetleyerek yok etti!`);
              destroyCreature(duel, opp, target.laneIdx);
              if (cr.keywords.has("CURSE_BURN")) {
                addLog(duel, `💀 LANET YAKIMI (呪滅撃)! Rakibe 1 Can hasarı!`);
                damageHero(duel, opp, 1);
              }
            }
          }
        }
      }
    }

    checkWin(duel);
    return true;
  }

  function breakCreatureInBattle(duel, side, laneIdx) {
    const cr = duel.sides[side].board[laneIdx];
    if (!cr) return;
    if (cr.divineShield) {
      cr.divineShield = false;
      emit(duel, { type: "SHIELD_BREAK", side, laneIdx });
      addLog(duel, `🛡 SHIELD! ${cardTitle(cr.card)} negated battle destruction!`);
      return;
    }
    emit(duel, { type: "CREATURE_DAMAGE", side, laneIdx, amount: getEffectiveDef(duel, side, cr) });
    destroyCreature(duel, side, laneIdx);
  }

  function damageCreature(duel, side, laneIdx, amount) {
    const cr = duel.sides[side].board[laneIdx];
    if (!cr || amount <= 0) return;
    if (cr.divineShield) {
      cr.divineShield = false;
      emit(duel, { type: "SHIELD_BREAK", side, laneIdx });
      return;
    }
    cr.turnDamage = (cr.turnDamage || 0) + amount;
    emit(duel, { type: "CREATURE_DAMAGE", side, laneIdx, amount });
    if (getEffectiveDef(duel, side, cr) <= 0) {
      destroyCreature(duel, side, laneIdx);
    }
  }


// CROSSOVER EGG & AVIAN BIRD EVOLUTION SYSTEM (Universal Battle Spirits, Buddyfight, Yu-Gi-Oh!, Beyblade)
  function canEvolveEgg(duel, side, laneIdx) {
    if (!duel || duel.winner || duel.activeSide !== side) return false;
    const s = duel.sides[side];
    const cr = s.board[laneIdx];
    if (!cr || cr.silenced) return false;
    const isEgg = cr.card.isEggCard || (cr.card.name && /egg|yumurta|cocoon|chrysalis|tamago/i.test(cr.card.name));
    if (!isEgg) return false;

    // Strict Evolution Conditions:
    // 1) Player has at least 2 Mana/Core to break the shell, OR
    // 2) Egg successfully incubated on field (survived at least 1 turn), OR
    // 3) An allied Bird/Avian/Winged creature is already present to hatch it!
    const hasMana = s.mana >= 2;
    const incubated = (cr.summonTurn !== undefined && duel.turn > cr.summonTurn);
    const hasAlliedBird = s.board.some((otherCr, idx) => {
      if (!otherCr || idx === laneIdx) return false;
      return otherCr.card.isBirdCard || /bird|avian|phoenix|kuş|eagle|hawk|falcon|winged/i.test(otherCr.card.name || "");
    });

    return hasMana || incubated || hasAlliedBird;
  }

  function evolveEggCreature(duel, side, laneIdx) {
    if (!canEvolveEgg(duel, side, laneIdx)) return false;
    const s = duel.sides[side];
    const cr = s.board[laneIdx];
    if (!cr) return false;

    // Deduct cost if mana available
    if (s.mana >= 2) s.mana -= 2;

    // DYNAMIC HAND-FUSION / SPECIFIC BIRD EVOLUTION:
    // If the player holds an Avian / Bird card in HAND, hatch into that EXACT card from hand!
    let chosenTitan = null;
    let handIdx = -1;

    for (let i = 0; i < s.hand.length; i++) {
      const hCard = s.hand[i].card;
      if (hCard.isBirdCard || /bird|phoenix|dranzer|eagle|falcon|suzaku|avian|kuş|harpie|simorgh|adler|soaring|winged/i.test(hCard.name || "")) {
        chosenTitan = hCard;
        handIdx = i;
        break;
      }
    }

    if (chosenTitan && handIdx >= 0) {
      // Consume from hand and evolve directly into it!
      s.hand.splice(handIdx, 1);
      addLog(duel, window.I18N && window.I18N.lang === "tr"
        ? `🪶 [ELDEN EVRİM] Elindeki ${chosenTitan.name} yumurtadan fırlayarak evrimleşti!`
        : `🪶 [HAND EVOLUTION] Hatched into ${chosenTitan.name} directly from your hand!`);
    } else {
      // If no bird in hand, search deck/graveyard
      const deckBirds = s.deck.filter(c => c.isBirdCard);
      if (deckBirds.length > 0) {
        chosenTitan = deckBirds[Math.floor(Math.random() * deckBirds.length)];
        const dIdx = s.deck.indexOf(chosenTitan);
        if (dIdx >= 0) s.deck.splice(dIdx, 1);
      } else {
        // Fallback: draw from 1,070+ global bird database
        const pool = (window.CARDS || []).filter(c => c.isBirdCard && !c.isEggCard);
        chosenTitan = (pool.length > 0) ? pool[Math.floor(Math.random() * pool.length)] : {
          id: "titan_phoenix_rebirth", name: "Vermilion Phoenix Emperor", type: "CREATURE", atk: 12500, def: 10500, rarity: "MYTHIC"
        };
      }
    }

    const sc = getCardScale(chosenTitan);
    const newAtk = Math.max(8000, ((chosenTitan.atk || 0) * sc) || 12000);
    const newDef = Math.max(7000, (((chosenTitan.def !== undefined ? chosenTitan.def : chosenTitan.hp) || 0) * sc) || 10000);

    cr.card = chosenTitan;
    cr.baseAtk = newAtk;
    cr.currentAtk = newAtk;
    cr.baseDef = newDef;
    cr.currentDef = newDef;
    cr.didReincarnate = false;
    cr.isEvolvedTitan = true;

    // Transfer Mega Evolution Keywords (DOUBLE_STRIKE, PIERCING, UNBLOCKABLE)
    cr.card.keywords = Array.from(new Set([...(cr.card.keywords || []), "DOUBLE_STRIKE", "PIERCING"]));

    // Universal Bird Synergy: All friendly birds on board gain +2500 ATK and +1500 DEF!
    let boostedBirdsCount = 0;
    s.board.forEach((otherCr, idx) => {
      if (otherCr && idx !== laneIdx) {
        const isB = otherCr.card.isBirdCard || /bird|phoenix|kuş|eagle|hawk|falcon|dranzer|avian|winged/i.test(otherCr.card.name || "");
        if (isB) {
          otherCr.currentAtk = (otherCr.currentAtk || otherCr.baseAtk) + 2500;
          otherCr.currentDef = (otherCr.currentDef || otherCr.baseDef) + 1500;
          boostedBirdsCount++;
        }
      }
    });

    addLog(duel, window.I18N && window.I18N.lang === "tr"
      ? `🥚✨ [YUMURTA EVRİMİ] Kuluçka tamamlandı! Yumurta çatladı ve [${chosenTitan.universe}] ${chosenTitan.name} olarak evrimleşti! (⚔${newAtk} / 🛡${newDef}) ${boostedBirdsCount > 0 ? `+${boostedBirdsCount} Kuşa +2500 ATK pompalandı!` : ""}`
      : `🥚✨ [EGG EVOLUTION] Incubation complete! The Egg hatched and evolved into [${chosenTitan.universe}] ${chosenTitan.name}! (⚔${newAtk} / 🛡${newDef})`);

    emit(duel, { type: "EGG_EVOLUTION_BURST", side, laneIdx, evolvedCard: chosenTitan });
    checkWin(duel);
    return true;
  }

  function destroyCreature(duel, side, laneIdx, sacrificed = false) {
    const s = duel.sides[side];
    const cr = s.board[laneIdx];
    if (!cr) return;

    if (!sacrificed && cr.soulCount > 0 && cr.keywords.has("SOULGUARD")) {
      cr.soulCount -= 1;
      cr.turnDamage = 0;
      cr.battleDamage = 0;
      cr.hp = cr.def !== undefined ? cr.def : cr.maxHp;
      emit(duel, { type: "SHIELD_BREAK", side, laneIdx });
      addLog(duel, `SOULGUARD! ${cardTitle(cr.card)} sheds 1 Soul and survives (${cr.soulCount} left)!`);
      return;
    }

    if (!sacrificed && cr.card.slug === "dm_black_lucifer_sorcerer" && !cr.replaceUsed) {
      const gyIdx = s.graveyard.findIndex(g => g.type === "CREATURE");
      if (gyIdx >= 0) {
        cr.replaceUsed = true;
        cr.turnDamage = 0;
        cr.battleDamage = 0;
        const salvaged = s.graveyard.splice(gyIdx, 1)[0];
        if (s.hand.length < MAX_HAND) s.hand.push({ uid: nextUid(), card: salvaged });
        emit(duel, { type: "HEAL", side, laneIdx, amount: cr.def || 2000 });
        addLog(duel, `BLACK LUCIFER REPLACEMENT! Returned ${cardTitle(salvaged)} from GY to survive!`);
        return;
      }
    }

    if (cr.hasSoulCore) {
      cr.hasSoulCore = false;
      s.soulCoreOn = "trash";
    }
    s.board[laneIdx] = null;
    if (!cr.isSicksToken && !cr.isEnemyToken && !cr.isGenericToken) {
      s.graveyard.push(cr.card);
    }
    emit(duel, { type: "CREATURE_DEATH", side, laneIdx, card: cr.card });

    // REINCARNATION FROM GRAVEYARD TO BATTLEFIELD:
    const kws = cr.card.keywords || [];
    const hasReinc = kws.includes("REINCARNATION") || !!cr.card.reincarnationTheme || 
      (cr.card.effect && (cr.card.effect.includes("Reenkarnasyon") || cr.card.effect.includes("küllerinden") || cr.card.effect.includes("Mezarlıktan")));

    if (!sacrificed && hasReinc && !cr.didReincarnate) {
      cr.didReincarnate = true;
      setTimeout(() => {
        if (!duel.winner && s.board[laneIdx] === null) {
          const gyPos = s.graveyard.indexOf(cr.card);
          if (gyPos >= 0) s.graveyard.splice(gyPos, 1);

          const reborn = {
            uid: nextUid(),
            card: cr.card,
            baseAtk: Math.floor((cr.baseAtk || 5000) * 1.15),
            currentAtk: Math.floor((cr.baseAtk || 5000) * 1.15),
            baseDef: Math.floor((cr.baseDef || 5000) * 1.0),
            currentDef: Math.floor((cr.baseDef || 5000) * 1.0),
            level: cr.level || 1,
            cores: cr.cores || 1,
            hasSoulCore: false,
            rested: false,
            standby: false,
            silenced: false,
            summonTurn: duel.turn,
            attacksThisTurn: 0,
            didReincarnate: true,
            equippedItems: cr.equippedItems || []
          };
          s.board[laneIdx] = reborn;

          addLog(duel, window.I18N && window.I18N.lang === "tr"
            ? `🔥 [REENKARNASYON] ${cr.card.name} mezarlıktan küllerinden dirilerek sahaya geri döndü! (+%15 Güç)`
            : `🔥 [REINCARNATION] ${cr.card.name} resurrected from the Graveyard with +15% Power!`);

          emit(duel, { type: "CARD_REINCARNATION_REVIVE", side, laneIdx, card: cr.card });
        }
      }, 500);
    }

    if (cr.silenced) return;

    // Active Nexus / Field Artifacts trigger their ON_DEATH abilities when an allied unit falls!
    for (const art of getActiveArtifactEntries(duel, side)) {
      runGenericAbilities(duel, side, null, -1, ["ON_DEATH"], { card: art.card });
    }

    if (!BESPOKE_LUCIFER_SLUGS.has(cr.card.slug)) {
      runGenericAbilities(duel, side, null, -1, ["ON_DEATH"], { card: cr.card });
      return;
    }

    if (cr.card.slug === "bf_rockin_teacher_rucifiel") {
      s.mana = Math.min(MAX_MANA_CAP, s.mana + 2);
      healHero(duel, side, 3);
      emit(duel, { type: "MANA_GAIN", side, amount: 2 });
      addLog(duel, `${cardTitle(cr.card)} On-Destroy -> +2 Mana & +3 HP!`);
    } else if (cr.card.slug === "dm_dark_lucifer_gunman") {
      let count = 0;
      for (let g = s.graveyard.length - 1; g >= 0 && count < 2; g--) {
        if (s.graveyard[g].type === "CREATURE" && s.graveyard[g] !== cr.card && s.hand.length < MAX_HAND) {
          s.hand.push({ uid: nextUid(), card: s.graveyard.splice(g, 1)[0] });
          count++;
        }
      }
      if (count > 0) addLog(duel, `${cardTitle(cr.card)} salvaged ${count} creature(s) from GY to hand!`);
    } else if (cr.card.slug === "vg_seven_sisters_lucifer_pride" && !sacrificed) {
      s.armor += 4;
      emit(duel, { type: "ARMOR_GAIN", side, amount: 4 });
    }
  }

  function damageHero(duel, side, amount, fromFatigue = false) {
    if (amount <= 0) return;
    const s = duel.sides[side];
    let rem = amount;
    if (s.armor > 0) {
      const blocked = Math.min(s.armor, rem);
      s.armor -= blocked;
      rem -= blocked;
    }
    if (rem > 0) {
      s.hp -= rem;
      if (side === "ai" && window.APP_STATE) {
        window.APP_STATE.stats.damageDealt += rem;
      }
      emit(duel, { type: "HERO_DAMAGE", side, amount: rem });

      if (!fromFatigue && duel.activeSide !== side) {
        // 1) Active Nexus "When your life is reduced" triggers (e.g. The Fruit of Life)
        for (const art of getActiveArtifactEntries(duel, side)) {
          const artLaws = parseCardLaws(art.card);
          if (!artLaws.onLifeReduced) continue;
          if (artLaws.lv2OnlyText && art.level < 2) {
            addLog(duel, `⏳ [Lv1 NEXUS] ${cardTitle(art.card)} needs Lv2 (2+💎) to trigger on Life Reduced!`);
            continue;
          }
          const coreGain = art.level >= 2 ? 2 : 1;
          s.mana = Math.min(MAX_MANA_CAP, s.mana + coreGain);
          emit(duel, { type: "CORE_STEP", side, amount: coreGain, totalCores: s.mana });
          emitMechanicFx(duel, side, -1, art.card, "CORE_SURGE", { targetSide: side, targetType: "RESERVE", label: `⚙ NEXUS LIFE REDUCED +${coreGain}💎`, color: "#2dd4bf" });
          addLog(duel, `⚙️ [Lv${art.level} NEXUS • LIFE REDUCED] ${cardTitle(art.card)} added +${coreGain} Core from Void!`);
        }

        // 2) Set Shield Trigger OR Life-Reduced Burst triggers
        const brIdx = s.backrow.findIndex(b => {
          if (!b || !b.faceDown) return false;
          const bLaws = parseCardLaws(b.card);
          const isLifeTrig = (b.card.keywords || []).includes("SHIELD_TRIGGER") || b.card.slug === "dm_lucifer_spell" || bLaws.burstWhen === "LIFE_REDUCED";
          if (!isLifeTrig) return false;
          return evaluateCardConditions(duel, side, b.card, { mode: "TRIGGER_LIFE" }).ok;
        });
        if (brIdx >= 0) {
          const trig = s.backrow[brIdx];
          s.backrow[brIdx] = null;
          if (side === "player" && window.APP_STATE) window.APP_STATE.stats.trapsTriggered += 1;
          const isShieldTrig = (trig.card.keywords || []).includes("SHIELD_TRIGGER") || trig.card.slug === "dm_lucifer_spell";
          emit(duel, { type: isShieldTrig ? "SHIELD_TRIGGER_CUTIN" : "BURST_CUTIN", side, slotIdx: brIdx, card: trig.card });
          if (trig.card.slug === "dm_lucifer_spell") {
            s.graveyard.push(trig.card);
            duel.turnSkipRequested = true;
            addLog(duel, `SHIELD TRIGGER: LUCIFER! Opponent's remaining turn is SKIPPED!`);
          } else if (trig.card.type === "CREATURE") {
            addLog(duel, `💥 LIFE BURST! ${cardTitle(trig.card)} enters FREE!`);
            if (!summonCreatureDirect(duel, side, trig.card, -1, { byEffect: true, haste: false })) {
              s.graveyard.push(trig.card);
            }
          } else {
            addLog(duel, `💥 LIFE BURST! ${cardTitle(trig.card)} casts FREE!`);
            resolveSpellEffect(duel, side, trig.card, null);
            s.graveyard.push(trig.card);
          }
        }
      }
    }
    checkWin(duel);
  }

  function healHero(duel, side, amount) {
    if (amount <= 0) return;
    const s = duel.sides[side];
    const before = s.hp;
    s.hp = Math.min(s.maxHp, s.hp + amount);
    if (s.hp > before) {
      emit(duel, { type: "HERO_HEAL", side, amount: s.hp - before });
    }
  }

  function checkWin(duel) {
    if (duel.winner) return;
    if (duel.sides.ai.hp <= 0) {
      if (!duel.colossusBossAwakened && window.FASHION_ENGINE) {
        window.FASHION_ENGINE.checkColossusBossAwakening(duel);
        return;
      }
      duel.winner = "player";
      duel.phase = "GAMEOVER";
      emit(duel, { type: "GAMEOVER", winner: "player" });
    } else if (duel.sides.player.hp <= 0) {
      duel.winner = "ai";
      duel.phase = "GAMEOVER";
      emit(duel, { type: "GAMEOVER", winner: "ai" });
    }
  }

  function endTurn(duel) {
    if (duel.winner || duel.phase !== "MAIN") return;
    duel.pendingChoice = null;
    duel.turnSkipRequested = false;
    duel.canRedrawTurn1 = false;

    const prev = duel.activeSide;
    duel.step = "END";
    for (let i = 0; i < MAX_BOARD; i++) {
      const cr = duel.sides[prev].board[i];
      if (cr) {
        if (!cr.silenced && !BESPOKE_LUCIFER_SLUGS.has(cr.card.slug)) {
          runGenericAbilities(duel, prev, cr, i, ["ON_TURN_END"], { card: cr.card });
        }
        cr.frozen = false;
        cr.tempAtkBonus = 0;
        cr.tempHpBonus = 0;
        cr.turnDamage = 0;
        cr.extraAttacksThisTurn = 0;
        cr.rebellionUsedThisTurn = false;
        cr.pressuredThisTurn = false;
        cr.refreshUsedThisTurn = false;
      }
      const oppCr = duel.sides[oppSide(prev)].board[i];
      if (oppCr) {
        oppCr.turnDamage = 0;
        oppCr.tempAtkBonus = 0;
        oppCr.tempHpBonus = 0;
      }
    }

    const next = oppSide(prev);
    duel.activeSide = next;
    if (next === "player") duel.turn += 1;

    const ns = duel.sides[next];
    ns.meteorburnLockTurns = 0;
    ns.castWardTurns = Math.max(0, (ns.castWardTurns || 0) - 1);
    ns.manaStealUsedTurn = false;
    ns.guardStrikeUsedTurn = false;
    ns.chargedThisTurn = false;
    if (ns.soulCoreOn === "trash") ns.soulCoreOn = "reserve";
    ns.maxMana = Math.min(MAX_MANA_CAP, ns.maxMana + 1);
    ns.mana = ns.maxMana;
    emit(duel, { type: "CORE_STEP", side: next, amount: 1, totalCores: ns.mana });

    for (const br of ns.backrow) {
      if (br) br.actUsedThisTurn = false;
    }
    for (const dom of (ns.activeDomains || [])) {
      if (dom) dom.actUsedThisTurn = false;
    }

    // Active Nexus / Field Domains trigger Start-of-Turn blessings & board pulses!
    for (const art of getActiveArtifactEntries(duel, next)) {
      const firedStart = runGenericAbilities(duel, next, null, -1, ["ON_TURN_START", "ON_TURN_END"], { card: art.card });
      if (!firedStart) {
        // Persistent board pulse: grant +500/+500 permanent growth to all standing allies
        for (let i = 0; i < MAX_BOARD; i++) {
          const ally = ns.board[i];
          if (ally && !ally.isSicksToken) {
            const gVal = convertScaleDelta(500, 1, getCardScale(ally.card));
            ally.atk += gVal;
            ally.def += gVal;
            ally.hp += gVal;
            ally.maxHp += gVal;
            emit(duel, { type: "BUFF", side: next, laneIdx: i, atk: gVal, hp: gVal });
          }
        }
      }
    }

    let stoodAny = false;
    for (let i = 0; i < MAX_BOARD; i++) {
      const cr = ns.board[i];
      if (cr) {
        if (cr.rested || cr.exhausted) stoodAny = true;
        cr.exhausted = false;
        cr.rested = false;
        cr.movedThisTurn = false;
        cr.attackedCount = 0;
        cr.actUsedThisTurn = false;
        if (!cr.silenced && cr.card.slug === "dm_black_lucifer_demons_birth") {
          tuckSoulCards(duel, next, cr, 2);
        } else if (!cr.silenced && !BESPOKE_LUCIFER_SLUGS.has(cr.card.slug)) {
          runGenericAbilities(duel, next, cr, i, ["ON_TURN_START"], { card: cr.card });
        }
      }
    }

    if (stoodAny) emit(duel, { type: "STAND_PHASE", side: next });
    drawOne(duel, next);
    duel.step = "MAIN";
    addLog(duel, `--- ${next === "player" ? "YOUR TURN" : duel.aiName + "'s TURN"} (Cores ${ns.mana}) ---`);
    emit(duel, { type: "TURN_START", side: next, turn: duel.turn });
    checkWin(duel);
  }

  window.ENGINE = {
    MAX_BOARD,
    MAX_BACKROW,
    MAX_HAND,
    MAX_MANA_CAP,
    MAX_GAUGE_CAP,
    ZONE_NAMES,
    createDuel,
    redrawOpeningHand,
    confirmMulligan,
    getCardCost,
    getCardScale,
    getCreatureLevel,
    getCoreLevelBonuses,
    getEffectiveAtk,
    getEffectiveDef,
    getEffectiveHp,
    getEffectiveMaxHp,
    getEffectiveCrit,
    getArenaAtk,
    getArenaDef,
    getActiveArtifactEntries,
    getBackrowLevel,
    getBackrowAuraBonuses,
    parseCardLaws,
    evaluateCardConditions,
    getPlayBlockReason,
    canCastTimingCard,
    castTimingCard,
    cardHasInterceptOrGuard,
    isCreatureWardProtected,
    isSleepLocked,
    canMoveCore,
    moveCoreToCreature,
    canMoveCoreToBackrow,
    moveCoreToBackrow,
    toggleSoulCore,
    setStep,
    canSetAsBackrow,
    canSetSpellBackrow,
    canPlayCard,
    getValidPlayTargets,
    playCard,
    canUseCreatureAct,
    useCreatureAct,
    canUseBackrowAct,
    useBackrowAct,
    canUseBackrowSpell,
    useBackrowSpell,
    canMoveCreature,
    moveCreature,
    canChargeAndDraw,
    chargeAndDraw,
    resolvePendingChoice,
    canCreatureAttack,
    getValidAttackTargets,
    attackTarget,
    endTurn,
    drawOne,
    maxAttacksFor,
    canEvolveEgg,
    evolveEggCreature,
  };
})();
