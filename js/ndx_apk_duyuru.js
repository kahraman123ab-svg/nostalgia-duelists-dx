/* NDX APK DUYURU — sürüm güncelleme bildirimi
   v8 Gold + v9.1 ayrı ayrı sunulur. Kullanıcı hangisini isterse.
   Sıfır deformasyon: sadece kendi panelini açar, oyun DOM'una dokunmaz. */
(function () {
  'use strict';
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  var GORULDU = 'ndx_apk_duyuru_v81';
  var SURUMLER = [
    {
      ad: 'v8.1 — Mağazalı',
      alt: 'Güncel · 851 MB · Shopier',
      not: 'v8.0 gövdesi + mağaza katmanı.',
      url: 'https://github.com/kahraman123ab-svg/nostalgia-duelists-dx/releases/download/v8.1-geo-shield/NDX_v8.1_GeoShield.apk',
      vurgu: true
    },
    {
      ad: 'v8.0 Console Gold',
      alt: 'Klasik gold · 858 MB',
      not: 'Gold konsol arayüzü, titreşim motoru.',
      url: 'https://github.com/kahraman123ab-svg/nostalgia-duelists-dx/releases/download/v8.0-console-gold/NDX_v8.0_ConsoleGold_GeoShield.apk',
      vurgu: false
    }
  ];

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

  function dugme(s) {
    var a = document.createElement('a');
    a.textContent = s.ad;
    a.href = s.url;
    a.setAttribute('style', [
      'display:block', 'padding:11px 14px', 'margin-bottom:8px',
      'background:' + (s.vurgu ? '#fbbf24' : '#232034'),
      'color:' + (s.vurgu ? '#1a1426' : '#e5e7eb'),
      'border:1px solid ' + (s.vurgu ? '#fbbf24' : '#3a3350'),
      'border-radius:9px', 'text-decoration:none',
      'font-weight:' + (s.vurgu ? '700' : '600'), 'font-size:13.5px'
    ].join(';'));
    var alt = document.createElement('span');
    alt.textContent = s.alt;
    alt.setAttribute('style', 'display:block;font-weight:400;font-size:11.5px;opacity:.68;margin-top:2px');
    a.appendChild(alt);
    return a;
  }

  function ac() {
    if (document.getElementById('ndx-apk-duyuru')) return;
    var k = document.createElement('div');
    k.id = 'ndx-apk-duyuru';
    k.setAttribute('style', [
      'position:fixed', 'inset:auto 12px 12px auto', 'z-index:2147483000',
      'max-width:340px', 'background:#12101c', 'color:#e5e7eb',
      'border:1px solid #2d2740', 'border-radius:14px',
      'padding:16px 18px',
      'font:14px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif',
      'box-shadow:0 12px 40px rgba(0,0,0,.6)'
    ].join(';'));

    var baslik = document.createElement('div');
    baslik.textContent = '📦 Uygulama sürümleri';
    baslik.setAttribute('style', 'font-weight:700;color:#fbbf24;margin-bottom:10px;font-size:15px');

    var govde = document.createElement('div');
    govde.innerHTML =
      '<b style="color:#fca5a5">Önce eski uygulamayı silin</b>, sonra yenisini kurun. ' +
      'İmza yenilendiği için üzerine kurulum Android tarafından reddedilir.' +
      '<div style="color:#9ca3af;font-size:12px;margin-top:6px">Oyun motoru v8.0 ile aynı — sadece mağaza katmanı eklendi. Kayıtlarınız silinmez.</div>';

    govde.setAttribute('style', 'color:#c9cbd6;margin-bottom:12px;font-size:13px');

    k.appendChild(baslik);
    k.appendChild(govde);
    for (var i = 0; i < SURUMLER.length; i++) k.appendChild(dugme(SURUMLER[i]));

    var son = document.createElement('button');
    son.textContent = 'Sonra';
    son.setAttribute('style', 'width:100%;margin-top:4px;padding:9px 14px;background:transparent;' +
      'color:#8b8fa3;border:1px solid #2d2740;border-radius:9px;cursor:pointer;' +
      'font-size:13px;font-family:inherit');
    son.onclick = kapat;
    k.appendChild(son);

    document.body.appendChild(k);
  }

  function boot() {
    if (apkIcinde()) return;
    try { if (localStorage.getItem(GORULDU)) return; } catch (e) {}
    setTimeout(ac, 2600);
  }

  window.NDX_APK_DUYURU = {
    ac: ac, kapat: kapat, surumler: SURUMLER,
    // Elle aç: NDX_APK_DUYURU.ac()
  };

  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
