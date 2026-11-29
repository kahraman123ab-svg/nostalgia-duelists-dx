// ============================================================================
// NOSTALGIA DUELISTS DX — UNIVERSAL ANIME AUDIO & SOUND EFFECT BRIDGE
// One Piece Character Quotes + Toriko & Naruto BGM + Eyeshield 21 Stadium Chants
// ============================================================================

(function () {
  const AUDIO_ASSETS = {
    // One Piece Attack Voices
    op_luffy_atk: "assets/audio/voice_op_luffy_atk.mp3",
    op_zoro_atk: "assets/audio/voice_op_zoro_atk.mp3",
    op_sanji_atk: "assets/audio/voice_op_sanji_atk.mp3",
    op_ace_atk: "assets/audio/voice_op_ace_atk.mp3",
    op_brook_atk: "assets/audio/voice_op_brook_atk.mp3",

    // One Piece Hit / Damage Voices
    op_luffy_hit: "assets/audio/voice_op_luffy_hit.mp3",
    op_zoro_hit: "assets/audio/voice_op_zoro_hit.mp3",
    op_damage: "assets/audio/voice_op_damage.mp3",

    // Eyeshield 21 Stadium Cheers & Chants
    eyeshield_chant: "assets/audio/bgm_eyeshield_chant.mp3",
    hiruma_yaha: "assets/audio/sfx_hiruma_yaha.mp3",
    sena_ghostrun: "assets/audio/sfx_sena_ghostrun.mp3",

    // Sound FX
    haki_blast: "assets/audio/sfx_haki_blast.mp3",
    heavy_punch: "assets/audio/sfx_heavy_punch.mp3",
    blade_slash: "assets/audio/sfx_blade_slash.mp3",

    // Jenerik Müzikleri
    toriko_theme: "assets/audio/bgm_toriko_theme.mp3",
    naruto_theme: "assets/audio/bgm_naruto_theme.mp3"
  };

  const PLAYED_SOUNDS = new Map();

  function playClip(url, volume = 0.9) {
    try {
      const a = new Audio(url);
      a.volume = volume;
      a.play().catch(() => {});
      return a;
    } catch (e) {
      return null;
    }
  }

  const ANIME_AUDIO_ENGINE = {
    // 1. Play Specific One Piece Voice & SFX on Card Action
    onCardAttack(card) {
      if (!card) return;
      const name = (card.name_tr || card.name || card.name_en || "").toLowerCase();
      const uni = (card.universe || "").toLowerCase();

      // One Piece Character Voice Lines
      if (name.includes("luffy")) {
        playClip(AUDIO_ASSETS.op_luffy_atk, 1.0);
        setTimeout(() => playClip(AUDIO_ASSETS.heavy_punch, 0.8), 300);
      } else if (name.includes("zoro")) {
        playClip(AUDIO_ASSETS.op_zoro_atk, 1.0);
        setTimeout(() => playClip(AUDIO_ASSETS.blade_slash, 0.8), 350);
      } else if (name.includes("sanji")) {
        playClip(AUDIO_ASSETS.op_sanji_atk, 1.0);
        setTimeout(() => playClip(AUDIO_ASSETS.heavy_punch, 0.8), 300);
      } else if (name.includes("ace")) {
        playClip(AUDIO_ASSETS.op_ace_atk, 1.0);
      } else if (name.includes("brook")) {
        playClip(AUDIO_ASSETS.op_brook_atk, 1.0);
        playClip(AUDIO_ASSETS.haki_blast, 0.9);
      }

      // Eyeshield 21 Sound triggers
      if (name.includes("hiruma")) {
        playClip(AUDIO_ASSETS.hiruma_yaha, 1.0);
      } else if (name.includes("sena") && !name.includes("hiromi")) {
        playClip(AUDIO_ASSETS.sena_ghostrun, 1.0);
      }
    },

    // 2. Play One Piece Hit / Damage Voice
    onCardDamaged(card) {
      if (!card) return;
      const name = (card.name_tr || card.name || card.name_en || "").toLowerCase();
      if (name.includes("luffy")) {
        playClip(AUDIO_ASSETS.op_luffy_hit, 0.95);
      } else if (name.includes("zoro")) {
        playClip(AUDIO_ASSETS.op_zoro_hit, 0.95);
      } else if (name.includes("piece") || (card.universe && card.universe.toLowerCase().includes("piece"))) {
        playClip(AUDIO_ASSETS.op_damage, 0.9);
      }
    },

    // 3. Play Theme BGM / Stadium Cheer on Card Summon / Enter
    onCardEnter(card) {
      if (!card) return;
      const name = (card.name_tr || card.name || card.name_en || "").toLowerCase();
      const uni = (card.universe || "").toLowerCase();

      // Eyeshield 21 Stadium Crowd Chant
      if (uni.includes("eyeshield") || name.includes("sena") || name.includes("hiruma") || name.includes("kurita")) {
        console.log("[Audio Engine] Eyeshield 21 Detected! Playing Stadium Cheer!");
        playClip(AUDIO_ASSETS.eyeshield_chant, 1.0);
      }

      // Toriko Jenerik Müziği
      if (uni.includes("toriko") || name.includes("toriko") || name.includes("midora") || name.includes("ichiryu")) {
        console.log("[Audio Engine] Toriko Detected! Playing Toriko Theme BGM!");
        playClip(AUDIO_ASSETS.toriko_theme, 0.85);
      }

      // Naruto Jenerik Müziği
      if (uni.includes("naruto") || name.includes("naruto") || name.includes("kakashi") || name.includes("sasuke")) {
        console.log("[Audio Engine] Naruto Detected! Playing Naruto Battle Theme!");
        playClip(AUDIO_ASSETS.naruto_theme, 0.85);
      }
    }
  };

  window.UNIVERSAL_ANIME_AUDIO = ANIME_AUDIO_ENGINE;
  console.log("[Anime Audio Engine] One Piece Voices, Eyeshield Chants & Anime Openings Loaded!");
})();
