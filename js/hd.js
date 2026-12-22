// Wheel Towers — bilgisayar sürümü HD görünüm (telefonda kapalı)
// HD: harita tuvali 2 kat çözünürlük, ComfyUI'den gelen HD zemin + altta büyük kale,
// meşale / kristal ışıkları zemin resminden otomatik bulunur ve canlı efektle çizilir.
(function () {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.__kurIstem = e; });   // Android: KUR düğmesi kurulum penceresini açsın
  const masa = ((innerWidth >= 900 && innerHeight >= 560) || Math.min(screen.width, screen.height) >= 600) && !/[?&]hd=0/.test(location.search);   // bilgisayar ve tablet (her yönde); telefonlar eski sürümde kalır
  window.HD = masa || /[?&]hd=1/.test(location.search);
  if (!window.HD) return;
  document.documentElement.classList.add('hd');
  // HD açıkken telefon ekran kuralları (alçak yatay / dik / dar) hiç devreye girmesin: tablette eski telefon görünümü karışmasın
  function telefonKurallariniKapat() {
    const TEL = /max-height:\s*5[26]0px|max-aspect-ratio|max-width:\s*5[46]0px/;
    for (const ss of document.styleSheets) { let kur; try { kur = ss.cssRules; } catch (e) { continue; }
      for (const r of kur) if (r.media && TEL.test(r.media.mediaText)) r.media.mediaText = 'not all'; }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', telefonKurallariniKapat); else telefonKurallariniKapat();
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
    ISIK.length = 0; const tr = window.YATAY && img.naturalHeight > img.naturalWidth, IW = tr ? H : W, IH = tr ? W : H;   // dikey resim yatay haritada çevrilerek çizilir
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
        if (n >= 2) { const px = (sx / n + 0.5) * IW / w, py = (sy / n + 0.5) * IH / h; ISIK.push({ x: tr ? py : px, y: tr ? px : py, tur: tur === 1 ? 'mesale' : 'kristal', r: Math.min(1.6, 0.8 + n / 14), faz: Math.random() * 100 }); }
      }
    } catch (e) {}
  };
  // ---- atmosfer: karanlık gece + ışık delikleri, sürüklenen sis, ateş böcekleri, uçuşan kül ----
  let KC = null, kg = null;
  const SIS = Array.from({ length: 7 }, (_, i) => ({ x: Math.random() * (window.YATAY ? 1280 : 384), y: Math.random() * 600, r: 70 + Math.random() * 60, v: 4 + Math.random() * 6, f: Math.random() * 9 }));
  const BOCEK = Array.from({ length: 28 }, () => ({ x: Math.random() * (window.YATAY ? 1280 : 384), y: Math.random() * (window.YATAY ? 384 : 560), f: Math.random() * 99, h: 0.4 + Math.random() * 0.8 }));
  const KUL = Array.from({ length: 22 }, () => ({ x: Math.random() * (window.YATAY ? 1280 : 384), y: Math.random() * 640, v: 6 + Math.random() * 10, f: Math.random() * 99 }));
  let onceki = 0;
  function atmosfer(g, t, o) {
    const EK = window.EK_HD || 0; g.save(); g.translate(-EK, 0);   // yatay: tuvalin tamamı (iki yandaki manzara dahil)
    const H = window.HH_HD || 654, WW = window.HW_HD || 384, dt = Math.min(0.05, (t - onceki) / 1000 || 0.016); onceki = t;
    if (!KC) { KC = document.createElement('canvas'); KC.width = WW; KC.height = H; kg = KC.getContext('2d'); }
    // 1) karanlık katman, ışık kaynaklarında delik
    kg.globalCompositeOperation = 'source-over'; kg.clearRect(0, 0, WW, H);
    const ay = 0.10 + 0.04 * Math.sin(t * 0.0004);   // bulutların ay ışığını örtüp açması
    kg.fillStyle = `rgba(3,4,14,${ay})`; kg.fillRect(0, 0, WW, H);
    kg.globalCompositeOperation = 'destination-out';
    const delik = (x, y, r, k) => { const gr = kg.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(0,0,0,${k})`); gr.addColorStop(0.5, `rgba(0,0,0,${k * 0.6})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); kg.fillStyle = gr; kg.fillRect(x - r, y - r, r * 2, r * 2); };
    for (const L of ISIK) {
      if (L.tur === 'mesale') delik(L.x, L.y, 70 * L.r * (0.92 + 0.08 * Math.sin(t * 0.013 + L.faz) + Math.random() * 0.04), 0.95);
      else delik(L.x, L.y, 28 * L.r * (0.85 + 0.15 * Math.sin(t * 0.003 + L.faz)), 0.7);
    }
    // gezinen ay ışığı lekesi (bulut aralığından)
    delik(WW / 2 + Math.sin(t * 0.00011) * WW * 0.4, H / 2 + Math.cos(t * 0.00008) * H * 0.35, 120, 0.35);
    if (o && o.kuleler && window.CK) o.kuleler.forEach((k, yi) => { if (k) { const [x, y] = CK.YUVA[yi]; delik(x + EK, y - 16, 34, 0.55); } });
    if (o && o.st && o.st.alan) for (const A of o.st.alan) delik(A.x + EK, A.y, A.r * 1.4, 0.9);
    for (const b of BOCEK) delik(b.bx || b.x, b.by || b.y, 9, 0.5 * b.p || 0);
    g.drawImage(KC, 0, 0, WW, H);
    // 2) sürüklenen sis
    g.save();
    for (const s of SIS) {
      s.x += s.v * dt; if (s.x - s.r > WW) { s.x = -s.r; s.y = Math.random() * H; }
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
      if (k.y < -5) { k.y = H + 5; k.x = Math.random() * WW; }
      const p = 0.5 + 0.5 * Math.sin(k.f * 3);
      g.fillStyle = `rgba(255,${120 + 60 * p | 0},60,${0.35 + 0.4 * p})`; g.fillRect(k.x, k.y, 1, 1);
    }
    g.restore(); g.restore();
  }
  // ---- lunapark canlılığı: atlıkarınca ışıkları, balonlar, ışıldaklar, havai fişek, konfeti ----
  const BALON = [], FISEK = [], KONF = Array.from({ length: 26 }, () => ({ x: Math.random() * (window.YATAY ? 1280 : 384), y: Math.random() * 640, f: Math.random() * 99, c: ['#ff3d5a', '#ffd23a', '#3ad8ff', '#7aff6a', '#d06aff'][Math.random() * 5 | 0] }));
  let canliOnce = 0;
  // ---- Perili Konak canlılığı: yarasa sürüleri, süzülen hayaletler, yerde kayan yeşil sis, titreyen ruh fenerleri ----
  const YARASA = [], HAYALET = [], PSIS = Array.from({ length: 9 }, (_, i) => ({ x: Math.random() * 1280, y: 40 + i * 40 + Math.random() * 20, r: 70 + Math.random() * 60, v: 6 + Math.random() * 8, f: Math.random() * 9 }));
  function periliCanli(g, t, dt, H, WW) {
    // yeşil sis bulutları yavaşça kayar
    for (const s of PSIS) { s.x += s.v * dt; if (s.x - s.r > WW) s.x = -s.r; const a = 0.07 + 0.04 * Math.sin(t / 1700 + s.f);
      const gr = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r); gr.addColorStop(0, `rgba(120,255,170,${a})`); gr.addColorStop(1, 'rgba(80,200,140,0)');
      g.fillStyle = gr; g.save(); g.translate(s.x, s.y); g.scale(1, 0.45); g.translate(-s.x, -s.y); g.fillRect(s.x - s.r, s.y - s.r, s.r * 2, s.r * 2); g.restore(); }
    // yarasa sürüsü arada bir ekranı geçer
    if (YARASA.length < 4 && Math.random() < dt * 0.25) { const yon = Math.random() < 0.5 ? 1 : -1, y0 = 20 + Math.random() * (H * 0.5);
      for (let i = 0; i < 5 + (Math.random() * 6 | 0); i++) YARASA.push({ x: yon > 0 ? -20 - Math.random() * 120 : WW + 20 + Math.random() * 120, y: y0 + (Math.random() - 0.5) * 60, v: yon * (70 + Math.random() * 50), f: Math.random() * 9, b: 0.7 + Math.random() * 0.6 }); }
    g.fillStyle = '#0c0614';
    for (const b of YARASA) { b.x += b.v * dt; b.f += dt * 14; b.y += Math.sin(b.f * 0.3) * 18 * dt; const k = Math.sin(b.f) * 0.8, s = 4.5 * b.b;
      g.save(); g.translate(b.x, b.y); g.scale(Math.sign(b.v), 1); g.beginPath(); g.moveTo(0, 0);
      g.quadraticCurveTo(-s, -s * k - 1, -s * 2.1, -s * k * 1.3); g.quadraticCurveTo(-s * 1.2, -s * k * 0.4 + 1, -s * 0.5, s * 0.5); g.lineTo(0, 0.6);
      g.lineTo(s * 0.5, s * 0.5); g.quadraticCurveTo(s * 1.2, -s * k * 0.4 + 1, s * 2.1, -s * k * 1.3); g.quadraticCurveTo(s, -s * k - 1, 0, 0); g.fill();
      g.beginPath(); g.arc(0, 0.4, s * 0.38, 0, 6.283); g.fill(); g.restore(); }
    for (let i = YARASA.length - 1; i >= 0; i--) if (YARASA[i].x < -200 || YARASA[i].x > WW + 200) YARASA.splice(i, 1);
    // hayaletler: mezarlardan süzülüp yükselir, kaybolur
    if (HAYALET.length < 3 && Math.random() < dt * 0.3) HAYALET.push({ x: 30 + Math.random() * (WW - 60), y: H * (0.35 + Math.random() * 0.6), t: 0, o: 5 + Math.random() * 3, f: Math.random() * 9 });
    g.globalCompositeOperation = 'lighter';
    for (const h of HAYALET) { h.t += dt; const q = Math.sin(Math.min(1, h.t / h.o) * Math.PI), x = h.x + Math.sin(h.t * 1.3 + h.f) * 10, y = h.y - h.t * 9;
      const gr = g.createRadialGradient(x, y, 0, x, y, 22); gr.addColorStop(0, `rgba(170,255,210,${0.22 * q})`); gr.addColorStop(1, 'rgba(120,255,190,0)'); g.fillStyle = gr; g.fillRect(x - 22, y - 22, 44, 44);
      g.fillStyle = `rgba(215,255,235,${0.5 * q})`; g.beginPath(); g.arc(x, y - 4, 5, Math.PI, 0); const d = Math.sin(h.t * 6) * 1.5;
      g.lineTo(x + 5, y + 5); g.lineTo(x + 2.5, y + 3 + d); g.lineTo(x, y + 6); g.lineTo(x - 2.5, y + 3 - d); g.lineTo(x - 5, y + 5); g.closePath(); g.fill();
      g.fillStyle = `rgba(20,40,30,${0.7 * q})`; g.fillRect(x - 2.6, y - 5, 1.4, 2); g.fillRect(x + 1.2, y - 5, 1.4, 2); }
    for (let i = HAYALET.length - 1; i >= 0; i--) if (HAYALET[i].t > HAYALET[i].o) HAYALET.splice(i, 1);
    g.globalCompositeOperation = 'source-over';
  }
  // ---- Vahşi Batı Madeni canlılığı: rüzgârla yuvarlanan çalı topları, savrulan toz, altın parıltıları, sıcak hava dalgası ----
  const CALI = [], TOZ = Array.from({ length: 7 }, (_, i) => ({ x: Math.random() * 1280, y: 30 + i * 52 + Math.random() * 20, r: 80 + Math.random() * 70, v: 18 + Math.random() * 16, f: Math.random() * 9 })), PARILTI = [];
  function batiCanli(g, t, dt, H, WW) {
    // turuncu toz perdeleri rüzgârla sağa savrulur
    for (const s of TOZ) { s.x += s.v * dt; if (s.x - s.r > WW) s.x = -s.r; const a = 0.06 + 0.035 * Math.sin(t / 1300 + s.f);
      const gr = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r); gr.addColorStop(0, `rgba(255,190,120,${a})`); gr.addColorStop(1, 'rgba(230,150,80,0)');
      g.fillStyle = gr; g.save(); g.translate(s.x, s.y); g.scale(1.6, 0.4); g.translate(-s.x, -s.y); g.fillRect(s.x - s.r, s.y - s.r, s.r * 2, s.r * 2); g.restore(); }
    // çalı topları: zıplayarak yuvarlanır
    if (CALI.length < 2 && Math.random() < dt * 0.18) CALI.push({ x: -30, y: 40 + Math.random() * (H - 80), v: 55 + Math.random() * 45, a: 0, r: 7 + Math.random() * 5, f: Math.random() * 9 });
    for (const c of CALI) { c.x += c.v * dt; c.a += c.v * dt / c.r; c.f += dt; const zip = Math.abs(Math.sin(c.f * 4.2)) * 9, y = c.y - zip;
      g.fillStyle = 'rgba(0,0,0,0.22)'; g.beginPath(); g.ellipse(c.x, c.y + c.r * 0.8, c.r * (1 - zip / 30), c.r * 0.3, 0, 0, 6.283); g.fill();
      g.save(); g.translate(c.x, y); g.rotate(c.a); g.strokeStyle = '#8a5a2b'; g.lineWidth = 1.2; g.beginPath();
      for (let i = 0; i < 9; i++) { const q = i * 0.7; g.moveTo(Math.cos(q) * c.r, Math.sin(q) * c.r); g.quadraticCurveTo(Math.cos(q + 2.1) * c.r * 0.3, Math.sin(q + 2.1) * c.r * 0.3, Math.cos(q + 3.6) * c.r, Math.sin(q + 3.6) * c.r); }
      g.stroke(); g.strokeStyle = '#c99a5b'; g.lineWidth = 0.7; g.beginPath(); g.arc(0, 0, c.r * 0.85, 0, 6.283); g.stroke(); g.restore(); }
    for (let i = CALI.length - 1; i >= 0; i--) if (CALI[i].x > WW + 40) CALI.splice(i, 1);
    // altın parıltıları: rastgele yerlerde kısa yıldız parlamaları
    if (PARILTI.length < 6 && Math.random() < dt * 3) PARILTI.push({ x: Math.random() * WW, y: Math.random() * H, t: 0, o: 0.5 + Math.random() * 0.4 });
    g.globalCompositeOperation = 'lighter';
    for (const p of PARILTI) { p.t += dt; const q = Math.sin(Math.min(1, p.t / p.o) * Math.PI), s = 5 * q;
      g.fillStyle = `rgba(255,230,140,${0.85 * q})`; g.beginPath(); g.moveTo(p.x, p.y - s * 1.6); g.lineTo(p.x + s * 0.3, p.y); g.lineTo(p.x, p.y + s * 1.6); g.lineTo(p.x - s * 0.3, p.y); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(p.x - s * 1.6, p.y); g.lineTo(p.x, p.y + s * 0.3); g.lineTo(p.x + s * 1.6, p.y); g.lineTo(p.x, p.y - s * 0.3); g.closePath(); g.fill(); }
    for (let i = PARILTI.length - 1; i >= 0; i--) if (PARILTI[i].t > PARILTI[i].o) PARILTI.splice(i, 1);
    g.globalCompositeOperation = 'source-over';
  }
  // ---- Aynalı Labirent canlılığı: kristallerde renkli pırıltı, aynalarda kayan gökkuşağı yansıması, süzülen ışık zerreleri ----
  const KRIS = [[60, 250], [148, 305], [268, 340], [300, 350], [740, 30], [762, 40], [500, 15], [1250, 240], [1030, 75], [1245, 45], [1240, 270], [55, 225]],
    AYNA = [[922, 8, 44, 70], [578, 2, 70, 40]], ZERRE = [], PIRIL = [];
  function kristalCanli(g, t, dt, H, WW) {
    g.globalCompositeOperation = 'lighter';
    // kristal parlaması: her kristal kendi ritminde yumuşakça nabız atar
    for (let i = 0; i < KRIS.length; i++) { const [x, y] = KRIS[i], q = 0.5 + 0.5 * Math.sin(t / 700 + i * 1.7), r = 16 + 6 * q, h = (t / 40 + i * 50) % 360;
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `hsla(${h},90%,75%,${0.22 * q})`); gr.addColorStop(1, 'hsla(0,0%,0%,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    // aynalarda kayan ışık şeridi
    for (let i = 0; i < AYNA.length; i++) { const [x, y, w, h] = AYNA[i], p = ((t / 2600 + i * 0.5) % 1.6) - 0.3; if (p < 0 || p > 1) continue;
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); const cx = x + p * (w + 30) - 15;
      const gr = g.createLinearGradient(cx - 12, 0, cx + 12, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(220,240,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.translate(cx, y + h / 2); g.rotate(0.35); g.fillRect(-12, -h, 24, h * 2); g.restore(); }
    // kristal yıldız pırıltıları
    if (PIRIL.length < 5 && Math.random() < dt * 2.5) { const [x, y] = KRIS[(Math.random() * KRIS.length) | 0]; PIRIL.push({ x: x + (Math.random() - 0.5) * 24, y: y + (Math.random() - 0.5) * 24, t: 0, o: 0.45 + Math.random() * 0.4, h: Math.random() < 0.5 ? 190 : 290 }); }
    for (const p of PIRIL) { p.t += dt; const q = Math.sin(Math.min(1, p.t / p.o) * Math.PI), s = 6 * q;
      g.fillStyle = `hsla(${p.h},100%,85%,${0.9 * q})`; g.beginPath(); g.moveTo(p.x, p.y - s * 1.6); g.lineTo(p.x + s * 0.3, p.y); g.lineTo(p.x, p.y + s * 1.6); g.lineTo(p.x - s * 0.3, p.y); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(p.x - s * 1.6, p.y); g.lineTo(p.x, p.y + s * 0.3); g.lineTo(p.x + s * 1.6, p.y); g.lineTo(p.x, p.y - s * 0.3); g.closePath(); g.fill(); }
    for (let i = PIRIL.length - 1; i >= 0; i--) if (PIRIL[i].t > PIRIL[i].o) PIRIL.splice(i, 1);
    // süzülen ışık zerreleri (renk değiştirerek yükselir)
    if (ZERRE.length < 18 && Math.random() < dt * 4) ZERRE.push({ x: Math.random() * WW, y: H + 5, v: 10 + Math.random() * 14, f: Math.random() * 9, o: 0 });
    for (const z of ZERRE) { z.y -= z.v * dt; z.o += dt; const x = z.x + Math.sin(z.o * 1.3 + z.f) * 10, a = Math.min(1, z.o / 1.5) * Math.min(1, z.y / 60), h = (z.f * 40 + t / 30) % 360;
      g.fillStyle = `hsla(${h},90%,75%,${0.55 * a})`; g.beginPath(); g.arc(x, z.y, 1.6, 0, 6.283); g.fill(); g.fillStyle = `hsla(${h},90%,70%,${0.12 * a})`; g.beginPath(); g.arc(x, z.y, 5, 0, 6.283); g.fill(); }
    for (let i = ZERRE.length - 1; i >= 0; i--) if (ZERRE[i].y < -10) ZERRE.splice(i, 1);
    g.globalCompositeOperation = 'source-over';
  }
  function lunaCanli(g, t) {
    const EK = window.EK_HD || 0; g.save(); g.translate(-EK, 0);
    const H = window.HH_HD || 654, WW = window.HW_HD || 384, dt = Math.min(0.05, (t - canliOnce) / 1000 || 0.016); canliOnce = t;
    if (window.YATAY && document.documentElement.dataset.act === 'sonbahar' && window.PERILI_HARITA) { periliCanli(g, t, dt, H, WW); g.restore(); return; }
    if (window.YATAY && document.documentElement.dataset.act === 'col' && window.BATI_HARITA) { batiCanli(g, t, dt, H, WW); g.restore(); return; }
    if (window.YATAY && document.documentElement.dataset.act === 'kristal' && window.KRISTAL_HARITA) { kristalCanli(g, t, dt, H, WW); g.restore(); return; }
    g.save();
    // ışıldaklar: kapıdan gökyüzüne iki hüzme
    g.globalCompositeOperation = 'lighter';
    for (const [k, hz] of [[-1, 0.00037], [1, 0.00029]]) {
      const a = -Math.PI / 2 + Math.sin(t * hz + k) * 0.55, x0 = window.YATAY ? WW - 50 : 192 + k * 70, y0 = window.YATAY ? H / 2 + k * 60 : H - 40, L = 640;
      const gr = g.createLinearGradient(x0, y0, x0 + Math.cos(a) * L, y0 + Math.sin(a) * L); gr.addColorStop(0, 'rgba(255,240,200,.16)'); gr.addColorStop(1, 'rgba(255,240,200,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + Math.cos(a - 0.07) * L, y0 + Math.sin(a - 0.07) * L); g.lineTo(x0 + Math.cos(a + 0.07) * L, y0 + Math.sin(a + 0.07) * L); g.closePath(); g.fill();
    }
    const meydan = (document.documentElement.dataset.act || 'gece') === 'gece' && !window.YATAY;   // çadıra bağlı ışıklar yalnız Ana Meydan haritasında
    // atlıkarınca: dönen ampul halkası
    if (false) { const cx = 193, cy = 262, rx = 38, ry = 14, n = 18, ad = t / 140;
      for (let i = 0; i < n; i++) { const a = i / n * 6.283 + t / 900, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, on = (i + (ad | 0)) % 3 === 0;
        const gr = g.createRadialGradient(x, y, 0, x, y, on ? 7 : 4); gr.addColorStop(0, on ? 'rgba(255,245,200,.95)' : 'rgba(255,170,80,.45)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gr; g.fillRect(x - 7, y - 7, 14, 14); } }
    // havai fişek: arada bir gökyüzünde patlar
    if (Math.random() < dt * 0.35) { const x = 40 + Math.random() * (WW - 80), y = 30 + Math.random() * 90, c = ['255,80,110', '255,210,70', '90,220,255', '150,255,120', '210,120,255'][Math.random() * 5 | 0];
      for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283, v = 30 + Math.random() * 25; FISEK.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, c }); } }
    for (const p of FISEK) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 22 * dt; p.vx *= 0.985; const q = 1 - p.t / 1.4;
      g.fillStyle = `rgba(${p.c},${Math.max(0, q)})`; g.beginPath(); g.arc(p.x, p.y, 1.4, 0, 6.283); g.fill(); }
    for (let i = FISEK.length - 1; i >= 0; i--) if (FISEK[i].t > 1.4) FISEK.splice(i, 1);
    g.globalCompositeOperation = 'source-over';
    // çadır tepelerinde dalgalanan flamalar
    if (meydan) for (const [x, y, c] of [[60, 130, '#ff3d5a'], [290, 46, '#ffd23a'], [362, 322, '#ff3d5a'], [16, 342, '#7aff6a'], [50, 462, '#d06aff']]) {
      const w = Math.sin(t / 160 + x) * 2.2;
      g.strokeStyle = '#3a2a1a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 13); g.stroke();
      g.fillStyle = c; g.beginPath(); g.moveTo(x, y - 13); g.quadraticCurveTo(x + 6, y - 13 + w, x + 12, y - 10 + w * 1.4); g.quadraticCurveTo(x + 6, y - 8 + w, x, y - 7); g.closePath(); g.fill();
      g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(x, y - 13.5, 1.3, 0, 6.283); g.fill();
    }
    // çadır saçaklarında kovalayan renkli ampuller
    g.globalCompositeOperation = 'lighter';
    if (meydan) for (const [cx, cy, rx, ry, a0, a1, n] of [[60, 198, 58, 12, 0.1, 3.0, 16], [348, 398, 52, 12, 0.2, 3.0, 14], [292, 96, 50, 10, 0.1, 3.0, 14]]) {
      for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1), x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, ad = Math.floor(t / 180), on = (i + ad) % 3 === 0;
        const c = ['255,80,110', '255,215,80', '90,220,255'][(i + ad) % 3];
        const gr = g.createRadialGradient(x, y, 0, x, y, on ? 6 : 3); gr.addColorStop(0, `rgba(${c},${on ? 0.95 : 0.5})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - 6, y - 6, 12, 12); }
    }
    g.globalCompositeOperation = 'source-over';
    // balonlar: aşağıdan yükselir, sallanır
    if (BALON.length < 5 && Math.random() < dt * 0.5) BALON.push({ x: 20 + Math.random() * (WW - 40), y: H + 20, v: 14 + Math.random() * 10, f: Math.random() * 9, c: ['#ff3d5a', '#ffd23a', '#3ab8ff', '#5ae06a', '#c86aff'][Math.random() * 5 | 0] });
    for (const b of BALON) { b.y -= b.v * dt; b.f += dt; const x = b.x + Math.sin(b.f * 1.3) * 6;
      g.strokeStyle = 'rgba(230,230,230,.5)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(x, b.y + 8); g.quadraticCurveTo(x + Math.sin(b.f * 2) * 4, b.y + 16, x, b.y + 24); g.stroke();
      const gr = g.createRadialGradient(x - 2, b.y - 3, 0.5, x, b.y, 8); gr.addColorStop(0, '#ffffffcc'); gr.addColorStop(0.3, b.c); gr.addColorStop(1, '#00000088');
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, b.y, 6, 7.5, 0, 0, 6.283); g.fill(); }
    for (let i = BALON.length - 1; i >= 0; i--) if (BALON[i].y < -30) BALON.splice(i, 1);
    // konfeti
    for (const k of KONF) { k.f += dt; k.y += 12 * dt; k.x += Math.sin(k.f * 2) * 10 * dt; if (k.y > H + 4) { k.y = -4; k.x = Math.random() * WW; }
      g.save(); g.translate(k.x, k.y); g.rotate(k.f * 3); g.fillStyle = k.c; g.globalAlpha = 0.75; g.fillRect(-1.5, -0.8, 3, 1.6 * Math.abs(Math.sin(k.f * 4)) + 0.4); g.restore(); }
    g.restore(); g.restore();
  }
  // her karede zeminin üstüne ışık efektleri
  window.hdEfekt = function (g, t, o) {
    atmosfer(g, t, o);
    lunaCanli(g, t);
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
