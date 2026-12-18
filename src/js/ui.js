export function formatTime(totalSeconds) {
  const hrs = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
  const mins = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  const secs = String(totalSeconds % 60).padStart(2, '0');
  return `${hrs}:${mins}:${secs}`;
}

export function renderBoard(container, board, fixedMask, onCellInput) {
  container.innerHTML = '';

  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      const input = document.createElement('input');
      input.type = 'text';
      input.inputMode = 'numeric';
      input.maxLength = 1;
      input.className = 'cell';
      input.dataset.row = row;
      input.dataset.col = col;
      input.setAttribute('aria-label', `Row ${row + 1}, Column ${col + 1}`);

      if (col === 2 || col === 5) input.classList.add('cell--border-right');
      if (row === 2 || row === 5) input.classList.add('cell--border-bottom');

      const value = board[row][col];
      if (value !== 0) input.value = String(value);

      if (fixedMask[row][col]) {
        input.readOnly = true;
        input.classList.add('cell--fixed');
      }

      input.addEventListener('input', (e) => {
        const sanitized = e.target.value.replace(/[^1-9]/g, '');
        e.target.value = sanitized;
        onCellInput(row, col, sanitized ? Number(sanitized) : 0, e.target);
      });

      container.appendChild(input);
    }
  }
}

export function updateConflictsUI(container, conflicts) {
  const cells = container.querySelectorAll('.cell');
  cells.forEach((cell) => {
    const key = `${cell.dataset.row}-${cell.dataset.col}`;
    cell.classList.toggle('cell--invalid', conflicts.has(key));
  });
}

export function applySolvedBoardUI(container, solvedBoard, fixedMask) {
  const cells = container.querySelectorAll('.cell');
  cells.forEach((cell) => {
    const row = Number(cell.dataset.row);
    const col = Number(cell.dataset.col);
    cell.value = String(solvedBoard[row][col]);
    cell.classList.remove('cell--invalid', 'cell--hint');
    if (!fixedMask[row][col]) {
      cell.classList.add('cell--solved');
    }
  });
}

export function setMessage(el, text, type = 'info') {
  el.textContent = text;
  el.className = text ? `status status--${type}` : 'status';
}