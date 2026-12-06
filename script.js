const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const overlay = document.getElementById("gameOverlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayText = document.getElementById("overlayText");
const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");

const gridSize = 20;
const cellSize = canvas.width / gridSize;

let snake;
let apples = [];
let bombs = [];
let direction;
let nextDirection;
let score;
let gameTimer;
let appleTimer;
let bombTimer;
let isRunning = false;

function resetGame() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  scoreElement.textContent = score;
  apples = [];
  bombs = [];
  spawnApple();
  draw();
}

function spawnApple() {
  let apple;

  do {
    apple = {
      x: Math.floor(Math.random() * gridSize),
      y: Math.floor(Math.random() * gridSize),
    };
  } while (
    snake.some((segment) => segment.x === apple.x && segment.y === apple.y) ||
    apples.some((item) => item.x === apple.x && item.y === apple.y) ||
    bombs.some((item) => item.x === apple.x && item.y === apple.y)
  );

  apples.push(apple);
}

function spawnBomb() {
  let bomb;

  do {
    bomb = {
      x: Math.floor(Math.random() * gridSize),
      y: Math.floor(Math.random() * gridSize),
    };
  } while (
    snake.some((segment) => segment.x === bomb.x && segment.y === bomb.y) ||
    apples.some((item) => item.x === bomb.x && item.y === bomb.y) ||
    bombs.some((item) => item.x === bomb.x && item.y === bomb.y)
  );

  bombs.push(bomb);
}

function startGame() {
  clearInterval(gameTimer);
  clearInterval(appleTimer);
  clearInterval(bombTimer);
  resetGame();
  isRunning = true;
  overlay.classList.add("hidden");
  gameTimer = setInterval(gameLoop, 140);
  appleTimer = setInterval(spawnApple, 3000);
  bombTimer = setInterval(spawnBomb, 8000);
}

function gameLoop() {
  direction = nextDirection;
  const head = snake[0];
  const newHead = {
    x: (head.x + direction.x + gridSize) % gridSize,
    y: (head.y + direction.y + gridSize) % gridSize,
  };

  const hitSelf = snake.some(
    (segment) => segment.x === newHead.x && segment.y === newHead.y,
  );

  if (hitSelf) {
    endGame();
    return;
  }

  const bombIndex = bombs.findIndex(
    (bomb) => bomb.x === newHead.x && bomb.y === newHead.y,
  );

  if (bombIndex !== -1) {
    const remainingLength = Math.max(0, snake.length - 2);

    if (remainingLength === 0) {
      snake = [];
    } else {
      snake = [newHead, ...snake.slice(0, remainingLength - 1)];
    }

    bombs.splice(bombIndex, 1);

    if (snake.length === 0) {
      endGame();
      return;
    }
  } else {
    snake.unshift(newHead);

    const appleIndex = apples.findIndex(
      (apple) => apple.x === newHead.x && apple.y === newHead.y,
    );

    if (appleIndex !== -1) {
      score += 10;
      scoreElement.textContent = score;
      apples.splice(appleIndex, 1);

      if (score >= 450) {
        endGame(true);
        return;
      }
    } else {
      snake.pop();
    }
  }

  draw();
}

function endGame(hasWon = false) {
  clearInterval(gameTimer);
  clearInterval(appleTimer);
  clearInterval(bombTimer);
  isRunning = false;

  if (hasWon) {
    overlayTitle.textContent = "მოიგე!";
    overlayText.textContent = `შენი ქულა: ${score}`;
  } else {
    overlayTitle.textContent = "თამაში დასრულდა";
    overlayText.textContent = `შენი ქულა: ${score}`;
  }

  startButton.textContent = "კვლავ ცდა";
  overlay.classList.remove("hidden");
}

function draw() {
  ctx.fillStyle = "#e9edce";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "rgba(35, 107, 71, 0.08)";
  ctx.lineWidth = 1;
  for (let i = 1; i < gridSize; i++) {
    ctx.beginPath();
    ctx.moveTo(i * cellSize, 0);
    ctx.lineTo(i * cellSize, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * cellSize);
    ctx.lineTo(canvas.width, i * cellSize);
    ctx.stroke();
  }

  apples.forEach((apple) => drawApple(apple.x, apple.y));
  bombs.forEach((bomb) => drawBomb(bomb.x, bomb.y));

  drawSnake();
}

function drawSnake() {
  if (snake.length === 0) return;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.shadowColor = "rgba(24, 70, 42, 0.28)";
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 3;

  ctx.beginPath();
  let previousSegment = null;

  for (let i = snake.length - 1; i >= 0; i--) {
    const segment = snake[i];
    const x = segment.x * cellSize + cellSize / 2;
    const y = segment.y * cellSize + cellSize / 2;

    const wrapsAcrossEdge =
      previousSegment &&
      (Math.abs(segment.x - previousSegment.x) > 1 ||
        Math.abs(segment.y - previousSegment.y) > 1);

    if (!previousSegment || wrapsAcrossEdge) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }

    previousSegment = segment;
  }
  ctx.strokeStyle = "#397f4a";
  ctx.lineWidth = cellSize * 0.78;
  ctx.stroke();

  ctx.shadowColor = "transparent";
  snake
    .slice(1)
    .reverse()
    .forEach((segment) => {
      const cx = segment.x * cellSize + cellSize / 2;
      const cy = segment.y * cellSize + cellSize / 2;

      ctx.fillStyle = "rgba(145, 190, 91, 0.48)";
      ctx.beginPath();
      ctx.ellipse(cx, cy - 3, 5.5, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(25, 91, 51, 0.24)";
      ctx.beginPath();
      ctx.arc(cx - 4, cy + 4, 2.3, 0, Math.PI * 2);
      ctx.arc(cx + 4, cy + 4, 2.3, 0, Math.PI * 2);
      ctx.fill();
    });

  drawRealisticHead(snake[0]);
  ctx.restore();
}

function drawRealisticHead(head) {
  const cx = head.x * cellSize + cellSize / 2;
  const cy = head.y * cellSize + cellSize / 2;
  const angle = Math.atan2(direction.y, direction.x);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  const gradient = ctx.createRadialGradient(-4, -5, 2, 0, 0, 13);
  gradient.addColorStop(0, "#86b85c");
  gradient.addColorStop(0.55, "#4a9651");
  gradient.addColorStop(1, "#27643c");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.ellipse(2, 0, 12.5, 10.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#e9efcf";
  ctx.beginPath();
  ctx.ellipse(8, -5.5, 3.2, 3.7, 0, 0, Math.PI * 2);
  ctx.ellipse(8, 5.5, 3.2, 3.7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#17251d";
  ctx.beginPath();
  ctx.arc(9, -5.5, 1.45, 0, Math.PI * 2);
  ctx.arc(9, 5.5, 1.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#8d2f35";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(13, 0);
  ctx.lineTo(16, 0);
  ctx.moveTo(16, 0);
  ctx.lineTo(18, -2);
  ctx.moveTo(16, 0);
  ctx.lineTo(18, 2);
  ctx.stroke();

  ctx.restore();
}

function drawApple(x, y) {
  const centerX = x * cellSize + cellSize / 2;
  const centerY = y * cellSize + cellSize / 2;

  ctx.fillStyle = "#d94a3a";
  ctx.beginPath();
  ctx.arc(centerX - 4, centerY + 2, 8, 0, Math.PI * 2);
  ctx.arc(centerX + 4, centerY + 2, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#65462c";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(centerX, centerY - 5);
  ctx.lineTo(centerX + 2, centerY - 13);
  ctx.stroke();

  ctx.fillStyle = "#68a84b";
  ctx.beginPath();
  ctx.ellipse(centerX + 7, centerY - 12, 6, 3, -0.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawBomb(x, y) {
  const centerX = x * cellSize + cellSize / 2;
  const centerY = y * cellSize + cellSize / 2;

  ctx.fillStyle = "#2f3533";
  ctx.beginPath();
  ctx.arc(centerX, centerY + 2, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#f0ad35";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(centerX + 5, centerY - 7);
  ctx.quadraticCurveTo(centerX + 10, centerY - 12, centerX + 12, centerY - 14);
  ctx.stroke();

  ctx.fillStyle = "#ffb703";
  ctx.beginPath();
  ctx.arc(centerX + 12, centerY - 14, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawEyes(head) {
  const cx = head.x * cellSize + cellSize / 2;
  const cy = head.y * cellSize + cellSize / 2;
  ctx.fillStyle = "#fff";

  let eye1;
  let eye2;
  if (direction.x !== 0) {
    const forward = direction.x > 0 ? 5 : -5;
    eye1 = { x: cx + forward, y: cy - 5 };
    eye2 = { x: cx + forward, y: cy + 5 };
  } else {
    const forward = direction.y > 0 ? 5 : -5;
    eye1 = { x: cx - 5, y: cy + forward };
    eye2 = { x: cx + 5, y: cy + forward };
  }

  [eye1, eye2].forEach((eye) => {
    ctx.beginPath();
    ctx.arc(eye.x, eye.y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  });
}

function changeDirection(next) {
  if (!isRunning) return;

  const moves = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };

  const proposed = moves[next];
  if (proposed.x === -direction.x && proposed.y === -direction.y) return;
  nextDirection = proposed;
}

const keyDirections = {
  ArrowUp: "up",
  KeyW: "up",
  w: "up",
  W: "up",
  ArrowDown: "down",
  KeyS: "down",
  s: "down",
  S: "down",
  ArrowLeft: "left",
  KeyA: "left",
  a: "left",
  A: "left",
  ArrowRight: "right",
  KeyD: "right",
  d: "right",
  D: "right",
};

window.addEventListener("keydown", (event) => {
  const control = keyDirections[event.code] || keyDirections[event.key];

  if (control) {
    event.preventDefault();

    if (!isRunning) {
      startGame();
    }

    changeDirection(control);
  }

  if (event.key === " " && !isRunning) {
    event.preventDefault();
    startGame();
  }
});

document.querySelectorAll(".control").forEach((button) => {
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    changeDirection(button.dataset.direction);
  });
});

restartButton.addEventListener("click", startGame);
startButton.addEventListener("click", startGame);
resetGame();
