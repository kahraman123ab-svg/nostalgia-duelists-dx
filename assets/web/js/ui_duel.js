// Fullscreen Battle Spirits CrossOver (バトルスピリッツ クロスオーバー) Playmat & Kinetic Duel Controller
(function () {
  let duel = null;
  let duelConfig = null;
  let selection = null;
  // { kind: 'HAND_CARD', handIdx, card, step: 'LANE'|'BACKROW'|'TARGET', validTargets, targetBackrow }
  // { kind: 'ATTACKER', laneIdx, validTargets, validMoveLanes }
  // { kind: 'CHARGE' }
  let dragState = null; // { kind: 'HAND', handIdx, card } | { kind: 'BOARD_CARD', laneIdx }
  let flashState = null; // { atkChoice, resumeFn, timerId }
  let postTurnChargePrompt = false;
  let rewardsGranted = false;
  let showLog = false;
  let hoveredCard = null;
  let aiBusy = false;

  let preSnapshot = null;
  let queuedAnims = [];
  let lastHandCardRect = null;
  let pendingToast = null;

  function snapshotPositions() {
    const snap = { board: {}, hand: {}, deck: {}, gy: {}, hero: {}, backrow: {}, gauge: {} };
    document.querySelectorAll("[data-board-slot]").forEach(el => {
      snap.board[el.getAttribute("data-board-slot")] = window.RENDERER.fx.rectOf(el);
    });
    document.querySelectorAll("[data-hand-idx]").forEach(el => {
      snap.hand[el.getAttribute("data-hand-idx")] = window.RENDERER.fx.rectOf(el);
    });
    document.querySelectorAll("[data-deck-pill]").forEach(el => {
      snap.deck[el.getAttribute("data-deck-pill")] = window.RENDERER.fx.rectOf(el);
    });
    document.querySelectorAll("[data-gy-pill]").forEach(el => {
      snap.gy[el.getAttribute("data-gy-pill")] = window.RENDERER.fx.rectOf(el);
    });
    document.querySelectorAll("[data-gauge-pill]").forEach(el => {
      snap.gauge[el.getAttribute("data-gauge-pill")] = window.RENDERER.fx.rectOf(el);
    });
    document.querySelectorAll("[data-hero-box]").forEach(el => {
      snap.hero[el.getAttribute("data-hero-box")] = window.RENDERER.fx.rectOf(el);
    });
    document.querySelectorAll("[data-backrow-slot]").forEach(el => {
      snap.backrow[el.getAttribute("data-backrow-slot")] = window.RENDERER.fx.rectOf(el);
    });
    return snap;
  }

  function startDuel(config) {
    duelConfig = config;
    rewardsGranted = false;
    selection = null;
    dragState = null;
    postTurnChargePrompt = false;
    if (flashState && flashState.timerId) clearTimeout(flashState.timerId);
    flashState = null;
    aiBusy = false;
    queuedAnims = [];
    preSnapshot = null;

    document.body.classList.add("in-duel");

    // BULLETPROOF DECK RETRIEVAL (Supports config.playerDeckIds, activeDeck, or fallback)
    let pDeck = config.playerDeckIds;
    if (!pDeck || !Array.isArray(pDeck) || pDeck.length === 0) {
      const activeDeck = window.STORE ? window.STORE.getActiveDeck() : null;
      if (activeDeck && Array.isArray(activeDeck.cardIds) && activeDeck.cardIds.length > 0) {
        pDeck = activeDeck.cardIds.slice();
      } else if (window.APP_STATE && window.APP_STATE.decks && window.APP_STATE.decks.length > 0) {
        pDeck = window.APP_STATE.decks[0].cardIds.slice();
      }
    }
    
    // Safety check: if pDeck contains valid card IDs or is too small
    if (!pDeck || !Array.isArray(pDeck) || pDeck.length < 15) {
      const fallback = (window.CARDS || []).slice(0, 24).map(c => c.id);
      pDeck = pDeck && pDeck.length ? pDeck.concat(fallback.slice(0, Math.max(0, 24 - pDeck.length))) : fallback;
    }
    // Make sure all IDs exist in CARDS_BY_ID
    pDeck = pDeck.filter(id => window.CARDS_BY_ID[id] || window.CARDS_BY_ID[String(id)] || window.CARDS_BY_ID[Number(id)]);
    if (pDeck.length < 10) {
      pDeck = (window.CARDS || []).slice(0, 24).map(c => c.id);
    }

    window.RENDERER.fx.setFaction(config.aiFaction);
    window.RENDERER.fx.clearAimBeam();
    window.AUDIO.playBgm(config.bossObj ? "boss" : "duel");
    window.APP_STATE.stats.duelsPlayed += 1;
    window.STORE.save();

    duel = window.ENGINE.createDuel({
      playerDeckIds: pDeck,
      aiDeckIds: config.aiDeckIds,
      playerHp: 100,
      aiHp: config.aiHp ? Math.max(100, config.aiHp) : 100,
      aiName: config.aiName,
      aiFaction: config.aiFaction,
      bossObj: config.bossObj || null,
      onEvent: handleDuelEvent,
    });
    window.currentDuel = duel;

    // Register interactive Battle Spirits CrossOver Flash Timing hook before AI attack resolves
    duel.onBeforeAiAttack = (atkChoice, resumeFn) => {
      if (!duel || duel.winner) {
        resumeFn();
        return;
      }
      const p = duel.sides.player;
      const E = window.ENGINE;
      const hasFlashHand = p.hand.some((h, idx) => h.card.type === "SPELL" && E.canPlayCard(duel, "player", idx));
      const hasFlashBackrow = p.backrow.some((br, idx) => br && br.kind === "SET_SPELL" && E.canUseBackrowSpell(duel, "player", idx));

      const atkEl = elForLane("ai", atkChoice.laneIdx);
      const tgtEl = atkChoice.target.type === "HERO"
        ? elForHero("player")
        : elForLane("player", atkChoice.target.laneIdx);
      if (atkEl && tgtEl) {
        window.RENDERER.fx.setAimBeam(atkEl, tgtEl, "#ff3366");
      }

      if (hasFlashHand || hasFlashBackrow) {
        window.AUDIO.sfx("shield");
        window.RENDERER.fx.showPhaseSweep("FLASH TIMING!", "Cast Flash Magic or Pass to Clash", "#38bdf8");
        flashState = { atkChoice, resumeFn };
        render();
      } else {
        window.RENDERER.fx.showPhaseSweep("ATTACK STEP", `${duel.aiName} Declares Attack!`, "#ff3366");
        const spd = (window.APP_STATE && window.APP_STATE.settings.animSpeed) || 1;
        setTimeout(() => {
          window.RENDERER.fx.clearAimBeam();
          resumeFn();
        }, Math.max(220, 420 / spd));
      }
    };

    render();

    // Launch crisp Battle Spirits CrossOver VS Clash Screen before Battle Start
    const pAce = (pDeck || []).map(id => window.CARDS_BY_ID[id]).find(c => c && ["MYTHIC", "LEGENDARY", "EPIC"].includes(c.rarity))
      || (duel.sides.player.buddyCard);
    const aAce = duel.bossObj || duel.sides.ai.buddyCard;
    try {
      window.RENDERER.fx.showVsClash(
        {
          name: "CROSSOVER BATTLER",
          sub: (window.STORE && window.STORE.getActiveDeck() && window.STORE.getActiveDeck().name) || "ALL-STAR DECK",
          art: pAce ? (pAce.fullArt || pAce.art) : "",
          remoteArt: pAce ? (pAce.remoteFullArt || pAce.remoteArt) : "",
        },
        {
          name: duel.aiName || "AI RIVAL",
          sub: (window.STORE.FACTIONS.find(f => f.id === duel.aiFaction) || {}).name || duel.aiFaction || "CROSSOVER",
          art: aAce ? (aAce.art || aAce.fullArt) : "",
          remoteArt: aAce ? (aAce.remoteArt || aAce.fullArt) : "",
        },
        () => {
          if (duel && !duel.winner) {
            window.RENDERER.fx.showPhaseSweep("BATTLE START!", `TURN 1 • MAIN STEP`, "#00e5a8");
          }
        }
      );
    } catch(errVs) {
      console.warn("VS Clash skipped safely:", errVs);
      if (duel && !duel.winner) {
        window.RENDERER.fx.showPhaseSweep("BATTLE START!", `TURN 1 • MAIN STEP`, "#00e5a8");
      }
    }
  }

  function elForLane(side, laneIdx) {
    return document.querySelector(`[data-board-slot="${side}-${laneIdx}"]`);
  }

  function elForHero(side) {
    return document.querySelector(`[data-hero-box="${side}"]`);
  }

  function elForBackrow(side, slotIdx) {
    return document.querySelector(`[data-backrow-slot="${side}-${slotIdx}"]`);
  }

  function elForReserve(side) {
    return document.querySelector(`[data-gauge-pill="${side}"]`);
  }

  function showEffectToast(text, color = "#00e5a8") {
    pendingToast = { text, color };
    const toast = document.getElementById("playmat-fx-toast");
    if (toast) {
      toast.textContent = text;
      toast.style.borderColor = color;
      toast.style.color = color;
      toast.classList.add("is-show");
      clearTimeout(toast._tid);
      toast._tid = setTimeout(() => toast.classList.remove("is-show"), 1350);
    }
  }

  function handleDuelEvent(ev) {
    // Check Burst trigger when life is reduced or on attack
    if (ev.type === "LIFE_DAMAGE" || ev.type === "ATTACK_START") {
      if (window.BSC_MAGIC_NEXUS_SYSTEM) {
        window.BSC_MAGIC_NEXUS_SYSTEM.checkAndTriggerBurst(duel, ev.type === "LIFE_DAMAGE" ? "Can Kaybı" : "Saldırı");
      }
    }
    // [PIRATE CLIMAX BGM RULE]
    // If either player is at 20 or less HP, and ANY pirate card is on the field, switch to One Piece Battle Climax BGM!
    if ((duel.playerHp <= 20 || duel.aiHp <= 20) && !duel._pirateBgmPlayed) {
      const allCreatures = [
        ...(duel.playerLanes || []),
        ...(duel.aiLanes || []),
        ...((duel.sides && duel.sides.player && duel.sides.player.board) || []),
        ...((duel.sides && duel.sides.ai && duel.sides.ai.board) || [])
      ].filter(Boolean);

      const hasPirate = allCreatures.some(cr => {
        const c = cr.card || cr;
        const txt = (String(c.name_en || "") + " " + String(c.name_tr || "") + " " + String(c.faction || "") + " " + String(c.subtype || "") + " " + String(c.tribe || "")).toUpperCase();
        return txt.includes("PIRATE") || txt.includes("KORSAN") || txt.includes("ONE_PIECE") || txt.includes("STRAW HAT") || txt.includes("LUFFY") || txt.includes("ZORO") || txt.includes("SHANKS") || txt.includes("KAIDO");
      });

      if (hasPirate) {
        duel._pirateBgmPlayed = true;
        if (window.AUDIO && window.AUDIO.playBgm) {
          window.AUDIO.playBgm("one_piece_pirate_battle", true);
        }
        if (duel.addLog) {
          duel.addLog("🏴‍☠️ [SON 20 CAN KORSAN ALARMI]: Sahada Korsan tespit edildi! One Piece Savaş Müziği devreye girdi!");
        }
        if (window.RENDERER && window.RENDERER.fx && window.RENDERER.fx.showPhaseSweep) {
          window.RENDERER.fx.showPhaseSweep("☠️ OVERTAKEN PIRATE CLIMAX", "SON 20 CAN • KORSAN SAVAŞI!", "#eab308");
        }
      }
    }

    const fx = window.RENDERER.fx;
    const col = ev.card ? (window.STORE.FACTION_COLORS[ev.card.faction] || "#00e5a8") : "#00e5a8";

    switch (ev.type) {
      case "DRAW":
        window.AUDIO.sfx("draw");
        queuedAnims.push({ type: "FLY_DRAW", side: ev.side, card: ev.card });
        break;
      case "CHARGE_GAUGE":
        window.AUDIO.sfx("click");
        queuedAnims.push({ type: "FLY_CHARGE", side: ev.side, card: ev.card });
        showEffectToast("💎 CORE CHARGE & DRAW! +1 CORE", "#38bdf8");
        break;
      case "CORE_STEP":
        queuedAnims.push({ type: "CORE_GAIN_FX", side: ev.side, amount: ev.amount });
        break;
      case "CORE_MOVE":
        if (window.BSC_LEVEL_EVOLUTION && duel) {
          const creature = ev.side === "player" ? (duel.playerLanes && duel.playerLanes[ev.laneIdx]) : (duel.aiLanes && duel.aiLanes[ev.laneIdx]);
          const targetSlot = document.querySelector(`.bsc-lane-creature[data-side="${ev.side}"][data-idx="${ev.laneIdx}"]`);
          window.BSC_LEVEL_EVOLUTION.onCoreLevelShift(duel, ev.side, creature, ev.level, ev.card || (creature && creature.card), targetSlot);
        }
        window.AUDIO.sfx("shield");
        queuedAnims.push({ type: "CORE_TRANSFER_FX", side: ev.side, laneIdx: ev.laneIdx, delta: ev.delta, level: ev.level });
        showEffectToast(ev.delta > 0 ? `💎 CORE BOOST -> Lv${ev.level}!` : `💎 CORE -> RESERVE`, "#38bdf8");
        break;
      case "SOUL_CORE_MOVE":
        window.AUDIO.sfx("fanfare");
        queuedAnims.push({ type: "SOUL_TRANSFER_FX", side: ev.side, laneIdx: ev.laneIdx, hasSoulCore: ev.hasSoulCore });
        showEffectToast(ev.hasSoulCore ? "🔥 SOUL CORE INFUSED! (+ATK/DEF)" : "🔴 SOUL CORE -> RESERVE", "#f87171");
        break;
      case "STEP_CHANGE":
        window.AUDIO.sfx("click");
        fx.showPhaseSweep(
          `${ev.step} STEP`,
          duel && duel.activeSide === "player" ? "YOUR TURN" : (duel ? duel.aiName + "'s TURN" : ""),
          ev.step === "ATTACK" ? "#ff3366" : "#00e5a8"
        );
        break;
      case "TURN_START":
        window.AUDIO.sfx("shield");
        fx.showPhaseSweep(
          ev.side === "player" ? `PLAYER TURN ${ev.turn}` : `OPPONENT TURN`,
          "CORE -> DRAW -> REFRESH -> MAIN STEP",
          ev.side === "player" ? "#00e5a8" : "#ff4d6d"
        );
        break;
      case "SUMMON":
        window.AUDIO.sfx("summon");
        if (window.TRIGGER_CARD_ANIMATION) {
          window.TRIGGER_CARD_ANIMATION(ev.card, null);
        }
        if (window.RULE_INTERPRETER && duel) {
          const creature = ev.side === 'player' ? (duel.playerLanes && duel.playerLanes[ev.laneIdx]) : (duel.aiLanes && duel.aiLanes[ev.laneIdx]);
          window.RULE_INTERPRETER.onSummon(duel, ev.side, creature, ev.card);
        if (window.GRAMMATICAL_ENGINE) {
          window.GRAMMATICAL_ENGINE.dispatchEvent("EVENT_ON_ENTER", { duel, side: ev.side, creature, card: ev.card });
        if (window.SCG_ENGINE) {
          window.SCG_ENGINE.executeWithAudit(duel, ev.side, creature, ev.card, ev.laneIdx);
        if (window.UNIVERSAL_1515_ENGINE) {
          window.UNIVERSAL_1515_ENGINE.resolveCardMechanics(duel, ev.side, creature, ev.card, null);
        if (window.ARCHETYPE_ENGINE) {
          const targetSlot = document.querySelector(`.bsc-lane-creature[data-side="${ev.side}"][data-idx="${ev.laneIdx}"]`);
          window.ARCHETYPE_ENGINE.triggerArchetypeKinematics(duel, ev.card, targetSlot);
        }
        }
        }
        }
        }
        queuedAnims.push({
          type: "FLY_SUMMON",
          side: ev.side,
          laneIdx: ev.laneIdx,
          card: ev.card,
          byEffect: ev.byEffect,
          isAce: ev.isAce,
          col,
        });
        if (ev.isAce && !ev.byEffect) {
          fx.showCutIn(ev.card, "✨ SPIRIT ADVENT!", col);
        }
        break;
      case "CALL_OVER":
        window.AUDIO.sfx("destroy");
        queuedAnims.push({ type: "FLY_DEATH", side: ev.side, laneIdx: ev.laneIdx, card: ev.card });
        showEffectToast("🔁 CALL OVER!", "#f59e0b");
        break;
      case "MOVE_CREATURE":
        window.AUDIO.sfx("click");
        queuedAnims.push({ type: "FLY_MOVE", side: ev.side, fromLane: ev.fromLane, toLane: ev.toLane, card: ev.card });
        showEffectToast(`💨 MOVE -> ${window.ENGINE.ZONE_NAMES[ev.toLane]}`, "#38bdf8");
        break;
      case "STAND_PHASE":
        window.AUDIO.sfx("shield");
        queuedAnims.push({ type: "REFRESH_WAVE", side: ev.side });
        showEffectToast("💠 REFRESH STEP!", "#38bdf8");
        break;
      case "BUDDY_CALL":
        window.AUDIO.sfx("fanfare");
        fx.showCutIn(ev.card, "🤝 SOUL BUDDY CALL! +3 LIFE +1 CORE", "#fbbf24");
        // fx.shake(7, 0.2);
        break;
      case "SPELL_CAST":
        window.AUDIO.sfx(ev.card && ev.card.type === "TRAP" ? "trap" : "fireball");
        queuedAnims.push({ type: "SPELL_BACKROW_FX", side: ev.side, card: ev.card, target: ev.target, slotIdx: ev.slotIdx ?? -1, col });
        if (ev.card && ev.card.type === "ARTIFACT") {
          showEffectToast(`⚙️ NEXUS ETKİSİ: ${window.I18N.cardName(ev.card)}!`, "#2dd4bf");
        } else if (ev.card && ev.card.type === "TRAP") {
          showEffectToast(`💥 TUZAK ÇALIŞTI: ${window.I18N.cardName(ev.card)}!`, "#f43f5e");
        } else {
          showEffectToast(`⚡ BÜYÜ / SPELL: ${window.I18N.cardName(ev.card)}!`, col);
        }
        break;
      case "TRAP_SET":
        window.AUDIO.sfx("click");
        queuedAnims.push({ type: "FLY_SET", side: ev.side, slotIdx: ev.slotIdx, card: ev.card, faceDown: true });
        break;
      case "ARTIFACT_PLAYED":
        window.AUDIO.sfx("summon");
        queuedAnims.push({ type: "FLY_SET", side: ev.side, slotIdx: ev.slotIdx, card: ev.card, faceDown: false });
        showEffectToast(`⚙ NEXUS DEPLOYED: ${window.I18N.cardName(ev.card)}`, "#2dd4bf");
        break;
      case "TRAP_TRIGGERED":
        window.AUDIO.sfx("trap");
        fx.showCutIn(ev.card, "💥 BURST ACTIVATED!", "#f43f5e");
        // fx.shake(7, 0.22);
        break;
      case "COUNTER_SPELL":
        window.AUDIO.sfx("trap");
        fx.showCutIn(ev.card, "⛔ COUNTER — NEGATED!", "#38bdf8");
        // fx.shake(7, 0.22);
        break;
      case "CHAOS_NUKE":
        window.AUDIO.sfx("fireball");
        // fx.shake(12, 0.45);
        fx.spawnBurst({ x: window.innerWidth / 2, y: window.innerHeight / 2 }, "#f43f5e", 45);
        showEffectToast("💥 CHAOS EMPEROR NUKE!", "#f43f5e");
        break;
      case "EFFECT_CALLOUT":
        showEffectToast(ev.text, ev.color || "#fbbf24");
        break;
      case "BURST_CUTIN":
        window.AUDIO.sfx("trap");
        fx.showCutIn(ev.card, "💥 BURST TRIGGER!", "#a855f7");
        // fx.shake(7, 0.22);
        break;
      case "SHIELD_TRIGGER_CUTIN":
        window.AUDIO.sfx("trap");
        fx.showCutIn(ev.card, "🛡️ SHIELD TRIGGER!", "#38bdf8");
        // fx.shake(8, 0.28);
        break;
      case "OVERTRIGGER_CUTIN":
        window.AUDIO.sfx("fanfare");
        fx.showCutIn(ev.card, "🌟 OVERTRIGGER +100M!", "#fbbf24");
        // fx.shake(7, 0.22);
        break;
      case "METEORBURN_KILL":
        window.AUDIO.sfx("fireball");
        fx.showCutIn(ev.card, "🔥 MEGA METEORBURN!", "#ef4444");
        break;
            case "DRIVE_CHECK_REVEAL":
        if (window.CROSSOVER_ANIM && ev.revealedCard) {
          window.CROSSOVER_ANIM.showDriveCheck(ev.revealedCard, ev.driveIdx, true);
        }
        break;
case "ATTACK_START":
        window.AUDIO.sfx("slash");
        queuedAnims.push({ type: "LUNGE", side: ev.side, laneIdx: ev.laneIdx, target: ev.target, col });
        break;
      case "ATTACK_CLASH":
        queuedAnims.push({ type: "CLASH_VORTEX", ev });
        break;
      case "CREATURE_DAMAGE":
        setTimeout(() => {
          const cEl = elForLane(ev.side, ev.laneIdx);
          fx.spawnFloatText(cEl, `-${ev.amount}`, "#ff5566");
          if (window.triggerGlassShatterOnElement && cEl) {
            window.triggerGlassShatterOnElement(cEl);
          }
        }, 110);
        break;
      case "HERO_DAMAGE":
        window.AUDIO.sfx("slash");
        setTimeout(() => {
          fx.spawnBurst(elForHero(ev.side), "#ff4d6d", 24);
          fx.spawnFloatText(elForHero(ev.side), `-${ev.amount} LIFE`, "#ff4455");
          // fx.shake(9, 0.26);
        }, 110);
        break;
      case "HERO_HEAL":
      case "HEAL":
        window.AUDIO.sfx("heal");
        setTimeout(() => {
          const hel = ev.laneIdx !== undefined ? elForLane(ev.side, ev.laneIdx) : elForHero(ev.side);
          fx.spawnBurst(hel, "#4ade80", 14);
          fx.spawnFloatText(hel, `+${ev.amount}`, "#4ade80");
        }, 70);
        break;
      case "SHIELD_BREAK":
        window.AUDIO.sfx("shield");
        setTimeout(() => {
          fx.spawnBurst(elForLane(ev.side, ev.laneIdx), "#38bdf8", 18);
          fx.spawnFloatText(elForLane(ev.side, ev.laneIdx), "GUARD!", "#38bdf8");
        }, 70);
        break;
      case "INTERCEPT_BLOCK":
        window.AUDIO.sfx("shield");
        fx.showCutIn(ev.card, "🛡 AUTO INTERCEPT / GUARD!", "#38bdf8");
        setTimeout(() => {
          const bel = elForLane(ev.side, ev.laneIdx);
          fx.spawnBurst(bel, "#38bdf8", 24);
          fx.spawnFloatText(bel, "🛡 INTERCEPT!", "#38bdf8");
        }, 50);
        break;
      case "GUARD_BLOCK":
        window.AUDIO.sfx("shield");
        fx.showCutIn(ev.card, `🛡 AUTO GUARD (-${ev.amount} DMG)`, "#fbbf24");
        setTimeout(() => fx.spawnFloatText(elForHero(ev.side), `🛡 GUARD -${ev.amount}`, "#fbbf24"), 60);
        break;
      case "RECOIL_2_3":
        window.AUDIO.sfx("damage");
        // fx.shake(6, 0.2);
        setTimeout(() => {
          const rel = elForLane(ev.side, ev.laneIdx);
          fx.spawnBurst(rel, "#f43f5e", 20);
          fx.spawnFloatText(rel, ev.broken ? "💔 PUAN 0 • KIRILDI!" : `💥 -2/3 CAN (-${ev.amount})`, "#f43f5e");
        }, 90);
        break;
      case "FREEZE":
        window.AUDIO.sfx("freeze");
        setTimeout(() => {
          fx.spawnBurst(elForLane(ev.side, ev.laneIdx), "#7dd3fc", 16);
          fx.spawnFloatText(elForLane(ev.side, ev.laneIdx), "REST!", "#bae6fd");
        }, 70);
        break;
      case "BUFF":
        window.AUDIO.sfx("heal");
        setTimeout(() => {
          fx.spawnBurst(elForLane(ev.side, ev.laneIdx), "#fde047", 14);
          if (ev.atk || ev.hp) {
            fx.spawnFloatText(elForLane(ev.side, ev.laneIdx), `+${ev.atk}/+${ev.hp}`, "#fde047");
          }
        }, 70);
        break;
      case "REFRESH":
        window.AUDIO.sfx("shield");
        setTimeout(() => {
          fx.spawnBurst(elForLane(ev.side, ev.laneIdx), "#38bdf8", 16);
          fx.spawnFloatText(elForLane(ev.side, ev.laneIdx), "REFRESH!", "#38bdf8");
        }, 70);
        break;
      case "BOUNCE":
        window.AUDIO.sfx("freeze");
        queuedAnims.push({ type: "FLY_BOUNCE", side: ev.side, laneIdx: ev.laneIdx, card: ev.card });
        break;
      case "CREATURE_DEATH":
        window.AUDIO.sfx("destroy");
        queuedAnims.push({ type: "FLY_DEATH", side: ev.side, laneIdx: ev.laneIdx, card: ev.card });
        break;
      case "BOARD_WIPE":
        window.AUDIO.sfx("fireball");
        // fx.shake(11, 0.35);
        break;
      case "ARMOR_GAIN":
        window.AUDIO.sfx("shield");
        setTimeout(() => fx.spawnFloatText(elForHero(ev.side), `+${ev.amount} ARM`, "#fbbf24"), 60);
        break;
      case "MANA_GAIN":
        window.AUDIO.sfx("heal");
        setTimeout(() => fx.spawnFloatText(elForReserve(ev.side) || elForHero(ev.side), `+${ev.amount} 💎`, "#38bdf8"), 60);
        break;
      case "MECHANIC_FX":
        queuedAnims.push({ type: "MECH_FRAMES", ev });
        break;
      case "GAMEOVER":
        if (ev.winner === "player") {
          window.AUDIO.playBgm("victory");
          window.AUDIO.sfx("fanfare");
        } else {
          window.AUDIO.sfx("destroy");
        }
        grantEndRewards(ev.winner);
        break;
    }
  }

  function flushMotionAnims() {
    if (pendingToast) {
      const pt = pendingToast;
      pendingToast = null;
      const toast = document.getElementById("playmat-fx-toast");
      if (toast) {
        toast.textContent = pt.text;
        toast.style.borderColor = pt.color;
        toast.style.color = pt.color;
        toast.classList.add("is-show");
        clearTimeout(toast._tid);
        toast._tid = setTimeout(() => toast.classList.remove("is-show"), 1350);
      }
    }
    if (!queuedAnims.length) return;
    const fx = window.RENDERER.fx;
    const R = window.RENDERER;
    const snap = preSnapshot || { board: {}, hand: {}, deck: {}, gy: {}, hero: {}, backrow: {}, gauge: {} };
    const list = queuedAnims.splice(0, queuedAnims.length);

    for (const a of list) {
      if (a.type === "FLY_DRAW") {
        const fromRect = snap.deck[a.side] || fx.rectOf(document.querySelector(`[data-deck-pill="${a.side}"]`));
        let toRect = null;
        if (a.side === "player") {
          const cards = document.querySelectorAll("[data-hand-idx]");
          if (cards.length) toRect = fx.rectOf(cards[cards.length - 1]);
        } else {
          toRect = fx.rectOf(document.querySelector(".enemy-hand"));
        }
        if (fromRect && toRect && a.card) {
          fx.flyCard({
            fromRect,
            toRect,
            card: a.card,
            faceDown: true,
            flipMidway: a.side === "player",
            durationMs: 310,
            arcHeight: 35,
          });
        }
      } else if (a.type === "FLY_CHARGE") {
        const fromRect = (a.side === "player" && lastHandCardRect) ? lastHandCardRect : (snap.hero[a.side] || fx.rectOf(elForHero(a.side)));
        const toRect = fx.rectOf(elForReserve(a.side)) || snap.gauge[a.side];
        if (fromRect && toRect && a.card) {
          fx.flyCard({ fromRect, toRect, card: a.card, rotateTo: 90, durationMs: 300, arcHeight: 40 });
          fx.flyCoreGems(fromRect, toRect, 1);
        }
        if (a.side === "player") lastHandCardRect = null;
      } else if (a.type === "REBIRTH_TRANSFORM_FX") {
        const laneEl = elForLane(a.side, a.laneIdx);
        if (laneEl && window.Multiverse3DEngine) {
          const cardEl = laneEl.querySelector('.pcard');
          window.Multiverse3DEngine.triggerRebirthEvolution(cardEl, a.newArt);
        }
      } else if (a.type === "BRAVE_EQUIP_FX") {
        const laneEl = elForLane(a.side, a.laneIdx);
        if (laneEl && window.Multiverse3DEngine) {
          const cardEl = laneEl.querySelector('.pcard');
          window.Multiverse3DEngine.triggerBraveEquip(cardEl, cardEl);
        }
      } else if (a.type === "CORE_GAIN_FX") {
        const resEl = elForReserve(a.side);
        if (resEl) {
          const resRect = fx.rectOf(resEl);
          const voidRect = { x: resRect.x - 45, y: a.side === "player" ? resRect.y + 40 : resRect.y - 40, w: 20, h: 20, cx: resRect.cx - 45, cy: resRect.cy + (a.side === "player" ? 40 : -40) };
          fx.flyCoreGems(voidRect, resRect, a.amount || 1);
        }
      } else if (a.type === "CORE_TRANSFER_FX") {
        const resEl = elForReserve(a.side);
        const slotEl = elForLane(a.side, a.laneIdx);
        if (resEl && slotEl) {
          const from = a.delta > 0 ? resEl : slotEl;
          const to = a.delta > 0 ? slotEl : resEl;
          fx.flyCoreGems(from, to, Math.abs(a.delta), {
            onArrive: () => {
              if (a.delta > 0) fx.spawnFloatText(slotEl, `Lv${a.level}!`, "#fde047");
            },
          });
        }
      } else if (a.type === "SOUL_TRANSFER_FX") {
        const resEl = elForReserve(a.side);
        const slotEl = elForLane(a.side, a.laneIdx);
        if (resEl && slotEl) {
          const from = a.hasSoulCore ? resEl : slotEl;
          const to = a.hasSoulCore ? slotEl : resEl;
          fx.flyCoreGems(from, to, 1, {
            isSoul: true,
            onArrive: () => {
              if (a.hasSoulCore) fx.spawnFloatText(slotEl, "🔥 SOUL!", "#f87171");
            },
          });
        }
      } else if (a.type === "REFRESH_WAVE") {
        const targets = [0, 1, 2].map(i => elForLane(a.side, i)).filter(Boolean);
        fx.playRefreshWave(targets);
      } else if (a.type === "FLY_SUMMON") {
        const destSlot = elForLane(a.side, a.laneIdx);
        const toRect = fx.rectOf(destSlot);
        const fromRect = (a.side === "player" && lastHandCardRect && !a.byEffect)
          ? lastHandCardRect
          : (snap.hero[a.side] || fx.rectOf(elForHero(a.side)));
        if (destSlot && fromRect && toRect) {
          const destCard = (destSlot && destSlot.querySelector) ? destSlot.querySelector(".board-card-wrap") : null;
          const cardName = ((a.card && a.card.name) || "").toLowerCase();
          const cardKws = ((a.card && a.card.keywords) || []).join(" ").toLowerCase();
          
          // Nintendo Switch Magma FX Triggers
          if (cardKws.includes("magma_armor") || cardName.includes("lava golem") || cardName.includes("volcanic") || cardName.includes("titan")) {
            if (window.SWITCH_VFX) window.SWITCH_VFX.triggerVolcanicTitanEruption(destSlot);
          } else if (cardName.includes("lucifer") || cardName.includes("shaman") || cardName.includes("demon") || cardName.includes("ogre")) {
            const gyEl = document.querySelector(`[data-gy-pill="${a.side}"]`);
            if (window.SWITCH_VFX) window.SWITCH_VFX.triggerAshenShamanRitual(destSlot, gyEl);
          } else if (cardName.includes("meteor") || cardName.includes("crater") || cardName.includes("lake")) {
            const rect = destSlot.getBoundingClientRect();
            if (window.SWITCH_VFX) window.SWITCH_VFX.triggerMeteorLakeCraterImpact(rect.left + rect.width / 2, rect.top + rect.height / 2);
          }
          if (destCard && destCard.style) destCard.style.opacity = "0";
          const resEl = elForReserve(a.side);
          if (resEl) fx.flyCoreGems(resEl, destSlot, 1);
          fx.flyCard({
            fromRect,
            toRect,
            card: a.card,
            durationMs: 320,
            arcHeight: 70,
            onArrive: () => {
              fx.playSummonPortal(destSlot, a.col || "#00e5a8", !!a.isAce);
              if (destCard && destCard.isConnected) {
                destCard.style.opacity = "1";
                destCard.classList.add("is-slam");
                setTimeout(() => destCard.classList.remove("is-slam"), 240);
              }
            },
          });
        }
        if (a.side === "player") lastHandCardRect = null;
      } else if (a.type === "FLY_MOVE") {
        const fromRect = snap.board[`${a.side}-${a.fromLane}`];
        const destSlot = elForLane(a.side, a.toLane);
        const toRect = fx.rectOf(destSlot);
        if (destSlot && fromRect && toRect) {
          const destCard = (destSlot && destSlot.querySelector) ? destSlot.querySelector(".board-card-wrap") : null;
          const cardName = ((a.card && a.card.name) || "").toLowerCase();
          const cardKws = ((a.card && a.card.keywords) || []).join(" ").toLowerCase();
          
          // Nintendo Switch Magma FX Triggers
          if (cardKws.includes("magma_armor") || cardName.includes("lava golem") || cardName.includes("volcanic") || cardName.includes("titan")) {
            if (window.SWITCH_VFX) window.SWITCH_VFX.triggerVolcanicTitanEruption(destSlot);
          } else if (cardName.includes("lucifer") || cardName.includes("shaman") || cardName.includes("demon") || cardName.includes("ogre")) {
            const gyEl = document.querySelector(`[data-gy-pill="${a.side}"]`);
            if (window.SWITCH_VFX) window.SWITCH_VFX.triggerAshenShamanRitual(destSlot, gyEl);
          } else if (cardName.includes("meteor") || cardName.includes("crater") || cardName.includes("lake")) {
            const rect = destSlot.getBoundingClientRect();
            if (window.SWITCH_VFX) window.SWITCH_VFX.triggerMeteorLakeCraterImpact(rect.left + rect.width / 2, rect.top + rect.height / 2);
          }
          if (destCard && destCard.style) destCard.style.opacity = "0";
          fx.flyCard({
            fromRect,
            toRect,
            card: a.card,
            durationMs: 280,
            arcHeight: 44,
            onArrive: () => {
              if (destCard && destCard.isConnected) {
                destCard.style.opacity = "1";
                destCard.classList.add("is-slam");
                setTimeout(() => destCard.classList.remove("is-slam"), 200);
              }
            },
          });
        }
      } else if (a.type === "FLY_SET") {
        const destSlot = elForBackrow(a.side, a.slotIdx);
        const toRect = fx.rectOf(destSlot);
        const fromRect = (a.side === "player" && lastHandCardRect) ? lastHandCardRect : (snap.hero[a.side] || fx.rectOf(elForHero(a.side)));
        if (destSlot && fromRect && toRect) {
          const destCard = destSlot.querySelector(".pcard");
          if (destCard && destCard.style) destCard.style.opacity = "0";
          fx.flyCard({
            fromRect,
            toRect,
            card: a.card,
            faceDown: a.faceDown !== false,
            durationMs: 280,
            arcHeight: 45,
            onArrive: () => {
              fx.playSummonPortal(destSlot, "#38bdf8", false);
              if (destCard && destCard.isConnected) {
                destCard.style.opacity = "1";
                destCard.classList.add("is-slam");
                setTimeout(() => destCard.classList.remove("is-slam"), 200);
              }
            },
          });
        }
        if (a.side === "player") lastHandCardRect = null;
      } else if (a.type === "SPELL_BACKROW_FX") {
        const fromRect = (a.side === "player" && lastHandCardRect)
          ? lastHandCardRect
          : (snap.backrow[`${a.side}-${a.slotIdx}`] || snap.hero[a.side] || fx.rectOf(elForHero(a.side)));
        const slotRect = fx.rectOf(elForBackrow(a.side, a.slotIdx));
        const tgtEl = a.target
          ? (a.target.type === "HERO" ? elForHero(a.target.side) : elForLane(a.target.side, a.target.laneIdx))
          : elForHero(a.side === "player" ? "ai" : "player");
        const targetRect = fx.rectOf(tgtEl);
        const gyRect = fx.rectOf(document.querySelector(`[data-gy-pill="${a.side}"]`)) || snap.gy[a.side];
        fx.flySpellSequence({ fromRect, slotRect, targetRect, gyRect, card: a.card, color: a.col });
        if (a.side === "player") lastHandCardRect = null;
      } else if (a.type === "LUNGE") {
        const atkEl = document.querySelector(`[data-board-slot="${a.side}-${a.laneIdx}"] .board-card-wrap`) || elForLane(a.side, a.laneIdx);
        const tgtEl = a.target.type === "HERO" ? elForHero(a.target.side) : elForLane(a.target.side, a.target.laneIdx);
        if (atkEl && tgtEl) {
          const cardName = ((a.card && a.card.name) || "").toLowerCase();
          const cardKws = ((a.card && a.card.keywords) || []).join(" ").toLowerCase();
          const cardEffect = ((a.card && a.card.effect) || "").toLowerCase();
          
          // 4. Son Goku Console Kamehameha Plasma Engine
          if (cardName.includes("goku") || cardKws.includes("kamehameha")) {
            const p1 = fx.centerOf(atkEl);
            const p2 = fx.centerOf(tgtEl);
            if (window.SWITCH_VFX) window.SWITCH_VFX.triggerConsoleKamehameha(p1.x, p1.y, p2.x, p2.y, "#38bdf8");
            fx.playKamehamehaBeam(atkEl, tgtEl, () => {
              fx.lungeAttack(atkEl, tgtEl, "#38bdf8");
            });
          } 
          // 6. Console Grade Crystal Ice Shard Blizzard
          else if (cardName.includes("ice") || cardName.includes("buz") || cardName.includes("glacier") || cardName.includes("freeze") || cardEffect.includes("dondur") || cardEffect.includes("freeze")) {
            const p2 = fx.centerOf(tgtEl);
            if (window.SWITCH_VFX) window.SWITCH_VFX.triggerConsoleIceSlam(p2.x, p2.y);
            fx.playIceBlizzardFreeze(tgtEl);
            fx.fireChevronBeam(atkEl, tgtEl, "#38bdf8", 460);
            fx.lungeAttack(atkEl, tgtEl, "#bae6fd");
          } 
          else {
            fx.fireChevronBeam(atkEl, tgtEl, a.side === "player" ? "#00f0b5" : "#ff3366", 460);
            fx.lungeAttack(atkEl, tgtEl, a.col);
          }
        }
      } else if (a.type === "CLASH_VORTEX") {
        const ev = a.ev;
        const tgtEl = ev.target.type === "HERO" ? elForHero(ev.target.side) : elForLane(ev.target.side, ev.target.laneIdx);
        const pt = tgtEl ? fx.centerOf(tgtEl) : (snap.board[`${ev.target.side}-${ev.target.laneIdx}`] || { x: window.innerWidth / 2, y: window.innerHeight / 2 });
        const atkStr = `⚔${R.fmtStat(ev.attAtk)}`;
        const defStr = ev.defDef !== undefined ? `🛡${R.fmtStat(ev.defDef)}` : "";
        fx.playClashExplosion(pt, atkStr, defStr, ev.attackerWon, ev.blocked);
      } else if (a.type === "BEHEMOTH_GLUTTONY_DEVOUR") {
        const bSlot = elForLane(a.side, a.laneIdx);
        const vSlot = elForLane(a.victimSide, a.victimLane);
        if (bSlot && window.SWITCH_VFX) {
          window.SWITCH_VFX.triggerBehemothGluttonyDevour(bSlot, vSlot, a.gainedAtk, a.gainedDef);
        }
      } else if (a.type === "LILITH_SEDUCTION_CHARM") {
        const lSlot = elForLane(a.side, a.laneIdx);
        const tSlot = elForLane(a.targetSide, a.targetLane);
        if (lSlot && tSlot && window.SWITCH_VFX) {
          window.SWITCH_VFX.triggerLilithSeductionCharms(lSlot, tSlot);
        }
      } else if (a.type === "EGG_EVOLUTION_BURST") {
        const slotEl = elForLane(a.side, a.laneIdx);
        if (slotEl && window.SWITCH_VFX) {
          window.SWITCH_VFX.triggerEggEvolutionBurst(slotEl, a.evolvedCard);
        }
      } else if (a.type === "CARD_REINCARNATION_REVIVE") {
        const tgtSlot = elForLane(a.side, a.laneIdx);
        const gyEl = document.querySelector(`[data-gy-pill="${a.side}"]`);
        if (tgtSlot && window.SWITCH_VFX) {
          window.SWITCH_VFX.triggerCardSpecificReincarnation(a.card, gyEl, tgtSlot);
        }
      } else if (a.type === "ITEM_EQUIPPED_FUSION") {
        const tgtSlot = elForLane(a.side, a.laneIdx);
        if (tgtSlot && window.SWITCH_VFX) {
          window.SWITCH_VFX.triggerItemEquipFusion(null, tgtSlot, "#fbbf24");
        }
      } else if (a.type === "FLY_BOUNCE") {
        const fromRect = snap.board[`${a.side}-${a.laneIdx}`];
        const toRect = a.side === "player"
          ? fx.rectOf(document.querySelector(".player-hand"))
          : fx.rectOf(document.querySelector(".enemy-hand"));
        if (fromRect && toRect) {
          fx.flyCard({ fromRect, toRect, card: a.card, durationMs: 360, arcHeight: 65 });
        }
      } else if (a.type === "FLY_DEATH") {
        const fromRect = snap.board[`${a.side}-${a.laneIdx}`];
        const toRect = fx.rectOf(document.querySelector(`[data-gy-pill="${a.side}"]`)) || snap.gy[a.side];
        if (fromRect) {
          fx.playPrismShatter({ x: fromRect.cx, y: fromRect.cy }, "#38bdf8");
          if (toRect) {
            fx.flyCard({ fromRect, toRect, card: a.card, durationMs: 300, arcHeight: 28 });
          }
        }
      } else if (a.type === "MECH_FRAMES") {
        const ev = a.ev;
        let fromEl = null;
        if (ev.sourceLane >= 0) {
          fromEl = document.querySelector(`[data-board-slot="${ev.side}-${ev.sourceLane}"] .pcard`) || elForLane(ev.side, ev.sourceLane);
        } else if (ev.sourceSlot >= 0) {
          fromEl = elForBackrow(ev.side, ev.sourceSlot);
        } else {
          fromEl = elForHero(ev.side);
        }

        const tSide = ev.targetSide || (ev.side === "player" ? "ai" : "player");
        let toEl = null;
        if (ev.targetType === "ALL_ENEMIES" || ev.targetType === "ALL_ALLIES") {
          for (let li = 0; li < 3; li++) {
            const laneNode = document.querySelector(`[data-board-slot="${tSide}-${li}"] .pcard`) || (snap.board[`${tSide}-${li}`]);
            if (laneNode && (document.querySelector(`[data-board-slot="${tSide}-${li}"] .pcard`) || snap.board[`${tSide}-${li}`])) {
              fx.playMechanicFrames({
                kind: ev.kind,
                fromEl: li === 0 ? fromEl : null,
                toEl: laneNode,
                color: ev.color || "#f43f5e",
                label: li === 1 ? ev.label : "",
                heads: ev.heads,
              });
            }
          }
          continue;
        }
        if (ev.targetType === "HERO") {
          toEl = elForHero(tSide);
        } else if (ev.targetType === "RESERVE") {
          toEl = elForReserve(tSide) || elForHero(tSide);
        } else if (ev.targetType === "DECK") {
          toEl = document.querySelector(`[data-deck-pill="${tSide}"]`) || snap.deck[tSide];
        } else if (ev.targetType === "GY") {
          toEl = document.querySelector(`[data-gy-pill="${tSide}"]`) || snap.gy[tSide];
        } else if (ev.targetType === "HAND") {
          toEl = document.querySelector(tSide === "player" ? ".player-hand" : ".enemy-hand") || elForHero(tSide);
        } else if (ev.targetType === "BACKROW" && ev.targetLane >= 0) {
          toEl = elForBackrow(tSide, ev.targetLane) || snap.backrow[`${tSide}-${ev.targetLane}`];
        } else if (ev.targetLane >= 0) {
          toEl = document.querySelector(`[data-board-slot="${tSide}-${ev.targetLane}"] .pcard`) || elForLane(tSide, ev.targetLane) || snap.board[`${tSide}-${ev.targetLane}`];
        } else {
          toEl = fromEl || elForHero(tSide);
        }

        if (ev.kind === "MIND_STEAL" && ev.fromLane >= 0 && ev.toLane >= 0 && ev.card2) {
          const oppRect = snap.board[`${tSide}-${ev.fromLane}`] || fx.rectOf(elForLane(tSide, ev.fromLane));
          const myDest = elForLane(ev.side, ev.toLane);
          const myRect = fx.rectOf(myDest);
          if (oppRect && myRect) {
            fx.flyCard({ fromRect: oppRect, toRect: myRect, card: ev.card2, durationMs: 440, arcHeight: 68, rotateFrom: 12, rotateTo: 0 });
          }
        }

        fx.playMechanicFrames({
          kind: ev.kind,
          fromEl,
          toEl,
          color: ev.color || "#fbbf24",
          label: ev.label || "",
          heads: ev.heads,
        });
      }
    }
    preSnapshot = null;
  }

  function grantEndRewards(winner) {
    if (rewardsGranted) return;
    rewardsGranted = true;
    const S = window.APP_STATE;
    if (winner === "player") {
      S.stats.duelsWon += 1;
      if (duel.bossObj) {
        const prev = S.bossWins[duel.bossObj.id] || 0;
        S.bossWins[duel.bossObj.id] = prev + 1;
        const gold = prev === 0 ? duel.bossObj.rewardGold : Math.round(duel.bossObj.rewardGold * 0.5);
        const packs = prev === 0 ? duel.bossObj.rewardPacks : 0;
        S.gold += gold;
        S.packs += packs;
        duel._rewardSummary = { gold, packs, dust: 40 };
        S.dust += 40;
      } else {
        const diffGold = duelConfig.difficulty === "hard" ? 150 : (duelConfig.difficulty === "normal" ? 100 : 70);
        S.gold += diffGold;
        S.dust += 25;
        duel._rewardSummary = { gold: diffGold, packs: 0, dust: 25 };
      }
    } else {
      S.gold += 30;
      duel._rewardSummary = { gold: 30, packs: 0, dust: 10 };
      S.dust += 10;
    }
    window.STORE.checkAchievements();
    window.STORE.save();
    if (duelConfig && typeof duelConfig.onDone === "function") {
      setTimeout(() => {
        if (duelConfig && duelConfig.onDone) duelConfig.onDone(winner);
      }, 1600);
    }
  }

  function inspectSelectedOrHovered() {
      const p = duel ? duel.sides.player : null;
      let targetCard = hoveredCard || (selection && selection.card) || (selection && selection.kind === "ATTACKER" && p && p.board[selection.laneIdx] ? p.board[selection.laneIdx].card : null);
      if (!targetCard && p && p.board) {
        const firstUnit = p.board.find(x => x !== null);
        if (firstUnit) targetCard = firstUnit.card;
      }
      if (!targetCard && p && p.hand && p.hand.length > 0) {
        targetCard = p.hand[0].card;
      }
      if (targetCard && window.openFullScreenCardModal) {
        window.openFullScreenCardModal(targetCard);
      } else if (window.AUDIO) {
        window.AUDIO.sfx("click");
      }
  }
  function cancelSelection() {
    if (selection || dragState) {
      selection = null;
      dragState = null;
      window.RENDERER.fx.clearAimBeam();
      render();
    }
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.getElementById("duel-screen")) {
      cancelSelection();
    }
  });

  function isTargetHighlighted(type, side, laneIdx) {
    if (dragState && dragState.kind === "BOARD_CARD") {
      const valid = window.ENGINE.getValidAttackTargets(duel, "player", dragState.laneIdx);
      return valid.some(t => t.type === type && t.side === side && (type === "HERO" || t.laneIdx === laneIdx));
    }
    if (!selection || !selection.validTargets) return false;
    return selection.validTargets.some(t => t.type === type && t.side === side && (type === "HERO" || t.laneIdx === laneIdx));
  }

  function isMoveHighlighted(laneIdx) {
    if (dragState && dragState.kind === "BOARD_CARD") {
      return window.ENGINE.canMoveCreature(duel, "player", dragState.laneIdx, laneIdx);
    }
    if (selection && selection.kind === "ATTACKER" && Array.isArray(selection.validMoveLanes)) {
      return selection.validMoveLanes.includes(laneIdx);
    }
    return false;
  }

  // Live Battle Spirits CrossOver Cyan Aiming Beam on hover when an Attacker is selected
  function onAimHover(type, side, laneIdx) {
    if (!selection || selection.kind !== "ATTACKER") return;
    if (!isTargetHighlighted(type, side, laneIdx)) return;
    const fromEl = elForLane("player", selection.laneIdx);
    const toEl = type === "HERO" ? elForHero(side) : elForLane(side, laneIdx);
    if (fromEl && toEl) {
      window.RENDERER.fx.setAimBeam(fromEl, toEl, "#00f0b5");
    }
  }

  function onAimClear() {
    if (!flashState) {
      window.RENDERER.fx.clearAimBeam();
    }
  }

  // ---- CORE & STEP INTERACTION ----
  function onEvolveEgg(laneIdx) {
    if (!state.duel || state.duel.winner || state.duel.activeSide !== "player") return;
    if (window.ENGINE.canEvolveEgg(state.duel, "player", laneIdx)) {
      window.AUDIO.sfx("summon_legendary");
      window.ENGINE.evolveEggCreature(state.duel, "player", laneIdx);
      renderDuel();
    }
  }

  
  function onMoveCoreBackrow(slotIdx, delta) {
    if (!duel || duel.phase !== "MAIN" || duel.activeSide !== "player" || aiBusy || duel.pendingChoice) return;
    if (!window.ENGINE.canMoveCoreToBackrow(duel, "player", slotIdx, delta)) {
      window.AUDIO.sfx("error");
      showEffectToast(delta > 0 ? "NEED 1 CORE IN RESERVE FOR NEXUS!" : "MIN 1 CORE ON NEXUS!", "#f43f5e");
      return;
    }
    preSnapshot = snapshotPositions();
    window.ENGINE.moveCoreToBackrow(duel, "player", slotIdx, delta);
    if (delta > 0 && window.BSC_VISIONS) window.BSC_VISIONS.triggerLevelUpNova(slotIdx);
    render();
  }

function onMoveCore(laneIdx, delta) {
    if (!duel || duel.phase !== "MAIN" || duel.activeSide !== "player" || aiBusy || duel.pendingChoice) return;
    if (!window.ENGINE.canMoveCore(duel, "player", laneIdx, delta)) {
      window.AUDIO.sfx("error");
      showEffectToast(delta > 0 ? "NEED 1 CORE IN RESERVE!" : "MIN 1 CORE ON SPIRIT!", "#f43f5e");
      return;
    }
    preSnapshot = snapshotPositions();
    window.ENGINE.moveCoreToCreature(duel, "player", laneIdx, delta);
    if (delta > 0 && window.BSC_VISIONS) window.BSC_VISIONS.triggerLevelUpNova(laneIdx);
    render();
  }

  function onToggleSoul(laneIdx) {
    if (!duel || duel.phase !== "MAIN" || duel.activeSide !== "player" || aiBusy || duel.pendingChoice) return;
    preSnapshot = snapshotPositions();
    if (!window.ENGINE.toggleSoulCore(duel, "player", laneIdx)) {
      window.AUDIO.sfx("error");
      return;
    }
    render();
  }

  function onEnterAttackStep() {
    if (!duel || duel.phase !== "MAIN" || duel.activeSide !== "player" || aiBusy || duel.pendingChoice || postTurnChargePrompt) return;
    const E = window.ENGINE;
    selection = null;
    dragState = null;
    if (duel.step !== "ATTACK") E.setStep(duel, "ATTACK");
    for (let i = 0; i < E.MAX_BOARD; i++) {
      if (E.canCreatureAttack(duel, "player", i)) {
        const validTargets = E.getValidAttackTargets(duel, "player", i);
        const validMoveLanes = [0, 1, 2].filter(m => E.canMoveCreature(duel, "player", i, m));
        if (validTargets.length > 0) {
          selection = { kind: "ATTACKER", laneIdx: i, validTargets, validMoveLanes };
          window.AUDIO.sfx("click");
          render();
          return;
        }
      }
    }
    showEffectToast("⚔️ Saldırıya hazır Spirit yok! (Önce kart çağır veya tur yenile)", "#fbbf24");
    render();
  }

  function onPassFlash() {
    if (!flashState) return;
    if (flashState.timerId) clearTimeout(flashState.timerId);
    const fn = flashState.resumeFn;
    flashState = null;
    window.RENDERER.fx.clearAimBeam();
    render();
    fn();
  }

  function maybeAutoPassFlash() {
    if (!flashState || !duel) return;
    const p = duel.sides.player;
    const E = window.ENGINE;
    const stillHas = p.hand.some((h, idx) => h.card.type === "SPELL" && E.canPlayCard(duel, "player", idx))
      || p.backrow.some((br, idx) => br && br.kind === "SET_SPELL" && E.canUseBackrowSpell(duel, "player", idx));
    if (!stillHas) {
      if (flashState.timerId) clearTimeout(flashState.timerId);
      const spd = (window.APP_STATE && window.APP_STATE.settings.animSpeed) || 1;
      flashState.timerId = setTimeout(onPassFlash, Math.max(260, 520 / spd));
    }
  }

  // ---- DRAG AND DROP HANDLERS ----
  function onDragHandStart(ev, handIdx) {
    if (!duel || duel.phase !== "MAIN" || duel.activeSide !== "player" || aiBusy || duel.pendingChoice) {
      ev.preventDefault();
      return;
    }
    const E = window.ENGINE;
    const entry = duel.sides.player.hand[handIdx];
    if (!entry) return;
    const canNormal = E.canPlayCard(duel, "player", handIdx, false);
    const canTrap = E.canPlayCard(duel, "player", handIdx, true);
    const canCharge = E.canChargeAndDraw(duel, "player");
    if (!canNormal && !canTrap && !canCharge) {
      ev.preventDefault();
      window.AUDIO.sfx("error");
      return;
    }
    const handEl = document.querySelector(`[data-hand-idx="${handIdx}"]`);
    lastHandCardRect = window.RENDERER.fx.rectOf(handEl);
    dragState = { kind: "HAND", handIdx, card: entry.card, canNormal, canTrap };
    if (ev.dataTransfer) {
      ev.dataTransfer.effectAllowed = "move";
      ev.dataTransfer.setData("text/plain", "hand:" + handIdx);
    }
    document.body.classList.add("is-dragging-card");
    const mat = document.getElementById("tcg-playmat");
    if (mat) {
      mat.classList.toggle("drop-creatures-ready", entry.card.type === "CREATURE" && canNormal);
      mat.classList.toggle("drop-backrow-ready", entry.card.type === "CREATURE" && canTrap);
      mat.classList.toggle("drop-spell-ready", entry.card.type !== "CREATURE" && canNormal);
      mat.classList.toggle("drop-gauge-ready", canCharge);
    }
  }

  function onDragBoardStart(ev, laneIdx) {
    if (!duel || duel.phase !== "MAIN" || duel.activeSide !== "player" || aiBusy || duel.pendingChoice) {
      ev.preventDefault();
      return;
    }
    const E = window.ENGINE;
    const canAtk = E.canCreatureAttack(duel, "player", laneIdx);
    const canMv = E.canMoveCreature(duel, "player", laneIdx);
    if (!canAtk && !canMv) {
      ev.preventDefault();
      return;
    }
    dragState = { kind: "BOARD_CARD", laneIdx };
    if (ev.dataTransfer) {
      ev.dataTransfer.effectAllowed = "move";
      ev.dataTransfer.setData("text/plain", "board:" + laneIdx);
    }
    document.body.classList.add("is-dragging-attacker");
  }

  function onDragEnd() {
    dragState = null;
    document.body.classList.remove("is-dragging-card", "is-dragging-attacker");
    const mat = document.getElementById("tcg-playmat");
    if (mat) mat.classList.remove("drop-creatures-ready", "drop-backrow-ready", "drop-spell-ready", "drop-gauge-ready");
  }

  function onDropOnPlayerLane(ev, laneIdx) {
    ev.preventDefault();
    if (!dragState) return;
    const E = window.ENGINE;

    if (dragState.kind === "BOARD_CARD") {
      const fromLane = dragState.laneIdx;
      onDragEnd();
      if (E.canMoveCreature(duel, "player", fromLane, laneIdx)) {
        preSnapshot = snapshotPositions();
        E.moveCreature(duel, "player", fromLane, laneIdx);
        selection = null;
        render();
      }
      return;
    }

    if (dragState.kind !== "HAND") return;
    const { handIdx, card, canNormal } = dragState;
    onDragEnd();
    if (card.type !== "CREATURE" || !canNormal) return;
    const vt = E.getValidPlayTargets(duel, "player", card);
    if (vt && vt.length > 0) {
      selection = { kind: "HAND_CARD", handIdx, laneIdx, card, step: "TARGET", validTargets: vt };
      render();
    } else {
      preSnapshot = snapshotPositions();
      const playedCard = duel.sides.player.hand[handIdx] ? duel.sides.player.hand[handIdx].card : null;
      E.playCard(duel, "player", handIdx, laneIdx, null);
      selection = null;
      render();
      if (playedCard && playedCard.faction === "DIGIMON" && window.DIGIVOLUTION_ENGINE) {
        window.DIGIVOLUTION_ENGINE.triggerDigivolutionSequence(laneIdx, playedCard);
      }
    }
  }

  function onDropOnBackrowSlot(ev, slotIdx) {
    ev.preventDefault();
    ev.stopPropagation();
    if (!dragState || dragState.kind !== "HAND") return;
    const { handIdx, card, canNormal } = dragState;
    const E = window.ENGINE;
    onDragEnd();
    if (E.canSetAsBackrow(card) && E.canPlayCard(duel, "player", handIdx, true)) {
      preSnapshot = snapshotPositions();
      E.playCard(duel, "player", handIdx, -1, null, { asSetTrap: true, backrowIdx: slotIdx });
      selection = null;
      render();
      return;
    }
    if (card.type === "ARTIFACT" && canNormal) {
      const vt = E.getValidPlayTargets(duel, "player", card);
      const autoTarget = (vt && vt.length === 1) ? vt[0] : null;
      if (vt && vt.length > 1) {
        selection = { kind: "HAND_CARD", handIdx, card, step: "TARGET", validTargets: vt, backrowIdx: slotIdx };
        render();
      } else {
        preSnapshot = snapshotPositions();
        E.playCard(duel, "player", handIdx, -1, autoTarget, { backrowIdx: slotIdx });
        selection = null;
        render();
      }
      return;
    }
    if (card.type !== "CREATURE" && canNormal) {
      onClickHandCard(handIdx);
    }
  }

  function onDropOnGauge(ev) {
    ev.preventDefault();
    ev.stopPropagation();
    if (!dragState || dragState.kind !== "HAND") return;
    const { handIdx } = dragState;
    onDragEnd();
    if (window.ENGINE.canChargeAndDraw(duel, "player")) {
      preSnapshot = snapshotPositions();
      window.ENGINE.chargeAndDraw(duel, "player", handIdx);
      selection = null;
      render();
    }
  }

  function onDropOnPlaymatSpell(ev) {
    ev.preventDefault();
    if (!dragState || dragState.kind !== "HAND") return;
    const { handIdx, card, canNormal } = dragState;
    if (card.type === "CREATURE" || !canNormal) return;
    onDragEnd();
    onClickHandCard(handIdx);
  }

  function onDropAttack(ev, type, laneIdx) {
    ev.preventDefault();
    if (!dragState || dragState.kind !== "BOARD_CARD") return;
    const atkLane = dragState.laneIdx;
    onDragEnd();
    const valid = window.ENGINE.getValidAttackTargets(duel, "player", atkLane);
    const tgt = type === "HERO" ? { type: "HERO", side: "ai" } : { type: "CREATURE", side: "ai", laneIdx };
    const ok = valid.some(t => t.type === tgt.type && t.side === tgt.side && (t.type === "HERO" || t.laneIdx === tgt.laneIdx));
    if (!ok) {
      window.AUDIO.sfx("error");
      showEffectToast("🛡️ CENTER SPIRIT GUARDS LIFE!", "#f43f5e");
      return;
    }
    preSnapshot = snapshotPositions();
    window.RENDERER.fx.clearAimBeam();
    const atkCard = duel.player.board[atkLane];
    if (window.KINETIC_PHYSICS && atkCard) {
      const atkEl = document.querySelector(`.bsc-lane-creature[data-lane="${atkLane}"][data-side="player"]`);
      const tgtEl = tgt.type === "HERO" ? document.querySelector('.bsc-ai-hud') : document.querySelector(`.bsc-lane-creature[data-lane="${tgt.laneIdx}"][data-side="ai"]`);
      if (atkEl && tgtEl) {
        // Trigger 60k/500+ Semantic Rule HUD Banner
        if (window.KINETIC_RESOLVER) {
          window.KINETIC_RESOLVER.resolveCardCombat(atkCard, tgt.card || null, duel);
        }
        // Run Authentic Connected Battlers Lunge, Impact Shake & 90° Exhaust
        window.KINETIC_PHYSICS.animateAttack(atkEl, tgtEl, () => {
          window.ENGINE.attackTarget(duel, "player", atkLane, tgt);
        }, () => {
          selection = null;
          render();
        });
        return;
      }
    }
    window.ENGINE.attackTarget(duel, "player", atkLane, tgt);
    selection = null;
    render();
  }

  // ---- CLICK HANDLERS ----
  function onStartChargeMode() {
    if (!duel || duel.phase !== "MAIN" || duel.activeSide !== "player" || aiBusy || duel.pendingChoice) return;
    if (!window.ENGINE.canChargeAndDraw(duel, "player")) {
      window.AUDIO.sfx("error");
      return;
    }
    window.AUDIO.sfx("click");
    if (selection && selection.kind === "CHARGE") {
      selection = null;
    } else {
      selection = { kind: "CHARGE" };
    }
    render();
  }

  function onClickHandCard(handIdx) {
    if (!duel || duel.phase !== "MAIN" || duel.pendingChoice) return;
    const E = window.ENGINE;
    const handEl = document.querySelector(`[data-hand-idx="${handIdx}"]`);
    lastHandCardRect = window.RENDERER.fx.rectOf(handEl);

    // FLASH TIMING reaction during Opponent Attack!
    if (flashState) {
      const card = duel.sides.player.hand[handIdx] && duel.sides.player.hand[handIdx].card;
      if (!card || card.type === "CREATURE" || !E.canPlayCard(duel, "player", handIdx)) {
        window.AUDIO.sfx("error");
        showEffectToast("⚡ FLASH ANINDA BÜYÜ / NEXUS / TRAP OYNANABİLİR!", "#38bdf8");
        return;
      }
      const vt = E.getValidPlayTargets(duel, "player", card);
      if (vt && vt.length > 1) {
        selection = { kind: "HAND_CARD", handIdx, card, step: "TARGET", validTargets: vt };
        render();
      } else {
        const autoTarget = (vt && vt.length === 1) ? vt[0] : null;
        preSnapshot = snapshotPositions();
        E.playCard(duel, "player", handIdx, -1, autoTarget);
        selection = null;
        render();
        maybeAutoPassFlash();
      }
      return;
    }

    if (duel.activeSide !== "player" || aiBusy) return;

    if (selection && selection.kind === "CHARGE") {
      preSnapshot = snapshotPositions();
      E.chargeAndDraw(duel, "player", handIdx);
      selection = null;
      render();
      return;
    }

    if (!E.canPlayCard(duel, "player", handIdx)) {
      window.AUDIO.sfx("error");
      const entry = duel.sides.player.hand[handIdx];
      if (entry) {
        setHoverCard(entry.card);
        const cost = E.getCardCost(duel, "player", entry.card);
        const msg = duel.sides.player.mana < cost
          ? (window.I18N.lang === "tr" ? "YETERSİZ CORE!" : "NEED MORE CORES!")
          : (window.I18N.lang === "tr" ? "OYNANAMAZ!" : "CANNOT PLAY!");
        window.RENDERER.fx.spawnFloatText(elForReserve("player") || elForHero("player"), msg, "#f43f5e");
      }
      return;
    }

    const card = duel.sides.player.hand[handIdx].card;

    if (selection && selection.kind === "HAND_CARD" && selection.handIdx === handIdx) {
      const vt = E.getValidPlayTargets(duel, "player", card);
      if (card.type === "CREATURE" && selection.step === "LANE" && !vt) {
        preSnapshot = snapshotPositions();
        E.playCard(duel, "player", handIdx, -1, null);
        selection = null;
        render();
        return;
      }
    }

    window.AUDIO.sfx("click");
    const vt = E.getValidPlayTargets(duel, "player", card);

    if (card.type === "CREATURE") {
      // Find first empty lane on player board
      const emptyLane = duel.sides.player.board.findIndex(b => b === null);
      if (selection && selection.kind === "HAND_CARD" && selection.handIdx === handIdx && emptyLane !== -1) {
        // Double tap on hand card -> Instant Summon to empty lane!
        preSnapshot = snapshotPositions();
        E.playCard(duel, "player", handIdx, emptyLane, null);
        selection = null;
        render();
        return;
      }
      selection = { kind: "HAND_CARD", handIdx, card, step: "LANE", validTargets: vt };
      render();
    } else {
      // Büyü / Spell / Nexus (Artifact) / Trap: SAHAYA GİRMEZ — tıklar tıklamaz mekaniği çalışır!
      if (vt && vt.length > 1) {
        selection = { kind: "HAND_CARD", handIdx, card, step: "TARGET", validTargets: vt };
        render();
      } else {
        const autoTarget = (vt && vt.length === 1) ? vt[0] : null;
        preSnapshot = snapshotPositions();
        E.playCard(duel, "player", handIdx, -1, autoTarget);
        selection = null;
        render();
      }
    }
  }

  function onSetTrap(handIdx) {
    if (!duel || duel.phase !== "MAIN" || duel.activeSide !== "player" || aiBusy || duel.pendingChoice) return;
    const E = window.ENGINE;
    if (E.canPlayCard(duel, "player", handIdx, true)) {
      preSnapshot = snapshotPositions();
      E.playCard(duel, "player", handIdx, -1, null, { asSetTrap: true });
      selection = null;
      render();
      return;
    }
    onClickHandCard(handIdx);
  }

  function onSetSpell(handIdx) {
    onClickHandCard(handIdx);
  }

  function onClickPlayerBackrowSlot(slotIdx) {
    if (!duel || duel.phase !== "MAIN" || duel.activeSide !== "player" || aiBusy || duel.pendingChoice) return;
    const E = window.ENGINE;
    if (selection && selection.kind === "HAND_CARD" && selection.card.type !== "CREATURE") {
      const vt = selection.validTargets;
      if (!vt || vt.length <= 1) {
        const autoTarget = (vt && vt.length === 1) ? vt[0] : null;
        preSnapshot = snapshotPositions();
        E.playCard(duel, "player", selection.handIdx, -1, autoTarget);
        selection = null;
        render();
      }
    }
  }

  function onClickAct(laneIdx) {
    if (!duel || duel.phase !== "MAIN" || duel.activeSide !== "player" || aiBusy || duel.pendingChoice) return;
    const E = window.ENGINE;
    if (!E.canUseCreatureAct(duel, "player", laneIdx)) {
      window.AUDIO.sfx("error");
      return;
    }
    preSnapshot = snapshotPositions();
    selection = null;
    E.useCreatureAct(duel, "player", laneIdx);
    render();
  }

  function onClickBackrowAct(slotIdx) {
    if (!duel || duel.phase !== "MAIN" || duel.activeSide !== "player" || aiBusy || duel.pendingChoice) return;
    const E = window.ENGINE;
    if (!E.canUseBackrowAct(duel, "player", slotIdx)) {
      window.AUDIO.sfx("error");
      return;
    }
    preSnapshot = snapshotPositions();
    selection = null;
    E.useBackrowAct(duel, "player", slotIdx);
    render();
  }

  function onClickBackrowSpell(slotIdx) {
    if (!duel || duel.phase !== "MAIN" || duel.pendingChoice) return;
    if (!flashState && (duel.activeSide !== "player" || aiBusy)) return;
    const E = window.ENGINE;
    if (!E.canUseBackrowSpell(duel, "player", slotIdx)) {
      window.AUDIO.sfx("error");
      window.RENDERER.fx.spawnFloatText(elForReserve("player") || elForHero("player"), "NEED CORES TO CAST", "#f43f5e");
      return;
    }
    preSnapshot = snapshotPositions();
    selection = null;
    E.useBackrowSpell(duel, "player", slotIdx, null);
    render();
    maybeAutoPassFlash();
  }

  function onClickPlayerLane(laneIdx) {
    if (!duel || duel.phase !== "MAIN" || duel.activeSide !== "player" || aiBusy || duel.pendingChoice) return;
    const E = window.ENGINE;
    const p = duel.sides.player;

    if (selection && selection.kind === "HAND_CARD" && selection.step === "LANE") {
      const vt = selection.validTargets;
      if (vt && vt.length > 0) {
        selection.laneIdx = laneIdx;
        selection.step = "TARGET";
        window.AUDIO.sfx("click");
        render();
      } else {
        preSnapshot = snapshotPositions();
        E.playCard(duel, "player", selection.handIdx, laneIdx, null);
        selection = null;
        render();
      }
      return;
    }

    if (selection && selection.kind === "ATTACKER" && p.board[laneIdx] === null && E.canMoveCreature(duel, "player", selection.laneIdx, laneIdx)) {
      preSnapshot = snapshotPositions();
      window.RENDERER.fx.clearAimBeam();
      E.moveCreature(duel, "player", selection.laneIdx, laneIdx);
      selection = null;
      render();
      return;
    }

    if (p.board[laneIdx]) {
      const cr = p.board[laneIdx];
      const validTargets = E.getValidAttackTargets(duel, "player", laneIdx);
      const validMoveLanes = [0, 1, 2].filter(i => E.canMoveCreature(duel, "player", laneIdx, i));
      if (validTargets.length > 0 || validMoveLanes.length > 0) {
        if (selection && selection.kind === "ATTACKER" && selection.laneIdx === laneIdx) {
          // Tapping own card again cancels/deselects it cleanly — NEVER accidental attack!
          cancelSelection();
          return;
        }
        if (duel.step !== "ATTACK") E.setStep(duel, "ATTACK");
        window.AUDIO.sfx("click");
        selection = { kind: "ATTACKER", laneIdx, validTargets, validMoveLanes };
        // Highlight aim beam to primary target
        if (validTargets.length > 0) {
          const fromEl = document.querySelector(`[data-board-slot="player-${laneIdx}"]`);
          const toEl = validTargets[0].type === "HERO" 
            ? document.querySelector('.bsc-ai-hud') || document.querySelector('[data-hero-box="ai"]')
            : document.querySelector(`[data-board-slot="ai-${validTargets[0].laneIdx}"]`);
          if (fromEl && toEl && window.RENDERER && window.RENDERER.fx) {
            window.RENDERER.fx.setAimBeam(fromEl, toEl, "#00f0b5");
          }
        }
        render();
      } else {
        window.AUDIO.sfx("error");
        const msg = cr.frozen
          ? "❄️ Bu Spirit dondurulmuş (Rest/Freeze) — Saldıramaz!"
          : (cr.rested || cr.exhausted
            ? "↻ Bu Spirit zaten saldırdı (Rested) — Tur sonunda yenilenir!"
            : "⏳ Saldırı için uygun hedef veya ATK yok!");
        showEffectToast(msg, "#fbbf24");
      }
    }
  }

  function onClickTarget(type, side, laneIdx) {
    if (!selection || !duel || duel.phase !== "MAIN") return;
    if (!flashState && (duel.activeSide !== "player" || aiBusy)) return;

    const E = window.ENGINE;

    // Helpful Guard & Taunt Feedback instead of silent failure
    if (selection.kind === "ATTACKER") {
      const valid = E.getValidAttackTargets(duel, "player", selection.laneIdx);
      if (type === "HERO" && side === "ai") {
        const centerGuarded = duel.sides.ai.board[1] !== null;
        if (centerGuarded && !valid.some(t => t.type === "HERO")) {
          window.AUDIO.sfx("error");
          showEffectToast("🛡️ ORTA KORUMA: Rakibin ortadaki canavarı yaşam puanını koruyor! Önce ona saldır!", "#fbbf24");
          // Re-aim beam to the center guarding monster to guide user
          const fromEl = elForLane("player", selection.laneIdx);
          const centerEl = elForLane("ai", 1);
          if (fromEl && centerEl && window.RENDERER && window.RENDERER.fx) {
            window.RENDERER.fx.setAimBeam(fromEl, centerEl, "#ff3366");
          }
          return;
        }
      }
      const hasTaunt = valid.some(t => {
        if (t.type === "CREATURE" && duel.sides.ai.board[t.laneIdx]) {
          return duel.sides.ai.board[t.laneIdx].keywords.has("TAUNT");
        }
        return false;
      });
      if (hasTaunt && !valid.some(t => t.type === type && (type === "HERO" || t.laneIdx === laneIdx))) {
        window.AUDIO.sfx("error");
        showEffectToast("🛡️ TAUNT KORUMASI: Taunt özelliği olan canavara saldırmalısın!", "#fbbf24");
        return;
      }
    }

    if (!isTargetHighlighted(type, side, laneIdx)) {
      // If clicking directly on an enemy creature that exists, verify if valid
      if (type === "CREATURE" && side === "ai" && duel.sides.ai.board[laneIdx]) {
        const valid = E.getValidAttackTargets(duel, "player", selection.laneIdx);
        if (!valid.some(t => t.type === "CREATURE" && t.laneIdx === laneIdx)) {
          window.AUDIO.sfx("error");
          showEffectToast("🛡️ Bu hedef şu an seçilemez!", "#f43f5e");
          return;
        }
      } else {
        return;
      }
    }

    const tgt = type === "HERO" ? { type: "HERO", side } : { type: "CREATURE", side, laneIdx };
    preSnapshot = snapshotPositions();

    if (selection.kind === "HAND_CARD" && selection.step === "TARGET") {
      E.playCard(duel, "player", selection.handIdx, selection.laneIdx ?? -1, tgt);
      selection = null;
      render();
      maybeAutoPassFlash();
    } else if (selection.kind === "ATTACKER") {
      window.RENDERER.fx.clearAimBeam();
      if (window.BSC_VISIONS) {
        const attCard = document.querySelector(`[data-board-slot="player-${selection.laneIdx}"] .board-card-wrap`);
        window.BSC_VISIONS.triggerLunge(attCard);
        window.BSC_VISIONS.triggerCriticalTilt();
        window.BSC_VISIONS.showAttackCallout('STRIKE!', attCard);
      }
      E.attackTarget(duel, "player", selection.laneIdx, tgt);
      const atkCardEl = document.querySelector(`[data-board-slot="player-${selection.laneIdx}"] .board-card-wrap`);
      if (atkCardEl && atkCardEl.classList) {
        atkCardEl.classList.add("is-rested");
        const pcardEl = (atkCardEl.querySelector) ? atkCardEl.querySelector(".pcard-board") : null;
        if (pcardEl && pcardEl.classList) pcardEl.classList.add("is-rested", "is-exhausted-90");
      }
      selection = null;
      render();
    }
  }

  function onResolveChoice(chosenKey) {
    if (!duel || !duel.pendingChoice) return;
    preSnapshot = snapshotPositions();
    window.ENGINE.resolvePendingChoice(duel, chosenKey);
    render();
  }

  function onRedrawOpening() {
    if (!duel || !duel.canRedrawTurn1 || aiBusy) return;
    preSnapshot = snapshotPositions();
    selection = null;
    window.ENGINE.redrawOpeningHand(duel);
    render();
  }

  function finishEndTurn() {
    if (!duel || duel.phase !== "MAIN" || duel.activeSide !== "player") return;
    postTurnChargePrompt = false;
    selection = null;
    dragState = null;
    window.RENDERER.fx.clearAimBeam();
    preSnapshot = snapshotPositions();
    window.ENGINE.endTurn(duel);
    render();
    if (!duel.winner && duel.activeSide === "ai") {
      aiBusy = true;
      window.AI.runAITurn(duel, () => {
        preSnapshot = snapshotPositions();
      }, () => {
        render();
      }, () => {
        aiBusy = false;
        render();
      });
    }
  }

  function onEndTurn() {
    if (!duel || duel.phase !== "MAIN" || duel.activeSide !== "player" || aiBusy || duel.pendingChoice || postTurnChargePrompt) return;
    selection = null;
    dragState = null;
    window.RENDERER.fx.clearAimBeam();
    if (window.ENGINE.canChargeAndDraw(duel, "player")) {
      postTurnChargePrompt = true;
      window.AUDIO.sfx("click");
      render();
      return;
    }
    finishEndTurn();
  }

  function onPickPostCharge(handIdx) {
    if (!duel || !postTurnChargePrompt) return;
    postTurnChargePrompt = false;
    preSnapshot = snapshotPositions();
    const handEl = document.querySelector(`[data-hand-idx="${handIdx}"]`);
    lastHandCardRect = window.RENDERER.fx.rectOf(handEl);
    window.ENGINE.chargeAndDraw(duel, "player", handIdx);
    render();
    const spd = (window.APP_STATE && window.APP_STATE.settings.animSpeed) || 1;
    setTimeout(finishEndTurn, Math.max(220, 420 / spd));
  }

  function onSkipPostCharge() {
    if (!postTurnChargePrompt) return;
    finishEndTurn();
  }

  function onSurrender() {
    if (!duel || duel.winner) return;
    if (flashState) flashState = null;
    window.RENDERER.fx.clearAimBeam();
    duel.winner = "ai";
    duel.phase = "GAMEOVER";
    grantEndRewards("ai");
    render();
  }

  function viewGraveyard(side) {
    if (!duel) return;
    const gy = duel.sides[side].graveyard;
    const T = window.I18N.T.bind(window.I18N);
    const modal = document.getElementById("modal-root");
    modal.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this)this.remove()">
        <div class="modal-box modal-wide">
          <div class="modal-head">
            <h3>🪦 TRASH / DROP (${side.toUpperCase()} — ${gy.length})</h3>
            <button class="px-btn px-btn-sm" onclick="document.getElementById('modal-root').innerHTML=''">✕</button>
          </div>
          <div class="gy-grid">
            ${gy.length === 0 ? `<p class="muted">${T("graveyardEmpty")}</p>` : gy.slice().reverse().map(c =>
              `<div onclick="window.UI_CODEX.inspect(${c.id})">${window.RENDERER.renderCardHtml(c, { size: "sm" })}</div>`
            ).join("")}
          </div>
        </div>
      </div>`;
  }

  function formatCardMechBar(card) {
    if (!card) {
      return `<span class="muted">${window.I18N.lang === "tr"
        ? "💎 Çekirdekleri +💎 ile artırıp Lv2/Lv3 BP bonusu al • ⚔️ Tıkla -> Ok İle Hedef Seç!"
        : "💎 Allocate Cores (+💎) for Lv2/Lv3 BP Boosts • ⚔️ Click Spirit -> Aim Chevron Beam!"}</span>`;
    }
    const R = window.RENDERER;
    const kws = (card.keywords || []).map(k => window.I18N.keywordName(k)).join(" • ");
    const defVal = card.def !== undefined ? card.def : card.hp;
    const stats = card.type === "CREATURE" ? `⚔${card.atk} ★${card.crit || 1} 🛡${defVal} • ` : "";
    return `<button class="px-btn px-btn-xs bf-inspect-btn" onclick="event.stopPropagation();window.UI_CODEX.inspect(${card.id})" title="Inspect Card">🔍</button> <strong class="txt-gold">${R.escapeHtml(window.I18N.cardName(card))}</strong> <span class="txt-cyan">(${card.cost}💎 ${stats}${kws ? R.escapeHtml(kws) : R.escapeHtml(window.I18N.typeName(card.type))})</span> <span class="mech-eff-text">— ${R.escapeHtml(window.I18N.cardEffect(card))}</span>`;
  }

  function setHoverCard(card) {
    hoveredCard = card;
    const mechBar = document.getElementById("duel-mech-bar");
    if (mechBar) {
      const atkCard = (selection && selection.kind === "ATTACKER" && duel && duel.sides.player.board[selection.laneIdx])
        ? duel.sides.player.board[selection.laneIdx].card
        : null;
      const displayCard = card || (selection && selection.card) || atkCard || null;
      mechBar.innerHTML = formatCardMechBar(displayCard);
    }
    const box = document.getElementById("duel-zoom-preview");
    if (!box) return;
    if (!card) {
      box.innerHTML = "";
      box.classList.remove("is-active");
    } else {
      const kws = (card.keywords || []).map(k => window.I18N.keywordName(k)).join(" • ");
      box.innerHTML = `
        ${window.RENDERER.renderCardHtml(card, { size: "md", useFullScan: true })}
        <div class="zoom-mech-info">
          <div class="zmi-title">${window.RENDERER.escapeHtml(window.I18N.cardName(card))}</div>
          ${kws ? `<div class="zmi-kws">${window.RENDERER.escapeHtml(kws)}</div>` : ""}
          <div class="zmi-eff">${window.RENDERER.escapeHtml(window.I18N.cardEffect(card))}</div>
        </div>`;
      box.classList.add("is-active");
    }
  }

  function render() {
    if (window.ULTRA_CINEMATIC_ENGINE && duel) { window.ULTRA_CINEMATIC_ENGINE.updateAdaptiveOst(duel); }

    const root = document.getElementById("main-view");
    if (!duel || !root) return;
    const T = window.I18N.T.bind(window.I18N);
    const R = window.RENDERER;
    const E = window.ENGINE;
    const p = duel.sides.player;
    const ai = duel.sides.ai;
    const isPlayerTurn = duel.activeSide === "player" && duel.phase === "MAIN" && !aiBusy;
    const isTr = window.I18N.lang === "tr";
    const cardBackUrl = window.FASHION_ENGINE ? window.FASHION_ENGINE.getActiveSleeveArt() : R.playmatAssetUrl("assets/playmat/bf_cardback.webp");

    const zoneTitle = (idx) => idx === 0 ? "LEFT" : (idx === 1 ? "CENTER" : "RIGHT");

    const renderSpiritZones = (side) => {
      const s = duel.sides[side];
      const order = side === "ai" ? [2, 1, 0] : [0, 1, 2];
      return order.map((laneIdx) => {
        const cr = s.board[laneIdx];
        const isCenter = laneIdx === 1;
        const dropReady = side === "player" && selection && selection.kind === "HAND_CARD" && selection.step === "LANE";
        const moveReady = side === "player" && !cr && isMoveHighlighted(laneIdx);
        const atkTarget = isTargetHighlighted("CREATURE", side, laneIdx);
        const canAtk = side === "player" && isPlayerTurn && E.canCreatureAttack(duel, "player", laneIdx);
        const canMove = side === "player" && isPlayerTurn && E.canMoveCreature(duel, "player", laneIdx);
        const canAct = side === "player" && isPlayerTurn && E.canUseCreatureAct(duel, "player", laneIdx);
        const selected = side === "player" && selection && selection.kind === "ATTACKER" && selection.laneIdx === laneIdx;
        const isRested = !!(cr && (cr.rested || cr.exhausted || cr.frozen));
        const isStandby = !!(cr && cr.exhausted && !cr.rested && !cr.frozen);

        const cls = [
          "bsc-spirit-slot",
          isCenter ? "bsc-slot-center" : "bsc-slot-wing",
          cr ? "is-occupied" : "is-empty",
          isCenter && cr ? "is-center-guarding" : "",
          dropReady ? (cr ? "lane-callover-glow" : "lane-drop-glow") : "",
          moveReady ? "lane-move-glow" : "",
          atkTarget ? "target-glow" : "",
          canAtk ? "is-ready-attacker" : "",
        ].filter(Boolean).join(" ");

        const clickHandler = side === "player"
          ? (atkTarget ? `window.UI_DUEL.onClickTarget('CREATURE','player',${laneIdx})` : `window.UI_DUEL.onClickPlayerLane(${laneIdx})`)
          : `window.UI_DUEL.onClickTarget('CREATURE','ai',${laneIdx})`;

        const aimHoverAttrs = atkTarget
          ? `onmouseenter="window.UI_DUEL.onAimHover('CREATURE','${side}',${laneIdx})" onmouseleave="window.UI_DUEL.onAimClear()"`
          : "";

        const dropAttrs = side === "player"
          ? `ondragover="event.preventDefault()" ondrop="window.UI_DUEL.onDropOnPlayerLane(event,${laneIdx})"`
          : `ondragover="event.preventDefault()" ondrop="window.UI_DUEL.onDropAttack(event,'CREATURE',${laneIdx})"`;

        const canDrag = side === "player" && isPlayerTurn && (canAtk || canMove);

        return `
          <div class="${cls}" data-board-slot="${side}-${laneIdx}" onclick="${clickHandler}" ${dropAttrs} ${aimHoverAttrs}>
            <div class="bsc-slot-frame">
              <span class="bsc-slot-tag">${zoneTitle(laneIdx)}${isCenter && cr ? " 🛡️" : ""}</span>
            </div>
            ${cr
              ? `<div class="board-card-wrap ${isRested ? "is-rested" : ""}" style="${isRested ? "transform: rotate(90deg) scale(0.85) !important; transform-origin: 50% 50% !important; filter: brightness(0.82) !important;" : ""}"
                      ${side === "ai" ? `onclick="event.stopPropagation();window.UI_DUEL.onClickTarget('CREATURE','ai',${laneIdx})"` : ""}
                      ${canDrag ? `draggable="true" ondragstart="window.UI_DUEL.onDragBoardStart(event,${laneIdx})" ondragend="window.UI_DUEL.onDragEnd()"` : ""}
                      onmouseenter="window.UI_DUEL.hoverCard(${cr.card.id});${atkTarget ? `window.UI_DUEL.onAimHover('CREATURE','${side}',${laneIdx})` : ""}"
                      onmouseleave="window.UI_DUEL.hoverCard(null);${atkTarget ? `window.UI_DUEL.onAimClear()` : ""}">
                   ${R.renderCardHtml(cr.card, {
                     size: "sm",
                     onBoard: true,
                     level: E.getCreatureLevel(cr),
                     cores: cr.cores || 1,
                     hasSoulCore: !!cr.hasSoulCore,
                     coreControls: side === "player" && isPlayerTurn,
                     canCoreUp: side === "player" && isPlayerTurn && E.canMoveCore(duel, "player", laneIdx, 1),
                     canCoreDown: side === "player" && isPlayerTurn && E.canMoveCore(duel, "player", laneIdx, -1),
                     canSoul: side === "player" && isPlayerTurn,
                     overrideAtk: E.getEffectiveAtk(duel, side, cr),
                     overrideDef: E.getEffectiveDef(duel, side, cr),
                     overrideHp: E.getEffectiveDef(duel, side, cr),
                     overrideCrit: E.getEffectiveCrit(duel, side, cr),
                     overrideMaxHp: E.getEffectiveMaxHp(duel, side, cr),
                     divineShield: cr.divineShield,
                     ward: E.isCreatureWardProtected(duel, side, cr),
                     sleepLocked: E.isSleepLocked(duel, side, cr),
                     frozen: cr.frozen,
                     rested: isRested,
                     standby: isStandby,
                     exhausted: cr.exhausted,
                     canAttack: canAtk,
                     canAct,
                     laneIdx,
                     playable: canAtk || canAct || canMove,
                     selected,
                   })}
                 </div>`
              : `<div class="bsc-slot-ghost">
                   <span class="zw-lbl">${zoneTitle(laneIdx)}</span>
                   ${dropReady ? `<span class="zw-sub">${isTr ? "ÇAĞIR" : "SUMMON"}</span>` : (moveReady ? `<span class="zw-sub txt-cyan">💨 MOVE</span>` : "")}
                 </div>`}
          </div>`;
      }).join("");
    };

    const renderBackrowZones = (side) => {
      const s = duel.sides[side];
      const order = side === "ai" ? [2, 1, 0] : [0, 1, 2];
      const activeArtCount = E.getActiveArtifactEntries ? E.getActiveArtifactEntries(duel, side).length : 0;
      const extraDomains = (s.activeDomains || []).length;
      return `
        <div class="bsc-nexus-row" ${activeArtCount > 0 ? `title="${isTr ? `Aktif Nexus / Alan Gücü: ${activeArtCount} Domain sahadaki birimleri güçlendiriyor!` : `Active Nexus Domains: ${activeArtCount} Field/Nexus empowering units!`}"` : ""}>
          ${order.map((idx) => {
            const br = s.backrow[idx];
            const isBurstSlot = idx === 0;
            const isNexusCard = br && br.kind === "ARTIFACT" && !br.faceDown;
            const isTrapCard = br && br.faceDown && (br.kind === "TRAP" || br.kind === "BURST" || br.kind === "SHIELD_TRIGGER");
            const dropReady = side === "player" && dragState && dragState.kind === "HAND" && dragState.card && dragState.card.type !== "CREATURE";
            const canAct = side === "player" && isPlayerTurn && br && br.kind === "ARTIFACT" && E.canUseBackrowAct(duel, "player", idx);
            const canCastSpell = side === "player" && (isPlayerTurn || !!flashState) && br && br.kind === "SET_SPELL" && E.canUseBackrowSpell(duel, "player", idx);
            const backLbl = br
              ? (br.kind === "SET_SPELL" ? "FLASH MAGIC" : (br.kind === "SHIELD_TRIGGER" ? "SHIELD" : "TRAP/BURST"))
              : (isBurstSlot ? "BURST" : "NEXUS");
            const dropAttrs = side === "player"
              ? `ondragover="event.preventDefault()" ondrop="window.UI_DUEL.onDropOnBackrowSlot(event,${idx})"`
              : "";
            const clickAttr = side === "player" ? `onclick="window.UI_DUEL.onClickPlayerBackrowSlot(${idx})"` : "";
            return `
              <div class="bsc-rear-slot ${isBurstSlot ? "is-burst-slot" : ""} ${isNexusCard ? "is-nexus-active" : ""} ${isTrapCard ? "is-trap-armed" : ""} ${dropReady ? "rear-drop-glow" : ""}"
                   data-backrow-slot="${side}-${idx}" ${clickAttr} ${dropAttrs}
                   ${br && (side === "player" || !br.faceDown) ? `onmouseenter="window.UI_DUEL.hoverCard(${br.card.id})" onmouseleave="window.UI_DUEL.hoverCard(null)"` : ""}>
                ${br
                  ? `${R.renderCardHtml(br.card, {
                      size: "xs",
                      faceDown: br.faceDown && side === "ai",
                      dim: br.faceDown && side === "player" && br.kind !== "SET_SPELL",
                      backLabel: backLbl,
                      canAct,
                      canCastSpell,
                      backrowIdx: idx,
                      playable: canAct || canCastSpell,
                    })}${isNexusCard ? `
                      <span class="nexus-live-pill">⚙ NEXUS (Lv${br.cores >= 2 ? 2 : 1})</span>
                      ${side === "player" && isPlayerTurn ? `
                        <div class="nexus-core-ctrl">
                          <button class="bs-core-btn" onclick="event.stopPropagation();window.UI_DUEL.onMoveCoreBackrow(${idx},-1)" title="Remove Core from Nexus">-💎</button>
                          <span class="nexus-core-badge">💎${br.cores || 1}</span>
                          <button class="bs-core-btn bs-core-plus" onclick="event.stopPropagation();window.UI_DUEL.onMoveCoreBackrow(${idx},1)" title="Add Core to Nexus (Level Up!)">+💎</button>
                        </div>
                      ` : `<span class="nexus-core-badge" style="position:absolute;bottom:2px;left:50%;transform:translateX(-50%);">💎${br.cores || 1}</span>`}
                    ` : ""}`
                  : `<div class="bsc-rear-ghost">
                       <span class="rear-tag">${isBurstSlot ? "BURST / TRAP" : "NEXUS / SET"}</span>
                     </div>`}
              </div>`;
          }).join("")}
          ${extraDomains > 0 ? `<div class="nexus-overflow-pill" title="Extra Active Nexus Domains">+${extraDomains} DOMAIN</div>` : ""}
        </div>`;
    };

    const renderLifeDiamond = (side) => {
      const s = duel.sides[side];
      const isAi = side === "ai";
      const isCenterGuarded = isAi && ai.board[1] !== null;
      const targetGlow = isTargetHighlighted("HERO", side);
      const clickAttr = isAi
        ? `onclick="window.UI_DUEL.onClickTarget('HERO','ai',-1)" ondragover="event.preventDefault()" ondrop="window.UI_DUEL.onDropAttack(event,'HERO',-1)" ${targetGlow ? `onmouseenter="window.UI_DUEL.onAimHover('HERO','ai',-1)" onmouseleave="window.UI_DUEL.onAimClear()"` : ""}`
        : "";
      return `
        <div class="bsc-life-wrap ${isAi ? "is-opp" : "is-player"} ${targetGlow ? "target-glow" : ""} ${isCenterGuarded ? "is-guarded" : ""}"
             data-hero-box="${side}" ${clickAttr}>
          <div class="bsc-life-diamond ${s.hp <= 10 ? "is-critical" : ""}">
            <div class="bsc-life-inner">
              <div class="bsc-life-lbl">LIFE</div>
              <div class="bsc-life-val" style="${s.hp >= 100000 ? 'font-size:13px;color:#f87171;' : ''}">${s.hp >= 1000000 ? '1.000.000' : (s.hp > 9999 ? (s.hp / 1000).toFixed(0) + 'K' : Math.max(0, s.hp))}</div>
              ${s.armor > 0 ? `<div class="bsc-life-arm">🛡${s.armor}</div>` : ""}
            </div>
          </div>
          ${isCenterGuarded ? `<div class="bsc-guard-chip">🛡️ CENTER</div>` : ""}
        </div>`;
    };

    const renderReserveBox = (side) => {
      const s = duel.sides[side];
      const hasSoul = s.soulCoreOn === "reserve";
      const gemCount = Math.min(8, Math.max(0, s.mana));
      return `
        <div class="bsc-reserve-panel"
             data-gauge-pill="${side}"
             title="${isTr ? "Reserve Core Havuzu: Tur bitiminde Charge yapılır" : "Reserve Core Pool: Charge occurs after End Turn"}">
          <div class="bsc-panel-hdr">RESERVE</div>
          <div class="bsc-core-visual-row">
            <span class="bsc-core-hex ${hasSoul ? "with-soul" : ""}">💎</span>
            <span class="bsc-reserve-num">${s.mana}<small>/${s.maxMana}</small></span>
            ${hasSoul ? `<span class="bsc-soul-pip" title="Soul Core Ready in Reserve">🔥</span>` : ""}
          </div>
          <div class="bsc-mini-pips">
            ${Array.from({ length: gemCount }).map(() => `<span class="mini-pip"></span>`).join("")}
          </div>
        </div>`;
    };

    const renderCountHub = (side) => {
      const s = duel.sides[side];
      return `
        <div class="bsc-count-hex" title="Count Area">
          <div class="bsc-count-lbl">COUNT</div>
          <div class="bsc-count-num">${s.count || 0}</div>
        </div>`;
    };

    const renderDeckPile = (side) => {
      const s = duel.sides[side];
      return `
        <div class="bsc-pile-box bsc-deck-pile" data-deck-pill="${side}" title="Deck: ${s.deck.length}">
          <div class="bsc-pile-label">DECK</div>
          <div class="bsc-deck-cardwrap">
            <img src="${R.escapeHtml(cardBackUrl)}" alt="DECK" draggable="false">
            <span class="bsc-pile-num">${s.deck.length}</span>
          </div>
        </div>`;
    };

    const renderTrashPile = (side) => {
      const s = duel.sides[side];
      const top = s.graveyard[s.graveyard.length - 1];
      return `
        <div class="bsc-pile-box bsc-trash-pile" data-gy-pill="${side}" onclick="window.UI_DUEL.viewGraveyard('${side}')" title="Trash: ${s.graveyard.length}">
          <div class="bsc-pile-label">TRASH</div>
          <div class="bsc-trash-cardwrap">
            ${top ? `<img src="${R.escapeHtml(top.art || top.fullArt)}" alt="">` : `<span class="slot-ghost">EMPTY</span>`}
            <span class="bsc-pile-num">${s.graveyard.length}</span>
          </div>
        </div>`;
    };

    const renderOpponentBanner = () => {
      let avatarStyle = `background:${window.STORE.FACTION_COLORS[duel.aiFaction] || "#ef4444"};`;
      let avatarInner = "👾";
      if (duel.bossObj) {
        avatarStyle = R.bossPortraitStyle(duel.bossObj);
        avatarInner = "";
      } else if (ai.buddyCard && (ai.buddyCard.art || ai.buddyCard.fullArt)) {
        avatarStyle = `background-image:url('${R.escapeHtml(ai.buddyCard.art || ai.buddyCard.fullArt)}');background-size:cover;background-position:center 20%;`;
        avatarInner = "";
      }
      return `
        <div class="bsc-rival-pill">
          <div class="bsc-rival-avatar" style="${avatarStyle}">${avatarInner}</div>
          <div class="bsc-rival-meta">
            <span class="bsc-rival-name">${duel.colossusBossAwakened && duel.activeColossusBoss ? `⚠️ ${R.escapeHtml(duel.activeColossusBoss.name)} (1M TITAN)` : R.escapeHtml(duel.aiName)}</span>
            <span class="bsc-turn-pill ${isPlayerTurn ? "is-player" : "is-ai"}">
              ${isPlayerTurn ? `PLAYER TURN ${duel.turn}` : `OPPONENT TURN`} • ${duel.step || "MAIN"}
            </span>
          </div>
        </div>`;
    };

    const steps = ["CORE", "DRAW", "REFRESH", "MAIN", "ATTACK", "END"];
    const curStep = duel.step || "MAIN";
    const canCharge = isPlayerTurn && E.canChargeAndDraw(duel, "player");
    const burstSetCount = p.backrow.filter(b => b && (b.kind === "TRAP" || b.kind === "BURST" || b.kind === "SHIELD_TRIGGER")).length;

    let hintText = isTr
      ? "💎 +💎 ile Spirit'i Lv2/Lv3 yap · ⚔️ Spirit'e tıkla & Ok ile vur!"
      : "💎 +💎 Core Boost to Lv2/Lv3 · ⚔️ Click Spirit & Aim Chevron Beam!";
    if (flashState) {
      hintText = "⚡ FLASH TIMING! Highlighted Spell'e tıkla veya PASS FLASH!";
    } else if (selection) {
      if (selection.kind === "CHARGE") {
        hintText = isTr ? "💎 CORE CHARGE: Rezerv için 1 kart seç!" : "💎 CORE CHARGE: Pick 1 card to charge Core & Draw!";
      } else if (selection.kind === "ATTACKER") {
        hintText = ai.board[1]
          ? "⚔️ Enemy CENTER guards Life! Aim Chevron Beam at an enemy Spirit or MOVE!"
          : "⚔️ CENTER OPEN! Aim Chevron Beam directly at Enemy LIFE Diamond!";
      } else if (selection.step === "LANE") {
        hintText = T("selectLane");
      } else {
        hintText = T("selectTarget");
      }
    }

    root.innerHTML = `
      <div id="duel-screen" class="duel-screen duel-fullscreen bsc-arena-root"
           oncontextmenu="event.preventDefault();window.UI_DUEL.cancelSelection();">

        <!-- TOP: BATTLE SPIRITS CROSSOVER HEADER HUD -->
        <div class="bsc-top-hud">
          ${renderOpponentBanner()}
          <div class="enemy-hand">
            ${ai.hand.map(() => `<img class="bf-mini-cardback" src="${R.escapeHtml(cardBackUrl)}" alt="">`).join("")}
            <span class="pill">✋ ${ai.hand.length}</span>
            ${duel.aiThought ? `<span class="ai-thought-bubble">${R.escapeHtml(duel.aiThought)}</span>` : ""}
          </div>
          <div class="bsc-top-actions">
            <button class="px-btn px-btn-xs" onclick="window.UI_DUEL.toggleLog()" title="${T("combatLog")}">📜<span class="bf-btn-text"> ${T("combatLog")}</span></button>
            <button class="px-btn px-btn-xs" onclick="window.APP.openSettings()" title="Settings">⚙</button>
            <button class="px-btn px-btn-xs" style="background:linear-gradient(135deg,#581c87,#1e1b4b);color:#f43f5e;border:1px solid #ef4444;margin-right:4px;font-weight:bold;box-shadow:0 0 10px rgba(239,68,68,0.5);" onclick="window.UI_DUEL.triggerPentagramManual()" <button class="px-btn px-btn-xs" style="background:linear-gradient(135deg,#1e1b4b,#4338ca);color:#38bdf8;border:1px solid #38bdf8;margin-right:4px;font-weight:bold;" onclick="if(window.AGENT_MATCH_BRIDGE)window.AGENT_MATCH_BRIDGE.showMatchReviewModal()" <button class="px-btn px-btn-xs" style="background:linear-gradient(135deg,#0284c7,#2563eb);color:#fff;border:1px solid #38bdf8;margin-right:4px;font-weight:bold;box-shadow:0 0 10px rgba(56,189,248,0.5);" onclick="if(window.ARENA_AGENT_COMPANION)window.ARENA_AGENT_COMPANION.openAgentChatModal()" title="Arena Ajanı ile Canlı Sohbet ve Geri Bildirim">💬 AJAN</button>
            title="10 Dakikalık Maç Hafızası ve Yapay Zeka Karşı Analizi">🧠 HAFIZA</button>
            <button class="px-btn px-btn-xs" style="background:linear-gradient(135deg,#581c87,#1e1b4b);color:#f43f5e;border:1px solid #ef4444;margin-right:4px;font-weight:bold;box-shadow:0 0 10px rgba(239,68,68,0.5);" onclick="window.UI_DUEL.triggerPentagramManual()" title="Kara Beşgen Mührü (Zeref Uyanışı)">⭐ BEŞGEN</button>
            <button class="px-btn px-btn-xs" style="background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;border:1px solid #c084fc;margin-right:4px;" onclick="window.UI_DUEL.cyclePlaymat()" title="Oyun Alanı / Mat Değiştir">🎨 MAT</button>
            <button class="px-btn px-btn-xs px-btn-danger" onclick="window.UI_DUEL.onSurrender()" title="${T("surrender")}">🏳️<span class="bf-btn-text"> ${T("surrender")}</span></button>
          </div>
        </div>

        <!-- CENTERPIECE: BATTLE SPIRITS CROSSOVER 3D CYBER TABLETOP -->
        <div id="tcg-playmat" class="tcg-playmat bsc-playmat" style="${R.playmatBgStyle()}"
             ondragover="event.preventDefault()"
             ondrop="window.UI_DUEL.onDropOnPlaymatSpell(event)">
          <div class="bsc-grid-backdrop"></div>
          <div id="playmat-fx-toast" class="playmat-fx-toast"></div>

          <div class="bsc-table-layout">
            <!-- LEFT COLUMN: OPPONENT LIFE + RESERVE / PLAYER LIFE + RESERVE + BURST -->
            <div class="bsc-col-left">
              <div class="bsc-side-stack is-opp">
                ${renderReserveBox("ai")}
                ${renderLifeDiamond("ai")}
              </div>
              <div class="bsc-side-stack is-player">
                ${renderLifeDiamond("player")}
                ${renderReserveBox("player")}
                <div class="bsc-burst-status" title="Set Bursts / Effects">
                  <span class="bsc-panel-hdr">BURST / EFFECT</span>
                  <div class="bsc-burst-count">💥 ${burstSetCount} SET</div>
                </div>
              </div>
            </div>

            <!-- CENTER COLUMN: TILTED 3D SPIRIT / NEXUS BATTLEFIELD -->
            <div class="bsc-col-center">
              <div class="bsc-field-perspective">
                <div class="bsc-opp-field">
                  ${renderBackrowZones("ai")}
                  <div class="bsc-spirit-row">${renderSpiritZones("ai")}</div>
                </div>

                <div class="bsc-horizon-bar">
                  <div class="bsc-step-track">
                    ${steps.map(st => `<span class="bsc-step-chip ${curStep === st ? "is-active" : ""}">${st}</span>`).join("")}
                  </div>
                  <div id="duel-mech-bar" class="duel-mech-bar bsc-mech-bar">${formatCardMechBar(hoveredCard || (selection && selection.card) || ((selection && selection.kind === "ATTACKER" && p.board[selection.laneIdx]) ? p.board[selection.laneIdx].card : null))}</div>
                  <div class="bsc-action-strip">
                    <button class="px-btn px-btn-xs" style="background:linear-gradient(135deg,#f59e0b,#b45309);color:#000;font-weight:900;border:1.5px solid #fff;box-shadow:0 0 10px #fbbf24;" onclick="window.UI_DUEL.inspectSelectedOrHovered()" title="Seçili veya Sahadaki Kartı Tam Boyut İncele">🔍 İNCELE</button>
                    <span class="hint-pill">${R.escapeHtml(hintText)}</span>
                    ${isPlayerTurn && curStep === "MAIN" ? `<button class="px-btn px-btn-xs bsc-atkstep-btn" onclick="window.UI_DUEL.onEnterAttackStep()">⚔ ATTACK STEP</button>` : ""}
                    ${isPlayerTurn && duel.canRedrawTurn1 ? `<button class="px-btn px-btn-xs" onclick="window.UI_DUEL.onRedrawOpening()">↻ ${isTr ? "Yeni El" : "Redraw"}</button>` : ""}
                    ${selection ? `<button class="px-btn px-btn-xs" onclick="window.UI_DUEL.cancelSelection()">✕ ${T("cancel")}</button>` : ""}
                    <button class="px-btn px-btn-sm ${isPlayerTurn ? "px-btn-gold" : ""}" ${!isPlayerTurn || duel.pendingChoice || postTurnChargePrompt ? "disabled" : ""} onclick="window.UI_DUEL.onEndTurn()">
                      ⏭ ${T("endTurn")}
                    </button>
                  </div>
                </div>

                <div class="bsc-player-field">
                  <div class="bsc-spirit-row">${renderSpiritZones("player")}</div>
                  ${renderBackrowZones("player")}
                </div>
              </div>
            </div>

            <!-- RIGHT COLUMN: COUNT HEX / DECK / TRASH HUB -->
            <div class="bsc-col-right">
              <div class="bsc-side-stack is-opp">
                <div class="bsc-pile-duo">
                  ${renderCountHub("ai")}
                  ${renderDeckPile("ai")}
                  ${renderTrashPile("ai")}
                </div>
              </div>
              <!-- OFFICIAL BATTLE SPIRITS CROSSOVER SOUL CORE DIAL -->
              <div class="bsc-crossover-dial" title="Battle Spirits Soul Core System">
                <div class="bsc-dial-glow"></div>
                <div class="bsc-dial-core">🔴</div>
                <span class="bsc-dial-label">SOUL CORE</span>
              </div>
              <div class="bsc-side-stack is-player">
                <div class="bsc-pile-duo">
                  ${renderCountHub("player")}
                  ${renderDeckPile("player")}
                  ${renderTrashPile("player")}
                </div>
              </div>
            </div>
          </div>

          ${flashState ? `
            <div class="bsc-flash-banner">
              <div class="bsc-flash-title">⚡ FLASH TIMING!</div>
              <div class="bsc-flash-sub">Click a glowing Spell/Magic in your Hand or Rear Slot to counter, or Pass!</div>
              <button class="px-btn px-btn-sm px-btn-gold" onclick="window.UI_DUEL.onPassFlash()">⏭ PASS FLASH</button>
            </div>` : ""}
        </div>

        <!-- BOTTOM: HANDS WITH HOVER INSPECT & FLASH HIGHLIGHT -->
        <div class="bf-bottom-hand-dock bsc-hand-dock">
          <div class="player-hand">
            ${p.hand.filter(e => e && e.card).map((entry, idx) => {
              const effCost = E.getCardCost(duel, "player", entry.card);
              const flashPlayable = !!flashState && entry.card.type !== "CREATURE" && E.canPlayCard(duel, "player", idx);
              const playable = (isPlayerTurn && E.canPlayCard(duel, "player", idx)) || flashPlayable;
              const canSetTrap = isPlayerTurn && !flashState && E.canPlayCard(duel, "player", idx, true);
              const canDrag = !flashState && (playable || canSetTrap);
              const sel = (selection && selection.kind === "HAND_CARD" && selection.handIdx === idx) || (selection && selection.kind === "CHARGE");
              return `
                <div class="hand-card-wrap ${selection && selection.kind === "CHARGE" ? "is-charge-pick" : ""} ${flashPlayable ? "is-flash-ready" : ""}" data-hand-idx="${idx}"
                     ${canDrag ? `draggable="true" ondragstart="window.UI_DUEL.onDragHandStart(event,${idx})" ondragend="window.UI_DUEL.onDragEnd()"` : ""}
                     onclick="window.UI_DUEL.onClickHandCard(${idx})"
                     onmouseenter="window.UI_DUEL.hoverCard(${entry.card.id})"
                     onmouseleave="window.UI_DUEL.hoverCard(null)">
                  ${R.renderCardHtml(entry.card, {
                    size: "md",
                    overrideCost: effCost,
                    playable: playable || canSetTrap || (selection && selection.kind === "CHARGE"),
                    canSetTrap,
                    canSetSpell: false,
                    handIdx: idx,
                    selected: sel,
                    dim: (isPlayerTurn || !!flashState) && !playable && !canSetTrap && !(selection && selection.kind === "CHARGE"),
                  })}
                </div>`;
            }).join("")}
          </div>
        </div>

        <!-- FLOATING CARD MECHANIC INSPECTOR -->
        <div id="duel-zoom-preview" class="duel-zoom-preview"></div>

        <!-- LOG DRAWER -->
        ${showLog ? `
          <div class="duel-log-drawer">
            <div class="drawer-head">
              <span>📜 ${T("combatLog")}</span>
              <button class="px-btn px-btn-xs" onclick="window.UI_DUEL.toggleLog()">✕</button>
            </div>
            <div class="drawer-body">${duel.log.map(l => `<div>${R.escapeHtml(l)}</div>`).join("")}</div>
          </div>` : ""}

        <!-- POST-TURN CORE CHARGE & DRAW OVERLAY -->
        ${postTurnChargePrompt ? `
          <div class="duel-overlay">
            <div class="overlay-card overlay-picker">
              <h3>💎 ${isTr ? "TUR SONU CORE CHARGE & DRAW" : "END-OF-TURN CORE CHARGE & DRAW"}</h3>
              <p class="muted" style="margin:4px 0 10px;font-size:12px;">
                ${isTr
                  ? "Reserve havuzuna +1 Core eklemek ve 1 kart çekmek için elinden 1 kart seç (veya Pas Geç):"
                  : "Pick 1 Hand card to gain +1 Core in Reserve & Draw 1 card (or Skip to Opponent Turn):"}
              </p>
              <div class="picker-grid">
                ${p.hand.map((entry, idx) => `
                  <div class="picker-item" onclick="window.UI_DUEL.onPickPostCharge(${idx})">
                    ${R.renderCardHtml(entry.card, { size: "md" })}
                  </div>`).join("")}
              </div>
              <div class="overlay-actions" style="margin-top:12px;">
                <button class="px-btn px-btn-gold" onclick="window.UI_DUEL.onSkipPostCharge()">⏭ ${isTr ? "Pas Geç & Turu Bitir" : "Skip & End Turn"}</button>
              </div>
            </div>
          </div>` : ""}

        <!-- INTERACTIVE CARD PICKER OVERLAY (pendingChoice) -->
        ${duel.pendingChoice ? `
          <div class="duel-overlay">
            <div class="overlay-card overlay-picker">
              <h3>⚡ ${R.escapeHtml(window.I18N.lang === "tr" ? duel.pendingChoice.title_tr : duel.pendingChoice.title_en)}</h3>
              <div class="picker-grid">
                ${duel.pendingChoice.options.map(opt => `
                  <div class="picker-item" onclick="window.UI_DUEL.onResolveChoice('${R.escapeHtml(opt.key)}')">
                    ${R.renderCardHtml(opt.card, { size: "md" })}
                  </div>`).join("")}
              </div>
              ${duel.pendingChoice.optional ? `<button class="px-btn" onclick="window.UI_DUEL.onResolveChoice(null)">✕ ${T("cancel")}</button>` : ""}
            </div>
          </div>` : ""}

        <!-- GAME OVER OVERLAY -->
        ${duel.phase === "GAMEOVER" ? `
          <div class="duel-overlay">
            <div class="overlay-card overlay-gameover">
              <h1 class="${duel.winner === "player" ? "txt-gold" : "txt-red"}">
                ${duel.winner === "player" ? T("victoryTitle") : T("defeatTitle")}
              </h1>
              ${duel._rewardSummary ? `
                <div class="reward-strip">
                  <span>🪙 +${duel._rewardSummary.gold} ${T("gold")}</span>
                  <span>✨ +${duel._rewardSummary.dust} ${T("dust")}</span>
                  ${duel._rewardSummary.packs > 0 ? `<span>📦 +${duel._rewardSummary.packs} ${T("packs")}</span>` : ""}
                </div>` : ""}
              <div class="overlay-actions">
                <button class="px-btn px-btn-gold" onclick="window.UI_DUEL.rematch()">🔄 ${T("rematch")}</button>
                <button class="px-btn" onclick="window.APP.navigate('hub')">🏠 ${T("returnHub")}</button>
              </div>
            </div>
          </div>` : ""}
      </div>
    `;

    flushMotionAnims();
  }

  window.UI_DUEL = {
    onEvolveEgg,
    startDuel,
    render,
    onMoveCore,
    onToggleSoul,
    onEnterAttackStep,
    onPassFlash,
    onAimHover,
    onAimClear,
    onDragHandStart,
    onDragBoardStart,
    onDragEnd,
    onDropOnPlayerLane,
    onDropOnBackrowSlot,
    onDropOnGauge,
    onDropOnPlaymatSpell,
    onDropAttack,
    onStartChargeMode,
    onClickHandCard,
    onSetTrap,
    onSetSpell,
    onClickPlayerBackrowSlot,
    onMoveCoreBackrow,
    onClickAct,
    onClickBackrowAct,
    onClickBackrowSpell,
    onClickPlayerLane,
    onClickTarget,
    onResolveChoice,
    onRedrawOpening,
    onEndTurn,
    onPickPostCharge,
    onSkipPostCharge,
    onSurrender,
    cancelSelection,
    inspectSelectedOrHovered,
    viewGraveyard,
    toggleLog: () => { showLog = !showLog; render(); },
    hoverCard: (id) => setHoverCard(id ? window.CARDS_BY_ID[id] : null),
    rematch: () => startDuel(duelConfig),
    cyclePlaymat,
    triggerPentagramManual,


  };
})();
  function cyclePlaymat() {
    const mats = ["wolborg", "bolbalzak", "dragoon", "classic"];
    window.APP_STATE = window.APP_STATE || { settings: {} };
    window.APP_STATE.settings = window.APP_STATE.settings || {};
    const cur = window.APP_STATE.settings.activePlaymat || "wolborg";
    const nextIdx = (mats.indexOf(cur) + 1) % mats.length;
    const nextMat = mats[nextIdx];
    window.APP_STATE.settings.activePlaymat = nextMat;
    const el = document.getElementById("tcg-playmat");
    if (el && window.RENDERER) {
      el.setAttribute("style", window.RENDERER.playmatBgStyle(nextMat));
    }
  }


  function triggerPentagramManual() {
    if (!duel || !window.DARK_PENTAGRAM_ENGINE) return;
    const check = window.DARK_PENTAGRAM_ENGINE.checkPentagramTrigger(duel, "player");
    if (check && check.ready) {
      window.DARK_PENTAGRAM_ENGINE.triggerAnkhseramAwakening(duel, "player", check.pieces);
    } else {
      const cur = check ? check.count : 0;
      alert(`⚠️ KARA BEŞGEN MÜHRÜ:\nHenüz ${cur}/5 parça toplandı!\n(Karanlık Ejderha, Karasakal, Tokoyami, Aomine, Tsurugi veya Midora kartları Sahada, Elinde veya Mezarlıkta olmalı!)`);
    }
  }


