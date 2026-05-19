const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// UI Elements
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const endingScreen = document.getElementById('ending-screen');
const hud = document.getElementById('hud');
const distanceEl = document.getElementById('distance');

const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const homeBtn = document.getElementById('home-btn');

// Game State
let gameState = 'START'; // START, PLAYING, GAMEOVER, ENDING
let animationId;
let frames = 0;
let gameSpeed = 6;
let remainingDistance = 2000; // Total distance to goal

// Dahee Image setup
const daheeImg = new Image();
daheeImg.src = './dahee.jpg'; // 사용자가 업로드한 이미지를 이 이름으로 저장해야 함
let isDaheeImgLoaded = false;
daheeImg.onload = () => { isDaheeImgLoaded = true; };

// Resize Canvas
function resizeCanvas() {
  const container = document.getElementById('game-container');
  canvas.width = container.clientWidth;
  canvas.height = container.clientHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Player Object
const dahee = {
  x: 50,
  y: 0,
  width: 60,
  height: 60,
  dy: 0,
  jumpForce: 13,
  gravity: 0.6,
  grounded: false,

  draw() {
    if (isDaheeImgLoaded) {
      // Draw image as circle
      ctx.save();
      ctx.beginPath();
      ctx.arc(this.x + this.width/2, this.y + this.height/2, this.width/2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(daheeImg, this.x, this.y, this.width, this.height);
      
      // Draw outline
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#fff';
      ctx.stroke();
      ctx.restore();
    } else {
      // Fallback emoji
      ctx.font = '50px sans-serif';
      ctx.textBaseline = 'top';
      ctx.fillText('👧', this.x, this.y);
    }
  },

  update() {
    // Apply gravity
    if (this.y + this.height < canvas.height - 50) {
      this.dy += this.gravity;
      this.grounded = false;
    } else {
      this.dy = 0;
      this.grounded = true;
      this.y = canvas.height - 50 - this.height;
    }

    this.y += this.dy;
    this.draw();
  },

  jump() {
    if (this.grounded) {
      this.dy = -this.jumpForce;
    }
  }
};

// Obstacles Array
let obstacles = [];

class Obstacle {
  constructor() {
    this.width = 50;
    this.height = 70;
    this.x = canvas.width;
    this.y = canvas.height - 50 - this.height;
    this.emoji = ['👨‍🏫', '👴', '🧑‍🏫'][Math.floor(Math.random() * 3)];
  }

  draw() {
    ctx.font = '50px sans-serif';
    ctx.textBaseline = 'top';
    ctx.fillText(this.emoji, this.x, this.y);
    
    // label
    ctx.font = '14px sans-serif';
    ctx.fillStyle = 'black';
    ctx.font = 'bold 16px Pretendard';
    ctx.fillText('교수님', this.x + 2, this.y - 20);
  }

  update() {
    this.x -= gameSpeed;
    this.draw();
  }
}

// Background Drawing
function drawBackground() {
  // Sky
  ctx.fillStyle = '#87CEEB';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Ground
  ctx.fillStyle = '#C2B280'; // dirt color
  ctx.fillRect(0, canvas.height - 50, canvas.width, 50);
  
  ctx.fillStyle = '#7CFC00'; // grass
  ctx.fillRect(0, canvas.height - 50, canvas.width, 10);
  
  // Goal Indicator when close
  if (remainingDistance < canvas.width && remainingDistance > 0) {
    const goalX = canvas.width - (canvas.width - remainingDistance);
    
    // Draw Myungshin Building
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(goalX, canvas.height - 200, 150, 150);
    ctx.fillStyle = '#A0522D';
    ctx.beginPath();
    ctx.moveTo(goalX - 20, canvas.height - 200);
    ctx.lineTo(goalX + 75, canvas.height - 280);
    ctx.lineTo(goalX + 170, canvas.height - 200);
    ctx.fill();
    
    ctx.fillStyle = 'white';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('명신관', goalX + 35, canvas.height - 180);
  }
}

// Handle Spawning
function handleObstacles() {
  // Spawn rate based on game speed, slightly random
  if (frames % (Math.floor(Math.random() * 60) + 80) === 0 && remainingDistance > canvas.width) {
    obstacles.push(new Obstacle());
  }

  for (let i = 0; i < obstacles.length; i++) {
    obstacles[i].update();

    // Collision Detection (simple AABB)
    const hitboxMargin = 15; // 좀 더 너그러운 충돌 판정
    if (
      dahee.x + hitboxMargin < obstacles[i].x + obstacles[i].width - hitboxMargin &&
      dahee.x + dahee.width - hitboxMargin > obstacles[i].x + hitboxMargin &&
      dahee.y + hitboxMargin < obstacles[i].y + obstacles[i].height - hitboxMargin &&
      dahee.y + dahee.height - hitboxMargin > obstacles[i].y + hitboxMargin
    ) {
      gameOver();
    }

    // Remove off-screen
    if (obstacles[i].x + obstacles[i].width < 0) {
      obstacles.splice(i, 1);
      i--;
    }
  }
}

// Game Loop
function animate() {
  if (gameState !== 'PLAYING') return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  drawBackground();
  
  dahee.update();
  handleObstacles();
  
  // Update Distance
  remainingDistance -= (gameSpeed / 10); 
  if (remainingDistance <= 0) {
    gameClear();
  } else {
    distanceEl.innerText = `명신관까지: ${Math.max(0, Math.floor(remainingDistance))}m`;
  }

  frames++;
  // Increase speed slightly over time to make it harder
  if (frames % 500 === 0 && gameSpeed < 14) {
    gameSpeed += 1;
  }

  animationId = requestAnimationFrame(animate);
}

// State Management
function initGame() {
  dahee.y = canvas.height - 50 - dahee.height;
  dahee.dy = 0;
  obstacles = [];
  frames = 0;
  gameSpeed = 7;
  remainingDistance = 2000;
  
  startScreen.classList.add('hidden');
  gameOverScreen.classList.add('hidden');
  endingScreen.classList.add('hidden');
  hud.classList.remove('hidden');
  
  gameState = 'PLAYING';
  animate();
}

function gameOver() {
  gameState = 'GAMEOVER';
  cancelAnimationFrame(animationId);
  hud.classList.add('hidden');
  gameOverScreen.classList.remove('hidden');
}

function gameClear() {
  gameState = 'ENDING';
  cancelAnimationFrame(animationId);
  hud.classList.add('hidden');
  endingScreen.classList.remove('hidden');
}

// Input Handling
function handleInput() {
  if (gameState === 'PLAYING') {
    dahee.jump();
  }
}

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.key === ' ') {
    e.preventDefault(); // 스페이스바 누를 때 화면 스크롤 방지
    handleInput();
  }
});
canvas.addEventListener('touchstart', (e) => {
  e.preventDefault(); // prevent scrolling
  handleInput();
}, { passive: false });
canvas.addEventListener('mousedown', handleInput);

startBtn.addEventListener('click', (e) => { initGame(); e.target.blur(); });
restartBtn.addEventListener('click', (e) => { initGame(); e.target.blur(); });
homeBtn.addEventListener('click', () => {
  gameState = 'START';
  endingScreen.classList.add('hidden');
  startScreen.classList.remove('hidden');
});
