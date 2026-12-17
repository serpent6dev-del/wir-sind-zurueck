// Wir sind zurück! service worker — build f7d505ed59
const MINE = 'wsz-', CACHE = MINE + 'f7d505ed59';
const FILES = ["./","./index.html","./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png"];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
// delete the old copies of this game only: another game on the same web origin has its own
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith(MINE) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
// the page: network first, always asking the server for the newest page (updates arrive when online), else the stored copy
async function openPage(e) {
  const c = await caches.open(CACHE);
  let res = null;
  try { res = await fetch(e.request.url, { cache: 'no-cache' }); } catch (x) { /* offline */ }
  if (res && res.ok) { e.waitUntil(c.put('./index.html', res.clone()).catch(() => { })); return res; }
  return (await c.match('./index.html')) || res || Response.error();
}
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') { e.respondWith(openPage(e)); return; }
  e.respondWith(caches.open(CACHE).then((c) => c.match(r)).then((m) => m || fetch(r)));
});
