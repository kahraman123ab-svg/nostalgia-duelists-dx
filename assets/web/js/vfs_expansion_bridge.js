// ============================================================================
// NOSTALGIA DUELISTS DX — VIRTUAL FILE SYSTEM (VFS) EXPANSION PACK BRIDGE
// Protocol A: Connects external .pack DLC files from /Download/ into the runtime
// ============================================================================
(function () {
  const PACK_STORAGE_KEY = "nostalgia_dx_installed_packs";
  const VFS_REGISTRY = {
    installedPacks: [],
    virtualCards: [],
    customArtMap: {}
  };

  // 1. Initialize installed packs from memory
  try {
    const saved = localStorage.getItem(PACK_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      VFS_REGISTRY.installedPacks = parsed.packs || [];
      console.log(`[VFS Bridge] Restored ${VFS_REGISTRY.installedPacks.length} expansion packs.`);
    }
  } catch (e) {}

  // 2. Mount an expansion pack payload (.pack / .json)
  function mountExpansionPack(packData) {
    if (!packData || !packData.packId) return false;
    
    // Check if already mounted
    const existingIdx = VFS_REGISTRY.installedPacks.findIndex(p => p.packId === packData.packId);
    if (existingIdx >= 0) {
      VFS_REGISTRY.installedPacks[existingIdx] = {
        packId: packData.packId,
        title: packData.title || packData.packId,
        version: packData.version || "1.0",
        cardCount: (packData.cards || []).length,
        mountedAt: Date.now()
      };
    } else {
      VFS_REGISTRY.installedPacks.push({
        packId: packData.packId,
        title: packData.title || packData.packId,
        version: packData.version || "1.0",
        cardCount: (packData.cards || []).length,
        mountedAt: Date.now()
      });
    }

    // Inject cards into active runtime engine
    if (Array.isArray(packData.cards) && packData.cards.length > 0) {
      if (!window.CARDS) window.CARDS = [];
      const currentIds = new Set(window.CARDS.map(c => c.id));
      let newlyInjected = 0;
      
      for (const card of packData.cards) {
        if (!currentIds.has(card.id)) {
          window.CARDS.push(card);
          currentIds.add(card.id);
          newlyInjected++;
        }
      }
      console.log(`[VFS Bridge] Successfully mounted ${packData.packId}! (+${newlyInjected} cards active).`);
    }

    // Save pack registry to persistent storage
    try {
      localStorage.setItem(PACK_STORAGE_KEY, JSON.stringify({ packs: VFS_REGISTRY.installedPacks }));
    } catch (e) {}

    // Show in-game notification
    if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx("summon_legendary");
    showMountToast(`🎉 ${packData.title || packData.packId} Başarıyla Bağlandı!`);
    return true;
  }

  function showMountToast(msg) {
    const toast = document.createElement("div");
    toast.style.cssText = `
      position: fixed; top: 18px; left: 50%; transform: translateX(-50%);
      background: linear-gradient(135deg, #059669, #10b981); color: #ffffff;
      padding: 10px 22px; border-radius: 25px; font-weight: bold; font-size: 13px;
      box-shadow: 0 8px 25px rgba(16, 185, 129, 0.6); z-index: 999999;
      animation: toastSlideDown 0.4s ease-out; pointer-events: none;
    `;
    toast.innerText = msg;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transition = "opacity 0.5s ease";
      setTimeout(() => toast.remove(), 500);
    }, 2800);
  }

  // 3. Auto File Drop / File Picker Scanner for Oppo / Android 15
  function openPackFilePicker() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".pack,.json,.dat";
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const packData = JSON.parse(evt.target.result);
          mountExpansionPack(packData);
        } catch (err) {
          alert("Paket okunamadı veya format geçersiz!");
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }

  window.VFS_EXPANSION_BRIDGE = {
    registry: VFS_REGISTRY,
    mountExpansionPack,
    openPackFilePicker
  };

  console.log("VFS Expansion Bridge initialized for Android 15 & Oppo A38!");
})();
