// ===== State =====
const messages = [
  "I'm really sorry, Princess…",
  "I can't take this silence anymore",
  "You mean everything to me",
  "I hate seeing you upset because of me",
  "I miss your smile so much",
  "You're my safe place",
  "I love you more than I show sometimes",
  "Thank you for being my Aarohi 💜",
  "I promise I'll do better"
];
let msgIndex = 0;
let musicPlaying = false;
let holdTimer = null;
let holdTriggered = false;
let finalShown = false;

// ===== Elements =====
const canvas      = document.getElementById('particleCanvas');
const ctx         = canvas.getContext('2d');
const landingScreen = document.getElementById('landingScreen');
const mainScreen  = document.getElementById('mainScreen');
const startBtn    = document.getElementById('startBtn');
const tapBtn      = document.getElementById('tapBtn');
const holdBtn     = document.getElementById('holdBtn');
const holdMsg     = document.getElementById('holdMsg');
const msgText     = document.getElementById('messageText');
const musicBtn    = document.getElementById('musicBtn');
const bgMusic     = document.getElementById('bgMusic');
const petalsContainer = document.getElementById('petalsContainer');
const finalScene  = document.getElementById('finalScene');
const treeGlow    = document.getElementById('treeGlow');

// ===== Particle System =====
const PETAL_COLORS = ['#c4b5fd','#a78bfa','#f9a8d4','#e9d5ff','#f0abfc'];
let particles = [];

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

function randomBetween(a, b) { return a + Math.random() * (b - a); }

function spawnParticle() {
  particles.push({
    x: randomBetween(0, canvas.width),
    y: randomBetween(-20, canvas.height),
    r: randomBetween(2, 5),
    color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
    vy: randomBetween(0.2, 0.7),
    vx: randomBetween(-0.3, 0.3),
    alpha: randomBetween(0.3, 0.8),
    isHeart: Math.random() > 0.7,
    heartSize: randomBetween(8, 16),
    pulse: randomBetween(0, Math.PI * 2)
  });
}

for (let i = 0; i < 60; i++) spawnParticle();

function drawHeart(x, y, size, alpha, color) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(x, y - size * 0.3, x - size * 0.5, y - size * 0.6, x - size * 0.5, y - size * 0.9);
  ctx.bezierCurveTo(x - size * 0.5, y - size * 1.4, x, y - size * 1.4, x, y - size * 1.0);
  ctx.bezierCurveTo(x, y - size * 1.4, x + size * 0.5, y - size * 1.4, x + size * 0.5, y - size * 0.9);
  ctx.bezierCurveTo(x + size * 0.5, y - size * 0.6, x, y - size * 0.3, x, y);
  ctx.fill();
  ctx.restore();
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particles.forEach((p, i) => {
    p.pulse += 0.02;
    p.y += p.vy;
    p.x += p.vx + Math.sin(p.pulse * 0.7) * 0.3;

    if (p.y > canvas.height + 20) {
      p.x = randomBetween(0, canvas.width);
      p.y = -20;
    }

    const glow = Math.sin(p.pulse) * 0.15 + 0.85;
    if (p.isHeart) {
      drawHeart(p.x, p.y, p.heartSize * glow, p.alpha, p.color);
    } else {
      ctx.save();
      ctx.globalAlpha = p.alpha * glow;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  });

  requestAnimationFrame(animateParticles);
}
animateParticles();

// Boost hearts in final scene
function boostHearts() {
  particles.forEach(p => {
    p.isHeart = true;
    p.alpha = Math.min(p.alpha + 0.2, 0.95);
    p.vy = randomBetween(0.4, 1.0);
  });
  // Spawn extra hearts
  for (let i = 0; i < 30; i++) spawnParticle();
}

// ===== Start Button =====
startBtn.addEventListener('click', () => {
  vibrate(30);
  landingScreen.classList.remove('active');
  setTimeout(() => {
    mainScreen.classList.add('active');
  }, 300);
  tryAutoplayMusic();
});

// ===== Music =====
musicBtn.addEventListener('click', () => {
  if (musicPlaying) {
    bgMusic.pause();
    musicBtn.textContent = '🎵';
    musicBtn.classList.remove('playing');
    musicPlaying = false;
  } else {
    bgMusic.volume = 0.4;
    bgMusic.play().catch(() => {});
    musicBtn.textContent = '🎶';
    musicBtn.classList.add('playing');
    musicPlaying = true;
  }
});

function tryAutoplayMusic() {
  bgMusic.volume = 0.4;
  bgMusic.play().then(() => {
    musicPlaying = true;
    musicBtn.textContent = '🎶';
    musicBtn.classList.add('playing');
  }).catch(() => {});
}

// ===== Tap Button =====
tapBtn.addEventListener('click', () => {
  if (finalShown) return;
  vibrate(20);

  spawnPetals(8);

  if (msgIndex < messages.length) {
    showMessage(messages[msgIndex]);
    msgIndex++;

    if (msgIndex === messages.length) {
      // Show final scene after last message
      setTimeout(() => {
        tapBtn.style.display = 'none';
        showFinalScene();
      }, 1800);
    }
  }
});

function showMessage(text) {
  msgText.classList.remove('visible');
  setTimeout(() => {
    msgText.textContent = text;
    msgText.classList.add('visible');
  }, 200);
}

// ===== Petal Spawner =====
const petalColors = ['#c4b5fd','#a78bfa','#f9a8d4','#f0abfc','#e9d5ff'];
function spawnPetals(count) {
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const petal = document.createElement('div');
      petal.className = 'petal';
      petal.style.left   = randomBetween(10, 90) + '%';
      petal.style.top    = '18%';
      petal.style.background = petalColors[Math.floor(Math.random() * petalColors.length)];
      petal.style.width  = randomBetween(8, 16) + 'px';
      petal.style.height = petal.style.width;
      petal.style.animationDuration = randomBetween(1.2, 2.2) + 's';
      petal.style.animationDelay = randomBetween(0, 0.3) + 's';
      petal.style.borderRadius = '50% 0 50% 0';
      petal.style.transform = `rotate(${randomBetween(0,360)}deg)`;
      petalsContainer.appendChild(petal);
      petal.addEventListener('animationend', () => petal.remove());
    }, i * 80);
  }
}

// ===== Final Scene =====
function showFinalScene() {
  finalShown = true;
  finalScene.classList.remove('hidden');
  treeGlow.style.fill = 'rgba(167,139,250,0.22)';
  boostHearts();
  spawnPetals(20);
  vibrate([50, 100, 50]);
}

// ===== Hold Button =====
function startHold() {
  if (holdTriggered) return;
  holdBtn.classList.add('holding');
  holdTimer = setTimeout(() => {
    holdTriggered = true;
    holdMsg.classList.add('visible');
    vibrate(60);
    holdBtn.classList.remove('holding');
  }, 2000);
}
function endHold() {
  if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
  if (!holdTriggered) holdBtn.classList.remove('holding');
}

holdBtn.addEventListener('mousedown',   startHold);
holdBtn.addEventListener('touchstart',  startHold, { passive: true });
holdBtn.addEventListener('mouseup',     endHold);
holdBtn.addEventListener('mouseleave',  endHold);
holdBtn.addEventListener('touchend',    endHold);
holdBtn.addEventListener('touchcancel', endHold);

// Reset hold msg after 4 seconds
holdBtn.addEventListener('mousedown', () => {
  if (holdTriggered) {
    holdTriggered = false;
    holdMsg.classList.remove('visible');
  }
});

// ===== Vibration =====
function vibrate(pattern) {
  if ('vibrate' in navigator) {
    navigator.vibrate(pattern);
  }
}
