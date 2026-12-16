// Wheel Towers çevrimdışı: kurulumda tüm dosyalar önbelleğe alınır, sonra önce önbellek, arkada ağdan tazeleme
const AD = 'wt-mxqjn5xx';
const DOSYA = ["./","index.html","manifest.json","img/anim/ejder/bilgi.json","img/anim/ejder/walk.png","img/anim/goblin/bilgi.json","img/anim/goblin/walk.png","img/anim/kurt/bilgi.json","img/anim/kurt/walk.png","img/anim/lich/bilgi.json","img/anim/lich/walk.png","img/anim/ork/bilgi.json","img/anim/ork/walk.png","img/anim/trol/bilgi.json","img/anim/trol/walk.png","img/app192.png","img/app512.png","img/b_atesok.png","img/b_buzok.png","img/b_hepsi.png","img/b_kaya.png","img/cark_alev.png","img/cark_alevler.png","img/cark_bant.png","img/cark_halka.png","img/cark_sabit.png","img/cark_sabit2.png","img/cark_sis.png","img/cark_sis_mor.png","img/cark_sis_pembe.png","img/cark_sis_tur.png","img/cerceve.png","img/cerceve_cark.png","img/cerceve_k.png","img/cerceve_kk.png","img/hd/kale_on.png","img/hd/zemin.png","img/ikon/altin.png","img/ikon/bos.png","img/ikon/ejder.png","img/ikon/goblin.png","img/ikon/kurt.png","img/ikon/lich.png","img/ikon/ork.png","img/ikon/trol.png","img/kapi.png","img/kule_alev.png","img/kule_buz.png","img/kule_ok.png","img/kule_simsek.png","img/kule_top.png","img/logo.png","img/mermi/ok.png","img/mermi/tas.png","img/panel_doku.png","img/sur.png","img/toprak.png","img/yakut.png","img/yuva.png","img/y_barikat.png","img/y_cehennem.png","img/y_cifte.png","img/y_donma.png","img/y_firtina.png","img/y_karadelik.png","img/y_kilit.png","img/y_meteor.png","img/y_okyagmuru.png","img/y_onarim.png","img/y_yildirim.png","img/y_zehir.png","img/zemin.png","img/zumrut.png","js/arayuz.js","js/cekirdek.js","js/hd.js","js/ses.js","js/yetenek_efekt.js"];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(AD).then(c => Promise.all(DOSYA.map(f => c.add(f).catch(() => {}))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== AD).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // önce önbellek (anında açılır), arkada ağdan tazele; sonraki açılışta yeni sürüm gelir
  const ag = fetch(e.request).then(r => { if (r && (r.ok || r.type === 'opaque')) { const k = r.clone(); caches.open(AD).then(c => c.put(e.request, k)); } return r; });
  e.respondWith(caches.match(e.request).then(r => r || caches.match(e.request, { ignoreSearch: true })).then(r => {
    if (r) { e.waitUntil(ag.catch(() => {})); return r; }
    return ag.catch(() => e.request.mode === 'navigate' ? caches.match('index.html') : Response.error());
  }));
});
