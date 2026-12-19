/* Dil desteği (TR / EN). Oyun kodu Türkçe yazar; bu dosya ekrana çıkan yazıyı (sayfa + tuval) anında İngilizceye çevirir.
   Sözlük anahtarlarında sayılar # ile yazılır. Yeni Türkçe yazı eklenirse buraya eklenmeli; eksikler window.__DILEKSIK'te toplanır. */
(function () {
  let kayitli = null; try { kayitli = localStorage.getItem('ck_dil'); } catch (e) {}
  const m = /[?&]dil=(tr|en)/.exec(location.search);
  const DIL = m ? m[1] : kayitli || (/^tr/i.test(navigator.language || '') ? 'tr' : 'en');
  window.DIL = DIL; document.documentElement.lang = DIL;
  window.dilDegis = d => { try { localStorage.setItem('ck_dil', d); } catch (e) {} location.href = location.href.replace(/([?&])dil=(tr|en)&?/, '$1').replace(/[?&]$/, ''); };
  window.T = s => s;
  // dil düğmesi (menülerde görünür): TR | EN
  function dugme() {
    if (document.getElementById('dilSec')) return;
    const b = document.createElement('div'); b.id = 'dilSec';
    b.innerHTML = '<button data-d="tr">TR</button><button data-d="en">EN</button>';
    b.querySelectorAll('button').forEach(x => { if (x.dataset.d === DIL) x.className = 'on'; x.onclick = e => { e.stopPropagation(); if (x.dataset.d !== DIL) window.dilDegis(x.dataset.d); }; });
    document.body.appendChild(b);
    const st = document.createElement('style');
    st.textContent = '#dilSec{position:fixed;right:16px;top:14px;z-index:9000;display:none;gap:4px;font:700 13px "Pixelify Sans",sans-serif}' +
      '#dilSec button{min-width:0;width:auto;margin:0;padding:5px 10px;border-radius:8px;border:1px solid #f2c14e66;background:#2a1020cc;color:#e8d8b0;cursor:pointer;font:inherit}' +
      '#dilSec button.on{background:#f2c14e;color:#2a1020;border-color:#f2c14e}' +
      'html.dilGoster #dilSec{display:flex}';
    document.head.appendChild(st);
    // yalnız ana menü / duraklatma ekranında göster
    setInterval(() => {
      const o = document.getElementById('ortu'), menu = !!(o && o.classList.contains('acik'));
      document.documentElement.classList.toggle('dilGoster', menu);
    }, 400);
  }
  if (document.body) dugme(); else document.addEventListener('DOMContentLoaded', dugme);
  if (DIL === 'tr') return;

  const S = {
    // --- üst çubuk / genel
    'DALGA': 'WAVE', 'HAK': 'LIVES', 'EN İYİ': 'BEST', 'SES': 'SOUND', 'DÜKKAN': 'SHOP', 'Dükkan': 'Shop', 'Müzik': 'Music', 'Sesler': 'Sounds', 'Oyun hızı': 'Game speed',
    'Menü (ESC)': 'Menu (ESC)', 'Zorluk seviyesi': 'Difficulty', 'Hak: ölünce bir dalga geri dönersin, 3. ölümde baştan': 'Lives: when you fall you go back one wave; on the 3rd fall you start over',
    'KOLAY': 'EASY', 'NORMAL': 'NORMAL', 'ZOR': 'HARD', 'ZORLUK': 'DIFFICULTY', 'ZORLUK SEÇ': 'CHOOSE DIFFICULTY',
    'Rahat oyna, lunaparkı tanı': 'Relax and explore the park', 'Önerilen: her dalga bir sınav': 'Recommended: every wave is a test', 'Canavarlar çok daha dayanıklı': 'Monsters are much tougher',
    '‹ GERİ': '‹ BACK', '← Geri': '← Back', 'TAMAM': 'OK', 'İPUCU': 'TIP', 'Telefonu yatay çevir': 'Turn your phone sideways', 'yatay çevir': 'turn sideways', 'Dikey devam et': 'Continue in portrait',
    'LUNAPARK HAZIRLANIYOR': 'PREPARING THE PARK', 'Wheel Towers': 'Wheel Towers', 'ÇARK KULELERİ': 'WHEEL TOWERS',
    // --- ana menü
    'YENİ OYUN': 'NEW GAME', '▶ YENİ OYUN': '▶ NEW GAME', "Act I'den başla": 'Start from Act I', 'NASIL OYNANIR': 'HOW TO PLAY', 'Nasıl oynanır?': 'How to play?',
    'Çark, makineler, yetenekler': 'Wheel, machines, abilities', 'EN İYİ KOŞU': 'BEST RUN', 'KAYITLAR': 'SAVES', 'Kayıt': 'Save', 'Kaydı sil': 'Delete save', 'Henüz kayıt yok.': 'No saves yet.',
    'EMİN?': 'SURE?', 'EMİN MİSİN?': 'ARE YOU SURE?', 'EMİN MİSİN? TEKRAR BAS': 'ARE YOU SURE? PRESS AGAIN', 'EMİN MİSİN? HEPSİ SİLİNECEK — TEKRAR BAS': 'ARE YOU SURE? EVERYTHING WILL BE DELETED — PRESS AGAIN',
    'ÇARKI ÇEVİR · MAKİNELERİ ATEŞLE · LUNAPARKI KORU': 'SPIN THE WHEEL · FIRE THE MACHINES · DEFEND THE PARK',
    'Otomatik kayıt': 'Autosave', 'KAYDET': 'SAVE', 'Kaydedilemedi.': 'Could not save.', 'kaydedildi': 'saved', '” kaydedildi': '” saved',
    'ÇIKIŞ': 'EXIT', 'Oyunu kapat': 'Quit game', 'Oyunun kaydedildi.': 'Your game was saved.', 'Kapatmak için tekrar bas': 'Press again to quit',
    'Tarayıcı bu pencereyi kendisi kapatmaya izin vermedi: sekmeyi ya da pencereyi': "The browser didn't let the game close this window: close the tab or window with",
    'ile veya': 'or', 'ile kapatabilirsin.': '.',
    'UYGULAMA OLARAK KUR': 'INSTALL AS AN APP', 'Paylaş ⬆': 'Share ⬆', 'düğmesine dokun →': 'button →', "Chrome'da sağ üstteki": 'In Chrome, tap the top-right', "Chrome\\'da sağ üstteki": 'In Chrome, tap the top-right',
    'menüsüne dokun →': 'menu →', 'Uygulamayı yükle': 'Install app', 'Ana ekrana ekle': 'Add to Home Screen', 'Ana Ekrana Ekle': 'Add to Home Screen', "Safari'de": 'In Safari', "Safari\\'de": 'In Safari',
    'Sonra oyunu ana ekrandaki': 'Then open the game from its home screen', 'simgesinden aç: adres çubuğu olmadan, tam ekran açılır.': 'icon: it opens full screen, without the address bar.',
    // --- duraklatma
    'DURAKLATILDI': 'PAUSED', '▶ DEVAM ET': '▶ RESUME', 'Tam ekran': 'Full screen', 'Tam ekrandan çık': 'Exit full screen', 'Ana menüye dön': 'Back to main menu', 'ESC ya da P: devam': 'ESC or P: resume',
    'Müzik: AÇIK': 'Music: ON', 'Müzik: KAPALI': 'Music: OFF', 'Hız: ×#': 'Speed: ×#', '# SES': '# SOUND',
    // --- nasıl oynanır
    'Canavarlar yoldan lunaparkın giriş kapısına yürür. Kuleler': 'Monsters walk down the path to the park gate. Towers do',
    'kendi kendine ateş etmez': 'not fire on their own', ': ÇARK hangi dilimde durursa o kuleler': ': whichever slice the WHEEL stops on, those towers fire',
    '# sn boyunca': 'for # s', 'sürekli ateş eder. Ateş Oku, Buz Oku, Kaya Yağmuru gibi': 'nonstop. Fire Arrow, Ice Arrow, Rock Rain and other',
    'büyü dilimleri': 'spell slices', 'kule istemez.': 'need no tower.', 'Çarkı': 'Spin the wheel:', 'basılı tut ve bırak': 'hold and release',
    '(Boşluk ya da dokun). Basılıyken güç halkası dolar-boşalır,': '(Space or tap). While held, the power ring fills and drains, and the',
    'beyaz ok': 'white arrow', 'çarkın nerede duracağını gösterir. Doğru anda doğru kuleyi ateşle!': 'shows where the wheel will stop. Fire the right tower at the right moment!',
    'GÜÇ ve YETENEKLER:': 'POWER and ABILITIES:', 'Yan yana aynı dilimler': 'Matching slices side by side make a', 'ZİNCİR': 'CHAIN',
    'yapar, hasar artar. Dalga arasında kule kur, güçlendir, çarkına dilim ekle ve boş dilimleri sil.': 'and deal more damage. Between waves build towers, upgrade them, add slices to your wheel and remove empty ones.',
    "açılır: dalgalar bitmez, düşmanlar bazı kulelere dirençli gelir, kuleler ★#'e kadar güçlenir.": 'unlocks: waves never end, enemies resist some towers, and towers upgrade up to ★#.',
    'ANLADIM, BAŞLA': 'GOT IT, START', 'Sonsuz modda': 'In endless mode',
    // --- ipuçları (yükleme)
    'Çarkı çevir, gelen makineleri yuvalara kur.': 'Spin the wheel and build the machines you get on the slots.',
    'Kuleler yuvaya bir kez kurulur — yeni oyuna kadar yerinden oynamaz, yeri iyi seç.': "Towers are built once — they stay put until a new game, so choose the spot well.",
    'Büyü kitabını': 'Open the spell book with', 'ile aç, büyüleri #–# yuvalarına diz.': 'and put spells in slots #–#.',
    'Boss dalgalarından önce gücünü biriktir: meteor tek başına bir sürüyü siler.': 'Save your power before boss waves: a meteor alone wipes out a horde.',
    'Yavaşlatan buz makinesi, ateşle birlikte en güçlü ikilidir.': 'The slowing ice machine and fire are the strongest duo.',
    'Canavarlar dev palyaçonun ağzından çıkar — ilk virajı iyi koru.': "Monsters come out of the giant clown's mouth — guard the first bend well.",
    // --- savaş paneli
    'SIRADAKİ: DALGA #': 'NEXT: WAVE #', 'DALGA #': 'WAVE #', 'ACT': 'ACT', 'ACT #': 'ACT #', 'KULE KUR': 'BUILD TOWER', 'ÇARK DİLİMİ': 'WHEEL SLICE', 'YENİLE': 'REROLL',
    'BÜYÜLER': 'SPELLS', 'GÜÇ': 'POWER', 'GÜÇ #': 'POWER #', 'KİTAP': 'BOOK', 'Büyü kitabı': 'Spell book', 'Büyü Kitabı': 'Spell Book', 'Alan Büyüleri': 'Area Spells',
    'BOŞLUK': 'SPACE', 'Boşluk': 'Space', 'BASILI TUT': 'HOLD', '· başlat': '· start', '· dalgayı başlat': '· start the wave', 'ÇARKA DOKUN': 'TAP THE WHEEL', 'ÇARKA TIKLA': 'CLICK THE WHEEL', 'ya da': 'or',
    'hedef seç': 'pick a target', 'haritaya dokun': 'tap the map', 'yola yakın dokun': 'tap near the path', 'yuvaya dokun': 'tap a slot', 'boş': 'empty',
    '# düşman kaldı': '# enemies left', 'düşman kaldı': 'enemies left', '# hak kaldı': '# uses left', 'Ateşleyen makine yok — çarkı çevir!': 'No machines firing — spin the wheel!',
    'Hasar': 'Damage', '· Menzil': '· Range', '▸ Haritada': '▸ Tap a', '+': '+', '🔒 KALICI': '🔒 PERMANENT', 'KALICI': 'PERMANENT', '✕ KAPAT': '✕ CLOSE',
    '+# altın verir': 'gives +# gold', 'Bütün kuleler ateş eder': 'All towers fire', 'Kapıyı # can onar (fiyat her Act\'te sıfırlanır)': 'Repair the gate for # life (price resets each Act)',
    '▸ Çarkta silinecek dilime dokun': '▸ Tap the slice to remove on the wheel', 'Kule güçlendi.': 'Tower upgraded.', 'Kapı onarıldı: +# can.': 'Gate repaired: +# life.', 'Teklifler yenilendi.': 'Offers rerolled.',
    'Silinemedi (en az # dilim kalmalı ya da altın yetmiyor).': "Couldn't remove (at least # slices must remain, or not enough gold).",
    'Yeni oyun. Kulelerini kur, çarkı hazırla, dalgayı başlat!': 'New game. Build your towers, set up the wheel, start the wave!',
    'KONAMAZ': "CAN'T PLACE", '+# tur': '+# spin', 'İlk oyunun! # dalga seni bekliyor.': 'Your first game! # waves await you.',
    // --- dalga yazıları
    'BOSS GELİYOR': 'BOSS INCOMING', 'DİRENÇLİ DALGA': 'RESISTANT WAVE', 'DALGA GELİYOR': 'WAVE INCOMING', 'DALGA TEMİZLENDİ': 'WAVE CLEARED', 'KUSURSUZ DALGA': 'FLAWLESS WAVE',
    'BOŞ': 'EMPTY', 'JACKPOT! BÜTÜN KULELER': 'JACKPOT! ALL TOWERS', 'KİLİT': 'LOCK', 'BARİKAT!': 'BARRICADE!', 'BÖLÜNDÜ!': 'SPLIT!', 'KALKAN KIRILDI': 'SHIELD BROKEN',
    'CAN': 'LIFE', '+# CAN': '+# LIFE', '+# ALTIN': '+# GOLD', 'ZİNCİR ×#': 'CHAIN ×#', 'ZİNCİR ×#!': 'CHAIN ×#!', 'ZİNCİR ×': 'CHAIN ×', 'BOSS ·': 'BOSS ·',
    '# DALGA GEÇİLDİ! ZAFER!': '# WAVES CLEARED! VICTORY!', 'TAMAMLANDI': 'COMPLETE', 'ACT # TAMAMLANDI': 'ACT # COMPLETE', 'ACT # TAMAMLANDI!': 'ACT # COMPLETE!',
    'Kapı onarıldı · ödülünü seç': 'Gate repaired · choose your reward', 'SONSUZ MOD': 'ENDLESS MODE', 'SONSUZ MOD başladı! Dalgalar artık bitmiyor.': 'ENDLESS MODE started! The waves never end now.',
    // --- ödüller / sonuç
    'EMANET SEÇ': 'CHOOSE A RELIC', 'Bütün oyun boyunca geçerli. Birini seç:': 'Lasts the whole game. Pick one:', 'ACT ÖDÜLÜ': 'ACT REWARD', 'Kalıcı bir güç seç. Sırada': 'Pick a permanent power. Next up is',
    'var: düşmanlar daha da güçleniyor.': ': enemies get even stronger.', 'var: düşmanlar daha da güçleniyor': ': enemies get even stronger', 've': 'and',
    'ÖLDÜRÜLEN': 'KILLS', 'ÇEVİRME': 'SPINS', 'EN UZUN ZİNCİR': 'LONGEST CHAIN', 'Kalan hak:': 'Lives left:', 'Baştan başla': 'Start over', 'Yeniden oyna': 'Play again', 'YENİDEN OYNA': 'PLAY AGAIN',
    'DEVAM ET (SONSUZ) ∞': 'CONTINUE (ENDLESS) ∞', '# hakkın da bitti. Oyun baştan başlıyor.': 'All # lives are gone. The game starts over.',
    'Dalgalar bitmiyor: her dalga daha güçlü, her # dalgada bir boss. Ne kadar dayanabilirsin?': 'The waves never end: each wave is stronger, with a boss every # waves. How long can you last?',
    // --- act adları
    'Ana Meydan': 'Main Square', 'Perili Konak': 'Haunted Mansion', 'Vahşi Batı Madeni': 'Wild West Mine', 'Aynalı Labirent': 'Hall of Mirrors', 'Buz Sarayı': 'Ice Palace', 'Ateş Gösterisi': 'Fire Show',
    // --- kuleler / dilimler
    'Dart Tezgâhı': 'Dart Booth', 'Ateş Palyaçosu': 'Fire Clown', 'Dondurma Makinesi': 'Ice Cream Machine', 'Sirk Topu': 'Circus Cannon', 'Elektrik Bobini': 'Tesla Coil',
    'Dart': 'Dart', 'Alev': 'Flame', 'Buz': 'Ice', 'Top': 'Cannon', 'Şimşek': 'Lightning', 'Ateş Oku': 'Fire Arrow', 'Buz Oku': 'Ice Arrow', 'Kaya Yağmuru': 'Rock Rain', 'Altın': 'Gold', 'JACKPOT': 'JACKPOT', 'Boş': 'Empty',
    'DART': 'DART', 'ALEV': 'FLAME', 'BUZ': 'ICE', 'TOP': 'CANNON', 'ŞİMŞEK': 'LIGHTNING', 'ATEŞ OKU': 'FIRE ARROW', 'BUZ OKU': 'ICE ARROW', 'KAYA': 'ROCKS', 'ALTIN': 'GOLD', 'HEPSİ': 'ALL',
    'Menzildeki en öndeki canavara güçlü bir dart fırlatır.': 'Throws a strong dart at the frontmost monster in range.',
    'Menzildeki BÜTÜN düşmanları yakar; yanma # sn sürer.': 'Burns ALL enemies in range; the burn lasts # s.',
    'Menzildeki bütün düşmanları yarı hıza düşürür.': 'Slows all enemies in range to half speed.',
    'Uzağa gülle atar; çarptığı yerdeki herkese vurur. Zırhı deler.': 'Fires a cannonball far; hits everyone where it lands. Pierces armor.',
    'Zincir şimşek: en öndekine çarpar, sonra yakındaki # düşmana sıçrar.': 'Chain lightning: hits the frontmost enemy, then jumps to # nearby enemies.',
    'Kapı en öndeki # düşmana ateş oku atar: hasar + # sn yanma.': 'The gate shoots fire arrows at the # frontmost enemies: damage + # s burn.',
    'Kapı en öndeki # düşmana buz oku atar: hasar + yavaşlatır + kırılgan yapar.': 'The gate shoots ice arrows at the # frontmost enemies: damage + slow + brittle.',
    'Düşmanların üstüne # kaya yağar: alana hasar, zırhı deler.': '# rocks rain on the enemies: area damage, pierces armor.',
    '+# altın': '+# gold', 'Bütün makineler ×# ateş eder': 'All machines fire ×#', 'Hiçbir şey olmaz': 'Nothing happens',
    // --- düşmanlar
    'Soytarı': 'Jester', 'Çılgın At': 'Crazy Horse', 'Sirk Pehlivanı': 'Circus Strongman', 'Buz Pehlivan': 'Ice Strongman', 'Büyücü Soytarı': 'Wizard Jester', 'Bölünen Pehlivan': 'Splitting Strongman',
    'Dev Palyaço': 'Giant Clown', 'Hayalet Sunucu': 'Ghost Ringmaster', 'Fener Ejderi': 'Lantern Dragon',
    // --- emanetler / act ödülleri
    'Usta Eli': 'Steady Hand', 'El titremesi yarıya iner: çark nişan aldığın yere daha kesin durur.': 'Hand shake is halved: the wheel stops closer to where you aim.',
    'Zincirci': 'Chainmaster', 'Yan yana aynı dilim zincir bonusu iki katı.': 'Chain bonus for matching neighbor slices is doubled.',
    'Altın Çark': 'Golden Wheel', 'Altın dilimi +# yerine +# verir.': 'Gold slice gives +# instead of +#.',
    'Yağlı Mil': 'Greased Axle', 'Çark durduktan sonra çok daha çabuk yeniden çevrilebilir.': 'The wheel can be spun again much sooner after it stops.',
    'Kıvılcım': 'Spark', 'Alevle yanan düşman ölünce yakındakileri tutuşturur.': 'Burning enemies ignite those nearby when they die.',
    'Buzlu Uçlar': 'Frost Tips', 'Ok kuleleri de vurduğunu yavaşlatır.': 'Dart towers also slow what they hit.',
    'Kalın Surlar': 'Thick Walls', '+# can, en fazla can +#.': '+# life, max life +#.', 'Ganimet': 'Plunder', 'Her öldürme +# altın daha verir.': 'Each kill gives +# more gold.',
    'Keskin Göz': 'Keen Eye', 'Bütün kulelerin menzili +%#.': 'All towers get +#% range.', 'Sağlam Kapı': 'Sturdy Gate', 'En fazla can +# ve kapı tamamen onarılır.': 'Max life +# and the gate is fully repaired.',
    'Geniş Çark': 'Wide Wheel', 'Çarka # dilim daha sığar.': 'The wheel fits # more slices.', 'Güç Kaynağı': 'Power Source', 'Güç ×# hızlı dolar: yetenekler daha sık gelir.': 'Power fills ×# faster: abilities come more often.',
    'Büyü Ustalığı': 'Spell Mastery', 'Büyü dilimleri ve bütün yetenekler +%# hasar.': 'Spell slices and all abilities deal +#% damage.',
    // --- yetenekler
    'Meteor Yağmuru': 'Meteor Shower', 'Dokunduğun bölgeye # sn boyunca # meteor yağar: her biri zırhı deler ve yerde ateş bırakır.': '# meteors rain on the area you tap for # s: each pierces armor and leaves fire on the ground.',
    'Kilit': 'Lock', 'Sonraki # çevirme tam nişan aldığın yere durur ve ×# vurur.': 'Your next # spins stop exactly where you aim and hit ×#.',
    'Çifte Tur': 'Double Round', '# sn boyunca gelen her dilimin etkisi İKİ KAT sürer (kuleler # sn ateş eder, büyüler iki kat vurur).': 'For # s every slice lasts TWICE as long (towers fire for # s, spells hit twice as hard).',
    'Buz Fırtınası': 'Ice Storm', '# sn kar fırtınası: haritadaki (sonradan gelen dahil) herkes yarı hız, %# fazla hasar alır ve üşür.': '# s snowstorm: everyone on the map (even newcomers) moves at half speed, takes #% more damage and freezes.',
    'Dikenli Barikat': 'Spiked Barricade', 'Yola # sn dikenli barikat: düşmanlar takılır ve takılan her düşman diken hasarı alır.': 'A spiked barricade on the path for # s: enemies get stuck and take spike damage.',
    'Kapı Onarımı': 'Gate Repair', 'Kapı +# can kazanır (dalga başına bir kez).': 'The gate gains +# life (once per wave).',
    'Ok Yağmuru': 'Arrow Rain', 'Dokunduğun bölgeye # sn boyunca # ok yağar; bölgedeki herkes delik deşik olur.': '# arrows rain on the area you tap for # s; everyone there gets riddled.',
    'Zehir Bulutu': 'Poison Cloud', '# sn yeşil zehir bulutu: içindeki herkes zırhı yok sayan zehir hasarı alır, çıkınca da # sn zehirli kalır.': '# s green poison cloud: everyone inside takes poison damage that ignores armor, and stays poisoned for # s after leaving.',
    'Kara Delik': 'Black Hole', '# sn kara delik: çevresindeki düşmanları geri çeker, yavaşlatır ve ezer. Boss yarı etkilenir.': '# s black hole: pulls nearby enemies back, slows and crushes them. Bosses are half affected.',
    'Yıldırım Fırtınası': 'Thunderstorm', 'Bölgeye # yıldırım düşer; her biri bir düşmana çarpar ve yakındaki # düşmana sıçrar.': '# lightning bolts strike the area; each hits an enemy and jumps to # nearby enemies.',
    'Cehennem Halkası': 'Ring of Fire', '# sn alev halkası: içindeki herkes yanar ve tutuşur.': '# s ring of fire: everyone inside burns and catches fire.',
    'AÇIK': 'ON', 'KAPALI': 'OFF', 'Ses: AÇIK': 'Sound: ON', 'Ses: KAPALI': 'Sound: OFF', 'TAM EKRAN': 'FULL SCREEN', 'KUR': 'INSTALL', 'MOBİL': 'MOBILE', 'BÜYÜLER': 'SPELLS',
    'Sonsuz mod açık': 'Endless mode unlocked', '#. dalgayı geç, Sonsuz modu aç': 'Beat wave # to unlock Endless mode', 'İlk koşun seni bekliyor': 'Your first run awaits',
    'Uygulama olarak kur: adres çubuğu olmadan tam ekran açılır': 'Install as an app: opens full screen without the address bar',
    'Çarktan dilim sil': 'Remove a slice from the wheel', 'SİL': 'REMOVE', 'başlat': 'start', 'Büyü kitabı: alan büyülerini #-# yuvalarına diz': 'Spell book: put area spells in slots #-#',
    'isabetli atış ve zincir güç doldurur. Meteor, Kilit, Çifte Tur ile başlarsın; Buz Fırtınası, Barikat ve Sur Onarımı ilerledikçe açılır. Kısayollar:': 'accurate shots and chains fill your power. You start with Meteor, Lock and Double Round; Ice Storm, Barricade and Gate Repair unlock as you progress. Shortcuts:',
    'Kaçan her düşman can götürür. # dalga dayan; #, #, # ve #. dalgada BOSS var. Kazanınca': 'Every enemy that escapes costs a life. Survive # waves; there is a BOSS on waves #, #, # and #. Win and',
    'Kayıt adı': 'Save name', 'DEVAM ET': 'CONTINUE', 'Kayıt': 'Save', 'GENEL': 'MASTER', 'EFEKT': 'EFFECTS', 'MÜZİK': 'MUSIC',
    'Buzul Patlaması': 'Glacial Blast', 'Anında buz patlaması: bölgedeki herkes # sn donar (boss # sn), hasar alır ve kırılganlaşır.': 'Instant ice blast: everyone in the area freezes for # s (bosses # s), takes damage and turns brittle.'
  };
  // Kalıplar (isim/çoklu sayı içerenler). İsimler yeniden çevrilir.
  const P = [
    [/^Dalga (\d+)'\S+ geri döndün\. Kalan hak: (\d+)$/, 'Back to wave $1. Lives left: $2'],
    [/^DALGA (\d+)'\S+ GERİ DÖN$/, 'BACK TO WAVE $1'],
    [/^— kuleler, çark ve altının Dalga (\d+) başındaki hâline döner\.$/, '— your towers, wheel and gold return to how they were at the start of wave $1.'],
    [/^Dalga (\d+): (\d+) düşman öldü(.*)$/, (a, d, n, r) => `Wave ${d}: ${n} enemies killed` + cevir(r)],
    [/^, kusursuz! \+(\d+) altın\. Gelir \+(\d+)\.$/, ', flawless! +$1 gold. Income +$2.'],
    [/^, kusursuz! \+(\d+) altın$/, ', flawless! +$1 gold'],
    [/^\. Gelir \+(\d+)\.$/, '. Income +$1.'], [/^, $/, ', '],
    [/^(\d+) kaçtı \(−(\d+) can\)$/, '$1 escaped (−$2 life)'],
    [/^Lunapark düştü! Dalga (\d+)( \(sonsuz mod\))?\.$/, (a, d, s) => `The park has fallen! Wave ${d}${s ? ' (endless mode)' : ''}.`],
    [/^— Dalga (\d+) başladı —$/, '— Wave $1 started —'],
    [/^(.+) kuruldu\.(?: Çarka bedava (.+) dilimi eklendi\.)?$/, (a, k, d) => `${cevir(k)} built.` + (d ? ` Free ${cevir(d)} slice added to the wheel.` : '')],
    [/^Çarka bedava (.+) dilimi eklendi\.$/, (a, d) => `Free ${cevir(d)} slice added to the wheel.`],
    [/^Çarka (.+) dilimi eklendi\.$/, (a, d) => `${cevir(d)} slice added to the wheel.`],
    [/^Çarktan (.+) dilimi silindi\.$/, (a, d) => `${cevir(d)} slice removed from the wheel.`],
    [/^Bir dilim (.+) oldu\.$/, (a, d) => `A slice became ${cevir(d)}.`],
    [/^Çarkta en çok (\d+) (.+) dilimi olabilir\.$/, (a, n, d) => `The wheel can hold at most ${n} ${cevir(d)} slices.`],
    [/^İki (.+) dilimi yan yana konamaz\.$/, (a, d) => `Two ${cevir(d)} slices can't be next to each other.`],
    [/^Bu dalga dirençli: (.+) kuleleri az hasar verir\.$/, (a, d) => `This wave is resistant: ${cevirListe(d)} towers deal less damage.`],
    [/^— bu kuleler %(\d+) hasar verir\. Sürü en çok kurduğun kuleye uyum sağlar\.$/, '— these towers deal $1% damage. The horde adapts to the tower you build most.'],
    [/^◈ Dirençli:$/, '◈ Resistant:'],
    [/^(.+) kulelerin ateş eder$/, (a, k) => `Your ${cevir(k)} towers fire`],
    [/^· Atış ([\d.]+) sn — (.+)$/, (a, h, t) => `· Shot ${h} s — ${cevir(t)}`],
    [/^Sahip olduklarım: (.+)$/, (a, l) => 'Owned: ' + l.split(' · ').map(cevir).join(' · ')],
    [/^Act ödülü: (.+)$/, (a, k) => 'Act reward: ' + cevir(k)],
    [/^Emanet: (.+)$/, (a, k) => 'Relic: ' + cevir(k)],
    [/^ACT ([IVX]+): (.+)$/, (a, r, n) => `ACT ${r}: ${cevir(n)}`],
    [/^EN İYİ: (.+)$/, (a, r) => 'BEST: ' + cevir(r)],
    [/^DALGA (\d+)(.*)$/, (a, d, r) => 'WAVE ' + d + cevir(r)],
    [/^Kapı \+(\d+) can onarıldı\.$/, 'Gate repaired +$1 life.'],
    [/^Kapıyı (\d+) can onar(.*)$/, (a, n) => `Repair the gate for ${n} life (price resets each Act)`],
    [/^(\d+) SES$/, '$1 SOUND'],
    [/^var: düşmanlar daha da güçleniyor(.*)\.$/, (a, r) => ': enemies get even stronger' + cevir(r) + '.'],
    [/^(.+) \((\d+) güç\)$/, (a, k, n) => `${cevir(k)} (${n} power)`],
    [/^(.+) \((\d+)\. dalgada açılır\)$/, (a, k, n) => `${cevir(k)} (unlocks at wave ${n})`],
    [/^D(\d+)$/, 'W$1'], [/^Kayıt (\d+)$/, 'Save $1'], [/^(.+?)(\s+)ZİNCİR ×(\d+)(!?)$/, (a, k, b, n, u) => `${cevir(k)}${b}CHAIN ×${n}${u}`],
    [/^ve$/, 'and'], [/^ geliyor$/, ' is coming'],
  ];
  const cevirListe = s => s.split(/(, | ve | · )/).map(p => p === ' ve ' ? ' and ' : cevir(p)).join('');

  const SAY = /\d+(?:[.,]\d+)?/g;
  const N = new Map(), BUYUK = new Map(), CIKAN = new Set();
  const KENAR0 = /^([\s·▸▶✕‹←—◈🔒→•|:,.()\-–]*)([\s\S]*?)([\s·▸▶✕←→—•|:,.!?()\-–]*)$/;
  for (const k in S) { const n = k.replace(SAY, '#'); N.set(n, S[k]);
    const ka = KENAR0.exec(n), kb = KENAR0.exec(S[k]); if (ka && (ka[1] || ka[3]) && ka[2] && !N.has(ka[2]) && kb && kb[2]) N.set(ka[2], kb[2]); CIKAN.add(S[k]); const b = n.toLocaleUpperCase('tr'); if (!N.has(b)) BUYUK.set(b, S[k].toUpperCase()); }
  const eksik = window.__DILEKSIK = new Set();
  const onbellek = new Map();
  const TR_HARF = /[ÇĞİÖŞÜçğıöşü]/;
  const KENAR = /^([\s·▸▶✕‹←—◈🔒→•|:,.()\-–♪⛶⟲\p{Extended_Pictographic}\uFE0F]*)([\s\S]*?)([\s·▸▶✕←→—•|:,.!?()\-–]*)$/u;

  function ham(t) {
    const sayilar = t.match(SAY) || []; const n = t.replace(SAY, '#');
    let v = N.get(n); if (v === undefined) v = BUYUK.get(n);
    if (v === undefined) return null;
    let i = 0; return v.replace(/#/g, () => sayilar[i++] ?? '#');
  }
  function cevir(t, sessiz) {
    if (!t || t.length < 2 || !/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(t)) return t;
    let c = onbellek.get(t); if (c !== undefined) return c;
    c = ham(t); if (c === null && t.trim() !== t) { const tt = t.trim(), o = ham(tt); if (o !== null) c = t.replace(tt, o); }
    if (c === null) { const tt = t.trim(); for (const [r, y] of P) if (r.test(tt)) { c = t.replace(tt, tt.replace(r, y)); break; } }
    if (c === null) { const m = KENAR.exec(t); if (m && m[2] && (m[1] || m[3])) { const o = ham(m[2]); if (o !== null) c = m[1] + o + m[3]; } }
    if (c === null) { const i = t.indexOf(': '); if (i > 0) { const a = cevir(t.slice(0, i), 1), b = cevir(t.slice(i + 2), 1); if (a !== t.slice(0, i) || b !== t.slice(i + 2)) c = a + ': ' + b; } }
    if (c === null) { if (!sessiz && TR_HARF.test(t) && !CIKAN.has(t)) eksik.add(t); c = t; }
    if (onbellek.size > 8000) onbellek.clear();
    onbellek.set(t, c); CIKAN.add(c); return c;
  }
  window.T = cevir;

  // --- tuval
  const C2 = CanvasRenderingContext2D.prototype;
  for (const f of ['fillText', 'strokeText', 'measureText']) { const o = C2[f]; C2[f] = function (s, ...r) { return o.call(this, typeof s === 'string' ? cevir(s) : s, ...r); }; }
  if (window.OffscreenCanvasRenderingContext2D) { const O = OffscreenCanvasRenderingContext2D.prototype; for (const f of ['fillText', 'strokeText', 'measureText']) { const o = O[f]; O[f] = function (s, ...r) { return o.call(this, typeof s === 'string' ? cevir(s) : s, ...r); }; } }

  // --- sayfa yazıları
  const ATR = ['title', 'placeholder', 'aria-label', 'data-tt', 'alt'];
  const son = new WeakMap();
  function dugum(n) {
    if (n.nodeType === 3) { const p = n.parentNode; if (!p || p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE') return; const d = n.data; if (son.get(n) === d) return; const y = cevir(d); son.set(n, y); if (y !== d) n.data = y; return; }
    if (n.nodeType !== 1) return;
    for (const a of ATR) { const v = n.getAttribute(a); if (v) { const y = cevir(v); if (y !== v) n.setAttribute(a, y); } }
    if (n.nodeName === 'INPUT' && n.type === 'text' && n.value) { const y = cevir(n.value); if (y !== n.value) n.value = y; }
    if (n.nodeName === 'SCRIPT' || n.nodeName === 'STYLE') return;
    for (let c = n.firstChild; c; c = c.nextSibling) dugum(c);
  }
  const gozcu = new MutationObserver(ml => { for (const m of ml) { if (m.type === 'characterData') dugum(m.target); else if (m.type === 'attributes') dugum(m.target); else m.addedNodes.forEach(dugum); } });
  function basla() { dugum(document.documentElement); gozcu.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATR }); document.title = cevir(document.title); }
  const css = document.createElement('style'); css.textContent = 'html.yetYan body:is(.savasta,.yatayYet) #yetler::before{content:"SPELLS"}'; document.head.appendChild(css);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla); else basla();
  const _uyari = window.alert; window.alert = s => _uyari(cevir(String(s)));
  const _onay = window.confirm; window.confirm = s => _onay(cevir(String(s)));
  // tarih biçimi
  const _tg = Date.prototype.toLocaleDateString, _ts = Date.prototype.toLocaleTimeString;
  Date.prototype.toLocaleDateString = function (l, o) { return _tg.call(this, l === 'tr-TR' ? 'en-GB' : l, o); };
  Date.prototype.toLocaleTimeString = function (l, o) { return _ts.call(this, l === 'tr-TR' ? 'en-GB' : l, o); };
})();
