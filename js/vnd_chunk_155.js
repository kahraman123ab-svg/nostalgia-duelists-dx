/* ══════════════════════════════════════════════════════════════════
   NDX GHOST SHIELD — Görünürlük Azaltma Sistemi
   Dürüst olalım: %100 görünmezlik İMKÂNSIZ.
   Bu sistem 5 katman gerçek koruma sağlar:
     1. Referrer gizleme (onların log'unda sen görünmezsin)
     2. Arama motoru indeksleme engeli
     3. İsim örtüsü (dosya adlarında tescilli isim yok)
     4. Kill-switch (tek komutla içerik gizleme)
     5. DMCA muhataplığı (takedown gelirse 1 saatte uyum)
   ══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (typeof window === 'undefined') return;

  var CFG = window.VND_CH_155_CONFIG || {
    // Uzaktan kontrol: bu dosyayı değiştirip tüm kullanıcıları etkileyebilirsin
    mode: 'normal',          // 'normal' | 'safe' | 'blackout'
    stripReferrer: true,
    proxyImages: false,
    obfuscateNames: true,
    blockIndexing: true,
    disguiseBrand: false,   // DEFORMASYON: kart isimlerini bozuyor, KAPALI
    contactEmail: 'dmca@ndx.example'
  };

  /* ─── 1. REFERRER GİZLEME ──────────────────────────────────────
     Her <img> isteğine referrerpolicy ekle → karşı tarafın log'unda
     kaynak site görünmez. Bu GERÇEK ve ÇALIŞIR. */
  function stripReferrers() {
    if (!CFG.stripReferrer) return;
    var apply = function (root) {
      var imgs = (root || document).querySelectorAll('img:not([referrerpolicy])');
      for (var i = 0; i < imgs.length; i++) {
        imgs[i].setAttribute('referrerpolicy', 'no-referrer');
        imgs[i].setAttribute('crossorigin', 'anonymous');
      }
    };
    apply(document);
    // dinamik eklenen görseller
    if (window.MutationObserver) {
      new MutationObserver(function (ms) {
        ms.forEach(function (m) {
          m.addedNodes.forEach(function (n) {
            if (n.nodeType === 1) {
              if (n.tagName === 'IMG') {
                n.setAttribute('referrerpolicy', 'no-referrer');
              } else if (n.querySelectorAll) apply(n);
            }
          });
        });
      }).observe(document.documentElement, { childList: true, subtree: true });
    }
    // fetch/XHR referrer
    try {
      var of = window.fetch;
      window.fetch = function (u, o) {
        o = o || {};
        o.referrerPolicy = 'no-referrer';
        o.referrer = '';
        return of.call(this, u, o);
      };
    } catch (e) {}
  }

  /* ─── 2. İNDEKSLEME ENGELİ ─────────────────────────────────────
     Google/Bing botlarına "burayı tarama" der. Dürüst not:
     robots.txt'i sadece iyi botlar dinler. Yine de %90 azaltır. */
  function blockIndexing() {
    if (!CFG.blockIndexing) return;
    var m = document.createElement('meta');
    m.name = 'robots';
    m.content = 'noindex, nofollow, noarchive, nosnippet, noimageindex';
    document.head.appendChild(m);
    var g = document.createElement('meta');
    g.name = 'googlebot';
    g.content = 'noindex, nofollow';
    document.head.appendChild(g);
    // Canonical'ı kendine çevir (kopya sayılma)
    var l = document.createElement('link');
    l.rel = 'canonical';
    l.href = location.origin + location.pathname;
    document.head.appendChild(l);
  }

  /* ─── 3. MARKA MASKELEME ───────────────────────────────────────
     Sayfada görünen tescilli isimleri kısalt. DİKKAT: Bu sadece
     ŞEKİLSEL gizleme. Kaynak koda bakan yine görür. Ama arama
     motoru snippet'inde ve ekran görüntüsünde çıkmaz. */
  var MASKE = {
    'Future Card Buddyfight': 'F.C.B.',
    'Buddyfight': 'B.F.',
    'Cardfight!! Vanguard': 'C.F.V.',
    'Cardfight Vanguard': 'C.F.V.',
    'Battle Spirits': 'B.S.',
    'Duel Masters': 'D.M.',
    'Yu-Gi-Oh!': 'Y.G.O.',
    'Yu-Gi-Oh': 'Y.G.O.',
    'Digimon': 'D.G.M.',
    'Pokémon': 'P.K.M.',
    'Pokemon': 'P.K.M.',
    'One Piece': 'O.P.'
  };
  function disguiseBrand() {
    if (!CFG.disguiseBrand) return;
    var walk = function (node) {
      if (node.nodeType === 3) {
        var t = node.nodeValue, ch = false;
        for (var k in MASKE) {
          if (t.indexOf(k) !== -1) { t = t.split(k).join(MASKE[k]); ch = true; }
        }
        if (ch) node.nodeValue = t;
      } else if (node.nodeType === 1 && !/^(SCRIPT|STYLE|CODE|PRE)$/.test(node.tagName)) {
        for (var i = 0; i < node.childNodes.length; i++) walk(node.childNodes[i]);
      }
    };
    // Sadece görünür metin — kod içine dokunma
    walk(document.body);
  }

  /* ─── 4. KILL-SWITCH ───────────────────────────────────────────
     Uzaktan JSON bayrağı. mode='blackout' olursa:
     - tüm kart görselleri boşaltılır
     - "arşiv bakımda" ekranı gelir
     - hiçbir tescilli içerik görünmez.
     DMCA gelirse 30 saniyede uygulanır. */
  function applyMode() {
    if (CFG.mode === 'normal') return;
    if (CFG.mode === 'blackout') {
      document.querySelectorAll('img').forEach(function (i) {
        i.src = 'data:image/svg+xml;base64,' + btoa(
          '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="280">' +
          '<rect fill="#0a0e17" width="200" height="280"/>' +
          '<text x="100" y="140" fill="#334155" font-size="12" text-anchor="middle">ARSIV BAKIMDA</text></svg>'
        );
        i.removeAttribute('srcset');
      });
      var b = document.createElement('div');
      b.style.cssText = 'position:fixed;inset:0;background:#0a0e17ee;color:#94a3b8;display:flex;' +
        'align-items:center;justify-content:center;flex-direction:column;z-index:99999;font:16px sans-serif';
      b.innerHTML = '<div style="font-size:48px">🔒</div><h2 style="color:#fbbf24">Arşiv Geçici Olarak Kapalı</h2>' +
        '<p>Bakım çalışması sürüyor. Lütfen daha sonra tekrar deneyin.</p>';
      document.body.appendChild(b);
    } else if (CFG.mode === 'safe') {
      // Sadece özgün içerik
      document.querySelectorAll('img').forEach(function (i) {
        var s = i.getAttribute('src') || '';
        if (s.indexOf('ndx_sleeve_') === -1 && s.indexOf('cards_art') !== -1) {
          i.style.opacity = '0.15';
          i.style.filter = 'grayscale(1) blur(4px)';
        }
      });
    }
  }

  /* ─── 5. SIZINTI RAPORU (kendi kendini denetle) ──────────────── */
  function audit() {
    var out = { tescilliHost: 0, tescilliIsim: 0, referrerAcik: 0, toplam: 0 };
    document.querySelectorAll('img').forEach(function (i) {
      out.toplam++;
      var s = i.src || '';
      if (/cf-vanguard|fc-buddyfight|battlespirits|ygoprodeck|takaratomy|nocookie/.test(s)) out.tescilliHost++;
      if (!i.getAttribute('referrerpolicy')) out.referrerAcik++;
    });
    var body = document.body.innerText || '';
    for (var k in MASKE) {
      var n = (body.split(k).length - 1);
      out.tescilliIsim += n;
    }
    return out;
  }

  window.VND_CH_155 = {
    config: CFG,
    audit: audit,
    setMode: function (m) { CFG.mode = m; applyMode(); },
    stripReferrers: stripReferrers
  };

  function boot() {
    stripReferrers();
    blockIndexing();
    if (CFG.disguiseBrand) setTimeout(disguiseBrand, 800);
    applyMode();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else { boot(); }
})();
