import * as THREE from 'three';
import { getPetalTextures, getLeafTextures } from './proceduralTextures';

const geoCache = {
  ranunculus: null,
  rose: null,
  peony: null,
  tulipPetal: new Map(),
  tulipLeaf: null,
  leaf: new Map(),
  eucalyptus: null,
};

const matCache = {
  petal: new Map(),
  leaf: new Map(),
};

/**
 * Creates a sculpted, naturally imperfect 3D flower petal with organic asymmetry,
 * ruffled edges, inward cupping, and delicate tip curl.
 */
export function createPetalGeometry(
  width = 0.32,
  height = 0.48,
  cupDepth = 0.08,
  curlTip = 0.07,
  seed = 0,
  ruffleAmount = 0.014
) {
  const segW = 14;
  const segH = 18;
  const geo = new THREE.PlaneGeometry(width, height, segW, segH);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);

    const u = x / (width * 0.5); // [-1, 1]
    const v = THREE.MathUtils.clamp((y + height * 0.5) / height, 0, 1); // [0, 1]

    // Organic asymmetric width profile (broad rounded upper margin, never sharp/triangular)
    const asym = 1 + Math.sin(v * Math.PI + seed) * 0.065 * (u > 0 ? 1 : -1);
    const widthProfile = (Math.sin(Math.pow(v, 0.54) * Math.PI * 0.9) * 0.98 + 0.14 * (1 - v)) * asym;
    const shapedX = x * widthProfile;

    // Natural cupping + subtle longitudinal rib
    const cup = (1 - u * u) * Math.sin(v * Math.PI) * cupDepth;
    // Tip curl backward
    const curl = Math.pow(Math.max(0, v - 0.5) / 0.5, 2) * -curlTip;
    // Delicate ruffled upper edge
    const edgeFactor = Math.pow(v, 1.35) * (0.4 + 0.6 * Math.abs(u));
    const ruffle =
      Math.sin(u * Math.PI * 2.5 + seed * 3.1) * ruffleAmount * edgeFactor +
      Math.cos(v * Math.PI * 3.0 + seed * 1.7) * (ruffleAmount * 0.45) * Math.abs(u);

    pos.setXYZ(i, shapedX, y + height * 0.5, cup + curl + ruffle);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates multiple organic petal geometry variants so flowers never look repetitive.
 */
export function createPetalVariants(count = 3, width = 0.3, height = 0.42, cupDepth = 0.08, curlTip = 0.06, ruffle = 0.015) {
  return Array.from({ length: count }, (_, idx) =>
    createPetalGeometry(width, height, cupDepth, curlTip, idx * 2.17 + 0.5, ruffle)
  );
}

/**
 * Ranunculus-specific paper-thin rounded fan/crescent petals with fine crepe micro-pleats.
 */
export function createRanunculusPetalVariants(count = 4) {
  if (geoCache.ranunculus) return geoCache.ranunculus;
  geoCache.ranunculus = Array.from({ length: count }, (_, idx) => {
    const seed = idx * 2.31 + 0.7;
    const width = 0.29;
    const height = 0.32;
    const geo = new THREE.PlaneGeometry(width, height, 10, 14);
    const pos = geo.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const u = x / (width * 0.5);
      const v = THREE.MathUtils.clamp((y + height * 0.5) / height, 0, 1);

      // Broad rounded fan silhouette (classic ranunculus crescent)
      const fanProfile = Math.sin(Math.pow(v, 0.45) * Math.PI * 0.86) * 1.02 + 0.12 * (1 - v);
      const asym = 1 + Math.sin(v * Math.PI + seed) * 0.055 * (u > 0 ? 1 : -1);
      const shapedX = x * fanProfile * asym;
      const topArc = -u * u * 0.032 * Math.pow(v, 1.5);

      const cup = (1 - u * u) * Math.sin(v * Math.PI) * 0.095;
      const curl = Math.pow(Math.max(0, v - 0.58) / 0.42, 2) * -0.025;
      const crepe = Math.sin(u * Math.PI * 4.5 + seed * 2) * 0.0055 * Math.pow(v, 1.5);

      pos.setXYZ(i, shapedX, y + height * 0.5 + topArc, cup + curl + crepe);
    }
    geo.computeVertexNormals();
    return geo;
  });
  return geoCache.ranunculus;
}

/**
 * Garden Rose-specific broad velvety petals with signature reflexed outer lip curl.
 */
export function createRosePetalVariants(count = 4) {
  if (geoCache.rose) return geoCache.rose;
  geoCache.rose = Array.from({ length: count }, (_, idx) => {
    const seed = idx * 1.93 + 0.4;
    const width = 0.31;
    const height = 0.39;
    const geo = new THREE.PlaneGeometry(width, height, 10, 14);
    const pos = geo.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const u = x / (width * 0.5);
      const v = THREE.MathUtils.clamp((y + height * 0.5) / height, 0, 1);

      const asym = 1 + Math.sin(v * Math.PI + seed) * 0.06 * (u > 0 ? 1 : -1);
      const broadTop = Math.sin(Math.pow(v, 0.58) * Math.PI) * 1.04 + 0.08 * (1 - v);
      const notch = Math.exp(-u * u * 10) * Math.pow(v, 4) * 0.025;
      const shapedX = x * broadTop * asym;
      const shapedY = y + height * 0.5 - notch;

      const cup = (1 - u * u) * Math.sin(v * Math.PI) * 0.095;
      const cornerCurl = Math.pow(Math.max(0, v - 0.55) / 0.45, 2) * (0.04 + 0.075 * Math.abs(u));
      const ruffle = Math.sin(u * Math.PI * 2 + seed) * 0.009 * Math.pow(v, 1.6);

      pos.setXYZ(i, shapedX, shapedY, cup - cornerCurl + ruffle);
    }
    geo.computeVertexNormals();
    return geo;
  });
  return geoCache.rose;
}

/**
 * Peony-specific lush, deeply ruffled, asymmetric cloud-like petals.
 */
export function createPeonyPetalVariants(count = 4) {
  if (geoCache.peony) return geoCache.peony;
  geoCache.peony = Array.from({ length: count }, (_, idx) => {
    const seed = idx * 2.71 + 1.1;
    return createPetalGeometry(0.36, 0.43, 0.115, 0.055, seed, 0.028);
  });
  return geoCache.peony;
}

/**
 * Creates a realistic florist tulip petal (spoon-cupped chalice silhouette with central keel & gentle inward tip).
 */
export function createTulipPetalGeometry(seed = 0) {
  const key = Math.round(seed * 10) % 4;
  if (geoCache.tulipPetal.has(key)) return geoCache.tulipPetal.get(key);
  const width = 0.31;
  const height = 0.62;
  const geo = new THREE.PlaneGeometry(width, height, 12, 16);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = x / (width * 0.5);
    const v = THREE.MathUtils.clamp((y + height * 0.5) / height, 0, 1);

    // Tapered base, full rounded belly around v=0.44, gracefully rounded-pointed tip
    const belly = Math.sin(Math.pow(v, 0.72) * Math.PI) * 1.05 + 0.15 * (1 - v);
    const asym = 1 + Math.sin(v * Math.PI + key) * 0.045 * (u > 0 ? 1 : -1);
    const shapedX = x * belly * asym;

    // Deep spoon-cup + subtle central keel ridge + gentle inward tip curve
    const cup = (1 - u * u) * Math.sin(v * Math.PI) * 0.16;
    const keel = Math.exp(-u * u * 16) * Math.sin(v * Math.PI) * 0.015;
    const inwardTip = Math.pow(Math.max(0, v - 0.58) / 0.42, 2) * 0.046;
    const edgeWave = Math.sin(u * Math.PI * 2 + key) * 0.005 * Math.pow(v, 1.4);

    pos.setXYZ(i, shapedX, y + height * 0.5, cup + keel + inwardTip + edgeWave);
  }

  geo.computeVertexNormals();
  geoCache.tulipPetal.set(key, geo);
  return geo;
}

/**
 * Creates a graceful arching sword-shaped tulip leaf.
 */
export function createTulipLeafGeometry(length = 0.68, width = 0.16, seed = 0) {
  if (geoCache.tulipLeaf) return geoCache.tulipLeaf;
  const geo = new THREE.PlaneGeometry(width, length, 8, 12);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = x / (width * 0.5);
    const v = THREE.MathUtils.clamp((y + length * 0.5) / length, 0, 1);

    const taper = Math.sin(Math.pow(v, 0.58) * Math.PI) * 0.92 + 0.16 * (1 - v);
    const shapedX = x * taper;
    const channel = u * u * 0.025 * (1 - v * 0.4);
    const arch = -Math.pow(v, 1.8) * 0.14 + Math.sin(v * Math.PI + seed) * 0.012;

    pos.setXYZ(i, shapedX, y + length * 0.5, channel + arch);
  }

  geo.computeVertexNormals();
  geoCache.tulipLeaf = geo;
  return geo;
}

/**
 * Creates a botanical leaf with central crease, organic edge waviness, and natural droop.
 */
export function createLeafGeometry(length = 0.58, width = 0.25, seed = 0) {
  const geo = new THREE.PlaneGeometry(width, length, 10, 14);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = x / (width * 0.5);
    const v = (y + length * 0.5) / length;

    const taper = Math.sin(Math.pow(v, 0.62) * Math.PI);
    const waveEdge = 1 + Math.sin(v * Math.PI * 6 + seed) * 0.042;
    const shapedX = x * taper * waveEdge;

    // Central midrib V-fold
    const fold = Math.abs(u) * 0.038 * taper;
    // Natural outward arch
    const arch = -Math.pow(v, 1.75) * 0.16;
    const twist = Math.sin(v * Math.PI + seed) * 0.018 * u;

    pos.setXYZ(i, shapedX, y + length * 0.5, fold + arch + twist);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a rounded silver-dollar eucalyptus leaf for luxury florist greenery contrast.
 */
export function createEucalyptusLeafGeometry(radius = 0.11, seed = 0) {
  const geo = new THREE.PlaneGeometry(radius * 2, radius * 2, 8, 8);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = x / radius;
    const v = (y + radius) / (radius * 2); // [0, 1]
    const roundProfile = Math.sin(Math.pow(v, 0.72) * Math.PI);
    const shapedX = x * (0.55 + roundProfile * 0.55);
    const cup = (1 - u * u * 0.6) * Math.sin(v * Math.PI) * 0.018;
    const wave = Math.sin(u * 3 + seed) * 0.008 * v;
    pos.setXYZ(i, shapedX, y + radius, cup + wave);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a pleated luxury florist wrapping paper cone with organic folds.
 */
export function createWrapConeGeometry(topRadius = 0.7, bottomRadius = 0.16, height = 1.32) {
  const segR = 48;
  const segH = 16;
  const geo = new THREE.CylinderGeometry(topRadius, bottomRadius, height, segR, segH, true);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const v = (y + height * 0.5) / height; // 0 bottom, 1 top
    const angle = Math.atan2(z, x);

    const pleat =
      Math.sin(angle * 6 + 0.4) * 0.045 * Math.pow(v, 1.4) +
      Math.cos(angle * 11) * 0.016 * Math.pow(v, 1.8);
    const asymmetricRim = Math.sin(angle + 0.7) * 0.095 * v + Math.cos(angle * 2) * 0.03 * v;
    const radiusScale = 1 + pleat;

    pos.setXYZ(i, x * radiusScale, y + asymmetricRim, z * radiusScale);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates an individual sculptural florist wrapping paper flap with natural creases and curved top.
 */
export function createWrapFlapGeometry(width = 0.78, height = 1.25, archOut = 0.22, seed = 0) {
  return createPleatedWrapFlapGeometry(width, height, archOut, 1.5, 0.038, 0.012, seed);
}

/**
 * Creates a bespoke Korean/European florist paper flap with controllable pleating, crinkled edge, and sculptural flare.
 */
export function createPleatedWrapFlapGeometry(
  width = 0.84,
  height = 1.32,
  archOut = 0.26,
  pleatFreq = 2.5,
  pleatAmp = 0.045,
  crinkleAmp = 0.016,
  seed = 0
) {
  const geo = new THREE.PlaneGeometry(width, height, 16, 20);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = x / (width * 0.5); // [-1, 1]
    const v = THREE.MathUtils.clamp((y + height * 0.5) / height, 0, 1); // [0, 1] bottom to top

    // Narrow gathered waist at bottom, wide sculptural fan at top
    const fan = 0.22 + Math.pow(v, 0.74) * 0.94;
    const asym = 1 + Math.sin(seed + v * 2.1) * 0.07 * u;
    const shapedX = x * fan * asym;

    // Outward sculptural flare + crisp vertical paper pleats + delicate crinkled upper rim
    const flare = Math.pow(v, 1.55) * archOut;
    const crease = Math.sin(u * Math.PI * pleatFreq + seed) * pleatAmp * Math.pow(v, 0.9);
    const crinkle =
      Math.sin(u * Math.PI * 5.5 + seed * 2.3) * crinkleAmp * Math.pow(v, 2.2) +
      Math.cos(v * Math.PI * 4 + seed) * (crinkleAmp * 0.4) * Math.abs(u);
    const topCurve = -Math.pow(u, 2) * 0.095 * v + Math.sin(u * 2.2 + seed) * 0.035 * v;

    pos.setXYZ(i, shapedX, y + height * 0.5 + topCurve, flare + crease + crinkle);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a tailored asymmetric florist collar (tall architectural back shield, sweeping low in front).
 */
export function createAsymmetricCollarGeometry(
  topRadius = 0.68,
  bottomRadius = 0.16,
  height = 1.25,
  frontDip = 0.34,
  pleats = 7,
  seed = 0
) {
  const segR = 56;
  const segH = 18;
  const geo = new THREE.CylinderGeometry(topRadius, bottomRadius, height, segR, segH, true);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const v = (y + height * 0.5) / height;
    const angle = Math.atan2(z, x); // +PI/2 is front (+Z)

    const pleat =
      Math.sin(angle * pleats + seed) * 0.055 * Math.pow(v, 1.25) +
      Math.cos(angle * (pleats * 2 - 1) + seed) * 0.018 * Math.pow(v, 1.7);
    // Tall in back (-Z), gracefully dipped in front (+Z) so flowers spill forward
    const heightMod = -Math.sin(angle) * frontDip * Math.pow(v, 1.15);
    const flare = 1 + pleat + Math.pow(v, 2.0) * 0.12;

    pos.setXYZ(i, x * flare, y + heightMod, z * flare);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a 3D curved satin ribbon strip along any CatmullRomCurve3 with realistic fabric width and natural twist.
 */
export function createRibbonStripFromCurve(curve, width = 0.075, segments = 48, twistTurns = 0.35, taperEnd = false) {
  const geo = new THREE.BufferGeometry();
  const vertexCount = (segments + 1) * 2;
  const positions = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const indices = [];

  const pt = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const up = new THREE.Vector3(0, 0, 1);
  const side = new THREE.Vector3();
  const normal = new THREE.Vector3();

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    curve.getPointAt(u, pt);
    curve.getTangentAt(u, tangent).normalize();

    side.crossVectors(tangent, up);
    if (side.lengthSq() < 0.001) {
      side.crossVectors(tangent, new THREE.Vector3(1, 0, 0));
    }
    side.normalize();
    normal.crossVectors(side, tangent).normalize();

    const angle = u * Math.PI * 2 * twistTurns;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const rx = side.x * cosA + normal.x * sinA;
    const ry = side.y * cosA + normal.y * sinA;
    const rz = side.z * cosA + normal.z * sinA;

    let halfW = width * 0.5;
    if (taperEnd) {
      // Pinched at knot (u=0), full width through body, subtly V-tapered at tip
      const pinch = u < 0.12 ? 0.38 + (u / 0.12) * 0.62 : 1.0;
      const tipTaper = u > 0.88 ? 1.0 - ((u - 0.88) / 0.12) * 0.25 : 1.0;
      halfW *= pinch * tipTaper;
    } else {
      // Loop pinched at both ends near the knot
      const pinch = Math.sin(u * Math.PI) * 0.55 + 0.45;
      halfW *= pinch;
    }

    positions[i * 6] = pt.x - rx * halfW;
    positions[i * 6 + 1] = pt.y - ry * halfW;
    positions[i * 6 + 2] = pt.z - rz * halfW;

    positions[i * 6 + 3] = pt.x + rx * halfW;
    positions[i * 6 + 4] = pt.y + ry * halfW;
    positions[i * 6 + 5] = pt.z + rz * halfW;

    uvs[i * 4] = u;
    uvs[i * 4 + 1] = 0;
    uvs[i * 4 + 2] = u;
    uvs[i * 4 + 3] = 1;
  }

  for (let i = 0; i < segments; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, c, b, d, c);
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a photorealistic velvety, subsurface-scattering petal material.
 * Injects soft wrap-lighting & backlit translucency into MeshPhysicalMaterial without multi-pass lag.
 */
export function createPetalMaterial(color, subsurfaceTint = '#e88396', opacity = 0.98) {
  const key = `${color}|${subsurfaceTint}|${opacity}`;
  if (matCache.petal.has(key)) return matCache.petal.get(key);

  const { map, normalMap, roughnessMap } = getPetalTextures();

  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(color),
    map,
    normalMap,
    normalScale: new THREE.Vector2(0.32, 0.32),
    roughnessMap,
    roughness: 0.45,
    metalness: 0.0,
    sheen: 0.58,
    sheenRoughness: 0.4,
    sheenColor: new THREE.Color(subsurfaceTint),
    envMapIntensity: 0.62,
    clearcoat: 0.03,
    clearcoatRoughness: 0.55,
    transparent: opacity < 1,
    opacity,
    side: THREE.DoubleSide,
  });

  mat.customProgramCacheKey = () => `petal-sss-v4-${subsurfaceTint}`;

  // Subsurface scattering wrap-lighting & backlit translucency (NaN-safe for HalfFloat/Bloom)
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSssColor = { value: new THREE.Color(subsurfaceTint) };
    shader.fragmentShader = `uniform vec3 uSssColor;\n` + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `
      // Soft backlit petal translucency + gentle inner-cup warmth
      float nLen = length(vNormal);
      float vLen = length(vViewPosition);
      if (nLen > 0.0001 && vLen > 0.0001) {
        vec3 sssN = vNormal / nLen;
        vec3 sssV = vViewPosition / vLen;
        float fresnelBase = clamp(1.0 - abs(dot(sssN, sssV)), 0.0001, 1.0);
        float rimBack = pow(fresnelBase, 1.85);
        gl_FragColor.rgb += uSssColor * rimBack * 0.14;
      }
      gl_FragColor.rgb = max(gl_FragColor.rgb, vec3(0.0));
      #include <dithering_fragment>
      `
    );
  };

  matCache.petal.set(key, mat);
  return mat;
}

/**
 * Creates a veined botanical leaf material with subtle waxy cuticle highlights.
 */
export function createLeafMaterial(color = '#4E6E50') {
  if (matCache.leaf.has(color)) return matCache.leaf.get(color);
  const { map, normalMap, roughnessMap } = getLeafTextures();
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(color),
    map,
    normalMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap,
    roughness: 0.48,
    metalness: 0.02,
    sheen: 0.2,
    sheenColor: new THREE.Color('#9AB598'),
    clearcoat: 0.16,
    clearcoatRoughness: 0.4,
    side: THREE.DoubleSide,
  });
  matCache.leaf.set(color, mat);
  return mat;
}

/**
 * Creates a soft golden-champagne pollen / dust glow texture on canvas.
 */
export function createGlowTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 250, 240, 1)');
  grad.addColorStop(0.35, 'rgba(248, 215, 175, 0.6)');
  grad.addColorStop(0.7, 'rgba(246, 184, 200, 0.16)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}
