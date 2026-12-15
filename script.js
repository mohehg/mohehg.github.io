const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const TILE_SIZE = 50;
const COLS = canvas.width / TILE_SIZE;
const ROWS = canvas.height / TILE_SIZE;

let grid = [];
let greenCount = 0;
const totalTiles = COLS * ROWS;
let gameWon = false;
let gameStartTime = 0;
let completionTime = 0;

const player = {
  col: 0,
  row: 0,
  color: "#3498db"
};

function initWorld() {
  grid = [];
  greenCount = 0;
  gameWon = false;
  gameStartTime = performance.now();
  completionTime = 0;
  player.col = 0;
  player.row = 0;

  for (let r = 0; r < ROWS; r++) {
    let row = [];
    for (let c = 0; c < COLS; c++) {
      row.push(Math.random() < 0.2 ? 2 : 0);
    }
    grid.push(row);
  }

  grid[0][0] = 1;
  greenCount = 1;
}

window.addEventListener("keydown", (e) => {
  if (gameWon && e.key === "r") {
    initWorld();
    return;
  }
  if (gameWon) return;

  let nextCol = player.col;
  let nextRow = player.row;

  if (e.key === "ArrowUp" || e.key === "w") nextRow--;
  if (e.key === "ArrowDown" || e.key === "s") nextRow++;
  if (e.key === "ArrowLeft" || e.key === "a") nextCol--;
  if (e.key === "ArrowRight" || e.key === "d") nextCol++;

  // Keep player inside the map boundaries
  if (nextCol >= 0 && nextCol < COLS && nextRow >= 0 && nextRow < ROWS) {
    player.col = nextCol;
    player.row = nextRow;
    interactWithTile(player.row, player.col);
  }
});

function interactWithTile(r, c) {
  if (grid[r][c] === 2) {
    grid[r][c] = 0;
  } else if (grid[r][c] === 0) {
    grid[r][c] = 1;
    greenCount++;

    if (greenCount === totalTiles) {
      gameWon = true;
      completionTime = performance.now() - gameStartTime;
    }
  }
}

function formatTime(milliseconds) {
  const centiseconds = Math.floor(milliseconds / 10);
  const minutes = Math.floor(centiseconds / 6000);
  const seconds = Math.floor((centiseconds % 6000) / 100);
  const hundredths = centiseconds % 100;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(hundredths).padStart(2, "0")}`;
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // 1. Draw Grid Tiles
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const x = c * TILE_SIZE;
      const y = r * TILE_SIZE;
      const tileType = grid[r][c];

      if (tileType === 0) {
        ctx.fillStyle = "#7f6044";
      } else if (tileType === 1) {
        ctx.fillStyle = "#2ecc71";
      } else if (tileType === 2) {
        ctx.fillStyle = "#576574";
      }

      ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
      ctx.strokeStyle = "rgba(0,0,0,0.15)";
      ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);

      if (tileType === 1) {
        ctx.fillStyle = "#27ae60";
        ctx.beginPath();
        ctx.arc(x + 25, y + 25, 10, 0, Math.PI * 2);
        ctx.fill();
      }

      if (tileType === 2) {
        ctx.fillStyle = "#ff6b6b";
        ctx.fillRect(x + 15, y + 15, 20, 20);
      }
    }
  }

  const px = player.col * TILE_SIZE + TILE_SIZE / 2;
  const py = player.row * TILE_SIZE + TILE_SIZE / 2;
  ctx.fillStyle = player.color;
  ctx.beginPath();
  ctx.arc(px, py, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "white";
  ctx.lineWidth = 3;
  ctx.stroke();

  const percentage = Math.floor((greenCount / totalTiles) * 100);
  ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
  ctx.fillRect(10, 10, 390, 35);
  ctx.fillStyle = "white";
  ctx.font = "bold 18px sans-serif";
  ctx.fillText(`World Restored: ${percentage}%`, 20, 33);
  const elapsedTime = gameWon ? completionTime : performance.now() - gameStartTime;
  ctx.fillText(`Time: ${formatTime(elapsedTime)}`, 245, 33);

  if (gameWon) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#2ecc71";
    ctx.font = "bold 40px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("WORLD RESTORED!", canvas.width / 2, canvas.height / 2 - 15);

    ctx.fillStyle = "white";
    ctx.font = "20px sans-serif";
    ctx.fillText(`Your time: ${formatTime(completionTime)}`, canvas.width / 2, canvas.height / 2 + 20);
    ctx.fillText("Press 'R' to play again", canvas.width / 2, canvas.height / 2 + 50);
    ctx.textAlign = "left";
  }

  requestAnimationFrame(draw);
}

initWorld();
draw();
