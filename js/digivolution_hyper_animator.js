/**
 * DIGIVOLUZYON & HYPER ANİMASYON MOTORU (BANDAI OFFICIAL TCG)
 * Omnimon, WarGreymon, Gallantmon, Alphamon ve 1.050 Resmi Digimon için
 * Efsanevi Anime Evrim Sekansı, Dijital Ağ (Matrix) Parçacıkları ve Titreşim FX
 */

(function() {
  'use strict';

  function triggerDigivolutionSequence(laneIdx, cardData, onComplete) {
    try {
      const cardEl = document.querySelector(`.lane-slot[data-lane="${laneIdx}"] .pcard-board`)
        || document.querySelector(`.lane-slot[data-lane="${laneIdx}"]`)
        || document.querySelector(`[data-card-id="${cardData.id}"]`);

      // 1. Audio SFX - Digivolve Warp
      if (window.AUDIO && window.AUDIO.sfx) {
        window.AUDIO.sfx("burst");
        setTimeout(() => { if (window.AUDIO) window.AUDIO.sfx("smash"); }, 350);
      }

      // 2. Fullscreen Matrix / DigiCode Hologram Overlay
      const overlay = document.createElement("div");
      overlay.className = "digivolve-matrix-overlay";
      overlay.innerHTML = `
        <div class="digivolve-core-lens">
          <div class="digi-rings ring-1"></div>
          <div class="digi-rings ring-2"></div>
          <div class="digi-rings ring-3"></div>
          <div class="digi-title-banner">
            <span class="digi-sub-badge">${cardData.code || "DIGIMON TCG"}</span>
            <h2 class="digi-warp-text">⚡ WARP DIGIVOLVE! ⚡</h2>
            <div class="digi-name-banner">${cardData.name}</div>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);

      // 3. Shake board & lens flare
      const board = document.getElementById("main-board") || document.body;
      board.classList.add("digi-screen-impact");

      // 4. Cleanup & callback
      setTimeout(() => {
        board.classList.remove("digi-screen-impact");
        overlay.classList.add("digi-fade-out");
        setTimeout(() => {
          if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
          if (typeof onComplete === "function") onComplete();
        }, 400);
      }, 1200);

    } catch (e) {
      console.warn("Digivolution animation skipped:", e);
      if (typeof onComplete === "function") onComplete();
    }
  }

  window.DIGIVOLUTION_ENGINE = {
    triggerDigivolutionSequence
  };
})();
