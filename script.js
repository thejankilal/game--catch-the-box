const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const startBtn = document.getElementById('startBtn');

const W = canvas.width, H = canvas.height;

let paddle, boxes, keys, score, running, lastSpawn, spawnInterval;

function reset() {
  paddle = { x: W/2 - 40, y: H - 30, w: 80, h: 12, speed: 6 };
  boxes = [];
  keys = {};
  score = 0;
  running = false;
  lastSpawn = 0;
  spawnInterval = 900; // ms
  scoreEl.textContent = 'Score: 0';
}

function spawnBox() {
  const size = 18 + Math.random()*18;
  const x = Math.random() * (W - size);
  const speed = 1.6 + Math.random()*2.2;
  boxes.push({ x, y: -size, w: size, h: size, speed });
}

function update(dt) {
  // input
  if (keys['ArrowLeft'] || keys['a']) paddle.x -= paddle.speed;
  if (keys['ArrowRight'] || keys['d']) paddle.x += paddle.speed;

  // clamp
  paddle.x = Math.max(0, Math.min(W - paddle.w, paddle.x));

  // boxes
  for (let i = boxes.length - 1; i >= 0; i--) {
    const b = boxes[i];
    b.y += b.speed * dt * 0.06; // scale down dt for feel
    // catch collision
    if (b.y + b.h >= paddle.y && b.y < paddle.y + paddle.h &&
        b.x + b.w > paddle.x && b.x < paddle.x + paddle.w) {
      boxes.splice(i,1);
      score += 1;
      scoreEl.textContent = 'Score: ' + score;
      continue;
    }
    // missed
    if (b.y > H) {
      boxes.splice(i,1);
      // optional: score = Math.max(0, score - 1);
    }
  }

  // spawn
  lastSpawn += dt;
  if (lastSpawn > spawnInterval) {
    lastSpawn = 0;
    spawnInterval = 650 + Math.random()*900;
    spawnBox();
  }
}

function draw() {
  // clear
  ctx.clearRect(0,0,W,H);
  // paddle
  ctx.fillStyle = '#ffcc33';
  ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);
  // boxes
  for (const b of boxes) {
    ctx.fillStyle = '#66d3ff';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    // simple shadow
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.fillRect(b.x+2, b.y+b.h-4, b.w-4, 4);
  }
  // optional: HUD is in DOM
}

let lastTime = 0;
function loop(ts) {
  if (!running) return;
  if (!lastTime) lastTime = ts;
  const dt = ts - lastTime;
  update(dt);
  draw();
  lastTime = ts;
  requestAnimationFrame(loop);
}

// input handlers
window.addEventListener('keydown', e => { keys[e.key] = true; });
window.addEventListener('keyup', e => { keys[e.key] = false; });
canvas.addEventListener('mousemove', e => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  // center paddle on mouse
  paddle.x = Math.max(0, Math.min(W - paddle.w, x - paddle.w/2));
});

// start button
startBtn.addEventListener('click', () => {
  if (!running) {
    reset();
    running = true;
    lastTime = 0;
    requestAnimationFrame(loop);
  }
});

// initial reset so the page shows defaults
reset();