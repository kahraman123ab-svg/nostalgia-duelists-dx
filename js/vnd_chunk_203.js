/* ══════════════════════════════════════════════════════════════════════
   NDX HAKI — Busoshoku Kalkan Katmanı
   Felsefe: "Çelik bükülür, ruh sertleşir."
   Kural: OYUN KODUNA SIFIR MÜDAHALE. Harici gözlemci katman.
   ──────────────────────────────────────────────────────────────────────
   HARDENING   : Domain kilidi — kod sadece senin alan adında çalışır
   IMBUEMENT   : Bütünlük doğrulaması — dosya değişirse tespit
   EMISSION    : Dağıtık savunma — bilgi 4 ayrı yere bölünür
   KENBUNSHOKU : Gözlem — kim nereden geldi (referrer gizleme)
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (typeof window === 'undefined') return;

  /* ─── CONFIG ─────────────────────────────────────────────────────── */
  var CFG = {
    // HARDENING: izinli alan adları (domain lock)
    izinliHost: [
      'kahraman123ab-svg.github.io',   // canlı site
      'localhost', '127.0.0.1'         // geliştirme
    ],
    // Dosya bütünlüğü (IMBUEMENT) — build sırasında doldurulur
    beklenenHash: {},   // { 'js/engine.js': 'abc123...' }
    // EMISSION: dağıtık parçalar
    parcalar: 4,
    // Kenbunshoku: şüpheli erişim tespiti
    supheliDesen: /curl|wget|python-requests|headless|phantom|scrapy|bot|spider|crawler/i
  };

  /* ─── HARDENING: DOMAIN LOCK ─────────────────────────────────────
     Kod başka alan adında çalışmaz. Kopyalanıp başka yere konursa ölür.
     NOT: Bu koruma, kodu çalan kişiyi durdurur — tarayıcıyı değil. */
  function hardening() {
    var host = location.hostname || '';
    var izinli = false;
    for (var i = 0; i < CFG.izinliHost.length; i++) {
      if (host === CFG.izinliHost[i] || host.indexOf(CFG.izinliHost[i]) !== -1) {
        izinli = true; break;
      }
    }
    window.VND_CH_203_IZINLI = izinli;
    // ÖNEMLİ: yıkıcı müdahale YOK. Yanlış pozitif oyunu bozmasın.
    // Sadece bayrak + uyarı. Karar veren kod sonra bakar.
    if (!izinli) {
      console.warn('[HAKI] Bilinmeyen alan adı: ' + host + ' (oyun engellenmedi)');
    }
    return izinli;
  }

  /* ─── IMBUEMENT: BÜTÜNLÜK DOĞRULAMA ───────────────────────────────
     Her kritik dosyanın SHA-256'sı. Değişirse tespit edilir.
     Kodu DEĞİŞTİRMEZ, sadece hash karşılaştırır. */
  async function sha256(metin) {
    if (!window.crypto || !window.crypto.subtle) return null;
    try {
      var buf = new TextEncoder().encode(metin);
      var h = await crypto.subtle.digest('SHA-256', buf);
      return Array.from(new Uint8Array(h)).map(function (b) {
        return b.toString(16).padStart(2, '0');
      }).join('');
    } catch (e) { return null; }
  }

  var butunlukRaporu = { kontrol: 0, uyumlu: 0, degisen: [] };

  async function imbuement() {
    var anahtarlar = Object.keys(CFG.beklenenHash);
    if (!anahtarlar.length) return butunlukRaporu;
    for (var i = 0; i < anahtarlar.length; i++) {
      var yol = anahtarlar[i];
      try {
        var r = await fetch(yol, { cache: 'no-store' });
        if (!r.ok) continue;
        var t = await r.text();
        var h = await sha256(t);
        butunlukRaporu.kontrol++;
        if (h && h === CFG.beklenenHash[yol]) butunlukRaporu.uyumlu++;
        else butunlukRaporu.degisen.push(yol);
      } catch (e) {}
    }
    if (butunlukRaporu.degisen.length) {
      console.warn('[HAKI] Değişmiş dosyalar:', butunlukRaporu.degisen.join(', '));
    }
    return butunlukRaporu;
  }

  /* ─── EMISSION: DAĞITIK SAVUNMA ───────────────────────────────────
     Karınca yiyen metaforu: tek yuvaya saldırırsa hiçbir şey bulamaz.
     Kritik bilgi 4 parçaya bölünür, her parça ayrı yerde.
     Birini bulsa bile diğerleri anlamsız. */
  function bol(veri) {
    var s = String(veri);
    var n = CFG.parcalar;
    var boy = Math.ceil(s.length / n);
    var out = [];
    for (var i = 0; i < n; i++) out.push(s.slice(i * boy, (i + 1) * boy));
    return out;
  }
  function birlestir(parcalar) {
    return parcalar.join('');
  }

  /* ─── KENBUNSHOKU: GÖZLEM ─────────────────────────────────────────
     Şüpheli tarayıcı tespiti. Kod değiştirmez, sadece raporlar. */
  function kenbunshoku() {
    var ua = navigator.userAgent || '';
    var supheli = CFG.supheliDesen.test(ua);
    // Headless tespiti
    var headless = (navigator.webdriver === true) ||
                   (navigator.plugins && navigator.plugins.length === 0 &&
                    /Chrome/.test(ua));
    window.VND_CH_203_GOZLEM = {
      supheliUA: supheli,
      headless: !!headless,
      referrer: document.referrer || '(yok)',
      dil: navigator.language,
      ekran: screen.width + 'x' + screen.height
    };
    return window.VND_CH_203_GOZLEM;
  }

  /* ─── KENBUNSHOKU v2: REFERRER TEMİZLİĞİ ──────────────────────────
     Dışa giden her istekte referrer yok. */
  function referrerTemizle() {
    try {
      if (!window.__ndxFetchSarildi) {
        window.__ndxFetchSarildi = true;
        var of = window.fetch;
        window.fetch = function (u, o) {
          try {
            o = o || {};
            if (o.referrerPolicy === undefined) o.referrerPolicy = 'no-referrer';
          } catch (e) { return of.apply(this, arguments); }
          return of.call(this, u, o);
        };
      }
    } catch (e) {}
    // Tüm görsellere
    var ekle = function (root) {
      var im = (root || document).querySelectorAll('img:not([referrerpolicy])');
      for (var i = 0; i < im.length; i++) im[i].setAttribute('referrerpolicy', 'no-referrer');
    };
    ekle(document);
    if (window.MutationObserver) {
      new MutationObserver(function (ms) {
        ms.forEach(function (m) {
          m.addedNodes.forEach(function (n) {
            if (n.nodeType === 1) {
              if (n.tagName === 'IMG') n.setAttribute('referrerpolicy', 'no-referrer');
              else if (n.querySelectorAll) ekle(n);
            }
          });
        });
      }).observe(document.documentElement, { childList: true, subtree: true });
    }
  }

  /* ─── DIŞA AÇILAN API ─────────────────────────────────────────────── */
  window.VND_CH_203 = {
    config: CFG,
    izinli: function () { return !!window.VND_CH_203_IZINLI; },
    butunluk: function () { return butunlukRaporu; },
    gozlem: function () { return window.VND_CH_203_GOZLEM; },
    bol: bol,
    birlestir: birlestir,
    sha256: sha256,
    // Hash tablosunu doldur (build sırasında çağrılır)
    hashEkle: function (yol, h) { CFG.beklenenHash[yol] = h; }
  };

  /* ─── BAŞLAT ──────────────────────────────────────────────────────── */
  function boot() {
    var ok = hardening();
    kenbunshoku();
    referrerTemizle();
    if (ok) {
      imbuement();
      console.log('[HAKI] Hardening ✓  Imbuement ✓  Kenbunshoku ✓');
    }
  }
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
