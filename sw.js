// Makes the app open and run Python without a connection.
// App files: newest from the network, saved copy when offline. Python and clips: saved copy first.
const APP = 'leetquest-app', BIG = 'leetquest-big';
const SHELL = ['./', 'styles.css', 'manifest.webmanifest', 'favicon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
  ...['app', 'content', 'checks', 'words', 'stories', 'simple', 'basics', 'more', 'py', 'leet', 'guess', 'code', 'big', 'problems', 'spot', 'icons', 'draw', 'runner', 'store', 'py-worker'].map((f) => `src/${f}.js`), 'src/runner.py',
  'public/media/captions.json', 'public/media/crops.json'];
const PYTHON = ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'].map((f) => `vendor/pyodide/${f}`);

self.addEventListener('install', (e) => e.waitUntil(Promise.all([
  caches.open(APP).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))),
  caches.open(BIG).then((c) => c.addAll(PYTHON)),
]).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.endsWith('.mp4')) e.respondWith(clip(e.request));
  else if (url.pathname.includes('/vendor/')) e.respondWith(savedFirst(e.request));
  else e.respondWith(newestFirst(e.request));
});

async function newestFirst(request) {
  const cache = await caches.open(APP);
  const fresh = fetch(request.url, { cache: 'no-cache' }).then((r) => { if (r.ok) cache.put(request.url, r.clone()); return r; });
  const saved = await cache.match(request.url) || (request.mode === 'navigate' ? await cache.match('./') : undefined);
  if (!saved) return fresh;
  fresh.catch(() => {});
  // A very slow connection should not block the app.
  const slow = new Promise((done) => setTimeout(done, 2500, saved));
  return Promise.race([fresh.catch(() => saved), slow]);
}
async function savedFirst(request) {
  const cache = await caches.open(BIG);
  const saved = await cache.match(request.url);
  if (saved) return saved;
  const r = await fetch(request);
  if (r.ok) { await cache.delete(request.url, { ignoreSearch: true }); cache.put(request.url, r.clone()); } // drops older versions
  return r;
}
// Video players ask for byte ranges, and saved files do not answer those on their own.
async function clip(request) {
  const full = await savedFirst(new Request(request.url));
  const range = /bytes=(\d+)-(\d*)/.exec(request.headers.get('range') || '');
  if (!full.ok || !range) return full;
  const blob = await full.blob(), start = Number(range[1]), end = Math.min(range[2] ? Number(range[2]) : blob.size - 1, blob.size - 1);
  if (start >= blob.size) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${blob.size}` } });
  return new Response(blob.slice(start, end + 1), { status: 206, headers: { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1, 'Content-Range': `bytes ${start}-${end}/${blob.size}` } });
}
