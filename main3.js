const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');

const state = {
  level: 5,
  color: '#5effa0',
  zoomActive: false,
  zoomT: 0,
  zoomSpeed: 3,
  levelsActive: false,
  levelT: 0,
  levelSpeed: 3,
};

const PALETTE = [
  '#5effa0', '#7b61ff', '#ff5e7b', '#5eb8ff',
  '#ffdc5e', '#ff935e', '#ffffff', '#c0f0f0',
];

function resize() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = canvas.clientWidth * dpr;
  canvas.height = canvas.clientHeight * dpr;
  ctx.scale(dpr, dpr);
}

window.addEventListener('resize', resize);
resize();

function drawTriangle(ax, ay, bx, by, cx, cy, depth) {
  if (depth === 0) {
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.lineTo(cx, cy);
    ctx.closePath();
    ctx.fill();
    return;
  }

  const mx1 = (ax + bx) / 2, my1 = (ay + by) / 2;
  const mx2 = (bx + cx) / 2, my2 = (by + cy) / 2;
  const mx3 = (ax + cx) / 2, my3 = (ay + cy) / 2;

  drawTriangle(ax, ay, mx1, my1, mx3, my3, depth - 1);
  drawTriangle(mx1, my1, bx, by, mx2, my2, depth - 1);
  drawTriangle(mx3, my3, mx2, my2, cx, cy, depth - 1);
}

function countTriangles(level) {
  return Math.pow(3, level);
}

function getBounds(W, H, margin) {
  const maxW = W - margin * 2;
  const maxH = H - margin * 2;
  let triW = maxW;
  let triH = triW * (Math.sqrt(3) / 2);

  if (triH > maxH) {
    triH = maxH;
    triW = triH / (Math.sqrt(3) / 2);
  }
  return { triW, triH };
}

function render() {
  const W = canvas.clientWidth;
  const H = canvas.clientHeight;

  ctx.clearRect(0, 0, W, H);
  
  ctx.fillStyle = '#07070e';
  ctx.fillRect(0, 0, W, H);

  if (state.zoomActive) {
    renderZoom(W, H);
  } else {
    renderStatic(W, H, state.level);
  }

  document.getElementById('infoLevel').textContent = state.level;
  document.getElementById('infoZoom').textContent = state.zoomActive ? (1 + state.zoomT).toFixed(2) : '1.00';
  document.getElementById('infoTris').textContent = countTriangles(state.level).toLocaleString();
}

function renderStatic(W, H, level) {
  const margin = 40;
  const { triW, triH } = getBounds(W, H, margin);
  const startX = (W - triW) / 2;
  const startY = (H + triH) / 2;
  const topX = W / 2;
  const topY = startY - triH;

  ctx.fillStyle = state.color;
  ctx.globalAlpha = 1;
  drawTriangle(topX, topY, startX, startY, startX + triW, startY, level);
}

function renderZoom(W, H) {
  const margin = 40;
  const { triW, triH } = getBounds(W, H, margin);
  
  const t = state.zoomT;
  const scale = 1 + t;
  
  const anchorX = W / 2;
  const anchorY = (H - triH) / 2;

  ctx.save();
  ctx.translate(anchorX, anchorY);
  ctx.scale(scale, scale);
  ctx.translate(-anchorX, -anchorY);

  const startY = anchorY + triH;
  const startX = (W - triW) / 2;

  ctx.fillStyle = state.color;
  ctx.globalAlpha = 1;
  drawTriangle(anchorX, anchorY, startX, startY, startX + triW, startY, state.level);
  ctx.restore();

  if (t > 0.5) {
    const fadeIn = (t - 0.5) * 2;
    ctx.save();
    ctx.translate(anchorX, anchorY);
    ctx.scale(scale / 2, scale / 2);
    ctx.translate(-anchorX, -anchorY);

    ctx.fillStyle = state.color;
    ctx.globalAlpha = fadeIn * 0.6;
    drawTriangle(anchorX, anchorY, startX, startY, startX + triW, startY, state.level);
    ctx.restore();
  }

  ctx.globalAlpha = 1;
}

let lastTime = null;

function loop(ts) {
  if (!lastTime) lastTime = ts;
  const dt = (ts - lastTime) / 1000;
  lastTime = ts;

  if (state.zoomActive) {
    state.zoomT += dt * (state.zoomSpeed / 10);
    if (state.zoomT >= 1) state.zoomT -= 1;
  }

  if (state.levelsActive) {
    state.levelT += dt * (state.levelSpeed / 10);
    const raw = (Math.sin(state.levelT * Math.PI * 2) + 1) / 2;
    const lvl = Math.round(1 + raw * 7);
    state.level = lvl;
    document.getElementById('levelSlider').value = lvl;
    document.getElementById('levelVal').textContent = lvl;
  }

  render();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);

const app = {
  toggleZoom() {
    state.zoomActive = !state.zoomActive;
    if (state.zoomActive) {
      state.levelsActive = false;
      this._setBtn('btnLevels', 'dotLevels', false);
    }
    this._setBtn('btnZoom', 'dotZoom', state.zoomActive);
  },

  toggleLevels() {
    state.levelsActive = !state.levelsActive;
    if (state.levelsActive) {
      state.zoomActive = false;
      this._setBtn('btnZoom', 'dotZoom', false);
    }
    this._setBtn('btnLevels', 'dotLevels', state.levelsActive);
  },

  stopAll() {
    state.zoomActive = false;
    state.levelsActive = false;
    this._setBtn('btnZoom', 'dotZoom', false);
    this._setBtn('btnLevels', 'dotLevels', false);
  },

  setZoomSpeed(v) {
    state.zoomSpeed = parseFloat(v);
    document.getElementById('speedZoomVal').textContent = parseFloat(v).toFixed(1) + '×';
  },

  setLevelSpeed(v) {
    state.levelSpeed = parseFloat(v);
    document.getElementById('speedLevelVal').textContent = parseFloat(v).toFixed(1) + '×';
  },

  setLevel(v) {
    if (state.levelsActive) return;
    state.level = parseInt(v);
    document.getElementById('levelVal').textContent = v;
  },

  setColor(c) {
    state.color = c;
    document.querySelectorAll('.chip').forEach(ch => {
      ch.classList.toggle('selected', ch.dataset.color === c);
    });
  },

  _setBtn(btnId, dotId, active) {
    document.getElementById(btnId).classList.toggle('active', active);
    document.getElementById(dotId).classList.toggle('active', active);
    const dot = document.getElementById(dotId);
    if (active) dot.style.background = 'var(--accent)';
    else dot.style.background = 'var(--muted)';
  },
};

const chipsEl = document.getElementById('chips');
PALETTE.forEach(c => {
  const chip = document.createElement('div');
  chip.className = 'chip' + (c === state.color ? ' selected' : '');
  chip.style.background = c;
  chip.dataset.color = c;
  chip.onclick = () => app.setColor(c);
  chipsEl.appendChild(chip);
});