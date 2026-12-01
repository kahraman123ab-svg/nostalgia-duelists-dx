/**
 * NOSTALGIA DUELISTS DX - SUBCONSCIOUS CHRONICLE KERNEL (MATCH EPISODIC MEMORY)
 * Records dynamic match telemetry, player habits, combo triggers, emotional climaxes,
 * and adaptive counter-strategies across 10-minute game sessions!
 */
(function() {
  window.SUBCONSCIOUS_KERNEL = {
    version: "EPISODIC-1.0",
    sessionStartTime: Date.now(),
    matchHistory: [],
    currentMatchMemory: {
      moves: [],
      playerFavCards: {},
      playerHabits: {
        rushTendency: 0,
        defensiveStall: 0,
        comboTriggerCount: 0,
        dangerousTurns: []
      },
      criticalMoments: []
    },

    // Record every turn and action for dynamic adaptation
    logAction(turn, actor, actionType, details) {
      const entry = {
        time: Math.round((Date.now() - this.sessionStartTime) / 1000),
        turn,
        actor,
        actionType,
        details
      };
      this.currentMatchMemory.moves.push(entry);

      if (actor === "player" && details && details.cardName) {
        const cn = details.cardName;
        this.currentMatchMemory.playerFavCards[cn] = (this.currentMatchMemory.playerFavCards[cn] || 0) + 1;
      }
    },

    // Record high-stakes clutch moments (e.g., HP dropped below 20%, massive +50,000 combo)
    recordClimax(eventDesc, hpState) {
      this.currentMatchMemory.criticalMoments.push({
        time: Math.round((Date.now() - this.sessionStartTime) / 1000),
        event: eventDesc,
        hp: hpState
      });
    },

    // Analyze player's 10-minute session patterns and formulate counter-strategies
    analyzePlayerStrategy() {
      const mem = this.currentMatchMemory;
      const favs = Object.entries(mem.playerFavCards).sort((a,b) => b[1] - a[1]);
      const topCard = favs.length > 0 ? favs[0][0] : "Bilinmeyen Kart";
      const totalMoves = mem.moves.length;

      return {
        sessionDurationSec: Math.round((Date.now() - this.sessionStartTime) / 1000),
        totalActions: totalMoves,
        signatureCard: topCard,
        climaxCount: mem.criticalMoments.length,
        summaryText: `Son 10 dakikalık düelloda en çok [${topCard}] kartına güvendin ve ${mem.criticalMoments.length} kritik dönüm noktası yaşandı!`
      };
    },

    // Generate Adaptive Counter-Strategy for the AI
    getAdaptiveCounterTactic() {
      const analysis = this.analyzePlayerStrategy();
      if (analysis.totalActions < 5) return "DENGELİ GÖZLEMLEME";

      // If player relies heavily on high ATK rush
      return `HEDEF: [${analysis.signatureCard}] KARTINI ENGELLE & ALAN SAVUNMASI KUR`;
    }
  };
})();
