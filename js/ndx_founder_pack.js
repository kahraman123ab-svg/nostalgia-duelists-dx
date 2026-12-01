/* ============================================================================
   NDX FOUNDER PACK (KURUCU PAKETİ)
   ============================================================================
   Telif riski SIFIR: kart değil, oyun içi kozmetik satıyor.
   Ürün: Altın çerçeve + 50 deste yuvası + Kurucu rozeti
   ============================================================================ */
(function () {
  "use strict";

  var KEY = "NDX_FOUNDER";

  function isFounder() {
    try { return !!JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return false; }
  }

  function activFounder(code) {
    var data = {
      active: true,
      code: String(code || ""),
      since: new Date().toISOString(),
      tier: "FOUNDER"
    };
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
    try { localStorage.setItem("NDX_DECK_SLOTS", "50"); } catch (e) {}
    if (window.NDX_ANALYTICS) window.NDX_ANALYTICS.bump("kurucu_aktif");
    return data;
  }

  function deckSlots() {
    var n = parseInt(localStorage.getItem("NDX_DECK_SLOTS") || "0", 10);
    return n > 0 ? n : (isFounder() ? 50 : 10);
  }

  /* ---- Vitrin kartı ---- */
  function renderFounderCard() {
    var aktif = isFounder();
    return [
      '<div style="grid-column:1/-1;padding:24px;border-radius:14px;',
      'background:linear-gradient(135deg,#1a1206,#2d1f08);border:1px solid #fbbf2455">',
      '  <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">',
      '    <div style="font-size:38px">&#128081;</div>',
      '    <div style="flex:1;min-width:200px">',
      '      <h3 style="margin:0 0 4px;color:#fbbf24;font-size:19px">Kurucu Paketi</h3>',
      '      <p style="margin:0;color:#94a3b8;font-size:13px">Altın çerçeve &middot; 50 deste yuvası &middot; Kurucu rozeti &middot; Discord VIP</p>',
      '    </div>',
      aktif
        ? '<div style="padding:11px 24px;background:#065f46;color:#6ee7b7;border-radius:10px;font-weight:800;font-size:14px">&#10003; AKTİF</div>'
        : '<button onclick="window.NDX_FOUNDER.buy()" style="padding:11px 24px;background:#fbbf24;color:#111;border:0;border-radius:10px;font-weight:800;font-size:14px;cursor:pointer">SATIN AL &middot; 99 TL</button>',
      '  </div>',
      '</div>'
    ].join("");
  }

  function buy() {
    var kod = window.NDX_SHOP ? window.NDX_SHOP.getCode() : "";
    if (window.NDX_PAYMENT) window.NDX_PAYMENT.begin("founder", "Kurucu Paketi", 99);
    alert(
      "Kurucu Paketi &middot; 99 TL\n\n" +
      "Oyun kodun: " + (kod || "(üretilemedi)") + "\n\n" +
      "Shopier'de 'SİPARİŞ NOTU' alanına bu kodu yapıştır.\n" +
      "Ödeme onaylanınca paket otomatik açılır."
    );
    // TODO: Shopier ürün açıldığında gerçek ID yazılacak
    window.open("https://www.shopier.com/" + (window.NDX_SHOPIER_FOUNDER || "53673654"), "_blank");
  }

  /* ---- Kod girme kutusu ---- */
  function redeem(kod) {
    var k = String(kod || "").trim().toUpperCase();
    if (!/^NDX-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(k)) {
      return { ok: false, msg: "Kod formatı: NDX-XXXX-XXXX" };
    }
    return { ok: true, msg: "Kod kaydedildi. Sunucu kontrolü için sayfayı yenile." };
  }

  window.NDX_FOUNDER = {
    isFounder: isFounder,
    activate: activFounder,
    deckSlots: deckSlots,
    renderCard: renderFounderCard,
    buy: buy,
    redeem: redeem
  };
})();
