/*
 * Keeps the app on the phone. Its address carries the version: sw.js?v=<name of the main script>.
 * nt-app-<v>: page, scripts, styles, letters, icons of one version. nt-sound: shared clips. nt-media: films and sounds of a stage, put there by src/app/offline.ts.
 */
const V = new URL(location.href).searchParams.get('v') || 'app', APP = `nt-app-${V}`, SOUND = 'nt-sound', MEDIA = 'nt-media', root = new URL('./', location.href);

/** the page names its first files; every script and style names the next ones */
async function wholeApp() {
  const store = await caches.open(APP), page = await fetch(new URL('index.html', root), { cache: 'reload' }); if (!page.ok) throw new Error('no page');
  const html = await page.clone().text(); await store.put(new URL('./', root), page.clone()); await store.put(new URL('index.html', root), page);
  const seen = new Set(), todo = [...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css|webmanifest|png|svg|woff2))"/g)].map((m) => new URL(m[1], root).href);
  for (const x of ['manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-180.png']) todo.push(new URL(x, root).href);
  const one = async () => {
    for (let url = todo.pop(); url; url = todo.pop()) {
      if (seen.has(url) || !url.startsWith(root.href)) continue; seen.add(url);
      const r = await fetch(url).catch(() => null), type = r?.headers.get('content-type') || ''; if (!r || !r.ok || (/html/.test(type) && !/\.html/.test(url))) continue;
      if (/\.(?:js|css)$/.test(url)) for (const m of (await r.clone().text()).matchAll(/["'`(]((?:\.\/|assets\/|\.\/assets\/)?[\w@.-]+-[\w-]{6,}\.(?:js|css|woff2|png|svg|json))["'`)]/g)) todo.push(new URL(m[1].replace(/^(?:\.\/)?assets\//, ''), new URL('assets/', root)).href);
      await store.put(url, r);
    }
  };
  await Promise.all(Array.from({ length: 6 }, async () => { for (let i = 0; i < 40; i++) { await one(); await new Promise((ok) => setTimeout(ok, 25)); if (!todo.length && i > 8) return; } }));
}
self.addEventListener('install', (e) => e.waitUntil(wholeApp()));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
/** "go": nobody is in a lesson, the new version may start. "clean": it is running, the files of older versions can go. */
self.addEventListener('message', (e) => {
  if (e.data === 'go') self.skipWaiting();
  if (e.data === 'clean') e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('nt-app-') && k !== APP) await caches.delete(k); })());
});

/** Safari plays a kept film only when a part is answered with 206 */
async function part(request, whole) {
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') || ''); if (!range) return whole;
  const all = await whole.blob(), size = all.size, from = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2])), to = range[1] && range[2] ? Math.min(size - 1, Number(range[2])) : size - 1;
  if (from >= size || from > to) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  return new Response(all.slice(from, to + 1), { status: 206, headers: { 'Content-Type': whole.headers.get('content-type') || 'video/mp4', 'Content-Range': `bytes ${from}-${to}/${size}`, 'Content-Length': String(to - from + 1), 'Accept-Ranges': 'bytes' } });
}
/** the list of clips comes fresh from the net; a clip whose entry changed is forgotten and asked for again */
async function clipList(request) {
  const store = await caches.open(SOUND), old = await store.match(request.url);
  try {
    const r = await fetch(request); if (!r.ok) return old || r;
    if (old) { const [a, b] = await Promise.all([old.clone().json(), r.clone().json()]); for (const id of Object.keys(a)) if (JSON.stringify(a[id]) !== JSON.stringify(b[id])) for (const name of [SOUND, MEDIA]) await (await caches.open(name)).delete(new URL(`${id}.m4a`, request.url).href); }
    await store.put(request.url, r.clone()); return r;
  } catch { return old || Response.error(); }
}
self.addEventListener('fetch', (e) => {
  const { request } = e, url = new URL(request.url); if (request.method !== 'GET' || url.origin !== root.origin || !url.href.startsWith(root.href) || url.searchParams.has('fresh')) return;
  const path = url.pathname.slice(root.pathname.length);
  if (request.mode === 'navigate') { e.respondWith((async () => (await (await caches.open(APP)).match(new URL('./', root))) || fetch(request))()); return; }
  if (/^audio\/.+manifest\.json$/.test(path)) { e.respondWith(clipList(request)); return; }
  if (/^(audio|media)\//.test(path)) {
    e.respondWith((async () => {
      for (const name of [MEDIA, SOUND]) { const hit = await (await caches.open(name)).match(url.href); if (hit) return part(request, hit); }
      const r = await fetch(request); if (r.status === 200 && path.startsWith('audio/')) { const copy = r.clone(); e.waitUntil(caches.open(SOUND).then((c) => c.put(url.href, copy)).catch(() => undefined)); } return r;
    })()); return;
  }
  // a page of the old version may still ask for its own files until it is reloaded
  e.respondWith((async () => { const store = await caches.open(APP), hit = (await store.match(url.href)) || (path.startsWith('assets/') && (await caches.match(url.href))); if (hit) return hit; const r = await fetch(request); if (r.ok && path.startsWith('assets/')) { const copy = r.clone(); e.waitUntil(store.put(url.href, copy).catch(() => undefined)); } return r; })());
});
