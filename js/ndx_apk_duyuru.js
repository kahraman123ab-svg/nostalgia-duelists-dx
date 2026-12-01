/* NDX APK DUYURU — sürüm güncelleme bildirimi
   Amaç: kullanıcı yeni imzalı APK'yı bilsin, eskisini silmesi gerektiğini anlasın.
   Sıfır deformasyon: sadece kendi panelini açar, oyun DOM'una dokunmaz. */
(function () {
  'use strict';
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  var SURUM = '9.1';
  var GORULDU = 'ndx_apk_duyuru_v91';
  var INDI = 'https://github.com/kahraman123ab-svg/nostalgia-duelists-dx/releases/download/v9.1-geo-shield/NDX_v9.1_GeoShield.apk';
  var SAYFA = 'https://github.com/kahraman123ab-svg/nostalgia-duelists-dx/releases';

  // APK içinde miyiz? (WebView: appassets.androidplatform.net)
  function apkIcinde() {
    return /androidplatform\.net/.test(location.hostname) ||
           /file:/.test(location.protocol) ||
           (window.AndroidBridge !== undefined);
  }

  function kapat() {
    var p = document.getElementById('ndx-apk-duyuru');
    if (p) p.remove();
    try { localStorage.setItem(GORULDU, '1'); } catch (e) {}
  }

  function ac() {
    if (document.getElementById('ndx-apk-duyuru')) return;
    var k = document.createElement('div');
    k.id = 'ndx-apk-duyuru';
    // Yalnızca kendi katmanı — oyun DOM'una sızma yok
    k.setAttribute('style', [
      'position:fixed', 'inset:auto 12px 12px auto', 'z-index:2147483000',
      'max-width:340px', 'background:#12101c', 'color:#e5e7eb',
      'border:1px solid #2d2740', 'border-radius:14px',
      'padding:16px 18px', 'font:14px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif',
      'box-shadow:0 12px 40px rgba(0,0,0,.6)'
    ].join(';'));
    var baslik = document.createElement('div');
    baslik.textContent = '📦 Yeni sürüm v' + SURUM;
    baslik.setAttribute('style', 'font-weight:700;color:#fbbf24;margin-bottom:8px;font-size:15px');
    var govde = document.createElement('div');
    govde.setAttribute('style', 'color:#c9cbd6;margin-bottom:12px');
    govde.innerHTML =
      'Uygulamanın imzası yenilendi.<br><br>' +
      '<b style="color:#fca5a5">Önce eski uygulamayı silin</b>, sonra yenisini kurun. ' +
      'Eski sürümün üzerine kurulum Android tarafından reddedilir.<br><br>' +
      '<span style="color:#9ca3af;font-size:12.5px">Kayıtlarınız silinmez; oyun verisi cihazda kalır.</span>';
    var satir = document.createElement('div');
    satir.setAttribute('style', 'display:flex;gap:8px');
    var btn = document.createElement('a');
    btn.textContent = 'APK indir';
    btn.href = INDI;
    btn.setAttribute('style', 'flex:1;text-align:center;padding:10px 14px;background:#fbbf24;color:#1a1426;' +
      'border-radius:9px;text-decoration:none;font-weight:700;font-size:13.5px');
    var son = document.createElement('button');
    son.textContent = 'Sonra';
    son.setAttribute('style', 'padding:10px 14px;background:#232034;color:#c9cbd6;border:1px solid #332d47;' +
      'border-radius:9px;cursor:pointer;font-size:13.5px;font-family:inherit');
    son.onclick = kapat;
    satir.appendChild(btn);
    satir.appendChild(son);
    k.appendChild(baslik);
    k.appendChild(govde);
    k.appendChild(satir);
    document.body.appendChild(k);
  }

  function boot() {
    // Panel sadece site içinde gösterilir, uygulama içinde gösterilmez
    if (apkIcinde()) return;
    try { if (localStorage.getItem(GORULDU)) return; } catch (e) {}
    setTimeout(ac, 2600);   // oyun açılsın, sonra rahatsız et
  }

  window.NDX_APK_DUYURU = { ac: ac, kapat: kapat, surum: SURUM, indir: INDI, sayfa: SAYFA };

  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
