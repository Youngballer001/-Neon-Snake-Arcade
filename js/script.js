const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const lengthEl = document.getElementById("length");
const bestEl = document.getElementById("best");
const overlay = document.getElementById("gameOverlay");
const overlayEyebrow = document.getElementById("overlayEyebrow");
const overlayTitle = document.getElementById("overlayTitle");
const overlayMessage = document.getElementById("overlayMessage");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const pauseText = document.getElementById("pauseText");
const pauseIcon = pauseBtn.querySelector(".pause-icon");
const restartBtn = document.getElementById("restartBtn");

const GRID_SIZE = 20;
const CELL_SIZE = canvas.width / GRID_SIZE;
const speeds = { easy: 180, normal: 120, hard: 75 };
const points = { easy: 10, normal: 15, hard: 20 };

let snake;
let food;
let direction;
let nextDirection;
let score;
let difficulty = "normal";
let gameTimer = null;
let state = "idle";
let touchStart = null;
let best = Number(localStorage.getItem("neonSnakeBest") || 0);

bestEl.textContent = formatNumber(best);

function formatNumber(value) {
  return String(value).padStart(3, "0");
}

function resetGame(startImmediately = true) {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 }
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  placeFood();
  updateStats();
  draw();

  if (startImmediately) {
    startGame();
  } else {
    state = "idle";
    showOverlay("READY?", "START GAME", "Choose your difficulty, then press start.");
  }
}

function placeFood() {
  do {
    food = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE)
    };
  } while (snake && snake.some(segment => segment.x === food.x && segment.y === food.y));
}

function startGame() {
  clearInterval(gameTimer);
  state = "running";
  overlay.classList.add("hidden");
  pauseText.textContent = "PAUSE";
  pauseIcon.classList.remove("playing");
  gameTimer = setInterval(tick, speeds[difficulty]);
}

function pauseGame() {
  if (state === "running") {
    clearInterval(gameTimer);
    state = "paused";
    pauseText.textContent = "RESUME";
    pauseIcon.classList.add("playing");
    showOverlay("GAME PAUSED", "TAKE A BREATH", "Press resume or P to continue.");
  } else if (state === "paused") {
    state = "running";
    overlay.classList.add("hidden");
    pauseText.textContent = "PAUSE";
    pauseIcon.classList.remove("playing");
    gameTimer = setInterval(tick, speeds[difficulty]);
  }
}

function showOverlay(eyebrow, title, message) {
  overlayEyebrow.textContent = eyebrow;
  overlayTitle.textContent = title;
  overlayMessage.textContent = message;
  startBtn.textContent = state === "paused" ? "RESUME" : "START";
  overlay.classList.remove("hidden");
}

function endGame() {
  clearInterval(gameTimer);
  state = "gameover";
  pauseText.textContent = "PAUSE";
  pauseIcon.classList.remove("playing");

  if (score > best) {
    best = score;
    localStorage.setItem("neonSnakeBest", String(best));
    bestEl.textContent = formatNumber(best);
  }

  showOverlay("GAME OVER", "TRY AGAIN?", `Final score: ${score} · Length: ${snake.length}`);
  startBtn.textContent = "RESTART";
}

function tick() {
  direction = nextDirection;
  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  const hitsBody = snake.some((segment, index) =>
    index !== snake.length - 1 &&
    segment.x === head.x &&
    segment.y === head.y
  );
  if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE || hitsBody) {
    endGame();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += points[difficulty];
    placeFood();
    updateStats();
  } else {
    snake.pop();
  }

  draw();
}

function updateStats() {
  scoreEl.textContent = formatNumber(score);
  lengthEl.textContent = formatNumber(snake.length);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#090818";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "rgba(82, 65, 121, 0.16)";
  ctx.lineWidth = 1;
  for (let i = 1; i < GRID_SIZE; i++) {
    const pos = i * CELL_SIZE + 0.5;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(canvas.width, pos);
    ctx.stroke();
  }

  ctx.save();
  ctx.shadowColor = "#ff38a8";
  ctx.shadowBlur = 18;
  ctx.fillStyle = "#ff38a8";
  ctx.beginPath();
  ctx.arc(
    food.x * CELL_SIZE + CELL_SIZE / 2,
    food.y * CELL_SIZE + CELL_SIZE / 2,
    CELL_SIZE * 0.28,
    0,
    Math.PI * 2
  );
  ctx.fill();
  ctx.restore();

  snake.forEach((segment, index) => {
    const inset = index === 0 ? 2 : 3;
    const x = segment.x * CELL_SIZE + inset;
    const y = segment.y * CELL_SIZE + inset;
    const size = CELL_SIZE - inset * 2;
    ctx.save();
    ctx.shadowColor = index === 0 ? "#21efff" : "#26a7cf";
    ctx.shadowBlur = index === 0 ? 16 : 8;
    ctx.fillStyle = index === 0 ? "#6ff6ff" : "#22c4dc";
    ctx.fillRect(x, y, size, size);
    ctx.restore();

    if (index === 0) {
      ctx.fillStyle = "#09202a";
      const eyeSize = 3;
      const forwardX = direction.x;
      const forwardY = direction.y;
      ctx.fillRect(
        x + size * 0.55 + forwardX * size * 0.18,
        y + size * 0.28 + forwardY * size * 0.18,
        eyeSize,
        eyeSize
      );
      ctx.fillRect(
        x + size * 0.55 - forwardY * size * 0.32,
        y + size * 0.28 + forwardX * size * 0.32,
        eyeSize,
        eyeSize
      );
    }
  });
}

function setDirection(newDirection) {
  if (state === "idle" || state === "gameover") return;
  if (direction.x + newDirection.x === 0 && direction.y + newDirection.y === 0) return;
  nextDirection = newDirection;
}

document.querySelectorAll(".difficulty").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".difficulty").forEach(item => {
      item.classList.remove("active");
      item.setAttribute("aria-checked", "false");
    });
    button.classList.add("active");
    button.setAttribute("aria-checked", "true");
    difficulty = button.dataset.difficulty;

    if (state === "running") {
      clearInterval(gameTimer);
      gameTimer = setInterval(tick, speeds[difficulty]);
    }
  });
});

document.querySelectorAll(".dpad").forEach(button => {
  button.addEventListener("click", () => {
    const directions = {
      up: { x: 0, y: -1 },
      down: { x: 0, y: 1 },
      left: { x: -1, y: 0 },
      right: { x: 1, y: 0 }
    };
    setDirection(directions[button.dataset.direction]);
  });
});

window.addEventListener("keydown", event => {
  const key = event.key.toLowerCase();
  const directions = {
    w: { x: 0, y: -1 },
    arrowup: { x: 0, y: -1 },
    s: { x: 0, y: 1 },
    arrowdown: { x: 0, y: 1 },
    a: { x: -1, y: 0 },
    arrowleft: { x: -1, y: 0 },
    d: { x: 1, y: 0 },
    arrowright: { x: 1, y: 0 }
  };

  if (directions[key]) {
    event.preventDefault();
    setDirection(directions[key]);
  } else if (key === "p" || key === " ") {
    event.preventDefault();
    pauseGame();
  } else if (key === "r") {
    resetGame(true);
  }
});

startBtn.addEventListener("click", () => {
  if (state === "paused") {
    pauseGame();
  } else {
    resetGame(true);
  }
});

pauseBtn.addEventListener("click", () => {
  if (state === "idle" || state === "gameover") {
    resetGame(true);
  } else {
    pauseGame();
  }
});

restartBtn.addEventListener("click", () => resetGame(true));

canvas.addEventListener("touchstart", event => {
  const touch = event.changedTouches[0];
  touchStart = { x: touch.clientX, y: touch.clientY };
}, { passive: true });

canvas.addEventListener("touchend", event => {
  if (!touchStart) return;
  const touch = event.changedTouches[0];
  const dx = touch.clientX - touchStart.x;
  const dy = touch.clientY - touchStart.y;
  touchStart = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
  setDirection(Math.abs(dx) > Math.abs(dy)
    ? { x: Math.sign(dx), y: 0 }
    : { x: 0, y: Math.sign(dy) });
}, { passive: true });

resetGame(false);