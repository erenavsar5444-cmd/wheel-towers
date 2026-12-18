// Wheel Towers — PİKSEL MODU (bilgisayar/HD): oyunun A'dan Z'ye piksel görünmesi.
// Tuvaller her karede ~BLOK css piksellik ızgaraya indirilir; arayüz resimleri ekrandaki boyutuna göre pikselleştirilir.
(function () {
  const kapali = !(/[?&]piksel=1/.test(location.search) || localStorage.getItem('ck_piksel') === '1');
  if (kapali) return;
  const acik = () => !!window.HD;
  const sinif = () => { if (acik()) document.documentElement.classList.add('piksel'); };
  sinif(); document.addEventListener('DOMContentLoaded', sinif);
  const SM = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'imageSmoothingEnabled').set;   // hd.js yumuşatmayı zorlar; asıl ayarlayıcı
  const BLOK = 2.5;   // bir pikselin ekrandaki boyu (css px)
  // ---- tuvaller ----
  const kucuk = document.createElement('canvas'), kg = kucuk.getContext('2d');
  function tuvalPikselle(c) {
    const cw = c.clientWidth; if (!cw || !c.width || c.dataset.pikselYok) return;
    const r = c.width / cw, B = Math.max(1, Math.round(BLOK * r)); if (B < 2) return;
    const w = Math.ceil(c.width / B), h = Math.ceil(c.height / B);
    if (kucuk.width !== w || kucuk.height !== h) { kucuk.width = w; kucuk.height = h; } else kg.clearRect(0, 0, w, h);
    kg.filter = 'none'; kg.imageSmoothingEnabled = true; kg.imageSmoothingQuality = 'medium'; kg.drawImage(c, 0, 0, w * B, h * B, 0, 0, w, h);
    const g = c.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'copy'; SM.call(g, false); g.filter = 'none'; g.shadowColor = 'transparent'; g.shadowBlur = 0;
    g.drawImage(kucuk, 0, 0, w, h, 0, 0, w * B, h * B); g.restore();
  }
  // her rAF çağrısından sonra (hangi döngü olursa olsun) tuvalleri pikselle: son görünen kare hep pikselli
  let bekliyor = false;
  function gecis() { bekliyor = false; if (!acik()) return; window.__pkKare = (window.__pkKare || 0) + 1; document.querySelectorAll('canvas').forEach(c => { try { tuvalPikselle(c); } catch (e) {} }); }
  const rafAsil = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = cb => rafAsil(t => { try { cb(t); } finally { if (!bekliyor) { bekliyor = true; queueMicrotask(gecis); } } });
  (function bos() { rafAsil(() => { gecis(); bos(); }); })();   // hiç döngü yokken de (menü) çalışsın
  // ---- arayüz resimleri (<img>) ----
  const ISLENDI = new WeakMap(), ONBELLEK = new Map(), on = document.createElement('canvas'), og = on.getContext('2d');
  function resimPikselle(im) {
    if (!acik() || !im.complete || !im.naturalWidth) return;
    const cw = im.clientWidth || im.width; if (!cw) return;
    const kay = im.currentSrc || im.src; if (ISLENDI.get(im) === kay) return;
    const w = Math.max(4, Math.round(cw / BLOK)), h = Math.max(4, Math.round(w * im.naturalHeight / im.naturalWidth));
    if (w >= im.naturalWidth) { ISLENDI.set(im, kay); return; }
    const anah = kay + '|' + w; if (ONBELLEK.has(anah)) { const d = ONBELLEK.get(anah); ISLENDI.set(im, d); im.dataset.pkKaynak = kay; im.src = d; return; }
    on.width = w; on.height = h; og.clearRect(0, 0, w, h); og.imageSmoothingEnabled = true; og.drawImage(im, 0, 0, w, h);
    let d; try { d = on.toDataURL('image/png'); } catch (e) { ISLENDI.set(im, kay); return; }
    ONBELLEK.set(anah, d); ISLENDI.set(im, d); im.dataset.pkKaynak = kay; im.src = d;
  }
  function tara() { document.querySelectorAll('img').forEach(im => { if (im.complete) resimPikselle(im); else im.addEventListener('load', () => resimPikselle(im), { once: true }); }); }
  new MutationObserver(() => { clearTimeout(tara.t); tara.t = setTimeout(tara, 60); }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['src'] });
  addEventListener('resize', () => { document.querySelectorAll('img[data-pk-kaynak]').forEach(im => { ISLENDI.delete(im); im.src = im.dataset.pkKaynak; }); });
  if (document.readyState === 'complete') tara(); else addEventListener('load', tara);
  window.__pkResim = resimPikselle;
})();
