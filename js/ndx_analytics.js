/* NDX Analytics — hafif, çerezsiz, kendi sayacımız
   GoatCounter kodu eklenince otomatik çalışır.
   Kod yoksa hiçbir şey yapmaz (hata vermez). */
(function () {
  // GoatCounter endpoint — kullanıcı hesap açınca buraya yazar
  var GOATCOUNTER_URL = window.NDX_GOATCOUNTER || "";  // ör: "https://ndx.goatcounter.com/count"

  // 1) Sayfa görüntüleme
  if (GOATCOUNTER_URL) {
    var s = document.createElement("script");
    s.async = true;
    s.src = "//gc.zgo.at/count.js";
    s.setAttribute("data-goatcounter", GOATCOUNTER_URL);
    document.head.appendChild(s);
  }

  // 2) Yerel olay sayacı (GoatCounter olmasa da çalışır)
  var KEY = "NDX_STATS";
  function stats() {
    try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; }
  }
  function bump(olay) {
    var s = stats();
    s[olay] = (s[olay] || 0) + 1;
    s._son = new Date().toISOString();
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
    if (window.goatcounter && window.goatcounter.count) {
      try { window.goatcounter.count({ path: olay, event: true }); } catch (e) {}
    }
  }

  // 3) İlk açılış + oturum
  if (!sessionStorage.getItem("NDX_SESSION")) {
    sessionStorage.setItem("NDX_SESSION", "1");
    bump("ziyaret");
  }

  window.NDX_ANALYTICS = { bump: bump, stats: stats, aktif: !!GOATCOUNTER_URL };
})();
