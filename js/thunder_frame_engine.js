// 10-Second Thunder & Lightning Frame Engine with WebAudio Synthesizer
(function () {
  let timer = null;

  function synthesizeThunderClap() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      if (ctx.state === 'suspended') ctx.resume();

      const now = ctx.currentTime;
      // 1. Crack / Spark (White Noise Burst)
      const len = Math.floor(ctx.sampleRate * 0.15);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.2));
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const crackGain = ctx.createGain();
      crackGain.gain.setValueAtTime(0.4, now);
      crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      src.connect(crackGain);
      crackGain.connect(ctx.destination);
      src.start(now);

      // 2. Deep Sub-Bass Rumble (60Hz -> 20Hz)
      const osc = ctx.createOscillator();
      const rumbleGain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(90, now);
      osc.frequency.exponentialRampToValueAtTime(25, now + 1.8);
      rumbleGain.gain.setValueAtTime(0.35, now);
      rumbleGain.gain.exponentialRampToValueAtTime(0.001, now + 2.0);
      osc.connect(rumbleGain);
      rumbleGain.connect(ctx.destination);
      osc.start(now + 0.05);
      osc.stop(now + 2.1);
    } catch (e) {}
  }

  function detectThunderMechanic(card) {
    if (!card) return '⚡ YILDIRIM DARBESİ';
    const text = ((card.effect_en || '') + ' ' + (card.name_en || '') + ' ' + (card.keywords || []).join(' ')).toUpperCase();
    if (text.includes('DESTROY ALL') || text.includes('RAIGEKI') || text.includes('PURGE')) {
      return '⚡ SAHA TEMİZLEME: TÜM DÜŞMANLARI YIKAR';
    }
    if (text.includes('PARALYZE') || text.includes('STUN') || text.includes('FREEZE') || text.includes('REST')) {
      return '⚡ ELEKTRİK FELCİ: HEDEFİ HAREKETSİZ KILAR';
    }
    if (text.includes('DIRECT') || text.includes('DAMAGE TO PLAYER') || text.includes('PIERCE')) {
      return '⚡ DOĞRUDAN ŞOK: KALKANLARI VE ZIRHI DELER';
    }
    if (text.includes('CHAIN') || text.includes('BENCH') || text.includes('ALL ENEMY')) {
      return '⚡ ZİNCİRLEME YILDIRIM: ARKA SIRAYA SIÇRAR';
    }
    return '⚡ YÜKSEK VOLTAJ: GÖK GÜRLEMESİ SALDIRISI';
  }

  function triggerThunderFrame(card, onComplete) {
    synthesizeThunderClap();
    const artUrl = card.fullArt || card.art || card.image || 'assets/cards/bf_awakened_as_thunder_emperor_batzz.jpg';
    const mechDesc = detectThunderMechanic(card);

    let overlay = document.getElementById('thunder-frame-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'thunder-frame-overlay';
      document.body.appendChild(overlay);
    }

    overlay.style.display = 'flex';
    overlay.innerHTML = `
      <div class="thunder-container">
        <div class="thunder-outer-frame">
          <div class="thunder-arcs"></div>
          <img class="thunder-card-scan" src="${artUrl}" alt="${card.name_en || 'Thunder Card'}">
        </div>
        <div class="thunder-meta-panel">
          <div class="thunder-title">⚡ ${card.name_tr || card.name_en || 'GÖK GÜRÜLTÜSÜ'} ⚡</div>
          <div class="thunder-mechanic-chip">${mechDesc}</div>
        </div>
      </div>
      <div class="thunder-skip-btn" onclick="window.THUNDER_FRAME.dismiss()">⏩ GEÇ (10s)</div>
    `;

    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      dismiss();
      if (typeof onComplete === 'function') onComplete();
    }, 10000);
  }

  function dismiss() {
    const overlay = document.getElementById('thunder-frame-overlay');
    if (overlay) {
      overlay.style.display = 'none';
      overlay.innerHTML = '';
    }
    if (timer) clearTimeout(timer);
  }

  window.THUNDER_FRAME = {
    trigger: triggerThunderFrame,
    dismiss: dismiss,
    detectMechanic: detectThunderMechanic
  };
})();
