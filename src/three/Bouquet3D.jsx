import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import {
  RanunculusFlower,
  RoseFlower,
  PeonyFlower,
  TulipFlower,
  BabysBreathSprig,
  BotanicalLeaf,
  EucalyptusSprig,
} from './Flowers';
import { BouquetWrapping } from './BouquetWrapping';
import { PollenParticles } from './PollenParticles';

const ARRANGEMENTS = {
  ranunculus: [
    { pos: [-0.06, 0.82, 0.04], rot: [0.06, 0.2, -0.05], scale: 1.18 },
    { pos: [-0.38, 0.68, 0.18], rot: [0.3, 0.45, 0.36], scale: 0.96 },
    { pos: [0.35, 0.72, 0.08], rot: [0.22, -0.32, -0.34], scale: 1.04 },
    { pos: [0.08, 0.58, 0.4], rot: [0.48, 0.12, -0.06], scale: 0.92 },
    { pos: [-0.28, 0.62, -0.25], rot: [-0.3, 0.34, 0.26], scale: 0.9 },
    { pos: [0.3, 0.56, -0.22], rot: [-0.28, -0.22, -0.28], scale: 0.88 },
    { pos: [-0.5, 0.48, -0.04], rot: [0.18, 0.52, 0.54], scale: 0.84 },
    { pos: [0.49, 0.52, -0.06], rot: [0.14, -0.48, -0.5], scale: 0.86 },
    { pos: [-0.02, 0.55, -0.38], rot: [-0.46, 0.08, 0.05], scale: 0.88 },
    { pos: [-0.22, 0.46, 0.36], rot: [0.55, 0.35, 0.22], scale: 0.78 },
    { pos: [0.26, 0.47, 0.32], rot: [0.5, -0.3, -0.25], scale: 0.82 },
  ],
  ivory_roses: [
    { pos: [0.04, 0.8, 0.02], rot: [0.08, -0.15, 0.06], scale: 1.16 },
    { pos: [-0.34, 0.66, 0.22], rot: [0.34, 0.4, 0.32], scale: 1.0 },
    { pos: [0.36, 0.63, 0.14], rot: [0.26, -0.36, -0.38], scale: 0.98 },
    { pos: [-0.06, 0.56, 0.41], rot: [0.52, 0.08, 0.05], scale: 0.94 },
    { pos: [-0.3, 0.58, -0.22], rot: [-0.32, 0.28, 0.28], scale: 0.92 },
    { pos: [0.28, 0.61, -0.2], rot: [-0.26, -0.28, -0.24], scale: 0.94 },
    { pos: [-0.47, 0.46, -0.02], rot: [0.2, 0.48, 0.5], scale: 0.85 },
    { pos: [0.46, 0.49, -0.08], rot: [0.16, -0.46, -0.48], scale: 0.84 },
    { pos: [0.02, 0.52, -0.38], rot: [-0.48, 0.05, -0.04], scale: 0.88 },
    { pos: [-0.24, 0.44, 0.34], rot: [0.58, 0.32, 0.24], scale: 0.8 },
    { pos: [0.24, 0.45, 0.34], rot: [0.52, -0.28, -0.22], scale: 0.8 },
  ],
  peonies: [
    { pos: [-0.05, 0.78, 0.05], rot: [0.1, 0.22, -0.04], scale: 1.2 },
    { pos: [-0.4, 0.64, 0.18], rot: [0.32, 0.45, 0.38], scale: 1.02 },
    { pos: [0.38, 0.67, 0.1], rot: [0.25, -0.34, -0.36], scale: 1.06 },
    { pos: [0.05, 0.54, 0.4], rot: [0.5, 0.1, -0.08], scale: 0.96 },
    { pos: [-0.26, 0.6, -0.26], rot: [-0.32, 0.36, 0.28], scale: 0.94 },
    { pos: [0.3, 0.57, -0.23], rot: [-0.28, -0.24, -0.3], scale: 0.92 },
    { pos: [-0.48, 0.46, -0.05], rot: [0.2, 0.5, 0.52], scale: 0.88 },
    { pos: [0.48, 0.48, -0.07], rot: [0.15, -0.48, -0.5], scale: 0.86 },
    { pos: [-0.02, 0.52, -0.38], rot: [-0.46, 0.08, 0.05], scale: 0.9 },
    { pos: [-0.2, 0.43, 0.35], rot: [0.56, 0.35, 0.2], scale: 0.82 },
  ],
  lavender_tulips: [
    { pos: [-0.04, 0.94, 0.02], rot: [0.06, 0.18, -0.04], scale: 1.14 },
    { pos: [-0.3, 0.82, 0.16], rot: [0.24, 0.42, 0.26], scale: 1.02 },
    { pos: [0.29, 0.86, 0.11], rot: [0.2, -0.3, -0.25], scale: 1.06 },
    { pos: [0.05, 0.72, 0.32], rot: [0.36, 0.1, -0.05], scale: 0.98 },
    { pos: [-0.22, 0.76, -0.22], rot: [-0.24, 0.32, 0.2], scale: 0.96 },
    { pos: [0.24, 0.74, -0.19], rot: [-0.22, -0.24, -0.22], scale: 0.95 },
    { pos: [-0.4, 0.64, -0.03], rot: [0.15, 0.46, 0.38], scale: 0.9 },
    { pos: [0.4, 0.66, -0.05], rot: [0.12, -0.42, -0.36], scale: 0.9 },
    { pos: [-0.02, 0.7, -0.32], rot: [-0.34, 0.08, 0.04], scale: 0.92 },
    { pos: [-0.18, 0.62, 0.29], rot: [0.4, 0.3, 0.18], scale: 0.86 },
    { pos: [0.2, 0.63, 0.27], rot: [0.38, -0.28, -0.18], scale: 0.88 },
  ],
  champagne_roses: [
    { pos: [0.06, 0.79, 0.03], rot: [0.08, 0.15, -0.06], scale: 1.16 },
    { pos: [-0.35, 0.67, 0.2], rot: [0.3, 0.42, 0.34], scale: 1.0 },
    { pos: [0.35, 0.64, 0.12], rot: [0.26, -0.35, -0.35], scale: 1.02 },
    { pos: [0.02, 0.56, 0.39], rot: [0.48, 0.1, -0.04], scale: 0.94 },
    { pos: [-0.27, 0.6, -0.24], rot: [-0.3, 0.34, 0.26], scale: 0.92 },
    { pos: [0.29, 0.58, -0.21], rot: [-0.28, -0.22, -0.28], scale: 0.9 },
    { pos: [-0.48, 0.47, -0.04], rot: [0.18, 0.5, 0.52], scale: 0.86 },
    { pos: [0.47, 0.49, -0.06], rot: [0.14, -0.48, -0.5], scale: 0.84 },
    { pos: [-0.02, 0.53, -0.37], rot: [-0.46, 0.08, 0.05], scale: 0.88 },
    { pos: [-0.21, 0.45, 0.35], rot: [0.55, 0.35, 0.22], scale: 0.8 },
    { pos: [0.24, 0.46, 0.31], rot: [0.5, -0.3, -0.25], scale: 0.82 },
  ],
  mixed_pastel: [
    { pos: [-0.04, 0.84, 0.03], rot: [0.08, 0.2, -0.05], scale: 1.18 },
    { pos: [-0.38, 0.68, 0.19], rot: [0.32, 0.45, 0.36], scale: 1.0 },
    { pos: [0.36, 0.71, 0.11], rot: [0.24, -0.32, -0.34], scale: 1.04 },
    { pos: [0.06, 0.58, 0.4], rot: [0.48, 0.12, -0.06], scale: 0.94 },
    { pos: [-0.28, 0.64, -0.24], rot: [-0.3, 0.34, 0.26], scale: 0.94 },
    { pos: [0.3, 0.6, -0.21], rot: [-0.28, -0.22, -0.28], scale: 0.92 },
    { pos: [-0.5, 0.49, -0.04], rot: [0.18, 0.52, 0.54], scale: 0.88 },
    { pos: [0.49, 0.52, -0.06], rot: [0.14, -0.48, -0.5], scale: 0.86 },
    { pos: [-0.02, 0.56, -0.38], rot: [-0.46, 0.08, 0.05], scale: 0.9 },
    { pos: [-0.22, 0.46, 0.36], rot: [0.55, 0.35, 0.22], scale: 0.82 },
    { pos: [0.25, 0.47, 0.32], rot: [0.5, -0.3, -0.25], scale: 0.84 },
    { pos: [0.12, 0.76, -0.14], rot: [-0.14, -0.18, -0.14], scale: 0.92 },
  ],
};

const LEAF_RING = [
  { pos: [-0.5, 0.34, 0.26], rot: [0.68, 0.82, 0.22], scale: 1.1, color: '#395A3E', seed: 0.2 },
  { pos: [0.51, 0.32, 0.21], rot: [0.62, -0.78, -0.18], scale: 1.06, color: '#496B4D', seed: 1.1 },
  { pos: [0.04, 0.3, 0.54], rot: [0.88, 0.12, 0.04], scale: 1.02, color: '#416145', seed: 2.3 },
  { pos: [-0.47, 0.35, -0.32], rot: [-0.72, 2.25, 0.08], scale: 1.0, color: '#4C6E50', seed: 3.1 },
  { pos: [0.44, 0.33, -0.34], rot: [-0.68, -2.35, -0.05], scale: 0.98, color: '#39573D', seed: 4.0 },
  { pos: [-0.02, 0.35, -0.52], rot: [-0.84, Math.PI, 0], scale: 0.96, color: '#47664B', seed: 5.2 },
];

const EUCALYPTUS_ACCENTS = [
  { pos: [-0.34, 0.38, -0.12], rot: [-0.18, 0.4, 0.42], scale: 1.05, seed: 0.6 },
  { pos: [0.36, 0.36, -0.08], rot: [-0.15, -0.35, -0.4], scale: 1.0, seed: 1.7 },
  { pos: [-0.15, 0.36, 0.34], rot: [0.42, 0.2, 0.18], scale: 0.92, seed: 2.9 },
  { pos: [0.18, 0.38, -0.32], rot: [-0.4, -0.2, -0.16], scale: 0.96, seed: 3.8 },
];

function tintVariation(hex, amount) {
  const c = new THREE.Color(hex);
  c.offsetHSL(amount * 0.015, amount * 0.04, amount * 0.035);
  return `#${c.getHexString()}`;
}

export function Bouquet3D({ bouquet, isDissolving = false, reducedMotion = false }) {
  const groupRef = useRef();
  const { type, palette, entrance } = bouquet;
  const slots = ARRANGEMENTS[type] || ARRANGEMENTS.ranunculus;

  const stemMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#3D5B3F',
        roughness: 0.68,
        metalness: 0.02,
      }),
    []
  );

  // Unique GSAP entrance animation per bouquet
  useEffect(() => {
    const g = groupRef.current;
    if (!g) return;
    gsap.killTweensOf(g.position);
    gsap.killTweensOf(g.rotation);
    gsap.killTweensOf(g.scale);

    const dur = reducedMotion ? 0.4 : 1.55;
    const ease = 'power3.out';

    g.scale.setScalar(1);
    g.rotation.set(0, 0, 0);

    switch (entrance) {
      case 'ascend':
        g.position.set(0, -2.6, 0);
        g.rotation.set(0.15, -0.9, 0);
        gsap.to(g.position, { y: 0, duration: dur, ease });
        gsap.to(g.rotation, { x: 0, y: 0, duration: dur * 1.1, ease });
        break;
      case 'glideLeft':
        g.position.set(-4.5, 0.2, -0.5);
        g.rotation.set(0, 0.5, -0.18);
        gsap.to(g.position, { x: 0, y: 0, z: 0, duration: dur, ease });
        gsap.to(g.rotation, { y: 0, z: 0, duration: dur, ease });
        break;
      case 'bloomDescend':
        g.position.set(0, 3.2, -0.6);
        g.scale.setScalar(0.55);
        gsap.to(g.position, { y: 0, z: 0, duration: dur, ease });
        gsap.to(g.scale, { x: 1, y: 1, z: 1, duration: dur, ease: 'back.out(1.2)' });
        break;
      case 'arcRight':
        g.position.set(4.5, -0.4, 0.6);
        g.rotation.set(0, -0.6, 0.2);
        gsap.to(g.position, { x: 0, y: 0, z: 0, duration: dur, ease });
        gsap.to(g.rotation, { y: 0, z: 0, duration: dur, ease });
        break;
      case 'emergeDepth':
        g.position.set(0, -0.2, -5.5);
        g.scale.setScalar(0.65);
        gsap.to(g.position, { y: 0, z: 0, duration: dur * 1.1, ease });
        gsap.to(g.scale, { x: 1, y: 1, z: 1, duration: dur * 1.1, ease });
        break;
      case 'royalReveal':
      default:
        g.position.set(0, -1.6, -2.0);
        g.rotation.set(0, -Math.PI * 1.2, 0);
        g.scale.setScalar(0.75);
        gsap.to(g.position, { y: 0, z: 0, duration: dur * 1.2, ease });
        gsap.to(g.rotation, { y: 0, duration: dur * 1.3, ease });
        gsap.to(g.scale, { x: 1, y: 1, z: 1, duration: dur * 1.2, ease });
        break;
    }
  }, [bouquet.id, entrance, reducedMotion]);

  useEffect(() => {
    const g = groupRef.current;
    if (!g || !isDissolving) return;
    gsap.to(g.scale, { x: 0.05, y: 0.05, z: 0.05, duration: 0.95, ease: 'power2.in' });
    gsap.to(g.position, { x: 1.8, y: 0.9, z: -1.5, duration: 0.95, ease: 'power2.in' });
    gsap.to(g.rotation, { y: g.rotation.y + 1.4, z: -0.35, duration: 0.95, ease: 'power2.in' });
  }, [isDissolving]);

  useFrame((state) => {
    if (!groupRef.current || isDissolving) return;
    const t = state.clock.elapsedTime;
    const motion = reducedMotion ? 0.15 : 1;
    groupRef.current.rotation.y += 0.0018 * motion;
    groupRef.current.position.y += Math.sin(t * 1.15) * 0.0005 * motion;
  });

  const renderFlower = (slot, idx) => {
    const shiftBucket = idx % 3 === 0 ? -0.35 : idx % 3 === 1 ? 0 : 0.35;
    const common = {
      position: slot.pos,
      rotation: slot.rot,
      scale: slot.scale,
      seed: (idx % 4) * 0.9 + bouquet.id * 0.25,
      primaryColor: tintVariation(palette.primary, shiftBucket),
      secondaryColor: tintVariation(palette.secondary, shiftBucket * 0.6),
      accentColor: tintVariation(palette.accent, shiftBucket * 0.7),
    };

    if (type === 'ranunculus') {
      return (
        <group key={idx}>
          <RanunculusFlower {...common} />
          {idx % 4 === 1 && (
            <BabysBreathSprig
              position={[slot.pos[0] * 1.15, slot.pos[1] - 0.12, slot.pos[2] * 1.15]}
              rotation={slot.rot}
              scale={0.85}
            />
          )}
        </group>
      );
    }
    if (type === 'ivory_roses') {
      return (
        <group key={idx}>
          <RoseFlower {...common} />
          {idx % 2 === 0 && (
            <BabysBreathSprig
              position={[slot.pos[0] * 1.18, slot.pos[1] - 0.08, slot.pos[2] * 1.18]}
              rotation={slot.rot}
              scale={0.96}
            />
          )}
        </group>
      );
    }
    if (type === 'peonies') return <PeonyFlower key={idx} {...common} />;
    if (type === 'lavender_tulips') {
      return <TulipFlower key={idx} {...common} openness={(idx % 4) * 0.28} />;
    }
    if (type === 'champagne_roses') {
      return (
        <group key={idx}>
          <RoseFlower {...common} />
          {idx % 3 === 1 && (
            <BabysBreathSprig
              position={[slot.pos[0] * 1.16, slot.pos[1] - 0.1, slot.pos[2] * 1.16]}
              rotation={slot.rot}
              scale={0.88}
            />
          )}
        </group>
      );
    }

    // Mixed couture bouquet: rich pink, peach, ivory, lavender
    if (idx % 4 === 0) {
      return (
        <RanunculusFlower
          key={idx}
          {...common}
          primaryColor="#E88396"
          secondaryColor="#F5B8C4"
          accentColor="#B84560"
        />
      );
    }
    if (idx % 4 === 1) {
      return (
        <PeonyFlower
          key={idx}
          {...common}
          primaryColor="#E6B999"
          secondaryColor="#F5DEC9"
          accentColor="#C4815E"
        />
      );
    }
    if (idx % 4 === 2) {
      return (
        <TulipFlower
          key={idx}
          {...common}
          position={[slot.pos[0], slot.pos[1] + 0.1, slot.pos[2]]}
          primaryColor="#B08FD0"
          secondaryColor="#D9C5EC"
          accentColor="#7A549E"
        />
      );
    }
    return (
      <group key={idx}>
        <RoseFlower
          {...common}
          primaryColor="#F3E5D5"
          secondaryColor="#FAF2E8"
          accentColor="#D8B394"
        />
        <BabysBreathSprig
          position={[slot.pos[0] * 1.18, slot.pos[1] - 0.06, slot.pos[2] * 1.18]}
          scale={0.9}
        />
      </group>
    );
  };

  return (
    <group ref={groupRef}>
      {/* Asymmetric Luxury Florist Blooms */}
      {slots.map((slot, idx) => renderFlower(slot, idx))}

      {/* Veined Botanical Leaves + Silver-Dollar Eucalyptus */}
      {LEAF_RING.map((leaf, idx) => (
        <BotanicalLeaf key={`leaf-${idx}`} {...leaf} />
      ))}
      {EUCALYPTUS_ACCENTS.map((euc, idx) => (
        <EucalyptusSprig key={`euc-${idx}`} {...euc} />
      ))}

      {/* Visible Hand-Tied Stems converging cleanly through the collar and below the cuff */}
      {slots.slice(0, 8).map((slot, s) => {
        const start = new THREE.Vector3(slot.pos[0] * 0.42, slot.pos[1] - 0.12, slot.pos[2] * 0.42);
        const end = new THREE.Vector3(-slot.pos[0] * 0.11, -1.24, -slot.pos[2] * 0.11);
        const mid = start.clone().lerp(end, 0.5);
        const len = start.distanceTo(end);
        const dir = end.clone().sub(start).normalize();
        const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        return (
          <mesh key={`stem-${s}`} position={mid} quaternion={quat} material={stemMat} castShadow>
            <cylinderGeometry args={[0.02, 0.017, len, 8]} />
          </mesh>
        );
      })}

      {/* Bespoke 1-of-6 Luxury Florist Wrapping & Couture Silk Bow */}
      <BouquetWrapping type={type} palette={palette} reducedMotion={reducedMotion} />

      {/* Delicate Floating Pollen */}
      <PollenParticles count={95} color={palette.pollen} spread={1.75} size={0.052} reducedMotion={reducedMotion} />
    </group>
  );
}
