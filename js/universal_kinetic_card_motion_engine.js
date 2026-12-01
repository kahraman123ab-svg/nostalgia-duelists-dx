// ============================================================================
// NOSTALGIA DUELISTS DX — AUTHENTIC CONNECTED BATTLERS 1:1 PHYSICAL MOTION ENGINE
// Draw, Summon Glide, 90° Exhaust (Yan Yatma), Attack Lunge, Block, Shatter (Kırılma)
// 130.000 Kart İçin Öngörülebilir, Fizik Tabanlı Birebir Hareket ve Kural Motoru
// ============================================================================

(function () {
  const KINETIC_PHYSICS = {
    // 1. KART ÇEKME (DRAW ANIMATION): Desteden ele süzülerek gelme
    animateDraw(cardEl, onComplete) {
      if (!cardEl) { if (onComplete) onComplete(); return; }
      cardEl.style.transition = "none";
      cardEl.style.transform = "translate3d(-180px, -240px, 0) scale(0.4) rotateZ(-25deg)";
      cardEl.style.opacity = "0.2";
      
      requestAnimationFrame(() => {
        cardEl.style.transition = "all 0.35s cubic-bezier(0.18, 0.89, 0.32, 1.28)";
        cardEl.style.transform = "translate3d(0, 0, 0) scale(1) rotateZ(0deg)";
        cardEl.style.opacity = "1";
        setTimeout(() => { if (onComplete) onComplete(); }, 350);
      });
    },

    // 2. SAHAYA SÜRME (SUMMON GLIDE): Elden playmat üzerine kayarak inme ve core parlama
    animateSummon(cardEl, onComplete) {
      if (!cardEl) { if (onComplete) onComplete(); return; }
      cardEl.style.transition = "none";
      cardEl.style.transform = "perspective(650px) translateY(80px) scale(0.6) rotateX(45deg)";
      cardEl.style.opacity = "0.3";

      requestAnimationFrame(() => {
        cardEl.style.transition = "all 0.32s cubic-bezier(0.15, 0.9, 0.3, 1.2)";
        cardEl.style.transform = "perspective(650px) rotateX(14deg) translateY(0) scale(1)";
        cardEl.style.opacity = "1";
        cardEl.style.boxShadow = "0 0 35px #00e5ff, 0 10px 25px rgba(0,0,0,0.9)";
        
        setTimeout(() => {
          cardEl.style.boxShadow = "";
          if (onComplete) onComplete();
        }, 330);
      });
    },

    // 3. YAN YATMA / YORULMA (90° EXHAUST): Connected Battlers Saldırı Sonrası Duruşu
    setExhausted(cardEl, isExhausted) {
      if (!cardEl) return;
      cardEl.style.transition = "transform 0.28s cubic-bezier(0.2, 0.8, 0.2, 1)";
      if (isExhausted) {
        cardEl.classList.add("is-exhausted-90");
        cardEl.style.transform = "perspective(650px) rotateX(14deg) rotateZ(90deg) scale(0.92)";
        cardEl.style.filter = "brightness(0.75)";
      } else {
        cardEl.classList.remove("is-exhausted-90");
        cardEl.style.transform = "perspective(650px) rotateX(14deg) rotateZ(0deg) scale(1)";
        cardEl.style.filter = "none";
      }
    },

    // 4. ATAK SALDIRI HAREKETİ (ATTACK LUNGE & SHAKE): İleri fırlayıp hedefe vurma
    animateAttack(attackerEl, targetEl, onImpact, onComplete) {
      if (!attackerEl || !targetEl) {
        if (onImpact) onImpact();
        if (onComplete) onComplete();
        return;
      }

      const aRect = attackerEl.getBoundingClientRect();
      const tRect = targetEl.getBoundingClientRect();
      const dx = tRect.left - aRect.left;
      const dy = tRect.top - aRect.top;

      // A. Geriye gerilme (Windup)
      attackerEl.style.transition = "transform 0.14s ease-out";
      attackerEl.style.transform = "perspective(650px) translateY(18px) scale(0.95)";
      attackerEl.style.zIndex = "999";

      setTimeout(() => {
        // B. İleri hızlı fırlama (Lunge)
        attackerEl.style.transition = "transform 0.18s cubic-bezier(0.1, 0.9, 0.2, 1.3)";
        attackerEl.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1.15) rotateZ(5deg)`;
        attackerEl.style.boxShadow = "0 0 45px #fbbf24";

        setTimeout(() => {
          // C. Hedefe Çarpma (Impact & Shake)
          if (onImpact) onImpact();
          
          targetEl.style.transition = "transform 0.08s ease, filter 0.08s ease";
          targetEl.style.transform = "scale(0.88) translateY(-10px)";
          targetEl.style.filter = "brightness(2) contrast(1.5) drop-shadow(0 0 25px #ef4444)";

          // Saha Titremesi (Camera Shake)
          const board = document.querySelector(".bsc-arena-root") || document.body;
          // board shake disabled
          

          setTimeout(() => {
            targetEl.style.transform = "none";
            targetEl.style.filter = "none";

            // D. Geri Yerine Dönme ve 90° Yan Yatma (Exhaust)
            attackerEl.style.transition = "all 0.25s ease-out";
            attackerEl.style.transform = "perspective(650px) rotateX(14deg) rotateZ(90deg) scale(0.92)";
            attackerEl.style.boxShadow = "";
            attackerEl.style.zIndex = "";
            attackerEl.style.filter = "brightness(0.75)";

            setTimeout(() => {
              if (onComplete) onComplete();
            }, 250);
          }, 120);
        }, 180);
      }, 140);
    },

    // 5. BLOK (BLOCK INTERCEPT): Savunmacının araya girip kalkan açması
    animateBlock(blockerEl, attackerEl, onComplete) {
      if (!blockerEl || !attackerEl) { if (onComplete) onComplete(); return; }
      
      const bRect = blockerEl.getBoundingClientRect();
      const aRect = attackerEl.getBoundingClientRect();
      const midX = (aRect.left - bRect.left) * 0.5;
      const midY = (aRect.top - bRect.top) * 0.5;

      blockerEl.style.transition = "transform 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)";
      blockerEl.style.transform = `translate3d(${midX}px, ${midY}px, 0) scale(1.12)`;
      blockerEl.style.boxShadow = "0 0 35px #00e5ff";
      blockerEl.style.zIndex = "990";

      setTimeout(() => {
        blockerEl.style.transition = "transform 0.2s ease-out";
        blockerEl.style.transform = "perspective(650px) rotateX(14deg) rotateZ(90deg) scale(0.92)";
        blockerEl.style.boxShadow = "";
        blockerEl.style.zIndex = "";
        blockerEl.style.filter = "brightness(0.75)";
        if (onComplete) onComplete();
      }, 350);
    },

    // 6. KIRILMA / YOK OLMA (SHATTER TO TRASH): Connected Battlers Işık Parçalanması
    animateShatter(cardEl, onComplete) {
      if (!cardEl) { if (onComplete) onComplete(); return; }
      
      cardEl.style.transition = "all 0.35s cubic-bezier(0.25, 1, 0.5, 1)";
      cardEl.style.transform = "perspective(650px) scale(1.3) rotateZ(15deg) translateY(-25px)";
      cardEl.style.filter = "brightness(3) contrast(2)";
      cardEl.style.opacity = "0";

      // Kırılma Işık Patlaması DOM Efekti
      const rect = cardEl.getBoundingClientRect();
      const burst = document.createElement("div");
      burst.style.cssText = `
        position: fixed; left: ${rect.left + rect.width/2}px; top: ${rect.top + rect.height/2}px;
        width: 10px; height: 10px; border-radius: 50%;
        background: #fff; box-shadow: 0 0 50px 30px #00e5ff, 0 0 80px 50px #ef4444;
        pointer-events: none; z-index: 99999; transform: translate(-50%, -50%);
        transition: all 0.38s ease-out;
      `;
      document.body.appendChild(burst);

      requestAnimationFrame(() => {
        burst.style.opacity = "0";
        burst.style.transform = "translate(-50%, -50%) scale(8)";
        setTimeout(() => burst.remove(), 400);
      });

      setTimeout(() => {
        cardEl.style.display = "none";
        if (onComplete) onComplete();
      }, 360);
    }
  };

  window.KINETIC_PHYSICS = KINETIC_PHYSICS;
})();
