import * as THREE from 'three';

const cache = {};

function createCanvas(size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return { canvas, ctx: canvas.getContext('2d') };
}

/**
 * Deterministic pseudo-random helper so procedural textures are consistent and artifact-free.
 */
function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Converts a grayscale height canvas into a tangent-space normalMap CanvasTexture.
 */
function heightToNormalTexture(heightCanvas, strength = 2.0, repeat = [1, 1]) {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const srcCtx = heightCanvas.getContext('2d');
  const src = srcCtx.getImageData(0, 0, w, h).data;

  const { canvas: outCanvas, ctx: outCtx } = createCanvas(w);
  const out = outCtx.createImageData(w, h);
  const dst = out.data;

  const sample = (x, y) => {
    const cx = Math.max(0, Math.min(w - 1, x));
    const cy = Math.max(0, Math.min(h - 1, y));
    return src[(cy * w + cx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (sample(x + 1, y) - sample(x - 1, y)) * strength;
      const dy = (sample(x, y + 1) - sample(x, y - 1)) * strength;
      const nx = -dx;
      const ny = -dy;
      const nz = 1.0;
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz);

      const idx = (y * w + x) * 4;
      dst[idx] = Math.round(((nx / len) * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }

  outCtx.putImageData(out, 0, 0);
  const tex = new THREE.CanvasTexture(outCanvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.needsUpdate = true;
  return tex;
}

export function getPetalTextures() {
  if (cache.petal) return cache.petal;

  const rand = seededRandom(104729);
  const size = 512;
  const { canvas: colorCanvas, ctx: cCtx } = createCanvas(size);
  const { canvas: heightCanvas, ctx: hCtx } = createCanvas(size);
  const { canvas: roughCanvas, ctx: rCtx } = createCanvas(size);

  // Rich botanical base-to-edge gradient (warm shaded claw at base, luminous petal edge)
  const grad = cCtx.createLinearGradient(0, size, 0, 0);
  grad.addColorStop(0, '#C6B2B9');
  grad.addColorStop(0.2, '#DFCFD4');
  grad.addColorStop(0.52, '#F2E7EB');
  grad.addColorStop(0.84, '#FBF6F8');
  grad.addColorStop(1, '#FFFFFF');
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, size, size);

  // Subtle edge blush/translucency vignette
  const edgeGrad = cCtx.createRadialGradient(size * 0.5, size * 0.45, size * 0.15, size * 0.5, size * 0.5, size * 0.62);
  edgeGrad.addColorStop(0, 'rgba(255,255,255,0)');
  edgeGrad.addColorStop(0.8, 'rgba(255,244,247,0.12)');
  edgeGrad.addColorStop(1, 'rgba(235,215,222,0.22)');
  cCtx.fillStyle = edgeGrad;
  cCtx.fillRect(0, 0, size, size);

  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);

  // Velvety petal base roughness (~0.52)
  rCtx.fillStyle = '#848484';
  rCtx.fillRect(0, 0, size, size);

  // Primary & branching secondary botanical veins radiating from the petal claw
  for (let i = 0; i < 56; i++) {
    const t = i / 55;
    const startX = size * 0.5 + (t - 0.5) * size * 0.18;
    const endX = size * 0.5 + (t - 0.5) * size * 1.12;
    const midX = (startX + endX) * 0.5 + Math.sin(i * 1.7) * 16;
    const midY = size * 0.52;

    cCtx.strokeStyle = i % 3 === 0 ? 'rgba(185, 148, 160, 0.22)' : 'rgba(255, 255, 255, 0.26)';
    cCtx.lineWidth = i % 4 === 0 ? 1.8 : 1.0;
    cCtx.beginPath();
    cCtx.moveTo(startX, size);
    cCtx.quadraticCurveTo(midX, midY, endX, 0);
    cCtx.stroke();

    hCtx.strokeStyle = i % 2 === 0 ? 'rgba(215, 215, 215, 0.34)' : 'rgba(72, 72, 72, 0.24)';
    hCtx.lineWidth = i % 4 === 0 ? 2.0 : 1.3;
    hCtx.beginPath();
    hCtx.moveTo(startX, size);
    hCtx.quadraticCurveTo(midX, midY, endX, 0);
    hCtx.stroke();

    // Fine branching veinlet
    if (i % 2 === 0) {
      const branchStartY = size * (0.35 + (i % 5) * 0.08);
      const branchEndX = endX + (t - 0.5) * 32;
      cCtx.strokeStyle = 'rgba(210, 185, 195, 0.14)';
      cCtx.lineWidth = 0.8;
      cCtx.beginPath();
      cCtx.moveTo(midX, branchStartY);
      cCtx.quadraticCurveTo((midX + branchEndX) * 0.5, branchStartY * 0.55, branchEndX, 0);
      cCtx.stroke();
    }
  }

  // Organic velvety epidermal cells & natural imperfections
  for (let i = 0; i < 2600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1 + rand() * 2.2;
    const v = 112 + Math.floor(rand() * 38);
    hCtx.fillStyle = `rgba(${v},${v},${v},0.18)`;
    hCtx.fillRect(x, y, r, r);

    const rv = 105 + Math.floor(rand() * 55);
    rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.22)`;
    rCtx.fillRect(x, y, r + 1, r + 1);

    if (i % 9 === 0) {
      const shade = rand() > 0.5 ? 'rgba(255,250,252,0.08)' : 'rgba(180,145,158,0.06)';
      cCtx.fillStyle = shade;
      cCtx.fillRect(x, y, 4, 4);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.needsUpdate = true;

  const normalMap = heightToNormalTexture(heightCanvas, 2.5);

  cache.petal = { map, normalMap, roughnessMap };
  return cache.petal;
}

export function getLeafTextures() {
  if (cache.leaf) return cache.leaf;

  const rand = seededRandom(42071);
  const size = 512;
  const { canvas: colorCanvas, ctx: cCtx } = createCanvas(size);
  const { canvas: heightCanvas, ctx: hCtx } = createCanvas(size);
  const { canvas: roughCanvas, ctx: rCtx } = createCanvas(size);

  const grad = cCtx.createLinearGradient(0, size, 0, 0);
  grad.addColorStop(0, '#B9C7B5');
  grad.addColorStop(0.45, '#E4EDE0');
  grad.addColorStop(1, '#CEDCCB');
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, size, size);

  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#6C6C6C'; // natural waxy leaf cuticle (~0.42)
  rCtx.fillRect(0, 0, size, size);

  // Central midrib
  cCtx.strokeStyle = 'rgba(246, 250, 236, 0.6)';
  cCtx.lineWidth = 4.5;
  cCtx.beginPath();
  cCtx.moveTo(size * 0.5, size);
  cCtx.lineTo(size * 0.5, 10);
  cCtx.stroke();

  hCtx.strokeStyle = 'rgba(242, 242, 242, 0.78)';
  hCtx.lineWidth = 5;
  hCtx.beginPath();
  hCtx.moveTo(size * 0.5, size);
  hCtx.lineTo(size * 0.5, 10);
  hCtx.stroke();

  // Pinnate lateral veins + fine reticulate sub-veins
  for (let i = 1; i <= 12; i++) {
    const y = size - (i / 13) * size * 0.9;
    const spread = Math.sin((i / 13) * Math.PI) * size * 0.43;

    [-1, 1].forEach((dir) => {
      cCtx.strokeStyle = 'rgba(235, 244, 226, 0.38)';
      cCtx.lineWidth = 2.0;
      cCtx.beginPath();
      cCtx.moveTo(size * 0.5, y);
      cCtx.quadraticCurveTo(size * 0.5 + dir * spread * 0.5, y - 18, size * 0.5 + dir * spread, y - 48);
      cCtx.stroke();

      hCtx.strokeStyle = 'rgba(215, 215, 215, 0.52)';
      hCtx.lineWidth = 2.2;
      hCtx.beginPath();
      hCtx.moveTo(size * 0.5, y);
      hCtx.quadraticCurveTo(size * 0.5 + dir * spread * 0.5, y - 18, size * 0.5 + dir * spread, y - 48);
      hCtx.stroke();
    });
  }

  for (let i = 0; i < 1200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rv = 90 + Math.floor(rand() * 50);
    rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.16)`;
    rCtx.fillRect(x, y, 3, 3);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.needsUpdate = true;

  const normalMap = heightToNormalTexture(heightCanvas, 2.8);

  cache.leaf = { map, normalMap, roughnessMap };
  return cache.leaf;
}

export function getPaperTextures() {
  if (cache.paper) return cache.paper;

  const rand = seededRandom(88317);
  const size = 512;
  const { canvas: heightCanvas, ctx: hCtx } = createCanvas(size);
  const { canvas: roughCanvas, ctx: rCtx } = createCanvas(size);

  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#CECECE'; // matte luxury cotton/kraft paper (~0.81)
  rCtx.fillRect(0, 0, size, size);

  // Subtle diagonal handmade paper crinkle waves
  for (let i = 0; i < 18; i++) {
    const x0 = rand() * size;
    const y0 = rand() * size;
    const angle = rand() * Math.PI;
    const len = 80 + rand() * 160;
    const v = rand() > 0.5 ? 156 : 102;
    hCtx.strokeStyle = `rgba(${v},${v},${v},0.14)`;
    hCtx.lineWidth = 6 + rand() * 8;
    hCtx.beginPath();
    hCtx.moveTo(x0, y0);
    hCtx.quadraticCurveTo(
      x0 + Math.cos(angle + 0.3) * len * 0.5,
      y0 + Math.sin(angle + 0.3) * len * 0.5,
      x0 + Math.cos(angle) * len,
      y0 + Math.sin(angle) * len
    );
    hCtx.stroke();
  }

  // Fine organic cotton/linen paper fibers
  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const angle = rand() * Math.PI * 2;
    const len = 3 + rand() * 9;
    const v = 86 + Math.floor(rand() * 88);

    hCtx.strokeStyle = `rgba(${v},${v},${v},0.22)`;
    hCtx.lineWidth = 1;
    hCtx.beginPath();
    hCtx.moveTo(x, y);
    hCtx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    hCtx.stroke();

    if (i % 4 === 0) {
      const rv = 175 + Math.floor(rand() * 55);
      rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.18)`;
      rCtx.fillRect(x, y, 2, 2);
    }
  }

  const normalMap = heightToNormalTexture(heightCanvas, 1.65, [2.5, 2.5]);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2.5, 2.5);
  roughnessMap.needsUpdate = true;

  cache.paper = { normalMap, roughnessMap };
  return cache.paper;
}

export function getTissueTextures() {
  if (cache.tissue) return cache.tissue;

  const rand = seededRandom(65537);
  const size = 256;
  const { canvas: heightCanvas, ctx: hCtx } = createCanvas(size);
  const { canvas: roughCanvas, ctx: rCtx } = createCanvas(size);

  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#B8B8B8';
  rCtx.fillRect(0, 0, size, size);

  // Delicate tissue crepe folds
  for (let i = 0; i < 28; i++) {
    const x = (i / 28) * size;
    const v = i % 2 === 0 ? 160 : 100;
    hCtx.strokeStyle = `rgba(${v},${v},${v},0.22)`;
    hCtx.lineWidth = 3;
    hCtx.beginPath();
    hCtx.moveTo(x, 0);
    hCtx.bezierCurveTo(x + (rand() - 0.5) * 18, size * 0.33, x + (rand() - 0.5) * 18, size * 0.66, x, size);
    hCtx.stroke();
  }

  const normalMap = heightToNormalTexture(heightCanvas, 1.35, [2, 2]);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 2);
  roughnessMap.needsUpdate = true;

  cache.tissue = { normalMap, roughnessMap };
  return cache.tissue;
}

export function getSilkTextures() {
  if (cache.silk) return cache.silk;

  const size = 256;
  const { canvas: heightCanvas, ctx: hCtx } = createCanvas(size);
  const { canvas: roughCanvas, ctx: rCtx } = createCanvas(size);

  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#363636'; // lustrous woven satin (~0.21)
  rCtx.fillRect(0, 0, size, size);

  // Fine diagonal silk twill weave
  for (let y = 0; y < size; y += 3) {
    hCtx.strokeStyle = y % 6 === 0 ? 'rgba(188,188,188,0.45)' : 'rgba(92,92,92,0.45)';
    hCtx.lineWidth = 1.2;
    hCtx.beginPath();
    hCtx.moveTo(0, y);
    hCtx.lineTo(size, y + 24);
    hCtx.stroke();

    rCtx.strokeStyle = y % 6 === 0 ? 'rgba(72,72,72,0.4)' : 'rgba(38,38,38,0.4)';
    rCtx.lineWidth = 1.2;
    rCtx.beginPath();
    rCtx.moveTo(0, y);
    rCtx.lineTo(size, y + 24);
    rCtx.stroke();
  }

  const normalMap = heightToNormalTexture(heightCanvas, 1.1, [8, 2]);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(8, 2);
  roughnessMap.needsUpdate = true;

  cache.silk = { normalMap, roughnessMap };
  return cache.silk;
}
