// ============================================================================
// NOSTALGIA DUELISTS DX — LIVE BATTLE JUKEBOX & FLOATING MUSIC SELECTOR
// Arenada müzikleri tek dokunuşla değiştiren kalıcı ekran düğmesi
// ============================================================================

(function () {
  function switchTrack() {
    if (window.AUDIO && typeof window.AUDIO.nextBgmTrack === "function") {
      const nextMeta = window.AUDIO.nextBgmTrack();
      const label = nextMeta ? nextMeta.label : "Sıradaki Parça";
      showMusicToast(`🎵 Çalıyor: ${label}`);
      updateBtnUI(label);
    }
  }

  function updateBtnUI(label) {
    const btn = document.getElementById("arena-floating-music-btn");
    if (btn) {
      const shortName = label.split("•")[1] ? label.split("•")[1].trim() : label;
      btn.innerHTML = `🎵 <span>${shortName}</span> ⏭️`;
    }
  }

  function showMusicToast(msg) {
    let toast = document.getElementById("music-toast-popup");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "music-toast-popup";
      toast.style.cssText = `
        position: fixed; top: 12px; right: 12px;
        background: linear-gradient(135deg, #1e1b4b, #312e81); color: #fbbf24;
        border: 2px solid #fbbf24; border-radius: 14px;
        padding: 8px 16px; font-weight: 900; font-size: 13px;
        box-shadow: 0 4px 25px rgba(0,0,0,0.8); z-index: 9999999;
        pointer-events: none; transition: all 0.3s ease; opacity: 0;
      `;
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.style.opacity = "1";
    toast.style.transform = "translateY(0)";
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(-10px)";
    }, 2200);
  }

  function createFloatingButton() {
    if (document.getElementById("arena-floating-music-btn")) return;
    const btn = document.createElement("button");
    btn.id = "arena-floating-music-btn";
    btn.style.cssText = `
      position: fixed; top: 12px; left: 12px;
      z-index: 999999; background: linear-gradient(135deg, #f59e0b, #d97706);
      color: #000; border: 2px solid #fff; border-radius: 20px;
      padding: 6px 14px; font-weight: 900; font-size: 12px;
      cursor: pointer; box-shadow: 0 4px 15px rgba(0,0,0,0.6);
      display: flex; align-items: center; gap: 6px;
    `;
    btn.innerHTML = `🎵 <span>Müzik Değiştir</span> ⏭️`;
    btn.onclick = (e) => {
      e.preventDefault();
      switchTrack();
    };
    document.body.appendChild(btn);
  }

  window.BATTLE_JUKEBOX = {
    switchTrack,
    createFloatingButton
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", createFloatingButton);
  } else {
    createFloatingButton();
  }
})();
