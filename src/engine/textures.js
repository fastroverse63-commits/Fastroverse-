// Procedural high-resolution PBR Canvas textures for OG Animation Studio
// Zero external image dependencies so the app works 100% offline everywhere.
import * as THREE from 'three';

const cache = new Map();

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finalizeTexture(canvas, { repeatX = 1, repeatY = 1, color = true, anisotropy = 8 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (color) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function getAsphaltTexture() {
  if (cache.has('asphalt')) return cache.get('asphalt');
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1d2026';
  ctx.fillRect(0, 0, 512, 512);
  // Asphalt grain noise
  for (let i = 0; i < 16000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 22 + Math.floor(Math.random() * 34);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    ctx.fillRect(x, y, 2, 2);
  }
  // Double amber center line
  ctx.fillStyle = '#e89d22';
  ctx.fillRect(246, 0, 6, 512);
  ctx.fillRect(260, 0, 6, 512);
  // Dashed white edge lanes
  ctx.fillStyle = 'rgba(226, 232, 240, 0.75)';
  for (let y = 0; y < 512; y += 96) {
    ctx.fillRect(118, y + 10, 8, 52);
    ctx.fillRect(386, y + 10, 8, 52);
  }
  // Side curb markers
  ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
  ctx.fillRect(16, 0, 10, 512);
  ctx.fillRect(486, 0, 10, 512);

  // Roughness map (wet puddles = dark/glossy)
  const r = makeCanvas(256, 256);
  const rctx = r.getContext('2d');
  rctx.fillStyle = '#a8a8a8';
  rctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 18; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const rad = 18 + Math.random() * 50;
    const g = rctx.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(0, '#181818');
    g.addColorStop(0.7, '#404040');
    g.addColorStop(1, 'rgba(168,168,168,0)');
    rctx.fillStyle = g;
    rctx.beginPath();
    rctx.arc(x, y, rad, 0, Math.PI * 2);
    rctx.fill();
  }
  const out = {
    map: finalizeTexture(c, { repeatX: 1, repeatY: 6 }),
    roughnessMap: finalizeTexture(r, { repeatX: 1, repeatY: 6, color: false })
  };
  cache.set('asphalt', out);
  return out;
}

export function getBuildingWindowTexture(accentHex = '#f59e0b', secondaryHex = '#38bdf8') {
  const key = `win_${accentHex}_${secondaryHex}`;
  if (cache.has(key)) return cache.get(key);
  const c = makeCanvas(256, 512);
  const ctx = c.getContext('2d');
  const em = makeCanvas(256, 512);
  const ectx = em.getContext('2d');

  ctx.fillStyle = '#151921';
  ctx.fillRect(0, 0, 256, 512);
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, 256, 512);

  // Subtle architectural panel lines
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  for (let y = 0; y < 512; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  const cols = 8;
  const rows = 20;
  const padX = 6;
  const padY = 6;
  const cellW = 256 / cols;
  const cellH = 512 / rows;

  for (let row = 1; row < rows - 1; row++) {
    const floorLit = Math.random() > 0.25;
    for (let col = 0; col < cols; col++) {
      const lit = floorLit && Math.random() > 0.32;
      const x = col * cellW + padX * 0.5;
      const y = row * cellH + padY * 0.5;
      const w = cellW - padX;
      const h = cellH - padY;
      if (lit) {
        const pick = Math.random();
        const colStr = pick < 0.5 ? '#fde68a' : pick < 0.78 ? secondaryHex : accentHex;
        ctx.fillStyle = colStr;
        ectx.fillStyle = colStr;
        ctx.globalAlpha = 0.65 + Math.random() * 0.35;
        ectx.globalAlpha = 0.55 + Math.random() * 0.45;
        ctx.fillRect(x, y, w, h);
        ectx.fillRect(x, y, w, h);
        ctx.globalAlpha = 1;
        ectx.globalAlpha = 1;
      } else {
        ctx.fillStyle = '#0d1118';
        ctx.fillRect(x, y, w, h);
      }
    }
  }
  const out = {
    map: finalizeTexture(c, { repeatX: 1, repeatY: 1 }),
    emissiveMap: finalizeTexture(em, { repeatX: 1, repeatY: 1 })
  };
  cache.set(key, out);
  return out;
}

export function getGrassTexture() {
  if (cache.has('grass')) return cache.get('grass');
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#2a4a24';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 14000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const g = 55 + Math.floor(Math.random() * 68);
    const r = Math.floor(g * 0.52 + Math.random() * 14);
    const b = Math.floor(g * 0.35);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(x, y, 2 + Math.random() * 2, 4 + Math.random() * 4);
  }
  // Subtle mossy patches
  for (let i = 0; i < 24; i++) {
    const rad = 20 + Math.random() * 45;
    const gr = ctx.createRadialGradient(Math.random() * 512, Math.random() * 512, 4, Math.random() * 512, Math.random() * 512, rad);
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(65, 98, 42, 0.22)' : 'rgba(32, 48, 22, 0.25)';
    ctx.beginPath();
    ctx.arc(Math.random() * 512, Math.random() * 512, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = finalizeTexture(c, { repeatX: 12, repeatY: 12 });
  cache.set('grass', tex);
  return tex;
}

export function getSandTexture(mars = false) {
  const key = mars ? 'mars' : 'sand';
  if (cache.has(key)) return cache.get(key);
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = mars ? '#9e4d2e' : '#c9a672';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 3) {
    const wave = Math.sin(y * 0.08) * 10 + Math.sin(y * 0.21) * 4;
    ctx.fillStyle = mars
      ? `rgba(${130 + wave}, ${58 + wave * 0.4}, ${35 + wave * 0.2}, 0.35)`
      : `rgba(${188 + wave}, ${152 + wave * 0.8}, ${102 + wave * 0.5}, 0.35)`;
    ctx.fillRect(0, y, 512, 3);
  }
  for (let i = 0; i < 8000; i++) {
    ctx.fillStyle = mars ? 'rgba(70, 25, 14, 0.28)' : 'rgba(130, 100, 62, 0.24)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  const tex = finalizeTexture(c, { repeatX: 8, repeatY: 8 });
  cache.set(key, tex);
  return tex;
}

export function getStoneTexture() {
  if (cache.has('stone')) return cache.get('stone');
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#4f5560';
  ctx.fillRect(0, 0, 512, 512);
  const rows = 8;
  const rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 4;
    const cw = 512 / cols;
    const offset = r % 2 === 0 ? 0 : cw * 0.5;
    for (let col = -1; col <= cols; col++) {
      const shade = 74 + Math.floor(Math.random() * 34);
      ctx.fillStyle = `rgb(${shade},${shade + 2},${shade + 6})`;
      ctx.fillRect(col * cw + offset + 3, r * rh + 3, cw - 6, rh - 6);
    }
  }
  for (let i = 0; i < 5000; i++) {
    ctx.fillStyle = 'rgba(0,0,0,0.1)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
  }
  const tex = finalizeTexture(c, { repeatX: 3, repeatY: 2 });
  cache.set('stone', tex);
  return tex;
}

export function getStudioFloorTexture() {
  if (cache.has('studio_floor')) return cache.get('studio_floor');
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1f232b';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.14)';
  ctx.beginPath(); ctx.moveTo(256, 0); ctx.lineTo(256, 512); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 256); ctx.lineTo(512, 256); ctx.stroke();
  const tex = finalizeTexture(c, { repeatX: 6, repeatY: 6 });
  cache.set('studio_floor', tex);
  return tex;
}

export function getEarthTexture() {
  if (cache.has('earth')) return cache.get('earth');
  const c = makeCanvas(1024, 512);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#dbeafe');
  g.addColorStop(0.1, '#1d4ed8');
  g.addColorStop(0.5, '#0e4c92');
  g.addColorStop(0.9, '#1e3a8a');
  g.addColorStop(1, '#e2e8f0');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 512);
  // Stylized continents
  ctx.fillStyle = '#2f6f3e';
  const blobs = [
    [220, 190, 90, 62], [290, 310, 52, 85], [520, 175, 95, 58],
    [540, 285, 65, 80], [670, 180, 130, 68], [810, 330, 65, 45],
    [470, 140, 42, 26]
  ];
  blobs.forEach(([x, y, rx, ry]) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, (x % 7) * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4e8a4a';
    ctx.beginPath();
    ctx.ellipse(x + 12, y - 6, rx * 0.65, ry * 0.55, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2f6f3e';
  });
  // Cloud wisps
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  for (let i = 0; i < 48; i++) {
    ctx.beginPath();
    ctx.ellipse(Math.random() * 1024, 40 + Math.random() * 432, 35 + Math.random() * 75, 8 + Math.random() * 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = finalizeTexture(c, { repeatX: 1, repeatY: 1 });
  cache.set('earth', tex);
  return tex;
}

export function getSaturnRingTexture() {
  if (cache.has('saturn_ring')) return cache.get('saturn_ring');
  const c = makeCanvas(512, 32);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 512, 0);
  g.addColorStop(0.0, 'rgba(214, 190, 148, 0.0)');
  g.addColorStop(0.15, 'rgba(225, 200, 158, 0.72)');
  g.addColorStop(0.45, 'rgba(182, 150, 108, 0.85)');
  g.addColorStop(0.55, 'rgba(20, 18, 16, 0.12)');
  g.addColorStop(0.66, 'rgba(235, 214, 175, 0.78)');
  g.addColorStop(0.88, 'rgba(176, 152, 120, 0.45)');
  g.addColorStop(1.0, 'rgba(176, 152, 120, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 32);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set('saturn_ring', tex);
  return tex;
}

export function getParticleSprite() {
  if (cache.has('particle')) return cache.get('particle');
  const c = makeCanvas(64, 64);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.72)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  cache.set('particle', tex);
  return tex;
}

export function getBillboardTexture(title = 'OG STUDIO', sub = 'NEXT-GEN 3D AI', accent = '#f59e0b') {
  const key = `bb_${title}_${sub}_${accent}`;
  if (cache.has(key)) return cache.get(key);
  const c = makeCanvas(512, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 488, 232);
  ctx.fillStyle = accent;
  ctx.font = 'bold 58px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 126);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 28px monospace';
  ctx.fillText(sub, 256, 182);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}
