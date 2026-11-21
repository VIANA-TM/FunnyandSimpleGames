const I18N = {
  fa: {
    appTitle: 'بازی‌های ساده',
    homeSubtitle: 'یک بازی را انتخاب کن:',
    backHome: '← لیست بازی‌ها',
    soldiersTitle: 'نبرد سربازان',
    soldiersDesc: 'چیدن سربازها در جدول ۸×۸ و شلیک به زمین حریف',
    title: 'نبرد سربازان',
    langSwitch: 'EN',
    intro: 'سربازانِت رو روی زمین شطرنجی بچین و به محدودهٔ حریف شلیک کن. هر کس اول همهٔ سربازهای حریف رو بزنه، برنده‌ست.',
    modeSolo: 'تک‌نفره (ضد ربات)',
    modePvp: 'دونفره (روی یک دستگاه)',
    btnStart: 'شروع بازی',
    btnRandom: 'چیدمان تصادفی',
    placeBannerP1: 'نوبت بازیکن ۱ برای چیدن سربازها',
    placeBannerP2: 'نوبت بازیکن ۲ برای چیدن سربازها (گوشی رو بده به نفر دوم)',
    placeInfoCount: (n, total) => `${n} از ${total} سرباز چیده شد`,
    btnReady: 'آماده‌ام!',
    btnReadyP2: 'ثبت چیدمان و شروع نبرد',
    btnReadyDisabled: 'اول همهٔ سربازها رو بچین',
    turnPlayerSolo: 'نوبت توست — پایین صفحه روی زمین رقیب بزن',
    turnEnemySolo: 'نوبت ربات...',
    turnP1: 'نوبت بازیکن ۱ — پایین صفحه روی زمین رقیب بزن',
    turnP2: 'نوبت بازیکن ۲ — پایین صفحه روی زمین رقیب بزن',
    hit: 'اصابت کرد! 💥',
    miss: 'خطا خورد! 💧',
    enemyHit: 'یکی از سربازهات زده شد! 💥',
    enemyMiss: 'بمب رقیب خطا زد 💧',
    enemyLabel: 'زمین رقیب (آدمک‌ها مخفی‌اند)',
    playerLabel: 'زمین خودت',
    winSolo: 'بردی! 🎉',
    loseSolo: 'باختی! 😢',
    winP1: 'بازیکن ۱ برنده شد! 🎉',
    winP2: 'بازیکن ۲ برنده شد! 🎉',
    btnRestart: 'بازی دوباره',
    alreadyShot: 'این خانه قبلاً بمباران شده است',
  },
  en: {
    appTitle: 'Funny Games',
    homeSubtitle: 'Choose a game to play:',
    backHome: '← All Games',
    soldiersTitle: 'Soldiers Battle',
    soldiersDesc: 'Place soldiers on an 8×8 grid and bomb enemy territory',
    title: 'Soldiers Battle',
    langSwitch: 'فا',
    intro: 'Place your soldiers on the grid and bomb the opponent’s territory. First to eliminate all enemy soldiers wins.',
    modeSolo: 'Solo (vs AI)',
    modePvp: '2 Players (Pass & Play)',
    btnStart: 'Start Game',
    btnRandom: 'Random Place',
    placeBannerP1: 'Player 1: Place your soldiers',
    placeBannerP2: 'Player 2: Place your soldiers (pass the device)',
    placeInfoCount: (n, total) => `${n} of ${total} soldiers placed`,
    btnReady: "I'm Ready!",
    btnReadyP2: 'Confirm & Start Battle',
    btnReadyDisabled: 'Place all soldiers first',
    turnPlayerSolo: 'Your turn — tap the opponent board below',
    turnEnemySolo: 'AI is aiming...',
    turnP1: 'Player 1 turn — tap the opponent board below',
    turnP2: 'Player 2 turn — tap the opponent board below',
    hit: 'Direct hit! 💥',
    miss: 'Missed! 💧',
    enemyHit: 'One of your soldiers was hit! 💥',
    enemyMiss: 'Opponent missed 💧',
    enemyLabel: 'Opponent Board (Soldiers Hidden)',
    playerLabel: 'Your Board',
    winSolo: 'You Win! 🎉',
    loseSolo: 'You Lose! 😢',
    winP1: 'Player 1 Wins! 🎉',
    winP2: 'Player 2 Wins! 🎉',
    btnRestart: 'Play Again',
    alreadyShot: 'Already bombed this cell',
  }
};

let currentLang = (localStorage.getItem('lang') in I18N)
  ? localStorage.getItem('lang')
  : 'fa';

function t(key, ...args) {
  const val = I18N[currentLang][key];
  return typeof val === 'function' ? val(...args) : val;
}

function applyLang() {
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === 'fa' ? 'rtl' : 'ltr';

  const isHome = document.getElementById('screen-home')?.classList.contains('active');
  document.getElementById('app-title').textContent = isHome ? t('appTitle') : t('title');
  document.getElementById('lang-switch').textContent = t('langSwitch');
  document.getElementById('home-subtitle').textContent = t('homeSubtitle');
  document.getElementById('game-soldiers-title').textContent = t('soldiersTitle');
  document.getElementById('game-soldiers-desc').textContent = t('soldiersDesc');
  document.getElementById('btn-back-home').textContent = t('backHome');
  document.getElementById('intro-text').textContent = t('intro');
  document.getElementById('mode-solo').textContent = t('modeSolo');
  document.getElementById('mode-pvp').textContent = t('modePvp');
  document.getElementById('btn-start').textContent = t('btnStart');
  document.getElementById('btn-random-place').textContent = t('btnRandom');
  document.getElementById('enemy-label').textContent = t('enemyLabel');
  document.getElementById('player-label').textContent = t('playerLabel');
  document.getElementById('btn-restart').textContent = t('btnRestart');

  if (window.onLangChange) window.onLangChange();
}

function setLang(lang) {
  if (!I18N[lang]) return;
  currentLang = lang;
  localStorage.setItem('lang', lang);
  applyLang();
}