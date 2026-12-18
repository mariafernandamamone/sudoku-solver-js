const STATE_KEY = 'sudokuSolverState';
const BEST_TIMES_KEY = 'sudokuSolverBestTimes';

export function saveGameState(state) {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
}

export function loadGameState() {
    try {
        const raw = localStorage.getItem(STATE_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export function loadBestTimes() {
    try {
        const raw = localStorage.getItem(BEST_TIMES_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
}

export function saveBestTime(difficulty, seconds) {
    const times = loadBestTimes();
    if (times[difficulty] === undefined || seconds < times[difficulty]) {
        times[difficulty] = seconds;
        localStorage.setItem(BEST_TIMES_KEY, JSON.stringify(times));
        return true;
    }
    return false;
}