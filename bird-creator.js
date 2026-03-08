const canvas = document.getElementById('birdCanvas');
const ctx = canvas.getContext('2d');

// ── State ──
const state = {
  bgColor: '#e8f4f8',
  featherColor: '#E53935',
  eyeColor: '#2C2C2C',
  eyeColor2: null,
  beakColor: '#FF8F00',
  pattern: 'none',
  patternColor: '#2C2C2C',
  birdName: '',
  accessories: { hat: false, bowtie: false, scarf: false, crest: false }
};

// ── Palette data ──
const bgPalette = [
  { name: 'Sky',      color: '#e8f4f8' },
  { name: 'Lavender', color: '#e8e0f0' },
  { name: 'Peach',    color: '#f5e6da' },
  { name: 'Mint',     color: '#ddf0e6' },
  { name: 'Blush',    color: '#f5dde0' },
];

const featherPalette = [
  { name: 'Red',       color: '#E53935' },
  { name: 'Blue',      color: '#1E88E5' },
  { name: 'Yellow',    color: '#FDD835' },
  { name: 'Green',     color: '#43A047' },
  { name: 'Orange',    color: '#FB8C00' },
  { name: 'Purple',    color: '#8E24AA' },
  { name: 'Teal',      color: '#00897B' },
  { name: 'Pink',      color: '#EC407A' },
  { name: 'Gray',      color: '#9E9E9E' },
  { name: 'Brown',     color: '#6D4C41' },
  { name: 'White',     color: '#F5F5F0' },
  { name: 'Black',     color: '#2C2C2C' },
];

const eyePalette = [
  { name: 'Black',   color: '#2C2C2C' },
  { name: 'Brown',   color: '#795548' },
  { name: 'Orange',  color: '#E65100' },
  { name: 'Red',     color: '#C62828' },
  { name: 'Blue',    color: '#1565C0' },
  { name: 'Green',   color: '#2E7D32' },
  { name: 'Yellow',  color: '#F9A825' },
  { name: 'Blind',   color: '#A8C8D8', blind: true },
  { name: 'Heterochromia (Blue/Brown)', color: '#1565C0', color2: '#795548' },
];

const beakPalette = [
  { name: 'Orange',  color: '#FF8F00' },
  { name: 'Yellow',  color: '#FFD600' },
  { name: 'Red',     color: '#D32F2F' },
  { name: 'Black',   color: '#2C2C2C' },
  { name: 'Gray',    color: '#757575' },
  { name: 'Pink',    color: '#F48FB1' },
];

const patternColorPalette = [
  { name: 'Dark',    color: '#2C2C2C' },
  { name: 'Brown',   color: '#6D4C2A' },
  { name: 'White',   color: '#F5F5F0' },
  { name: 'Gray',    color: '#7A7A7A' },
  { name: 'Cream',   color: '#C4A46A' },
];

const patterns = ['none', 'speckled', 'striped'];

const accessoryList = [
  { key: 'hat',    label: 'Top Hat' },
  { key: 'bowtie', label: 'Bow Tie' },
  { key: 'scarf',  label: 'Scarf' },
  { key: 'crest',  label: 'Head Crest' },
];

// ── Build UI ──
function buildSwatches(containerId, palette, stateKey) {
  const container = document.getElementById(containerId);
  palette.forEach(p => {
    const el = document.createElement('div');
    const isActive = stateKey === 'eyeColor'
      ? state.eyeColor === p.color && state.eyeColor2 === (p.color2 || null)
      : state[stateKey] === p.color;
    el.className = 'swatch' + (isActive ? ' active' : '');
    if (p.color2) {
      el.style.background = `linear-gradient(135deg, ${p.color} 50%, ${p.color2} 50%)`;
    } else {
      el.style.background = p.color;
    }
    el.title = p.name;
    el.addEventListener('click', () => {
      state[stateKey] = p.color;
      if (stateKey === 'eyeColor') {
        state.eyeColor2 = p.color2 || null;
      }
      container.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
      el.classList.add('active');
      draw();
    });
    container.appendChild(el);
  });
}

function buildPatterns() {
  const container = document.getElementById('featherPatterns');
  patterns.forEach(p => {
    const el = document.createElement('button');
    el.className = 'pattern-btn' + (state.pattern === p ? ' active' : '');
    el.textContent = p.charAt(0).toUpperCase() + p.slice(1);
    el.addEventListener('click', () => {
      state.pattern = p;
      container.querySelectorAll('.pattern-btn').forEach(b => b.classList.remove('active'));
      el.classList.add('active');
      draw();
    });
    container.appendChild(el);
  });
}

function buildAccessories() {
  const container = document.getElementById('accessories');
  accessoryList.forEach(a => {
    const el = document.createElement('button');
    el.className = 'acc-btn' + (state.accessories[a.key] ? ' active' : '');
    el.textContent = a.label;
    el.addEventListener('click', () => {
      state.accessories[a.key] = !state.accessories[a.key];
      el.classList.toggle('active');
      draw();
    });
    container.appendChild(el);
  });
}

buildSwatches('bgColors', bgPalette, 'bgColor');
buildSwatches('featherColors', featherPalette, 'featherColor');
buildSwatches('eyeColors', eyePalette, 'eyeColor');
buildSwatches('beakColors', beakPalette, 'beakColor');
buildSwatches('patternColors', patternColorPalette, 'patternColor');
buildPatterns();
buildAccessories();

// ── Name input ──
document.getElementById('birdName').addEventListener('input', (e) => {
  state.birdName = e.target.value;
  draw();
});

// ── Export ──
document.getElementById('exportBtn').addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = 'my-bird.png';
  link.href = canvas.toDataURL();
  link.click();
});

// ── Color helpers ──
function darken(hex, amount) {
  let r = parseInt(hex.slice(1,3),16);
  let g = parseInt(hex.slice(3,5),16);
  let b = parseInt(hex.slice(5,7),16);
  r = Math.max(0, r - amount);
  g = Math.max(0, g - amount);
  b = Math.max(0, b - amount);
  return `rgb(${r},${g},${b})`;
}
function lighten(hex, amount) {
  let r = parseInt(hex.slice(1,3),16);
  let g = parseInt(hex.slice(3,5),16);
  let b = parseInt(hex.slice(5,7),16);
  r = Math.min(255, r + amount);
  g = Math.min(255, g + amount);
  b = Math.min(255, b + amount);
  return `rgb(${r},${g},${b})`;
}

// ── Drawing ──
function draw() {
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  // Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, state.bgColor);
  bgGrad.addColorStop(1, darken(state.bgColor, 15));
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  const cx = W / 2, cy = 250;
  const feather = state.featherColor;
  const eye = state.eyeColor;

  // ── Tail feathers (drawn behind body) ──
  drawTailFeathers(cx, cy, feather);

  // ── Body (round/oval) ──
  ctx.save();
  ctx.fillStyle = feather;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 100, 80, 100, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = darken(feather, 50);
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // Belly (lighter oval)
  ctx.save();
  ctx.fillStyle = lighten(feather, 55);
  ctx.beginPath();
  ctx.ellipse(cx, cy + 115, 50, 65, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // ── Wings ──
  drawWings(cx, cy, feather);

  // ── Legs and feet ──
  drawLegs(cx, cy);

  // ── Scarf (drawn before head) ──
  if (state.accessories.scarf) drawScarf(cx, cy);

  // ── Head ──
  ctx.save();
  ctx.fillStyle = feather;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 70, 65, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = darken(feather, 50);
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // ── Head Crest ──
  if (state.accessories.crest) drawCrest(cx, cy, feather);

  // ── Feather patterns ──
  drawPattern(cx, cy);

  // ── Face ──
  // Cheek patches (lighter circles)
  ctx.save();
  ctx.fillStyle = lighten(feather, 40);
  ctx.globalAlpha = 0.5;
  for (let side = -1; side <= 1; side += 2) {
    ctx.beginPath();
    ctx.ellipse(cx + side * 38, cy + 15, 18, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Eyes
  for (let side = -1; side <= 1; side += 2) {
    const ex = cx + side * 28, ey = cy - 10;
    ctx.save();
    // White of eye
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 16, 17, 0, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = darken(feather, 60);
    ctx.lineWidth = 2;
    ctx.stroke();
    // Iris
    const irisColor = (state.eyeColor2 && side === 1) ? state.eyeColor2 : eye;
    ctx.fillStyle = irisColor;
    ctx.beginPath();
    ctx.ellipse(ex, ey, 10, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    // Pupil
    const isBlind = irisColor === '#A8C8D8';
    ctx.fillStyle = isBlind ? '#7A9AA8' : '#1a1a1a';
    ctx.beginPath();
    ctx.ellipse(ex, ey + 1, 5, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Highlight
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.ellipse(ex + side * 3, ey - 4, 3.5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(ex - side * 1, ey + 4, 1.5, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Beak
  drawBeak(cx, cy);

  // Blush
  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = '#FF8A80';
  for (let side = -1; side <= 1; side += 2) {
    ctx.beginPath();
    ctx.ellipse(cx + side * 42, cy + 10, 12, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // ── Accessories ──
  if (state.accessories.bowtie) drawBowtie(cx, cy);
  if (state.accessories.hat) drawHat(cx, cy);

  // ── Name ──
  if (state.birdName) {
    ctx.save();
    ctx.font = 'bold 24px "Segoe UI", Tahoma, Geneva, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = darken(state.bgColor, 80);
    ctx.fillText(state.birdName, cx, cy - 130);
    ctx.restore();
  }
}

// ── Tail feathers ──
function drawTailFeathers(cx, cy, feather) {
  ctx.save();
  const tailBase = cy + 170;
  // Multiple feather shapes fanning out behind body
  const featherAngles = [-0.4, -0.15, 0.1, 0.35];
  featherAngles.forEach(angle => {
    ctx.save();
    ctx.fillStyle = feather;
    ctx.translate(cx, tailBase);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-12, -20, -10, -55, -5, -75);
    ctx.bezierCurveTo(0, -80, 5, -80, 5, -75);
    ctx.bezierCurveTo(10, -55, 12, -20, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = darken(feather, 40);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  });
  ctx.restore();
}

// ── Wings ──
function drawWings(cx, cy, feather) {
  for (let side = -1; side <= 1; side += 2) {
    ctx.save();
    ctx.fillStyle = feather;
    ctx.beginPath();
    // Wing shape: starts at body side, curves outward and down
    ctx.moveTo(cx + side * 60, cy + 55);
    ctx.bezierCurveTo(cx + side * 95, cy + 35, cx + side * 120, cy + 60, cx + side * 115, cy + 100);
    ctx.bezierCurveTo(cx + side * 112, cy + 120, cx + side * 100, cy + 140, cx + side * 80, cy + 150);
    // Wing tip feathers
    ctx.bezierCurveTo(cx + side * 90, cy + 135, cx + side * 95, cy + 120, cx + side * 85, cy + 145);
    ctx.bezierCurveTo(cx + side * 75, cy + 155, cx + side * 65, cy + 150, cx + side * 60, cy + 140);
    ctx.bezierCurveTo(cx + side * 50, cy + 120, cx + side * 55, cy + 80, cx + side * 60, cy + 55);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = darken(feather, 50);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Wing feather lines
    ctx.strokeStyle = darken(feather, 30);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + side * 65, cy + 80);
    ctx.bezierCurveTo(cx + side * 85, cy + 75, cx + side * 100, cy + 90, cx + side * 95, cy + 115);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + side * 62, cy + 100);
    ctx.bezierCurveTo(cx + side * 80, cy + 95, cx + side * 95, cy + 108, cx + side * 88, cy + 130);
    ctx.stroke();
    ctx.restore();
  }
}

// ── Legs and feet ──
function drawLegs(cx, cy) {
  ctx.save();
  ctx.strokeStyle = '#FF8F00';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let side = -1; side <= 1; side += 2) {
    const lx = cx + side * 25;
    const ly = cy + 195;
    // Leg
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx, ly + 40);
    ctx.stroke();
    // Toes (3 forward toes)
    ctx.lineWidth = 3.5;
    for (let t = -1; t <= 1; t++) {
      ctx.beginPath();
      ctx.moveTo(lx, ly + 40);
      ctx.lineTo(lx + t * 12, ly + 52);
      ctx.stroke();
    }
    // Back toe
    ctx.beginPath();
    ctx.moveTo(lx, ly + 40);
    ctx.lineTo(lx - side * 8, ly + 48);
    ctx.stroke();
    ctx.lineWidth = 5;
  }
  ctx.restore();
}

// ── Beak ──
function drawBeak(cx, cy) {
  ctx.save();
  ctx.fillStyle = state.beakColor;
  // Upper beak
  ctx.beginPath();
  ctx.moveTo(cx - 10, cy + 12);
  ctx.bezierCurveTo(cx - 8, cy + 6, cx + 8, cy + 6, cx + 10, cy + 12);
  ctx.bezierCurveTo(cx + 14, cy + 16, cx + 8, cy + 20, cx, cy + 20);
  ctx.bezierCurveTo(cx - 8, cy + 20, cx - 14, cy + 16, cx - 10, cy + 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = darken(state.beakColor, 40);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Lower beak
  ctx.fillStyle = darken(state.beakColor, 20);
  ctx.beginPath();
  ctx.moveTo(cx - 7, cy + 20);
  ctx.bezierCurveTo(cx - 5, cy + 26, cx + 5, cy + 26, cx + 7, cy + 20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Nostril dots
  ctx.fillStyle = darken(state.beakColor, 50);
  ctx.beginPath();
  ctx.ellipse(cx - 4, cy + 13, 1.5, 1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + 4, cy + 13, 1.5, 1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ── Patterns ──
function drawPattern(cx, cy) {
  const dark = state.patternColor;
  ctx.save();
  ctx.globalAlpha = 0.35;

  if (state.pattern === 'speckled') {
    ctx.fillStyle = dark;
    const speckles = [
      [cx - 30, cy - 25, 5], [cx + 35, cy - 20, 4],
      [cx - 15, cy + 70, 6], [cx + 25, cy + 90, 5],
      [cx - 45, cy + 110, 4], [cx + 50, cy + 120, 5],
      [cx + 10, cy + 140, 6], [cx - 35, cy + 150, 4],
      [cx - 20, cy - 40, 3], [cx + 20, cy - 35, 4],
      [cx + 40, cy + 60, 5], [cx - 50, cy + 80, 4],
      [cx - 10, cy + 50, 3], [cx + 15, cy + 160, 5],
    ];
    speckles.forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.ellipse(x, y, r, r, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  if (state.pattern === 'striped') {
    ctx.strokeStyle = dark;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    // Head stripes
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 20, cy - 50);
      ctx.lineTo(cx + i * 22, cy - 25);
      ctx.stroke();
    }
    // Body stripes
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 20, cy + 50);
      ctx.bezierCurveTo(cx + i * 22, cy + 80, cx + i * 18, cy + 120, cx + i * 20, cy + 160);
      ctx.stroke();
    }
  }

  ctx.restore();
}

// ── Accessory drawing functions ──

function drawHat(cx, cy) {
  ctx.save();
  const hx = cx, hy = cy - 70;
  // Brim
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.ellipse(hx, hy + 20, 55, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Top
  ctx.fillStyle = '#2c2c2c';
  ctx.beginPath();
  ctx.moveTo(hx - 28, hy + 18);
  ctx.lineTo(hx - 24, hy - 40);
  ctx.bezierCurveTo(hx - 22, hy - 52, hx + 22, hy - 52, hx + 24, hy - 40);
  ctx.lineTo(hx + 28, hy + 18);
  ctx.closePath();
  ctx.fill();
  // Band
  ctx.fillStyle = '#B71C1C';
  ctx.fillRect(hx - 28, hy + 5, 56, 10);
  // Shine
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fillRect(hx - 20, hy - 38, 10, 50);
  ctx.restore();
}

function drawBowtie(cx, cy) {
  ctx.save();
  const bx = cx, by = cy + 60;
  ctx.fillStyle = '#E53935';
  // Left wing of bow
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.bezierCurveTo(bx - 10, by - 12, bx - 28, by - 14, bx - 30, by);
  ctx.bezierCurveTo(bx - 28, by + 14, bx - 10, by + 12, bx, by);
  ctx.closePath();
  ctx.fill();
  // Right wing of bow
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.bezierCurveTo(bx + 10, by - 12, bx + 28, by - 14, bx + 30, by);
  ctx.bezierCurveTo(bx + 28, by + 14, bx + 10, by + 12, bx, by);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#B71C1C';
  ctx.lineWidth = 1.5;
  // Outline both wings
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.bezierCurveTo(bx - 10, by - 12, bx - 28, by - 14, bx - 30, by);
  ctx.bezierCurveTo(bx - 28, by + 14, bx - 10, by + 12, bx, by);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.bezierCurveTo(bx + 10, by - 12, bx + 28, by - 14, bx + 30, by);
  ctx.bezierCurveTo(bx + 28, by + 14, bx + 10, by + 12, bx, by);
  ctx.stroke();
  // Center knot
  ctx.fillStyle = '#C62828';
  ctx.beginPath();
  ctx.ellipse(bx, by, 5, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawScarf(cx, cy) {
  ctx.save();
  const sy = cy + 55;
  // Main scarf wrap
  ctx.fillStyle = '#1E88E5';
  ctx.beginPath();
  ctx.ellipse(cx, sy, 60, 16, 0, 0, Math.PI);
  ctx.fill();
  ctx.strokeStyle = '#1565C0';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Hanging end
  ctx.fillStyle = '#1E88E5';
  ctx.beginPath();
  ctx.moveTo(cx + 15, sy + 14);
  ctx.lineTo(cx + 25, sy + 50);
  ctx.lineTo(cx + 10, sy + 48);
  ctx.lineTo(cx, sy + 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Stripe on hanging end
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.beginPath();
  ctx.moveTo(cx + 5, sy + 16);
  ctx.lineTo(cx + 14, sy + 48);
  ctx.lineTo(cx + 18, sy + 49);
  ctx.lineTo(cx + 10, sy + 16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCrest(cx, cy, feather) {
  ctx.save();
  // Three feather tufts on top of head
  const crx = cx, cry = cy - 60;
  const crestColor = darken(feather, 20);
  const tufts = [
    { angle: -0.3, h: 40 },
    { angle: 0, h: 48 },
    { angle: 0.3, h: 40 },
  ];
  tufts.forEach(t => {
    ctx.save();
    ctx.fillStyle = crestColor;
    ctx.translate(crx, cry);
    ctx.rotate(t.angle);
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.bezierCurveTo(-5, -t.h * 0.4, -3, -t.h * 0.8, 0, -t.h);
    ctx.bezierCurveTo(3, -t.h * 0.8, 5, -t.h * 0.4, 4, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = darken(feather, 50);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  });
  ctx.restore();
}

// Initial draw
draw();
