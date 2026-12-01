// Nintendo Switch Grade 60FPS Kinetic Particle, Screen Shake & Particle Shader FX Engine
// Transforms flat retro visuals into modern AAA Console TCG (Battle Spirits CrossOver / Master Duel style)
(function () {
  class SwitchVFXPipeline {
    constructor() {
      this.canvas = null;
      this.ctx = null;
      this.particles = [];
      this.beams = [];
      this.shockwaves = [];
      this.floatingAuras = [];
      this.running = false;
      this.lastTime = performance.now();
      this.init();
    }

    init() {
      if (typeof document === "undefined") return;
      let existing = document.getElementById("switch-vfx-canvas");
      if (existing) existing.remove();

      this.canvas = document.createElement("canvas");
      this.canvas.id = "switch-vfx-canvas";
      this.canvas.style.cssText = `
        position: fixed; inset: 0; width: 100vw; height: 100vh;
        pointer-events: none; z-index: 99999;
      `;
      document.body.appendChild(this.canvas);
      this.ctx = this.canvas.getContext("2d");

      window.addEventListener("resize", () => this.resize());
      this.resize();

      if (!this.running) {
        this.running = true;
        requestAnimationFrame((t) => this.renderLoop(t));
      }
    }

    resize() {
      if (!this.canvas) return;
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    }

    // 1. Nintendo Switch AAA 3D-Look Kamehameha Energy Beam
    triggerConsoleKamehameha(fromX, fromY, toX, toY, color = "#38bdf8") {
      const angle = Math.atan2(toY - fromY, toX - fromX);
      const dist = Math.hypot(toX - fromX, toY - fromY);

      // Sound
      if (window.AUDIO && window.AUDIO.playKamehamehaVoice) window.AUDIO.playKamehamehaVoice();

      // Screen Flash & Impact Distortion
      this.addShockwave(toX, toY, 220, "#60a5fa", 700);

      // Charging Ki Sparks
      for (let i = 0; i < 40; i++) {
        const rad = Math.random() * Math.PI * 2;
        const spd = 3 + Math.random() * 8;
        this.particles.push({
          x: fromX + Math.cos(rad) * 60,
          y: fromY + Math.sin(rad) * 60,
          vx: -Math.cos(rad) * spd,
          vy: -Math.sin(rad) * spd,
          size: 4 + Math.random() * 6,
          color: "#ffffff",
          alpha: 1,
          decay: 0.035,
          glow: true
        });
      }

      // Add High-Energy Plasma Beam
      this.beams.push({
        x1: fromX, y1: fromY, x2: toX, y2: toY,
        width: 48,
        coreWidth: 18,
        color: color,
        coreColor: "#ffffff",
        life: 1.0,
        decay: 0.025,
        angle,
        dist
      });

      // Continuous particle discharge along the beam
      for (let i = 0; i < 70; i++) {
        const ratio = Math.random();
        const bx = fromX + (toX - fromX) * ratio + (Math.random() - 0.5) * 30;
        const by = fromY + (toY - fromY) * ratio + (Math.random() - 0.5) * 30;
        this.particles.push({
          x: bx, y: by,
          vx: (Math.random() - 0.5) * 12 + Math.cos(angle) * 8,
          vy: (Math.random() - 0.5) * 12 + Math.sin(angle) * 8,
          size: 3 + Math.random() * 5,
          color: Math.random() > 0.4 ? "#bae6fd" : "#ffffff",
          alpha: 1,
          decay: 0.04,
          glow: true
        });
      }
    }

    // 2. AAA Crystal Ice Glacier Explosion (Buz Şok Dalgası)
    triggerConsoleIceSlam(x, y) {
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx("freeze");
      this.addShockwave(x, y, 160, "#bae6fd", 600);

      // Sharded Ice Crystals
      for (let i = 0; i < 60; i++) {
        const angle = Math.random() * Math.PI * 2;
        const spd = 4 + Math.random() * 10;
        this.particles.push({
          x, y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          size: 5 + Math.random() * 8,
          color: Math.random() > 0.5 ? "#e0f2fe" : "#38bdf8",
          alpha: 1,
          decay: 0.025,
          rotation: Math.random() * Math.PI,
          rotSpeed: (Math.random() - 0.5) * 0.2,
          isShard: true
        });
      }
    }

    // 3. Shockwave Ring
    addShockwave(x, y, maxR, color, durMs) {
      this.shockwaves.push({
        x, y,
        r: 10,
        maxR,
        color,
        alpha: 1.0,
        decay: 1.0 / (durMs / 16.6)
      });
    }

    // 4. Kinetic Summon Portal (Summon Vortex)
    triggerSummonVortex(x, y, color = "#facc15") {
      this.addShockwave(x, y, 120, color, 450);
      for (let i = 0; i < 35; i++) {
        const a = (i / 35) * Math.PI * 2;
        const dist = 50 + Math.random() * 20;
        this.particles.push({
          x: x + Math.cos(a) * dist,
          y: y + Math.sin(a) * dist,
          vx: -Math.cos(a) * 4 + (Math.random() - 0.5) * 2,
          vy: -Math.sin(a) * 4 + (Math.random() - 0.5) * 2,
          size: 4 + Math.random() * 4,
          color,
          alpha: 1,
          decay: 0.03,
          glow: true
        });
      }
    }


    // 5. Nintendo Switch Cinematic: Volcanic Titan Ignis Prime / Lava Golem Summon Eruption
    triggerVolcanicTitanEruption(targetEl) {
      if (!this.canvas || !targetEl) return;
      const rect = targetEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      // 1. Camera Zoom-In & Screen Shake
      targetEl.style.transition = "transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)";
      targetEl.style.transform = "scale(1.28) translateZ(0)";
      targetEl.style.zIndex = "9999";
      this.addShockwave(cx, cy, 260, "#ff4500", 750);
      
      setTimeout(() => {
        targetEl.style.transform = "";
        targetEl.style.zIndex = "";
      }, 900);

      // 2. Colossal Erupting Magma Geyser (Switch Shaded Particles)
      for (let i = 0; i < 90; i++) {
        const rad = -Math.PI / 2 + (Math.random() - 0.5) * 1.2;
        const spd = 6 + Math.random() * 14;
        this.particles.push({
          x: cx + (Math.random() - 0.5) * rect.width * 0.8,
          y: cy + rect.height * 0.3,
          vx: Math.cos(rad) * spd,
          vy: Math.sin(rad) * spd,
          size: 5 + Math.random() * 9,
          color: Math.random() > 0.4 ? (Math.random() > 0.5 ? "#ff3700" : "#ff9900") : "#ffe600",
          alpha: 1,
          decay: 0.022,
          glow: true
        });
      }

      // 3. Molten Lava Smoke & Dark Basalt Ash Shards
      for (let i = 0; i < 40; i++) {
        this.particles.push({
          x: cx + (Math.random() - 0.5) * 40,
          y: cy + (Math.random() - 0.5) * 40,
          vx: (Math.random() - 0.5) * 5,
          vy: -2 - Math.random() * 5,
          size: 6 + Math.random() * 8,
          color: "#27272a",
          alpha: 0.8,
          decay: 0.015,
          isShard: true
        });
      }
    }

    // 6. Nintendo Switch Cinematic: Ashen Invoker / Demon Shaman Spark Ritual
    triggerAshenShamanRitual(casterEl, graveyardEl) {
      if (!this.canvas || !casterEl) return;
      const cRect = casterEl.getBoundingClientRect();
      const cx = cRect.left + cRect.width / 2;
      const cy = cRect.top + cRect.height / 2;

      // Fingertip Hellfire Sparks
      for (let i = 0; i < 50; i++) {
        const angle = Math.random() * Math.PI * 2;
        const spd = 2 + Math.random() * 7;
        this.particles.push({
          x: cx + (Math.random() - 0.5) * 30,
          y: cy + (Math.random() - 0.5) * 30,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          size: 3 + Math.random() * 4,
          color: Math.random() > 0.5 ? "#ef4444" : "#f59e0b",
          alpha: 1,
          decay: 0.03,
          glow: true
        });
      }

      // Smoldering Black Ash from Graveyard
      if (graveyardEl) {
        const gRect = graveyardEl.getBoundingClientRect();
        const gx = gRect.left + gRect.width / 2;
        const gy = gRect.top + gRect.height / 2;
        this.addShockwave(gx, gy, 140, "#7f1d1d", 600);
        for (let i = 0; i < 35; i++) {
          this.particles.push({
            x: gx + (Math.random() - 0.5) * 30,
            y: gy + (Math.random() - 0.5) * 30,
            vx: (cx - gx) * 0.02 + (Math.random() - 0.5) * 4,
            vy: (cy - gy) * 0.02 - 3 - Math.random() * 3,
            size: 4 + Math.random() * 6,
            color: "#3f3f46",
            alpha: 0.9,
            decay: 0.02
          });
        }
      }
    }

    // 7. Nintendo Switch Cinematic: Meteor Crater & Molten Lava Lake Field Impact
    triggerMeteorLakeCraterImpact(cx, cy) {
      if (!this.canvas) return;
      // Colossal Cosmic Shockwave
      this.addShockwave(cx, cy, 380, "#f97316", 800);
      this.addShockwave(cx, cy, 220, "#ef4444", 600);

      // 120+ Flaming Meteor Fragments & Boiling Lava Waves
      for (let i = 0; i < 110; i++) {
        const angle = Math.random() * Math.PI * 2;
        const spd = 4 + Math.random() * 16;
        this.particles.push({
          x: cx, y: cy,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          size: 4 + Math.random() * 8,
          color: Math.random() > 0.3 ? "#ea580c" : (Math.random() > 0.5 ? "#fbbf24" : "#dc2626"),
          alpha: 1,
          decay: 0.018,
          glow: true
        });
      }
    }


// 8. Nintendo Switch Cinematic: Universal Item Fusion / Brave Equip Synergy (Brave Ascension)
    triggerItemEquipFusion(sourceEl, targetEl, itemCard) {
      if (!this.canvas) return;
      const sRect = sourceEl ? sourceEl.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight * 0.7, width: 80, height: 110 };
      const tRect = targetEl ? targetEl.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight * 0.5, width: 80, height: 110 };

      const sx = sRect.left + sRect.width / 2;
      const sy = sRect.top + sRect.height / 2;
      const tx = tRect.left + tRect.width / 2;
      const ty = tRect.top + tRect.height / 2;

      // Determine weapon aura color
      let auraCol = "#f59e0b"; // Golden standard
      let coreCol = "#ffffff";
      const iname = (itemCard && itemCard.name ? itemCard.name.toLowerCase() : "");
      if (iname.includes("sword") || iname.includes("blade") || iname.includes("kılıç")) auraCol = "#ef4444"; // Fiery Red Edge
      else if (iname.includes("shield") || iname.includes("armor") || iname.includes("kalkan") || iname.includes("zırh")) auraCol = "#3b82f6"; // Sapphire Guard
      else if (iname.includes("staff") || iname.includes("wand") || iname.includes("orb") || iname.includes("tome")) auraCol = "#a855f7"; // Arcane Violet
      else if (iname.includes("bow") || iname.includes("ring") || iname.includes("boots")) auraCol = "#10b981"; // Emerald Agility

      // Sound
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx("summon_legendary");

      // Plasma Fusion Beam between Item and Creature
      this.beams.push({
        x1: sx, y1: sy, x2: tx, y2: ty,
        width: 42,
        coreWidth: 16,
        color: auraCol,
        coreColor: coreCol,
        life: 0.95,
        decay: 0.028,
        angle: Math.atan2(ty - sy, tx - sx),
        dist: Math.hypot(tx - sx, ty - sy)
      });

      // Target Ascension Pulse
      if (targetEl) {
        targetEl.style.transition = "transform 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275)";
        targetEl.style.transform = "scale(1.26)";
        setTimeout(() => { targetEl.style.transform = ""; }, 520);
      }

      // 90+ Orbiting Weapon Rune Sparks
      for (let i = 0; i < 85; i++) {
        const rad = Math.random() * Math.PI * 2;
        const spd = 4 + Math.random() * 11;
        this.particles.push({
          x: tx, y: ty,
          vx: Math.cos(rad) * spd,
          vy: Math.sin(rad) * spd,
          size: 4 + Math.random() * 8,
          color: Math.random() > 0.4 ? auraCol : "#ffffff",
          alpha: 1,
          decay: 0.022,
          glow: true
        });
      }

      // Expanding Weapon Aura Shockwave
      this.addShockwave(tx, ty, 240, auraCol, 600);
    }


// 9. Grand Reincarnation Showcase: Shows giant glowing card in center screen, then slams down hard!
    triggerCardSpecificReincarnation(card, graveyardEl, boardSlotEl) {
      if (!this.canvas) return;
      const gRect = graveyardEl ? graveyardEl.getBoundingClientRect() : { left: window.innerWidth * 0.1, top: window.innerHeight * 0.8, width: 60, height: 80 };
      const bRect = boardSlotEl ? boardSlotEl.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight * 0.6, width: 80, height: 110 };

      const gx = gRect.left + gRect.width / 2;
      const gy = gRect.top + gRect.height / 2;
      const bx = bRect.left + bRect.width / 2;
      const by = bRect.top + bRect.height / 2;

      const theme = card.reincarnationTheme || "";
      const name = (card.name || "").toLowerCase();

      let auraColor = "#ea580c";
      if (theme.includes("CRIMSON") || name.includes("rias") || name.includes("igneel")) auraColor = "#dc2626";
      else if (theme.includes("HOLY") || name.includes("akeno") || name.includes("durandal")) auraColor = "#facc15";
      else if (theme.includes("ALBION") || name.includes("vali") || name.includes("pegasus")) auraColor = "#38bdf8";
      else if (theme.includes("NETHER") || name.includes("hades") || name.includes("surplice")) auraColor = "#9333ea";
      else if (theme.includes("TIDAL") || name.includes("poseidon") || name.includes("aquario")) auraColor = "#0284c7";

      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx("summon_legendary");

      // 1. Graveyard Flash Shockwave
      this.addShockwave(gx, gy, 180, auraColor, 450);

      // 2. Cosmic Kinetic Beam from Graveyard to Center Screen
      const midX = window.innerWidth / 2;
      const midY = window.innerHeight / 2;

      this.beams.push({
        x1: gx, y1: gy, x2: midX, y2: midY,
        width: 48, coreWidth: 18, color: auraColor, coreColor: "#ffffff",
        life: 0.9, decay: 0.03, angle: Math.atan2(midY - gy, midX - gx), dist: Math.hypot(midX - gx, midY - gy)
      });

      // 3. SHOWCASE IN CENTER SCREEN (İhtişamlı Merkez Gösterimi)
      const showcase = document.createElement("div");
      showcase.className = "grand-reincarnation-showcase";
      showcase.style.cssText = `
        position: fixed; left: ${midX - 110}px; top: ${midY - 160}px;
        width: 220px; height: 320px; border-radius: 16px;
        background: radial-gradient(circle, rgba(15,23,42,0.95), rgba(2,6,23,0.98));
        border: 4px solid ${auraColor}; box-shadow: 0 0 60px ${auraColor}, 0 0 120px rgba(255,255,255,0.6);
        z-index: 100000; pointer-events: none; display: flex; flex-direction: column;
        align-items: center; justify-content: center; padding: 14px; text-align: center;
        animation: showcaseRise 0.65s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
      `;
      showcase.innerHTML = `
        <div style="font-size: 11px; font-weight: 900; letter-spacing: 2px; color: ${auraColor}; text-shadow: 0 0 10px ${auraColor}; margin-bottom: 6px;">
          ✦ REENKARNASYON ✦
        </div>
        <div style="font-size: 42px; margin-bottom: 8px;">🔥</div>
        <div style="font-size: 16px; font-weight: bold; color: #ffffff; text-shadow: 0 2px 8px #000; line-height: 1.2;">
          ${card.name}
        </div>
        <div style="margin-top: 10px; font-size: 13px; font-weight: bold; color: #facc15; background: rgba(0,0,0,0.6); padding: 4px 10px; border-radius: 8px; border: 1px solid rgba(250,204,21,0.4);">
          ⚔${card.atk || 5000} / 🛡${card.def || 5000}
        </div>
      `;
      document.body.appendChild(showcase);

      // 4. SLAM DOWN ONTO BOARD SLOT (Kapak Gibi Oturma Darbesi)
      setTimeout(() => {
        showcase.style.transition = "all 0.35s cubic-bezier(0.6, -0.28, 0.735, 0.045)";
        showcase.style.transform = `translate(${bx - midX}px, ${by - midY}px) scale(0.4)`;
        showcase.style.opacity = "0";

        setTimeout(() => {
          showcase.remove();

          // Colossal Impact Slam on the board slot
          this.addShockwave(bx, by, 280, auraColor, 700);
          this.addShockwave(bx, by, 140, "#ffffff", 400);

          // 80+ Explosive Shards & Sparks
          for (let i = 0; i < 75; i++) {
            const angle = Math.random() * Math.PI * 2;
            const spd = 5 + Math.random() * 14;
            this.particles.push({
              x: bx, y: by,
              vx: Math.cos(angle) * spd, vy: Math.sin(angle) * spd,
              size: 4 + Math.random() * 8, color: Math.random() > 0.4 ? auraColor : "#ffffff",
              alpha: 1, decay: 0.024, glow: true
            });
          }

          if (boardSlotEl) {
            boardSlotEl.style.transition = "transform 0.15s ease-out";
            boardSlotEl.style.transform = "scale(1.35)";
            setTimeout(() => {
              boardSlotEl.style.transform = "scale(1.0)";
            }, 180);
          }
        }, 350);
      }, 750);
    }

// 10. Nintendo Switch Grand Cinematic: Egg Hatching & Mega Bird Evolution Center Showcase
    triggerEggEvolutionBurst(slotEl, evolvedCard) {
      if (!this.canvas || !slotEl) return;
      const rect = slotEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const midX = window.innerWidth / 2;
      const midY = window.innerHeight / 2;

      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx("summon_legendary");

      // 1. Egg Shell Cracking Shockwave
      this.addShockwave(cx, cy, 200, "#fde047", 450);
      this.addShockwave(cx, cy, 340, "#ea580c", 750);

      // 2. Flying Egg Shell Shards & Golden Feathers
      for (let i = 0; i < 90; i++) {
        const angle = Math.random() * Math.PI * 2;
        const spd = 6 + Math.random() * 16;
        this.particles.push({
          x: cx, y: cy,
          vx: Math.cos(angle) * spd, vy: Math.sin(angle) * spd,
          size: 5 + Math.random() * 9,
          color: Math.random() > 0.5 ? "#fde047" : (Math.random() > 0.3 ? "#ea580c" : "#ffffff"),
          alpha: 1, decay: 0.02, isShard: true, glow: true
        });
      }

      // 3. SHOWCASE EVOLVED TITAN CARD IN CENTER SCREEN (Kendini İhtişamla Gösterme!)
      const showcase = document.createElement("div");
      showcase.className = "grand-evolution-showcase";
      showcase.style.cssText = `
        position: fixed; left: ${midX - 120}px; top: ${midY - 170}px;
        width: 240px; height: 340px; border-radius: 18px;
        background: radial-gradient(circle, rgba(24,24,27,0.96), rgba(9,9,11,0.98));
        border: 4px solid #f59e0b; box-shadow: 0 0 70px #f59e0b, 0 0 140px rgba(234,88,12,0.8);
        z-index: 100000; pointer-events: none; display: flex; flex-direction: column;
        align-items: center; justify-content: center; padding: 16px; text-align: center;
        animation: showcaseRise 0.65s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
      `;
      showcase.innerHTML = `
        <div style="font-size: 11px; font-weight: 900; letter-spacing: 2px; color: #fbbf24; text-shadow: 0 0 10px #fbbf24; margin-bottom: 6px;">
          ✦ MEGA EVRİM GEÇİRDİ ✦
        </div>
        <div style="font-size: 46px; margin-bottom: 8px;">🦅✨</div>
        <div style="font-size: 17px; font-weight: bold; color: #ffffff; text-shadow: 0 2px 8px #000; line-height: 1.2;">
          ${evolvedCard.name}
        </div>
        <div style="font-size: 11px; color: #cbd5e1; margin-top: 4px;">
          [${evolvedCard.universe || "CROSSOVER"}]
        </div>
        <div style="margin-top: 12px; font-size: 14px; font-weight: bold; color: #facc15; background: rgba(0,0,0,0.6); padding: 5px 12px; border-radius: 8px; border: 1px solid rgba(250,204,21,0.5);">
          ⚔${evolvedCard.atk || 12000} / 🛡${evolvedCard.def || 10000}
        </div>
      `;
      document.body.appendChild(showcase);

      // 4. SLAM DOWN HARD ONTO BATTLEFIELD SLOT (Kapak Gibi Oturma)
      setTimeout(() => {
        showcase.style.transition = "all 0.35s cubic-bezier(0.6, -0.28, 0.735, 0.045)";
        showcase.style.transform = `translate(${cx - midX}px, ${cy - midY}px) scale(0.35)`;
        showcase.style.opacity = "0";

        setTimeout(() => {
          showcase.remove();
          this.addShockwave(cx, cy, 300, "#f59e0b", 700);

          if (slotEl) {
            slotEl.style.transition = "transform 0.16s ease-out";
            slotEl.style.transform = "scale(1.4) translateY(-8px)";
            setTimeout(() => {
              slotEl.style.transform = "scale(1.0)";
            }, 200);
          }
        }, 350);
      }, 850);
    }


    // 11. Behemoth Gluttony Devour: Giant toothed demon maw opens, devours victim into oblivion!
    triggerBehemothGluttonyDevour(behemothEl, victimEl, gainedAtk, gainedDef) {
      if (!this.canvas) return;
      const bRect = behemothEl ? behemothEl.getBoundingClientRect() : { left: window.innerWidth * 0.3, top: window.innerHeight * 0.6, width: 80, height: 110 };
      const vRect = victimEl ? victimEl.getBoundingClientRect() : { left: window.innerWidth * 0.7, top: window.innerHeight * 0.3, width: 80, height: 110 };

      const bx = bRect.left + bRect.width / 2;
      const by = bRect.top + bRect.height / 2;
      const vx = vRect.left + vRect.width / 2;
      const vy = vRect.top + vRect.height / 2;

      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx("attack_heavy");

      // 1. Demonic Devour Maw Vortex on Victim
      const maw = document.createElement("div");
      maw.className = "behemoth-gluttony-maw";
      maw.style.cssText = `
        position: fixed; left: ${vx - 70}px; top: ${vy - 70}px;
        width: 140px; height: 140px; border-radius: 50%;
        background: radial-gradient(circle, #000000 30%, #7f1d1d 70%, transparent 100%);
        border: 4px dashed #ef4444; box-shadow: 0 0 50px #ef4444, inset 0 0 40px #000000;
        z-index: 100000; pointer-events: none; display: flex; align-items: center; justify-content: center;
        font-size: 50px; animation: mawChomp 0.65s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
      `;
      maw.innerHTML = "👹🦷";
      document.body.appendChild(maw);

      // Victim Card Melts & Dissolves into the Maw
      if (victimEl) {
        victimEl.style.transition = "transform 0.5s ease-in, filter 0.5s ease-in, opacity 0.5s ease-in";
        victimEl.style.transform = "scale(0.2) rotate(45deg)";
        victimEl.style.filter = "grayscale(100%) brightness(0.2)";
        victimEl.style.opacity = "0";
      }

      // 2. Red Soul Energy Beam transferred directly into Behemoth's chest
      setTimeout(() => {
        maw.remove();
        this.addShockwave(vx, vy, 180, "#dc2626", 450);

        this.beams.push({
          x1: vx, y1: vy, x2: bx, y2: by,
          width: 46, coreWidth: 16, color: "#991b1b", coreColor: "#fca5a5",
          life: 0.9, decay: 0.03, angle: Math.atan2(by - vy, bx - vx), dist: Math.hypot(bx - vx, by - vy)
        });

        // 3. Behemoth absorbs stats, swells in size & roars!
        setTimeout(() => {
          this.addShockwave(bx, by, 240, "#ef4444", 600);
          if (behemothEl) {
            behemothEl.style.transition = "transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)";
            behemothEl.style.transform = "scale(1.35)";
            setTimeout(() => { behemothEl.style.transform = "scale(1.08)"; }, 400);
          }

          // Floating Devour Absorbed Stat Text
          const statTag = document.createElement("div");
          statTag.style.cssText = `
            position: fixed; left: ${bx - 60}px; top: ${by - 50}px;
            font-size: 16px; font-weight: 900; color: #facc15; text-shadow: 0 0 10px #ef4444;
            background: rgba(0,0,0,0.85); padding: 4px 10px; border-radius: 8px; border: 2px solid #ef4444;
            z-index: 100001; animation: floatUpText 1.1s ease-out forwards; pointer-events: none;
          `;
          statTag.innerText = `+${gainedAtk} ATK / +${gainedDef} DEF!`;
          document.body.appendChild(statTag);
          setTimeout(() => statTag.remove(), 1100);
        }, 250);
      }, 550);
    }

    // 12. Lilith's Seduction Charm: Violet glowing roses, purple heart shadow charms the target!
    triggerLilithSeductionCharms(lilithEl, targetEl) {
      if (!this.canvas || !targetEl) return;
      const lRect = lilithEl ? lilithEl.getBoundingClientRect() : { left: window.innerWidth * 0.3, top: window.innerHeight * 0.6, width: 80, height: 110 };
      const tRect = targetEl.getBoundingClientRect();

      const lx = lRect.left + lRect.width / 2;
      const ly = lRect.top + lRect.height / 2;
      const tx = tRect.left + tRect.width / 2;
      const ty = tRect.top + tRect.height / 2;

      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx("summon_legendary");

      // 1. Violet & Magenta Love Rose Beam
      this.beams.push({
        x1: lx, y1: ly, x2: tx, y2: ty,
        width: 38, coreWidth: 14, color: "#ec4899", coreColor: "#fdf2f8",
        life: 0.9, decay: 0.026, angle: Math.atan2(ty - ly, tx - lx), dist: Math.hypot(tx - lx, ty - ly)
      });

      // 2. Floating Purple Hearts & Sparkling Rose Petals
      for (let i = 0; i < 60; i++) {
        const angle = Math.random() * Math.PI * 2;
        const spd = 3 + Math.random() * 8;
        this.particles.push({
          x: tx, y: ty,
          vx: Math.cos(angle) * spd, vy: Math.sin(angle) * spd,
          size: 4 + Math.random() * 6,
          color: Math.random() > 0.4 ? "#f43f5e" : (Math.random() > 0.5 ? "#d946ef" : "#a855f7"),
          alpha: 1, decay: 0.022, glow: true
        });
      }

      // 3. Target Frame Turns Deep Violet / Magenta (Baştan Çıkarılmış Mod)
      this.addShockwave(tx, ty, 200, "#d946ef", 650);
      targetEl.style.transition = "all 0.4s ease";
      targetEl.style.boxShadow = "0 0 35px #d946ef, inset 0 0 25px #ec4899";
      targetEl.style.borderColor = "#f43f5e";

      const heart = document.createElement("div");
      heart.style.cssText = `
        position: fixed; left: ${tx - 25}px; top: ${ty - 60}px;
        font-size: 38px; text-shadow: 0 0 20px #f43f5e;
        z-index: 100001; animation: heartBeatFloat 1.2s infinite alternate ease-in-out; pointer-events: none;
      `;
      heart.innerText = "💖";
      document.body.appendChild(heart);
      setTimeout(() => heart.remove(), 2500);
    }

    renderLoop(currentTime) {
      if (!this.running || !this.ctx) return;
      const dt = (currentTime - this.lastTime) / 1000;
      this.lastTime = currentTime;

      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      // Render Beams
      for (let i = this.beams.length - 1; i >= 0; i--) {
        const b = this.beams[i];
        b.life -= b.decay;
        if (b.life <= 0) {
          this.beams.splice(i, 1);
          continue;
        }

        this.ctx.save();
        this.ctx.globalAlpha = Math.min(1, b.life * 1.5);
        this.ctx.shadowBlur = 35;
        this.ctx.shadowColor = b.color;

        // Outer Aura Beam
        this.ctx.beginPath();
        this.ctx.moveTo(b.x1, b.y1);
        this.ctx.lineTo(b.x2, b.y2);
        this.ctx.lineWidth = b.width * b.life;
        this.ctx.lineCap = "round";
        this.ctx.strokeStyle = b.color;
        this.ctx.stroke();

        // Inner Core White Hot Laser
        this.ctx.shadowBlur = 15;
        this.ctx.shadowColor = "#ffffff";
        this.ctx.beginPath();
        this.ctx.moveTo(b.x1, b.y1);
        this.ctx.lineTo(b.x2, b.y2);
        this.ctx.lineWidth = b.coreWidth * b.life;
        this.ctx.lineCap = "round";
        this.ctx.strokeStyle = b.coreColor;
        this.ctx.stroke();

        this.ctx.restore();
      }

      // Render Shockwaves
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.r += (sw.maxR - sw.r) * 0.12;
        sw.alpha -= sw.decay;
        if (sw.alpha <= 0 || sw.r >= sw.maxR - 2) {
          this.shockwaves.splice(i, 1);
          continue;
        }

        this.ctx.save();
        this.ctx.globalAlpha = Math.max(0, sw.alpha);
        this.ctx.lineWidth = 6 * sw.alpha;
        this.ctx.strokeStyle = sw.color;
        this.ctx.shadowBlur = 20;
        this.ctx.shadowColor = sw.color;
        this.ctx.beginPath();
        this.ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        this.ctx.stroke();
        this.ctx.restore();
      }

      // Render Particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          this.particles.splice(i, 1);
          continue;
        }

        this.ctx.save();
        this.ctx.globalAlpha = Math.max(0, p.alpha);

        if (p.glow) {
          this.ctx.shadowBlur = 12;
          this.ctx.shadowColor = p.color;
        }

        this.ctx.fillStyle = p.color;

        if (p.isShard) {
          p.rotation = (p.rotation || 0) + (p.rotSpeed || 0.1);
          this.ctx.translate(p.x, p.y);
          this.ctx.rotate(p.rotation);
          this.ctx.beginPath();
          this.ctx.moveTo(0, -p.size);
          this.ctx.lineTo(p.size * 0.6, p.size * 0.8);
          this.ctx.lineTo(-p.size * 0.6, p.size * 0.8);
          this.ctx.closePath();
          this.ctx.fill();
        } else {
          this.ctx.beginPath();
          this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          this.ctx.fill();
        }

        this.ctx.restore();
      }

      requestAnimationFrame((t) => this.renderLoop(t));
    }
  }

  window.SWITCH_VFX = new SwitchVFXPipeline();
})();
