// ana menü: arka plandaki lunaparkı canlandırır (yalnız bilgisayar/HD). Resim koordinatları 2048×1152 (menu_arka3.jpg).
(function () {
  const RW = 2048, RH = 1152, HUB = [690, 394], TAU = Math.PI * 2;
  let A = null, IS = null, KOYU = null, BAL = [], sonBal = -9, sonT = 0;
  const RAY = [[2075, 262], [2010, 276], [1950, 290], [1890, 307], [1840, 324], [1812, 337], [1783, 362], [1756, 388], [1728, 415], [1700, 444], [1675, 463], [1650, 486]];
  function hazirla() {
    const P = (window.MENU_AMPUL || []).filter(([x, y]) => !(x > 1330 && x < 1545 && y > 690 && y < 800));
    A = P.map(([x, y], i) => {
      const dx = x - HUB[0], dy = y - HUB[1], d = Math.hypot(dx, dy);
      let tur = 0, s = (x + y) / 11;
      if (d < 300 && y < 700) { tur = d > 190 ? 1 : 2; s = d > 190 ? Math.atan2(dy, dx) : d; }        // dönme dolap: çember / kollar
      else if (x > 1010 && x < 1300 && y > 270 && y < 730) { tur = 3; s = y < 430 ? Math.atan2((y - 370) * 3, x - 1150) : y; }   // salıncak kulesi
      else if (y < 290 && !(x < 420)) tur = 4;                                                                // gökyüzü: yıldız, havai fişek izi
      return { x, y, tur, s, f: (i * 2.399) % TAU, h: 0.8 + (i % 7) * 0.08 };
    });
    IS = document.createElement('canvas'); IS.width = IS.height = 64; const c = IS.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,240,1)'); g.addColorStop(0.18, 'rgba(255,236,170,0.9)'); g.addColorStop(0.45, 'rgba(255,190,90,0.28)'); g.addColorStop(1, 'rgba(255,150,60,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    KOYU = document.createElement('canvas'); KOYU.width = KOYU.height = 32; const c2 = KOYU.getContext('2d'), g2 = c2.createRadialGradient(16, 16, 0, 16, 16, 16);
    g2.addColorStop(0, 'rgba(110,40,12,0.9)'); g2.addColorStop(0.6, 'rgba(110,40,12,0.45)'); g2.addColorStop(1, 'rgba(110,40,12,0)'); c2.fillStyle = g2; c2.fillRect(0, 0, 32, 32);
  }
  // ray boyunca konum (0..1) → nokta ve yön
  const rayUz = []; let rayTop = 0;
  for (let i = 1; i < RAY.length; i++) { rayTop += Math.hypot(RAY[i][0] - RAY[i - 1][0], RAY[i][1] - RAY[i - 1][1]); rayUz.push(rayTop); }
  function rayNokta(u) {
    let L = u * rayTop, i = 0; while (i < rayUz.length - 1 && rayUz[i] < L) i++;
    const b = i ? rayUz[i - 1] : 0, k = (L - b) / (rayUz[i] - b), p = RAY[i], q = RAY[i + 1];
    return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, Math.atan2(q[1] - p[1], q[0] - p[0])];
  }
  const RENK = [['#ff4d5e', '#a3122a'], ['#42e0d0', '#137a78'], ['#ffd34d', '#b07a10'], ['#ff7ad0', '#a1287a'], ['#5aa8ff', '#1f4fa8'], ['#9b6bff', '#4a23a6']];
  function balon(c, b, t, X, Y, k) {
    const x = X(b.x + Math.sin(t * 0.7 + b.f) * 18), y = Y(b.y), r = b.r * k, sal = Math.sin(t * 1.1 + b.f) * 0.12;
    c.save(); c.translate(x, y); c.rotate(sal);
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = Math.max(1, 1.4 * k * 1.5); c.beginPath(); c.moveTo(0, r * 1.15);
    for (let i = 1; i <= 6; i++) c.lineTo(Math.sin(t * 2 + i + b.f) * r * 0.12, r * 1.15 + i * r * 0.42); c.stroke();
    const g = c.createRadialGradient(-r * 0.35, -r * 0.45, r * 0.1, 0, 0, r * 1.3); g.addColorStop(0, '#ffffffcc'); g.addColorStop(0.18, b.c[0]); g.addColorStop(1, b.c[1]);
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, r * 0.88, r * 1.08, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-r * 0.12, r * 1.16); c.lineTo(r * 0.12, r * 1.16); c.lineTo(0, r * 1.02); c.fill();
    c.restore();
  }
  function vagon(c, x, y, a, s, i) {
    c.save(); c.translate(x, y); c.rotate(a + Math.PI); c.scale(s, s);
    c.fillStyle = '#1c0e22'; c.beginPath(); c.arc(-6, -16, 6, 0, TAU); c.arc(10, -16, 6, 0, TAU); c.fill();               // yolcular
    c.fillStyle = '#1c0e22'; c.fillRect(-2, -14, 3, -10); if (i === 0) c.fillRect(14, -14, 3, -12);                      // havadaki eller
    const g = c.createLinearGradient(0, -12, 0, 6); g.addColorStop(0, i % 2 ? '#ffcf4a' : '#ff5a4a'); g.addColorStop(1, i % 2 ? '#a8701a' : '#8a1626');
    c.fillStyle = g; c.beginPath(); c.roundRect(-20, -12, 40, 16, 5); c.fill();
    c.fillStyle = '#ffe9a8'; for (let j = -14; j <= 14; j += 9) { c.beginPath(); c.arc(j, -3, 2, 0, TAU); c.fill(); }
    c.restore();
  }
  window.MenuCanli = { ciz(cv, t) {
    if (!cv) return; if (!A) hazirla();
    const dpr = Math.min(1.5, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    const k = Math.max(W / RW, H / RH), ox = (W - RW * k) * 0.6, oy = (H - RH * k) * 0.5, X = x => ox + x * k, Y = y => oy + y * k;
    const dt = Math.min(0.1, t - sonT); sonT = t;
    // yerdeki ıslak yansımalar: titreşen ışık şeritleri
    c.globalCompositeOperation = 'lighter';
    for (const [x, y, r, g, b] of (window.MENU_YANSIMA || [])) {
      const a = 0.10 + 0.22 * (0.5 + 0.5 * Math.sin(t * 2.1 + x * 0.05 + y * 0.31)), sx = Math.sin(t * 1.6 + y * 0.2) * 4 * k;
      c.fillStyle = `rgba(${r},${g},${b},${a})`; c.beginPath(); c.ellipse(X(x) + sx, Y(y), 16 * k, 2.6 * k, 0, 0, TAU); c.fill();
    }
    // ay ışığı nefes alır
    const ay = c.createRadialGradient(X(250), Y(137), 60 * k, X(250), Y(137), 170 * k); ay.addColorStop(0, `rgba(220,225,255,${0.10 + 0.05 * Math.sin(t * 0.8)})`); ay.addColorStop(1, 'rgba(200,210,255,0)');
    c.fillStyle = ay; c.fillRect(X(80), Y(-30), 340 * k, 340 * k);
    // dönme dolap göbeği
    const gb = c.createRadialGradient(X(HUB[0]), Y(HUB[1]), 0, X(HUB[0]), Y(HUB[1]), 90 * k); gb.addColorStop(0, `rgba(255,230,160,${0.25 + 0.15 * Math.sin(t * 3)})`); gb.addColorStop(1, 'rgba(255,200,100,0)');
    c.fillStyle = gb; c.fillRect(X(HUB[0] - 90), Y(HUB[1] - 90), 180 * k, 180 * k);
    // ampuller: koşan ışıklar
    const on = [], off = [];
    for (const p of A) {
      let b;
      if (p.tur === 1) b = 0.5 + 0.5 * Math.cos(p.s * 8 - t * 2.4);                  // çember: dönen ışık grupları
      else if (p.tur === 2) b = 0.5 + 0.5 * Math.cos(p.s * 0.05 - t * 5);            // kollar: göbekten dışa akan
      else if (p.tur === 3) b = p.y < 430 ? 0.5 + 0.5 * Math.cos(p.s * 4 - t * 3) : 0.5 + 0.5 * Math.cos(p.s * 0.09 + t * 6);   // taç döner, direkte yukarı akar
      else if (p.tur === 4) b = Math.pow(0.5 + 0.5 * Math.sin(t * p.h * 1.7 + p.f), 3);   // yıldızlar parıldar
      else b = 0.5 + 0.5 * Math.cos(TAU * (Math.round(p.s) % 3) / 3 - t * 5);         // çadır/tabela: klasik üçlü koşan ampul
      (b > 0.32 ? on : off).push([p, b]);
    }
    c.globalCompositeOperation = 'source-over';
    for (const [p, b] of off) { const r = 6.5 * k; c.globalAlpha = (0.32 - b) / 0.32 * 0.5; c.drawImage(KOYU, X(p.x) - r, Y(p.y) - r, r * 2, r * 2); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'lighter';
    for (const [p, b] of on) { const r = (10 + 14 * b) * k; c.globalAlpha = Math.min(1, 0.15 + 0.75 * b * b); c.drawImage(IS, X(p.x) - r, Y(p.y) - r, r * 2, r * 2); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    // hız treni: sağ üstteki raydan ara ara iner
    const tp = (t % 12) / 4.4;
    if (tp < 1) { const u0 = tp * tp; for (let i = 0; i < 3; i++) { const u = u0 - i * 0.1; if (u < 0 || u > 1) continue; const [x, y, a] = rayNokta(u); const al = Math.min(1, (1 - u) * 6); c.globalAlpha = al; vagon(c, X(x), Y(y) - 12 * k, a, k * 1.55, i); } c.globalAlpha = 1; }
    // yükselen balonlar
    if (t - sonBal > 4.5 && BAL.length < 4) { sonBal = t; const rr = RENK[Math.random() * RENK.length | 0]; BAL.push({ x: 1050 + Math.random() * 950, y: RH + 80, v: 34 + Math.random() * 26, r: 24 + Math.random() * 12, c: rr, f: Math.random() * 6 }); }
    for (let i = BAL.length - 1; i >= 0; i--) { const b = BAL[i]; b.y -= b.v * dt; if (b.y < -120) { BAL.splice(i, 1); continue; } balon(c, b, t, X, Y, k); }
  } };
})();
