const canvas = document.getElementById('goatCanvas');
const ctx = canvas.getContext('2d');

// ── State ──
const state = {
  bgColor: '#e8f4f8',
  furColor: '#F5F5F0',
  eyeColor: '#FFB300',
  goatName: '',
  accessories: { horns: false, bell: false, flowerCrown: false, bow: false, beard: false }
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
  { name: 'White',     color: '#F5F5F0' },
  { name: 'Cream',     color: '#FAEBD7' },
  { name: 'Tan',       color: '#D2B48C' },
  { name: 'Brown',     color: '#8B6914' },
  { name: 'Dark Brown',color: '#5C4033' },
  { name: 'Gray',      color: '#9E9E9E' },
  { name: 'Charcoal',  color: '#4A4A4A' },
  { name: 'Black',     color: '#2C2C2C' },
  { name: 'Sandy',     color: '#F4A460' },
  { name: 'Caramel',   color: '#C68E3C' },
];

const eyePalette = [
  { name: 'Amber',  color: '#FFB300' },
  { name: 'Gold',   color: '#FFD54F' },
  { name: 'Brown',  color: '#795548' },
  { name: 'Green',  color: '#66BB6A' },
  { name: 'Blue',   color: '#4FC3F7' },
  { name: 'Copper', color: '#BF6830' },
  { name: 'Teal',   color: '#26A69A' },
];


const accessoryList = [
  { key: 'horns',       label: 'Tiny Horns' },
  { key: 'bell',        label: 'Bell Collar' },
  { key: 'flowerCrown', label: 'Flower Crown' },
  { key: 'bow',         label: 'Bow' },
  { key: 'beard',       label: 'Beard Tuft' },
];

// ── Build UI ──
function buildSwatches(containerId, palette, stateKey) {
  const container = document.getElementById(containerId);
  palette.forEach(p => {
    const el = document.createElement('div');
    el.className = 'swatch' + (state[stateKey] === p.color ? ' active' : '');
    el.style.background = p.color;
    el.title = p.name;
    el.addEventListener('click', () => {
      state[stateKey] = p.color;
      container.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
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
buildAccessories();

// ── Name input ──
document.getElementById('goatName').addEventListener('input', (e) => {
  state.goatName = e.target.value;
  draw();
});

// ── Export ──
document.getElementById('exportBtn').addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = 'my-baby-goat.png';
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

  const cx = W / 2, cy = 240;
  const fur = state.furColor;
  const eye = state.eyeColor;

  // ── Tail (behind body) ──
  ctx.save();
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.moveTo(cx + 75, cy + 100);
  ctx.bezierCurveTo(cx + 100, cy + 75, cx + 110, cy + 85, cx + 95, cy + 105);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = darken(fur, 50);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // ── Back legs (behind body) ──
  for (let side = -1; side <= 1; side += 2) {
    ctx.save();
    ctx.fillStyle = fur;
    ctx.beginPath();
    // Thigh
    ctx.ellipse(cx + side * 50, cy + 185, 22, 40, side * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = darken(fur, 50);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Hoof
    ctx.fillStyle = '#3E2723';
    ctx.beginPath();
    ctx.ellipse(cx + side * 50, cy + 222, 18, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2C1A0E';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Hoof split line
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + side * 50, cy + 212);
    ctx.lineTo(cx + side * 50, cy + 230);
    ctx.stroke();
    ctx.restore();
  }

  // ── Body ──
  ctx.save();
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 130, 95, 85, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = darken(fur, 50);
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // Belly (lighter oval)
  ctx.save();
  ctx.fillStyle = lighten(fur, 40);
  ctx.beginPath();
  ctx.ellipse(cx, cy + 145, 55, 55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();


  // ── Front legs ──
  for (let side = -1; side <= 1; side += 2) {
    ctx.save();
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.ellipse(cx + side * 40, cy + 195, 18, 38, side * -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = darken(fur, 50);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Hoof
    ctx.fillStyle = '#3E2723';
    ctx.beginPath();
    ctx.ellipse(cx + side * 40, cy + 230, 16, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2C1A0E';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Hoof split
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + side * 40, cy + 221);
    ctx.lineTo(cx + side * 40, cy + 238);
    ctx.stroke();
    ctx.restore();
  }

  // ── Bell collar (behind head, on neck) ──
  if (state.accessories.bell) drawBellCollar(cx, cy);

  // ── Ears (behind head) ──
  for (let side = -1; side <= 1; side += 2) {
    ctx.save();
    ctx.fillStyle = fur;
    ctx.beginPath();
    // Floppy drooping ears
    ctx.moveTo(cx + side * 55, cy - 15);
    ctx.bezierCurveTo(cx + side * 95, cy - 30, cx + side * 120, cy - 5, cx + side * 110, cy + 25);
    ctx.bezierCurveTo(cx + side * 100, cy + 45, cx + side * 80, cy + 35, cx + side * 65, cy + 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = darken(fur, 50);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Inner ear
    ctx.fillStyle = '#F8A0B0';
    ctx.beginPath();
    ctx.moveTo(cx + side * 62, cy - 8);
    ctx.bezierCurveTo(cx + side * 90, cy - 20, cx + side * 108, cy, cx + side * 102, cy + 20);
    ctx.bezierCurveTo(cx + side * 95, cy + 35, cx + side * 80, cy + 28, cx + side * 68, cy + 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ── Head ──
  ctx.save();
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 80, 75, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = darken(fur, 50);
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // ── Horns (on top of head) ──
  if (state.accessories.horns) drawHorns(cx, cy);

  // ── Flower Crown ──
  if (state.accessories.flowerCrown) drawFlowerCrown(cx, cy);

  // ── Face ──
  // Muzzle area (lighter, slightly extended for goat snout)
  ctx.save();
  ctx.fillStyle = lighten(fur, 40);
  ctx.beginPath();
  ctx.ellipse(cx, cy + 25, 40, 32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Eyes (with rectangular goat pupils!)
  for (let side = -1; side <= 1; side += 2) {
    const ex = cx + side * 30, ey = cy - 12;
    ctx.save();
    // White of eye
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 18, 17, side * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = darken(fur, 60);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Iris
    ctx.fillStyle = eye;
    ctx.beginPath();
    ctx.ellipse(ex, ey, 11, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // Rectangular goat pupil (horizontal)
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.roundRect(ex - 7, ey - 3, 14, 6, 2);
    ctx.fill();
    // Highlight
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.ellipse(ex + side * 4, ey - 4, 3.5, 4, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(ex - side * 2, ey + 5, 1.5, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Nose (two nostrils on the muzzle)
  ctx.save();
  ctx.fillStyle = darken(fur, 70);
  for (let side = -1; side <= 1; side += 2) {
    ctx.beginPath();
    ctx.ellipse(cx + side * 10, cy + 28, 5, 4, side * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Mouth (simple smile)
  ctx.save();
  ctx.strokeStyle = darken(fur, 80);
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 12, cy + 38);
  ctx.quadraticCurveTo(cx, cy + 46, cx + 12, cy + 38);
  ctx.stroke();
  ctx.restore();

  // ── Beard tuft ──
  if (state.accessories.beard) drawBeard(cx, cy);

  // ── Rosy cheeks ──
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = '#F48FB1';
  ctx.beginPath();
  ctx.ellipse(cx - 45, cy + 10, 12, 8, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + 45, cy + 10, 12, 8, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // ── Bow ──
  if (state.accessories.bow) drawBow(cx, cy);

  // ── Name ──
  if (state.goatName) {
    ctx.save();
    ctx.font = 'bold 24px "Segoe UI", Tahoma, Geneva, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = darken(state.bgColor, 80);
    ctx.fillText(state.goatName, cx, cy - 140);
    ctx.restore();
  }
}


// ── Accessory drawing functions ──

function drawHorns(cx, cy) {
  ctx.save();
  for (let side = -1; side <= 1; side += 2) {
    const hx = cx + side * 25, hy = cy - 68;
    // Small rounded triangular stub
    ctx.fillStyle = '#D4A574';
    ctx.beginPath();
    ctx.moveTo(hx - 8, hy + 8);
    ctx.quadraticCurveTo(hx - 2, hy - 18, hx + side * 4, hy - 20);
    ctx.quadraticCurveTo(hx + 10, hy - 16, hx + 8, hy + 8);
    ctx.quadraticCurveTo(hx, hy + 12, hx - 8, hy + 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#A0764A';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawBellCollar(cx, cy) {
  ctx.save();
  const cly = cy + 65;
  // Collar strap
  ctx.strokeStyle = '#E53935';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.ellipse(cx, cly, 55, 15, 0, 0.15, Math.PI - 0.15);
  ctx.stroke();
  ctx.strokeStyle = '#B71C1C';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx, cly, 55, 15, 0, 0.15, Math.PI - 0.15);
  ctx.stroke();
  // Bell
  ctx.fillStyle = '#FFD700';
  ctx.beginPath();
  ctx.arc(cx, cly + 15, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#B8860B';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Bell line
  ctx.beginPath();
  ctx.moveTo(cx - 5, cly + 17);
  ctx.lineTo(cx + 5, cly + 17);
  ctx.stroke();
  // Bell highlight
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath();
  ctx.ellipse(cx - 2, cly + 12, 2.5, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFlowerCrown(cx, cy) {
  ctx.save();
  const flowers = [
    { x: cx - 45, y: cy - 60, c: '#FF6B8A' },
    { x: cx - 20, y: cy - 70, c: '#FFD54F' },
    { x: cx + 5,  y: cy - 74, c: '#FF8A65' },
    { x: cx + 30, y: cy - 68, c: '#BA68C8' },
    { x: cx + 50, y: cy - 55, c: '#4FC3F7' },
  ];
  // Vine
  ctx.strokeStyle = '#4CAF50';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(flowers[0].x, flowers[0].y);
  for (let i = 1; i < flowers.length; i++) {
    ctx.lineTo(flowers[i].x, flowers[i].y);
  }
  ctx.stroke();
  // Leaves
  ctx.fillStyle = '#66BB6A';
  for (let i = 1; i < flowers.length - 1; i++) {
    const lx = (flowers[i].x + flowers[i+1].x) / 2;
    const ly = (flowers[i].y + flowers[i+1].y) / 2;
    ctx.beginPath();
    ctx.ellipse(lx, ly + 4, 6, 3, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Flower petals and centers
  flowers.forEach(f => {
    for (let a = 0; a < 5; a++) {
      const angle = (a / 5) * Math.PI * 2;
      ctx.fillStyle = f.c;
      ctx.beginPath();
      ctx.ellipse(f.x + Math.cos(angle) * 5, f.y + Math.sin(angle) * 5, 5, 4, angle, 0, Math.PI * 2);
      ctx.fill();
    }
    // Center
    ctx.fillStyle = '#FFF9C4';
    ctx.beginPath();
    ctx.arc(f.x, f.y, 3, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawBow(cx, cy) {
  ctx.save();
  const bx = cx + 55, by = cy - 55;
  ctx.fillStyle = '#E53935';
  // Left ribbon
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.bezierCurveTo(bx - 25, by - 18, bx - 25, by + 18, bx, by);
  ctx.fill();
  // Right ribbon
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.bezierCurveTo(bx + 25, by - 18, bx + 25, by + 18, bx, by);
  ctx.fill();
  // Center knot
  ctx.fillStyle = '#C62828';
  ctx.beginPath();
  ctx.ellipse(bx, by, 5, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tails
  ctx.strokeStyle = '#E53935';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 2, by + 4);
  ctx.lineTo(bx - 8, by + 18);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx + 2, by + 4);
  ctx.lineTo(bx + 8, by + 18);
  ctx.stroke();
  ctx.restore();
}

function drawBeard(cx, cy) {
  ctx.save();
  ctx.fillStyle = lighten(state.furColor, 20);
  // Small tuft of fur under chin
  ctx.beginPath();
  ctx.moveTo(cx - 8, cy + 45);
  ctx.bezierCurveTo(cx - 12, cy + 60, cx - 6, cy + 72, cx, cy + 75);
  ctx.bezierCurveTo(cx + 6, cy + 72, cx + 12, cy + 60, cx + 8, cy + 45);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = darken(state.furColor, 30);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Wispy lines
  ctx.strokeStyle = darken(state.furColor, 20);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 3, cy + 50);
  ctx.lineTo(cx - 4, cy + 68);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + 3, cy + 50);
  ctx.lineTo(cx + 4, cy + 68);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, cy + 52);
  ctx.lineTo(cx, cy + 72);
  ctx.stroke();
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
  ['bgColors', 'furColors', 'eyeColors'].forEach(id => {
    document.getElementById(id).innerHTML = '';
  });
  buildSwatches('bgColors', bgPalette, 'bgColor');
  buildSwatches('furColors', furPalette, 'furColor');
  buildSwatches('eyeColors', eyePalette, 'eyeColor');
  document.getElementById('accessories').innerHTML = '';
  buildAccessories();
  document.getElementById('goatName').value = state.goatName;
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
