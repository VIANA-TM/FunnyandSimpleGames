// =====================================================
//  Soldiers Battle — 4x4 grid, 6 soldiers, 10 soldier types, 10 shots
// =====================================================
const GRID_SIZE = 4;
const REQUIRED_SOLDIERS = 6;
const MAX_SHOTS = 10;

const state = {
  phase: 'home',       // 'home' | 'modes' | 'place' | 'battle' | 'over'
  myBoard: [],         // 4x4: { soldier: SoldierType | null, shot: boolean }
  aiBoard: [],         // 4x4: { soldier: SoldierType | null, shot: boolean }
  selectedTypeId: SOLDIER_TYPES[0].id,
  turn: 'player',      // 'player' | 'ai'
  myShotsLeft: MAX_SHOTS,
  aiShotsLeft: MAX_SHOTS,
  myScore: 0,
  aiScore: 0,
  aiKilled: 0,
  myKilled: 0,
  aiTimer: null,
  toastTimer: null,
};

function createEmptyBoard() {
  return Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => ({ soldier: null, shot: false }))
  );
}

function getSoldierById(id) {
  return SOLDIER_TYPES.find(s => s.id === id) || SOLDIER_TYPES[0];
}

function countPlaced(board) {
  let count = 0;
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (board[r][c].soldier) count++;
    }
  }
  return count;
}

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function showToast(msg) {
  clearTimeout(state.toastTimer);
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.display = 'block';
  state.toastTimer = setTimeout(() => { el.style.display = 'none'; }, 1800);
}

function initPlacement() {
  clearTimeout(state.aiTimer);
  state.phase = 'place';
  state.myBoard = createEmptyBoard();
  state.aiBoard = createEmptyBoard();
  state.selectedTypeId = SOLDIER_TYPES[0].id;
  showScreen('screen-place');
  applyLang();
  renderRoster();
  renderPlaceBoard();
  updatePlaceControls();
}

// ---------- Roster (10 soldier types) ----------
function renderRoster() {
  const strip = document.getElementById('roster-strip');
  strip.innerHTML = '';

  SOLDIER_TYPES.forEach(type => {
    const card = document.createElement('div');
    card.className = 'soldier-card' + (state.selectedTypeId === type.id ? ' selected' : '');
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.draggable = true;

    card.innerHTML = `
      <span class="card-pts">${type.points}</span>
      <span class="card-icon">${type.icon}</span>
      <span class="card-name">${getSoldierName(type)}</span>
    `;

    card.addEventListener('click', () => {
      state.selectedTypeId = type.id;
      renderRoster();
    });

    // HTML5 Desktop Drag
    card.addEventListener('dragstart', e => {
      state.selectedTypeId = type.id;
      e.dataTransfer.setData('text/plain', JSON.stringify({ source: 'roster', typeId: type.id }));
    });

    // Touch / Pointer Drag for mobile
    enablePointerDrag(card, { source: 'roster', typeId: type.id }, type);

    strip.appendChild(card);
  });
}

// ---------- Placement Board (4x4) ----------
function renderPlaceBoard() {
  const boardEl = document.getElementById('place-board');
  boardEl.innerHTML = '';

  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell ' + ((r + c) % 2 === 0 ? 'even' : 'odd');
      cell.dataset.r = r;
      cell.dataset.c = c;

      const soldier = state.myBoard[r][c].soldier;
      if (soldier) {
        cell.classList.add('has-soldier');
        cell.draggable = true;
        cell.innerHTML = `
          <span class="cell-badge">${soldier.points}</span>
          <span class="cell-emoji">${soldier.icon}</span>
          <span class="cell-label">${getSoldierName(soldier)}</span>
        `;

        cell.addEventListener('dragstart', e => {
          e.dataTransfer.setData('text/plain', JSON.stringify({ source: 'board', fromR: r, fromC: c }));
        });

        enablePointerDrag(cell, { source: 'board', fromR: r, fromC: c }, soldier);
      }

      // Desktop drop target
      cell.addEventListener('dragover', e => {
        e.preventDefault();
        cell.classList.add('drag-over');
      });
      cell.addEventListener('dragleave', () => cell.classList.remove('drag-over'));
      cell.addEventListener('drop', e => {
        e.preventDefault();
        cell.classList.remove('drag-over');
        try {
          const payload = JSON.parse(e.dataTransfer.getData('text/plain'));
          handleDropOnCell(payload, r, c);
        } catch (err) { /* ignore */ }
      });

      // Tap fallback (tap empty cell to place selected, tap soldier to remove)
      cell.addEventListener('click', () => {
        if (cell.dataset.justDragged === '1') {
          cell.dataset.justDragged = '0';
          return;
        }
        if (state.myBoard[r][c].soldier) {
          state.myBoard[r][c].soldier = null;
        } else {
          if (countPlaced(state.myBoard) >= REQUIRED_SOLDIERS) {
            showToast(t('toastFull'));
            return;
          }
          state.myBoard[r][c].soldier = getSoldierById(state.selectedTypeId);
        }
        renderPlaceBoard();
        updatePlaceControls();
      });

      boardEl.appendChild(cell);
    }
  }
}

function handleDropOnCell(payload, toR, toC) {
  if (!payload) return;

  if (payload.source === 'roster') {
    const existing = state.myBoard[toR][toC].soldier;
    if (!existing && countPlaced(state.myBoard) >= REQUIRED_SOLDIERS) {
      showToast(t('toastFull'));
      return;
    }
    state.myBoard[toR][toC].soldier = getSoldierById(payload.typeId);
  } else if (payload.source === 'board') {
    const { fromR, fromC } = payload;
    if (fromR === toR && fromC === toC) return;
    const moving = state.myBoard[fromR][fromC].soldier;
    const target = state.myBoard[toR][toC].soldier;
    state.myBoard[toR][toC].soldier = moving;
    state.myBoard[fromR][fromC].soldier = target; // swap if occupied, or move if null
  }

  renderPlaceBoard();
  updatePlaceControls();
}

// ---------- Touch / Pointer Drag & Drop ----------
function enablePointerDrag(el, payload, soldierType) {
  let startX = 0;
  let startY = 0;
  let dragging = false;
  const ghost = document.getElementById('drag-ghost');

  el.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    startX = e.clientX;
    startY = e.clientY;
    dragging = false;

    const onMove = moveEvent => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      if (!dragging && Math.hypot(dx, dy) > 8) {
        dragging = true;
        ghost.innerHTML = `<span>${soldierType.icon}</span><small>${soldierType.points}</small>`;
        ghost.hidden = false;
      }
      if (dragging) {
        moveEvent.preventDefault();
        ghost.style.left = `${moveEvent.clientX}px`;
        ghost.style.top = `${moveEvent.clientY}px`;

        document.querySelectorAll('#place-board .cell.drag-over').forEach(c => c.classList.remove('drag-over'));
        const under = document.elementFromPoint(moveEvent.clientX, moveEvent.clientY)?.closest('#place-board .cell');
        if (under) under.classList.add('drag-over');
      }
    };

    const onUp = upEvent => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      ghost.hidden = true;
      document.querySelectorAll('#place-board .cell.drag-over').forEach(c => c.classList.remove('drag-over'));

      if (dragging) {
        el.dataset.justDragged = '1';
        const targetCell = document.elementFromPoint(upEvent.clientX, upEvent.clientY)?.closest('#place-board .cell');
        if (targetCell) {
          handleDropOnCell(payload, Number(targetCell.dataset.r), Number(targetCell.dataset.c));
        } else if (payload.source === 'board') {
          // اگر سرباز روی زمین را بیرون جدول کشید، حذف شود
          state.myBoard[payload.fromR][payload.fromC].soldier = null;
          renderPlaceBoard();
          updatePlaceControls();
        }
      }
    };

    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  });
}

function updatePlaceControls() {
  const placed = countPlaced(state.myBoard);
  document.getElementById('place-counter').textContent = t('placeCounter', placed, REQUIRED_SOLDIERS);

  const btnStart = document.getElementById('btn-start-battle');
  if (placed === REQUIRED_SOLDIERS) {
    btnStart.disabled = false;
    btnStart.textContent = t('btnStartBattle');
  } else {
    btnStart.disabled = true;
    btnStart.textContent = t('btnStartBattleNeed', REQUIRED_SOLDIERS - placed);
  }
}

function fillRandomBoard(board) {
  const cells = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      board[r][c] = { soldier: null, shot: false };
      cells.push([r, c]);
    }
  }
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }
  for (let i = 0; i < REQUIRED_SOLDIERS; i++) {
    const [r, c] = cells[i];
    const randSoldier = SOLDIER_TYPES[Math.floor(Math.random() * SOLDIER_TYPES.length)];
    board[r][c].soldier = randSoldier;
  }
}

function randomizeMyBoard() {
  fillRandomBoard(state.myBoard);
  renderPlaceBoard();
  updatePlaceControls();
}

function clearMyBoard() {
  state.myBoard = createEmptyBoard();
  renderPlaceBoard();
  updatePlaceControls();
}

// ---------- Battle Phase ----------
function startBattle() {
  if (countPlaced(state.myBoard) !== REQUIRED_SOLDIERS) return;

  fillRandomBoard(state.aiBoard);
  state.phase = 'battle';
  state.turn = 'player';
  state.myShotsLeft = MAX_SHOTS;
  state.aiShotsLeft = MAX_SHOTS;
  state.myScore = 0;
  state.aiScore = 0;
  state.myKilled = 0;
  state.aiKilled = 0;

  showScreen('screen-battle');
  renderBattle();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderBattle() {
  document.getElementById('hud-my-score').textContent = state.myScore;
  document.getElementById('hud-shots').textContent = state.myShotsLeft;
  document.getElementById('hud-ai-score').textContent = state.aiScore;

  document.getElementById('my-alive-badge').textContent =
    t('aliveCount', REQUIRED_SOLDIERS - state.myKilled, REQUIRED_SOLDIERS);
  document.getElementById('enemy-alive-badge').textContent =
    t('aliveCount', REQUIRED_SOLDIERS - state.aiKilled, REQUIRED_SOLDIERS);

  document.getElementById('battle-status').textContent =
    state.turn === 'player' ? t('turnYour') : t('turnAi');

  renderBattleGrid('my-battle-board', state.myBoard, false);
  renderBattleGrid('enemy-battle-board', state.aiBoard, true);
}

function renderBattleGrid(containerId, board, isEnemy) {
  const el = document.getElementById(containerId);
  el.innerHTML = '';

  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell ' + ((r + c) % 2 === 0 ? 'even' : 'odd');
      const data = board[r][c];

      if (!isEnemy) {
        // زمین خودم: سربازهای خودم دیده می‌شوند؛ شلیک‌های حریف ضربدر قرمز یا مشکی می‌خورند
        if (data.soldier) {
          cell.classList.add('has-soldier');
          cell.innerHTML = `
            <span class="cell-badge">${data.soldier.points}</span>
            <span class="cell-emoji">${data.soldier.icon}</span>
          `;
        }
        if (data.shot) {
          if (data.soldier) {
            cell.classList.add('hit-red');
            cell.innerHTML += `<span class="x-mark red">✖</span>`;
          } else {
            cell.classList.add('miss-black');
            cell.innerHTML = `<span class="x-mark black">✖</span>`;
          }
        }
      } else {
        // زمین حریف: مخفی است؛ اگر شلیک شود و سرباز باشد فقط همان سرباز رو می‌شود
        if (data.shot) {
          if (data.soldier) {
            cell.classList.add('enemy-revealed');
            cell.innerHTML = `
              <span class="cell-badge">+${data.soldier.points}</span>
              <span class="cell-emoji">${data.soldier.icon}</span>
              <span class="cell-label">${getSoldierName(data.soldier)}</span>
            `;
          } else {
            cell.classList.add('miss-black');
            cell.innerHTML = `<span class="x-mark black">✖</span>`;
          }
        } else {
          cell.classList.add('targetable');
          cell.addEventListener('click', () => handlePlayerShot(r, c));
        }
      }

      el.appendChild(cell);
    }
  }
}

function handlePlayerShot(r, c) {
  if (state.phase !== 'battle' || state.turn !== 'player') return;
  if (state.myShotsLeft <= 0) return;

  const cell = state.aiBoard[r][c];
  if (cell.shot) {
    showToast(t('toastAlreadyShot'));
    return;
  }

  cell.shot = true;
  state.myShotsLeft--;

  if (cell.soldier) {
    state.aiKilled++;
    state.myScore += cell.soldier.points;
    showToast(t('toastHitEnemy', getSoldierName(cell.soldier), cell.soldier.points));
  } else {
    showToast(t('toastMissEnemy'));
  }

  renderBattle();
  if (checkGameOver()) return;

  state.turn = 'ai';
  renderBattle();
  state.aiTimer = setTimeout(handleAiShot, 800);
}

function handleAiShot() {
  if (state.phase !== 'battle') return;

  const targets = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (!state.myBoard[r][c].shot) targets.push([r, c]);
    }
  }

  if (targets.length > 0 && state.aiShotsLeft > 0) {
    const [r, c] = targets[Math.floor(Math.random() * targets.length)];
    const cell = state.myBoard[r][c];
    cell.shot = true;
    state.aiShotsLeft--;

    if (cell.soldier) {
      state.myKilled++;
      state.aiScore += cell.soldier.points;
      showToast(t('toastAiHit', getSoldierName(cell.soldier), cell.soldier.points));
    } else {
      showToast(t('toastAiMiss'));
    }
  }

  renderBattle();
  if (checkGameOver()) return;

  state.turn = 'player';
  renderBattle();
}

function checkGameOver() {
  if (state.aiKilled >= REQUIRED_SOLDIERS) {
    endGame('🏆', t('winAllKilled'));
    return true;
  }
  if (state.myKilled >= REQUIRED_SOLDIERS) {
    endGame('😢', t('loseAllKilled'));
    return true;
  }
  if (state.myShotsLeft <= 0 && state.aiShotsLeft <= 0) {
    if (state.myScore > state.aiScore) {
      endGame('🏆', t('winByScore'));
    } else if (state.aiScore > state.myScore) {
      endGame('😢', t('loseByScore'));
    } else {
      endGame('🤝', t('drawByScore'));
    }
    return true;
  }
  return false;
}

function endGame(emoji, reason) {
  state.phase = 'over';
  document.getElementById('result-emoji').textContent = emoji;
  document.getElementById('result-title').textContent = reason;
  document.getElementById('result-reason').textContent = '';
  document.getElementById('final-my-score').textContent = state.myScore;
  document.getElementById('final-ai-score').textContent = state.aiScore;
  showScreen('screen-over');
}

window.onLangChange = function () {
  if (state.phase === 'place') {
    renderRoster();
    renderPlaceBoard();
    updatePlaceControls();
  } else if (state.phase === 'battle') {
    renderBattle();
  }
};