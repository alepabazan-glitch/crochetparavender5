/* ======================================================
   SERVICE WORKER — Crochet para Vender
   Cachea los archivos esenciales para que la app funcione
   completamente sin conexión luego de la primera visita.
   ====================================================== */

const CACHE_NAME = "crochet-para-vender-v1";

const ARCHIVOS_A_CACHEAR = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.webmanifest",
  "./data/projects.js",
  "./assets/images/paso-0-1.png",
  "./assets/images/paso-0-2.png",
  "./assets/images/paso-0-3.png",
  "./assets/images/paso-0-4.png",
  "./assets/images/paso-1-1.png",
  "./assets/images/paso-1-2.png",
  "./assets/images/paso-1-3.png",
  "./assets/images/paso-1-4.png",
  "./assets/images/paso-2-1.png",
  "./assets/images/paso-2-2.png",
  "./assets/images/paso-2-3.png",
  "./assets/images/paso-2-4.png",
  "./assets/images/paso-3-1.png",
  "./assets/images/paso-3-2.png",
  "./assets/images/paso-3-3.png",
  "./assets/images/paso-3-4.png",
  "./assets/images/paso-4-1.png",
  "./assets/images/paso-4-2.png",
  "./assets/images/paso-4-3.png",
  "./assets/images/paso-4-4.png",
  "./assets/images/paso-5-1.png",
  "./assets/images/paso-5-2.png",
  "./assets/images/paso-5-3.png",
  "./assets/images/paso-5-4.png",
  "./assets/images/paso-6-1.png",
  "./assets/images/paso-6-2.png",
  "./assets/images/paso-6-3.png",
  "./assets/images/paso-6-4.png",
  "./assets/projects/proyecto-01.png",
  "./assets/projects/proyecto-02.png",
  "./assets/projects/proyecto-03.png",
  "./assets/projects/proyecto-04.png",
  "./assets/projects/proyecto-05.png",
  "./assets/projects/proyecto-06.png",
  "./assets/projects/proyecto-07.png",
  "./assets/projects/proyecto-08.png",
  "./assets/projects/proyecto-09.png",
  "./assets/projects/proyecto-10.png",
  "./assets/projects/proyecto-11.png",
  "./assets/projects/proyecto-12.png",
  "./assets/projects/proyecto-13.png",
  "./assets/projects/proyecto-14.png",
  "./assets/projects/proyecto-15.png",
  "./assets/projects/proyecto-16.png",
  "./assets/projects/proyecto-17.png",
  "./assets/projects/proyecto-18.png",
  "./assets/projects/proyecto-19.png",
  "./assets/projects/proyecto-20.png",
  "./assets/projects/proyecto-21.png",
  "./assets/projects/proyecto-22.png",
  "./assets/projects/proyecto-23.png",
  "./assets/projects/proyecto-24.png",
  "./assets/projects/proyecto-25.png",
  "./assets/projects/proyecto-26.png",
  "./assets/projects/proyecto-27.png",
  "./assets/projects/proyecto-28.png",
  "./assets/projects/proyecto-29.png",
  "./assets/projects/proyecto-30.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-32.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

// Instalación: precachea todos los archivos esenciales.
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ARCHIVOS_A_CACHEAR))
  );
  self.skipWaiting();
});

// Activación: limpia versiones de caché anteriores.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((nombres) =>
      Promise.all(
        nombres
          .filter((nombre) => nombre !== CACHE_NAME)
          .map((nombre) => caches.delete(nombre))
      )
    )
  );
  self.clients.claim();
});

// Fetch: estrategia "cache first, luego red" para funcionar sin conexión.
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then((respuestaCache) => {
      if (respuestaCache) return respuestaCache;

      return fetch(event.request)
        .then((respuestaRed) => {
          const copia = respuestaRed.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copia));
          return respuestaRed;
        })
        .catch(() => {
          if (event.request.mode === "navigate") {
            return caches.match("./index.html");
          }
        });
    })
  );
});
