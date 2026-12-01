// =====================================================
//  Soldiers Battle — Tactical Grid Strategy
// =====================================================
const DEFAULT_MAX_SHOTS = 10;
const AI_RESPONSE_DELAY_MS = 6000;

const BOARD_CONFIGS = {
  4: {
    size: 4,
    totalUnits: 6,
    maxShots: 10,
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
    unlockedRanks: [],
  },
  5: {
    size: 5,
    totalUnits: 8,
    maxShots: 12,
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
    maxShots: 15,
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
    maxShots: 18,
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
    maxShots: 22,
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
  return 1;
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
  phase: 'home',
  boardSize: 4,
  myBoard: [],
  aiBoard: [],
  selectedTypeId: 'private',
  turn: 'player',
  myShotsLeft: DEFAULT_MAX_SHOTS,
  aiShotsLeft: DEFAULT_MAX_SHOTS,
  myScore: 0,
  aiScore: 0,
  aiKilled: 0,
  myKilled: 0,
  aiTimer: null,
  toastTimer: null,
  selectedUnitCell: null,
  activeMode: 'shoot',
  selectedSniper: false,
  selectedRanger: null,
  scoutUsesLeft: 0,
  jamUsesLeft: 0,
  rangerMovesLeft: 0,
  jammers: [],
  mines: [],
  aiMines: [],
  projects: null,
  armedProject: null,
  aiProjects: null,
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
  const meta = (typeof UNIT_DATA !== 'undefined' && UNIT_DATA[catalogUnit.id]) || {};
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
  closeUnitPopover();
  document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
  const target = document.getElementById(id);
  if (target) target.classList.add('active');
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
  state.toastTimer = setTimeout(() => { el.style.display = 'none'; }, 2200);
}

function initPlacement() {
  clearTimeout(state.aiTimer);
  state.phase = 'place';
  state.myBoard = createEmptyBoard();
  state.aiBoard = createEmptyBoard();
  state.selectedTypeId = 'private';
  showScreen('screen-place');
  if (typeof applyLang === 'function') applyLang();
  renderRoster();
  renderPlaceBoard();
  updatePlaceControls();
}

function renderRoster() {
  const strip = document.getElementById('roster-strip');
  if (!strip) return;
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
      if (typeof SoundFX !== 'undefined' && SoundFX.playCardPick) SoundFX.playCardPick();
      renderRoster();
    });

    strip.appendChild(card);
  });
}

function renderPlaceBoard() {
  const boardEl = document.getElementById('place-board');
  if (!boardEl) return;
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
          if (typeof SoundFX !== 'undefined' && SoundFX.playCardPlace) SoundFX.playCardPlace();
        }
        renderRoster();
        renderPlaceBoard();
        updatePlaceControls();
      });

      boardEl.appendChild(cell);
    }
  }
}

function updatePlaceControls() {
  const cfg = getCurrentConfig();
  const placed = countPlaced(state.myBoard);
  const counterEl = document.getElementById('place-counter');
  if (counterEl) counterEl.textContent = t('placeCounter', placed, cfg.totalUnits);

  const btnStart = document.getElementById('btn-start-battle');
  if (!btnStart) return;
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
  const cfg = getCurrentConfig();
  const size = cfg.size;
  const cells = [];

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      board[r][c] = { soldier: null, shot: false };
      cells.push([r, c]);
    }
  }

  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }

  const roster = ['general'];
  const unlockedCandidates = UNIT_CATALOG.filter(u => u.id !== 'general' && isUnitUnlocked(u));

  for (let i = 0; i < unlockedCandidates.length && roster.length < cfg.totalUnits; i++) {
    roster.push(unlockedCandidates[i].id);
  }

  while (roster.length < cfg.totalUnits) {
    const pick = unlockedCandidates[Math.floor(Math.random() * unlockedCandidates.length)] || UNIT_CATALOG[1];
    const currentCount = roster.filter(id => id === pick.id).length;
    if (currentCount < getUnitMaxCount(pick)) {
      roster.push(pick.id);
    } else {
      roster.push('private');
    }
  }

  for (let i = 0; i < cfg.totalUnits; i++) {
    const [r, c] = cells[i];
    board[r][c].soldier = getSoldierById(roster[i]);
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

function startBattle() {
  const validation = validateRosterBeforeStart(state.myBoard);
  if (!validation.valid) return;

  const cfg = getCurrentConfig();
  fillRandomBoard(state.aiBoard);
  initBattleHealth(state.myBoard);
  initBattleHealth(state.aiBoard);
  initTacticalRoundState();
  initTeamProjectsState();

  state.phase = 'battle';
  state.turn = 'player';
  state.myShotsLeft = cfg.maxShots || DEFAULT_MAX_SHOTS;
  state.aiShotsLeft = cfg.maxShots || DEFAULT_MAX_SHOTS;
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

  const enemyEl = document.getElementById('enemy-battle-board');
  if (enemyEl) {
    const isEnemyActive =
      state.turn === 'player' &&
      (['scout', 'jam', 'sniper'].includes(state.activeMode) || Boolean(state.armedProject));
    enemyEl.classList.toggle('enemy-board-active', isEnemyActive);
  }

  renderBattleGrid('my-battle-board', state.myBoard, false);
  renderBattleGrid('enemy-battle-board', state.aiBoard, true);
}

function renderBattleGrid(containerId, board, isEnemy) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const size = board.length;
  el.innerHTML = '';

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell ' + ((r + c) % 2 === 0 ? 'even' : 'odd');
      cell.dataset.r = r;
      cell.dataset.c = c;
      const data = board[r][c];

      if (!isEnemy) {
        if (state.selectedUnitCell && state.selectedUnitCell.r === r && state.selectedUnitCell.c === c) {
          cell.classList.add('selected-unit');
        }
        if (state.selectedRanger && state.selectedRanger.r === r && state.selectedRanger.c === c) {
          cell.classList.add('selected-unit');
        }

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

        cell.addEventListener('click', (e) => handleMyBattleCellClick(r, c, e));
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
          cell.addEventListener('click', () => handleEnemyCellClick(r, c));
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

function handleEnemyCellClick(r, c) {
  if (state.phase !== 'battle' || state.turn !== 'player') return;
  closeUnitPopover();

  if (state.armedProject) {
    fireArmedProjectAt(r, c);
    return;
  }

  if (state.activeMode === 'scout') {
    state.activeMode = 'shoot';
    if (performScoutScan(r, c)) {
      if (typeof SoundFX !== 'undefined' && SoundFX.playCardPlace) SoundFX.playCardPlace();
      renderBattle();
    }
    return;
  }

  if (state.activeMode === 'jam') {
    state.activeMode = 'shoot';
    if (performEngineerJam(r, c)) {
      if (typeof SoundFX !== 'undefined' && SoundFX.playCardPlace) SoundFX.playCardPlace();
      renderBattle();
    }
    return;
  }

  const useSniper = state.activeMode === 'sniper' || (state.selectedSniper && hasUnitAlive(state.myBoard, 'sniper'));
  state.selectedSniper = false;
  state.activeMode = 'shoot';

  if (state.myShotsLeft <= 0) return;

  const cell = state.aiBoard[r][c];
  if (cell.shot || cell.dead) {
    showToast(t('toastAlreadyShot'));
    renderBattle();
    return;
  }

  state.myShotsLeft--;
  const result = applyShotToBoard(state.aiBoard, r, c, {
    shooterId: useSniper ? 'sniper' : null,
  });

  if (result.outcome === 'killed') {
    state.myScore += result.unit.points;
    if (typeof SoundFX !== 'undefined' && SoundFX.playCannonHit) SoundFX.playCannonHit();
    setTimeout(() => {
      if (typeof SoundFX !== 'undefined' && SoundFX.playScore) SoundFX.playScore();
    }, 140);
    showToast(t('toastHitEnemy', getSoldierName(result.unit), result.unit.points));
  } else if (result.outcome === 'wounded') {
    if (typeof SoundFX !== 'undefined' && SoundFX.playCannonHit) SoundFX.playCannonHit();
    showToast(t('toastWoundedEnemy', getSoldierName(result.unit)));
  } else {
    if (typeof SoundFX !== 'undefined' && SoundFX.playCannonMiss) SoundFX.playCannonMiss();
    showToast(t('toastMissEnemy'));
  }

  renderBattle();
  if (checkGameOver()) return;

  state.turn = 'ai';
  renderBattle();
  clearTimeout(state.aiTimer);
  state.aiTimer = setTimeout(handleAiShot, AI_RESPONSE_DELAY_MS);
}

function handleMyBattleCellClick(r, c, event) {
  if (state.phase !== 'battle' || state.turn !== 'player') return;

  if (state.activeMode === 'mine') {
    state.activeMode = 'shoot';
    closeUnitPopover();
    if (performEngineerMine(r, c)) {
      if (typeof SoundFX !== 'undefined' && SoundFX.playCardPlace) SoundFX.playCardPlace();
      renderBattle();
    }
    return;
  }

  if (state.selectedRanger) {
    const { r: fromR, c: fromC } = state.selectedRanger;
    if (fromR === r && fromC === c) {
      state.selectedRanger = null;
      state.activeMode = 'shoot';
      closeUnitPopover();
      renderBattle();
      return;
    }
    if (executeRangerMove(fromR, fromC, r, c)) {
      if (typeof SoundFX !== 'undefined' && SoundFX.playCardPlace) SoundFX.playCardPlace();
      renderBattle();
      checkGameOver();
    }
    return;
  }

  const cell = state.myBoard[r][c];
  if (!cell.soldier || cell.dead) {
    closeUnitPopover();
    renderBattle();
    return;
  }

  const unitId = cell.soldier.id;
  if (['engineer', 'scout', 'sniper', 'ranger'].includes(unitId)) {
    if (typeof SoundFX !== 'undefined' && SoundFX.playCardPick) SoundFX.playCardPick();
    showUnitPopover(r, c, event?.currentTarget || null, unitId);
  } else {
    closeUnitPopover();
    renderBattle();
  }
}

function handleAiShot() {
  if (state.phase !== 'battle') return;

  updateAiBotProjects();

  if (state.aiShotsLeft > 0) {
    const firedProject = tryFireReadyAiProject();
    if (!firedProject) {
      const target = getAiBotTarget(state.myBoard);
      if (target) {
        const [r, c] = target;
        state.aiShotsLeft--;
        const result = applyShotToBoard(state.myBoard, r, c);

        const hitMine = (state.mines || []).find(m => !m.triggered && m.r === r && m.c === c);
        if (hitMine) {
          hitMine.triggered = true;
          state.lastRevealedAiShot = { r, c };
        }

        if (result.outcome === 'killed') {
          state.aiScore += result.unit.points;
          if (typeof SoundFX !== 'undefined' && SoundFX.playCannonHit) SoundFX.playCannonHit();
          setTimeout(() => {
            if (typeof SoundFX !== 'undefined' && SoundFX.playScore) SoundFX.playScore();
          }, 140);
          showToast(
            hitMine
              ? `${t('toastMineTriggered')} ${t('toastAiHit', getSoldierName(result.unit), result.unit.points)}`
              : t('toastAiHit', getSoldierName(result.unit), result.unit.points)
          );
        } else if (result.outcome === 'wounded') {
          if (typeof SoundFX !== 'undefined' && SoundFX.playCannonHit) SoundFX.playCannonHit();
          showToast(
            hitMine
              ? `${t('toastMineTriggered')} ${t('toastAiWounded', getSoldierName(result.unit))}`
              : t('toastAiWounded', getSoldierName(result.unit))
          );
        } else {
          if (typeof SoundFX !== 'undefined' && SoundFX.playCannonMiss) SoundFX.playCannonMiss();
          showToast(hitMine ? `${t('toastMineTriggered')} ${t('toastAiMiss')}` : t('toastAiMiss'));
        }
      }
    }
  }

  renderBattle();
  if (checkGameOver()) return;

  tickJammers();
  tickTeamProjects();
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
  clearTimeout(state.aiTimer);
  closeUnitPopover();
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
  state.activeMode = 'shoot';
  state.selectedSniper = false;
  state.selectedUnitCell = null;
  state.scoutUsesLeft = cfg.scoutUses || 0;
  state.jamUsesLeft = cfg.jamUses || 0;
  state.rangerMovesLeft = cfg.rangerMoves || 0;
  state.jammers = [];
  state.mines = [];
  state.aiMines = [];
  state.selectedRanger = null;
  state.lastRevealedAiShot = null;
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
    turnsLeft: 3,
  });
  state.jamUsesLeft--;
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
  showToast(t('toastMinePlaced'));
  return true;
}

// =====================================================
//  Step 3B: Ranger Movement, General Sacrifice & Popover
// =====================================================
function canRangerMoveTo(board, fromR, fromC, toR, toC) {
  if (fromR === toR && fromC === toC) return false;
  if (state.rangerMovesLeft <= 0) return false;

  const fromCell = board[fromR][fromC];
  const toCell = board[toR][toC];
  if (!fromCell.soldier || fromCell.soldier.id !== 'ranger' || fromCell.dead) {
    return false;
  }

  if (toCell.shot || toCell.dead) return false;
  if (!toCell.soldier) return true;
  if (toCell.soldier.id === 'general' && !toCell.dead) return true;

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

  if (targetCell.soldier && targetCell.soldier.id === 'general') {
    const generalUnit = targetCell.soldier;
    const generalHp = targetCell.hp;
    const generalMaxHp = targetCell.maxHp;
    const generalWounded = targetCell.wounded;

    rangerCell.soldier = generalUnit;
    rangerCell.hp = generalHp;
    rangerCell.maxHp = generalMaxHp;
    rangerCell.wounded = generalWounded;
    rangerCell.dead = false;

    targetCell.soldier = rangerUnit;
    targetCell.hp = 0;
    targetCell.maxHp = rangerMaxHp;
    targetCell.wounded = false;
    targetCell.dead = true;
    targetCell.shot = true;

    state.rangerMovesLeft--;
    state.selectedRanger = null;
    state.activeMode = 'shoot';
    recalculateBoardHealth(board);
    showToast(t('toastRangerSacrificedForGeneral'));
    return true;
  }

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
  state.activeMode = 'shoot';
  recalculateBoardHealth(board);
  showToast(t('toastRangerMoved', state.rangerMovesLeft));
  return true;
}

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

document.addEventListener('click', (e) => {
  const pop = document.getElementById('unit-popover');
  if (!pop) return;
  if (!pop.contains(e.target) && !e.target.closest('#my-battle-board .cell')) {
    closeUnitPopover();
    if (state.phase === 'battle') renderBattle();
  }
});

// =====================================================
//  Step 4: Team Tactical Projects (Drone & Hypersonic Missile)
// =====================================================
const TACTICAL_PROJECTS = {
  dronePlus: {
    id: 'dronePlus',
    requiredUnits: ['sergeant', 'soldier'],
    turnsRequired: 2,
  },
  hypersonicMissile: {
    id: 'hypersonicMissile',
    requiredUnits: ['engineer', 'commander', 'lieutenant'],
    turnsRequired: 3,
  },
};

function initTeamProjectsState() {
  state.projects = {
    dronePlus: { active: false, turnsLeft: 0, ready: false },
    hypersonicMissile: { active: false, turnsLeft: 0, ready: false },
  };
  state.aiProjects = {
    dronePlus: { active: false, turnsLeft: 0, ready: false },
    hypersonicMissile: { active: false, turnsLeft: 0, ready: false },
  };
  state.armedProject = null;
}

function hasRequiredTeamUnits(board, unitIds) {
  return unitIds.every(unitId => hasUnitAlive(board, unitId));
}

function getProjectTitle(projectId) {
  if (projectId === 'dronePlus') {
    return currentLang === 'fa' ? 'پهپاد' : 'Drone';
  }
  if (projectId === 'hypersonicMissile') {
    return currentLang === 'fa' ? 'موشک هایپرسونیک' : 'Hypersonic Missile';
  }
  return projectId;
}

function startTeamProject(projectId) {
  const def = TACTICAL_PROJECTS[projectId];
  if (!def || !state.projects) return false;

  const proj = state.projects[projectId];
  if (!hasRequiredTeamUnits(state.myBoard, def.requiredUnits)) {
    showToast(t('toastProjectMissingUnits'));
    return false;
  }
  if (proj.active || proj.ready) {
    showToast(t('toastProjectAlreadyRunning'));
    return false;
  }

  proj.active = true;
  proj.turnsLeft = def.turnsRequired;
  proj.ready = false;
  showToast(t('toastProjectStarted', getProjectTitle(projectId), def.turnsRequired));
  return true;
}

function armTeamProject(projectId) {
  const def = TACTICAL_PROJECTS[projectId];
  const proj = state.projects?.[projectId];
  if (!def || !proj || !proj.ready) return false;

  if (!hasRequiredTeamUnits(state.myBoard, def.requiredUnits)) {
    state.projects[projectId] = { active: false, turnsLeft: 0, ready: false };
    state.armedProject = null;
    showToast(t('toastProjectMissingUnits'));
    return false;
  }

  state.armedProject = projectId;
  state.selectedRanger = null;
  state.selectedSniper = false;
  state.activeMode = 'shoot';
  closeUnitPopover();
  showToast(
    currentLang === 'fa'
      ? `${getProjectTitle(projectId)} مسلح شد؛ خانه هدف را روی زمین حریف انتخاب کن`
      : `${getProjectTitle(projectId)} armed; pick a target cell on enemy board`
  );
  renderBattle();
  return true;
}

function tickTeamProjects() {
  if (!state.projects) return;
  const isFa = currentLang === 'fa';

  Object.keys(TACTICAL_PROJECTS).forEach(projectId => {
    const def = TACTICAL_PROJECTS[projectId];
    const proj = state.projects[projectId];
    if (!proj || (!proj.active && !proj.ready)) return;

    if (!hasRequiredTeamUnits(state.myBoard, def.requiredUnits)) {
      proj.active = false;
      proj.turnsLeft = 0;
      proj.ready = false;
      if (state.armedProject === projectId) {
        state.armedProject = null;
      }
      showToast(
        isFa
          ? `پروژه «${getProjectTitle(projectId)}» به دلیل کشته شدن نیروی کلیدی لغو شد!`
          : `Project "${getProjectTitle(projectId)}" canceled because a required unit died!`
      );
      return;
    }

    if (proj.active && !proj.ready) {
      proj.turnsLeft = Math.max(0, proj.turnsLeft - 1);
      if (proj.turnsLeft === 0) {
        proj.active = false;
        proj.ready = true;
        showToast(
          isFa
            ? `پروژه «${getProjectTitle(projectId)}» آماده شلیک شد!`
            : `Project "${getProjectTitle(projectId)}" is ready to fire!`
        );
      }
    }
  });
}

function getStrikePlanForProject(board, projectId, r, c) {
  const size = board.length;
  const lethal = [];
  const wound = [];

  const pushIfValid = (list, nr, nc) => {
    if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
      list.push([nr, nc]);
    }
  };

  if (projectId === 'dronePlus') {
    pushIfValid(lethal, r, c);
    [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ].forEach(([dr, dc]) => pushIfValid(wound, r + dr, c + dc));
    return { lethal, wound };
  }

  if (projectId === 'hypersonicMissile') {
    [
      [0, 0],
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ].forEach(([dr, dc]) => pushIfValid(lethal, r + dr, c + dc));
    [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ].forEach(([dr, dc]) => pushIfValid(wound, r + dr, c + dc));
    return { lethal, wound };
  }

  pushIfValid(lethal, r, c);
  return { lethal, wound };
}

function applyLethalStrikeToCell(board, r, c) {
  const cell = board[r][c];
  if (!cell.soldier || cell.dead) {
    cell.shot = true;
    return { gained: 0, hit: false };
  }

  cell.shot = true;
  cell.hp = 0;
  cell.dead = true;
  cell.wounded = false;
  const killedUnit = cell.soldier;

  if (killedUnit.id === 'medic') {
    recalculateBoardHealth(board);
  }

  return { gained: killedUnit.points || 0, hit: true };
}

function applyWoundStrikeToCell(board, r, c) {
  const cell = board[r][c];
  if (!cell.soldier || cell.dead) {
    cell.shot = true;
    return { gained: 0, hit: false };
  }

  const res = applyShotToBoard(board, r, c);
  if (res.outcome === 'killed') {
    return { gained: res.unit.points || 0, hit: true };
  }
  return { gained: 0, hit: res.outcome === 'wounded' };
}

function fireArmedProjectAt(r, c) {
  const projectId = state.armedProject;
  if (!projectId || !state.projects?.[projectId]?.ready) return false;
  if (state.myShotsLeft <= 0) return false;

  const def = TACTICAL_PROJECTS[projectId];
  if (!hasRequiredTeamUnits(state.myBoard, def.requiredUnits)) {
    state.projects[projectId] = { active: false, turnsLeft: 0, ready: false };
    state.armedProject = null;
    showToast(t('toastProjectMissingUnits'));
    return false;
  }

  const plan = getStrikePlanForProject(state.aiBoard, projectId, r, c);

  state.myShotsLeft--;
  state.projects[projectId].ready = false;
  state.armedProject = null;

  let hitAny = false;
  let gainedScore = 0;

  plan.lethal.forEach(([tr, tc]) => {
    const out = applyLethalStrikeToCell(state.aiBoard, tr, tc);
    if (out.hit) hitAny = true;
    gainedScore += out.gained;
  });

  plan.wound.forEach(([tr, tc]) => {
    const out = applyWoundStrikeToCell(state.aiBoard, tr, tc);
    if (out.hit) hitAny = true;
    gainedScore += out.gained;
  });

  state.myScore += gainedScore;
  if (hitAny) {
    if (typeof SoundFX !== 'undefined' && SoundFX.playCannonHit) SoundFX.playCannonHit();
    if (gainedScore > 0) {
      setTimeout(() => {
        if (typeof SoundFX !== 'undefined' && SoundFX.playScore) SoundFX.playScore();
      }, 140);
    }
  } else if (typeof SoundFX !== 'undefined' && SoundFX.playCannonMiss) {
    SoundFX.playCannonMiss();
  }

  showToast(
    currentLang === 'fa'
      ? `${getProjectTitle(projectId)} شلیک شد! (+${gainedScore} امتیاز)`
      : `${getProjectTitle(projectId)} launched! (+${gainedScore} pts)`
  );

  renderBattle();
  if (checkGameOver()) return true;

  state.turn = 'ai';
  renderBattle();
  clearTimeout(state.aiTimer);
  state.aiTimer = setTimeout(handleAiShot, AI_RESPONSE_DELAY_MS);
  return true;
}

// =====================================================
//  Step 5: AI Bot Tactics & Fair Counterplay
// =====================================================
function getAiBotTarget(board) {
  const woundedTargets = [];
  const unexploredTargets = [];

  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[r].length; c++) {
      const cell = board[r][c];
      if (cell.dead) continue;
      if (cell.soldier && cell.wounded) {
        woundedTargets.push([r, c]);
      } else if (!cell.shot) {
        unexploredTargets.push([r, c]);
      }
    }
  }

  // اولویت با تمام کردن نیروهای نیم‌جانی است که در زمین زنده مانده‌اند
  if (woundedTargets.length > 0) {
    return woundedTargets[Math.floor(Math.random() * woundedTargets.length)];
  }
  if (unexploredTargets.length > 0) {
    return unexploredTargets[Math.floor(Math.random() * unexploredTargets.length)];
  }
  return null;
}

function updateAiBotProjects() {
  if (!state.aiProjects) return;

  Object.keys(TACTICAL_PROJECTS).forEach(projectId => {
    const def = TACTICAL_PROJECTS[projectId];
    const proj = state.aiProjects[projectId];
    if (!proj) return;

    if (!hasRequiredTeamUnits(state.aiBoard, def.requiredUnits)) {
      proj.active = false;
      proj.turnsLeft = 0;
      proj.ready = false;
      return;
    }

    if (!proj.active && !proj.ready && Math.random() < 0.35) {
      proj.active = true;
      proj.turnsLeft = def.turnsRequired;
      proj.ready = false;
      return;
    }

    if (proj.active && !proj.ready) {
      proj.turnsLeft = Math.max(0, proj.turnsLeft - 1);
      if (proj.turnsLeft === 0) {
        proj.active = false;
        proj.ready = true;
      }
    }
  });
}

function tryFireReadyAiProject() {
  if (!state.aiProjects || state.aiShotsLeft <= 0) return false;

  const readyId = ['hypersonicMissile', 'dronePlus'].find(
    id => state.aiProjects[id]?.ready && hasRequiredTeamUnits(state.aiBoard, TACTICAL_PROJECTS[id].requiredUnits)
  );
  if (!readyId) return false;

  const center = getAiBotTarget(state.myBoard);
  if (!center) return false;

  const [r, c] = center;
  const plan = getStrikePlanForProject(state.myBoard, readyId, r, c);

  state.aiShotsLeft--;
  state.aiProjects[readyId].ready = false;

  let gainedScore = 0;
  let hitAny = false;

  plan.lethal.forEach(([tr, tc]) => {
    const out = applyLethalStrikeToCell(state.myBoard, tr, tc);
    if (out.hit) hitAny = true;
    gainedScore += out.gained;
  });

  plan.wound.forEach(([tr, tc]) => {
    const out = applyWoundStrikeToCell(state.myBoard, tr, tc);
    if (out.hit) hitAny = true;
    gainedScore += out.gained;
  });

  state.aiScore += gainedScore;
  if (hitAny && typeof SoundFX !== 'undefined' && SoundFX.playCannonHit) {
    SoundFX.playCannonHit();
  } else if (typeof SoundFX !== 'undefined' && SoundFX.playCannonMiss) {
    SoundFX.playCannonMiss();
  }

  showToast(
    currentLang === 'fa'
      ? `حریف از «${getProjectTitle(readyId)}» استفاده کرد! (+${gainedScore} امتیاز برای حریف)`
      : `Enemy launched "${getProjectTitle(readyId)}"! (+${gainedScore} pts to enemy)`
  );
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