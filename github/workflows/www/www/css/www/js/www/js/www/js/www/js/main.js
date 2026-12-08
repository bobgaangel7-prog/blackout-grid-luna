const state = GameSave.load();
let STORY_SCENES = [];

const el = {
  sceneBadge: document.getElementById('scene-badge'),
  sceneTitle: document.getElementById('scene-title'),
  statAge: document.getElementById('stat-age'),
  statPrecision: document.getElementById('stat-precision'),
  statComposure: document.getElementById('stat-composure'),
  statStealth: document.getElementById('stat-stealth'),
  statPoise: document.getElementById('stat-poise'),
  storyView: document.getElementById('story-view'),
  actionView: document.getElementById('action-view'),
  sceneCanvas: document.getElementById('scene-canvas'),
  hotspotsLayer: document.getElementById('hotspots-layer'),
  speakerName: document.getElementById('speaker-name'),
  dialogueText: document.getElementById('dialogue-text'),
  btnNext: document.getElementById('btn-next'),
  btnToggleMode: document.getElementById('btn-toggle-mode'),
  btnAudio: document.getElementById('btn-audio'),
  actionCanvas: document.getElementById('action-canvas')
};

function updateHud() {
  el.statAge.textContent = state.ageLabel;
  el.statPrecision.textContent = state.stats.precision;
  el.statComposure.textContent = state.stats.composure;
  el.statStealth.textContent = state.stats.stealth;
  el.statPoise.textContent = state.stats.poise;
}

function drawStoryBackdrop(scene) {
  const ctx = el.sceneCanvas.getContext('2d');
  const w = el.sceneCanvas.width;
  const h = el.sceneCanvas.height;
  const bg = scene.backdrop || {};

  const drawFallback = () => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, bg.fallbackTop || '#0b1018');
    grad.addColorStop(1, bg.fallbackBottom || '#161c24');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 36, w - 96, h - 72);
  };

  drawFallback();

  if (bg.image) {
    const img = new Image();
    img.onload = () => ctx.drawImage(img, 0, 0, w, h);
    img.src = bg.image;
  }
}

function renderStoryScene() {
  if (!STORY_SCENES.length) return;
  const scene = STORY_SCENES[state.sceneIndex] || STORY_SCENES[0];
  state.ageLabel = scene.ageStage || 'Nourrisson';
  el.sceneBadge.textContent = `${scene.act || 'ACTE I'} — SCÈNE ${scene.sceneNumber || state.sceneIndex + 1}`;
  el.sceneTitle.textContent = scene.title;
  el.speakerName.textContent = scene.openingDialogue.speaker;
  el.dialogueText.textContent = scene.openingDialogue.text;
  updateHud();
  drawStoryBackdrop(scene);

  el.hotspotsLayer.innerHTML = '';
  (scene.hotspots || []).forEach((spot) => {
    const btn = document.createElement('button');
    btn.className = 'hotspot';
    btn.style.left = `${spot.x}%`;
    btn.style.top = `${spot.y}%`;
    btn.textContent = spot.label;
    btn.addEventListener('click', () => {
      GameAudio.click();
      el.speakerName.textContent = spot.speaker;
      el.dialogueText.textContent = spot.text;
      if (spot.statReward && state.stats[spot.statReward.stat] !== undefined) {
        state.stats[spot.statReward.stat] += spot.statReward.amount || 1;
        updateHud();
        GameSave.save(state);
      }
    });
    el.hotspotsLayer.appendChild(btn);
  });

  el.btnNext.textContent =
    state.sceneIndex < STORY_SCENES.length - 1
      ? 'Scène suivante →'
      : 'Contrôler Luna (17–18 ans) ⚔️';
}

function setMode(mode) {
  state.mode = mode;
  if (mode === 'action') {
    state.ageLabel = '17–18 ans';
    el.sceneBadge.textContent = 'ACTE II — CONTRÔLE LIBRE';
    el.sceneTitle.textContent = 'Cour & Salle d’Entraînement';
    el.storyView.classList.remove('active');
    el.actionView.classList.add('active');
    el.btnToggleMode.textContent = '📖 Retour Storyboard';
  } else {
    el.actionView.classList.remove('active');
    el.storyView.classList.add('active');
    el.btnToggleMode.textContent = '⚡ Mode Luna (17-18 ans)';
    renderStoryScene();
  }
  updateHud();
  GameSave.save(state);
}

el.btnNext.addEventListener('click', () => {
  GameAudio.click();
  if (state.sceneIndex < STORY_SCENES.length - 1) {
    state.sceneIndex += 1;
    GameSave.save(state);
    renderStoryScene();
  } else {
    setMode('action');
  }
});

el.btnToggleMode.addEventListener('click', () => {
  GameAudio.click();
  setMode(state.mode === 'story' ? 'action' : 'story');
});

el.btnAudio.addEventListener('click', () => {
  GameAudio.enabled = !GameAudio.enabled;
  el.btnAudio.textContent = GameAudio.enabled ? '🔊 Son' : '🔇 Muet';
  if (GameAudio.enabled) GameAudio.click();
});

const luna = {
  x: 640,
  y: 440,
  z: 0,
  vz: 0,
  dir: 'down',
  moveX: 0,
  moveY: 0,
  attackType: null,
  attackTimer: 0,
  walkPhase: 0
};

const dummies = [
  { x: 340, y: 390, hp: 100, hitFlash: 0 },
  { x: 940, y: 410, hp: 100, hitFlash: 0 }
];

function triggerAttack(type) {
  if (type === 'jump') {
    if (luna.z === 0) {
      luna.vz = 11;
      GameAudio.click();
    }
    return;
  }
  luna.attackType = type;
  luna.attackTimer = 14;
  if (type === 'blade') GameAudio.blade();
  else GameAudio.hit();

  const range = type === 'blade' ? 120 : 85;
  const dmg = type === 'blade' ? 35 : type === 'kick' ? 22 : 15;
  dummies.forEach((d) => {
    const dist = Math.hypot(d.x - luna.x, d.y - luna.y);
    if (dist <= range) {
      d.hp = d.hp - dmg <= 0 ? 100 : d.hp - dmg;
      d.hitFlash = 10;
      state.stats.precision += 1;
      updateHud();
    }
  });
}

const keys = {};
window.addEventListener('keydown', (e) => {
  keys[e.key.toLowerCase()] = true;
  if (e.code === 'Space') triggerAttack('jump');
  if (e.key.toLowerCase() === 'j') triggerAttack('punch');
  if (e.key.toLowerCase() === 'k') triggerAttack('kick');
  if (e.key.toLowerCase() === 'l') triggerAttack('blade');
});
window.addEventListener('keyup', (e) => {
  keys[e.key.toLowerCase()] = false;
});

document.querySelectorAll('.act-btn').forEach((btn) => {
  btn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    triggerAttack(btn.dataset.action);
  });
  btn.addEventListener('mousedown', () => triggerAttack(btn.dataset.action));
});

const joyZone = document.getElementById('joystick-zone');
const joyStick = document.getElementById('joystick-stick');
let joyActive = false;

function handleJoyMove(clientX, clientY) {
  const rect = joyZone.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = clientX - cx;
  const dy = clientY - cy;
  const maxDist = 36;
  const dist = Math.min(maxDist, Math.hypot(dx, dy));
  const angle = Math.atan2(dy, dx);
  const sx = Math.cos(angle) * dist;
  const sy = Math.sin(angle) * dist;
  joyStick.style.transform = `translate(${sx}px, ${sy}px)`;
  luna.moveX = sx / maxDist;
  luna.moveY = sy / maxDist;
}

joyZone.addEventListener('touchstart', (e) => {
  e.preventDefault();
  joyActive = true;
  handleJoyMove(e.touches[0].clientX, e.touches[0].clientY);
});
joyZone.addEventListener('touchmove', (e) => {
  e.preventDefault();
  if (joyActive) handleJoyMove(e.touches[0].clientX, e.touches[0].clientY);
});
joyZone.addEventListener('touchend', () => {
  joyActive = false;
  luna.moveX = 0;
  luna.moveY = 0;
  joyStick.style.transform = 'translate(0px, 0px)';
});

function drawLuna(ctx) {
  const px = luna.x;
  const py = luna.y - luna.z;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
  ctx.beginPath();
  ctx.ellipse(px, luna.y + 42, 24, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  const step = Math.sin(luna.walkPhase) * 4;

  if (luna.dir === 'up' || luna.dir === 'left' || luna.dir === 'right') {
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px - 8, py - 24);
    ctx.lineTo(px - 18, py - 52);
    ctx.moveTo(px + 6, py - 24);
    ctx.lineTo(px + 16, py - 52);
    ctx.stroke();
  }

  ctx.fillStyle = '#11141a';
  ctx.fillRect(px - 11, py + 12 + step, 8, 28);
  ctx.fillRect(px + 3, py + 12 - step, 8, 28);

  ctx.fillStyle = '#181d26';
  ctx.fillRect(px - 14, py - 22, 28, 36);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(px - 14, py - 22, 28, 36);

  ctx.fillStyle = '#f1d5c4';
  ctx.beginPath();
  ctx.arc(px, py - 36, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#090a0d';
  ctx.beginPath();
  ctx.arc(px, py - 40, 16, Math.PI, 0);
  ctx.lineTo(px + 15, py - 26);
  ctx.lineTo(px + 6, py - 31);
  ctx.lineTo(px, py - 24);
  ctx.lineTo(px - 7, py - 31);
  ctx.lineTo(px - 15, py - 26);
  ctx.closePath();
  ctx.fill();

  if (luna.dir !== 'up') {
    ctx.fillStyle = '#1e293b';
    const eyeOffset = luna.dir === 'left' ? -4 : luna.dir === 'right' ? 4 : 0;
    ctx.fillRect(px - 6 + eyeOffset, py - 34, 4, 2);
    ctx.fillRect(px + 3 + eyeOffset, py - 34, 4, 2);
  }

  if (luna.attackTimer > 0) {
    ctx.strokeStyle = luna.attackType === 'blade' ? '#f87171' : '#93c5fd';
    ctx.lineWidth = 4;
    ctx.beginPath();
    const reach = luna.dir === 'left' ? -55 : 55;
    ctx.arc(px + reach * 0.4, py - 6, 34, -0.6, 0.9);
    ctx.stroke();
  }
}

function gameLoop() {
  let vx = luna.moveX;
  let vy = luna.moveY;
  if (keys['arrowleft'] || keys['a'] || keys['q']) vx = -1;
  if (keys['arrowright'] || keys['d']) vx = 1;
  if (keys['arrowup'] || keys['w'] || keys['z']) vy = -1;
  if (keys['arrowdown'] || keys['s']) vy = 1;

  if (vx !== 0 || vy !== 0) {
    luna.x = Math.max(80, Math.min(1200, luna.x + vx * 4.5));
    luna.y = Math.max(240, Math.min(640, luna.y + vy * 3.6));
    luna.walkPhase += 0.22;
    if (Math.abs(vx) > Math.abs(vy)) luna.dir = vx < 0 ? 'left' : 'right';
    else luna.dir = vy < 0 ? 'up' : 'down';
  }

  if (luna.z > 0 || luna.vz !== 0) {
    luna.z += luna.vz;
    luna.vz -= 0.65;
    if (luna.z <= 0) {
      luna.z = 0;
      luna.vz = 0;
    }
  }

  if (luna.attackTimer > 0) luna.attackTimer -= 1;

  const ctx = el.actionCanvas.getContext('2d');
  ctx.fillStyle = '#0d1219';
  ctx.fillRect(0, 0, 1280, 720);

  ctx.fillStyle = '#151c26';
  ctx.fillRect(0, 210, 1280, 510);

  [180, 520, 860, 1120].forEach((tx) => {
    ctx.fillStyle = '#1f1a17';
    ctx.fillRect(tx - 10, 110, 20, 110);
    ctx.fillStyle = '#13241d';
    ctx.beginPath();
    ctx.arc(tx, 105, 52, 0, Math.PI * 2);
    ctx.fill();
  });

  dummies.forEach((d) => {
    if (d.hitFlash > 0) d.hitFlash -= 1;
    ctx.fillStyle = d.hitFlash > 0 ? '#ef4444' : '#7c5e3c';
    ctx.fillRect(d.x - 16, d.y - 45, 32, 70);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '13px sans-serif';
    ctx.fillText(`Cible ${d.hp}%`, d.x - 28, d.y - 55);
  });

  drawLuna(ctx);
  requestAnimationFrame(gameLoop);
}

(async function initGame() {
  STORY_SCENES = await loadAllScenes();
  setMode(state.mode || 'story');
  gameLoop();
})();
