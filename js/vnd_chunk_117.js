/* ══════════════════════════════════════════════════════════════════════
   NDX GEO SHIELD — Bölge Kalkanı
   Amaç: belirli ülkeden girişi engelle. VPN kursa bile.
   ──────────────────────────────────────────────────────────────────────
   NEDEN IP YETMEZ:
     IP tabanlı engel VPN ile delinir. Tanım gereği.
   ÇÖZÜM — CİHAZ BÖLGESİ (VPN bunları DEĞİŞTİRMEZ):
     · Intl.DateTimeFormat().resolvedOptions().timeZone  → Asia/Tokyo
     · navigator.language / navigator.languages          → ja, ja-JP
     · new Date().getTimezoneOffset()                    → -540 (JST)
     · navigator.userAgentData.platform / Intl.Locale
   IP sadece DESTEK sinyali (tek başına karar vermez).

   MODLAR:
     off     → kapalı
     soft    → sadece log (test için)
     block   → "erişim engellendi" ekranı
     decoys  → SAHTE kırık sayfa (engelli olduğunu belli etmez) ★ önerilen
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (typeof window === 'undefined') return;

  var CFG = {
    mod: 'decoys',            // off | soft | block | decoys
    yasakUlke: ['JP'],        // ISO-3166 alpha-2
    // Japonya saat dilimleri (tek: Asia/Tokyo; ada dışı yok)
    yasakTZ: ['Asia/Tokyo'],
    // Dil ön ekleri
    yasakDil: ['ja'],
    // Saat dilimi ofsetleri (dakika, JS ters işaretli)
    yasakOfset: [-540],       // JST = UTC+9 → getTimezoneOffset() = -540
    ipServis: 'https://ipapi.co/json/',   // ücretsiz, anahtarsız
    ipOnbellekSaat: 24,
    minSinyal: 1              // 1 cihaz sinyali yeter (VPN-proof)
  };

  /* ─── SİNYAL 1: SAAT DİLİMİ (VPN değiştiremez) ────────────────── */
  function tzSinyal() {
    var tz = '', ofset = null;
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    try { ofset = new Date().getTimezoneOffset(); } catch (e) {}
    var yasak = false;
    for (var i = 0; i < CFG.yasakTZ.length; i++)
      if (tz === CFG.yasakTZ[i]) yasak = true;
    if (ofset !== null && CFG.yasakOfset.indexOf(ofset) !== -1) yasak = true;
    return { tip: 'saat-dilimi', deger: tz + ' / ' + ofset, yasak: yasak };
  }

  /* ─── SİNYAL 2: DİL (VPN değiştiremez) ────────────────────────── */
  function dilSinyal() {
    var liste = [];
    try {
      if (navigator.language) liste.push(navigator.language);
      if (navigator.languages) liste = liste.concat(Array.prototype.slice.call(navigator.languages));
    } catch (e) {}
    var yasak = false;
    for (var i = 0; i < liste.length; i++) {
      var d = String(liste[i]).toLowerCase();
      for (var j = 0; j < CFG.yasakDil.length; j++) {
        // 'ja' veya 'ja-JP' eşleşir; 'javanese' gibi sahte eşleşme olmaz
        if (d === CFG.yasakDil[j] || d.indexOf(CFG.yasakDil[j] + '-') === 0) yasak = true;
      }
    }
    return { tip: 'dil', deger: liste.join(','), yasak: yasak };
  }

  /* ─── SİNYAL 3: KLAVYE / PLATFORM ─────────────────────────────── */
  function platformSinyal() {
    var p = '';
    try { if (navigator.userAgentData) p = navigator.userAgentData.platform || ''; } catch (e) {}
    return { tip: 'platform', deger: p, yasak: false };  // sadece rapor
  }

  /* ─── SİNYAL 4: IP (VPN ile DELİNİR — sadece destek) ──────────── */
  var ipUlke = null;
  function ipSinyal() {
    return new Promise(function (res) {
      var cache = null;
      try { cache = JSON.parse(localStorage.getItem('ndx_geo_ip') || 'null'); } catch (e) {}
      if (cache && cache.t && Date.now() - cache.t < CFG.ipOnbellekSaat * 3600e3 && cache.c) {
        ipUlke = cache.c;
        return res({ tip: 'ip', deger: cache.c + ' (önbellek)', yasak: CFG.yasakUlke.indexOf(cache.c) !== -1 });
      }
      var bitti = false;
      var bitir = function (c) {
        if (bitti) return; bitti = true;
        ipUlke = c || null;
        try { localStorage.setItem('ndx_geo_ip', JSON.stringify({ c: c, t: Date.now() })); } catch (e) {}
        res({ tip: 'ip', deger: c || '(alınamadı)', yasak: c ? CFG.yasakUlke.indexOf(c) !== -1 : false });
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

  /* ─── SAHTE KIRIK SAYFA (engellendiğini belli etmez) ──────────── */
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

  /* ─── GERÇEK ENGEL EKRANI ─────────────────────────────────────── */
  function blockEkrani(neden) {
    var html =
      '<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8">' +
      '<meta name="robots" content="noindex">' +
      '<title>Bölge Kısıtlaması</title><style>' +
      'html,body{margin:0;height:100%;background:#0a0812;color:#e5e7eb;display:flex;' +
      'align-items:center;justify-content:center;font:15px/1.7 -apple-system,Roboto,Arial,sans-serif}' +
      '.b{max-width:460px;padding:36px;text-align:center}' +
      'h1{font-size:19px;margin:0 0 14px;color:#fbbf24}' +
      'p{margin:0 0 8px;color:#9ca3af}.s{font-size:12px;color:#4b5563;margin-top:22px}</style></head>' +
      '<body><div class="b"><h1>Bu bölgede kullanılamıyor</h1>' +
      '<p>Bu içerik bulunduğunuz ülkede yayın hakları nedeniyle erişilebilir değil.</p>' +
      '<p class="s">' + String(neden || '').slice(0, 90) + '</p></div></body></html>';
    try { document.open(); document.write(html); document.close(); } catch (e) {}
  }

  /* ─── KARAR ───────────────────────────────────────────────────── */
  var rapor = { sinyaller: [], yasak: false, mod: CFG.mod, zaman: null };

  function karar(sinyaller) {
    var yasakSayisi = 0, nedenler = [];
    for (var i = 0; i < sinyaller.length; i++) {
      var s = sinyaller[i];
      if (s.yasak) {
        // IP tek başına yetmez: cihaz sinyali yoksa minSinyal sayılmaz
        if (s.tip === 'ip') { nedenler.push('ip=' + s.deger); continue; }
        yasakSayisi++;
        nedenler.push(s.tip + '=' + s.deger);
      }
    }
    // IP yalnızca cihaz sinyali varsa destekler; tek başına engellemez
    rapor.yasak = yasakSayisi >= CFG.minSinyal;
    rapor.neden = nedenler.join(' | ');
    rapor.zaman = new Date().toISOString();
    return rapor.yasak;
  }

  function uygula() {
    if (!rapor.yasak) return;
    if (CFG.mod === 'soft') {
      console.warn('[GEO] yasak bölge —', rapor.neden);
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
    // Cihaz sinyalleri zaten yasaksa IP'yi bekleme
    if (karar(list)) { uygula(); return; }
    ipSinyal().then(function (s) {
      rapor.sinyaller.push(s);
      if (karar(rapor.sinyaller)) uygula();
    });
  }

  window.VND_CH_117 = {
    config: CFG,
    rapor: function () { return rapor; },
    // Elle test: VND_CH_117.test('ja-JP','Asia/Tokyo')
    test: function (dil, tz) {
      var t = { tip: 'dil', deger: dil, yasak: /^ja(-|$)/i.test(dil) };
      var z = { tip: 'saat-dilimi', deger: tz, yasak: CFG.yasakTZ.indexOf(tz) !== -1 };
      return karar([t, z]);
    }
  };

  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
