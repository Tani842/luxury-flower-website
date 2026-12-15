import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createGlowTexture } from './floralGeometry';

export function PollenParticles({
  count = 260,
  color = '#F8D49A',
  spread = 5,
  size = 0.085,
  speed = 0.35,
  reducedMotion = false,
}) {
  const pointsRef = useRef();
  const texture = useMemo(() => createGlowTexture(), []);

  const { positions, phases } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const ph = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * spread * 2;
      pos[i * 3 + 1] = (Math.random() - 0.5) * spread * 1.4;
      pos[i * 3 + 2] = (Math.random() - 0.5) * spread * 2;
      ph[i] = Math.random() * Math.PI * 2;
    }
    return { positions: pos, phases: ph };
  }, [count, spread]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const t = state.clock.elapsedTime;
    const motion = reducedMotion ? 0.15 : 1;
    const attr = pointsRef.current.geometry.attributes.position;

    for (let i = 0; i < count; i++) {
      const p = phases[i];
      const y = attr.getY(i) + Math.sin(t * speed + p) * 0.0025 * motion;
      const x = attr.getX(i) + Math.cos(t * speed * 0.7 + p) * 0.002 * motion;
      attr.setXY(i, x, y);
    }
    attr.needsUpdate = true;
    pointsRef.current.rotation.y = t * 0.03 * motion;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        map={texture}
        color={color}
        size={size}
        transparent
        opacity={0.78}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}
