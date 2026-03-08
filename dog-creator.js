const canvas = document.getElementById('dogCanvas');
const ctx = canvas.getContext('2d');

// ── State ──
const state = {
  bgColor: '#e8f4f8',
  furColor: '#D2961E',
  eyeColor: '#795548',
  eyeColor2: null,
  pattern: 'none',
  patternColor: '#2C2C2C',
  dogName: '',
  accessories: { hat: false, collar: false, tongue: false, bandana: false }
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
  { name: 'Golden',   color: '#D2961E' },
  { name: 'Tan',      color: '#C8A96E' },
  { name: 'Brown',    color: '#8B4513' },
  { name: 'Chocolate',color: '#5C3317' },
  { name: 'Gray',     color: '#9E9E9E' },
  { name: 'Charcoal', color: '#4A4A4A' },
  { name: 'Black',    color: '#2C2C2C' },
  { name: 'White',    color: '#F5F5F0' },
  { name: 'Cream',    color: '#FAEBD7' },
  { name: 'Rust',     color: '#B7553A' },
  { name: 'Apricot',  color: '#E8A860' },
  { name: 'Blue',     color: '#8A9BAA' },
];

const eyePalette = [
  { name: 'Brown',   color: '#795548' },
  { name: 'Green',   color: '#326634' },
  { name: 'Blue',    color: '#2196F3' },
  { name: 'Hazel',   color: '#A0784A' },
  { name: 'Dark',    color: '#3E2723' },
  { name: 'Teal',    color: '#26A69A' },
  { name: 'Blind',   color: '#A8C8D8', blind: true },
  { name: 'Heterochromia (Blue/Brown)', color: '#4FC3F7', color2: '#795548' },
];

const patternColorPalette = [
  { name: 'Dark',    color: '#2C2C2C', calico2: '#E8833A' },
  { name: 'Brown',   color: '#6D4C2A', calico2: '#F4A460' },
  { name: 'Ginger',  color: '#D2691E', calico2: '#2C2C2C' },
  { name: 'Gray',    color: '#7A7A7A', calico2: '#E8833A' },
  { name: 'Cream',   color: '#C4A46A', calico2: '#6D4C2A' },
];

const patterns = ['none', 'spots', 'patches'];

const accessoryList = [
  { key: 'hat',      label: 'Top Hat' },
  { key: 'collar',   label: 'Bone Collar' },
  { key: 'tongue',   label: 'Tongue Out' },
  { key: 'bandana',  label: 'Bandana' },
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
document.getElementById('dogName').addEventListener('input', (e) => {
  state.dogName = e.target.value;
  draw();
});

// ── Export ──
document.getElementById('exportBtn').addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = 'my-dog.png';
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
  ctx.save();
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.moveTo(cx + 75, cy + 110);
  ctx.bezierCurveTo(cx + 115, cy + 60, cx + 135, cy + 25, cx + 120, cy - 5);
  ctx.bezierCurveTo(cx + 150, cy + 0, cx + 165, cy + 35, cx + 120, cy + 90);
  ctx.bezierCurveTo(cx + 110, cy + 100, cx + 95, cy + 115, cx + 75, cy + 110);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = darken(fur, 50);
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // ── Body ──
  ctx.save();
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 120, 100, 130, 0, 0, Math.PI * 2);
  ctx.fill();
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
    // Toe pads
    ctx.fillStyle = lighten(fur, 40);
    for (let t = -1; t <= 1; t++) {
      ctx.beginPath();
      ctx.ellipse(cx + side * 55 + t * 12, cy + 243, 6, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ── Patches body patch (drawn before head so it appears behind) ──
  if (state.pattern === 'patches') {
    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = state.patternColor;
    ctx.beginPath();
    ctx.ellipse(cx + 40, cy + 80, 38, 32, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ── Bandana (drawn before head so it appears behind) ──
  if (state.accessories.bandana) drawBandana(cx, cy);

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

  // ── Ears (floppy, drawn in front of head) ──
  for (let side = -1; side <= 1; side += 2) {
    ctx.save();
    ctx.fillStyle = fur;
    ctx.beginPath();
    // Folded floppy ear: rounded triangle that folds down
    ctx.moveTo(cx + side * 70, cy - 78);
    ctx.bezierCurveTo(cx + side * 105, cy - 95, cx + side * 140, cy - 70, cx + side * 130, cy - 25);
    ctx.bezierCurveTo(cx + side * 125, cy - 5, cx + side * 110, cy + 15, cx + side * 90, cy + 25);
    ctx.bezierCurveTo(cx + side * 80, cy + 15, cx + side * 75, cy - 10, cx + side * 80, cy - 40);
    ctx.bezierCurveTo(cx + side * 75, cy - 60, cx + side * 65, cy - 70, cx + side * 70, cy - 78);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = darken(fur, 50);
    ctx.lineWidth = 3;
    ctx.stroke();
    // Fold line across ear
    ctx.strokeStyle = darken(fur, 30);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + side * 75, cy - 45);
    ctx.bezierCurveTo(cx + side * 95, cy - 55, cx + side * 115, cy - 50, cx + side * 127, cy - 30);
    ctx.stroke();
    // Inner ear (below fold)
    ctx.fillStyle = lighten(fur, 60);
    ctx.beginPath();
    ctx.moveTo(cx + side * 80, cy - 40);
    ctx.bezierCurveTo(cx + side * 90, cy - 48, cx + side * 115, cy - 45, cx + side * 125, cy - 20);
    ctx.bezierCurveTo(cx + side * 120, cy, cx + side * 105, cy + 10, cx + side * 93, cy + 18);
    ctx.bezierCurveTo(cx + side * 83, cy + 10, cx + side * 77, cy - 10, cx + side * 80, cy - 40);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ── Face ──
  // Muzzle/snout area (lighter, bigger than cat)
  ctx.save();
  ctx.fillStyle = lighten(fur, 45);
  ctx.beginPath();
  ctx.ellipse(cx, cy + 30, 55, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Eyes (round dog eyes)
  for (let side = -1; side <= 1; side += 2) {
    const ex = cx + side * 38, ey = cy - 15;
    ctx.save();
    // Round eye shape (white)
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 20, 20, 0, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = darken(fur, 60);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Iris
    const irisColor = (state.eyeColor2 && side === 1) ? state.eyeColor2 : eye;
    ctx.fillStyle = irisColor;
    ctx.beginPath();
    ctx.ellipse(ex, ey, 12, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // Round pupil
    const isBlind = irisColor === '#A8C8D8';
    ctx.fillStyle = isBlind ? '#7A9AA8' : '#1a1a1a';
    ctx.beginPath();
    ctx.ellipse(ex, ey + 1, 6, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Highlight
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.ellipse(ex + side * 4, ey - 4, 4, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(ex - side * 2, ey + 5, 2, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Eyebrows
  ctx.save();
  ctx.strokeStyle = darken(fur, 70);
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let side = -1; side <= 1; side += 2) {
    ctx.beginPath();
    ctx.moveTo(cx + side * 22, cy - 38);
    ctx.quadraticCurveTo(cx + side * 38, cy - 45, cx + side * 54, cy - 36);
    ctx.stroke();
  }
  ctx.restore();

  // Nose (triangular dog nose)
  ctx.save();
  ctx.fillStyle = '#2C2C2C';
  ctx.beginPath();
  // Triangular shape: wide at top, pointed at bottom
  ctx.moveTo(cx, cy + 30);
  ctx.bezierCurveTo(cx - 8, cy + 28, cx - 16, cy + 22, cx - 14, cy + 16);
  ctx.bezierCurveTo(cx - 12, cy + 12, cx - 4, cy + 10, cx, cy + 12);
  ctx.bezierCurveTo(cx + 4, cy + 10, cx + 12, cy + 12, cx + 14, cy + 16);
  ctx.bezierCurveTo(cx + 16, cy + 22, cx + 8, cy + 28, cx, cy + 30);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Nose highlight
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.beginPath();
  ctx.ellipse(cx - 3, cy + 15, 4, 3, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // Nostrils
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.ellipse(cx - 7, cy + 20, 3.5, 3, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + 7, cy + 20, 3.5, 3, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Mouth and Tongue
  if (state.accessories.tongue) {
    // Open mouth shape
    ctx.save();
    ctx.fillStyle = '#3a1a1a';
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy + 34);
    ctx.quadraticCurveTo(cx, cy + 38, cx + 18, cy + 34);
    ctx.quadraticCurveTo(cx + 12, cy + 50, cx, cy + 52);
    ctx.quadraticCurveTo(cx - 12, cy + 50, cx - 18, cy + 34);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    // Tongue coming out of mouth
    drawTongue(cx, cy);
  } else {
    // Closed mouth
    ctx.save();
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy + 34);
    ctx.quadraticCurveTo(cx - 8, cy + 44, cx - 20, cy + 42);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy + 34);
    ctx.quadraticCurveTo(cx + 8, cy + 44, cx + 20, cy + 42);
    ctx.stroke();
    ctx.restore();
  }

  // ── Accessories ──
  if (state.accessories.collar) drawCollar(cx, cy);
  if (state.accessories.hat) drawHat(cx, cy);

  // ── Name ──
  if (state.dogName) {
    ctx.save();
    ctx.font = 'bold 24px "Segoe UI", Tahoma, Geneva, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = darken(state.bgColor, 80);
    ctx.fillText(state.dogName, cx, cy - 160);
    ctx.restore();
  }
}

// ── Patterns ──
function drawPattern(cx, cy) {
  const dark = state.patternColor;
  ctx.save();
  ctx.globalAlpha = 0.35;

  if (state.pattern === 'spots') {
    ctx.fillStyle = dark;
    const spots = [
      [cx - 40, cy - 30, 14], [cx + 50, cy - 20, 12],
      [cx - 20, cy + 80, 16], [cx + 30, cy + 100, 14],
      [cx - 60, cy + 130, 12], [cx + 60, cy + 150, 13],
      [cx + 10, cy + 170, 15], [cx - 50, cy + 190, 11],
      [cx - 30, cy - 50, 10], [cx + 40, cy + 60, 12],
    ];
    spots.forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.85, 0.2, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  if (state.pattern === 'patches') {
    ctx.fillStyle = dark;
    const patches = [
      { x: cx - 50, y: cy - 20, rx: 35, ry: 28 },
      { x: cx - 30, y: cy + 150, rx: 30, ry: 28 },
      { x: cx + 50, y: cy - 30, rx: 25, ry: 22 },
      { x: cx + 20, y: cy + 180, rx: 28, ry: 24 },
    ];
    ctx.globalAlpha = 0.45;
    patches.forEach(p => {
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.rx, p.ry, 0.3, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  ctx.restore();
}

// ── Accessory drawing functions ──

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
  // Bone tag
  ctx.fillStyle = '#E0E0E0';
  ctx.beginPath();
  // Bone shape
  const bx = cx, by = cly + 18;
  ctx.ellipse(bx - 6, by - 3, 4, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(bx + 6, by - 3, 4, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(bx - 6, by + 3, 4, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(bx + 6, by + 3, 4, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(bx - 6, by - 5, 12, 10);
  ctx.strokeStyle = '#BDBDBD';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(bx - 10, by - 8);
  ctx.lineTo(bx - 10, by + 8);
  ctx.bezierCurveTo(bx - 10, by + 10, bx - 6, by + 10, bx - 6, by + 8);
  ctx.lineTo(bx - 6, by - 8);
  ctx.bezierCurveTo(bx - 6, by - 10, bx - 10, by - 10, bx - 10, by - 8);
  ctx.stroke();
  ctx.restore();
}

function drawTongue(cx, cy) {
  ctx.save();
  ctx.fillStyle = '#F06292';
  ctx.beginPath();
  // Start from inside the mouth opening
  ctx.moveTo(cx - 7, cy + 46);
  ctx.bezierCurveTo(cx - 9, cy + 56, cx - 7, cy + 68, cx, cy + 72);
  ctx.bezierCurveTo(cx + 7, cy + 68, cx + 9, cy + 56, cx + 7, cy + 46);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#E91E63';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Tongue line
  ctx.beginPath();
  ctx.moveTo(cx, cy + 48);
  ctx.lineTo(cx, cy + 67);
  ctx.stroke();
  ctx.restore();
}

function drawBandana(cx, cy) {
  ctx.save();
  const by = cy + 78;
  // Main bandana wrap
  ctx.fillStyle = '#E53935';
  ctx.beginPath();
  ctx.ellipse(cx, by, 75, 20, 0, 0, Math.PI);
  ctx.fill();
  ctx.strokeStyle = '#B71C1C';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Triangle point hanging down
  ctx.fillStyle = '#E53935';
  ctx.beginPath();
  ctx.moveTo(cx - 25, by + 18);
  ctx.lineTo(cx, by + 55);
  ctx.lineTo(cx + 25, by + 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Pattern dots on bandana
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.beginPath();
  ctx.ellipse(cx - 10, by + 30, 3, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + 10, by + 30, 3, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx, by + 40, 3, 3, 0, 0, Math.PI * 2);
  ctx.fill();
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
  ['bgColors', 'furColors', 'eyeColors', 'patternColors'].forEach(id => {
    document.getElementById(id).innerHTML = '';
  });
  buildSwatches('bgColors', bgPalette, 'bgColor');
  buildSwatches('furColors', furPalette, 'furColor');
  buildSwatches('eyeColors', eyePalette, 'eyeColor');
  buildSwatches('patternColors', patternColorPalette, 'patternColor');
  document.getElementById('furPatterns').innerHTML = '';
  buildPatterns();
  document.getElementById('accessories').innerHTML = '';
  buildAccessories();
  document.getElementById('dogName').value = state.dogName;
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
