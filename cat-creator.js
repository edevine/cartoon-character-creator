const canvas = document.getElementById('catCanvas');
const ctx = canvas.getContext('2d');

// ── State ──
const state = {
  bgColor: '#e8f4f8',
  furColor: '#F4A460',
  eyeColor: '#4FC3F7',
  eyeColor2: null,
  pattern: 'none',
  patternColor: '#2C2C2C',
  catName: '',
  accessories: { bow: false, hat: false, glasses: false, collar: false, whiskerBlush: false, scarf: false }
};

// ── Palette data ──
const bgPalette = [
  { name: 'Sky',      color: '#e8f4f8' },
  { name: 'Lavender', color: '#e8e0f0' },
  { name: 'Peach',    color: '#f5e6da' },
  { name: 'Mint',     color: '#ddf0e6' },
  { name: 'Blush',    color: '#f5dde0' },
];

const furPalette = [
  { name: 'Sandy',    color: '#F4A460' },
  { name: 'Orange',   color: '#E8833A' },
  { name: 'Ginger',   color: '#D2691E' },
  { name: 'Brown',    color: '#8B4513' },
  { name: 'Gray',     color: '#9E9E9E' },
  { name: 'Charcoal', color: '#4A4A4A' },
  { name: 'Black',    color: '#2C2C2C' },
  { name: 'White',    color: '#F5F5F0' },
  { name: 'Cream',    color: '#FAEBD7' },
  { name: 'Siamese',  color: '#C4A882' },
  { name: 'Blue',     color: '#7BA7C9' },
];

const eyePalette = [
  { name: 'Sky',     color: '#4FC3F7' },
  { name: 'Green',   color: '#66BB6A' },
  { name: 'Amber',   color: '#FFB300' },
  { name: 'Gold',    color: '#FFD54F' },
  { name: 'Copper',  color: '#BF6830' },
  { name: 'Violet',  color: '#AB47BC' },
  { name: 'Teal',    color: '#26A69A' },
  { name: 'Brown',   color: '#795548' },
  { name: 'Blind',   color: '#A8C8D8', blind: true },
  { name: 'Heterochromia (Blue/Gold)', color: '#4FC3F7', color2: '#FFD54F' },
  { name: 'Heterochromia (Green/Gold)', color: '#66BB6A', color2: '#FFD54F' },
  { name: 'Heterochromia (Blue/Brown)', color: '#4FC3F7', color2: '#795548' },
];

const patternColorPalette = [
  { name: 'Dark',    color: '#2C2C2C', calico2: '#E8833A' },
  { name: 'Brown',   color: '#6D4C2A', calico2: '#F4A460' },
  { name: 'Ginger',  color: '#D2691E', calico2: '#2C2C2C' },
  { name: 'Gray',    color: '#7A7A7A', calico2: '#E8833A' },
  { name: 'Cream',   color: '#C4A46A', calico2: '#6D4C2A' },
];

const patterns = ['none', 'tabby', 'spots', 'calico'];

const accessoryList = [
  { key: 'hat',          label: 'Top Hat' },
  { key: 'collar',       label: 'Bell Collar' },
  { key: 'whiskerBlush', label: 'Rosy Cheeks' },
  { key: 'scarf',        label: 'Scarf' },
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
  const container = document.getElementById('furPatterns');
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
buildSwatches('furColors', furPalette, 'furColor');
buildSwatches('eyeColors', eyePalette, 'eyeColor');
buildSwatches('patternColors', patternColorPalette, 'patternColor');
buildPatterns();
buildAccessories();

// ── Name input ──
document.getElementById('catName').addEventListener('input', (e) => {
  state.catName = e.target.value;
  draw();
});

// ── Export ──
document.getElementById('exportBtn').addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = 'my-cat.png';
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

  const cx = W / 2, cy = 260;
  const fur = state.furColor;
  const eye = state.eyeColor;

  // ── Tail (drawn before body so it appears behind) ──
  // Body ellipse: center (cx, cy+120), radiusX=100, radiusY=130
  // At x=85 from center: y = 130*sqrt(1-(85/100)^2) ≈ 68, so edge at cy+120-68 = cy+52
  ctx.save();
  ctx.strokeStyle = fur;
  ctx.lineWidth = 26;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + 85, cy + 85);
  ctx.bezierCurveTo(cx + 140, cy + 70, cx + 170, cy + 20, cx + 140, cy - 10);
  ctx.stroke();
  // Tail outline
  ctx.strokeStyle = darken(fur, 50);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx + 85, cy + 72);
  ctx.bezierCurveTo(cx + 145, cy + 57, cx + 180, cy + 12, cx + 148, cy - 18);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + 85, cy + 98);
  ctx.bezierCurveTo(cx + 135, cy + 83, cx + 162, cy + 28, cx + 132, cy - 2);
  ctx.stroke();
  ctx.restore();

  // ── Body ──
  ctx.save();
  ctx.fillStyle = fur;
  ctx.beginPath();
  // Rounded body
  ctx.ellipse(cx, cy + 120, 100, 130, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body outline
  ctx.strokeStyle = darken(fur, 50);
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // Belly (lighter oval)
  ctx.save();
  ctx.fillStyle = lighten(fur, 50);
  ctx.beginPath();
  ctx.ellipse(cx, cy + 140, 60, 80, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // ── Paws (front) ──
  for (let side = -1; side <= 1; side += 2) {
    ctx.save();
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.ellipse(cx + side * 55, cy + 240, 34, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = darken(fur, 50);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Toe beans
    ctx.fillStyle = lighten(fur, 40);
    for (let t = -1; t <= 1; t++) {
      ctx.beginPath();
      ctx.ellipse(cx + side * 55 + t * 12, cy + 243, 6, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ── Ears (drawn before head so bases are hidden) ──
  // Head ellipse: radiusX=110, radiusY=95 centered at (cx, cy)
  // Base points computed to sit on the ellipse edge:
  //   inner (x=50): y = 95*sqrt(1-(50/110)^2) ≈ 85
  //   outer (x=95): y = 95*sqrt(1-(95/110)^2) ≈ 48
  for (let side = -1; side <= 1; side += 2) {
    ctx.save();
    ctx.fillStyle = fur;
    ctx.beginPath();
    // inner base x=40: y=95*sqrt(1-(40/110)^2) ≈ 88
    // outer base x=105: y=95*sqrt(1-(105/110)^2) ≈ 28
    ctx.moveTo(cx + side * 40, cy - 88);
    ctx.quadraticCurveTo(cx + side * 65, cy - 150, cx + side * 78, cy - 138);
    ctx.quadraticCurveTo(cx + side * 91, cy - 150, cx + side * 105, cy - 28);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = darken(fur, 50);
    ctx.lineWidth = 3;
    ctx.stroke();
    // Ear stripes (behind inner ear)
    if (state.pattern === 'tabby') {
      const dark = state.patternColor;
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = dark;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      // Horizontal stripes across the ear
      ctx.beginPath();
      ctx.moveTo(cx + side * 45, cy - 88);
      ctx.lineTo(cx + side * 103, cy - 40);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + side * 50, cy - 105);
      ctx.lineTo(cx + side * 98, cy - 60);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + side * 58, cy - 120);
      ctx.lineTo(cx + side * 93, cy - 82);
      ctx.stroke();
      ctx.restore();
    }
    // Inner ear
    ctx.fillStyle = '#F8A0B0';
    ctx.beginPath();
    ctx.moveTo(cx + side * 52, cy - 80);
    ctx.quadraticCurveTo(cx + side * 70, cy - 135, cx + side * 78, cy - 125);
    ctx.quadraticCurveTo(cx + side * 86, cy - 135, cx + side * 100, cy - 38);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ── Calico body patch (drawn before head so it appears behind) ──
  if (state.pattern === 'calico') {
    const dark = state.patternColor;
    const info = patternColorPalette.find(p => p.color === dark) || patternColorPalette[0];
    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = info.calico2;
    ctx.beginPath();
    ctx.ellipse(cx + 40, cy + 80, 35, 30, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ── Scarf (drawn before head so it appears behind) ──
  if (state.accessories.scarf) drawScarf(cx, cy);

  // ── Head ──
  ctx.save();
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 110, 95, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = darken(fur, 50);
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // ── Fur patterns ──
  drawPattern(cx, cy);

  // ── Face ──
  // Muzzle area (lighter)
  ctx.save();
  ctx.fillStyle = lighten(fur, 45);
  ctx.beginPath();
  ctx.ellipse(cx, cy + 25, 50, 35, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Eyes (almond-shaped cat eyes with vertical slit pupils)
  for (let side = -1; side <= 1; side += 2) {
    const ex = cx + side * 38, ey = cy - 15;
    const tilt = side * 0.15;
    ctx.save();
    // Almond eye shape (white)
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 22, 20, tilt, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = darken(fur, 60);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Iris
    const irisColor = (state.eyeColor2 && side === 1) ? state.eyeColor2 : eye;
    ctx.fillStyle = irisColor;
    ctx.beginPath();
    ctx.ellipse(ex, ey, 13, 14, tilt, 0, Math.PI * 2);
    ctx.fill();
    // Vertical slit pupil
    const isBlind = irisColor === '#A8C8D8';
    ctx.fillStyle = isBlind ? '#7A9AA8' : '#1a1a1a';
    ctx.beginPath();
    ctx.ellipse(ex, ey + 1, 3, 11, tilt, 0, Math.PI * 2);
    ctx.fill();
    // Highlight
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.ellipse(ex + side * 5, ey - 5, 4, 5, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(ex - side * 2, ey + 6, 2, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Nose (rounded inverted triangle)
  ctx.save();
  ctx.fillStyle = '#F48FB1';
  ctx.beginPath();
  ctx.moveTo(cx, cy + 28);
  ctx.bezierCurveTo(cx - 6, cy + 26, cx - 12, cy + 20, cx - 10, cy + 16);
  ctx.bezierCurveTo(cx - 8, cy + 12, cx + 8, cy + 12, cx + 10, cy + 16);
  ctx.bezierCurveTo(cx + 12, cy + 20, cx + 6, cy + 26, cx, cy + 28);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#E06080';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // Mouth
  ctx.save();
  ctx.strokeStyle = '#555';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy + 28);
  ctx.quadraticCurveTo(cx - 6, cy + 36, cx - 14, cy + 38);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, cy + 28);
  ctx.quadraticCurveTo(cx + 6, cy + 36, cx + 14, cy + 38);
  ctx.stroke();
  ctx.restore();

  // ── Rosy cheeks (drawn before whiskers so whiskers appear on top) ──
  if (state.accessories.whiskerBlush) drawBlush(cx, cy);

  // Whiskers
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  for (let side = -1; side <= 1; side += 2) {
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + side * 45, cy + 25 + i * 10);
      ctx.lineTo(cx + side * 140, cy + 18 + i * 14);
      ctx.stroke();
    }
  }
  ctx.restore();

  // ── Accessories ──
  if (state.accessories.collar) drawCollar(cx, cy);
  if (state.accessories.hat) drawHat(cx, cy);

  // ── Name ──
  if (state.catName) {
    ctx.save();
    ctx.font = 'bold 24px "Segoe UI", Tahoma, Geneva, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = darken(state.bgColor, 80);
    ctx.fillText(state.catName, cx, cy - 160);
    ctx.restore();
  }
}

// ── Patterns ──
function drawPattern(cx, cy) {
  const dark = state.patternColor;
  ctx.save();
  ctx.globalAlpha = 0.35;

  if (state.pattern === 'tabby') {
    ctx.strokeStyle = dark;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    // Forehead M shape
    ctx.beginPath();
    ctx.moveTo(cx - 22, cy - 40);
    ctx.lineTo(cx - 11, cy - 52);
    ctx.lineTo(cx, cy - 42);
    ctx.lineTo(cx + 11, cy - 52);
    ctx.lineTo(cx + 22, cy - 40);
    ctx.stroke();
    // Three stripes coming down from top of head
    // Center stripe
    ctx.beginPath();
    ctx.moveTo(cx, cy - 90);
    ctx.bezierCurveTo(cx, cy - 82, cx, cy - 70, cx, cy - 60);
    ctx.stroke();
    // Left stripe
    ctx.beginPath();
    ctx.moveTo(cx - 20, cy - 88);
    ctx.bezierCurveTo(cx - 20, cy - 80, cx - 18, cy - 68, cx - 17, cy - 58);
    ctx.stroke();
    // Right stripe
    ctx.beginPath();
    ctx.moveTo(cx + 20, cy - 88);
    ctx.bezierCurveTo(cx + 20, cy - 80, cx + 18, cy - 68, cx + 17, cy - 58);
    ctx.stroke();
  }

  if (state.pattern === 'spots') {
    ctx.fillStyle = dark;
    const spots = [
      [cx - 40, cy - 30, 12], [cx + 50, cy - 20, 10],
      [cx - 20, cy + 80, 14], [cx + 30, cy + 100, 12],
      [cx - 60, cy + 130, 10], [cx + 60, cy + 150, 11],
      [cx + 10, cy + 170, 13], [cx - 50, cy + 190, 9],
      [cx - 25, cy - 55, 8], [cx + 35, cy + 60, 10],
    ];
    spots.forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.85, Math.random(), 0, Math.PI * 2);
      ctx.fill();
    });
  }

  if (state.pattern === 'calico') {
    const info = patternColorPalette.find(p => p.color === dark) || patternColorPalette[0];
    const c2 = info.calico2;
    const patches = [
      { x: cx - 50, y: cy - 20, rx: 30, ry: 25, c: dark },
      { x: cx - 30, y: cy + 150, rx: 28, ry: 25, c: dark },
      { x: cx + 50, y: cy - 30, rx: 22, ry: 20, c: c2 },
      { x: cx + 20, y: cy + 180, rx: 25, ry: 22, c: dark },
    ];
    ctx.globalAlpha = 0.45;
    patches.forEach(p => {
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.rx, p.ry, 0.3, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  ctx.restore();
}

// ── Accessory drawing functions ──

function drawBow(cx, cy) {
  ctx.save();
  const bx = cx + 65, by = cy - 75;
  ctx.fillStyle = '#E53935';
  // Left ribbon
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.bezierCurveTo(bx - 30, by - 20, bx - 30, by + 20, bx, by);
  ctx.fill();
  // Right ribbon
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.bezierCurveTo(bx + 30, by - 20, bx + 30, by + 20, bx, by);
  ctx.fill();
  // Center knot
  ctx.fillStyle = '#C62828';
  ctx.beginPath();
  ctx.ellipse(bx, by, 6, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tails
  ctx.strokeStyle = '#E53935';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 3, by + 5);
  ctx.lineTo(bx - 10, by + 22);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx + 3, by + 5);
  ctx.lineTo(bx + 10, by + 22);
  ctx.stroke();
  ctx.restore();
}

function drawHat(cx, cy) {
  ctx.save();
  const hx = cx, hy = cy - 100;
  // Brim
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.ellipse(hx, hy + 20, 70, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  // Top
  ctx.fillStyle = '#2c2c2c';
  ctx.beginPath();
  ctx.moveTo(hx - 35, hy + 18);
  ctx.lineTo(hx - 30, hy - 50);
  ctx.bezierCurveTo(hx - 28, hy - 62, hx + 28, hy - 62, hx + 30, hy - 50);
  ctx.lineTo(hx + 35, hy + 18);
  ctx.closePath();
  ctx.fill();
  // Band
  ctx.fillStyle = '#B71C1C';
  ctx.fillRect(hx - 35, hy + 5, 70, 10);
  // Shine
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fillRect(hx - 25, hy - 48, 12, 60);
  ctx.restore();
}

function drawGlasses(cx, cy) {
  ctx.save();
  ctx.strokeStyle = '#444';
  ctx.lineWidth = 3.5;
  const gy = cy - 3;
  // Left lens
  ctx.beginPath();
  ctx.ellipse(cx - 38, gy, 26, 26, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Right lens
  ctx.beginPath();
  ctx.ellipse(cx + 38, gy, 26, 26, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Bridge
  ctx.beginPath();
  ctx.moveTo(cx - 13, gy - 3);
  ctx.bezierCurveTo(cx - 5, gy - 8, cx + 5, gy - 8, cx + 13, gy - 3);
  ctx.stroke();
  // Temple arms
  ctx.beginPath();
  ctx.moveTo(cx - 63, gy + 2);
  ctx.lineTo(cx - 85, gy - 10);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + 63, gy + 2);
  ctx.lineTo(cx + 85, gy - 10);
  ctx.stroke();
  // Slight lens tint
  ctx.fillStyle = 'rgba(100,180,255,0.1)';
  ctx.beginPath();
  ctx.ellipse(cx - 38, gy, 24, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + 38, gy, 24, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCollar(cx, cy) {
  ctx.save();
  const cly = cy + 80;
  ctx.strokeStyle = '#E53935';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.ellipse(cx, cly, 65, 18, 0, 0.15, Math.PI - 0.15);
  ctx.stroke();
  // Collar outline
  ctx.strokeStyle = '#B71C1C';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx, cly, 65, 18, 0, 0.15, Math.PI - 0.15);
  ctx.stroke();
  // Bell
  ctx.fillStyle = '#FFD700';
  ctx.beginPath();
  ctx.arc(cx, cly + 18, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#B8860B';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Bell line
  ctx.beginPath();
  ctx.moveTo(cx - 6, cly + 20);
  ctx.lineTo(cx + 6, cly + 20);
  ctx.stroke();
  // Bell highlight
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath();
  ctx.ellipse(cx - 3, cly + 14, 3, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBlush(cx, cy) {
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#F48FB1';
  ctx.beginPath();
  ctx.ellipse(cx - 55, cy + 20, 16, 10, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + 55, cy + 20, 16, 10, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawScarf(cx, cy) {
  ctx.save();
  const sy = cy + 78;
  // Main scarf wrap
  ctx.fillStyle = '#1565C0';
  ctx.beginPath();
  ctx.ellipse(cx, sy, 75, 25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0D47A1';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Scarf drape
  ctx.fillStyle = '#1565C0';
  ctx.beginPath();
  ctx.moveTo(cx + 20, sy + 20);
  ctx.bezierCurveTo(cx + 25, sy + 60, cx + 45, sy + 75, cx + 35, sy + 90);
  ctx.bezierCurveTo(cx + 25, sy + 95, cx + 5, sy + 85, cx + 10, sy + 60);
  ctx.bezierCurveTo(cx + 8, sy + 40, cx + 10, sy + 25, cx + 20, sy + 20);
  ctx.fill();
  ctx.stroke();
  // Stripes on drape
  ctx.strokeStyle = '#BBDEFB';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx + 13, sy + 50);
  ctx.lineTo(cx + 35, sy + 55);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + 15, sy + 65);
  ctx.lineTo(cx + 33, sy + 72);
  ctx.stroke();
  // Stripe on main
  ctx.beginPath();
  ctx.ellipse(cx, sy + 3, 72, 5, 0, 0.3, Math.PI - 0.3);
  ctx.stroke();
  // Fringe
  ctx.strokeStyle = '#1565C0';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + 18 + i * 5, sy + 87 + (i % 2) * 3);
    ctx.lineTo(cx + 16 + i * 5, sy + 98 + (i % 2) * 3);
    ctx.stroke();
  }
  ctx.restore();
}

// ── Save / Load Code ──
function generateSaveCode() {
  return btoa(JSON.stringify(state));
}

function loadSaveCode(code) {
  try {
    const loaded = JSON.parse(atob(code));
    Object.assign(state, loaded);
    refreshUI();
    draw();
  } catch (e) {
    alert('Invalid save code.');
  }
}

function refreshUI() {
  // Rebuild swatches
  ['bgColors', 'furColors', 'eyeColors', 'patternColors'].forEach(id => {
    document.getElementById(id).innerHTML = '';
  });
  buildSwatches('bgColors', bgPalette, 'bgColor');
  buildSwatches('furColors', furPalette, 'furColor');
  buildSwatches('eyeColors', eyePalette, 'eyeColor');
  buildSwatches('patternColors', patternColorPalette, 'patternColor');
  // Rebuild patterns
  document.getElementById('furPatterns').innerHTML = '';
  buildPatterns();
  // Rebuild accessories
  document.getElementById('accessories').innerHTML = '';
  buildAccessories();
  // Update name input
  document.getElementById('catName').value = state.catName;
}

document.getElementById('copyCodeBtn').addEventListener('click', () => {
  const code = generateSaveCode();
  navigator.clipboard.writeText(code).then(() => {
    const btn = document.getElementById('copyCodeBtn');
    btn.textContent = 'Copied!';
    setTimeout(() => btn.textContent = 'Copy Save Code', 1500);
  });
});

document.getElementById('loadCodeBtn').addEventListener('click', () => {
  const code = document.getElementById('loadCodeInput').value.trim();
  if (code) loadSaveCode(code);
});

// Initial draw
draw();
