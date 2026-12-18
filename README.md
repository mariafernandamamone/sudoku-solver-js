# Sudoku Solver

Interactive Sudoku game and solver built with **Vanilla JavaScript**, **Vite**, and **Sass**, featuring a backtracking algorithm, difficulty levels, real-time validation, timer, and `localStorage` persistence.

[![Sudoku Solver Preview](./public/sudoku-preview.webp)](https://mariafernandamamone.github.io/sudoku-solver-js/)

**[Live Demo](https://mariafernandamamone.github.io/sudoku-solver-js/)**

## Features

- **Preloaded & Random Boards:** Play the classic example board or generate random Easy, Medium, and Hard puzzles.
- **Backtracking Solver:** Automatically solves any valid Sudoku puzzle step by step.
- **Real-Time Validation:** Highlights duplicate numbers across rows, columns, and 3x3 boxes.
- **Custom Mode:** Clear the board to enter your own Sudoku and solve it.
- **Hints & Check:** Reveal a single valid cell or verify your current progress.
- **Timer & Best Times:** Tracks solving time (`HH:MM:SS`) and saves your best record per difficulty in `localStorage`.
- **Session Persistence:** Automatically restores your active game after reloading the page.

## Tech Stack

- HTML5
- Sass (SCSS)
- Vanilla JavaScript (ES6+)
- Vite

## Run Locally

```bash
git clone [https://github.com/mariafernandamamone/sudoku-solver-js.git](https://github.com/mariafernandamamone/sudoku-solver-js.git)
cd sudoku-solver-js
npm install
npm run dev
```

## Author
Developed by María Fernanda Mamone.