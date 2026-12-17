// Wheel Towers — bilgisayar sürümü HD görünüm (telefonda kapalı)
// HD: harita tuvali 2 kat çözünürlük, ComfyUI'den gelen HD zemin + altta büyük kale,
// meşale / kristal ışıkları zemin resminden otomatik bulunur ve canlı efektle çizilir.
(function () {
  const masa = !matchMedia('(pointer: coarse)').matches && innerWidth >= 900 && !/[?&]hd=0/.test(location.search);
  window.HD = masa || /[?&]hd=1/.test(location.search);
  if (!window.HD) return;
  document.documentElement.classList.add('hd');
  // bilgisayar: hiçbir şey pikselli olmasın — tuvallerde yumuşatma hep açık, yazılar piksel olmayan yazı tipiyle
  (function () {
    const P = CanvasRenderingContext2D.prototype, d = Object.getOwnPropertyDescriptor(P, 'imageSmoothingEnabled');
    if (d && d.set) Object.defineProperty(P, 'imageSmoothingEnabled', { get: d.get, set: function () { d.set.call(this, true); try { this.imageSmoothingQuality = 'high'; } catch (e) {} }, configurable: true });
    const f = Object.getOwnPropertyDescriptor(P, 'font');
    if (f && f.set) Object.defineProperty(P, 'font', { get: f.get, set: function (v) { f.set.call(this, String(v).replace(/"Pixelify Sans",\s*monospace/g, '"Cinzel Decorative","Cinzel","Palatino Linotype",Georgia,serif')); }, configurable: true });
  })();
  const ISIK = [];      // {x,y,tur:'mesale'|'kristal', r, faz}
  const KIVILCIM = [];  // meşale kıvılcımları
  // zemin resmindeki parlak turuncu (meşale) ve parlak mavi (kristal) lekeleri bul
  window.hdIsikBul = function (img, W, H) {
    ISIK.length = 0;
    try {
      const c = document.createElement('canvas'), w = 192, h = Math.round(192 * img.naturalHeight / img.naturalWidth);
      c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(img, 0, 0, w, h);
      const d = x.getImageData(0, 0, w, h).data, isaret = new Uint8Array(w * h);
      for (let i = 0; i < w * h; i++) {
        const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
        if (r > 215 && g > 120 && g < 225 && b < 120 && r - b > 120) isaret[i] = 1;            // alev
        else if (b > 200 && g > 150 && r < 150 && b - r > 80) isaret[i] = 2;                   // kristal
      }
      const gor = new Uint8Array(w * h);
      for (let i = 0; i < w * h; i++) {
        if (!isaret[i] || gor[i]) continue;
        const tur = isaret[i], yig = [i]; gor[i] = 1; let sx = 0, sy = 0, n = 0;
        while (yig.length) {
          const j = yig.pop(), jx = j % w, jy = (j / w) | 0; sx += jx; sy += jy; n++;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const kx = jx + dx, ky = jy + dy, k = ky * w + kx;
            if (kx >= 0 && ky >= 0 && kx < w && ky < h && !gor[k] && isaret[k] === tur) { gor[k] = 1; yig.push(k); }
          }
        }
        if (n >= 2) ISIK.push({ x: (sx / n + 0.5) * W / w, y: (sy / n + 0.5) * H / h, tur: tur === 1 ? 'mesale' : 'kristal', r: Math.min(1.6, 0.8 + n / 14), faz: Math.random() * 100 });
      }
    } catch (e) {}
  };
  // ---- atmosfer: karanlık gece + ışık delikleri, sürüklenen sis, ateş böcekleri, uçuşan kül ----
  let KC = null, kg = null;
  const SIS = Array.from({ length: 7 }, (_, i) => ({ x: Math.random() * 384, y: Math.random() * 600, r: 70 + Math.random() * 60, v: 4 + Math.random() * 6, f: Math.random() * 9 }));
  const BOCEK = Array.from({ length: 28 }, () => ({ x: Math.random() * 384, y: Math.random() * 560, f: Math.random() * 99, h: 0.4 + Math.random() * 0.8 }));
  const KUL = Array.from({ length: 22 }, () => ({ x: Math.random() * 384, y: Math.random() * 640, v: 6 + Math.random() * 10, f: Math.random() * 99 }));
  let onceki = 0;
  function atmosfer(g, t, o) {
    const H = window.HH_HD || 654, dt = Math.min(0.05, (t - onceki) / 1000 || 0.016); onceki = t;
    if (!KC) { KC = document.createElement('canvas'); KC.width = 384; KC.height = H; kg = KC.getContext('2d'); }
    // 1) karanlık katman, ışık kaynaklarında delik
    kg.globalCompositeOperation = 'source-over'; kg.clearRect(0, 0, 384, H);
    const ay = 0.62 + 0.06 * Math.sin(t * 0.0004);   // bulutların ay ışığını örtüp açması
    kg.fillStyle = `rgba(3,4,14,${ay})`; kg.fillRect(0, 0, 384, H);
    kg.globalCompositeOperation = 'destination-out';
    const delik = (x, y, r, k) => { const gr = kg.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(0,0,0,${k})`); gr.addColorStop(0.5, `rgba(0,0,0,${k * 0.6})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); kg.fillStyle = gr; kg.fillRect(x - r, y - r, r * 2, r * 2); };
    for (const L of ISIK) {
      if (L.tur === 'mesale') delik(L.x, L.y, 70 * L.r * (0.92 + 0.08 * Math.sin(t * 0.013 + L.faz) + Math.random() * 0.04), 0.95);
      else delik(L.x, L.y, 28 * L.r * (0.85 + 0.15 * Math.sin(t * 0.003 + L.faz)), 0.7);
    }
    // gezinen ay ışığı lekesi (bulut aralığından)
    delik(192 + Math.sin(t * 0.00011) * 150, 300 + Math.cos(t * 0.00008) * 220, 120, 0.35);
    if (o && o.kuleler && window.CK) o.kuleler.forEach((k, yi) => { if (k) { const [x, y] = CK.YUVA[yi]; delik(x, y - 16, 34, 0.55); } });
    if (o && o.st && o.st.alan) for (const A of o.st.alan) delik(A.x, A.y, A.r * 1.4, 0.9);
    for (const b of BOCEK) delik(b.bx || b.x, b.by || b.y, 9, 0.5 * b.p || 0);
    g.drawImage(KC, 0, 0, 384, H);
    // 2) sürüklenen sis
    g.save();
    for (const s of SIS) {
      s.x += s.v * dt; if (s.x - s.r > 384) { s.x = -s.r; s.y = Math.random() * 600; }
      const a = 0.07 + 0.03 * Math.sin(t * 0.0007 + s.f), gr = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
      gr.addColorStop(0, `rgba(150,170,200,${a})`); gr.addColorStop(1, 'rgba(150,170,200,0)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(s.x, s.y, s.r * 1.6, s.r * 0.7, 0, 0, 6.283); g.fill();
    }
    // 3) ateş böcekleri
    g.globalCompositeOperation = 'lighter';
    for (const b of BOCEK) {
      b.f += dt; b.bx = b.x + Math.sin(b.f * 0.7 * b.h) * 18 + Math.sin(b.f * 1.9) * 4; b.by = b.y + Math.cos(b.f * 0.5 * b.h) * 14;
      b.p = Math.max(0, Math.sin(b.f * 1.3 * b.h + b.x)) ** 3;
      if (b.p < 0.05) continue;
      const gr = g.createRadialGradient(b.bx, b.by, 0, b.bx, b.by, 6); gr.addColorStop(0, `rgba(220,255,120,${0.9 * b.p})`); gr.addColorStop(1, 'rgba(160,255,60,0)');
      g.fillStyle = gr; g.fillRect(b.bx - 6, b.by - 6, 12, 12);
    }
    // 4) uçuşan kül / kıvılcım
    for (const k of KUL) {
      k.f += dt; k.y -= k.v * dt; k.x += Math.sin(k.f * 1.3) * 6 * dt + 3 * dt;
      if (k.y < -5) { k.y = H + 5; k.x = Math.random() * 384; }
      const p = 0.5 + 0.5 * Math.sin(k.f * 3);
      g.fillStyle = `rgba(255,${120 + 60 * p | 0},60,${0.35 + 0.4 * p})`; g.fillRect(k.x, k.y, 1, 1);
    }
    g.restore();
  }
  // her karede zeminin üstüne ışık efektleri
  window.hdEfekt = function (g, t, o) {
    atmosfer(g, t, o);
    if (!ISIK.length) return;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const L of ISIK) {
      if (L.tur === 'mesale') {
        const tit = 0.78 + 0.14 * Math.sin(t * 0.011 + L.faz) + 0.08 * Math.sin(t * 0.037 + L.faz * 3) + (Math.random() - 0.5) * 0.06;
        const R = 34 * L.r * tit;
        const gr = g.createRadialGradient(L.x, L.y, 0, L.x, L.y, R);
        gr.addColorStop(0, `rgba(255,190,90,${0.55 * tit})`); gr.addColorStop(0.35, `rgba(255,120,40,${0.22 * tit})`); gr.addColorStop(1, 'rgba(255,80,20,0)');
        g.fillStyle = gr; g.fillRect(L.x - R, L.y - R, R * 2, R * 2);
        // alev dili
        const fh = 5 * L.r * (0.9 + 0.25 * Math.sin(t * 0.05 + L.faz));
        g.fillStyle = `rgba(255,230,150,${0.5 * tit})`; g.beginPath(); g.ellipse(L.x, L.y - fh * 0.4, 1.6 * L.r, fh, 0, 0, Math.PI * 2); g.fill();
        if (Math.random() < 0.06 * L.r) KIVILCIM.push({ x: L.x + (Math.random() - 0.5) * 3, y: L.y - 3, vx: (Math.random() - 0.5) * 0.25, vy: -0.35 - Math.random() * 0.4, o: 1 });
      } else {
        const p = 0.6 + 0.4 * Math.sin(t * 0.003 + L.faz), R = 16 * L.r;
        const gr = g.createRadialGradient(L.x, L.y, 0, L.x, L.y, R);
        gr.addColorStop(0, `rgba(120,200,255,${0.4 * p})`); gr.addColorStop(1, 'rgba(60,120,255,0)');
        g.fillStyle = gr; g.fillRect(L.x - R, L.y - R, R * 2, R * 2);
        if (Math.sin(t * 0.002 + L.faz * 7) > 0.985) { g.fillStyle = 'rgba(230,250,255,.9)'; g.fillRect(L.x - 0.5, L.y - 3, 1, 6); g.fillRect(L.x - 3, L.y - 0.5, 6, 1); }
      }
    }
    for (let i = KIVILCIM.length - 1; i >= 0; i--) {
      const k = KIVILCIM[i]; k.x += k.vx + Math.sin(t * 0.01 + i) * 0.05; k.y += k.vy; k.o -= 0.012;
      if (k.o <= 0) { KIVILCIM.splice(i, 1); continue; }
      g.fillStyle = `rgba(255,${150 + 80 * k.o | 0},60,${k.o})`; g.fillRect(k.x, k.y, 0.8, 0.8);
    }
    g.restore();
  };
})();
