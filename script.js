const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const startBtn = document.getElementById('startBtn');
const muteBtn = document.getElementById('muteBtn');
const bgMusic = document.getElementById('bgMusic');

const W = canvas.width, H = canvas.height;
let paddle, boxes, keys, score, lives, running, lastSpawn, spawnInterval, lastTime;
let isMuted = false;

function reset() {
  // Paddle is slightly wider for better mobile feel
  paddle = { x: W/2 - 45, y: H - 50, w: 90, h: 15, speed: 8 };
  boxes = [];
  keys = {};
  score = 0;
  lives = 3; 
  running = false;
  lastSpawn = 0;
  spawnInterval = 900;
  updateUI();
}

function updateUI() {
  scoreEl.textContent = `Score: ${score}`;
  livesEl.textContent = '❤️'.repeat(lives);
}

function spawnBox() {
  const size = 20 + Math.random() * 20;
  const x = Math.random() * (W - size);
  const speed = 2.2 + Math.random() * 2.8;
  const hue = Math.floor(Math.random() * 360);
  boxes.push({ x, y: -size, w: size, h: size, speed, color: `hsl(${hue}, 80%, 60%)` });
}

function update(dt) {
  // Keyboard Support
  if (keys['ArrowLeft'] || keys['a']) paddle.x -= paddle.speed;
  if (keys['ArrowRight'] || keys['d']) paddle.x += paddle.speed;
  paddle.x = Math.max(0, Math.min(W - paddle.w, paddle.x));

  for (let i = boxes.length - 1; i >= 0; i--) {
    const b = boxes[i];
    b.y += b.speed * dt * 0.06;

    // Collision check: Player catches a box
    if (b.y + b.h >= paddle.y && b.y < paddle.y + paddle.h &&
        b.x + b.w > paddle.x && b.x < paddle.x + paddle.w) {
      boxes.splice(i, 1);
      score++;
      updateUI();
      continue;
    }

    // Missed box check: Lose a heart
    if (b.y > H) {
      boxes.splice(i, 1);
      lives--; 
      updateUI();
      if (lives <= 0) {
        endGame();
      }
    }
  }

  lastSpawn += dt;
  if (lastSpawn > spawnInterval) {
    lastSpawn = 0;
    // Difficulty increases slightly every point
    spawnInterval = Math.max(300, 950 - (score * 8)); 
    spawnBox();
  }
}

function draw() {
  ctx.clearRect(0, 0, W, H);
  
  // Neon Paddle
  ctx.shadowBlur = 15;
  ctx.shadowColor = '#ffcc33';
  ctx.fillStyle = '#ffcc33';
  ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);
  ctx.shadowBlur = 0;

  // Neon Boxes
  for (const b of boxes) {
    ctx.fillStyle = b.color;
    ctx.shadowBlur = 10;
    ctx.shadowColor = b.color;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    
    // Shine effect
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fillRect(b.x, b.y, b.w, 4);
  }
}

function endGame() {
  running = false;
  bgMusic.pause();
  bgMusic.currentTime = 0;
  alert("GAME OVER\nFinal Score: " + score);
}

function loop(ts) {
  if (!running) return;
  if (!lastTime) lastTime = ts;
  const dt = ts - lastTime;
  update(dt);
  draw();
  lastTime = ts;
  requestAnimationFrame(loop);
}

// Input Handlers
window.addEventListener('keydown', e => { keys[e.key] = true; });
window.addEventListener('keyup', e => { keys[e.key] = false; });

const handleMove = (e) => {
  const rect = canvas.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const x = (clientX - rect.left) * (W / rect.width);
  paddle.x = Math.max(0, Math.min(W - paddle.w, x - paddle.w/2));
};

canvas.addEventListener('mousemove', handleMove);
canvas.addEventListener('touchmove', (e) => {
  handleMove(e);
  e.preventDefault(); 
}, { passive: false });

// Audio and Start Listeners
muteBtn.addEventListener('click', () => {
  isMuted = !isMuted;
  bgMusic.muted = isMuted;
  muteBtn.textContent = isMuted ? "Unmute" : "Mute";
});

startBtn.addEventListener('click', () => {
  if (!running) {
    reset();
    running = true;
    lastTime = 0;
    bgMusic.play().catch(() => console.log("Music blocked - user interaction required."));
    requestAnimationFrame(loop);
  }
});

reset();