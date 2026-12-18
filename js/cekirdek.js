// Çark Kuleleri — saf kurallar (ekran yok). Tarayıcıda window.CK, Node'da module.exports.
(function (kok) {
  'use strict';
  const _env = (typeof process !== 'undefined' && process.env) ? process.env : {};
  const sayi = (ad, v) => (_env[ad] != null && _env[ad] !== '' ? +_env[ad] : v);

  // ---------- rastgele ----------
  function rngYap(tohum) {
    let a = (tohum >>> 0) || 1;
    return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const sec = (r, l) => l[Math.floor(r() * l.length)];

  // ---------- harita (384 × 594 mantıksal birim) ----------
  // yolun ana hatları; çizilen ve yürünen yol bundan üretilir: köşeler yuvarlak, kenar hafif dalgalı (patika gibi)
  const YOL_HAM = [[64, -30], [64, 130], [318, 130], [318, 290], [66, 290], [66, 440], [192, 440], [192, 548]];
  // gece haritasındaki patikanın ölçülmüş orta hattı (img/zemin.png ile birebir)
  const YOL = [[64,-30],[64,-24],[64,-18],[63.9,-12],[63.6,-6],[62.7,0],[61.7,6],[61,12],[60.9,18],[60.9,24],[60.9,30],[60.6,36],[60.3,42],[60,48],[59.9,54.1],[60,60.1],[60.3,66],[60.9,71.8],[61.8,77.6],[63.1,83.1],[64.7,88.3],[66.6,93],[68.7,97.5],[71.6,102.2],[75.6,106.9],[80.5,111.2],[85.9,114.8],[91.2,117.5],[96,119.5],[100.5,121],[105.3,122.1],[110.5,123.2],[116.2,124.1],[122.1,124.9],[128.1,125.7],[134.1,126.5],[140.1,127.1],[146,127.7],[152,128.2],[158,128.6],[164,128.9],[170,129.3],[176,129.8],[181.9,130.2],[187.8,130.7],[193.8,131.3],[199.8,131.9],[205.8,132.7],[211.9,133.6],[218,134.5],[224.1,135.4],[230.1,136.1],[236.1,136.8],[242.1,137.4],[248.1,137.9],[254.1,138.3],[260.2,138.5],[266.3,138.5],[272.2,138.5],[277.6,138.7],[282.5,139.1],[287,139.8],[291.8,141.1],[297.1,143.3],[302.5,146.9],[307.2,151.6],[310.6,156.6],[313.1,161.4],[314.9,166.1],[316.4,171.1],[317.6,176.5],[318.6,182.4],[319.5,188.5],[320.3,194.7],[321,200.9],[321.5,207.2],[322,213.3],[322.3,219.4],[322.5,225.5],[322.3,231.5],[321.9,237.5],[321,243.4],[319.9,249],[318.3,254.2],[316.2,259.3],[313,264.4],[308.7,269.5],[303.4,274.1],[297.6,277.9],[292,280.7],[286.8,282.6],[282,284],[277.1,285],[271.8,285.8],[266.1,286.6],[260.3,287.2],[254.3,287.7],[248.3,288.1],[242.4,288.3],[236.4,288.5],[230.4,288.7],[224.5,288.8],[218.6,288.8],[212.8,289],[207,289.4],[201.2,290.1],[195.5,290.9],[189.7,291.8],[183.8,292.6],[177.8,293.4],[171.7,294.1],[165.5,294.8],[159.4,295.4],[153.4,295.8],[147.4,295.9],[141.6,295.7],[135.8,295.5],[130,295.3],[124.2,295.2],[118.3,294.9],[112.6,294.7],[107.1,294.6],[101.9,294.7],[96.8,295.3],[91.1,296.6],[84.9,299.2],[78.7,303.3],[73.5,308.7],[69.7,314.6],[67.3,320.1],[65.6,325.3],[64.4,330.6],[63.5,336],[62.8,341.7],[62.2,347.4],[61.7,353.3],[61.3,359.2],[61,365.1],[60.9,371],[60.8,376.8],[61,382.5],[61.4,388.2],[62.2,393.7],[63.3,399.1],[64.8,404.1],[66.9,409],[70.1,414.1],[74.6,419.3],[80.2,423.8],[86.4,427.2],[92.3,429.6],[97.5,431.2],[102.3,432.5],[107.2,433.6],[112.3,434.6],[117.7,435.5],[123.3,436.5],[128.9,437.4],[134.6,438.3],[140.3,439],[146,439.5],[151.5,439.9],[156.9,440.4],[162.3,441.3],[168.3,443.2],[175,446.5],[181.4,451.4],[186.5,457.5],[189.7,464],[191.5,469.9],[192.2,475.4],[192.4,480.9],[192,486.8],[191.2,492.9],[190.1,499],[189.1,504.8],[188.8,510.5],[190,516.4],[192,522.5],[193.5,528.9],[193.8,535.3],[193.1,541.7],[192,548]];
  // YATAY (bilgisayar/tablet): ayrı yatay harita 680 × 384 — soldan (dev palyaçonun ağzından) girer, üç kıvrımla sağdan çıkar (uzunluk ~1243; dikeyde 1080)
  const YATAY = typeof window !== 'undefined' && !!window.YATAY;
  if (YATAY) { YOL_HAM.splice(0, YOL_HAM.length, ...[[-130,100],[150,100],[150,290],[320,290],[320,100],[490,100],[490,200],[710,200]]); YOL.splice(0, YOL.length, ...[[-130,100],[-126,100],[-122,100],[-118,100],[-114,100],[-110,100],[-106,100],[-102,100],[-98,100],[-94,100],[-90,100],[-86,100],[-82,100],[-78,100],[-74,100],[-70,100],[-66,100],[-62,100],[-58,100],[-54,100],[-50,100],[-46,100],[-42,100],[-38,100],[-34,100],[-30,100],[-25.9,100.0],[-21.9,100.0],[-17.8,100.0],[-13.8,100.0],[-9.7,100.0],[-5.7,100.0],[-1.6,100.0],[2.4,100.0],[6.5,100.0],[10.6,100.0],[14.6,100.0],[18.7,100.0],[22.7,100.0],[26.8,100.0],[30.8,100.0],[34.9,100.0],[38.9,100.0],[43.0,100.0],[47.1,100.0],[51.1,100.0],[55.2,100.0],[59.2,100.0],[63.3,100.0],[67.3,100.0],[71.4,100.0],[75.4,100.0],[79.5,100.0],[83.6,100.0],[87.6,100.0],[91.7,100.0],[95.7,100.0],[99.8,100.0],[103.8,100.0],[107.9,100.0],[111.9,100.0],[116.0,100.0],[121.4,100.2],[126.4,100.9],[130.9,102.1],[134.9,103.8],[138.4,105.9],[141.5,108.5],[144.1,111.6],[146.2,115.1],[147.9,119.1],[149.1,123.6],[149.8,128.6],[150.0,134.0],[150.0,138.1],[150.0,142.1],[150.0,146.2],[150.0,150.3],[150.0,154.3],[150.0,158.4],[150.0,162.5],[150.0,166.5],[150.0,170.6],[150.0,174.7],[150.0,178.7],[150.0,182.8],[150.0,186.9],[150.0,190.9],[150.0,195.0],[150.0,199.1],[150.0,203.1],[150.0,207.2],[150.0,211.3],[150.0,215.3],[150.0,219.4],[150.0,223.5],[150.0,227.5],[150.0,231.6],[150.0,235.7],[150.0,239.7],[150.0,243.8],[150.0,247.9],[150.0,251.9],[150.0,256.0],[150.2,261.4],[150.9,266.4],[152.1,270.9],[153.8,274.9],[155.9,278.4],[158.5,281.5],[161.6,284.1],[165.1,286.2],[169.1,287.9],[173.6,289.1],[178.6,289.8],[184.0,290.0],[188.1,290.0],[192.2,290.0],[196.2,290.0],[200.3,290.0],[204.4,290.0],[208.5,290.0],[212.6,290.0],[216.6,290.0],[220.7,290.0],[224.8,290.0],[228.9,290.0],[233.0,290.0],[237.0,290.0],[241.1,290.0],[245.2,290.0],[249.3,290.0],[253.4,290.0],[257.4,290.0],[261.5,290.0],[265.6,290.0],[269.7,290.0],[273.8,290.0],[277.8,290.0],[281.9,290.0],[286.0,290.0],[291.4,289.8],[296.4,289.1],[300.9,287.9],[304.9,286.2],[308.4,284.1],[311.5,281.5],[314.1,278.4],[316.2,274.9],[317.9,270.9],[319.1,266.4],[319.8,261.4],[320.0,256.0],[320.0,251.9],[320.0,247.9],[320.0,243.8],[320.0,239.7],[320.0,235.7],[320.0,231.6],[320.0,227.5],[320.0,223.5],[320.0,219.4],[320.0,215.3],[320.0,211.3],[320.0,207.2],[320.0,203.1],[320.0,199.1],[320.0,195.0],[320.0,190.9],[320.0,186.9],[320.0,182.8],[320.0,178.7],[320.0,174.7],[320.0,170.6],[320.0,166.5],[320.0,162.5],[320.0,158.4],[320.0,154.3],[320.0,150.3],[320.0,146.2],[320.0,142.1],[320.0,138.1],[320.0,134.0],[320.2,128.6],[320.9,123.6],[322.1,119.1],[323.8,115.1],[325.9,111.6],[328.5,108.5],[331.6,105.9],[335.1,103.8],[339.1,102.1],[343.6,100.9],[348.6,100.2],[354.0,100.0],[358.1,100.0],[362.2,100.0],[366.2,100.0],[370.3,100.0],[374.4,100.0],[378.5,100.0],[382.6,100.0],[386.6,100.0],[390.7,100.0],[394.8,100.0],[398.9,100.0],[403.0,100.0],[407.0,100.0],[411.1,100.0],[415.2,100.0],[419.3,100.0],[423.4,100.0],[427.4,100.0],[431.5,100.0],[435.6,100.0],[439.7,100.0],[443.8,100.0],[447.8,100.0],[451.9,100.0],[456.0,100.0],[461.4,100.2],[466.4,100.9],[470.9,102.1],[474.9,103.8],[478.4,105.9],[481.5,108.5],[484.1,111.6],[486.2,115.1],[487.9,119.1],[489.1,123.6],[489.8,128.6],[490.0,134.0],[490.0,138.0],[490.0,142.0],[490.0,146.0],[490.0,150.0],[490.0,154.0],[490.0,158.0],[490.0,162.0],[490.0,166.0],[490.2,171.4],[490.9,176.4],[492.1,180.9],[493.8,184.9],[495.9,188.4],[498.5,191.5],[501.6,194.1],[505.1,196.2],[509.1,197.9],[513.6,199.1],[518.6,199.8],[524.0,200.0],[528.0,200.0],[532.1,200.0],[536.1,200.0],[540.2,200.0],[544.2,200.0],[548.3,200.0],[552.3,200.0],[556.3,200.0],[560.4,200.0],[564.4,200.0],[568.5,200.0],[572.5,200.0],[576.6,200.0],[580.6,200.0],[584.7,200.0],[588.7,200.0],[592.7,200.0],[596.8,200.0],[600.8,200.0],[604.9,200.0],[608.9,200.0],[613.0,200.0],[617.0,200.0],[621.0,200.0],[625.1,200.0],[629.1,200.0],[633.2,200.0],[637.2,200.0],[641.3,200.0],[645.3,200.0],[649.3,200.0],[653.4,200.0],[657.4,200.0],[661.5,200.0],[665.5,200.0],[669.6,200.0],[673.6,200.0],[677.7,200.0],[681.7,200.0],[685.7,200.0],[689.8,200.0],[693.8,200.0],[697.9,200.0],[701.9,200.0],[706.0,200.0],[710.0,200.0]]); }
  const YOL_UZ = []; let _t = 0;
  for (let i = 0; i < YOL.length - 1; i++) { YOL_UZ.push(_t); _t += Math.hypot(YOL[i + 1][0] - YOL[i][0], YOL[i + 1][1] - YOL[i][1]); }
  const YOL_TOP = _t;
  function yolNokta(s) {
    s = Math.max(0, Math.min(YOL_TOP, s));
    for (let i = YOL.length - 2; i >= 0; i--) if (s >= YOL_UZ[i]) {
      const [x1, y1] = YOL[i], [x2, y2] = YOL[i + 1], L = Math.hypot(x2 - x1, y2 - y1), k = (s - YOL_UZ[i]) / L;
      return [x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, Math.sign(x2 - x1)];
    }
    return [YOL[0][0], YOL[0][1], 0];
  }
  const YUVA = [[150, 78], [250, 205], [130, 205], [250, 355], [132, 362], [286, 430], [56, 500], [332, 505], [290, 66], [190, 205], [196, 362], [124, 505]];
  if (YATAY) YUVA.splice(0, YUVA.length, ...[[75,190],[75,300],[235,150],[235,225],[235,350],[405,165],[405,250],[405,345],[570,120],[640,120],[570,285],[640,285]]);

  // ---------- kuleler ----------
  const KULE = {
    ok:   { ad: 'Dart Tezgâhı',  dilim: 'DART',   hasar: 3, hiz: 0.7, menzil: 125, renk: '#7cc35a', acik: 'Menzildeki en öndeki canavara güçlü bir dart fırlatır.' },
    alev: { ad: 'Ateş Palyaçosu',  dilim: 'ALEV', hasar: 2.8, hiz: 1.1, menzil: 78,  yanma: 2.5, yanmaSure: 3, renk: '#e8743a', acik: 'Menzildeki BÜTÜN düşmanları yakar; yanma 3 sn sürer.' },
    buz:  { ad: 'Dondurma Makinesi',   dilim: 'BUZ',  hasar: 1.6, hiz: 1.3, menzil: 100, yavas: 0.5, yavasSure: 2.5, renk: '#6cc8f0', acik: 'Menzildeki bütün düşmanları yarı hıza düşürür.' },
    top:  { ad: 'Sirk Topu',   dilim: 'TOP',  hasar: 13, hiz: 1.5, menzil: 160, alan: 38, renk: '#b9a07a', acik: 'Uzağa gülle atar; çarptığı yerdeki herkese vurur. Zırhı deler.' },
    simsek: { ad: 'Elektrik Bobini', dilim: 'ŞİMŞEK', hasar: 4.5, hiz: 1.2, menzil: 115, sicrama: 8, renk: '#8fa8ff', acik: 'Zincir şimşek: en öndekine çarpar, sonra yakındaki 8 düşmana sıçrar.' },
  };
  const KULE_SEV = [1, 1.9, 3.2, 4.4, 5.7];   // ★4 ve ★5 yalnız sonsuz modda
  const HK = sayi('CK_HK', 2);   // kule hasar çarpanı (denge)
  const KULE_FIYAT = { ok: 10, alev: 12, buz: 10, top: 16, simsek: 15 };
  const kurFiyati = (o, tur) => KULE_FIYAT[tur] + 4 * o.kuleler.filter(Boolean).length;
  const SEV_FIYAT = [14, 30, sayi('CK_SF4', 90), sayi('CK_SF5', 160)];
  const yukseltFiyati = (k, o) => (k.sev >= (o && o.sonsuz ? 5 : 3) ? 0 : SEV_FIYAT[k.sev - 1]);

  // ---------- çark dilimleri ----------
  const DILIM = {
    ok: { ad: 'Dart' }, alev: { ad: 'Alev' }, buz: { ad: 'Buz' }, top: { ad: 'Top' }, simsek: { ad: 'Şimşek' },
    // büyü dilimleri: kule istemez, kaleden haritanın her yerine atılır
    atesok: { ad: 'Ateş Oku', buyu: true, acik: 'Kapı en öndeki 3 düşmana ateş oku atar: hasar + 3 sn yanma.' },
    buzok:  { ad: 'Buz Oku',  buyu: true, acik: 'Kapı en öndeki 3 düşmana buz oku atar: hasar + yavaşlatır + kırılgan yapar.' },
    kaya:   { ad: 'Kaya Yağmuru', buyu: true, acik: 'Düşmanların üstüne 10 kaya yağar: alana hasar, zırhı deler.' },
    altin: { ad: 'Altın', acik: '+3 altın' },
    hepsi: { ad: 'JACKPOT', acik: 'Bütün makineler ×1.5 ateş eder' },
    bos: { ad: 'Boş', acik: 'Hiçbir şey olmaz' },
  };
  const DILIM_FIYAT = { ok: 6, alev: 7, buz: 6, top: 8, simsek: 8, altin: 6, hepsi: 18, atesok: 9, buzok: 9, kaya: 11 };
  const DILIM_MAX = 12;
  // aynı dilimden sınır: güçlü dilimler (büyü, JACKPOT, altın) en çok 2-3 tane ve yan yana gelemez; makine dilimi en çok 4
  const DILIM_SINIR = { kaya: 2, hepsi: 2, atesok: 2, buzok: 2, altin: 3 }, KULE_DILIM_SINIR = 4;
  const yanYasak = t => t in DILIM_SINIR;
  // tur dilimi konum'a eklenebilir mi (degis: o konumdaki dilimin yerine) → '' ya da neden
  function dilimUygun(o, tur, konum, degis) {
    const c = o.cark, n = c.length, sinir = DILIM_SINIR[tur] || KULE_DILIM_SINIR;
    const say = c.filter(x => x === tur).length - (degis && c[konum] === tur ? 1 : 0) + 1;
    if (say > sinir) return `Çarkta en çok ${sinir} ${DILIM[tur].ad} dilimi olabilir.`;
    if (yanYasak(tur) && n) {
      const sol = degis ? c[(konum - 1 + n) % n] : c[(konum - 1 + n) % n], sag = degis ? c[(konum + 1) % n] : c[konum % n];
      if ((n > 1 || !degis) && (sol === tur || sag === tur)) return `İki ${DILIM[tur].ad} dilimi yan yana konamaz.`;
    }
    return '';
  }
  // (kule kurulduğunda dilimi yoksa çarka bedava eklenir: bkz. kuleKur)
  const silFiyati = o => 5 + 2 * o.silSay;

  // ---------- düşmanlar ----------
  const DUSMAN = {
    goblin: { ad: 'Soytarı', hp: 30, hiz: 25, zirh: 0, odul: 1, can: 1, mal: 1 },
    kurt:   { ad: 'Çılgın At', hp: 22, hiz: 46, zirh: 0, odul: 1, can: 1, mal: 1.2 },
    ork:    { ad: 'Sirk Pehlivanı', hp: 85, hiz: 19, zirh: 4, odul: 2, can: 2, mal: 2.6 },
    kalkan: { ad: 'Buz Pehlivan', hp: 70, hiz: 19, zirh: 2, odul: 3, can: 2, mal: 2.8, kalkan: 0.7 },   // Act II+: önce buz kalkanı erir (kuleler yarım, büyü/top/yetenek iki kat)
    saman:  { ad: 'Büyücü Soytarı', hp: 45, hiz: 21, zirh: 0, odul: 3, can: 1, mal: 2.6, sifa: true },             // Act III+: yakındakileri iyileştirir
    bolunen:{ ad: 'Bölünen Pehlivan', hp: 120, hiz: 17, zirh: 3, odul: 3, can: 3, mal: 3.4, bol: true },        // Act IV+: ölünce iki goblin çıkarır
    trol:   { ad: 'Dev Palyaço', hp: 380, hiz: 14, zirh: 2, odul: 15, can: 6, boss: true },
    lich:   { ad: 'Hayalet Sunucu', hp: 455, hiz: 16, zirh: 4, odul: 20, can: 5, boss: true },
    ejder:  { ad: 'Fener Ejderi', hp: 750, hiz: 16, zirh: 5, odul: 40, can: 10, boss: true },
  };
  const SON_DALGA = 20;
  const DALGA_KAT = (_env.CK_DK || '1.8,2.5,4.5,8.0,7.23,10.5,18,24,28,6.8,27.48,26.46,23.05,25.98,6.6,21.56,17.29,18.57,13.34,3.3').split(',').filter(Boolean).map(Number);   // dalga başına zorluk çarpanı (simle kalibre)
  const dk = w => DALGA_KAT[w - 1] || 1;
  const BOSS = { 5: 'trol', 10: 'lich', 15: 'trol', 20: 'ejder' };
  // ---------- SONSUZ MOD (20. dalgadan sonra) ----------
  // zorluk her dalga düzenli artar; can/sayı/hız ölçeklenir, her 5 dalgada boss gelir;
  // her dalga 1 (31+: 2) kule türüne DİRENÇLİ gelir ve zırh kalınlaşır: tek build bir yerde zorlanır, karışık build ve büyüler değer kazanır
  const SONSUZ = {
    k0: sayi('CK_SK0', 15), kArt: sayi('CK_SKA', 1.06),   // dalga zorluk çarpanı: k0 · kArt^(w-20) (k0=15 → 19. dalgayla aynı yoğunluk)
    sayMax: sayi('CK_SSM', 4.2),                           // sayı çarpanı tavanı (gerisi cana gider; ekran boğulmasın)
    hiz: sayi('CK_SHZ', 0.008), hizMax: 1.4,              // hız: dalga başına +%0.8, en çok ×1.4
    zirh: sayi('CK_SZR', 6),                               // her 6 dalgada +1 zırh (top, kaya, meteor deler)
    direnc: sayi('CK_SDR', 0.25),                          // dirençli düşman o kulenin hasarının %25'ini alır (tek tür build'i zorlar)
    boss0: sayi('CK_SB0', 3),                              // boss canı: boss0 · kArt^(w-20) (20. dalga ejderi 3.3)
    bossDon: ['lich', 'ejder', 'trol'],
  };
  const sonsuzMu = w => w > SON_DALGA;
  const bossTur = w => BOSS[w] || (sonsuzMu(w) && w % 5 === 0 ? SONSUZ.bossDon[(w / 5 - 5) % SONSUZ.bossDon.length] : null);
  // dalganın zorluğu: say = düşman sayısı çarpanı, hp = normal düşman canı çarpanı, boss = boss canı çarpanı
  // yatay haritada yol kıvrımları kulelere çok yakın (bir kule 2-3 yol parçasına birden vurur) → canavarlar daha dayanıklı (bot simiyle ayarlandı)
  // zorluk seviyesi (o.zorluk): [başlangıç çarpanı, dalga başına artış]. İyi bot 20. dalgaya: kolay ~%56, normal ~%30, zor ~%12 (sim, 50 oyun, dilim sınırıyla)
  const ZORLUK = { kolay: [1.15, 0.01], normal: [1.3, 0.02], zor: [1.5, 0.03] };
  const yatayK = (w, o) => { if (!YATAY) return 1; const z = ZORLUK[(o && o.zorluk) || _env.CK_ZOR || 'normal'] || ZORLUK.normal;
    const a = _env.CK_YZ0 ? [+_env.CK_YZ0, +(_env.CK_YZW || 0)] : z; return a[0] + a[1] * (Math.min(w, SON_DALGA) - 1); };
  function dalgaKat(w, o) { const d = dalgaKat0(w), k = yatayK(w, o); d.hp *= k; d.boss *= k; return d; }
  function dalgaKat0(w) {
    if (!sonsuzMu(w)) { const k = dk(w); return { say: Math.sqrt(k), hp: Math.sqrt(k), boss: k, hiz: 1, zirh: 0 }; }
    const n = w - SON_DALGA, k = SONSUZ.k0 * Math.pow(SONSUZ.kArt, n), say = Math.min(Math.sqrt(k), SONSUZ.sayMax);
    return { say, hp: k / say, boss: SONSUZ.boss0 * Math.pow(SONSUZ.kArt, n), hiz: Math.min(SONSUZ.hizMax, 1 + SONSUZ.hiz * n), zirh: Math.floor(n / SONSUZ.zirh) };
  }
  const DIRENC_TUR = ['ok', 'alev', 'buz', 'top', 'simsek'];
  // bu dalganın direnç gösterdiği kule türleri. Sürü UYUM SAĞLAR: en çok kurduğun kule türüne dirençli gelme olasılığı daha yüksek
  // (ağırlık = o türdeki kule sayısı + 0.6). Dükkânda önceden gösterilir; dalga başlarken kesinleşir.
  function dalgaDirenc(o, w) {
    w = w || o.dalga; if (!sonsuzMu(w)) return [];
    const r = rngYap(o.tohum * 17 + w * 131), n = w > SON_DALGA + 10 ? 2 : 1, s = [];
    const l = DIRENC_TUR.map(t => ({ t, a: o.kuleler.filter(k => k && k.tur === t).length + 0.6 }));
    while (s.length < n) {
      let x = r() * l.reduce((a, b) => a + b.a, 0), i = 0;
      while (i < l.length - 1 && (x -= l[i].a) > 0) i++;
      s.push(l.splice(i, 1)[0].t);
    }
    return s;
  }
  const AYAR = {
    butce0: sayi('CK_B0', 7), butceW: sayi('CK_BW', 2.6), hpC: sayi('CK_HC', 1.09), sure0: sayi('CK_S0', 15), sureW: sayi('CK_SW', 0.65),
    can: 15, basAltin: 38,
    // ÇARKIFELEK: basılı tut (güç dolar), bırak; güce göre döner ve yavaşlayarak durur
    minTur: 0.25, ekTur: 1.25,   // güç 0 → çeyrek tur, güç 1 → 1.5 tur
    sureMin: 0.45, sureEk: 0.6,  // dönüş süresi (sn)
    sapma: sayi('CK_SAP', 0.03), // el titremesi (tur, ± yarı genişlik)
    bekle: 0.35,
    aktif: sayi('CK_AKT', 3.5),  // dilim gelince kulelerin sürekli ateş ettiği süre (sn)                 // durduktan sonra yeniden çevrilebilir
  };

  // ---------- emanetler ----------
  const EMANET = {
    keskin:  { ad: 'Usta Eli',     acik: 'El titremesi yarıya iner: çark nişan aldığın yere daha kesin durur.' },
    zincir:  { ad: 'Zincirci',     acik: 'Yan yana aynı dilim zincir bonusu iki katı.' },
    altinCark: { ad: 'Altın Çark', acik: 'Altın dilimi +3 yerine +6 verir.' },
    hizli:   { ad: 'Yağlı Mil',    acik: 'Çark durduktan sonra çok daha çabuk yeniden çevrilebilir.' },
    kivilcim:{ ad: 'Kıvılcım',     acik: 'Alevle yanan düşman ölünce yakındakileri tutuşturur.' },
    dondurucu:{ ad: 'Buzlu Uçlar', acik: 'Ok kuleleri de vurduğunu yavaşlatır.' },
    surlar:  { ad: 'Kalın Surlar', acik: '+4 can, en fazla can +4.' },
    ganimet: { ad: 'Ganimet',      acik: 'Her öldürme +1 altın daha verir.' },
  };
  const E = (o, k) => o.emanet.includes(k);

  // ---------- ACT ÖDÜLLERİ: her 10 dalgada bir, 3 seçenekten biri, kalıcı ----------
  const ACT_ODUL = {
    menzil: { ad: 'Keskin Göz',    acik: 'Bütün kulelerin menzili +%12.' },
    kale:   { ad: 'Sağlam Kapı',   acik: 'En fazla can +3 ve kapı tamamen onarılır.' },
    genis:  { ad: 'Geniş Çark',    acik: 'Çarka 2 dilim daha sığar.' },
    guc:    { ad: 'Güç Kaynağı',   acik: 'Güç ×1.5 hızlı dolar: yetenekler daha sık gelir.' },
    buyu:   { ad: 'Büyü Ustalığı', acik: 'Büyü dilimleri ve bütün yetenekler +%40 hasar.' },
  };
  Object.keys(KULE).forEach(t => { ACT_ODUL['usta_' + t] = { ad: KULE[t].ad.replace(' Kulesi', '') + ' Ustalığı', acik: KULE[t].ad + ' +%40 hasar.', tur: t }; });
  const AO = (o, k) => (o.actOdul || []).filter(x => x === k).length;
  const ustaK = (o, t) => 1 + 0.4 * AO(o, 'usta_' + t);
  const menzilK = o => 1 + 0.12 * AO(o, 'menzil');
  const buyuK = o => 1 + 0.4 * AO(o, 'buyu');
  const dilimMax = o => DILIM_MAX + 2 * AO(o, 'genis');
  const actNo = w => Math.ceil(w / 10);
  const ACT_BOY = 10;
  const YENI = { kalkan: sayi('CK_YK', 0.13), saman: sayi('CK_YS', 0.06), bolunen: sayi('CK_YB', 0.08) };   // yeni düşman oranları

  // ---------- aktif yetenekler: GÜÇ ile kullanılır (iyi çevirme ve zincir güç doldurur) ----------
  const GUC_MAX = 100;
  const YETENEK = {
    meteor:  { ad: 'Meteor Yağmuru', guc: 60, hedef: true, acilis: 1,  acik: 'Dokunduğun bölgeye 2.5 sn boyunca 7 meteor yağar: her biri zırhı deler ve yerde ateş bırakır.' },
    kilit:   { ad: 'Kilit',         guc: 30, acilis: 1,  acik: 'Sonraki 3 çevirme tam nişan aldığın yere durur ve ×1.5 vurur.' },
    cifte:   { ad: 'Çifte Tur',     guc: 50, acilis: 1,  acik: '7 sn boyunca gelen her dilimin etkisi İKİ KAT sürer (kuleler 7 sn ateş eder, büyüler iki kat vurur).' },
    firtina: { ad: 'Buz Fırtınası', guc: 35, acilis: 4,  acik: '6 sn kar fırtınası: haritadaki (sonradan gelen dahil) herkes yarı hız, %25 fazla hasar alır ve üşür.' },
    barikat: { ad: 'Dikenli Barikat', guc: 30, hedef: true, acilis: 7, acik: 'Yola 6 sn dikenli barikat: düşmanlar takılır ve takılan her düşman diken hasarı alır.' },
    onarim:  { ad: 'Kapı Onarımı',   guc: 100, acilis: 11, acik: 'Kapı +1 can kazanır (dalga başına bir kez).' },
    okyagmuru: { ad: 'Ok Yağmuru',   guc: 40, hedef: true, alan: 60, acilis: 2,  acik: 'Dokunduğun bölgeye 3 sn boyunca 36 ok yağar; bölgedeki herkes delik deşik olur.' },
    zehir:     { ad: 'Zehir Bulutu', guc: 45, hedef: true, alan: 55, acilis: 3,  acik: '6 sn yeşil zehir bulutu: içindeki herkes zırhı yok sayan zehir hasarı alır, çıkınca da 2 sn zehirli kalır.' },
    karadelik: { ad: 'Kara Delik',   guc: 55, hedef: true, alan: 50, acilis: 5,  acik: '3.5 sn kara delik: çevresindeki düşmanları geri çeker, yavaşlatır ve ezer. Boss yarı etkilenir.' },
    yildirim:  { ad: 'Yıldırım Fırtınası', guc: 55, hedef: true, alan: 65, acilis: 6, acik: 'Bölgeye 6 yıldırım düşer; her biri bir düşmana çarpar ve yakındaki 2 düşmana sıçrar.' },
    cehennem:  { ad: 'Cehennem Halkası', guc: 60, hedef: true, alan: 48, acilis: 9, acik: '5 sn alev halkası: içindeki herkes yanar ve tutuşur.' },
    donma:     { ad: 'Buzul Patlaması', guc: 50, hedef: true, alan: 55, acilis: 13, acik: 'Anında buz patlaması: bölgedeki herkes 2.5 sn donar (boss 1 sn), hasar alır ve kırılganlaşır.' },
  };
  const yetenekAcik = (o, ad) => YETENEK[ad] && YETENEK[ad].acilis <= o.dalga;
  const gucEkle = (o, n) => { o.guc = Math.min(GUC_MAX, o.guc + n * (AO(o, 'guc') ? 1.5 : 1)); };
  function yolaEnYakin(x, y) {   // dokunulan noktaya en yakın yol mesafesi
    let en = 0, ed = 1e9;
    for (let s = 0; s <= YOL_TOP; s += 4) { const [px, py] = yolNokta(s), d = Math.hypot(px - x, py - y); if (d < ed) { ed = d; en = s; } }
    return { s: en, d: ed };
  }
  function yetenekKullan(o, ad, x, y) {
    const st = o.st, Y = YETENEK[ad];
    if (!st || st.bitti || !yetenekAcik(o, ad) || o.guc < Y.guc) return false;
    if (ad === 'kilit' && st.kilit > 0) return false;
    if (ad === 'cifte' && st.cifteT > 0) return false;
    if (ad === 'firtina' && st.firtinaT > 0) return false;
    if (ad === 'onarim' && (o.can >= o.canMax || st.onarildi)) return false;
    if (ad === 'meteor') {
      st.yagmur = st.yagmur || [];
      for (let i = 0; i < 7; i++) { const a = o.rng() * Math.PI * 2, rr = o.rng() * 40; st.yagmur.push({ x, y, mx: x + Math.cos(a) * rr, my: y + Math.sin(a) * rr, t: 0.6 + i * 0.32 }); }   // hedef bölgeye sırayla düşer
      st.olaylar.push({ tip: 'yagmurBasla', x, y, r: 55 });
    } else if (Y.alan) {
      st.alan = st.alan || [];
      const A = { ad, x, y, r: Y.alan, sure: { okyagmuru: 3, zehir: 6, karadelik: 3.5, yildirim: 1.8, cehennem: 5, donma: 0.6 }[ad], cd: 0 };
      A.t = A.sure; st.alan.push(A);
      if (ad === 'donma') st.dusman.forEach(e => { if (e.hp > 0 && Math.hypot(e.x - x, e.y - y) <= A.r) { e.donuk = Math.max(e.donuk || 0, DUSMAN[e.tur].boss ? 1 : 2.5); e.kirilgan = Math.max(e.kirilgan || 0, 3); hasarVer(o, st, e, 8 * HK * Math.pow(AYAR.hpC, o.dalga - 1) * buyuK(o), true); st.olaylar.push({ tip: 'alanVur', ad, x: e.x, y: e.y }); } });
      st.olaylar.push({ tip: 'alanBasla', ad, x, y, r: A.r });
    } else if (ad === 'barikat') {
      const yy = yolaEnYakin(x, y); if (yy.d > 40) return false;
      st.barikat = { s: yy.s, t: 6 }; const [bx, by] = yolNokta(yy.s);
      st.olaylar.push({ tip: 'barikat', x: bx, y: by });
    } else if (ad === 'kilit') st.kilit = 3;
    else if (ad === 'cifte') st.cifteT = 7;
    else if (ad === 'firtina') { st.firtinaT = 6; st.olaylar.push({ tip: 'firtina' }); }
    else if (ad === 'onarim') { o.can = Math.min(o.canMax, o.can + 1); st.onarildi = true; st.olaylar.push({ tip: 'onarim' }); }
    o.guc -= Y.guc;
    st.olaylar.push({ tip: 'yetenek', ad });
    return true;
  }

  // ---------- oyun ----------
  function yeniOyun(tohum) {
    tohum = tohum == null ? (Date.now() % 1e9) : tohum;
    const o = {
      rng: rngYap(tohum), tohum,
      dalga: 1, can: AYAR.can, canMax: AYAR.can, altin: AYAR.basAltin, faz: 'hazir',
      cark: ['ok', 'ok', 'atesok', 'alev', 'buzok', 'ok', 'kaya', 'bos'],
      kuleler: YUVA.map(() => null), emanet: [], silSay: 0, guc: 0,
      dukkan: null, emanetTeklif: null, sonuc: null, istatistik: { olen: 0, kacan: 0, cevirme: 0 },
    };
    dukkanYap(o);
    return o;
  }

  // dalganın düşman listesi (hepsi aynı rng ile: önceden gösterilebilir)
  function dalgaListe(o) {
    const w = o.dalga, r = rngYap(o.tohum * 31 + w * 977);
    const B = bossTur(w), bs = sonsuzMu(w) ? 1 + Math.floor((w - SON_DALGA) / 20) : 1;   // 40+. dalgadan sonra boss sayısı artar
    let butce = (AYAR.butce0 + AYAR.butceW * (w - 1)) * dalgaKat(w, o).say;   // zorluğun yarısı sayıya, yarısı cana
    const turler = ['goblin']; if (w >= 3) turler.push('kurt'); if (w >= 4) turler.push('ork');
    const l = [];
    if (B) butce *= 0.55;
    while (butce > 0.5) {
      let t = sec(r, turler); if (t === 'ork' && r() < 0.35) t = 'goblin';
      if (w > 10 && r() < YENI.kalkan) t = 'kalkan'; else if (w > 20 && r() < YENI.saman) t = 'saman'; else if (w > 30 && r() < YENI.bolunen) t = 'bolunen';
      l.push(t); butce -= DUSMAN[t].mal;
    }
    // gruplar: aynı türden kümeler (kurt sürüsü vb.)
    l.sort((a, b) => (DUSMAN[a].mal - DUSMAN[b].mal) * (r() < 0.5 ? 1 : -1));
    if (B) for (let i = 0; i < bs; i++) l.splice(Math.floor(l.length * (0.6 - 0.25 * i)), 0, B);
    return l;
  }

  function dalgaBasla(o) {
    if (o.faz !== 'hazir') return null;
    const hpK = Math.pow(AYAR.hpC, Math.min(o.dalga, SON_DALGA) - 1);   // sonsuzda büyüme dalgaKat'tan gelir
    const liste = dalgaListe(o);
    let id = 0;
    const st = {
      // dalga belli bir sürede gelir: büyük dalga = sıkışık kalabalık (yoğunluk artar, sadece uzamaz)
      t: 0, sira: liste.map((tur, i) => ({ tur, zaman: i * Math.max(0.16, Math.min(1.1, (AYAR.sure0 + AYAR.sureW * o.dalga) / liste.length)) })),
      dusman: [], hpK, kat: dalgaKat(o.dalga, o), direnc: dalgaDirenc(o), olen: 0, kacan: 0, canKaybi: 0, altin: 0, bitti: false,
      // çark durumu: aci = tur cinsinden [0,1); 'don' dönüyor, 'fren' duruyor, 'bekle' sonuç gösteriliyor
      cark: { aci: o.carkAci != null ? o.carkAci : o.rng(), durum: 'hazir', sure: 0, hedef: 0, bas: 0, t: 0, sureTop: 1, sonuc: null },
      olaylar: [],   // ekran için: atış, ölüm, kaçış
      aktif: {}, buyuler: [],   // aktif kule türleri (kalan süre) ve süren büyüler
      cevirme: 0,
    };
    st.yeni = () => ++id;
    o.faz = 'savas'; o.st = st;
    return st;
  }

  const dilimSay = o => o.cark.length;
  // açı (tur) → dilim. Dilim i, [i/n, (i+1)/n) aralığını kaplar; iğne 0 açısında sabit.
  const aciDilim = (o, a) => { const n = o.cark.length; a = ((a % 1) + 1) % 1; return Math.floor(a * n) % n; };
  function zincirBoyu(o, i) {
    const n = o.cark.length, t = o.cark[i]; let k = 1;
    for (let d = 1; d < n && o.cark[(i + d) % n] === t; d++) k++;
    for (let d = 1; d < n - k + 1 && o.cark[(i - d + n) % n] === t; d++) k++;
    return Math.min(k, n);
  }

  // ÇARKIFELEK: oyuncu p gücüyle (0..1) bırakır; çark o kadar döner ve yavaşlayarak durur
  const gucMesafe = p => AYAR.minTur + AYAR.ekTur * Math.max(0, Math.min(1, p));
  function cevir(o, p) {
    const st = o.st, c = st && st.cark; if (!c || c.durum !== 'hazir' || st.bitti) return false;
    const sap = st.kilit ? 0 : AYAR.sapma * (E(o, 'keskin') ? 0.5 : 1);
    p = Math.max(0, Math.min(1, p));
    c.durum = 'don'; c.t = 0; c.bas = c.aci; c.guc = p;
    c.hedef = c.aci + gucMesafe(p) + (o.rng() * 2 - 1) * sap;
    c.sureTop = AYAR.sureMin + AYAR.sureEk * p;
    return true;
  }
  // bu güçle bırakılırsa nereye durur (titremesiz)
  const cevirTahmin = (o, p) => (((o.st ? o.st.cark.aci : o.carkAci || 0) + gucMesafe(p)) % 1 + 1) % 1;

  // kaynak: hasarı veren kule türü (sonsuz modda direnç için)
  const direncK = (st, kaynak) => (kaynak && st.direnc && st.direnc.includes(kaynak) ? SONSUZ.direnc : 1);
  function hasarVer(o, st, e, d, zirhDel, kaynak) {
    if (e.hp <= 0) return 0;
    if (kaynak) d *= direncK(st, kaynak);
    if (e.kalkan > 0) {   // kalkan önce erir: kule vuruşu yarım, top/büyü/yetenek/yanma iki kat
      const m = kaynak && kaynak !== 'top' ? 0.5 : 2, h0 = d * m;
      if (h0 < e.kalkan) { e.kalkan -= h0; return h0; }
      d = (h0 - e.kalkan) / m; e.kalkan = 0; st.olaylar.push({ tip: 'kalkanKir', id: e.id, x: e.x, y: e.y });
    }
    const z = zirhDel ? 0 : DUSMAN[e.tur].zirh + (st.kat ? st.kat.zirh : 0);
    const h = Math.max(d * 0.25, d - z) * (e.kirilgan > 0 ? 1.25 : 1);
    e.hp -= h;
    if (e.hp <= 0) olum(o, st, e);
    return h;
  }
  function olum(o, st, e) {
    st.olen++; o.istatistik.olen++;
    const od = DUSMAN[e.tur].odul + (E(o, 'ganimet') ? 1 : 0);
    st.altin += od; o.altin += od;
    st.olaylar.push({ tip: 'olum', id: e.id, x: e.x, y: e.y, altin: od, tur: e.tur, yon: e.yon < 0 ? -1 : 1 });
    if (DUSMAN[e.tur].bol) {
      for (let i = 0; i < 2; i++) { const hp = DUSMAN.goblin.hp * st.hpK * st.kat.hp * 1.2, s = Math.max(0, e.s - 4 - i * 12), [x, y] = yolNokta(s); st.dusman.push({ id: st.yeni(), tur: 'goblin', hp, hpMax: hp, s, x, y, yavas: 0, yanma: 0, yanmaH: 0, yon: e.yon }); }
      st.olaylar.push({ tip: 'bolun', x: e.x, y: e.y });
    }
    if (E(o, 'kivilcim') && e.yanma > 0) st.dusman.forEach(b => { if (b.hp > 0 && b !== e && Math.hypot(b.x - e.x, b.y - e.y) < 40) { b.yanma = 2; b.yanmaH = Math.max(b.yanmaH || 0, e.yanmaH || 2); } });
  }
  const menzilde = (st, k, m) => st.dusman.filter(e => e.hp > 0 && e.s > 0 && Math.hypot(e.x - k[0], e.y - k[1]) <= m);

  // dilim i'ye göre kuleler ateş eder
  function dilimEtki(o, st, i) {
    const tur = o.cark[i], zin = zincirBoyu(o, i); if (zin > (o.istatistik.enZincir || 0)) o.istatistik.enZincir = zin;
  const zk = (1 + (zin - 1) * 0.25 * (E(o, 'zincir') ? 2 : 1)) * (st.kilitVur ? 1.5 : 1);
    const sonuc = { dilim: i, tur, zincir: zin, atis: 0 };
    if (tur === 'bos') return sonuc;
    if (tur === 'altin') { const a = (E(o, 'altinCark') ? 6 : 3) * zk; st.altin += Math.round(a); o.altin += Math.round(a); sonuc.altin = Math.round(a); return sonuc; }
    if (DILIM[tur] && DILIM[tur].buyu) {
      const B = HK * (1 + 0.12 * (o.dalga - 1)) * zk * buyuK(o), canli = st.dusman.filter(e => e.hp > 0 && e.s > 0);
      if (!canli.length) return sonuc;
      sonuc.atis = 1; const kat = st.cifteVur ? 2 : 1;
      if (tur === 'kaya') { st.yagmur = st.yagmur || []; for (let k = 0; k < 10 * kat; k++) st.yagmur.push({ kaya: true, d: 5.4 * B, t: 0.15 + k * 0.25 }); }
      else st.buyuler.push({ tur, B, kalan: 3 * kat, cd: 0 });
      gucEkle(o, 4 + 3 * (zin - 1));
      return sonuc;
    }
    // kule dilimi: o türdeki kuleler bir süre AKTİF olur ve kendi hızlarında sürekli ateş eder
    const turler = tur === 'hepsi' ? Object.keys(KULE) : [tur];
    const n = o.kuleler.filter(k => k && turler.includes(k.tur)).length;
    if (!n) return sonuc;
    const zz = zk * (tur === 'hepsi' ? 1.5 : 1), sure = AYAR.aktif * (st.cifteVur ? 2 : 1);
    turler.forEach(t => { const a = st.aktif[t], eski = a && a.t > 0 ? a : null; st.aktif[t] = { t: Math.max(sure, eski ? eski.t : 0), top: Math.max(sure, eski ? eski.t : 0), zk: Math.max(zz, eski ? eski.zk : 0) }; });
    sonuc.atis = n; sonuc.sure = sure;
    if (st.dusman.some(e => e.hp > 0)) gucEkle(o, (tur === 'hepsi' ? 8 : 4) + 3 * (zin - 1));
    return sonuc;
  }
  // tek kule tek atış (aktifken hızına göre tekrar tekrar çağrılır)
  function kuleAtes(o, st, k, yi, zk) {
    const K = KULE[k.tur], yer = YUVA[yi], uk = ustaK(o, k.tur), d = HK * K.hasar * KULE_SEV[k.sev - 1] * zk * uk, mz = K.menzil * menzilK(o);
    const hed = menzilde(st, yer, mz);
    if (!hed.length) return false;
    if (k.tur === 'ok') {
      const e = hed.reduce((a, b) => (b.s > a.s ? b : a));
      hasarVer(o, st, e, d, false, 'ok');
      if (E(o, 'dondurucu')) { e.yavas = Math.max(e.yavas || 0, 1.2); }
      st.olaylar.push({ tip: 'ok', yuva: yi, id: e.id, x: e.x, y: e.y });
    } else if (k.tur === 'alev') {
      const dr = direncK(st, 'alev');
      hed.forEach(e => { hasarVer(o, st, e, d, false, 'alev'); e.yanma = K.yanmaSure; e.yanmaH = Math.max(e.yanmaH || 0, HK * K.yanma * KULE_SEV[k.sev - 1] * zk * dr * uk); });
      st.olaylar.push({ tip: 'alev', yuva: yi, menzil: mz, hed: hed.map(e => [e.x, e.y]) });
    } else if (k.tur === 'buz') {
      const dr = direncK(st, 'buz') < 1;   // buza dirençli düşman buz kulesiyle yavaşlamaz
      hed.forEach(e => { hasarVer(o, st, e, d, false, 'buz'); if (!dr) e.yavas = Math.max(e.yavas || 0, K.yavasSure * (0.8 + 0.2 * k.sev)); });
      st.olaylar.push({ tip: 'buz', yuva: yi, menzil: mz, hed: hed.map(e => [e.x, e.y]) });
    } else if (k.tur === 'simsek') {
      let e = hed.reduce((a, b) => (b.s > a.s ? b : a)), dd = d; const vur = [e], yol = [[yer[0], yer[1] - 30], [e.x, e.y - 10]];
      hasarVer(o, st, e, dd, false, 'simsek');
      for (let j = 0; j < K.sicrama; j++) {
        const s = st.dusman.filter(b => b.hp > 0 && !vur.includes(b) && Math.hypot(b.x - e.x, b.y - e.y) <= 95);
        if (!s.length) break;
        e = s.reduce((a, b) => (Math.hypot(b.x - e.x, b.y - e.y) < Math.hypot(a.x - e.x, a.y - e.y) ? b : a));
        dd *= 0.9; vur.push(e); yol.push([e.x, e.y - 10]); hasarVer(o, st, e, dd, false, 'simsek');
      }
      st.olaylar.push({ tip: 'simsek', yuva: yi, yol });
    } else if (k.tur === 'top') {
      const e = hed.reduce((a, b) => (b.s > a.s ? b : a));
      const x = e.x, y = e.y;
      st.dusman.forEach(b => { if (b.hp > 0 && Math.hypot(b.x - x, b.y - y) <= K.alan) hasarVer(o, st, b, d, true, 'top'); });
      st.olaylar.push({ tip: 'top', yuva: yi, x, y, alan: K.alan });
    }
    return true;
  }

  // zamanı dt kadar ilerlet
  function adim(o, dt) {
    const st = o.st; if (!st || st.bitti) return;
    st.t += dt;
    // doğma
    while (st.sira.length && st.sira[0].zaman <= st.t) {
      const { tur } = st.sira.shift(), D = DUSMAN[tur];
      const hp = D.hp * st.hpK * (D.boss ? st.kat.boss : st.kat.hp);
      const [x, y] = yolNokta(0);
      const yd = { id: st.yeni(), tur, hp, hpMax: hp, s: 0, x, y, yavas: 0, yanma: 0, yanmaH: 0, yon: 0 };
      if (D.kalkan) yd.kalkan = yd.kalkanMax = hp * D.kalkan;
      st.dusman.push(yd);
    }
    // süreli yetenekler
    const gK = HK * Math.pow(AYAR.hpC, o.dalga - 1) * buyuK(o);
    if (st.yagmur && st.yagmur.length) {
      for (const m of st.yagmur) {
        if ((m.t -= dt) > 0 || m.vurdu) continue;
        m.vurdu = true;
        if (m.kaya) {
          const c = st.dusman.filter(e => e.hp > 0 && e.s > 0); if (!c.length) continue;
          const h = c[Math.floor(o.rng() * c.length)], kx = h.x, ky = h.y;
          st.dusman.forEach(e => { if (e.hp > 0 && Math.hypot(e.x - kx, e.y - ky) <= 28) hasarVer(o, st, e, m.d, true); });
          st.olaylar.push({ tip: 'kaya', x: kx, y: ky, r: 28 }); continue;
        }
        // hedef bölgede biraz dağınık düşer
        const mx = m.mx, my = m.my, r = 30;
        st.dusman.forEach(e => { if (e.hp > 0 && Math.hypot(e.x - mx, e.y - my) <= r) { hasarVer(o, st, e, 5.5 * gK, true); e.yanma = Math.max(e.yanma, 2.5); e.yanmaH = Math.max(e.yanmaH, 1.3 * gK); } });
        st.olaylar.push({ tip: 'meteor', x: mx, y: my, r });
      }
      st.yagmur = st.yagmur.filter(m => !m.vurdu);
    }
    if (st.alan && st.alan.length) {
      for (const A of st.alan) {
        A.t -= dt; const ic = e => e.hp > 0 && e.s > 0 && Math.hypot(e.x - A.x, e.y - A.y) <= A.r;
        if (A.ad === 'okyagmuru') {
          A.cd -= dt; while (A.cd <= 0 && A.t > 0) { A.cd += 3 / 36; const a = o.rng() * Math.PI * 2, rr = Math.sqrt(o.rng()) * A.r, px = A.x + Math.cos(a) * rr, py = A.y + Math.sin(a) * rr;
            st.dusman.forEach(e => { if (e.hp > 0 && Math.hypot(e.x - px, e.y - py) <= 14) hasarVer(o, st, e, 4.5 * gK, false); }); st.olaylar.push({ tip: 'alanVur', ad: A.ad, x: px, y: py }); }
        } else if (A.ad === 'zehir') {
          st.dusman.forEach(e => { if (ic(e)) { e.zehir = 2; } });
        } else if (A.ad === 'karadelik') {
          st.dusman.forEach(e => { if (!ic(e)) return; const B = DUSMAN[e.tur].boss ? 0.5 : 1; e.s = Math.max(0, e.s - 26 * B * dt); e.yavas = Math.max(e.yavas, 0.2); hasarVer(o, st, e, 3.6 * gK * dt, true); });
        } else if (A.ad === 'yildirim') {
          A.cd -= dt; if (A.cd <= 0 && A.t > 0) { A.cd += 0.22; const c = st.dusman.filter(ic); if (c.length) { const h = c[Math.floor(o.rng() * c.length)];
            hasarVer(o, st, h, 17 * gK, false); st.olaylar.push({ tip: 'alanVur', ad: A.ad, x: h.x, y: h.y });
            st.dusman.filter(e => e !== h && e.hp > 0 && e.s > 0 && Math.hypot(e.x - h.x, e.y - h.y) <= 45).sort((p, q) => Math.hypot(p.x - h.x, p.y - h.y) - Math.hypot(q.x - h.x, q.y - h.y)).slice(0, 2)
              .forEach(e => { hasarVer(o, st, e, 7 * gK, false); st.olaylar.push({ tip: 'zincir', x1: h.x, y1: h.y, x2: e.x, y2: e.y }); }); } }
        } else if (A.ad === 'cehennem') {
          st.dusman.forEach(e => { if (!ic(e)) return; hasarVer(o, st, e, 3 * gK * dt, true); e.yanma = Math.max(e.yanma, 2); e.yanmaH = Math.max(e.yanmaH, 1.2 * gK); });
        }
      }
      st.alan = st.alan.filter(A => A.t > 0);
    }
    if (st.cifteT > 0) st.cifteT -= dt;
    if (st.firtinaT > 0) {
      st.firtinaT -= dt;
      st.dusman.forEach(e => { if (e.hp > 0) { e.yavas = Math.max(e.yavas, 0.3); e.kirilgan = Math.max(e.kirilgan || 0, 0.3); hasarVer(o, st, e, 0.25 * gK * dt, true); } });
    }
    // hareket, yanma
    for (const e of st.dusman) {
      if (e.hp <= 0) continue;
      const D = DUSMAN[e.tur];
      if (e.yanma > 0) { e.yanma -= dt; hasarVer(o, st, e, e.yanmaH * dt, true); if (e.hp <= 0) continue; }
      if (e.zehir > 0) { e.zehir -= dt; hasarVer(o, st, e, 1.7 * gK * dt, true); if (e.hp <= 0) continue; }
      if (e.yavas > 0) e.yavas -= dt;
      if (e.kirilgan > 0) e.kirilgan -= dt;
      if (e.donuk > 0) e.donuk -= dt;
      if (D.sifa) {
        e.sifaCd = (e.sifaCd == null ? 1 : e.sifaCd) - dt;
        if (e.sifaCd <= 0) { e.sifaCd = 2.5; let n = 0; st.dusman.forEach(b => { if (b !== e && b.hp > 0 && b.hp < b.hpMax && !(b.sifaT > st.t) && Math.hypot(b.x - e.x, b.y - e.y) < 60) { b.hp = Math.min(b.hpMax, b.hp + b.hpMax * 0.06); b.sifaT = st.t + 2.5; n++; } }); if (n) st.olaylar.push({ tip: 'sifa', x: e.x, y: e.y, r: 60 }); }
      }
      const ileri = e.donuk > 0 ? 0 : D.hiz * st.kat.hiz * (e.yavas > 0 ? 0.5 : 1) * dt;
      if (st.barikat && e.s <= st.barikat.s && e.s + ileri > st.barikat.s - 6) {
        e.s = Math.max(e.s, Math.min(e.s + ileri, st.barikat.s - 6));
        if (e.s >= st.barikat.s - 14) { hasarVer(o, st, e, 1.2 * gK * dt, true); if (e.hp <= 0) continue; }   // dikenler
      } else e.s += ileri;
      const [x, y] = yolNokta(e.s); e.x = x; e.y = y;
      { const dx = yolNokta(e.s + 24)[0] - x; if (Math.abs(dx) > 10) e.yon = Math.sign(dx); else if (e.yon == null) e.yon = 1; }   // sadece yol gerçekten dönünce yüz çevir
      if (e.s >= YOL_TOP) {
        e.hp = 0; e.kacti = true; st.kacan++; o.istatistik.kacan++;
        const k = Math.min(o.can, DUSMAN[e.tur].can); o.can -= k; st.canKaybi += k;
        st.olaylar.push({ tip: 'kacis', id: e.id, can: k });
      }
    }
    st.dusman = st.dusman.filter(e => e.hp > 0);
    // aktif kuleler kendi hızlarında ateş eder
    o.kuleler.forEach((k, yi) => {
      if (!k) return; const a = st.aktif[k.tur];
      k.cd = (k.cd || 0) - dt;
      if (!a || a.t <= 0 || k.cd > 0) return;
      if (kuleAtes(o, st, k, yi, a.zk)) k.cd = KULE[k.tur].hiz;
    });
    for (const t in st.aktif) st.aktif[t].t -= dt;
    // süren büyüler (ateş oku / buz oku yaylım ateşi)
    for (const b of st.buyuler) {
      if ((b.cd -= dt) > 0 || b.kalan <= 0) continue;
      const canli = st.dusman.filter(e => e.hp > 0 && e.s > 0); if (!canli.length) continue;
      b.kalan--; b.cd = 0.9;
      canli.sort((x, y) => y.s - x.s).slice(0, 3).forEach(e => {
        if (b.tur === 'atesok') { hasarVer(o, st, e, 3 * b.B); e.yanma = Math.max(e.yanma, 3); e.yanmaH = Math.max(e.yanmaH || 0, 1.5 * b.B); }
        else { hasarVer(o, st, e, 2.5 * b.B); e.yavas = Math.max(e.yavas || 0, 2.5); e.kirilgan = Math.max(e.kirilgan || 0, 2.5); }
        st.olaylar.push({ tip: 'buyuOk', tur: b.tur, x: e.x, y: e.y });
      });
    }
    st.buyuler = st.buyuler.filter(b => b.kalan > 0);
    if (st.barikat && (st.barikat.t -= dt) <= 0) st.barikat = null;
    // çark
    const c = st.cark;
    if (c.durum === 'don') {
      c.t += dt;
      const k = Math.min(1, c.t / c.sureTop), yum = 1 - Math.pow(1 - k, 3);   // yavaşlayarak dur
      c.aci = c.bas + (c.hedef - c.bas) * yum;
      if (k >= 1) {
        c.aci = ((c.hedef % 1) + 1) % 1; c.durum = 'bekle'; c.sure = 0;
        const i = aciDilim(o, c.aci);
        st.kilitVur = st.kilit > 0; if (st.kilit > 0) st.kilit--;
        st.cifteVur = st.cifteT > 0;
        c.sonuc = dilimEtki(o, st, i);
        if (st.cifteVur && c.sonuc.tur === 'altin') { const s2 = dilimEtki(o, st, i); c.sonuc.altin += s2.altin; }
        c.sonuc.cifte = st.cifteVur; st.cifteVur = false;
        c.sonuc.kilit = st.kilitVur; st.kilitVur = false;
        st.cevirme++; o.istatistik.cevirme++;
        st.olaylar.push({ tip: 'dilim', sonuc: c.sonuc });
      }
    } else if (c.durum === 'bekle') {
      c.sure += dt;
      if (c.sure >= AYAR.bekle * (E(o, 'hizli') ? 0.35 : 1)) { c.durum = 'hazir'; c.sure = 0; }
    }
    // bitiş
    if (o.can <= 0) { o.can = 0; dalgaBitir(o, false); return; }
    if (!st.sira.length && !st.dusman.some(e => e.hp > 0)) dalgaBitir(o, true);
  }

  function dalgaBitir(o, temiz) {
    const st = o.st; st.bitti = true; o.carkAci = st.cark.aci;
    const w = o.dalga;
    if (o.can <= 0) { o.faz = 'bitti'; o.sonuc = { dalga: w, kaybetti: true, st }; return; }
    const gelir = 5 + Math.floor(w / 2) + (st.kacan === 0 ? 3 : 0);
    o.altin += gelir; st.gelir = gelir;
    o.sonuc = { dalga: w, olen: st.olen, kacan: st.kacan, canKaybi: st.canKaybi, gelir, kusursuz: st.kacan === 0 };
    o.dalga++;
    if (w % ACT_BOY === 0) {   // ACT SONU: kale eksik canının yarısını kazanır, kalıcı ödül seçilir
      if (w >= SON_DALGA) o.sonsuz = true;
      const ek = Math.ceil((o.canMax - o.can) / 2); o.can += ek; o.sonuc.act = actNo(w); o.sonuc.actSifa = ek; o.onarSay = 0;
      const t = actTeklifYap(o);
      if (t.length) { o.actTeklif = t; o.faz = 'act'; dukkanYap(o); return; }
    }
    sonrakiFaz(o, bossTur(w) || w === 2);
  }
  function sonrakiFaz(o, emanetVar) {   // boss sonrası (ve 2. dalga sonrası ilk emanet) emanet seçimi; havuz bittiyse doğrudan dükkân
    const havuz = emanetVar ? Object.keys(EMANET).filter(k => !o.emanet.includes(k)) : [];
    if (havuz.length) {
      const t = []; while (t.length < 3 && havuz.length) t.push(havuz.splice(Math.floor(o.rng() * havuz.length), 1)[0]);
      o.emanetTeklif = t; o.faz = 'emanet';
    } else o.faz = 'dukkan';
    dukkanYap(o);
  }
  // ZAFER ekranından sonsuz moda geç: 21. dalgadan devam (20. dalga bossunun emaneti de gelir)
  function sonsuzaDevam(o) {
    if (o.faz !== 'kazandi') return false;
    o.sonsuz = true; o.dalga = SON_DALGA + 1;
    sonrakiFaz(o, true);
    return true;
  }
  function actTeklifYap(o) {   // en az biri kurduğun kule türünün ustalığı (build'i yönlendirir)
    const usta = [...new Set(o.kuleler.filter(Boolean).map(k => k.tur))].map(t => 'usta_' + t).filter(k => AO(o, k) < 2);
    const genel = ['menzil', 'kale', 'genis', 'guc', 'buyu'].filter(k => AO(o, k) < (k === 'kale' ? 3 : 2)), t = [];
    if (usta.length) t.push(usta.splice(Math.floor(o.rng() * usta.length), 1)[0]);
    const h = genel.concat(usta);
    while (t.length < 3 && h.length) t.push(h.splice(Math.floor(o.rng() * h.length), 1)[0]);
    return t;
  }
  function actSec(o, k) {
    if (o.faz !== 'act' || !o.actTeklif || !o.actTeklif.includes(k)) return false;
    (o.actOdul = o.actOdul || []).push(k);
    if (k === 'kale') { o.canMax += 3; o.can = o.canMax; }
    o.actTeklif = null; o.faz = 'dukkan'; return true;
  }
  function emanetSec(o, k) {
    if (o.faz !== 'emanet' || !o.emanetTeklif.includes(k)) return false;
    o.emanet.push(k); if (k === 'surlar') { o.can += 4; o.canMax += 4; }
    o.emanetTeklif = null; o.faz = 'dukkan'; return true;
  }

  // ---------- dükkân ----------
  function dukkanYap(o) {
    const r = o.rng, havuz = ['ok', 'ok', 'alev', 'alev', 'buz', 'buz', 'top', 'top', 'simsek', 'simsek', 'altin', 'altin', 'hepsi', 'atesok', 'atesok', 'buzok', 'buzok', 'kaya', 'kaya'];
    const t = [];
    while (t.length < 3) { const d = sec(r, havuz); if (!t.some(x => x.tur === d) || r() < 0.2) t.push({ tur: d, fiyat: DILIM_FIYAT[d], satildi: false }); }
    o.dukkan = { teklif: t, yenile: 2 };
  }
  const alisverisFaz = o => o.faz === 'dukkan' || o.faz === 'hazir';
  // teklif ti'yi çarkta konum'a (0..n) ekle
  function dilimAl(o, ti, konum) {
    if (!alisverisFaz(o)) return false;
    const t = o.dukkan.teklif[ti]; if (!t || t.satildi || o.altin < t.fiyat || o.cark.length >= dilimMax(o)) return false;
    konum = Math.max(0, Math.min(o.cark.length, konum)); if (dilimUygun(o, t.tur, konum, false)) return false;
    o.altin -= t.fiyat; t.satildi = true;
    o.cark.splice(Math.max(0, Math.min(o.cark.length, konum)), 0, t.tur);
    return true;
  }
  // teklif ti ile mevcut dilim i'yi değiştir (çark doluysa)
  function dilimDegistir(o, ti, i) {
    if (!alisverisFaz(o)) return false;
    const t = o.dukkan.teklif[ti]; if (!t || t.satildi || o.altin < t.fiyat || i < 0 || i >= o.cark.length || dilimUygun(o, t.tur, i, true)) return false;
    o.altin -= t.fiyat; t.satildi = true; o.cark[i] = t.tur; return true;
  }
  function dilimSil(o, i) {
    if (!alisverisFaz(o) || o.cark.length <= 3) return false;
    const f = silFiyati(o); if (o.altin < f) return false;
    o.altin -= f; o.silSay++; o.cark.splice(i, 1); return true;
  }
  function dukkanYenile(o) {
    if (!alisverisFaz(o) || o.altin < o.dukkan.yenile) return false;
    o.altin -= o.dukkan.yenile; const f = o.dukkan.yenile + 1; dukkanYap(o); o.dukkan.yenile = f; return true;
  }
  function kuleKur(o, yi, tur) {
    if (!alisverisFaz(o) || o.kuleler[yi] || !KULE[tur]) return false;
    const f = kurFiyati(o, tur); if (o.altin < f) return false;
    o.altin -= f; o.kuleler[yi] = { tur, sev: 1 };
    // kulenin dilimi çarkta yoksa bedava eklenir (boş dilimin yerine ya da sona)
    if (!o.cark.includes(tur)) { const b = o.cark.indexOf('bos'); if (b >= 0) o.cark[b] = tur; else if (o.cark.length < dilimMax(o)) o.cark.push(tur); }
    return true;
  }
  function kuleYukselt(o, yi) {
    const k = o.kuleler[yi]; if (!alisverisFaz(o) || !k) return false;
    const f = yukseltFiyati(k, o); if (!f || o.altin < f) return false;
    o.altin -= f; k.sev++; return true;
  }
  const satFiyati = k => Math.floor((KULE_FIYAT[k.tur] + SEV_FIYAT.slice(0, k.sev - 1).reduce((a, b) => a + b, 0)) * 0.5);
  // kuleler kalıcı: bir kez kurulan kule yeni oyuna kadar satılamaz ve değiştirilemez (oyun daha zor, yer seçimi önemli)
  function kuleSat(o, yi) { return false; }
  const onarFiyati = o => 25 + 15 * (o.onarSay || 0);   // her Act'te sıfırlanır
  function kaleOnar(o) {
    if (!alisverisFaz(o) || o.can >= o.canMax) return false;
    const f = onarFiyati(o); if (o.altin < f) return false;
    o.altin -= f; o.can++; o.onarSay = (o.onarSay || 0) + 1; return true;
  }
  function dukkanBitir(o) { if (o.faz !== 'dukkan') return false; o.faz = 'hazir'; o.st = null; return true; }

  const API = {
    rngYap, yeniOyun, dalgaListe, dalgaKat, ZORLUK, dalgaDirenc, bossTur, sonsuzMu, sonsuzaDevam, SONSUZ, dalgaBasla, adim, cevir, cevirTahmin, gucMesafe, yetenekKullan, yetenekAcik, yolaEnYakin, YETENEK, GUC_MAX, aciDilim, zincirBoyu, emanetSec, actSec, ACT_ODUL, AO, actNo, menzilK, ustaK, buyuK, dilimMax, kaleOnar, onarFiyati,
    dilimAl, dilimDegistir, dilimSil, dukkanYenile, kuleKur, kuleYukselt, kuleSat, dukkanBitir, kurFiyati, yukseltFiyati, silFiyati, satFiyati,
    yolNokta, YOL, YOL_HAM, YOL_TOP, YUVA, KULE, KULE_SEV, HK, KULE_FIYAT, DILIM, DILIM_FIYAT, DILIM_MAX, DILIM_SINIR, dilimUygun, DUSMAN, BOSS, SON_DALGA, AYAR, EMANET, menzilde,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else kok.CK = API;
})(typeof window !== 'undefined' ? window : globalThis);
