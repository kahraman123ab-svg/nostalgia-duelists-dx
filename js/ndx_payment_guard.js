/* ============================================================================
   NDX PAYMENT GUARD — Ödeme Güvenliği (Madde 4: Local State Lock)
   ============================================================================
   SORUN: Müşteri 3D Secure'a geçince Android oyunu RAM için kapatır.
          Para gider, kart gelmez.
   ÇÖZÜM: Ödeme anında durumu localStorage'a mühürle.
          Oyun tekrar açılınca "ödeme geldi mi?" diye kontrol et.
   ============================================================================ */
(function () {
  "use strict";

  var PENDING_KEY = "NDX_PENDING_TX";
  var LAST_KEY = "NDX_LAST_ORDER";

  /* ---- 1) Ödeme başladığında mühürle ---- */
  function beginPayment(productId, productName, price) {
    var tx = {
      id: "ORD_" + Date.now().toString(36).toUpperCase(),
      productId: String(productId),
      name: productName,
      price: price,
      status: "AWAITING_PAYMENT",
      startedAt: new Date().toISOString()
    };
    try { localStorage.setItem(PENDING_KEY, JSON.stringify(tx)); } catch (e) {}
    console.log("[NDX] Ödeme mührü:", tx.id);
    return tx;
  }

  /* ---- 2) Ödeme onaylandığında işaretle ---- */
  function markPaid(orderNo) {
    var tx = getPending();
    if (!tx) return null;
    tx.status = "PAID";
    tx.paidAt = new Date().toISOString();
    if (orderNo) tx.orderNo = String(orderNo);
    try { localStorage.setItem(PENDING_KEY, JSON.stringify(tx)); } catch (e) {}
    return tx;
  }

  /* ---- 3) Teslim edildi olarak kapat ---- */
  function markDelivered() {
    var tx = getPending();
    if (!tx) return null;
    tx.status = "DELIVERED";
    tx.deliveredAt = new Date().toISOString();
    try {
      localStorage.setItem(LAST_KEY, JSON.stringify(tx));
      localStorage.removeItem(PENDING_KEY);
    } catch (e) {}
    return tx;
  }

  function getPending() {
    try { return JSON.parse(localStorage.getItem(PENDING_KEY) || "null"); } catch (e) { return null; }
  }

  /* ---- 4) SAYFA AÇILINCA: yarım kalan ödeme var mı? ---- */
  function checkOnBoot() {
    var tx = getPending();
    if (!tx) return;
    if (tx.status === "AWAITING_PAYMENT" || tx.status === "PAID") {
      console.log("[NDX] Yarım kalan ödeme bulundu:", tx.id, tx.status);
      // Kullanıcıya bildir — kartları kaybetmedi
      setTimeout(function () {
        if (window.NDX_SHOP && window.NDX_SHOP.sync) {
          window.NDX_SHOP.sync();   // sunucuya sor, ödeme geldiyse aç
        }
      }, 1500);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", checkOnBoot);
  } else {
    checkOnBoot();
  }

  window.NDX_PAYMENT = {
    begin: beginPayment,
    markPaid: markPaid,
    markDelivered: markDelivered,
    getPending: getPending
  };
})();
