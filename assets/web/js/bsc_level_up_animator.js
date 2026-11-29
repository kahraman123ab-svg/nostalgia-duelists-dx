// ============================================================================
// BATTLE SPIRITS CONNECTED BATTLERS: LEVEL-UP AURA & MECHANIC ACTIVATOR
// Kartların üzerine Core eklendiğinde Seviye Atlama Aurası & Sonraki Seviye Mekaniği
// ============================================================================

(function() {
  window.triggerBattleSpiritsLevelUp = function(cardEl, newLevel, levelMechanicText) {
    if (!cardEl) return;
    
    // 1. Audio SFX
    if (window.AUDIO && window.AUDIO.playLevelUpSfx) {
      window.AUDIO.playLevelUpSfx();
    }

    // 2. Glowing Core Ascension Aura
    const aura = document.createElement("div");
    aura.className = "bsc-level-up-burst";
    aura.innerHTML = `
      <div class="bsc-lvl-ring"></div>
      <div class="bsc-lvl-badge">LEVEL ${newLevel} UP!</div>
      <div class="bsc-lvl-mechanic">✨ [Lv.${newLevel}] ${levelMechanicText || 'BP Boost & Kinetic Unlock'}</div>
    `;
    cardEl.appendChild(aura);

    // 3. Screen Toast
    const toast = document.getElementById("playmat-fx-toast");
    if (toast) {
      toast.innerHTML = `
        <div style="font-size:16px; font-weight:900; color:#fbbf24; text-shadow:0 0 10px #f59e0b;">
          🔥 LEVEL UP! LV.${newLevel} AKTİF
        </div>
        <div style="font-size:12px; color:#e0f2fe; margin-top:2px;">
          ${levelMechanicText || 'Sonraki Seviye Mekaniği Devreye Girdi!'}
        </div>
      `;
      toast.classList.add("is-active");
      setTimeout(() => toast.classList.remove("is-active"), 2200);
    }

    setTimeout(() => aura.remove(), 1600);
  };
})();
