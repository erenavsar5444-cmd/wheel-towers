// Çark arka fonu canlı ışıklar (yalnız HD): ampuller kırpışır/dalga geçer, ay nabız atar, projektörler tarar, havai fişekler patlar
(function () {
  if (!window.HD) return;
  const LAMBA = [[0.053, 0.434, "#f4ebae"], [0.047, 0.451, "#efefcf"], [0.066, 0.459, "#e1f4a5"], [0.037, 0.469, "#f8f4d7"], [0.102, 0.475, "#e3e4ed"], [0.023, 0.482, "#fdfed6"], [0.139, 0.484, "#eceea9"], [0.012, 0.494, "#f9f5d4"], [0.0, 0.502, "#fefde2"], [0.633, 0.508, "#fff3e6"], [0.658, 0.512, "#e7fdfe"], [0.363, 0.518, "#fbf5e2"], [0.605, 0.521, "#fae3d6"], [0.922, 0.525, "#e3edac"], [0.279, 0.527, "#e5f4b2"], [0.68, 0.529, "#fdf7ef"], [0.889, 0.533, "#ebf9e6"], [0.594, 0.535, "#f5e2dd"], [0.311, 0.539, "#a7f2cb"], [0.689, 0.549, "#f8e7df"], [0.781, 0.551, "#e6f3ac"], [0.242, 0.555, "#f6f2cd"], [0.408, 0.555, "#d2e1a8"], [0.586, 0.557, "#f1dbdf"], [0.445, 0.561, "#ecf7b7"], [0.518, 0.562, "#e6f9f7"], [0.627, 0.562, "#e7edc6"], [0.689, 0.564, "#98f5fc"], [0.654, 0.568, "#e0f5a1"], [0.59, 0.58, "#fef7f7"], [0.41, 0.582, "#ecf9f4"], [0.049, 0.584, "#f7f3c6"], [0.574, 0.584, "#e7e1ed"], [0.457, 0.586, "#edebf2"], [0.555, 0.586, "#eae6f4"], [0.309, 0.588, "#e7ddec"], [0.363, 0.588, "#e7e4fe"], [0.475, 0.588, "#e7e4ed"], [0.85, 0.588, "#dbd7cc"], [0.328, 0.59, "#e0d0e5"], [0.486, 0.59, "#d3d6df"], [0.508, 0.59, "#cacfda"], [0.598, 0.594, "#dff6f6"], [0.416, 0.596, "#f1f6f5"], [0.828, 0.598, "#e5e7d1"], [0.34, 0.6, "#d7dffc"], [0.377, 0.6, "#c9dcf6"], [0.674, 0.6, "#fff6f3"], [0.316, 0.602, "#d0daed"], [0.594, 0.605, "#fcf1ba"], [0.613, 0.605, "#f1faee"], [0.447, 0.607, "#fceac4"], [0.436, 0.609, "#fbe7bf"], [0.57, 0.609, "#f1f5ea"], [0.389, 0.611, "#eae29b"], [0.41, 0.611, "#fae0bd"], [0.406, 0.623, "#f3e2d2"], [0.143, 0.625, "#fcffeb"], [0.16, 0.625, "#faffdd"], [0.24, 0.625, "#fff8e5"], [0.254, 0.625, "#faf5ca"], [0.211, 0.627, "#fef5d9"], [0.289, 0.627, "#fff6d6"], [0.312, 0.627, "#f4f2d3"], [0.326, 0.627, "#f6f7d0"], [0.342, 0.627, "#f9ffeb"], [0.389, 0.627, "#ece0b0"], [0.186, 0.629, "#f6f6d5"], [0.268, 0.629, "#fff8df"], [0.172, 0.631, "#f8f7ce"], [0.893, 0.633, "#fdfedb"], [0.223, 0.635, "#fcfacd"], [0.648, 0.635, "#f9f8d7"], [0.672, 0.635, "#fffbe0"], [0.799, 0.635, "#fff7e0"], [0.785, 0.637, "#fef5d5"], [0.826, 0.637, "#fbfce0"], [0.697, 0.641, "#fff3df"], [0.771, 0.641, "#ffefd3"], [0.838, 0.645, "#fcffe6"], [0.318, 0.646, "#fffee1"], [0.338, 0.646, "#f7fef5"], [0.15, 0.648, "#f9fae3"], [0.189, 0.648, "#f7f5d5"], [0.24, 0.648, "#fffbd5"], [0.266, 0.648, "#f9ffe1"], [0.289, 0.648, "#fef8e1"], [0.17, 0.65, "#f8f8e4"], [0.646, 0.652, "#f2f7f8"], [0.762, 0.652, "#fff7d9"], [0.211, 0.656, "#f9fee8"], [0.682, 0.656, "#ffe3ce"], [0.871, 0.656, "#ffeacb"], [0.699, 0.658, "#fff3df"], [0.713, 0.658, "#ffecda"], [0.834, 0.658, "#f9f5e1"], [0.777, 0.66, "#fff4de"], [0.795, 0.66, "#ffe6d3"], [0.668, 0.664, "#f8fcf2"], [0.234, 0.666, "#fbfcd9"], [0.727, 0.666, "#f7fcff"], [0.258, 0.67, "#fcf7d9"], [0.223, 0.682, "#ffffe8"], [0.668, 0.688, "#e9ece7"], [0.707, 0.688, "#dbd9cd"], [0.734, 0.688, "#fcffff"], [0.254, 0.689, "#fffdcf"], [0.225, 0.697, "#fafdd8"], [0.266, 0.697, "#fffed8"], [0.703, 0.699, "#f4eacc"], [0.734, 0.703, "#f8fff5"], [0.238, 0.705, "#fefdd7"], [0.207, 0.707, "#ece4a0"], [0.672, 0.707, "#f0fbec"], [0.701, 0.711, "#f2f8e3"], [0.719, 0.715, "#f3f7e3"], [0.221, 0.717, "#f5fde1"], [0.232, 0.719, "#fbffd4"], [0.186, 0.721, "#f8fde5"], [0.27, 0.721, "#e4d2a1"], [0.123, 0.73, "#f3f9e4"], [0.135, 0.73, "#f3fadd"], [0.211, 0.73, "#f8fde1"], [0.229, 0.732, "#f9f4d1"], [0.148, 0.736, "#fafeda"], [0.105, 0.738, "#f8f6df"], [0.209, 0.748, "#fbfad1"], [0.227, 0.748, "#fde4b3"], [0.088, 0.75, "#f3fbdb"], [0.162, 0.752, "#f8f9db"], [0.086, 0.762, "#faf1d5"], [0.164, 0.764, "#f7ffe6"], [0.215, 0.768, "#f4fee9"], [0.189, 0.775, "#f5f9e9"], [0.086, 0.777, "#fdfcea"], [0.174, 0.781, "#f4fdef"], [0.158, 0.783, "#effcf0"], [0.115, 0.785, "#f6f6de"], [0.141, 0.787, "#f3faea"], [0.006, 0.789, "#f6f4e2"], [0.021, 0.789, "#eff6e1"], [0.045, 0.789, "#fbf5e4"], [0.1, 0.789, "#eef5e3"], [0.199, 0.793, "#f3f2d9"], [0.068, 0.799, "#fdfedc"], [0.137, 0.801, "#f3f7e4"], [0.199, 0.805, "#f0f2db"], [0.021, 0.812, "#f5fced"], [0.137, 0.812, "#fceeda"], [0.072, 0.816, "#f0fce0"], [0.123, 0.818, "#edecc6"], [0.086, 0.82, "#effdde"], [0.086, 0.832, "#e7f1de"], [0.139, 0.838, "#f2f1e2"], [0.088, 0.846, "#f0fbe0"], [0.137, 0.85, "#f2eed7"], [0.086, 0.857, "#f0f4ec"], [0.137, 0.869, "#efd193"], [0.088, 0.881, "#f5ffe4"], [0.137, 0.889, "#f1deb0"], [0.162, 0.893, "#e7d7b2"], [0.105, 0.896, "#decea2"], [0.121, 0.896, "#e1cfa1"], [0.088, 0.902, "#e9ca9e"], [0.135, 0.904, "#e1d2a8"]];
  const kur = () => {
    const kk = document.getElementById('carkKutu'); if (!kk) return;
    const c = document.createElement('canvas'); c.className = 'carkCanli'; kk.insertBefore(c, kk.firstChild);
    const g = c.getContext('2d'); let w = 0, h = 0, D = 0, ox = 0, oy = 0, son = 0; const fis = [];
    const P = (fx, fy) => [ox + fx * D, oy + fy * D];
    const parla = (x, y, r, renk, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, renk.replace(')', ',' + a + ')').replace('rgb', 'rgba')); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
    const hex = s => 'rgb(' + [1, 3, 5].map(i => parseInt(s.substr(i, 2), 16)).join(',') + ')';
    LAMBA.forEach(l => l[2] = hex(l[2]));
    const ciz = t => {
      requestAnimationFrame(ciz); if (t - son < 33) return; son = t;
      const dpr = Math.min(1.5, devicePixelRatio || 1);
      if (!c.clientWidth) return;
      if (Math.round(c.clientWidth * dpr) !== w || Math.round(c.clientHeight * dpr) !== h) { w = c.width = Math.round(c.clientWidth * dpr); h = c.height = Math.round(c.clientHeight * dpr); D = Math.max(w, h); ox = (w - D) * 0.5; oy = (h - D) * 0.35; }
      g.clearRect(0, 0, w, h); g.globalCompositeOperation = 'lighter';
      // ay
      { const [x, y] = P(0.5, 0.18), p = 0.5 + 0.5 * Math.sin(t / 1400); parla(x, y, D * (0.15 + 0.02 * p), 'rgb(255,90,70)', 0.16 + 0.1 * p); }
      // projektörler
      [[0.18, 1.0, 0], [0.84, 1.0, 2.1]].forEach(([fx, fy, f]) => {
        const [x, y] = P(fx, fy), a = -Math.PI / 2 + Math.sin(t / 2600 + f) * 0.55, L = D * 0.95, gen = 0.07;
        const gr = g.createLinearGradient(x, y, x + Math.cos(a) * L, y + Math.sin(a) * L); gr.addColorStop(0, 'rgba(255,240,200,.20)'); gr.addColorStop(1, 'rgba(255,240,200,0)');
        g.fillStyle = gr; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a - gen) * L, y + Math.sin(a - gen) * L); g.lineTo(x + Math.cos(a + gen) * L, y + Math.sin(a + gen) * L); g.closePath(); g.fill();
      });
      // ampuller: soldan sağa geçen dalga + rastgele kırpışma
      const r0 = D * 0.026 * Math.min(1, D / 900);   // küçük kutuda ışıklar üst üste binip beyaz leke olmasın
      LAMBA.forEach((l, i) => {
        const dalga = 0.5 + 0.5 * Math.sin(t / 260 - l[0] * 14), kirp = Math.sin(t / 90 + i * 12.9) > 0.93 ? 0.6 : 0;
        const [x, y] = P(l[0], l[1]), a = Math.min(1, 0.3 + 0.6 * dalga + kirp); parla(x, y, r0 * (1 + 0.7 * dalga + kirp), l[2], a * 0.75); parla(x, y, r0 * 0.3, 'rgb(255,250,235)', a);
      });
      // havai fişek
      if (Math.random() < 0.025 && fis.length < 4) { const renk = ['rgb(255,90,90)', 'rgb(255,220,90)', 'rgb(110,220,255)', 'rgb(255,120,230)', 'rgb(140,255,140)'][Math.random() * 5 | 0], [x, y] = P(0.12 + Math.random() * 0.76, 0.05 + Math.random() * 0.22), n = 34, p = [];
        for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, v = D * (0.05 + Math.random() * 0.03); p.push([Math.cos(a) * v, Math.sin(a) * v]); } fis.push({ x, y, p, renk, t0: t }); }
      for (let k = fis.length - 1; k >= 0; k--) { const f = fis[k], s = (t - f.t0) / 1000; if (s > 1.6) { fis.splice(k, 1); continue; }
        const a = Math.max(0, 1 - s / 1.6), yay = 1 - Math.exp(-s * 3);
        if (s < 0.25) parla(f.x, f.y, D * 0.06, f.renk, 0.5 * (1 - s / 0.25));
        g.fillStyle = f.renk.replace('rgb', 'rgba').replace(')', ',' + a + ')');
        f.p.forEach(([vx, vy]) => { const x = f.x + vx * yay, y = f.y + vy * yay + D * 0.03 * s * s; g.fillRect(x - 1.5 * dpr, y - 1.5 * dpr, 3 * dpr, 3 * dpr); }); }
      g.globalCompositeOperation = 'source-over';
    };
    requestAnimationFrame(ciz);
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', kur); else kur();
})();
