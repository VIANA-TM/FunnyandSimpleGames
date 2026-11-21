// =====================================================
//  App bootstrap — language, Telegram, event wiring
// =====================================================
window.addEventListener('DOMContentLoaded', () => {
  resetGame();
  setMode('solo');
  applyLang();

  document.getElementById('lang-switch').addEventListener('click', () => {
    setLang(currentLang === 'fa' ? 'en' : 'fa');
  });

  document.getElementById('mode-solo').addEventListener('click', () => setMode('solo'));
  document.getElementById('mode-pvp').addEventListener('click', () => setMode('pvp'));

  document.getElementById('btn-random-place').addEventListener('click', applyRandomToCurrentPlacer);
  document.getElementById('btn-start').addEventListener('click', startGame);
  document.getElementById('btn-ready').addEventListener('click', startBattle);
  document.getElementById('btn-restart').addEventListener('click', () => {
    resetGame();
    setMode('solo');
    showScreen('screen-start');
  });

  if (window.Telegram?.WebApp) {
    const tg = window.Telegram.WebApp;
    tg.ready();
    tg.expand();
    try {
      const bg = tg.themeParams.bg_color;
      if (bg) document.documentElement.style.setProperty('--bg', bg);
    } catch (e) { /* ignore */ }
  }
});