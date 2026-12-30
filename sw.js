// Este archivo hace dos cosas:
// 1. Con internet, busca siempre la última versión publicada.
// 2. Sin internet (o si tarda más de 4 segundos), abre la copia guardada en el móvil.
const COPIA = "mi2027-app";
const ARCHIVOS = ["./", "manifest.json", "icono.png", "rubik.woff2"];

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(COPIA).then(c => c.addAll(ARCHIVOS)));
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  const red = fetch(e.request.url, { cache: "no-cache" }).then(async r => {
    if (r.ok) (await caches.open(COPIA)).put(e.request.url, r.clone());
    return r;
  });
  e.waitUntil(red.catch(() => {}));
  const guardada = () => caches.match(e.request.url, { ignoreSearch: true });
  const espera = new Promise(ok => setTimeout(ok, 4000)).then(guardada).then(r => r || red);
  e.respondWith(Promise.race([red, espera]).catch(async () => (await guardada()) || Response.error()));
});
