'use strict';
const prefixo = 'agronorte-pesquisa-precos-pwa-';
const base = new URL(self.registration.scope);
const cacheAtual = prefixo + encodeURIComponent(base.pathname) + '-2';
const arquivos = ['/index.html', '/app.css', '/app.js', '/manifest.webmanifest', '/icon-180.png', '/icon-192.png', '/icon-512.png', '/icon-maskable-512.png'].map(p => new URL(p.slice(1), base).href);
self.addEventListener('install', evento => {
  evento.waitUntil(caches.open(cacheAtual)
    .then(cache => cache.addAll(arquivos.map(url => new Request(url, {cache: 'reload'}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', evento => {
  evento.waitUntil((async () => {
    for (const nome of await caches.keys()) {
      if (nome.startsWith(prefixo + encodeURIComponent(base.pathname) + '-') && nome !== cacheAtual) await caches.delete(nome);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', evento => {
  const req = evento.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.search) return;
  const chave = url.href === base.href ? new URL('index.html', base).href : url.href;
  if (!arquivos.includes(chave)) return;
  evento.respondWith((async () => {
    const cache = await caches.open(cacheAtual);
    return (await cache.match(chave)) || fetch(req);
  })());
});
