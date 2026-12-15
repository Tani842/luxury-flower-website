import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createRanunculusPetalVariants,
  createRosePetalVariants,
  createPeonyPetalVariants,
  createTulipPetalGeometry,
  createTulipLeafGeometry,
  createLeafGeometry,
  createEucalyptusLeafGeometry,
  createPetalMaterial,
  createLeafMaterial,
} from './floralGeometry';

const GOLDEN_ANGLE = 2.399963229728653;

/**
 * Photorealistic layered Ranunculus with 72 delicate, tightly spiraled, crepe-textured petals.
 * Supports `formation` (0..1) where individual petals spiral inward one by one.
 */
export function RanunculusFlower({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  primaryColor = '#E88396',
  secondaryColor = '#F5B8C4',
  accentColor = '#B84560',
  formation = 1,
  formationRef = null,
  glowCenter = false,
  seed = 0,
}) {
  const groupRef = useRef();
  const petalRefs = useRef([]);

  const petalVariants = useMemo(() => createRanunculusPetalVariants(4), []);
  const innerMat = useMemo(() => createPetalMaterial(accentColor, primaryColor), [accentColor, primaryColor]);
  const midInnerMat = useMemo(() => {
    const c = new THREE.Color(accentColor).lerp(new THREE.Color(primaryColor), 0.55);
    return createPetalMaterial(`#${c.getHexString()}`, secondaryColor);
  }, [accentColor, primaryColor, secondaryColor]);
  const midMat = useMemo(() => createPetalMaterial(primaryColor, secondaryColor), [primaryColor, secondaryColor]);
  const outerMat = useMemo(() => createPetalMaterial(secondaryColor, primaryColor), [secondaryColor, primaryColor]);

  const petals = useMemo(() => {
    const list = [];
    const total = 72;
    for (let i = 0; i < total; i++) {
      const t = i / (total - 1);
      const angle = i * GOLDEN_ANGLE + seed * 1.7 + Math.sin(i * 1.3 + seed) * 0.055;
      const ringRadius = 0.012 + Math.pow(t, 0.86) * 0.27;
      const tilt = 0.12 + t * 1.08 + Math.sin(i * 2.7 + seed) * 0.04;
      const pScale = 0.36 + t * 0.78 + Math.sin(i * 2.1 + seed) * 0.04;
      const yOffset = (1 - t) * 0.075;
      const matType = t < 0.22 ? 'inner' : t < 0.48 ? 'midInner' : t < 0.78 ? 'mid' : 'outer';

      const startAngle = angle + Math.PI * 3.5;
      const startDist = 2.8 + (1 - t) * 1.9;
      list.push({
        t,
        angle,
        ringRadius,
        tilt,
        pScale,
        yOffset,
        matType,
        variantIdx: (i + Math.floor(seed * 3)) % petalVariants.length,
        roll: Math.sin(i * 1.9 + seed) * 0.09,
        startPos: [
          Math.cos(startAngle) * startDist,
          0.9 + Math.sin(i * 0.7) * 1.4,
          Math.sin(startAngle) * startDist,
        ],
      });
    }
    return list;
  }, [petalVariants.length, seed]);

  useFrame(() => {
    const f = formationRef ? formationRef.current : formation;
    for (let i = 0; i < petals.length; i++) {
      const mesh = petalRefs.current[i];
      if (!mesh) continue;
      const p = petals[i];
      const threshold = p.t * 0.68;
      const localP = THREE.MathUtils.clamp((f - threshold) / 0.32, 0, 1);
      const eased = 1 - Math.pow(1 - localP, 3);

      const targetX = Math.cos(p.angle) * p.ringRadius;
      const targetZ = Math.sin(p.angle) * p.ringRadius;

      mesh.position.set(
        THREE.MathUtils.lerp(p.startPos[0], targetX, eased),
        THREE.MathUtils.lerp(p.startPos[1], p.yOffset, eased),
        THREE.MathUtils.lerp(p.startPos[2], targetZ, eased)
      );

      mesh.rotation.set(0, -p.angle + Math.PI * 0.5, 0);
      mesh.rotateX(THREE.MathUtils.lerp(1.4, p.tilt, eased));
      mesh.rotateZ(p.roll);
      mesh.scale.setScalar(p.pScale * THREE.MathUtils.lerp(0.2, 1, eased));
    }
  });

  return (
    <group ref={groupRef} position={position} rotation={rotation} scale={scale}>
      {/* Botanical green-gold pistil heart */}
      <mesh position={[0, 0.055, 0]}>
        <sphereGeometry args={[0.04, 16, 16]} />
        <meshStandardMaterial color="#7D8F52" roughness={0.68} />
      </mesh>
      {glowCenter && <pointLight position={[0, 0.32, 0]} color="#FFEBD2" intensity={1.15} distance={4.2} />}

      {petals.map((p, idx) => (
        <mesh
          key={idx}
          ref={(el) => (petalRefs.current[idx] = el)}
          geometry={petalVariants[p.variantIdx]}
          material={
            p.matType === 'inner'
              ? innerMat
              : p.matType === 'midInner'
                ? midInnerMat
                : p.matType === 'mid'
                  ? midMat
                  : outerMat
          }
          castShadow={idx % 3 === 0}
        />
      ))}
    </group>
  );
}

/**
 * Photorealistic Garden Rose with high-centered spiral bud, reflexed outer petals, and calyx.
 */
export function RoseFlower({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  primaryColor = '#F3E5D5',
  secondaryColor = '#FAF2E8',
  accentColor = '#D8B394',
  seed = 0,
}) {
  const petalVariants = useMemo(() => createRosePetalVariants(4), []);
  const innerMat = useMemo(() => createPetalMaterial(accentColor, primaryColor), [accentColor, primaryColor]);
  const midMat = useMemo(() => createPetalMaterial(primaryColor, secondaryColor), [primaryColor, secondaryColor]);
  const rimMat = useMemo(() => createPetalMaterial(secondaryColor, primaryColor), [secondaryColor, primaryColor]);
  const calyxMat = useMemo(() => createLeafMaterial('#4B6B4D'), []);

  const petals = useMemo(() => {
    const arr = [];
    const total = 36;
    for (let i = 0; i < total; i++) {
      const t = i / (total - 1);
      const angle = i * GOLDEN_ANGLE + seed * 1.4 + Math.cos(i + seed) * 0.06;
      const radius = 0.015 + Math.pow(t, 0.92) * 0.195;
      const tilt = 0.12 + t * 1.04 + Math.sin(i * 1.9 + seed) * 0.04;
      const pScale = 0.42 + t * 0.72 + Math.cos(i * 2.3 + seed) * 0.03;
      arr.push({
        t,
        angle,
        radius,
        tilt,
        pScale,
        variantIdx: (i + Math.floor(seed * 2)) % 4,
        roll: Math.sin(i * 1.7 + seed) * 0.08,
      });
    }
    return arr;
  }, [seed]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.045, 0]}>
        <sphereGeometry args={[0.038, 12, 12]} />
        <meshStandardMaterial color={accentColor} roughness={0.62} />
      </mesh>
      {/* Subtle green sepal base */}
      <mesh position={[0, -0.02, 0]} material={calyxMat}>
        <coneGeometry args={[0.085, 0.11, 7]} />
      </mesh>
      {petals.map((p, i) => (
        <group
          key={i}
          rotation={[0, p.angle, 0]}
          position={[Math.cos(p.angle) * p.radius, (1 - p.t) * 0.055, Math.sin(p.angle) * p.radius]}
        >
          <mesh
            geometry={petalVariants[p.variantIdx]}
            material={p.t < 0.32 ? innerMat : p.t < 0.72 ? midMat : rimMat}
            rotation={[p.tilt, Math.PI * 0.5, p.roll]}
            scale={p.pScale}
            castShadow={i % 3 === 0}
          />
        </group>
      ))}
    </group>
  );
}

/**
 * Voluminous Romantic Peony with 48 deeply ruffled irregular petals and golden stamen filaments.
 */
export function PeonyFlower({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  primaryColor = '#DE7392',
  secondaryColor = '#F3B4C6',
  accentColor = '#9E3152',
  seed = 0,
}) {
  const petalVariants = useMemo(() => createPeonyPetalVariants(4), []);
  const innerMat = useMemo(() => createPetalMaterial(accentColor, primaryColor), [accentColor, primaryColor]);
  const midMat = useMemo(() => createPetalMaterial(primaryColor, secondaryColor), [primaryColor, secondaryColor]);
  const outerMat = useMemo(() => createPetalMaterial(secondaryColor, primaryColor), [secondaryColor, primaryColor]);

  const petals = useMemo(() => {
    const arr = [];
    const total = 48;
    for (let i = 0; i < total; i++) {
      const t = i / (total - 1);
      const angle = i * GOLDEN_ANGLE + seed * 1.9 + Math.sin(i * 2.3 + seed) * 0.09;
      const radius = 0.042 + t * 0.22;
      const tilt = 0.26 + t * 0.92 + Math.sin(i * 1.4 + seed) * 0.05;
      const pScale = 0.48 + t * 0.74 + Math.cos(i + seed) * 0.045;
      arr.push({
        t,
        angle,
        radius,
        tilt,
        pScale,
        variantIdx: (i + Math.floor(seed * 3)) % 4,
        roll: Math.sin(i * 2.1 + seed) * 0.13,
      });
    }
    return arr;
  }, [seed]);

  const stamens = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2 + seed * 0.5;
        return { a, r: 0.02 + (i % 3) * 0.013, tilt: 0.18 + (i % 2) * 0.16 };
      }),
    [seed]
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Delicate golden stamen filaments */}
      {stamens.map((s, idx) => (
        <group key={`st-${idx}`} position={[Math.cos(s.a) * s.r, 0.072, Math.sin(s.a) * s.r]} rotation={[s.tilt, s.a, 0]}>
          <mesh position={[0, 0.035, 0]}>
            <cylinderGeometry args={[0.003, 0.004, 0.072, 5]} />
            <meshStandardMaterial color="#E5C07B" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.074, 0]}>
            <sphereGeometry args={[0.009, 6, 6]} />
            <meshStandardMaterial color="#F2C879" roughness={0.4} />
          </mesh>
        </group>
      ))}
      {petals.map((p, i) => (
        <group
          key={i}
          rotation={[0, p.angle, 0]}
          position={[Math.cos(p.angle) * p.radius, (1 - p.t) * 0.032, Math.sin(p.angle) * p.radius]}
        >
          <mesh
            geometry={petalVariants[p.variantIdx]}
            material={p.t < 0.28 ? innerMat : p.t < 0.68 ? midMat : outerMat}
            rotation={[p.tilt, Math.PI * 0.5, p.roll]}
            scale={p.pScale}
            castShadow={i % 3 === 0}
          />
        </group>
      ))}
    </group>
  );
}

/**
 * Graceful Cupped Lavender Tulip with realistic spoon-cupped petals, varying opening stages,
 * curved natural stem, and veined clasping leaves.
 */
export function TulipFlower({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  primaryColor = '#B08FD0',
  secondaryColor = '#D9C5EC',
  accentColor = '#7A549E',
  openness = 0.5,
  seed = 0,
}) {
  const petalA = useMemo(() => createTulipPetalGeometry(0.4 + seed), [seed]);
  const petalB = useMemo(() => createTulipPetalGeometry(1.9 + seed), [seed]);
  const leafGeo = useMemo(() => createTulipLeafGeometry(0.64, 0.15, seed), [seed]);
  const innerMat = useMemo(() => createPetalMaterial(accentColor, primaryColor), [accentColor, primaryColor]);
  const outerMat = useMemo(() => createPetalMaterial(primaryColor, secondaryColor), [primaryColor, primaryColor]);
  const rimMat = useMemo(() => createPetalMaterial(secondaryColor, primaryColor), [secondaryColor, primaryColor]);
  const leafMat = useMemo(() => createLeafMaterial('#547558'), []);
  const stemMat = useMemo(() => createLeafMaterial('#4B6B4F'), []);

  const innerTilt = 0.08 + openness * 0.14;
  const outerTilt = 0.16 + openness * 0.18;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Subtle central pistil */}
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.012, 0.016, 0.2, 6]} />
        <meshStandardMaterial color="#DFD4B8" roughness={0.55} />
      </mesh>
      {/* Upper stem neck */}
      <mesh position={[0, -0.18, 0]} material={stemMat}>
        <cylinderGeometry args={[0.018, 0.022, 0.36, 7]} />
      </mesh>
      {[0, 1, 2].map((i) => {
        const a = (i * Math.PI * 2) / 3 + seed * 0.3;
        return (
          <group key={`in-${i}`} rotation={[0, a, 0]}>
            <mesh
              geometry={petalA}
              material={i === 0 ? innerMat : outerMat}
              position={[0, 0, 0.044 + openness * 0.012]}
              rotation={[innerTilt, 0, (i - 1) * 0.035]}
              scale={0.9}
              castShadow
            />
          </group>
        );
      })}
      {[0, 1, 2].map((i) => {
        const a = (i * Math.PI * 2) / 3 + Math.PI / 3 + seed * 0.3;
        return (
          <group key={`out-${i}`} rotation={[0, a, 0]}>
            <mesh
              geometry={petalB}
              material={i % 2 === 0 ? outerMat : rimMat}
              position={[0, -0.01, 0.066 + openness * 0.015]}
              rotation={[outerTilt, 0, (1 - i) * 0.035]}
              scale={1}
              castShadow
            />
          </group>
        );
      })}
      {/* Graceful clasping tulip leaves */}
      {[0.4, 2.5].map((ang, idx) => (
        <mesh
          key={`tleaf-${idx}`}
          geometry={leafGeo}
          material={leafMat}
          position={[Math.cos(ang) * 0.03, -0.2, Math.sin(ang) * 0.03]}
          rotation={[0.24, ang, 0]}
          castShadow
        />
      ))}
    </group>
  );
}

/**
 * Real Baby's Breath (Gypsophila) sprig with 5-petaled cupped micro-blossoms on branching pedicels.
 */
export function BabysBreathSprig({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) {
  const microPetalGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.024, 0.038, 3, 3);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const v = (y + 0.019) / 0.038;
      const u = x / 0.012;
      pos.setX(i, x * Math.sin(Math.pow(v, 0.7) * Math.PI));
      pos.setZ(i, (1 - u * u) * 0.008 * Math.sin(v * Math.PI));
    }
    g.translate(0, 0.019, 0);
    g.computeVertexNormals();
    return g;
  }, []);

  const blossomMat = useMemo(() => createPetalMaterial('#FAF5ED', '#F2E4D4'), []);
  const twigMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#617C5E', roughness: 0.72 }), []);

  const blossoms = useMemo(
    () => [
      { pos: [0, 0.16, 0], rot: [0.2, 0, 0], s: 1.0 },
      { pos: [0.09, 0.22, 0.05], rot: [0.4, 0.5, 0.2], s: 0.88 },
      { pos: [-0.08, 0.25, -0.04], rot: [-0.3, 0.2, -0.3], s: 0.92 },
      { pos: [0.05, 0.31, -0.07], rot: [-0.2, 0.8, 0.1], s: 0.82 },
      { pos: [-0.06, 0.19, 0.08], rot: [0.5, -0.4, 0.2], s: 0.86 },
      { pos: [0.11, 0.28, -0.02], rot: [0.1, 1.1, -0.2], s: 0.78 },
    ],
    []
  );

  const pedicels = useMemo(() => {
    const base = new THREE.Vector3(0, 0.06, 0);
    return blossoms.map((b) => {
      const end = new THREE.Vector3(...b.pos);
      const mid = base.clone().lerp(end, 0.5);
      const len = base.distanceTo(end);
      const dir = end.clone().sub(base).normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      return { mid, len, quat };
    });
  }, [blossoms]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.04, 0]} material={twigMat}>
        <cylinderGeometry args={[0.004, 0.006, 0.14, 5]} />
      </mesh>
      {pedicels.map((ped, idx) => (
        <mesh key={`ped-${idx}`} position={ped.mid} quaternion={ped.quat} material={twigMat}>
          <cylinderGeometry args={[0.0022, 0.0032, ped.len, 5]} />
        </mesh>
      ))}
      {blossoms.map((b, idx) => (
        <group key={idx} position={b.pos} rotation={b.rot} scale={b.s}>
          {[0, 1, 2, 3, 4].map((pIdx) => (
            <mesh
              key={pIdx}
              geometry={microPetalGeo}
              material={blossomMat}
              rotation={[0.92, (pIdx * Math.PI * 2) / 5, 0]}
            />
          ))}
          <mesh position={[0, 0.004, 0]}>
            <sphereGeometry args={[0.007, 6, 6]} />
            <meshStandardMaterial color="#E5CA8D" roughness={0.55} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Veined Botanical Leaf with subtle waxy cuticle highlights.
 */
export function BotanicalLeaf({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, color = '#4E6E50', seed = 0 }) {
  const geo = useMemo(() => createLeafGeometry(0.6, 0.25, seed), [seed]);
  const mat = useMemo(() => createLeafMaterial(color), [color]);

  return (
    <mesh
      geometry={geo}
      material={mat}
      position={position}
      rotation={rotation}
      scale={scale}
      castShadow
      receiveShadow
    />
  );
}

/**
 * Silver-dollar Eucalyptus sprig for airy luxury florist greenery.
 */
export function EucalyptusSprig({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, seed = 0 }) {
  const leafGeo = useMemo(() => createEucalyptusLeafGeometry(0.088, seed), [seed]);
  const leafMat = useMemo(() => createLeafMaterial('#6D8C7D'), []);
  const stemMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#5D776B', roughness: 0.75 }), []);

  const nodes = useMemo(
    () => [
      { y: 0.1, x: -0.03, rz: 0.75, ry: 0.3, s: 1.05 },
      { y: 0.14, x: 0.03, rz: -0.72, ry: -0.25, s: 1.0 },
      { y: 0.23, x: -0.028, rz: 0.68, ry: 0.4, s: 0.92 },
      { y: 0.28, x: 0.026, rz: -0.65, ry: -0.35, s: 0.88 },
      { y: 0.36, x: -0.02, rz: 0.58, ry: 0.25, s: 0.78 },
      { y: 0.4, x: 0.018, rz: -0.55, ry: -0.2, s: 0.72 },
      { y: 0.46, x: 0, rz: 0.12, ry: 0.15, s: 0.62 },
    ],
    []
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.24, 0]} material={stemMat}>
        <cylinderGeometry args={[0.005, 0.008, 0.48, 6]} />
      </mesh>
      {nodes.map((n, idx) => (
        <mesh
          key={idx}
          geometry={leafGeo}
          material={leafMat}
          position={[n.x, n.y, 0]}
          rotation={[0.35, n.ry, n.rz]}
          scale={n.s}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  );
}
