// Wheel Towers — bilgisayar sürümü HD görünüm (telefonda kapalı)
// HD: harita tuvali 2 kat çözünürlük, ComfyUI'den gelen HD zemin + altta büyük kale,
// meşale / kristal ışıkları zemin resminden otomatik bulunur ve canlı efektle çizilir.
(function () {
  const masa = !matchMedia('(pointer: coarse)').matches && innerWidth >= 900 && !/[?&]hd=0/.test(location.search);
  window.HD = masa || /[?&]hd=1/.test(location.search);
  if (!window.HD) return;
  document.documentElement.classList.add('hd');
  const ISIK = [];      // {x,y,tur:'mesale'|'kristal', r, faz}
  const KIVILCIM = [];  // meşale kıvılcımları
  // zemin resmindeki parlak turuncu (meşale) ve parlak mavi (kristal) lekeleri bul
  window.hdIsikBul = function (img, W, H) {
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
  // her karede zeminin üstüne ışık efektleri
  window.hdEfekt = function (g, t) {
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
