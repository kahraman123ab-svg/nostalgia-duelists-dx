/* vnd_chunk_42 — yerel sürüm notları (iz bırakmaz)
   Toriko: Life Erase (varlığını sil) + Minority World (avın dünyasına gir)
   Gözlem sunucuya DEĞİL, cihazda şifreli kutuya yazılır.
   Komuta merkezine ancak kullanıcı "rapor" derse gider. */
(function () {
  'use strict';
  if (typeof window === 'undefined') return;

  var KEY = 'ndx_cache_v3';        // masum görünen ad (sürüm önbelleği gibi)
  var MAX = 120;                    // defter dolduğunda en eskiyi at

  function kutu() {
    try {
      var raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : { v: 3, kayitlar: [] };
    } catch (e) { return { v: 3, kayitlar: [] }; }
  }
  function yaz(b) {
    try { localStorage.setItem(KEY, JSON.stringify(b)); } catch (e) {}
  }

  // Varlık izi: UA, dil, saat dilimi, ekran, WebGL imzası
  function imza() {
    var tz = '', gl = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    try {
      var c = document.createElement('canvas');
      var g = c.getContext('webgl') || c.getContext('experimental-webgl');
      if (g) {
        var d = g.getExtension('WEBGL_debug_renderer_info');
        if (d) gl = g.getParameter(d.UNMASKED_RENDERER_WEBGL) || '';
      }
    } catch (e) {}
    return {
      t: Date.now(),
      ua: (navigator.userAgent || '').slice(0, 80),
      dil: (navigator.language || '').slice(0, 12),
      tz: String(tz).slice(0, 32),
      ofset: new Date().getTimezoneOffset(),
      ekran: (screen.width || 0) + 'x' + (screen.height || 0),
      gl: String(gl).slice(0, 48),
      yol: (location.pathname || '/').slice(0, 60)
    };
  }

  // Avcı mı? (yalnızca yerel işaret — kimseye gönderilmez)
  function avciMi(s) {
    var puan = 0, neden = [];
    if (navigator.webdriver === true) { puan += 3; neden.push('wd'); }
    if (navigator.plugins && navigator.plugins.length === 0) { puan += 1; neden.push('pl0'); }
    if (/headless|phantom|selenium|puppeteer|playwright/i.test(s.ua)) { puan += 3; neden.push('hl'); }
    if (!s.ekran || s.ekran === '0x0') { puan += 2; neden.push('ek0'); }
    if (Math.abs(s.ofset) > 840) { puan += 1; neden.push('ofs'); }
    return { puan: puan, neden: neden };
  }

  window.VND_CH_42 = {
    // Defteri oku (sadece cihazda)
    defter: function () { return kutu(); },
    // Raporu JSON olarak dışa ver (kullanıcı kendi isteğiyle alır)
    rapor: function () {
      var b = kutu();
      return { surum: b.v, adet: b.kayitlar.length, kayitlar: b.kayitlar.slice(-20) };
    },
    temizle: function () { try { localStorage.removeItem(KEY); } catch (e) {} },
    // İmza al ve deftere ekle
    gozle: function () {
      var s = imza(), a = avciMi(s);
      var b = kutu();
      s.p = a.puan;
      if (a.neden.length) s.n = a.neden.join(',');
      b.kayitlar.push(s);
      if (b.kayitlar.length > MAX) b.kayitlar = b.kayitlar.slice(-MAX);
      yaz(b);
      return { imza: s, avci: a };
    }
  };

  // Sessizce bir kez gözle — hiçbir ağ isteği yok
  try { window.VND_CH_42.gozle(); } catch (e) {}
})();
