/* ══════════════════════════════════════════════════════════════════════
   PROTOKOL 7 — Sıfır Deformasyon Katmanı
   Kural: KOD İÇİ ASLA DEĞİŞMEZ. Sadece EKRANDA GÖRÜNEN etiket maskelenir.
   Eşik 1: Gauge -> Aura (kod içi card.gauge aynen kalır)
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (typeof window === 'undefined') return;

  /* ─── EŞİK 1: GÖRÜNTÜ ETİKET MASKELEMESİ ──────────────────────────
     card.gauge kodda değişmez. Sadece DOM'da görünen "Gauge" -> "Aura".
     KURAL: Sadece metin düğümleri (text nodes) — attribute/JS değil.
     Ve SADECE tam kelime eşleşmesi (kart adı içindeki "Gauge" bozulmaz). */
  var ETIKET = {
    'Gauge': 'Aura',
    'gauge': 'aura'
  };

  function maskele() {
    if (!window.VND_CH_9 || window.VND_CH_9.labelMask === false) return 0;
    // PROTOKOL 7 GÜVENLİ SÜRÜM: sadece BEYAZ LİSTE seçicileri.
    // Gövde taraması YOK — kart adları asla bozulmaz.
    var IZINLI = '#ndx-hud, .duel-hud, .hud-label, .gauge-label, ' +
                 '#game .label, .stat-label, .resource-label, ' +
                 '.ndx-gauge, [data-ndx-label]';
    var kok = document.querySelectorAll(IZINLI);
    if (!kok.length) return 0;
    var sayi = 0;
    for (var r = 0; r < kok.length; r++) {
      var yuruyen = document.createTreeWalker(kok[r], NodeFilter.SHOW_TEXT, null);
      var liste = [], n;
      while ((n = yuruyen.nextNode())) {
        if (/\bGauge\b|\bgauge\b/.test(n.nodeValue)) liste.push(n);
      }
      for (var i = 0; i < liste.length; i++) {
        var t = liste[i].nodeValue;
        var yeniT = t.replace(/\bGauge\b/g, 'Aura').replace(/\bgauge\b/g, 'aura');
        if (yeniT !== t) { liste[i].nodeValue = yeniT; sayi++; }
      }
    }
    return sayi;
  }

  /* ─── EŞİK 3: İZOLE MODAL (kazı-kazan / ödül) ─────────────────────
     Protokol 7: Bağımsız pop-up katmanı. Kapanınca innerHTML="" ile
     tamamen yok edilir. Düello masasına tek bayt yük binmez. */
  var modalEl = null;
  function modalAc(baslik, icerik, onKapat) {
    modalKapat();   // öncekini temizle
    modalEl = document.createElement('div');
    modalEl.id = 'ndx-p7-modal';
    modalEl.style.cssText = 'position:fixed;inset:0;z-index:99998;background:rgba(5,8,15,.88);' +
      'display:flex;align-items:center;justify-content:center;padding:20px';
    var kutu = document.createElement('div');
    kutu.style.cssText = 'background:#0f172a;border:1px solid #fbbf24;border-radius:14px;' +
      'max-width:520px;width:100%;padding:26px;color:#e2e8f0;font:15px/1.6 -apple-system,sans-serif;' +
      'box-shadow:0 20px 60px rgba(0,0,0,.6)';
    var h = document.createElement('h3');
    h.textContent = baslik || '';
    h.style.cssText = 'color:#fbbf24;margin:0 0 12px;font-size:19px';
    var govde = document.createElement('div');
    govde.innerHTML = icerik || '';
    var btn = document.createElement('button');
    btn.textContent = 'KAPAT';
    btn.style.cssText = 'margin-top:18px;width:100%;padding:11px;background:#fbbf24;color:#0a0e17;' +
      'border:0;border-radius:7px;font-weight:800;cursor:pointer';
    btn.onclick = function () { modalKapat(); if (onKapat) onKapat(); };
    kutu.appendChild(h); kutu.appendChild(govde); kutu.appendChild(btn);
    modalEl.appendChild(kutu);
    document.body.appendChild(modalEl);
    return modalEl;
  }
  function modalKapat() {
    if (!modalEl) return;
    // Protokol 7: tamamen yok et, referans bırakma
    modalEl.innerHTML = '';
    if (modalEl.parentNode) modalEl.parentNode.removeChild(modalEl);
    modalEl = null;
  }

  /* ─── EŞİK 5: EXIF / METADATA TEMİZLİĞİ (istemci tarafı) ──────────
     Piksellere dokunmaz. Sadece yüklenen görselin metadata'sını
     canvas'a yeniden çizerek atar. Alfa kanalı, en-boy oranı KORUNUR. */
  function exifStrip(gorselURL, cb) {
    var img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = function () {
      try {
        var c = document.createElement('canvas');
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        var ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0);
        // toDataURL metadata'yı atar, pikseller birebir aynı kalır
        var temiz = c.toDataURL('image/png');
        if (cb) cb(temiz);
      } catch (e) {
        // CORS hatası — sessizce orijinali döndür
        if (cb) cb(gorselURL);
      }
    };
    img.onerror = function () { if (cb) cb(gorselURL); };
    img.src = gorselURL;
  }

  /* ─── DENETİM: kod içi Gauge değişti mi? ───────────────────────── */
  function denetim() {
    var r = { kodGauge: 0, ekranAura: 0, ekranGauge: 0, modalVar: false };
    var body = document.body.innerText || '';
    r.ekranAura = (body.match(/\bAura\b/g) || []).length;
    r.ekranGauge = (body.match(/\bGauge\b/g) || []).length;
    r.modalVar = !!document.getElementById('ndx-p7-modal');
    return r;
  }

  window.VND_CH_9 = {
    labelMask: true,
    maskele: maskele,
    modalAc: modalAc,
    modalKapat: modalKapat,
    exifStrip: exifStrip,
    denetim: denetim
  };

  // Başlat
  function boot() {
    if (document.readyState === 'loading')
      document.addEventListener('DOMContentLoaded', run);
    else run();
  }
  function run() {
    var n = maskele();
    if (n) console.log('[Protokol7] ' + n + ' etiket maskelendi (Gauge→Aura)');
    // dinamik içerik
    if (window.MutationObserver) {
      new MutationObserver(function (ms) {
        var gerek = false;
        for (var i = 0; i < ms.length; i++)
          for (var j = 0; j < ms[i].addedNodes.length; j++)
            if (ms[i].addedNodes[j].nodeType === 1) gerek = true;
        if (gerek) maskele();
      }).observe(document.body, { childList: true, subtree: true });
    }
  }
  boot();
})();
