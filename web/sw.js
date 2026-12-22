const CACHE = 'noor-tasbih-v7';
const SHELL = ['./', 'index.html', 'style.css', 'fonts.css', 'i18n.js', 'data.js', 'data-en.js', 'occasions.js', 'voice.js', 'prayer.js', 'haptics.js', 'app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'];

// يحفظ fonts.css وكل ملفات الخطوط التي يشير إليها (محلية، أو من Google إن لم تتوفر النسخة المحلية)
async function warm(cache, cssUrl, depth = 0) {
  const res = await fetch(cssUrl);
  if (!res.ok) return;
  await cache.put(cssUrl, res.clone());
  const css = await res.text();
  const urls = [...css.matchAll(/url\(["']?([^)"']+)["']?\)/g)].map(m => new URL(m[1], cssUrl).href);
  await Promise.allSettled(urls.map(u => (/css2?\?|\.css$/.test(u) && depth < 2) ? warm(cache, u, depth + 1) : cache.add(u)));
}
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.addAll(SHELL.filter(u => u !== 'fonts.css'));
    await warm(c, new URL('fonts.css', self.registration.scope).href).catch(() => {});
  }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('noor-tasbih-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// من الذاكرة أولاً ثم تحديث في الخلفية
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const font = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (e.request.method !== 'GET' || (url.origin !== location.origin && !font)) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: !font });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net.catch(async () => (e.request.mode === 'navigate' ? c.match('index.html') : Response.error()));
  }));
});
