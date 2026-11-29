/**
 * NOSTALGIA DUELISTS DX - REAL-TIME AGENT MATCH BRIDGE
 * Connects the in-game duel state and the Subconscious Kernel to an LLM / Agent API.
 * Enables real-time match memory, conversational banter, and adaptive counter-play.
 */
(function() {
  window.AGENT_MATCH_BRIDGE = {
    apiEndpoint: "/api/duel-agent", // Configurable proxy or local webhook
    isEnabled: false,
    chatHistory: [],

    // Export current 10-minute game state and memory as a concise LLM prompt
    exportMatchContextPrompt(duel) {
      if (!duel) return null;
      const mem = window.SUBCONSCIOUS_KERNEL ? window.SUBCONSCIOUS_KERNEL.analyzePlayerStrategy() : {};
      const p = duel.sides.player;
      const ai = duel.sides.ai;

      const pBoard = (p.board || []).filter(u => u && u.card).map(u => u.card.name_tr || u.card.name).join(", ");
      const aiBoard = (ai.board || []).filter(u => u && u.card).map(u => u.card.name_tr || u.card.name).join(", ");

      return {
        sessionContext: mem.summaryText || "Maç yeni başladı.",
        turn: duel.turn || 1,
        playerState: {
          hp: p.hp,
          shields: p.shields || 0,
          board: pBoard || "Boş"
        },
        aiState: {
          hp: ai.hp,
          shields: ai.shields || 0,
          board: aiBoard || "Boş"
        },
        instruction: "Sen rakip usta düellocu Lucifer'sın. Son 10 dakikada oyuncunun yaptığı hamleleri hatırla, oynadığı kartlara ve can durumuna göre hem canlı bir tepki ver hem de bir sonraki hamleni açıkla!"
      };
    },

    // UI Helper: Render a live Match Memory Review modal
    showMatchReviewModal() {
      const prev = document.getElementById("match-memory-modal");
      if (prev) prev.remove();

      const analysis = window.SUBCONSCIOUS_KERNEL ? window.SUBCONSCIOUS_KERNEL.analyzePlayerStrategy() : { summaryText: "Henüz yeterli veri yok." };
      const tactic = window.SUBCONSCIOUS_KERNEL ? window.SUBCONSCIOUS_KERNEL.getAdaptiveCounterTactic() : "Standart";

      const modal = document.createElement("div");
      modal.id = "match-memory-modal";
      modal.style = `
        position: fixed; inset: 0; z-index: 9999999;
        background: rgba(8, 3, 18, 0.94); backdrop-filter: blur(8px);
        display: flex; align-items: center; justify-content: center; padding: 20px;
      `;

      modal.innerHTML = `
        <div style="
          background: linear-gradient(135deg, #1e1b4b, #31104b);
          border: 2px solid #a855f7; border-radius: 16px; padding: 24px;
          max-width: 540px; width: 100%; box-shadow: 0 0 40px rgba(168, 85, 247, 0.4);
          color: #fff; text-align: left;
        ">
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #6b21a8; padding-bottom: 12px; margin-bottom: 16px;">
            <h3 style="margin: 0; font-size: 20px; color: #facc15; display: flex; align-items: center; gap: 8px;">
              🧠 Canlı Maç Hafızası & Yapay Zeka Analizi
            </h3>
            <button onclick="document.getElementById('match-memory-modal').remove()" style="background: none; border: none; color: #cbd5e1; font-size: 24px; cursor: pointer;">✕</button>
          </div>

          <div style="background: rgba(15, 23, 42, 0.8); border: 1px solid #4c1d95; border-radius: 10px; padding: 14px; margin-bottom: 14px;">
            <div style="font-size: 13px; color: #c084fc; font-weight: bold; margin-bottom: 6px;">🕒 SON 10 DAKİKALIK DÜELLO ÖZETİ:</div>
            <div style="font-size: 15px; color: #f8fafc; line-height: 1.5;">${analysis.summaryText}</div>
          </div>

          <div style="background: rgba(15, 23, 42, 0.8); border: 1px solid #ef4444; border-radius: 10px; padding: 14px; margin-bottom: 18px;">
            <div style="font-size: 13px; color: #f87171; font-weight: bold; margin-bottom: 6px;">⚡ YAPAY ZEKANIN KARŞI STRATEJİSİ (ADAPTIVE COUNTER):</div>
            <div style="font-size: 15px; color: #fef08a; font-weight: bold;">${tactic}</div>
          </div>

          <p style="font-size: 12px; color: #94a3b8; margin: 0 0 16px 0;">
            * Yapay zeka tüm maç boyunca hangi karta güvendiğini, ne zaman risk aldığını ve canın kritik seviyeye indiğinde yaptığın refleksleri hafızasında tutar ve buna göre karşı taktik üretir.
          </p>

          <button onclick="document.getElementById('match-memory-modal').remove()" style="width: 100%; background: linear-gradient(135deg, #7c3aed, #db2777); color: #fff; font-weight: bold; border: none; padding: 12px; border-radius: 10px; cursor: pointer; font-size: 15px;">
            DÜELLOYA DEVAM ET ⚔️
          </button>
        </div>
      `;

      document.body.appendChild(modal);
    }
  };
})();
