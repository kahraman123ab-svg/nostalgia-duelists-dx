/* ══════════════════════════════════════════════════════════════════════
   NDX GUARD v2 — Madde 17, 19, 20, 28, 30
   İLKE: Mevcut fonksiyonlara MÜDAHALE YOK. Sadece gözlemci katman.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (typeof window === 'undefined') return;

  var CFG = {
    // ── Madde 30: Kod 35 — plansız güncelleme yasağı ──
    // Güncelleme sadece senin onayınla. Otomatik yükleme yok.
    allowAutoUpdate: false,
    // ── Madde 17: takedown listesi ──
    takedownURL: 'data/takedown.json',
    // ── Madde 19: kill-switch ──
    modeURL: 'data/ghost_mode.json'
  };

  /* ═══ MADDE 17: UYARI → İÇERİK GİZLEME ═══════════════════════════════
     DMCA bildirimi gelen kart ID'leri burada listelenir.
     Liste bir JSON dosyasından okunur — kod değişmez, sadece veri.
     Gizleme yöntemi: görsel AYNI kalır, sadece o kart galeriden çıkar. */
  var engellenen = {};
  function takedownYukle() {
    fetch(CFG.takedownURL + '?t=' + Date.now())
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || !d.blocked) return;
        for (var i = 0; i < d.blocked.length; i++) engellenen[d.blocked[i]] = true;
        var n = Object.keys(engellenen).length;
        if (n) console.log('[Guard] ' + n + ' kart DMCA listesinde — galeriden gizlendi');
        gizle();
      })
      .catch(function () {});
  }
  function gizle() {
    var ids = Object.keys(engellenen);
    if (!ids.length) return;
    // Sadece görünür kart elementlerini sakla — oyun mantığına dokunma
    var sel = ids.map(function (id) { return '[data-card-id="' + id + '"]'; }).join(',');
    try {
      var el = document.querySelectorAll(sel);
      for (var i = 0; i < el.length; i++) {
        el[i].style.display = 'none';
        el[i].setAttribute('data-ndx-hidden', '1');
      }
    } catch (e) {}
  }
  function engelliMi(cardId) {
    return !!engellenen[String(cardId)];
  }

  /* ═══ MADDE 19: KILL-SWITCH ═══════════════════════════════════════════
     Uzaktan JSON → mod. Kod değişmez, veri değişir.
     'normal'    : her şey açık
     'safe'      : tescilli kart görselleri soluklaştırılır (gizlenmez)
     'blackout'  : tüm arşiv kapatılır, bakım ekranı                      */
  var mod = 'normal';
  function modYukle() {
    fetch(CFG.modeURL + '?t=' + Date.now())
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || !d.mode) return;
        mod = d.mode;
        uygula(d);
      })
      .catch(function () {});
  }
  function uygula(d) {
    if (mod === 'normal') return;
    if (mod === 'blackout') {
      var perde = document.createElement('div');
      perde.id = 'ndx-blackout';
      perde.style.cssText = 'position:fixed;inset:0;background:#0a0e17;z-index:2147483000;' +
        'display:flex;align-items:center;justify-content:center;flex-direction:column;' +
        'color:#94a3b8;font:16px/1.7 -apple-system,sans-serif;text-align:center;padding:24px';
      perde.innerHTML = '<div style="font-size:52px;margin-bottom:14px">🔒</div>' +
        '<h2 style="color:#fbbf24;margin:0 0 10px;font-size:22px">Arşiv Geçici Kapalı</h2>' +
        '<p style="max-width:380px;margin:0">Bakım çalışması sürüyor.<br>Lütfen daha sonra tekrar deneyin.</p>' +
        (d && d.contact ? '<p style="margin-top:18px;font-size:12px;opacity:.6">' + d.contact + '</p>' : '');
      document.body.appendChild(perde);
    } else if (mod === 'safe') {
      // Görsel SOLUKLAŞTIRILIR, silinmez — deformasyon değil, görünürlük azaltma
      var st = document.createElement('style');
      st.textContent = '#board img, .card img, [data-card-id] img{' +
        'filter:grayscale(.85) blur(3px);opacity:.25}';
      document.head.appendChild(st);
    }
  }

  /* ═══ MADDE 28: GLOBAL TRY-CATCH ══════════════════════════════════════
     DİKKAT: Sadece LOGLAR, oyunu durdurmaz. Ve her hatayı KOZMETİK olarak
     gizlemez — sadece yakalar ve raporlar. Oyun davranışı DEĞİŞMEZ. */
  var hatalar = [];
  function hataYakala() {
    window.addEventListener('error', function (e) {
      hatalar.push({
        t: Date.now(),
        msg: e.message || String(e.error),
        src: (e.filename || '') + ':' + (e.lineno || 0)
      });
      if (hatalar.length > 50) hatalar.shift();
      // Konsola yaz — sessizce yutma
      console.warn('[Guard] hata yakalandı:', e.message);
    }, true);
    window.addEventListener('unhandledrejection', function (e) {
      hatalar.push({ t: Date.now(), msg: 'promise: ' + String(e.reason), src: 'async' });
      if (hatalar.length > 50) hatalar.shift();
    });
  }
  function hataRaporu() { return hatalar.slice(); }

  /* ═══ MADDE 20: DMCA YANIT ŞABLONLARI ═════════════════════════════════
     Hazır metinler. Kopyala-yapıştır. Kod değil, veri. */
  var SABLON = {
    ilkYanit: function (gonderen) {
      return 'Sayın ' + (gonderen || 'Yetkili') + ',\n\n' +
        'Bildiriminiz alındı. Kayıt numarası: NDX-' + Date.now().toString(36).toUpperCase() + '.\n\n' +
        'Talebiniz 24 saat içinde değerlendirilecek ve ilgili içerik kaldırılacaktır. ' +
        'DMCA 17 U.S.C. § 512(c) kapsamında güvenli liman uyumluluğu taahhüt ediyoruz.\n\n' +
        'Bu arşiv ticari bir ürün değildir; hiçbir tescilli içerik satılmamaktadır. ' +
        'Sitede satılan tüm ürünler tamamen özgün çizimler ve kozmetik dijital varlıklardır.\n\n' +
        'Saygılarımızla,\nNDX Arşiv Yönetimi';
    },
    kaldirildi: function (url) {
      return 'İlgili içerik kaldırılmıştır.\n\nKaldırılan: ' + (url || '[URL]') + '\n' +
        'Tarih: ' + new Date().toISOString().slice(0, 10) + '\n\n' +
        'Bu kaldırma, herhangi bir hakkın ihlal edildiğinin kabulü anlamına gelmez. ' +
        'İyi niyetli uyum kapsamında yapılmıştır.\n\nNDX Arşiv Yönetimi';
    },
    karsiBildirim: function (url, sebep) {
      return 'KARŞI BİLDİRİM (DMCA § 512(g))\n\n' +
        'Kaldırılan içerik: ' + (url || '[URL]') + '\n\n' +
        'Gerekçe: ' + (sebep || '[GEREKÇE]') + '\n\n' +
        'Bu içeriğin yanlışlıkla veya yanlış tanımlama nedeniyle kaldırıldığına inanıyorum. ' +
        'Yalancı şahitlik cezası altında, bu bildirimin doğru olduğunu beyan ederim.\n\n' +
        'NDX Arşiv Yönetimi';
    }
  };

  /* ═══ MADDE 30: KOD 35 — güncelleme disiplini ═════════════════════════
     Otomatik güncelleme YOK. Servis worker güncellemesi de yok.
     Sadece kullanıcı "yenile" derse. */
  function kod35() {
    if (CFG.allowAutoUpdate) return;
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then(function (regs) {
        // Kayıtlı SW varsa güncelleme tetikleme
        regs.forEach(function (r) { /* dokunma */ });
      }).catch(function () {});
    }
    window.NDX_NO_AUTO_UPDATE = true;
  }

  /* ═══ BAŞLAT ══════════════════════════════════════════════════════════ */
  function boot() {
    hataYakala();
    kod35();
    takedownYukle();
    modYukle();
    console.log('[Guard v2] Madde 17/19/20/28/30 aktif — oyun koduna müdahale yok');
  }

  window.NDX_GUARD = {
    engelliMi: engelliMi,
    hataRaporu: hataRaporu,
    sablon: SABLON,
    mod: function () { return mod; },
    config: CFG
  };

  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
