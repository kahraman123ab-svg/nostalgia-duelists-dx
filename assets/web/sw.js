/* Lucifer & Emperor: Crossover Arena — Service Worker (Offline Shell + Persistent Art Cache) */
const STATIC_CACHE = "lucifer-static-v1";
const ART_CACHE = "lucifer-card-art-v1";

const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/retro.css",
  "./css/apk_mobile.css",
  "./data/meta_bundle.js",
  "./js/apk_boot.js",
  "./js/apk_features.js",
  "./js/i18n.js",
  "./js/audio.js",
  "./js/state.js",
  "./js/renderer.js",
  "./js/engine.js",
  "./js/ai.js",
  "./js/ui_duel.js",
  "./js/ui_codex.js",
  "./js/ui_deckbuilder.js",
  "./js/ui_packs.js",
  "./js/ui_campaign.js",
  "./js/app.js",
  "./assets/arenas.png",
  "./assets/playmat/bf_cardback.webp",
  "./assets/playmat/bf_saikyou_playmat.webp",
  "./assets/playmat/bf_field_ref.webp"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== STATIC_CACHE && k !== ART_CACHE)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Never cache dynamic API or massive multi-MB json streams in Cache API (handled natively by APK assets/Java)
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/data/")) {
    return;
  }

  // Card art persistent cache (for both same-origin /assets/cards* and remote art URLs)
  const isCardArt =
    (url.origin === self.location.origin &&
      (url.pathname.startsWith("/assets/cards/") || url.pathname.startsWith("/assets/cards_art/"))) ||
    /\.(webp|jpg|jpeg|png)(\?.*)?$/i.test(url.pathname);

  if (isCardArt) {
    event.respondWith(
      caches.open(ART_CACHE).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        try {
          const net = await fetch(req, { referrerPolicy: "no-referrer" });
          if (net && net.ok) {
            cache.put(req, net.clone()).catch(() => {});
          }
          return net;
        } catch (err) {
          return hit || new Response("", { status: 404 });
        }
      })
    );
    return;
  }

  // Core app shell: cache-first with background refresh
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        try {
          const net = await fetch(req);
          if (net && net.ok && net.status === 200) {
            cache.put(req, net.clone()).catch(() => {});
          }
          return net;
        } catch (err) {
          return hit || new Response("Offline", { status: 503 });
        }
      })
    );
  }
});

self.addEventListener("message", (event) => {
  if (!event.data || !event.data.type) return;
  if (event.data.type === "CLEAR_ART_CACHE") {
    event.waitUntil(
      caches.delete(ART_CACHE).then(() => {
        if (event.source) event.source.postMessage({ type: "ART_CACHE_CLEARED" });
      })
    );
  }
});
