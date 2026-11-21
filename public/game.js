// =====================================================
//  Soldiers Game — Battleship-style with single soldiers
// =====================================================
const SIZE = 8;                 // 8x8 grid
const SOLDIERS_TO_PLACE = 5;    // each soldier = 1 cell

const gameState = {
  mode: 'solo',          // 'solo' | 'pvp'
  phase: 'start',        // 'start' | 'place' | 'battle' | 'over'
  placingPlayer: 1,      // 1 or 2 (in pvp)
  turn: 1,               // 1 or 2 (in pvp: player 1 vs player 2; in solo: 1 = player, 2 = AI)
  board1: [],            // Player 1 board
  board2: [],            // AI or Player 2 board
  placed1: 0,
  placed2: 0,
  killedOn2: 0,          // soldiers on board2 destroyed
  killedOn1: 0,          // soldiers on board1 destroyed
  winner: null,          // 1 or 2
  aiTimer: null,
  toastTimer: null,
};

function makeBoard() {
  return Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => ({ soldier: false, shot: false, hit: false }))
  );
}

function resetGame() {
  clearTimeout(gameState.aiTimer);
  gameState.phase = 'start';
  gameState.placingPlayer = 1;
  gameState.turn = 1;
  gameState.board1 = makeBoard();
  gameState.board2 = makeBoard();
  gameState.placed1 = 0;
  gameState.placed2 = 0;
  gameState.killedOn2 = 0;
  gameState.killedOn1 = 0;
  gameState.winner = null;
}

function setMode(mode) {
  gameState.mode = mode;
  document.getElementById('mode-solo').classList.toggle('active', mode === 'solo');
  document.getElementById('mode-pvp').classList.toggle('active', mode === 'pvp');
}

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function showToast(msg) {
  clearTimeout(gameState.toastTimer);
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.display = 'block';
  gameState.toastTimer = setTimeout(() => { el.style.display = 'none'; }, 1500);
}

function randomPlacements(n) {
  const result = [];
  const used = new Set();
  while (result.length < n) {
    const r = Math.floor(Math.random() * SIZE);
    const c = Math.floor(Math.random() * SIZE);
    const key = `${r},${c}`;
    if (!used.has(key)) {
      used.add(key);
      result.push([r, c]);
    }
  }
  return result;
}

function getActivePlaceBoard() {
  return gameState.placingPlayer === 1 ? gameState.board1 : gameState.board2;
}

function getActivePlacedCount() {
  return gameState.placingPlayer === 1 ? gameState.placed1 : gameState.placed2;
}

function setActivePlacedCount(val) {
  if (gameState.placingPlayer === 1) gameState.placed1 = val;
  else gameState.placed2 = val;
}

// ---------- Placement board ----------
function renderPlaceBoard() {
  const boardEl = document.getElementById('player-board');
  const board = getActivePlaceBoard();
  boardEl.innerHTML = '';
  boardEl.style.gridTemplateColumns = `repeat(${SIZE}, 1fr)`;
  boardEl.style.gridTemplateRows = `repeat(${SIZE}, 1fr)`;

  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell ' + ((r + c) % 2 === 0 ? 'even' : 'odd');
      if (board[r][c].soldier) {
        cell.classList.add('soldier');
        cell.textContent = '🧍';
      }
      cell.addEventListener('click', () => onPlaceClick(r, c));
      boardEl.appendChild(cell);
    }
  }
}

function applyRandomToCurrentPlacer() {
  if (gameState.phase !== 'place') return;
  const board = makeBoard();
  randomPlacements(SOLDIERS_TO_PLACE).forEach(([r, c]) => {
    board[r][c].soldier = true;
  });
  if (gameState.placingPlayer === 1) {
    gameState.board1 = board;
    gameState.placed1 = SOLDIERS_TO_PLACE;
  } else {
    gameState.board2 = board;
    gameState.placed2 = SOLDIERS_TO_PLACE;
  }
  renderPlaceBoard();
  updatePlaceInfo();
  updateReadyButton();
}

function updatePlaceInfo() {
  const banner = document.getElementById('place-turn-banner');
  if (gameState.mode === 'pvp') {
    banner.textContent = gameState.placingPlayer === 1 ? t('placeBannerP1') : t('placeBannerP2');
  } else {
    banner.textContent = '';
  }

  document.getElementById('place-info').textContent =
    t('placeInfoCount', getActivePlacedCount(), SOLDIERS_TO_PLACE);
}

function updateReadyButton() {
  const btn = document.getElementById('btn-ready');
  const ok = getActivePlacedCount() === SOLDIERS_TO_PLACE;
  btn.disabled = !ok;
  if (!ok) {
    btn.textContent = t('btnReadyDisabled');
  } else if (gameState.mode === 'pvp' && gameState.placingPlayer === 1) {
    btn.textContent = t('btnReady');
  } else if (gameState.mode === 'pvp' && gameState.placingPlayer === 2) {
    btn.textContent = t('btnReadyP2');
  } else {
    btn.textContent = t('btnReady');
  }
}

function onPlaceClick(r, c) {
  if (gameState.phase !== 'place') return;
  const board = getActivePlaceBoard();
  let count = getActivePlacedCount();
  const cell = board[r][c];

  if (cell.soldier) {
    cell.soldier = false;
    count--;
  } else {
    if (count >= SOLDIERS_TO_PLACE) return;
    cell.soldier = true;
    count++;
  }
  setActivePlacedCount(count);
  renderPlaceBoard();
  updatePlaceInfo();
  updateReadyButton();
}

// ---------- Battle boards ----------
// در نبرد: صفحه بالا = صفحه بازیکن فعال (خودت)، صفحه پایین = صفحه رقیب
function getCurrentPlayerBoard() {
  if (gameState.mode === 'solo') return gameState.board1;
  return gameState.turn === 1 ? gameState.board1 : gameState.board2;
}

function getCurrentEnemyBoard() {
  if (gameState.mode === 'solo') return gameState.board2;
  return gameState.turn === 1 ? gameState.board2 : gameState.board1;
}

function renderBattleBoards() {
  renderBattleBoard('player-board-battle', getCurrentPlayerBoard(), false);
  renderBattleBoard('enemy-board', getCurrentEnemyBoard(), true);
}

function renderBattleBoard(elId, board, isEnemy) {
  const boardEl = document.getElementById(elId);
  boardEl.innerHTML = '';
  boardEl.style.gridTemplateColumns = `repeat(${SIZE}, 1fr)`;
  boardEl.style.gridTemplateRows = `repeat(${SIZE}, 1fr)`;

  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell ' + ((r + c) % 2 === 0 ? 'even' : 'odd');
      const data = board[r][c];

      // روی صفحه رقیب (isEnemy === true) آدمک‌ها هرگز نمایش داده نمی‌شوند؛ فقط بمب‌های شلیک‌شده
      if (data.shot) {
        if (data.hit) {
          cell.classList.add('hit');
          cell.textContent = '💥';
        } else {
          cell.classList.add('miss');
          cell.textContent = '💧';
        }
      } else if (!isEnemy && data.soldier) {
        cell.classList.add('soldier');
        cell.textContent = '🧍';
      }

      if (isEnemy) {
        cell.addEventListener('click', () => onEnemyClick(r, c));
      }
      boardEl.appendChild(cell);
    }
  }
}

function updateBattleInfo() {
  const infoEl = document.getElementById('battle-info');
  if (gameState.mode === 'solo') {
    infoEl.textContent = gameState.turn === 1 ? t('turnPlayerSolo') : t('turnEnemySolo');
  } else {
    infoEl.textContent = gameState.turn === 1 ? t('turnP1') : t('turnP2');
  }
}

// ---------- Battle logic ----------
function onEnemyClick(r, c) {
  if (gameState.phase !== 'battle') return;
  if (gameState.mode === 'solo' && gameState.turn !== 1) return;

  const targetBoard = getCurrentEnemyBoard();
  const cell = targetBoard[r][c];

  if (cell.shot) {
    showToast(t('alreadyShot'));
    return;
  }

  cell.shot = true;
  if (cell.soldier) {
    cell.hit = true;
    if (gameState.mode === 'solo') {
      gameState.killedOn2++;
    } else if (gameState.turn === 1) {
      gameState.killedOn2++;
    } else {
      gameState.killedOn1++;
    }
    showToast(t('hit'));
  } else {
    showToast(t('miss'));
  }

  renderBattleBoards();
  if (checkWin()) return;

  if (gameState.mode === 'solo') {
    gameState.turn = 2;
    updateBattleInfo();
    gameState.aiTimer = setTimeout(enemyTurn, 850);
  } else {
    gameState.turn = gameState.turn === 1 ? 2 : 1;
    updateBattleInfo();
    setTimeout(renderBattleBoards, 450);
  }
}

function enemyTurn() {
  if (gameState.phase !== 'battle' || gameState.mode !== 'solo') return;

  const available = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (!gameState.board1[r][c].shot) available.push([r, c]);
    }
  }

  if (available.length > 0) {
    const [r, c] = available[Math.floor(Math.random() * available.length)];
    const cell = gameState.board1[r][c];
    cell.shot = true;
    if (cell.soldier) {
      cell.hit = true;
      gameState.killedOn1++;
      showToast(t('enemyHit'));
    } else {
      showToast(t('enemyMiss'));
    }
  }

  renderBattleBoards();
  if (checkWin()) return;

  gameState.turn = 1;
  updateBattleInfo();
}

function getResultText() {
  if (gameState.mode === 'solo') {
    return gameState.winner === 1 ? t('winSolo') : t('loseSolo');
  }
  return gameState.winner === 1 ? t('winP1') : t('winP2');
}

function checkWin() {
  if (gameState.killedOn2 >= SOLDIERS_TO_PLACE) {
    gameState.phase = 'over';
    gameState.winner = 1;
    document.getElementById('result-text').textContent = getResultText();
    showScreen('screen-over');
    return true;
  }
  if (gameState.killedOn1 >= SOLDIERS_TO_PLACE) {
    gameState.phase = 'over';
    gameState.winner = 2;
    document.getElementById('result-text').textContent = getResultText();
    showScreen('screen-over');
    return true;
  }
  return false;
}
function sendGameResult(winner) {
  const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user || null;
  fetch('/api/result', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mode: gameState.mode,
      winner,
      user: tgUser ? { id: tgUser.id, username: tgUser.username, first_name: tgUser.first_name } : null,
    }),
  }).catch(() => { /* در حالت تمرینی خطای شبکه را نادیده بگیر */ });
}

// ---------- Flow ----------
function startGame() {
  const chosenMode = gameState.mode;
  resetGame();
  gameState.mode = chosenMode;
  gameState.phase = 'place';
  gameState.placingPlayer = 1;

  if (gameState.mode === 'solo') {
    randomPlacements(SOLDIERS_TO_PLACE).forEach(([r, c]) => {
      gameState.board2[r][c].soldier = true;
    });
    gameState.placed2 = SOLDIERS_TO_PLACE;
  }

  showScreen('screen-place');
  renderPlaceBoard();
  updatePlaceInfo();
  updateReadyButton();
}

function startBattle() {
  if (getActivePlacedCount() !== SOLDIERS_TO_PLACE) return;

  if (gameState.mode === 'pvp' && gameState.placingPlayer === 1) {
    gameState.placingPlayer = 2;
    renderPlaceBoard();
    updatePlaceInfo();
    updateReadyButton();
    return;
  }

  gameState.phase = 'battle';
  gameState.turn = 1;
  showScreen('screen-battle');
  renderBattleBoards();
  updateBattleInfo();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ---------- Language re-render hook ----------
window.onLangChange = function () {
  if (gameState.phase === 'place') {
    updatePlaceInfo();
    updateReadyButton();
  } else if (gameState.phase === 'battle') {
    updateBattleInfo();
  } else if (gameState.phase === 'over') {
    document.getElementById('result-text').textContent = getResultText();
  }
};