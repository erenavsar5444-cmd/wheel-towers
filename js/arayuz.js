var OLCEK = 1;
// Çark Kuleleri — ekran
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const tuval = $('tuval'), g = tuval.getContext('2d');
  const carkT = $('cark'), cg = carkT.getContext('2d');
  const IMG = window.HD ? 'img/hd/' : 'img/';   // HD: kule, yetenek ve büyü simgelerinin ince pikselli sürümleri
  const OL = window.HD ? 2 : 1, HW = window.YATAY ? 680 : 384, HH = window.YATAY ? 384 : (window.HD ? 654 : 594), EK = window.YATAY ? 300 : 0, TW = HW + 2 * EK; window.HW_HD = TW; window.HH_HD = HH; window.EK_HD = EK;   // EK: yatay haritada oyun alanının iki yanındaki manzara (ekranı doldurur)
  const KAPI = () => CK.YOL[CK.YOL.length - 1];   // yolun sonu: kale kapısı (büyü okları buradan çıkar)   // HD: bilgisayarda 2x tuval + altta büyük kale
  if (window.HD) { const tv = document.getElementById('tuval'); tv.width = TW * OL; tv.height = HH * OL; carkT.width = carkT.height = 960; }
  g.imageSmoothingEnabled = false;
  if (window.HD) {   // bilgisayar: yetenek/başlat alanı çarktan ayrı bir ızgara hücresi; yerleşim A (yan sütun) ya da B (alt çubuk)
    document.getElementById('ekran').appendChild(document.getElementById('tusAlan'));
    const yy = (location.search.match(/[?&]yet=(yan|alt)/) || [])[1] || localStorage.getItem('ck_yetYer') || 'yan';
    document.documentElement.classList.add(yy === 'alt' ? 'yetAlt' : 'yetYan');
  }
  if (window.HD) {   // bilgisayar: çark arka fonu — renkli lunapark ampulleri, rastgele kırpışır + dalga geçer; çark dönerken hızlanır
    const kk = document.getElementById('carkKutu'), ac = document.createElement('canvas'); ac.className = 'carkFon'; kk.insertBefore(ac, kk.firstChild);
    const ax = ac.getContext('2d'), RENKLER = [[255, 70, 70], [255, 200, 60], [80, 220, 255], [255, 90, 220], [110, 255, 120], [255, 255, 235], [170, 110, 255]];
    let AMP = [], aw = 0, ah = 0, sonK = 0;
    const kur = () => { aw = ac.width = ac.clientWidth; ah = ac.height = ac.clientHeight; AMP = []; const A = 34; for (let y = A / 2; y < ah; y += A) for (let x = A / 2 + ((y / A | 0) % 2) * A / 2; x < aw; x += A) AMP.push({ x, y, r: RENKLER[Math.random() * RENKLER.length | 0], f: Math.random() * 6.283, h: 0.6 + Math.random() * 1.8 }); };
    const ciz2 = t => { requestAnimationFrame(ciz2); if (t - sonK < 33) return; sonK = t;
      if (!ac.clientWidth) return; if (ac.clientWidth !== aw || ac.clientHeight !== ah) kur();
      const don = window.__carkDon || window.__kutlama ? 1 : 0, hz = window.__kutlama ? 4.5 : don ? 3.2 : 1, cx = aw / 2, cy = ah / 2, R = Math.min(aw, ah) * 0.5;
      ax.clearRect(0, 0, aw, ah);
      for (const b of AMP) {
        const d = Math.hypot(b.x - cx, b.y - cy), dalga = 0.5 + 0.5 * Math.sin(d / 38 - t / 1000 * 3.2 * hz), kirp = 0.5 + 0.5 * Math.sin(t / 1000 * b.h * 2.4 * hz + b.f);
        let a = (0.12 + 0.88 * Math.pow(kirp, 3)) * (0.35 + 0.65 * dalga); if (d < R * 0.92) a *= 0.35;
        const [r, g, bb] = b.r;
        ax.fillStyle = `rgba(${r * 0.25 | 0},${g * 0.25 | 0},${bb * 0.25 | 0},.9)`; ax.beginPath(); ax.arc(b.x, b.y, 4.2, 0, 6.283); ax.fill();
        if (a > 0.08) { const gr = ax.createRadialGradient(b.x, b.y, 0, b.x, b.y, 14); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(0.22, `rgba(${r},${g},${bb},${a})`); gr.addColorStop(1, `rgba(${r},${g},${bb},0)`); ax.fillStyle = gr; ax.beginPath(); ax.arc(b.x, b.y, 14, 0, 6.283); ax.fill(); }
      } };
    requestAnimationFrame(ciz2);
  }
  let o = null, hiz = 1, secTeklif = null, silModu = false, secYuva = null, enIyi = +(localStorage.getItem('ck_enIyi') || 0);
  const gunluk = [];
  let ogretici = !localStorage.getItem('ck_ogr'), baslikAcik = true;
  const yaz = s => { gunluk.unshift(s); if (gunluk.length > 30) gunluk.pop(); $('gunluk').innerHTML = gunluk.map(x => `<div>${x}</div>`).join(''); };

  // ---------- görseller ----------
  const RES = {};
  const SURUM = 68;
  const MAVI_ALEV = false;   // çark çevresindeki mavi alev (kullanıcı istemedi)   // resimleri önbellekten kurtarmak için
  const yukle = (ad, src) => { const i = new Image(); i.src = src + '?v=' + SURUM; RES[ad] = i; return i; };
  ['zemin', 'toprak', 'kapi', 'yuva', 'kule_ok', 'kule_alev', 'kule_buz', 'kule_top', 'kule_simsek', 'b_atesok', 'b_buzok', 'b_kaya', 'b_hepsi', 'cark_halka', 'cark_bant', 'cark_sabit', 'cark_alev', 'sur', 'zumrut'].filter(a => !(window.YATAY && window.HD && ['zemin', 'toprak', 'kapi', 'sur'].includes(a))).forEach(a => yukle(a, `img/${a}.png`));
  if (window.HD) { yukle('cark_jant', 'img/hd/cark_jant.png'); yukle('cark_gobek', 'img/hd/cark_gobek.png'); yukle('cark_kabin', 'img/hd/cark_kabin.png'); yukle('cark_doku', 'img/hd/cark_doku.jpg'); yukle('cark_bant', 'img/hd/cark_bant.png'); yukle('cark_sabit', 'img/hd/cark_sabit.png'); yukle('zumrut', 'img/hd/zumrut.png'); }
  if (window.HD) ['kule_ok', 'kule_alev', 'kule_buz', 'kule_top', 'kule_simsek', 'b_atesok', 'b_buzok', 'b_kaya', 'b_hepsi'].forEach(a => yukle(a, 'img/hd/' + a + '.png'));
  if (window.HD) ['govde', 'kafa', 'kolSol', 'kolSag'].forEach(p => yukle('pal_' + p, 'img/hd/menu/palyaco_' + p + '.png'));
  if (window.HD) { yukle('kale_on', 'img/hd/kale_on.png'); yukle('balista', 'img/hd/balista.png'); if (window.YATAY) yukle('zemin_yatay', 'img/hd/yatay_gece.jpg'); else { const z = yukle('zemin_hd', 'img/hd/zemin.png'); z.onload = () => window.hdIsikBul(z, 384, HH); } }
  ['ok', 'tas'].forEach(a => yukle('m_' + a, window.HD ? `img/hd/mermi_${a}.png` : `img/mermi/${a}.png`));   // bilgisayar: render ok ve gülle
  const ALTIN_IMG = window.HD ? 'img/hd/ikon_altin.png' : 'img/ikon/altin.png'; yukle('altin', ALTIN_IMG);
  if (window.HD) document.querySelectorAll('.altinS img').forEach(i => i.src = ALTIN_IMG + '?v=' + SURUM); yukle('bos', 'img/ikon/bos.png');
  // büyü simgeleri ve kitap savaş başında ilk kez görünür: yükleme ekranında önceden indir (yavaş bağlantıda savaş ortasında gelip takılmasın)
  [...Object.keys(CK.YETENEK), 'kilit'].forEach(ad => yukle('yi_' + ad, IMG + 'y_' + ad + '.png'));
  if (window.HD) { const kt = new Image(); kt.src = 'img/hd/kitap.png'; RES.kitap_tus = kt; const kb = new Image(); kb.src = 'img/hd/kitap.png?v=2'; RES.kitap_arka = kb; }
  const ANIM = {};
  ['goblin', 'kurt', 'ork', 'trol', 'lich', 'ejder'].forEach(t => {
    fetch(`img/anim/${t}/bilgi.json`).then(r => r.json()).then(b => { ANIM[t] = { n: b.walk.n, ...b._, img: yukle('w_' + t, `img/anim/${t}/walk.png`) }; }).catch(() => {});
    yukle('i_' + t, `img/ikon/${t}.png`);
  });
  // yeni düşmanlar mevcut sprite'ı farklı renkle kullanır
  const TABAN = { kalkan: 'ork', saman: 'goblin', bolunen: 'ork' };
  const TFILTRE = { kalkan: 'hue-rotate(170deg) saturate(1.3) brightness(1.1)', saman: 'hue-rotate(235deg) saturate(1.7) brightness(1.15)', bolunen: 'hue-rotate(75deg) saturate(1.8) brightness(.95) contrast(1.15)' };
  const animAl = t => ANIM[TABAN[t] || t];
  // HD düşman sprite'ları: yükseklik (oyun pikseli), eski kare boyuyla aynı
  const HDD = {}, HDD_BOY = { goblin: 46, kurt: 48, ork: 54, trol: 104, lich: 78, ejder: 90 };
  if (window.HD) Object.keys(HDD_BOY).forEach(t => { HDD[t] = yukle('d_' + t, 'img/hd/d_' + t + '.png'); });
  const hdDusman = t => { const b = TABAN[t] || t, i = HDD[b]; return i && hazir(i) ? { i, b, h: HDD_BOY[b] * (t === 'bolunen' ? 1.2 : 1) } : null; };
  const YOL_GOMULU = true;   // gece haritası: patika zemin resmine işli
  const hazir = i => i && i.complete && i.naturalWidth > 0;
  const RENK = { ok: '#3d6e3a', alev: '#9a3b22', buz: '#2a6488', top: '#5e5242', simsek: '#4b4aa6', atesok: '#7e2a1e', buzok: '#1f5576', kaya: '#45434e', altin: '#9c7a22', hepsi: '#5e3592', bos: '#141a28' };
  const DIL_AD = { ok: 'DART', alev: 'ALEV', buz: 'BUZ', top: 'TOP', simsek: 'ŞİMŞEK', atesok: 'ATEŞ OKU', buzok: 'BUZ OKU', kaya: 'KAYA',  altin: 'ALTIN', hepsi: 'HEPSİ', bos: '—' };

  // ---------- efektler ----------
  let efekt = [];
  const ef = (e) => { e.t0 = performance.now(); efekt.push(e); };
  // piksel ateş/kıvılcım parçacıkları
  const PAL_ATES = ['#fff6c8', '#ffe066', '#ffb02e', '#ff7a1a', '#e8461e', '#a3261a', '#4a3a36'];
  const PAL_SIMSEK = ['#ffffff', '#e4ecff', '#b4c6ff', '#7d8cff', '#4b4aa6'];
  const PAL_BUZ = ['#ffffff', '#e8f9ff', '#b8ecff', '#7fd0f5', '#4aa3d8', '#2a6488'];
  const PAL_ALTIN = ['#ffffff', '#fff3b0', '#ffd34a', '#f2a72e', '#b0701c'];
  const PAL_MOR = ['#ffffff', '#dcfaff', '#cfa6ff', '#a26bf0', '#6a3ab0'];
  const PAL_YESIL = ['#ffffff', '#d8ffd0', '#8ff08a', '#4fc76a', '#2a7a44'];
  const PAL_TOZ = ['#d8cbb0', '#b0a594', '#8a8178', '#5e574f', '#3b352f'];
  const PAL_DUMAN = ['#8a8178', '#6a625a', '#4a4440', '#2e2a28'];
  // tek seferde parçacık patlaması: a = yön açısı (yoksa her yön), ya = yayılma
  function patlat(x, y, n, pal, hiz, omur, b, yukari) { for (let i = 0; i < n; i++) { const a = yukari ? -Math.PI * Math.random() : Math.random() * Math.PI * 2, v = hiz * (0.3 + Math.random()); atesEkle(x + rs() * 6, y + rs() * 6, Math.cos(a) * v, Math.sin(a) * v, omur * (0.6 + Math.random() * 0.6), b * (0.6 + Math.random() * 0.7), pal, pal !== PAL_ATES); } }
  // kuleden hedeflere püskürtme (alev/buz)
  function puskurt(x, y, tx, ty, n, pal, b) { const dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy) || 1, u = 0.2 + d / 900, nx = -dy / d, ny = dx / d; for (let j = 0; j < n; j++) { const yay = rs() * 0.5 * d; atesEkle(x + dx / d * 8 + rs() * 3, y + dy / d * 8 + rs() * 3, dx / u + nx * yay / u * 0.35, dy / u + ny * yay / u * 0.35, u * (0.95 + Math.random() * 0.35), b + Math.random() * 3, pal, true); } }
  let atesP = [], atesSon = 0;
  const rs = () => Math.random() - 0.5;
  function atesEkle(x, y, vx, vy, omur, b, pal, duz) { if (atesP.length < 1600) atesP.push({ x, y, vx, vy, t: 0, omur, b, pal: pal || PAL_ATES, duz }); }
  const alevAkT = {};   // alev kulesi en son ne zaman püskürttü
  function atesCiz(simdi) {
    const dt = Math.min(0.05, Math.max(0, (simdi - (atesSon || simdi)) / 1000)); atesSon = simdi;
    for (const p of atesP) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (!p.duz) { p.vy -= (p.pal === PAL_ATES ? 70 : 0) * dt; p.vx *= 1 - 2 * dt; } else if (p.t > p.omur * 0.6) { p.vx *= 1 - 6 * dt; p.vy *= 1 - 6 * dt; if (p.pal === PAL_ATES) p.vy -= 40 * dt; } }
    atesP = atesP.filter(p => p.t < p.omur); const vfx = window.VFX && VFX.hazir();
    for (const p of atesP) {
      const q = p.t / p.omur, c = p.pal[Math.min(p.pal.length - 1, Math.floor(q * p.pal.length))], z = Math.max(1, Math.round(p.b * (1 - q * 0.5)));
      g.globalCompositeOperation = q < 0.65 ? 'lighter' : 'source-over'; g.globalAlpha = q > 0.8 ? (1 - q) / 0.2 : 1;
      if (vfx) VFX.parlak(g, p.x, p.y, z * 1.4, c, g.globalAlpha * 0.8); else { g.fillStyle = c; g.fillRect(Math.round(p.x - z / 2), Math.round(p.y - z / 2), z, z); }
    }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
  function gecis(ortada) { const g2 = $('gecis'); g2.className = 'kapan'; setTimeout(() => { ortada(); g2.className = 'acil'; setTimeout(() => { g2.className = ''; }, 420); }, 380); }
  function konfetiAt(n) { const p = []; for (let i = 0; i < n; i++) p.push({ x: Math.random() * HW, y: -10 - Math.random() * 80, vx: (Math.random() - .5) * 40, vy: 60 + Math.random() * 80, c: ['#f2c14e', '#b48ef0', '#6cc8f0', '#ff7a6a', '#57c785'][i % 5], d: Math.random() * 6 }); ef({ tip: 'konfeti', p, sure: 2200 }); }
  // ekran ortasından geçen afiş (dalga, boss, temizlendi)
  // ---------- duyuru: gökten şimşek çakar, ortada tek satır parlayan yazı ----------
  function simsekYol(x0, y0, x1, y1, sap) {   // kırık çizgili şimşek (+ dallar)
    const n = 9 + Math.floor(Math.random() * 4), p = [[x0, y0]];
    for (let i = 1; i < n; i++) { const t = i / n; p.push([x0 + (x1 - x0) * t + (Math.random() - 0.5) * sap, y0 + (y1 - y0) * t + (Math.random() - 0.5) * 10]); }
    p.push([x1, y1]); return p;
  }
  // kazanınca: çarkın arkasında renkli ışık şovu
  let kutlaZ = 0;
  function kutla(ms) { if (!window.HD) return; clearTimeout(kutlaZ); document.body.classList.add('kutlama'); window.__kutlama = true;
    kutlaZ = setTimeout(() => { document.body.classList.remove('kutlama'); window.__kutlama = false; }, ms); }
  function afis(m, alt, renk, sure) {
    ses('afis'); ses('gok');
    efekt = efekt.filter(e => e.tip !== 'afis');
    const yx = (HW / 2) + (Math.random() - 0.5) * 60, bolts = [];
    bolts.push({ p: simsekYol(yx + (Math.random() - 0.5) * 120, -10, yx, 250, 46), k: 0 });
    bolts.push({ p: simsekYol(40 + Math.random() * 60, -10, 70 + Math.random() * 60, 200 + Math.random() * 80, 34), k: 0.07 });
    bolts.push({ p: simsekYol(HW - 94 + Math.random() * 60, -10, HW - 84 + Math.random() * 50, 190 + Math.random() * 90, 34), k: 0.12 });
    bolts.forEach(b => { b.dal = []; for (let i = 0; i < 2; i++) { const j = 2 + Math.floor(Math.random() * (b.p.length - 4)), [x, y] = b.p[j]; b.dal.push(simsekYol(x, y, x + (Math.random() - 0.5) * 110, y + 40 + Math.random() * 60, 22)); } });
    sarsinti = Math.max(sarsinti, renk === '#ff5a4a' ? 9 : 6);
    ef({ tip: 'afis', m, renk: renk || '#f2c14e', sure: sure || 2200, bolts, kv: [] });
  }
  function afisCiz(e, k) {
    const boss = e.renk === '#ff5a4a', yesil = e.renk === '#57c785';
    const isik = boss ? ['#fff0f0', '#ff7a6a', '#ff2a2a'] : window.HD ? ['#fff6e0', '#ffd27a', '#ff8a2a'] : ['#ffffff', '#9ff6ff', '#3fd0e0'];
    g.save();
    // 1) çift flaş
    const fl = Math.max(0, 1 - Math.abs(k - 0.02) / 0.04) * 0.75 + Math.max(0, 1 - Math.abs(k - 0.12) / 0.05) * 0.45;
    if (fl > 0) { g.globalAlpha = fl; g.fillStyle = boss ? '#ffd8d0' : '#e6fbff'; g.fillRect(-EK, 0, TW, HH); }
    // 2) şimşekler (çakıp titreyerek söner)
    g.lineCap = 'square'; g.lineJoin = 'miter';
    for (const b of e.bolts) {
      const t = k - b.k; if (t < 0 || t > 0.22) continue;
      const a = (t < 0.03 ? 1 : Math.max(0, 1 - (t - 0.03) / 0.19)) * (Math.random() < 0.25 ? 0.4 : 1);
      const yol = (p, w) => { g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); g.lineWidth = w; g.stroke(); };
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = a * 0.35; g.strokeStyle = isik[2]; yol(b.p, 14); b.dal.forEach(d => yol(d, 8));
      g.globalAlpha = a * 0.8; g.strokeStyle = isik[1]; yol(b.p, 6); b.dal.forEach(d => yol(d, 3));
      g.globalAlpha = a; g.strokeStyle = isik[0]; yol(b.p, 2.5); b.dal.forEach(d => yol(d, 1.5));
      // çarptığı yerde kıvılcım halkası
      const [ux, uy] = b.p[b.p.length - 1]; g.globalAlpha = a * 0.6; g.fillStyle = isik[1];
      for (let i = 0; i < 10; i++) { const aa = i / 10 * Math.PI * 2 + k * 9, r = 6 + t * 160; g.fillRect(Math.round(ux + Math.cos(aa) * r) - 2, Math.round(uy + Math.sin(aa) * r * 0.5) - 2, 4, 4); }
      g.globalCompositeOperation = 'source-over';
    }
    // 3) yazı: yukarıdan çarpar, elektrikle titrer, sonunda yükselip söner
    const gir = Math.min(1, Math.max(0, (k - 0.05) / 0.1)), cik = k > 0.84 ? (k - 0.84) / 0.16 : 0;
    if (gir > 0) {
      const ez = 1 - Math.pow(1 - gir, 3), olc = 1 + 1.4 * (1 - ez) + (gir >= 1 ? Math.max(0, 0.08 - (k - 0.15) * 0.6) : 0);
      const cx = HW / 2 + (k < 0.3 ? (Math.random() - 0.5) * 3 : 0), cy = HH * 0.4 - cik * 30;
      g.globalAlpha = (gir < 1 ? ez : 1) * (1 - cik);
      // arkadaki koyu şerit
      const sh = 58; const gr = g.createLinearGradient(0, 0, HW, 0);
      gr.addColorStop(0, 'rgba(4,10,18,0)'); gr.addColorStop(0.18, 'rgba(4,10,18,.78)'); gr.addColorStop(0.82, 'rgba(4,10,18,.78)'); gr.addColorStop(1, 'rgba(4,10,18,0)');
      g.fillStyle = gr; g.fillRect(0, cy - sh / 2, HW, sh);
      g.fillStyle = isik[2]; g.globalAlpha *= 0.9; g.fillRect(40, cy - sh / 2, HW - 80, 2); g.fillRect(40, cy + sh / 2 - 2, HW - 80, 2);
      g.globalAlpha = (gir < 1 ? ez : 1) * (1 - cik);
      g.save(); g.translate(cx, cy); g.scale(olc, olc);
      let fs = 36; g.font = `bold ${fs}px "Pixelify Sans", monospace`; const w = g.measureText(e.m).width; if (w > 350) { fs = Math.floor(fs * 350 / w); g.font = `bold ${fs}px "Pixelify Sans", monospace`; }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      // parlama + koyu kontur + gölge
      g.shadowColor = isik[2]; g.shadowBlur = 16 + 10 * Math.abs(Math.sin(k * 40));
      g.strokeStyle = '#06101c'; g.lineWidth = 8; g.strokeText(e.m, 0, 0);
      g.shadowBlur = 0; g.fillStyle = '#06101c'; g.fillText(e.m, 0, 4);
      const tg = g.createLinearGradient(0, -fs / 2, 0, fs / 2);
      if (boss) { tg.addColorStop(0, '#fff2e8'); tg.addColorStop(0.45, '#ff6a4a'); tg.addColorStop(1, '#a01010'); }
      else if (yesil) { tg.addColorStop(0, '#f0fff4'); tg.addColorStop(0.45, '#6ff0a0'); tg.addColorStop(1, '#1a8a50'); }
      else { tg.addColorStop(0, '#fffbe0'); tg.addColorStop(0.45, '#f2c14e'); tg.addColorStop(1, '#b0640e'); }
      g.fillStyle = tg; g.fillText(e.m, 0, 0);
      // harflerin üstünden geçen ışık süzmesi
      const sx = -220 + ((k - 0.15) / 0.5) * 440;
      if (k > 0.15 && k < 0.65) { g.save(); g.globalCompositeOperation = 'source-atop'; const sg = g.createLinearGradient(sx - 30, 0, sx + 30, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,.85)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sg; g.fillText(e.m, 0, 0); g.restore(); }
      g.restore();
      // yazının etrafında çıtırdayan küçük elektrik kıvılcımları
      if (k < 0.7 && Math.random() < 0.6) e.kv.push({ x: (HW / 2) + (Math.random() - 0.5) * 300, y: cy + (Math.random() - 0.5) * 50, t: 0 });
      g.globalCompositeOperation = 'lighter';
      for (const q of e.kv) { q.t += 0.05; g.globalAlpha = Math.max(0, 1 - q.t * 2) * (1 - cik); g.strokeStyle = isik[1]; g.lineWidth = 2; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x + 6, q.y - 5); g.lineTo(q.x + 2, q.y - 9); g.lineTo(q.x + 9, q.y - 14); g.stroke(); }
      e.kv = e.kv.filter(q => q.t < 0.5);
    }
    g.restore();
  }
  const BOCEK = Array.from({ length: 22 }, (_, i) => ({ x: Math.random() * HW, y: Math.random() * HH, f: Math.random() * 6.28, h: 0.4 + Math.random() * 0.8 }));
  function ortamCiz(simdi) {
    const t = simdi / 1000;
    for (const b of BOCEK) {
      b.x += Math.sin(t * b.h + b.f) * 0.25; b.y += Math.cos(t * b.h * 0.7 + b.f) * 0.18;
      if (b.x < 0) b.x += HW; if (b.x > HW) b.x -= HW; if (b.y < 0) b.y += HH; if (b.y > HH) b.y -= HH;
      const p = 0.5 + 0.5 * Math.sin(t * 2.2 * b.h + b.f * 3); if (p < 0.25) continue;
      const x = Math.round(b.x), y = Math.round(b.y);
      g.globalAlpha = p * 0.35; g.fillStyle = '#d6ff7a'; g.fillRect(x - 1, y - 1, 4, 4);
      g.globalAlpha = p; g.fillStyle = '#f4ffc0'; g.fillRect(x, y, 2, 2);
    }
    g.globalAlpha = 1;
    if (Math.random() < 0.015) atesEkle(Math.random() * HW, -4, 12 + rs() * 10, 22 + Math.random() * 10, 9, 2, ['#3d6b4a', '#2e5640', '#24433a'], true);   // düşen yaprak
  }
  let kirmiziT = 0;
  function kirmiziCiz(simdi) {
    const k = (simdi - kirmiziT) / 600; if (k >= 1 || !kirmiziT) return;
    const a = 1 - k; g.fillStyle = `rgba(200,20,30,${0.5 * a})`;
    for (let i = 0; i < 4; i++) { const w = 6 + i * 6; g.globalAlpha = 0.6 - i * 0.14; g.fillRect(0, 0, HW, w); g.fillRect(0, HH - w, HW, w); g.fillRect(0, 0, w, HH); g.fillRect(HW - w, 0, w, HH); }
    g.globalAlpha = 1;
  }
  // piksel meteor taşı
  function meteorTas(x, y, b) {
    x = Math.round(x); y = Math.round(y);
    g.fillStyle = '#ff8a1e'; g.fillRect(x - 6 * b, y - 4 * b, 12 * b, 8 * b); g.fillRect(x - 4 * b, y - 6 * b, 8 * b, 12 * b);
    g.fillStyle = '#ffd36a'; g.fillRect(x - 5 * b, y - 2 * b, 3 * b, 6 * b); g.fillRect(x - 3 * b, y + 2 * b, 6 * b, 3 * b);
    g.fillStyle = '#3a2418'; g.fillRect(x - 3 * b, y - 3 * b, 7 * b, 5 * b); g.fillRect(x - 1 * b, y - 5 * b, 4 * b, 8 * b);
    g.fillStyle = '#6b4330'; g.fillRect(x, y - 3 * b, 2 * b, 2 * b);
    g.fillStyle = '#fff6c8'; g.fillRect(x - 5 * b, y + 2 * b, 2 * b, 2 * b);
  }
  const ses = (ad, x) => { if (window.SES) SES.cal(ad, x); };
  const PARCA_RENK = { goblin: '#d8283a', kurt: '#f2e6c8', ork: '#c8283a', trol: '#ff7a2a', lich: '#8a3ac8', ejder: '#e8402a' };
  function parcaSac(x, y, n, renk, hiz = 70) { const p = []; for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = hiz * (0.4 + Math.random()); p.push({ vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, c: Array.isArray(renk) ? renk[i % renk.length] : renk, b: 1 + Math.floor(Math.random() * 2) }); } ef({ tip: 'parca', x, y, p, sure: 700 }); }
  function yaziPatlat(el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  let sarsinti = 0;

  // ---------- oyun akışı ----------
  // ölünce bir dalga geri dön; 3. ölümde oyun baştan başlar
  // Türkçe ekler: 5'e, 6'ya, 10'da
  const ekE = n => n % 10 ? { 1: 'e', 2: 'ye', 3: 'e', 4: 'e', 5: 'e', 6: 'ya', 7: 'ye', 8: 'e', 9: 'a' }[n % 10] : ({ 10: 'a', 20: 'ye', 30: 'a', 40: 'a', 50: 'ye', 60: 'a', 70: 'e', 80: 'e', 90: 'a' }[n % 100] || 'e');
  const ekDe = n => n % 10 ? { 1: 'de', 2: 'de', 3: 'te', 4: 'te', 5: 'te', 6: 'da', 7: 'de', 8: 'de', 9: 'da' }[n % 10] : ({ 10: 'da', 20: 'de', 30: 'da', 40: 'ta', 50: 'de', 60: 'ta', 70: 'te', 80: 'de', 90: 'da' }[n % 100] || 'de');
  const HAK = 3; let olum = 0, kayitlar = {};
  const ZORAD = { kolay: 'KOLAY', normal: 'NORMAL', zor: 'ZOR' };
  function kayitAl() { const k = Object.assign({}, o, { rng: null, st: null, sonuc: null }); kayitlar[o.dalga] = JSON.stringify(k); }
  function geriDon() {
    const w = o.dalga, hedef = kayitlar[w - 1] ? w - 1 : w; if (!kayitlar[hedef]) return yeniOyun();
    o = JSON.parse(kayitlar[hedef]); if (o.canMax < CK.AYAR.can) { o.can += CK.AYAR.can - o.canMax; o.canMax = CK.AYAR.can; } o.rng = CK.rngYap(o.tohum * 7 + hedef * 131 + olum * 977);
    Object.keys(kayitlar).forEach(k => { if (+k > hedef) delete kayitlar[k]; });
    efekt = []; atesP = []; canIz.clear(); secTeklif = null; silModu = false; secYuva = null; hedefYet = null; tutT = null; savasta = false;
    yaz(`<span style="color:#f2c14e">Dalga ${hedef}'${ekE(hedef)} geri döndün. Kalan hak: ${HAK - olum}</span>`);
    $('carkYazi').textContent = ''; ciz();
  }
  // ---- isimli kayıtlar (localStorage): dalga başındaki durum saklanır, sonra devam edilir
  let kayitEkran = false;
  const kayitListe = () => { try { return JSON.parse(localStorage.getItem('ck_kayitlar') || '[]'); } catch (e) { return []; } };
  function kayitVerisi() { if (o.faz === 'savas') return kayitlar[o.dalga]; if (o.faz === 'hazir' || o.faz === 'dukkan') return JSON.stringify(Object.assign({}, o, { rng: null, st: null, sonuc: null })); return null; }
  function kayitYaz(ad, oto) {
    const v = kayitVerisi(); if (!v) return false; const d = JSON.parse(v);
    let l = kayitListe().filter(k => oto ? !k.oto : k.ad !== ad);
    l.unshift({ ad, oto: !!oto, t: Date.now(), dalga: d.dalga, can: d.can, altin: d.altin, olum, veri: v });
    try { localStorage.setItem('ck_kayitlar', JSON.stringify(l.slice(0, 12))); } catch (e) { return false; }
    return true;
  }
  // ÇIKIŞ: oyun sürüyorsa otomatik kaydet, pencereyi kapat; tarayıcı izin vermezse nasıl kapatılacağını söyle
  function cikis() {
    let kay = false; try { if (!baslikAcik && o && o.faz !== 'bitti' && o.faz !== 'kazandi') kay = kayitYaz('Otomatik kayıt', true); } catch (e) { }
    window.close();
    setTimeout(() => { if (document.getElementById('cikBilgi')) return; const k = document.createElement('div'); k.className = 'hmBilgi'; k.id = 'cikBilgi';
      k.innerHTML = '<b>ÇIKIŞ</b>' + (kay ? '<p>Oyunun kaydedildi.</p>' : '') + '<p>Tarayıcı bu pencereyi kendisi kapatmaya izin vermedi: sekmeyi ya da pencereyi <b>✕</b> ile veya <b>Alt+F4</b> ile kapatabilirsin.</p><button>TAMAM</button>';
      k.querySelector('button').onclick = () => k.remove(); ($('ortu') || document.body).appendChild(k); }, 400);
  }
  const cikisOnay = b => { if (b.dataset.onay) return cikis(); b.dataset.onay = 1; const sp = b.querySelector('span') || b, sm = b.querySelector('small'); sp.textContent = 'EMİN MİSİN?'; if (sm) sm.textContent = 'Kapatmak için tekrar bas'; else sp.textContent = 'EMİN MİSİN? TEKRAR BAS'; setTimeout(() => { if (b.isConnected) { delete b.dataset.onay; sp.textContent = 'ÇIKIŞ'; if (sm) sm.textContent = 'Oyunu kapat'; } }, 3000); };
  function kayitYukle(k) {
    o = JSON.parse(k.veri); o.rng = CK.rngYap(Date.now() % 1e9);
    if (o.canMax < CK.AYAR.can) { o.can += CK.AYAR.can - o.canMax; o.canMax = CK.AYAR.can; }   // eski kayıtlar yeni kale canına yükselsin olum = k.olum || 0; kayitlar = {}; kayitlar[o.dalga] = k.veri;
    efekt = []; atesP = []; canIz.clear(); secTeklif = null; silModu = false; secYuva = null; hedefYet = null; tutT = null; savasta = false; gosAltin = null; durdu = false;
    gecis(() => { baslikAcik = false; kayitEkran = false; $('carkYazi').textContent = ''; ciz(); afis('DALGA ' + o.dalga, '', '#f2c14e', 1800); });
  }
  const tarihYaz = t => { const d = new Date(t); return d.toLocaleDateString('tr-TR') + ' ' + d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }); };
  function yeniOyun() {
    olum = 0; kayitlar = {};
    o = CK.yeniOyun(); efekt = []; secTeklif = null; silModu = false; secYuva = null; hedefYet = null; tutT = null;
    gunluk.length = 0; yaz('Yeni oyun. Kulelerini kur, çarkı hazırla, dalgayı başlat!');
    ciz();
  }
  document.addEventListener('click', ev => { if (ev.target.closest('button, .kart')) ses('tikla'); });
  // ---- kale burcu: surun üstündeki kuleler; ok kulesi orada dev balista olur ----
  const balAci = {};
  function burcKuleCiz(simdi) {
    if (!o.kuleler) return;
    o.kuleler.forEach((k, i) => {
      const [x, y] = CK.YUVA[i]; if (!k || y <= HH - 180) return;
      const ates = k.atesT && simdi - k.atesT < 180, tq = ates ? 1 - (simdi - k.atesT) / 180 : 0;
      if (secYuva === i) { g.strokeStyle = '#f2c14e'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, (CK.KULE[k.tur].menzil * CK.menzilK(o)), 0, Math.PI * 2); g.stroke(); }
      // taş platform
      const pg = g.createRadialGradient(x, y - 10, 2, x, y - 10, 26); pg.addColorStop(0, '#4a4458'); pg.addColorStop(1, '#1a1622');
      g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.ellipse(x, y - 4, 27, 12, 0, 0, 6.283); g.fill();
      g.fillStyle = pg; g.beginPath(); g.ellipse(x, y - 10, 25, 12, 0, 0, 6.283); g.fill();
      g.strokeStyle = '#8a6a3a'; g.lineWidth = 1.5; g.stroke();
      const ak = o.st && o.st.aktif && o.st.aktif[k.tur];
      if (ak && ak.t > 0) { g.strokeStyle = RENK[k.tur]; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y - 10, 27, 13, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, ak.t / ak.top)); g.stroke(); }
      if (k.tur === 'ok' && hazir(RES.balista)) {
        const hedef = balAci[i] != null ? balAci[i] : -Math.PI / 2;
        k.aci = k.aci == null ? hedef : k.aci + Math.atan2(Math.sin(hedef - k.aci), Math.cos(hedef - k.aci)) * 0.25;
        const s = 64 + (k.sev - 1) * 6, geri = tq * 5;
        g.save(); g.translate(x - Math.cos(k.aci) * geri, y - 14 - Math.sin(k.aci) * geri); g.rotate(k.aci + Math.PI / 2);
        g.drawImage(RES.balista, -s / 2, -s / 2, s, s); g.restore();
        if (ates) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = tq * 0.6; g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(x + Math.cos(k.aci) * 22, y - 14 + Math.sin(k.aci) * 22, 5, 0, 6.283); g.fill(); g.restore(); }
      } else {
        const img = RES['kule_' + k.tur];
        if (hazir(img)) { g.imageSmoothingEnabled = !!window.HD; let w = 50 + (k.sev - 1) * 5, h = w * img.naturalHeight / img.naturalWidth; if (h > 66) { h = 66; w = h * img.naturalWidth / img.naturalHeight; } w *= 1 + 0.1 * tq; h *= 1 - 0.12 * tq; g.drawImage(img, x - w / 2, y - h, w, h); g.imageSmoothingEnabled = false; }
      }
      if (k.sev > 1) { g.fillStyle = '#f2c14e'; g.font = 'bold 10px "Pixelify Sans", monospace'; g.textAlign = 'center'; g.fillText('★'.repeat(Math.min(5, k.sev)), x, y + 8); }
    });
  }
  // ---- Act temaları (bilgisayar): her 10 dalgada harita değişir ----
  const ACT_TEMA = [['gece', 'Ana Meydan'], ['sonbahar', 'Perili Konak'], ['col', 'Vahşi Batı Madeni'], ['kristal', 'Aynalı Labirent'], ['buzul', 'Buz Sarayı'], ['volkan', 'Ateş Gösterisi']];
  const actNo = () => Math.max(1, Math.ceil((o.dalga || 1) / 10));
  const actTema = () => ACT_TEMA[(actNo() - 1) % ACT_TEMA.length];
  const ROMA = n => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][n] || String(n);
  let isikTema = 'gece';
  // Act değişince çark, yakut, çerçeve ve ışık rengi de o Act temasına geçer
  const ACT_ISIK = { gece: ['#ff8a2a55', '#ff2a4a33'], sonbahar: ['#ffb03a66', '#ff8a2a33'], col: ['#ffd27a55', '#4a8aff33'], kristal: ['#b06aff66', '#6ae0ff33'], buzul: ['#9ad8ff55', '#ffffff33'], volkan: ['#ff5a1a77', '#ff2a0a44'] };
  let uiTema = null;
  function actArayuz(t) {
    if (uiTema === t) return; uiTema = t;
    const yol = n => t === 'gece' ? 'img/hd/' + n + '.png' : 'img/hd/act/' + t + '_' + n + '.png';
    ['cark_bant', 'cark_sabit', 'zumrut'].forEach(n => yukle(n, yol(n)));
    const s = document.documentElement.style, u = n => 'url(' + yol(n) + '?v=' + SURUM + ')';
    s.setProperty('--cerc', u('cerceve_got')); s.setProperty('--cercKk', u('cerceve_got_kk'));
    s.setProperty('--bant', u('cark_bant')); s.setProperty('--sabit', u('cark_sabit'));
    s.setProperty('--actIsik', ACT_ISIK[t][0]); s.setProperty('--actIsik2', ACT_ISIK[t][1]);
    document.documentElement.dataset.act = t;
  }
  const YATAY_ACT = { sonbahar: true, col: true, kristal: true };   // kendi yatay haritası çizilmiş Act'ler (img/hd/act/yatay_<tema>.jpg)
  const HDZ = () => window.YATAY ? RES.zemin_yatay : RES.zemin_hd;   // bu modun asıl harita resmi
  function actZemin() {
    if (window.YATAY) {   // yatay harita: Act'in kendi haritası çizildiyse o, yoksa Ana Meydan
      const t = actTema()[0]; actArayuz(t); let z = RES.zemin_yatay, zt = 'yatay';
      if (YATAY_ACT[t]) { const ad = 'zemin_y_' + t; if (!RES[ad]) yukle(ad, 'img/hd/act/yatay_' + t + '.jpg'); if (hazir(RES[ad])) { z = RES[ad]; zt = 'yatay_' + t; } }
      window.PERILI_HARITA = zt === 'yatay_sonbahar'; window.BATI_HARITA = zt === 'yatay_col'; window.KRISTAL_HARITA = zt === 'yatay_kristal';
      if (isikTema !== zt && hazir(z) && window.hdIsikBul) { isikTema = zt; window.hdIsikBul(z, TW, HH); } return z; }
    const t = actTema()[0]; actArayuz(t);
    const ad = 'zemin_' + t; if (t !== 'gece' && !RES[ad]) yukle(ad, 'img/hd/zemin_' + t + '.png');
    const z = t === 'gece' || !hazir(RES[ad]) ? RES.zemin_hd : RES[ad], zt = z === RES.zemin_hd ? 'gece' : t;
    if (isikTema !== zt && hazir(z) && window.hdIsikBul) { isikTema = zt; window.hdIsikBul(z, HW, HH); }   // her bölgenin kendi lamba/ateş ışıkları
    return z;
  }
  function dalgaBaslat() {
    ses('dalga');
    if (o.faz !== 'hazir') return;
    secTeklif = null; silModu = false; secYuva = null; hedefYet = null; sonYet = '';
    kayitAl(); kayitYaz('Otomatik kayıt', true); CK.dalgaBasla(o);
    { const B = CK.bossTur(o.dalga), dr = o.st ? o.st.direnc : [];
      if (window.HD && o.dalga > 1 && (o.dalga - 1) % 10 === 0) { afis('ACT ' + ROMA(actNo()), actTema()[1], '#f2c14e', 3200); konfetiAt(30); ef({ tip: 'yazi', x: 192, y: 330, m: actTema()[1].toLocaleUpperCase('tr'), renk: '#ffe2a0', sure: 3200 }); yaz(`<b style="color:#f2c14e">ACT ${ROMA(actNo())}: ${actTema()[1]}</b>`); }
      else if (o.dalga === CK.SON_DALGA + 1) { afis('SONSUZ MOD', '', '#f2c14e', 2800); konfetiAt(30); }
      else if (B) { afis('BOSS GELİYOR', '', '#ff5a4a', 2600); ses('boss'); sarsinti = Math.max(sarsinti, 5); }
      else if (dr.length) afis('DİRENÇLİ DALGA', '', '#f2c14e', 2400);
      else afis('DALGA GELİYOR', '', '#f2c14e'); }
    if (o.st && o.st.direnc.length) yaz(`<span style="color:#b48ef0">Bu dalga dirençli: ${direncYazi(o.st.direnc)} kuleleri az hasar verir.</span>`);
    yaz(`— Dalga ${o.dalga} başladı —`); savasta = true;
    ciz();
  }
  // ÇARKIFELEK: basılı tut → güç gidip gelir; bırak → çark o güçle döner
  let tutT = null;                     // basılmaya başlanan an
  const GUC_PERIYOT = 1.3;             // güç 0→1→0 süresi (sn)
  function gucSimdi() { if (tutT == null) return 0; const t = ((performance.now() - tutT) / 1000) / GUC_PERIYOT % 1; return t < 0.5 ? t * 2 : 2 - t * 2; }
  let durdu = false;
  function bas() { if (durdu) return; if (o.faz !== 'savas' || hedefYet || tutT != null) return; if (o.st.cark.durum !== 'hazir') return; tutT = performance.now(); }
  function birak() { if (tutT == null) return; const p = gucSimdi(); tutT = null; if (o.faz === 'savas') CK.cevir(o, p); tusCiz(); }
  function dur() { bas(); }
  // yetenekler
  let hedefYet = null;   // meteor/barikat: haritada yer bekleyen yetenek
  function yetenekTik(ad) {
    if (durdu) return;
    if (o.faz !== 'savas') return;
    const Y = CK.YETENEK[ad]; if (!CK.yetenekAcik(o, ad) || o.guc < Y.guc) return;
    if (Y.hedef) { hedefYet = hedefYet === ad ? null : ad; yetCiz(); return; }
    if (CK.yetenekKullan(o, ad)) yetCiz();
  }
  function dukkanBitir() { if (o.faz === 'dukkan') { CK.dukkanBitir(o); ciz(); } }
  // bilgisayar: START tuşu yok — Boşluk ya da çarka tıklama dalgayı başlatır (kart seçiliyken / silme modunda değil)
  function hdBaslatabilir() { return window.HD && (o.faz === 'hazir' || o.faz === 'dukkan') && !baslikAcik && !ogretici && !durdu && !kayitEkran && secTeklif == null && !silModu && !hedefYet && !$('ortu').classList.contains('acik'); }
  // BOŞLUK ile başlatma: yanlışlıkla başlamasın diye basılı tutmak gerekir (ipucunda dolan çubuk)
  const BOS_SURE = 800; let bosTutZ = null;
  function bosTutBasla() { if (bosTutZ || !hdBaslatabilir()) return; document.body.classList.add('bosTut'); bosTutZ = setTimeout(() => { bosTutBitir(); hdBaslat(); }, BOS_SURE); }
  function bosTutBitir(iptal) { if (!bosTutZ) return; clearTimeout(bosTutZ); bosTutZ = null; document.body.classList.remove('bosTut');
    if (iptal) document.querySelectorAll('.baslaIpucu').forEach(e => { e.classList.remove('salla'); void e.offsetWidth; e.classList.add('salla'); }); }
  window.addEventListener('blur', () => bosTutBitir());
  function hdBaslat() { if (!hdBaslatabilir()) return false; if (o.faz === 'dukkan') { CK.dukkanBitir(o); } if (o.faz === 'hazir') dalgaBaslat(); ciz(); return true; }

  // ---------- olayları efekte çevir ----------
  function olaylariIsle() {
    const st = o.st; if (!st) return;
    for (const ev of st.olaylar) {
      if (ev.yuva != null && o.kuleler[ev.yuva] && ev.tip !== 'bos') o.kuleler[ev.yuva].atesT = performance.now();
      if (ev.tip === 'dilim') {
        const s = ev.sonuc, el = $('carkYazi');
        ses(s.tur === 'bos' ? 'bos' : s.tur === 'hepsi' ? 'jackpot' : s.tur === 'altin' ? 'altin' : 'durdu'); if (s.zincir > 1 && s.tur !== 'hepsi') ses('zincir');
        if (s.tur === 'hepsi') { const p = []; for (let i = 0; i < 70; i++) p.push({ x: Math.random() * HW, y: -10 - Math.random() * 80, vx: (Math.random() - .5) * 40, vy: 60 + Math.random() * 80, c: ['#f2c14e', '#b48ef0', '#6cc8f0', '#ff7a6a', '#57c785'][i % 5], d: Math.random() * 6 }); ef({ tip: 'konfeti', p, sure: 2200 }); }
        if (s.tur === 'bos') { el.textContent = 'BOŞ'; el.className = 'bos'; }
        else if (s.tur === 'altin') { el.textContent = `+${s.altin} ALTIN` + (s.zincir > 1 ? `  ZİNCİR ×${s.zincir}` : ''); el.className = 'zincir'; }
        else if (s.tur === 'hepsi') { el.textContent = 'JACKPOT! BÜTÜN KULELER'; el.className = 'jack'; sarsinti = 8; }
        else { el.textContent = (s.kilit ? 'KİLİT ' : '') + DIL_AD[s.tur] + (s.cifte ? ' ×2' : '') + (s.zincir > 1 ? `  ZİNCİR ×${s.zincir}!` : '') + (s.atis ? '' : CK.DILIM[s.tur] && CK.DILIM[s.tur].buyu ? '' : '  —'); el.className = s.zincir > 1 || s.cifte || s.kilit ? 'zincir' : ''; if (s.zincir > 2) sarsinti = 4; }
        { const r = dilimResim(s.tur), y = el.textContent; el.innerHTML = (r ? `<img src="${r}?v=${SURUM}" alt="">` : '') + `<span>${y}</span>` + (r ? `<img src="${r}?v=${SURUM}" alt="">` : ''); }   // yazının iki yanında o dilimin simgesi
        yaziPatlat(el); yetCiz();
        carkParla = performance.now();
      } else if (ev.tip === 'ok') { ses('ok', ev.x); const burc = false && window.HD && CK.YUVA[ev.yuva][1] > HH - 180; if (burc) balAci[ev.yuva] = Math.atan2(ev.y - 12 - (CK.YUVA[ev.yuva][1] - 14), ev.x - CK.YUVA[ev.yuva][0]); ef({ tip: 'ok', x0: CK.YUVA[ev.yuva][0], y0: CK.YUVA[ev.yuva][1] - (burc ? 14 : 26), x: ev.x, y: ev.y - 12, sure: 220 }); ef({ tip: 'pat', x: ev.x, y: ev.y - 12, n: 5, pal: PAL_ALTIN, hiz: 50, omur: 0.25, b: 2, sure: 200, gec: 210 }); }
      else if (ev.tip === 'buyuOk') { ses(ev.tur === 'atesok' ? 'alev' : 'buz', ev.x); ses('ok', ev.x); ef({ tip: 'ok', x0: KAPI()[0], y0: KAPI()[1], x: ev.x, y: ev.y - 12, sure: 260, renk: ev.tur === 'atesok' ? '#ff7a2a' : '#9fe0ff' }); ef({ tip: 'halka', x: ev.x, y: ev.y, r: 22, renk: ev.tur === 'atesok' ? '255,120,40' : '140,210,255', sure: 400, gec: 250 }); ef({ tip: 'pat', x: ev.x, y: ev.y - 10, n: 26, pal: ev.tur === 'atesok' ? PAL_ATES : PAL_BUZ, hiz: 90, omur: 0.5, b: 4, sure: 200, gec: 250 }); }
      else if (ev.tip === 'simsek') { ses('simsek', ev.yol[1] ? ev.yol[1][0] : (HW / 2)); ef({ tip: 'simsek', yol: ev.yol.map(([x, y]) => [x, y]), sure: 300 }); ev.yol.forEach(([x, y], j) => { if (j) for (let i = 0; i < 8; i++) { const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 70; atesEkle(x, y, Math.cos(a) * v, Math.sin(a) * v, 0.25 + Math.random() * 0.2, 2 + Math.random() * 2, PAL_SIMSEK); } }); if (ev.yol.length > 5) ef({ tip: 'yazi', x: ev.yol[ev.yol.length - 1][0], y: ev.yol[ev.yol.length - 1][1] - 18, m: 'ZİNCİR ×' + (ev.yol.length - 1), renk: '#b4c6ff', sure: 700 }); }
      else if (ev.tip === 'kaya') { ses('kaya', ev.x); parcaSac(ev.x, ev.y, 10, ['#8a8178', '#5e574f', '#b0a594'], 80); ef({ tip: 'pat', x: ev.x, y: ev.y, n: 30, pal: PAL_TOZ, hiz: 70, omur: 0.7, b: 5, sure: 200, gec: 230, yukari: true }); ef({ tip: 'sok', x: ev.x, y: ev.y, r: ev.r * 1.6, sure: 350, gec: 230 }); ef({ tip: 'kaya', x: ev.x, y: ev.y, r: ev.r, sure: 520 }); sarsinti = Math.max(sarsinti, 4); }
      else if (ev.tip === 'top') { ses('top', CK.YUVA[ev.yuva][0]); setTimeout(() => ses('patla', ev.x), 300); ef({ tip: 'tas', x0: CK.YUVA[ev.yuva][0], y0: CK.YUVA[ev.yuva][1] - 26, x: ev.x, y: ev.y, sure: 330 }); ef({ tip: 'patla', x: ev.x, y: ev.y, r: ev.alan, sure: 450, gec: 300 }); ef({ tip: 'pat', x: ev.x, y: ev.y - 4, n: 34, pal: PAL_ATES, hiz: 110, omur: 0.45, b: 5, sure: 200, gec: 300, yukari: true }); ef({ tip: 'pat', x: ev.x, y: ev.y - 6, n: 14, pal: PAL_DUMAN, hiz: 40, omur: 0.9, b: 6, sure: 200, gec: 320, yukari: true }); }
      else if (ev.tip === 'alev') {
        ses('alev', CK.YUVA[ev.yuva][0]); alevAkT[ev.yuva] = performance.now();
        for (const [hx, hy] of (ev.hed || [])) for (let i = 0; i < 6; i++) atesEkle(hx + rs() * 14, hy - 8 + rs() * 12, rs() * 40, -20 - Math.random() * 40, 0.35 + Math.random() * 0.3, 2 + Math.random() * 3);
      }
      else if (ev.tip === 'buz') { ses('buz', CK.YUVA[ev.yuva][0]); const [kx, ky] = CK.YUVA[ev.yuva]; ef({ tip: 'halka', x: kx, y: ky, r: ev.menzil, renk: '120,210,255', sure: 400 }); for (const [hx, hy] of (ev.hed || [])) { puskurt(kx, ky - 34, hx, hy - 10, 14, PAL_BUZ, 3); ef({ tip: 'pat', x: hx, y: hy - 10, n: 10, pal: PAL_BUZ, hiz: 60, omur: 0.4, b: 3, sure: 200, gec: 200 }); } }
      else if (ev.tip === 'olum') { ses('olum', ev.x); ses('altin', ev.x); parcaSac(ev.x, ev.y - 10, 10, PARCA_RENK[ev.tur] || '#7cc35a'); ef({ tip: 'para', x0: ev.x, y0: ev.y - 14, sure: 650 }); ef({ tip: 'yazi', x: ev.x, y: ev.y - 20, m: '+' + ev.altin, renk: '#f2c14e', sure: 800 }); ef({ tip: 'ceset', x: ev.x, y: ev.y, tur: ev.tur, yon: ev.yon || 1, sure: 420 }); patlat(ev.x, ev.y - 8, 12, PAL_DUMAN, 40, 0.6, 4, true); for (let i = 0; i < 5; i++) atesEkle(ev.x + rs() * 8, ev.y - 14 - Math.random() * 8, rs() * 6, -40 - Math.random() * 25, 0.7, 2, PAL_MOR, true); }
      else if (ev.tip === 'meteor') {
        ses('meteor', ev.x); sarsinti = Math.max(sarsinti, 9);
        parcaSac(ev.x, ev.y, 14, ['#3a2418', '#6b4330', '#5e574f', '#8a6a4a'], 120);
        if (window.VFX && VFX.hazir()) VFX.meteorVur(ev.x, ev.y, ev.r); else { ef({ tip: 'krater', x: ev.x, y: ev.y, r: ev.r, sure: 3200 }); ef({ tip: 'flas', x: ev.x, y: ev.y, r: ev.r * 1.6, sure: 160 }); }
        ef({ tip: 'sok', x: ev.x, y: ev.y, r: ev.r * 2.2, sure: 420 });
        for (let i = 0, n = window.VFX && VFX.hazir() ? 14 : 46; i < n; i++) { const a = -Math.PI * Math.random(), v = 40 + Math.random() * 120; atesEkle(ev.x + rs() * 10, ev.y + rs() * 6, Math.cos(a) * v, Math.sin(a) * v * 0.8, 0.4 + Math.random() * 0.5, 3 + Math.random() * 5); }
        ef({ tip: 'atesAlan', x: ev.x, y: ev.y, r: ev.r * 0.7, sure: 2400 });
      }
      else if (ev.tip === 'alanBasla' || ev.tip === 'alanVur' || ev.tip === 'zincir') { if (window.YEF) YEF.olay(ev, { ses, sars: n => { sarsinti = Math.max(sarsinti, n); } }); if (ev.tip === 'alanBasla') ef({ tip: 'halka', x: ev.x, y: ev.y, r: ev.r, renk: '255,255,255', sure: 500 }); }
      else if (ev.tip === 'yagmurBasla') ses('dusus', ev.x), ef({ tip: 'halka', x: ev.x, y: ev.y, r: ev.r, renk: '255,140,60', sure: 2600 });
      else if (ev.tip === 'barikat') { ef({ tip: 'yazi', x: ev.x, y: ev.y - 24, m: 'BARİKAT!', renk: '#e9c27a', sure: 900, buyuk: true }); patlat(ev.x, ev.y, 30, PAL_TOZ, 90, 0.7, 4, true); patlat(ev.x, ev.y, 14, PAL_ALTIN, 70, 0.5, 3, true); sarsinti = Math.max(sarsinti, 4); }
      else if (ev.tip === 'firtina') { ef({ tip: 'firtina', sure: 900 }); if (o.st) o.st.dusman.forEach(e => { if (e.hp > 0) patlat(e.x, e.y - 10, 10, PAL_BUZ, 60, 0.5, 3); }); }
      else if (ev.tip === 'onarim') { if (window.VFX && VFX.hazir()) VFX.sifa(KAPI()[0] - (window.YATAY ? 40 : 0), KAPI()[1], 70); ef({ tip: 'yazi', x: KAPI()[0] - (window.YATAY ? 40 : 0), y: KAPI()[1] - (window.YATAY ? 0 : 48), m: '+1 CAN', renk: '#57c785', sure: 1200, buyuk: true }); for (let i = 0; i < 70; i++) atesEkle(KAPI()[0] + rs() * (window.YATAY ? 40 : 384), KAPI()[1] - (window.YATAY ? 0 : 8) + rs() * (window.YATAY ? 120 : 40), rs() * 10, -40 - Math.random() * 60, 0.8 + Math.random() * 0.6, 2 + Math.random() * 3, PAL_YESIL, true); }
      else if (ev.tip === 'yetenek') { ses('yetenek'); if (ev.ad === 'kilit' || ev.ad === 'cifte') o.kuleler.forEach((k, yi) => { if (k) { const [kx, ky] = CK.YUVA[yi]; patlat(kx, ky - 20, 18, ev.ad === 'kilit' ? PAL_ALTIN : PAL_MOR, 70, 0.6, 3, true); } }); const el = $('carkYazi'); el.textContent = CK.YETENEK[ev.ad].ad.toUpperCase() + '!'; el.className = 'jack'; yetCiz(); }
      else if (ev.tip === 'kalkanKir') { ses('buz', ev.x); ef({ tip: 'pat', x: ev.x, y: ev.y - 14, n: 22, pal: PAL_BUZ, hiz: 90, omur: 0.5, b: 3, sure: 300 }); ef({ tip: 'halka', x: ev.x, y: ev.y - 10, r: 22, renk: '160,230,255', sure: 300 }); ef({ tip: 'yazi', x: ev.x, y: ev.y - 34, m: 'KALKAN KIRILDI', renk: '#8fe4ff', sure: 700 }); }
      else if (ev.tip === 'sifa') { ef({ tip: 'halka', x: ev.x, y: ev.y - 6, r: ev.r, renk: '110,255,140', sure: 500 }); for (let i = 0; i < 6; i++) atesEkle(ev.x + rs() * ev.r * 0.7, ev.y - 6 + rs() * 20, rs() * 4, -35, 0.7, 2, PAL_YESIL, true); }
      else if (ev.tip === 'bolun') { patlat(ev.x, ev.y - 10, 20, PAL_YESIL, 70, 0.6, 3, true); ef({ tip: 'yazi', x: ev.x, y: ev.y - 30, m: 'BÖLÜNDÜ!', renk: '#9cff7a', sure: 700 }); }
      else if (ev.tip === 'kacis') { ses('kacis'); kirmiziT = performance.now(); const u = $('uCan'); u.classList.remove('pop'); void u.offsetWidth; u.classList.add('pop'); ef({ tip: 'yazi', x: 192, y: 520, m: '-' + ev.can + ' CAN', renk: '#ff6a5a', sure: 1000, buyuk: true }); sarsinti = 6; }
    }
    st.olaylar.length = 0;
  }
  let carkParla = 0;

  // ---------- döngü ----------
  let onceki = performance.now(), birikim = 0, savasta = false, sonTik = -1;
  const canIz = new Map();   // hasar sayıları için önceki can
  function dongu(simdi) {
    const dt = Math.min(0.1, (simdi - onceki) / 1000); onceki = simdi;
    if (o && o.faz === 'savas') {
      savasta = true;
      birikim += durdu ? 0 : dt * hiz * OYUN_TEMPO;
      while (birikim >= 0.02 && o.faz === 'savas') { CK.adim(o, 0.02); birikim -= 0.02; }
      olaylariIsle();
      if (o.faz === 'savas') {
        const c = o.st.cark;
        if (c.durum === 'don') { const d = Math.floor((((c.aci % 1) + 1) % 1) * o.cark.length); if (d !== sonTik) { sonTik = d; ses('tik'); } }
        ustCiz(); tusCiz(); savasPanel();
      }
    }
    if (savasta && o.faz !== 'savas') { savasta = false; olaylariIsle(); dalgaSonu(); }
    if (window.SES && o) { SES.parca(baslikAcik ? (window.HD ? 'savas' : 'menu') : o.faz === 'savas' ? (CK.bossTur(o.dalga) ? 'boss' : 'savas') : (o.faz === 'bitti' || o.faz === 'kazandi') ? null : 'dukkan'); SES.tehlike(o.faz === 'savas' && o.can <= 3 && !durdu); SES.duraklat(durdu); }
    haritaCiz(simdi); carkCiz(simdi); if (o && gosAltin !== o.altin) altinGoster();
    requestAnimationFrame(dongu);
  }

  function dalgaSonu() {
    const s = o.sonuc;
    ses(o.faz === 'bitti' ? 'yenilgi' : o.faz === 'kazandi' ? 'zafer' : 'dalga');
    if (o.faz === 'bitti') {
      olum++; yaz(`<span style="color:#ff6a5a">Lunapark düştü! Dalga ${s.dalga}${o.sonsuz ? ' (sonsuz mod)' : ''}.</span>`);
      kaydet(s.dalga);
    } else if (o.faz === 'kazandi') { kutla(9000); yaz('<b style="color:#f2c14e">20 DALGA GEÇİLDİ! ZAFER!</b>'); kaydet(21); }
    else if (o.faz === 'act') { kutla(6000); afis('ACT ' + ROMA(s.act) + ' TAMAMLANDI', 'Kapı onarıldı · ödülünü seç', '#f2c14e', 2600); konfetiAt(70); kaydet(s.dalga + 1); yaz(`<b style="color:#f2c14e">ACT ${ROMA(s.act)} TAMAMLANDI!</b>` + (s.actSifa ? ` Kapı +${s.actSifa} can onarıldı.` : '')); }
    else { kutla(s.kacan ? 3200 : 4500); afis(s.kacan ? 'DALGA TEMİZLENDİ' : 'KUSURSUZ DALGA', '', s.kacan ? '#f2c14e' : '#57c785', 1900); if (!s.kacan) konfetiAt(40); }
    if (o.faz !== 'bitti' && o.faz !== 'kazandi') yaz(`Dalga ${s.dalga}: ${s.olen} düşman öldü` + (s.kacan ? `, <span style="color:#ff6a5a">${s.kacan} kaçtı (−${s.canKaybi} can)</span>` : ', kusursuz! +3 altın') + `. Gelir +${s.gelir}.`);
    $('carkYazi').textContent = ''; ciz();
  }
  function kaydet(d) { if (d > enIyi) { enIyi = d; localStorage.setItem('ck_enIyi', d); } }
  // ck_enIyi: ulaşılan en yüksek dalga. 21 = 20 dalga kazanıldı (ZAFER); sonsuzda ölünen dalga yazılır (22, 23 …)
  const enIyiYazi = on => (!enIyi ? '' : 'ACT ' + ROMA(CK.actNo(enIyi)) + ' · ' + on + enIyi);
  const DIRENC_EN = { ok: 'ARROW', alev: 'FIRE', buz: 'ICE', top: 'CANNON', simsek: 'LIGHTNING' };
  const direncYazi = l => l.map(t => DIL_AD[t]).join(', ');
  const direncSatir = l => (l && l.length ? `<div class="ipucu direncS" style="color:#b48ef0;margin:2px 0 4px">◈ Dirençli: <b>${direncYazi(l)}</b> — bu kuleler %${Math.round(CK.SONSUZ.direnc * 100)} hasar verir. Sürü en çok kurduğun kuleye uyum sağlar.</div>` : '');

  // ---------- harita çizimi ----------
  function haritaCiz(simdi) {
    g.save();
    if (sarsinti > 0) { g.translate((Math.random() - .5) * sarsinti * 2, (Math.random() - .5) * sarsinti * 2); sarsinti *= 0.85; if (sarsinti < .3) sarsinti = 0; }
    g.scale(OL, OL); g.translate(EK, 0);
    // zemin
    if (window.HD && hazir(HDZ())) { const z = actZemin(); if (!hazir(z)) { g.fillStyle = '#16261a'; g.fillRect(-EK, 0, TW, HH); } else if (window.YATAY && z.naturalWidth / z.naturalHeight > 2.5) g.drawImage(z, -EK, 0, TW, HH); else if (window.YATAY) { g.fillStyle = '#16261a'; g.fillRect(-EK, 0, TW, HH); g.drawImage(z, 0, 0, HW, HH); } else g.drawImage(z, 0, 0, HW, HH); } else if (hazir(RES.zemin)) g.drawImage(RES.zemin, 0, 0, HW, 594); else { g.fillStyle = '#3d6b2c'; g.fillRect(-EK, 0, TW, HH); }
    // yol: toprak dokusuyla kalın çizgi
    g.imageSmoothingEnabled = false;
    if (!YOL_GOMULU) {   // yol zemin resminin içinde değilse elle çiz
    g.lineJoin = 'round'; g.lineCap = 'round';
    g.strokeStyle = 'rgba(4,8,18,.65)'; g.lineWidth = 42; yolCiz();
    g.strokeStyle = hazir(RES.toprak) ? g.createPattern(RES.toprak, 'repeat') : '#8a6a42';
    if (hazir(RES.toprak)) { const p = g.strokeStyle; p.setTransform && p.setTransform(new DOMMatrix().scale(0.25)); }
    g.lineWidth = 34; yolCiz();
    }
    // gece: yol boyunca fener ışıkları ve kenar kararması
    const vg = g.createRadialGradient(HW / 2, HH * 0.43, 160, HW / 2, HH * 0.45, 420); vg.addColorStop(0, 'rgba(5,10,25,0)'); vg.addColorStop(1, 'rgba(5,10,25,.55)');
    g.fillStyle = vg; g.fillRect(-EK, 0, TW, HH);
    // kale kapısı
    if (window.HD && hazir(HDZ())) {} else if (hazir(RES.sur)) { const w = 384, h = w * RES.sur.naturalHeight / RES.sur.naturalWidth; g.drawImage(RES.sur, 0, 594 - h + 2, w, h); }
    else if (hazir(RES.kapi)) { const w = 150, h = w * RES.kapi.naturalHeight / RES.kapi.naturalWidth; g.drawImage(RES.kapi, 192 - w / 2, 594 - h + 4, w, h); }
    // yuvalar ve kuleler (y'ye göre sırala)
    const sira = CK.YUVA.map((p, i) => i).sort((a, b) => CK.YUVA[a][1] - CK.YUVA[b][1]);
    const dukkan = o.faz !== 'savas';
    for (const i of sira) {
      const [x, y] = CK.YUVA[i], k = o.kuleler[i];
      if (false && window.HD && k && y > HH - 180) continue;   // kale burcundaki kuleler kale önünden sonra çizilir
      if (secYuva === i) { g.strokeStyle = '#f2c14e'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, k ? (CK.KULE[k.tur].menzil * CK.menzilK(o)) : 40, 0, Math.PI * 2); g.stroke(); g.fillStyle = 'rgba(242,193,78,.08)'; g.fill(); }
      if (!k) {
        if (window.HD && KAIDE_BOYALI[isikTema]) { const n = 0.35 + 0.25 * Math.sin(simdi / 420 + i); const pg = g.createRadialGradient(x, y + 4, 2, x, y + 4, 20); pg.addColorStop(0, `rgba(255,220,140,${dukkan ? n : n * 0.4})`); pg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = pg; g.beginPath(); g.ellipse(x, y + 4, 20, 12, 0, 0, Math.PI * 2); g.fill(); }   // kaide haritaya boyalı: sadece hafif ışık
        else if (hazir(RES.yuva)) g.drawImage(RES.yuva, x - 18, y - 10, 36, 28); else { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, y + 4, 18, 10, 0, 0, Math.PI * 2); g.fill(); }
        if (dukkan) { g.fillStyle = 'rgba(255,240,200,' + (0.5 + 0.3 * Math.sin(simdi / 300)) + ')'; g.font = 'bold 14px "Pixelify Sans", monospace'; g.textAlign = 'center'; g.fillText('+', x, y + 8); }
        continue;
      }
      if (k.atesT > simdi) k.atesT = 0;   // kayıttan gelen eski oturum zamanı: ateş animasyonu dev gibi gerilmesin
      const img = RES['kule_' + k.tur], ates = k.atesT && simdi - k.atesT < 180;
      const ak = o.st && o.st.aktif && o.st.aktif[k.tur];
      if (ak && ak.t > 0) { const q = Math.min(1, ak.t / ak.top); g.strokeStyle = RENK[k.tur]; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y + 6, 22, 10, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * q); g.stroke(); }
      g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y + 6, 18, 8, 0, 0, Math.PI * 2); g.fill();
      if (k.kurT == null) k.kurT = simdi;
      else if (k.kurT > simdi) { k.kurT = simdi - 1e4; k.indi = true; }   // kayıttan gelen eski oturum zamanı: kule hemen yerinde dursun
      const dq = Math.min(1, (simdi - k.kurT) / 380), dus = dq < 1 ? -Math.pow(1 - dq, 2) * 90 : 0;
      if (dq >= 1 && !k.indi) { k.indi = true; if (simdi - k.kurT < 1200) { parcaSac(x, y + 6, 10, ['#6b6f80', '#4a4e5e', '#8a8ea0'], 50); sarsinti = Math.max(sarsinti, 2); } }
      const tq = ates ? 1 - (simdi - k.atesT) / 180 : 0;
      if (hazir(img)) { g.imageSmoothingEnabled = !!window.HD; let w = 44 + (k.sev - 1) * 5, h = w * img.naturalHeight / img.naturalWidth; if (h > 62 + (k.sev - 1) * 6) { h = 62 + (k.sev - 1) * 6; w = h * img.naturalWidth / img.naturalHeight; } w *= 1 + 0.1 * tq; h *= 1 - 0.12 * tq; g.drawImage(img, x - w / 2, y + 10 - h + dus, w, h); g.imageSmoothingEnabled = false; }
      else { g.fillStyle = RENK[k.tur]; g.fillRect(x - 14, y - 30, 28, 36); }
      if (k.tur === 'alev' && dq >= 1) {
        const ust = y - 34 - (k.sev - 1) * 3;
        if (Math.random() < 0.35) atesEkle(x + rs() * 6, ust + rs() * 3, rs() * 10, -20 - Math.random() * 20, 0.25 + Math.random() * 0.2, 2 + Math.random() * 2);
        if (alevAkT[i] && simdi - alevAkT[i] < 650 && o.st) {
          const M = CK.KULE.alev.menzil, hed = o.st.dusman.filter(e => e.hp > 0 && Math.hypot(e.x - x, e.y - y) <= M + 10).sort((p, q) => q.s - p.s).slice(0, 3);
          for (const e of hed) {
            const tx = e.x, ty = e.y - 10, dx = tx - x, dy = ty - ust, d = Math.hypot(dx, dy) || 1, u = 0.22 + d / 900, nx = -dy / d, ny = dx / d;
            for (let j = 0; j < 4; j++) { const yay = rs() * 0.5 * d; atesEkle(x + dx / d * 8 + rs() * 3, ust + dy / d * 8 + rs() * 3, dx / u + nx * yay / u * 0.35, dy / u + ny * yay / u * 0.35, u * (0.95 + Math.random() * 0.35), 3 + Math.random() * 4, PAL_ATES, true); }
          }
        }
      }
      if (ates) { g.fillStyle = 'rgba(255,255,220,.35)'; g.beginPath(); g.arc(x, y - 18, 22, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#f2c14e'; g.font = 'bold 9px "Pixelify Sans", monospace'; g.textAlign = 'center'; g.fillText('★'.repeat(k.sev), x, y + 16);
    }
    // düşmanlar
    if (o.st) {
      const L = o.st.dusman.filter(e => e.hp > 0).sort((a, b) => a.y - b.y);
      for (const e of L) {
        if (!canIz.has(e.id)) { patlat(e.x, e.y - 6, 14, PAL_DUMAN, 35, 0.7, 5, true); patlat(e.x, e.y - 6, 6, PAL_MOR, 30, 0.5, 2, true); }
        const iz = canIz.get(e.id) || { hp: e.hpMax, top: 0, t: 0 }, dus = iz.hp - e.hp;
        if (dus > 0) { iz.top += dus; if (dus > e.hpMax * 0.04) e.parlaT = simdi; }
        if (iz.top >= 1 && simdi - iz.t > 230) { ef({ tip: 'sayi', x: e.x + (Math.random() - .5) * 10, y: e.y - 28, m: Math.round(iz.top), sure: 650, buyuk: iz.top > e.hpMax * 0.3 }); iz.top = 0; iz.t = simdi; }
        iz.hp = e.hp; canIz.set(e.id, iz);
      }
      if (canIz.size > 400) canIz.clear();
      for (const e of L) dusmanCiz(e, simdi);
    }
    // HD: kale ön yüzü düşmanların üstünde (kalenin arkasından girer gibi)
    if (false && window.HD && hazir(RES.kale_on)) g.drawImage(RES.kale_on, 0, HH - 177, HW, 177);
    if (false && window.HD) burcKuleCiz(simdi);
    if (window.HD) window.hdEfekt(g, simdi, o);   // gece karanlığı + ışıklar + sis
    if (window.YEF && o.st) YEF.ciz(g, o.st, simdi);
    if (window.VFX && VFX.hazir()) VFX.ciz(g, simdi);
    // barikat
    const vBar = o.st && o.st.barikat && window.VFX && VFX.hazir() && VFX.barikat(g, ...CK.yolNokta(o.st.barikat.s), simdi);
    if (vBar) { const [bx, by] = CK.yolNokta(o.st.barikat.s); g.fillStyle = '#f2c14e'; g.font = 'bold 9px "Pixelify Sans", monospace'; g.textAlign = 'center'; g.fillText(o.st.barikat.t.toFixed(1), bx, by - 30); }
    if (o.st && o.st.barikat && !vBar) { const [bx, by] = CK.yolNokta(o.st.barikat.s); g.fillStyle = '#6b4a24'; g.strokeStyle = '#2a1d10'; g.lineWidth = 2; for (let i = -1; i <= 1; i++) { g.save(); g.translate(bx + i * 10, by); g.rotate(i * 0.4); g.fillRect(-4, -18, 8, 30); g.strokeRect(-4, -18, 8, 30); g.restore(); } g.fillStyle = '#f2c14e'; g.font = 'bold 9px "Pixelify Sans", monospace'; g.textAlign = 'center'; g.fillText(o.st.barikat.t.toFixed(1), bx, by - 22); }
    // buz fırtınası: süre boyunca kar
    if (o.st && o.st.firtinaT > 0) {
      const a = Math.min(1, o.st.firtinaT);
      g.fillStyle = `rgba(160,220,255,${0.16 * a})`; g.fillRect(-EK, 0, TW, HH);
      g.fillStyle = `rgba(255,255,255,${0.8 * a})`;
      if (!(window.VFX && VFX.hazir() && VFX.kar(g, simdi, a, -EK, TW, HH))) for (let i = 0; i < 110; i++) { const x = (i * 97 + simdi * 0.03 * (1 + i % 3)) % TW - EK, y = (i * 53 + simdi * 0.09 * (1 + i % 2)) % HH; g.fillRect(Math.round(x), Math.round(y), 2, 2); }
      if (Math.random() < 0.6) atesEkle(Math.random() * 420 - 20, -4, 40 + rs() * 20, 120 + Math.random() * 80, 2 + Math.random(), 2 + Math.random() * 2, PAL_BUZ.slice(0, 3), true);
      o.st.dusman.forEach(e => { if (e.hp > 0 && Math.random() < 0.25) atesEkle(e.x + rs() * 14, e.y - Math.random() * 20, rs() * 10, -10, 0.4, 2 + Math.random() * 2, PAL_BUZ, true); });
    }
    if (o.st && o.st.barikat && Math.random() < 0.6) { const [bx, by] = CK.yolNokta(o.st.barikat.s); if (o.st.dusman.some(e => e.hp > 0 && Math.hypot(e.x - bx, e.y - by) < 22)) patlat(bx + rs() * 16, by - 6, 3, PAL_ALTIN, 80, 0.25, 2); }
    if (o.st && o.st.cifteT > 0) o.kuleler.forEach((k, yi) => { if (k && Math.random() < 0.3) { const [kx, ky] = CK.YUVA[yi]; atesEkle(kx + rs() * 26, ky - Math.random() * 40, 0, -30 - Math.random() * 20, 0.6, 2 + Math.random() * 2, PAL_MOR, true); } });
    if (o.st && o.st.kilit > 0) o.kuleler.forEach((k, yi) => { if (k && Math.random() < 0.15) { const [kx, ky] = CK.YUVA[yi]; atesEkle(kx + rs() * 26, ky - Math.random() * 40, 0, -20, 0.5, 2, PAL_ALTIN, true); } });
    // dikenli barikat
    if (o.st && o.st.barikat && !vBar) { const [bx, by] = CK.yolNokta(o.st.barikat.s); g.strokeStyle = '#d9d2c0'; g.lineWidth = 1.5; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(bx + i * 7, by + 10); g.lineTo(bx + i * 7 + 3, by - 2); g.stroke(); } }
    // hedefli yetenek nişangâhı
    ortamCiz(simdi);
    if (fareH && !hedefYet && o.kuleler) o.kuleler.forEach((k, yi) => { if (!k || yi === secYuva) return; const [x, y] = CK.YUVA[yi]; if (Math.hypot(fareH[0] - x, fareH[1] - (y - 18)) < 24) { const M = (CK.KULE[k.tur].menzil * CK.menzilK(o)); g.strokeStyle = 'rgba(242,193,78,.7)'; g.lineWidth = 2; g.setLineDash([4, 4]); g.lineDashOffset = -simdi / 60; g.beginPath(); g.arc(x, y, M, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); g.fillStyle = 'rgba(242,193,78,.06)'; g.fill(); g.font = 'bold 10px "Pixelify Sans", monospace'; g.textAlign = 'center'; g.fillStyle = '#000'; g.fillText(CK.KULE[k.tur].ad + ' ' + '★'.repeat(k.sev), x + 1, y - 66 + 1); g.fillStyle = '#f2c14e'; g.fillText(CK.KULE[k.tur].ad + ' ' + '★'.repeat(k.sev), x, y - 66); } });
    if (hedefYet && fareH) { g.strokeStyle = (window.YEF_RENK && YEF_RENK[hedefYet]) || '#e9c27a'; g.lineWidth = 2; g.setLineDash([5, 4]); g.beginPath(); g.arc(fareH[0], fareH[1], hedefYet === 'meteor' ? 55 : (CK.YETENEK[hedefYet].alan || 16), 0, Math.PI * 2); g.stroke(); g.setLineDash([]); }
    // efektler
    efekt = efekt.filter(e => simdi - e.t0 < (e.sure + (e.gec || 0)));
    for (const e of efekt) {
      const k = Math.max(0, (simdi - e.t0 - (e.gec || 0)) / e.sure); if (simdi - e.t0 < (e.gec || 0)) continue;
      if (e.tip === 'ok' && hazir(RES.m_ok)) { const x = e.x0 + (e.x - e.x0) * k, y = e.y0 + (e.y - e.y0) * k; g.save(); g.translate(x, y); g.rotate(Math.atan2(e.y - e.y0, e.x - e.x0)); if (window.HD) { g.imageSmoothingEnabled = true; g.drawImage(RES.m_ok, -13, -2.5, 26, 5); if (e.renk) { g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(10, 0, 0, 10, 0, 7); gr.addColorStop(0, '#fff'); gr.addColorStop(0.35, e.renk); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(3, -7, 14, 14); } g.imageSmoothingEnabled = false; }
        else { g.drawImage(RES.m_ok, -10, -1.5, 20, 3); if (e.renk) { g.fillStyle = e.renk; g.fillRect(6, -3, 6, 6); g.fillStyle = '#fff'; g.fillRect(8, -1, 2, 2); } } g.restore(); if (e.renk) for (let i = 0; i < 3; i++) atesEkle(x + rs() * 4, y + rs() * 4, rs() * 20, rs() * 20, 0.25 + Math.random() * 0.2, 2 + Math.random() * 3, e.renk === '#ff7a2a' ? PAL_ATES : PAL_BUZ, true); }
      else if (e.tip === 'pat') { if (!e.oldu) { e.oldu = true; patlat(e.x, e.y, e.n, e.pal, e.hiz, e.omur, e.b, e.yukari); } }
      else if (e.tip === 'tas' && hazir(RES.m_tas)) { const x = e.x0 + (e.x - e.x0) * k, y = e.y0 + (e.y - e.y0) * k - Math.sin(k * Math.PI) * 50; if (window.HD) { g.imageSmoothingEnabled = true; g.drawImage(RES.m_tas, x - 6.5, y - 6.5, 13, 13); g.imageSmoothingEnabled = false; } else g.drawImage(RES.m_tas, x - 5, y - 5, 10, 10); }
      else if (e.tip === 'patla') { g.fillStyle = `rgba(255,190,90,${0.6 * (1 - k)})`; g.beginPath(); g.arc(e.x, e.y, e.r * (0.4 + 0.6 * k), 0, Math.PI * 2); g.fill(); }
      else if (e.tip === 'halka') { g.strokeStyle = `rgba(${e.renk},${0.8 * (1 - k)})`; g.lineWidth = 6 * (1 - k) + 1; g.beginPath(); g.arc(e.x, e.y, e.r * (0.3 + 0.7 * k), 0, Math.PI * 2); g.stroke(); g.fillStyle = `rgba(${e.renk},${0.18 * (1 - k)})`; g.fill(); }
      else if (e.tip === 'yazi') { g.globalAlpha = 1 - k; g.fillStyle = e.renk; g.font = `bold ${e.buyuk ? 18 : 11}px "Pixelify Sans", monospace`; g.textAlign = 'center'; g.strokeStyle = '#000'; g.lineWidth = 3; g.strokeText(e.m, e.x, e.y - k * 20); g.fillText(e.m, e.x, e.y - k * 20); g.globalAlpha = 1; }
      else if (e.tip === 'meteorESKI') { const y = e.y - (1 - Math.min(1, k * 3)) * 220; if (k < 0.33) { g.fillStyle = '#ffb347'; g.beginPath(); g.arc(e.x + (1 - k * 3) * 60, y, 10, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(255,120,40,.5)'; g.beginPath(); g.arc(e.x + (1 - k * 3) * 60 + 8, y - 12, 14, 0, Math.PI * 2); g.fill(); } else { const q = (k - 0.33) / 0.67; g.fillStyle = `rgba(255,150,50,${0.7 * (1 - q)})`; g.beginPath(); g.arc(e.x, e.y, e.r * (0.5 + 0.6 * q), 0, Math.PI * 2); g.fill(); g.strokeStyle = `rgba(255,230,150,${1 - q})`; g.lineWidth = 3; g.stroke(); } }
      else if (e.tip === 'simsek') {
        if (!e.kir || Math.random() < 0.35) { e.kir = []; e.yol.forEach(([x, y], j) => { if (!j) { e.kir.push([x, y]); return; } const [px, py] = e.yol[j - 1]; for (let s = 1; s <= 3; s++) e.kir.push([px + (x - px) * s / 4 + rs() * 16, py + (y - py) * s / 4 + rs() * 16]); e.kir.push([x, y]); }); }
        const yol = () => { g.beginPath(); e.kir.forEach(([x, y], j) => j ? g.lineTo(Math.round(x), Math.round(y)) : g.moveTo(Math.round(x), Math.round(y))); g.stroke(); };
        g.globalAlpha = k < 0.5 ? 1 : (1 - k) * 2; g.lineJoin = 'miter';
        g.strokeStyle = '#4b4aa6'; g.lineWidth = 6; yol(); g.strokeStyle = '#8fa8ff'; g.lineWidth = 4; yol(); g.strokeStyle = '#ffffff'; g.lineWidth = 2; yol();
        g.fillStyle = '#e4ecff'; e.yol.forEach(([x, y], j) => { if (j) { const z = 6 + Math.round(4 * (1 - k)); g.fillRect(Math.round(x - z / 2), Math.round(y - z / 2), z, z); } });
        g.globalAlpha = 1;
      }
      else if (e.tip === 'krater') {
        const a = k < 0.7 ? 1 : (1 - k) / 0.3; g.globalAlpha = a; const x = Math.round(e.x), y = Math.round(e.y), R = Math.round(e.r * 0.8);
        g.fillStyle = '#1d140f'; g.fillRect(x - R, y - Math.round(R * 0.35), 2 * R, Math.round(R * 0.7)); g.fillRect(x - Math.round(R * 0.75), y - Math.round(R * 0.5), Math.round(R * 1.5), R);
        g.fillStyle = '#2e2018'; g.fillRect(x - Math.round(R * 0.6), y - Math.round(R * 0.25), Math.round(R * 1.2), Math.round(R * 0.5));
        const sic = Math.max(0, 1 - k * 1.6); if (sic > 0) { g.fillStyle = `rgba(255,110,30,${sic})`; for (let i = 0; i < 9; i++) { const ax = x + Math.round(Math.sin(i * 2.3) * R * 0.8), ay = y + Math.round(Math.cos(i * 1.7) * R * 0.3); g.fillRect(ax, ay, 3, 2); } }
        g.globalAlpha = 1;
      }
      else if (e.tip === 'flas') { g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,240,200,${0.9 * (1 - k)})`; const R = Math.round(e.r * (0.6 + 0.4 * k)); g.fillRect(e.x - R, e.y - R / 2, 2 * R, R); g.fillRect(e.x - R / 2, e.y - R * 0.8, R, R * 1.6); g.fillStyle = `rgba(255,200,120,${0.12 * (1 - k)})`; g.fillRect(0, 0, 384, HH); g.globalCompositeOperation = 'source-over'; }
      else if (e.tip === 'sok') { g.strokeStyle = `rgba(255,220,160,${0.8 * (1 - k)})`; g.lineWidth = 3; g.beginPath(); g.ellipse(e.x, e.y, e.r * (0.2 + 0.8 * k), e.r * (0.2 + 0.8 * k) * 0.45, 0, 0, Math.PI * 2); g.stroke(); }
      else if (e.tip === 'atesAlan') { if (Math.random() < 0.9) for (let i = 0; i < 2; i++) atesEkle(e.x + rs() * e.r * 1.6, e.y + rs() * e.r * 0.6, rs() * 10, -25 - Math.random() * 35, 0.35 + Math.random() * 0.35, 2 + Math.random() * 3 * (1 - k)); }
      else if (e.tip === 'kaya') { if (k < 0.45) { const q = k / 0.45, y = e.y - (1 - q) * 240; if (Math.random() < 0.8) atesEkle(e.x + (1 - q) * 30 + rs() * 6, y - 6, rs() * 10, -20, 0.4, 3, PAL_TOZ, true); g.fillStyle = '#8a8178'; g.strokeStyle = '#3b352f'; g.lineWidth = 2; g.beginPath(); g.arc(e.x + (1 - q) * 30, y, 9, 0, Math.PI * 2); g.fill(); g.stroke(); } else { const q = (k - 0.45) / 0.55; g.fillStyle = `rgba(160,140,110,${0.6 * (1 - q)})`; g.beginPath(); g.arc(e.x, e.y, e.r * (0.5 + 0.7 * q), 0, Math.PI * 2); g.fill(); } }
      else if (e.tip === 'sayi') { const yk = e.y - k * 22, b = e.buyuk ? 13 : 9; g.globalAlpha = k < 0.7 ? 1 : (1 - k) / 0.3; g.font = `bold ${Math.round(b * (k < 0.15 ? 1 + (0.15 - k) * 3 : 1))}px "Pixelify Sans", monospace`; g.textAlign = 'center'; g.strokeStyle = '#000'; g.lineWidth = 3; g.strokeText(e.m, e.x, yk); g.fillStyle = e.buyuk ? '#ffd34a' : '#fff'; g.fillText(e.m, e.x, yk); g.globalAlpha = 1; }
      else if (e.tip === 'parca') { const t = k * e.sure / 1000; for (const q of e.p) { g.fillStyle = q.c; g.globalAlpha = 1 - k; g.fillRect(Math.round(e.x + q.vx * t), Math.round(e.y + q.vy * t + 160 * t * t), 2 * q.b, 2 * q.b); } g.globalAlpha = 1; }
      else if (e.tip === 'para') { const q = k * k, x = e.x0 + (372 - e.x0) * q, y = e.y0 + (8 - e.y0) * q - Math.sin(k * Math.PI) * 40; if (hazir(RES.altin)) { if (window.HD) { g.imageSmoothingEnabled = true; g.drawImage(RES.altin, x - 7, y - 7, 14, 14); g.imageSmoothingEnabled = false; } else g.drawImage(RES.altin, Math.round(x - 5), Math.round(y - 5), 10, 10); } else { g.fillStyle = '#f2c14e'; g.fillRect(x - 3, y - 3, 6, 6); } }
      else if (e.tip === 'konfeti') { const t = k * e.sure / 1000; for (const q of e.p) { const x = q.x + q.vx * t + Math.sin(t * 6 + q.d) * 8, y = q.y + q.vy * t; g.fillStyle = q.c; g.globalAlpha = k > 0.8 ? (1 - k) * 5 : 1; g.fillRect(Math.round(x), Math.round(y), 3, Math.sin(t * 10 + q.d) > 0 ? 3 : 1); } g.globalAlpha = 1; }
      else if (e.tip === 'yanik') { g.fillStyle = `rgba(255,90,20,${0.28 * (1 - k)})`; g.beginPath(); g.arc(e.x, e.y, e.r, 0, Math.PI * 2); g.fill(); }
      else if (e.tip === 'firtina') { g.fillStyle = `rgba(150,220,255,${0.35 * (1 - k)})`; g.fillRect(-EK, 0, TW, HH); }
      else if (e.tip === 'ceset' && hdDusman(e.tur)) { const H = hdDusman(e.tur), w = H.h * H.i.naturalWidth / H.i.naturalHeight; g.save(); g.translate(e.x, e.y); g.scale(e.yon < 0 ? -1 : 1, 1); g.scale(1 + 0.3 * k, 1 - 0.85 * k); g.globalAlpha = 1 - k; if (k < 0.3) g.filter = 'brightness(4) saturate(0)'; g.imageSmoothingEnabled = true; g.drawImage(H.i, -w / 2, -H.h, w, H.h); g.restore(); g.imageSmoothingEnabled = false; }
      else if (e.tip === 'ceset') { const A = animAl(e.tur), D = CK.DUSMAN[e.tur]; if (A && hazir(A.img)) { const olc = D.boss ? 0.9 : e.tur === 'ork' || e.tur === 'kalkan' ? 0.75 : e.tur === 'bolunen' ? 0.92 : 1; g.save(); g.translate(e.x, e.y); g.scale(e.yon < 0 ? -1 : 1, 1); g.scale(1 + 0.3 * k, 1 - 0.85 * k); g.globalAlpha = 1 - k; if (k < 0.3) g.filter = 'brightness(4) saturate(0)'; g.drawImage(A.img, 0, 0, A.w, A.h, -A.w * olc / 2, -A.ayak * olc, A.w * olc, A.h * olc); g.restore(); } }
      else if (e.tip === 'afis') afisCiz(e, k);
      else if (e.tip === 'olu') { g.fillStyle = `rgba(255,255,255,${0.5 * (1 - k)})`; g.beginPath(); g.arc(e.x, e.y - 10, 10 + 10 * k, 0, Math.PI * 2); g.fill(); }
    }
    // düşmekte olan meteorlar (yere inmeden önce)
    if (o.st && o.st.yagmur) for (const m of o.st.yagmur) {
      if (m.kaya || m.vurdu || m.mx == null || m.t > 0.6) continue;
      const q = 1 - Math.max(0, m.t) / 0.6, sx = m.mx + 150 * (1 - q), sy = m.my - 330 * (1 - q);
      g.fillStyle = `rgba(0,0,0,${0.15 + 0.4 * q})`; g.beginPath(); g.ellipse(m.mx, m.my, 5 + 15 * q, 2 + 6 * q, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = `rgba(255,140,60,${0.3 + 0.5 * q})`; g.lineWidth = 1; g.strokeRect(Math.round(m.mx - 16), Math.round(m.my - 7), 32, 14);
      const vM = window.VFX && VFX.hazir(); for (let i = 0; i < (vM ? 1 : 5); i++) if (!vM || Math.random() < 0.5) atesEkle(sx + rs() * 8, sy + rs() * 8, 60 + rs() * 50, -110 + rs() * 50, 0.3 + Math.random() * 0.3, 3 + Math.random() * 4);
      if (Math.random() < 0.5) atesEkle(sx + rs() * 6, sy + rs() * 6, 30, -60, 0.9, 4, ['#6a5a52', '#4a3a36', '#2e2522']);
      if (window.VFX && VFX.hazir()) VFX.meteorDus(g, sx, sy, q, simdi); else meteorTas(sx, sy, 1 + 0.4 * q);
    }
    atesCiz(simdi);
    kirmiziCiz(simdi);
    if (o.st) { const b = o.st.dusman.find(e => e.hp > 0 && CK.DUSMAN[e.tur].boss); if (b) {
      const W = 300, x0 = (HW - 300) / 2, y0 = 14, q = Math.max(0, b.hp / b.hpMax), seg = 30;
      g.fillStyle = '#05070d'; g.fillRect(x0 - 4, y0 - 4, W + 8, 22); g.fillStyle = '#ff5a4a'; g.fillRect(x0 - 4, y0 - 4, W + 8, 2); g.fillRect(x0 - 4, y0 + 16, W + 8, 2);
      g.fillStyle = '#3a0d14'; g.fillRect(x0, y0, W, 12);
      if (b.gosHp == null) b.gosHp = q; b.gosHp += (q - b.gosHp) * 0.06;
      g.fillStyle = '#ffd34a'; g.fillRect(x0, y0, Math.round(W * b.gosHp), 12);
      g.fillStyle = '#d02a3a'; g.fillRect(x0, y0, Math.round(W * q), 12); g.fillStyle = '#ff5a6a'; g.fillRect(x0, y0, Math.round(W * q), 3);
      g.fillStyle = '#05070d'; for (let i = 1; i < seg; i++) g.fillRect(x0 + Math.round(W * i / seg), y0, 1, 12);
      g.font = 'bold 12px "Pixelify Sans", monospace'; g.textAlign = 'center'; g.strokeStyle = '#000'; g.lineWidth = 3; const ad = 'BOSS · ' + CK.DUSMAN[b.tur].ad.toUpperCase();
      g.strokeText(ad, (HW / 2), y0 + 31); g.fillStyle = '#ff8a7a'; g.fillText(ad, (HW / 2), y0 + 31);
    } }
    g.restore();
  }
  function yolCiz() { g.beginPath(); CK.YOL.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
  const KAIDE_BOYALI = { gece: true, yatay: true, yatay_sonbahar: true, yatay_col: true, yatay_kristal: true };   // kule kaideleri harita resmine boyanmış Act'ler
  const OYUN_TEMPO = 0.75;   // bütün oyun saati yavaşlatıldı (düşman da kule de) → denge aynı, oyun daha sakin
  // bacak düzeni: kalça yüksekliği (resmin üstünden oran), bacak dilimleri [x0, x1, faz], adım boyu (yol birimi), salınım açısı
  const BACAK = {   // lunapark canavarları: soytarı cüce, atlıkarınca atı, sirk pehlivanı, dev palyaço, hayalet sunucu
    goblin: { k: 0.68, b: [[0, 0.5, 0], [0.5, 1, Math.PI]], adim: 15, a: 0.40 },
    kurt:   { k: 0.68, b: [[0, 0.29, 0], [0.29, 0.52, Math.PI], [0.75, 1, Math.PI]], adim: 24, a: 0.42 },
    ork:    { k: 0.66, b: [[0, 0.6, 0], [0.6, 1, Math.PI]], adim: 15, a: 0.32 },
    trol:   { k: 0.73, b: [[0, 0.55, 0], [0.55, 1, Math.PI]], adim: 18, a: 0.26 },
    lich:   { k: 0.72, b: [[0, 0.5, 0], [0.5, 1, Math.PI]], adim: 16, a: 0.30 },
  };
  const boyOran = H => Math.max(1.4, H.h * 0.04);
  function bacakliCiz(img, B, w, boy, ph) {
    const hy = -boy + B.k * boy, bac = boy * (1 - B.k);
    g.translate(0, bac * (1 - Math.cos(B.a * Math.abs(Math.sin(ph)))));   // bacak açılınca boy kısalır: gövde iner, ayak yerde kalır
    g.save(); g.beginPath(); g.rect(-w, -boy * 1.5, w * 2, boy * 2);   // gövde: bacak dilimleri hariç (evenodd delik)
    B.b.forEach(([a, b]) => g.rect(-w / 2 + a * w, hy, (b - a) * w, boy));
    g.clip('evenodd'); g.drawImage(img, -w / 2, -boy, w, boy); g.restore();
    B.b.forEach(([a, b, f]) => {
      const sx = a * img.naturalWidth, sw = (b - a) * img.naturalWidth, sy = B.k * img.naturalHeight, sh = img.naturalHeight - sy;
      const s = Math.sin(ph + f), aci = s * B.a, kalk = Math.max(0, -Math.cos(ph + f)) * boy * 0.03;   // öne savrulan ayak hafif kalkar
      g.save(); g.translate(-w / 2 + (a + b) / 2 * w, hy - kalk); g.rotate(aci);
      g.drawImage(img, sx, sy, sw, sh, -(b - a) / 2 * w, 0, (b - a) * w, boy * (1 - B.k)); g.restore();
    });
  }
  function dusmanCiz(e, simdi) {   // yatayda: palyaçonun ağzından karanlıktan çıkar gibi yavaşça belirir
    const bel = window.YATAY && e.s < 36 ? Math.max(0, e.s / 36) : 1;
    if (bel < 1) { g.save(); g.globalAlpha = bel; dusmanCiz0(e, simdi); g.restore(); } else dusmanCiz0(e, simdi);
  }
  function dusmanCiz0(e, simdi) {
    const A = animAl(e.tur), D = CK.DUSMAN[e.tur];
    const olc = D.boss ? 0.9 : e.tur === 'ork' || e.tur === 'kalkan' ? 0.75 : e.tur === 'bolunen' ? 0.92 : 1;
    if (D.sifa) { const p = 0.5 + 0.5 * Math.sin(simdi / 260 + e.id); g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(e.x, e.y - 8, 2, e.x, e.y - 8, 26); gr.addColorStop(0, 'rgba(120,255,150,' + (0.28 + 0.2 * p) + ')'); gr.addColorStop(1, 'rgba(60,200,90,0)'); g.fillStyle = gr; g.beginPath(); g.arc(e.x, e.y - 8, 26, 0, Math.PI * 2); g.fill(); g.restore(); if (Math.random() < 0.25) atesEkle(e.x + rs() * 10, e.y - 6, rs() * 6, -30, 0.6, 2, PAL_YESIL, true); }
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(e.x, e.y, 9 * olc + (D.boss ? 14 : 0), 4, 0, 0, Math.PI * 2); g.fill();
    let ust = e.y - 30;
    const HDS = hdDusman(e.tur);
    if (HDS || (A && hazir(A.img))) {
      const filtre = () => {
        const vur = e.parlaT && simdi - e.parlaT < 90;
        if (vur) { g.filter = 'brightness(3.2) saturate(0)'; g.scale(1.12, 0.88); }
        else if (e.yavas > 0) g.filter = 'hue-rotate(160deg) saturate(1.6) brightness(1.15)';
        else if (e.yanma > 0) g.filter = 'sepia(1) saturate(4) hue-rotate(-20deg)';
        else if (TFILTRE[e.tur]) g.filter = TFILTRE[e.tur];
      };
      let w, boy;
      if (HDS) {   // tek kare: yürürken seker ve hafifçe sallanır; uçanlar süzülür
        const ucan = HDS.b === 'ejder', B = BACAK[HDS.b];
        // yüz: o anki gerçek gidiş yönüne bakar, dönüşte yumuşakça (yarım saniyede) çevrilir
        // kafa yolu takip eder: yolun o anki eğimine göre gövde yatar (yukarı çıkarken kafa yukarı, inerken aşağı), virajda yumuşakça döner
        // ayakta yürüyenler dik kalır (öne düşer gibi yatmaz): yalnız hafifçe yokuşa eğilir, kafası dönüşe önceden döner; ejder uçtuğu için yolun yönüne göre yatar
        { const ileri = D.boss ? 16 : 11, p1 = CK.yolNokta(e.s + ileri), p0 = CK.yolNokta(Math.max(0, e.s - 4)), dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1;
          if (Math.abs(dx) / L > 0.35) e._hy = Math.sign(dx);
          else { const q = CK.yolNokta(e.s + 60)[0] - p1[0]; if (Math.abs(q) > 6) e._hy = Math.sign(q); else if (e._hy == null) e._hy = e.yon || 1; }   // dikey yolda bir sonraki dönüşe bakar
          e._fx = e._fx == null ? e._hy : e._fx + (e._hy - e._fx) * 0.12;
          const egim = ucan ? dy / L * 0.55 : dy / L * (D.boss ? 0.07 : 0.1) + 0.035;   // +0.035: yürürken gövde hafif öne
          e._eg = e._eg == null ? egim : e._eg + (egim - e._eg) * 0.1; }
        // adım fazı katedilen yola bağlı: ayak kaymaz, yavaşlayınca adımlar da yavaşlar
        const ph = B ? e.s / B.adim * Math.PI * 2 + e.id * 1.7 : simdi / 105 + e.id * 1.7;
        const zip = ucan ? 4 + Math.sin(ph * 0.45) * 3 : Math.abs(Math.cos(ph)) * (B ? 0.8 : 2.6), egik = ucan ? Math.sin(ph * 0.45) * 0.03 : Math.sin(ph) * 0.035;
        boy = HDS.h; w = boy * HDS.i.naturalWidth / HDS.i.naturalHeight;
        const fx = Math.abs(e._fx) < 0.12 ? 0.12 * Math.sign(e._fx || 1) : e._fx;
        g.save(); g.translate(e.x, e.y - zip); g.scale(fx, 1); g.translate(0, -boy * 0.45); g.rotate(egik + (e._eg || 0)); g.translate(0, boy * 0.45);
        filtre(); g.imageSmoothingEnabled = true;
        if (B) bacakliCiz(HDS.i, B, w, boy, ph);
        else if (ucan) {   // ejder: kanatlar (resmin üst kısmı) gövdeden ayrı çırpar
          const I = HDS.i, kk = 0.42, cir = Math.sin(simdi / 130 + e.id), sy = 0.72 + 0.28 * cir;
          g.drawImage(I, 0, I.naturalHeight * kk, I.naturalWidth, I.naturalHeight * (1 - kk), -w / 2, -boy * (1 - kk), w, boy * (1 - kk));
          g.save(); g.translate(0, -boy * (1 - kk)); g.scale(1, sy);
          g.drawImage(I, 0, 0, I.naturalWidth, I.naturalHeight * kk + 1, -w / 2, -boy * kk, w, boy * kk + 1); g.restore();
        } else g.drawImage(HDS.i, -w / 2, -boy, w, boy);
        g.restore(); g.imageSmoothingEnabled = false;
        boy += zip;
      } else {
        const kare = Math.floor(simdi / (e.yavas > 0 ? 160 : 80) + e.id * 3) % A.n; w = A.w * olc; const h = A.h * olc;
        g.save(); g.translate(e.x, e.y); if (e.yon < 0) g.scale(-1, 1); filtre();
        g.drawImage(A.img, kare * A.w, 0, A.w, A.h, -w / 2, -A.ayak * olc, w, h);
        g.restore(); boy = A.ayak * olc;
      }
      ust = e.y - boy - 4;
      if (e.kalkan > 0) {   // buz kalkanı: yarı saydam parlayan kabuk
        const k = e.kalkan / e.kalkanMax, cy = e.y - boy * 0.5, rx = w * 0.42, ry = boy * 0.62;
        g.save(); g.globalCompositeOperation = 'lighter';
        const gr = g.createRadialGradient(e.x - rx * 0.3, cy - ry * 0.3, 2, e.x, cy, Math.max(rx, ry));
        gr.addColorStop(0, 'rgba(220,250,255,' + (0.18 + 0.25 * k) + ')'); gr.addColorStop(0.7, 'rgba(110,200,255,' + (0.1 + 0.15 * k) + ')'); gr.addColorStop(1, 'rgba(80,170,255,0)');
        g.fillStyle = gr; g.beginPath(); g.ellipse(e.x, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = 'rgba(190,240,255,' + (0.35 + 0.4 * k) + ')'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(e.x, cy, rx, ry, 0, -2.6 + simdi / 900 % 6.28, -1.2 + simdi / 900 % 6.28); g.stroke();
        g.restore();
      }
    } else { g.fillStyle = '#c33'; g.fillRect(e.x - 6, e.y - 16, 12, 16); }
    if (e.yanma > 0 && Math.random() < 0.7) atesEkle(e.x + rs() * 12 * olc, e.y - 4 - Math.random() * 18 * olc, rs() * 8, -25 - Math.random() * 30, 0.25 + Math.random() * 0.25, 2 + Math.random() * 3);
    const bw = D.boss ? 40 : 18;
    g.fillStyle = '#000a'; g.fillRect(e.x - bw / 2, ust - 3, bw, 3);
    g.fillStyle = e.yanma > 0 ? '#ff9a3a' : '#e5534b'; g.fillRect(e.x - bw / 2, ust - 3, bw * Math.max(0, e.hp / e.hpMax), 3);
    if (e.kalkan > 0) { g.fillStyle = '#000a'; g.fillRect(e.x - bw / 2, ust - 7, bw, 3); g.fillStyle = '#8fe4ff'; g.fillRect(e.x - bw / 2, ust - 7, bw * e.kalkan / e.kalkanMax, 3); }
  }

  // ---------- çark çizimi ----------
  const CR = 300, CM = 300;
  let bantAci = 0, carkAlev = [], carkAlevT = 0; // göbek taşının baskın rengi (her Act taşı değişince yeniden ölçülür)
  let tasRenkC = null, tasRenkSrc = '';
  function tasRenk() {
    const i = RES.zumrut; if (!hazir(i)) return [90, 255, 160];
    if (tasRenkSrc !== i.src) { tasRenkSrc = i.src; try { const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'); x.drawImage(i, 0, 0, 16, 16); const d = x.getImageData(0, 0, 16, 16).data; let r = 0, g2 = 0, b = 0, w = 0; for (let k = 0; k < d.length; k += 4) { const a = d[k + 3] / 255, m = Math.max(d[k], d[k + 1], d[k + 2]) / 255 * a; r += d[k] * m; g2 += d[k + 1] * m; b += d[k + 2] * m; w += m; } const s2 = 255 / Math.max(1, Math.max(r, g2, b) / Math.max(w, 1e-6)); tasRenkC = [r, g2, b].map(v => Math.round(Math.min(255, v / Math.max(w, 1e-6) * s2))); } catch (e) { tasRenkC = [255, 80, 90]; } }
    return tasRenkC;
  }
  // bilgisayar: çark halkası vektör çizim — altın dış halka + perçinler, dönen bordo rün bandı, altın iç kenar (taş yok)
  const RUN = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
  const BANT = (location.search.match(/[?&]bant=([abcde])/) || [])[1] || localStorage.getItem('ck_bant') || 'e';
  function hdDolap(don, simdi, cd) {   // dönme dolap: çelik kafes jant, kovalayan ampuller, hep dik duran kabinler, destek ayakları
    cg.save();
    // destek ayakları (dilimlerin dışında kalan kısım)
    cg.save(); cg.beginPath(); cg.rect(0, 0, 600, 600); cg.arc(CM, CM, 180, 0, 6.283); cg.clip('evenodd');
    for (const s of [-1, 1]) {
      const ag = cg.createLinearGradient(CM, CM, CM + s * 160, 600); ag.addColorStop(0, '#5a5f6e'); ag.addColorStop(1, '#22252e');
      cg.strokeStyle = ag; cg.lineWidth = 16; cg.lineCap = 'round'; cg.beginPath(); cg.moveTo(CM + s * 6, CM); cg.lineTo(CM + s * 150, 610); cg.stroke();
      cg.strokeStyle = 'rgba(242,193,78,.55)'; cg.lineWidth = 2; cg.beginPath(); cg.moveTo(CM + s * 12, CM); cg.lineTo(CM + s * 157, 610); cg.stroke();
      cg.strokeStyle = '#3a3e4a'; cg.lineWidth = 3; for (let k = 0; k < 6; k++) { const t0 = 0.45 + k * 0.09, t1 = t0 + 0.09; cg.beginPath(); cg.moveTo(CM + s * 6 + s * 144 * t0 - s * 7, CM + (310 - CM) * 0 + (610 - CM) * t0); cg.lineTo(CM + s * 6 + s * 144 * t1 + s * 7, CM + (610 - CM) * t1); cg.stroke(); }
    }
    cg.strokeStyle = '#2e323c'; cg.lineWidth = 7; for (const y of [520, 580]) { const t = (y - CM) / (610 - CM), dx = 6 + 144 * t; cg.beginPath(); cg.moveTo(CM - dx, y); cg.lineTo(CM + dx, y); cg.stroke(); }
    cg.restore();
    const R1 = 188, R2 = 240, isil = cd ? 1 : 0.6 + 0.3 * Math.sin(simdi / 450);
    if (hazir(RES.cark_jant)) {   // resim jant (ComfyUI): döner; üstünde ampul ışıkları kovalar
      cg.beginPath(); cg.arc(CM, CM, R2 + 4, 0, 6.283); cg.arc(CM, CM, R1 - 6, 6.283, 0, true); cg.fillStyle = 'rgba(10,4,12,.55)'; cg.fill();
      cg.translate(CM, CM); cg.rotate(-don); const JS = 528; cg.drawImage(RES.cark_jant, -JS / 2, -JS / 2, JS, JS);
      const N = 40, adim = Math.floor(simdi / (cd ? 55 : 170)), bek = o.st && o.st.cark && o.st.cark.durum === 'bekle', hepsi = bek && Math.floor(simdi / 160) % 2 === 0;
      cg.globalCompositeOperation = 'lighter';
      for (const [r, kay] of [[188, 0], [229, 0.5]]) for (let i = 0; i < N; i++) { const on = bek ? hepsi : (i + adim) % 5 < 2; if (!on) continue;
        const a = (i + kay) / N * 6.283, x = Math.cos(a) * r, y = Math.sin(a) * r, hg = cg.createRadialGradient(x, y, 0, x, y, 16);
        hg.addColorStop(0, `rgba(255,236,170,${0.75 * isil})`); hg.addColorStop(1, 'rgba(255,140,40,0)'); cg.fillStyle = hg; cg.fillRect(x - 16, y - 16, 32, 32); }
      cg.globalCompositeOperation = 'source-over';
    } else {
    // kafes zemini
    cg.beginPath(); cg.arc(CM, CM, R2 + 4, 0, 6.283); cg.arc(CM, CM, R1, 6.283, 0, true); cg.fillStyle = 'rgba(18,8,20,.88)'; cg.fill();
    cg.translate(CM, CM); cg.rotate(-don);
    // çapraz kafes çubukları
    const N = 48, altinC = cg.createRadialGradient(0, 0, R1, 0, 0, R2); altinC.addColorStop(0, '#a8681a'); altinC.addColorStop(0.5, '#ffe7a0'); altinC.addColorStop(1, '#a8681a');
    cg.strokeStyle = altinC; cg.lineWidth = 3;
    cg.beginPath(); for (let i = 0; i <= N; i++) { const a = i / N * 6.283, r = i % 2 ? R2 - 4 : R1 + 4; i ? cg.lineTo(Math.cos(a) * r, Math.sin(a) * r) : cg.moveTo(Math.cos(a) * r, Math.sin(a) * r); } cg.stroke();
    cg.lineWidth = 2; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; cg.beginPath(); cg.moveTo(Math.cos(a) * R1, Math.sin(a) * R1); cg.lineTo(Math.cos(a) * R2, Math.sin(a) * R2); cg.stroke(); }
    for (const r of [R1 + 2, R2]) { cg.strokeStyle = '#2a1406'; cg.lineWidth = 8; cg.beginPath(); cg.arc(0, 0, r, 0, 6.283); cg.stroke(); cg.strokeStyle = altinC; cg.lineWidth = 5; cg.beginPath(); cg.arc(0, 0, r, 0, 6.283); cg.stroke(); }
    // kafes ampulleri: dış ve iç çemberde kovalar
    const adim = Math.floor(simdi / (cd ? 55 : 170)), bek = o.st && o.st.cark && o.st.cark.durum === 'bekle', hepsi = bek && Math.floor(simdi / 160) % 2 === 0;
    for (let i = 0; i < N; i++) { const a = i / N * 6.283, r = i % 2 ? R2 - 4 : R1 + 4, x = Math.cos(a) * r, y = Math.sin(a) * r, on = bek ? hepsi : (i + adim) % 4 < 2;
      cg.fillStyle = on ? '#fff6d0' : '#5a3a18'; cg.beginPath(); cg.arc(x, y, on ? 5 : 4, 0, 6.283); cg.fill();
      if (on) { cg.save(); cg.globalCompositeOperation = 'lighter'; const hg = cg.createRadialGradient(x, y, 0, x, y, 18); hg.addColorStop(0, `rgba(255,220,130,${0.8 * isil})`); hg.addColorStop(1, 'rgba(255,120,30,0)'); cg.fillStyle = hg; cg.fillRect(x - 18, y - 18, 36, 36); cg.restore(); } }
    }
    cg.setTransform(1.6, 0, 0, 1.6, 0, 0);
    // kabinler: jantta asılı, hep dik
    const RENKK = ['#d8283a', '#f2c14e', '#22a89a', '#8a3ac8', '#ff7a2a', '#3a7ad8'];
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * 6.283 - don, px = CM + Math.cos(a) * R2, py = CM + Math.sin(a) * R2, sal = Math.sin(simdi / 520 + i * 1.7) * (cd ? 0.16 : 0.06);
      cg.save(); cg.translate(px, py); cg.rotate(sal);
      if (hazir(RES.cark_kabin)) { const K = RES.cark_kabin, kw = 26, kh = kw * K.naturalHeight / K.naturalWidth; cg.shadowColor = 'rgba(0,0,0,.6)'; cg.shadowBlur = 6; cg.shadowOffsetY = 3; cg.drawImage(K, -kw / 2, -3, kw, kh); cg.restore(); continue; }
      cg.strokeStyle = '#c9a24a'; cg.lineWidth = 2.5; cg.beginPath(); cg.moveTo(0, 0); cg.lineTo(0, 10); cg.stroke();
      cg.fillStyle = '#f2c14e'; cg.beginPath(); cg.arc(0, 0, 3.5, 0, 6.283); cg.fill();
      const c = RENKK[i % RENKK.length];
      cg.shadowColor = 'rgba(0,0,0,.6)'; cg.shadowBlur = 6; cg.shadowOffsetY = 3;
      cg.fillStyle = c; cg.beginPath(); cg.moveTo(-15, 14); cg.quadraticCurveTo(0, 2, 15, 14); cg.closePath(); cg.fill();   // çatı
      cg.shadowColor = 'transparent';
      const bgk = cg.createLinearGradient(-14, 0, 14, 0); bgk.addColorStop(0, c); bgk.addColorStop(0.45, '#ffffff55'); bgk.addColorStop(0.5, c); bgk.addColorStop(1, '#00000055');
      cg.fillStyle = c; cg.beginPath(); cg.roundRect ? cg.roundRect(-13, 14, 26, 22, 5) : cg.rect(-13, 14, 26, 22); cg.fill(); cg.fillStyle = bgk; cg.fill();
      cg.fillStyle = `rgba(255,236,170,${0.55 + 0.4 * isil})`; cg.fillRect(-9, 18, 18, 8);
      cg.strokeStyle = '#f2c14e'; cg.lineWidth = 1.5; cg.strokeRect(-9, 18, 18, 8); cg.beginPath(); cg.moveTo(0, 18); cg.lineTo(0, 26); cg.stroke();
      cg.fillStyle = '#f2c14e'; cg.fillRect(-14, 33, 28, 3);
      cg.restore();
    }
    cg.restore();
  }
  function hdHalka(don, simdi, cd) {
    if (BANT === 'e') { hdDolap(don, simdi, cd); return; }
    const [tr, tg, tb] = tasRenk(), koyu = `rgb(${(tr * 0.32) | 0},${(tg * 0.18) | 0},${(tb * 0.2) | 0})`, orta = `rgb(${(tr * 0.55) | 0},${(tg * 0.28) | 0},${(tb * 0.3) | 0})`;
    const halka = (r0, r1, dolgu) => { cg.beginPath(); cg.arc(CM, CM, r1, 0, 6.283); cg.arc(CM, CM, r0, 6.283, 0, true); cg.fillStyle = dolgu; cg.fill(); };
    const altin = (r0, r1) => { const g = cg.createRadialGradient(CM, CM, r0, CM, CM, r1); g.addColorStop(0, '#5a3408'); g.addColorStop(0.18, '#c98a22'); g.addColorStop(0.45, '#ffe7a0'); g.addColorStop(0.62, '#f2c14e'); g.addColorStop(0.85, '#a8681a'); g.addColorStop(1, '#3a2006'); return g; };
    cg.save();
    // gölge
    cg.shadowColor = 'rgba(0,0,0,.7)'; cg.shadowBlur = 18; cg.shadowOffsetY = 6; halka(176, 294, '#1a0a08'); cg.shadowColor = 'transparent';
    // çark bandı (döner) — BANT seçeneği: a kırmızı-altın, b mor kadife, c siyah marquee, d kırmızı-krem
    cg.translate(CM, CM); cg.rotate(-don);
    const BP = { a: [['#4a0610', '#a8121f', '#4a0610'], ['#5a3a08', '#d9a23a', '#5a3a08']], b: [['#1e0830', '#4a1a6e', '#1e0830'], ['#2a0c40', '#5e2486', '#2a0c40']],
      c: [['#0a0606', '#1c1210', '#0a0606'], ['#0a0606', '#1c1210', '#0a0606']], d: [['#5e0a14', '#c81e2c', '#5e0a14'], ['#8a7458', '#fbeed2', '#8a7458']] }[BANT];
    for (let i = 0; i < 24; i++) { const a0 = i / 24 * 6.283, a1 = (i + 1) / 24 * 6.283; cg.beginPath(); cg.arc(0, 0, 260, a0, a1); cg.arc(0, 0, 186, a1, a0, true); cg.closePath();
      const sg2 = cg.createRadialGradient(0, 0, 186, 0, 0, 260), q = BP[i % 2]; sg2.addColorStop(0, q[0]); sg2.addColorStop(0.5, q[1]); sg2.addColorStop(1, q[2]);
      cg.fillStyle = sg2; cg.fill(); }
    const isil = cd ? 0.95 : 0.55 + 0.25 * Math.sin(simdi / 500);
    const yildiz = (r) => { cg.beginPath(); for (let k = 0; k < 10; k++) { const aa = k / 10 * 6.283 - Math.PI / 2, rr = k % 2 ? r * 0.45 : r; cg.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } cg.closePath(); };
    if (BANT === 'c') {   // iki sıra kovalayan küçük ampul
      const adim = Math.floor(simdi / (cd ? 60 : 160));
      for (const [R, n] of [[205, 48], [241, 60]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283, x = Math.cos(a) * R, y = Math.sin(a) * R, on = (i + adim) % 3 === 0;
        cg.fillStyle = on ? '#fff3c0' : '#6a4a20'; cg.shadowColor = '#ffb040'; cg.shadowBlur = on ? 14 : 0; cg.beginPath(); cg.arc(x, y, on ? 5 : 4, 0, 6.283); cg.fill(); }
      cg.shadowBlur = 0;
      for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * 6.283; cg.save(); cg.rotate(a + Math.PI / 2); cg.translate(0, -223); cg.shadowColor = '#ffb040'; cg.shadowBlur = 10 * isil;
        const yg = cg.createLinearGradient(-10, -10, 10, 10); yg.addColorStop(0, '#fff6c8'); yg.addColorStop(0.5, '#f2c14e'); yg.addColorStop(1, '#a8681a'); cg.fillStyle = yg; yildiz(11); cg.fill(); cg.restore(); }
    } else for (let i = 0; i < 24; i++) { const a = (i + 0.5) / 24 * 6.283; cg.save(); cg.rotate(a + Math.PI / 2); cg.translate(0, -223);
      if (BANT === 'b' && i % 2) { cg.fillStyle = '#fff3c0'; cg.shadowColor = '#ffb040'; cg.shadowBlur = 14 * isil; cg.beginPath(); cg.arc(0, 0, 6, 0, 6.283); cg.fill(); cg.restore(); continue; }
      cg.fillStyle = 'rgba(0,0,0,.45)'; cg.save(); cg.translate(1.5, 2); yildiz(13); cg.fill(); cg.restore();
      cg.shadowColor = '#ffb040'; cg.shadowBlur = 12 * isil; const yg = cg.createLinearGradient(-12, -12, 12, 12);
      if (BANT === 'a' && i % 2 === 0) { yg.addColorStop(0, '#ffffff'); yg.addColorStop(1, '#ffd0a0'); } else { yg.addColorStop(0, '#fff6c8'); yg.addColorStop(0.5, '#f2c14e'); yg.addColorStop(1, '#a8681a'); }
      cg.fillStyle = yg; yildiz(13); cg.fill(); cg.shadowBlur = 0; cg.strokeStyle = 'rgba(70,30,4,.8)'; cg.lineWidth = 1.2; cg.stroke(); cg.restore(); }
    cg.setTransform(1.6, 0, 0, 1.6, 0, 0);
    // iç ve dış altın kenarlar (sabit)
    halka(174, 188, altin(174, 188)); halka(258, 294, altin(258, 294));
    cg.strokeStyle = 'rgba(40,20,4,.9)'; cg.lineWidth = 2; for (const r of [174, 188, 258, 294]) { cg.beginPath(); cg.arc(CM, CM, r, 0, 6.283); cg.stroke(); }
    // dış halkada yuvarlak perçinler
    for (let i = 0; i < 72; i++) { if (i % 2) continue; const a = i / 72 * 6.283 + 0.0436, x = CM + Math.cos(a) * 266, y = CM + Math.sin(a) * 266, pg = cg.createRadialGradient(x - 1, y - 1, 0.3, x, y, 3.2); pg.addColorStop(0, '#fff6d0'); pg.addColorStop(1, '#7a4a10'); cg.fillStyle = pg; cg.beginPath(); cg.arc(x, y, 3, 0, 6.283); cg.fill(); }
    // parlama süpürmesi
    cg.globalCompositeOperation = 'lighter'; const sw = simdi / 2600 % 1 * 6.283, sg = cg.createConicGradient ? cg.createConicGradient(sw, CM, CM) : null;
    if (sg) { sg.addColorStop(0, 'rgba(255,240,200,.35)'); sg.addColorStop(0.06, 'rgba(255,240,200,0)'); sg.addColorStop(1, 'rgba(255,240,200,0)'); halka(258, 294, sg); halka(174, 188, sg); }
    cg.restore();
  }
  const GOBEK = (location.search.match(/[?&]gobek=([abcd])/) || [])[1] || localStorage.getItem('ck_gobek') || 'a';
  function hdGobek(st, parl, simdi) {
    cg.save(); cg.translate(CM, CM);
    const daire = (r, f, s, w) => { cg.beginPath(); cg.arc(0, 0, r, 0, 6.283); if (f) { cg.fillStyle = f; cg.fill(); } if (s) { cg.strokeStyle = s; cg.lineWidth = w || 2; cg.stroke(); } };
    const rg = (x, y, r0, r1, dur) => { const g = cg.createRadialGradient(x, y, r0, 0, 0, r1); dur.forEach(([k, c]) => g.addColorStop(k, c)); return g; };
    const altinH = (r0, r1) => { const g = cg.createLinearGradient(-r1, -r1, r1, r1); g.addColorStop(0, '#fff0b8'); g.addColorStop(0.3, '#f2c14e'); g.addColorStop(0.65, '#a8681a'); g.addColorStop(1, '#4a2a06'); cg.beginPath(); cg.arc(0, 0, r1, 0, 6.283); cg.arc(0, 0, r0, 6.283, 0, true); cg.fillStyle = g; cg.fill(); };
    const isik = (r, a) => { cg.save(); cg.globalCompositeOperation = 'lighter'; cg.fillStyle = rg(0, 0, 2, r, [[0, `rgba(255,230,160,${a})`], [1, 'rgba(255,120,40,0)']]); daire(r); cg.fill(); cg.restore(); };
    cg.shadowColor = 'rgba(0,0,0,.75)'; cg.shadowBlur = 14; cg.shadowOffsetY = 5;
    if (st === 'a') {   // büyük lunapark lambası, altın tırtıklı çerçeve
      isik(120, 0.35 * parl);
      cg.beginPath(); for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283, r = i % 2 ? 50 : 56; cg.lineTo(Math.cos(a) * r, Math.sin(a) * r); } cg.closePath(); cg.fillStyle = '#c98a22'; cg.fill(); cg.shadowColor = 'transparent';
      altinH(38, 52); daire(38, '#2a1406');
      daire(33, rg(-9, -11, 2, 34, [[0, '#ffffff'], [0.3, `rgba(255,244,190,1)`], [0.75, '#ffb24a'], [1, '#c0501a']]));
      isik(70 + 24 * parl, 0.8 * parl);
      cg.fillStyle = 'rgba(255,255,255,.9)'; cg.beginPath(); cg.ellipse(-11, -13, 9, 5, -0.7, 0, 6.283); cg.fill();
    } else if (st === 'b') {   // altın madalya, ortasında W
      isik(110, 0.25 * parl);
      daire(56, rg(-16, -18, 4, 58, [[0, '#fff2c0'], [0.45, '#e9b24a'], [1, '#7a4a10']]), '#3a2006', 3); cg.shadowColor = 'transparent';
      daire(46, null, 'rgba(90,50,8,.8)', 2); for (let i = 0; i < 36; i++) { const a = i / 36 * 6.283; cg.fillStyle = '#7a4a10'; cg.beginPath(); cg.arc(Math.cos(a) * 51, Math.sin(a) * 51, 1.6, 0, 6.283); cg.fill(); }
      cg.font = '700 54px "Cinzel","Palatino Linotype",Georgia,serif'; cg.textAlign = 'center'; cg.textBaseline = 'middle';
      cg.fillStyle = '#5a3408'; cg.fillText('W', 2, 5); cg.fillStyle = rg(-8, -10, 2, 40, [[0, '#fff8d8'], [1, '#c98a22']]); cg.fillText('W', 0, 2);
      cg.save(); cg.globalCompositeOperation = 'lighter'; const sw = (simdi / 1800) % 1, gx = -60 + sw * 120; const lg = cg.createLinearGradient(gx - 20, -40, gx + 20, 40); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, `rgba(255,250,220,${0.35 * parl})`); lg.addColorStop(1, 'rgba(255,255,255,0)'); cg.fillStyle = lg; daire(56); cg.fill(); cg.restore();
    } else if (st === 'c') {   // bordo kadife kubbe + altın taç
      isik(110, 0.25 * parl);
      altinH(48, 60); cg.shadowColor = 'transparent';
      daire(48, rg(-14, -18, 4, 50, [[0, '#d04a4a'], [0.5, '#8e1b24'], [1, '#3a0610']]));
      cg.save(); cg.scale(1.05, 1.05); cg.translate(0, 4); cg.beginPath(); cg.moveTo(-26, 12); cg.lineTo(-30, -14); cg.lineTo(-15, -2); cg.lineTo(0, -22); cg.lineTo(15, -2); cg.lineTo(30, -14); cg.lineTo(26, 12); cg.closePath();
      const tg = cg.createLinearGradient(0, -24, 0, 14); tg.addColorStop(0, '#fff0b8'); tg.addColorStop(1, '#b07418'); cg.fillStyle = tg; cg.fill(); cg.strokeStyle = '#3a2006'; cg.lineWidth = 2; cg.stroke();
      cg.fillRect(-26, 12, 52, 7); cg.strokeRect(-26, 12, 52, 7);
      for (const [x, y] of [[-30, -14], [0, -22], [30, -14]]) { cg.fillStyle = '#fff6d0'; cg.beginPath(); cg.arc(x, y, 3.5, 0, 6.283); cg.fill(); }
      cg.restore(); isik(50 + 18 * parl, 0.35 * parl);
      cg.fillStyle = 'rgba(255,220,220,.35)'; cg.beginPath(); cg.ellipse(-14, -22, 14, 6, -0.5, 0, 6.283); cg.fill();
    } else {   // pusula gülü
      isik(115, 0.3 * parl);
      const ok = (R, w, don, c1, c2) => { for (let i = 0; i < 4; i++) { const a = don + i * Math.PI / 2; cg.save(); cg.rotate(a); cg.beginPath(); cg.moveTo(0, -R); cg.lineTo(w, 0); cg.lineTo(0, 0); cg.closePath(); cg.fillStyle = c1; cg.fill(); cg.beginPath(); cg.moveTo(0, -R); cg.lineTo(-w, 0); cg.lineTo(0, 0); cg.closePath(); cg.fillStyle = c2; cg.fill(); cg.restore(); } };
      const d = simdi / 12000;
      ok(48, 12, Math.PI / 4 + d, '#8e1b24', '#5a0f18'); cg.shadowColor = 'transparent';
      ok(66, 15, d, '#ffe7a0', '#c98a22');
      daire(18, rg(-5, -6, 1, 20, [[0, '#fff6d0'], [1, '#a8681a']]), '#3a2006', 2.5);
      daire(8, rg(-2, -2, 1, 9, [[0, '#ffffff'], [1, '#ff8a2a']])); isik(40 + 16 * parl, 0.7 * parl);
    }
    cg.restore();
  }
  const carkOk = { a: 0, v: 0, acc: 0, onceki: 0, son: 0, t: 0 };
  function carkCiz(simdi) {
    const n = o.cark.length, aci = o.st ? o.st.cark.aci : (o.carkAci || 0);
    if (window.HD) { cg.setTransform(1.6, 0, 0, 1.6, 0, 0); cg.imageSmoothingEnabled = true; }   // bilgisayar: çark 960 px, yumuşak HD
    else { cg.setTransform(1 / 3, 0, 0, 1 / 3, 0, 0); cg.imageSmoothingEnabled = false; }   // telefon: 200 px piksel görünüm
    cg.clearRect(0, 0, 600, 600);
    const ic = 174;   // dilimler alev halkasının iç boşluğuna oturur
    cg.fillStyle = '#0a0d1a'; cg.beginPath(); cg.arc(CM, CM, ic + 6, 0, Math.PI * 2); cg.fill();
    const parla = o.st && o.st.cark.durum === 'bekle' ? o.st.cark.sonuc && o.st.cark.sonuc.dilim : -1;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n - aci) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / n - aci) * Math.PI * 2 - Math.PI / 2;
      const tur = o.cark[i];
      cg.fillStyle = RENK[tur]; cg.beginPath(); cg.moveTo(CM, CM); cg.arc(CM, CM, ic, a0, a1); cg.closePath(); cg.fill();
      if (window.HD) { cg.save(); cg.clip();   // boyalı derinlik: dönen kadife doku + merkezden kenara ışık
        if (hazir(RES.cark_doku)) { cg.globalCompositeOperation = 'overlay'; cg.globalAlpha = 0.75; cg.translate(CM, CM); cg.rotate(-aci * Math.PI * 2); cg.drawImage(RES.cark_doku, -ic, -ic, ic * 2, ic * 2); cg.setTransform(1.6, 0, 0, 1.6, 0, 0); cg.globalAlpha = 1; }
        cg.globalCompositeOperation = 'source-over'; const dg = cg.createRadialGradient(CM, CM - 30, 20, CM, CM, ic); dg.addColorStop(0, 'rgba(255,240,210,.22)'); dg.addColorStop(0.55, 'rgba(0,0,0,0)'); dg.addColorStop(1, 'rgba(10,0,10,.5)'); cg.fillStyle = dg; cg.fillRect(CM - ic, CM - ic, ic * 2, ic * 2);
        cg.restore(); }
      if (o.st && o.st.aktif && ((o.st.aktif[tur] && o.st.aktif[tur].t > 0))) { cg.fillStyle = `rgba(255,240,180,${0.12 + 0.08 * Math.sin(simdi / 120)})`; cg.fill(); }
      if (i === parla) { cg.fillStyle = `rgba(255,255,220,${0.25 + 0.2 * Math.sin(simdi / 80)})`; cg.fill(); }
      if (silModu || (secTeklif != null && o.cark.length >= CK.dilimMax(o))) { cg.fillStyle = 'rgba(0,0,0,.0)'; }
      // sadece simge (yazı yok), dik durur
      const am = (a0 + a1) / 2, r = ic * 0.6;
      const img = tur === 'altin' ? RES.altin : tur === 'bos' ? null : tur === 'hepsi' ? RES.b_hepsi : CK.DILIM[tur] && CK.DILIM[tur].buyu ? RES['b_' + tur] : RES['kule_' + tur];
      const kut = Math.min(150, 2 * r * Math.sin(Math.PI / n) * 0.9, ic * 0.62);
      if (img && hazir(img)) { const k = Math.min(kut / img.naturalWidth, kut / img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k; cg.imageSmoothingEnabled = !!window.HD; cg.drawImage(img, CM + Math.cos(am) * r - w / 2, CM + Math.sin(am) * r - h / 2, w, h); cg.imageSmoothingEnabled = false; }
    }
    // dilim sınırları: altın ışık çizgileri (nabız gibi atar, üzerlerinde ışık akar)
    { const nab = 0.6 + 0.4 * Math.sin(simdi / 380);
      const cizgi = (w, renk, al) => { cg.globalAlpha = al; cg.strokeStyle = renk; cg.lineWidth = w; cg.beginPath();
        for (let i = 0; i < n; i++) { const a = (i / n - aci) * Math.PI * 2 - Math.PI / 2; cg.moveTo(CM + Math.cos(a) * 40, CM + Math.sin(a) * 40); cg.lineTo(CM + Math.cos(a) * ic, CM + Math.sin(a) * ic); }
        cg.moveTo(CM + ic, CM); cg.arc(CM, CM, ic, 0, Math.PI * 2); cg.stroke(); };
      cg.save(); cg.lineCap = 'square';
      cizgi(15, '#24170a', 1);
      cg.globalCompositeOperation = 'lighter';
      cizgi(11, '#8a5a14', 0.55 * nab); cizgi(6, '#f2c14e', 0.7 * nab); cizgi(2.5, '#fff4d0', 0.9);
      for (let i = 0; i < n; i++) { const a = (i / n - aci) * Math.PI * 2 - Math.PI / 2, q = ((simdi / 900 + i * 0.37) % 1), rr = 44 + q * (ic - 44), x = Math.round((CM + Math.cos(a) * rr) / 3) * 3, y = Math.round((CM + Math.sin(a) * rr) / 3) * 3;
        cg.globalAlpha = Math.sin(q * Math.PI); if (window.HD) { const gx = CM + Math.cos(a) * rr, gy = CM + Math.sin(a) * rr, gq = cg.createRadialGradient(gx, gy, 0, gx, gy, 13); gq.addColorStop(0, '#ffffff'); gq.addColorStop(0.35, '#ffd97a'); gq.addColorStop(1, 'rgba(255,170,60,0)'); cg.fillStyle = gq; cg.beginPath(); cg.arc(gx, gy, 13, 0, 6.283); cg.fill(); } else { cg.fillStyle = '#ffd97a'; cg.fillRect(x - 9, y - 9, 18, 18); cg.fillStyle = '#ffffff'; cg.fillRect(x - 4.5, y - 4.5, 9, 9); } }
      cg.restore(); }
    // ekleme/silme göstergeleri (dükkân)
    if (secTeklif != null || silModu) {
      for (let i = 0; i < n; i++) {
        const a = (i / n - aci) * Math.PI * 2 - Math.PI / 2;
        if (secTeklif != null && o.cark.length < CK.dilimMax(o)) { cg.fillStyle = '#57c785'; cg.beginPath(); cg.arc(CM + Math.cos(a) * (ic - 14), CM + Math.sin(a) * (ic - 14), 12, 0, Math.PI * 2); cg.fill(); cg.fillStyle = '#10200f'; cg.font = 'bold 20px "Pixelify Sans", monospace'; cg.textAlign = 'center'; cg.fillText('+', CM + Math.cos(a) * (ic - 14), CM + Math.sin(a) * (ic - 14) + 7); }
      }
    }
    // alev halkası (çerçeve resmi, üstteki alev = iğne)
    if (hazir(RES.cark_bant) && hazir(RES.cark_sabit)) {
      // rün bandı içten içe döner (çark dönerken hızlanır), sabit kısım üstte; mor ışık nabız gibi atar
      const cd = o.st && o.st.cark && o.st.cark.durum === 'don'; window.__carkDon = cd;
      bantAci += (cd ? 0.035 : 0.004); const adim = Math.round(bantAci * 96 / (Math.PI * 2)) * Math.PI * 2 / 96;
      // mavi alevler: sabit kopya + satır satır dalgalanan, yukarı yalazlanan kopya
      if (MAVI_ALEV && hazir(RES.cark_alev)) {
        const A = RES.cark_alev, t = simdi / 1000, hz = cd ? 2.2 : 1;
        cg.drawImage(A, 0, 0, 600, 600);
        for (let y = 0; y < 200; y += 2) {
          const dx = Math.round(Math.sin(t * 5 * hz + y * 0.21) * 1.4 + Math.sin(t * 9 * hz + y * 0.5) * 0.6), dy = -Math.round((0.5 + 0.5 * Math.sin(t * 7 * hz + y * 0.33)) * 1.5);
          cg.drawImage(A, 0, y, 200, 2, dx * 3, (y + dy) * 3, 600, 6);
        }
        cg.save(); cg.globalCompositeOperation = 'lighter'; cg.globalAlpha = 0.15 + 0.25 * (0.5 + 0.5 * Math.sin(t * 11 * hz) * Math.sin(t * 3.7));
        cg.drawImage(A, 0, -3, 600, 600); cg.restore();
        // dışarı doğru kopan mavi alev dilleri
        if (Math.random() < (cd ? 0.9 : 0.45)) { const a = Math.random() * Math.PI * 2; carkAlev.push({ a, r: 280 + Math.random() * 12, v: 40 + Math.random() * 60, t: 0, o: 0.5 + Math.random() * 0.4 }); }
      }
      if (window.HD) hdHalka(bantAci, simdi, cd);   // bilgisayar: vektör halka, taşsız, her çözünürlükte keskin
      else { cg.save(); cg.translate(CM, CM); cg.rotate(-adim); cg.drawImage(RES.cark_bant, -300, -300, 600, 600); cg.restore();
      cg.drawImage(RES.cark_sabit, 0, 0, 600, 600); }
      { const dt = Math.min(0.05, (simdi - (carkAlevT || simdi)) / 1000); carkAlevT = simdi; cg.save(); cg.globalCompositeOperation = 'lighter';
        for (const p of carkAlev) { p.t += dt; p.r += p.v * dt; p.a += 0.15 * dt; const q = p.t / p.o, x = Math.round((CM + Math.cos(p.a) * p.r) / 3) * 3, y = Math.round((CM + Math.sin(p.a) * p.r - p.t * 50) / 3) * 3, z = q < 0.4 ? 9 : q < 0.75 ? 6 : 3;
          cg.globalAlpha = 1 - q; cg.fillStyle = q < 0.3 ? '#e8f6ff' : q < 0.6 ? '#7fb8ff' : '#3a5cff'; cg.fillRect(x - z / 2, y - z / 2, z, z); }
        carkAlev = carkAlev.filter(p => p.t < p.o); cg.restore(); }
      if (!window.HD) { const nab = 0.5 + 0.5 * Math.sin(simdi / 420); cg.save(); cg.globalCompositeOperation = 'lighter'; cg.globalAlpha = 0.12 + 0.22 * nab;
      cg.translate(CM, CM); cg.rotate(-adim); cg.drawImage(RES.cark_bant, -300, -300, 600, 600); cg.restore(); }
      // halka boyunca dolaşan mor kıvılcımlar
      cg.save(); cg.globalCompositeOperation = 'lighter';
      if (window.HD) {   // lunapark ampulleri: dış halkada sırayla koşar; dönerken hızlanır, sonuç gelince hepsi birlikte yanıp söner
        const NB = 36, RB = 286, bek = o.st && o.st.cark && o.st.cark.durum === 'bekle', hz = cd ? 22 : 5, adimB = Math.floor(simdi / 1000 * hz), hepsi = bek && Math.floor(simdi / 160) % 2 === 0;
        for (let i = 0; i < (BANT === 'e' ? 0 : NB); i++) {
          const a = i / NB * Math.PI * 2 - Math.PI / 2, x = CM + Math.cos(a) * RB, y = CM + Math.sin(a) * RB;
          const yan = bek ? hepsi : ((i + adimB) % 4 === 0 || (!cd && (i - adimB + 400) % 10 === 0));
          cg.globalCompositeOperation = 'source-over'; cg.globalAlpha = 1;
          cg.fillStyle = '#1a0a05'; cg.beginPath(); cg.arc(x, y, 10, 0, 6.283); cg.fill();
          const bg = cg.createRadialGradient(x - 2, y - 2, 0.5, x, y, 8); if (yan) { bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.4, '#fff0a8'); bg.addColorStop(1, '#ff9a2a'); } else { bg.addColorStop(0, '#8a5a2a'); bg.addColorStop(1, '#3a1e0c'); }
          cg.fillStyle = bg; cg.beginPath(); cg.arc(x, y, 7.5, 0, 6.283); cg.fill();
          if (yan) { cg.globalCompositeOperation = 'lighter'; const hg = cg.createRadialGradient(x, y, 0, x, y, 26); hg.addColorStop(0, 'rgba(255,220,130,.75)'); hg.addColorStop(0.4, 'rgba(255,150,50,.28)'); hg.addColorStop(1, 'rgba(255,90,20,0)'); cg.fillStyle = hg; cg.beginPath(); cg.arc(x, y, 26, 0, 6.283); cg.fill(); }
        }
        cg.globalCompositeOperation = 'source-over';
      } else for (let i = 0; i < 14; i++) { const a = simdi / (1400 + i * 90) * (i % 2 ? 1 : -1) + i * 0.45, rr = 236 + Math.sin(simdi / 300 + i) * 22, x = Math.round(CM + Math.cos(a) * rr), y = Math.round(CM + Math.sin(a) * rr), p = 0.5 + 0.5 * Math.sin(simdi / 160 + i * 2);
        cg.globalAlpha = p * 0.5; cg.fillStyle = '#3fd0e0'; cg.fillRect(x - 6, y - 6, 12, 12); cg.globalAlpha = p; cg.fillStyle = '#dcfaff'; cg.fillRect(x - 3, y - 3, 6, 6); }
      cg.restore();
    } else if (hazir(RES.cark_halka)) cg.drawImage(RES.cark_halka, 0, 0, 600, 600);
    else { cg.strokeStyle = '#7a3fd0'; cg.lineWidth = 24; cg.beginPath(); cg.arc(CM, CM, ic + 12, 0, Math.PI * 2); cg.stroke(); }
    // ÇİVİLER + OK: her dilim sınırında kenarda altın çivi; tepedeki ok çivilere çarpıp yaylanır
    { const ra = ic + 2, acc = (carkOk.acc += (((aci - carkOk.son) % 1) + 1.5) % 1 - 0.5) , d = acc - carkOk.onceki;
      carkOk.son = aci; carkOk.onceki = acc;
      const vur = Math.floor(acc * n) - Math.floor((acc - d) * n);
      if (vur && Math.abs(d) < 0.3) carkOk.v += Math.sign(d) * Math.min(26, 10 + Math.abs(d) * 900);
      const dt = Math.min(0.05, (simdi - (carkOk.t || simdi)) / 1000); carkOk.t = simdi;
      carkOk.v += (-260 * carkOk.a - 14 * carkOk.v) * dt; carkOk.a = Math.max(-0.7, Math.min(0.7, carkOk.a + carkOk.v * dt));
      for (let i = 0; i < n; i++) { const a = (i / n - aci) * Math.PI * 2 - Math.PI / 2, x = CM + Math.cos(a) * ra, y = CM + Math.sin(a) * ra;
        cg.fillStyle = '#1a0f06'; cg.beginPath(); cg.arc(x + 2, y + 3, 11, 0, 6.283); cg.fill();
        const gr = cg.createRadialGradient(x - 3, y - 4, 1, x, y, 10); gr.addColorStop(0, '#fff6d0'); gr.addColorStop(0.35, '#f2c14e'); gr.addColorStop(1, '#7a4a10');
        cg.fillStyle = gr; cg.beginPath(); cg.arc(x, y, 9.5, 0, 6.283); cg.fill(); cg.strokeStyle = '#2a1806'; cg.lineWidth = 2.5; cg.stroke(); }
      // ok: tepede pim, ucu aşağı (çarkın içine) bakar
      const py = CM - ic - 50, L = 84;
      cg.save(); cg.translate(CM, py); cg.rotate(carkOk.a);
      cg.fillStyle = 'rgba(0,0,0,.55)'; cg.beginPath(); cg.moveTo(-20 + 4, 6); cg.lineTo(20 + 4, 6); cg.lineTo(4, L + 6); cg.closePath(); cg.fill();
      const og = cg.createLinearGradient(-16, 0, 16, 0); og.addColorStop(0, '#8a5a14'); og.addColorStop(0.45, '#ffe08a'); og.addColorStop(0.55, '#f2c14e'); og.addColorStop(1, '#6a3f0c');
      cg.fillStyle = og; cg.beginPath(); cg.moveTo(-21, 0); cg.lineTo(21, 0); cg.lineTo(0, L); cg.closePath(); cg.fill();
      cg.strokeStyle = '#2a1806'; cg.lineWidth = 4; cg.lineJoin = 'round'; cg.stroke();
      if (!window.HD && hazir(RES.zumrut)) { const [tr, tg, tb] = tasRenk(); cg.save(); cg.globalCompositeOperation = 'lighter'; const hg = cg.createRadialGradient(0, 26, 1, 0, 26, 22); hg.addColorStop(0, 'rgba(' + tr + ',' + tg + ',' + tb + ',.55)'); hg.addColorStop(1, 'rgba(0,0,0,0)'); cg.fillStyle = hg; cg.beginPath(); cg.arc(0, 26, 22, 0, 6.283); cg.fill(); cg.restore(); cg.drawImage(RES.zumrut, -16, 10, 32, 32); }
      cg.fillStyle = '#2a1806'; cg.beginPath(); cg.arc(0, 0, 11, 0, 6.283); cg.fill();
      const pg = cg.createRadialGradient(-3, -3, 1, 0, 0, 9); pg.addColorStop(0, '#fff6d0'); pg.addColorStop(1, '#a8741c'); cg.fillStyle = pg; cg.beginPath(); cg.arc(0, 0, 8, 0, 6.283); cg.fill();
      cg.restore(); }
    // göbek
    const durum = o.st ? o.st.cark.durum : '';
    if (window.HD) {   // bilgisayar göbeği: seçilebilir vektör tasarım (?gobek=a|b|c|d)
      const guc = tutT != null ? gucSimdi() : 0, nb = 0.5 + 0.5 * Math.sin(simdi / (durum === 'don' ? 110 : 600)), parl = Math.min(1.4, 0.55 + 0.3 * nb + guc * 0.7 + (durum === 'don' ? 0.3 : 0));
      if (hazir(RES.cark_gobek)) {   // resim göbek (ComfyUI): çarkla döner, gücle parlar
        cg.save(); cg.shadowColor = 'rgba(0,0,0,.7)'; cg.shadowBlur = 14; cg.shadowOffsetY = 4; cg.translate(CM, CM); cg.rotate(-aci * Math.PI * 2); cg.drawImage(RES.cark_gobek, -56, -56, 112, 112); cg.restore();
        cg.save(); cg.globalCompositeOperation = 'lighter'; const hg = cg.createRadialGradient(CM, CM, 2, CM, CM, 40); hg.addColorStop(0, `rgba(255,230,160,${0.55 * parl})`); hg.addColorStop(1, 'rgba(255,140,40,0)'); cg.fillStyle = hg; cg.beginPath(); cg.arc(CM, CM, 40, 0, 6.283); cg.fill(); cg.restore();
      } else hdGobek(GOBEK, parl, simdi);
    } else if (hazir(RES.zumrut)) {
      cg.save(); cg.translate(CM, CM); cg.scale(0.68, 0.68); cg.translate(-CM, -CM);   // zümrüt küçültüldü
      // göbek: içinde ışık yanan zümrüt (basılı tutunca daha parlak, dönerken nabız)
      const guc = tutT != null ? gucSimdi() : 0, nb = 0.5 + 0.5 * Math.sin(simdi / (durum === 'don' ? 120 : 520)), parl = 0.55 + 0.3 * nb + guc * 0.6;
      cg.save(); cg.globalCompositeOperation = 'lighter';
      const hl = cg.createRadialGradient(CM, CM, 10, CM, CM, 96); const [tr, tg, tb] = tasRenk(); hl.addColorStop(0, `rgba(${tr},${tg},${tb},${0.45 * parl})`); hl.addColorStop(0.5, `rgba(${tr >> 1},${tg >> 1},${tb >> 1},${0.18 * parl})`); hl.addColorStop(1, 'rgba(0,0,0,0)');
      cg.fillStyle = hl; cg.beginPath(); cg.arc(CM, CM, 96, 0, Math.PI * 2); cg.fill(); cg.restore();
      cg.fillStyle = '#0b0716'; cg.beginPath(); cg.arc(CM, CM, 54, 0, Math.PI * 2); cg.fill();
      cg.imageSmoothingEnabled = false; cg.drawImage(RES.zumrut, CM - 56, CM - 56, 112, 112);
      cg.save(); cg.globalCompositeOperation = 'lighter';
      const ic2 = cg.createRadialGradient(CM, CM - 4, 2, CM, CM, 34); ic2.addColorStop(0, `rgba(230,255,240,${0.75 * parl})`); ic2.addColorStop(0.4, `rgba(${Math.min(255, tr + 40)},${Math.min(255, tg + 40)},${Math.min(255, tb + 40)},${0.35 * parl})`); ic2.addColorStop(1, 'rgba(0,0,0,0)');
      cg.fillStyle = ic2; cg.beginPath(); cg.arc(CM, CM, 34, 0, Math.PI * 2); cg.fill();
      // dönen yıldız parıltısı
      const ya = simdi / 900, yb = 10 + 8 * nb + guc * 10; cg.globalAlpha = 0.7 + 0.3 * nb; cg.fillStyle = '#eafff2';
      for (let k = 0; k < 4; k++) { const a = ya + k * Math.PI / 2; for (let t = 4; t < yb + 10; t += 4) { const sz = Math.max(2, 6 - t / 5); cg.fillRect(Math.round(CM - 14 + Math.cos(a) * t - sz / 2), Math.round(CM - 16 + Math.sin(a) * t - sz / 2), sz, sz); } }
      cg.fillRect(CM - 18, CM - 20, 8, 8); cg.restore();
      cg.restore();
    } else {
      cg.fillStyle = '#0d1220'; cg.beginPath(); cg.arc(CM, CM, 46, 0, Math.PI * 2); cg.fill();
      cg.fillStyle = '#c9a24a'; cg.beginPath(); cg.arc(CM, CM, 38, 0, Math.PI * 2); cg.fill();
    }
    // güç halkası + nereye duracağı (basılıyken)
    if (o.faz === 'savas' && durum === 'hazir') {
      const p = gucSimdi(), m = CK.gucMesafe(p), a = (m % 1) * Math.PI * 2 - Math.PI / 2;
      if (tutT != null) {
        cg.strokeStyle = `hsl(${120 - p * 120},80%,55%)`; cg.lineWidth = 12; cg.beginPath(); cg.arc(CM, CM, ic - 12, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); cg.stroke();
        const x = CM + Math.cos(a) * (ic - 30), y = CM + Math.sin(a) * (ic - 30);
        cg.save(); cg.translate(x, y); cg.rotate(a + Math.PI / 2);
        cg.fillStyle = '#fff'; cg.strokeStyle = '#000'; cg.lineWidth = 2; cg.beginPath(); cg.moveTo(-14, -10); cg.lineTo(14, -10); cg.lineTo(0, 18); cg.closePath(); cg.fill(); cg.stroke();
        cg.restore();
        // duracağı dilimi parlat
        const w = ((aci + m) % 1 + 1) % 1, i = Math.floor(w * n) % n, a0 = (i / n - aci) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / n - aci) * Math.PI * 2 - Math.PI / 2;
        cg.fillStyle = 'rgba(255,255,255,.22)'; cg.beginPath(); cg.moveTo(CM, CM); cg.arc(CM, CM, ic, a0, a1); cg.closePath(); cg.fill();
        if (m >= 1) { cg.fillStyle = '#fff'; cg.font = 'bold 16px "Pixelify Sans", monospace'; cg.fillText('+1 tur', x, y + 30); }
      }
    }
  }
  function carkTik(ev) {
    const r = carkT.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * 600 - CM, y = (ev.clientY - r.top) / r.height * 600 - CM;
    if (o.faz === 'savas') return;
    if (secTeklif == null && !silModu) return;
    const n = o.cark.length, aci = o.carkAci || 0;
    let w = (Math.atan2(y, x) + Math.PI / 2) / (Math.PI * 2); w = ((w + aci) % 1 + 1) % 1;
    const p = w * n;
    if (silModu) {
      const i = Math.floor(p) % n;
      if (CK.dilimSil(o, i)) { yaz(`Çarktan ${DIL_AD[o.cark[i]] || ''} dilimi silindi.`); silModu = false; } else yaz('Silinemedi (en az 3 dilim kalmalı ya da altın yetmiyor).');
    } else if (o.cark.length < CK.dilimMax(o)) {
      const t = o.dukkan.teklif[secTeklif], konum = Math.round(p) % (n + 1);
      const neden = CK.dilimUygun(o, t.tur, konum, false);
      if (neden) { yaz(`<span style="color:#ff8a7a">${neden}</span>`); afis('KONAMAZ', neden, '#ff6a5a', 1500); }
      else if (CK.dilimAl(o, secTeklif, konum)) { yaz(`Çarka ${DIL_AD[t.tur]} dilimi eklendi.`); secTeklif = null; }
    } else {
      const t = o.dukkan.teklif[secTeklif], i = Math.floor(p) % n;
      const neden = CK.dilimUygun(o, t.tur, i, true);
      if (neden) { yaz(`<span style="color:#ff8a7a">${neden}</span>`); afis('KONAMAZ', neden, '#ff6a5a', 1500); }
      else if (CK.dilimDegistir(o, secTeklif, i)) { yaz(`Bir dilim ${DIL_AD[t.tur]} oldu.`); secTeklif = null; }
    }
    ciz();
  }
  carkT.addEventListener('pointerdown', ev => { if (o.faz === 'savas') { ev.preventDefault(); bas(); } else if (hdBaslat()) ev.preventDefault(); else carkTik(ev); });
  window.addEventListener('pointerup', () => birak());
  window.addEventListener('pointercancel', () => birak());

  // ---------- harita tıklama ----------
  tuval.addEventListener('pointerdown', ev => {
    const r = tuval.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * TW - EK, y = (ev.clientY - r.top) / r.height * HH;
    if (o.faz === 'savas') {
      if (hedefYet) { if (CK.yetenekKullan(o, hedefYet, x, y)) hedefYet = null; else ef({ tip: 'yazi', x, y, m: 'yola yakın dokun', renk: '#fff', sure: 700 }); yetCiz(); }
      else bas();
      return;
    }
    let en = -1, ed = 30;
    CK.YUVA.forEach(([yx, yy], i) => { const d = Math.hypot(x - yx, y - (yy - 10)); if (d < ed) { ed = d; en = i; } });
    secYuva = en >= 0 && en !== secYuva ? en : null; secTeklif = null; silModu = false;
    ciz();
  });

  let fareH = null;
  tuval.addEventListener('pointermove', ev => { const r = tuval.getBoundingClientRect(); fareH = [(ev.clientX - r.left) / r.width * TW - EK, (ev.clientY - r.top) / r.height * HH]; });
  // ---------- panel ----------
  let gosAltin = null;
  function altinGoster() {
    if (!o) return; if (gosAltin == null) gosAltin = o.altin;
    const fark = o.altin - gosAltin; if (fark === 0) { $('uAltin').textContent = o.altin; return; }
    if (fark > 0) { const u = $('uAltin'); if (!u.classList.contains('pop')) { u.classList.add('pop'); setTimeout(() => u.classList.remove('pop'), 300); } }
    gosAltin += Math.sign(fark) * Math.max(1, Math.ceil(Math.abs(fark) / 8)); if (Math.sign(o.altin - gosAltin) !== Math.sign(fark)) gosAltin = o.altin;
    $('uAltin').textContent = gosAltin;
  }
  function ustCiz() {
    $('uDalga').textContent = o.dalga; $('uDalgaSon').textContent = '/' + CK.actNo(o.dalga) * 10; $('uCan').textContent = o.can; altinGoster();
    $('uEnIyi').textContent = enIyiYazi('Dalga ') || '-';
    if ($('uZor')) { const z = (o && o.zorluk) || 'normal'; $('uZor').textContent = ZORAD[z]; $('uZor').className = 'z_' + z; }
    $('uHak').textContent = '♥'.repeat(Math.max(0, HAK - olum)) + '♡'.repeat(Math.min(HAK, olum));
  }
  let sonTus = '';
  function tusCiz() {
    const el = $('tusAlan'); let h = '';
    const yatayHD = window.YATAY && window.HD, hazirlik = o.faz === 'hazir' || o.faz === 'dukkan';
    // bilgisayar yatay: büyüler hep solda görünür, "Boşluk" ipucu çarkın üstünde durur
    if (yatayHD) {
      let ip = $('carkIpucu'); if (!ip) { ip = document.createElement('div'); ip.id = 'carkIpucu'; $('carkKutu').prepend(ip); }
      const ipH = hazirlik ? (matchMedia("(pointer: coarse)").matches ? `<div class="baslaIpucu"><b>ÇARKA DOKUN</b> · dalgayı başlat</div>` : `<div class="baslaIpucu"><kbd>BOŞLUK</kbd> <b>BASILI TUT</b> · başlat</div>`) : '';
      if (ip.innerHTML !== ipH) ip.innerHTML = ipH;
    }
    document.body.classList.toggle('yatayYet', !!(yatayHD && hazirlik));
    if (o.faz === 'savas' || (yatayHD && hazirlik)) {
      h = `<div id="yetler"></div>`;   // çevirme tuşu yok: çarka dokun ya da Boşluk (basılı tut, bırak)
    } else if (window.HD && (o.faz === 'hazir' || o.faz === 'dukkan')) h = matchMedia("(pointer: coarse)").matches ? `<div class="baslaIpucu"><b>ÇARKA DOKUN</b> · dalgayı başlat</div>` : `<div class="baslaIpucu"><kbd>BOŞLUK</kbd> <b>BASILI TUT</b> ya da <b>ÇARKA TIKLA</b> · dalgayı başlat</div>`;
    else if (o.faz === 'hazir') h = `<button class="ana yuvTus" id="bBasla" title="Dalgayı başlat (Enter)"><b>▶</b></button>`;
    else if (o.faz === 'dukkan') h = `<button class="ana yuvTus" id="bHazir" title="Hazırım (Enter)"><b>▶</b></button>`;
    if (h === sonTus) return; sonTus = h; el.innerHTML = h;
    if ($('bDur')) $('bDur').addEventListener('pointerdown', ev => { ev.preventDefault(); bas(); });
    sonYet = ''; yetCiz();
    if ($('bBasla')) $('bBasla').onclick = dalgaBaslat;
    if ($('bHazir')) $('bHazir').onclick = dukkanBitir;
  }
  let sonYet = '';
  // ---- bilgisayar: 1-5 alan büyüsü çubuğu (oyuncu dizer) + A S D F güçlendirmeler + büyü kitabı ----
  const ALAN_YET = () => Object.keys(CK.YETENEK).filter(a => CK.YETENEK[a].hedef);
  const BUFF_YET = () => Object.keys(CK.YETENEK).filter(a => !CK.YETENEK[a].hedef);
  const BUFF_TUS = ['A', 'S', 'D', 'F'];
  let bar = (() => { try { const b = JSON.parse(localStorage.getItem('ck_bar')); if (Array.isArray(b) && b.length === 5) return b; } catch (e) {} return ['meteor', 'okyagmuru', 'zehir', 'karadelik', 'yildirim']; })();
  const barKaydet = () => { try { localStorage.setItem('ck_bar', JSON.stringify(bar)); } catch (e) {} };
  let kitapAcik = false, kitapSec = null;
  function barYerlestir(ad, yuva) {
    const eski = bar.indexOf(ad);
    if (eski >= 0) bar[eski] = bar[yuva];   // zaten çubuktaysa yer değiştir
    bar[yuva] = ad; barKaydet(); kitapSec = null; sonYet = ''; yetCiz();
  }
  function yetDurum(ad) {
    const st = o.st, sn = t => Math.ceil(t) + ' sn'; if (!st || o.faz !== 'savas') return '';
    return ad === 'kilit' && st.kilit > 0 ? st.kilit + ' hak'
      : ad === 'cifte' && st.cifteT > 0 ? sn(st.cifteT)
      : ad === 'firtina' && st.firtinaT > 0 ? sn(st.firtinaT)
      : ad === 'barikat' && st.barikat ? sn(st.barikat.t)
      : ad === 'meteor' && st.yagmur && st.yagmur.length ? st.yagmur.length + ' meteor'
      : hedefYet === ad ? 'hedef seç' : '';
  }
  function yetTus(ad, tus, sinif) {
    const Y = CK.YETENEK[ad];
    if (!CK.yetenekAcik(o, ad)) return `<button class="yet ${sinif} kilitli" data-surukle="${ad}" title="${Y.ad}: ${Y.acik} (${Y.acilis}. dalgada açılır)"><img src="${IMG}y_${ad}.png?v=${SURUM}" alt=""><kbd>${tus}</kbd><small>D${Y.acilis}</small></button>`;
    const durum = yetDurum(ad), aktif = !!durum;
    return `<button class="yet ${sinif}${aktif ? ' aktif' : ''}${o.guc < Y.guc && !aktif ? ' yetmez' : ''}" data-yet="${ad}" data-surukle="${ad}" title="${Y.ad} (${Y.guc} güç): ${Y.acik}"><img src="${IMG}y_${ad}.png?v=${SURUM}" alt=""><kbd>${tus}</kbd><small>${aktif ? durum : Y.guc}</small></button>`;
  }
  function yetCizHD(el) {
    let h = '<div class="yetBar">';
    bar.forEach((ad, i) => {
      h += `<div class="barYuva${kitapSec ? ' bekle' : ''}" data-yuva="${i}">` + (ad && CK.YETENEK[ad] ? yetTus(ad, i + 1, 'slot') : `<button class="yet slot bos"><kbd>${i + 1}</kbd><small>boş</small></button>`) + '</div>';
    });
    h += `<button class="kitapTus${kitapAcik ? ' acik' : ''}" title="Büyü kitabı: alan büyülerini 1-5 yuvalarına diz">${window.HD ? `<img src="img/hd/kitap.png" alt="Büyü kitabı"><kbd>B</kbd>` : "📖<small>KİTAP</small>"}</button></div>`;
    h += '<div class="buffSatir">' + BUFF_YET().map((ad, i) => yetTus(ad, BUFF_TUS[i] || '', 'buff')).join('') + '</div>';
    if (kitapAcik) {
      h += `<div class="kitap"><div class="kitapIc">`;
      const AL = ALAN_YET(), yarim = Math.ceil(AL.length / 2);
      AL.forEach((ad, j) => {
        if (j === 0) h += `<div class="sayfa"><div class="kitapBaslik">Büyü Kitabı</div><div class="sayfaIc">`;
        if (j === yarim) h += `</div></div><div class="sayfa"><div class="kitapBaslik">Alan Büyüleri</div><div class="sayfaIc">`;
        const Y = CK.YETENEK[ad], ac = CK.yetenekAcik(o, ad), yer = bar.indexOf(ad);
        h += `<button class="kitapYet${kitapSec === ad ? ' sec' : ''}${ac ? '' : ' kilitli'}" draggable="true" data-kitap="${ad}" title="${Y.ad} (${Y.guc} güç): ${Y.acik}"><img src="${IMG}y_${ad}.png?v=${SURUM}" alt="" draggable="false"><b>${Y.ad}</b><small>${ac ? Y.guc + ' güç' : Y.acilis + '. dalga'}${yer >= 0 ? ' · [' + (yer + 1) + ']' : ''}</small></button>`;
      });
      h += '</div></div></div>';
      h += `<div class="kitapIpucu${kitapSec ? ' sec' : ''}">${kitapSec ? '<b>' + CK.YETENEK[kitapSec].ad + '</b> seçildi → şimdi alttaki <b>1–5</b> yuvalarından birine tıkla' : 'Büyüye tıkla, sonra alttaki <b>1–5</b> yuvasından birine tıkla · ya da sürükleyip bırak'}</div></div>`;
    }
    let kap = el.querySelector('.yetIc');
    if (!kap) { el.innerHTML = '<div class="gucBar"><i></i><span></span></div><div class="yetIc"></div>'; kap = el.querySelector('.yetIc'); }
    el.querySelector('.gucBar i').style.width = o.guc + '%'; el.querySelector('.gucBar span').textContent = 'GÜÇ ' + Math.floor(o.guc);
    if (h === sonYet) return; sonYet = h; kap.innerHTML = h;
    kap.querySelectorAll('[data-yet]').forEach(b => b.onclick = () => { if (kitapSec) return; if (b.classList.contains('yetmez')) return; yetenekTik(b.dataset.yet); });
    kap.querySelector('.kitapTus').onclick = () => { kitapAcik = !kitapAcik; kitapSec = null; sonYet = ''; yetCiz(); };
    kap.querySelectorAll('[data-kitap]').forEach(b => {
      b.onclick = () => { kitapSec = kitapSec === b.dataset.kitap ? null : b.dataset.kitap; sonYet = ''; yetCiz(); };
      b.ondragstart = ev => { ev.dataTransfer.setData('text/plain', b.dataset.kitap); ev.dataTransfer.effectAllowed = 'move'; };
    });
    kap.querySelectorAll('.barYuva .slot[data-surukle]').forEach(b => { b.draggable = true; b.ondragstart = ev => ev.dataTransfer.setData('text/plain', b.dataset.surukle); });
    kap.querySelectorAll('.barYuva').forEach(y => {
      y.addEventListener('click', ev => { if (kitapSec) { ev.stopPropagation(); barYerlestir(kitapSec, +y.dataset.yuva); } }, true);
      y.ondragover = ev => { ev.preventDefault(); y.classList.add('ust'); };
      y.ondragleave = () => y.classList.remove('ust');
      y.ondrop = ev => { ev.preventDefault(); y.classList.remove('ust'); const ad = ev.dataTransfer.getData('text/plain'); if (ad && CK.YETENEK[ad] && CK.YETENEK[ad].hedef) barYerlestir(ad, +y.dataset.yuva); };
    });
  }
  function yetCiz() {
    const el = $('yetler'); if (!el || (o.faz !== 'savas' && !(window.YATAY && window.HD && (o.faz === 'hazir' || o.faz === 'dukkan')))) return;
    if (window.HD) return yetCizHD(el);
    let h = `<div class="gucBar"><i style="width:${o.guc}%"></i><span>GÜÇ ${Math.floor(o.guc)}</span></div><div class="yetSatir">`;
    Object.keys(CK.YETENEK).forEach((ad, i) => {
      const Y = CK.YETENEK[ad], ac = CK.yetenekAcik(o, ad);
      if (!ac) { h += `<button class="yet kilitli" disabled title="${Y.ad}: ${Y.acik} (${Y.acilis}. dalgada açılır)"><img src="${IMG}y_${ad}.png?v=${SURUM}" alt=""><kbd>${YET_AD[i]}</kbd><small>D${Y.acilis}</small></button>`; return; }
      const st = o.st, sn = t => Math.ceil(t) + ' sn';
      const durum = ad === 'kilit' && st.kilit > 0 ? st.kilit + ' hak kaldı'
        : ad === 'cifte' && st.cifteT > 0 ? sn(st.cifteT)
        : ad === 'firtina' && st.firtinaT > 0 ? sn(st.firtinaT)
        : ad === 'barikat' && st.barikat ? sn(st.barikat.t)
        : ad === 'meteor' && st.yagmur && st.yagmur.length ? st.yagmur.length + ' meteor'
        : hedefYet === ad ? 'haritaya dokun' : '';
      const aktif = !!durum;
      h += `<button class="yet${aktif ? ' aktif' : ''}" data-yet="${ad}" ${o.guc < Y.guc && !aktif ? 'disabled' : ''} title="${Y.ad}: ${Y.acik}"><img src="${IMG}y_${ad}.png?v=${SURUM}" alt=""><kbd>${YET_AD[i]}</kbd><small>${aktif ? durum : Y.guc}</small></button>`;
    });
    h += '</div>';
    if (h === sonYet) return; sonYet = h; el.innerHTML = h;
    el.querySelectorAll('[data-yet]').forEach(b => b.onclick = () => yetenekTik(b.dataset.yet));
  }
  const dilimResim = t => t === 'altin' ? ALTIN_IMG : t === 'bos' ? '' : t === 'hepsi' ? IMG + 'b_hepsi.png' : CK.DILIM[t] && CK.DILIM[t].buyu ? `${IMG}b_${t}.png` : `${IMG}kule_${t}.png`;
  const dusmanIkon = t => `<img src="${window.HD ? 'img/hd/ikon_' : 'img/ikon/'}${TABAN[t] || t}.png" alt=""${TFILTRE[t] ? ` style="filter:${TFILTRE[t]}${t === 'kalkan' ? ' drop-shadow(0 0 3px #8fe4ff)' : t === 'saman' ? ' drop-shadow(0 0 3px #6f6)' : ''}"` : ''}>`;
  let savasPanelT = 0;
  function savasPanel(zorla) {
    const simdi = performance.now(); if (!zorla && simdi - savasPanelT < 120) return; savasPanelT = simdi;
    const st = o.st, el = $('pIlerle'); if (!st || !el) return;
    if (st.toplamD == null) st.toplamD = st.sira.length + st.dusman.length;
    const kalan = st.sira.length + st.dusman.filter(e => e.hp > 0).length, top = Math.max(1, st.toplamD);
    el.style.width = Math.round(100 * (1 - kalan / top)) + '%'; $('pKalan').textContent = kalan + ' düşman kaldı';
    const ak = Object.entries(st.aktif || {}).filter(([, a]) => a && a.t > 0);
    $('pAktif').innerHTML = ak.length ? ak.map(([t, a]) => `<span class="cip" style="--r:${RENK[t] || '#555'}"><img src="${dilimResim(t)}?v=${SURUM}" alt="">${a.t.toFixed(1)}</span>`).join('') : '<span class="ipucu">Ateşleyen makine yok — çarkı çevir!</span>';
  }
  function panelCiz() {
    const p = $('panel'); let h = '';
    if (o.faz === 'savas') {
      h = `<div class="bas"><h3>DALGA ${o.dalga} <small class="actEt">ACT ${ROMA(CK.actNo(o.dalga))}</small>${CK.bossTur(o.dalga) ? ' <span class="boss">BOSS</span>' : ''}</h3><span id="pKalan" class="ipucu"></span></div>${direncSatir(o.st.direnc)}
        <div class="ilerle"><i id="pIlerle"></i></div>
        <div id="pAktif" class="aktifler"></div>`;
      p.innerHTML = h; savasPanel(true); return;
    } else if (o.faz === 'hazir' || o.faz === 'dukkan') {
      const l = CK.dalgaListe(o), say = {}; l.forEach(t => { say[t] = (say[t] || 0) + 1; });
      h += `<div class="bas"><h3>SIRADAKİ: DALGA ${o.dalga} <small class="actEt">ACT ${ROMA(CK.actNo(o.dalga))}</small>${CK.bossTur(o.dalga) ? ' <span class="boss">BOSS</span>' : ''}</h3></div><div class="dalgaOn">` +
        Object.entries(say).map(([t, n]) => `<span class="${CK.DUSMAN[t].boss ? 'boss' : ''}" title="${CK.DUSMAN[t].ad}">${dusmanIkon(t)}×${n}</span>`).join('') + '</div>' + direncSatir(CK.dalgaDirenc(o));
      if (secYuva != null) {
        const k = o.kuleler[secYuva];
        if (!k) {
          h += `<div class="bas"><h3>KULE KUR</h3><button class="kucuk" id="bKapat">✕</button></div><div class="kgrid">` + Object.keys(CK.KULE).map(t => {
            const f = CK.kurFiyati(o, t); return `<div class="kart mini${o.altin < f ? ' pahali' : ''}" data-kur="${t}" data-ac="${CK.KULE[t].ad}: ${CK.KULE[t].acik}"><div class="yuvarlak kucukY"><img src="${IMG}kule_${t}.png?v=${SURUM}" alt=""></div><div class="fiyat">${f}</div></div>`;
          }).join('') + `</div><div class="ipucu detay" id="pDetay"></div>`;
        } else {
          const f = CK.yukseltFiyati(k, o), K = CK.KULE[k.tur];
          h += `<div class="bas"><h3>${K.ad} <span class="yildiz">${'★'.repeat(k.sev)}</span></h3><button class="kucuk" id="bKapat">✕</button></div>
            <div class="ipucu detay">Hasar <b>${Math.round(K.hasar * CK.HK * CK.KULE_SEV[k.sev - 1])}</b> · Menzil <b>${Math.round(K.menzil * CK.menzilK(o))}</b> · Atış ${K.hiz} sn — ${K.acik}</div>
            <div class="satir"><button id="bYuk" class="ana" ${!f || o.altin < f ? 'disabled' : ''}>${f ? `Güçlendir ★${k.sev + 1} · ${f}` : 'En üst seviye'}</button><span class="kaliciEt" title="Kurulan kule yeni oyuna kadar satılamaz">🔒 KALICI</span></div>`;
        }
      } else if (!o.kuleler.some(k => k)) h += `<div class="ipucu ipucuKutu">▸ Haritada <b>+</b> yuvaya dokun</div>`;
      h += `<div class="bas"><h3>ÇARK DİLİMİ <small>${o.cark.length}/${CK.dilimMax(o)}</small></h3></div><div class="dgrid">` + o.dukkan.teklif.map((t, i) => {
        const ac = t.tur === 'altin' ? '+3 altın verir' : t.tur === 'hepsi' ? 'Bütün kuleler ateş eder' : CK.DILIM[t.tur].buyu ? CK.DILIM[t.tur].acik : CK.KULE[t.tur].ad + ' kulelerin ateş eder';
        return `<div class="kart${t.satildi ? ' satildi' : o.altin < t.fiyat ? ' pahali' : ''}${secTeklif === i ? ' secili' : ''}" data-dil="${i}" title="${DIL_AD[t.tur]}: ${ac}"><div class="yuvarlak">${dilimResim(t.tur) ? `<img src="${dilimResim(t.tur)}?v=${SURUM}" alt="">` : ''}</div><div class="fiyat">${t.fiyat}</div></div>`;
      }).join('') + '</div>';
      h += `<div class="dukAlt"><button class="dukTus" id="bYenile" title="Teklifleri yenile" ${o.altin < o.dukkan.yenile ? 'disabled' : ''}><i class="ik">↻</i><span class="ad">YENİLE</span><span class="fy"><img src="img/ikon/altin.png" alt="">${o.dukkan.yenile}</span></button><button class="dukTus${silModu ? ' secik' : ''}" id="bSil" title="Çarktan dilim sil" ${o.altin < CK.silFiyati(o) || o.cark.length <= 3 ? 'disabled' : ''}><i class="ik">✂</i><span class="ad">${silModu ? 'VAZGEÇ' : 'SİL'}</span><span class="fy"><img src="img/ikon/altin.png" alt="">${CK.silFiyati(o)}</span></button>${o.dalga > 10 ? `<button class="dukTus" id="bOnar" title="Kapıyı 1 can onar (fiyat her Act'te sıfırlanır)" ${o.can >= o.canMax || o.altin < CK.onarFiyati(o) ? 'disabled' : ''}><i class="ik">♜</i><span class="ad">ONAR</span><span class="fy"><img src="img/ikon/altin.png" alt="">${CK.onarFiyati(o)}</span></button>` : ''}</div>`;
      if (silModu) h += `<div class="ipucu ipucuKutu yesil">▸ Çarkta silinecek dilime dokun</div>`;
      else if (secTeklif != null) h += `<div class="ipucu ipucuKutu yesil">▸ ${o.cark.length < CK.dilimMax(o) ? 'Çarkta yeşil <b>+</b> noktaya dokun. Aynıları yan yana: ZİNCİR!' : 'Çark dolu: değiştirmek istediğin dilime dokun.'}</div>`;
    }
    if (o.faz !== 'savas') h = `<button id="bPanelKapa" class="panelKapa">✕ KAPAT</button>` + h;
    p.innerHTML = h;
    if ($('bPanelKapa')) $('bPanelKapa').onclick = () => { panelAcik = false; ciz(); };
    p.querySelectorAll('[data-kur]').forEach(k => k.onclick = () => { const vardi = o.cark.includes(k.dataset.kur); if (CK.kuleKur(o, secYuva, k.dataset.kur)) { ses('kur'); yaz(`${CK.KULE[k.dataset.kur].ad} kuruldu.` + (!vardi && o.cark.includes(k.dataset.kur) ? ` Çarka bedava ${DIL_AD[k.dataset.kur]} dilimi eklendi.` : '')); secYuva = null; } ciz(); });
    p.querySelectorAll('[data-ac]').forEach(k => k.onmouseenter = () => { const d = $('pDetay'); if (d) d.textContent = k.dataset.ac; });
    if ($('bKapat')) $('bKapat').onclick = () => { secYuva = null; ciz(); };
    if ($('bYuk')) $('bYuk').onclick = () => { if (CK.kuleYukselt(o, secYuva)) yaz('Kule güçlendi.'); ciz(); };
    p.querySelectorAll('[data-dil]').forEach(k => k.onclick = () => { const i = +k.dataset.dil, t = o.dukkan.teklif[i]; if (t.satildi || o.altin < t.fiyat) return; secTeklif = secTeklif === i ? null : i; silModu = false; secYuva = null; if (secTeklif != null && yatayTel.matches) panelAcik = false; ciz(); });
    if ($('bSil')) $('bSil').onclick = () => { silModu = !silModu; secTeklif = null; if (silModu && yatayTel.matches) panelAcik = false; ciz(); };
    if ($('bOnar')) $('bOnar').onclick = () => { if (CK.kaleOnar(o)) { ses('kur'); yaz('Kapı onarıldı: +1 can.'); } ciz(); };
    if ($('bYenile')) $('bYenile').onclick = () => { if (CK.dukkanYenile(o)) yaz('Teklifler yenilendi.'); ciz(); };
  }
  function ortuCiz() {
    const el = $('ortu');
    if (o.faz === 'emanet') {
      el.className = 'acik';
      el.innerHTML = `<div class="pencere"><h2>EMANET SEÇ</h2><div class="ipucu">Bütün oyun boyunca geçerli. Birini seç:</div>` +
        o.emanetTeklif.map(k => `<button class="emKart" data-em="${k}"><b>${CK.EMANET[k].ad}</b><br>${CK.EMANET[k].acik}</button>`).join('') + '</div>';
      el.querySelectorAll('[data-em]').forEach(b => b.onclick = () => { CK.emanetSec(o, b.dataset.em); yaz(`Emanet: ${CK.EMANET[b.dataset.em].ad}`); ciz(); });
    } else if (o.faz === 'act') {
      el.className = 'acik';
      const a = CK.actNo(o.dalga - 1), sahip = (o.actOdul || []);
      const ik = k => k.startsWith('usta_') ? `<img src="${IMG}kule_${k.slice(5)}.png" alt="">` : '<i>' + ({ menzil: '◎', kale: '♜', genis: '◔', guc: 'ϟ', buyu: '✦' }[k] || '★') + '</i>';
      el.innerHTML = `<div class="pencere actOdul"><div class="actUst">ACT ${ROMA(a)} TAMAMLANDI</div><h2>ACT ÖDÜLÜ</h2><div class="ipucu">Kalıcı bir güç seç. Sırada <b>ACT ${ROMA(a + 1)}</b> var: düşmanlar daha da güçleniyor${a === 1 ? ' ve <b>Buz Pehlivanlar</b> geliyor' : a === 2 ? ' ve <b>Büyücü Soytarılar</b> geliyor' : a === 3 ? ' ve <b>Bölünen Pehlivanlar</b> geliyor' : ''}.</div><div class="actKartlar">` +
        o.actTeklif.map(k => { const A = CK.ACT_ODUL[k], n = sahip.filter(x => x === k).length; return `<button class="actKart" data-ao="${k}">${ik(k)}<b>${A.ad}${n ? ' II' : ''}</b><span>${A.acik}</span></button>`; }).join('') + '</div>' +
        (sahip.length ? `<div class="ipucu actSahip">Sahip olduklarım: ${sahip.map(k => CK.ACT_ODUL[k].ad).join(' · ')}</div>` : '') + '</div>';
      el.querySelectorAll('[data-ao]').forEach(b => b.onclick = () => { const k = b.dataset.ao; if (CK.actSec(o, k)) { ses('kur'); konfetiAt(30); yaz(`<b style="color:#f2c14e">Act ödülü: ${CK.ACT_ODUL[k].ad}</b>`); ciz(); } });
    } else if (o.faz === 'bitti' || o.faz === 'kazandi') {
      el.className = 'acik';
      const z = o.faz === 'kazandi', kalan = HAK - olum, geri = !z && kalan > 0, hedef = kayitlar[o.dalga - 1] ? o.dalga - 1 : o.dalga;
      el.innerHTML = `<div class="pencere"><h2>${z ? 'ZAFER!' : 'LUNAPARK DÜŞTÜ'}</h2><div>${z ? '20 dalgayı da durdurdun!' : `${o.sonsuz ? 'Sonsuz modda ' : ''}Dalga ${o.dalga}'${ekDe(o.dalga)} düştün.`}</div>` +
        (!z && o.sonsuz ? `<div class="ipucu" style="margin:4px 0">EN İYİ: ${enIyiYazi('DALGA ')}</div>` : '') +
        (z ? '' : `<div class="hakSatir">${'<span class="dolu">♥</span>'.repeat(Math.max(0, kalan))}${'<span class="bos">♥</span>'.repeat(Math.min(HAK, olum))}</div>`) +
        (z ? `<div class="yildizlar">${[1, 2, 3].map(i => `<span class="${HAK - olum >= i ? 'dolu' : ''}" style="animation-delay:${i * 0.25}s">★</span>`).join('')}</div>` : '') +
        `<div class="istat"><div><b>${z ? 20 : o.dalga}</b><span>DALGA</span></div><div><b>${o.istatistik.olen}</b><span>ÖLDÜRÜLEN</span></div><div><b>${o.istatistik.cevirme}</b><span>ÇEVİRME</span></div><div><b>×${o.istatistik.enZincir || 1}</b><span>EN UZUN ZİNCİR</span></div></div>` +
        (geri ? `<div style="margin-bottom:8px">Kalan hak: <b>${kalan}</b> — kuleler, çark ve altının Dalga ${hedef} başındaki hâline döner.</div><button class="ana dev" id="bGeri">DALGA ${hedef}'${ekE(hedef).toLocaleUpperCase('tr')} GERİ DÖN</button><button id="bTekrar" style="margin-top:8px;width:100%">Baştan başla</button>`
              : z ? `<div style="margin-bottom:8px">Dalgalar bitmiyor: her dalga daha güçlü, her 5 dalgada bir boss. Ne kadar dayanabilirsin?</div><button class="ana dev" id="bSonsuz">DEVAM ET (SONSUZ) ∞</button><button id="bTekrar" style="margin-top:8px;width:100%">Yeniden oyna</button>`
              : `<div style="margin-bottom:8px;color:#ff6a5a">3 hakkın da bitti. Oyun baştan başlıyor.</div><button class="ana dev" id="bTekrar">YENİDEN OYNA</button>`) + '</div>';
      $('bTekrar').onclick = yeniOyun; if ($('bGeri')) $('bGeri').onclick = geriDon;
      if ($('bSonsuz')) $('bSonsuz').onclick = () => { if (CK.sonsuzaDevam(o)) { ses('kur'); yaz('<b style="color:#f2c14e">SONSUZ MOD başladı! Dalgalar artık bitmiyor.</b>'); ciz(); } };
    } else if (durdu) {
      el.className = 'acik';
      el.innerHTML = `<div class="pencere menu"><h2>DURAKLATILDI</h2>
        <button class="ana dev" id="bDevam">▶ DEVAM ET</button>
        <div class="satir ortala"><button id="mSes">${window.SES && SES.acik ? 'Ses: AÇIK' : 'Ses: KAPALI'}</button><button id="mMuz">${window.SES && SES.muzikAcik ? 'Müzik: AÇIK' : 'Müzik: KAPALI'}</button><button id="mHiz">Hız: ×${hiz}</button>${tamDestek ? `<button id="mTam">${document.fullscreenElement || document.webkitFullscreenElement ? "Tam ekrandan çık" : "Tam ekran"}</button>` : ""}</div>
        <div class="surguler">${[['genel', 'GENEL'], ['muzik', 'MÜZİK'], ['efekt', 'EFEKT']].map(([k, a]) => `<label>${a}<input type="range" min="0" max="100" step="5" data-ses="${k}" value="${Math.round((window.SES ? SES.ayar[k] : 0.8) * 100)}"><b>${Math.round((window.SES ? SES.ayar[k] : 0.8) * 100)}</b></label>`).join('')}</div>
        <div class="satir kaydetS"><input id="kAd" maxlength="18" onfocus="this.select()" placeholder="Kayıt adı" value="${kayitListe().find(k => !k.oto) ? kayitListe().find(k => !k.oto).ad.replace(/"/g, "") : "Kayıt 1"}"><button id="mKaydet" class="ana">KAYDET</button></div><div class="ipucu" id="kDurum">${o.faz === "savas" ? "Bu dalganın başı kaydedilir." : ""}</div>
        <button id="mNasil" class="genis">Nasıl oynanır?</button><button id="mBas" class="genis">Ana menüye dön</button>${window.HD ? '<button id="mCik" class="genis cikTus">ÇIKIŞ</button>' : ''}
        <div class="ipucu">ESC ya da P: devam</div></div>`;
      $('bDevam').onclick = () => { durdu = false; ciz(); };
      $('mKaydet').onclick = () => { const ad = ($('kAd').value || '').trim() || 'Kayıt'; if (kayitYaz(ad)) { $('kDurum').innerHTML = '<span style="color:#57c785">✓ “' + ad.replace(/</g, '&lt;') + '” kaydedildi</span>'; ses('kur'); } else $('kDurum').textContent = 'Kaydedilemedi.'; };
      el.querySelectorAll('[data-ses]').forEach(i => i.oninput = () => { SES.ayarla(i.dataset.ses, i.value / 100); i.nextElementSibling.textContent = i.value; if (i.dataset.ses !== 'muzik') ses('altin'); });
      $('mSes').onclick = () => { SES.sesAc(!SES.acik); sesTus(); ciz(); };
      $('mMuz').onclick = () => { SES.muzikAc(!SES.muzikAcik); sesTus(); ciz(); };
      $('mHiz').onclick = () => { hiz = hiz === 1 ? 2 : 1; $('bHiz').textContent = '×' + hiz; ciz(); };
      if ($('mTam')) $('mTam').onclick = () => { $('bTam').onclick(); setTimeout(ciz, 300); };
      $('mNasil').onclick = () => { durdu = false; ogretici = true; ciz(); };
      $('mBas').onclick = () => { durdu = false; yeniOyun(); baslikAcik = true; ciz(); };
      if ($('mCik')) $('mCik').onclick = () => cikisOnay($('mCik'));
    } else if (kayitEkran) {
      el.className = 'acik baslikOrtu'; const l = kayitListe();
      el.innerHTML = `<div class="pencere menu kayitP"><h2>KAYITLAR</h2><div class="kayitL">${l.length ? l.map((k, i) => `<div class="kayitS${k.oto ? ' oto' : ''}"><div class="kBilgi"><b>${k.ad.replace(/</g, '&lt;')}</b><span>Dalga ${k.dalga} · ♥${k.can} · ${k.altin} altın</span><small>${tarihYaz(k.t)}</small></div><button class="ana" data-yukle="${i}">YÜKLE</button><button data-sil="${i}" class="kSil" title="Kaydı sil">SİL</button></div>`).join('') : '<div class="ipucu">Henüz kayıt yok.</div>'}</div>${l.length > 1 ? '<button id="kHepsi" class="genis kSil">TÜM KAYITLARI SİL</button>' : ''}<button id="kGeri" class="genis">← Geri</button></div>`;
      el.querySelectorAll('[data-yukle]').forEach(b => b.onclick = () => kayitYukle(kayitListe()[+b.dataset.yukle]));
      el.querySelectorAll('[data-sil]').forEach(b => b.onclick = () => { if (b.dataset.onay) { const l2 = kayitListe(); l2.splice(+b.dataset.sil, 1); localStorage.setItem('ck_kayitlar', JSON.stringify(l2)); ciz(); } else { b.dataset.onay = 1; b.textContent = 'EMİN?'; } });
      if ($('kHepsi')) $('kHepsi').onclick = () => { const b = $('kHepsi'); if (b.dataset.onay) { localStorage.removeItem('ck_kayitlar'); kayitEkran = false; ciz(); } else { b.dataset.onay = 1; b.textContent = 'EMİN MİSİN? HEPSİ SİLİNECEK — TEKRAR BAS'; } };
      $('kGeri').onclick = () => { kayitEkran = false; ciz(); };
    } else if (baslikAcik) {
      if (window.HD) { hdMenuCiz(el); return; }
      el.className = 'acik baslikOrtu';
      el.innerHTML = `<div class="baslik"><img class="logoImg" src="${window.HD ? 'img/hd/logo.png' : 'img/logo.png'}?v=${SURUM}" alt="Wheel Towers"><div class="altLogo">ÇARKI ÇEVİR · MAKİNELERİ ATEŞLE · LUNAPARKI KORU</div>
        <button class="ana dev nabiz" id="bOyna">▶ YENİ OYUN</button>${kayitListe().length ? `<button id="bDevamK" class="ikinci devamK">⟲ DEVAM ET <small>Dalga ${kayitListe()[0].dalga}</small></button><button id="bKayitlar" class="ikinci">Kayıtlar (${kayitListe().length})</button>` : ""}<button id="bNasil" class="ikinci">Nasıl oynanır?</button>
        <div class="ipucu rekor">${enIyi ? 'EN İYİ: ' + enIyiYazi('DALGA ') : 'İlk oyunun! 20 dalga seni bekliyor.'}</div></div>`;
      $('bOyna').onclick = () => { gecis(() => { baslikAcik = false; ciz(); }); ses('kur'); };
      $('bNasil').onclick = () => { baslikAcik = false; ogretici = true; ciz(); };
      if ($('bDevamK')) $('bDevamK').onclick = () => { ses('kur'); kayitYukle(kayitListe()[0]); };
      if ($('bKayitlar')) $('bKayitlar').onclick = () => { kayitEkran = true; ciz(); };
    } else if (ogretici) {
      el.className = 'acik';
      el.innerHTML = `<div class="pencere"><h2>ÇARK KULELERİ</h2><div style="text-align:left;line-height:1.5">` +
        `<p><b>1.</b> Canavarlar yoldan lunaparkın giriş kapısına yürür. Kuleler <b>kendi kendine ateş etmez</b>: ÇARK hangi dilimde durursa o kuleler <b>3.5 sn boyunca</b> sürekli ateş eder. Ateş Oku, Buz Oku, Kaya Yağmuru gibi <b>büyü dilimleri</b> kule istemez.</p>` +
        `<p><b>2.</b> Çarkı <b>basılı tut ve bırak</b> (Boşluk ya da dokun). Basılıyken güç halkası dolar-boşalır, <b>beyaz ok</b> çarkın nerede duracağını gösterir. Doğru anda doğru kuleyi ateşle!</p>` +
        `<p><b>GÜÇ ve YETENEKLER:</b> isabetli atış ve zincir güç doldurur. Meteor, Kilit, Çifte Tur ile başlarsın; Buz Fırtınası, Barikat ve Sur Onarımı ilerledikçe açılır. Kısayollar: ${window.HD ? "<b>1–5</b> ve <b>A S D F</b>" : "<b>1 2 3</b> ve <b>Q W E</b>"}.</p>` +
        `<p><b>3.</b> Yan yana aynı dilimler <b>ZİNCİR</b> yapar, hasar artar. Dalga arasında kule kur, güçlendir, çarkına dilim ekle ve boş dilimleri sil.</p>` +
        `<p><b>4.</b> Kaçan her düşman can götürür. 20 dalga dayan; 5, 10, 15 ve 20. dalgada BOSS var. Kazanınca <b>SONSUZ MOD</b> açılır: dalgalar bitmez, düşmanlar bazı kulelere dirençli gelir, kuleler ★5'e kadar güçlenir.</p></div><button class="ana dev" id="bOgr">ANLADIM, BAŞLA</button></div>`;
      $('bOgr').onclick = () => { ogretici = false; localStorage.setItem('ck_ogr', 1); ciz(); };
    } else { el.className = ''; el.innerHTML = ''; }
  }
  // ---------- bilgisayar ana menüsü: boyalı sahne, kıvılcımlar, sis, fareyle derinlik ----------
  let hdMenuAnim = 0;
  function kurulu() { return matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone === true; }
  // ---- ana menü sahnesinde müziğe göre dans eden palyaço (kukla: gövde + kafa + iki kol) ----
  const MENU_ARKA = [2048, 1152], PAL_YER = [868, 996], PAL_BOY = 330;   // arka plan resmindeki sahne zemini ve palyaço boyu (resim pikseli)
  let palE = 0.5;
  // 3B palyaço: Blender'da iskeletle dans ettirilmiş 48 kare (a: dans, b: kollar havada); 1 dans döngüsü = 2 vuruş
  // menü videoları (bilgisayar): saydam VP9 video, yüksek çözünürlük; tarayıcı kendisi akıcı oynatır. Video açılamazsa eski kare sayfaları kullanılır.
  function menuVideo(yol, yedek) { const v = document.createElement('video'); v.onerror = () => yukle(yedek[0], yedek[1]); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.setAttribute('muted', ''); const d = window.__D && window.__D[yol]; if (d) v.src = d;   // paket: gömülü veri
    else fetch(yol + '?v=' + SURUM).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => { v.src = URL.createObjectURL(b); }).catch(() => v.onerror());   // tamamı inince oynar: akış sırasında takılmaz
    return v; }
  const MVID = window.HD ? { pal: menuVideo('img/hd/menu/palyaco_v.webm', ['pal3d', 'img/hd/menu/palyaco3d.webp']), atli: menuVideo('img/hd/menu/atli_v.webm', ['atli', 'img/hd/menu/atli.webp']) } : {};
  window.__MVID = MVID;
  const vHazir = v => { if (!v) return false; if (v.paused) v.play().catch(() => {}); return v.readyState >= 2 && v.videoWidth > 0; };
  const menuVideoDur = () => { for (const k in MVID) MVID[k].pause(); };
  // palyaço videosu: 16 vuruş (8 vuruş dans, 8 vuruş kollar havada, geçişler yumuşak), 30 kare/sn, müziğin vuruşuna kilitli
  const PALV = {"fw": 288, "fh": 448, "ax": 131.0, "ay": 420.7, "boy": 424.0};
  const PAL3D = {"fw": 232, "fh": 311, "sut": 12, "n": 24, "ax": 109.0, "ay": 291.0, "boy": 292.4};
  function palyaco3d(c, fx, fy, boy, b, E) {
    const pv = MVID.pal;
    if (PALV && vHazir(pv)) {
      const hd = (((b % 16) + 16) % 16) * 0.4, d = ((hd - pv.currentTime + 9.6) % 6.4) - 3.2;   // vuruşla videonun farkı (sn)
      if (Math.abs(d) > 0.3) pv.currentTime = hd; else { const hz = 1 + Math.max(-0.06, Math.min(0.06, d * 0.6)); if (Math.abs(pv.playbackRate - hz) > 0.01) pv.playbackRate = hz; }
      const sc = boy / PALV.boy, vur = Math.max(0, 1 - (b % 1) / 0.22) * E;
      c.save(); c.globalCompositeOperation = 'lighter'; const gr = c.createRadialGradient(fx, fy - boy * 0.5, 0, fx, fy - boy * 0.5, boy);
      gr.addColorStop(0, `rgba(255,220,150,${0.08 + palE * 0.16 + vur * 0.05})`); gr.addColorStop(1, 'rgba(255,180,90,0)'); c.fillStyle = gr; c.fillRect(fx - boy, fy - boy * 1.5, boy * 2, boy * 1.7); c.restore();
      c.fillStyle = 'rgba(0,0,0,0.42)'; c.beginPath(); c.ellipse(fx, fy, boy * 0.3, boy * 0.05, 0, 0, 7); c.fill();
      c.save(); c.translate(fx, fy); c.scale(sc * (1 + vur * 0.02), sc * (1 - vur * 0.015)); c.imageSmoothingQuality = 'high';
      c.drawImage(pv, -PALV.ax, -PALV.ay, PALV.fw, PALV.fh); c.restore(); return true;
    }
    const im = RES.pal3d; if (!PAL3D || !hazir(im)) return false;
    const M = PAL3D, bol = Math.floor(b / 8) % 4, ib = b % 8; let v = 0, ayna = 1, t = (b % 2) / 2;
    if (bol === 1) v = 1;
    else if (bol === 2) ayna = -1;
    else if (bol === 3) { v = ib < 4 ? 0 : 1; ayna = -1; }
    const i = Math.floor(t * M.n) % M.n, k = v * M.n + i, sc = boy / M.boy, vur = Math.max(0, 1 - (b % 1) / 0.22) * E;
    c.save(); c.globalCompositeOperation = 'lighter'; const gr = c.createRadialGradient(fx, fy - boy * 0.5, 0, fx, fy - boy * 0.5, boy);
    gr.addColorStop(0, `rgba(255,220,150,${0.08 + palE * 0.16 + vur * 0.05})`); gr.addColorStop(1, 'rgba(255,180,90,0)'); c.fillStyle = gr; c.fillRect(fx - boy, fy - boy * 1.5, boy * 2, boy * 1.7); c.restore();
    c.fillStyle = 'rgba(0,0,0,0.42)'; c.beginPath(); c.ellipse(fx, fy, boy * 0.3, boy * 0.05, 0, 0, 7); c.fill();
    c.save(); c.translate(fx, fy); c.scale(ayna * sc * (1 + vur * 0.025), sc * (1 - vur * 0.02));
    c.drawImage(im, (k % M.sut) * M.fw, Math.floor(k / M.sut) * M.fh, M.fw, M.fh, -M.ax, -M.ay, M.fw, M.fh);
    c.restore(); return true;
  }
  // sahnede dönen 3B atlı karınca (Blender: 8 at, 1 döngü = bir at aralığı dönüş = 2 vuruş)
  const ATLIV = {"fw": 614, "fh": 544, "ax": 307.0, "ay": 540.4, "boy": 535.8};
  const ATLI = {"fw": 370, "fh": 329, "sut": 6, "n": 24, "ax": 185.0, "ay": 325.6, "boy": 321.5}, ATLI_YER = [1488, 912], ATLI_BOY = 425;   // sahne açıklığının ortası, taban sahne zemininde
  function sahneTuval(cv) {
    const dpr = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    const k = Math.max(W / MENU_ARKA[0], H / MENU_ARKA[1]); return { c, k, ox: (W - MENU_ARKA[0] * k) * 0.6, oy: (H - MENU_ARKA[1] * k) * 0.5 };
  }
  function atliCiz(cv) {
    const av = MVID.atli;
    if (cv && ATLIV && vHazir(av)) {   // video: 1 at aralığı = 1.6 sn (4 vuruş); atlar pist yönüne bakar, öndekiler başları önde sağa gider; döngü dikişsiz
      const { c, k, ox, oy } = sahneTuval(cv), M = ATLIV, sc = ATLI_BOY * k / M.boy, x = ox + ATLI_YER[0] * k, y = oy + ATLI_YER[1] * k;
      c.fillStyle = 'rgba(0,0,0,0.42)'; c.beginPath(); c.ellipse(x, y - M.boy * sc * 0.06, M.boy * sc * 0.56, M.boy * sc * 0.1, 0, 0, 7); c.fill();
      c.save(); c.translate(x, y); c.scale(sc, sc); c.imageSmoothingQuality = 'high'; c.drawImage(av, -M.ax, -M.ay, M.fw, M.fh); c.restore(); return;
    }
    const im = RES.atli; if (!cv || !ATLI || !hazir(im)) return; const { c, k, ox, oy } = sahneTuval(cv), M = ATLI;
    // 1 at aralığı = 4 vuruş (sakin dönüş). Kareler ters oynatılıp yatay aynalanır: yukarıdan bakınca saat yönünün tersine döner,
    // öndeki atlar başları önde sağa ilerler (gerçek atlı karınca gibi). Ara kareler yumuşak geçişle karışır, döngü başı sıçramaz.
    const b = window.SES && SES.vurus ? SES.vurus('savas') : performance.now() / 400, p = (M.n - ((((b % 4) + 4) % 4) / 4) * M.n) % M.n;
    const i0 = Math.floor(p) % M.n, i1 = (i0 + 1) % M.n, fr = p - Math.floor(p);
    const sc = ATLI_BOY * k / M.boy, x = ox + ATLI_YER[0] * k, y = oy + ATLI_YER[1] * k;
    c.fillStyle = 'rgba(0,0,0,0.42)'; c.beginPath(); c.ellipse(x, y - M.boy * sc * 0.06, M.boy * sc * 0.56, M.boy * sc * 0.1, 0, 0, 7); c.fill();
    c.save(); c.translate(x, y); c.scale(-sc, sc);
    const kare = (i, a) => { c.globalAlpha = a; c.drawImage(im, (i % M.sut) * M.fw, Math.floor(i / M.sut) * M.fh, M.fw, M.fh, -M.ax, -M.ay, M.fw, M.fh); };
    kare(i0, 1); if (fr > 0.02) kare(i1, fr);
    c.restore();
  }
  function palyacoCiz(cv) {
    if (!cv) return; const P = ['govde', 'kafa', 'kolSol', 'kolSag'].map(p => RES['pal_' + p]); if (!hazir(RES.pal3d) && !P.every(hazir)) return;
    const dpr = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    // arka plan "cover, 60% 50%" ile yerleşir: resim koordinatını ekrana çevir
    const k = Math.max(W / MENU_ARKA[0], H / MENU_ARKA[1]), ox = (W - MENU_ARKA[0] * k) * 0.6, oy = (H - MENU_ARKA[1] * k) * 0.5;
    const fx = ox + PAL_YER[0] * k, fy = oy + PAL_YER[1] * k, boy = PAL_BOY * k, s = boy / 480;   // parça resimleri 384×512, ayaklar y=480
    const b = window.SES && SES.vurus ? SES.vurus('savas') : performance.now() / 400, en = window.SES && SES.enerji ? SES.enerji() : 0;
    palE += ((en > 0.02 ? en : 0.55) - palE) * 0.15; const E = 0.4 + palE * 0.9;
    if (palyaco3d(c, fx, fy, boy, b, E)) return;
    const bol = Math.floor(b / 8) % 4, ph = b % 1, PI = Math.PI;
    const hop = Math.pow(Math.abs(Math.sin(PI * b)), 1.4) * E * (bol === 1 ? 1.6 : 1);
    const ezil = ph < 0.16 ? 1 - ph / 0.16 : 0;
    let don = 0.07 * Math.sin(PI * b / 2) * E, kay = bol === 3 ? Math.sin(PI * b / 4) * boy * 0.18 : 0, aynala = 1;
    if (bol === 2 && b % 8 < 2) aynala = Math.cos(PI * (b % 8));   // bir tur dönüş
    let kSol = 0.32 * Math.sin(PI * b) * E, kSag = -0.32 * Math.sin(PI * b + 0.6) * E;
    if (bol === 1) { kSol = 0.4 * Math.sin(PI * b) * E; kSag = -kSol; }   // iki kol birlikte pompalar
    if (bol === 3) { kSol = -0.25 + 0.12 * Math.sin(2 * PI * b); kSag = 0.25 - 0.12 * Math.sin(2 * PI * b + 1); }   // el sallar
    const kafa = -don * 1.3 + 0.07 * Math.sin(2 * PI * b) * E;
    // spot ışığı ve gölge
    c.save(); c.globalCompositeOperation = 'lighter'; const gr = c.createRadialGradient(fx + kay, fy - boy * 0.45, 0, fx + kay, fy - boy * 0.45, boy * 0.9);
    gr.addColorStop(0, `rgba(255,220,150,${0.10 + palE * 0.18})`); gr.addColorStop(1, 'rgba(255,180,90,0)'); c.fillStyle = gr; c.fillRect(fx + kay - boy, fy - boy * 1.4, boy * 2, boy * 1.6); c.restore();
    c.fillStyle = `rgba(0,0,0,${0.45 - hop * 0.15})`; c.beginPath(); c.ellipse(fx + kay, fy, boy * (0.32 - hop * 0.05), boy * 0.05, 0, 0, 7); c.fill();
    c.save(); c.translate(fx + kay, fy - hop * boy * 0.07); c.rotate(don); c.scale(aynala * (1 + ezil * 0.05), 1 - ezil * 0.06); c.scale(s, s); c.translate(-192, -480);
    const parca = (im, px, py, a) => { c.save(); c.translate(px, py); c.rotate(a); c.translate(-px, -py); c.drawImage(im, 0, 0, 384, 512); c.restore(); };
    c.drawImage(P[0], 0, 0, 384, 512); parca(P[2], 145, 160, kSol); parca(P[3], 239, 160, kSag); parca(P[1], 192, 150, kafa);
    c.restore();
  }
  function hdMenuCiz(el) {
    const kl = kayitListe(), anahtar = 'm' + kl.length + '|' + enIyi + '|' + (window.SES && SES.acik) + '|' + (window.SES && SES.muzikAcik);
    if (el.dataset.hdMenu === anahtar && el.classList.contains('hdMenu')) return;
    el.dataset.hdMenu = anahtar; el.className = 'acik baslikOrtu hdMenu';
    const son = kl[0];
    el.innerHTML = `<div class="hmSahne"><div class="hmArka"><canvas class="hmPalyaco"></canvas></div><canvas class="hmKivilcim"></canvas><div class="hmSis"></div><div class="hmIsik"></div><div class="hmVinyet"></div><div class="hmArka hmUst"><canvas class="hmPalyaco2"></canvas></div></div>
      <div class="hmSol">
        <img class="hmLogo" src="img/hd/logo.png?v=${SURUM}" alt="Wheel Towers">
        <div class="hmAlt">ÇARKI ÇEVİR · MAKİNELERİ ATEŞLE · LUNAPARKI KORU</div>
        <nav class="hmTuslar">
          ${son ? `<button class="hmTus hmAna" id="bDevamK"><span>DEVAM ET</span><small>${String(son.ad).replace(/</g, '&lt;')} · Dalga ${son.dalga}</small></button>` : ''}
          <button class="hmTus${son ? '' : ' hmAna'}" id="bOyna"><span>YENİ OYUN</span><small>Act I'den başla</small></button>
          ${kl.length ? `<button class="hmTus" id="bKayitlar"><span>KAYITLAR</span><small>${kl.length} kayıt</small></button>` : ''}
          <button class="hmTus" id="bNasil"><span>NASIL OYNANIR</span><small>Çark, makineler, yetenekler</small></button>
          <button class="hmTus hmCik" id="bCikis"><span>ÇIKIŞ</span><small>Oyunu kapat</small></button>
        </nav>
      </div>
      <div class="hmKart"><div class="hmKartB">EN İYİ KOŞU</div><div class="hmKartD">${enIyi ? enIyiYazi('DALGA ') : '—'}</div><div class="hmKartA">${enIyi ? (enIyi >= 20 ? 'Sonsuz mod açık' : '20. dalgayı geç, Sonsuz modu aç') : 'İlk koşun seni bekliyor'}</div></div>
      <div class="hmAltBar"><button id="hmSes" title="Sesler">${window.SES && SES.acik ? '🔊' : '🔈'} SES</button><button id="hmMuz" title="Müzik">♪ ${window.SES && SES.muzikAcik ? 'AÇIK' : 'KAPALI'}</button>${tamDestek ? '<button id="hmTam" title="Tam ekran">⛶ TAM EKRAN</button>' : ''}${kurulu() ? '' : '<button id="hmKur" class="hmKurTus" title="Uygulama olarak kur: adres çubuğu olmadan tam ekran açılır">📲 KUR</button>'}<span>v1.0 · ${window.HD ? "HD" : "MOBİL"} · ${innerWidth}×${innerHeight}</span></div>`;
    const tikla = () => ses('kur');
    $('bOyna').onclick = () => { tikla();   // önce zorluk seçimi
      const nav = el.querySelector('.hmTuslar'); el.dataset.hdMenu = '';
      nav.innerHTML = `<div class="hmZorB">ZORLUK SEÇ</div>
        <button class="hmTus hmZor" data-z="kolay"><span>KOLAY</span><small>Rahat oyna, lunaparkı tanı</small></button>
        <button class="hmTus hmZor hmAna" data-z="normal"><span>NORMAL</span><small>Önerilen: her dalga bir sınav</small></button>
        <button class="hmTus hmZor" data-z="zor"><span>ZOR</span><small>Canavarlar çok daha dayanıklı</small></button>
        <button class="hmTus hmGeri"><span>‹ GERİ</span></button>`;
      nav.querySelectorAll('.hmZor').forEach(b => b.onclick = () => { tikla(); const z = b.dataset.z; localStorage.setItem('ck_zorluk', z);
        yeniOyun(); o.zorluk = z; gecis(() => { baslikAcik = false; ciz(); afis(ZORAD[z], 'ZORLUK', z === 'zor' ? '#ff6a5a' : z === 'kolay' ? '#7cc35a' : '#f2c14e', 1600); }); });
      nav.querySelector('.hmGeri').onclick = () => { tikla(); el.dataset.hdMenu = ''; hdMenuCiz(el); };
      const son = nav.querySelector(`[data-z="${localStorage.getItem('ck_zorluk') || 'normal'}"]`); if (son) son.focus(); };
    $('bNasil').onclick = () => { baslikAcik = false; ogretici = true; ciz(); };
    $('bCikis').onclick = () => cikisOnay($('bCikis'));
    if ($('bDevamK')) $('bDevamK').onclick = () => { tikla(); kayitYukle(kayitListe()[0]); };
    if ($('bKayitlar')) $('bKayitlar').onclick = () => { kayitEkran = true; ciz(); };
    $('hmSes').onclick = () => { SES.sesAc(!SES.acik); sesTus(); ciz(); };
    $('hmMuz').onclick = () => { SES.muzikAc(!SES.muzikAcik); sesTus(); ciz(); };
    if ($('hmTam')) $('hmTam').onclick = () => $('bTam').onclick();
    if ($('hmKur')) $('hmKur').onclick = () => { if (window.__kurIstem) { window.__kurIstem.prompt(); window.__kurIstem.userChoice.then(() => { window.__kurIstem = null; ciz(); }).catch(() => {}); }
      else { const k = document.createElement('div'); k.className = 'hmBilgi'; const ios = /iPad|iPhone|Macintosh/.test(navigator.userAgent);
        k.innerHTML = '<b>UYGULAMA OLARAK KUR</b><p>' + (ios ? 'Safari\'de <b>Paylaş ⬆</b> düğmesine dokun → <b>Ana Ekrana Ekle</b>.' : 'Chrome\'da sağ üstteki <b>⋮</b> menüsüne dokun → <b>Uygulamayı yükle</b> ya da <b>Ana ekrana ekle</b>.') + '</p><p>Sonra oyunu ana ekrandaki <b>Wheel Towers</b> simgesinden aç: adres çubuğu olmadan, tam ekran açılır.</p><button>TAMAM</button>';
        k.querySelector('button').onclick = () => k.remove(); $('ortu').appendChild(k); } };
    el.querySelectorAll('.hmTus').forEach(b => b.onmouseenter = () => ses('uzer'));
    // kıvılcım + fareyle derinlik
    const pv = el.querySelector('.hmPalyaco'), pv2 = el.querySelector('.hmPalyaco2'), kv = el.querySelector('.hmKivilcim'), kg = kv.getContext('2d'), sahne = el.querySelector('.hmSahne'), P = [], FIS = [];
    let mx = 0, my = 0, sx = 0, sy = 0;
    el.onmousemove = e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; };
    cancelAnimationFrame(hdMenuAnim);
    const kare = () => {
      if (!el.classList.contains('hdMenu') || !el.isConnected) { menuVideoDur(); return; }
      const W = kv.clientWidth, H = kv.clientHeight; if (kv.width !== W || kv.height !== H) { kv.width = W; kv.height = H; }
      sx += (mx - sx) * 0.04; sy += (my - sy) * 0.04;
      sahne.style.setProperty('--px', sx.toFixed(4)); sahne.style.setProperty('--py', sy.toFixed(4));
      // lunapark ambiyansı: ışıkta süzülen altın tozlar + gökyüzünde ara ara havai fişek
      if (P.length < 70) P.push({ x: Math.random() * W, y: H * (0.35 + Math.random() * 0.6), vx: (Math.random() - 0.5) * 0.25, vy: -(0.05 + Math.random() * 0.25), r: 0.6 + Math.random() * 1.4, t: 0, o: 400 + Math.random() * 600, f: Math.random() * 6 });
      if (FIS.length < 3 && Math.random() < 0.02) {
        const fx = W * (0.36 + Math.random() * 0.56), fy = H * (0.04 + Math.random() * 0.13), renk = [[255, 210, 110], [255, 90, 80], [200, 120, 255], [120, 220, 255], [255, 150, 220]][Math.random() * 5 | 0], n = 34 + (Math.random() * 20 | 0), hz = 1.2 + Math.random() * 1.3;
        const par = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random() * 0.1; const v = hz * (0.45 + Math.random() * 0.55); par.push({ x: fx, y: fy, vx: Math.cos(a) * v, vy: Math.sin(a) * v }); }
        FIS.push({ par, renk, t: 0, o: 90 + Math.random() * 30, fx, fy });
      }
      kg.clearRect(0, 0, W, H); kg.globalCompositeOperation = 'lighter';
      for (let j = FIS.length - 1; j >= 0; j--) {
        const F = FIS[j]; F.t++; const k = F.t / F.o; if (k >= 1) { FIS.splice(j, 1); continue; }
        if (F.t < 8) { const fl = kg.createRadialGradient(F.fx, F.fy, 0, F.fx, F.fy, 60); fl.addColorStop(0, `rgba(${F.renk},${0.35 * (1 - F.t / 8)})`); fl.addColorStop(1, `rgba(${F.renk},0)`); kg.fillStyle = fl; kg.fillRect(F.fx - 60, F.fy - 60, 120, 120); }
        const al = (1 - k) * (1 - k) * (0.6 + 0.4 * Math.sin(F.t * 0.9));
        kg.strokeStyle = `rgba(${F.renk},${al})`; kg.lineWidth = 2; kg.beginPath();
        for (const q of F.par) { q.vx *= 0.975; q.vy = q.vy * 0.975 + 0.018; q.x += q.vx; q.y += q.vy; kg.moveTo(q.x - q.vx * 5, q.y - q.vy * 5); kg.lineTo(q.x, q.y); }
        kg.stroke(); kg.fillStyle = `rgba(255,250,235,${al * 0.6})`;
        for (const q of F.par) kg.fillRect(q.x - 1.2, q.y - 1.2, 2.4, 2.4);
      }
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i]; p.t++; p.x += p.vx + Math.sin((p.t + p.f * 40) / 60) * 0.18 - sx * 0.3; p.y += p.vy;
        const k = p.t / p.o; if (k >= 1 || p.y < -10) { P.splice(i, 1); continue; }
        const a = Math.sin(k * Math.PI) * (0.35 + 0.3 * Math.sin(p.t / 9 + p.f));
        const gr = kg.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.5); gr.addColorStop(0, `rgba(255,236,180,${a})`); gr.addColorStop(1, 'rgba(255,200,120,0)');
        kg.fillStyle = gr; kg.beginPath(); kg.arc(p.x, p.y, p.r * 3.5, 0, 7); kg.fill();
      }
      kg.globalCompositeOperation = 'source-over';
      atliCiz(pv); palyacoCiz(pv2);
      hdMenuAnim = requestAnimationFrame(kare);
    };
    hdMenuAnim = requestAnimationFrame(kare);
  }
  // yatay telefonda dükkan paneli açılır pencere: dalga bitince açılır, kapatılabilir, dalga başlayınca kapanır
  var yatayTel = matchMedia('(orientation: landscape) and (max-height: 520px) and (max-width: 940px)');
  var panelAcik = true, oncekiFaz = null;
  function ciz() {
    if (o.faz !== oncekiFaz) { if (o.faz === 'savas') panelAcik = false; else if ((o.faz === 'dukkan' || o.faz === 'hazir') && oncekiFaz === 'savas') panelAcik = true; oncekiFaz = o.faz; }
    document.body.classList.toggle('panelAcik', panelAcik && (o.faz === 'hazir' || o.faz === 'dukkan') && !baslikAcik);
    document.body.classList.toggle('panelVar', o.faz === 'hazir' || o.faz === 'dukkan');
    document.body.classList.toggle('savasta', o.faz === 'savas'); document.body.classList.toggle('actFaz', o.faz === 'act'); if (o.st && o.faz !== 'savas') o.carkAci = o.st.cark.aci; ustCiz(); tusCiz(); panelCiz(); ortuCiz(); yuvaMenuCiz(); }
  // ---------- yuva menüsü: yuvaya dokununca kule seçenekleri haritada, yuvanın etrafında ----------
  const yMenu = document.createElement('div'); yMenu.id = 'yuvaMenu'; $('harita').appendChild(yMenu);
  function yuvaMenuCiz() {
    if (secYuva == null || (o.faz !== 'hazir' && o.faz !== 'dukkan') || baslikAcik || durdu) { yMenu.innerHTML = ''; yMenu.className = ''; return; }
    const rc = el => { const r = el.getBoundingClientRect(); return { left: r.left / OLCEK, top: r.top / OLCEK, width: r.width / OLCEK, height: r.height / OLCEK }; };
    const hr = rc($('harita')), tr = rc(tuval), s = tr.width / TW;
    const [yx, yy] = CK.YUVA[secYuva], cx = tr.left - hr.left + (yx + EK) * s, cy = tr.top - hr.top + (yy - 14) * s;
    const k = o.kuleler[secYuva], B = Math.max(46, Math.min(58, 50 * s)), R = B * 1.32, W = Math.min(tr.width, hr.width), H = tr.height, ox = Math.max(0, tr.left - hr.left), oy = tr.top - hr.top;
    const yer = (a, r) => { let x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; x = Math.max(ox + B / 2 + 2, Math.min(ox + W - B / 2 - 2, x)); y = Math.max(oy + B / 2 + 2, Math.min(oy + H - B / 2 - 14, y)); return `left:${x - B / 2}px;top:${y - B / 2}px;width:${B}px;height:${B}px`; };
    let h = `<div class="yHalka" style="left:${cx - R}px;top:${cy - R}px;width:${R * 2}px;height:${R * 2}px"></div>`;
    if (!k) {
      const L = Object.keys(CK.KULE);
      L.forEach((t, i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / L.length, f = CK.kurFiyati(o, t);
        h += `<button class="yBtn${o.altin < f ? ' pahali' : ''}" data-ykur="${t}" style="${yer(a, R)}" title="${CK.KULE[t].ad}: ${CK.KULE[t].acik}"><img src="${IMG}kule_${t}.png?v=${SURUM}" alt=""><span class="yF">${f}</span></button>`; });
    } else {
      const f = CK.yukseltFiyati(k, o);
      h += `<button class="yBtn yYuk${!f || o.altin < f ? ' pahali' : ''}" data-yis="yuk" style="${yer(-Math.PI / 2, R)}" title="Güçlendir"><b>${f ? '★' + (k.sev + 1) : 'MAX'}</b>${f ? `<span class="yF">${f}</span>` : ''}</button>`;
      h += `<div class="yBtn yKalici" style="${yer(Math.PI / 2, R)}" title="Kurulan kule yeni oyuna kadar satılamaz ve değiştirilemez"><b>🔒</b><span class="yF">KALICI</span></div>`;
    }
    yMenu.innerHTML = h; yMenu.className = 'acik';
    yMenu.querySelectorAll('[data-ykur]').forEach(b => b.onpointerdown = ev => { ev.stopPropagation(); ev.preventDefault(); const t = b.dataset.ykur, vardi = o.cark.includes(t);
      if (CK.kuleKur(o, secYuva, t)) { ses('kur'); yaz(`${CK.KULE[t].ad} kuruldu.` + (!vardi && o.cark.includes(t) ? ` Çarka bedava ${DIL_AD[t]} dilimi eklendi.` : '')); const [x, y] = CK.YUVA[secYuva]; patlat(x, y - 10, 22, PAL_ALTIN, 70, 0.6, 3, true); secYuva = null; } else ses('bos'); ciz(); });
    yMenu.querySelectorAll('[data-yis]').forEach(b => b.onpointerdown = ev => { ev.stopPropagation(); ev.preventDefault();
      if (b.dataset.yis === 'yuk') { if (CK.kuleYukselt(o, secYuva)) { ses('kur'); yaz('Kule güçlendi.'); const [x, y] = CK.YUVA[secYuva]; patlat(x, y - 20, 26, PAL_MOR, 80, 0.7, 3, true); } else ses('bos'); }
      ciz(); });
  }
  addEventListener('resize', () => yuvaMenuCiz());


  // ---------- tuşlar ----------
  // yetenek kısayolları: üst sıra 1 2 3, alt sıra Q W E
  const YET_TUS = ['Digit1', 'Digit2', 'Digit3', 'KeyQ', 'KeyW', 'KeyE', 'Digit4', 'Digit5', 'Digit6', 'KeyA', 'KeyS', 'KeyD'], YET_AD = ['1', '2', '3', 'Q', 'W', 'E', '4', '5', '6', 'A', 'S', 'D'];
  document.addEventListener('keydown', ev => {
    if (ev.repeat || (ev.target && ev.target.tagName === 'INPUT' && ev.target.type !== 'range')) return;
    if (ev.code === 'Escape' && baslikAcik && window.HD && !kayitEkran && $('bCikis')) { cikisOnay($('bCikis')); return; }   // ana menüde ESC: çıkış (iki kez)
    if (ev.code === 'Escape' || ev.code === 'KeyP') { if (!baslikAcik && !ogretici && o.faz !== 'bitti' && o.faz !== 'kazandi' && o.faz !== 'emanet' && o.faz !== 'act') { durdu = !durdu; ciz(); } return; }
    if (durdu) return;
    if (ev.code === 'Space') { ev.preventDefault(); if (o.faz === 'savas') bas(); else bosTutBasla(); }
    else if (window.HD && /^Digit[1-5]$/.test(ev.code)) { if (o.faz === 'savas') { const ad = bar[+ev.code[5] - 1]; if (ad && CK.YETENEK[ad]) yetenekTik(ad); } }
    else if (window.HD && ['KeyA', 'KeyS', 'KeyD', 'KeyF'].includes(ev.code)) { const ad = BUFF_YET()[['KeyA', 'KeyS', 'KeyD', 'KeyF'].indexOf(ev.code)]; if (ad && o.faz === 'savas') yetenekTik(ad); }
    else if (window.HD && ev.code === 'KeyB') { kitapAcik = !kitapAcik; kitapSec = null; sonYet = ''; yetCiz(); }
    else if (!window.HD && YET_TUS.includes(ev.code)) yetenekTik(Object.keys(CK.YETENEK)[YET_TUS.indexOf(ev.code)]);
    else if (ev.code === 'Enter') { ev.preventDefault(); if (o.faz === 'hazir') dalgaBaslat(); else if (o.faz === 'dukkan') dukkanBitir(); }
  });
  document.addEventListener('keyup', ev => { if (ev.code === 'Space') { ev.preventDefault(); bosTutBitir(true); birak(); } });
  const sesTus = () => { if (!window.SES) return; $('bSes').classList.toggle('kapali', !SES.acik); $('bMuzik').classList.toggle('kapali', !SES.muzikAcik); };
  if ($('bSes')) { $('bSes').onclick = () => { SES.sesAc(!SES.acik); sesTus(); }; $('bMuzik').onclick = () => { SES.muzikAc(!SES.muzikAcik); sesTus(); }; sesTus(); }
  $('bHiz').onclick = () => { hiz = hiz === 1 ? 2 : 1; $('bHiz').textContent = '×' + hiz; };
  // ---------- tam ekran + yatay kilit (telefonda ilk dokunuşta kendiliğinden) ----------
  const tamDestek = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  if (tamDestek) document.body.classList.add('tamVar');
  function tamEkran() {
    const d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen;
    if (!f || document.fullscreenElement || document.webkitFullscreenElement) return;
    try { Promise.resolve(f.call(d, { navigationUI: 'hide' })).then(() => { try { const p = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (p && p.catch) p.catch(() => {}); } catch (e) {} }).catch(() => {}); } catch (e) {}
  }
  $('bTam').onclick = () => { if (document.fullscreenElement || document.webkitFullscreenElement) { tamKapatti = true; (document.exitFullscreen || document.webkitExitFullscreen).call(document); } else { tamKapatti = false; tamEkran(); } };
  const dokunmatik = matchMedia('(pointer: coarse)').matches;
  let tamKapatti = false;
  const tamMi = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  if ((dokunmatik || window.HD) && tamDestek) document.addEventListener('click', () => { if (!tamMi() && !tamKapatti) tamEkran(); }, true);
  // kısa yatay ekranda oyunu 390px yüksekliğe göre kurup tüm ekranı dolduracak kadar ölçekle
  function olcekle() {
    const w = innerWidth, h = innerHeight; let z = 1;
    if (w > h && h < 390) z = Math.max(0.55, h / 390);
    if (window.HD && w > h) z = Math.max(0.45, Math.min(2.6, h / 860, w / 1500));   // bilgisayar: her şey ekranla birlikte büyür
    if (window.HD && w <= h) z = Math.max(0.5, Math.min(2.6, w / 900, h / 1300));   // dik tablet
    document.documentElement.classList.toggle('dikey', !!window.HD && w <= h);
    OLCEK = z; document.documentElement.style.zoom = z === 1 ? '' : z;
    document.documentElement.style.setProperty('--H', (h / z) + 'px'); document.documentElement.style.setProperty('--W', (w / z) + 'px');
    // çark boyutu sabit: yön değişmedikçe yalnızca küçülebilir (adres çubuğu gidip gelince büyüyüp küçülmesin)
    const yon = w > h ? 'y' : 'd';
    if (yon !== carkYon) { carkYon = yon; carkEkran = Infinity; }
    const haritaG = (h / z - 10) * 384 / 594 + 10, genis = (w / z - haritaG - 296) * z;
    carkEkran = Math.min(carkEkran, h - 44 * z, genis);
    document.documentElement.style.setProperty('--CW', Math.max(120, carkEkran / z) + 'px');
  }
  var carkYon = null, carkEkran = Infinity;
  olcekle(); addEventListener('resize', olcekle); addEventListener('orientationchange', () => setTimeout(olcekle, 200));
  document.addEventListener('fullscreenchange', () => setTimeout(() => { carkEkran = Infinity; olcekle(); }, 150));
  // dikey tutulan telefonda "yatay çevir" uyarısı (bir kez kapatılabilir)
  let dikeyTamam = false; try { dikeyTamam = sessionStorage.getItem('ck_dikey') === '1'; } catch (e) {}
  if (dokunmatik && !dikeyTamam) document.body.classList.add('dondurGoster');
  $('bDikey').onclick = ev => { ev.stopPropagation(); document.body.classList.remove('dondurGoster'); try { sessionStorage.setItem('ck_dikey', '1'); } catch (e) {} };
  $('bDukkan').onclick = () => { panelAcik = !panelAcik; ciz(); };
  $('bYeni').onclick = () => { if (!baslikAcik && !ogretici && o.faz !== 'bitti' && o.faz !== 'kazandi' && o.faz !== 'emanet' && o.faz !== 'act') { durdu = !durdu; ciz(); } };

  // piksel ipucu kutusu: tarayıcının title balonu yerine
  const tt = $('tt');
  let sonDokun = 0; document.addEventListener('pointerdown', ev => { if (ev.pointerType !== 'mouse') { sonDokun = performance.now(); tt.className = ''; } }, true);
  document.addEventListener('mouseover', ev => { if (performance.now() - sonDokun < 900) return; if (ev.target.closest && ev.target.closest('button:not(:disabled), .kart') && ev.target.closest('button, .kart') !== (ev.relatedTarget && ev.relatedTarget.closest && ev.relatedTarget.closest('button, .kart'))) ses('uzer'); });
  document.addEventListener('mouseover', ev => { if (performance.now() - sonDokun < 900) { tt.className = ''; return; } const el = ev.target.closest('[title],[data-tt]'); if (!el) { tt.className = ''; return; } if (el.title) { el.dataset.tt = el.title; el.removeAttribute('title'); } tt.textContent = el.dataset.tt; tt.className = 'acik'; });
  document.addEventListener('mousemove', ev => { if (!tt.className) return; const w = tt.offsetWidth, h = tt.offsetHeight; let x = ev.clientX + 14, y = ev.clientY + 16; if (x + w > innerWidth - 4) x = ev.clientX - w - 10; if (y + h > innerHeight - 4) y = ev.clientY - h - 10; tt.style.transform = `translate(${x}px,${y}px)`; });
  document.addEventListener('mouseout', ev => { if (!ev.relatedTarget || !ev.relatedTarget.closest || !ev.relatedTarget.closest('[data-tt]')) tt.className = ''; });
  // yükleme ekranı: görseller bitince açılır
  { const yk = $('yukle'), t0 = performance.now(); const bak = () => { const l = Object.values(RES), n = l.filter(i => i.complete).length, q = l.length ? n / l.length : 1; yk.querySelector('i').style.width = Math.round(q * 100) + '%'; yk.querySelector('span').textContent = 'LUNAPARK HAZIRLANIYOR ' + Math.round(q * 100) + '%'; if (q >= 1 && performance.now() - t0 > 500) { isit().then(() => { yk.classList.add('bitti'); setTimeout(() => yk.remove(), 400); }); } else setTimeout(bak, 60); }; bak(); }
  // ısınma: tarayıcı resmi/süzgeci ilk çizildiği an çözüp ekran kartına yükler → savaş başında 100-200 ms takılma.
  // yükleme ekranı kalkmadan hepsini bir kez görünmez çizerek bu işi önceden yaptır.
  async function isit() {
    try {
      const l = Object.values(RES).filter(hazir);
      await Promise.all(l.map(i => i.decode ? i.decode().catch(() => {}) : 0));
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 0.004;
      l.forEach(i => { try { g.drawImage(i, 0, 0, 3, 3); } catch (e) { } });
      const ornek = l.find(i => /d_goblin|kule_ok/.test(i.src)) || l[0];
      if (ornek) ['brightness(3.2) saturate(0)', 'hue-rotate(160deg) saturate(1.6) brightness(1.15)', 'sepia(1) saturate(4) hue-rotate(-20deg)', ...Object.values(TFILTRE)].forEach(f => { g.filter = f; try { g.drawImage(ornek, 0, 0, 3, 3); } catch (e) { } });
      g.filter = 'none'; g.globalCompositeOperation = 'lighter'; g.fillStyle = '#fff'; g.fillRect(0, 0, 2, 2);
      g.restore();
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    } catch (e) { }
  }
  yeniOyun();
  requestAnimationFrame(dongu);
  window.__ck = { o: () => o, ciz };
})();
