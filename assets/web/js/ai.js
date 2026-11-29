// Deep Mechanic-Reading Tactical TCG AI Brain
// Reads every card's exact keywords, abilities, triggers, Core Lv2/Lv3 & Soul Core rules and sequences plays & movements accordingly.
(function () {
  function isTr() {
    return !(window.I18N && window.I18N.lang === "en");
  }

  function think(duel, trText, enText) {
    duel.aiThought = isTr() ? trText : enText;
  }

  function cardHasAction(card, actions) {
    const set = new Set(actions);
    return (card.abilities || []).some(a => set.has(a.action));
  }

  function inspectCardMechanics(card) {
    const kws = new Set(card.keywords || []);
    const abs = card.abilities || [];
    const actions = new Set(abs.map(a => a.action).filter(Boolean));
    const triggers = new Set(abs.map(a => a.trigger).filter(Boolean));
    return {
      kws,
      abs,
      actions,
      triggers,
      isTank: kws.has("TAUNT") || kws.has("SOULGUARD") || kws.has("DIVINE_SHIELD") || kws.has("WARD"),
      isRusher: kws.has("HASTE") || kws.has("UNBLOCKABLE") || kws.has("DOUBLE_STRIKE") || kws.has("TRIPLE_STRIKE") || kws.has("QUAD_STRIKE"),
      hasOnAttack: triggers.has("ON_ATTACK") || triggers.has("ON_SUMMON_OR_ATTACK"),
      hasAct: triggers.has("ACT"),
      hasAura: triggers.has("PASSIVE") || actions.has("AURA_FACTION_BUFF") || actions.has("AURA_GRANT_WARD") || actions.has("AURA_DISCOUNT_HIGH_COST"),
    };
  }

  function maxStrikes(cr) {
    let m = 1;
    if (cr.keywords.has("DOUBLE_STRIKE")) m = Math.max(m, 2);
    if (cr.keywords.has("TRIPLE_STRIKE")) m = Math.max(m, 3);
    if (cr.keywords.has("QUAD_STRIKE")) m = Math.max(m, 4);
    return m + (cr.extraAttacksThisTurn || 0);
  }

  function creatureArenaUnits(card) {
    const E = window.ENGINE;
    const sc = E.getCardScale(card);
    const a = ((card.atk || 0) * sc) / 1000;
    const d = (((card.def !== undefined ? card.def : card.hp) || 0) * sc) / 1000;
    const cr = Math.max(1, card.crit || 1);
    return { a, d, cr };
  }

  function creatureThreatValue(duel, side, cr) {
    if (!cr) return 0;
    const E = window.ENGINE;
    const aUnits = E.getArenaAtk(duel, side, cr) / 1000;
    const dUnits = E.getArenaDef(duel, side, cr) / 1000;
    const crit = E.getEffectiveCrit(duel, side, cr);
    let score = (aUnits * 2.0 + dUnits * 1.1) + crit * maxStrikes(cr) * 2.4;
    if (cr.keywords.has("TAUNT")) score += 4.5;
    if (cr.keywords.has("DIVINE_SHIELD")) score += 4;
    if (cr.keywords.has("LIFESTEAL")) score += 4;
    if (cr.keywords.has("PIERCING") || cr.keywords.has("DOUBLE_BREAKER") || cr.keywords.has("TRIPLE_BREAKER")) score += 3.5;
    if (cr.keywords.has("WARD")) score += 3.5;
    if (cr.keywords.has("UNBLOCKABLE")) score += 4;
    if (!cr.silenced && (cr.card.abilities || []).some(a => ["ACT", "ON_ATTACK", "ON_TURN_START", "PASSIVE"].includes(a.trigger))) score += 3.5;
    return score;
  }

  function analyzeBoard(duel) {
    const E = window.ENGINE;
    const ai = duel.sides.ai;
    const pl = duel.sides.player;

    let playerThreatDmg = 0;
    let playerBoardVal = 0;
    const pUnits = [];
    const pTaunts = [];

    for (let i = 0; i < E.MAX_BOARD; i++) {
      const cr = pl.board[i];
      if (!cr) continue;
      const atk = E.getEffectiveAtk(duel, "player", cr);
      const hp = E.getEffectiveDef(duel, "player", cr);
      const crit = E.getEffectiveCrit(duel, "player", cr);
      const val = creatureThreatValue(duel, "player", cr);
      playerThreatDmg += crit * maxStrikes(cr);
      playerBoardVal += val;
      const info = {
        laneIdx: i, cr, atk, hp, crit,
        arenaAtk: E.getArenaAtk(duel, "player", cr),
        arenaDef: E.getArenaDef(duel, "player", cr),
        val,
        ward: E.isCreatureWardProtected(duel, "player", cr),
      };
      pUnits.push(info);
      if (cr.keywords.has("TAUNT") || cr.isSicksToken) pTaunts.push(info);
    }

    let aiBoardVal = 0;
    let aiReadyDmg = 0;
    let aiUnblockableDmg = 0;
    const readyAttackers = [];
    const aiUnits = [];

    for (let i = 0; i < E.MAX_BOARD; i++) {
      const cr = ai.board[i];
      if (!cr) continue;
      const val = creatureThreatValue(duel, "ai", cr);
      aiBoardVal += val;
      aiUnits.push({
        laneIdx: i, cr,
        atk: E.getEffectiveAtk(duel, "ai", cr),
        hp: E.getEffectiveDef(duel, "ai", cr),
        crit: E.getEffectiveCrit(duel, "ai", cr),
        arenaAtk: E.getArenaAtk(duel, "ai", cr),
        arenaDef: E.getArenaDef(duel, "ai", cr),
        val,
        mech: inspectCardMechanics(cr.card),
      });
      if (E.canCreatureAttack(duel, "ai", i)) {
        const atk = E.getEffectiveAtk(duel, "ai", cr);
        const crit = E.getEffectiveCrit(duel, "ai", cr);
        const rem = Math.max(0, maxStrikes(cr) - cr.attackedCount);
        const dmg = crit * rem;
        aiReadyDmg += dmg;
        if (cr.keywords.has("UNBLOCKABLE")) aiUnblockableDmg += dmg;
        readyAttackers.push({
          laneIdx: i, cr, atk,
          hp: E.getEffectiveDef(duel, "ai", cr),
          crit,
          arenaAtk: E.getArenaAtk(duel, "ai", cr),
          arenaDef: E.getArenaDef(duel, "ai", cr),
          dmg,
          mech: inspectCardMechanics(cr.card),
        });
      }
    }

    let handBurnAndHaste = 0;
    const hasteCands = [];
    for (let i = 0; i < ai.hand.length; i++) {
      const c = ai.hand[i].card;
      const cost = E.getCardCost(duel, "ai", c, false);
      if (cost <= ai.mana) {
        if (c.type === "CREATURE") {
          hasteCands.push({ cost, dmg: Math.max(1, c.crit || 1) });
        }
        for (const ab of (c.abilities || [])) {
          if (ab.action === "BURN_HERO") hasteCands.push({ cost, dmg: Math.max(ab.value || 2, Math.min(9, Math.max(4, (c.cost || 2) + 2))) });
        }
      }
    }
    hasteCands.sort((a, b) => (b.dmg / Math.max(1, b.cost)) - (a.dmg / Math.max(1, a.cost)));
    let mLeft = ai.mana;
    for (const h of hasteCands) {
      if (h.cost <= mLeft) {
        mLeft -= h.cost;
        handBurnAndHaste += h.dmg;
      }
    }

    const playerEffHp = pl.hp + pl.armor;
    const noTauntLethal = (pTaunts.length === 0 && !pl.board[1] && (aiReadyDmg + handBurnAndHaste) >= playerEffHp);
    const unblockableLethal = (aiUnblockableDmg >= playerEffHp);
    const hasBoardClearForTaunts = ai.hand.some((h) => {
      const c = h.card;
      if (E.getCardCost(duel, "ai", c, false) > ai.mana) return false;
      return cardHasAction(c, ["DESTROY_ALL_ENEMIES", "BOUNCE_ALL_ENEMIES", "WIPE_OPPONENT_BOARD_AND_BACKROW"])
        || (pTaunts.length === 1 && !pTaunts[0].ward && cardHasAction(c, ["DESTROY_TARGET", "BANISH_TARGET", "BOUNCE_TARGET", "FREEZE_EXHAUST"]));
    });
    const lethalMode = noTauntLethal || unblockableLethal || (pTaunts.length > 0 && hasBoardClearForTaunts && (aiReadyDmg >= playerEffHp));
    const defensiveUrgency = (ai.hp <= 10) || (playerThreatDmg >= ai.hp + ai.armor - 1);

    pUnits.sort((a, b) => b.val - a.val);

    return {
      playerThreatDmg,
      playerBoardVal,
      aiBoardVal,
      aiReadyDmg,
      pUnits,
      pTaunts,
      aiUnits,
      readyAttackers,
      lethalMode,
      defensiveUrgency,
    };
  }

  function countValidVictimsForAbility(duel, ab, srcCard) {
    const E = window.ENGINE;
    const pl = duel.sides.player;
    const srcScale = E.getCardScale(srcCard);
    const rawMax = ab.maxAtk;
    const maxArena = (!rawMax || rawMax === 99 || rawMax >= 99999) ? Infinity : rawMax * srcScale;
    const maxCost = ab.maxCost || (ab.action === "SILENCE_ALL_LOW_ENEMIES" ? 4 : 99);
    let count = 0, totalVal = 0;
    for (let i = 0; i < E.MAX_BOARD; i++) {
      const cr = pl.board[i];
      if (!cr) continue;
      if (E.isCreatureWardProtected(duel, "player", cr) && maxArena !== Infinity) continue;
      if (ab.exhaustedOnly && !cr.exhausted) continue;
      if (cr.card.cost > maxCost) continue;
      if (E.getArenaAtk(duel, "player", cr) > maxArena) continue;
      count++;
      totalVal += creatureThreatValue(duel, "player", cr);
    }
    return { count, totalVal };
  }

  function pickBestPlayTarget(duel, validTargets, state) {
    if (!validTargets || validTargets.length === 0) return null;
    const E = window.ENGINE;
    const scored = validTargets.map(t => {
      if (t.type === "HERO") return { t, score: 15 };
      const cr = duel.sides[t.side].board[t.laneIdx];
      if (!cr) return { t, score: -1 };
      if (t.side === "ai") {
        const ready = E.canCreatureAttack(duel, "ai", t.laneIdx) ? 14 : 0;
        return { t, score: ready + (E.getArenaAtk(duel, "ai", cr) / 1000) * 2 + maxStrikes(cr) * 3.5 };
      }
      const tauntBonus = (cr.keywords.has("TAUNT") || cr.isSicksToken) ? (state && state.lethalMode ? 65 : 10) : 0;
      const centerBonus = t.laneIdx === 1 ? 8 : 0;
      return { t, score: tauntBonus + centerBonus + creatureThreatValue(duel, "player", cr) };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored[0].t;
  }

  function scoreSingleHandPlay(duel, handIdx, state) {
    const E = window.ENGINE;
    const ai = duel.sides.ai;
    const pl = duel.sides.player;
    const c = ai.hand[handIdx].card;
    const cost = E.getCardCost(duel, "ai", c, false);
    const m = inspectCardMechanics(c);

    let score = cost * 2.0 + 4;
    let chosenTarget = null;
    const vt = E.getValidPlayTargets(duel, "ai", c);
    if (vt && vt.length > 0) {
      chosenTarget = pickBestPlayTarget(duel, vt, state);
    }

    // 1. Targeted Enemy Mechanics (Destroy / Banish / Bounce / Freeze / Silence / Debuff / Steal / Splash)
    const enemyTargetActions = ["DESTROY_TARGET", "DESTROY_SUMMONED", "BANISH_TARGET", "BOUNCE_TARGET", "FREEZE_EXHAUST", "DEBUFF_TARGET", "SILENCE_TARGET", "STEAL_CREATURE", "ZERO_TARGET_ATK", "SPLASH_DAMAGE"];
    const needsEnemyTarget = cardHasAction(c, enemyTargetActions);
    if (needsEnemyTarget && (!vt || vt.length === 0)) {
      if (c.type !== "CREATURE" && c.type !== "ARTIFACT") return { score: -85, target: null };
      score -= (c.type === "ARTIFACT" ? 4 : 8); // Persistent Artifacts & Creatures still deploy even when enemy board is empty!
    } else if (needsEnemyTarget && chosenTarget && chosenTarget.type === "CREATURE") {
      const eCr = pl.board[chosenTarget.laneIdx];
      const eVal = creatureThreatValue(duel, "player", eCr);
      const isSteal = m.actions.has("STEAL_CREATURE");
      if (isSteal && ai.board.every(Boolean)) {
        score -= 40;
      } else {
        score += eVal * (isSteal ? 2.1 : 1.15) + (state.lethalMode && (eCr.keywords.has("TAUNT") || eCr.isSicksToken) ? 55 : 10);
      }
    }

    // 2. AoE / Wipe Mechanics (respect exact maxAtk / maxCost / Ward filters!)
    if (c.slug === "ygo_the_first_darklord" || m.actions.has("WIPE_OPPONENT_BOARD_AND_BACKROW")) {
      const backCount = pl.backrow.filter(Boolean).length;
      if (state.pUnits.length === 0 && backCount === 0) score -= 24;
      else score += state.pUnits.length * 17 + backCount * 8;
    } else {
      for (const ab of m.abs) {
        if (["DESTROY_ALL_ENEMIES", "BOUNCE_ALL_ENEMIES", "DEBUFF_ALL_ENEMIES", "SILENCE_ALL_LOW_ENEMIES"].includes(ab.action)) {
          const { count, totalVal } = countValidVictimsForAbility(duel, ab, c);
          if (count === 0) score += (c.type === "CREATURE" || c.type === "ARTIFACT" ? -5 : -75);
          else score += totalVal * 1.35 + count * 7;
        }
      }
    }

    // 3. Reanimate / GY Revival Mechanics — never waste on empty graveyard or full board!
    for (const ab of m.abs) {
      if (["REANIMATE_GY", "REANIMATE_MULTI", "SALVAGE_GY_CREATURES", "QUICK_REVIVE_PAY_HP"].includes(ab.action)) {
        const maxC = ab.maxCost || 9;
        const hasGyUnit = ai.graveyard.some(g => g.type === "CREATURE" && g.cost <= maxC);
        const hasEmpty = ai.board.some(b => b === null);
        if (!hasGyUnit || !hasEmpty) score += (c.type === "CREATURE" ? -8 : -75);
        else score += 24;
      }
    }

    // 4. Backrow / Hand Disruption / Mill Mechanics
    if (m.actions.has("DESTROY_BACKROW")) {
      const oppBr = pl.backrow.filter(Boolean).length;
      if (oppBr === 0) score += (c.type === "CREATURE" ? -5 : -70);
      else score += oppBr * 16;
    }
    if (m.actions.has("OPP_DISCARD") || m.actions.has("SHUFFLE_OPP_HAND_DRAW_5")) {
      if (pl.hand.length === 0) score += (c.type === "CREATURE" ? -4 : -60);
      else score += Math.min(4, pl.hand.length) * 6;
    }

    // 5. Resource / Cost Reduction / Search / Deck Cheat (Sequenced FIRST!)
    const hasExpensiveFollowUp = ai.hand.some((h, j) => j !== handIdx && E.getCardCost(duel, "ai", h.card, false) > ai.mana);
    if (m.actions.has("GAIN_MANA") || m.actions.has("COST_REDUCE_FACTION") || m.actions.has("COST_REDUCE_TRASH") || m.actions.has("AURA_DISCOUNT_HIGH_COST")) {
      score += (hasExpensiveFollowUp ? 26 : 12);
    }
    if (m.actions.has("DRAW") || m.actions.has("SEARCH_TOP_ADD") || m.actions.has("DISCARD_DRAW") || m.actions.has("SEARCH_SPELL_OR_MANA")) {
      score += (ai.hand.length <= 4 ? 20 : 12);
    }
    if (m.actions.has("TOP_DECK_SUMMON") && ai.board.some(b => b === null)) {
      score += 22;
    }
    if (m.actions.has("SUMMON_FROM_HAND") && ai.board.some(b => b === null) && ai.hand.some((h, idx) => idx !== handIdx && h.card.type === "CREATURE")) {
      score += 22;
    }

    // 6. Artifacts / Nexuses & Auras — high priority persistent board engine!
    if (c.type === "ARTIFACT") {
      const creatureCount = ai.board.filter(Boolean).length + ai.hand.filter(h => h.card.type === "CREATURE").length;
      const alreadyActive = E.getActiveArtifactEntries ? E.getActiveArtifactEntries(duel, "ai").length : 0;
      score += 28 + creatureCount * 3.2 + (m.hasAura ? 10 : 4) + (alreadyActive === 0 ? 12 : 0);
    }

    // 7. Team Buffs / Refresh / Unblockable / Heal / Burn / Time Stop / Chaos Nuke
    if (m.actions.has("BUFF_ALL_ALLIES") || m.actions.has("BUFF_ALLY") || m.actions.has("BUFF_PER_ALLY") || m.actions.has("GRANT_UNBLOCKABLE")) {
      score += state.readyAttackers.length > 0 ? (15 + state.readyAttackers.length * 6) : (c.type === "CREATURE" ? 2 : -25);
    }
    if (m.actions.has("REFRESH_ALLY")) {
      const hasExhausted = ai.board.some(b => b && b.exhausted && !b.isSicksToken);
      score += hasExhausted ? 26 : (c.type === "CREATURE" ? 0 : -55);
    }
    if (m.actions.has("HEAL_HERO")) {
      score += state.defensiveUrgency ? 24 : (ai.hp >= ai.maxHp - 1 ? (c.type === "CREATURE" ? -2 : -30) : 6);
    }
    if (m.actions.has("BURN_HERO")) {
      score += state.lethalMode ? 75 : 8;
    }
    if (m.actions.has("SKIP_ENEMY_TURN") || m.actions.has("CHAOS_EMPEROR_NUKE")) {
      score += (state.playerBoardVal > state.aiBoardVal || state.lethalMode) ? 40 : 10;
    }

    // 8. Creature Body & Mechanic-Aware Lane Selection (CENTER [1] for Tanks, FLANKS [0]/[2] for Rushers)
    let summonLane = -1;
    if (c.type === "CREATURE") {
      const u = creatureArenaUnits(c);
      const hasEmpty = ai.board.some(b => b === null);
      const preferCenter = m.isTank || (u.d >= 6 && !m.isRusher) || state.defensiveUrgency;
      if (hasEmpty) {
        if (preferCenter && ai.board[1] === null) summonLane = 1;
        else if (!preferCenter && ai.board[0] === null) summonLane = 0;
        else if (!preferCenter && ai.board[2] === null) summonLane = 2;
        else if (ai.board[1] === null) summonLane = 1;
        else if (ai.board[0] === null) summonLane = 0;
        else summonLane = 2;
      } else {
        const newVal = u.a * 2.0 + u.d * 1.1 + u.cr * 2.4 + (c.keywords || []).length * 2.5 + (m.abs.length * 2);
        let weakIdx = -1, weakVal = 9999;
        for (let b = 0; b < E.MAX_BOARD; b++) {
          const v = creatureThreatValue(duel, "ai", ai.board[b]);
          if (v < weakVal) { weakVal = v; weakIdx = b; }
        }
        if (newVal - weakVal < 6) {
          return { score: -75, target: null, laneIdx: -1 };
        }
        summonLane = weakIdx;
        score -= weakVal * 0.55;
      }
      // Quality-of-Life Summoning AI: Center is fortress, Flanks are assault wings
      score += u.a * 2.2 + u.d * 1.5 + u.cr * 3.0;
      if (m.hasOnAttack) score += 20;
      if (c.rarity === "LEGENDARY" || c.rarity === "MYTHIC") score += 25;
      if (m.kws.has("HASTE") || m.kws.has("DOUBLE_STRIKE") || m.kws.has("TRIPLE_STRIKE") || m.kws.has("DOUBLE_BREAKER")) {
        score += state.lethalMode ? 55 : 22;
      }
      if (m.isTank) score += state.defensiveUrgency ? 32 : 14;
      if (m.kws.has("LIFESTEAL") && state.defensiveUrgency) score += 16;
      if (m.hasOnAttack) score += 10;
      if (m.hasAura) score += 8;
      // High-Priority Board Deployment: If board has empty slots, AI MUST prioritize summoning creatures over non-essential spells to fill all 3 lanes!
      if (ai.board.every(x => x === null)) score += 150;
      else if (ai.board.some(x => x === null)) score += 95;
      if (c.slug === "dm_lucifer_spell") score -= 5;
    }

    if (c.slug === "dm_lucifer_spell") {
      const hasSummonable = ai.hand.some((h, j) => j !== handIdx && h.card.type === "CREATURE" && h.card.cost <= 9);
      if (!hasSummonable || ai.board.every(Boolean)) return { score: -90, target: null };
      score += 30;
    }

    const rem = ai.mana - cost;
    if (rem > 0) {
      const canFollowUp = ai.hand.some((h, j) => j !== handIdx && E.getCardCost(duel, "ai", h.card, false) <= rem);
      if (canFollowUp) score += 8;
    }
    if (cost === ai.mana && ai.mana >= 3) score += 4;

    return { score, target: chosenTarget, cost, laneIdx: summonLane, mech: m };
  }

  function pickBestHandMove(duel, state) {
    const E = window.ENGINE;
    const ai = duel.sides.ai;
    let best = null;

    for (let i = 0; i < ai.hand.length; i++) {
      const card = ai.hand[i].card;
      const laws = E.parseCardLaws ? E.parseCardLaws(card) : null;
      // Evaluate setting face-down Traps / Burst / Shield Trigger / Attack-Counter into Rear Slot when space exists
      // BUT NEVER set a CREATURE into backrow as a trap if AI board has empty lanes and creature can be summoned to fight!
      if (E.canPlayCard(duel, "ai", i, true)) {
        const isReactiveTrap = card.type === "TRAP" || (card.keywords || []).includes("SHIELD_TRIGGER") || (card.keywords || []).includes("BURST") || (laws && (laws.oppTurnAttackOnly || laws.isCounterSpell));
        const canSummonNormally = card.type === "CREATURE" && E.canPlayCard(duel, "ai", i, false);
        const shouldSetTrap = isReactiveTrap && !(canSummonNormally && ai.board.some(b => b === null)) && !(state.lethalMode && card.type === "CREATURE");
        if (shouldSetTrap) {
          const setScore = 18 + (card.type === "TRAP" ? 10 : 4) + (laws && laws.oppTurnAttackOnly ? 8 : 0) + (state.defensiveUrgency ? 6 : 0);
          if (!best || setScore > best.score) {
            best = { idx: i, card, score: setScore, asSetTrap: true, target: null, laneIdx: -1, mech: inspectCardMechanics(card) };
          }
        }
      }
      if (!E.canPlayCard(duel, "ai", i, false)) continue;
      const evalRes = scoreSingleHandPlay(duel, i, state);
      if (evalRes.score > 0 && (!best || evalRes.score > best.score)) {
        best = { idx: i, card, ...evalRes };
      }
    }
    return best;
  }

  function shouldFireBackrowSpell(duel, slotIdx, state) {
    const E = window.ENGINE;
    const ai = duel.sides.ai;
    const pl = duel.sides.player;
    const slot = ai.backrow[slotIdx];
    if (!slot) return { fire: false };
    const laws = E.parseCardLaws ? E.parseCardLaws(slot.card) : null;
    if (laws && (laws.oppTurnAttackOnly || laws.isCounterSpell)) {
      return { fire: false };
    }
    const m = inspectCardMechanics(slot.card);
    const vt = E.getValidPlayTargets(duel, "ai", slot.card);
    const target = vt ? pickBestPlayTarget(duel, vt, state) : null;

    if (m.actions.has("DESTROY_TARGET") || m.actions.has("BANISH_TARGET") || m.actions.has("BOUNCE_TARGET") || m.actions.has("FREEZE_EXHAUST") || m.actions.has("DEBUFF_TARGET") || m.actions.has("SILENCE_TARGET") || m.actions.has("STEAL_CREATURE")) {
      return { fire: !!target, target };
    }
    if (m.actions.has("DESTROY_ALL_ENEMIES") || m.actions.has("BOUNCE_ALL_ENEMIES") || m.actions.has("DEBUFF_ALL_ENEMIES")) {
      return { fire: state.pUnits.length >= 1, target: null };
    }
    if (m.actions.has("BUFF_ALL_ALLIES") || m.actions.has("BUFF_ALLY") || m.actions.has("GRANT_UNBLOCKABLE")) {
      return { fire: state.readyAttackers.length > 0, target };
    }
    if (m.actions.has("REFRESH_ALLY")) {
      return { fire: ai.board.some(b => b && b.exhausted && !b.isSicksToken), target: null };
    }
    if (m.actions.has("HEAL_HERO")) {
      return { fire: ai.hp < ai.maxHp - 3, target: null };
    }
    if (m.actions.has("BURN_HERO")) {
      return { fire: state.lethalMode || pl.hp <= 6, target: null };
    }
    return { fire: true, target };
  }

  function pickSmartCoreUpgrade(duel, state) {
    const E = window.ENGINE;
    const ai = duel.sides.ai;
    const canPlayMore = ai.hand.some((h, idx) => E.canPlayCard(duel, "ai", idx));
    if (canPlayMore) return null; // Save Reserve Cores for playing cards first!

    let best = null;
    // Also check Nexus (ARTIFACT) Lv1 -> Lv2 core upgrades!
    if (E.canMoveCoreToBackrow) {
      for (let bi = 0; bi < ai.backrow.length; bi++) {
        const slot = ai.backrow[bi];
        if (!slot || slot.faceDown || slot.kind !== "ARTIFACT") continue;
        if (E.getBackrowLevel(slot) >= 2 || !E.canMoveCoreToBackrow(duel, "ai", bi, 1)) continue;
        const laws = E.parseCardLaws ? E.parseCardLaws(slot.card) : null;
        const sc = 24 + (laws && laws.hasLv2Text ? 14 : 4) + (state.aiUnits.length * 4);
        if (!best || sc > best.sc) best = { isBackrow: true, slotIdx: bi, nextLv: 2, cr: { card: slot.card }, sc };
      }
    }
    for (const u of state.aiUnits) {
      if (u.cr.isSicksToken || !E.canMoveCore(duel, "ai", u.laneIdx, 1)) continue;
      const curLv = E.getCreatureLevel(u.cr);
      const curCores = u.cr.cores || 1;
      if (curLv >= 3) continue;

      const isReady = E.canCreatureAttack(duel, "ai", u.laneIdx);
      let sc = 0;
      // Moving from 1->2 hits Lv2; moving from 2->3 hits Lv3 (+1 CRIT + huge ATK/DEF)!
      if (curCores === 1) sc = isReady ? 22 : (u.laneIdx === 1 ? 14 : 6);
      else if (curCores === 2) sc = isReady ? 38 : (u.laneIdx === 1 ? 18 : 8);

      // Extra bonus if upgrading lets this unit kill a standing player blocker or push Lethal!
      if (isReady && state.pUnits.length > 0) {
        const curAtk = u.arenaAtk;
        const projMult = curCores === 2 ? 1.25 : 1.2;
        const hitsBreak = state.pUnits.some(p => p.arenaDef > curAtk && p.arenaDef <= curAtk * projMult);
        if (hitsBreak) sc += 25;
      }
      if (isReady && curCores === 2 && duel.sides.player.hp <= u.crit + 1) sc += 50;

      if (!best || sc > best.sc) best = { laneIdx: u.laneIdx, nextLv: curCores >= 2 ? 3 : 2, cr: u.cr, sc };
    }
    return best;
  }

  function pickBestAttack(duel, state) {
    const E = window.ENGINE;
    const ai = duel.sides.ai;
    const pl = duel.sides.player;
    const candidates = [];

    for (const att of state.readyAttackers) {
      const targets = E.getValidAttackTargets(duel, "ai", att.laneIdx);
      if (!targets.length) continue;

      const attArenaAtk = att.arenaAtk;
      const attArenaDef = att.arenaDef;
      const myHasShield = att.cr.divineShield || att.cr.soulCount > 0;
      const myLifesteal = att.cr.keywords.has("LIFESTEAL");
      const myPiercing = att.cr.keywords.has("PIERCING");

      // Mechanic-aware attack ordering: ON_ATTACK triggers that buff team or remove blockers attack FIRST!
      let onAttackPriority = 0;
      if (!att.cr.silenced && att.mech.hasOnAttack) {
        if (att.mech.actions.has("BUFF_ALL_ALLIES") || att.mech.actions.has("BUFF_ALLY")) onAttackPriority += 22;
        if (att.mech.actions.has("DESTROY_TARGET") || att.mech.actions.has("BOUNCE_TARGET") || att.mech.actions.has("FREEZE_EXHAUST") || att.mech.actions.has("DEBUFF_ALL_ENEMIES")) {
          onAttackPriority += state.pUnits.length > 0 ? 28 : 4;
        }
        if (att.mech.actions.has("BURN_HERO") || att.mech.actions.has("DRAW")) onAttackPriority += 12;
      }

      for (const tgt of targets) {
        // Account for Opponent's Automatic Intercept / Blocker / Guard intervention!
        let effectiveTgt = tgt;
        if (!att.cr.keywords.has("UNBLOCKABLE") && E.cardHasInterceptOrGuard) {
          let bestBlkLane = -1;
          let bestBlkDef = -1;
          const origDef = tgt.type === "CREATURE" && pl.board[tgt.laneIdx] ? E.getArenaDef(duel, "player", pl.board[tgt.laneIdx]) : -1;
          const origHasGuard = tgt.type === "CREATURE" && pl.board[tgt.laneIdx]
            ? (pl.board[tgt.laneIdx].keywords.has("TAUNT") || E.cardHasInterceptOrGuard(pl.board[tgt.laneIdx].card))
            : false;
          for (let bi = 0; bi < E.MAX_BOARD; bi++) {
            if (tgt.type === "CREATURE" && bi === tgt.laneIdx) continue;
            const blk = pl.board[bi];
            if (!blk || blk.silenced || blk.frozen || blk.rested || blk.exhausted) continue;
            if (!blk.keywords.has("TAUNT") && !E.cardHasInterceptOrGuard(blk.card)) continue;
            const bDef = E.getArenaDef(duel, "player", blk);
            if ((bDef > attArenaAtk || (tgt.type === "CREATURE" && !origHasGuard && bDef > origDef) || tgt.type === "HERO") && bDef > bestBlkDef) {
              bestBlkDef = bDef;
              bestBlkLane = bi;
            }
          }
          if (bestBlkLane >= 0) effectiveTgt = { type: "CREATURE", side: "player", laneIdx: bestBlkLane };
        }

        if (effectiveTgt.type === "HERO") {
          let sc = 20 + att.crit * 6.5 + onAttackPriority;
          if (state.lethalMode) sc += 120;
          else if (pl.hp + pl.armor <= att.crit) sc += 150;
          else if (!state.defensiveUrgency) sc += 14;
          else sc -= 6;
          if (myLifesteal && ai.hp < ai.maxHp) sc += 9;
          candidates.push({ laneIdx: att.laneIdx, target: tgt, score: sc, reason: "HERO", mech: att.mech });
        } else {
          const eCr = pl.board[effectiveTgt.laneIdx];
          if (!eCr) continue;
          const eArenaAtk = E.getArenaAtk(duel, "player", eCr);
          const eArenaDef = E.getArenaDef(duel, "player", eCr);
          const eStanding = !eCr.exhausted && !eCr.rested;
          const eShield = eCr.divineShield || eCr.soulCount > 0;
          const kills = !eShield && attArenaAtk >= eArenaDef;
          const willRecoil23 = attArenaAtk < eArenaDef;
          const willBreakFromRecoil = willRecoil23 && ((att.cr.battleDamage || 0) + Math.ceil((E.getEffectiveMaxHp(duel, "ai", att.cr) * 2) / 3)) >= E.getEffectiveMaxHp(duel, "ai", att.cr);
          const survives = kills ? (myHasShield || !eStanding || eArenaAtk < attArenaDef) : !willBreakFromRecoil;
          const eThreat = creatureThreatValue(duel, "player", eCr);

          let sc = onAttackPriority * 0.6;
          if (eShield) {
            sc += 24 + eThreat - (attArenaAtk / 1000) * 2.0 + (survives ? 12 : -8);
          } else if (kills && survives) {
            sc += 48 + eThreat * 1.5 + (myPiercing ? att.crit * 5 : 0) + (myLifesteal && ai.hp < ai.maxHp ? 8 : 0);
          } else if (kills && !survives) {
            const myVal = creatureThreatValue(duel, "ai", att.cr);
            sc += (eThreat - myVal) * 2.3 + (state.defensiveUrgency ? 18 : -4);
          } else if (willRecoil23) {
            // Avoid losing 2/3 HP (or breaking at 0) against higher-DEF units unless peeling a lethal/critical shield!
            sc -= willBreakFromRecoil ? 80 : 48;
          } else {
            sc -= 35;
          }

          if (kills && (eCr.keywords.has("TAUNT") || eCr.isSicksToken || effectiveTgt.laneIdx === 1)) {
            sc += (effectiveTgt.laneIdx === 1 ? 16 : 12) + (state.lethalMode ? 42 : 0);
          }
          candidates.push({ laneIdx: att.laneIdx, target: tgt, score: sc, reason: kills ? "VALUE_KILL" : "CHIP", mech: att.mech });
        }
      }
    }

    if (!candidates.length) return null;
    candidates.sort((a, b) => b.score - a.score);
    if (candidates[0].score < -15) return null;
    return candidates[0];
  }

  function describePlayThought(c, m, laneIdx, target, state) {
    const nm = window.I18N ? window.I18N.cardName(c) : c.name_en;
    const E = window.ENGINE;
    if (state.lethalMode) return { tr: `💥 [${nm}] mekaniği ile bitirici kombo başlatıyor!`, en: `💥 Unleashing [${nm}] lethal sequence!` };
    if (c.type === "ARTIFACT") return { tr: `🔮 Arka yuvaya [${nm}] Nexus yerleştiriyor...`, en: `🔮 Deploying [${nm}] Nexus to Rear...` };
    if (m.actions.has("STEAL_CREATURE")) return { tr: `⛓️ Mekanik [STEAL]: [${nm}] rakip birimini çalıyor!`, en: `⛓️ Reading [STEAL]: [${nm}] takes control!` };
    if (m.actions.has("REANIMATE_GY")) return { tr: `🕯️ Mekanik [REANIMATE]: [${nm}] mezarlıktan diriltiyor!`, en: `🕯️ Reading [REANIMATE]: [${nm}] revives from Trash!` };
    if (m.actions.has("DESTROY_ALL_ENEMIES") || m.actions.has("WIPE_OPPONENT_BOARD_AND_BACKROW")) return { tr: `💥 Mekanik [WIPE]: [${nm}] rakip sahayı temizliyor!`, en: `💥 Reading [WIPE]: [${nm}] clears opposing board!` };
    if (target && target.type === "CREATURE") return { tr: `🎯 Mekanik Okuma: [${nm}] hedefini kilitledi!`, en: `🎯 Mechanic Read: [${nm}] locks onto target!` };
    if (c.type === "CREATURE") {
      const zName = E.ZONE_NAMES[laneIdx >= 0 ? laneIdx : 0];
      const tag = m.isTank ? "🛡️SAVUNMA" : (m.isRusher ? "⚡HÜCUM" : "⚔️SAVAŞÇI");
      return { tr: `${tag} [${nm}] -> ${zName} yuvasına iniyor!`, en: `${tag} Calling [${nm}] -> ${zName}!` };
    }
    return { tr: `✨ Mekanik [FLASH/SPELL]: [${nm}] oynuyor!`, en: `✨ Casting [${nm}]!` };
  }

  function stepAI(duel, onBeforeStep, onAfterStep, onFinish) {
    if (!duel || duel.winner || duel.activeSide !== "ai" || duel.phase !== "MAIN") {
      onFinish();
      return;
    }

    if (duel.turnSkipRequested) {
      think(duel, "⏳ Zaman durduruldu — turumu geçiyorum!", "⏳ Time Stop active — skipping turn!");
      onBeforeStep();
      window.ENGINE.endTurn(duel);
      onAfterStep();
      onFinish();
      return;
    }

    const ai = duel.sides.ai;
    const E = window.ENGINE;
    const state = analyzeBoard(duel);

    // 1. Mechanic-Aware Backrow Artifact ACT & Set Spell Cast
    for (let i = 0; i < E.MAX_BACKROW; i++) {
      if (E.canUseBackrowAct(duel, "ai", i)) {
        think(duel, "⚙️ Arka sıra mekanik [ACT] tetikleniyor!", "⚙️ Triggering Rear [ACT] mechanic!");
        onBeforeStep();
        E.useBackrowAct(duel, "ai", i);
        onAfterStep();
        return scheduleNext(duel, onBeforeStep, onAfterStep, onFinish);
      }
      if (E.canUseBackrowSpell(duel, "ai", i)) {
        const chk = shouldFireBackrowSpell(duel, i, state);
        if (chk.fire) {
          think(duel, "🔥 Hazır büyü mekaniği okundu — açılıyor!", "🔥 Set Spell mechanic optimal — unleashing!");
          onBeforeStep();
          E.useBackrowSpell(duel, "ai", i, chk.target || null);
          onAfterStep();
          return scheduleNext(duel, onBeforeStep, onAfterStep, onFinish);
        }
      }
    }

    // 1.5 Battle Spirits Core Acceleration (Lv1 -> Lv2/Lv3 Level Up Boost)
    if (ai.mana >= 2 && !state.defensiveUrgency && !ai._didCoreBoostThisTurn) {
      for (let i = 0; i < E.MAX_BOARD; i++) {
        const cr = ai.board[i];
        if (cr && (cr.cores || 1) < 3 && E.canMoveCore(duel, "ai", i, 1)) {
          const m = inspectCardMechanics(cr.card);
          if (m.hasOnAttack || cr.keywords.has("DOUBLE_STRIKE") || cr.keywords.has("TRIPLE_BREAKER") || cr.cost >= 4) {
            ai._didCoreBoostThisTurn = true;
            think(duel, `💎 [${cr.card.name_tr || cr.card.name_en}] üzerine Core yükleyerek Lv2/Lv3 BP gücünü açıyor!`, `💎 Boosting [${cr.card.name_en}] with Core to unlock Lv2/Lv3 BP!`);
            onBeforeStep();
            E.moveCoreToCreature(duel, "ai", i, 1);
            onAfterStep();
            return scheduleNext(duel, onBeforeStep, onAfterStep, onFinish);
          }
        }
      }
    }

    // 2. Mechanic-Driven Hand Play (Cost Reducers / Draws / Removal / Reanimate / Synergies)
    const bestPlay = pickBestHandMove(duel, state);
    if (bestPlay) {
      // If AI wants to summon a Tank into CENTER [1], and [1] currently holds a fragile unit while a flank is free, slide it first!
      if (bestPlay.card.type === "CREATURE" && bestPlay.mech && bestPlay.mech.isTank && ai.board[1] && (ai.board[0] === null || ai.board[2] === null)) {
        const curCenter = ai.board[1];
        const curMech = inspectCardMechanics(curCenter.card);
        if (!curMech.isTank) {
          const flank = ai.board[0] === null ? 0 : 2;
          if (E.canMoveCreature(duel, "ai", 1, flank)) {
            think(duel, "🛡️ Tank mekaniği CENTER'a geçebilsin diye saldırganı kanada kaydırıyor!", "🛡️ Shifting attacker to Wing so Tank guards CENTER!");
            onBeforeStep();
            E.moveCreature(duel, "ai", 1, flank);
            onAfterStep();
            return scheduleNext(duel, onBeforeStep, onAfterStep, onFinish);
          }
        }
      }
      const execAiPlay = () => {
        if (duel.winner || !ai.hand[bestPlay.idx]) {
          onAfterStep();
          return scheduleNext(duel, onBeforeStep, onAfterStep, onFinish);
        }
        const msg = describePlayThought(bestPlay.card, bestPlay.mech || inspectCardMechanics(bestPlay.card), bestPlay.laneIdx, bestPlay.target, state);
        think(duel, bestPlay.asSetTrap ? (isTr() ? "🕳️ Arka sıraya gizli Tuzak / Burst kuruyor..." : "🕳️ Setting face-down Trap / Burst...") : msg.tr, bestPlay.asSetTrap ? "🕳️ Setting face-down Trap / Burst..." : msg.en);
        onBeforeStep();
        E.playCard(duel, "ai", bestPlay.idx, bestPlay.laneIdx ?? -1, bestPlay.target, bestPlay.asSetTrap ? { asSetTrap: true } : {});
        onAfterStep();
        return scheduleNext(duel, onBeforeStep, onAfterStep, onFinish);
      };
      if (!bestPlay.asSetTrap && bestPlay.card.type === "SPELL" && typeof duel.onBeforeAiSpell === "function") {
        duel.onBeforeAiSpell(bestPlay.card, execAiPlay);
        return;
      }
      return execAiPlay();
    }

    // 3. Pre-Combat Creature ACT abilities (non-Refresh abilities execute BEFORE attacking!)
    for (let i = 0; i < E.MAX_BOARD; i++) {
      if (!E.canUseCreatureAct(duel, "ai", i)) continue;
      const cr = ai.board[i];
      const actAb = (cr.card.abilities || []).find(a => a.trigger === "ACT");
      if (!actAb) continue;
      if (actAb.action === "ACT_REFRESH_ALLY" || actAb.action === "REFRESH_ALLY") continue; // Save Refresh for AFTER an ally attacks!
      if (actAb.action === "CHAOS_EMPEROR_NUKE") {
        const oppCount = state.pUnits.length + duel.sides.player.hand.length;
        if (oppCount < 3 && duel.sides.player.hp > 6) continue;
      }
      if (actAb.action === "DESTROY_TARGET" || actAb.action === "ACT_REWIND_SINGLE") {
        if (state.pUnits.length === 0) continue;
      }
      if (cr.card.slug === "vg_seven_sisters_lucifer_pride" && ai.hp > 18) continue;
      think(duel, `⚡ [${cr.card.name_tr || cr.card.name_en}] [ACT: ${actAb.action}] çalıştırıyor!`, `⚡ Triggering [${cr.card.name_en}] [ACT: ${actAb.action}]!`);
      onBeforeStep();
      E.useCreatureAct(duel, "ai", i);
      onAfterStep();
      return scheduleNext(duel, onBeforeStep, onAfterStep, onFinish);
    }

    // 3.5 Battle Spirits CrossOver Core Empowerment (Soul Core + Lv2/Lv3 Breakpoint Upgrade BEFORE Combat!)
    if (ai.soulCoreOn === "reserve" && state.aiUnits.length > 0 && !ai._didSoulCoreThisTurn) {
      const bestU = state.aiUnits.slice().sort((a, b) =>
        (b.cr.exhausted ? 0 : 1) - (a.cr.exhausted ? 0 : 1) ||
        b.arenaAtk - a.arenaAtk
      )[0];
      if (bestU && !bestU.cr.hasSoulCore) {
        ai._didSoulCoreThisTurn = true;
        think(duel, `🔥 Ruh Çekirdeğini [${bestU.cr.card.name_tr || bestU.cr.card.name_en}] üzerine yüklüyor (+1000 ATK/DEF)!`, `🔥 Infusing Soul Core into [${bestU.cr.card.name_en}]!`);
        onBeforeStep();
        E.toggleSoulCore(duel, "ai", bestU.laneIdx);
        onAfterStep();
        return scheduleNext(duel, onBeforeStep, onAfterStep, onFinish);
      }
    }
    const coreUpg = !ai._didUpgradeThisTurn ? pickSmartCoreUpgrade(duel, state) : null;
    if (coreUpg) {
      ai._didUpgradeThisTurn = true;
      if (coreUpg.isBackrow) {
        think(duel, `⚙️ [${coreUpg.cr.card.name_tr || coreUpg.cr.card.name_en}] Nexus'unu Lv2'ye çıkarıyor!`, `⚙️ Powering [${coreUpg.cr.card.name_en}] Nexus to Lv2!`);
        onBeforeStep();
        E.moveCoreToBackrow(duel, "ai", coreUpg.slotIdx, 1);
      } else {
        think(duel, `💎 [${coreUpg.cr.card.name_tr || coreUpg.cr.card.name_en}] için Core aktararak Lv${coreUpg.nextLv}'e yükseliyor!`, `💎 Transferring Core to level [${coreUpg.cr.card.name_en}] to Lv${coreUpg.nextLv}!`);
        onBeforeStep();
        E.moveCoreToCreature(duel, "ai", coreUpg.laneIdx, 1);
      }
      onAfterStep();
      return scheduleNext(duel, onBeforeStep, onAfterStep, onFinish);
    }

    // 4. Mechanic-Sequenced Tactical Combat
    const atkChoice = pickBestAttack(duel, state);
    if (atkChoice) {
      if (duel.step !== "ATTACK") E.setStep(duel, "ATTACK");
      const execAiAttack = () => {
        if (duel.winner || !ai.board[atkChoice.laneIdx]) {
          onAfterStep();
          return scheduleNext(duel, onBeforeStep, onAfterStep, onFinish);
        }
        const aCard = ai.board[atkChoice.laneIdx].card;
        if (atkChoice.target.type === "HERO") {
          if (atkChoice.mech && atkChoice.mech.hasOnAttack) {
            think(duel, `⚔️ [${aCard.name_tr || aCard.name_en}] [ON ATTACK] mekaniği ile saldırıyor!`, `⚔️ [${aCard.name_en}] strikes with [ON ATTACK] trigger!`);
          } else {
            think(duel, state.lethalMode ? "💥 İŞİNİ BİTİRİYORUM — TAM SALDIRI!" : "🗡️ Center açık — Doğrudan saldırıyorum!", state.lethalMode ? "💥 LETHAL STRIKE!" : "🗡️ Center open — Direct Fighter Strike!");
          }
        } else if (atkChoice.reason === "VALUE_KILL") {
          think(duel, `♟️ [${aCard.name_tr || aCard.name_en}] avantajlı takasa giriyor!`, `♟️ [${aCard.name_en}] takes a favorable value trade!`);
        } else {
          think(duel, "🛡️ Center/Siper savunmasını kırıyorum!", "🛡️ Breaking your Center/Guard!");
        }
        onBeforeStep();
        E.attackTarget(duel, "ai", atkChoice.laneIdx, atkChoice.target);
        onAfterStep();
        return scheduleNext(duel, onBeforeStep, onAfterStep, onFinish);
      };
      if (typeof duel.onBeforeAiAttack === "function") {
        duel.onBeforeAiAttack(atkChoice, execAiAttack);
        return;
      }
      return execAiAttack();
    }

    // 4.2 Post-Combat Refresh ACT (now that allies attacked & rested, refresh them to strike again!)
    for (let i = 0; i < E.MAX_BOARD; i++) {
      if (!E.canUseCreatureAct(duel, "ai", i)) continue;
      const cr = ai.board[i];
      const actAb = (cr.card.abilities || []).find(a => a.trigger === "ACT");
      if (actAb && (actAb.action === "ACT_REFRESH_ALLY" || actAb.action === "REFRESH_ALLY")) {
        think(duel, "⚡ Saldırı sonrası [ACT: REFRESH] ile müttefiki tekrar ayağa kaldırıyor!", "⚡ Post-attack [ACT: REFRESH] re-standing ally!");
        onBeforeStep();
        E.useCreatureAct(duel, "ai", i);
        onAfterStep();
        return scheduleNext(duel, onBeforeStep, onAfterStep, onFinish);
      }
    }

    // 4.5 Tactical Board Repositioning: slide standing tank into empty CENTER [1] to defend!
    if (ai.board[1] === null && (state.defensiveUrgency || state.pUnits.length > 0)) {
      const tankFlanks = [0, 2].filter(f => E.canMoveCreature(duel, "ai", f, 1));
      tankFlanks.sort((a, b) => creatureThreatValue(duel, "ai", ai.board[b]) - creatureThreatValue(duel, "ai", ai.board[a]));
      if (tankFlanks.length > 0) {
        think(duel, "🛡️ Canımı korumak için birimi CENTER yuvasına kaydırıyorum!", "🛡️ Moving Spirit into CENTER to guard Life!");
        onBeforeStep();
        E.moveCreature(duel, "ai", tankFlanks[0], 1);
        onAfterStep();
        return scheduleNext(duel, onBeforeStep, onAfterStep, onFinish);
      }
    }

    // 5. Optional Burst Creature Reserve Set (ONLY when board is full and rear has space!)
    if (ai.board.every(b => b !== null)) {
      for (let i = 0; i < ai.hand.length; i++) {
        if (ai.hand[i].card.type === "CREATURE" && E.canPlayCard(duel, "ai", i, true)) {
          think(duel, "🕳️ Mekanik [BURST] arka sıraya kuruluyor...", "🕳️ Setting [BURST] card in Rear Zone...");
          onBeforeStep();
          E.playCard(duel, "ai", i, -1, null, { asSetTrap: true });
          onAfterStep();
          return scheduleNext(duel, onBeforeStep, onAfterStep, onFinish);
        }
      }
    }

    // 5.5 End-of-Turn Core Charge & Draw (same post-turn Charge rule as player!)
    if (E.canChargeAndDraw(duel, "ai") && (ai.hand.length >= 4 || ai.hand.every(h => E.getCardCost(duel, "ai", h.card, false) > ai.mana))) {
      let dumpIdx = -1, lowestUtil = 9999;
      for (let i = 0; i < ai.hand.length; i++) {
        const c = ai.hand[i].card;
        const cost = E.getCardCost(duel, "ai", c, false);
        const u = creatureArenaUnits(c);
        const m = inspectCardMechanics(c);
        const util = (cost <= ai.mana + 1 ? 20 : -cost) + u.a + u.d + (m.actions.size * 3);
        if (util < lowestUtil) { lowestUtil = util; dumpIdx = i; }
      }
      if (dumpIdx >= 0) {
        think(duel, "💎 Tur Sonu Charge & Draw! +1 Core & 1 Kart!", "💎 End-of-Turn Charge & Draw! +1 Core & Draw 1!");
        onBeforeStep();
        E.chargeAndDraw(duel, "ai", dumpIdx);
        onAfterStep();
        return scheduleNext(duel, onBeforeStep, onAfterStep, onFinish);
      }
    }

    // 6. Done -> End Turn cleanly
    think(duel, "✓ Hamlem bitti — sıra sende!", "✓ Turn complete — your move!");
    onBeforeStep();
    E.endTurn(duel);
    onAfterStep();
    onFinish();
  }

  function scheduleNext(duel, onBeforeStep, onAfterStep, onFinish) {
    if (duel.winner) {
      onFinish();
      return;
    }
    // Battle Spirits CrossOver Authentic Pacing: give players time to read abilities, triggers & animations
    const spd = (window.APP_STATE && window.APP_STATE.settings.animSpeed) || 1;
    setTimeout(() => stepAI(duel, onBeforeStep, onAfterStep, onFinish), Math.max(900, 1400 / spd));
  }

  function runAITurn(duel, onBeforeStep, onAfterStep, onFinish) {
    if (!duel || duel.winner || duel.activeSide !== "ai") {
      onFinish();
      return;
    }
    const ai = duel.sides.ai;
    ai._didCoreBoostThisTurn = false;
    ai._didSoulCoreThisTurn = false;
    ai._didUpgradeThisTurn = false;

    think(duel, "🤔 Tüm kart mekaniklerini inceliyor... (Battle Spirits Phase Order)", "🤔 Reading card mechanics & board timing...");
    onAfterStep();
    const spd = (window.APP_STATE && window.APP_STATE.settings.animSpeed) || 1;
    setTimeout(() => stepAI(duel, onBeforeStep, onAfterStep, onFinish), Math.max(800, 1200 / spd));
  }

  window.AI = {
    runAITurn,
    analyzeBoard,
    inspectCardMechanics,
  };
})();
