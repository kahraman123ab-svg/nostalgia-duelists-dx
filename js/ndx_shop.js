/**
 * NDX SHOP — Shopier desteleri (gerçek para)
 * Protokol 7: Bağımsız modül. ui_packs.js'in flip motoruna dokunmaz.
 * Akış: kart tıkla → oyun kodu kopyala → Shopier aç → öde → webhook → deste açılır
 */
(function () {
  "use strict";

  // Render API (webhook + entitlement kaynagi)
  var API = window.NDX_API_BASE || "https://ndx-card-shop.onrender.com";

  // 4 gerçek deste — Shopier ürün ID'leriyle birebir
  // VITRIN KAPATILDI — telif riski nedeniyle 5 urun kaldirildi.
  // Sadece sleeves satilacak (Shopier'de ayri urun).
  var DECKS = [];

  // ===== OYUN KODU: kalici, tarayicida saklanir =====
  var CODE_KEY = "NDX_GAME_CODE";
  var ALFABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";   // karisik harfler yok (0,O,I,1)

  function yeniKod() {
    var b = new Uint8Array(8);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(b);
    else for (var i = 0; i < 8; i++) b[i] = Math.floor(Math.random() * 256);
    var t = "";
    for (var j = 0; j < 8; j++) t += ALFABET[b[j] % ALFABET.length];
    return "NDX-" + t.slice(0, 4) + "-" + t.slice(4, 8);
  }

  function getCode() {
    // 1) localStorage'da kayitli mi?
    var kayitli = "";
    try { kayitli = localStorage.getItem(CODE_KEY) || ""; } catch (e) {}
    if (/^NDX-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(kayitli)) return kayitli;

    // 2) Sayfada yazili mi? (baska bir modul uretmis olabilir)
    var el = document.getElementById("game-code");
    var t = el ? (el.textContent || "").trim() : "";
    if (/^NDX-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(t)) {
      try { localStorage.setItem(CODE_KEY, t); } catch (e) {}
      return t;
    }

    // 3) YENI URET ve kaydet
    var yeni = yeniKod();
    try { localStorage.setItem(CODE_KEY, yeni); } catch (e) {}
    return yeni;
  }

  // Musterinin KALICI oyun kodu seridi (sayfa acilir acilmaz gorunur)
  function renderCodeStrip() {
    var kod = getCode();
    if (!kod) return "";
    return [
      '<div id="ndx-code-strip" style="grid-column:1/-1;display:flex;align-items:center;justify-content:center;gap:14px;',
      'flex-wrap:wrap;padding:14px 18px;margin:0 0 4px;background:linear-gradient(90deg,#1e293b,#0f172a);',
      'border:1px solid #fbbf2444;border-radius:12px">',
      '  <span style="color:#94a3b8;font-size:13px">\uD83C\uDFAB OYUN KODUN</span>',
      '  <b id="game-code" style="color:#fbbf24;font-size:20px;letter-spacing:1.5px;font-family:monospace">' + kod + '</b>',
      '  <button onclick="window.NDX_SHOP.copyCode()" style="padding:7px 16px;background:#fbbf24;color:#111;',
      'border:0;border-radius:8px;font-weight:800;cursor:pointer;font-size:13px">KOPYALA</button>',
      '  <span style="color:#64748b;font-size:12px;max-width:340px">',
      '    \u2192 Satin alirken Shopier \u2018SIPARIS NOTU\u2019 alanina yapistir',
      '  </span>',
      '</div>'
    ].join("");
  }

  function copyCode() {
    var kod = getCode();
    if (!kod) return;
    try { navigator.clipboard.writeText(kod); } catch (e) {}
    alert("Kod kopyalandi: " + kod + "\n\nShopier'de 'SIPARIS NOTU' alanina yapistir.");
  }

  function renderDeckCards(S) {
    // sahip olunan desteler (unlock edilmiş)
    var owned = {};
    try { owned = JSON.parse(localStorage.getItem("NDX_UNLOCKED") || "{}"); } catch (e) {}

    // Vitrin kapaliysa bilgilendirme + Kurucu Paketi goster
    if (!DECKS.length) {
      var kurucu = (window.NDX_FOUNDER && window.NDX_FOUNDER.renderCard)
        ? window.NDX_FOUNDER.renderCard() : "";
      var ozgun = (window.NDX_renderOriginals ? window.NDX_renderOriginals() : "");
      return renderCodeStrip() +
        '<div style="grid-column:1/-1;text-align:center;padding:26px 20px;background:linear-gradient(180deg,#0f172a,#0a0f1e);' +
        'border:1px solid #334155;border-radius:14px">' +
        '  <div style="font-size:38px;margin-bottom:6px">&#127183;</div>' +
        '  <h3 style="color:#fbbf24;margin:0 0 6px;font-size:20px">Tum Kartlar Ucretsiz</h3>' +
        '  <p style="color:#94a3b8;margin:0;font-size:14px">89.199 gercek kart — hepsi acik, odeme yok.</p>' +
        '</div>' + kurucu + ozgun;
    }

    return renderCodeStrip() + DECKS.map(function (d) {
      var acik = !!owned[d.id];
      return [
        '<div class="pack-offer ndx-deck" data-deck="' + d.key + '" style="position:relative">',
        '  <div class="pack-art" style="padding:0;overflow:hidden;border-radius:10px">',
        '    <img src="' + d.img + '" alt="' + d.name + '" style="width:100%;height:100%;object-fit:cover;display:block">',
        '  </div>',
        '  <h3>' + d.name + '</h3>',
        '  <p>' + d.sub + '</p>',
        acik
          ? '<button class="px-btn px-btn-gold" onclick="window.NDX_SHOP.openDeck(\'' + d.key + '\')">\u25B6 DESTEYİ AÇ</button>'
          : '<button class="px-btn px-btn-gold" onclick="window.NDX_SHOP.buy(\'' + d.key + '\')">SATIN AL · ' + d.price + ' TL</button>',
        '</div>'
      ].join("");
    }).join("");
  }

  function buy(key) {
    var d = DECKS.filter(function (x) { return x.key === key; })[0];
    if (!d) return;

    var kod = getCode();   // her zaman bir kod dondurur (gerekirse uretir)
    if (kod) { try { navigator.clipboard.writeText(kod); } catch (e) {} }

    alert(
      (kod ? "Oyun kodun kopyalandi: " + kod : "Kod uretilemedi") +
      "\n\nShopier'de 'SIPARIS NOTU' alanina yapistir." +
      "\nOdeme onaylaninca deste otomatik acilir."
    );
    window.open("https://www.shopier.com/" + d.id, "_blank");
  }

  // Bir deste satin alindi mi?
  // NOT: NDX_UNLOCKED yereldir ve degistirilebilir; nihai dogrulama sunucudadir (syncEntitlements).
  function isOwned(key) {
    var d = DECKS.filter(function (x) { return x.key === key; })[0];
    if (!d) return false;
    var owned = {};
    try { owned = JSON.parse(localStorage.getItem("NDX_UNLOCKED") || "{}"); } catch (e) {}
    return !!owned[String(d.id)];
  }

  function openDeck(key) {
    var d = DECKS.filter(function (x) { return x.key === key; })[0];
    if (!d) return;

    // KILIT: odeme onayi yoksa kart verme
    if (!isOwned(key)) {
      var git = confirm(d.name + " henuz satin alinmadi.\n\nShopier'den " + d.price + " TL odedikten sonra acilir.\n\nSimdi satin almak ister misin?");
      if (git) buy(key);
      return;
    }

    if (window.UI_PACKS && window.UI_PACKS.renderDeckOpen) {
      window.UI_PACKS.renderDeckOpen(key);
    } else {
      alert(d.name + " acildi! (" + d.cards + " kart)");
    }
  }

  // Shopier'den gelen kodu kontrol et → sahip olunanları güncelle
  function syncEntitlements() {
    var kod = getCode();
    if (!kod || !window.fetch) return;
    fetch(API + "/api/entitlements?code=" + encodeURIComponent(kod))
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.ok) return;

        // ══════ SUNUCU DOGRULAMASI (guvenlik) ══════
        // Sunucu "yok" derse yerel kilidi KAPAT. Boylece
        // localStorage'a elle yazan sahte sahiplik CALISMAZ.
        if (!j.items || !j.items.length) {
          var eski = {};
          try { eski = JSON.parse(localStorage.getItem("NDX_UNLOCKED") || "{}"); } catch (e) {}
          if (Object.keys(eski).length) {
            localStorage.setItem("NDX_UNLOCKED", "{}");
            localStorage.removeItem("NDX_GRANTED");
            console.warn("[NDX] Sunucuda satin alma yok — yerel kilit kapatildi");
          }
          return;
        }

        var owned = {};
        try { owned = JSON.parse(localStorage.getItem("NDX_UNLOCKED") || "{}"); } catch (e) {}
        j.items.forEach(function (it) {
          if (it.productId) owned[String(it.productId)] = true;
        });
        localStorage.setItem("NDX_UNLOCKED", JSON.stringify(owned));

        // ODEME ONAYLANDI → kilitli kartlari envantere YAZ
        if (window.STORE && window.STORE.unlockDeckToCollection) {
          j.items.forEach(function (it) {
            if (it.productId) {
              var n = window.STORE.unlockDeckToCollection(String(it.productId));
              if (n > 0) console.log("[NDX] urun " + it.productId + " acildi: " + n + " kart eklendi");
            }
          });
        }
        if (window.APP && window.APP.navigate) window.APP.navigate("packs");
      })
      .catch(function () {});
  }

  window.NDX_SHOP = {
    DECKS: DECKS,
    renderDeckCards: renderDeckCards,
    renderCodeStrip: renderCodeStrip,
    copyCode: copyCode,
    buy: buy,
    openDeck: openDeck,
    isOwned: isOwned,
    getCode: getCode,
    sync: syncEntitlements
  };

  // sayfa açılınca + 20 sn'de bir hakları kontrol et
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      setTimeout(syncEntitlements, 2500);
      setInterval(syncEntitlements, 20000);
    });
  } else {
    setTimeout(syncEntitlements, 2500);
    setInterval(syncEntitlements, 20000);
  }
})();

// ═══════════════════════════════════════════════════════════════
// NDX ORIGINALS — Özgün sleeve vitrini (telif riski SIFIR)
// ═══════════════════════════════════════════════════════════════
(function () {
  if (typeof window === 'undefined') return;

  var RENK = { MYTHIC: '#e056fd', LEGENDARY: '#f9ca24', EPIC: '#4b7bec', RARE: '#20bf6b' };

  window.NDX_renderOriginals = function () {
    var G = window.BUDDYFIGHT_SLEEVE_GALLERY || [];
    var ndx = [];
    for (var i = 0; i < G.length; i++) { if (G[i].ndxOriginal) ndx.push(G[i]); }
    if (!ndx.length) return '';

    var h = '';
    h += '<div style="margin:32px 0">';
    h += '<h3 style="font-size:20px;margin:0 0 6px">🎨 NDX Originals</h3>';
    h += '<p style="opacity:.7;font-size:13px;margin:0 0 18px">Tamamen <b>bize özgü</b> çizimler. ';
    h += 'One Piece evreninin ırklarından esinlenildi, hiçbir resmî karakter kullanılmadı. ';
    h += '<b>Telif riski sıfır.</b></p>';
    h += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px">';

    for (var j = 0; j < ndx.length; j++) {
      var s = ndx[j];
      var renk = RENK[s.rarity] || '#888';
      h += '<div style="background:#151a28;border:1px solid #2a3450;border-radius:10px;overflow:hidden">';
      h += '<img src="' + s.art + '" alt="' + s.name + '" loading="lazy" style="width:100%;display:block;aspect-ratio:2/3;object-fit:cover">';
      h += '<div style="padding:10px">';
      h += '<div style="font-size:12px;font-weight:700;line-height:1.3;min-height:32px">' + s.name + '</div>';
      h += '<div style="display:flex;align-items:center;justify-content:space-between;margin-top:8px">';
      h += '<span style="font-size:9px;letter-spacing:.5px;color:' + renk + ';border:1px solid ' + renk + ';border-radius:3px;padding:1px 5px">' + s.rarity + '</span>';
      h += '<span style="font-size:14px;font-weight:800;color:#f9ca24">' + s.price + ' TL</span>';
      h += '</div>';
      h += '<button data-ndx-sleeve="' + s.id + '" style="width:100%;margin-top:8px;padding:7px;background:#f9ca24;color:#0a0e17;border:0;border-radius:5px;font-weight:800;font-size:11px;cursor:pointer">SATIN AL</button>';
      h += '</div></div>';
    }

    h += '</div></div>';
    return h;
  };

  window.ndxBuySleeve = function (id) {
    var G = window.BUDDYFIGHT_SLEEVE_GALLERY || [];
    var s = null;
    for (var i = 0; i < G.length; i++) { if (G[i].id === id) { s = G[i]; break; } }
    if (!s) return;

    if (window.NDX_PENDING_TX && typeof window.NDX_PENDING_TX.begin === 'function') {
      window.NDX_PENDING_TX.begin({ type: 'sleeve', id: id, name: s.name, tl: s.price });
    }
    alert('🎨 ' + s.name + '\n\nFiyat: ' + s.price + ' TL\n\nShopier mağazasına yönlendiriliyorsunuz.\nÖdeme sonrası size özel aktivasyon kodu verilecek.');
    window.open('https://shopier.com/umutto7', '_blank');
  };

  // Olay delegasyonu
  document.addEventListener('click', function (e) {
    var b = e.target;
    while (b && b !== document.body) {
      if (b.getAttribute && b.getAttribute('data-ndx-sleeve')) {
        window.ndxBuySleeve(b.getAttribute('data-ndx-sleeve'));
        return;
      }
      b = b.parentNode;
    }
  });
})();

/* ═══ SHOPIER ÜRÜN ID'LERİ (canlı) ═══ */
window.NDX_SHOPIER_ID = {
  "balikadam": "53673634",
  "mink": "53673636",
  "dev": "53673637",
  "lunarian": "53673639",
  "oni": "53673641",
  "uzunkol": "53673642",
  "tontatta": "53673643",
  "gokyuzu": "53673644",
  "yilanboyun": "53673645",
  "ucgoz": "53673647",
  "uzunbacak": "53673648",
  "denizkizi": "53673650"
};
window.NDX_SHOPIER_FOUNDER = '53673654';

// Sleeve satın alma — gerçek Shopier ürününe yönlendir
window.ndxBuySleeveReal = function (sleeveId) {
  var key = String(sleeveId).replace('ndx_o_', '');
  var pid = (window.NDX_SHOPIER_ID || {})[key];
  var G = window.BUDDYFIGHT_SLEEVE_GALLERY || [];
  var s = null;
  for (var i = 0; i < G.length; i++) if (G[i].id === sleeveId) { s = G[i]; break; }
  var ad = s ? s.name : sleeveId;
  var tl = s ? s.price : 25;
  if (window.NDX_PENDING_TX && window.NDX_PENDING_TX.begin)
    window.NDX_PENDING_TX.begin({ type: 'sleeve', id: sleeveId, name: ad, tl: tl });
  alert('\uD83C\uDFA8 ' + ad + '\n\nFiyat: ' + tl + ' TL\n\nShopier ödeme sayfasına yönlendiriliyorsunuz.');
  window.open(pid ? ('https://www.shopier.com/' + pid) : 'https://shopier.com/umutto7', '_blank');
};

// Eski fonksiyonu gerçek ürün yönlendirmesiyle değiştir
if (window.ndxBuySleeveReal) window.ndxBuySleeve = window.ndxBuySleeveReal;
