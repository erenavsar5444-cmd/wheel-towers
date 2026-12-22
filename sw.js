// Wheel Towers çevrimdışı: sayfa ve kod önce ağdan (2.5 sn içinde gelmezse önbellekten); resim/ses birebir adresle önbellekten, yoksa ağdan
const AD = 'wt-mxywh12s', RESIM = 'wt-resim'; let BEKLEYEN = 0, YENI = false;   // resim/ses önbelleği sürümler arası kalır (adresler ?v= ile birebir, bayat kalmaz)
const DOSYA = ["./","index.html","manifest.json","js/arayuz.js","js/carkcanli.js","js/cekirdek.js","js/dil.js","js/hd.js","js/menu_canli.js","js/menu_veri.js","js/piksel.js","js/ses.js","js/vfx_hd.js","js/yetenek_efekt.js"];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(AD).then(c => Promise.all(DOSYA.map(f => c.add(new Request(f, { cache: 'reload' })).catch(() => {}))))); });
// yeni sürüm devreye girince eski kod önbelleklerini sil (resim önbelleği kalır)
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => { const eski = k.filter(x => x !== AD && x !== RESIM); return Promise.all(eski.map(x => caches.delete(x))).then(() => self.clients.claim()); })));   // açık oyunu zorla yenileme YOK (oynarken birden yenileniyordu); kod zaten her açılışta ağdan güncel gelir
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  const u = new URL(e.request.url), kod = e.request.mode === 'navigate' || /\.(html|js|json|css)$/.test(u.pathname) || u.pathname.endsWith('/');
  const sakla = r => { if (r && r.ok) { const k = r.clone(); caches.open(kod ? AD : RESIM).then(c => c.put(e.request, k)); } return r; };
  const yedek = () => caches.match(e.request, { ignoreSearch: true });
  if (kod) {
    // yavaş internette bekletme: önbellekte varsa en çok 2.5 sn ağı bekle, sonra önbellektekini ver (ağdan gelen yine saklanır, sonraki açılışta güncel)
    // eski kopya verildiyse ve ağdan farklı (yeni sürüm) gelirse, hepsi inince sayfaya haber ver: sayfa menüdeyken kendini yeniler
    const eskiK = caches.match(e.request); let onbVerildi = false; BEKLEYEN++;
    const ag = fetch(e.request, { cache: 'no-cache' }).then(sakla);
    const onb = () => caches.match(e.request).then(r => r || yedek()).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : null));
    e.respondWith(new Promise(coz => {
      let bitti = false; const ver = (r, o) => { if (!bitti && r) { bitti = true; onbVerildi = !!o; coz(r); } };
      ag.then(r => { if (r && r.ok) ver(r); else onb().then(c => ver(c || r, !!c)); }).catch(() => onb().then(c => ver(c || Response.error(), !!c)));
      setTimeout(() => onb().then(r => ver(r, true)), 2500);
    }));
    e.waitUntil(ag.then(async r => { const k = await eskiK; if (onbVerildi && r && r.ok && k && (k.headers.get('etag') || k.headers.get('last-modified')) !== (r.headers.get('etag') || r.headers.get('last-modified'))) YENI = true; })
      .catch(() => {}).then(() => new Promise(z => setTimeout(z, 600))).then(() => { BEKLEYEN--; if (BEKLEYEN <= 0 && YENI) { YENI = false; return self.clients.matchAll().then(cs => cs.forEach(c => c.postMessage({ tip: 'wt-yeni' }))); } }));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(sakla).catch(() => yedek().then(r => r || Response.error()))));
});
