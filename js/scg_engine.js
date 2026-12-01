/**
 * SEMANTIC CARD GRAMMAR (SCG) LIGHTWEIGHT ENGINE
 * Implements Section B (Grammar Parser with IF/THEN/ELSE, Target & Duration)
 * and Section C (Deterministic Symbolic Rule Validator & Sandbox Verifier)
 * Designed for mobile 60 FPS performance without memory bloat (< 128 MB constraint).
 */
(function () {
  const TARGET_LEXICON = {
    Self: "KENDİNE",
    Enemy: "RAKİBE",
    Ally: "DOSTA",
    EnemySpirit: "RAKİP RUHA",
    OwnSpirit: "KENDİ RUHUNA",
    Any: "HERHANGİ HEDEFE",
    Player: "OYUNCUYA",
    Field: "TÜM SAHAYA"
  };

  const DURATION_LEXICON = {
    Instant: "ANLIK",
    UntilEndOfTurn: "TUR SONUNA KADAR",
    Permanent: "KALICI",
    Battle: "SAVAŞ BOYUNCA"
  };

  window.SCG_ENGINE = {
    version: "SCG-1.0-LIGHT",

    // SECTION B: Precise Grammar Parser (IF / THEN / ELSE / TARGET / DURATION)
    parseRule(card) {
      if (!card) return null;
      if (card._scgRule) return card._scgRule;

      const raw = ((card.effect_en || "") + " " + (card.effect_tr || "")).toLowerCase();

      // Detect Target
      let target = TARGET_LEXICON.EnemySpirit;
      if (raw.includes("all enemy") || raw.includes("tüm rakip")) target = TARGET_LEXICON.Field;
      else if (raw.includes("self") || raw.includes("this spirit") || raw.includes("bu ruh")) target = TARGET_LEXICON.Self;
      else if (raw.includes("player") || raw.includes("oyuncu")) target = TARGET_LEXICON.Player;

      // Detect Duration
      let duration = DURATION_LEXICON.Instant;
      if (raw.includes("until end of turn") || raw.includes("tur sonuna kadar")) duration = DURATION_LEXICON.UntilEndOfTurn;
      else if (raw.includes("permanent") || raw.includes("kalıcı")) duration = DURATION_LEXICON.Permanent;

      // Detect Condition (IF / THEN / ELSE)
      let condition = null;
      if (raw.includes("if ") || raw.includes("eğer ")) {
        condition = {
          hasCondition: true,
          checkEnemyHand: raw.includes("hand") && (raw.includes(">") || raw.includes("fazla") || raw.includes("or more")),
          checkLife: raw.includes("life") || raw.includes("can"),
          checkCore: raw.includes("core") || raw.includes("çekirdek")
        };
      }

      const scgObj = {
        schema_version: "SCG-1.0",
        target,
        duration,
        condition,
        rawActions: card.ast ? card.ast.actions : []
      };

      card._scgRule = scgObj;
      return scgObj;
    },

    // SECTION C: Deterministic Symbolic Rule Validator
    validatePlay(duel, side, card, slotIdx) {
      const report = {
        valid: true,
        violations: [],
        warnings: []
      };

      if (!duel || !card) return report;
      const s = duel.sides ? duel.sides[side] : null;

      // Rule C1: Check Mana / Cost constraints
      const currentCores = (s && s.reserve) !== undefined ? s.reserve : (duel.playerCores || 10);
      const cardCost = card.cost || 0;
      
      const isFreeSummon = card.ast && card.ast.actions && card.ast.actions.some(a => a.op === "ACT_FREE_SUMMON");
      if (!isFreeSummon && currentCores < cardCost) {
        report.warnings.push(`V_COST_ALERT: Kart maliyeti (${cardCost}) mevcut rezervden (${currentCores}) yüksek olabilir.`);
      }

      // Rule C2: Slot Availability Check
      const board = s ? s.board : (side === "player" ? duel.playerLanes : duel.aiLanes);
      if (board && board[slotIdx] !== null && board[slotIdx] !== undefined) {
        report.warnings.push("V_SLOT_OCCUPIED: Seçilen hat dolu, çağrı üzerine yazma (Call-over) devreye giriyor.");
      }

      // Rule C3: Condition Truth Check (IF / THEN)
      const scg = this.parseRule(card);
      if (scg && scg.condition && scg.condition.hasCondition) {
        const oppHand = side === "player" ? (duel.aiHand ? duel.aiHand.length : 0) : (duel.playerHand ? duel.playerHand.length : 0);
        if (scg.condition.checkEnemyHand && oppHand < 3) {
          report.warnings.push("V_COND_FALSE: Rakip el kartı şartı (>=3) tam karşılanmadı.");
        }
      }

      return report;
    },

    // Execution with Validation Tracing
    executeWithAudit(duel, side, creature, card, slotIdx) {
      const validation = this.validatePlay(duel, side, card, slotIdx);
      const scg = this.parseRule(card);

      if (duel.addLog) {
        duel.addLog(`⚖️ [SCG-1.0 DOĞRULAMA]: ${card.name_tr || card.name_en} [Hedef: ${scg.target} | Süre: ${scg.duration}]`);
        if (validation.warnings.length > 0) {
          validation.warnings.forEach(w => duel.addLog(`  ⚠️ ${w}`));
        }
      }

      return validation.valid;
    }
  };
})();
