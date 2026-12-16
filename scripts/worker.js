// The build replaces these constants with URLs scoped to the Pages project.
const root = self.registration.scope;
const prefix = 'semester-shell-' + new URL(root).pathname + ':';
const version = prefix + '__VERSION__';
const downloads = 'semester-downloads-' + new URL(root).pathname;
const shell = __SHELL__;
const library = __LIBRARY__;
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(version);
    for (let i = 0; i < shell.length; i += 20)
      await cache.addAll(shell.slice(i, i + 20));
  })());
});
self.addEventListener('message', event => {
  if (event.data === 'activate')
    self.skipWaiting();
});
self.addEventListener('activate', event => event.waitUntil((async () => {
  await self.clients.claim();
  for (const key of await caches.keys())
    if (key.startsWith(prefix) && key !== version)
      await caches.delete(key);
  const keep = new Set(library.map(url => new URL(url, root).href));
  const notes = await caches.open(downloads);
  for (const request of await notes.keys())
    if (!keep.has(request.url))
      await notes.delete(request);
})()));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(root))
    return;
  const path = request.url.slice(root.length);
  event.respondWith((async () => {
    const cache = await caches.open(version);
    if (request.mode === 'navigate' && (!path.split('?')[0].includes('.') || path.startsWith('index.html')))
      return (await cache.match('index.html')) || fetch(request);
    const cached = await cache.match(request);
    if (cached)
      return cached;
    if (!path.startsWith('library/'))
      return fetch(request);
    const notes = await caches.open(downloads);
    const saved = await notes.match(request);
    if (saved)
      return saved;
    const result = await fetch(request);
    if (result.ok)
      try {
        await notes.put(request, result.clone());
      }
      catch { }
    return result;
  })());
});
