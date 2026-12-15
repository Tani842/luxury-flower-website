import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getSilkTextures } from './proceduralTextures';

/**
 * Flowing 3D Silk Ribbon rendered as a dynamic twisted strip along a live Catmull-Rom spline,
 * shaded with a woven silk twill normalMap & roughnessMap for photorealistic satin reflections.
 */
export function SilkRibbon({
  color = '#E8C595',
  mode = 'orbit', // 'orbit' | 'sweep' | 'finale' | 'hidden'
  radius = 1.68,
  width = 0.145,
  reducedMotion = false,
}) {
  const meshRef = useRef();
  const segments = 72;

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const vertexCount = (segments + 1) * 2;
    const positions = new Float32Array(vertexCount * 3);
    const normals = new Float32Array(vertexCount * 3);
    const uvs = new Float32Array(vertexCount * 2);
    const indices = [];

    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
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
    geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    return geo;
  }, [segments]);

  const material = useMemo(() => {
    const { normalMap, roughnessMap } = getSilkTextures();
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(color),
      normalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap,
      roughness: 0.24,
      metalness: 0.26,
      sheen: 1.0,
      sheenRoughness: 0.22,
      sheenColor: new THREE.Color('#FFF7E8'),
      clearcoat: 0.35,
      clearcoatRoughness: 0.24,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.94,
    });
  }, [color]);

  const points = useMemo(() => Array.from({ length: 14 }, () => new THREE.Vector3()), []);
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points), [points]);
  const pt = useMemo(() => new THREE.Vector3(), []);
  const tangent = useMemo(() => new THREE.Vector3(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const side = useMemo(() => new THREE.Vector3(), []);
  const normal = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    if (!meshRef.current || mode === 'hidden') return;
    const t = state.clock.elapsedTime;
    const motion = reducedMotion ? 0.2 : 1;

    const count = points.length;
    for (let i = 0; i < count; i++) {
      const frac = i / (count - 1);
      if (mode === 'orbit') {
        const theta = t * 0.58 * motion + frac * Math.PI * 2.1;
        const r = radius + Math.sin(frac * Math.PI * 2 + t * 0.85 * motion) * 0.24;
        const y =
          0.32 +
          Math.sin(theta * 1.4 + t * 0.48 * motion) * 0.56 +
          (frac - 0.5) * 0.42;
        points[i].set(Math.cos(theta) * r, y, Math.sin(theta) * r);
      } else if (mode === 'sweep') {
        const sweepX = (frac - 0.5) * 7.8;
        const waveY = Math.sin(frac * Math.PI * 2.4 - t * 2.0 * motion) * 0.7 + 0.3;
        const waveZ = 1.65 + Math.cos(frac * Math.PI * 2 - t * 1.6 * motion) * 1.15;
        points[i].set(sweepX, waveY, waveZ);
      } else if (mode === 'finale') {
        const theta = t * 0.5 * motion + frac * Math.PI * 2.7;
        const r = radius * 1.48 + Math.cos(frac * Math.PI * 3 + t * 0.9 * motion) * 0.34;
        const y = Math.sin(theta * 2 + t * 0.55 * motion) * 0.82;
        points[i].set(Math.cos(theta) * r, y, Math.sin(theta) * r);
      }
    }

    const posAttr = geometry.attributes.position;
    const normAttr = geometry.attributes.normal;

    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      curve.getPointAt(u, pt);
      curve.getTangentAt(u, tangent).normalize();

      const twist = u * Math.PI * 2.8 + t * 0.72 * motion;
      side.crossVectors(tangent, up).normalize();
      if (side.lengthSq() < 0.001) side.set(1, 0, 0);
      normal.crossVectors(side, tangent).normalize();

      const cosT = Math.cos(twist);
      const sinT = Math.sin(twist);
      const rx = side.x * cosT + normal.x * sinT;
      const ry = side.y * cosT + normal.y * sinT;
      const rz = side.z * cosT + normal.z * sinT;

      const taper = Math.sin(u * Math.PI) * 0.85 + 0.15;
      const halfW = width * 0.5 * taper;

      posAttr.setXYZ(i * 2, pt.x - rx * halfW, pt.y - ry * halfW, pt.z - rz * halfW);
      posAttr.setXYZ(i * 2 + 1, pt.x + rx * halfW, pt.y + ry * halfW, pt.z + rz * halfW);

      const nx = -side.x * sinT + normal.x * cosT;
      const ny = -side.y * sinT + normal.y * cosT;
      const nz = -side.z * sinT + normal.z * cosT;
      normAttr.setXYZ(i * 2, nx, ny, nz);
      normAttr.setXYZ(i * 2 + 1, nx, ny, nz);
    }

    posAttr.needsUpdate = true;
    normAttr.needsUpdate = true;
  });

  if (mode === 'hidden') return null;

  return <mesh ref={meshRef} geometry={geometry} material={material} castShadow receiveShadow />;
}
