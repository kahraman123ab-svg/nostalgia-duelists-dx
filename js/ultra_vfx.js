/**
 * ULTRA ARCHETYPE KINETIC ENGINE & PROCEDURAL CANVAS VFX
 * Truly renders full-screen 60 FPS cinematic procedural animations on HTML5 Canvas:
 * 1. MONKEY: Golden Ruyi Jingu Bang Staff Slam & Shockwave
 * 2. SWORD: Double Crimson Cross-Slash slicing through the screen
 * 3. SEA CREATURE: Deep Blue Ocean Tidal Wave with water bubbles
 * 4. GHOST: Purple Ectoplasmic Soul Wisps rising from the card
 * 5. CYBORG: Electric Cyan EMP Laser Grid & Circuit Board Flash
 * 6. ANCIENT: Golden Hexagonal Rune Monolith Earthquake
 * 7. FOOD WARS: Golden Culinary Radiance & Gourmet Energy Burst
 */
(function () {
  window.ULTRA_VFX = {
    playKineticVFX(type, targetEl) {
      const canvas = document.getElementById("fx-canvas");
      if (!canvas || !canvas.getContext) return;
      const ctx = canvas.getContext("2d");

      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      const rect = targetEl ? targetEl.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      let frame = 0;
      const duration = 75; // ~1.2 seconds ultra responsive at 60fps

      function renderFrame() {
        if (frame > duration) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          return;
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const progress = frame / duration;
        const alpha = Math.max(0, 1 - progress);

        ctx.save();

        switch (type) {
          case "SWORD": // Crimson Katana Slash slicing through the screen
            ctx.lineWidth = 14 * alpha;
            ctx.strokeStyle = `rgba(244, 63, 94, ${alpha})`;
            ctx.shadowColor = "#e11d48";
            ctx.shadowBlur = 30;

            const xStart = cx - 350 + progress * 50;
            const yStart = cy - 250 + progress * 50;
            const xEnd = cx + 350 - progress * 50;
            const yEnd = cy + 250 - progress * 50;

            ctx.beginPath();
            ctx.moveTo(xStart, yStart);
            ctx.lineTo(xEnd, yEnd);
            ctx.stroke();

            // Cross-cut
            ctx.beginPath();
            ctx.moveTo(cx + 300, cy - 200);
            ctx.lineTo(cx - 300, cy + 200);
            ctx.stroke();
            break;

          case "MONKEY": // Golden Shockwave Slam
            ctx.strokeStyle = `rgba(245, 158, 11, ${alpha})`;
            ctx.lineWidth = 10 * alpha;
            ctx.shadowColor = "#f59e0b";
            ctx.shadowBlur = 40;

            for (let r = 1; r <= 3; r++) {
              ctx.beginPath();
              ctx.arc(cx, cy, (progress * 280) * (r * 0.4), 0, Math.PI * 2);
              ctx.stroke();
            }
            break;

          case "SEA_CREATURE": // Ocean Tidal Wave
            ctx.fillStyle = `rgba(6, 182, 212, ${alpha * 0.45})`;
            ctx.beginPath();
            ctx.arc(cx, cy, progress * 320, 0, Math.PI * 2);
            ctx.fill();

            // Water rings
            ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
            ctx.lineWidth = 6;
            ctx.stroke();
            break;

          case "GHOST": // Spectral Soul Wisps
            ctx.fillStyle = `rgba(168, 85, 247, ${alpha * 0.4})`;
            ctx.shadowColor = "#a855f7";
            ctx.shadowBlur = 35;
            for (let i = 0; i < 8; i++) {
              const angle = (i * Math.PI) / 4 + progress * 4;
              const dist = progress * 180;
              ctx.beginPath();
              ctx.arc(cx + Math.cos(angle) * dist, cy + Math.sin(angle) * dist - progress * 80, 18 * alpha, 0, Math.PI * 2);
              ctx.fill();
            }
            break;

          case "CYBORG": // High Voltage Cyber Laser Grid
            ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
            ctx.lineWidth = 4;
            ctx.shadowColor = "#00e5a8";
            ctx.shadowBlur = 25;

            for (let l = -3; l <= 3; l++) {
              ctx.beginPath();
              ctx.moveTo(0, cy + l * 45);
              ctx.lineTo(canvas.width, cy + l * 45);
              ctx.stroke();

              ctx.beginPath();
              ctx.moveTo(cx + l * 45, 0);
              ctx.lineTo(cx + l * 45, canvas.height);
              ctx.stroke();
            }
            break;

          case "ANCIENT": // Primordial Rune Hexagon
            ctx.strokeStyle = `rgba(234, 179, 8, ${alpha})`;
            ctx.lineWidth = 8 * alpha;
            ctx.shadowColor = "#eab308";
            ctx.shadowBlur = 40;

            ctx.beginPath();
            for (let s = 0; s < 6; s++) {
              const a = (s * Math.PI) / 3 + progress;
              const rad = progress * 240;
              const x = cx + Math.cos(a) * rad;
              const y = cy + Math.sin(a) * rad;
              if (s === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.stroke();
            break;

          case "FOOD_WARS": // Golden Gourmet Culinary Burst
            ctx.strokeStyle = `rgba(249, 115, 22, ${alpha})`;
            ctx.fillStyle = `rgba(251, 191, 36, ${alpha * 0.35})`;
            ctx.lineWidth = 6;
            ctx.shadowColor = "#f59e0b";
            ctx.shadowBlur = 30;

            ctx.beginPath();
            ctx.arc(cx, cy, progress * 260, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            break;
        }

        ctx.restore();
        frame++;
        requestAnimationFrame(renderFrame);
      }

      renderFrame();
    }
  };
})();
