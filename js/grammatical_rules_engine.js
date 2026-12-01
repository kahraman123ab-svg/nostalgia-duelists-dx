/**
 * GRAMMATICAL RULES ENGINE & SYNCHRONIZED CROSSOVER VFX PIPELINE
 * Every single mechanical rule executed directly triggers its 60 FPS
 * Crossover visual effect, pivot particle burst, sound, and holographic status banner!
 */
(function () {
  window.GRAMMATICAL_ENGINE = {
    dispatchEvent(eventName, context) {
      if (!context || !context.card) return;
      const ast = context.card.ast;
      if (!ast || !ast.actions) return;

      if (ast.event && ast.event !== eventName && ast.event !== "EVENT_ON_ENTER") {
        if (!ast.actions.some(a => a.op === "ACT_UNBLOCKABLE" || a.op === "ACT_BLOCKER")) {
          return;
        }
      }

      this.executeActionPipeline(ast.actions, context);
    },

    executeActionPipeline(actions, ctx) {
      const { duel, side, creature, card, targetEl } = ctx;
      if (!duel) return;
      const opp = side === "player" ? "ai" : "player";

      // 1. Trigger Crossover Left Holographic Banner
      if (window.BSC_CROSSOVER && window.BSC_CROSSOVER.showHoloBanner) {
        window.BSC_CROSSOVER.showHoloBanner(card);
      }

      actions.forEach(action => {
        switch (action.op) {
          case "ACT_FREE_SUMMON":
            if (duel.addLog) {
              duel.addLog(`📜 [GRAMER İCRA]: ${card.name_tr || card.name_en} metnindeki 'Bedelsiz Çağrı' kuralı sağlandı ve uygulandı!`);
            }
            if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx("summon");
            if (window.BSC_CROSSOVER && targetEl) {
              window.BSC_CROSSOVER.spawnPivotBurst(targetEl, "#38bdf8");
            }
            break;

          case "ACT_UNBLOCKABLE":
            if (creature) creature.unblockable = true;
            if (duel.addLog) {
              duel.addLog(`👻 [GRAMER İCRA]: ${card.name_tr || card.name_en} 'Engellenemez (Cannot be blocked)' kuralını sahaya işledi.`);
            }
            if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx("cast");
            if (window.BSC_CROSSOVER && targetEl) {
              window.BSC_CROSSOVER.spawnPivotBurst(targetEl, "#facc15");
            }
            break;

          case "ACT_DESTROY_TARGET":
            const oppLanes = opp === "ai" ? duel.aiLanes : duel.playerLanes;
            if (oppLanes && Array.isArray(oppLanes)) {
              const targetIdx = oppLanes.findIndex(c => c !== null);
              if (targetIdx !== -1) {
                const target = oppLanes[targetIdx];
                oppLanes[targetIdx] = null;
                if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx("destroy");
                if (window.BSC_CROSSOVER) {
                  const targetSlot = document.querySelector(`.bsc-lane-creature[data-side="${opp}"][data-idx="${targetIdx}"]`);
                  if (targetSlot) window.BSC_CROSSOVER.animateDestruction(targetSlot);
                }
                if (duel.addLog) {
                  duel.addLog(`🌌 [GRAMER İCRA]: ${card.name_tr || card.name_en} kuralı gereğince rakip ${target.name || "Birim"} sahadan imha edildi!`);
                }
              }
            }
            break;

          case "ACT_DRAW":
            const count = Math.min(action.val || 1, 3);
            for (let i = 0; i < count; i++) {
              if (duel.drawCard) duel.drawCard(side);
            }
            if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx("draw");
            if (window.BSC_CROSSOVER && targetEl) {
              window.BSC_CROSSOVER.spawnPivotBurst(targetEl, "#fbbf24");
            }
            if (duel.addLog) {
              duel.addLog(`🃏 [GRAMER İCRA]: ${card.name_tr || card.name_en} metnindeki 'Draw' kuralı icra edildi (+${count} Kart).`);
            }
            break;

          case "ACT_BUFF_STAT":
            if (creature && action.val) {
              creature.atk = (creature.atk || 0) + action.val;
              if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx("buff");
              if (window.BSC_CROSSOVER && targetEl) {
                window.BSC_CROSSOVER.spawnPivotBurst(targetEl, "#ef4444");
              }
              if (duel.addLog) {
                duel.addLog(`⚡ [GRAMER İCRA]: ${card.name_tr || card.name_en} metnindeki stat artışı uygulandı (+${action.val} Güç/BP).`);
              }
            }
            break;

          case "ACT_BURN_LIFE":
            if (action.val) {
              if (opp === "ai" && duel.aiHp) duel.aiHp = Math.max(0, duel.aiHp - action.val);
              else if (opp === "player" && duel.playerHp) duel.playerHp = Math.max(0, duel.playerHp - action.val);
              if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx("impact");
              if (window.BSC_CROSSOVER) {
                const oppLifeEl = document.querySelector(`.bsc-side-stack.is-${opp} .bsc-life-diamond`);
                if (oppLifeEl) window.BSC_CROSSOVER.spawnPivotBurst(oppLifeEl, "#f97316");
              }
              if (duel.addLog) {
                duel.addLog(`🔥 [GRAMER İCRA]: ${card.name_tr || card.name_en} doğrudan hasar kuralı icra edildi (-${action.val} Rakip Can).`);
              }
            }
            break;

          case "ACT_HEAL_LIFE":
            if (action.val) {
              if (side === "player") duel.playerHp = Math.min(100, (duel.playerHp || 100) + action.val);
              else duel.aiHp = Math.min(100, (duel.aiHp || 100) + action.val);
              if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx("heal");
              if (window.BSC_CROSSOVER) {
                const myLifeEl = document.querySelector(`.bsc-side-stack.is-${side} .bsc-life-diamond`);
                if (myLifeEl) window.BSC_CROSSOVER.spawnPivotBurst(myLifeEl, "#ec4899");
              }
              if (duel.addLog) {
                duel.addLog(`💖 [GRAMER İCRA]: ${card.name_tr || card.name_en} can yenileme kuralı uygulandı (+${action.val} Can).`);
              }
            }
            break;

          case "ACT_BLOCKER":
            if (creature) creature.isBlocker = true;
            if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx("shield");
            if (window.BSC_CROSSOVER && targetEl) {
              window.BSC_CROSSOVER.spawnPivotBurst(targetEl, "#0ea5e9");
            }
            if (duel.addLog) {
              duel.addLog(`🛡️ [GRAMER İCRA]: ${card.name_tr || card.name_en} Siper (Blocker) statüsü onaylandı.`);
            }
            break;

          case "ACT_NEXUS_AMBIENT":
            if (window.BSC_CROSSOVER) {
              window.BSC_CROSSOVER.triggerNexusAmbient();
            }
            if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx("fanfare");
            if (duel.addLog) {
              duel.addLog(`🌐 [GRAMER İCRA]: Nexus kartı sahada global alan etkisi (Ambient AOE) yayıyor.`);
            }
            break;
        }
      });
    }
  };
})();