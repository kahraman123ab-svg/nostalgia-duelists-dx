// ============================================================================
// NOSTALGIA DUELISTS DX — FASHION FRAMES, SLEEVES & 1,000,000 HP COLOSSUS BOSS ENGINE
// 100% OFFLINE VERIFIED LOCAL ASSET BOSS POOL
// ============================================================================

(function () {
  const VERIFIED_LOCAL_BOSSES = [
  {
    "id": 140,
    "name": "The GiantDeityEmperor Alexander-Basileus X",
    "universe": "Battle Spirits",
    "art": "assets/cards_art/bs_the_giantdeityemperor_alexander_basileus_x.jpg",
    "atk": 18000,
    "hp": 1000000
  },
  {
    "id": 138,
    "name": "The GiantBeastEmperor Smidlord",
    "universe": "Battle Spirits",
    "art": "assets/cards_art/bs_the_giantbeastemperor_smidlord.jpg",
    "atk": 8000,
    "hp": 1000000
  },
  {
    "id": 207,
    "name": "The OceanEmperorGiantSoldier Atlaia-Golem",
    "universe": "Battle Spirits",
    "art": "assets/cards_art/bs_the_oceanemperorgiantsoldier_atlaia_golem.jpg",
    "atk": 12000,
    "hp": 1000000
  },
  {
    "id": 141,
    "name": "The GiantEmperor Alexander",
    "universe": "Battle Spirits",
    "art": "assets/cards_art/bs_the_giantemperor_alexander.jpg",
    "atk": 10000,
    "hp": 1000000
  },
  {
    "id": 997369,
    "name": "Remote Control Golem",
    "universe": "Force of Will",
    "art": "assets/cards_art/fow_remote_control_golem.jpg",
    "atk": 16000,
    "hp": 1000000
  },
  {
    "id": 997366,
    "name": "Gear Golem, the Magical Soldier",
    "universe": "Force of Will",
    "art": "assets/cards_art/fow_gear_golem.jpg",
    "atk": 8000,
    "hp": 1000000
  },
  {
    "id": 997367,
    "name": "Mirage Golem",
    "universe": "Force of Will",
    "art": "assets/cards_art/fow_mirage_golem.jpg",
    "atk": 7000,
    "hp": 1000000
  },
  {
    "id": 997368,
    "name": "Exploding Rock Golem",
    "universe": "Force of Will",
    "art": "assets/cards_art/fow_exploding_rock_golem.jpg",
    "atk": 6000,
    "hp": 1000000
  },
  {
    "id": 997375,
    "name": "VenomMyotismon",
    "universe": "DIGIMON",
    "art": "assets/cards_art/digi_venommyotismon_bt15.png",
    "atk": 16000,
    "hp": 1000000
  },
  {
    "id": 997376,
    "name": "MaloMyotismon",
    "universe": "DIGIMON",
    "art": "assets/cards_art/digi_malomyotismon_bt16.png",
    "atk": 18000,
    "hp": 1000000
  },
  {
    "id": 997377,
    "name": "GrandDracmon",
    "universe": "DIGIMON",
    "art": "assets/cards_art/digi_granddracmon_bt23.png",
    "atk": 17500,
    "hp": 1000000
  },
  {
    "id": "digi_io_bt23_070",
    "name": "Belphemon (X Antibody)",
    "universe": "DIGIMON",
    "art": "assets/cards_art/digimon_official/BT23-070.webp",
    "atk": 5000,
    "hp": 1000000
  },
  {
    "id": 997385,
    "name": "Great Pirate, Captain Kaido",
    "universe": "Future Card Buddyfight",
    "art": "assets/cards_art/bf_captain_kaido.png",
    "atk": 5000,
    "hp": 1000000
  },
  {
    "id": 384,
    "name": "Ice Emperor, Thrudgelmir",
    "universe": "Future Card Buddyfight",
    "art": "assets/cards_art/bf_ice_emperor_thrudgelmir.jpg",
    "atk": 6000,
    "hp": 1000000
  },
  {
    "id": "poke_base2_11",
    "name": "Snorlax",
    "universe": "POKEMON",
    "art": "assets/cards_art/pokemon/poke_base2_11.png",
    "atk": 3000,
    "hp": 1000000
  },
  {
    "id": "poke_sma_sv26",
    "name": "Guzzlord",
    "universe": "POKEMON",
    "art": "assets/cards_art/pokemon/poke_sma_sv26.png",
    "atk": 16000,
    "hp": 1000000
  },
  {
    "id": 950004,
    "name": "Erza Scarlet (Titania • Requip Queen)",
    "universe": "Fairy Tail",
    "art": "assets/cards_art/fairy_tail_erza_scarlet.webp",
    "atk": 24000,
    "hp": 1000000
  },
  {
    "id": 950009,
    "name": "Elfman Strauss (Beast Soul • Muscle Titan)",
    "universe": "Fairy Tail",
    "art": "assets/cards_art/fairy_tail_elfman_strauss.webp",
    "atk": 9000,
    "hp": 1000000
  },
  {
    "id": "toriko_ua68_giant_parasite",
    "name": "Coco - UA68_Giant_Parasite (Poison Master / Poison Rifle)",
    "universe": "Toriko TCG (Carddass & Miracle Battle)",
    "art": "assets/cards_art/toriko/UA68_Giant_Parasite.webp",
    "atk": 11500,
    "hp": 1000000
  }
];

  const FASHION_FRAMES = [
    {
      id: "frame_gold_stitch",
      name_tr: "Altın Dikişli Asil Kenarlık",
      name_en: "Gold Stitch Luxury Frame",
      desc_tr: "Haute Couture podyum ustalarının altın iplikle ördüğü lüks dikişli kart çerçevesi.",
      desc_en: "Luxury golden thread tailored borders from elite couture ateliers.",
      cost: 500,
      cssClass: "frame-gold-stitch",
      previewColor: "linear-gradient(135deg, #d4af37, #fef08a)"
    },
    {
      id: "frame_silk_texture",
      name_tr: "İpek Dokulu Zarafet Çerçevesi",
      name_en: "Silk Texture Velvet Frame",
      desc_tr: "Pürüzsüz kraliyet ipeği dokulu, ışıkta parıldayan kadife kart kenarlığı.",
      desc_en: "Silky royal velvet texture reflecting subtle stage lights.",
      cost: 650,
      cssClass: "frame-silk-texture",
      previewColor: "linear-gradient(135deg, #9333ea, #c084fc)"
    },
    {
      id: "frame_lace_embroidery",
      name_tr: "Dantel İşlemeli Vintage Çerçeve",
      name_en: "Lace Embroidery Vintage Frame",
      desc_tr: "Zarif beyaz gotik dantel işlemeleriyle süslenmiş romantik haute couture çerçeve.",
      desc_en: "Intricate vintage white gothic lace embroidery for timeless elegance.",
      cost: 800,
      cssClass: "frame-lace-embroidery",
      previewColor: "linear-gradient(135deg, #f8fafc, #cbd5e1)"
    },
    {
      id: "frame_snakeskin_leather",
      name_tr: "Yılan Derisi Egzotik Kenarlık",
      name_en: "Snakeskin Exotic Leather Frame",
      desc_tr: "Egzotik yeşil yılan derisi pulları ve zümrüt ışıltılı podyum çerçevesi.",
      desc_en: "Exotic embossed snakeskin scales with subtle emerald gloss.",
      cost: 950,
      cssClass: "frame-snakeskin-leather",
      previewColor: "linear-gradient(135deg, #065f46, #10b981)"
    },
    {
      id: "frame_holo_foil",
      name_tr: "Gökkuşağı Hologram Folyo Çerçeve",
      name_en: "Rainbow Hologram Foil Frame",
      desc_tr: "3D prizmatik gökkuşağı folyo kaplama; kart eğildikçe spektral parlamalar saçar.",
      desc_en: "Prismatic spectral rainbow holo foil shifting with device orientation.",
      cost: 1200,
      cssClass: "frame-holo-foil",
      previewColor: "linear-gradient(135deg, #ec4899, #8b5cf6, #3b82f6, #10b981)"
    }
  ];

  const FASHION_SLEEVES = [
    {
      id: "sleeve_classic_bf",
      name_tr: "Standart Buddyfight Arkalığı",
      name_en: "Standard Buddyfight Sleeve",
      desc_tr: "Klasik altın mühürlü Buddyfight kart arkalığı.",
      desc_en: "Classic official golden crest Buddyfight cardback.",
      cost: 0,
      art: "assets/playmat/bf_cardback.webp"
    },
    {
      id: "sleeve_marine_anchor",
      name_tr: "⚓ One Piece Denizci Çapası Arkalığı",
      name_en: "One Piece Marine Anchor Sleeve",
      desc_tr: "Büyük Donanma Çapası ve altın madalyon işlemeli resmi One Piece kart arkalığı.",
      desc_en: "Grand Marine Anchor & gilded crest official sleeve.",
      cost: 450,
      art: "assets/playmat/cardback_marine_anchor.webp"
    },
    {
      id: "sleeve_toriko_gourmet",
      name_tr: "🍖 Toriko Gurme Avcısı Bıçak & Çatal Arkalığı",
      name_en: "Toriko Gourmet Hunter Sleeve",
      desc_tr: "Kızıl kadife zemin üzerine altın mühürlü Gurme Çatal & Bıçak kart arkalığı.",
      desc_en: "Gourmet Hunter crossed cutlery emblem on crimson velvet backing.",
      cost: 550,
      art: "assets/playmat/cardback_toriko_gourmet.webp"
    },
    {
      id: "sleeve_eyeshield21",
      name_tr: "🏈 Eyeshield 21 Deimon Devil Bats Arkalığı",
      name_en: "Eyeshield 21 Devil Bats Sleeve",
      desc_tr: "Zümrüt çim sahası ve Devil Bats kask amblemli dinamik kart arkalığı.",
      desc_en: "Deimon Devil Bats stadium turf & golden horned emblem sleeve.",
      cost: 550,
      art: "assets/playmat/cardback_eyeshield21.webp"
    }
  ];

  window.FASHION_ENGINE = {
    frames: FASHION_FRAMES,
    sleeves: FASHION_SLEEVES,
    bosses: VERIFIED_LOCAL_BOSSES,

    getActiveFrame() {
      const s = window.APP_STATE ? window.APP_STATE.settings : null;
      return (s && s.activeFrame) || "frame_gold_stitch";
    },

    getActiveSleeveArt() {
      const s = window.APP_STATE ? window.APP_STATE.settings : null;
      let activeId = (s && s.activeSleeve) || (window.STORE && window.STORE.activeSleeve) || "Sleeve1.png";
      
      // Direct asset path
      if (typeof activeId === "string" && (activeId.startsWith("assets/") || activeId.endsWith(".png") || activeId.endsWith(".webp"))) {
        return activeId.startsWith("assets/") ? activeId : "assets/sleeves/" + activeId;
      }
      
      if (window.BUDDYFIGHT_SLEEVE_GALLERY) {
        const bfFound = window.BUDDYFIGHT_SLEEVE_GALLERY.find(sl => sl.id === activeId || sl.file === activeId);
        if (bfFound && bfFound.art) return bfFound.art;
      }
      return "assets/sleeves/Sleeve1.png";
    },

    equipFrame(frameId) {
      if (!window.APP_STATE.settings) window.APP_STATE.settings = {};
      window.APP_STATE.settings.activeFrame = frameId;
      if (window.STORE) window.STORE.save();
      if (window.AUDIO) window.AUDIO.sfx("click");
      if (window.UI_DUEL && document.getElementById("duel-screen")) {
        window.UI_DUEL.render();
      }
    },

    equipSleeve(sleeveId) {
      if (!window.APP_STATE.settings) window.APP_STATE.settings = {};
      window.APP_STATE.settings.activeSleeve = sleeveId;
      if (window.STORE) window.STORE.save();
      if (window.AUDIO) window.AUDIO.sfx("click");
      if (window.UI_DUEL && document.getElementById("duel-screen")) {
        window.UI_DUEL.render();
      }
    },

    buyItem(type, id, cost) {
      const S = window.APP_STATE;
      if (!S.unlockedCosmetics) S.unlockedCosmetics = { frames: ["frame_gold_stitch"], sleeves: ["sleeve_classic_bf"] };
      const arr = type === "frame" ? S.unlockedCosmetics.frames : S.unlockedCosmetics.sleeves;
      if (arr.includes(id)) {
        if (type === "frame") this.equipFrame(id);
        else this.equipSleeve(id);
        return;
      }
      if (S.gold < cost) {
        if (window.AUDIO) window.AUDIO.sfx("error");
        alert("Yetersiz Altın! (Gereken: " + cost + " Altın)");
        return;
      }
      S.gold -= cost;
      arr.push(id);
      if (type === "frame") this.equipFrame(id);
      else this.equipSleeve(id);
      if (window.AUDIO) window.AUDIO.sfx("pack");
      if (window.STORE) window.STORE.save();
      if (window.APP) window.APP.updateTopBar();
    },

    // =========================================================================
    // 1,000,000 HP COLOSSUS BOSS AWAKENING LOGIC
    // =========================================================================
    checkColossusBossAwakening(duel) {
      if (!duel || duel.winner || duel.colossusBossAwakened) return;
      if (duel.sides && duel.sides.ai && duel.sides.ai.hp <= 0) {
        // Pick an authentic, 100% local verified boss card!
        const bPick = VERIFIED_LOCAL_BOSSES[Math.floor(Math.random() * VERIFIED_LOCAL_BOSSES.length)] || VERIFIED_LOCAL_BOSSES[0];
        
        duel.colossusBossAwakened = true;
        duel.sides.ai.hp = 1000000;
        duel.sides.ai.maxHp = 1000000;
        duel.activeColossusBoss = bPick;
        
        // Grant Player 50 Cores to freely summon their strongest dream cards!
        if (duel.sides.player) {
          duel.sides.player.cores = 50;
          duel.sides.player.maxCores = 50;
        }

        // Spawn Cinematic Colossus Banner & SFX
        this.triggerColossusCinematic(duel, bPick);
      }
    },

    triggerColossusCinematic(duel, boss) {
      if (window.AUDIO) {
        window.AUDIO.sfx("smash");
        if (window.AUDIO.playBgm) window.AUDIO.playBgm("bgm_cb_boss");
      }

      const bName = boss ? boss.name : "COLOSSUS BEHEMOTH";
      const bUniv = boss ? boss.universe : "MULTIVERSE TITAN";
      const bArt = boss ? boss.art : "";

      const overlay = document.createElement("div");
      overlay.className = "colossus-boss-awakening-overlay";
      overlay.style = `
        position: fixed; inset: 0; z-index: 1000000; pointer-events: none;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        background: radial-gradient(circle, rgba(153, 27, 27, 0.88) 0%, rgba(0,0,0,0.96) 85%);
        animation: colossusFadeIn 0.5s ease-out forwards;
      `;
      overlay.innerHTML = `
        <div style="font-size: 46px; font-weight: 900; color: #ef4444; text-shadow: 0 0 35px #dc2626; letter-spacing: 4px; text-transform: uppercase; text-align: center;">
          ⚠️ KADİM TITAN UYANDI! ⚠️
        </div>
        ${bArt ? `<img src="${bArt}" style="width: 140px; height: 195px; object-fit: cover; border-radius: 12px; border: 3px solid #fef08a; box-shadow: 0 0 30px #ef4444; margin: 15px 0;">` : ""}
        <div style="font-size: 26px; font-weight: 800; color: #fef08a; text-shadow: 0 0 20px #eab308; text-align: center;">
          ${bName}
        </div>
        <div style="font-size: 16px; font-weight: 700; color: #cbd5e1; margin-top: 4px;">
          [${bUniv}] • 1.000.000 CAN!
        </div>
        <div style="font-size: 17px; font-weight: 700; color: #38bdf8; text-shadow: 0 0 15px #0284c7; margin-top: 14px; background: rgba(0,0,0,0.7); padding: 8px 24px; border-radius: 30px; border: 2px solid #38bdf8;">
          ✨ OYUNCUYA 50 CORE VERİLDİ! EFSANEVİ KARTLARINI ÇAĞIR! ✨
        </div>
      `;
      document.body.appendChild(overlay);
      setTimeout(() => {
        overlay.style.animation = "colossusFadeOut 0.8s ease-in forwards";
        setTimeout(() => overlay.remove(), 800);
      }, 3600);

      // Re-render duel to show 1,000,000 HP and 50 Cores
      if (window.UI_DUEL && window.UI_DUEL.render) {
        window.UI_DUEL.render();
      }
    }
  };
})();
