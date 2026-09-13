/* ============================================================
   tabubank — service worker
   Strategi:
   - Dokumen (navigasi)  : network-first  → selalu dapat versi terbaru,
                           kalau offline ambil dari cache.
   - Aset lokal (icon dsb): cache-first    → cepat & hemat kuota.
   - Google Fonts        : stale-while-revalidate di cache terpisah.
   ============================================================ */

const VERSI       = "v181";
const CACHE_APP   = "tabubank-app-" + VERSI;
const CACHE_FONT  = "tabubank-font-v1";

/* berkas inti yang harus tersedia offline */
const INTI = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-192.png",
  "./icons/maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/icon-96.png",
  "./icons/favicon-32.png"
];

/* ---------- pasang ---------- */
self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE_APP);
    /* addAll gagal total kalau satu berkas meleset, jadi pasang satu-satu */
    await Promise.all(INTI.map(u => c.add(new Request(u, { cache: "reload" })).catch(() => {})));
  })());
});

/* ---------- aktif: bersihkan cache versi lama ---------- */
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    const nama = await caches.keys();
    await Promise.all(
      nama.filter(n => n.startsWith("tabubank-app-") && n !== CACHE_APP)
          .map(n => caches.delete(n))
    );
    if (self.registration.navigationPreload) {
      try { await self.registration.navigationPreload.enable(); } catch (err) {}
    }
    await self.clients.claim();
  })());
});

/* ---------- perintah dari halaman ---------- */
self.addEventListener("message", (e) => {
  if (e.data === "lewati-tunggu" || e.data === "SKIP_WAITING") self.skipWaiting();
});

/* ---------- ambil ---------- */
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  const sendiri = url.origin === self.location.origin;

  /* 1. navigasi halaman → network-first */
  if (req.mode === "navigate") {
    e.respondWith((async () => {
      try {
        const pra = await e.preloadResponse;
        const res = pra || await fetch(req);
        const c = await caches.open(CACHE_APP);
        c.put("./index.html", res.clone());
        return res;
      } catch (err) {
        const c = await caches.open(CACHE_APP);
        return (await c.match("./index.html")) || (await c.match("./")) ||
               new Response("Kamu sedang offline dan aplikasi belum tersimpan.", {
                 status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" }
               });
      }
    })());
    return;
  }

  /* 2. Google Fonts → stale-while-revalidate */
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE_FONT);
      const simpanan = await c.match(req);
      const jaringan = fetch(req).then(res => {
        if (res && (res.ok || res.type === "opaque")) c.put(req, res.clone());
        return res;
      }).catch(() => null);
      return simpanan || (await jaringan) ||
             new Response("", { status: 504 });
    })());
    return;
  }

  /* 3. aset lokal → cache-first */
  if (sendiri) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE_APP);
      const simpanan = await c.match(req, { ignoreSearch: true });
      if (simpanan) return simpanan;
      try {
        const res = await fetch(req);
        if (res && res.ok && res.type === "basic") c.put(req, res.clone());
        return res;
      } catch (err) {
        return new Response("", { status: 504 });
      }
    })());
  }
});
