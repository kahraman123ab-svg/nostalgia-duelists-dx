// ============================================================================
// CARDFIGHT!! VANGUARD: TRIGGER POWER PUMP & DRIVE CHECK ENGINE
// Vanguard Puan/Güç Artırma (Power Trigger +10000 / +5000 Boost) & Tüm Evrenler
// ============================================================================

(function () {
  window.VANGUARD_TRIGGERS = {
    CRITICAL: { name: "CRITICAL TRIGGER", power: 10000, crit: 1, color: "#ef4444", icon: "💥" },
    DRAW:     { name: "DRAW TRIGGER",     power: 5000,  draw: 1, color: "#eab308", icon: "🃏" },
    HEAL:     { name: "HEAL TRIGGER",     power: 10000, heal: 1, color: "#22c55e", icon: "💖" },
    FRONT:    { name: "FRONT TRIGGER",    power: 10000, front: true, color: "#f97316", icon: "⚔️" },
    STAND:    { name: "STAND TRIGGER",    power: 5000,  stand: true, color: "#38bdf8", icon: "🔄" },
    OVER:     { name: "OVER TRIGGER",     power: 100000000, draw: 1, crit: 1, color: "#d946ef", icon: "🌟" }
  };

  // 1. Vanguard Power Pump Execution
  window.applyVanguardDriveTrigger = function (duel, side, triggerType = "CRITICAL") {
    const tr = window.VANGUARD_TRIGGERS[triggerType] || window.VANGUARD_TRIGGERS.CRITICAL;
    const s = duel.sides[side];
    if (!s) return;

    // Apply +10,000 Power Boost to active frontline creatures
    let boostedCount = 0;
    (s.board || []).forEach(slot => {
      if (slot) {
        slot.atk = (slot.atk || 0) + tr.power;
        slot.bp = (slot.bp || 0) + tr.power;
        boostedCount++;
      }
    });

    if (tr.heal && s.hp < s.maxHp) s.hp += 1;
    if (tr.draw && window.ENGINE && window.ENGINE.drawOne) window.ENGINE.drawOne(duel, side);

    // Audio SFX
    if (window.AUDIO && window.AUDIO.playImpact) window.AUDIO.playImpact();

    // Visual Banner Toast
    const toast = document.getElementById("playmat-fx-toast");
    if (toast) {
      toast.innerHTML = `
        <div style="font-size:18px; font-weight:900; color:${tr.color}; text-shadow:0 0 15px ${tr.color};">
          ${tr.icon} VANGUARD ${tr.name} GET!!
        </div>
        <div style="font-size:13px; color:#ffffff; font-weight:bold; margin-top:3px;">
          GÜÇ ARTIŞI: +${tr.power.toLocaleString()} POWER GELDİ!
        </div>
      `;
      toast.classList.add("is-active");
      setTimeout(() => toast.classList.remove("is-active"), 2200);
    }
  };

  // 2. Full-Screen Promo Card Inspect Modal for Battle Arena
  window.openFullScreenCardModal = function (card) {
    if (!card) return;
    let modal = document.getElementById("arena-fullscreen-card-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "arena-fullscreen-card-modal";
      modal.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: 9999999;
        background: rgba(0,0,0,0.88);
        backdrop-filter: blur(6px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 16px;
        cursor: pointer;
      `;
      document.body.appendChild(modal);
    }

    const name = card.name_tr || card.name_en || card.name || "Kart";
    const bp = card.bp || card.atk || 5000;
    const cost = card.cost || 1;
    const faction = card.faction || "NEUTRAL";
    const text = card.effect_raw || card.text || "Özel Savaş Yeteneği";
    
    let imgUrl = card.fullArt || card.art || card.remoteFullArt || card.remoteArt || '';
    if (!imgUrl || imgUrl === 'undefined') {
      imgUrl = `assets/cards/${card.id}.png`;
    }


    modal.innerHTML = `
      <div style="
        position: relative;
        width: 320px;
        max-width: 90vw;
        background: #0f172a;
        border: 3px solid #fbbf24;
        border-radius: 12px;
        box-shadow: 0 0 40px rgba(251, 191, 36, 0.5), 0 15px 35px rgba(0,0,0,0.95);
        padding: 16px;
        display: flex;
        flex-direction: column;
        align-items: center;
        cursor: default;
      " onclick="event.stopPropagation()">
        <button style="
          position: absolute; top: -14px; right: -14px;
          width: 34px; height: 34px; border-radius: 50%;
          background: #ef4444; color: #fff; font-weight: 900;
          border: 2px solid #fff; cursor: pointer; box-shadow: 0 2px 8px #000;
        " onclick="document.getElementById('arena-fullscreen-card-modal').style.display='none'">✕</button>
        
        <div style="font-size:16px; font-weight:900; color:#fbbf24; margin-bottom:8px; text-align:center;">
          ${name}
        </div>
        
        <div style="
          width: 240px; height: 335px;
          border-radius: 8px; border: 2px solid #38bdf8;
          background: #020617 url('${imgUrl}') center/cover no-repeat;
          box-shadow: 0 0 25px rgba(56,189,248,0.4);
          position: relative;
        ">
          <div style="
            position: absolute; top: 8px; left: 8px;
            background: #2563eb; color: #fff; border: 2px solid #fff;
            border-radius: 50%; width: 28px; height: 28px;
            display: flex; align-items: center; justify-content: center;
            font-weight: 900; font-size: 14px;
          ">${cost}</div>
          
          <div style="
            position: absolute; bottom: 8px; right: 8px;
            background: #000; color: #fbbf24; border: 2px solid #fbbf24;
            padding: 3px 8px; border-radius: 4px; font-weight: 900; font-size: 13px;
          ">BP ${bp.toLocaleString()}</div>
        </div>

        <div style="
          width: 100%; margin-top: 12px;
          background: #020617; border: 1px solid #334155;
          border-radius: 6px; padding: 10px; font-size: 12px; color: #e2e8f0;
          line-height: 1.4; max-height: 120px; overflow-y: auto;
        ">
          <span style="color:#38bdf8; font-weight:bold;">[${faction}]:</span> ${text}
        </div>
      </div>
    `;

    modal.style.display = "flex";
    modal.onclick = () => { modal.style.display = "none"; };
  };

  // Enable click to inspect full size on board cards
  document.addEventListener("click", function (e) {
    const cardEl = e.target.closest(".pcard-board, .hand-card-wrap");
    if (cardEl && window.UI_DUEL && window.ENGINE) {
      // Find associated card
      const duel = window.APP_STATE && window.APP_STATE.activeDuel;
      if (duel) {
        const laneIdx = cardEl.getAttribute("data-lane");
        const handIdx = cardEl.getAttribute("data-hand-idx");
        let foundCard = null;
        if (laneIdx !== null && duel.sides.player.board[laneIdx]) {
          foundCard = duel.sides.player.board[laneIdx].card;
        } else if (handIdx !== null && duel.sides.player.hand[handIdx]) {
          foundCard = duel.sides.player.hand[handIdx].card;
        }
        if (foundCard) {
          window.openFullScreenCardModal(foundCard);
        }
      }
    }
  }, true);
})();
