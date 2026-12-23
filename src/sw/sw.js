/* global VERSION, FILES -- the build prepends both; FILES is [path, integrity] */

const PREFIX = 'pool-trainer-';
const CACHE = PREFIX + VERSION;
const url = (path) => new URL(path, self.location.href).href;
const INDEX = url('index.html');
const ASSETS = new Set(FILES.map(([path]) => url(path)));
const NAV_TIMEOUT_MS = 3000;
// Some hosts send Vary: Origin, which would miss offline.
const MATCH = { ignoreVary: true };

async function install() {
  const existed = await caches.has(CACHE);
  const cache = await caches.open(CACHE);
  try {
    // 'reload' skips the HTTP cache; integrity rejects a file from another deploy.
    await cache.addAll(FILES.map(([path, integrity]) => new Request(url(path), { cache: 'reload', integrity })));
  } catch (err) {
    if (!existed) await caches.delete(CACHE);
    throw err;
  }
}

async function activate() {
  // Listed oldest first; a later cache belongs to a newer worker still installing.
  const keys = await caches.keys();
  const older = keys.slice(0, Math.max(keys.indexOf(CACHE), 0));
  await Promise.all(older.filter((key) => key.startsWith(PREFIX)).map((key) => caches.delete(key)));
}

async function navigate(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(INDEX, MATCH);
  if (!cached) return fetch(request);
  let timer;
  const slow = new Promise((resolve) => {
    timer = setTimeout(() => resolve(cached), NAV_TIMEOUT_MS);
  });
  // Revalidate: a page from the HTTP cache may name files that no longer exist.
  const fresh = fetch(request, { cache: 'no-cache' }).then(
    (response) => (response.ok ? response : cached),
    () => cached,
  );
  try {
    return await Promise.race([fresh, slow]);
  } finally {
    clearTimeout(timer);
  }
}

async function asset(request) {
  const cache = await caches.open(CACHE);
  return (await cache.match(request, MATCH)) ?? fetch(request);
}

self.addEventListener('install', (event) => event.waitUntil(install()));
self.addEventListener('activate', (event) => event.waitUntil(activate()));
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(url('./'))) return;
  if (request.mode === 'navigate') event.respondWith(navigate(request));
  else if (ASSETS.has(request.url)) event.respondWith(asset(request));
});
