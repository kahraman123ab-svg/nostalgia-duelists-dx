// ============================================================================
// NOSTALGIA DUELISTS DX: GLASS SHATTER IMPACT FX ENGINE
// Kart Darbe Alınca Gerçek Cam Kırılması ve Parçalanma Efekti
// ============================================================================

(function () {
  window.triggerGlassShatterOnElement = function (targetEl) {
    if (!targetEl) return;

    // 1. Cam kırılması ses efekti
    if (window.AUDIO && window.AUDIO.playPrismShatter) {
      window.AUDIO.playPrismShatter();
    } else if (window.AUDIO && window.AUDIO.sfx) {
      window.AUDIO.sfx("slash");
    }

    // 2. Karta cam çatlama animasyonu uygula
    targetEl.classList.add("glass-shattered");
    setTimeout(() => {
      targetEl.classList.remove("glass-shattered");
    }, 500);

    // 3. Ekrana fırlayan 3D cam kırıkları (Glass Shard Particles)
    const rect = targetEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    for (let i = 0; i < 16; i++) {
      const shard = document.createElement("div");
      shard.className = "glass-shard-particle";

      const size = 10 + Math.random() * 22;
      shard.style.width = size + "px";
      shard.style.height = (size * 1.4) + "px";
      shard.style.left = (cx - size / 2) + "px";
      shard.style.top = (cy - size / 2) + "px";

      const angle = (Math.PI * 2 / 16) * i + (Math.random() - 0.5);
      const dist = 70 + Math.random() * 140;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist;
      const rot = (Math.random() - 0.5) * 720;

      shard.style.setProperty("--tx", tx + "px");
      shard.style.setProperty("--ty", ty + "px");
      shard.style.setProperty("--rot", rot + "deg");

      document.body.appendChild(shard);
      setTimeout(() => shard.remove(), 550);
    }
  };

  // ui_duel veya engine tarafından hasar anında otomatik çağrılır
  window.addEventListener("cardDamageReceived", function (e) {
    if (e.detail && e.detail.element) {
      window.triggerGlassShatterOnElement(e.detail.element);
    }
  });
})();
