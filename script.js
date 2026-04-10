const rows = 10;
const cols = 10;
const mineCount = 10;
let grid = [];
let game = document.getElementById("game");
let resetButton = document.getElementById("reset");
let timerDisplay = document.getElementById("timer");

let gameOver = false;
let time = 0;
let timerInterval = null;
let timerStarted = false;

function startGame() {
  grid = [];
  game.innerHTML = "";
  gameOver = false;
  timerStarted = false;

  // Reset timer
  clearInterval(timerInterval);
  time = 0;
  timerDisplay.textContent = "0";

  // Create grid
  for (let r = 0; r < rows; r++) {
    let row = [];
    for (let c = 0; c < cols; c++) {
      let cell = document.createElement("div");
      cell.classList.add("cell");
      cell.dataset.row = r;
      cell.dataset.col = c;

      // Left click
      cell.addEventListener("click", revealCell);

      // Right click (flagging)
      cell.addEventListener("contextmenu", function (e) {
        e.preventDefault(); // prevent browser right-click menu
        toggleFlag(r, c);
      });

      game.appendChild(cell);
      row.push({ 
        element: cell, 
        mine: false, 
        revealed: false, 
        flagged: false, 
        count: 0 
      });
    }
    grid.push(row);
  }

  // Place mines
  let minesPlaced = 0;
  while (minesPlaced < mineCount) {
    let r = Math.floor(Math.random() * rows);
    let c = Math.floor(Math.random() * cols);
    if (!grid[r][c].mine) {
      grid[r][c].mine = true;
      minesPlaced++;
    }
  }

  // Calculate numbers
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!grid[r][c].mine) {
        let count = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            let nr = r + dr;
            let nc = c + dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
              if (grid[nr][nc].mine) count++;
            }
          }
        }
        grid[r][c].count = count;
      }
    }
  }
}

function startTimer() {
  if (!timerStarted) {
    timerStarted = true;
    timerInterval = setInterval(() => {
      if (!gameOver) {
        time++;
        timerDisplay.textContent = time;
      }
    }, 1000);
  }
}

function revealCell(e) {
  if (gameOver) return;
  startTimer(); // start timer on first click

  let r = parseInt(this.dataset.row);
  let c = parseInt(this.dataset.col);
  let cell = grid[r][c];

  if (cell.revealed || cell.flagged) return; // don't reveal flagged cells
  cell.revealed = true;
  cell.element.classList.add("revealed");

  if (cell.mine) {
    cell.element.classList.add("mine");
    alert(`💥 Game Over! Time: ${time}s`);
    revealAll();
    gameOver = true;
    clearInterval(timerInterval);
    return;
  }

  if (cell.count > 0) {
    cell.element.textContent = cell.count;
  } else {
    // Auto-reveal neighbors
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        let nr = r + dr;
        let nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
          if (!grid[nr][nc].revealed) {
            revealCell.call(grid[nr][nc].element);
          }
        }
      }
    }
  }

  checkWin();
}

function toggleFlag(r, c) {
  if (gameOver) return;
  startTimer(); // also start timer if first action is a flag

  let cell = grid[r][c];
  if (cell.revealed) return; // can't flag revealed cells

  if (!cell.flagged) {
    cell.flagged = true;
    cell.element.textContent = "🚩";
  } else {
    cell.flagged = false;
    cell.element.textContent = "";
  }

  checkWin();
}

function revealAll() {
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let cell = grid[r][c];
      if (cell.mine) {
        cell.element.classList.add("mine");
      } else {
        cell.element.classList.add("revealed");
        if (cell.count > 0) cell.element.textContent = cell.count;
      }
    }
  }
}

function checkWin() {
  let revealedCount = 0;
  let correctlyFlagged = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let cell = grid[r][c];
      if (cell.revealed && !cell.mine) {
        revealedCount++;
      }
      if (cell.flagged && cell.mine) {
        correctlyFlagged++;
      }
    }
  }

  // Win condition: all safe cells revealed OR all mines correctly flagged
  if (revealedCount === rows * cols - mineCount || correctlyFlagged === mineCount) {
    alert(`🎉 You Win! Time: ${time}s`);
    gameOver = true;
    clearInterval(timerInterval);
    revealAll();
  }
}

resetButton.addEventListener("click", startGame);

startGame();