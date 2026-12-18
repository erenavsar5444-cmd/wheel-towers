// Wheel Towers — alan yeteneklerinin görsel efektleri (her yeteneğin kendine has görünümü)
// arayuz.js iki yerden çağırır: YEF.olay(ev, api) olaylarda, YEF.ciz(g, st, t) her karede
(function () {
  const P = [];   // kendi parçacıklarımız: {x,y,vx,vy,o,dus,b,c,tip,omur}
  const IZ = [];  // kısa ömürlü çizimler (şimşek, ok saplanması, buz kırığı)
  const R = (a, b) => a + Math.random() * (b - a);
  const RENK = { okyagmuru: '#e9c27a', zehir: '#7dff6a', karadelik: '#b06bff', yildirim: '#bfe9ff', cehennem: '#ff7a2a', donma: '#9fe6ff', meteor: '#ffb347' };
  window.YEF_RENK = RENK;
  function parca(x, y, vx, vy, c, omur, b, tip) { P.push({ x, y, vx, vy, c, o: 1, omur, b: b || 1.5, tip: tip || 'kare', yas: 0 }); }
  function simsek(x0, y0, x1, y1, sap) {
    const n = 8 + (Math.random() * 4 | 0), p = [[x0, y0]];
    for (let i = 1; i < n; i++) { const t = i / n; p.push([x0 + (x1 - x0) * t + (Math.random() - 0.5) * sap, y0 + (y1 - y0) * t + (Math.random() - 0.5) * sap * 0.3]); }
    p.push([x1, y1]); return p;
  }
  let api = null;
  const V = () => window.VFX && VFX.hazir();   // HD render dokuları hazır mı
  function olay(ev, A) {
    api = A;
    if (ev.tip === 'alanBasla') {
      if (ev.ad === 'okyagmuru') { A.ses('dusus', ev.x); }
      else if (ev.ad === 'zehir') { A.ses('buz', ev.x); for (let i = 0; i < 40; i++) parca(ev.x + R(-ev.r, ev.r) * 0.6, ev.y + R(-ev.r, ev.r) * 0.4, R(-20, 20), R(-30, -5), i % 2 ? '#7dff6a' : '#3fa63a', R(0.8, 1.6), R(2, 4)); }
      else if (ev.ad === 'karadelik') { A.ses('yetenek', ev.x); A.sars(6); }
      else if (ev.ad === 'yildirim') { A.ses('gok', ev.x); }
      else if (ev.ad === 'cehennem') { A.ses('alev', ev.x); A.sars(5); for (let i = 0; i < 60; i++) { const a = Math.random() * 6.283; parca(ev.x + Math.cos(a) * ev.r, ev.y + Math.sin(a) * ev.r * 0.7, Math.cos(a) * 30, -40 - Math.random() * 50, Math.random() < 0.5 ? '#ffcc4a' : '#ff5a1a', R(0.4, 0.9), R(2, 4)); } }
      else if (ev.ad === 'donma') {
        A.ses('buz', ev.x); A.sars(7);
        if (V()) VFX.buzPatla(ev.x, ev.y, ev.r); else for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283 + R(-0.1, 0.1), L = ev.r * R(0.6, 1.1); IZ.push({ tip: 'diken', x: ev.x, y: ev.y, a, L, t0: performance.now(), sure: 1400 }); }
        for (let i = 0; i < 50; i++) { const a = Math.random() * 6.283, v = R(40, 140); parca(ev.x, ev.y, Math.cos(a) * v, Math.sin(a) * v * 0.7, i % 3 ? '#dff8ff' : '#7fd4ff', R(0.4, 0.9), R(1.5, 3), 'kristal'); }
        IZ.push({ tip: 'sok', x: ev.x, y: ev.y, r: ev.r * 1.5, c: '160,230,255', t0: performance.now(), sure: 450 });
      }
    } else if (ev.tip === 'alanVur') {
      if (ev.ad === 'okyagmuru') { IZ.push({ tip: 'ok', x: ev.x, y: ev.y, a: R(-0.5, -0.2), t0: performance.now(), sure: 1600 }); if (Math.random() < 0.35) A.ses('ok', ev.x); for (let i = 0; i < 3; i++) parca(ev.x, ev.y, R(-30, 30), R(-40, -10), '#8a7a5a', 0.4, 1.5); }
      else if (ev.ad === 'yildirim') {
        A.ses('simsek', ev.x); A.sars(5); if (V()) VFX.yildirimVur(ev.x, ev.y);
        IZ.push({ tip: 'yildirim', p: simsek(ev.x + R(-40, 40), -10, ev.x, ev.y, 26), x: ev.x, y: ev.y, t0: performance.now(), sure: 380 });
        IZ.push({ tip: 'sok', x: ev.x, y: ev.y, r: 34, c: '190,230,255', t0: performance.now(), sure: 300 });
        for (let i = 0; i < 16; i++) { const a = Math.random() * 6.283, v = R(40, 120); parca(ev.x, ev.y, Math.cos(a) * v, Math.sin(a) * v, '#e6f7ff', R(0.2, 0.45), 1.5); }
      }
      else if (ev.ad === 'donma') { IZ.push({ tip: 'buzkutu', x: ev.x, y: ev.y, t0: performance.now(), sure: 2500 }); }
    } else if (ev.tip === 'zincir') {
      IZ.push({ tip: 'yildirim', p: simsek(ev.x1, ev.y1 - 10, ev.x2, ev.y2 - 10, 14), x: ev.x2, y: ev.y2, t0: performance.now(), sure: 260, ince: true });
    }
  }
  function ciz(g, st, t) {
    const AL = (st && st.alan) || [];
    g.save();
    // ---- süren alanlar ----
    const v = V();
    for (const A of AL) {
      const k = 1 - A.t / A.sure, son = Math.min(1, A.t / 0.5), bas = Math.min(1, (A.sure - A.t) / 0.35), al = Math.min(son, bas);
      if (v && VFX.alan(g, A, t, al)) continue;
      if (A.ad === 'zehir') {
        for (let i = 0; i < 14; i++) {   // kabaran bulut topakları
          const a = i * 2.4 + t * 0.0004 * (i % 2 ? 1 : -1), rr = A.r * (0.35 + 0.5 * ((i * 37) % 10) / 10), x = A.x + Math.cos(a) * rr, y = A.y + Math.sin(a) * rr * 0.6;
          const s = A.r * (0.42 + 0.12 * Math.sin(t * 0.003 + i));
          const gr = g.createRadialGradient(x, y - 4, 0, x, y, s); gr.addColorStop(0, `rgba(150,255,110,${0.5 * al})`); gr.addColorStop(0.55, `rgba(70,190,50,${0.32 * al})`); gr.addColorStop(1, 'rgba(30,90,20,0)');
          g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2);
        }
        if (Math.random() < 0.6) parca(A.x + R(-A.r, A.r) * 0.8, A.y + R(-A.r, A.r) * 0.5, R(-6, 6), R(-22, -8), Math.random() < 0.5 ? '#a8ff8a' : '#4fcf3a', R(0.6, 1.2), R(1.5, 3), 'balon');
      } else if (A.ad === 'karadelik') {
        g.globalCompositeOperation = 'source-over';
        const gr = g.createRadialGradient(A.x, A.y, 0, A.x, A.y, A.r * 1.1); gr.addColorStop(0, `rgba(0,0,0,${0.85 * al})`); gr.addColorStop(0.35, `rgba(30,0,50,${0.6 * al})`); gr.addColorStop(1, 'rgba(60,0,90,0)');
        g.fillStyle = gr; g.beginPath(); g.ellipse(A.x, A.y, A.r * 1.1, A.r * 0.8, 0, 0, 6.283); g.fill();
        g.globalCompositeOperation = 'lighter';
        for (let kol = 0; kol < 4; kol++) {   // dönen sarmal kollar
          g.strokeStyle = `rgba(190,110,255,${0.55 * al})`; g.lineWidth = 2; g.beginPath();
          for (let s = 0; s <= 1; s += 0.04) { const a = kol * 1.571 + s * 4.2 - t * 0.006, rr = A.r * (1 - s) * 0.95; const x = A.x + Math.cos(a) * rr, y = A.y + Math.sin(a) * rr * 0.72; s ? g.lineTo(x, y) : g.moveTo(x, y); }
          g.stroke();
        }
        g.strokeStyle = `rgba(255,200,255,${0.7 * al})`; g.lineWidth = 1.5; g.beginPath(); g.ellipse(A.x, A.y, 7 + Math.sin(t * 0.02) * 1.5, 5, 0, 0, 6.283); g.stroke();
        if (Math.random() < 0.9) { const a = Math.random() * 6.283; P.push({ x: A.x + Math.cos(a) * A.r * 1.2, y: A.y + Math.sin(a) * A.r * 0.85, cx: A.x, cy: A.y, c: Math.random() < 0.5 ? '#d9a6ff' : '#7a3cff', o: 1, omur: 0.9, b: 1.5, tip: 'emil', yas: 0, a, rr: A.r * 1.2 }); }
        g.globalCompositeOperation = 'source-over';
      } else if (A.ad === 'cehennem') {
        g.globalCompositeOperation = 'lighter';
        const gr = g.createRadialGradient(A.x, A.y, A.r * 0.5, A.x, A.y, A.r * 1.15); gr.addColorStop(0, 'rgba(255,80,0,0)'); gr.addColorStop(0.8, `rgba(255,110,20,${0.35 * al})`); gr.addColorStop(1, 'rgba(255,60,0,0)');
        g.fillStyle = gr; g.beginPath(); g.ellipse(A.x, A.y, A.r * 1.15, A.r * 0.85, 0, 0, 6.283); g.fill();
        // yerde yanan şeytan yıldızı (pentagram): kızgın çizgiler + üstünde alevler
        const yk = [0, 1, 2, 3, 4].map(i => { const a = -Math.PI / 2 + i * 1.2566 + t * 0.0003; return [A.x + Math.cos(a) * A.r * 0.92, A.y + Math.sin(a) * A.r * 0.92 * 0.72]; });
        const yol = [0, 2, 4, 1, 3, 0].map(i => yk[i]);
        const cizgi = (w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'miter'; g.beginPath(); yol.forEach(([x, y], j) => j ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
        const nab = 0.8 + 0.2 * Math.sin(t * 0.01);
        cizgi(7, `rgba(255,40,0,${0.35 * al * nab})`); cizgi(3.5, `rgba(255,120,20,${0.7 * al})`); cizgi(1.4, `rgba(255,235,150,${0.9 * al * nab})`);
        g.strokeStyle = `rgba(255,90,20,${0.55 * al})`; g.lineWidth = 1.5; g.beginPath(); g.ellipse(A.x, A.y, A.r * 0.92, A.r * 0.92 * 0.72, 0, 0, 6.283); g.stroke();
        if (v) VFX.alevHalka(g, A, t, al); else for (let s = 0; s < 5; s++) for (let j = 0; j < 7; j++) {   // yıldızın kollarında küçük alevler
          const [x0, y0] = yol[s], [x1, y1] = yol[s + 1], k2 = (j + 0.5) / 7, x = x0 + (x1 - x0) * k2, y = y0 + (y1 - y0) * k2;
          const h = (4 + 3 * Math.sin(t * 0.023 + s * 7 + j * 2.3) + Math.random() * 2) * al;
          g.fillStyle = `rgba(255,${140 + (j * 17) % 90},40,${0.7 * al})`; g.beginPath(); g.moveTo(x - 1.8, y); g.quadraticCurveTo(x, y - h * 1.4, x + Math.sin(t * 0.02 + j) * 1.5, y - h * 1.8); g.quadraticCurveTo(x + 0.5, y - h * 0.6, x + 1.8, y); g.fill();
        }
        const dil = (x, y, w, h, sal, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - w, y); g.bezierCurveTo(x - w, y - h * 0.5, x + sal - w * 0.3, y - h * 0.7, x + sal, y - h); g.bezierCurveTo(x + sal + w * 0.2, y - h * 0.6, x + w, y - h * 0.4, x + w, y); g.closePath(); g.fill(); };
        if (!v) for (let i = 0; i < 30; i++) {   // halkanın üstünde katmanlı, titreyen alev dilleri
          const a = i / 30 * 6.283, x = A.x + Math.cos(a) * A.r, y = A.y + Math.sin(a) * A.r * 0.72;
          const h = (11 + 7 * Math.sin(t * 0.017 + i * 1.7) + 4 * Math.sin(t * 0.041 + i * 3.1) + Math.random() * 3) * al, sal = Math.sin(t * 0.012 + i) * 3;
          dil(x, y, 5, h, sal, `rgba(200,40,10,${0.55 * al})`);
          dil(x, y, 3.6, h * 0.78, sal * 0.8, `rgba(255,120,20,${0.75 * al})`);
          dil(x, y, 2.2, h * 0.48, sal * 0.5, `rgba(255,225,120,${0.85 * al})`);
        }
        if (Math.random() < 0.8) { const a = Math.random() * 6.283; parca(A.x + Math.cos(a) * A.r, A.y + Math.sin(a) * A.r * 0.72, R(-8, 8), R(-60, -30), Math.random() < 0.5 ? '#ffd27a' : '#ff6a1a', R(0.4, 0.8), R(1, 2)); }
        g.globalCompositeOperation = 'source-over';
      } else if (A.ad === 'okyagmuru' || A.ad === 'yildirim') {
        // hedef bölgede kararan gökyüzü / gölge
        const c = A.ad === 'okyagmuru' ? '20,14,6' : '10,20,40';
        g.fillStyle = `rgba(${c},${0.28 * al})`; g.beginPath(); g.ellipse(A.x, A.y, A.r, A.r * 0.72, 0, 0, 6.283); g.fill();
        g.strokeStyle = `rgba(${A.ad === 'okyagmuru' ? '233,194,122' : '190,230,255'},${0.5 * al})`; g.setLineDash([4, 5]); g.lineDashOffset = -t * 0.02; g.lineWidth = 1.5;
        g.beginPath(); g.ellipse(A.x, A.y, A.r, A.r * 0.72, 0, 0, 6.283); g.stroke(); g.setLineDash([]);
        if (A.ad === 'okyagmuru' && !v) for (let i = 0; i < 6; i++) {   // havadaki oklar
          const x = A.x + R(-A.r, A.r), y = A.y - 40 + R(-A.r, A.r) * 0.6;
          g.strokeStyle = 'rgba(240,220,180,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 5, y - 14); g.stroke();
        }
      }
    }
    // ---- donmuş / zehirli düşmanların üstüne ----
    if (st && st.dusman) for (const e of st.dusman) {
      if (e.donuk > 0 && v) VFX.donukDusman(g, e, Math.min(1, e.donuk * 2));
      else if (e.donuk > 0) {
        const a = Math.min(1, e.donuk * 2);
        g.fillStyle = `rgba(170,230,255,${0.38 * a})`; g.strokeStyle = `rgba(230,250,255,${0.8 * a})`; g.lineWidth = 1;
        g.beginPath(); g.moveTo(e.x - 9, e.y); g.lineTo(e.x - 11, e.y - 18); g.lineTo(e.x - 4, e.y - 26); g.lineTo(e.x + 7, e.y - 24); g.lineTo(e.x + 11, e.y - 12); g.lineTo(e.x + 9, e.y); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = `rgba(255,255,255,${0.7 * a})`; g.fillRect(e.x - 6, e.y - 21, 2, 6);
      }
      if (e.zehir > 0 && Math.random() < 0.12) parca(e.x + R(-5, 5), e.y - 16, R(-4, 4), R(-18, -8), '#9dff7a', 0.7, 1.6, 'balon');
    }
    // ---- kısa ömürlü izler ----
    const sim = performance.now();
    for (let i = IZ.length - 1; i >= 0; i--) {
      const z = IZ[i], k = (sim - z.t0) / z.sure; if (k >= 1) { IZ.splice(i, 1); continue; }
      if (z.tip === 'yildirim') {
        g.globalCompositeOperation = 'lighter';
        for (const [w, c] of z.ince ? [[3, 'rgba(120,180,255,.5)'], [1, 'rgba(240,250,255,.95)']] : [[7, 'rgba(90,150,255,.35)'], [3.5, 'rgba(170,215,255,.7)'], [1.5, 'rgba(255,255,255,1)']]) {
          g.strokeStyle = c; g.globalAlpha = 1 - k; g.lineWidth = w; g.beginPath(); z.p.forEach(([x, y], j) => j ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
        }
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
        if (!z.ince && k < 0.25) { g.fillStyle = `rgba(220,240,255,${0.18 * (1 - k * 4)})`; g.fillRect(0, 0, 700, 700); }
      } else if (z.tip === 'ok' && v) { VFX.okSaplan(g, z.x, z.y, k);
      } else if (z.tip === 'ok') {
        const sap = Math.min(1, k * 8), al = k > 0.8 ? (1 - k) * 5 : 1;
        g.globalAlpha = al; g.strokeStyle = '#3a2a18'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(z.x, z.y); g.lineTo(z.x + Math.sin(z.a) * 9, z.y - 9 * sap); g.stroke();
        g.fillStyle = '#e9e2d0'; g.fillRect(z.x + Math.sin(z.a) * 9 - 1.5, z.y - 9 * sap - 2, 3, 2); g.globalAlpha = 1;
      } else if (z.tip === 'diken') {
        const L = z.L * Math.min(1, k * 6), al = k > 0.7 ? (1 - k) / 0.3 : 1, x2 = z.x + Math.cos(z.a) * L, y2 = z.y + Math.sin(z.a) * L * 0.72;
        g.globalAlpha = al; g.fillStyle = 'rgba(170,230,255,.8)'; g.strokeStyle = 'rgba(240,252,255,.95)'; g.lineWidth = 1;
        const nx = -Math.sin(z.a) * 3, ny = Math.cos(z.a) * 3 * 0.72;
        g.beginPath(); g.moveTo(z.x + nx, z.y + ny); g.lineTo(x2, y2 - 6); g.lineTo(z.x - nx, z.y - ny); g.closePath(); g.fill(); g.stroke(); g.globalAlpha = 1;
      } else if (z.tip === 'sok') {
        g.strokeStyle = `rgba(${z.c},${1 - k})`; g.lineWidth = 3 * (1 - k) + 1; g.beginPath(); g.ellipse(z.x, z.y, z.r * k, z.r * k * 0.72, 0, 0, 6.283); g.stroke();
      }
    }
    // ---- parçacıklar ----
    g.globalCompositeOperation = 'lighter';
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.yas += 1 / 60; const k = p.yas / p.omur; if (k >= 1) { P.splice(i, 1); continue; }
      if (p.tip === 'emil') { const rr = p.rr * (1 - k), a = p.a + k * 3; p.x = p.cx + Math.cos(a) * rr; p.y = p.cy + Math.sin(a) * rr * 0.72; }
      else { p.x += p.vx / 60; p.y += p.vy / 60; if (p.tip === 'kristal') p.vy += 3; if (p.tip === 'balon') p.vx += Math.sin(p.yas * 8) * 0.5; }
      g.globalAlpha = 1 - k; g.fillStyle = p.c;
      if (p.tip === 'balon') { g.beginPath(); g.arc(p.x, p.y, p.b, 0, 6.283); g.fill(); }
      else if (v) VFX.parlak(g, p.x, p.y, p.b * 2.2, p.c, 1 - k);
      else g.fillRect(p.x - p.b / 2, p.y - p.b / 2, p.b, p.b);
    }
    g.globalAlpha = 1; g.restore();
    if (P.length > 900) P.splice(0, P.length - 900);
  }
  window.YEF = { olay, ciz };
})();
