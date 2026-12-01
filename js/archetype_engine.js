(function () {
  const ARCHETYPE_FX = {
    // Original 7
    MONKEY: { name: "🐒 PRIMAL BEAST SLAM", sfxKey: "BEAST_SLAM", col: "#f59e0b", icon: "🐒" },
    SWORD: { name: "⚔️ IAI BLADE FLASH SLICE", sfxKey: "SWORD_SLASH", col: "#e11d48", icon: "⚔️" },
    SEA_CREATURE: { name: "🌊 ABYSSAL TSUNAMI WAVE", sfxKey: "TSUNAMI_SURGE", col: "#06b6d4", icon: "🌊" },
    GHOST: { name: "👻 SPECTRAL SOUL PHASE", sfxKey: "GHOST_PHASE", col: "#a855f7", icon: "👻" },
    CYBORG: { name: "🤖 HIGH-VOLTAGE CYBER LASER", sfxKey: "CYBER_EMP", col: "#38bdf8", icon: "🤖" },
    ANCIENT: { name: "🏛️ PRIMORDIAL RUNE QUAKE", sfxKey: "ANCIENT_EARTH", col: "#eab308", icon: "🏛️" },
    FOOD_WARS: { name: "🍳 GOURMET EXPLOSION (ŞOKUGEKİ)", sfxKey: "MAGIC_SPELL", col: "#f97316", icon: "🍳" },

    // Additional 14 Official TCG Races
    DRAGON: { name: "🐲 INFERNAL DRAGON BREATH", sfxKey: "DRAGON_ROAR", col: "#ef4444", icon: "🐲" },
    SUPER_SAIYAN: { name: "🐉 SUPER SAIYAN DIVINE AURA", sfxKey: "DRAGON_ROAR", col: "#facc15", icon: "🐉" },
    MY_HERO_ACADEMIA: { name: "💥 QUIRK SMASH IMPACT", sfxKey: "BEAST_SLAM", col: "#38bdf8", icon: "💥" },
    WARRIOR: { name: "⚔️ VALIANT HERO CROSS-SLASH", sfxKey: "SWORD_SLASH", col: "#e11d48", icon: "⚔️" },
    SPELLCASTER: { name: "🧙 ARCANE RUNIC TEMPEST", sfxKey: "MAGIC_SPELL", col: "#8b5cf6", icon: "🧙" },
    FIEND_DEMON: { name: "👿 HELLFIRE CHAOS ERUPTION", sfxKey: "DRAGON_ROAR", col: "#701a75", icon: "👿" },
    ANGEL_DIVINE: { name: "👼 CELESTIAL HEAVENLY LIGHT", sfxKey: "MAGIC_SPELL", col: "#fef08a", icon: "👼" },
    BEAST_MYTHIC: { name: "🦁 ROARING MYTHIC CLAW", sfxKey: "BEAST_SLAM", col: "#d97706", icon: "🦁" },
    SHINOBI_NINJA: { name: "🥷 SHADOW CLONE CHAKRA BURST", sfxKey: "SWORD_SLASH", col: "#10b981", icon: "🥷" },
    PIRATE_OUTLAW: { name: "🏴‍☠️ GRAND FLEET CANNON VOLLEY", sfxKey: "BEAST_SLAM", col: "#eab308", icon: "🏴‍☠️" },
    ATHLETE_STRIKER: { name: "⚽ HYPER STRIKER GOAL SHOCK", sfxKey: "BEAST_SLAM", col: "#10b981", icon: "⚽" },
    ALIEN_COSMIC: { name: "🛸 COSMIC SUPERNOVA PULSE", sfxKey: "CYBER_EMP", col: "#6366f1", icon: "🛸" },
    INSECT_PLANT: { name: "🦗 NATURE SWARM POLLEN BURST", sfxKey: "MAGIC_SPELL", col: "#84cc16", icon: "🦗" },
    TITAN_GIANT: { name: "🗿 COLOSSAL EARTHEN STAMPEDE", sfxKey: "ANCIENT_EARTH", col: "#78716c", icon: "🗿" }
  };

  window.ARCHETYPE_ENGINE = {
    detectArchetype(card) {
      if (!card) return null;
      const text = ((card.name_en || "") + " " + (card.name_tr || "") + " " + (card.subtype || "") + " " + (card.tribe || "") + " " + (card.faction || "") + " " + (card.raceCode || "")).toUpperCase();

      if (text.includes("FOOD_WARS") || text.includes("SHOKUGEKI")) return "FOOD_WARS";
      if (text.includes("SUPER_SAIYAN") || text.includes("GOKU") || text.includes("VEGETA")) return "SUPER_SAIYAN";
      if (text.includes("MY_HERO_ACADEMIA") || text.includes("DEKU") || text.includes("ALL MIGHT")) return "MY_HERO_ACADEMIA";
      if (text.includes("DRAGON") || text.includes("EJDERHA")) return "DRAGON";
      if (text.includes("MONKEY") || text.includes("APE") || text.includes("GORILLA") || text.includes("MAYMUN")) return "MONKEY";
      if (text.includes("SWORD") || text.includes("BLADE") || text.includes("KATANA") || text.includes("KILIÇ") || text.includes("ZORO")) return "SWORD";
      if (text.includes("SEA") || text.includes("AQUA") || text.includes("OCEAN") || text.includes("FISH") || text.includes("SHARK") || text.includes("DENİZ")) return "SEA_CREATURE";
      if (text.includes("CYBORG") || text.includes("ROBOT") || text.includes("MECH") || text.includes("MACHINE") || text.includes("MAKİNE")) return "CYBORG";
      if (text.includes("GHOST") || text.includes("PHANTOM") || text.includes("SPECTER") || text.includes("HAYALET") || text.includes("YOKAI")) return "GHOST";
      if (text.includes("ANCIENT") || text.includes("PRIMORDIAL") || text.includes("KADİM") || text.includes("FOSSIL")) return "ANCIENT";
      if (text.includes("SHINOBI") || text.includes("NINJA")) return "SHINOBI_NINJA";
      if (text.includes("PIRATE") || text.includes("KORSAN")) return "PIRATE_OUTLAW";
      if (text.includes("SPELLCASTER") || text.includes("MAGE") || text.includes("WIZARD") || text.includes("BÜYÜCÜ")) return "SPELLCASTER";
      if (text.includes("FIEND") || text.includes("DEMON") || text.includes("İBLİS") || text.includes("ŞEYTAN")) return "FIEND_DEMON";
      if (text.includes("ANGEL") || text.includes("DIVINE") || text.includes("MELEK")) return "ANGEL_DIVINE";
      if (text.includes("TITAN") || text.includes("GIANT") || text.includes("GOLEM") || text.includes("DEV")) return "TITAN_GIANT";
      if (text.includes("ATHLETE") || text.includes("FOOTBALL") || text.includes("SOCCER") || text.includes("SPOR")) return "ATHLETE_STRIKER";

      return "WARRIOR";
    },

    triggerArchetypeKinematics(duel, card, targetEl) {
      const archKey = this.detectArchetype(card);
      if (!archKey) return;
      const meta = ARCHETYPE_FX[archKey] || ARCHETYPE_FX.WARRIOR;

      // 1. Play Procedural High-Fidelity Synthesizer Sound
      if (window.PLAY_RACE_SFX) {
        window.PLAY_RACE_SFX(meta.sfxKey);
      }

      // 2. Play Crossover Phase Sweep
      if (window.RENDERER && window.RENDERER.fx && window.RENDERER.fx.showPhaseSweep) {
        window.RENDERER.fx.showPhaseSweep(
          `${meta.icon} ${card.name_tr || card.name_en}`,
          meta.name,
          meta.col
        );
      }

      // 3. Spawn Pivot Particle Burst
      if (window.BSC_CROSSOVER && targetEl) {
        window.BSC_CROSSOVER.spawnPivotBurst(targetEl, meta.col);
      }

      // 4. Trigger Fullscreen Canvas 60 FPS Kinetic VFX
      if (window.ULTRA_VFX && window.ULTRA_VFX.playKineticVFX) {
        // Map archetype to canvas renderer
        let canvasType = "SWORD";
        if (archKey === "MONKEY" || archKey === "BEAST_MYTHIC" || archKey === "TITAN_GIANT") canvasType = "MONKEY";
        else if (archKey === "SEA_CREATURE") canvasType = "SEA_CREATURE";
        else if (archKey === "GHOST" || archKey === "FIEND_DEMON") canvasType = "GHOST";
        else if (archKey === "CYBORG" || archKey === "ALIEN_COSMIC") canvasType = "CYBORG";
        else if (archKey === "ANCIENT" || archKey === "SPELLCASTER") canvasType = "ANCIENT";
        else if (archKey === "FOOD_WARS") canvasType = "FOOD_WARS";

        window.ULTRA_VFX.playKineticVFX(canvasType, targetEl);
      }

      // 5. Duel Log
      if (duel && duel.addLog) {
        duel.addLog(`⚡ [IRK/ARKETİP ANİMASYONU]: ${meta.name} devrede! (${card.name_tr || card.name_en})`);
      }
    }
  };
})();