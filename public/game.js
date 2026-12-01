// =====================================================
//  Soldiers Battle — 4x4 grid, 6 soldiers, 10 soldier types, 10 shots
// =====================================================
// =====================================================
//  Tactical Rules & Board Progression Config
// =====================================================
const BOARD_CONFIGS = {
  4: {
    size: 4,
    totalUnits: 6,
    maxPrivates: 3,
    maxMedics: 1,
    maxSnipers: 1,
    maxRangers: 1,
    maxEngineers: 1,
    maxScouts: 1,
    rangerMoves: 2,
    scoutArea: 2,
    scoutUses: 1,
    jamArea: 2,
    jamUses: 1,
    unlockedRanks: [], // سرگروهبان، ستوان و فرمانده قفل هستند
  },
  5: {
    size: 5,
    totalUnits: 8,
    maxPrivates: 4,
    maxMedics: 1,
    maxSnipers: 1,
    maxRangers: 1,
    maxEngineers: 1,
    maxScouts: 1,
    rangerMoves: 2,
    scoutArea: 2,
    scoutUses: 2,
    jamArea: 2,
    jamUses: 2,
    unlockedRanks: ['sergeant'],
  },
  6: {
    size: 6,
    totalUnits: 11,
    maxPrivates: 5,
    maxMedics: 2,
    maxSnipers: 1,
    maxRangers: 1,
    maxEngineers: 1,
    maxScouts: 1,
    rangerMoves: 3,
    scoutArea: 2,
    scoutUses: 3,
    jamArea: 2,
    jamUses: 2,
    unlockedRanks: ['sergeant', 'lieutenant'],
  },
  7: {
    size: 7,
    totalUnits: 14,
    maxPrivates: 6,
    maxMedics: 2,
    maxSnipers: 2,
    maxRangers: 2,
    maxEngineers: 2,
    maxScouts: 2,
    rangerMoves: 3,
    scoutArea: 3,
    scoutUses: 2,
    jamArea: 3,
    jamUses: 3,
    unlockedRanks: ['sergeant', 'lieutenant', 'commander'],
  },
  8: {
    size: 8,
    totalUnits: 18,
    maxPrivates: 7,
    maxMedics: 3,
    maxSnipers: 2,
    maxRangers: 2,
    maxEngineers: 2,
    maxScouts: 2,
    rangerMoves: 4,
    scoutArea: 3,
    scoutUses: 2,
    jamArea: 3,
    jamUses: 3,
    unlockedRanks: ['sergeant', 'lieutenant', 'commander'],
  },
};

const UNIT_CATALOG = [
  { id: 'general', points: 100, icon: '👑', required: 1, maxKey: null, rankLock: null },
  { id: 'private', points: 10, icon: '🪖', required: 0, maxKey: 'maxPrivates', rankLock: null },
  { id: 'medic', points: 25, icon: '🩺', required: 0, maxKey: 'maxMedics', rankLock: null },
  { id: 'scout', points: 25, icon: '🔭', required: 0, maxKey: 'maxScouts', rankLock: null },
  { id: 'sniper', points: 30, icon: '🎯', required: 0, maxKey: 'maxSnipers', rankLock: null },
  { id: 'ranger', points: 30, icon: '⚡', required: 0, maxKey: 'maxRangers', rankLock: null },
  { id: 'engineer', points: 30, icon: '🛠️', required: 0, maxKey: 'maxEngineers', rankLock: null },
  { id: 'sergeant', points: 35, icon: '🎖️', required: 0, maxKey: null, rankLock: 'sergeant' },
  { id: 'lieutenant', points: 45, icon: '⭐', required: 0, maxKey: null, rankLock: 'lieutenant' },
  { id: 'commander', points: 60, icon: '🦅', required: 0, maxKey: null, rankLock: 'commander' },
];

function getCurrentConfig() {
  return BOARD_CONFIGS[state.boardSize] || BOARD_CONFIGS[4];
}

function isUnitUnlocked(unit) {
  if (!unit.rankLock) return true;
  const cfg = getCurrentConfig();
  return cfg.unlockedRanks.includes(unit.rankLock);
}

function getUnitMaxCount(unit) {
  if (!isUnitUnlocked(unit)) return 0;
  if (unit.id === 'general') return 1;
  const cfg = getCurrentConfig();
  if (unit.maxKey && cfg[unit.maxKey] !== undefined) {
    return cfg[unit.maxKey];
  }
  return 1; // برای سرگروهبان، ستوان و فرمانده که در زمین خودشان تک‌نسخه‌ای هستند
}

function countUnitOnBoard(board, unitId) {
  let count = 0;
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[r].length; c++) {
      if (board[r][c].soldier && board[r][c].soldier.id === unitId) {
        count++;
      }
    }
  }
  return count;
}

function canPlaceUnit(board, unitId) {
  const cfg = getCurrentConfig();
  if (countPlaced(board) >= cfg.totalUnits) {
    return { ok: false, reason: 'full' };
  }
  const unit = UNIT_CATALOG.find((u) => u.id === unitId);
  if (!unit || !isUnitUnlocked(unit)) {
    return { ok: false, reason: 'locked' };
  }
  const currentCount = countUnitOnBoard(board, unitId);
  const maxAllowed = getUnitMaxCount(unit);
  if (currentCount >= maxAllowed) {
    return { ok: false, reason: 'maxReached' };
  }
  return { ok: true };
}

function validateRosterBeforeStart(board) {
  const cfg = getCurrentConfig();
  const total = countPlaced(board);
  const generals = countUnitOnBoard(board, 'general');
  if (total < cfg.totalUnits) {
    return { valid: false, reason: 'notEnoughUnits' };
  }
  if (generals !== 1) {
    return { valid: false, reason: 'needGeneral' };
  }
  return { valid: true };
}

const state = {
  phase: 'home',       // 'home' | 'modes' | 'place' | 'battle' | 'over'
  boardSize: 4,
  myBoard: [],         // 4x4: { soldier: SoldierType | null, shot: boolean }
  aiBoard: [],         // 4x4: { soldier: SoldierType | null, shot: boolean }
  selectedTypeId: 'private',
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

// =====================================================
//  Step 2: 2-HP System, Medic Buffs & General Rule
// =====================================================
function isAdjacentCell(r1, c1, r2, c2) {
  const dr = Math.abs(r1 - r2);
  const dc = Math.abs(c1 - c2);
  return (dr === 1 && dc === 0) || (dr === 0 && dc === 1);
}

function recalculateBoardHealth(board) {
  const size = board.length;
  const medics = [];

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const cell = board[r][c];
      if (cell.soldier && cell.soldier.id === 'medic' && !cell.dead) {
        medics.push({ r, c });
      }
    }
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const cell = board[r][c];
      if (!cell.soldier) {
        cell.maxHp = 0;
        cell.hp = 0;
        cell.wounded = false;
        cell.dead = false;
        continue;
      }

      const prevMaxHp = cell.maxHp || 1;
      const prevHp = cell.hp !== undefined ? cell.hp : prevMaxHp;
      const damageTaken = cell.dead
        ? prevMaxHp
        : Math.max(0, prevMaxHp - prevHp);

      const hasMedicNeighbor = medics.some(m => isAdjacentCell(m.r, m.c, r, c));
      const newMaxHp = hasMedicNeighbor ? 2 : 1;
      const newHp = Math.max(0, newMaxHp - damageTaken);

      cell.maxHp = newMaxHp;
      cell.hp = newHp;
      cell.dead = newHp <= 0;
      cell.wounded = !cell.dead && cell.hp < cell.maxHp;
    }
  }
}

function initBattleHealth(board) {
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[r].length; c++) {
      const cell = board[r][c];
      cell.shot = false;
      cell.wounded = false;
      cell.dead = false;
      cell.maxHp = cell.soldier ? 1 : 0;
      cell.hp = cell.soldier ? 1 : 0;
    }
  }
  recalculateBoardHealth(board);
}

function countAliveUnits(board) {
  let alive = 0;
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[r].length; c++) {
      const cell = board[r][c];
      if (cell.soldier && !cell.dead) alive++;
    }
  }
  return alive;
}

function isGeneralAlive(board) {
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[r].length; c++) {
      const cell = board[r][c];
      if (cell.soldier && cell.soldier.id === 'general' && !cell.dead) {
        return true;
      }
    }
  }
  return false;
}

function createEmptyBoard() {
  const size = getCurrentConfig().size;
  return Array.from({ length: size }, () =>
    Array.from({ length: size }, () => ({ soldier: null, shot: false }))
  );
}

function getSoldierById(id) {
  const catalogUnit = UNIT_CATALOG.find(u => u.id === id) || UNIT_CATALOG[1];
  const meta = UNIT_DATA[catalogUnit.id] || {};
  return { ...meta, ...catalogUnit };
}

function countPlaced(board) {
  let count = 0;
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[r].length; c++) {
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
// ---------- Roster (10 soldier types — tap to select) ----------
function renderRoster() {
  const strip = document.getElementById('roster-strip');
  strip.innerHTML = '';

  UNIT_CATALOG.forEach(unit => {
    const unlocked = isUnitUnlocked(unit);
    const maxCount = getUnitMaxCount(unit);
    const currentCount = countUnitOnBoard(state.myBoard, unit.id);

    const card = document.createElement('button');
    card.type = 'button';
    card.disabled = !unlocked;
    card.className =
      'soldier-card' +
      (state.selectedTypeId === unit.id ? ' selected' : '') +
      (!unlocked ? ' locked' : '');

    card.innerHTML = `
      <span class="card-pts">${unit.points}</span>
      <span class="card-icon">${unit.icon}</span>
      <span class="card-name">${getSoldierName(unit)}</span>
      <small class="card-cap">${unlocked ? `${currentCount}/${maxCount}` : '🔒'}</small>
    `;

    card.addEventListener('click', () => {
      if (!unlocked) {
        showToast(t('toastUnitLocked'));
        return;
      }
      state.selectedTypeId = unit.id;
      SoundFX.playCardPick();
      renderRoster();
    });

    strip.appendChild(card);
  });
}

// ---------- Placement Board (4x4 — tap to place or remove) ----------
function renderPlaceBoard() {
  const boardEl = document.getElementById('place-board');
  const size = getCurrentConfig().size;
  boardEl.innerHTML = '';

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'cell ' + ((r + c) % 2 === 0 ? 'even' : 'odd');

      const soldier = state.myBoard[r][c].soldier;
      if (soldier) {
        cell.classList.add('has-soldier');
        cell.innerHTML = `
          <span class="cell-badge">${soldier.points}</span>
          <span class="cell-emoji">${soldier.icon}</span>
          <span class="cell-label">${getSoldierName(soldier)}</span>
        `;
      }

      cell.addEventListener('click', () => {
        if (state.myBoard[r][c].soldier) {
          state.myBoard[r][c].soldier = null;
        } else {
          const check = canPlaceUnit(state.myBoard, state.selectedTypeId);
          if (!check.ok) {
            if (check.reason === 'full') showToast(t('toastFull'));
            else if (check.reason === 'locked') showToast(t('toastUnitLocked'));
            else showToast(t('toastUnitMaxReached'));
            return;
          }
          state.myBoard[r][c].soldier = getSoldierById(state.selectedTypeId);
          SoundFX.playCardPlace();
        }
        renderRoster();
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

function updatePlaceControls() {
  const cfg = getCurrentConfig();
  const placed = countPlaced(state.myBoard);
  document.getElementById('place-counter').textContent = t('placeCounter', placed, cfg.totalUnits);

  const btnStart = document.getElementById('btn-start-battle');
  const validation = validateRosterBeforeStart(state.myBoard);

  if (validation.valid) {
    btnStart.disabled = false;
    btnStart.textContent = t('btnStartBattle');
  } else if (placed < cfg.totalUnits) {
    btnStart.disabled = true;
    btnStart.textContent = t('btnStartBattleNeed', cfg.totalUnits - placed);
  } else {
    btnStart.disabled = true;
    btnStart.textContent = t('toastNeedGeneral');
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
  const validation = validateRosterBeforeStart(state.myBoard);
  if (!validation.valid) return;

  fillRandomBoard(state.aiBoard);
  initBattleHealth(state.myBoard);
  initBattleHealth(state.aiBoard);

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
  const cfg = getCurrentConfig();
  const myAlive = countAliveUnits(state.myBoard);
  const aiAlive = countAliveUnits(state.aiBoard);

  state.myKilled = cfg.totalUnits - myAlive;
  state.aiKilled = cfg.totalUnits - aiAlive;

  document.getElementById('hud-my-score').textContent = state.myScore;
  document.getElementById('hud-shots').textContent = state.myShotsLeft;
  document.getElementById('hud-ai-score').textContent = state.aiScore;

  document.getElementById('my-alive-badge').textContent =
    t('aliveCount', myAlive, cfg.totalUnits);
  document.getElementById('enemy-alive-badge').textContent =
    t('aliveCount', aiAlive, cfg.totalUnits);

  document.getElementById('battle-status').textContent =
    state.turn === 'player' ? t('turnYour') : t('turnAi');

  renderBattleGrid('my-battle-board', state.myBoard, false);
  renderBattleGrid('enemy-battle-board', state.aiBoard, true);
}

function renderBattleGrid(containerId, board, isEnemy) {
  const el = document.getElementById(containerId);
  const size = board.length;
  el.innerHTML = '';

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell ' + ((r + c) % 2 === 0 ? 'even' : 'odd');
      const data = board[r][c];

      if (!isEnemy) {
        if (data.soldier && !data.dead) {
          cell.classList.add('has-soldier');
          cell.innerHTML = `
            <span class="cell-badge">${data.hp}/${data.maxHp}</span>
            <span class="cell-emoji">${data.soldier.icon}</span>
          `;
          if (data.wounded) {
            cell.classList.add('wounded-cell');
            cell.innerHTML += `<span class="slash-mark">/</span>`;
          }
        } else if (data.dead && data.soldier) {
          cell.classList.add('hit-red');
          cell.innerHTML = `
            <span class="cell-emoji">${data.soldier.icon}</span>
            <span class="x-mark red">✖</span>
          `;
        } else if (data.shot) {
          cell.classList.add('miss-black');
          cell.innerHTML = `<span class="x-mark black">✖</span>`;
        }
      } else {
        if (data.dead && data.soldier) {
          cell.classList.add('enemy-revealed', 'hit-red');
          cell.innerHTML = `
            <span class="cell-badge">+${data.soldier.points}</span>
            <span class="cell-emoji">${data.soldier.icon}</span>
            <span class="cell-label">${getSoldierName(data.soldier)}</span>
            <span class="x-mark red">✖</span>
          `;
        } else if (data.wounded) {
          cell.classList.add('wounded-cell');
          cell.innerHTML = `<span class="slash-mark">/</span>`;
        } else if (data.shot) {
          cell.classList.add('miss-black');
          cell.innerHTML = `<span class="x-mark black">✖</span>`;
        } else {
          cell.classList.add('targetable');
          cell.addEventListener('click', () => handlePlayerShot(r, c));
        }
      }

      el.appendChild(cell);
    }
  }
}

function applyShotToBoard(board, r, c, options = {}) {
  const cell = board[r][c];
  const shooterId = options.shooterId || null;

  if (!cell.soldier || cell.dead) {
    cell.shot = true;
    return { outcome: 'miss', unit: null };
  }

  cell.shot = true;
  const isSniperOneShot = shooterId === 'sniper' && (cell.hp || 1) >= 2;
  cell.hp = isSniperOneShot ? 0 : Math.max(0, (cell.hp || 1) - 1);

  if (cell.hp <= 0) {
    cell.dead = true;
    cell.wounded = false;
    const killedUnit = cell.soldier;
    if (killedUnit.id === 'medic') {
      recalculateBoardHealth(board);
    }
    return { outcome: 'killed', unit: killedUnit, oneShotBySniper: isSniperOneShot };
  }

  cell.wounded = true;
  return { outcome: 'wounded', unit: cell.soldier, oneShotBySniper: false };
}

function handlePlayerShot(r, c) {
  if (state.phase !== 'battle' || state.turn !== 'player') return;
  if (state.myShotsLeft <= 0) return;

  const cell = state.aiBoard[r][c];
  if (cell.shot || cell.dead) {
    showToast(t('toastAlreadyShot'));
    return;
  }

  state.myShotsLeft--;
  const result = applyShotToBoard(state.aiBoard, r, c);

  if (result.outcome === 'killed') {
    state.myScore += result.unit.points;
    SoundFX.playCannonHit();
    setTimeout(() => SoundFX.playScore(), 140);
    showToast(t('toastHitEnemy', getSoldierName(result.unit), result.unit.points));
  } else if (result.outcome === 'wounded') {
    SoundFX.playCannonHit();
    showToast(t('toastWoundedEnemy', getSoldierName(result.unit)));
  } else {
    SoundFX.playCannonMiss();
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
  for (let r = 0; r < state.myBoard.length; r++) {
    for (let c = 0; c < state.myBoard[r].length; c++) {
      const cell = state.myBoard[r][c];
      if (!cell.dead && !(cell.shot && !cell.soldier)) {
        targets.push([r, c]);
      }
    }
  }

  if (targets.length > 0 && state.aiShotsLeft > 0) {
    const [r, c] = targets[Math.floor(Math.random() * targets.length)];
    state.aiShotsLeft--;
    const result = applyShotToBoard(state.myBoard, r, c);

    if (result.outcome === 'killed') {
      state.aiScore += result.unit.points;
      SoundFX.playCannonHit();
      setTimeout(() => SoundFX.playScore(), 140);
      showToast(t('toastAiHit', getSoldierName(result.unit), result.unit.points));
    } else if (result.outcome === 'wounded') {
      SoundFX.playCannonHit();
      showToast(t('toastAiWounded', getSoldierName(result.unit)));
    } else {
      SoundFX.playCannonMiss();
      showToast(t('toastAiMiss'));
    }
  }

  renderBattle();
  if (checkGameOver()) return;

  state.turn = 'player';
  renderBattle();
}

function checkGameOver() {
  const cfg = getCurrentConfig();
  const aiAlive = countAliveUnits(state.aiBoard);
  const myAlive = countAliveUnits(state.myBoard);

  if (!isGeneralAlive(state.aiBoard)) {
    endGame('🏆', t('winGeneralKilled'));
    return true;
  }
  if (!isGeneralAlive(state.myBoard)) {
    endGame('😢', t('loseGeneralKilled'));
    return true;
  }

  if (aiAlive === 0 || state.aiKilled >= cfg.totalUnits) {
    endGame('🏆', t('winAllKilled'));
    return true;
  }
  if (myAlive === 0 || state.myKilled >= cfg.totalUnits) {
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

// =====================================================
//  Step 3A: Sniper, Scout & Engineer Logic
// =====================================================
function initTacticalRoundState() {
  const cfg = getCurrentConfig();
  state.actionMode = 'shoot'; // 'shoot' | 'scout' | 'jam' | 'mine' | 'move'
  state.scoutUsesLeft = cfg.scoutUses || 0;
  state.jamUsesLeft = cfg.jamUses || 0;
  state.rangerMovesLeft = cfg.rangerMoves || 0;
  state.jammers = []; // { r1, c1, r2, c2, turnsLeft }
  state.mines = [];   // { r, c, triggered }
  state.selectedRanger = null; // { r, c }
}

function getBoxBounds(size, boxDim, topR, leftC) {
  const r1 = Math.max(0, Math.min(size - boxDim, topR));
  const c1 = Math.max(0, Math.min(size - boxDim, leftC));
  const r2 = Math.min(size - 1, r1 + boxDim - 1);
  const c2 = Math.min(size - 1, c1 + boxDim - 1);
  return { r1, c1, r2, c2 };
}

function isCellJammedForScout(r, c) {
  return (state.jammers || []).some(
    j => j.turnsLeft > 0 && r >= j.r1 && r <= j.r2 && c >= j.c1 && c <= j.c2
  );
}

function tickJammers() {
  if (!state.jammers) return;
  state.jammers.forEach(j => {
    j.turnsLeft = Math.max(0, j.turnsLeft - 1);
  });
  state.jammers = state.jammers.filter(j => j.turnsLeft > 0);
}

function hasUnitAlive(board, unitId) {
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[r].length; c++) {
      const cell = board[r][c];
      if (cell.soldier && cell.soldier.id === unitId && !cell.dead) {
        return true;
      }
    }
  }
  return false;
}

function canUseEngineerMine(board) {
  return hasUnitAlive(board, 'engineer') && hasUnitAlive(board, 'lieutenant');
}

function performScoutScan(topR, leftC) {
  const cfg = getCurrentConfig();
  if (!hasUnitAlive(state.myBoard, 'scout') || state.scoutUsesLeft <= 0) {
    showToast(t('toastAbilityUnavailable'));
    return false;
  }

  const bounds = getBoxBounds(state.aiBoard.length, cfg.scoutArea || 2, topR, leftC);
  let visibleEnemyCount = 0;
  let jammedAny = false;

  for (let r = bounds.r1; r <= bounds.r2; r++) {
    for (let c = bounds.c1; c <= bounds.c2; c++) {
      if (isCellJammedForScout(r, c)) {
        jammedAny = true;
        continue;
      }
      const cell = state.aiBoard[r][c];
      if (cell.soldier && !cell.dead) {
        visibleEnemyCount++;
      }
    }
  }

  state.scoutUsesLeft--;
  state.actionMode = 'shoot';

  if (jammedAny) {
    showToast(t('toastScoutJammed', visibleEnemyCount));
  } else {
    showToast(t('toastScoutResult', visibleEnemyCount));
  }
  return true;
}

function performEngineerJam(topR, leftC) {
  const cfg = getCurrentConfig();
  if (!hasUnitAlive(state.myBoard, 'engineer') || state.jamUsesLeft <= 0) {
    showToast(t('toastAbilityUnavailable'));
    return false;
  }

  const bounds = getBoxBounds(state.aiBoard.length, cfg.jamArea || 2, topR, leftC);
  state.jammers.push({
    ...bounds,
    turnsLeft: 2,
  });
  state.jamUsesLeft--;
  state.actionMode = 'shoot';
  showToast(t('toastJamPlaced'));
  return true;
}

function performEngineerMine(r, c) {
  if (!canUseEngineerMine(state.myBoard)) {
    showToast(t('toastMineNeedLieutenant'));
    return false;
  }
  const alreadyMine = state.mines.some(m => m.r === r && m.c === c);
  if (alreadyMine) {
    showToast(t('toastMineExists'));
    return false;
  }

  state.mines.push({ r, c, triggered: false });
  state.actionMode = 'shoot';
  showToast(t('toastMinePlaced'));
  return true;
}

// =====================================================
//  Step 3B: Ranger Movement, General Sacrifice & Turn Flow
// =====================================================
function canRangerMoveTo(board, fromR, fromC, toR, toC) {
  if (fromR === toR && fromC === toC) return false;
  if (state.rangerMovesLeft <= 0) return false;

  const fromCell = board[fromR][fromC];
  const toCell = board[toR][toC];
  if (!fromCell.soldier || fromCell.soldier.id !== 'ranger' || fromCell.dead) {
    return false;
  }

  // به خانه‌هایی که قبلاً شلیک خورده‌اند نمی‌رود
  if (toCell.shot || toCell.dead) return false;

  // خانه خالی باشد
  if (!toCell.soldier) return true;

  // یا ژنرال خودی باشد تا تکاور جایش را بگیرد و فدا شود
  if (toCell.soldier.id === 'general' && !toCell.dead) {
    return true;
  }

  return false;
}

function executeRangerMove(fromR, fromC, toR, toC) {
  const board = state.myBoard;
  const rangerCell = board[fromR][fromC];
  const targetCell = board[toR][toC];

  if (!canRangerMoveTo(board, fromR, fromC, toR, toC)) {
    showToast(t('toastRangerInvalidMove'));
    return false;
  }

  const rangerUnit = rangerCell.soldier;
  const rangerHp = rangerCell.hp;
  const rangerMaxHp = rangerCell.maxHp;
  const rangerWounded = rangerCell.wounded;

  // اگر هدف ژنرال خودی است: تکاور جای ژنرال می‌رود و فدا می‌شود
  if (targetCell.soldier && targetCell.soldier.id === 'general') {
    const generalUnit = targetCell.soldier;
    const generalHp = targetCell.hp;
    const generalMaxHp = targetCell.maxHp;
    const generalWounded = targetCell.wounded;

    // ژنرال به خانه امن‌تر می‌رود
    rangerCell.soldier = generalUnit;
    rangerCell.hp = generalHp;
    rangerCell.maxHp = generalMaxHp;
    rangerCell.wounded = generalWounded;
    rangerCell.dead = false;

    // تکاور در خانه هدف فدا می‌شود
    targetCell.soldier = rangerUnit;
    targetCell.hp = 0;
    targetCell.maxHp = rangerMaxHp;
    targetCell.wounded = false;
    targetCell.dead = true;
    targetCell.shot = true;

    state.rangerMovesLeft--;
    state.selectedRanger = null;
    state.actionMode = 'shoot';
    recalculateBoardHealth(board);
    showToast(t('toastRangerSacrificedForGeneral'));
    return true;
  }

  // جابه‌جایی عادی به خانه خالی
  targetCell.soldier = rangerUnit;
  targetCell.hp = rangerHp;
  targetCell.maxHp = rangerMaxHp;
  targetCell.wounded = rangerWounded;
  targetCell.dead = false;

  rangerCell.soldier = null;
  rangerCell.hp = 0;
  rangerCell.maxHp = 0;
  rangerCell.wounded = false;
  rangerCell.dead = false;

  state.rangerMovesLeft--;
  state.selectedRanger = null;
  state.actionMode = 'shoot';
  recalculateBoardHealth(board);
  showToast(t('toastRangerMoved', state.rangerMovesLeft));
  return true;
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

function closeUnitPopover() {
  state.selectedUnitCell = null;
  const pop = document.getElementById('unit-popover');
  if (pop) pop.remove();
}

function getUnitOptions(unitId) {
  const isFa = currentLang === 'fa';
  if (unitId === 'engineer') {
    return [
      { mode: 'jam', label: isFa ? 'مختل‌کننده (۲×۲)' : 'Jammer (2x2)' },
      { mode: 'mine', label: isFa ? 'تله آماری' : 'Recon Mine' },
    ];
  }
  if (unitId === 'scout') {
    return [{ mode: 'scout', label: isFa ? 'دیده‌بانی' : 'Scout Scan' }];
  }
  if (unitId === 'sniper') {
    return [{ mode: 'sniper', label: isFa ? 'شلیک تک‌تیرانداز' : 'Sniper Shot' }];
  }
  if (unitId === 'ranger') {
    return [{ mode: 'ranger', label: isFa ? 'حرکت / فداکاری' : 'Move / Sacrifice' }];
  }
  return [];
}

function showUnitPopover(r, c, cellEl, unitId) {
  closeUnitPopover();
  const options = getUnitOptions(unitId);
  if (!options.length) return;

  state.selectedUnitCell = { r, c };
  renderBattle();

  const targetCell =
    document.querySelector(`#my-battle-board .cell[data-r="${r}"][data-c="${c}"]`) || cellEl;
  if (!targetCell) return;

  const pop = document.createElement('div');
  pop.id = 'unit-popover';
  pop.className = 'unit-popover';

  options.forEach(opt => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'unit-popover-btn';
    btn.textContent = opt.label;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.activeMode = opt.mode;
      state.selectedRanger = opt.mode === 'ranger' ? { r, c } : null;
      state.selectedSniper = opt.mode === 'sniper';
      closeUnitPopover();
      renderBattle();
    });
    pop.appendChild(btn);
  });

  document.body.appendChild(pop);

  const rect = targetCell.getBoundingClientRect();
  const popRect = pop.getBoundingClientRect();
  let left = rect.right + 6;
  let top = rect.top;

  if (left + popRect.width > window.innerWidth - 8) {
    left = Math.max(8, rect.left - popRect.width - 6);
  }
  if (top + popRect.height > window.innerHeight - 8) {
    top = Math.max(8, window.innerHeight - popRect.height - 8);
  }

  pop.style.left = `${Math.round(left)}px`;
  pop.style.top = `${Math.round(top)}px`;
}