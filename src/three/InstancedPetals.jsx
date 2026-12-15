import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createPetalGeometry } from './floralGeometry';
import { getPetalTextures } from './proceduralTextures';

const PETAL_PALETTE = [
  '#E88396', // Coral blush
  '#DE7392', // Romantic rose pink
  '#B84560', // Soft raspberry
  '#F3E5D5', // Champagne ivory
  '#B08FD0', // Lavender
  '#E6B999', // Peach
];

export function InstancedPetals({
  count = 1200,
  mode = 'universe', // 'universe' | 'tunnel' | 'storm' | 'finaleExplosion' | 'finaleSettle'
  stormActive = false,
  accentColor = null,
  reducedMotion = false,
}) {
  const meshRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const geometry = useMemo(() => createPetalGeometry(0.16, 0.24, 0.05, 0.045, 0.7, 0.012), []);
  const material = useMemo(() => {
    const { map, normalMap, roughnessMap } = getPetalTextures();
    return new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      map,
      normalMap,
      normalScale: new THREE.Vector2(0.28, 0.28),
      roughnessMap,
      roughness: 0.46,
      metalness: 0.0,
      sheen: 0.45,
      sheenRoughness: 0.45,
      sheenColor: new THREE.Color('#ffdbe4'),
      envMapIntensity: 0.55,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.94,
    });
  }, []);

  const particles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      const radius = 1.4 + Math.random() * 11;
      const angle = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 9;
      arr.push({
        baseX: Math.cos(angle) * radius,
        baseY: y,
        baseZ: Math.sin(angle) * radius - 1.5,
        radius,
        angle,
        speed: 0.14 + Math.random() * 0.42,
        flutterFreq: 1.5 + Math.random() * 2.5,
        spinX: (Math.random() - 0.5) * 1.8,
        spinY: (Math.random() - 0.5) * 1.8,
        spinZ: (Math.random() - 0.5) * 1.8,
        scale: 0.42 + Math.random() * 0.88,
        phase: Math.random() * Math.PI * 2,
        colorHex: PETAL_PALETTE[i % PETAL_PALETTE.length],
        stormOffset: Math.random() * 6,
        gustLayer: (i % 3) * 0.4 + 0.7,
      });
    }
    return arr;
  }, [count]);

  useEffect(() => {
    if (!meshRef.current) return;
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const hex = accentColor && i % 3 === 0 ? accentColor : particles[i].colorHex;
      c.set(hex);
      meshRef.current.setColorAt(i, c);
    }
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  }, [count, particles, accentColor]);

  const stormProgressRef = useRef(0);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    const motionScale = reducedMotion ? 0.15 : 1;

    if (stormActive) {
      stormProgressRef.current = Math.min(1, stormProgressRef.current + delta * 0.95);
    } else {
      stormProgressRef.current = Math.max(0, stormProgressRef.current - delta * 1.4);
    }

    const stormP = stormProgressRef.current;

    for (let i = 0; i < count; i++) {
      const p = particles[i];
      let x = p.baseX;
      let y = p.baseY;
      let z = p.baseZ;
      let s = p.scale;

      // Natural aerodynamic flutter
      const flutter = Math.sin(t * p.flutterFreq + p.phase) * 0.18 * motionScale;

      if (mode === 'universe') {
        const drift = t * p.speed * 0.32 * motionScale;
        x = Math.cos(p.angle + drift * 0.24) * p.radius + flutter;
        z = Math.sin(p.angle + drift * 0.24) * p.radius - 1.0;
        y = p.baseY + Math.sin(t * 0.55 + p.phase) * 0.42 * motionScale;
      } else if (mode === 'tunnel') {
        const tunnelR = 0.62 + (i % 20) * 0.18;
        const swirl = p.angle + t * 2.3 * motionScale + p.phase;
        x = Math.cos(swirl) * tunnelR;
        y = Math.sin(swirl) * tunnelR * 0.85;
        z = ((p.baseZ + t * 5.2 * motionScale) % 14) - 8;
        s = p.scale * 1.12;
      } else if (mode === 'storm' || stormP > 0.02) {
        // Wind-driven gusting trajectories with varied speed layers
        const sweep = (t * 2.5 * p.gustLayer + p.stormOffset) % 11;
        const stormX = -6.0 + sweep * 1.35;
        const stormY = Math.sin(sweep * 1.15 + p.phase) * 2.3 + p.baseY * 0.35 + flutter;
        const stormZ = Math.cos(sweep * 0.95 + p.phase) * 2.5;

        x = THREE.MathUtils.lerp(p.baseX * 0.9, stormX, stormP);
        y = THREE.MathUtils.lerp(p.baseY + Math.sin(t * 0.5 + p.phase) * 0.3, stormY, stormP);
        z = THREE.MathUtils.lerp(p.baseZ, stormZ, stormP);
        s = p.scale * (0.78 + stormP * 0.62);
      } else if (mode === 'finaleExplosion') {
        const swirlAngle = p.angle + t * (0.52 + (i % 5) * 0.05) * motionScale;
        const pulseR = (1.15 + (i % 30) * 0.16) * (0.92 + Math.sin(t * 0.85 + p.phase) * 0.15);
        x = Math.cos(swirlAngle) * pulseR;
        z = Math.sin(swirlAngle) * pulseR;
        y = Math.sin(swirlAngle * 2 + p.phase) * 1.35 + Math.cos(t * 0.65 + p.phase) * 0.4;
        s = p.scale * 1.2;
      } else if (mode === 'finaleSettle') {
        // Gentle falling rose/pastel petals swaying like real petals in air
        x = p.baseX * 0.78 + Math.sin(t * 0.85 + p.phase) * 0.65 + flutter;
        y = 5.5 - ((t * p.speed * 1.05 + p.phase * 2) % 11);
        z = p.baseZ * 0.62 + Math.cos(t * 0.7 + p.phase) * 0.3;
        s = p.scale * 0.88;
      }

      dummy.position.set(x, y, z);
      dummy.rotation.set(
        p.phase + t * p.spinX * motionScale + flutter * 1.5,
        p.phase + t * p.spinY * motionScale,
        p.phase + t * p.spinZ * motionScale + flutter
      );
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[geometry, material, count]} frustumCulled={false} />;
}
