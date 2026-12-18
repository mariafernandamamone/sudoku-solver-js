import '../styles/main.scss';
import { CLASSIC_BOARD, DIFFICULTIES } from './boardData.js';
import {
  cloneBoard,
  createEmptyBoard,
  findConflicts,
  generateSudoku,
  isBoardComplete,
  isValidBoard,
  solveSudoku,
} from './sudokuLogic.js';
import {
  loadBestTimes,
  loadGameState,
  saveBestTime,
  saveGameState,
} from './storage.js';
import {
  applySolvedBoardUI,
  formatTime,
  renderBoard,
  setMessage,
  updateConflictsUI,
} from './ui.js';

const boardEl = document.getElementById('sudoku-board');
const statusEl = document.getElementById('status-message');
const difficultySelect = document.getElementById('difficulty-select');
const timerEl = document.getElementById('timer');
const bestLabelEl = document.getElementById('best-label');
const bestTimeEl = document.getElementById('best-time');

let initialBoard = [];
let currentBoard = [];
let fixedMask = [];
let difficulty = 'medium';
let seconds = 0;
let timerInterval = null;

function buildFixedMask(board) {
  return board.map((row) => row.map((val) => val !== 0));
}

function startTimer() {
  stopTimer();
  timerEl.textContent = formatTime(seconds);
  timerInterval = setInterval(() => {
    seconds++;
    timerEl.textContent = formatTime(seconds);
    persistState();
  }, 1000);
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function updateBestTimeDisplay() {
  const times = loadBestTimes();
  bestLabelEl.textContent = DIFFICULTIES[difficulty]?.label ?? 'Custom';
  bestTimeEl.textContent =
    times[difficulty] !== undefined ? formatTime(times[difficulty]) : '--:--:--';
}

function persistState() {
  saveGameState({
    initialBoard,
    currentBoard,
    fixedMask,
    difficulty,
    seconds,
  });
}

function loadPuzzle(board, selectedDifficulty, resetTimer = true) {
  difficulty = selectedDifficulty;
  difficultySelect.value = selectedDifficulty;
  initialBoard = cloneBoard(board);
  currentBoard = cloneBoard(board);
  fixedMask = buildFixedMask(board);

  if (resetTimer) seconds = 0;

  renderBoard(boardEl, currentBoard, fixedMask, handleCellInput);
  updateConflictsUI(boardEl, findConflicts(currentBoard));
  updateBestTimeDisplay();
  startTimer();
  persistState();
}

function handleCellInput(row, col, value, cellEl) {
  currentBoard[row][col] = value;
  cellEl.classList.remove('cell--solved', 'cell--hint');

  const conflicts = findConflicts(currentBoard);
  updateConflictsUI(boardEl, conflicts);
  persistState();

  if (conflicts.size > 0) {
    setMessage(statusEl, 'Duplicate numbers found in a row, column, or 3x3 box.', 'error');
    return;
  }

  if (isBoardComplete(currentBoard)) {
    stopTimer();
    const isNewRecord = saveBestTime(difficulty, seconds);
    updateBestTimeDisplay();
    setMessage(
      statusEl,
      isNewRecord
        ? `You won in ${formatTime(seconds)}! New best time!`
        : `Congratulations! You completed the Sudoku in ${formatTime(seconds)}.`,
      'success'
    );
  } else {
    setMessage(statusEl, '', 'info');
  }
}

// Button handlers
document.getElementById('btn-new').addEventListener('click', () => {
  const selected = difficultySelect.value;
  const puzzle =
    selected === 'classic' ? cloneBoard(CLASSIC_BOARD) : generateSudoku(selected);
  loadPuzzle(puzzle, selected, true);
  setMessage(statusEl, `New ${DIFFICULTIES[selected].label} board ready.`, 'info');
});

document.getElementById('btn-solve').addEventListener('click', () => {
  if (!isValidBoard(currentBoard)) {
    updateConflictsUI(boardEl, findConflicts(currentBoard));
    setMessage(statusEl, 'The current board has conflicts. Fix them before solving.', 'error');
    return;
  }

  const copy = cloneBoard(currentBoard);
  if (solveSudoku(copy)) {
    currentBoard = copy;
    applySolvedBoardUI(boardEl, currentBoard, fixedMask);
    stopTimer();
    persistState();
    setMessage(statusEl, 'Sudoku solved with backtracking!', 'success');
  } else {
    setMessage(statusEl, 'This board does not have a valid solution.', 'error');
  }
});

document.getElementById('btn-check').addEventListener('click', () => {
  const conflicts = findConflicts(currentBoard);
  updateConflictsUI(boardEl, conflicts);

  if (conflicts.size > 0) {
    setMessage(statusEl, 'Errors are highlighted in red. Check rows, columns, and boxes.', 'error');
  } else if (isBoardComplete(currentBoard)) {
    stopTimer();
    setMessage(statusEl, `All correct! You completed the Sudoku in ${formatTime(seconds)}.`, 'success');
  } else {
    setMessage(statusEl, 'Looking good! No conflicts found so far.', 'info');
  }
});

document.getElementById('btn-hint').addEventListener('click', () => {
  if (!isValidBoard(currentBoard)) {
    setMessage(statusEl, 'Fix conflicts first to get a hint.', 'error');
    return;
  }

  const solved = cloneBoard(currentBoard);
  if (!solveSudoku(solved)) {
    setMessage(statusEl, 'Could not calculate a hint because the board has no solution.', 'error');
    return;
  }

  const emptyCells = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (currentBoard[r][c] === 0) emptyCells.push([r, c]);
    }
  }

  if (emptyCells.length === 0) {
    setMessage(statusEl, 'The board is already complete!', 'success');
    return;
  }

  const [row, col] = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  currentBoard[row][col] = solved[row][col];

  const input = boardEl.querySelector(`[data-row="${row}"][data-col="${col}"]`);
  if (input) {
    input.value = String(solved[row][col]);
    input.classList.add('cell--hint');
  }

  persistState();
  setMessage(statusEl, `Hint placed at row ${row + 1}, column ${col + 1}.`, 'info');
});

document.getElementById('btn-reset').addEventListener('click', () => {
  currentBoard = cloneBoard(initialBoard);
  seconds = 0;
  renderBoard(boardEl, currentBoard, fixedMask, handleCellInput);
  updateConflictsUI(boardEl, findConflicts(currentBoard));
  startTimer();
  persistState();
  setMessage(statusEl, 'Board reset.', 'info');
});

document.getElementById('btn-clear').addEventListener('click', () => {
  const empty = createEmptyBoard();
  loadPuzzle(empty, difficultySelect.value, true);
  setMessage(statusEl, 'Custom board mode: enter your numbers and click Solve.', 'info');
});

// Initialize app (restore saved session or load classic board)
function init() {
  const saved = loadGameState();
  if (saved && Array.isArray(saved.currentBoard) && saved.currentBoard.length === 9) {
    initialBoard = saved.initialBoard;
    currentBoard = saved.currentBoard;
    fixedMask = saved.fixedMask;
    difficulty = saved.difficulty || 'classic';
    seconds = saved.seconds || 0;
    difficultySelect.value = difficulty;

    renderBoard(boardEl, currentBoard, fixedMask, handleCellInput);
    updateConflictsUI(boardEl, findConflicts(currentBoard));
    updateBestTimeDisplay();
    startTimer();
    setMessage(statusEl, 'Previous session restored.', 'info');
  } else {
    loadPuzzle(CLASSIC_BOARD, 'classic', true);
    setMessage(statusEl, 'Classic board loaded. Good luck!', 'info');
  }
}

init();