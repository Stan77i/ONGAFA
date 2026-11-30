/*
 * Service worker AFA (écrit à la main, compatible export statique et basePath /ONGAFA).
 * - Pages : réseau d'abord (la veille et les prix doivent rester à jour), copie en cache pour le hors-ligne.
 * - Fichiers statiques immuables (_next/static, photos, polices, icônes) : cache puis mise à jour en arrière-plan.
 * - Tout le reste (données de page .txt / RSC des navigations internes) : réseau d'abord, sinon la
 *   page affichée resterait l'ancienne version, mélangée au nouveau CSS.
 * Changer VERSION pour purger les anciens caches.
 */
const VERSION = "afa-v3";
const SCOPE = self.registration.scope; // ex. https://stan77i.github.io/ONGAFA/
const PRECACHE = [
  "",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "brand/logo-afa.webp",
  "photos/femmes-groupe-560.webp",
  "photos/femme-houe-560.webp",
  "photos/femme-casquette-560.webp",
  "photos/afrique-femmes-560.webp",
].map((p) => new URL(p, SCOPE).href);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((c) => Promise.allSettled(PRECACHE.map((u) => c.add(u))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !req.url.startsWith(SCOPE)) return;

  const isStatic = /\/(_next\/static|photos|fonts|icons|brand|maplibre)\//.test(url.pathname);
  if (req.mode === "navigate" || !isStatic) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match(SCOPE)),
        ),
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((hit) => {
      const network = fetch(req)
        .then((res) => {
          if (res.ok && res.type === "basic") {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => hit);
      return hit || network;
    }),
  );
});
