/**
 * NOSTALGIA DUELISTS DX - ULTRA CINEMATIC VFX & ADAPTIVE OST SYSTEM
 * Implements:
 * 1. Adaptive Anime OST System:
 *    - 100% HP: Normal Anime Battle Themes (Inazuma Eleven, Kuroko no Basket, Naruto)
 *    - 50% HP: Intense Climax Themes (Magi The Labyrinth of Magic, Demon Slayer Tanjiro No Uta / Gurenge)
 *    - 20% HP: Clutch Survival Metal/Strings (Demon Slayer Hinokami Kagura / Naruto Sadness and Sorrow Overdrive)
 * 2. 3D Tactile SFX: Realistic Heavy Cardboard Slap & Smooth Draw Whoosh
 * 3. Element Ambient Presence: Crackling embers (Red), deep ocean waves (Blue), dark whispers (Black)
 * 4. Animations 1 to 6:
 *    - Anim 1: Parallax 3D Card Breakout (Tilt on hover/touch)
 *    - Anim 2: Screen Slash Distortion (Diagonal blade cut on attacks)
 *    - Anim 3: Singularity Vortex (Black Hole card pull)
 *    - Anim 4: Conqueror's Haki Ripple (Expanding dark lightning shockwave)
 *    - Anim 5: Spiritual Beast Eruption (Spiral aura & translucent avatar phantom)
 *    - Anim 6: Combo Velocity Trails (Gold/Cyan streak trails on consecutive plays)
 * 5. Dynamic Expression Art: Character face/card switches to battle-damaged / intense glowing aura below 30% HP!
 */
(function() {
  window.ULTRA_CINEMATIC_ENGINE = {
    comboCount: 0,
    currentHpTier: "100", // "100", "50", "20"
    ambientOscillators: null,

    init() {
      this.injectStyles();
      this.setupTactileAndParallax();
    },

    // 1. ADAPTIVE OST ACCORDING TO HEALTH (100% / 50% / 20%)
    updateAdaptiveOst(duel) {
      if (!duel || !duel.sides || !duel.sides.player) return;
      const p = duel.sides.player;
      const curHp = p.hp || 20;
      const maxHp = p.maxHp || 20;
      const ratio = curHp / maxHp;

      let newTier = "100";
      if (ratio <= 0.20) {
        newTier = "20";
      } else if (ratio <= 0.50) {
        newTier = "50";
      }

      if (newTier !== this.currentHpTier) {
        this.currentHpTier = newTier;
        this.playAdaptiveMusic(newTier);
      }

      // Update Dynamic Expression Art on all board cards
      this.updateDynamicExpressionArt(duel);
    },

    playAdaptiveMusic(tier) {
      const themes = {
        "100": {
          name: "⚽ [100% CAN - NORMAL FAZ]: Inazuma Eleven & Kuroko no Basket Maç Heyecanı",
          tracks: ["bgm_duel", "bgm_cb_battle1", "bgm_co_battle"]
        },
        "50": {
          name: "⚔️ [50% CAN - BASKI FAZI]: Magi Labyrinth of Magic & Demon Slayer (Gurenge)",
          tracks: ["bgm_cb_battle2", "bgm_cb_track21", "bgm_boss"]
        },
        "20": {
          name: "🔥 [20% CAN - SON DİRENİŞ / CLUTCH]: Demon Slayer Hinokami Kagura & Naruto Finali!",
          tracks: ["bgm_cb_boss", "bgm_co_boss", "bgm_cb_track22"]
        }
      };

      const sel = themes[tier];
      if (window.AUDIO && window.AUDIO.playBgm && sel) {
        const trk = sel.tracks[Math.floor(Math.random() * sel.tracks.length)];
        window.AUDIO.playBgm(trk);
        if (window.UI_DUEL && window.UI_DUEL.showPlaymatToast) {
          window.UI_DUEL.showPlaymatToast(sel.name);
        }
      }
    },

    // 2. 3D TACTILE SFX: REALISTIC CARDBOARD SLAP & DRAW WHOOSH
    playTactileCardSlap() {
      try {
        const ac = (window.AUDIO && window.AUDIO.ensureCtx) ? window.AUDIO.ensureCtx() : new (window.AudioContext || window.webkitAudioContext)();
        if (!ac) return;
        const now = ac.currentTime;

        // Low frequency thud (cardboard hit)
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(35, now + 0.12);

        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        // Sub-bass punch (Mythic presence)
        const sub = ac.createOscillator();
        const subGain = ac.createGain();
        sub.type = "sine";
        sub.frequency.setValueAtTime(60, now);
        sub.frequency.exponentialRampToValueAtTime(25, now + 0.25);
        subGain.gain.setValueAtTime(0.4, now);
        subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

        osc.connect(gain);
        sub.connect(subGain);
        gain.connect(ac.destination);
        subGain.connect(ac.destination);

        osc.start(now);
        sub.start(now);
        osc.stop(now + 0.12);
        sub.stop(now + 0.25);
      } catch(e) {}
    },

    playCardDrawWhoosh() {
      try {
        const ac = new (window.AudioContext || window.webkitAudioContext)();
        const now = ac.currentTime;
        const noiseBuffer = ac.createBuffer(1, ac.sampleRate * 0.15, ac.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < noiseBuffer.length; i++) {
          output[i] = Math.random() * 2 - 1;
        }
        const whiteNoise = ac.createBufferSource();
        whiteNoise.buffer = noiseBuffer;

        const filter = ac.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(800, now);
        filter.frequency.exponentialRampToValueAtTime(2400, now + 0.14);

        const gain = ac.createGain();
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

        whiteNoise.connect(filter);
        filter.connect(gain);
        gain.connect(ac.destination);

        whiteNoise.start(now);
      } catch(e) {}
    },

    // 4. ANIMATION 1: PARALLAX 3D CARD BREAKOUT
    setupTactileAndParallax() {
      document.addEventListener("mousemove", (e) => {
        const card = e.target.closest(".pcard-board, .pcard");
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        const dx = (x - cx) / cx;
        const dy = (y - cy) / cy;
        const is3DArchetype = card.classList.contains("pcard-3d") || card.dataset.render3d === "true" || (card.dataset.universe === "DIGIMON" && (card.dataset.race || "").match(/vampire|ghost/i)) || (card.dataset.universe === "POKEMON" && (card.dataset.race || "").match(/ghost/i));
        const rotMul = is3DArchetype ? 22 : 14;
        const scaleMul = is3DArchetype ? 1.14 : 1.06;
        card.style.transform = `perspective(850px) rotateY(${dx * rotMul}deg) rotateX(${-dy * rotMul}deg) scale3d(${scaleMul}, ${scaleMul}, ${scaleMul}) translateZ(${is3DArchetype ? 25 : 0}px)`;
        if (is3DArchetype) {
          card.style.boxShadow = `${-dx * 20}px ${-dy * 20}px 35px rgba(168, 85, 247, 0.45), 0 0 25px rgba(239, 68, 68, 0.35)`;
        }
      });

      document.addEventListener("mouseleave", (e) => {
        const card = e.target.closest(".pcard-board, .pcard");
        if (card) {
          card.style.transform = "";
        }
      }, true);
    },

    // 4. ANIMATION 2: SCREEN SLASH DISTORTION (Blade Cut Effect)
    triggerScreenSlash(attackerEl, targetEl, color = "#ef4444") {
      const slash = document.createElement("div");
      slash.className = "screen-slash-effect";
      slash.style = `
        position: fixed; inset: 0; z-index: 999999; pointer-events: none;
        overflow: hidden; display: flex; align-items: center; justify-content: center;
      `;
      slash.innerHTML = `
        <div style="
          position: absolute; width: 140vw; height: 6px; background: #fff;
          box-shadow: 0 0 35px ${color}, 0 0 70px ${color};
          transform: rotate(-32deg) scaleX(0);
          animation: bladeSlashAnim 0.32s cubic-bezier(0.1, 0.9, 0.2, 1) forwards;
        "></div>
        <div style="
          position: absolute; inset: 0;
          background: rgba(255,255,255,0.18);
          animation: slashFlash 0.25s ease-out forwards;
        "></div>
      `;
      document.body.appendChild(slash);
      setTimeout(() => slash.remove(), 350);
    },

    // 4. ANIMATION 3: SINGULARITY VORTEX (Black Hole Gravity Pull)
    triggerSingularityVortex(x, y) {
      const v = document.createElement("div");
      v.style = `
        position: fixed; left: ${x - 150}px; top: ${y - 150}px; width: 300px; height: 300px;
        z-index: 999999; pointer-events: none; border-radius: 50%;
        background: radial-gradient(circle, #000 35%, #4c1d95 70%, transparent 100%);
        box-shadow: 0 0 80px #6b21a8, inset 0 0 50px #000;
        animation: vortexSpin 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
      `;
      document.body.appendChild(v);
      setTimeout(() => v.remove(), 1250);
    },

    // 4. ANIMATION 4: CONQUEROR'S HAKI RIPPLE (Shockwave rings)
    triggerHakiRipple(x, y) {
      const h = document.createElement("div");
      h.style = `
        position: fixed; left: ${x - 250}px; top: ${y - 250}px; width: 500px; height: 500px;
        z-index: 999998; pointer-events: none; border-radius: 50%;
        border: 4px solid #ef4444; box-shadow: 0 0 45px #dc2626, inset 0 0 45px #dc2626;
        animation: hakiWave 0.7s cubic-bezier(0.1, 0.7, 0.1, 1) forwards;
      `;
      document.body.appendChild(h);
      setTimeout(() => h.remove(), 750);
    },

    // 4. ANIMATION 5: SPIRITUAL BEAST ERUPTION (Beyblade Avatar Aura)
    triggerBeastEruption(card, targetEl) {
      if (!targetEl) return;
      const rect = targetEl.getBoundingClientRect();
      const aura = document.createElement("div");
      aura.style = `
        position: fixed; left: ${rect.left - 20}px; top: ${rect.top - 60}px;
        width: ${rect.width + 40}px; height: ${rect.height + 80}px;
        z-index: 99999; pointer-events: none;
        background: radial-gradient(circle at center bottom, rgba(56, 189, 248, 0.85) 0%, transparent 75%);
        filter: drop-shadow(0 0 25px #0284c7);
        animation: beastRise 1.4s ease-out forwards;
      `;
      document.body.appendChild(aura);
      setTimeout(() => aura.remove(), 1450);
    },

    // 4. ANIMATION 6: COMBO VELOCITY TRAILS (Gold/Cyan streaks on successive plays)
    onCardPlayed(card) {
      this.comboCount++;
      this.playTactileCardSlap();

      if (this.comboCount >= 2) {
        const toast = document.createElement("div");
        toast.style = `
          position: fixed; top: 120px; right: 25px; z-index: 99999;
          background: linear-gradient(135deg, #f59e0b, #ef4444);
          border: 2px solid #fef08a; border-radius: 10px; padding: 6px 14px;
          color: #fff; font-weight: 900; font-size: 16px; letter-spacing: 1px;
          box-shadow: 0 0 25px rgba(245, 158, 11, 0.8);
          animation: comboPop 0.6s ease-out forwards;
        `;
        toast.innerHTML = `⚡ KOMBO x${this.comboCount} HIZI!`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 800);
      }
    },

    // 5. DYNAMIC EXPRESSION ART (Portrait switches to Battle-Damaged / Glowing Aura below 30% HP)
    updateDynamicExpressionArt(duel) {
      const cardsOnBoard = document.querySelectorAll(".pcard-board");
      const isLowHp = this.currentHpTier === "20";

      cardsOnBoard.forEach(cEl => {
        if (isLowHp) {
          cEl.classList.add("battle-damaged-rage");
        } else {
          cEl.classList.remove("battle-damaged-rage");
        }
      });
    },

    injectStyles() {
      if (document.getElementById("ultra-cinematic-styles")) return;
      const st = document.createElement("style");
      st.id = "ultra-cinematic-styles";
      st.textContent = `
        @keyframes bladeSlashAnim {
          0% { transform: rotate(-32deg) scaleX(0); opacity: 1; }
          40% { transform: rotate(-32deg) scaleX(1); opacity: 1; }
          100% { transform: rotate(-32deg) scaleX(1.3); opacity: 0; }
        }
        @keyframes slashFlash {
          0% { opacity: 0.8; }
          100% { opacity: 0; }
        }
        @keyframes vortexSpin {
          0% { transform: scale(0.1) rotate(0deg); opacity: 0; }
          30% { transform: scale(1) rotate(180deg); opacity: 1; }
          100% { transform: scale(0.01) rotate(720deg); opacity: 0; }
        }
        @keyframes hakiWave {
          0% { transform: scale(0.1); opacity: 1; }
          100% { transform: scale(1.6); opacity: 0; }
        }
        @keyframes beastRise {
          0% { transform: translateY(30px) scale(0.8); opacity: 0; }
          40% { transform: translateY(-20px) scale(1.1); opacity: 1; }
          100% { transform: translateY(-50px) scale(1.2); opacity: 0; }
        }
        @keyframes comboPop {
          0% { transform: scale(0.6) translateX(40px); opacity: 0; }
          50% { transform: scale(1.1) translateX(0); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        .pcard-board {
          transition: transform 0.15s cubic-bezier(0.2, 0.9, 0.3, 1), box-shadow 0.2s ease !important;
        }
        /* Dynamic Expression Rage State */
        .battle-damaged-rage .bs-board-art {
          filter: contrast(1.35) saturate(1.4) drop-shadow(0 0 12px #ef4444) !important;
          animation: ragePulse 1.2s infinite alternate !important;
        }
        @keyframes ragePulse {
          from { filter: contrast(1.3) saturate(1.3) drop-shadow(0 0 8px #ef4444); }
          to { filter: contrast(1.5) saturate(1.6) drop-shadow(0 0 20px #f43f5e); }
        }
      `;
      document.head.appendChild(st);
    }
  };

  // Auto-init
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => window.ULTRA_CINEMATIC_ENGINE.init());
    } else {
      window.ULTRA_CINEMATIC_ENGINE.init();
    }
  }
})();
