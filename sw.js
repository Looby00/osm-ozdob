// Offline režim: aplikace, obrázky a hudba se ukládají do telefonu.
// Zvukové efekty (audio/efekty) se ukládají postupně, jak je hra na stanovištích načte.
const VERZE = "osm-ozdob-v2";
const DLAZDICE = "osm-ozdob-mapa";
const ZAKLAD = [
  "./", "index.html", "manifest.webmanifest",
  "css/app.css", "js/app.js", "js/data.js", "js/ozdoby.js",
  "lib/leaflet/leaflet.js", "lib/leaflet/leaflet.css",
  "img/ikona-192.png", "img/qr-prispevek.png",
  "media/radnice.jpg", "media/kone.jpg", "media/andele.jpg", "media/u-masara.jpg", "media/prazska-brana.jpg",
  "media/ctenar.jpg", "media/vysoka-brana.jpg", "media/morak.jpg", "media/strom.jpg", "media/brana-chyby.jpg",
  "media/radnice.mp4", "audio/01-nesem.mp3", "audio/ticho.mp3",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERZE).then((c) => c.addAll(ZAKLAD)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((klice) => Promise.all(klice.filter((k) => k !== VERZE && k !== DLAZDICE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.hostname.endsWith("tile.openstreetmap.org")) { e.respondWith(dlazdice(req)); return; }
  if (url.origin !== location.origin) return;
  if (req.headers.has("range")) { e.respondWith(rozsah(req)); return; }
  const kod = req.mode === "navigate" || /\.(html|js|css|webmanifest)$/.test(url.pathname) || url.pathname.endsWith("/");
  e.respondWith(kod ? sitPrvni(req) : cachePrvni(req));
});

// Kód a texty: nejdřív síť, aby se projevily opravy. Bez signálu z paměti.
async function sitPrvni(req) {
  const c = await caches.open(VERZE);
  try {
    const r = await Promise.race([fetch(req, { cache: "no-cache" }), new Promise((_, ko) => setTimeout(() => ko(new Error("timeout")), 4000))]);
    if (r.ok) c.put(req, r.clone());
    return r;
  } catch {
    const m = await c.match(req, { ignoreSearch: true });
    if (m) return m;
    if (req.mode === "navigate") return (await c.match("index.html")) || Response.error();
    return Response.error();
  }
}

// Obrázky, videa a hudba: nejdřív z paměti, jinak ze sítě a uložit.
async function cachePrvni(req) {
  const c = await caches.open(VERZE);
  const m = await c.match(req, { ignoreSearch: true });
  if (m) return m;
  const r = await fetch(req);
  if (r.ok && r.status === 200) c.put(req, r.clone());
  return r;
}

// Safari chce video po kouscích (Range). Z uloženého souboru je vyřízneme.
async function rozsah(req) {
  const c = await caches.open(VERZE);
  const m = await c.match(req.url, { ignoreSearch: true });
  if (!m) {
    fetch(req.url).then((r) => { if (r.ok && r.status === 200) c.put(req.url, r); }).catch(() => {});
    return fetch(req);
  }
  const data = await m.arrayBuffer();
  const celkem = data.byteLength;
  const [, a, b] = /bytes=(\d*)-(\d*)/.exec(req.headers.get("range") || "") || [];
  let od = a ? Number(a) : 0, po = b ? Number(b) : celkem - 1;
  if (!a && b) { od = Math.max(0, celkem - Number(b)); po = celkem - 1; }
  po = Math.min(po, celkem - 1);
  return new Response(data.slice(od, po + 1), {
    status: 206,
    statusText: "Partial Content",
    headers: {
      "Content-Type": m.headers.get("Content-Type") || "video/mp4",
      "Content-Range": `bytes ${od}-${po}/${celkem}`,
      "Content-Length": String(po - od + 1),
      "Accept-Ranges": "bytes",
    },
  });
}

// Mapové dlaždice: ukáže uložené a na pozadí je obnoví.
async function dlazdice(req) {
  const c = await caches.open(DLAZDICE);
  const m = await c.match(req);
  const sit = fetch(req).then((r) => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => m || Response.error());
  return m || sit;
}
