import * as THREE from 'three';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Generates an animated dark IDE + terminal CanvasTexture for the laptop display.
 */
export function createScreenTexture() {
  const width = 1024;
  const height = 640;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Deep IDE background
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#070b14');
  bg.addColorStop(0.55, '#09101f');
  bg.addColorStop(1, '#0c1328');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle ambient glow inside display
  const glow = ctx.createRadialGradient(780, 140, 20, 780, 140, 420);
  glow.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
  glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Top title bar
  ctx.fillStyle = '#0c1322';
  ctx.fillRect(0, 0, width, 46);
  ctx.fillStyle = 'rgba(148, 163, 255, 0.14)';
  ctx.fillRect(0, 46, width, 1);

  // Window control dots
  const dots = ['#ff5f57', '#febc2e', '#28c840'];
  dots.forEach((color, idx) => {
    ctx.beginPath();
    ctx.arc(28 + idx * 24, 23, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  });

  // Tabs
  const tabs = [
    { name: 'heroScene.js', active: true },
    { name: 'globe.glsl', active: false },
    { name: 'content.js', active: false },
  ];
  let tabX = 116;
  ctx.font = '500 16px "JetBrains Mono", monospace';
  tabs.forEach((tab) => {
    const tabW = ctx.measureText(tab.name).width + 44;
    if (tab.active) {
      ctx.fillStyle = '#111b31';
      ctx.fillRect(tabX, 8, tabW, 38);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(tabX, 44, tabW, 2);
    }
    ctx.fillStyle = tab.active ? '#eef2ff' : '#6b7a99';
    ctx.fillText(tab.name, tabX + 22, 32);
    tabX += tabW + 8;
  });

  // Left sidebar
  ctx.fillStyle = '#080e1a';
  ctx.fillRect(0, 47, 198, height - 47);
  ctx.fillStyle = 'rgba(148, 163, 255, 0.1)';
  ctx.fillRect(198, 47, 1, height - 47);

  ctx.font = '600 12px "JetBrains Mono", monospace';
  ctx.fillStyle = '#566482';
  ctx.fillText('EXPLORER', 22, 82);

  const tree = [
    { text: 'src/', color: '#94a3b8', indent: 0 },
    { text: 'three/', color: '#94a3b8', indent: 1 },
    { text: 'heroScene.js', color: '#38bdf8', indent: 2, active: true },
    { text: 'globeScene.js', color: '#cbd5e1', indent: 2 },
    { text: 'shaders.glsl', color: '#a78bfa', indent: 2 },
    { text: 'styles/', color: '#94a3b8', indent: 1 },
    { text: 'projects.css', color: '#cbd5e1', indent: 2 },
    { text: 'data/', color: '#94a3b8', indent: 1 },
    { text: 'content.js', color: '#34d399', indent: 2 },
    { text: 'main.js', color: '#cbd5e1', indent: 1 },
  ];

  ctx.font = '400 14px "JetBrains Mono", monospace';
  tree.forEach((item, i) => {
    const y = 114 + i * 31;
    if (item.active) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.fillRect(8, y - 19, 182, 26);
    }
    ctx.fillStyle = item.color;
    ctx.fillText(item.text, 22 + item.indent * 16, y);
  });

  // Code area
  const codeLines = [
    [['import ', '#c084fc'], ['* as THREE ', '#e2e8f0'], ['from ', '#c084fc'], ["'three'", '#34d399'], [';', '#94a3b8']],
    [['import ', '#c084fc'], ['{ OrbitRing } ', '#e2e8f0'], ['from ', '#c084fc'], ["'./skills'", '#34d399'], [';', '#94a3b8']],
    [],
    [['const ', '#c084fc'], ['scene ', '#38bdf8'], ['= ', '#94a3b8'], ['new ', '#c084fc'], ['THREE.Scene', '#60a5fa'], ['();', '#94a3b8']],
    [['const ', '#c084fc'], ['laptop ', '#38bdf8'], ['= ', '#94a3b8'], ['buildDevice', '#fbbf24'], ['({ ', '#94a3b8'], ['glow: ', '#f472b6'], ['true ', '#34d399'], ['});', '#94a3b8']],
    [],
    [['export function ', '#c084fc'], ['animate', '#60a5fa'], ['(t, pointer) {', '#94a3b8']],
    [['  laptop.rotation.y ', '#e2e8f0'], ['+= ', '#c084fc'], ['(pointer.x * ', '#94a3b8'], ['0.42', '#fbbf24'], [' - rotY) * ', '#94a3b8'], ['0.08', '#fbbf24'], [';', '#94a3b8']],
    [['  laptop.position.y ', '#e2e8f0'], ['= ', '#c084fc'], ['Math.sin', '#60a5fa'], ['(t * ', '#94a3b8'], ['1.4', '#fbbf24'], [') * ', '#94a3b8'], ['0.12', '#fbbf24'], [';', '#94a3b8']],
    [['  OrbitRing.', '#e2e8f0'], ['projectSkills', '#38bdf8'], ['(camera, t);', '#94a3b8']],
    [['  renderer.', '#e2e8f0'], ['render', '#60a5fa'], ['(scene, camera);', '#94a3b8']],
    [['}', '#94a3b8']],
  ];

  ctx.font = '400 17px "JetBrains Mono", monospace';
  codeLines.forEach((tokens, lineIdx) => {
    const y = 92 + lineIdx * 28;
    ctx.fillStyle = '#3b4a68';
    ctx.fillText(String(lineIdx + 1).padStart(2, ' '), 218, y);

    let x = 264;
    tokens.forEach(([text, color]) => {
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
      x += ctx.measureText(text).width;
    });
  });

  // Mini glowing accent card on the right of editor
  roundRect(ctx, 796, 86, 198, 250, 14);
  ctx.fillStyle = 'rgba(14, 22, 42, 0.78)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.font = '600 12px "JetBrains Mono", monospace';
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('LIVE METRICS', 818, 118);

  // Mini wave chart
  ctx.beginPath();
  ctx.moveTo(818, 206);
  for (let i = 0; i <= 154; i += 6) {
    const wave = Math.sin(i * 0.08) * 18 + Math.cos(i * 0.04) * 10;
    ctx.lineTo(818 + i, 192 - wave);
  }
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(818, 224);
  for (let i = 0; i <= 154; i += 6) {
    const wave = Math.cos(i * 0.07) * 12;
    ctx.lineTo(818 + i, 224 - wave);
  }
  ctx.strokeStyle = '#818cf8';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = '700 28px "Space Grotesk", sans-serif';
  ctx.fillStyle = '#eef2ff';
  ctx.fillText('60 FPS', 818, 286);
  ctx.font = '400 12px "JetBrains Mono", monospace';
  ctx.fillStyle = '#34d399';
  ctx.fillText('● WebGL2 Active', 818, 312);

  // Bottom terminal panel
  ctx.fillStyle = '#060a12';
  ctx.fillRect(199, 446, width - 199, height - 446);
  ctx.fillStyle = 'rgba(148, 163, 255, 0.14)';
  ctx.fillRect(199, 446, width - 199, 1);

  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('TERMINAL', 226, 476);
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('zsh', 316, 476);

  ctx.font = '400 16px "JetBrains Mono", monospace';
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('➜', 226, 514);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText(' npm run dev', 246, 514);

  ctx.fillStyle = '#34d399';
  ctx.fillText('VITE v6.0.0', 226, 548);
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('  ready in ', 340, 548);
  ctx.fillStyle = '#eef2ff';
  ctx.fillText('142 ms', 442, 548);

  ctx.fillStyle = '#94a3b8';
  ctx.fillText('➜  Local:  ', 226, 582);
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('http://localhost:5173/', 334, 582);

  // Subtle diagonal glass reflection sheen
  const sheen = ctx.createLinearGradient(0, 0, width * 0.75, height);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.055)');
  sheen.addColorStop(0.42, 'rgba(255, 255, 255, 0.0)');
  sheen.addColorStop(1, 'rgba(129, 140, 248, 0.04)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, width, height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  // Helper to animate blinking terminal cursor cleanly
  let lastCursorState = null;
  function updateCursor(time) {
    const visible = Math.floor(time * 2.2) % 2 === 0;
    if (visible === lastCursorState) return;
    lastCursorState = visible;

    ctx.fillStyle = '#060a12';
    ctx.fillRect(222, 594, 42, 26);
    if (visible) {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(226, 600, 12, 16);
    }
    texture.needsUpdate = true;
  }

  return { texture, updateCursor };
}

/**
 * Generates a dark anodized backlit keyboard CanvasTexture.
 */
export function createKeyboardTexture() {
  const width = 1024;
  const height = 400;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Keyboard well background
  ctx.fillStyle = '#0c1018';
  roundRect(ctx, 0, 0, width, height, 20);
  ctx.fill();

  const rows = [
    { count: 14, h: 36, y: 20, weights: null },
    { count: 14, h: 52, y: 66, weights: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.65] },
    { count: 14, h: 52, y: 128, weights: [1.55, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.1] },
    { count: 13, h: 52, y: 190, weights: [1.85, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.85] },
    { count: 12, h: 52, y: 252, weights: [2.35, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.35] },
    { count: 8, h: 56, y: 314, weights: [1.1, 1.1, 1.1, 1.35, 5.2, 1.35, 1.1, 2.3] },
  ];

  const padX = 24;
  const gap = 8;
  const innerW = width - padX * 2;

  rows.forEach((row) => {
    const weights = row.weights || Array(row.count).fill(1);
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    const usableW = innerW - gap * (row.count - 1);
    let x = padX;

    weights.forEach((w) => {
      const kw = (w / totalWeight) * usableW;
      roundRect(ctx, x, row.y, kw, row.h, 7);
      const grad = ctx.createLinearGradient(x, row.y, x, row.y + row.h);
      grad.addColorStop(0, '#1d2433');
      grad.addColorStop(1, '#121824');
      ctx.fillStyle = grad;
      ctx.fill();

      // Subtle cool backlit rim
      ctx.strokeStyle = 'rgba(112, 175, 255, 0.22)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Minimal legend dot/bar
      ctx.fillStyle = 'rgba(203, 213, 225, 0.28)';
      ctx.fillRect(x + kw * 0.24, row.y + row.h * 0.44, Math.min(kw * 0.34, 22), 2.5);

      x += kw + gap;
    });
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/**
 * Generates a subtle glass trackpad CanvasTexture.
 */
export function createTrackpadTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 512, 320);
  grad.addColorStop(0, '#1b2232');
  grad.addColorStop(0.5, '#131826');
  grad.addColorStop(1, '#182032');
  roundRect(ctx, 4, 4, 504, 312, 22);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = 'rgba(148, 163, 255, 0.22)';
  ctx.lineWidth = 3;
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
