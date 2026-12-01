const UNIT_DATA = {
  general: { id: 'general', points: 100, icon: '👑', fa: 'ژنرال', en: 'General' },
  private: { id: 'private', points: 10, icon: '🪖', fa: 'سرباز صفر', en: 'Private' },
  medic: { id: 'medic', points: 25, icon: '🩺', fa: 'امدادیار', en: 'Medic' },
  scout: { id: 'scout', points: 25, icon: '🔭', fa: 'دیده‌بان', en: 'Scout' },
  sniper: { id: 'sniper', points: 30, icon: '🎯', fa: 'تک‌تیرانداز', en: 'Sniper' },
  ranger: { id: 'ranger', points: 30, icon: '⚡', fa: 'تکاور', en: 'Ranger' },
  engineer: { id: 'engineer', points: 30, icon: '🛠️', fa: 'مهندس', en: 'Engineer' },
  sergeant: { id: 'sergeant', points: 35, icon: '🎖️', fa: 'سرگروهبان', en: 'Sergeant' },
  lieutenant: { id: 'lieutenant', points: 45, icon: '⭐', fa: 'ستوان', en: 'Lieutenant' },
  commander: { id: 'commander', points: 60, icon: '🦅', fa: 'فرمانده', en: 'Commander' },
};

const I18N = {
  fa: {
    langSwitch: 'EN',
    homeTitle: 'لیست بازی‌ها',
    homeSubtitle: 'یک بازی را انتخاب کن',
    soldiersTitle: 'نبرد سربازان',
    soldiersDesc: 'چیدمان تاکتیکی ۶ سرباز در زمین ۴×۴',
    xoTitle: 'دوز بازی',
    xoDesc: 'به‌زودی اضافه می‌شود',
    soonBadge: 'به‌زودی',
    slotTitle: 'بازی بعدی در راه است...',
    backHome: '→ لیست بازی‌ها',
    backModes: '→ تغییر حالت',
    heroDesc: 'حالت بازی را انتخاب کن',
    modeBotTitle: 'تک‌نفره با بات',
    modeBotDesc: 'مبارزه با هوش مصنوعی (۱۰ فرصت شلیک)',
    modeFriendTitle: 'دونفره با دوست',
    modeFriendDesc: 'فعلاً غیرفعال است',
    modeRandomTitle: 'دونفره با یک غریبه رندوم',
    modeRandomDesc: 'فعلاً غیرفعال است',
    lockBadge: 'غیرفعال',
    placeCounter: (n, max) => `${n} از ${max} سرباز`,
    placeGuide: 'کارت سرباز را انتخاب کن و روی خانه زمین ضربه بزن (برای حذف دوباره روی سرباز بزن)',
    btnRandom: 'چیدمان تصادفی',
    btnClear: 'پاک کردن',
    btnStartBattle: 'شروع نبرد',
    btnStartBattleNeed: (left) => `${left} سرباز دیگر بچین`,
    hudMyScore: 'امتیاز شما',
    hudShots: 'شلیک باقیمانده',
    hudAiScore: 'امتیاز حریف',
    myBoardTitle: 'زمین شما (قفل‌شده)',
    enemyBoardTitle: 'زمین حریف (روی یک خانه شلیک کن)',
    aliveCount: (alive, total) => `${alive} / ${total} زنده`,
    turnYour: 'نوبت شماست — به زمین حریف شلیک کن',
    turnAi: 'حریف در حال هدف‌گیری است...',
    toastHitEnemy: (name, pts) => `اصابت! ${name} حریف حذف شد (+${pts} امتیاز)`,
    toastMissEnemy: 'شلیک شما به خانه خالی خورد',
    toastAiHit: (name, pts) => `حریف ${name} شما را زد! (+${pts} امتیاز برای حریف)`,
    toastAiMiss: 'شلیک حریف خطا رفت',
    toastAlreadyShot: 'قبلاً به این خانه شلیک کرده‌ای',
    toastFull: 'ظرفیت نیروهای این زمین تکمیل است',
    winAllKilled: 'بردی! همه سربازان حریف را نابود کردی',
    loseAllKilled: 'باختی! همه سربازانت نابود شدند',
    winByScore: 'بردی! امتیازت از حریف بیشتر شد',
    loseByScore: 'باختی! امتیاز حریف بیشتر شد',
    drawByScore: 'مساوی! امتیاز هر دو برابر شد',
    playAgain: 'بازی دوباره',
    overHome: 'بازگشت به لیست بازی‌ها',
    ptsUnit: 'امتیاز',
    toastNeedGeneral: 'حتماً باید ۱ ژنرال در زمین قرار دهید!',
    toastUnitMaxReached: 'سقف مجاز این نیرو در این زمین پر شده است.',
    toastUnitLocked: 'این نیرو در ابعاد فعلی زمین قفل است.',
    toastWoundedEnemy: (name) => `${name} حریف نیم‌جون شد (/)! به یک ضربه دیگر نیاز دارد`,
    toastAiWounded: (name) => `${name} شما نیم‌جون شد (/)!`,
    winGeneralKilled: 'بردی! ژنرال حریف از پای درآمد',
    loseGeneralKilled: 'باختی! ژنرال تو کشته شد',
    toastAbilityUnavailable: 'این قابلیت در دسترس نیست یا شارژش تمام شده است.',
    toastScoutResult: (n) => `دیده‌بان: در این محدوده ${n} نیروی دشمن شناسایی شد.`,
    toastScoutJammed: (n) => `اختلال پارازیت! دیده‌بان فقط ${n} نیرو را در بخش سالم دید.`,
    toastJamPlaced: 'پارازیت مهندس روی محدوده فعال شد (۳ نوبت).',
    toastMineNeedLieutenant: 'برای کار گذاشتن مین شناسایی، حضور ستوان الزامی است.',
    toastMineExists: 'روی این خانه قبلاً مین کار گذاشته شده است.',
    toastMinePlaced: 'مین شناسایی کار گذاشته شد.',
    toastMineTriggered: 'مین شناسایی عمل کرد! موقعیت شلیک حریف لو رفت.',
    toastRangerInvalidMove: 'حرکت تکاور به این خانه مجاز نیست.',
    toastRangerMoved: (left) => `تکاور جابه‌جا شد (${left} حرکت باقیمانده).`,
    toastRangerSacrificedForGeneral: 'تکاور جای ژنرال را گرفت و برای نجات او فدا شد!',
    toastProjectMissingUnits: 'نیروهای لازم برای این پروژه در زمین زنده نیستند.',
    toastProjectAlreadyRunning: 'این پروژه هم‌اکنون در حال اجرا یا آماده شلیک است.',
    toastProjectStarted: (title, turns) => `پروژه «${title}» آغاز شد (${turns} نوبت تا آماده‌سازی).`,
  },
  en: {
    langSwitch: 'فا',
    homeTitle: 'Games List',
    homeSubtitle: 'Choose a mini-game to play',
    soldiersTitle: 'Soldiers Battle',
    soldiersDesc: 'Tactical placement of 6 soldiers on a 4×4 grid',
    xoTitle: 'Tic-Tac-Toe',
    xoDesc: 'Coming soon',
    soonBadge: 'Soon',
    slotTitle: 'Next game on the way...',
    backHome: '→ Games List',
    backModes: '→ Change Mode',
    heroDesc: 'Select a game mode',
    modeBotTitle: 'Solo vs Bot',
    modeBotDesc: 'Battle against AI',
    modeFriendTitle: '2 Players with Friend',
    modeFriendDesc: 'Currently disabled',
    modeRandomTitle: '2 Players Random Match',
    modeRandomDesc: 'Currently disabled',
    lockBadge: 'Locked',
    placeCounter: (n, max) => `${n} of ${max} soldiers`,
    placeGuide: 'Select a soldier card and tap a cell on the grid (tap a placed unit to remove)',
    btnRandom: 'Random Setup',
    btnClear: 'Clear',
    btnStartBattle: 'Start Battle',
    btnStartBattleNeed: (left) => `Place ${left} more`,
    hudMyScore: 'Your Score',
    hudShots: 'Shots Left',
    hudAiScore: 'Enemy Score',
    myBoardTitle: 'Your Board (Locked)',
    enemyBoardTitle: 'Enemy Board (Tap a cell to fire)',
    aliveCount: (alive, total) => `${alive} / ${total} alive`,
    turnYour: 'Your turn — tap a cell on enemy board',
    turnAi: 'Enemy is aiming...',
    toastHitEnemy: (name, pts) => `Hit! Enemy ${name} eliminated (+${pts} pts)`,
    toastMissEnemy: 'Missed! Empty cell',
    toastAiHit: (name, pts) => `Enemy hit your ${name}! (+${pts} pts to enemy)`,
    toastAiMiss: 'Enemy missed!',
    toastAlreadyShot: 'Already fired at this cell',
    toastFull: 'Board unit capacity is full',
    winAllKilled: 'You Win! All enemy soldiers eliminated',
    loseAllKilled: 'You Lose! All your soldiers were eliminated',
    winByScore: 'You Win! Higher total score',
    loseByScore: 'You Lose! Enemy scored higher',
    drawByScore: 'Draw! Equal scores',
    playAgain: 'Play Again',
    overHome: 'Back to Games List',
    ptsUnit: 'pts',
    toastNeedGeneral: 'You must place exactly 1 General on the board!',
    toastUnitMaxReached: 'Maximum limit reached for this unit.',
    toastUnitLocked: 'This unit is locked for the current board size.',
    toastWoundedEnemy: (name) => `Enemy ${name} wounded (/)! Needs one more hit`,
    toastAiWounded: (name) => `Your ${name} was wounded (/)!`,
    winGeneralKilled: 'You Win! Enemy General eliminated',
    loseGeneralKilled: 'You Lose! Your General was eliminated',
    toastAbilityUnavailable: 'Ability unavailable or no charges left.',
    toastScoutResult: (n) => `Scout: ${n} enemy unit(s) detected in area.`,
    toastScoutJammed: (n) => `Signal jammed! Scout only detected ${n} in unjammed cells.`,
    toastJamPlaced: 'Engineer jammer deployed for 3 turns.',
    toastMineNeedLieutenant: 'A Lieutenant is required to deploy reconnaissance mines.',
    toastMineExists: 'A mine is already placed on this cell.',
    toastMinePlaced: 'Reconnaissance mine placed.',
    toastMineTriggered: 'Recon mine triggered! Enemy shot spot revealed.',
    toastRangerInvalidMove: 'Ranger cannot move to that cell.',
    toastRangerMoved: (left) => `Ranger moved (${left} moves left).`,
    toastRangerSacrificedForGeneral: 'Ranger swapped with General and sacrificed to save him!',
    toastProjectMissingUnits: 'Required team units for this project are not all alive.',
    toastProjectAlreadyRunning: 'This project is already active or ready to fire.',
    toastProjectStarted: (title, turns) => `Project "${title}" started (${turns} turns to ready).`,
  }
};

let currentLang = (localStorage.getItem('lang') in I18N) ? localStorage.getItem('lang') : 'fa';

function t(key, ...args) {
  const val = I18N[currentLang][key];
  return typeof val === 'function' ? val(...args) : val;
}

function getSoldierName(typeOrId) {
  const unit = typeof typeOrId === 'string' ? UNIT_DATA[typeOrId] : (UNIT_DATA[typeOrId?.id] || typeOrId);
  if (!unit) return '';
  return currentLang === 'fa' ? unit.fa : unit.en;
}

function applyLang() {
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === 'fa' ? 'rtl' : 'ltr';

  const isHome = document.getElementById('screen-home')?.classList.contains('active');
  const titleEl = document.getElementById('app-title');
  if (titleEl) titleEl.textContent = isHome ? t('homeTitle') : t('soldiersTitle');
  const langBtn = document.getElementById('lang-switch');
  if (langBtn) langBtn.textContent = t('langSwitch');

  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };

  setText('home-subtitle', t('homeSubtitle'));
  setText('game-soldiers-title', t('soldiersTitle'));
  setText('game-soldiers-desc', t('soldiersDesc'));
  setText('game-xo-title', t('xoTitle'));
  setText('game-xo-desc', t('xoDesc'));
  setText('badge-soon-1', t('soonBadge'));
  setText('game-slot-title', t('slotTitle'));

  setText('btn-back-home', t('backHome'));
  setText('hero-title', t('soldiersTitle'));
  setText('hero-desc', t('heroDesc'));
  setText('mode-bot-title', t('modeBotTitle'));
  setText('mode-bot-desc', t('modeBotDesc'));
  setText('mode-friend-title', t('modeFriendTitle'));
  setText('mode-friend-desc', t('modeFriendDesc'));
  setText('mode-random-title', t('modeRandomTitle'));
  setText('mode-random-desc', t('modeRandomDesc'));
  setText('lock-badge-1', t('lockBadge'));
  setText('lock-badge-2', t('lockBadge'));

  setText('btn-back-modes', t('backModes'));
  setText('place-guide', t('placeGuide'));
  setText('btn-random-place', t('btnRandom'));
  setText('btn-clear-place', t('btnClear'));

  setText('hud-my-score-label', t('hudMyScore'));
  setText('hud-shots-label', t('hudShots'));
  setText('hud-ai-score-label', t('hudAiScore'));
  setText('my-board-title', t('myBoardTitle'));
  setText('enemy-board-title', t('enemyBoardTitle'));

  setText('final-my-label', t('hudMyScore'));
  setText('final-ai-label', t('hudAiScore'));
  setText('btn-play-again', t('playAgain'));
  setText('btn-over-home', t('overHome'));

  if (window.onLangChange) window.onLangChange();
}

function setLang(lang) {
  if (!I18N[lang]) return;
  currentLang = lang;
  localStorage.setItem('lang', lang);
  applyLang();
}