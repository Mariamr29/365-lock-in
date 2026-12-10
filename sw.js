/* Guarda la app en el móvil para que funcione sin conexión.
   Siempre intenta descargar la versión nueva; si no hay red (o tarda), usa la guardada.
   Si cambias el diseño o el código, sube el número de VERSION. */
const VERSION = 'v15';
const CACHE = '365-lock-in-' + VERSION;
const ARCHIVOS = [
  './', 'index.html', 'estilos.css', 'config.js', 'nube.js', 'secciones.js', 'repaso.js', 'app.js', 'manifest.json',
  'iconos/icono.svg', 'iconos/icono-180.png', 'iconos/icono-192.png', 'iconos/icono-512.png',
  'retos/indice.json', 'quant/indice.json', 'puente/indice.json',
  'fuentes/ibm-plex-serif-400-normal.woff2', 'fuentes/ibm-plex-serif-400-italic.woff2', 'fuentes/ibm-plex-serif-600-normal.woff2',
  'fuentes/ibm-plex-sans-400-normal.woff2', 'fuentes/ibm-plex-sans-600-normal.woff2',
];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ARCHIVOS);
    // Los retos y los gráficos que usan (quant/img/, puente/img/…), para verlos sin conexión.
    const imagenes = new Set();
    for (const carpeta of ['retos', 'quant', 'puente']) {
      try {
        const j = await (await fetch(carpeta + '/indice.json', { cache: 'no-cache' })).json();
        for (const a of j.retos || []) {
          const url = carpeta + '/' + encodeURIComponent(a);
          const r = await fetch(url, { cache: 'no-cache' });
          if (!r.ok) continue;
          await cache.put(url, r.clone());
          for (const m of (await r.text()).matchAll(/!\[.*?\]\(([^)\s]+)\)/g)) {
            if (!/^[a-z]+:/i.test(m[1])) imagenes.add(m[1].replace(/^\.?\//, ''));
          }
        }
      } catch (err) { /* se descargarán al abrir la app */ }
    }
    for (const img of imagenes) { try { await cache.add(img); } catch (err) { /* se guardará al verla */ } }
    try {
      const b = await (await fetch('recursos/indice.json', { cache: 'no-cache' })).json();
      const temas = Object.entries(b.itinerarios || {}).flatMap(([it, x]) => (x.temas || []).map((t) => `recursos/${it}/` + encodeURIComponent(t.archivo)));
      await cache.addAll(['recursos/indice.json', ...temas]);
    } catch (err) { /* se descargará al abrir Recursos */ }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(redPrimero(req));
});

async function redPrimero(req) {
  const cache = await caches.open(CACHE);
  const red = fetch(req, { cache: 'no-cache' }).then((r) => {
    if (r.ok) cache.put(req, r.clone());
    return r;
  });
  const guardado = await cache.match(req, { ignoreSearch: true });
  if (!guardado) {
    return red.catch(async () => (req.mode === 'navigate' && (await cache.match('./'))) || Response.error());
  }
  const espera = new Promise((res) => setTimeout(() => res(guardado), 3000));
  return Promise.race([red.catch(() => guardado), espera]);
}
