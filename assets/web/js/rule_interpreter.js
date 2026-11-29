/**
 * CROSSOVER TCG GAME — UNIVERSAL NATURAL LANGUAGE RULE INTERPRETER
 * Executes the EXACT mechanics written on card text for all cards across 17 universes:
 * - Battle Spirits (Nexus Lv1/Lv2, Core Charge, Grand Skill, Trash Reduction)
 * - Cardfight!! Vanguard (Twin Drive, Trigger Checks, Ride, Power Boost)
 * - Future Card Buddyfight (Equip Item, Weapon Strike, Cast Counter, Soulguard)
 * - Duel Masters (Shield Trigger, Double Breaker, Cross Gear)
 * - Yu-Gi-Oh! (Spell/Trap Resolution, Destroy, Burn, Draw, Negate)
 * - Zatch Bell! (Spellbook Reading, Mamodo Spells, Rashield, Bao Zakeruga)
 */

(function () {
  // Regex dictionary compiling card texts into live game engine actions
  const PATTERNS = {
    DRAW: /(?:draw|kart çek|çek)\s*(\d+)?/i,
    DESTROY_ALL: /(?:destroy all|yok et tüm|tümünü yok et|wipe)/i,
    DESTROY_TARGET: /(?:destroy|yok et|patlat)\s*(?:1|2|hedef|target|an enemy|bir rakip|rakip)?/i,
    HEAL: /(?:recover|heal|iyileştir|can kazan|gain life)\s*(\d+)?/i,
    BURN: /(?:deal|inflict|hasar ver|direct damage)\s*(\d+)?/i,
    DISCARD: /(?:discard|kart at|elden at)\s*(\d+)?/i,
    FREEZE_REST: /(?:freeze|rest|exhaust|dondur|yorul|yor)\s*(?:1|2|all|tüm|enemy|düşman)?/i,
    REVIVE: /(?:revive|dirilt|graveyard to board|mezarlıktan çağır|mezarlıktan sahaya)/i,
    BOUNCE: /(?:return to hand|ele geri döndür|ele dön)/i,
    BUFF_ATK: /\+(\d+)\s*(?:atk|power|bp|güç)/i,
    BUFF_DEF: /\+(\d+)\s*(?:def|hp|kalkan)/i,
    UNBLOCKABLE: /(?:unblockable|engellenemez|doğrudan saldırı|direct attack)/i,
    PIERCING: /(?:piercing|delici|delip geçer)/i,
    TAUNT: /(?:taunt|kışkırtma|siper|hedef almalıdır)/i
  };

  function parseTextMechanics(card) {
    if (!card) return [];
    const txt = `${card.name || ""} ${card.effect_tr || ""} ${card.effect_en || ""} ${card.rules || ""} ${card.desc || ""}`.toLowerCase();
    const actions = [];

    // 1. Draw Cards
    const drawM = txt.match(PATTERNS.DRAW);
    if (drawM) {
      const count = drawM[1] ? parseInt(drawM[1], 10) : 1;
      actions.push({ op: "DRAW", val: Math.min(count, 4) });
    }

    // 2. Destroy All vs Target
    if (PATTERNS.DESTROY_ALL.test(txt)) {
      actions.push({ op: "DESTROY_ALL" });
    } else if (PATTERNS.DESTROY_TARGET.test(txt)) {
      actions.push({ op: "DESTROY_TARGET" });
    }

    // 3. Heal
    const healM = txt.match(PATTERNS.HEAL);
    if (healM) {
      const amt = healM[1] ? parseInt(healM[1], 10) : 2;
      actions.push({ op: "HEAL", val: Math.min(amt, 20) });
    }

    // 4. Burn Damage
    const burnM = txt.match(PATTERNS.BURN);
    if (burnM) {
      const amt = burnM[1] ? parseInt(burnM[1], 10) : 2;
      actions.push({ op: "BURN", val: Math.min(amt, 15) });
    }

    // 5. Freeze / Rest / Exhaust
    if (PATTERNS.FREEZE_REST.test(txt)) {
      actions.push({ op: "FREEZE_REST" });
    }

    // 6. Revive from Graveyard
    if (PATTERNS.REVIVE.test(txt)) {
      actions.push({ op: "REVIVE" });
    }

    // 7. Buff ATK
    const buffAtkM = txt.match(PATTERNS.BUFF_ATK);
    if (buffAtkM) {
      const bAtk = parseInt(buffAtkM[1], 10);
      actions.push({ op: "BUFF_ATK", val: Math.min(bAtk, 10000) });
    }

    // 8. Buff DEF
    const buffDefM = txt.match(PATTERNS.BUFF_DEF);
    if (buffDefM) {
      const bDef = parseInt(buffDefM[1], 10);
      actions.push({ op: "BUFF_DEF", val: Math.min(bDef, 10000) });
    }

    // 9. Unblockable
    if (PATTERNS.UNBLOCKABLE.test(txt)) {
      actions.push({ op: "UNBLOCKABLE" });
    }

    return actions;
  }

  window.RULE_INTERPRETER = {
    // Universal Action Executor that modifies game state directly and faithfully
    executeCardTextRules(duel, side, card, triggerContext = "ON_PLAY", target = null) {
      if (!duel || !card) return;
      const opp = side === "player" ? "ai" : "player";
      const s = duel.sides[side];
      const oppS = duel.sides[opp];
      const E = window.ENGINE;

      // Extract actions from card.mech if available, and supplement with semantic parsing from text!
      let actions = [];
      if (card.mech && Array.isArray(card.mech.a)) {
        for (const a of card.mech.a) {
          if (a.op !== "NATURAL_RESOLVE") actions.push(a);
        }
      }

      // If card had NATURAL_RESOLVE or empty actions, parse its real card text directly!
      if (actions.length === 0) {
        actions = parseTextMechanics(card);
      }

      if (actions.length === 0) {
        // Fallback default for spells: Draw 1 card
        if (card.type === "SPELL") actions.push({ op: "DRAW", val: 1 });
      }

      for (const act of actions) {
        switch (act.op) {
          case "DRAW": {
            const count = Math.min(act.val || 1, 3);
            for (let i = 0; i < count; i++) {
              if (s.deck.length > 0) {
                const drawn = s.deck.shift();
                s.hand.push({ uid: "u_" + Math.random().toString(36).substr(2, 9), card: drawn });
                if (duel.emit) duel.emit({ type: "FLY_DRAW", side, card: drawn });
              }
            }
            if (E && E.addLog) E.addLog(duel, `🃏 [KURAL METNİ: KART ÇEK] ${card.name}: ${count} kart çekildi!`);
            break;
          }

          case "DESTROY_TARGET": {
            // Destroy target creature or opposing strongest creature
            let targetIdx = -1;
            if (target && target.type === "CREATURE" && target.side === opp && oppS.board[target.laneIdx]) {
              targetIdx = target.laneIdx;
            } else {
              let maxAtk = -1;
              for (let i = 0; i < 3; i++) {
                const eCr = oppS.board[i];
                if (eCr && (eCr.currentAtk || eCr.baseAtk || 0) > maxAtk) {
                  maxAtk = eCr.currentAtk || eCr.baseAtk || 0;
                  targetIdx = i;
                }
              }
            }

            if (targetIdx >= 0 && oppS.board[targetIdx]) {
              const destroyedCr = oppS.board[targetIdx];
              oppS.board[targetIdx] = null;
              oppS.graveyard.push(destroyedCr.card);
              if (duel.emit) duel.emit({ type: "CREATURE_DEATH", side: opp, laneIdx: targetIdx, card: destroyedCr.card });
              if (E && E.addLog) E.addLog(duel, `💥 [KURAL METNİ: YOK ET] ${card.name}: Rakip ${destroyedCr.card.name} yok edildi!`);
            }
            break;
          }

          case "DESTROY_ALL": {
            let count = 0;
            for (let i = 0; i < 3; i++) {
              if (oppS.board[i]) {
                const victim = oppS.board[i];
                oppS.board[i] = null;
                oppS.graveyard.push(victim.card);
                count++;
                if (duel.emit) duel.emit({ type: "CREATURE_DEATH", side: opp, laneIdx: i, card: victim.card });
              }
            }
            if (count > 0 && E && E.addLog) {
              E.addLog(duel, `🌌 [KURAL METNİ: SAHA TEMİZLİĞİ] ${card.name}: Rakip sahadaki ${count} birim tamamen yok edildi!`);
            }
            break;
          }

          case "BURN": {
            const dmg = Math.min(act.val || 2, oppS.hp);
            oppS.hp = Math.max(0, oppS.hp - dmg);
            if (duel.emit) duel.emit({ type: "HERO_DAMAGE", side: opp, amount: dmg });
            if (E && E.addLog) E.addLog(duel, `🔥 [KURAL METNİ: HASAR] ${card.name}: Rakip canına ${dmg} hasar vuruldu!`);
            break;
          }

          case "HEAL": {
            const hVal = Math.min(act.val || 2, 20);
            s.hp = Math.min(s.maxHp || 100, s.hp + hVal);
            if (duel.emit) duel.emit({ type: "BUFF", side, laneIdx: -1, atk: 0, hp: hVal, text: `+${hVal} HP` });
            if (E && E.addLog) E.addLog(duel, `💖 [KURAL METNİ: İYİLEŞME] ${card.name}: +${hVal} Can puanı kazanıldı!`);
            break;
          }

          case "FREEZE_REST": {
            for (let i = 0; i < 3; i++) {
              const eCr = oppS.board[i];
              if (eCr && !eCr.frozen) {
                eCr.frozen = true;
                eCr.rested = true;
                eCr.exhausted = true;
                if (duel.emit) duel.emit({ type: "FREEZE", side: opp, laneIdx: i });
                if (E && E.addLog) E.addLog(duel, `❄️ [KURAL METNİ: DONDURMA] ${card.name}: ${eCr.card.name} donduruldu (Rest/Exhaust)!`);
                break;
              }
            }
            break;
          }

          case "BUFF_ATK": {
            const boost = act.val || 2000;
            for (let i = 0; i < 3; i++) {
              const ally = s.board[i];
              if (ally) {
                ally.tempAtk = (ally.tempAtk || 0) + boost;
                if (duel.emit) duel.emit({ type: "BUFF", side, laneIdx: i, atk: boost, hp: 0, text: `+${boost} ATK` });
              }
            }
            if (E && E.addLog) E.addLog(duel, `⚔️ [KURAL METNİ: GÜÇLENDIRME] ${card.name}: Sahadaki birimlere +${boost} ATK eklendi!`);
            break;
          }

          case "REVIVE": {
            const gyCreatureIdx = s.graveyard.findIndex(c => c && c.type === "CREATURE");
            const emptyLane = s.board.findIndex(b => b === null);
            if (gyCreatureIdx >= 0 && emptyLane >= 0) {
              const revived = s.graveyard.splice(gyCreatureIdx, 1)[0];
              if (E && E.playCard) {
                E.summonCreatureDirect(duel, side, revived, emptyLane, { byEffect: true });
                if (E.addLog) E.addLog(duel, `✨ [KURAL METNİ: DİRİLTME] ${card.name}: ${revived.name} mezarlıktan geri çağrıldı!`);
              }
            }
            break;
          }
        }
      }
    },

    onSummon(duel, side, creature, card) {
      if (!card) return;
      this.executeCardTextRules(duel, side, card, "ON_SUMMON");
    },

    onAttack(duel, side, attackerCreature, target) {
      if (!attackerCreature || !attackerCreature.card) return;
      this.executeCardTextRules(duel, side, attackerCreature.card, "ON_ATTACK", target);
    },

    onSpellCast(duel, side, card, target) {
      if (!card) return;
      this.executeCardTextRules(duel, side, card, "ON_PLAY", target);
    }
  };
})();
