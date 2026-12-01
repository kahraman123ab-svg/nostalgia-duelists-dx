/**
 * DARK PENTAGRAM ANKHSERAM AWAKENING ENGINE
 * - Detects 5 Dark Pillars (Duel Masters Dark Dragon, One Piece Teach/Blackbeard,
 *   MHA Tokoyami, Kuroko Aomine, Inazuma Tsurugi, Toriko Midora)
 * - Renders CINEMATIC 3D BLACK FLAME PENTAGRAM ANIMATION on screen (Player OR Opponent/AI)
 * - Spawns Zeref Dragneel (150,000 ATK/DEF) directly on the awakening side's board
 * - Total field wipe of the opposing side
 */
(function() {
  window.DARK_PENTAGRAM_ENGINE = {
    isTriggering: false,

    checkPentagramTrigger(duel, side) {
      if (this.isTriggering || !duel) return { ready: false, count: 0 };
      const s = duel.sides[side];
      if (!s) return { ready: false, count: 0 };

      // Gather cards across Board, Hand and Graveyard
      const boardCards = (s.board || []).filter(c => c && c.card).map(c => c.card);
      const handCards = (s.hand || []).map(h => h && h.card).filter(Boolean);
      const gyCards = (s.graveyard || []).map(g => g && (g.card || g)).filter(Boolean);

      const allCardPool = [...boardCards, ...handCards, ...gyCards];

      let hasDragon = false;
      let hasTeach = false;
      let hasTokoyami = false;
      let hasAomine = false;
      let hasTsurugi = false;
      let hasMidora = false;

      const collectedPieces = [];

      allCardPool.forEach(c => {
        const name = (c.name || c.name_en || "").toLowerCase();
        const kw = c.keywords || [];
        const isPiece = kw.includes("DARK_PENTAGRAM");

        if (!hasDragon && (isPiece && (name.includes("dragon") || name.includes("phoenix") || name.includes("siegfried")))) {
          hasDragon = true;
          collectedPieces.push(c);
        } else if (!hasTeach && (name.includes("teach") || name.includes("blackbeard") || name.includes("karasakal"))) {
          hasTeach = true;
          collectedPieces.push(c);
        } else if (!hasTokoyami && (name.includes("tokoyami") || name.includes("dark shadow"))) {
          hasTokoyami = true;
          collectedPieces.push(c);
        } else if (!hasAomine && name.includes("aomine")) {
          hasAomine = true;
          collectedPieces.push(c);
        } else if (!hasTsurugi && (name.includes("tsurugi") || name.includes("death sword") || name.includes("dark knight"))) {
          hasTsurugi = true;
          collectedPieces.push(c);
        } else if (!hasMidora && name.includes("midora")) {
          hasMidora = true;
          collectedPieces.push(c);
        }
      });

      const distinctCount = [hasDragon, hasTeach, hasTokoyami, hasAomine, hasTsurugi, hasMidora].filter(Boolean).length;
      return {
        ready: distinctCount >= 5,
        count: distinctCount,
        pieces: collectedPieces,
        hasDragon, hasTeach, hasTokoyami, hasAomine, hasTsurugi, hasMidora
      };
    },

    triggerAnkhseramAwakening(duel, side, pieces) {
      if (this.isTriggering) return;
      this.isTriggering = true;
      const oppSide = side === "player" ? "ai" : "player";
      const isPlayer = side === "player";

      if (duel.addLog) {
        duel.addLog(`🌌 [KARA BEŞGEN MÜHRÜ ÇÖZÜLDÜ]: ${isPlayer ? 'Senin' : 'Rakibin'} 5 Karanlık Ruhu birleşti! Kara Alev Pentagramı açılıyor...`);
      }

      // Play Sound
      try {
        if (window.AUDIO && window.AUDIO.play) {
          window.AUDIO.play("ultimate_burst");
        }
      } catch(e) {}

      // Render FULLSCREEN 3D BLACK FLAME ANIMATION
      this.renderBlackFlamePentagramFX(pieces, isPlayer, () => {
        const s = duel.sides[side];
        const opp = duel.sides[oppSide];

        // 1. Wipe opponent's entire board
        if (opp && opp.board) {
          for (let i = 0; i < opp.board.length; i++) {
            opp.board[i] = null;
          }
        }
        if (opp && opp.backrow) {
          for (let i = 0; i < opp.backrow.length; i++) {
            opp.backrow[i] = null;
          }
        }

        // 2. Spawn ZEROF DRAGNEEL on the awakening side's board
        const zerefCard = (window.CARDS_BY_ID && (window.CARDS_BY_ID["950045"] || window.CARDS_BY_ID[950045])) || {
          id: 950045,
          name: "Zeref Dragneel (Ankhseram Black Arts Awakening)",
          name_tr: "Zeref Dragneel (Karanlık Büyücü • Ankhseram Uyanışı)",
          cost: 10,
          atk: 150000,
          hp: 150000,
          def: 150000,
          crit: 5,
          type: "CREATURE",
          universe: "FAIRY_TAIL",
          faction: "DARK",
          art: "assets/cards_art/fairy_tail_zeref_dragneel.webp",
          fullArt: "assets/cards_art/fairy_tail_zeref_dragneel.webp"
        };

        // Place Zeref in Center Lane (lane 1 or 2)
        const targetLane = 1;
        s.board[targetLane] = {
          card: zerefCard,
          atk: 150000,
          hp: 150000,
          def: 150000,
          crit: 5,
          level: 3,
          cores: 5,
          hasSoulCore: true,
          canAttack: true
        };

        if (duel.addLog) {
          duel.addLog("⚡ [ZEREF GÜÇ PATLAMASI +50,000]: Ankhseram Kara Büyüsü 1. Aşama!");
          duel.addLog("⚡ [ZEREF GÜÇ PATLAMASI +50,000]: Kara Yırtıcı Dalgası 2. Aşama!");
          duel.addLog("⚡ [ZEREF GÜÇ PATLAMASI +50,000]: Mutlak Ölüm Hükmü 3. Aşama! Zeref Dragneel 150,000 Güçle Sahada!");
          duel.addLog("💀 [KARA ALEV SÜPÜRMESİ]: Karşı sahadaki TÜM kartlar yok edildi!");
        }

        if (window.UI_DUEL && window.UI_DUEL.render) {
          window.UI_DUEL.render();
        }

        setTimeout(() => {
          this.isTriggering = false;
        }, 1500);
      });
    },

    renderBlackFlamePentagramFX(pieces, isPlayer, onComplete) {
      const prev = document.getElementById("dark-pentagram-overlay");
      if (prev) prev.remove();

      const overlay = document.createElement("div");
      overlay.id = "dark-pentagram-overlay";
      overlay.style = `
        position: fixed; inset: 0; z-index: 99999999;
        background: radial-gradient(circle at center, rgba(10,2,18,0.96) 0%, rgba(0,0,0,0.99) 100%);
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        overflow: hidden; pointer-events: none;
      `;

      overlay.innerHTML = `
        <div style="position:relative; width: 660px; height: 660px; display:flex; align-items:center; justify-content:center;">
          <!-- Spinning Black & Purple Hellfire Vortex -->
          <div class="pent-blackflame" style="
            position: absolute; inset: -60px; border-radius: 50%;
            border: 8px dashed #c084fc;
            box-shadow: 0 0 100px #7e22ce, inset 0 0 80px #4c1d95;
            animation: spinPentagram 6s linear infinite;
          "></div>

          <!-- 5-Point Cosmic Star SVG with Black Flame glow -->
          <svg viewBox="0 0 500 500" style="position: absolute; width: 540px; height: 540px; filter: drop-shadow(0 0 35px #e11d48);">
            <polygon points="250,20 315,180 490,180 348,285 402,450 250,350 98,450 152,285 10,180 185,180"
                     fill="none" stroke="#f43f5e" stroke-width="10" stroke-linejoin="round" />
            <polygon points="250,120 330,370 120,220 380,220 170,370"
                     fill="rgba(88,28,135,0.6)" stroke="#a855f7" stroke-width="6" />
          </svg>

          <!-- 5 Orbiting Dark Pillars -->
          <div style="position:absolute; top: 15px; left: 240px; width: 75px; height: 75px; border-radius: 50%; border: 4px solid #facc15; box-shadow: 0 0 30px #eab308; background:#000; display:flex; align-items:center; justify-content:center; font-size:32px;">🐉</div>
          <div style="position:absolute; top: 170px; right: 10px; width: 75px; height: 75px; border-radius: 50%; border: 4px solid #a855f7; box-shadow: 0 0 30px #9333ea; background:#000; display:flex; align-items:center; justify-content:center; font-size:32px;">🏴‍☠️</div>
          <div style="position:absolute; bottom: 50px; right: 90px; width: 75px; height: 75px; border-radius: 50%; border: 4px solid #38bdf8; box-shadow: 0 0 30px #0284c7; background:#000; display:flex; align-items:center; justify-content:center; font-size:32px;">🦅</div>
          <div style="position:absolute; bottom: 50px; left: 90px; width: 75px; height: 75px; border-radius: 50%; border: 4px solid #ec4899; box-shadow: 0 0 30px #db2777; background:#000; display:flex; align-items:center; justify-content:center; font-size:32px;">🏀</div>
          <div style="position:absolute; top: 170px; left: 10px; width: 75px; height: 75px; border-radius: 50%; border: 4px solid #22c55e; box-shadow: 0 0 30px #16a34a; background:#000; display:flex; align-items:center; justify-content:center; font-size:32px;">⚡</div>

          <!-- Center: Zeref Avatar Rising from Black Flames -->
          <div style="position:absolute; width: 170px; height: 170px; border-radius: 50%; border: 4px solid #ef4444; box-shadow: 0 0 60px #dc2626; overflow:hidden; background:#000; display:flex; align-items:center; justify-content:center;">
            <img src="assets/cards_art/fairy_tail_zeref_dragneel.webp" style="width:100%; height:100%; object-fit:cover;" alt="Zeref">
          </div>
        </div>

        <div style="margin-top: 35px; text-align: center;">
          <h1 style="font-family:'Impact', sans-serif; font-size: 44px; color: #f43f5e; letter-spacing: 5px; text-shadow: 0 0 35px #e11d48; margin: 0;">
            🔥 KARA ALEV BEŞGENİ UYANIŞI 🔥
          </h1>
          <p style="font-family:sans-serif; font-size: 22px; color: #f8fafc; font-weight:bold; text-shadow: 0 0 15px #000; margin-top: 10px;">
            ${isPlayer ? 'Karanlık Büyücü' : 'Rakip Büyücü'} ZEREF DRAGNEEL Sahada! (150,000 GÜÇ)
          </p>
        </div>

        <style>
          @keyframes spinPentagram {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        </style>
      `;

      document.body.appendChild(overlay);

      setTimeout(() => {
        overlay.style.transition = "opacity 0.6s ease";
        overlay.style.opacity = "0";
        setTimeout(() => {
          overlay.remove();
          if (onComplete) onComplete();
        }, 600);
      }, 3400);
    }
  };
})();
