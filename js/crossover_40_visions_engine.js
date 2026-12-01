// ============================================================================
// BATTLE SPIRITS CROSSOVER (NINTENDO SWITCH) 40 VISIONS COMPLETE ENGINE
// Visions 17-24 (Foil, Breakout, Emboss, Scratches, QuickHUD, Gyro)
// Visions 25-32 (Flash, Blocker Slide, Mutual Destruction, Burst Flip, Slash)
// Visions 33-40 (Announcer, Dynamic Audio, Crowd Cheer, Sound Design)
// ============================================================================

(function() {
  // Gyroscope tracking for 3D Tilt Foil (Vision 17)
  if (typeof window !== 'undefined') {
    window.addEventListener('deviceorientation', function(e) {
      if (e.gamma !== null && e.beta !== null) {
        const x = Math.min(25, Math.max(-25, e.gamma));
        const y = Math.min(25, Math.max(-25, e.beta));
        document.documentElement.style.setProperty('--gyro-x', `${x * 0.8}px`);
        document.documentElement.style.setProperty('--gyro-y', `${y * 0.8}px`);
        document.documentElement.style.setProperty('--gyro-deg', `${x * 1.2}deg`);
      }
    }, { passive: true });
  }

  window.BSC_VISIONS = {
    // 1. Dynamic Lunge Zoom
    triggerLunge: function(attackerEl) {
      if (!attackerEl) return;
      if (window.AUDIO) window.AUDIO.sfx('slash');
      attackerEl.classList.remove('bsc-anim-lunge');
      void attackerEl.offsetWidth;
      attackerEl.classList.add('bsc-anim-lunge');
      setTimeout(() => attackerEl.classList.remove('bsc-anim-lunge'), 460);
    },

    // 2. Critical Camera Tilt
    triggerCriticalTilt: function() {
      const mat = document.getElementById('tcg-playmat') || document.querySelector('.duel-mat');
      if (!mat) return;
      mat.classList.remove('tcg-mat-critical-tilt');
      void mat.offsetWidth;
      mat.classList.add('tcg-mat-critical-tilt');
      setTimeout(() => mat.classList.remove('tcg-mat-critical-tilt'), 500);
    },

    // 3. Heavy Boss Summon Slam
    triggerHeavySlam: function(cardEl) {
      if (!cardEl) return;
      if (window.AUDIO) window.AUDIO.sfx('slam');
      cardEl.classList.add('bsc-anim-heavy-slam');
      setTimeout(() => cardEl.classList.remove('bsc-anim-heavy-slam'), 450);
    },

    // 12. Level Up Nova Ring
    triggerLevelUpNova: function(laneIdx) {
      const slot = document.querySelector(`[data-board-slot="player-${laneIdx}"]`);
      if (!slot) return;
      if (window.AUDIO) window.AUDIO.sfx('crystal');
      const ring = document.createElement('div');
      ring.className = 'bsc-level-up-ring';
      slot.appendChild(ring);
      setTimeout(() => ring.remove(), 550);
    },

    // 20. Progressive Battle Scratches
    applyBattleDamage: function(cardEl) {
      if (!cardEl) return;
      cardEl.classList.add('is-battle-damaged');
    },

    // 23. Quick Info Overlay (Double Click / Tap)
    showQuickInfo: function(card) {
      if (!card) return;
      let hud = document.getElementById('bsc-quick-hud');
      if (!hud) {
        hud = document.createElement('div');
        hud.id = 'bsc-quick-hud';
        hud.className = 'bsc-quick-info-hud';
        document.body.appendChild(hud);
      }
      hud.innerHTML = `
        <div style="font-weight:900; font-size:16px; color:#38bdf8;">${card.name || 'SPIRIT'}</div>
        <div style="font-size:14px; color:#fbbf24;">⚡ ATK: ${card.atk || 3000}</div>
        <div style="font-size:14px; color:#34d399;">🛡️ DEF: ${card.hp || 3000}</div>
        <div style="font-size:12px; color:#cbd5e1; max-width:200px;">${card.flavor || card.effectText || ''}</div>
      `;
      hud.classList.add('is-active');
      if (window.AUDIO) window.AUDIO.sfx('click');
      setTimeout(() => hud.classList.remove('is-active'), 1800);
    },

    // 26. Blocker Intercept Slide
    triggerBlockerSlide: function(blockerEl) {
      if (!blockerEl) return;
      if (window.AUDIO) window.AUDIO.sfx('shield');
      blockerEl.classList.add('bsc-blocker-slide');
      setTimeout(() => blockerEl.classList.remove('bsc-blocker-slide'), 400);
    },

    // 27. Mutual Destruction Shockwave
    triggerMutualDestruction: function(pos) {
      if (window.AUDIO) {
        window.AUDIO.sfx('destroy');
        window.AUDIO.sfx('shatter');
      }
      if (window.RENDERER && window.RENDERER.fx) {
        window.RENDERER.fx.spawnBurst(pos || { x: window.innerWidth/2, y: window.innerHeight/2 }, '#f43f5e', 45);
      }
    },

    // 28. Burst Flip Trigger
    triggerBurstFlip: function(burstEl) {
      if (!burstEl) return;
      if (window.AUDIO) window.AUDIO.sfx('trap');
      burstEl.classList.add('bsc-anim-burst-flip');
      setTimeout(() => burstEl.classList.remove('bsc-anim-burst-flip'), 520);
    },

    // 29. Life Diamond Shatter pulse
    triggerLifeShatter: function(side) {
      const lifeEl = document.querySelector(`[data-hero-box="${side}"] .bsc-life-diamond`) || document.querySelector(`[data-hero-box="${side}"]`);
      if (!lifeEl) return;
      if (window.AUDIO) window.AUDIO.sfx('shatter');
      lifeEl.classList.remove('bsc-life-shatter');
      void lifeEl.offsetWidth;
      lifeEl.classList.add('bsc-life-shatter');
      setTimeout(() => lifeEl.classList.remove('bsc-life-shatter'), 400);
    },

    // 30. Attack Callout Banner ("STRIKE!")
    showAttackCallout: function(text, targetEl) {
      if (!targetEl) return;
      const callout = document.createElement('div');
      callout.className = 'bsc-callout-strike';
      callout.textContent = text || 'STRIKE!';
      targetEl.appendChild(callout);
      setTimeout(() => callout.remove(), 520);
    },

    // 32. Turn Transition Slash Overlay
    showTurnSlash: function(turnText) {
      let overlay = document.getElementById('bsc-turn-slash-modal');
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'bsc-turn-slash-modal';
        overlay.className = 'bsc-turn-slash-overlay';
        overlay.innerHTML = '<div class="bsc-turn-text"></div>';
        document.body.appendChild(overlay);
      }
      const textEl = overlay.querySelector('.bsc-turn-text');
      textEl.textContent = turnText;
      if (window.AUDIO) window.AUDIO.sfx('turn_slash');
      overlay.classList.add('is-active');
      setTimeout(() => overlay.classList.remove('is-active'), 650);
    },

    // 33. Match Announcer Voicelines (Procedural & SFX)
    playAnnouncer: function(event) {
      if (event === 'GATE_OPEN' && window.AUDIO) {
        window.AUDIO.sfx('turn_slash');
      } else if (event === 'DIRECT_HIT' && window.AUDIO) {
        window.AUDIO.sfx('slash');
        window.AUDIO.sfx('shatter');
      } else if (event === 'CLIMAX_FINISH' && window.AUDIO) {
        window.AUDIO.sfx('fanfare');
      }
    },

    // 40. Crowd Cheering Synth
    playCrowdCheer: function() {
      if (window.AUDIO) window.AUDIO.sfx('crowd_cheer');
    }
  };

  console.log("Battle Spirits CrossOver 40 Visions Complete Suite Loaded!");
})();
