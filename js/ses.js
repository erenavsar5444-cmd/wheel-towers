// Çark Kuleleri — ses motoru (lunapark müziği: kaliope/müzik kutusu/tuba; efektler 8-bit) (WebAudio ile anlık üretilir, dosya yok)
// Mikser (genel/müzik/efekt), yankı, stereo konum, perde çeşitlemesi,
// parçalar arası geçiş (menü / dükkân / savaş / boss), tehlike ve duraklatma filtresi.
(function (kok) {
  'use strict';
  let analiz = null, anVeri = null, kaynakT0 = 0, kaynakAd = null;
  let ac = null, ana = null, efS = null, muzS = null, muzMix = null, muzFil = null, duck = null, yanki = null, yankiG = null;
  let acik = localStorage.getItem('ck_ses') !== '0', muzikAcik = localStorage.getItem('ck_muzik') !== '0';
  const ayar = { genel: +(localStorage.getItem('ck_genel') ?? 0.8), muzik: +(localStorage.getItem('ck_muzSes') ?? 0.7), efekt: +(localStorage.getItem('ck_efSes') ?? 0.8) };
  const son = {};
  let cikis = null, perde = 1;   // o anki efektin stereo çıkışı ve perde çarpanı

  function hazirla() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    ac = new AC();
    const kom = ac.createDynamicsCompressor(); kom.threshold.value = -14; kom.ratio.value = 4; kom.connect(ac.destination);
    ana = ac.createGain(); ana.connect(kom);
    // yankı: üretilmiş dürtü yanıtı (1.6 sn sönen gürültü)
    yanki = ac.createConvolver(); const L = Math.floor(ac.sampleRate * 1.6), ir = ac.createBuffer(2, L, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3.2); }
    yanki.buffer = ir; yankiG = ac.createGain(); yankiG.gain.value = 0.5; yanki.connect(yankiG); yankiG.connect(ana);
    efS = ac.createGain(); efS.connect(ana);
    const efY = ac.createGain(); efY.gain.value = 0.16; efS.connect(efY); efY.connect(yanki);
    // müzik: parça karışımı → ducking → filtre → müzik seviyesi
    muzMix = ac.createGain(); duck = ac.createGain(); muzFil = ac.createBiquadFilter(); muzFil.type = 'lowpass'; muzFil.frequency.value = 20000; muzFil.Q.value = 0.7;
    muzS = ac.createGain(); muzMix.connect(duck); duck.connect(muzFil); muzFil.connect(muzS); muzS.connect(ana);
    analiz = ac.createAnalyser(); analiz.fftSize = 1024; analiz.smoothingTimeConstant = 0.55; muzFil.connect(analiz); anVeri = new Uint8Array(analiz.frequencyBinCount);   // menü palyaçosu için ritim
    const muzY = ac.createGain(); muzY.gain.value = 0.12; muzFil.connect(muzY); muzY.connect(yanki);
    seviye();
    cikis = efS;
    muzikBasla();
    ['menu', 'dukkan', 'savas', 'boss'].forEach(kayitYukle); efYukle();
    return true;
  }
  function seviye() {
    if (!ac) return; const t = ac.currentTime;
    ana.gain.setTargetAtTime(0.65 * ayar.genel, t, 0.05);
    efS.gain.setTargetAtTime(acik ? 0.95 * ayar.efekt : 0, t, 0.05);
    muzS.gain.setTargetAtTime(muzikAcik && acik ? 0.42 * ayar.muzik : 0, t, 0.1);
  }

  // ---------- temel sentez ----------
  function nota(tip, f1, f2, sure, vol, gec = 0, hedef = cikis || efS, detune = 0) {
    const t = ac.currentTime + Math.max(0, gec), os = ac.createOscillator(), gn = ac.createGain();
    const p = hedef === cikis ? perde : 1;
    os.type = tip; os.frequency.setValueAtTime(f1 * p, t); if (detune) os.detune.value = detune;
    if (f2 && f2 !== f1) os.frequency.exponentialRampToValueAtTime(Math.max(20, f2 * p), t + sure);
    gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    os.connect(gn); gn.connect(hedef); os.start(t); os.stop(t + sure + 0.03);
  }
  // yumuşak pad: testere → alçak geçiren, uzun atak/bırakma
  function ped(f, sure, vol, gec, hedef) {
    const t = ac.currentTime + Math.max(0, gec), os = ac.createOscillator(), fl = ac.createBiquadFilter(), gn = ac.createGain();
    os.type = 'sawtooth'; os.frequency.value = f; os.detune.value = (Math.random() - 0.5) * 12;
    fl.type = 'lowpass'; fl.frequency.setValueAtTime(500, t); fl.frequency.linearRampToValueAtTime(1300, t + sure * 0.5); fl.frequency.linearRampToValueAtTime(600, t + sure);
    gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(vol, t + sure * 0.3); gn.gain.linearRampToValueAtTime(0.0001, t + sure);
    os.connect(fl); fl.connect(gn); gn.connect(hedef); os.start(t); os.stop(t + sure + 0.05);
  }
  let gurBuf = null;
  function gurultu(sure, vol, f = 1200, gec = 0, tip = 'lowpass', hedef = cikis || efS, f2) {
    if (!gurBuf) { gurBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = gurBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t = ac.currentTime + Math.max(0, gec), s = ac.createBufferSource(), fl = ac.createBiquadFilter(), gn = ac.createGain();
    s.buffer = gurBuf; fl.type = tip; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + sure); fl.Q.value = tip === 'bandpass' ? 2.5 : 0.7;
    gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    s.connect(fl); fl.connect(gn); gn.connect(hedef); s.start(t, Math.random() * 0.5); s.stop(t + sure + 0.03);
  }
  function duckYap(miktar = 0.45, sure = 0.7) { if (!duck) return; const t = ac.currentTime; duck.gain.cancelScheduledValues(t); duck.gain.setValueAtTime(miktar, t); duck.gain.linearRampToValueAtTime(1, t + sure); }

  // ---------- efektler ----------
  const SES = {
    tik: () => nota('square', 1400, 900, 0.03, 0.07),
    uzer: () => nota('square', 1800, 1800, 0.015, 0.025),
    durdu: () => { nota('square', 660, 660, 0.08, 0.12); nota('square', 990, 990, 0.14, 0.1, 0.07); nota('triangle', 1980, 1980, 0.12, 0.05, 0.07); },
    bos: () => { nota('triangle', 220, 110, 0.25, 0.15); nota('square', 110, 80, 0.2, 0.04); },
    ok: () => { gurultu(0.07, 0.12, 3500, 0, 'highpass', undefined, 1500); nota('triangle', 950, 300, 0.08, 0.07); },
    alev: () => { gurultu(0.35, 0.17, 700, 0, 'lowpass', undefined, 2200); gurultu(0.2, 0.06, 3000, 0.05, 'bandpass'); },
    buz: () => { nota('sine', 1800, 2600, 0.12, 0.06); nota('sine', 2400, 3200, 0.1, 0.05, 0.04); nota('triangle', 3600, 3600, 0.06, 0.03, 0.08); },
    top: () => { nota('square', 140, 50, 0.22, 0.18); gurultu(0.25, 0.18, 500); },
    gok: () => { gurultu(0.25, 0.3, 7000, 0, 'highpass', undefined, 1500); nota('sawtooth', 1600, 120, 0.2, 0.08); gurultu(1.4, 0.32, 260, 0.06, 'lowpass', undefined, 60); gurultu(0.9, 0.18, 140, 0.35, 'lowpass', undefined, 50); nota('sine', 55, 32, 1.2, 0.18, 0.05); },
    simsek: () => { gurultu(0.2, 0.22, 6000, 0, 'highpass', undefined, 2000); nota('sawtooth', 1400, 180, 0.16, 0.06); nota('square', 90, 60, 0.12, 0.08, 0.02); },
    patla: () => { nota('square', 90, 38, 0.32, 0.2); gurultu(0.4, 0.24, 900, 0, 'lowpass', undefined, 150); duckYap(0.7, 0.4); },
    olum: () => { nota('square', 520, 120, 0.12, 0.07); gurultu(0.08, 0.05, 2000, 0, 'bandpass'); },
    altin: () => { nota('square', 1320, 1320, 0.05, 0.06); nota('square', 1760, 1760, 0.09, 0.06, 0.05); },
    kacis: () => { nota('sawtooth', 300, 80, 0.4, 0.18); nota('square', 150, 60, 0.4, 0.1); gurultu(0.3, 0.12, 400); duckYap(0.5, 0.6); },
    jackpot: () => { duckYap(0.3, 1.2); [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { nota('square', f, f, 0.16, 0.1, i * 0.07); nota('triangle', f * 2, f * 2, 0.1, 0.05, i * 0.07 + 0.035); }); gurultu(0.9, 0.06, 7000, 0.4, 'highpass'); },
    zincir: () => [784, 988, 1175, 1568].forEach((f, i) => nota('square', f, f, 0.08, 0.075, i * 0.045)),
    yetenek: () => { nota('sawtooth', 200, 900, 0.28, 0.09); nota('sine', 400, 1600, 0.32, 0.07, 0.05); gurultu(0.3, 0.05, 2000, 0, 'bandpass', undefined, 6000); },
    meteor: () => { duckYap(0.45, 0.9); gurultu(0.7, 0.24, 300, 0, 'lowpass', undefined, 80); nota('sawtooth', 170, 35, 0.6, 0.13); nota('square', 60, 30, 0.5, 0.12, 0.03); },
    dusus: () => { gurultu(0.5, 0.07, 800, 0, 'bandpass', undefined, 3500); nota('sine', 900, 300, 0.5, 0.03); },
    kaya: () => { nota('square', 110, 45, 0.18, 0.15); gurultu(0.2, 0.15, 600); },
    kur: () => { nota('square', 392, 392, 0.06, 0.1); nota('square', 523, 523, 0.06, 0.1, 0.06); nota('square', 784, 784, 0.12, 0.1, 0.12); gurultu(0.15, 0.08, 300, 0.1); },
    tikla: () => nota('square', 880, 880, 0.03, 0.06),
    dalga: () => [392, 523, 659].forEach((f, i) => nota('square', f, f, 0.15, 0.1, i * 0.12)),
    afis: () => { gurultu(0.45, 0.09, 400, 0, 'bandpass', undefined, 4000); nota('triangle', 220, 440, 0.3, 0.05); },
    boss: () => { duckYap(0.25, 1.6); nota('sawtooth', 70, 45, 1.2, 0.2); nota('square', 105, 52, 1.1, 0.1, 0.05, undefined, 15); gurultu(1.1, 0.18, 300, 0, 'lowpass', undefined, 900); nota('sawtooth', 140, 90, 0.9, 0.06, 0.1, undefined, -20); },
    kalp: () => { nota('sine', 70, 45, 0.12, 0.35); nota('sine', 65, 40, 0.14, 0.28, 0.16); },
    zafer: () => { duckYap(0.05, 3); [523, 659, 784, 659, 784, 1047, 1319].forEach((f, i) => { nota('square', f, f, 0.2, 0.1, i * 0.13); nota('triangle', f / 2, f / 2, 0.22, 0.12, i * 0.13); }); [1047, 1319, 1568].forEach(f => nota('triangle', f, f, 1.4, 0.06, 0.95)); },
    yenilgi: () => { duckYap(0.05, 3); [392, 349, 311, 262].forEach((f, i) => { nota('triangle', f, f * 0.97, 0.36, 0.15, i * 0.26); nota('square', f / 2, f / 2 * 0.97, 0.34, 0.05, i * 0.26); }); nota('sawtooth', 131, 65, 1.6, 0.08, 1.05); },
    guc: () => nota('sine', 600, 1200, 0.15, 0.05),
  };
  const ARALIK = { tik: 25, uzer: 40, ok: 45, alev: 90, buz: 90, top: 70, simsek: 60, olum: 40, altin: 50, kaya: 60, guc: 120, dusus: 120, afis: 300, kalp: 300 };
  // x: haritadaki konum (0–384) → stereo; perde her seferinde biraz oynar
  // gerçek enstrüman efektleri (img/ses/ef_*.mp3); yüklenmeyen efekt eski sentezle çalar
  // lunapark efektleri (img/ses/ef_*.mp3, araclar/ses_tasarim.py): tahta çark mandalı, balon, palyaço kornası, sirk düdüğü, kaliope...
  // sık çalanların birkaç çeşidi var, her seferinde rastgele biri; yüklenmeyen efekt eski sentezle çalar
  const EF = {}, EF_COK = { tik: 3, ok: 3, olum: 3, altin: 3, alev: 2, buz: 2, top: 2, simsek: 2 }, EF_AD = Object.keys(SES);
  const EF_SES = { tik: 0.32, uzer: 0.22, tikla: 0.38, ok: 0.42, alev: 0.5, buz: 0.5, top: 0.6, simsek: 0.48, olum: 0.55, altin: 0.42, kalp: 0.8, kur: 0.7, durdu: 0.75, zincir: 0.7, bos: 0.7, kacis: 0.8, kaya: 0.7, guc: 0.5 };
  function efYukle() { EF_AD.forEach(ad => { for (let i = 1; i <= (EF_COK[ad] || 1); i++) { const y = 'img/ses/ef_' + ad + (i > 1 ? '_' + i : '') + '.mp3', d = window.__D && window.__D[y];
    fetch(d || y + '?v=2').then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(buf => { (EF[ad] = EF[ad] || []).push(buf); }).catch(() => {}); } }); }
  function cal(ad, x) {
    if (!acik || !SES[ad] || !hazirla()) return;
    const n = performance.now(); if (son[ad] && n - son[ad] < (ARALIK[ad] || 0)) return; son[ad] = n;
    try {
      if (x != null && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-0.75, Math.min(0.75, (x / 384) * 1.5 - 0.75)); p.connect(efS); cikis = p; } else cikis = efS;
      perde = /^(zafer|yenilgi|jackpot|zincir|dalga|durdu|boss)$/.test(ad) ? 1 : 0.94 + Math.random() * 0.12;
      if (EF[ad]) { const k = ac.createBufferSource(), g = ac.createGain(); k.buffer = EF[ad][Math.floor(Math.random() * EF[ad].length)]; k.playbackRate.value = perde; g.gain.value = EF_SES[ad] || 0.9; k.connect(g); g.connect(cikis); k.start(); }   // gerçek enstrüman örneği
      else SES[ad]();
    } catch (e) { /* ses hatası oyunu durdurmasın */ }
    cikis = efS; perde = 1;
  }

  // ---------- müzik ----------
  const mf = m => 440 * Math.pow(2, (m - 69) / 12);
  const MAJ = [0, 4, 7], MIN = [0, 3, 7];
  const PARCA = {
    // gizemli menü: La minör, yavaş, ped + arpej
    menu: { bpm: 84, stil: 'menu', kok: [45, 41, 48, 43, 45, 41, 43, 45], akor: [MIN, MAJ, MAJ, MAJ, MIN, MAJ, MAJ, MIN], mel: [
      [76, 0, 0, 0, 74, 0, 72, 0, 69, 0, 0, 0, 0, 0, 0, 0], [72, 0, 0, 0, 74, 0, 76, 0, 77, 0, 0, 0, 76, 0, 0, 0],
      [79, 0, 0, 0, 76, 0, 0, 0, 72, 0, 74, 0, 76, 0, 0, 0], [74, 0, 0, 0, 0, 0, 71, 0, 74, 0, 0, 0, 0, 0, 0, 0],
      [81, 0, 0, 0, 79, 0, 76, 0, 77, 0, 0, 0, 76, 0, 74, 0], [72, 0, 0, 0, 0, 0, 69, 0, 72, 0, 74, 0, 77, 0, 0, 0],
      [76, 0, 0, 0, 79, 0, 0, 0, 83, 0, 0, 0, 81, 0, 79, 0], [81, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]] },
    // dükkân: rahat, neşeli Do majör
    dukkan: { bpm: 112, stil: 'dukkan', kok: [48, 45, 41, 43, 48, 45, 41, 43], akor: [MAJ, MIN, MAJ, MAJ, MAJ, MIN, MAJ, MAJ], mel: [
      [72, 0, 76, 0, 79, 0, 0, 0, 77, 0, 76, 0, 74, 0, 0, 0], [72, 0, 0, 0, 69, 0, 72, 0, 76, 0, 0, 0, 0, 0, 0, 0],
      [77, 0, 0, 0, 76, 0, 74, 0, 72, 0, 74, 0, 77, 0, 0, 0], [79, 0, 0, 0, 0, 0, 77, 0, 74, 0, 0, 0, 71, 0, 0, 0],
      [84, 0, 0, 0, 83, 0, 79, 0, 81, 0, 0, 0, 79, 0, 76, 0], [76, 0, 0, 0, 72, 0, 0, 0, 69, 0, 72, 0, 76, 0, 0, 0],
      [77, 0, 81, 0, 84, 0, 81, 0, 79, 0, 77, 0, 76, 0, 74, 0], [72, 0, 0, 0, 0, 0, 0, 0, 79, 0, 76, 0, 72, 0, 0, 0]] },
    // savaş: heyecanlı, ritmik (eski ana tema)
    savas: { bpm: 150, stil: 'savas', kok: [48, 43, 45, 41, 48, 43, 45, 41], akor: [MAJ, MAJ, MIN, MAJ, MAJ, MAJ, MIN, MAJ], mel: [
      [72, 0, 76, 0, 79, 0, 76, 79, 0, 84, 0, 79, 76, 0, 74, 0], [74, 0, 79, 0, 83, 0, 79, 83, 0, 86, 0, 83, 79, 0, 77, 0],
      [76, 0, 81, 0, 84, 0, 81, 84, 0, 88, 0, 84, 81, 0, 79, 0], [77, 0, 81, 0, 84, 0, 81, 0, 79, 0, 77, 0, 76, 0, 74, 0],
      [84, 0, 0, 83, 84, 0, 79, 0, 76, 0, 79, 0, 84, 86, 88, 0], [86, 0, 0, 84, 86, 0, 83, 0, 79, 0, 83, 0, 86, 0, 0, 0],
      [88, 0, 0, 86, 84, 0, 81, 0, 84, 0, 88, 0, 91, 0, 88, 0], [89, 0, 88, 0, 86, 0, 84, 0, 83, 0, 86, 0, 91, 0, 0, 0]] },
    // boss: Re minör, hızlı, sert
    boss: { bpm: 168, stil: 'boss', kok: [38, 34, 36, 33, 38, 34, 36, 33], akor: [MIN, MAJ, MAJ, MAJ, MIN, MAJ, MAJ, MAJ], mel: [
      [74, 0, 74, 77, 0, 74, 72, 0, 74, 0, 81, 0, 79, 77, 76, 77], [74, 0, 74, 77, 0, 74, 72, 0, 70, 0, 74, 0, 72, 70, 69, 70],
      [72, 0, 72, 76, 0, 72, 79, 0, 81, 0, 79, 0, 76, 0, 72, 0], [73, 0, 76, 0, 79, 0, 81, 0, 85, 0, 81, 0, 79, 0, 76, 0],
      [86, 0, 86, 89, 0, 86, 84, 0, 86, 0, 93, 0, 91, 89, 88, 89], [86, 0, 86, 89, 0, 86, 84, 0, 82, 0, 86, 0, 84, 82, 81, 82],
      [84, 0, 84, 88, 0, 84, 91, 0, 93, 0, 91, 0, 88, 0, 84, 0], [85, 0, 88, 0, 91, 0, 93, 0, 97, 0, 93, 0, 91, 88, 85, 81]] },
  };
  let parca = null, istenen = null, adim = 0, sonraki = 0, muzZam = null, gecisZam = null;
  function davul(tip, gec) {
    if (tip === 'kick') { nota('sine', 160, 45, 0.16, 0.32, gec, muzMix); nota('square', 90, 40, 0.05, 0.05, gec, muzMix); }
    else if (tip === 'yumusakKick') nota('sine', 110, 45, 0.2, 0.22, gec, muzMix);
    else if (tip === 'snare') { gurultuM(0.12, 0.11, 'bandpass', 1900, gec); nota('triangle', 220, 160, 0.06, 0.08, gec, muzMix); }
    else if (tip === 'hat') gurultuM(0.025, 0.035, 'highpass', 8000, gec);
    else if (tip === 'acik') gurultuM(0.12, 0.04, 'highpass', 7000, gec);
    else if (tip === 'tom') nota('sine', 220, 90, 0.14, 0.2, gec, muzMix);
    else if (tip === 'zil') gurultuM(0.8, 0.05, 'highpass', 5000, gec);
  }
  function adimCal(P, a, gec) {
    const bar = Math.floor(a / 16) % 8, k = a % 16, kokN = P.kok[bar], ak = P.akor[bar], m = P.mel[bar][k], st = P.stil;
    if (st === 'menu') {
      if (k === 0) ak.forEach(i => ped(mf(kokN + 24 + i), 16 * 60 / P.bpm / 4 * 1.05, 0.05, gec, muzMix));
      if (m) { nota('triangle', mf(m), mf(m), 0.5, 0.12, gec, muzMix); nota('square', mf(m), mf(m), 0.3, 0.018, gec + 0.36, muzMix); }   // yankılı ikinci ses
      if (k % 2 === 0) { const a2 = kokN + 24 + ak[(k / 2) % 3] + (k >= 8 ? 12 : 0); nota('triangle', mf(a2), mf(a2), 0.18, 0.035, gec, muzMix); }
      if (k === 0 || k === 8) nota('triangle', mf(kokN), mf(kokN), 0.6, 0.12, gec, muzMix);
      if (k === 0) davul('yumusakKick', gec); if (k % 4 === 2) davul('hat', gec);
    } else if (st === 'dukkan') {
      if (m) { nota('triangle', mf(m), mf(m), 0.18, 0.11, gec, muzMix); nota('sine', mf(m + 12), mf(m + 12), 0.12, 0.025, gec, muzMix); }
      if (k % 4 === 0) nota('triangle', mf(kokN - 12 + (k % 8 ? 7 : 0)), 0, 0.2, 0.14, gec, muzMix);
      if (k % 4 === 2) ak.forEach(i => nota('square', mf(kokN + 12 + i), 0, 0.06, 0.016, gec, muzMix));
      if (k === 0 || k === 8) davul('yumusakKick', gec); if (k === 4 || k === 12) gurultuM(0.06, 0.05, 'bandpass', 2500, gec); if (k % 2 === 0) davul('hat', gec);
    } else if (st === 'savas') {
      if (m) { nota('square', mf(m), mf(m), 0.11, 0.045, gec, muzMix); nota('triangle', mf(m), mf(m), 0.14, 0.11, gec, muzMix); }
      if (k % 2 === 0) { const b = k % 4 === 0 ? kokN - 12 : kokN; nota('square', mf(b), mf(b), 0.1, 0.07, gec, muzMix); nota('triangle', mf(b), mf(b), 0.12, 0.14, gec, muzMix); }
      else if (k % 4 === 3) nota('triangle', mf(kokN), mf(kokN), 0.05, 0.06, gec, muzMix);
      if (k % 4 === 0) davul('kick', gec); if (k === 10 && bar % 2 === 1) davul('kick', gec);
      if (k === 4 || k === 12) davul('snare', gec); if (bar === 7 && k >= 12) davul('snare', gec);
      if (k % 2 === 1) davul('hat', gec); if (k === 14) davul('acik', gec);
      if (bar >= 4) { const a2 = kokN + 24 + ak[k % 3] + (k % 6 >= 3 ? 12 : 0); nota('square', mf(a2), mf(a2), 0.05, 0.022, gec, muzMix); }
    } else if (st === 'boss') {
      if (m) { nota('square', mf(m), mf(m), 0.1, 0.04, gec, muzMix, -8); nota('square', mf(m), mf(m), 0.1, 0.04, gec, muzMix, 8); nota('sawtooth', mf(m - 12), mf(m - 12), 0.09, 0.03, gec, muzMix); }
      const b = (k % 2 ? kokN : kokN - 12); nota('sawtooth', mf(b), mf(b), 0.07, 0.05, gec, muzMix); nota('triangle', mf(b), mf(b), 0.08, 0.12, gec, muzMix);
      if (k % 4 === 0 || (bar % 2 === 1 && k === 14)) davul('kick', gec); if (k === 4 || k === 12) davul('snare', gec);
      davul('hat', gec); if (k === 0 && bar % 4 === 0) davul('zil', gec);
      if (bar % 4 === 3 && k >= 8 && k % 2 === 0) davul('tom', gec);
      { const a2 = kokN + 36 + ak[k % 3]; nota('square', mf(a2), mf(a2), 0.04, 0.015, gec, muzMix); }
    }
  }

  // ================= LUNAPARK MÜZİĞİ: buhar orgu (kaliope), müzik kutusu, tuba =================
  function kaliope(f, sure, vol, gec, kay = 0) {   // buhar orgu: kare + oktav sinüs, hafif titreşim (vibrato)
    const t = ac.currentTime + Math.max(0, gec), o1 = ac.createOscillator(), o2 = ac.createOscillator(), lfo = ac.createOscillator(), lg = ac.createGain(), fl = ac.createBiquadFilter(), gn = ac.createGain();
    o1.type = 'square'; o2.type = 'sine'; o1.frequency.value = f; o2.frequency.value = f * 2; o1.detune.value = kay; o2.detune.value = kay;
    lfo.frequency.value = 5.6; lg.gain.value = f * 0.006; lfo.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency);
    fl.type = 'lowpass'; fl.frequency.value = 2600; fl.Q.value = 0.5;
    gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + 0.02); gn.gain.setValueAtTime(vol, t + sure * 0.7); gn.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    const o2g = ac.createGain(); o2g.gain.value = 0.9; o1.connect(fl); o2.connect(o2g); o2g.connect(fl); fl.connect(gn); gn.connect(muzMix);
    [o1, o2, lfo].forEach(o => { o.start(t); o.stop(t + sure + 0.05); });
  }
  function kutu(f, vol, gec, sure = 1.3) {   // müzik kutusu: sinüs + metalik üst ses, uzun sönüm
    nota('sine', f, f, sure, vol, gec, muzMix); nota('sine', f * 4.02, f * 4.02, sure * 0.25, vol * 0.18, gec, muzMix); nota('triangle', f * 2, f * 2, sure * 0.5, vol * 0.2, gec, muzMix);
  }
  function tuba(f, sure, vol, gec) {
    const t = ac.currentTime + Math.max(0, gec), o = ac.createOscillator(), fl = ac.createBiquadFilter(), gn = ac.createGain();
    o.type = 'sawtooth'; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.setValueAtTime(900, t); fl.frequency.exponentialRampToValueAtTime(260, t + sure);
    gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + 0.025); gn.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    o.connect(fl); fl.connect(gn); gn.connect(muzMix); o.start(t); o.stop(t + sure + 0.05);
    nota('sine', f, f, sure, vol * 0.8, gec, muzMix);
  }
  const DOM7 = [0, 4, 7, 10];
  const PL = {
    // menü: gece lunaparkı — La minör müzik kutusu valsi, altta ürpertici ped
    menu: { N: 6, dur: 0.3, stil: 'vals', ana: 'kutu', ped: true, kok: [45, 40, 45, 38, 41, 40, 45, 40], akor: [MIN, MAJ, MIN, MIN, MAJ, MAJ, MIN, MAJ], mel: [
      [76, 0, 81, 0, 84, 0], [83, 0, 0, 80, 0, 0], [81, 0, 84, 0, 88, 0], [86, 0, 0, 84, 81, 0],
      [84, 0, 81, 0, 77, 0], [80, 0, 83, 0, 86, 0], [84, 0, 0, 83, 81, 0], [80, 0, 0, 0, 76, 0]] },
    // hazırlık: atlıkarınca valsi — Do majör, yumuşak kaliope, huzurlu
    dukkan: { N: 6, dur: 0.24, stil: 'vals', ana: 'kaliope', kok: [48, 45, 41, 43, 48, 45, 38, 43], akor: [MAJ, MIN, MAJ, MAJ, MAJ, MIN, MIN, DOM7], mel: [
      [72, 0, 76, 0, 79, 0], [81, 0, 79, 0, 76, 0], [77, 0, 81, 0, 84, 0], [83, 0, 0, 0, 79, 0],
      [84, 0, 83, 0, 81, 0], [79, 0, 76, 0, 72, 0], [74, 0, 77, 0, 81, 0], [79, 0, 0, 0, 0, 0]] },
    // savaş: sirk galopu — Re minör, tuba vuruşu, org akorları, kromatik koşular
    savas: { N: 16, dur: 0.1, stil: 'galop', kok: [38, 33, 38, 43, 38, 33, 34, 33], akor: [MIN, MAJ, MIN, MIN, MIN, DOM7, MAJ, DOM7], mel: [
      [74, 0, 77, 0, 81, 0, 77, 0, 74, 0, 73, 74, 77, 0, 0, 0], [76, 0, 73, 0, 69, 0, 73, 0, 76, 0, 79, 0, 81, 0, 0, 0],
      [74, 0, 77, 0, 81, 0, 86, 0, 84, 0, 81, 0, 77, 0, 74, 0], [79, 0, 0, 82, 81, 0, 79, 0, 77, 0, 0, 74, 79, 0, 0, 0],
      [86, 0, 85, 86, 0, 81, 0, 77, 0, 74, 0, 77, 81, 0, 86, 0], [85, 0, 0, 81, 0, 76, 0, 73, 0, 76, 0, 79, 81, 0, 85, 0],
      [82, 0, 81, 0, 79, 0, 77, 0, 74, 0, 77, 0, 82, 0, 0, 0], [81, 0, 80, 0, 81, 0, 0, 0, 73, 0, 76, 0, 79, 0, 81, 0]] },
    // boss: karanlık karnaval — hızlı, akordu kaymış org, tritonlar
    boss: { N: 16, dur: 0.088, stil: 'galop', kara: true, kok: [38, 38, 34, 33, 38, 38, 34, 33], akor: [MIN, MIN, MAJ, MAJ, MIN, MIN, MAJ, DOM7], mel: [
      [74, 0, 75, 0, 74, 0, 70, 0, 74, 0, 75, 0, 78, 0, 77, 0], [74, 0, 75, 0, 74, 0, 70, 0, 69, 0, 70, 0, 74, 0, 0, 0],
      [86, 0, 0, 85, 86, 0, 82, 0, 81, 0, 82, 0, 86, 0, 89, 0], [87, 0, 86, 0, 85, 0, 0, 0, 81, 0, 0, 0, 78, 0, 0, 0],
      [86, 0, 87, 0, 86, 0, 82, 0, 86, 0, 87, 0, 90, 0, 89, 0], [86, 0, 87, 0, 86, 0, 82, 0, 81, 0, 82, 0, 86, 0, 0, 0],
      [86, 0, 0, 85, 86, 0, 82, 0, 81, 0, 82, 0, 86, 0, 89, 0], [87, 0, 86, 0, 85, 0, 84, 0, 83, 0, 82, 0, 81, 0, 80, 0]] },
  };
  function adimLuna(P, a, gec) {
    const N = P.N, bar = Math.floor(a / N) % 8, k = a % N, tur = Math.floor(a / (N * 8)), kokN = P.kok[bar], ak = P.akor[bar], m = P.mel[bar][k];
    if (P.stil === 'vals') {
      if (k === 0) tuba(mf(kokN - 12), P.dur * 1.8, 0.13, gec);
      if (k === 2 || k === 4) ak.slice(0, 3).forEach(i => P.ana === 'kutu' ? kutu(mf(kokN + 12 + i), 0.035, gec, 0.6) : kaliope(mf(kokN + 12 + i), P.dur * 1.4, 0.018, gec));
      if (P.ped && k === 0) { ak.slice(0, 3).forEach(i => ped(mf(kokN + i), P.dur * N * 1.1, 0.028, gec, muzMix)); if (bar % 4 === 3) ped(mf(kokN + 6), P.dur * N, 0.016, gec, muzMix); }   // triton: hafif ürperti
      if (m) {
        if (P.ana === 'kutu') { kutu(mf(m), 0.09, gec); if (tur % 2 === 1) kaliope(mf(m - 12), P.dur * 1.6, 0.022, gec); }
        else { kaliope(mf(m), P.dur * 1.7, 0.05, gec); if (tur % 2 === 1) kutu(mf(m + 12), 0.04, gec, 0.9); }
      }
      if (k === 0 && bar === 0 && tur % 2 === 0) davul('zil', gec);
    } else {
      const kay = P.kara ? (k % 2 ? 14 : -10) : 0;
      if (k % 8 === 0) tuba(mf(kokN - 12), P.dur * 3, 0.16, gec); else if (k % 8 === 4) tuba(mf(kokN - 5), P.dur * 3, 0.13, gec);   // um-pa
      if (k % 4 === 2) ak.slice(0, 3).forEach(i => kaliope(mf(kokN + 12 + i), P.dur * 1.4, 0.016, gec, kay));
      if (m) { kaliope(mf(m), P.dur * 1.8, P.kara ? 0.05 : 0.055, gec, kay); if (tur % 2 === 1 || bar >= 4) kutu(mf(m + 12), 0.028, gec, 0.5); }
      if (k % 8 === 0) davul(P.kara ? 'kick' : 'yumusakKick', gec);
      if (k % 8 === 4) davul('snare', gec);
      if (k % 2 === 1) davul('hat', gec);
      if (bar === 7 && k >= 12) davul('tom', gec);
      if (P.kara && k === 0 && bar % 4 === 0) davul('zil', gec);
      if (P.kara && bar % 2 === 1 && k === 8) ped(mf(kokN + 6), P.dur * 8, 0.03, gec, muzMix);   // triton gerilimi
    }
  }

  // ================= KAYITLI MÜZİK: gerçek enstrümanlarla seslendirilmiş döngüler (img/ses/*.mp3) =================
  const KAYIT = {}, KAYIT_YUK = {}, KAYIT_SURE = { menu: 60, dukkan: 3 * 32 * 60 / 138, savas: 32 * 4 * 60 / 150, boss: 32 * 4 * 60 / 164 };
  let kaynak = null, kaynakG = null;
  function kayitYukle(ad) {
    if (KAYIT[ad] || KAYIT_YUK[ad] || !ac) return; KAYIT_YUK[ad] = 1;
    const y = 'img/ses/' + ad + '.mp3', d = window.__D && window.__D[y];
    fetch(d || y + '?v=1').then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(buf => { KAYIT[ad] = buf; if (parca === ad) kayitCal(ad); }).catch(() => { KAYIT_YUK[ad] = 0; });
  }
  function kayitDur(sure = 0.6) {
    if (!kaynak) return; const t = ac.currentTime, k = kaynak, g = kaynakG;
    g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + sure); k.stop(t + sure + 0.05); kaynak = null;
  }
  function kayitCal(ad) {
    const buf = KAYIT[ad]; if (!buf) return false;
    kayitDur(); const t = ac.currentTime, s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = buf; s.loop = true; const bas = 0.026; s.loopStart = bas; s.loopEnd = Math.min(buf.duration, bas + KAYIT_SURE[ad]);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1.6, t + 0.8); s.connect(g); g.connect(duck); s.start(t, bas);
    kaynak = s; kaynakG = g; kaynakT0 = t; kaynakAd = ad; return true;
  }
  function muzikBasla() {
    if (muzZam) return;
    muzZam = setInterval(() => {
      if (!ac || ac.state !== 'running' || !parca) return;
      if (KAYIT[parca] || KAYIT_YUK[parca]) { sonraki = ac.currentTime + 0.05; return; }   // kayıtlı müzik varken sentez susar
      const P = PL[parca] || PARCA[parca], dur = P.dur || 60 / P.bpm / 4;
      if (sonraki < ac.currentTime) sonraki = ac.currentTime + 0.05;
      while (sonraki < ac.currentTime + 0.15) { try { (P.N ? adimLuna : adimCal)(P, adim, sonraki - ac.currentTime); } catch (e) { } adim++; sonraki += dur; }
    }, 25);
  }
  function gurultuM(sure, vol, tip = 'highpass', fr = 7000, gec = 0) { gurultu(sure, vol, fr, gec, tip, muzMix); }
  // parçayı değiştir: önce sesi kıs, sonra yenisini aç
  function parcaSec(ad) {
    if (ad === istenen) return; istenen = ad;
    if (!ac) { parca = ad; return; }
    clearTimeout(gecisZam); const t = ac.currentTime;
    muzMix.gain.cancelScheduledValues(t); muzMix.gain.setValueAtTime(muzMix.gain.value, t); muzMix.gain.linearRampToValueAtTime(0, t + 0.45);
    gecisZam = setTimeout(() => {
      parca = istenen; adim = 0; sonraki = ac.currentTime + 0.05;
      kayitDur(0.3); if (parca) { kayitYukle(parca); kayitCal(parca); }
      const t2 = ac.currentTime; muzMix.gain.cancelScheduledValues(t2); muzMix.gain.setValueAtTime(0, t2); muzMix.gain.linearRampToValueAtTime(1, t2 + 0.8);
    }, 470);
  }
  // tehlike (az can) ve duraklatma: müzik boğuklaşır; tehlikede kalp atar
  let tehlikeV = false, durV = false, kalpZam = null;
  function filtre() { if (!muzFil) return; const f = durV ? 550 : tehlikeV ? 1300 : 20000; muzFil.frequency.setTargetAtTime(f, ac.currentTime, 0.15); }
  function tehlike(v) {
    if (v === tehlikeV) return; tehlikeV = v; filtre();
    clearInterval(kalpZam); if (v) kalpZam = setInterval(() => { if (!durV) cal('kalp'); }, 900);
  }
  function duraklat(v) { if (v === durV) return; durV = v; filtre(); }
  function sesAc(v) { acik = v; localStorage.setItem('ck_ses', v ? '1' : '0'); if (v) hazirla(); seviye(); }
  function muzikAc(v) { muzikAcik = v; localStorage.setItem('ck_muzik', v ? '1' : '0'); if (v) hazirla(); seviye(); }
  function ayarla(tur, v) { ayar[tur] = Math.max(0, Math.min(1, v)); localStorage.setItem({ genel: 'ck_genel', muzik: 'ck_muzSes', efekt: 'ck_efSes' }[tur], ayar[tur]); seviye(); }
  // tarayıcı sesi ancak ilk dokunuştan sonra açar
  ['pointerdown', 'keydown'].forEach(t => window.addEventListener(t, () => hazirla(), { once: true }));
  // müzik ritmi: bas enerjisi (0..1) ve vuruş evresi (kaç vuruş geçti; kayıtlı döngü çalıyorsa ona kilitli)
  const BPM = { savas: 150, boss: 164, dukkan: 138, menu: 96 };
  function enerji() { if (!analiz || !muzikAcik || !acik) return 0; analiz.getByteFrequencyData(anVeri); let s = 0; const n = Math.max(2, Math.round(160 / (ac.sampleRate / analiz.fftSize))); for (let i = 1; i <= n; i++) s += anVeri[i]; return Math.min(1, s / n / 210); }
  function vurus(ad) { const b = BPM[ad || parca] || 150; if (ac && ac.state === 'running' && muzikAcik && acik && kaynak && kaynakAd === (ad || parca)) return (ac.currentTime - kaynakT0) * b / 60; return performance.now() / 1000 * b / 60; }
  kok.SES = { cal, enerji, vurus, sesAc, muzikAc, parca: parcaSec, tehlike, duraklat, ayarla, ayar, get acik() { return acik; }, get muzikAcik() { return muzikAcik; } };
})(window);
