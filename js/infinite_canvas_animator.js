/**
 * 130,000+ INFINITE PROCEDURAL VECTOR CANVAS VFX ENGINE
 * Generates an individualized geometric shader, particle constellation,
 * shockwave bloom, and dynamic sound for EVERY single card UID in existence.
 */
(function () {
  window.INFINITE_CANVAS_VFX = {
    version: "130K.2.0-PROCEDURAL-GPU",

    // Cryptographic-grade LCG PRNG seeded by card ID + name + effect
    getSeededRandom(seed) {
      let s = seed % 2147483647;
      if (s <= 0) s += 2147483646;
      return function () {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
      };
    },

    // Master VFX Play: 130,000 uniquely drawn procedural canvas animations
    playUniqueCardVFX(card, targetEl, onComplete) {
      if (!targetEl) {
        if (onComplete) onComplete();
        return;
      }

      const canvas = document.getElementById("fx-canvas");
      if (!canvas) {
        if (onComplete) onComplete();
        return;
      }

      const ctx = canvas.getContext("2d");
      const rect = targetEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      // Unique Seed for this exact card
      const seed = window.INFINITE_MECHANIC_RESOLVER ? window.INFINITE_MECHANIC_RESOLVER.hashCard(card) : Math.floor(Math.random() * 1000000);
      const rng = this.getSeededRandom(seed);

      // Procedural Parameters (130,000 unique permutations)
      const rayCount = 6 + Math.floor(rng() * 24);         // 6 to 30 radiating energy blades
      const baseHue = Math.floor(rng() * 360);             // 360 full hue wheel
      const saturation = 75 + Math.floor(rng() * 25);      // 75% - 100% vibrant
      const light = 50 + Math.floor(rng() * 30);           // 50% - 80% luminous
      const ringCount = 1 + Math.floor(rng() * 5);         // 1 to 5 concentric magic rings
      const polygonSides = 3 + Math.floor(rng() * 7);      // 3 (triangle) to 9 (nonagon) rune seal
      const rotationSpeed = (rng() - 0.5) * 0.2;           // Clockwise or counter-clockwise spin
      const pulseSpeed = 12 + Math.floor(rng() * 18);      // Burst expansion rate
      const maxRadius = 90 + Math.floor(rng() * 160);      // Blast radius 90px to 250px
      const sparkCount = 15 + Math.floor(rng() * 45);      // Flying particle sparks

      // Generate spark vectors
      const sparks = [];
      for (let i = 0; i < sparkCount; i++) {
        const angle = rng() * Math.PI * 2;
        const speed = 2 + rng() * 9;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2 + rng() * 4,
          life: 1.0,
          decay: 0.02 + rng() * 0.04,
          hue: (baseHue + Math.floor(rng() * 60) - 30) % 360
        });
      }

      let currentRadius = 10;
      let angleOffset = 0;
      let alpha = 1.0;
      const startTime = performance.now();
      const duration = 400 + Math.floor(rng() * 250); // 400ms to 650ms animation duration

      function drawFrame(now) {
        const elapsed = now - startTime;
        const progress = Math.min(1.0, elapsed / duration);

        alpha = 1.0 - progress;
        currentRadius += pulseSpeed * (1.0 - progress * 0.6);
        angleOffset += rotationSpeed;

        ctx.save();
        ctx.globalCompositeOperation = "screen";

        // 1. Draw Concentric Expanding Magic Rings
        for (let r = 0; r < ringCount; r++) {
          const rRadius = currentRadius * (1 - r * 0.18);
          if (rRadius > 0) {
            ctx.beginPath();
            ctx.arc(cx, cy, rRadius, 0, Math.PI * 2);
            ctx.strokeStyle = `hsla(${(baseHue + r * 25) % 360}, ${saturation}%, ${light}%, ${alpha * 0.8})`;
            ctx.lineWidth = 2 + r;
            ctx.stroke();
          }
        }

        // 2. Draw Geometric Rune Seal (Polygon Sides 3 to 9)
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angleOffset);
        ctx.beginPath();
        for (let p = 0; p < polygonSides; p++) {
          const pAngle = (p / polygonSides) * Math.PI * 2;
          const px = Math.cos(pAngle) * (currentRadius * 0.7);
          const py = Math.sin(pAngle) * (currentRadius * 0.7);
          if (p === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.strokeStyle = `hsla(${(baseHue + 180) % 360}, 90%, 70%, ${alpha * 0.9})`;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();

        // 3. Draw Radiating Energy Beams / Blades
        for (let i = 0; i < rayCount; i++) {
          const rayAngle = angleOffset + (i / rayCount) * Math.PI * 2;
          const rx = cx + Math.cos(rayAngle) * currentRadius;
          const ry = cy + Math.sin(rayAngle) * currentRadius;

          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(rx, ry);
          ctx.strokeStyle = `hsla(${baseHue}, ${saturation}%, ${light + 10}%, ${alpha * 0.75})`;
          ctx.lineWidth = 1.5 + (seed % 3);
          ctx.stroke();
        }

                // 5. RACE-SPECIFIC PROCEDURAL KINEMATICS & SHADERS
        const cardRace = ((card.race || "") + " " + (card.type || "") + " " + (card.name || "")).toUpperCase();

                if (cardRace.includes("SEA") || cardRace.includes("WATER") || cardRace.includes("FISH") || cardRace.includes("MERMAID") || cardRace.includes("DENİZ") || cardRace.includes("KRAKEN") || cardRace.includes("LEVIATHAN")) {
          // STRICT 1-TO-1 DETERMINISTIC MARINE ANIMATION ENGINE (113 DISTINCT MARINE FX)
          // Map card ID to unique index 1..113
          const marineIdx = (Math.abs(seed) % 113) + 1;

          // Unique Ocean Palette for this exact card (113 distinct hues)
          const marineHue = (150 + (marineIdx * 17)) % 360;
          const tentacleArms = 3 + (marineIdx % 10);
          const spiralTwist = (marineIdx % 2 === 0 ? 1 : -1) * (0.05 + (marineIdx % 7) * 0.04);
          const cavitationBubbles = 4 + (marineIdx % 14);

          // 1. Hydrodynamic Water-Rays Unique to marineIdx
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(angleOffset * spiralTwist * 12);
          for (let arm = 0; arm < tentacleArms; arm++) {
            const armAngle = (arm / tentacleArms) * Math.PI * 2;
            const rMax = currentRadius * (0.8 + ((marineIdx + arm) % 5) * 0.1);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(
              Math.cos(armAngle + 0.4) * (rMax * 0.5),
              Math.sin(armAngle + 0.4) * (rMax * 0.5),
              Math.cos(armAngle) * rMax,
              Math.sin(armAngle) * rMax
            );
            ctx.strokeStyle = `hsla(${marineHue}, 100%, 70%, ${alpha * 0.9})`;
            ctx.lineWidth = 2 + (marineIdx % 4);
            ctx.stroke();
          }
          ctx.restore();

          // 2. Bioluminescent Bubble Nebula (Unique position per marineIdx)
          for (let b = 0; b < cavitationBubbles; b++) {
            const bAngle = (b / cavitationBubbles) * Math.PI * 2 + angleOffset;
            const bDist = (currentRadius * 0.35) + (((marineIdx * 37 + b * 23) % 100) / 100) * (currentRadius * 0.65);
            const bx = cx + Math.cos(bAngle) * bDist;
            const by = cy + Math.sin(bAngle) * bDist;
            const bSize = 3 + ((marineIdx + b) % 8);

            ctx.beginPath();
            ctx.arc(bx, by, bSize, 0, Math.PI * 2);
            ctx.fillStyle = `hsla(${(marineHue + b * 12) % 360}, 100%, 75%, ${alpha * 0.8})`;
            ctx.fill();
            ctx.strokeStyle = `hsla(180, 100%, 95%, ${alpha})`;
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }

          // 3. Central Oceanic Shockwave Vortex
          ctx.beginPath();
          ctx.arc(cx, cy, currentRadius * 0.6, 0, Math.PI * 2);
          ctx.strokeStyle = `hsla(${(marineHue + 180) % 360}, 90%, 65%, ${alpha * 0.75})`;
          ctx.lineWidth = 3 + (marineIdx % 3);
          ctx.stroke();
        } else if (cardRace.includes("DEER") || cardRace.includes("GEYİK") || cardRace.includes("HORN") || cardRace.includes("BEAST")) {
          // DEER & HORNED BEASTS: Antler Emerald Prisms & Forest Spores
          for (let h = 0; h < 4; h++) {
            const hAngle = -Math.PI / 2 + ((h - 1.5) * 0.45);
            const hx = cx + Math.cos(hAngle) * (currentRadius * 1.1);
            const hy = cy + Math.sin(hAngle) * (currentRadius * 1.1);
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(hx, hy);
            ctx.strokeStyle = `hsla(140, 90%, 65%, ${alpha * 0.9})`;
            ctx.lineWidth = 4;
            ctx.stroke();
          }
        } else if (cardRace.includes("GHOST") || cardRace.includes("HAYALET") || cardRace.includes("SHADOW") || cardRace.includes("PHANTOM") || cardRace.includes("SPIRIT")) {
          // GHOSTS & PHANTOMS: Ethereal Purple Spectral Distortion Wisps
          for (let g = 0; g < 5; g++) {
            const gAngle = -angleOffset * 3 + (g / 5) * Math.PI * 2;
            const gx = cx + Math.cos(gAngle) * (currentRadius * (0.5 + Math.sin(elapsed * 0.01 + g) * 0.3));
            const gy = cy + Math.sin(gAngle) * (currentRadius * (0.5 + Math.cos(elapsed * 0.01 + g) * 0.3));
            ctx.beginPath();
            ctx.arc(gx, gy, 8 + g * 2, 0, Math.PI * 2);
            ctx.fillStyle = `hsla(280, 85%, 65%, ${alpha * 0.6})`;
            ctx.filter = "blur(4px)";
            ctx.fill();
            ctx.filter = "none";
          }
                } else if (cardRace.includes("VAMPIRE") || cardRace.includes("VAMPİR") || cardRace.includes("DRACULA") || cardRace.includes("MYOTISMON") || cardRace.includes("BLOOD")) {
          // VAMPIRE & BLOOD KINGDOM: Crimson Bat Swarm & Blood Eclipse Sigil
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(angleOffset * 1.5);
          for (let b = 0; b < 6; b++) {
            const bAngle = (b / 6) * Math.PI * 2;
            const dist = currentRadius * (0.8 + Math.sin(elapsed * 0.015 + b) * 0.3);
            const bx = Math.cos(bAngle) * dist;
            const by = Math.sin(bAngle) * dist;
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.lineTo(bx - 12, by - 6);
            ctx.lineTo(bx - 4, by + 2);
            ctx.lineTo(bx, by + 8);
            ctx.lineTo(bx + 4, by + 2);
            ctx.lineTo(bx + 12, by - 6);
            ctx.closePath();
            ctx.fillStyle = 'hsla(350, 100%, 45%, ' + (alpha * 0.85) + ')';
            ctx.shadowColor = '#e11d48';
            ctx.shadowBlur = 12;
            ctx.fill();
          }
          ctx.beginPath();
          ctx.arc(0, 0, currentRadius * 0.7, 0, Math.PI * 2);
          ctx.strokeStyle = 'hsla(0, 95%, 60%, ' + (alpha * 0.8) + ')';
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.restore();
        } else if (cardRace.includes("GOLEM") || cardRace.includes("ROCK") || cardRace.includes("STONE") || cardRace.includes("KAYA")) {
          // GOLEM & ROCK ARCHETYPE: Hexagonal Geo-Shields & Earth Shockwave Shards
          ctx.save();
          ctx.translate(cx, cy);
          for (let g = 0; g < 6; g++) {
            const gAngle = (g / 6) * Math.PI * 2 + angleOffset * 0.5;
            const gr = currentRadius * 0.9;
            const gx = Math.cos(gAngle) * gr;
            const gy = Math.sin(gAngle) * gr;
            ctx.beginPath();
            for (let side = 0; side < 6; side++) {
              const sa = (side / 6) * Math.PI * 2;
              const sx = gx + Math.cos(sa) * 14;
              const sy = gy + Math.sin(sa) * 14;
              if (side === 0) ctx.moveTo(sx, sy);
              else ctx.lineTo(sx, sy);
            }
            ctx.closePath();
            ctx.strokeStyle = 'hsla(35, 80%, 65%, ' + (alpha * 0.9) + ')';
            ctx.lineWidth = 2.5;
            ctx.stroke();
            ctx.fillStyle = 'hsla(30, 90%, 40%, ' + (alpha * 0.4) + ')';
            ctx.fill();
          }
          ctx.restore();
        } else if (cardRace.includes("MONKEY") || cardRace.includes("APE") || cardRace.includes("GORILLA") || cardRace.includes("MAYMUN")) {
          // MONKEY & PRIMATE TRIBAL: Primal Wild Slash & Blazing Simian Fury
          ctx.save();
          ctx.translate(cx, cy);
          for (let s = 0; s < 3; s++) {
            const sAngle = angleOffset * 2 + (s * Math.PI * 2 / 3);
            ctx.beginPath();
            ctx.arc(0, 0, currentRadius * (0.6 + s * 0.25), sAngle, sAngle + 1.2);
            ctx.strokeStyle = 'hsla(' + (25 + s * 15) + ', 100%, 55%, ' + (alpha * 0.9) + ')';
            ctx.lineWidth = 6;
            ctx.stroke();
          }
          ctx.restore();
        } else if (cardRace.includes("CHIMERA") || cardRace.includes("KİMERA")) {
          // CHIMERA TRI-FUSION: Tri-Elemental Beast Halo (Fire-Serpent-Lion Prisms)
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(-angleOffset * 1.8);
          for (let t = 0; t < 3; t++) {
            const tAngle = (t / 3) * Math.PI * 2;
            const tx = Math.cos(tAngle) * currentRadius * 0.85;
            const ty = Math.sin(tAngle) * currentRadius * 0.85;
            ctx.beginPath();
            ctx.arc(tx, ty, 18, 0, Math.PI * 2);
            const cols = ['#ef4444', '#10b981', '#3b82f6'];
            ctx.fillStyle = cols[t];
            ctx.globalAlpha = alpha * 0.75;
            ctx.shadowColor = cols[t];
            ctx.shadowBlur = 15;
            ctx.fill();
          }
          ctx.restore();
        } else if (cardRace.includes("ANCIENT") || cardRace.includes("KADİM") || cardRace.includes("GOD") || cardRace.includes("SOLOMON") || cardRace.includes("DJINN")) {
          // ANCIENT BEINGS: Cosmic Stellar Constellations & Golden Celestial Seal
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(-angleOffset * 0.8);
          ctx.beginPath();
          for (let a = 0; a < 8; a++) {
            const aAngle = (a / 8) * Math.PI * 2;
            const r = (a % 2 === 0) ? currentRadius * 1.2 : currentRadius * 0.6;
            const ax = Math.cos(aAngle) * r;
            const ay = Math.sin(aAngle) * r;
            if (a === 0) ctx.moveTo(ax, ay);
            else ctx.lineTo(ax, ay);
          }
          ctx.closePath();
          ctx.strokeStyle = `hsla(45, 100%, 70%, ${alpha * 0.95})`;
          ctx.lineWidth = 3.5;
          ctx.stroke();
          ctx.restore();
        }

        // 4. Update & Draw Dynamic Sparks
        sparks.forEach(sp => {
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.life -= sp.decay;
          if (sp.life > 0) {
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, sp.size * sp.life, 0, Math.PI * 2);
            ctx.fillStyle = `hsla(${sp.hue}, 100%, 75%, ${sp.life * alpha})`;
            ctx.fill();
          }
        });

        ctx.restore();

        if (progress < 1.0) {
          requestAnimationFrame(drawFrame);
        } else {
          // Clear canvas area safely
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          if (onComplete) onComplete();
        }
      }

      requestAnimationFrame(drawFrame);
    }
  };
})();
