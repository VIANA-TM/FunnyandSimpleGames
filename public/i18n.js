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
    placeGuide: 'کارت سرباز را بکش و روی خانه ۴×۴ رها کن (برای جابه‌جایی هم می‌توانی بکشی یا ضربه بزنی)',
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
    toastFull: 'ظرفیت ۶ سرباز تکمیل است',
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
    toastJamPlaced: 'پارازیت مهندس روی محدوده فعال شد (۲ نوبت).',
    toastMineNeedLieutenant: 'برای کار گذاشتن مین شناسایی، حضور ستوان الزامی است.',
    toastMineExists: 'روی این خانه قبلاً مین کار گذاشته شده است.',
    toastMinePlaced: 'مین شناسایی کار گذاشته شد.',
    toastMineTriggered: 'مین شناسایی عمل کرد! موقعیت شلیک حریف لو رفت.',
    toastRangerInvalidMove: 'حرکت تکاور به این خانه مجاز نیست.',
    toastRangerMoved: (left) => `تکاور جابه‌جا شد (${left} حرکت باقیمانده).`,
    toastRangerSacrificedForGeneral: 'تکاور جای ژنرال را گرفت و برای نجات او فدا شد!',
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
    modeBotDesc: 'Battle against AI (10 shots each)',
    modeFriendTitle: '2 Players with Friend',
    modeFriendDesc: 'Currently disabled',
    modeRandomTitle: '2 Players Random Match',
    modeRandomDesc: 'Currently disabled',
    lockBadge: 'Locked',
    placeCounter: (n, max) => `${n} of ${max} soldiers`,
    placeGuide: 'Drag & drop soldier cards onto the 4×4 grid (drag on board to move, tap to remove)',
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
    toastFull: 'Maximum 6 soldiers placed',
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
    toastJamPlaced: 'Engineer jammer deployed for 2 turns.',
    toastMineNeedLieutenant: 'A Lieutenant is required to deploy reconnaissance mines.',
    toastMineExists: 'A mine is already placed on this cell.',
    toastMinePlaced: 'Reconnaissance mine placed.',
    toastMineTriggered: 'Recon mine triggered! Enemy shot spot revealed.',
    toastRangerInvalidMove: 'Ranger cannot move to that cell.',
    toastRangerMoved: (left) => `Ranger moved (${left} moves left).`,
    toastRangerSacrificedForGeneral: 'Ranger swapped with General and sacrificed to save him!',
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
  document.getElementById('app-title').textContent = isHome ? t('homeTitle') : t('soldiersTitle');
  document.getElementById('lang-switch').textContent = t('langSwitch');

  document.getElementById('home-subtitle').textContent = t('homeSubtitle');
  document.getElementById('game-soldiers-title').textContent = t('soldiersTitle');
  document.getElementById('game-soldiers-desc').textContent = t('soldiersDesc');
  document.getElementById('game-xo-title').textContent = t('xoTitle');
  document.getElementById('game-xo-desc').textContent = t('xoDesc');
  document.getElementById('badge-soon-1').textContent = t('soonBadge');
  document.getElementById('game-slot-title').textContent = t('slotTitle');

  document.getElementById('btn-back-home').textContent = t('backHome');
  document.getElementById('hero-title').textContent = t('soldiersTitle');
  document.getElementById('hero-desc').textContent = t('heroDesc');
  document.getElementById('mode-bot-title').textContent = t('modeBotTitle');
  document.getElementById('mode-bot-desc').textContent = t('modeBotDesc');
  document.getElementById('mode-friend-title').textContent = t('modeFriendTitle');
  document.getElementById('mode-friend-desc').textContent = t('modeFriendDesc');
  document.getElementById('mode-random-title').textContent = t('modeRandomTitle');
  document.getElementById('mode-random-desc').textContent = t('modeRandomDesc');
  document.getElementById('lock-badge-1').textContent = t('lockBadge');
  document.getElementById('lock-badge-2').textContent = t('lockBadge');

  document.getElementById('btn-back-modes').textContent = t('backModes');
  document.getElementById('place-guide').textContent = t('placeGuide');
  document.getElementById('btn-random-place').textContent = t('btnRandom');
  document.getElementById('btn-clear-place').textContent = t('btnClear');

  document.getElementById('hud-my-score-label').textContent = t('hudMyScore');
  document.getElementById('hud-shots-label').textContent = t('hudShots');
  document.getElementById('hud-ai-score-label').textContent = t('hudAiScore');
  document.getElementById('my-board-title').textContent = t('myBoardTitle');
  document.getElementById('enemy-board-title').textContent = t('enemyBoardTitle');

  document.getElementById('final-my-label').textContent = t('hudMyScore');
  document.getElementById('final-ai-label').textContent = t('hudAiScore');
  document.getElementById('btn-play-again').textContent = t('playAgain');
  document.getElementById('btn-over-home').textContent = t('overHome');

  if (window.onLangChange) window.onLangChange();
}

function setLang(lang) {
  if (!I18N[lang]) return;
  currentLang = lang;
  localStorage.setItem('lang', lang);
  applyLang();
}