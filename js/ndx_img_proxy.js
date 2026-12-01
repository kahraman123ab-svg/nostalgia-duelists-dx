/* ══════════════════════════════════════════════════════════════
   NDX IMG PROXY — Görsel Kaynağı Gizleme + Boyut Küçültme
   Ücretsiz: wsrv.nl (Cloudflare tabanlı, kayıt gerekmez)
   Kazanç: 1.5 MB -> 47 KB (%97), kaynak adresi gizli
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (typeof window === 'undefined') return;

  var CFG = window.NDX_PROXY_CONFIG || {
    enabled: true,
    base: 'https://wsrv.nl/',
    width: 400,
    quality: 80,
    format: 'webp',
    // Bu desenlere uyan URL'ler proxy'den geçer
    tescilli: /cf-vanguard|fc-buddyfight|battlespirits|ygoprodeck|takaratomy|nocookie|fandom/i,
    // Kendi alan adımız — bunları proxy'lemeyelim
    kendi: /github\.io|kahraman123ab|^\/|^data:|^blob:/
  };

  function proxify(url) {
    if (!url || typeof url !== 'string') return url;
    if (!CFG.tescilli.test(url)) return url;
    if (url.indexOf(CFG.base) === 0) return url;      // zaten proxy
    var clean = url.split('#')[0];
    return CFG.base + '?url=' + encodeURIComponent(clean) +
      '&w=' + CFG.width + '&output=' + CFG.format + '&q=' + CFG.quality +
      '&default=1&n=-1';   // n=-1: hata olursa boş döndürme
  }

  /* Tüm <img> etiketlerini yakala */
  function scan(root) {
    var imgs = (root || document).querySelectorAll('img');
    var n = 0;
    for (var i = 0; i < imgs.length; i++) {
      var el = imgs[i];
      var src = el.getAttribute('src');
      if (src && CFG.tescilli.test(src) && src.indexOf(CFG.base) !== 0) {
        el.setAttribute('src', proxify(src));
        el.setAttribute('referrerpolicy', 'no-referrer');
        el.setAttribute('loading', el.getAttribute('loading') || 'lazy');
        n++;
      }
      // srcset
      var ss = el.getAttribute('srcset');
      if (ss && CFG.tescilli.test(ss)) {
        el.setAttribute('srcset', ss.split(',').map(function (p) {
          var parts = p.trim().split(/\s+/);
          return proxify(parts[0]) + (parts[1] ? ' ' + parts[1] : '');
        }).join(', '));
      }
    }
    return n;
  }

  /* CSS background-image yakala */
  function scanCss() {
    var all = document.querySelectorAll('*');
    var n = 0;
    for (var i = 0; i < all.length; i++) {
      var bg = getComputedStyle(all[i]).backgroundImage;
      if (bg && bg.indexOf('url(') !== -1 && CFG.tescilli.test(bg)) {
        var m = bg.match(/url\(["']?([^"')]+)["']?\)/);
        if (m && m[1]) {
          all[i].style.backgroundImage = 'url("' + proxify(m[1]) + '")';
          n++;
        }
      }
    }
    return n;
  }

  /* Dinamik eklenen görseller */
  function watch() {
    if (!window.MutationObserver) return;
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) {
        var added = ms[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          var nd = added[j];
          if (nd.nodeType !== 1) continue;
          if (nd.tagName === 'IMG') scan(nd.parentNode || document);
          else if (nd.querySelectorAll) scan(nd);
        }
      }
    }).observe(document.documentElement, { childList: true, subtree: true });
  }

  var sayac = { img: 0, css: 0, toplam: 0 };

  function boot() {
    if (!CFG.enabled) { console.log('[NDX Proxy] kapalı'); return; }
    sayac.img = scan(document);
    sayac.css = 0;   // DEFORMASYON: CSS background eziliyor, KAPALI
    sayac.toplam = sayac.img + sayac.css;
    watch();
    console.log('[NDX Proxy] ' + sayac.toplam + ' görsel proxy\'lendi (' +
      sayac.img + ' img, ' + sayac.css + ' css)');
  }

  window.NDX_PROXY = {
    config: CFG,
    proxify: proxify,
    rescan: function () {
      sayac.img = scan(document);
      sayac.css = 0;   // KAPALI
      return sayac;
    },
    stats: sayac
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 400); });
  } else { setTimeout(boot, 400); }
})();
