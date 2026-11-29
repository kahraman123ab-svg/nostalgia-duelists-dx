// Dynamic Field Climate & Transparent Nexus/Spell Field Overlay Engine
(function () {
  const ELEMENT_STYLES = {
    FIRE: {
      tint: "rgba(239, 68, 68, 0.42)",
      glow: "#ef4444",
      particleColor: "#f97316",
      ambientFilter: "sepia(0.6) saturate(2.4) hue-rotate(-20deg) brightness(1.1)",
      vignette: "radial-gradient(circle at center, rgba(239, 68, 68, 0.15) 0%, rgba(127, 29, 29, 0.75) 100%)",
      rumbleFreq: 65,
    },
    WATER: {
      tint: "rgba(14, 165, 233, 0.38)",
      glow: "#0284c7",
      particleColor: "#38bdf8",
      ambientFilter: "saturate(1.8) hue-rotate(170deg) brightness(0.95)",
      vignette: "radial-gradient(circle at center, rgba(56, 189, 248, 0.12) 0%, rgba(3, 105, 161, 0.75) 100%)",
      rumbleFreq: 110,
    },
    EARTH: {
      tint: "rgba(217, 119, 6, 0.40)",
      glow: "#d97706",
      particleColor: "#fbbf24",
      ambientFilter: "sepia(0.5) saturate(1.7) hue-rotate(15deg) contrast(1.15)",
      vignette: "radial-gradient(circle at center, rgba(245, 158, 11, 0.12) 0%, rgba(120, 53, 15, 0.75) 100%)",
      rumbleFreq: 50,
    },
    WIND: {
      tint: "rgba(16, 185, 129, 0.35)",
      glow: "#10b981",
      particleColor: "#34d399",
      ambientFilter: "saturate(1.6) hue-rotate(80deg) brightness(1.05)",
      vignette: "radial-gradient(circle at center, rgba(52, 211, 153, 0.12) 0%, rgba(6, 78, 59, 0.70) 100%)",
      rumbleFreq: 95,
    },
    LIGHT: {
      tint: "rgba(250, 204, 21, 0.45)",
      glow: "#fde047",
      particleColor: "#fef08a",
      ambientFilter: "saturate(1.4) brightness(1.3) contrast(1.1)",
      vignette: "radial-gradient(circle at center, rgba(254, 240, 138, 0.25) 0%, rgba(161, 98, 7, 0.65) 100%)",
      rumbleFreq: 140,
    },
    DARK: {
      tint: "rgba(147, 51, 234, 0.48)",
      glow: "#a855f7",
      particleColor: "#c084fc",
      ambientFilter: "invert(0.12) saturate(2.0) hue-rotate(240deg) contrast(1.3)",
      vignette: "radial-gradient(circle at center, rgba(168, 85, 247, 0.15) 0%, rgba(46, 16, 101, 0.85) 100%)",
      rumbleFreq: 40,
    }
  };

  function detectElement(card) {
    if (!card) return "FIRE";
    const text = ((card.name_en || "") + " " + (card.effect_en || "") + " " + (card.subtype || "")).toUpperCase();
    if (text.includes("WATER") || text.includes("OCEAN") || text.includes("ICE") || text.includes("FROZEN") || card.faction === "POKEMON_WATER") return "WATER";
    if (text.includes("EARTH") || text.includes("ROCK") || text.includes("MOUNTAIN") || text.includes("CAVERN")) return "EARTH";
    if (text.includes("WIND") || text.includes("STORM") || text.includes("HURRICANE") || text.includes("GALE")) return "WIND";
    if (text.includes("LIGHT") || text.includes("HOLY") || text.includes("SUN") || text.includes("SACRED")) return "LIGHT";
    if (text.includes("DARK") || text.includes("SHADOW") || text.includes("CURSE") || text.includes("HELL") || text.includes("VOID")) return "DARK";
    return "FIRE";
  }

  function triggerFieldClimateCinematic(card, onComplete) {
    const elemKey = detectElement(card);
    const elemCfg = ELEMENT_STYLES[elemKey] || ELEMENT_STYLES.FIRE;
    const artUrl = card.fullArt || card.art || card.image || "assets/playmat/bf_field_ref.png";

    if (window.AUDIO && typeof window.AUDIO.sfx === "function") {
      window.AUDIO.sfx("fireball");
    }

    let overlay = document.getElementById("field-climate-overlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "field-climate-overlay";
      document.body.appendChild(overlay);
    }

    overlay.className = "climate-active climate-" + elemKey.toLowerCase();
    overlay.innerHTML = `
      <div class="climate-backdrop" style="background-image:url('${artUrl}'); filter:${elemCfg.ambientFilter};"></div>
      <div class="climate-vignette" style="background:${elemCfg.vignette};"></div>
      <div class="climate-scanner-glow" style="border-color:${elemCfg.glow}; box-shadow: 0 0 50px ${elemCfg.glow} inset;"></div>
      <div class="climate-hologram-card">
        <img class="climate-card-art" src="${artUrl}" alt="${card.name_en || 'Nexus'}">
        <div class="climate-card-title" style="color:${elemCfg.glow}; text-shadow:0 0 10px ${elemCfg.glow};">${card.name_tr || card.name_en || 'İKLİM ALANI'}</div>
        <div class="climate-card-elem" style="border-color:${elemCfg.glow}; color:#fff;">ELEMENT: ${elemKey}</div>
      </div>
      <div class="climate-skip-btn" onclick="window.NEXUS_CLIMATE.dismiss()">⏩ GEÇ (15s)</div>
    `;

    if (window.__climateTimer) clearTimeout(window.__climateTimer);
    window.__climateTimer = setTimeout(() => {
      lockFieldEnvironment(artUrl, elemCfg);
      if (typeof onComplete === "function") onComplete();
    }, 15000);
  }

  function lockFieldEnvironment(artUrl, elemCfg) {
    const overlay = document.getElementById("field-climate-overlay");
    if (overlay) {
      overlay.classList.add("climate-locked");
      const holo = overlay.querySelector(".climate-hologram-card");
      if (holo) holo.style.display = "none";
      const skip = overlay.querySelector(".climate-skip-btn");
      if (skip) skip.style.display = "none";
    }
  }

  function dismiss() {
    const overlay = document.getElementById("field-climate-overlay");
    if (overlay) {
      overlay.classList.add("climate-locked");
      const holo = overlay.querySelector(".climate-hologram-card");
      if (holo) holo.style.display = "none";
      const skip = overlay.querySelector(".climate-skip-btn");
      if (skip) skip.style.display = "none";
    }
    if (window.__climateTimer) clearTimeout(window.__climateTimer);
  }

  window.NEXUS_CLIMATE = {
    trigger: triggerFieldClimateCinematic,
    dismiss: dismiss,
    detectElement: detectElement,
  };
})();
