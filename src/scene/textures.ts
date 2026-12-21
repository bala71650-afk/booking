import * as THREE from 'three';

/**
 * Generates the main cinema / proscenium screen texture tailored to the active show & mood.
 */
export function createMainStageTexture(
  title = 'MADURAI NOCTURNE',
  subtitle = '4K LASER  ·  DOLBY ATMOS',
  primary = '#f2a65a',
  secondary = '#a83246'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 560;
  const ctx = canvas.getContext('2d')!;

  // Rich cinema dark gradient
  const bg = ctx.createLinearGradient(0, 0, 1280, 560);
  bg.addColorStop(0, '#0d0912');
  bg.addColorStop(0.5, '#24111b');
  bg.addColorStop(1, '#0c0b12');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1280, 560);

  // Soft cinematic projection glow from center
  const glow = ctx.createRadialGradient(640, 260, 24, 640, 260, 620);
  glow.addColorStop(0, 'rgba(255, 244, 224, 0.9)');
  glow.addColorStop(0.22, primary);
  glow.addColorStop(0.58, secondary);
  glow.addColorStop(1, 'rgba(10, 7, 12, 0)');
  ctx.fillStyle = glow;
  ctx.globalAlpha = 0.72;
  ctx.fillRect(0, 0, 1280, 560);
  ctx.globalAlpha = 1;

  // Subtle horizontal anamorphic lens flare line
  const flare = ctx.createLinearGradient(80, 268, 1200, 268);
  flare.addColorStop(0, 'rgba(255,255,255,0)');
  flare.addColorStop(0.5, 'rgba(255,244,225,0.45)');
  flare.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = flare;
  ctx.fillRect(80, 266, 1120, 3);

  // Subtle Art Deco double border frame
  ctx.strokeStyle = 'rgba(255, 214, 150, 0.34)';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, 1232, 512);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(36, 36, 1208, 488);

  // Decorative corner marks
  ctx.strokeStyle = 'rgba(255, 210, 140, 0.65)';
  ctx.lineWidth = 3;
  const corners = [
    [24, 24, 1, 1],
    [1256, 24, -1, 1],
    [24, 536, 1, -1],
    [1256, 536, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * 28);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * 28, cy);
    ctx.stroke();
  }

  // Eyebrow micro-label
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(255, 232, 198, 0.85)';
  ctx.fillText('NOW SHOWING  ·  558-SEAT AUDITORIUM', 640, 168);

  // Crisp glowing title
  ctx.save();
  const fontSize = title.length > 16 ? 78 : 96;
  ctx.font = `700 ${fontSize}px "Space Grotesk", "Inter", sans-serif`;
  ctx.shadowColor = 'rgba(255, 236, 200, 0.8)';
  ctx.shadowBlur = 28;
  ctx.fillStyle = '#fff9f0';
  ctx.fillText(title, 640, 266);
  ctx.restore();

  // Subtitle
  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(255, 235, 214, 0.9)';
  ctx.fillText(subtitle, 640, 360);

  // Subtle 2.39:1 cinema screen perforation grain
  ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
  for (let y = 0; y < 560; y += 4) {
    ctx.fillRect(0, y, 1280, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Rich pleated crimson/burgundy velvet curtain texture for classic Chennai/Mumbai theaters.
 */
export function createVelvetCurtainTexture(baseHex = '#6e1928'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const base = new THREE.Color(baseHex);
  const dark = base.clone().multiplyScalar(0.32);
  const highlight = base.clone().offsetHSL(0, -0.04, 0.16);

  ctx.fillStyle = `#${dark.getHexString()}`;
  ctx.fillRect(0, 0, 512, 512);

  // Vertical soft velvet drape folds
  const folds = 10;
  const foldW = 512 / folds;
  for (let i = 0; i < folds; i++) {
    const x0 = i * foldW;
    const g = ctx.createLinearGradient(x0, 0, x0 + foldW, 0);
    g.addColorStop(0.0, `#${dark.getHexString()}`);
    g.addColorStop(0.28, `#${base.getHexString()}`);
    g.addColorStop(0.52, `#${highlight.getHexString()}`);
    g.addColorStop(0.76, `#${base.getHexString()}`);
    g.addColorStop(1.0, `#${dark.getHexString()}`);
    ctx.fillStyle = g;
    ctx.fillRect(x0, 0, foldW + 1, 512);
  }

  // Subtle vertical height shading (darker near ceiling & floor)
  const vGrad = ctx.createLinearGradient(0, 0, 0, 512);
  vGrad.addColorStop(0, 'rgba(0,0,0,0.52)');
  vGrad.addColorStop(0.2, 'rgba(0,0,0,0.0)');
  vGrad.addColorStop(0.85, 'rgba(0,0,0,0.08)');
  vGrad.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

/**
 * Warm acoustic fluted walnut wood-slat wall texture used in boutique Indian auditoriums.
 */
export function createAcousticWoodTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Dark acoustic felt backing
  ctx.fillStyle = '#120e10';
  ctx.fillRect(0, 0, 512, 512);

  // Vertical warm walnut slats
  const slatCount = 32;
  const step = 512 / slatCount;
  for (let i = 0; i < slatCount; i++) {
    const x = i * step;
    const shade = 0.85 + Math.sin(i * 1.9) * 0.1 + Math.cos(i * 0.7) * 0.06;
    const r = Math.min(255, Math.round(92 * shade));
    const g = Math.min(255, Math.round(58 * shade));
    const b = Math.min(255, Math.round(38 * shade));
    const sg = ctx.createLinearGradient(x, 0, x + step * 0.64, 0);
    sg.addColorStop(0, `rgb(${Math.round(r * 0.7)},${Math.round(g * 0.7)},${Math.round(b * 0.7)})`);
    sg.addColorStop(0.45, `rgb(${r},${g},${b})`);
    sg.addColorStop(1, `rgb(${Math.round(r * 0.6)},${Math.round(g * 0.6)},${Math.round(b * 0.6)})`);
    ctx.fillStyle = sg;
    ctx.fillRect(x + 1, 0, step * 0.64, 512);
  }

  // Soft dark horizontal panel seams
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.fillRect(0, 254, 512, 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 2);
  return tex;
}

/**
 * Plush dark burgundy-charcoal patterned theater carpet texture.
 */
export function createCarpetTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1b1116';
  ctx.fillRect(0, 0, 512, 512);

  // Fine plush carpet speckle
  for (let i = 0; i < 6000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = Math.random();
    ctx.fillStyle =
      v > 0.65
        ? 'rgba(110, 42, 58, 0.24)'
        : v > 0.3
          ? 'rgba(42, 26, 32, 0.35)'
          : 'rgba(20, 12, 16, 0.45)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Subtle geometric diamond motif (classic Indian heritage cinema vibe)
  ctx.strokeStyle = 'rgba(232, 179, 106, 0.065)';
  ctx.lineWidth = 1.5;
  const step = 64;
  for (let y = 0; y < 512; y += step) {
    for (let x = 0; x < 512; x += step) {
      ctx.beginPath();
      ctx.moveTo(x + step * 0.5, y + 8);
      ctx.lineTo(x + step - 8, y + step * 0.5);
      ctx.lineTo(x + step * 0.5, y + step - 8);
      ctx.lineTo(x + 8, y + step * 0.5);
      ctx.closePath();
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 10);
  return tex;
}

/**
 * Polished dark teak/ebony wood flooring for the proscenium stage deck.
 */
export function createStageWoodTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#241812';
  ctx.fillRect(0, 0, 512, 512);

  const planks = 16;
  const ph = 512 / planks;
  for (let i = 0; i < planks; i++) {
    const shade = 0.85 + Math.sin(i * 2.3) * 0.14;
    const r = Math.round(52 * shade);
    const g = Math.round(33 * shade);
    const b = Math.round(24 * shade);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, i * ph, 512, ph - 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  return tex;
}

/**
 * Scrolling thin LED marquee strip along the front edge of the Royal Balcony.
 */
export function createRibbonTexture(
  text: string,
  accentColor = '#ffbd69',
  bgHex = '#140c10'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 2048, 96);

  ctx.fillStyle = accentColor;
  ctx.globalAlpha = 0.65;
  ctx.fillRect(0, 0, 2048, 4);
  ctx.fillRect(0, 92, 2048, 4);
  ctx.globalAlpha = 1;

  ctx.font = '600 32px "Space Grotesk", "Inter", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffefd6';
  ctx.shadowColor = accentColor;
  ctx.shadowBlur = 10;

  const fullText = `${text}     •     `;
  const m = ctx.measureText(fullText).width;
  let x = 0;
  while (x < 2048 + m) {
    ctx.fillText(fullText, x, 50);
    x += m;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(2, 1);
  tex.anisotropy = 4;
  return tex;
}

/**
 * Crisp illuminated green EXIT sign texture.
 */
export function createExitSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#063d23';
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = '#3ef59c';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 248, 88);

  ctx.font = '700 48px "Space Grotesk", "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#d4ffe8';
  ctx.shadowColor = '#3ef59c';
  ctx.shadowBlur = 12;
  ctx.fillText('EXIT', 128, 50);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
