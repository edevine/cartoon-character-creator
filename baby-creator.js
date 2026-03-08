const canvas = document.getElementById('babyCanvas');
const ctx = canvas.getContext('2d');

// ── State ──
const state = {
  bgColor: '#e8f4f8',
  skinColor: '#FDDCB5',
  hairColor: '#6D4C2A',
  hairStyle: 'curly',
  eyeColor: '#795548',
  onesieColor: '#90CAF9',
  babyName: '',
  accessories: { pacifier: false, bow: false, bib: false, rattle: false }
};

// ── Palette data ──
const bgPalette = [
  { name: 'Sky',      color: '#e8f4f8' },
  { name: 'Lavender', color: '#e8e0f0' },
  { name: 'Peach',    color: '#f5e6da' },
  { name: 'Mint',     color: '#ddf0e6' },
  { name: 'Blush',    color: '#f5dde0' },
];

const skinPalette = [
  { name: 'Light',      color: '#FDDCB5' },
  { name: 'Fair',       color: '#FDE7D0' },
  { name: 'Peach',      color: '#F5C5A3' },
  { name: 'Tan',        color: '#D4A574' },
  { name: 'Medium',     color: '#C68E5B' },
  { name: 'Brown',      color: '#A0673A' },
  { name: 'Dark Brown', color: '#7B4B2A' },
  { name: 'Deep',       color: '#5C3A1E' },
];

const hairPalette = [
  { name: 'Brown',    color: '#6D4C2A' },
  { name: 'Black',    color: '#2C2C2C' },
  { name: 'Blonde',   color: '#E8C76A' },
  { name: 'Red',      color: '#B54A2E' },
  { name: 'Ginger',   color: '#D2691E' },
  { name: 'Strawberry', color: '#C97B5A' },
  { name: 'Dark Brown', color: '#3E2723' },
  { name: 'Gray',     color: '#9E9E9E' },
];

const eyePalette = [
  { name: 'Brown',    color: '#795548' },
  { name: 'Blue',     color: '#42A5F5' },
  { name: 'Green',    color: '#66BB6A' },
  { name: 'Hazel',    color: '#A0784A' },
  { name: 'Dark',     color: '#3E2723' },
  { name: 'Gray',     color: '#78909C' },
];

const onesiePalette = [
  { name: 'Baby Blue',  color: '#90CAF9' },
  { name: 'Pink',       color: '#F48FB1' },
  { name: 'Yellow',     color: '#FFF176' },
  { name: 'Mint',       color: '#80CBC4' },
  { name: 'Lavender',   color: '#CE93D8' },
  { name: 'White',      color: '#F5F5F0' },
  { name: 'Peach',      color: '#FFCCBC' },
  { name: 'Green',      color: '#A5D6A7' },
];

const hairStyles = ['none', 'wispy', 'curly', 'tuft'];

const accessoryList = [
  { key: 'pacifier', label: 'Pacifier' },
  { key: 'bow',      label: 'Hair Bow' },
  { key: 'bib',      label: 'Bib' },
  { key: 'rattle',   label: 'Rattle' },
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

function buildHairStyles() {
  const container = document.getElementById('hairStyles');
  hairStyles.forEach(h => {
    const el = document.createElement('button');
    el.className = 'pattern-btn' + (state.hairStyle === h ? ' active' : '');
    el.textContent = h.charAt(0).toUpperCase() + h.slice(1);
    el.addEventListener('click', () => {
      state.hairStyle = h;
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
buildSwatches('skinColors', skinPalette, 'skinColor');
buildSwatches('hairColors', hairPalette, 'hairColor');
buildSwatches('eyeColors', eyePalette, 'eyeColor');
buildSwatches('onesieColors', onesiePalette, 'onesieColor');
buildHairStyles();
buildAccessories();

// ── Name input ──
document.getElementById('babyName').addEventListener('input', (e) => {
  state.babyName = e.target.value;
  draw();
});

// ── Export ──
document.getElementById('exportBtn').addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = 'my-baby.png';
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

  const cx = W / 2, cy = 230;
  const skin = state.skinColor;

  // ── Body / Onesie ──
  ctx.save();
  ctx.fillStyle = state.onesieColor;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 140, 85, 110, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = darken(state.onesieColor, 40);
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // Onesie neckline
  ctx.save();
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 55, 35, 15, 0, 0, Math.PI);
  ctx.fill();
  ctx.restore();

  // Onesie button details
  ctx.save();
  ctx.fillStyle = darken(state.onesieColor, 30);
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(cx, cy + 120 + i * 28, 4, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // ── Arms ──
  for (let side = -1; side <= 1; side += 2) {
    // Onesie sleeve
    ctx.save();
    ctx.fillStyle = state.onesieColor;
    ctx.beginPath();
    ctx.ellipse(cx + side * 80, cy + 110, 30, 22, side * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = darken(state.onesieColor, 40);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
    // Hand
    ctx.save();
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(cx + side * 105, cy + 115, 18, 16, side * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = darken(skin, 30);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // ── Legs / Feet ──
  for (let side = -1; side <= 1; side += 2) {
    // Onesie leg
    ctx.save();
    ctx.fillStyle = state.onesieColor;
    ctx.beginPath();
    ctx.ellipse(cx + side * 35, cy + 240, 28, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = darken(state.onesieColor, 40);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
    // Foot
    ctx.save();
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(cx + side * 38, cy + 258, 20, 14, side * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = darken(skin, 30);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // ── Bib (drawn before head) ──
  if (state.accessories.bib) drawBib(cx, cy);

  // ── Hair behind head ──
  if (state.hairStyle !== 'none') drawHairBack(cx, cy);

  // ── Ears (behind head, in front of hair) ──
  for (let side = -1; side <= 1; side += 2) {
    ctx.save();
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(cx + side * 90, cy + 5, 16, 20, side * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = darken(skin, 30);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Inner ear
    ctx.fillStyle = lighten(skin, 30);
    ctx.beginPath();
    ctx.ellipse(cx + side * 91, cy + 5, 9, 13, side * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ── Head ──
  ctx.save();
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 95, 90, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = darken(skin, 30);
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // ── Hair on top ──
  if (state.hairStyle !== 'none') drawHairFront(cx, cy);

  // ── Face ──
  // Eyes
  for (let side = -1; side <= 1; side += 2) {
    const ex = cx + side * 32, ey = cy - 5;
    ctx.save();
    // White of eye
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 18, 20, 0, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = darken(skin, 40);
    ctx.lineWidth = 2;
    ctx.stroke();
    // Iris (big baby eyes)
    ctx.fillStyle = state.eyeColor;
    ctx.beginPath();
    ctx.ellipse(ex, ey + 2, 12, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    // Pupil
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.ellipse(ex, ey + 3, 6, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Big highlight (baby eyes sparkle)
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.ellipse(ex + side * 4, ey - 3, 5, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(ex - side * 2, ey + 6, 2.5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Eyebrows (tiny, soft)
  ctx.save();
  ctx.strokeStyle = darken(skin, 50);
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  for (let side = -1; side <= 1; side += 2) {
    ctx.beginPath();
    ctx.moveTo(cx + side * 20, cy - 28);
    ctx.quadraticCurveTo(cx + side * 32, cy - 33, cx + side * 44, cy - 27);
    ctx.stroke();
  }
  ctx.restore();

  // Nose (tiny button nose)
  ctx.save();
  ctx.fillStyle = darken(skin, 20);
  ctx.beginPath();
  ctx.ellipse(cx, cy + 15, 7, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Mouth
  if (state.accessories.pacifier) {
    drawPacifier(cx, cy);
  } else {
    // Happy smile
    ctx.save();
    ctx.strokeStyle = darken(skin, 60);
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 15, cy + 30);
    ctx.quadraticCurveTo(cx, cy + 42, cx + 15, cy + 30);
    ctx.stroke();
    ctx.restore();
  }

  // Blush
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = '#FF8A80';
  for (let side = -1; side <= 1; side += 2) {
    ctx.beginPath();
    ctx.ellipse(cx + side * 50, cy + 18, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // ── Hair Bow ──
  if (state.accessories.bow) drawBow(cx, cy);

  // ── Rattle ──
  if (state.accessories.rattle) drawRattle(cx, cy);

  // ── Name ──
  if (state.babyName) {
    ctx.save();
    ctx.font = 'bold 24px "Segoe UI", Tahoma, Geneva, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = darken(state.bgColor, 80);
    ctx.fillText(state.babyName, cx, cy - 140);
    ctx.restore();
  }
}

// ── Hair (behind head) ──
function drawHairBack(cx, cy) {
  const hair = state.hairColor;
  ctx.save();
  ctx.fillStyle = hair;

  if (state.hairStyle === 'curly') {
    // Full curly hair behind head
    ctx.beginPath();
    ctx.ellipse(cx, cy - 15, 105, 95, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = darken(hair, 40);
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  if (state.hairStyle === 'wispy') {
    // Wispy hair behind head
    ctx.beginPath();
    ctx.ellipse(cx, cy - 20, 100, 85, 0, -Math.PI, 0);
    ctx.fill();
  }

  if (state.hairStyle === 'tuft') {
    // No back hair for tuft
  }

  ctx.restore();
}

// ── Hair (in front of head) ──
function drawHairFront(cx, cy) {
  const hair = state.hairColor;
  ctx.save();
  ctx.fillStyle = hair;

  if (state.hairStyle === 'curly') {
    // Curly bangs across forehead
    const curls = [
      { x: cx - 55, y: cy - 65, r: 22 },
      { x: cx - 28, y: cy - 75, r: 24 },
      { x: cx,      y: cy - 80, r: 25 },
      { x: cx + 28, y: cy - 75, r: 24 },
      { x: cx + 55, y: cy - 65, r: 22 },
      { x: cx - 70, y: cy - 45, r: 20 },
      { x: cx + 70, y: cy - 45, r: 20 },
    ];
    curls.forEach(c => {
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, c.r, c.r * 0.9, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.strokeStyle = darken(hair, 30);
    ctx.lineWidth = 1.5;
    // Curl detail lines
    curls.forEach(c => {
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r * 0.5, 0.5, Math.PI + 0.5);
      ctx.stroke();
    });
  }

  if (state.hairStyle === 'wispy') {
    // Soft wispy strands across top
    ctx.beginPath();
    ctx.moveTo(cx - 70, cy - 40);
    ctx.bezierCurveTo(cx - 50, cy - 85, cx - 10, cy - 95, cx + 20, cy - 85);
    ctx.bezierCurveTo(cx + 50, cy - 78, cx + 75, cy - 60, cx + 80, cy - 35);
    ctx.bezierCurveTo(cx + 60, cy - 65, cx + 20, cy - 75, cx, cy - 72);
    ctx.bezierCurveTo(cx - 30, cy - 70, cx - 55, cy - 55, cx - 70, cy - 40);
    ctx.closePath();
    ctx.fill();
    // Wisp detail lines
    ctx.strokeStyle = darken(hair, 25);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 30, cy - 55);
    ctx.bezierCurveTo(cx - 10, cy - 78, cx + 20, cy - 75, cx + 40, cy - 60);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 50, cy - 45);
    ctx.bezierCurveTo(cx - 30, cy - 70, cx + 10, cy - 80, cx + 60, cy - 50);
    ctx.stroke();
  }

  if (state.hairStyle === 'tuft') {
    // Natural baby tuft - several soft strands swooping to one side
    ctx.strokeStyle = darken(hair, 20);
    ctx.lineWidth = 1;
    // Main tuft volume
    ctx.beginPath();
    ctx.moveTo(cx - 25, cy - 80);
    ctx.bezierCurveTo(cx - 30, cy - 100, cx - 10, cy - 115, cx + 5, cy - 112);
    ctx.bezierCurveTo(cx + 20, cy - 110, cx + 30, cy - 100, cx + 25, cy - 82);
    ctx.bezierCurveTo(cx + 15, cy - 90, cx - 5, cy - 92, cx - 25, cy - 80);
    ctx.closePath();
    ctx.fill();
    // Individual strands
    ctx.strokeStyle = darken(hair, 25);
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 15, cy - 82);
    ctx.bezierCurveTo(cx - 18, cy - 100, cx - 5, cy - 112, cx + 8, cy - 108);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 5, cy - 84);
    ctx.bezierCurveTo(cx - 2, cy - 100, cx + 10, cy - 110, cx + 18, cy - 104);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 8, cy - 83);
    ctx.bezierCurveTo(cx + 12, cy - 98, cx + 22, cy - 105, cx + 25, cy - 96);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 22, cy - 78);
    ctx.bezierCurveTo(cx - 28, cy - 95, cx - 15, cy - 108, cx, cy - 110);
    ctx.stroke();
  }

  ctx.restore();
}

// ── Accessory drawing functions ──

function drawPacifier(cx, cy) {
  ctx.save();
  const px = cx, py = cy + 35;
  // Shield (the round part in front of mouth)
  ctx.fillStyle = '#90CAF9';
  ctx.beginPath();
  ctx.ellipse(px, py, 18, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#64B5F6';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Nipple
  ctx.fillStyle = '#FFE082';
  ctx.beginPath();
  ctx.ellipse(px, py + 2, 8, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#FFD54F';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Handle (ring on top)
  ctx.strokeStyle = '#64B5F6';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(px, py - 16, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawBow(cx, cy) {
  ctx.save();
  const bx = cx + 60, by = cy - 65;
  ctx.fillStyle = '#F06292';
  // Left loop
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.bezierCurveTo(bx - 8, by - 14, bx - 24, by - 16, bx - 26, by);
  ctx.bezierCurveTo(bx - 24, by + 16, bx - 8, by + 14, bx, by);
  ctx.closePath();
  ctx.fill();
  // Right loop
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.bezierCurveTo(bx + 8, by - 14, bx + 24, by - 16, bx + 26, by);
  ctx.bezierCurveTo(bx + 24, by + 16, bx + 8, by + 14, bx, by);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#EC407A';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.bezierCurveTo(bx - 8, by - 14, bx - 24, by - 16, bx - 26, by);
  ctx.bezierCurveTo(bx - 24, by + 16, bx - 8, by + 14, bx, by);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.bezierCurveTo(bx + 8, by - 14, bx + 24, by - 16, bx + 26, by);
  ctx.bezierCurveTo(bx + 24, by + 16, bx + 8, by + 14, bx, by);
  ctx.stroke();
  // Center knot
  ctx.fillStyle = '#E91E63';
  ctx.beginPath();
  ctx.ellipse(bx, by, 5, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ribbon tails
  ctx.fillStyle = '#F06292';
  ctx.beginPath();
  ctx.moveTo(bx - 3, by + 5);
  ctx.lineTo(bx - 10, by + 22);
  ctx.lineTo(bx - 4, by + 18);
  ctx.lineTo(bx, by + 5);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(bx + 3, by + 5);
  ctx.lineTo(bx + 10, by + 22);
  ctx.lineTo(bx + 4, by + 18);
  ctx.lineTo(bx, by + 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBib(cx, cy) {
  ctx.save();
  const by = cy + 50;
  // Bib shape
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(cx - 65, by - 12);
  ctx.bezierCurveTo(cx - 72, by + 20, cx - 55, by + 90, cx, by + 100);
  ctx.bezierCurveTo(cx + 55, by + 90, cx + 72, by + 20, cx + 65, by - 12);
  ctx.bezierCurveTo(cx + 48, by - 5, cx + 20, by - 10, cx, by - 10);
  ctx.bezierCurveTo(cx - 20, by - 10, cx - 48, by - 5, cx - 65, by - 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#E0E0E0';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Bib trim
  ctx.strokeStyle = '#F8BBD0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 56, by + 8);
  ctx.bezierCurveTo(cx - 60, by + 30, cx - 48, by + 78, cx, by + 88);
  ctx.bezierCurveTo(cx + 48, by + 78, cx + 60, by + 30, cx + 56, by + 8);
  ctx.stroke();
  // Little star on bib
  ctx.fillStyle = '#F8BBD0';
  ctx.beginPath();
  ctx.save();
  ctx.translate(cx, by + 45);
  for (let i = 0; i < 5; i++) {
    ctx.lineTo(Math.cos((i * 4 * Math.PI / 5) - Math.PI / 2) * 12,
               Math.sin((i * 4 * Math.PI / 5) - Math.PI / 2) * 12);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

function drawRattle(cx, cy) {
  ctx.save();
  const rx = cx + 115, ry = cy + 90;
  // Handle
  ctx.strokeStyle = '#FFD54F';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(rx, ry);
  ctx.lineTo(rx - 10, ry + 35);
  ctx.stroke();
  // Rattle head
  ctx.fillStyle = '#F06292';
  ctx.beginPath();
  ctx.ellipse(rx, ry, 18, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#EC407A';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Decoration dots
  ctx.fillStyle = '#FCE4EC';
  ctx.beginPath();
  ctx.ellipse(rx - 5, ry - 4, 3, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(rx + 6, ry - 2, 3, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(rx, ry + 6, 3, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // Highlight
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath();
  ctx.ellipse(rx - 4, ry - 6, 5, 4, -0.3, 0, Math.PI * 2);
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
  ['bgColors', 'skinColors', 'hairColors', 'eyeColors', 'onesieColors'].forEach(id => {
    document.getElementById(id).innerHTML = '';
  });
  buildSwatches('bgColors', bgPalette, 'bgColor');
  buildSwatches('skinColors', skinPalette, 'skinColor');
  buildSwatches('hairColors', hairPalette, 'hairColor');
  buildSwatches('eyeColors', eyePalette, 'eyeColor');
  buildSwatches('onesieColors', onesiePalette, 'onesieColor');
  document.getElementById('hairStyles').innerHTML = '';
  buildHairStyles();
  document.getElementById('accessories').innerHTML = '';
  buildAccessories();
  document.getElementById('babyName').value = state.babyName;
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
