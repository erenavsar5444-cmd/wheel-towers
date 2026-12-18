// Wheel Towers çevrimdışı: sayfa ve kod önce ağdan (hep güncel); resim/ses birebir adresle önbellekten, yoksa ağdan
const AD = 'wt-mxsh52dk', RESIM = 'wt-resim';   // resim/ses önbelleği sürümler arası kalır (adresler ?v= ile birebir, bayat kalmaz)
const DOSYA = ["./","index.html","manifest.json","js/arayuz.js","js/carkcanli.js","js/cekirdek.js","js/hd.js","js/piksel.js","js/ses.js","js/yetenek_efekt.js"];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(AD).then(c => Promise.all(DOSYA.map(f => c.add(new Request(f, { cache: 'reload' })).catch(() => {}))))); });
// yeni sürüm devreye girince eski önbellekleri sil ve açık oyunu bir kez yenile (eski sürümde takılı kalmasın)
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => { const eski = k.filter(x => x !== AD && x !== RESIM); return Promise.all(eski.map(x => caches.delete(x))).then(() => self.clients.claim()).then(() => eski.length ? self.clients.matchAll({ type: 'window' }).then(l => l.forEach(c => c.navigate(c.url).catch(() => {}))) : null); })));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  const u = new URL(e.request.url), kod = e.request.mode === 'navigate' || /\.(html|js|json|css)$/.test(u.pathname) || u.pathname.endsWith('/');
  const sakla = r => { if (r && r.ok) { const k = r.clone(); caches.open(kod ? AD : RESIM).then(c => c.put(e.request, k)); } return r; };
  const yedek = () => caches.match(e.request, { ignoreSearch: true });
  if (kod) {
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(sakla).catch(() => caches.match(e.request).then(r => r || yedek()).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(sakla).catch(() => yedek().then(r => r || Response.error()))));
});
