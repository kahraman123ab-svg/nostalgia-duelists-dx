// Official Battle Spirits CrossOver (2024) & Connected Battlers (2022) OST Player
(function () {
  const TRACK_FILES = {
        beyblade_suzaku: { src: 'assets/audio/bgm_beyblade_suzaku_dranzer.mp3', label: '🌪️ Beyblade • Suzaku Dranzer Yadoru' },
    beyblade_kai:    { src: 'assets/audio/bgm_beyblade_dranzer_kai.mp3',    label: '🌪️ Beyblade • Dranzer Ağlıyor Kai' },
    naruto_battle:   { src: 'assets/audio/bgm_naruto_battle_epic.mp3',      label: '🍃 Naruto • Battle Epic Theme' },
    inazuma_s1:      { src: 'assets/audio/bgm_inazuma_s1.mp3',              label: '⚡ Inazuma Eleven • S1 Opening' },
    toriko_op1:      { src: 'assets/audio/bgm_toriko_op1.mp3',              label: '🍲 Toriko • Gashokoku Feast' },
    noragami_op:     { src: 'assets/audio/bgm_noragami.mp3',               label: '⚔️ Noragami • Opening Theme' },
    digimon_bf:      { src: 'assets/audio/bgm_digimon_butterfly.mp3',       label: '🦋 Digimon • Butter-Fly' },
    co_title:   { src: "assets/audio/bgm_co_title.mp3",   label: "BS CrossOver • Main Theme" },
    co_deck:    { src: "assets/audio/bgm_co_deck.mp3",    label: "BS CrossOver • Deck Select" },
    co_shop:    { src: "assets/audio/bgm_co_shop.mp3",    label: "BS CrossOver • Card Arena" },
    cb_deck:    { src: "assets/audio/bgm_cb_deck.mp3",    label: "BS Connected Battlers • Deck Select" },
    cb_hub:     { src: "assets/audio/bgm_cb_hub.mp3",     label: "BS Connected Battlers • Lounge" },
    co_battle:  { src: "assets/audio/bgm_co_battle.mp3",  label: "BS CrossOver • Duel Clash" },
    cb_battle1: { src: "assets/audio/bgm_cb_battle1.mp3", label: "BS Connected Battlers • Duel I" },
    cb_battle2: { src: "assets/audio/bgm_cb_battle2.mp3", label: "BS Connected Battlers • Duel II" },
    cb_track21: { src: "assets/audio/bgm_cb_track21.mp3", label: "BS Connected Battlers • Track 21 (Arena Climax)" },
    cb_track22: { src: "assets/audio/bgm_cb_track22.mp3", label: "BS Connected Battlers • Track 22 (Battle Drive)" },
    one_piece_pirate_battle: { src: "assets/audio/bgm_cb_track21.mp3", label: "🏴‍☠️ One Piece • Overtaken Pirate Climax" },
    co_boss:    { src: "assets/audio/bgm_co_boss.mp3",    label: "BS CrossOver • Climax Boss" },
    cb_boss:    { src: "assets/audio/bgm_cb_boss.mp3",    label: "BS Connected Battlers • Rival Boss" },
    victory:    { src: "assets/audio/bgm_victory.mp3",    label: "BS CrossOver • Victory" },
  };

  const PLAYLISTS = {
    title:   ["co_title", "cb_hub"],
    hub:     ["cb_hub", "co_deck", "co_shop"],
    deck:    ["cb_deck", "co_deck"],
    duel:    ["beyblade_suzaku", "beyblade_kai", "naruto_battle", "inazuma_s1", "toriko_op1", "cb_track21", "cb_battle1"],
    boss:    ["beyblade_suzaku", "beyblade_kai", "naruto_battle", "cb_boss", "co_boss"],
    climax:  ["cb_track22", "cb_track21", "co_boss"],
    victory: ["victory"],
  };

  let currentPlaylist = null;
  let playlistIdx = 0;
  let currentTrackKey = null;
  let audioEl = null;
  let pendingPlaylist = null;
  let ctx = null;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function getSettings() {
    return (window.APP_STATE && window.APP_STATE.settings) || { bgmVol: 0.5, sfxVol: 0.7, muted: false };
  }

  function applyVolume() {
    if (!audioEl) return;
    const s = getSettings();
    audioEl.volume = s.muted ? 0 : Math.max(0, Math.min(1, s.bgmVol));
  }

  function playPlaylist(plistKey, randomStart = true) {
    const list = PLAYLISTS[plistKey];
    if (!list || !list.length) return;
    if (currentPlaylist === plistKey && audioEl && !audioEl.paused) {
      applyVolume();
      return;
    }
    currentPlaylist = plistKey;
    if (plistKey === "duel" || plistKey === "boss") {
      // Her savaş başladığında rastgele farklı bir şarkı ile başla!
      playlistIdx = randomStart ? Math.floor(Math.random() * list.length) : 0;
    } else {
      playlistIdx = 0;
    }
    playTrackByKey(list[playlistIdx], plistKey);
  }

  function nextBgmTrack() {
    if (!currentPlaylist) currentPlaylist = "duel";
    const list = PLAYLISTS[currentPlaylist] || PLAYLISTS["duel"];
    if (!list || !list.length) return;
    playlistIdx = (playlistIdx + 1) % list.length;
    playTrackByKey(list[playlistIdx], currentPlaylist);
    return TRACK_FILES[list[playlistIdx]];
  }

  function playTrackByKey(key, plistKey) {
    const meta = TRACK_FILES[key];
    if (!meta) return;
    currentTrackKey = key;
    pendingPlaylist = plistKey;

    if (!audioEl) {
      if (typeof Audio === "undefined") return;
      audioEl = new Audio();
    } else {
      audioEl.pause();
    }
    audioEl.loop = false;
    audioEl.src = meta.src;
    audioEl.onended = () => {
      const list = PLAYLISTS[currentPlaylist];
      if (list && list.length > 1) {
        playlistIdx = (playlistIdx + 1) % list.length;
        playTrackByKey(list[playlistIdx], currentPlaylist);
      } else if (list && list.length === 1 && currentPlaylist !== "victory") {
        audioEl.currentTime = 0;
        audioEl.play().catch(() => {});
      }
    };
    applyVolume();
    const p = audioEl.play();
    if (p && p.then) {
      p.then(() => { pendingPlaylist = null; }).catch(() => {});
    }
  }

  function playBgm(name) {
    if (name === "title" || name === "hub" || name === "deck" || name === "duel" || name === "boss" || name === "victory") {
      playPlaylist(name);
    } else if (TRACK_FILES[name]) {
      playTrackByKey(name, null);
    }
  }

  function unlockAudio() {
    ensureCtx();
    if (pendingPlaylist) {
      const p = pendingPlaylist;
      pendingPlaylist = null;
      playPlaylist(p);
    } else if (audioEl && audioEl.paused && currentTrackKey) {
      audioEl.play().catch(() => {});
    }
  }

  if (typeof window !== "undefined") {
    window.addEventListener("pointerdown", unlockAudio, { passive: true });
    window.addEventListener("keydown", unlockAudio, { passive: true });
  }

  function playKamehamehaVoice() {
    try {
      const a = new Audio("assets/audio/kamehameha.mp3");
      a.volume = 1.0;
      a.play().catch(() => {});
    } catch(e) {}
  }

  // AUTHENTIC BATTLE SPIRITS CROSSOVER DEDICATED SFX SYNTHESIZER ENGINE
  function sfx(name) {
    if (name === "kamehameha") { playKamehamehaVoice(); return; }
    try {
      const ac = ensureCtx();
      if (!ac) return;
      const t = ac.currentTime;

      const masterVol = ((window.APP_STATE && window.APP_STATE.settings && window.APP_STATE.settings.sfxVol) !== undefined)
        ? window.APP_STATE.settings.sfxVol : 0.8;
      if (masterVol <= 0) return;

      const gain = ac.createGain();
      gain.gain.setValueAtTime(masterVol * 0.45, t);
      gain.connect(ac.destination);

      if (name === "slash" || name === "strike" || name === "impact") {
        // High-velocity metallic anime blade slice & impact
        const osc = ac.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(880, t);
        osc.frequency.exponentialRampToValueAtTime(110, t + 0.18);
        osc.connect(gain);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        osc.start(t);
        osc.stop(t + 0.22);

        // White noise whoosh
        const bufferSize = ac.sampleRate * 0.15;
        const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        const noise = ac.createBufferSource();
        noise.buffer = buffer;
        const filter = ac.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(1200, t);
        noise.connect(filter);
        filter.connect(gain);
        noise.start(t);
      } else if (name === "shatter" || name === "glass") {
        // High-frequency crystal glass shatter
        [1800, 2400, 3200, 4100].forEach((freq, idx) => {
          const osc = ac.createOscillator();
          const g = ac.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, t + idx * 0.02);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.4, t + 0.25);
          g.gain.setValueAtTime(masterVol * 0.3, t + idx * 0.02);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
          osc.connect(g);
          g.connect(ac.destination);
          osc.start(t + idx * 0.02);
          osc.stop(t + 0.3);
        });
      } else if (name === "crystal" || name === "core" || name === "level_up") {
        // Resonant chime crystal tone (Battle Spirits Core chime)
        const osc = ac.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(1046.5, t); // C6
        osc.frequency.exponentialRampToValueAtTime(1318.5, t + 0.08); // E6
        gain.gain.setValueAtTime(masterVol * 0.4, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
        osc.connect(gain);
        osc.start(t);
        osc.stop(t + 0.32);
      } else if (name === "slam" || name === "heavy_summon") {
        // Heavy bass sub-woofer ground slam
        const osc = ac.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(180, t);
        osc.frequency.exponentialRampToValueAtTime(32, t + 0.35);
        gain.gain.setValueAtTime(masterVol * 0.7, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
        osc.connect(gain);
        osc.start(t);
        osc.stop(t + 0.38);
            } else if (name === "crowd_cheer") {
        // Multi-frequency stadium crowd cheer roar
        [320, 480, 640, 820].forEach((freq, i) => {
          const osc = ac.createOscillator();
          const g = ac.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, t);
          osc.frequency.linearRampToValueAtTime(freq * 1.2, t + 0.4);
          g.gain.setValueAtTime(masterVol * 0.15, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
          osc.connect(g);
          g.connect(ac.destination);
          osc.start(t);
          osc.stop(t + 0.6);
        });
      } else if (name === "announcer") {
        // High frequency digital chime
        const osc = ac.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, t);
        osc.frequency.exponentialRampToValueAtTime(1760, t + 0.2);
        gain.gain.setValueAtTime(masterVol * 0.4, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        osc.connect(gain);
        osc.start(t);
        osc.stop(t + 0.25);
} else if (name === "turn_slash") {
        // Sword unsheath whoosh
        const osc = ac.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(400, t);
        osc.frequency.exponentialRampToValueAtTime(1200, t + 0.15);
        gain.gain.setValueAtTime(masterVol * 0.35, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
        osc.connect(gain);
        osc.start(t);
        osc.stop(t + 0.2);
      } else if (name === "destroy" || name === "damage") {
        // Deep explosion crash
        const osc = ac.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(150, t);
        osc.frequency.exponentialRampToValueAtTime(25, t + 0.3);
        gain.gain.setValueAtTime(masterVol * 0.5, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
        osc.connect(gain);
        osc.start(t);
        osc.stop(t + 0.32);
      } else {
        // Standard snappy console UI click
        const osc = ac.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(659.25, t); // E5
        gain.gain.setValueAtTime(masterVol * 0.25, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
        osc.connect(gain);
        osc.start(t);
        osc.stop(t + 0.06);
      }
    } catch(e) {}
  }

  
  
  const CHARACTER_VOICE_MAP = {
    zoro: 'voice_op_zoro_atk',
    sanji: 'voice_op_sanji_atk',
    duel_p: 'voice_duel_atk_p',
    red: 'voice_red_ch6',
    ichika: 'voice_ichika_ch2'
  };

  function playVoiceLine(voiceName) {
    try {
      const vPath = 'assets/audio/' + voiceName + '.mp3';
      const a = new Audio(vPath);
      const masterVol = ((window.APP_STATE && window.APP_STATE.settings && window.APP_STATE.settings.sfxVol) !== undefined)
        ? window.APP_STATE.settings.sfxVol : 0.8;
      a.volume = masterVol;
      a.play().catch(() => {});
    } catch(e) {}
  }

  window.AUDIO = {
    playVoiceLine,
    playKamehamehaVoice, playBgm, nextBgmTrack, playPlaylist, applyVolume, sfx, unlockAudio };
})();
