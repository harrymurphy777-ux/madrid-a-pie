// Offline support: keep the app and its data on the phone, refresh them in the background.
const V = 'madrid-a-pie-v13';
const CORE = ['./', 'index.html', 'streets.json', 'history.json', 'areas.json', 'walks.json', 'history_areas.json', 'bg.json', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if(r.method !== 'GET') return;
  const u = new URL(r.url), same = u.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(!same && !font) return;
  const key = same && (u.pathname.endsWith('/') ) ? new Request('index.html') : r;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(key, {ignoreSearch: true});
    const net = fetch(r).then(res => { if(res.ok || res.type === 'opaque') c.put(key, res.clone()); return res; }).catch(() => hit);
    if(hit){ e.waitUntil(net); return hit; }
    return net;
  }));
});
