// ============================================================================
// CROSSOVER CINEMATIC ANIMATION ENGINE (6-UNIVERSE HIGH IMPACT FX)
// ============================================================================

window.CROSSOVER_ANIM = {
  // 1. Vanguard Drive Check Cut-in
  showDriveCheck(card, driveIdx = 1, isTwin = false) {
    if (!card) return;
    const existing = document.querySelector('.vg-drive-check-modal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.className = 'vg-drive-check-modal';
    const cardArt = card.fullArt || card.art || card.remoteFullArt || card.remoteArt || '';

    const bannerText = isTwin ? `⚔️ TWIN DRIVE CHECK #${driveIdx}` : `⚔️ DRIVE CHECK #${driveIdx}`;

    modal.innerHTML = `
      <div class="vg-drive-banner">${bannerText}</div>
      <img src="${cardArt}" class="vg-drive-card-preview" alt="${card.name}">
      <div style="font-family:'Arial Black',sans-serif;font-size:18px;font-weight:900;color:#fbbf24;text-shadow:0 0 10px #000;">
        ${card.name}
      </div>
    `;

    document.body.appendChild(modal);
    if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx("summon_legendary");

    setTimeout(() => {
      if (modal && modal.parentNode) {
        modal.style.transition = 'opacity 0.25s ease-out, transform 0.25s ease-out';
        modal.style.opacity = '0';
        modal.style.transform = 'translate(-50%, -50%) scale(0.7)';
        setTimeout(() => modal.remove(), 260);
      }
    }, 1250);
  },

  // 2. Battle Spirits Nexus Core Charge Flash
  triggerNexusCharge(slotEl) {
    if (!slotEl) return;
    slotEl.classList.remove('is-core-charging');
    void slotEl.offsetWidth; // trigger reflow
    slotEl.classList.add('is-core-charging');
    if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx("heal");
  },

  // 3. Duel Masters Shield Trigger Pop
  triggerShieldTriggerPop(targetEl) {
    if (!targetEl) return;
    targetEl.classList.remove('dm-shield-trigger-pop');
    void targetEl.offsetWidth;
    targetEl.classList.add('dm-shield-trigger-pop');
    if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx("fanfare");
  },

  // 4. Touch Ripple Effect on Playmat Click
  spawnTouchRipple(x, y) {
    const rip = document.createElement('div');
    rip.className = 'crossover-touch-ripple';
    rip.style.left = x + 'px';
    rip.style.top = y + 'px';
    document.body.appendChild(rip);
    setTimeout(() => rip.remove(), 460);
  }
};

// Global click/touch ripple listener
window.addEventListener('pointerdown', (e) => {
  if (window.CROSSOVER_ANIM && e.clientX && e.clientY) {
    window.CROSSOVER_ANIM.spawnTouchRipple(e.clientX, e.clientY);
  }
}, { passive: true });
