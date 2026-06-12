// Drawing page logic: pick a template, fill parts, brush-paint (clipped to the
// creature), then publish a transparent PNG to the aquarium.

const SESSION = new URLSearchParams(location.search).get('s') || '';
const qs = SESSION ? `?s=${SESSION}` : '';

const board = document.getElementById('board');
const DPR = Math.min(window.devicePixelRatio || 1, 2);
board.width = VIEW_W * 2;
board.height = VIEW_H * 2;
const bctx = board.getContext('2d');

// Brush layer at native template resolution.
const paintLayer = document.createElement('canvas');
paintLayer.width = VIEW_W;
paintLayer.height = VIEW_H;
const pctx = paintLayer.getContext('2d');

// Marker strokes build up in their own layer per stroke, composited at one
// constant alpha — drawing translucent segments directly would leave dark
// dots at every joint.
const strokeLayer = document.createElement('canvas');
strokeLayer.width = VIEW_W;
strokeLayer.height = VIEW_H;
const sctx = strokeLayer.getContext('2d');
const MARKER_ALPHA = 0.35;

const displayLayer = document.createElement('canvas');
displayLayer.width = VIEW_W;
displayLayer.height = VIEW_H;
const dctx = displayLayer.getContext('2d');

const PALETTE = [
  '#ff595e', '#ff924c', '#ffca3a', '#8ac926', '#52b69a', '#1982c4',
  '#4cc9f0', '#4267ac', '#6a4c93', '#ff8fab', '#f4a261', '#7f5539',
  '#ffffff', '#cfd8dc', '#90a0ad', '#37474f', '#173753', '#000000',
];

let currentType = 'fish';
let currentTool = 'fill';
let currentColor = '#ff595e';
let brushSize = 18;
let fishSize = 1;
let partColors = {};
let undoStack = [];

function tpl() { return TEMPLATES[currentType]; }

// ---------- rendering ----------
function render() {
  bctx.save();
  bctx.setTransform(2, 0, 0, 2, 0, 0); // board is 2x native
  bctx.clearRect(0, 0, VIEW_W, VIEW_H);
  // soft watery backdrop (display only — not exported)
  const g = bctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#eaf6ff');
  g.addColorStop(1, '#d8eeff');
  bctx.fillStyle = g;
  bctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawCreature(bctx, tpl(), partColors, paintForDisplay());
  bctx.restore();
}

// While a marker stroke is in progress, show paint + live stroke at marker alpha.
function paintForDisplay() {
  if (!(drawing && currentTool === 'marker')) return paintLayer;
  dctx.clearRect(0, 0, VIEW_W, VIEW_H);
  dctx.drawImage(paintLayer, 0, 0);
  dctx.globalAlpha = MARKER_ALPHA;
  dctx.drawImage(strokeLayer, 0, 0);
  dctx.globalAlpha = 1;
  return displayLayer;
}

function resetCreature(type) {
  currentType = type;
  partColors = {};
  for (const p of tpl().parts) partColors[p.id] = p.base;
  pctx.clearRect(0, 0, VIEW_W, VIEW_H);
  undoStack = [];
  render();
}

// ---------- undo ----------
function snapshot() {
  undoStack.push({
    colors: { ...partColors },
    paint: pctx.getImageData(0, 0, VIEW_W, VIEW_H),
  });
  if (undoStack.length > 30) undoStack.shift();
}

document.getElementById('undo').addEventListener('click', () => {
  const s = undoStack.pop();
  if (!s) return;
  partColors = s.colors;
  pctx.putImageData(s.paint, 0, 0);
  render();
});

document.getElementById('reset').addEventListener('click', () => resetCreature(currentType));

// ---------- type selector ----------
const typesEl = document.getElementById('types');
for (const [key, t] of Object.entries(TEMPLATES)) {
  const btn = document.createElement('button');
  btn.className = 'type-btn' + (key === currentType ? ' active' : '');
  btn.dataset.type = key;
  const mini = document.createElement('canvas');
  mini.width = 144;
  mini.height = 108;
  const mctx = mini.getContext('2d');
  mctx.scale(144 / VIEW_W, 108 / VIEW_H);
  drawCreature(mctx, t, null, null, 14);
  btn.appendChild(mini);
  btn.appendChild(document.createTextNode(t.name));
  btn.addEventListener('click', () => {
    document.querySelectorAll('.type-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    resetCreature(key);
  });
  typesEl.appendChild(btn);
}

// ---------- tools / sizes / palette ----------
document.querySelectorAll('.tool-btn').forEach((b) => {
  b.addEventListener('click', () => {
    document.querySelectorAll('.tool-btn').forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    currentTool = b.dataset.tool;
  });
});

const fishSizeSlider = document.getElementById('fish-size-slider');
const fishSizeLabel = document.getElementById('fish-size-label');
function updateFishSizeSlider() {
  fishSize = Number(fishSizeSlider.value);
  fishSizeLabel.textContent = fishSize + '×';
  const pct = ((fishSize - 1) / 9 * 100).toFixed(1);
  fishSizeSlider.style.setProperty('--pct', pct + '%');
}
fishSizeSlider.addEventListener('input', updateFishSizeSlider);
updateFishSizeSlider();

document.querySelectorAll('.size-btn').forEach((b) => {
  b.addEventListener('click', () => {
    document.querySelectorAll('.size-btn').forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    brushSize = Number(b.dataset.size);
  });
});

const paletteEl = document.getElementById('palette');
for (const c of PALETTE) {
  const sw = document.createElement('div');
  sw.className = 'swatch' + (c === currentColor ? ' active' : '');
  sw.style.background = c;
  sw.addEventListener('click', () => {
    document.querySelectorAll('.swatch').forEach((x) => x.classList.remove('active'));
    sw.classList.add('active');
    currentColor = c;
  });
  paletteEl.appendChild(sw);
}
document.getElementById('custom-color').addEventListener('input', (e) => {
  document.querySelectorAll('.swatch').forEach((x) => x.classList.remove('active'));
  currentColor = e.target.value;
});

// ---------- pointer input ----------
function boardPoint(e) {
  const r = board.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * (VIEW_W / r.width),
    y: (e.clientY - r.top) * (VIEW_H / r.height),
  };
}

let drawing = false;
let last = null;
let lastStamp = null;
let rainbowHue = 0;

function strokeTo(p) {
  if (currentTool === 'marker') {
    // full-alpha into the stroke layer; composited at MARKER_ALPHA later
    sctx.lineCap = 'round';
    sctx.lineJoin = 'round';
    sctx.lineWidth = brushSize * 1.8;
    sctx.strokeStyle = currentColor;
    sctx.beginPath();
    sctx.moveTo(last.x, last.y);
    sctx.lineTo(p.x, p.y);
    sctx.stroke();
    last = p;
    return;
  }
  pctx.save();
  pctx.clip(silhouette(tpl()));
  pctx.lineCap = 'round';
  pctx.lineJoin = 'round';
  pctx.lineWidth = brushSize;
  if (currentTool === 'eraser') {
    pctx.globalCompositeOperation = 'destination-out';
    pctx.strokeStyle = 'rgba(0,0,0,1)';
  } else if (currentTool === 'rainbow') {
    rainbowHue = (rainbowHue + 2 + Math.hypot(p.x - last.x, p.y - last.y) * 1.2) % 360;
    pctx.strokeStyle = `hsl(${rainbowHue}, 90%, 60%)`;
  } else {
    pctx.strokeStyle = currentColor;
  }
  pctx.beginPath();
  pctx.moveTo(last.x, last.y);
  pctx.lineTo(p.x, p.y);
  pctx.stroke();
  pctx.restore();
  last = p;
}

function spray(p) {
  pctx.save();
  pctx.clip(silhouette(tpl()));
  pctx.fillStyle = currentColor;
  const R = brushSize * 1.4;
  const n = Math.max(10, brushSize);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random()) * R;
    pctx.globalAlpha = 0.4 + Math.random() * 0.6;
    pctx.beginPath();
    pctx.arc(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, 0.8 + Math.random() * 1.4, 0, Math.PI * 2);
    pctx.fill();
  }
  pctx.restore();
}

function glitter(p) {
  pctx.save();
  pctx.clip(silhouette(tpl()));
  const R = brushSize * 1.6;
  for (let i = 0; i < 3; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random()) * R;
    const x = p.x + Math.cos(a) * r;
    const y = p.y + Math.sin(a) * r;
    const s = 1.5 + Math.random() * (brushSize * 0.18 + 1.5);
    pctx.strokeStyle = Math.random() < 0.4 ? '#ffffff' : currentColor;
    pctx.lineWidth = Math.max(1, s * 0.35);
    pctx.globalAlpha = 0.7 + Math.random() * 0.3;
    pctx.beginPath();
    pctx.moveTo(x - s, y);
    pctx.lineTo(x + s, y);
    pctx.moveTo(x, y - s);
    pctx.lineTo(x, y + s);
    pctx.stroke();
    pctx.globalAlpha = 1;
    pctx.fillStyle = '#ffffff';
    pctx.beginPath();
    pctx.arc(x, y, Math.max(0.8, s * 0.18), 0, Math.PI * 2);
    pctx.fill();
  }
  pctx.restore();
}

function starPath(ctx, x, y, R) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? R * 0.45 : R;
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr;
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function heartPath(ctx, x, y, R) {
  ctx.beginPath();
  ctx.moveTo(x, y + R * 0.9);
  ctx.bezierCurveTo(x - R * 1.3, y + R * 0.1, x - R * 0.8, y - R * 0.9, x, y - R * 0.25);
  ctx.bezierCurveTo(x + R * 0.8, y - R * 0.9, x + R * 1.3, y + R * 0.1, x, y + R * 0.9);
  ctx.closePath();
}

function stamp(p) {
  pctx.save();
  pctx.clip(silhouette(tpl()));
  const R = brushSize * 0.9 + 4;
  if (currentTool === 'star') starPath(pctx, p.x, p.y, R);
  else heartPath(pctx, p.x, p.y, R);
  pctx.fillStyle = currentColor;
  pctx.fill();
  pctx.lineWidth = 2;
  pctx.strokeStyle = 'rgba(23,55,83,.8)';
  pctx.stroke();
  pctx.restore();
  lastStamp = p;
}

const isStamp = () => currentTool === 'star' || currentTool === 'heart';

function applyTool(p) {
  if (currentTool === 'spray') { spray(p); last = p; }
  else if (currentTool === 'glitter') { glitter(p); last = p; }
  else if (isStamp()) {
    const R = brushSize * 0.9 + 4;
    if (!lastStamp || Math.hypot(p.x - lastStamp.x, p.y - lastStamp.y) > R * 2.2) stamp(p);
  } else {
    strokeTo(p);
  }
}

board.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  try { board.setPointerCapture(e.pointerId); } catch (_) { /* synthetic/stale pointer */ }
  const p = boardPoint(e);
  if (currentTool === 'fill') {
    // hit-test front-to-back
    const parts = [...tpl().parts].reverse();
    for (const part of parts) {
      if (bctx.isPointInPath(getPath(part.path), p.x, p.y)) {
        snapshot();
        partColors[part.id] = currentColor;
        // clear brush strokes on that part so the fill shows through
        pctx.save();
        pctx.clip(getPath(part.path));
        pctx.clearRect(0, 0, VIEW_W, VIEW_H);
        pctx.restore();
        render();
        break;
      }
    }
    return;
  }
  snapshot();
  drawing = true;
  last = p;
  lastStamp = null;
  if (isStamp()) { stamp(p); }
  else applyTool({ x: p.x + 0.01, y: p.y + 0.01 }); // dot on tap
  render();
});

board.addEventListener('pointermove', (e) => {
  if (!drawing) return;
  const coalesced = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
  for (const ev of (coalesced.length ? coalesced : [e])) {
    applyTool(boardPoint(ev));
  }
  render();
});

const stopDraw = () => {
  if (drawing && currentTool === 'marker') {
    // commit the in-progress marker stroke at constant alpha
    pctx.save();
    pctx.clip(silhouette(tpl()));
    pctx.globalAlpha = MARKER_ALPHA;
    pctx.drawImage(strokeLayer, 0, 0);
    pctx.restore();
    sctx.clearRect(0, 0, VIEW_W, VIEW_H);
  }
  drawing = false;
  last = null;
  render();
};
board.addEventListener('pointerup', stopDraw);
board.addEventListener('pointercancel', stopDraw);

// ---------- publish ----------
const toast = document.getElementById('toast');
document.getElementById('publish').addEventListener('click', async () => {
  const out = document.createElement('canvas');
  out.width = VIEW_W;
  out.height = VIEW_H;
  const octx = out.getContext('2d');
  drawCreature(octx, tpl(), partColors, paintLayer); // transparent background
  const name = document.getElementById('name-input').value.trim();
  try {
    const res = await fetch(`/api/creatures${qs}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: currentType, name, size: fishSize, image: out.toDataURL('image/png') }),
    });
    if (!res.ok) throw new Error('publish failed');
    document.getElementById('toast-msg').textContent =
      (name ? name + ' is' : 'Your friend is') + ' swimming to the aquarium!';
    toast.classList.add('show');
  } catch (err) {
    document.getElementById('toast-msg').textContent = 'Oops, could not reach the aquarium 😢 Try again!';
    toast.classList.add('show');
  }
});

document.getElementById('toast-again').addEventListener('click', () => {
  toast.classList.remove('show');
  document.getElementById('name-input').value = '';
  resetCreature(currentType);
});


resetCreature('fish');
