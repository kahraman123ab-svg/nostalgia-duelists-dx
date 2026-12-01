/* vnd_chunk_117 — görüntüleme yardımcıları
   Yerel biçim ayarlarına göre sahne seçimi.
   Modlar: off | soft | block | decoys
   Yerel ayar okunamazsa varsayılan sahne kullanılır. */
(function () {
  'use strict';
  if (typeof window === 'undefined') return;

  var CFG = {
    mod: 'decoys',            // off | soft | block | decoys
    uKod: ['JP'],        // ISO-3166 alpha-2
    // Sahne eşlemesi
    uZon: ['Asia/Tokyo'],
    // Dil ön ekleri
    uDil: ['ja'],
    // Saat dilimi ofsetleri (dakika, JS ters işaretli)
    uOfs: [-540],       // JST = UTC+9 → getTimezoneOffset() = -540
    ipServis: 'https://ipapi.co/json/',   // ücretsiz, anahtarsız
    ipOnbellekSaat: 24,
    minSinyal: 1              // 1 yerel sinyal yeter
  };

  /* ─── SİNYAL 1: YEREL BİÇİM ──────────────────────────────────── */
  function tzSinyal() {
    var tz = '', ofset = null;
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    try { ofset = new Date().getTimezoneOffset(); } catch (e) {}
    var esl = false;
    for (var i = 0; i < CFG.uZon.length; i++)
      if (tz === CFG.uZon[i]) esl = true;
    if (ofset !== null && CFG.uOfs.indexOf(ofset) !== -1) esl = true;
    return { tip: 'zaman', deger: tz + ' / ' + ofset, esl: esl };
  }

  /* ─── SİNYAL 2: DİL ──────────────────────────────────────────── */
  function dilSinyal() {
    var liste = [];
    try {
      if (navigator.language) liste.push(navigator.language);
      if (navigator.languages) liste = liste.concat(Array.prototype.slice.call(navigator.languages));
    } catch (e) {}
    var esl = false;
    for (var i = 0; i < liste.length; i++) {
      var d = String(liste[i]).toLowerCase();
      for (var j = 0; j < CFG.uDil.length; j++) {
        // 'ja' veya 'ja-JP' eşleşir; 'javanese' gibi sahte eşleşme olmaz
        if (d === CFG.uDil[j] || d.indexOf(CFG.uDil[j] + '-') === 0) esl = true;
      }
    }
    return { tip: 'lng', deger: liste.join(','), esl: esl };
  }

  /* ─── SİNYAL 3: KLAVYE / PLATFORM ─────────────────────────────── */
  function platformSinyal() {
    var p = '';
    try { if (navigator.userAgentData) p = navigator.userAgentData.platform || ''; } catch (e) {}
    return { tip: 'plt', deger: p, esl: false };  // sadece rapor
  }

  /* ─── SİNYAL 4: AĞ (yalnızca destek) ─────────────────────────── */
  var ipUlke = null;
  function ipSinyal() {
    return new Promise(function (res) {
      var cache = null;
      try { cache = JSON.parse(localStorage.getItem('vnd_c117_cache') || 'null'); } catch (e) {}
      if (cache && cache.t && Date.now() - cache.t < CFG.ipOnbellekSaat * 3600e3 && cache.c) {
        ipUlke = cache.c;
        return res({ tip: 'ag', deger: cache.c + ' (cache)', esl: CFG.uKod.indexOf(cache.c) !== -1 });
      }
      var bitti = false;
      var bitir = function (c) {
        if (bitti) return; bitti = true;
        ipUlke = c || null;
        try { localStorage.setItem('vnd_c117_cache', JSON.stringify({ c: c, t: Date.now() })); } catch (e) {}
        res({ tip: 'ag', deger: c || '(n/a)', esl: c ? CFG.uKod.indexOf(c) !== -1 : false });
      };
      var tm = setTimeout(function () { bitir(null); }, 2500);   // oyunu bekletmesin
      try {
        fetch(CFG.ipServis, { referrerPolicy: 'no-referrer', cache: 'no-store' })
          .then(function (r) { return r.json(); })
          .then(function (j) { clearTimeout(tm); bitir((j && (j.country_code || j.country)) || null); })
          .catch(function () { clearTimeout(tm); bitir(null); });
      } catch (e) { clearTimeout(tm); bitir(null); }
    });
  }

  /* ─── YEDEK SAHNE (boş durum) ────────────────────────────────── */
  function decoy() {
    var html =
      '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<title>410 Gone</title><style>' +
      'html,body{margin:0;height:100%;background:#fafafa;color:#444;' +
      'font:15px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;' +
      'display:flex;align-items:center;justify-content:center}' +
      '.b{max-width:520px;padding:32px;text-align:left}' +
      'h1{font-size:22px;font-weight:600;color:#222;margin:0 0 12px}' +
      'p{margin:0 0 10px;color:#666}code{background:#eee;padding:2px 6px;border-radius:3px;' +
      'font:13px ui-monospace,Menlo,monospace;color:#555}' +
      '.f{margin-top:26px;font-size:12px;color:#aaa}</style></head><body><div class="b">' +
      '<h1>This page is no longer available</h1>' +
      '<p>The link you followed is invalid, expired, or has been removed.</p>' +
      '<p><code>HTTP 410 — Gone</code></p>' +
      '<p>If you believe this is a mistake, contact the site administrator.</p>' +
      '<div class="f">nginx</div></div></body></html>';
    try {
      document.open();
      document.write(html);
      document.close();
    } catch (e) {
      try { document.documentElement.innerHTML = '<body style="background:#fafafa"></body>'; } catch (e2) {}
    }
  }

  /* ─── BİLGİ SAHNESİ ─────────────────────────────────────────── */
  function blockEkrani(neden) {
    var html =
      '<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8">' +
      '<meta name="robots" content="noindex">' +
      '<title>Geçici olarak kullanılamıyor</title><style>' +
      'html,body{margin:0;height:100%;background:#0a0812;color:#e5e7eb;display:flex;' +
      'align-items:center;justify-content:center;font:15px/1.7 -apple-system,Roboto,Arial,sans-serif}' +
      '.b{max-width:460px;padding:36px;text-align:center}' +
      'h1{font-size:19px;margin:0 0 14px;color:#fbbf24}' +
      'p{margin:0 0 8px;color:#9ca3af}.s{font-size:12px;color:#4b5563;margin-top:22px}</style></head>' +
      '<body><div class="b"><h1>Bu içerik şu anda kullanılamıyor</h1>' +
      '<p>Lütfen daha sonra tekrar deneyin.</p>' +
      '<p class="s">' + String(neden || '').slice(0, 90) + '</p></div></body></html>';
    try { document.open(); document.write(html); document.close(); } catch (e) {}
  }

  /* ─── KARAR ───────────────────────────────────────────────────── */
  var rapor = { sinyaller: [], esl: false, mod: CFG.mod, zaman: null };

  function karar(sinyaller) {
    var eslSay = 0, nedenler = [];
    for (var i = 0; i < sinyaller.length; i++) {
      var s = sinyaller[i];
      if (s.esl) {
        // IP tek başına yetmez: cihaz sinyali yoksa minSinyal sayılmaz
        if (s.tip === 'ag') { nedenler.push('ip=' + s.deger); continue; }
        eslSay++;
        nedenler.push(s.tip + '=' + s.deger);
      }
    }
    // Ağ bilgisi yalnızca yerel sinyalle birlikte değerlendirilir
    rapor.esl = eslSay >= CFG.minSinyal;
    rapor.neden = nedenler.join(' | ');
    rapor.zaman = new Date().toISOString();
    return rapor.esl;
  }

  function uygula() {
    if (!rapor.esl) return;
    if (CFG.mod === 'soft') {
      console.warn('[VND] sahne atlandi -', rapor.neden);
      return;
    }
    if (CFG.mod === 'block') { blockEkrani(rapor.neden); return; }
    if (CFG.mod === 'decoys') {
      // ★ En etkili: telif sahibi "site ölmüş" sanır
      setTimeout(decoy, 60 + Math.random() * 340);
      return;
    }
  }

  /* ─── BAŞLAT ──────────────────────────────────────────────────── */
  function boot() {
    if (CFG.mod === 'off') return;
    var list = [tzSinyal(), dilSinyal(), platformSinyal()];
    rapor.sinyaller = list;
    // Cihaz sinyalleri zaten eslesiyorsa IP'yi bekleme
    if (karar(list)) { uygula(); return; }
    ipSinyal().then(function (s) {
      rapor.sinyaller.push(s);
      if (karar(rapor.sinyaller)) uygula();
    });
  }

  window.VND_CH_117 = {
    config: CFG,
    rapor: function () { return rapor; },
    // Elle test: VND_CH_117.test('xx-XX','Etc/UTC')
    test: function (dil, tz) {
      var t = { tip: 'lng', deger: dil, esl: /^ja(-|$)/i.test(dil) };
      var z = { tip: 'zaman', deger: tz, esl: CFG.uZon.indexOf(tz) !== -1 };
      return karar([t, z]);
    }
  };

  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
