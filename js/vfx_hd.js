// Wheel Towers HD — render dokulu büyü efektleri (img/hd/vfx/*, araclar/vfx_uret.py ile üretildi)
// Yalnız bilgisayar (HD) sürümünde çalışır; dokular yüklenmezse oyun eski çizimlere döner.
(function () {
  'use strict';
  if (!window.HD) { window.VFX = { hazir: () => false }; return; }
  const AD = ['patlama', 'alev', 'duman', 'zehir', 'girdap', 'buz_diken', 'krater', 'kor', 'kiragi', 'meteor', 'ok', 'kar', 'kivilcim', 'sifa', 'barikat'];
  const T = {}; let yuklenen = 0;
  AD.forEach(ad => { const i = new Image(); i.onload = () => yuklenen++; i.src = 'img/hd/vfx/' + ad + '.png?v=3'; T[ad] = i; });
  const ok = ad => T[ad] && T[ad].complete && T[ad].naturalWidth > 0;
  const hazir = () => yuklenen >= AD.length - 1 || (ok('patlama') && ok('alev') && ok('girdap'));
  const R = (a, b) => a + Math.random() * (b - a);
  const FX = [];

  // ---- renkli yumuşak parlama (renk başına önbellek) ----
  const PAR = new Map();
  function parlakTuval(c) {
    let t = PAR.get(c); if (t) return t;
    t = document.createElement('canvas'); t.width = t.height = 64; const x = t.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, c); gr.addColorStop(0.45, c.replace(/^#(..)(..)(..)$/, (_, r, g, b) => `rgba(${parseInt(r, 16)},${parseInt(g, 16)},${parseInt(b, 16)},.35)`)); gr.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64); if (PAR.size > 80) PAR.clear(); PAR.set(c, t); return t;
  }
  function parlak(g, x, y, r, c, a) { if (a <= 0.01 || r <= 0) return; const o = g.globalAlpha; g.globalAlpha = Math.min(1, a); g.drawImage(parlakTuval(c), x - r, y - r, r * 2, r * 2); g.globalAlpha = o; }
  // ---- doku karesi çiz ----
  function kare(g, ad, n, sut, i, x, y, w, h, rot) {
    const im = T[ad]; if (!ok(ad)) return; const fw = im.naturalWidth / sut, fh = im.naturalHeight / Math.ceil(n / sut); i = Math.max(0, Math.min(n - 1, i | 0));
    const sx = (i % sut) * fw, sy = Math.floor(i / sut) * fh;
    if (rot) { g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(im, sx, sy, fw, fh, -w / 2, -h / 2, w, h); g.restore(); }
    else g.drawImage(im, sx, sy, fw, fh, x - w / 2, y - h / 2, w, h);
  }
  const alevKare = (g, x, y, h, faz, t) => kare(g, 'alev', 16, 8, Math.floor(t / 55 + faz) % 16, x, y - h * 0.42, h * 0.8, h);
  const ekle = f => { f.t0 = performance.now(); FX.push(f); if (FX.length > 260) FX.splice(0, FX.length - 260); };

  // ---- meteor çarpması: krater + kor + patlama + duman + kıvılcım ----
  function meteorVur(x, y, r) {
    ekle({ tip: 'iz', ad: 'krater', x, y, w: r * 2.1, h: r * 1.3, sure: 3600 });
    ekle({ tip: 'iz', ad: 'kor', x, y, w: r * 1.8, h: r * 1.1, sure: 2600, lighter: true });
    ekle({ tip: 'pat', x, y: y - r * 0.35, s: r * 2.8, sure: 950 });
    ekle({ tip: 'isik', x, y, r: r * 2.2, c: '#ff9030', sure: 420, a: 0.55 });
    for (let i = 0; i < 6; i++) ekle({ tip: 'duman', x: x + R(-r, r) * 0.6, y: y - R(0, r * 0.4), s: R(0.8, 1.3) * r, v: i % 4, rot: R(0, 6), dr: R(-0.6, 0.6), vy: R(-26, -14), sure: R(1500, 2300), gec: R(150, 450) });
    for (let i = 0; i < 18; i++) { const a = -Math.PI * Math.random(), v = R(90, 220); ekle({ tip: 'kiv', x, y: y - 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8, sure: R(350, 700) }); }
  }
  // ---- düşen meteor: ışık + alev kuyruğu + dönen kaya ----
  function meteorDus(g, x, y, q, t) {
    const s = 22 + 12 * q, ang = Math.atan2(330, -150);   // geldiği yön
    g.save(); g.globalCompositeOperation = 'lighter';
    parlak(g, x, y, s * 1.8, '#ff7a20', 0.3 + 0.2 * q);
    for (let i = 2; i >= 0; i--) { const d = s * (0.5 + i * 0.6); g.globalAlpha = 0.55 - i * 0.12; kare(g, 'alev', 16, 8, Math.floor(t / 40 + i * 5) % 16, x - Math.cos(ang) * d, y - Math.sin(ang) * d, s * (0.9 - i * 0.12), s * (1.9 - i * 0.2), ang - Math.PI / 2); }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    if (ok('meteor')) { g.translate(x, y); g.rotate(t * 0.006); g.drawImage(T.meteor, -s * 0.55, -s * 0.55, s * 1.1, s * 1.1); }
    g.restore();
  }
  // ---- her karede ----
  function ciz(g, simdi) {
    for (let i = FX.length - 1; i >= 0; i--) {
      const f = FX[i], ge = simdi - f.t0 - (f.gec || 0); if (ge < 0) continue; const k = ge / f.sure; if (k >= 1) { FX.splice(i, 1); continue; }
      g.save();
      if (f.tip === 'iz') { g.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1; if (f.lighter) g.globalCompositeOperation = 'lighter'; if (ok(f.ad)) g.drawImage(T[f.ad], f.x - f.w / 2, f.y - f.h / 2, f.w, f.h); }
      else if (f.tip === 'pat') { kare(g, 'patlama', 16, 8, k * 16, f.x, f.y, f.s, f.s); }
      else if (f.tip === 'isik') { g.globalCompositeOperation = 'lighter'; parlak(g, f.x, f.y, f.r * (0.6 + 0.4 * k), f.c, (1 - k) * (f.a || 1)); }
      else if (f.tip === 'duman') { const y = f.y + f.vy * ge / 1000, s = f.s * (0.7 + 0.6 * k); g.globalAlpha = Math.min(1, k * 5) * (1 - k) * 0.85; kare(g, 'duman', 4, 4, f.v, f.x, y, s, s, f.rot + f.dr * ge / 1000); }
      else if (f.tip === 'kiv') { const sn = ge / 1000, x = f.x + f.vx * sn, y = f.y + f.vy * sn + 160 * sn * sn; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - k; kare(g, 'kivilcim', 1, 1, 0, x, y, 14, 3, Math.atan2(f.vy + 320 * sn, f.vx)); }
      else if (f.tip === 'sifa') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - k; const s = f.r * (0.4 + 1.2 * k); if (ok('sifa')) g.drawImage(T.sifa, f.x - s, f.y - s * 0.72, s * 2, s * 1.44); parlak(g, f.x, f.y, f.r * 1.4, '#60ff90', (1 - k) * 0.6); }
      else if (f.tip === 'diken') { const L = Math.min(1, k * 7), al = k > 0.7 ? (1 - k) / 0.3 : 1; g.globalAlpha = al; kare(g, 'buz_diken', 3, 3, f.v, f.x, f.y - f.h * L / 2, f.w, f.h * L); }
      g.restore();
    }
  }

  // ---- alan yetenekleri (yetenek_efekt.js çağırır) ----
  function alan(g, A, t, al) {
    const sx = 0.72;
    if (A.ad === 'zehir') {
      g.save(); g.globalCompositeOperation = 'lighter'; parlak(g, A.x, A.y, A.r * 1.5, '#5aff4a', 0.28 * al); g.restore();
      g.save();
      for (let i = 0; i < 12; i++) {
        const a = i * 2.39 + t * 0.00025 * (i % 2 ? 1 : -1), rr = A.r * (0.15 + 0.55 * ((i * 37) % 10) / 10), x = A.x + Math.cos(a) * rr, y = A.y + Math.sin(a) * rr * sx - 6;
        const s = A.r * (0.75 + 0.18 * Math.sin(t * 0.002 + i));
        g.globalAlpha = 0.62 * al; kare(g, 'zehir', 4, 4, i % 4, x, y, s, s * 0.8, t * 0.0003 * (i % 2 ? 1 : -1) + i);
      }
      g.restore(); return true;
    }
    if (A.ad === 'karadelik') {
      g.save();
      const gr = g.createRadialGradient(A.x, A.y, 0, A.x, A.y, A.r * 1.3); gr.addColorStop(0, `rgba(0,0,0,${0.7 * al})`); gr.addColorStop(1, 'rgba(20,0,40,0)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(A.x, A.y, A.r * 1.3, A.r * 1.3 * sx, 0, 0, 6.283); g.fill();
      g.translate(A.x, A.y); g.scale(1, sx);
      const S = A.r * 2.5 * (0.6 + 0.4 * al);
      g.globalAlpha = al; g.save(); g.rotate(-t * 0.004); g.drawImage(T.girdap, -S / 2, -S / 2, S, S); g.restore();
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45 * al; g.save(); g.rotate(-t * 0.0065 + 1); g.drawImage(T.girdap, -S * 0.36, -S * 0.36, S * 0.72, S * 0.72); g.restore();
      g.restore();
      g.save(); g.globalCompositeOperation = 'lighter'; parlak(g, A.x, A.y, A.r * 1.6, '#a050ff', 0.35 * al); g.restore();
      return true;
    }
    if (A.ad === 'cehennem') {
      g.save();
      g.globalAlpha = 0.85 * al; if (ok('krater')) g.drawImage(T.krater, A.x - A.r * 1.15, A.y - A.r * 0.85, A.r * 2.3, A.r * 1.7);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * (0.7 + 0.3 * Math.sin(t * 0.006)); if (ok('kor')) g.drawImage(T.kor, A.x - A.r, A.y - A.r * sx, A.r * 2, A.r * 2 * sx);
      parlak(g, A.x, A.y, A.r * 1.8, '#ff5010', 0.4 * al);
      g.restore();
      return false;   // pentagram çizgileri eski koddan gelir, alev dilleri aşağıda (alevHalka)
    }
    if (A.ad === 'okyagmuru' || A.ad === 'yildirim') {
      g.save(); g.globalAlpha = 0.5 * al; if (ok('krater')) g.drawImage(T.krater, A.x - A.r, A.y - A.r * sx, A.r * 2, A.r * 2 * sx); g.restore();
      if (A.ad === 'okyagmuru') {   // düşen oklar
        g.save(); for (let i = 0; i < 10; i++) { const ph = ((t * 0.0016 + i * 0.37) % 1), x = A.x + Math.sin(i * 12.9) * A.r * 0.9, y0 = A.y + Math.cos(i * 7.3) * A.r * 0.6;
          g.globalAlpha = al * Math.min(1, (1 - ph) * 4); kare(g, 'ok', 1, 1, 0, x + (1 - ph) * 30, y0 - (1 - ph) * 140, 5, 20, Math.PI + 0.21); }
        g.restore();
      } else { g.save(); g.globalCompositeOperation = 'lighter'; parlak(g, A.x, A.y, A.r * 1.4, '#7ab8ff', 0.22 * al * (0.6 + 0.4 * Math.sin(t * 0.02))); g.restore(); }
      return false;   // kesik çizgili hedef halkası eski koddan
    }
    return false;
  }
  function alevHalka(g, A, t, al) {   // cehennem halkasının çevresinde gerçek alev dilleri
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + Math.sin(i * 7.7) * 0.12, x = A.x + Math.cos(a) * A.r, y = A.y + Math.sin(a) * A.r * 0.72; g.globalAlpha = 0.85; alevKare(g, x, y + 3, (18 + 10 * ((i * 37) % 7) / 7 + 7 * Math.sin(t * 0.005 + i * 1.7)) * al, i * 5, t); }
    g.restore();
  }
  function buzPatla(x, y, r) {   // buzul patlaması: zeminde kırağı + büyüyen kristal dikenler
    ekle({ tip: 'iz', ad: 'kiragi', x, y, w: r * 2.4, h: r * 1.75, sure: 2600 });
    ekle({ tip: 'isik', x, y, r: r * 2.2, c: '#a0e0ff', sure: 600 });
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + R(-0.2, 0.2), d = r * R(0.25, 0.95); ekle({ tip: 'diken', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.72, w: R(12, 18), h: R(26, 40) * (1.1 - d / r * 0.4), v: i % 3, sure: 1500, gec: d / r * 120 }); }
    ekle({ tip: 'diken', x, y: y + 4, w: 26, h: 56, v: 0, sure: 1600 });
  }
  function donukDusman(g, e, a) {   // donmuş düşmanın üstüne buz kabuğu
    g.save(); g.globalAlpha = 0.5 * a; kare(g, 'buz_diken', 3, 3, (e.x | 0) % 3, e.x, e.y - 12, 20, 26); g.restore();
  }
  function okSaplan(g, x, y, k) { g.save(); g.globalAlpha = k > 0.8 ? (1 - k) * 5 : 1; kare(g, 'ok', 1, 1, 0, x + 2, y - 7, 4, 16, Math.PI + 0.25); g.restore(); }
  function yildirimVur(x, y) { ekle({ tip: 'isik', x, y, r: 60, c: '#9fd0ff', sure: 380 }); ekle({ tip: 'iz', ad: 'krater', x, y, w: 30, h: 18, sure: 1800 }); for (let i = 0; i < 8; i++) { const a = -Math.PI * Math.random(), v = R(60, 150); ekle({ tip: 'kiv', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, sure: R(250, 450) }); } }
  // ---- buz fırtınası: büyük, yavaş, dönen kar taneleri ----
  function kar(g, simdi, a, x0, W, H) {
    if (!ok('kar')) return false; g.save();
    for (let i = 0; i < 140; i++) { const s = 3 + (i % 5) * 1.6, hz = 0.02 + (i % 7) * 0.008, x = ((i * 97.3 + simdi * hz * (1 + i % 3) * 0.6) % W) + x0, y = (i * 53.7 + simdi * hz * 2.2) % H;
      g.globalAlpha = a * (0.45 + (i % 4) * 0.15); g.drawImage(T.kar, x + Math.sin(simdi * 0.002 + i) * 6 - s / 2, y - s / 2, s, s); }
    g.restore(); return true;
  }
  function barikat(g, x, y, t) {
    if (!ok('barikat')) return false; const w = 72, h = w * T.barikat.naturalHeight / T.barikat.naturalWidth;
    g.save(); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y + 4, w * 0.5, 7, 0, 0, 6.283); g.fill();
    g.drawImage(T.barikat, x - w / 2, y - h * 0.75 + Math.sin(t * 0.03) * 0.3, w, h); g.restore(); return true;
  }
  function sifa(x, y, r) { ekle({ tip: 'sifa', x, y, r, sure: 1200 }); ekle({ tip: 'sifa', x, y, r: r * 0.7, sure: 1200, gec: 250 }); }
  window.VFX = { hazir, ciz, parlak, kare, meteorVur, meteorDus, alan, alevHalka, buzPatla, donukDusman, okSaplan, yildirimVur, kar, barikat, sifa };
})();
