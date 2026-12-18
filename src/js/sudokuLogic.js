import { DIFFICULTIES } from './boardData.js';

export function cloneBoard(board) {
    return board.map((row) => [...row]);
}

export function createEmptyBoard() {
    return Array.from({ length: 9 }, () => Array(9).fill(0));
}

// Checks if placing `num` at (row, col) respects Sudoku rules
export function isValidPlacement(board, row, col, num) {
    for (let i = 0; i < 9; i++) {
        if (board[row][i] === num || board[i][col] === num) {
            return false;
        }
    }

    const startRow = Math.floor(row / 3) * 3;
    const startCol = Math.floor(col / 3) * 3;

    for (let i = startRow; i < startRow + 3; i++) {
        for (let j = startCol; j < startCol + 3; j++) {
            if (board[i][j] === num) {
                return false;
            }
        }
    }

    return true;
}

// Returns a Set of "row-col" keys for all cells that violate Sudoku rules
export function findConflicts(board) {
    const conflicts = new Set();

    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            const value = board[row][col];
            if (value === 0) continue;

            board[row][col] = 0;
            if (!isValidPlacement(board, row, col, value)) {
                conflicts.add(`${row}-${col}`);
            }
            board[row][col] = value;
        }
    }

    return conflicts;
}

export function isValidBoard(board) {
    return findConflicts(board).size === 0;
}

export function isBoardComplete(board) {
    return board.every((row) => row.every((cell) => cell >= 1 && cell <= 9));
}

function shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// Backtracking solver (modifies board in place, returns true if solved)
export function solveSudoku(board, randomize = false) {
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            if (board[row][col] === 0) {
                const candidates = randomize
                    ? shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])
                    : [1, 2, 3, 4, 5, 6, 7, 8, 9];

                for (const num of candidates) {
                    if (isValidPlacement(board, row, col, num)) {
                        board[row][col] = num;
                        if (solveSudoku(board, randomize)) {
                            return true;
                        }
                        board[row][col] = 0; // Backtrack
                    }
                }
                return false;
            }
        }
    }
    return true;
}

// Generates a random valid puzzle based on difficulty
export function generateSudoku(difficulty = 'medium') {
    const solution = createEmptyBoard();
    solveSudoku(solution, true);

    const puzzle = cloneBoard(solution);
    const emptyCells = DIFFICULTIES[difficulty]?.emptyCells ?? 46;
    const positions = shuffle(
        Array.from({ length: 81 }, (_, idx) => [Math.floor(idx / 9), idx % 9])
    );

    let removed = 0;
    for (const [row, col] of positions) {
        if (removed >= emptyCells) break;
        puzzle[row][col] = 0;
        removed++;
    }

    return puzzle;
}