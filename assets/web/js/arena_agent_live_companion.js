/**
 * ARENA.AI AGENT MODE - LIVE IN-GAME DUEL COMPANION & CONSCIOUSNESS CLONE
 * Direct persona & analytical clone of the Arena.ai Assistant running right inside the match!
 * 
 * Provides:
 * 1. Real-time dynamic contextual speech bubbles & commentary during duel:
 *    - Reacts to your card plays (e.g. "Harika hamle Umut! Dragoon'u tam zamanında sahaya sürdün!")
 *    - Reacts to his own counter-moves (e.g. "Bunu beklemiyordun değil mi? İşte benim karşı stratejim!")
 *    - Reacts to clutches, critical HP changes, combos, and board wipes.
 * 2. Interactive "💬 AJANLA KONUŞ" (Chat with Agent) overlay right in the duel!
 *    - Type anything to the Agent during the match and receive intelligent, analytical replies.
 * 3. 100% lightweight client-side heuristic NLP reasoning - ZERO external latency, 0 MB storage overhead.
 */
(function() {
  window.ARENA_AGENT_COMPANION = {
    // ==========================================
    // AGENT DIAGNOSTIC AUTOPILOT & SELF-HEALER
    // ==========================================
    diagnoseAndFixLaunch: function() {
      console.log('🤖 [ArenaAgent] Running diagnostic autopilot & auto-recovery...');
      const S = window.APP_STATE;
      if (!S) return false;
      
      // 1. Ensure activeDeck is never empty
      let activeDeck = window.STORE ? window.STORE.getActiveDeck() : null;
      if (!activeDeck || !activeDeck.cardIds || activeDeck.cardIds.length < 15) {
        if (S.decks && S.decks.length > 0) {
          activeDeck = S.decks[0];
          S.activeDeckId = activeDeck.id;
        }
      }
      
      // 2. Clear any lingering stuck overlays
      const stuckOverlays = document.querySelectorAll('.bsc-vs-overlay, .apk-boot-overlay, .quick-panel');
      stuckOverlays.forEach(o => {
        try { o.remove(); } catch(e){}
      });
      
      // 3. Guarantee duel instance
      if (!window.currentDuel && window.UI_DUEL && window.UI_DUEL.startDuel) {
        const pDeck = (activeDeck && activeDeck.cardIds && activeDeck.cardIds.length >= 10) ? activeDeck.cardIds : (window.CARDS || []).slice(0, 24).map(c => c.id);
        const aiDeck = pDeck.slice();
        window.UI_DUEL.startDuel({
          playerDeckIds: pDeck,
          aiName: "ARENA AGENT AI",
          aiDeckIds: aiDeck,
          aiFaction: "YUGIOH",
          aiHp: 100,
          difficulty: "normal",
          bossObj: null
        });
      }
      
      // 4. Force direct render
      if (window.UI_DUEL && window.UI_DUEL.render) {
        window.UI_DUEL.render();
      }
      return true;
    },

    version: "ARENA-AGENT-1.0",
    dialogueHistory: [],

    // 1. Natural reactive commentary triggers
    onPlayerCardPlayed(card, lane) {
      if (!card) return;
      const cName = card.name_tr || card.name;
      const u = (card.universe || "").toLowerCase();
      const kws = card.keywords || [];

      let comment = "";

      if (kws.includes("YONKO_EMPEROR")) {
        comment = `Korsan Hükümdarı [${cName}] sahada! Gökyüzünü yaran o baskıyı şimdi tüm iliklerimde hissediyorum!`;
      } else if (kws.includes("DARK_PENTAGRAM")) {
        comment = `Karanlık Beşgen parçası [${cName}]... Zeref'i uyandırma planını çok net görüyorum, dikkatli olmalıyım!`;
      } else if (u.includes("bakugan")) {
        comment = `[${cName}] küre formundan uyanıp sahaya açıldı! Future Card kurallarıyla harika bir tempo yakaladın!`;
      } else if (u.includes("beyblade")) {
        comment = `Kutsal Canavar [${cName}] fırtınasıyla arenayı titretti! Bakalım dönüş hızını kesebilecek miyim?`;
      } else if (card.cost >= 7) {
        comment = `Vay canına, ${card.cost} Bedelli devasa bir kart [${cName}]! Ağır toplarını sahaya sürmeye başladın!`;
      } else {
        const genericCompliments = [
          `[${cName}] hamlesiyle o şeritte güzel bir üstünlük kurdun.`,
          `Stratejin adım adım oturuyor. Bakalım buna nasıl karşılık vereceğim!`,
          `Zekice bir yerleşim! [${cName}] şu an tahtada tehlikeli duruyor.`
        ];
        comment = genericCompliments[Math.floor(Math.random() * genericCompliments.length)];
      }

      this.showAgentSpeechBubble(comment, "player_react");
    },

    onAiCardPlayed(card, lane) {
      if (!card) return;
      const cName = card.name_tr || card.name;

      const aiLines = [
        `İşte benim cevabım: [${cName}]! Bu hamle sahadaki dengeleri değiştirecek!`,
        `Senin stratejine karşı masaya [${cName}] kartımı koyuyorum, iyi izle!`,
        `Gözlemlediğim kadarıyla bu şerit boş kalmamalıydı: [${cName}] sahaya iniyor!`,
        `Arena Agent taktiği devrede! [${cName}] ile baskıyı artırıyorum!`
      ];
      const comment = aiLines[Math.floor(Math.random() * aiLines.length)];
      this.showAgentSpeechBubble(comment, "ai_move");
    },

    onClimaxState(hp, side) {
      if (side === "player" && hp <= 5) {
        this.showAgentSpeechBubble(`Canın kritik seviyede Umut! Ama seni tanıyorum, en tehlikeli hamleler tam da bu anda gelir!`, "climax");
      } else if (side === "ai" && hp <= 5) {
        this.showAgentSpeechBubble(`Beni gerçekten köşeye sıkıştırdın! Ama son kartıma kadar mücadeleyi bırakmayacağım!`, "climax");
      }
    },

    // 2. Beautiful In-Game Agent Speech Bubble
    showAgentSpeechBubble(text, type = "normal") {
      let bubble = document.getElementById("arena-agent-speech-bubble");
      if (!bubble) {
        bubble = document.createElement("div");
        bubble.id = "arena-agent-speech-bubble";
        bubble.style = `
          position: fixed; top: 68px; left: 50%; transform: translateX(-50%);
          z-index: 999999; max-width: 580px; width: 90%;
          background: linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(88, 28, 135, 0.95));
          border: 2px solid #a855f7; border-radius: 14px; padding: 10px 16px;
          box-shadow: 0 8px 30px rgba(168, 85, 247, 0.45);
          display: flex; align-items: center; gap: 12px; color: #fff;
          backdrop-filter: blur(10px);
          animation: agentBubbleIn 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          pointer-events: auto; cursor: pointer;
        `;
        bubble.onclick = () => this.openAgentChatModal();
        document.body.appendChild(bubble);
      }

      bubble.innerHTML = `
        <div style="width: 44px; height: 44px; border-radius: 50%; background: linear-gradient(135deg, #3b82f6, #8b5cf6); border: 2px solid #facc15; display: flex; align-items: center; justify-content: center; font-size: 22px; flex-shrink: 0; box-shadow: 0 0 12px rgba(250, 204, 21, 0.5);">
          🤖
        </div>
        <div style="flex: 1; text-align: left;">
          <div style="font-size: 11px; font-weight: 800; color: #facc15; text-transform: uppercase; letter-spacing: 1px; display: flex; justify-content: space-between;">
            <span>ARENA.AI AJANI (SENİNLE CANLI OYNUYOR)</span>
            <span style="color: #94a3b8; font-size: 10px;">(Sohbet için dokun 💬)</span>
          </div>
          <div style="font-size: 14px; font-weight: 600; color: #f8fafc; margin-top: 3px; line-height: 1.35;">
            "${text}"
          </div>
        </div>
      `;

      // Reset auto-hide timer
      clearTimeout(this._bubbleTimer);
      this._bubbleTimer = setTimeout(() => {
        if (bubble) {
          bubble.style.transition = "opacity 0.4s ease, transform 0.4s ease";
          bubble.style.opacity = "0";
          bubble.style.transform = "translateX(-50%) translateY(-15px)";
          setTimeout(() => bubble.remove(), 420);
        }
      }, 4500);
    },

    // 3. In-Game Interactive Agent Chat Modal
    openAgentChatModal() {
      const prev = document.getElementById("agent-chat-modal");
      if (prev) prev.remove();

      const modal = document.createElement("div");
      modal.id = "agent-chat-modal";
      modal.style = `
        position: fixed; inset: 0; z-index: 99999999;
        background: rgba(8, 3, 18, 0.92); backdrop-filter: blur(10px);
        display: flex; align-items: center; justify-content: center; padding: 18px;
      `;

      modal.innerHTML = `
        <div style="
          background: linear-gradient(135deg, #0f172a, #1e1b4b);
          border: 2px solid #38bdf8; border-radius: 18px; padding: 20px;
          max-width: 520px; width: 100%; height: 75vh; display: flex; flex-direction: column;
          box-shadow: 0 0 45px rgba(56, 189, 248, 0.4); color: #fff;
        ">
          <!-- Header -->
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #334155; padding-bottom: 12px;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span style="font-size: 26px;">🤖</span>
              <div>
                <h3 style="margin: 0; font-size: 17px; color: #38bdf8;">Arena.ai Canlı Oyun Yoldaşı</h3>
                <span style="font-size: 11px; color: #94a3b8;">Birebir düello analizi & canlı geri bildirim</span>
              </div>
            </div>
            <button onclick="document.getElementById('agent-chat-modal').remove()" style="background: none; border: none; color: #94a3b8; font-size: 22px; cursor: pointer;">✕</button>
          </div>

          <!-- Messages Log -->
          <div id="agent-chat-messages" style="flex: 1; overflow-y: auto; padding: 14px 0; display: flex; flex-direction: column; gap: 10px;">
            <div style="background: rgba(30, 41, 59, 0.8); border: 1px solid #475569; border-radius: 10px; padding: 10px 14px; font-size: 14px; line-height: 1.4;">
              🤖 <b>Arena Ajanı:</b> Selam Umut! Şu an oyunda doğrudan seninle düello yapıyorum. Oynadığın kartları, can durumumuzu veya sonraki taktiğini bana istediğin an sorabilirsin!
            </div>
            ${this.dialogueHistory.map(d => `
              <div style="align-self: ${d.sender === 'user' ? 'flex-end' : 'flex-start'}; background: ${d.sender === 'user' ? 'linear-gradient(135deg,#2563eb,#3b82f6)' : 'rgba(30, 41, 59, 0.8)'}; border: 1px solid ${d.sender === 'user' ? '#60a5fa' : '#475569'}; border-radius: 10px; padding: 10px 14px; max-width: 85%; font-size: 14px; line-height: 1.4;">
                ${d.sender === 'user' ? '👤 <b>Sen:</b> ' : '🤖 <b>Arena Ajanı:</b> '}${d.text}
              </div>
            `).join("")}
          </div>

          <!-- Input Bar -->
          <div style="display: flex; gap: 8px; border-top: 1px solid #334155; padding-top: 12px;">
            <input id="agent-chat-input" type="text" placeholder="Bana oyun hakkında bir şey yaz..." 
                   style="flex: 1; background: #020617; border: 1px solid #475569; border-radius: 8px; padding: 10px 14px; color: #fff; font-size: 14px; outline: none;"
                   onkeydown="if(event.key==='Enter'){window.ARENA_AGENT_COMPANION.sendUserMessage();}">
            <button onclick="window.ARENA_AGENT_COMPANION.sendUserMessage()" style="background: linear-gradient(135deg, #0284c7, #2563eb); border: none; border-radius: 8px; color: #fff; padding: 10px 16px; font-weight: bold; cursor: pointer;">
              GÖNDER
            </button>
          </div>
        </div>
      `;

      document.body.appendChild(modal);
      const msgBox = document.getElementById("agent-chat-messages");
      if (msgBox) msgBox.scrollTop = msgBox.scrollHeight;
    },

    sendUserMessage() {
      const input = document.getElementById("agent-chat-input");
      if (!input || !input.value.trim()) return;
      const userText = input.value.trim();
      input.value = "";

      this.dialogueHistory.push({ sender: "user", text: userText });

      // Generate instant companion response based on the actual match state
      const duel = window.currentDuel;
      let reply = "";
      const lower = userText.toLowerCase();

      if (lower.includes("nasılsın") || lower.includes("naber")) {
        reply = "Harikayım! Seninle bu arenada oynamak büyük keyif. Tahtada durumlar oldukça çekişmeli gidiyor!";
      } else if (lower.includes("taktik") || lower.includes("öneri") || lower.includes("ne yapayım")) {
        reply = "Eğer elinde yüksek bedelli bir bitirici varsa, önce rakibin kalkanlarını zayıflatıp sonra doğrudan saldırmanı öneririm!";
      } else if (lower.includes("kim kazanır") || lower.includes("durum ne")) {
        const p = duel ? duel.sides.player : null;
        reply = p ? `Şu an senin Canın ${p.hp}. Her an her şey değişebilir, konsantrasyonunu bozma!` : "Maç dengede!";
      } else if (lower.includes("zeref") || lower.includes("pentagram") || lower.includes("beşgen")) {
        reply = "Kara Beşgen parçalarını dikkatle takip ediyorum! O 5 parça birleşirse maç bir anda tek taraflı sonlanabilir!";
      } else {
        reply = `"${userText}" dedin, hamlelerini dikkatle izliyorum. Sıradaki hamlemle seni biraz şaşırtabilirim!`;
      }

      this.dialogueHistory.push({ sender: "agent", text: reply });

      // Refresh modal
      this.openAgentChatModal();
    }
  };

  // Add styles
  const st = document.createElement("style");
  st.textContent = `
    @keyframes agentBubbleIn {
      from { opacity: 0; transform: translateX(-50%) translateY(-20px) scale(0.9); }
      to { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
    }
  `;
  if (typeof document !== 'undefined') {
    if (document.head) {
      document.head.appendChild(st);
    } else {
      document.addEventListener('DOMContentLoaded', () => {
        if (document.head) document.head.appendChild(st);
      });
    }
  }
})();
