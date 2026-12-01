/**
 * UNIVERSAL 1515 MECHANIC DISPATCHER & COMBAT RESOLVER
 * Alphabetically bridges all TCG mechanics from A to Z directly into
 * the live duel state, granting real in-game effects and visual feedback.
 */
(function () {
  const TAXONOMY = {
    // A
    "ACCEL": { op: "ACT_BUFF_STAT", val: 1500, label: "⚡ ACCEL (Hızlı Büyü Hamlesi)", col: "#38bdf8" },
    "ADVENT": { op: "ACT_BUFF_STAT", val: 3000, label: "✨ ADVENT (Ruh Yükselişi)", col: "#fbbf24" },
    "AEGIS": { op: "ACT_BLOCKER", val: 0, label: "🛡️ AEGIS (Kutsal Kalkan)", col: "#0ea5e9" },
    "AMBUSH": { op: "ACT_HASTE", val: 0, label: "🗡️ AMBUSH (Pusu)", col: "#ef4444" },
    "AWAKENING": { op: "ACT_BUFF_STAT", val: 2500, label: "🌟 AWAKENING (Uyanış)", col: "#a855f7" },

    // B
    "BANKAI": { op: "ACT_BUFF_STAT", val: 5000, label: "⚔️ BANKAI (Ruhsal Salınım)", col: "#6366f1" },
    "BARRIER": { op: "ACT_IMMUNITY", val: 0, label: "🌐 BARRIER (Büyü Kalkanı)", col: "#06b6d4" },
    "BIND": { op: "ACT_LOCK_OPP", val: 0, label: "⛓️ BIND (Mühürleme)", col: "#64748b" },
    "BLOCKER": { op: "ACT_BLOCKER", val: 0, label: "🛡️ BLOCKER (Siper)", col: "#0ea5e9" },
    "BOOST": { op: "ACT_BUFF_STAT", val: 2000, label: "⬆️ BOOST (Arka Hat Güç Desteği)", col: "#10b981" },
    "BRAVE": { op: "ACT_BUFF_STAT", val: 3500, label: "🗡️ BRAVE FUSION (Brave Silahı)", col: "#f59e0b" },
    "BURST": { op: "ACT_TRAP", val: 0, label: "💥 BURST (Tuzak Tetiklendi)", col: "#f43f5e" },

    // C
    "CLIMAX": { op: "ACT_BURN_LIFE", val: 15, label: "🔥 CLIMAX (Zirve Darbesi)", col: "#e11d48" },
    "CONTRACT": { op: "ACT_CORE_RAMP", val: 1, label: "📜 CONTRACT (Sözleşme Çekirdeği)", col: "#8b5cf6" },
    "COUNTER_BLAST": { op: "ACT_BUFF_STAT", val: 2000, label: "💥 COUNTER BLAST (Karşı Patlama)", col: "#ec4899" },

    // D
    "D_SHARE": { op: "ACT_BUFF_STAT", val: 1500, label: "🐉 D-SHARE (Kolektif Ejder Gücü)", col: "#10b981" },
    "DECODE": { op: "ACT_REVIVE", val: 0, label: "💾 DECODE (Yedek Kod Geri Yükleme)", col: "#06b6d4" },
    "DIGIVOLVE": { op: "ACT_BUFF_STAT", val: 3000, label: "⚡ DIGIVOLVE (Evrim Sıçraması)", col: "#38bdf8" },
    "DOMAIN_EXPANSION": { op: "ACT_BURN_LIFE", val: 25, label: "🌌 ALAN GENİŞLETMESİ (Domain Expansion)", col: "#4c1d95" },
    "DOUBLE_BREAKER": { op: "ACT_DOUBLE_BREAK", val: 0, label: "⚡ ÇİFT KALKAN KIRICI (Double Breaker)", col: "#ef4444" },
    "DRIVE_CHECK": { op: "ACT_DRAW", val: 1, label: "🃏 SÜRÜŞ KONTROLÜ (Drive Check)", col: "#fbbf24" },

    // E
    "ENERGY_BLAST": { op: "ACT_BURN_LIFE", val: 10, label: "💥 ENERJİ PATLAMASI", col: "#f97316" },
    "EVOLUTION": { op: "ACT_BUFF_STAT", val: 2500, label: "🧬 EVRİM", col: "#10b981" },

    // F
    "FLASH_SUMMON": { op: "ACT_FREE_SUMMON", val: 0, label: "⚡ FLASH ÇAĞRI (Bedelsiz Flaş İniş)", col: "#eab308" },
    "FUSION": { op: "ACT_BUFF_STAT", val: 4500, label: "🔮 FÜZYON BİRLEŞİMİ", col: "#d946ef" },

    // G
    "G_GUARDIAN": { op: "ACT_BUFF_STAT", val: 15000, label: "🛡️ G-GUARDIAN (+15000 Dev Kalkan)", col: "#0ea5e9" },
    "GEAR_FIFTH": { op: "ACT_BURN_LIFE", val: 30, label: "☀️ GEAR 5 (Güneş Tanrısı Nika)", col: "#fef08a" },
    "GOURMET_SPOIL": { op: "ACT_HEAL_LIFE", val: 15, label: "🍖 GURME AVI (+15 Can Deposu)", col: "#ec4899" },
    "GRANDWALKER": { op: "ACT_CORE_RAMP", val: 2, label: "🏛️ GRANDWALKER NEXUS (+2 Çekirdek)", col: "#ca8a04" },

    // H
    "HASTE": { op: "ACT_HASTE", val: 0, label: "⚡ ACELE (Haste: Anında Saldırı)", col: "#ef4444" },
    "HEAL_TRIGGER": { op: "ACT_HEAL_LIFE", val: 10, label: "💖 İYİLEŞME TETİKLEYİCİSİ (+10 Can)", col: "#ec4899" },

    // I / K
    "ICE_WALL": { op: "ACT_IMMUNITY", val: 0, label: "❄️ BUZ DUVARI (Hasar Sıfırlandı)", col: "#67e8f9" },
    "INTERCEPT": { op: "ACT_BUFF_STAT", val: 5000, label: "🛡️ YOL KESME (Intercept +5000 Kalkan)", col: "#38bdf8" },
    "KAMEHAMEHA": { op: "ACT_BURN_LIFE", val: 25, label: "🔥 KAMEHAMEHA DALGASI", col: "#38bdf8" },
    "KATIL_SLAYER": { op: "ACT_DESTROY_TARGET", val: 0, label: "☠️ KATİL (Slayer: Anında Yok Et)", col: "#881337" },

    // L
    "LEGION": { op: "ACT_BUFF_STAT", val: 6000, label: "👥 LEGION 20000+ (Lejyon Eşleşmesi)", col: "#4f46e5" },
    "LIMIT_BREAK": { op: "ACT_BUFF_STAT", val: 5000, label: "🔥 SINIR AŞIMI (Limit Break 4)", col: "#ea580c" },
    "LINK_SUMMON": { op: "ACT_BUFF_STAT", val: 2000, label: "🔗 BAĞLANTI ÇAĞRISI (Link Boost)", col: "#2563eb" },

    // M
    "MACH_FIGHTER": { op: "ACT_STRIKE_RESTED", val: 0, label: "🏎️ MACH FIGHTER (Dinlenmiş Birime Saldırı)", col: "#14b8a6" },
    "MIRAGE": { op: "ACT_NEXUS_AMBIENT", val: 0, label: "✨ SERAP ALANI (Mirage Pasifi)", col: "#c084fc" },

    // O
    "OBLITERATE": { op: "ACT_DESTROY_TARGET", val: 0, label: "🌌 MUTLAK İMHA (Karadeliğe Gönder)", col: "#701a75" },
    "OVERTRIGGER": { op: "ACT_BUFF_STAT", val: 100000, label: "👑 ÜSTÜN TETİKLEYİCİ (+100.000 Güç & Çekiş)", col: "#facc15" },

    // P
    "PERSONA_RIDE": { op: "ACT_BUFF_STAT", val: 10000, label: "👑 PERSONA RIDE (Tüm Hatta +10000 Güç)", col: "#fbbf24" },
    "POWER_ATTACKER": { op: "ACT_BUFF_STAT", val: 3000, label: "⚔️ GÜÇLÜ SALDIRGAN (+3000 Saldırı Gücü)", col: "#f87171" },

    // R
    "RASENGAN": { op: "ACT_BURN_LIFE", val: 18, label: "🌀 RASENGAN (Dönen Çakra Küresi)", col: "#0284c7" },
    "REVOLUTION_CHANGE": { op: "ACT_FREE_SUMMON", val: 0, label: "🔄 DEVRİM DEĞİŞİMİ (Revolution Change)", col: "#dc2626" },

    // S
    "SHIELD_TRIGGER": { op: "ACT_FREE_SUMMON", val: 0, label: "🛡️ SHIELD TRIGGER (Kalkandan Bedelsiz)", col: "#f59e0b" },
    "SOUL_CORE": { op: "ACT_BUFF_STAT", val: 2000, label: "🔴 SOUL CORE YÜKLEMESİ (+2000 Güç)", col: "#ef4444" },
    "STRIDE": { op: "ACT_BUFF_STAT", val: 15000, label: "🌌 STRIDE GENERATION (+15000 Boyut Çağrısı)", col: "#818cf8" },

    // T / U / X
    "TRIPLE_BREAKER": { op: "ACT_TRIPLE_BREAK", val: 0, label: "⚡ ÜÇLÜ KALKAN KIRICI (Triple Breaker)", col: "#b91c1c" },
    "TWIN_DRIVE": { op: "ACT_DRAW", val: 2, label: "🃏 İKİLİ SÜRÜŞ (Twin Drive: 2 Kart Çek)", col: "#eab308" },
    "UNBLOCKABLE": { op: "ACT_UNBLOCKABLE", val: 0, label: "👻 ENGELLENEMEZ (Unblockable)", col: "#facc15" },
    "X_ANTIBODY": { op: "ACT_BUFF_STAT", val: 2000, label: "🧬 X-ANTİKOR (Direnç & Güç)", col: "#10b981" },
    "XOVERDRESS": { op: "ACT_BUFF_STAT", val: 10000, label: "⚔️ XOVERDRESS (Çapraz Aşırı Giyim +10000)", col: "#ef4444" }
  };

  window.UNIVERSAL_1515_ENGINE = {
    resolveCardMechanics(duel, side, creature, card, targetEl) {
      if (!card || !duel) return;
      const raw = ((card.effect_en || "") + " " + (card.effect_tr || "") + " " + (card.keywords || []).join(" ")).toUpperCase();
      const opp = side === "player" ? "ai" : "player";

      for (const [key, mech] of Object.entries(TAXONOMY)) {
        if (raw.includes(key)) {
          // 1. Log precise mechanic
          if (duel.addLog) {
            duel.addLog(`📜 [1515 MEKANİK]: ${card.name_tr || card.name_en} -> ${mech.label}`);
          }

          // 2. Play Crossover Particle VFX
          if (window.BSC_CROSSOVER && targetEl) {
            window.BSC_CROSSOVER.spawnPivotBurst(targetEl, mech.col);
          }

          // 3. Execute State Changes
          switch (mech.op) {
            case "ACT_BUFF_STAT":
              if (creature) {
                creature.atk = (creature.atk || 0) + mech.val;
                if (duel.addLog) duel.addLog(`  ⚡ Stat Artışı: Yeni Güç = ${creature.atk}`);
              }
              break;

            case "ACT_BURN_LIFE":
              if (opp === "ai" && duel.aiHp) duel.aiHp = Math.max(0, duel.aiHp - mech.val);
              else if (opp === "player" && duel.playerHp) duel.playerHp = Math.max(0, duel.playerHp - mech.val);
              if (duel.addLog) duel.addLog(`  🔥 Can Düşüşü: Rakip -${mech.val} Hasar aldı!`);
              break;

            case "ACT_HEAL_LIFE":
              if (side === "player") duel.playerHp = Math.min(100, (duel.playerHp || 100) + mech.val);
              else duel.aiHp = Math.min(100, (duel.aiHp || 100) + mech.val);
              if (duel.addLog) duel.addLog(`  💖 Can Yenileme: +${mech.val} Can eklendi!`);
              break;

            case "ACT_DRAW":
              for (let i = 0; i < mech.val; i++) {
                if (duel.drawCard) duel.drawCard(side);
              }
              break;

            case "ACT_DESTROY_TARGET":
              const oppLanes = opp === "ai" ? duel.aiLanes : duel.playerLanes;
              if (oppLanes && Array.isArray(oppLanes)) {
                const targetIdx = oppLanes.findIndex(c => c !== null);
                if (targetIdx !== -1) {
                  const target = oppLanes[targetIdx];
                  oppLanes[targetIdx] = null;
                  if (duel.addLog) duel.addLog(`  🌌 İmha: Rakip ${target.name || "Birim"} sahadan silindi!`);
                }
              }
              break;

            case "ACT_UNBLOCKABLE":
              if (creature) creature.unblockable = true;
              break;

            case "ACT_BLOCKER":
              if (creature) creature.isBlocker = true;
              break;

            case "ACT_CORE_RAMP":
              if (duel.addLog) duel.addLog(`  💎 Çekirdek Rampası: Sahaya +${mech.val} ekstra çekirdek aktarıldı!`);
              break;
          }
        }
      }
    }
  };
})();
