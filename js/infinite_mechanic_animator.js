/**
 * INFINITE 130,000+ DYNAMIC SEMANTIC MECHANIC & ANIMATION RESOLVER
 * Parses the raw unique rule text, name, code, power, and universe of EVERY card
 * to construct a 100% unique attack animation, holo banner title, and synthesized SFX.
 */
(function () {
  window.INFINITE_MECHANIC_RESOLVER = {
    version: "130K.1.0-DYNAMIC",

    // Hash function to guarantee deterministic unique seed per card UID/ID
    hashCard(card) {
      const str = (card.id || "") + "_" + (card.code || "") + "_" + (card.name || "") + "_" + (card.effect_en || "");
      let hash = 0;
      for (let i = 0; i < str.length; i++) {
        hash = (hash << 5) - hash + str.charCodeAt(i);
        hash |= 0;
      }
      return Math.abs(hash);
    },

    // 1. Semantic Analyzer: Extract or Generate Unique Mechanic Tag
    resolveMechanic(card) {
      if (!card) return { tag: "STRIKE", color: "#00e5a8", archetype: "PHYSICAL", name: "Standart Vuruş" };

      const raw = ((card.effect_en || "") + " " + (card.effect_tr || "") + " " + (card.name || "")).toUpperCase();
      const seed = this.hashCard(card);

      // Archetype Detection
      let archetype = "PHYSICAL";
      let baseColor = "#38bdf8";

      if (raw.includes("DRAGON") || raw.includes("FIRE") || raw.includes("FLAME") || raw.includes("ALEV")) {
        archetype = "FIRE_DRAGON";
        baseColor = "#ef4444";
      } else if (raw.includes("LIGHTNING") || raw.includes("THUNDER") || raw.includes("YILDIRIM") || raw.includes("ELEC")) {
        archetype = "THUNDER";
        baseColor = "#facc15";
      } else if (raw.includes("ICE") || raw.includes("FREEZE") || raw.includes("BUZ") || raw.includes("COLD")) {
        archetype = "ICE";
        baseColor = "#67e8f9";
      } else if (raw.includes("DARK") || raw.includes("CURSE") || raw.includes("LANET") || raw.includes("SHADOW") || raw.includes("BLACK")) {
        archetype = "DARK_VOID";
        baseColor = "#a855f7";
      } else if (raw.includes("SOLOMON") || raw.includes("RUHK") || raw.includes("HOLY") || raw.includes("LIGHT") || raw.includes("HİKMET")) {
        archetype = "HOLY_RUHK";
        baseColor = "#fef08a";
      } else if (raw.includes("SWORD") || raw.includes("BLADE") || raw.includes("SLASH") || raw.includes("KILIÇ")) {
        archetype = "SWORD_SLASH";
        baseColor = "#f43f5e";
      } else if (raw.includes("UNBLOCKABLE") || raw.includes("ENGELLENEMEZ") || raw.includes("GHOST")) {
        archetype = "GHOST_PHANTOM";
        baseColor = "#c084fc";
      } else if (raw.includes("PIERCE") || raw.includes("BREAKER") || raw.includes("DELİCİ") || raw.includes("SMASH")) {
        archetype = "HEAVY_PIERCE";
        baseColor = "#fb923c";
      } else if (raw.includes("FOOD") || raw.includes("CULINARY") || raw.includes("LEZZET")) {
        archetype = "FOOD_WARS_SAR";
        baseColor = "#f472b6";
      }

      // Extract bracketed or keyword title if present
      const match = raw.match(/\[([A-Z0-9\s\:'\-\_]{3,35})\]/);
      let title = match ? match[1].trim() : "";

      if (!title) {
        // Synthesize dynamic title from card name + archetype
        const prefixes = ["ANİ", "KUTSAL", "KADİM", "YIKICI", "BOYUTSAL", "KRALİYET", "GÖLGE", "ALEV", "ŞİMŞEK", "MUTLAK"];
        const suffixes = ["DARBESİ", "KÜKREMESİ", "KILICI", "PATLAMASI", "LANETİ", "SALDIRISI", "HÜKÜMRANLIĞI", "ŞOKU"];
        const pIdx = seed % prefixes.length;
        const sIdx = (seed >> 3) % suffixes.length;
        title = `${prefixes[pIdx]} ${suffixes[sIdx]} (${card.name.slice(0, 18)})`;
      }

      return {
        tag: title,
        archetype: archetype,
        color: baseColor,
        seed: seed
      };
    },

    // 2. Dynamic Kinetic Motion Profile
    getKineticProfile(card) {
      const mech = this.resolveMechanic(card);
      const s = mech.seed;

      return {
        tag: mech.tag,
        archetype: mech.archetype,
        color: mech.color,
        // Procedural attack parameters based on seed
        arcHeight: (s % 40) - 20,              // Curve trajectory (-20px to +20px)
        hitstopMs: 80 + (s % 120),             // 80ms to 200ms screen freeze
        shakeIntensity: 4 + (s % 12),          // Screen shake amplitude
        afterimageCount: 2 + (s % 4),          // Number of motion trail clones
        trailOpacity: 0.4 + ((s % 5) * 0.1),
        speedMs: 220 + (s % 140)               // Lunge velocity duration
      };
    },

    // 3. Dynamic Procedural Audio Synthesis
    playDynamicAudio(card) {
      try {
        const audioCtx = window._audioCtx || (window.AudioContext ? new AudioContext() : null);
        if (!audioCtx) return;

        const mech = this.resolveMechanic(card);
        const s = mech.seed;
        const now = audioCtx.currentTime;

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        // Unique fundamental pitch per card (80Hz to 880Hz)
        const baseFreq = 110 + (s % 660);
        osc.type = (s % 2 === 0) ? "sawtooth" : "triangle";
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, baseFreq * 0.25), now + 0.35);

        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        osc.connect(gain);
        if (window._audioCompressor) gain.connect(window._audioCompressor);
        else gain.connect(audioCtx.destination);

        osc.start(now);
        osc.stop(now + 0.36);
      } catch (e) {}
    },

    // 4. Master Execute: Trigger Full Attack Sequence on Any Card
    
    ensureHoloBannerDOM() {
      let b = document.getElementById("bsc-holo-overlay");
      if (!b) {
        b = document.createElement("div");
        b.id = "bsc-holo-overlay";
        b.style.cssText = "position:fixed;top:20%;left:50%;transform:translate(-50%,-50%) scale(0.8);background:rgba(15,23,42,0.95);border:3px solid #38bdf8;border-radius:18px;padding:14px 24px;z-index:999999;pointer-events:none;box-shadow:0 0 45px rgba(56,189,248,0.7);text-align:center;opacity:0;transition:all 0.25s cubic-bezier(0.175,0.885,0.32,1.275);min-width:320px;max-width:85vw;";
        b.innerHTML = '<div id="bsc-holo-title" style="font-size:18px;font-weight:900;text-transform:uppercase;letter-spacing:1px;margin-bottom:6px;"></div><div id="bsc-holo-body-text" style="font-size:13px;color:#f8fafc;font-weight:600;line-height:1.4;"></div>';
        document.body.appendChild(b);
      }
      return b;
    },

    executeAttack(card, attackerEl, targetEl, onComplete) {
      if (!card || !attackerEl || !targetEl) {
        if (onComplete) onComplete();
        return;
      }

      const p = this.getKineticProfile(card);
      // EXECUTE 60K SEMANTIC GAMEPLAY RESOLVER (Haki, Gourmet, LimitBreak, Beyblade, Poison)
      if (window.KINETIC_RESOLVER && window.KINETIC_RESOLVER.resolveCardCombat) {
        window.KINETIC_RESOLVER.resolveCardCombat(card, null, window.UI_DUEL ? window.UI_DUEL.duel : null);
      }


      // A. Display Holographic Banner
      const holoBanner = this.ensureHoloBannerDOM();
      const holoText = document.getElementById("bsc-holo-body-text");
      const holoTitle = document.getElementById("bsc-holo-title");

      if (holoBanner && holoText && holoTitle) {
        const effTxt = card.effect_tr || card.effect_en || card.effect_raw || "Doğrudan Yıkıcı Taarruz!";
        holoTitle.innerHTML = `<span style="color:${p.color}">⚡ ${p.tag}</span>`;
        holoText.textContent = effTxt.length > 120 ? effTxt.slice(0, 117) + "..." : effTxt;
        holoBanner.style.borderColor = p.color;
        holoBanner.style.boxShadow = `0 0 50px ${p.color}`;
        holoBanner.style.opacity = "1";
        holoBanner.style.transform = "translate(-50%, -50%) scale(1.05)";
        setTimeout(() => {
          holoBanner.style.opacity = "0";
          holoBanner.style.transform = "translate(-50%, -50%) scale(0.8)";
        }, 1800);
      }

      // B. Play Dynamic Sound
      this.playDynamicAudio(card);

      // C. Run Kinetic Canvas & DOM Motion
      attackerEl.style.transition = `transform ${p.speedMs}ms cubic-bezier(0.18, 0.89, 0.32, 1.28)`;
      attackerEl.style.zIndex = "999";
      attackerEl.style.boxShadow = `0 0 25px ${p.color}, 0 0 50px ${p.color}`;

      // Calculate relative delta to target
      const aRect = attackerEl.getBoundingClientRect();
      const tRect = targetEl.getBoundingClientRect();
      const dx = tRect.left - aRect.left;
      const dy = tRect.top - aRect.top;

      attackerEl.style.transform = `translate3d(${dx}px, ${dy + p.arcHeight}px, 0) scale(1.15)`;

      // D. Hit Impact & Procedural Canvas VFX
      if (window.INFINITE_CANVAS_VFX) {
        window.INFINITE_CANVAS_VFX.playUniqueCardVFX(card, targetEl);
      }
      // D. Hit Impact & Shake
      setTimeout(() => {
        // Screen shake
        const board = document.querySelector(".bsc-playmat-board") || document.body;
        // board shake disabled
        

        // Target flinch & flash
        targetEl.style.filter = `brightness(2.2) drop-shadow(0 0 20px ${p.color})`;
        setTimeout(() => { targetEl.style.filter = "none"; }, 250);

        // Return attacker to origin
        attackerEl.style.transform = "none";
        attackerEl.style.boxShadow = "none";
        setTimeout(() => {
          attackerEl.style.zIndex = "";
          if (onComplete) onComplete();
        }, p.speedMs);
      }, p.speedMs);
    }
  };
})();
