// =====================================================
//  App bootstrap — Navigation & Telegram WebApp setup
// =====================================================
window.addEventListener('DOMContentLoaded', () => {
  showScreen('screen-home');
  applyLang();

  document.getElementById('lang-switch').addEventListener('click', () => {
    setLang(currentLang === 'fa' ? 'en' : 'fa');
  });

  // صفحه ۱ -> صفحه ۲
  document.getElementById('game-soldiers').addEventListener('click', () => {
    state.phase = 'modes';
    showScreen('screen-modes');
    applyLang();
  });

  // صفحه ۲ -> بازگشت به صفحه ۱
  document.getElementById('btn-back-home').addEventListener('click', () => {
    state.phase = 'home';
    showScreen('screen-home');
    applyLang();
  });

  // صفحه ۲ -> انتخاب تک‌نفره با بات -> صفحه ۳ (چیدمان)
  document.getElementById('mode-bot').addEventListener('click', () => {
    initPlacement();
  });

  // صفحه ۳ -> بازگشت به صفحه ۲
  document.getElementById('btn-back-modes').addEventListener('click', () => {
    state.phase = 'modes';
    showScreen('screen-modes');
    applyLang();
  });

  document.getElementById('btn-random-place').addEventListener('click', randomizeMyBoard);
  document.getElementById('btn-clear-place').addEventListener('click', clearMyBoard);
  document.getElementById('btn-start-battle').addEventListener('click', startBattle);

  document.getElementById('btn-play-again').addEventListener('click', () => {
    initPlacement();
  });

  document.getElementById('btn-over-home').addEventListener('click', () => {
    state.phase = 'home';
    showScreen('screen-home');
    applyLang();
  });

  if (window.Telegram?.WebApp) {
    const tg = window.Telegram.WebApp;
    tg.ready();
    tg.expand();
    try {
      tg.setHeaderColor('#f4f6fb');
      tg.setBackgroundColor('#f4f6fb');
    } catch (e) { /* ignore */ }
  }
});