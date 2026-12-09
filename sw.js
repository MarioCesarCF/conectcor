/* ConectCor — service worker: guarda o jogo para abrir sem internet.
   Página: rede primeiro (sempre a versão nova quando há internet), cópia guardada sem internet.
   Ícones e a biblioteca do modo online: cópia guardada primeiro, atualizada em segundo plano. */
const CACHE = 'conectcor-v1';
const CORE = ['./', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-64.png'];
const PEERJS = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(CORE);
    try { await c.add(PEERJS); } catch {}   // sem ela o jogo funciona; só o online precisa
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    // Outros jogos dividem este endereço (github.io): só mexe nos caches do ConectCor.
    for (const k of await caches.keys())
      if (k.startsWith('conectcor-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (req.mode === 'navigate'){                 // a página (com ou sem ?sala=)
    e.respondWith((async () => {
      try {
        const res = await fetch(req, {cache: 'no-cache'});
        if (res.ok){ const c = await caches.open(CACHE); c.put('./', res.clone()); }
        return res;
      } catch {
        return (await caches.match('./')) || Response.error();
      }
    })());
    return;
  }

  const same = url.origin === location.origin;
  if (same || req.url === PEERJS){
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const hit = await c.match(req, {ignoreSearch: same});
      const net = fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => null);
      return hit || (await net) || Response.error();
    })());
  }
});
