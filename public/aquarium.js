// The aquarium: bright cartoon underwater scene (vector style, drawn in code,
// pre-rendered ONCE into a static layer for performance) with cheap animated
// touches: light rays, drifting particles, caustic patches, swaying weeds,
// bubbles, surface shimmer.
//
// Performance notes:
//   - background, vignette, shadow/caustic sprites are all pre-rendered
//   - creature depth (dim/blur for far fish) is baked into a sprite at load,
//     never via per-frame ctx.filter (that was the lag)
//
// Creatures animate per kind:
//   swim    — burst-and-glide, banks into turns, sine slice-warp tail
//   paddle  — slow gentle version (turtle)
//   scuttle — sideways on the sand with a leg-bounce (crab)
//   crawl   — very slow floor glide with a body stretch (snail)
// Creatures arrive live over SSE when published from the drawing page.

const canvas = document.getElementById('tank');
const ctx = canvas.getContext('2d');
const DPR = Math.min(window.devicePixelRatio || 1, 2);

let W = 0, H = 0, SAND_H = 0;

const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

let bgLayer, vignetteLayer, weeds = [], particles = [];

function resize() {
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = W * DPR;
  canvas.height = H * DPR;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  SAND_H = Math.max(80, H * 0.2);
  buildBackground();
  buildVignette();
  buildWeeds();
  buildParticles();
}

// ---------- cartoon scene (static, drawn once) ----------
function buildBackground() {
  bgLayer = document.createElement('canvas');
  bgLayer.width = W;
  bgLayer.height = H;
  const g = bgLayer.getContext('2d');
  g.lineCap = 'round';
  g.lineJoin = 'round';

  // water
  const water = g.createLinearGradient(0, 0, 0, H);
  water.addColorStop(0, '#8de4f7');
  water.addColorStop(0.3, '#46bbe3');
  water.addColorStop(0.65, '#1d8ac0');
  water.addColorStop(1, '#0e6298');
  g.fillStyle = water;
  g.fillRect(0, 0, W, H);

  // big soft light from the top centre
  const glow = g.createRadialGradient(W * 0.55, -H * 0.2, 10, W * 0.55, -H * 0.2, H * 0.95);
  glow.addColorStop(0, 'rgba(255,255,255,.35)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, W, H);

  // static wide beams
  g.fillStyle = 'rgba(255,255,255,.07)';
  for (const [dx, wTop, wBot] of [[-0.06, 0.02, 0.1], [0, 0.03, 0.14], [0.07, 0.02, 0.09]]) {
    const cxr = W * (0.55 + dx);
    g.beginPath();
    g.moveTo(cxr - W * wTop, -10);
    g.lineTo(cxr + W * wTop, -10);
    g.lineTo(cxr + W * wBot + W * 0.06, H * 0.95);
    g.lineTo(cxr - W * wBot + W * 0.06, H * 0.95);
    g.closePath();
    g.fill();
  }

  // distant school of fish silhouettes (top-left)
  g.fillStyle = 'rgba(12, 86, 130, .55)';
  const sx0 = W * 0.1, sy0 = H * 0.12;
  for (let i = 0; i < 12; i++) {
    const fx = sx0 + rnd(-W * 0.05, W * 0.07);
    const fy = sy0 + rnd(-H * 0.06, H * 0.08);
    fishSilhouette(g, fx, fy, rnd(10, 20));
  }

  // far ridges (two depths)
  ridge(g, H * 0.52, H * 0.14, 'rgba(16, 96, 142, .75)');
  ridge(g, H * 0.64, H * 0.12, 'rgba(9, 73, 115, .85)');

  // mid plateaus with green tops (left + right clusters)
  plateau(g, W * 0.1, H * 0.66, W * 0.16);
  plateau(g, W * 0.04, H * 0.74, W * 0.12);
  plateau(g, W * 0.88, H * 0.68, W * 0.15);
  plateau(g, W * 0.95, H * 0.76, W * 0.11);

  // dark silhouette weeds along the ridges
  g.strokeStyle = 'rgba(9, 70, 110, .8)';
  for (let i = 0; i < Math.max(8, W / 140); i++) {
    const wx = rnd(0, W);
    const wy = H * rnd(0.6, 0.74);
    silhouetteWeed(g, wx, wy, rnd(H * 0.04, H * 0.1));
  }

  // sand with wavy top edge
  const sandTop = H - SAND_H;
  const sand = g.createLinearGradient(0, sandTop, 0, H);
  sand.addColorStop(0, '#fbe294');
  sand.addColorStop(0.5, '#f3cd74');
  sand.addColorStop(1, '#e0ad55');
  g.fillStyle = sand;
  g.beginPath();
  g.moveTo(0, sandTop + 14);
  let x = 0;
  while (x < W) {
    const seg = rnd(110, 220);
    g.quadraticCurveTo(x + seg / 2, sandTop + rnd(-18, 26), x + seg, sandTop + rnd(2, 20));
    x += seg;
  }
  g.lineTo(W, H);
  g.lineTo(0, H);
  g.closePath();
  g.fill();
  // bright rim on the sand edge
  g.strokeStyle = 'rgba(255, 244, 200, .5)';
  g.lineWidth = 5;
  g.stroke();

  // dune patches
  g.fillStyle = 'rgba(214, 160, 70, .45)';
  for (let i = 0; i < Math.max(4, W / 260); i++) {
    g.beginPath();
    g.ellipse(rnd(0, W), H - rnd(SAND_H * 0.1, SAND_H * 0.55), rnd(60, 150), rnd(10, 20), 0, 0, Math.PI * 2);
    g.fill();
  }

  // ---- decor clusters ----
  const floor = H - SAND_H * 0.45;
  // left: bumpy corals + rock + shells
  bumpyCoral(g, W * 0.09, floor - 16, 52, '#e8622d', '#c1471c');
  bumpyCoral(g, W * 0.045, floor + 4, 34, '#79c142', '#56a02b');
  bumpyCoral(g, W * 0.15, floor + 8, 38, '#d18a3f', '#b06a28');
  rock(g, W * 0.2, floor + 18, 26);
  spiralShell(g, W * 0.24, floor + 22, 16);
  // middle: small stones + shell
  rock(g, W * 0.46, floor + 24, 14);
  spiralShell(g, W * 0.55, floor + 26, 12);
  rock(g, W * 0.62, floor + 20, 10);
  // right: pink brain corals + rock + shell
  brainCoral(g, W * 0.83, floor + 6, 34);
  brainCoral(g, W * 0.875, floor + 14, 24);
  rock(g, W * 0.93, floor + 10, 30);
  spiralShell(g, W * 0.78, floor + 24, 14);

  // bright static seaweed accents near the plateaus
  staticWeed(g, W * 0.13, floor - 50, H * 0.16, '#7fd069');
  staticWeed(g, W * 0.165, floor - 40, H * 0.12, '#c9d44b');
  staticWeed(g, W * 0.86, floor - 46, H * 0.15, '#7fd069');
  staticWeed(g, W * 0.9, floor - 36, H * 0.11, '#3fae74');
}

function fishSilhouette(g, x, y, s) {
  g.beginPath();
  g.ellipse(x, y, s, s * 0.42, 0, 0, Math.PI * 2);
  g.moveTo(x + s * 0.9, y);
  g.lineTo(x + s * 1.5, y - s * 0.5);
  g.lineTo(x + s * 1.5, y + s * 0.5);
  g.closePath();
  g.fill();
}

function ridge(g, yBase, amp, color) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(0, yBase);
  let x = 0;
  while (x < W) {
    const seg = rnd(W * 0.12, W * 0.28);
    g.quadraticCurveTo(x + seg / 2, yBase - rnd(amp * 0.3, amp), x + seg, yBase - rnd(-amp * 0.15, amp * 0.4));
    x += seg;
  }
  g.lineTo(W, H);
  g.lineTo(0, H);
  g.closePath();
  g.fill();
}

function plateau(g, cx, cy, w) {
  const h = w * 0.22;
  // underside skirt
  g.fillStyle = '#1e7a72';
  g.beginPath();
  g.ellipse(cx, cy + h * 0.45, w * 0.42, h * 0.7, 0, 0, Math.PI * 2);
  g.fill();
  // green top
  g.fillStyle = '#3cb184';
  g.beginPath();
  g.ellipse(cx, cy, w * 0.5, h, 0, 0, Math.PI * 2);
  g.fill();
  // mossy spots
  g.fillStyle = 'rgba(24, 124, 96, .6)';
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    g.ellipse(cx + rnd(-w * 0.3, w * 0.3), cy + rnd(-h * 0.3, h * 0.3), rnd(6, 14), rnd(3, 7), 0, 0, Math.PI * 2);
    g.fill();
  }
}

function silhouetteWeed(g, x, y, h) {
  g.lineWidth = rnd(3, 5);
  for (let b = -1; b <= 1; b++) {
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + b * h * 0.3, y - h * 0.6, x + b * h * 0.45, y - h * rnd(0.8, 1.1));
    g.stroke();
  }
}

function staticWeed(g, x, y, h, color) {
  g.strokeStyle = color;
  g.lineWidth = 6;
  for (let b = -1; b <= 1; b++) {
    g.beginPath();
    g.moveTo(x, y + 30);
    g.quadraticCurveTo(x + b * 18, y - h * 0.5, x + b * h * 0.35, y - h);
    g.stroke();
  }
}

function bumpyCoral(g, x, y, r, base, dot) {
  g.fillStyle = base;
  g.beginPath();
  g.arc(x, y, r, Math.PI, 0);
  g.closePath();
  g.fill();
  g.fillStyle = dot;
  for (let i = 0; i < 7; i++) {
    const a = rnd(Math.PI * 1.1, Math.PI * 1.9);
    const rr = rnd(r * 0.2, r * 0.75);
    g.beginPath();
    g.arc(x + Math.cos(a) * rr, y + Math.sin(a) * rr, rnd(3, r * 0.14), 0, Math.PI * 2);
    g.fill();
  }
}

function brainCoral(g, x, y, r) {
  g.fillStyle = '#ef7bb0';
  g.beginPath();
  g.arc(x, y, r, Math.PI, 0);
  g.closePath();
  g.fill();
  g.strokeStyle = '#d4509a';
  g.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const sx = x - r * 0.6 + i * r * 0.6;
    g.beginPath();
    g.arc(sx, y - r * 0.35, r * 0.18, 0, Math.PI * 1.5);
    g.stroke();
  }
}

function rock(g, x, y, r) {
  g.fillStyle = '#5a6b78';
  g.beginPath();
  g.ellipse(x, y, r, r * 0.65, rnd(-0.15, 0.15), 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(160, 185, 205, .6)';
  g.lineWidth = 3;
  g.beginPath();
  g.ellipse(x - r * 0.15, y - r * 0.2, r * 0.55, r * 0.3, -0.3, Math.PI * 1.1, Math.PI * 1.9);
  g.stroke();
}

function spiralShell(g, x, y, r) {
  g.fillStyle = '#f4e2c0';
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#c79a5e';
  g.lineWidth = 2.5;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.moveTo(x + r * 0.55, y);
  g.arc(x, y, r * 0.55, 0, Math.PI * 1.2);
  g.moveTo(x + r * 0.25, y);
  g.arc(x, y, r * 0.25, 0, Math.PI);
  g.stroke();
}

function buildVignette() {
  vignetteLayer = document.createElement('canvas');
  vignetteLayer.width = W;
  vignetteLayer.height = H;
  const g = vignetteLayer.getContext('2d');
  const v = g.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.5, W / 2, H * 0.5, Math.max(W, H) * 0.8);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(4, 30, 60, .3)');
  g.fillStyle = v;
  g.fillRect(0, 0, W, H);
}

// animated foreground weeds (few, cheap)
function buildWeeds() {
  weeds = [];
  const spots = [W * 0.18, W * 0.8];
  for (const sxp of spots) {
    for (let r = 0; r < 4; r++) {
      weeds.push({
        x: sxp + rnd(-30, 30),
        h: rnd(H * 0.1, H * 0.22),
        w: rnd(6, 11),
        phase: rnd(0, Math.PI * 2),
        sway: rnd(0.5, 1),
        amp: rnd(10, 24),
        hue: rnd(90, 150),
        light: rnd(38, 50),
      });
    }
  }
}

function buildParticles() {
  particles = [];
  const n = Math.floor(W / 30);
  for (let i = 0; i < n; i++) {
    particles.push({
      x: rnd(0, W), y: rnd(0, H),
      z: rnd(0.3, 1),
      vx: rnd(-4, 4), wob: rnd(0, Math.PI * 2),
    });
  }
}

window.addEventListener('resize', resize);

// ---------- sprites (pre-rendered, reused every frame) ----------
function makeRadialSprite(size, color) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
  grad.addColorStop(0, color);
  grad.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}
const shadowSprite = makeRadialSprite(128, 'rgba(5, 12, 20, .55)');
const causticSprite = makeRadialSprite(128, 'rgba(215, 245, 255, .5)');

resize();

// ---------- animated light & particles ----------
function drawRays(t) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) {
    const topX = W * (0.35 + i * 0.13) + Math.sin(t * 0.12 + i * 1.7) * W * 0.04;
    const width = W * 0.02;
    const alpha = 0.04 + 0.035 * (0.5 + 0.5 * Math.sin(t * 0.2 + i * 2.1));
    const grad = ctx.createLinearGradient(topX, 0, topX + W * 0.06, H * 0.9);
    grad.addColorStop(0, `rgba(255,255,255,${alpha})`);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(topX - width, -10);
    ctx.lineTo(topX + width, -10);
    ctx.lineTo(topX + width * 3 + W * 0.05, H * 0.9);
    ctx.lineTo(topX - width * 3 + W * 0.05, H * 0.9);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawCaustics(t) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 9; k++) {
    const speed = 14 + (k % 3) * 7;
    const cx = (((k * 0.34 + 0.05) * W) + Math.sin(t * 0.4 + k * 1.9) * 60 + t * speed) % (W + 200) - 100;
    const cy = H - SAND_H * (k % 2 ? 0.28 : 0.5) + Math.sin(t * 0.7 + k) * 5;
    const s = 90 + (k % 4) * 36;
    ctx.globalAlpha = 0.12 + 0.1 * (0.5 + 0.5 * Math.sin(t * 0.9 + k * 2.4));
    ctx.drawImage(causticSprite, cx - s / 2, cy - s * 0.16, s, s * 0.32);
  }
  ctx.restore();
}

function drawParticles(dt, t) {
  ctx.save();
  for (const p of particles) {
    p.x += (p.vx + Math.sin(t * 0.6 + p.wob) * 3) * p.z * dt;
    p.y += Math.sin(t * 0.4 + p.wob * 2) * 2.4 * p.z * dt - 1.6 * p.z * dt;
    if (p.x < -10) p.x = W + 10;
    if (p.x > W + 10) p.x = -10;
    if (p.y < -10) p.y = H + 10;
    ctx.globalAlpha = 0.05 + 0.1 * p.z;
    ctx.fillStyle = '#eaf8ff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 0.8 + 1.5 * p.z, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawWeeds(t) {
  const baseY = H - SAND_H * 0.4;
  for (const r of weeds) {
    const segs = 7;
    const pts = [];
    for (let s = 0; s <= segs; s++) {
      const f = s / segs;
      pts.push({
        x: r.x + Math.sin(t * r.sway + r.phase + f * 2.2) * r.amp * f * f,
        y: baseY - r.h * f,
      });
    }
    ctx.fillStyle = `hsl(${r.hue}, 55%, ${r.light}%)`;
    ctx.beginPath();
    for (let s = 0; s <= segs; s++) {
      const wHalf = r.w * (1 - (s / segs) * 0.85) * 0.5;
      s === 0 ? ctx.moveTo(pts[s].x - wHalf, pts[s].y) : ctx.lineTo(pts[s].x - wHalf, pts[s].y);
    }
    for (let s = segs; s >= 0; s--) {
      const wHalf = r.w * (1 - (s / segs) * 0.85) * 0.5;
      ctx.lineTo(pts[s].x + wHalf, pts[s].y);
    }
    ctx.closePath();
    ctx.fill();
  }
}

function drawSurface(t) {
  ctx.save();
  const band = ctx.createLinearGradient(0, 0, 0, 50);
  band.addColorStop(0, 'rgba(235, 252, 255, .4)');
  band.addColorStop(1, 'rgba(235, 252, 255, 0)');
  ctx.fillStyle = band;
  ctx.fillRect(0, 0, W, 50);
  ctx.globalAlpha = 0.4;
  ctx.strokeStyle = 'rgba(255,255,255,.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = 10 + Math.sin(x * 0.018 + t * 1.1) * 3.5 + Math.sin(x * 0.041 - t * 0.7) * 2;
    x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}

// ---------- creatures ----------
const KIND_CONF = {
  swim:    { w: [110, 175], speed: [30, 62],  amp: 7,   waveFreq: 6,   yMin: 0.14, yMax: 0.62, tilt: 0.5 },
  paddle:  { w: [150, 210], speed: [14, 26],  amp: 3.5, waveFreq: 2.6, yMin: 0.2,  yMax: 0.6,  tilt: 0.3 },
  drift:   { w: [100, 150], speed: [6, 14],   yMin: 0.1,  yMax: 0.55 },
  hover:   { w: [130, 190], speed: [8, 16] },
  scuttle: { w: [110, 150], speed: [22, 45] },
  crawl:   { w: [100, 140], speed: [3, 7] },
};
const TYPE_KIND = {
  fish: 'swim', nemo: 'swim', longfish: 'swim', goldfish: 'swim', guppy: 'swim',
  tetra: 'swim', angelfish: 'swim', discus: 'swim', tigerbarb: 'swim', redtail: 'swim',
  cichlid: 'swim', yellowfish: 'swim', pleco: 'swim', gourami: 'swim', koi: 'swim',
  whale: 'swim', shark: 'swim',
  jellyfish: 'drift', octopus: 'hover',
  turtle: 'paddle', crab: 'scuttle', snail: 'crawl',
};

// per-type overrides on top of the kind config
const TYPE_TWEAK = {
  whale:   { size: [300, 420], speed: 0.5, freq: 0.45, amp: 0.7, zMin: 0.85, yMin: 0.22, yMax: 0.55 },
  shark:   { size: [180, 260], speed: 1.15, freq: 0.8, amp: 0.8, zMin: 0.7 },
  koi:     { size: [150, 220], speed: 0.8 },
  guppy:   { size: [80, 120], speed: 1.1 },
  tetra:   { size: [70, 105], speed: 1.2 },
  nemo:    { size: [95, 150] },
  goldfish: { speed: 0.85 },
  angelfish: { speed: 0.7, freq: 0.7 },
  discus:  { speed: 0.65, freq: 0.6 },
  pleco:   { size: [120, 175], speed: 0.4, freq: 0.5, yMin: 0.5, yMax: 0.66, zMin: 0.85 },
};

const creatures = [];

class Creature {
  constructor(data, isNew) {
    this.id = data.id;
    this.name = data.name;
    this.kind = TYPE_KIND[data.type] || 'swim';
    const conf = KIND_CONF[this.kind];
    this.conf = conf;
    const tw = TYPE_TWEAK[data.type] || {};
    this.freqMul = tw.freq || 1;
    this.ampMul = tw.amp || 1;
    this.yMin = tw.yMin ?? conf.yMin;
    this.yMax = tw.yMax ?? conf.yMax;
    // depth: far fish are smaller, slower, dimmer (baked into the sprite once)
    this.z = (this.kind === 'swim' || this.kind === 'paddle') ? rnd(tw.zMin ?? 0.6, 1) : 1;
    const sizeRange = tw.size || conf.w;
    const sizeMul = clamp(data.size || 1, 1, 10);
    this.w = rnd(sizeRange[0], sizeRange[1]) * this.z * sizeMul;
    this.h = this.w * (384 / 512);
    this.baseSpeed = rnd(conf.speed[0], conf.speed[1]) * (0.55 + 0.45 * this.z) * (tw.speed || 1);
    this.dir = Math.random() < 0.5 ? -1 : 1; // -1 = facing left (native art)
    this.flip = -this.dir;
    this.x = rnd(this.w, W - this.w);
    this.phase = rnd(0, Math.PI * 2);
    this.bobPhase = rnd(0, Math.PI * 2);
    this.glidePhase = rnd(0, Math.PI * 2);
    this.turnAt = rnd(4, 14);
    this.age = 0;
    this.born = isNew;
    this.labelUntil = isNew ? 8 : 0;
    this.vy = 0;
    this.vyTarget = rnd(-10, 10);
    this.vyTimer = rnd(1, 3);
    this.turnBoost = 0;   // 1 right after a turn, decays — extra kick + tail beat
    this.ampNow = 1;

    if (this.kind === 'scuttle' || this.kind === 'crawl' || this.kind === 'hover') {
      this.y = this.floorY();
    } else {
      this.y = rnd(H * this.yMin, H * this.yMax);
      this.vy = rnd(-6, 6);
    }

    this.img = new Image();
    this.ready = false;
    this.img.onload = () => {
      // bake the depth look once — per-frame ctx.filter is too slow
      if (this.z < 0.97) {
        const c = document.createElement('canvas');
        c.width = this.img.width;
        c.height = this.img.height;
        const g = c.getContext('2d');
        g.filter = `brightness(${(0.8 + 0.2 * this.z).toFixed(2)})`
          + ` saturate(${(0.75 + 0.25 * this.z).toFixed(2)})`
          + ` blur(${((1 - this.z) * 1.2).toFixed(1)}px)`;
        g.drawImage(this.img, 0, 0);
        this.sprite = c;
      } else {
        this.sprite = this.img;
      }
      this.ready = true;
    };
    this.img.src = data.image;
  }

  floorY() { return H - SAND_H * 0.45 - this.h * 0.52; }

  update(dt) {
    this.age += dt;
    const margin = this.w * 0.6;

    // burst-and-glide: real fish don't move at constant speed
    let speedMul = 1;
    if (this.kind === 'swim') {
      speedMul = 0.45 + 1.1 * Math.pow(Math.max(0, Math.sin(this.age * 1.2 + this.glidePhase)), 2);
    } else if (this.kind === 'paddle') {
      speedMul = 0.6 + 0.6 * Math.pow(Math.max(0, Math.sin(this.age * 0.8 + this.glidePhase)), 2);
    }
    this.turnBoost = Math.max(0, this.turnBoost - dt * 1.2);
    speedMul *= 1 + this.turnBoost * 0.9;
    this.speed = this.baseSpeed * speedMul;
    this.x += this.dir * this.speed * dt;

    this.turnAt -= dt;
    const turn = (d) => { this.dir = d; this.turnAt = rnd(5, 16); this.turnBoost = 1; };
    if (this.x < margin) turn(1);
    else if (this.x > W - margin) turn(-1);
    else if (this.turnAt <= 0) turn(-this.dir);

    this.flip += (-this.dir - this.flip) * Math.min(1, dt * 4.5);

    if (this.kind === 'swim' || this.kind === 'paddle') {
      this.phase += dt * this.conf.waveFreq * this.freqMul * (0.45 + speedMul * 0.9);
      // tail beat grows with effort: bursts and turns wag harder, glides go calm
      this.ampNow = (0.55 + speedMul * 0.55) * (1 + this.turnBoost * 0.6);
      // smooth vertical wander: ease toward a drifting target instead of jumping
      this.vyTimer -= dt;
      if (this.vyTimer <= 0) { this.vyTarget = rnd(-12, 12); this.vyTimer = rnd(1.5, 4); }
      this.vy += (this.vyTarget - this.vy) * Math.min(1, dt * 1.5);
      this.y += this.vy * dt + Math.sin(this.age * 0.7 + this.bobPhase) * 6 * dt;
      const top = H * this.yMin, bot = H * this.yMax;
      if (this.y < top) { this.y = top; this.vy = Math.abs(this.vy); this.vyTarget = Math.abs(this.vyTarget); }
      if (this.y > bot) { this.y = bot; this.vy = -Math.abs(this.vy); this.vyTarget = -Math.abs(this.vyTarget); }
    } else if (this.kind === 'drift') {
      // jellyfish: each bell pulse pushes it up, then it slowly sinks
      this.phase += dt * 2.4;
      const pulse = Math.max(0, Math.sin(this.phase));
      this.y += (10 - 30 * pulse) * dt * (this.h / 100);
      const top = H * this.yMin, bot = H * this.yMax;
      if (this.y < top) this.y = top;
      if (this.y > bot) this.y = bot;
    } else if (this.kind === 'hover') {
      // octopus: bobs gently just above the floor
      this.phase += dt * 1.5;
      this.y = this.floorY() - 14 - Math.sin(this.age * 0.8 + this.bobPhase) * 14;
    } else {
      this.phase += dt * this.speed * 0.35;
      this.y = this.floorY();
    }

    if (Math.random() < dt * 0.22) {
      spawnBubble(this.x - this.dir * this.w * 0.45, this.y - this.h * 0.1, rnd(1.5, 3.2));
    }
  }

  drawShadow() {
    if (!this.ready) return;
    const floorTop = H - SAND_H * 0.35;
    const dAbove = clamp(floorTop - this.y, 0, H * 0.6);
    const fade = 1 - dAbove / (H * 0.6);
    if (fade <= 0) return;
    const rx = this.w * 0.42 * (0.6 + 0.4 * fade);
    ctx.globalAlpha = 0.5 * fade * fade;
    ctx.drawImage(shadowSprite, this.x - rx, floorTop - rx * 0.22, rx * 2, rx * 0.44);
    ctx.globalAlpha = 1;
  }

  draw() {
    if (!this.ready) return;
    const pop = this.born ? Math.min(1, this.age / 0.7) : 1;
    const s = pop < 1 ? pop * (1 + Math.sin(pop * Math.PI) * 0.18 * (1 - pop)) : 1;

    ctx.save();
    ctx.translate(this.x, this.y);

    if (this.kind === 'swim' || this.kind === 'paddle') {
      const vx = this.dir * Math.max(this.speed, 8);
      const tilt = (this.dir === 1 ? Math.atan2(this.vy, vx) : Math.atan2(-this.vy, -vx)) * this.conf.tilt;
      ctx.rotate(clamp(tilt, -0.3, 0.3));
      const fx = Math.abs(this.flip) < 0.12 ? (this.flip < 0 ? -0.12 : 0.12) : this.flip;
      // subtle body roll so the fish never looks like a flat cutout
      const roll = 1 + 0.02 * Math.sin(this.age * 2.1 + this.bobPhase);
      ctx.scale(fx * s, s * roll);
      this.drawWavy();
    } else if (this.kind === 'drift') {
      // bell squeeze: narrows and lengthens on each pulse
      const p = Math.sin(this.phase);
      ctx.rotate(Math.sin(this.age * 0.5 + this.bobPhase) * 0.08);
      ctx.scale(s * (1 - 0.06 * p), s * (1 + 0.08 * p));
      ctx.drawImage(this.sprite, -this.w / 2, -this.h / 2, this.w, this.h);
    } else if (this.kind === 'hover') {
      ctx.rotate(Math.sin(this.age * 0.7 + this.bobPhase) * 0.06);
      const p = 1 + Math.sin(this.phase) * 0.03;
      ctx.scale(s * p, s / p);
      ctx.drawImage(this.sprite, -this.w / 2, -this.h / 2, this.w, this.h);
    } else if (this.kind === 'scuttle') {
      ctx.scale(s, s);
      const hop = Math.abs(Math.sin(this.phase * 2.2)) * this.h * 0.045;
      ctx.translate(0, -hop);
      ctx.rotate(Math.sin(this.phase * 2.2) * 0.04);
      ctx.drawImage(this.sprite, -this.w / 2, -this.h / 2, this.w, this.h);
    } else { // crawl
      const fx = Math.abs(this.flip) < 0.12 ? (this.flip < 0 ? -0.12 : 0.12) : this.flip;
      ctx.scale(fx * s, s);
      const stretch = 1 + Math.sin(this.phase * 2) * 0.035;
      ctx.scale(stretch, 1 / stretch);
      ctx.drawImage(this.sprite, -this.w / 2, -this.h / 2, this.w, this.h);
    }
    ctx.restore();

    if (this.labelUntil > this.age && this.name) this.drawLabel();
  }

  // vertical slice warp: head steady, tail (right side of source art) wags.
  // Amplitude follows swimming effort (this.ampNow) and a faint counter-sway
  // keeps the head alive instead of pinned.
  drawWavy() {
    const S = 22;
    const sw = this.sprite.width / S;
    const dw = this.w / S;
    const amp = this.conf.amp * this.ampMul * (this.w / 150) * this.ampNow;
    for (let i = 0; i < S; i++) {
      const t = i / S; // 0 = head, 1 = tail
      const off = Math.sin(this.phase - t * 2.4) * amp * (0.15 + 0.85 * t * t)
        - Math.sin(this.phase) * amp * 0.1 * (1 - t);
      ctx.drawImage(
        this.sprite,
        i * sw, 0, sw, this.sprite.height,
        -this.w / 2 + i * dw, -this.h / 2 + off, dw + 1.2, this.h
      );
    }
  }

  drawLabel() {
    const alpha = Math.min(1, this.labelUntil - this.age);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '700 15px -apple-system, "Segoe UI", sans-serif';
    const tw = ctx.measureText(this.name).width;
    const lx = this.x, ly = this.y - this.h * 0.75;
    ctx.fillStyle = 'rgba(2, 36, 76, .7)';
    ctx.beginPath();
    ctx.roundRect(lx - tw / 2 - 10, ly - 14, tw + 20, 26, 13);
    ctx.fill();
    ctx.fillStyle = '#eaf6ff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.name, lx, ly);
    ctx.restore();
  }
}

// tap/click a creature → show its name
canvas.addEventListener('pointerdown', (e) => {
  for (const c of creatures) {
    if (Math.abs(e.clientX - c.x) < c.w * 0.6 && Math.abs(e.clientY - c.y) < c.h * 0.6) {
      c.labelUntil = c.age + 4;
      sound.bubble(1.3);
    }
  }
});

// ---------- bubbles ----------
const bubbles = [];
let lastBubbleSnd = 0;
function spawnBubble(x, y, r) {
  bubbles.push({ x, y, r, vy: 26 + r * 9, wob: rnd(0, Math.PI * 2) });
  const now = performance.now();
  if (now - lastBubbleSnd > 250 && Math.random() < 0.3) {
    lastBubbleSnd = now;
    sound.bubble();
  }
}
function updateBubbles(dt, t) {
  if (Math.random() < dt * 1.1) spawnBubble(rnd(0, W), H - SAND_H, rnd(1.5, 5));
  for (let i = bubbles.length - 1; i >= 0; i--) {
    const b = bubbles[i];
    b.y -= b.vy * dt;
    b.x += Math.sin(t * 2.2 + b.wob) * (6 + b.r * 2.5) * dt;
    b.r += dt * 0.6;
    if (b.y < 18) bubbles.splice(i, 1);
  }
  for (const b of bubbles) {
    ctx.globalAlpha = clamp((b.y - 18) / 60, 0, 1);
    ctx.strokeStyle = 'rgba(235, 250, 255, .7)';
    ctx.fillStyle = 'rgba(235, 250, 255, .14)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.7)';
    ctx.beginPath();
    ctx.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, Math.max(0.6, b.r * 0.22), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ---------- main loop ----------
let lastT = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  const t = now / 1000;

  ctx.drawImage(bgLayer, 0, 0, W, H);
  drawRays(t);
  drawParticles(dt, t);

  for (const c of creatures) c.update(dt);

  drawCaustics(t);
  for (const c of creatures) c.drawShadow();
  drawWeeds(t);

  // far creatures first, near ones in front
  const sorted = [...creatures].sort((a, b) => a.z - b.z);
  for (const c of sorted) c.draw();

  updateBubbles(dt, t);
  drawSurface(t);
  ctx.drawImage(vignetteLayer, 0, 0, W, H);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---------- session ----------
const SESSION = new URLSearchParams(location.search).get('s') || '';
const qs = SESSION ? `?s=${SESSION}` : '';

// ---------- data ----------
async function load() {
  const res = await fetch(`/api/creatures${qs}`);
  const list = await res.json();
  for (const data of list) creatures.push(new Creature(data, false));

  const info = await (await fetch(`/api/info${qs}`)).json();
  const drawUrl = info.drawUrls[0] || `${location.origin}/draw${qs}`;
  const btn = document.getElementById('draw-btn');
  if (btn) { btn.dataset.href = drawUrl; btn.title = drawUrl; }
}
load();

const es = new EventSource(`/api/stream${qs}`);
es.addEventListener('add', (e) => {
  const data = JSON.parse(e.data);
  const c = new Creature(data, true);
  c.x = c.dir === 1 ? -c.w : W + c.w;
  creatures.push(c);
  for (let i = 0; i < 10; i++) spawnBubble(c.x + rnd(-30, 30), c.y + rnd(-30, 30), rnd(2, 5));
  sound.bloop();
});
es.addEventListener('remove', (e) => {
  const { id } = JSON.parse(e.data);
  const i = creatures.findIndex((c) => c.id === id);
  if (i >= 0) creatures.splice(i, 1);
});
es.addEventListener('clear', () => { creatures.length = 0; });

// ---------- sound toggle ----------
const soundBtn = document.getElementById('sound-btn');
function setSoundUI(on) {
  soundBtn.textContent = on ? '🔊' : '🔇';
  soundBtn.classList.toggle('on', on);
}
soundBtn.addEventListener('click', async () => {
  if (sound.enabled) {
    await sound.disable();
    localStorage.setItem('aq-sound', 'off');
    setSoundUI(false);
  } else {
    const ok = await sound.enable();
    localStorage.setItem('aq-sound', 'on');
    setSoundUI(ok);
  }
});
setSoundUI(false);

if (localStorage.getItem('aq-sound') === 'on') {
  const arm = async () => {
    window.removeEventListener('pointerdown', arm);
    setSoundUI(await sound.enable());
  };
  window.addEventListener('pointerdown', arm);
}
