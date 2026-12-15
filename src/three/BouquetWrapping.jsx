import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createPleatedWrapFlapGeometry,
  createAsymmetricCollarGeometry,
  createWrapConeGeometry,
  createRibbonStripFromCurve,
} from './floralGeometry';
import { getPaperTextures, getTissueTextures, getSilkTextures } from './proceduralTextures';

function makePaperMat(color, paperTex, { translucent = false, opacity = 1, sheenColor = '#f7efe6' } = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(color),
    normalMap: paperTex.normalMap,
    normalScale: new THREE.Vector2(0.46, 0.46),
    roughnessMap: paperTex.roughnessMap,
    roughness: translucent ? 0.72 : 0.86,
    metalness: 0.0,
    sheen: translucent ? 0.35 : 0.25,
    sheenColor: new THREE.Color(sheenColor),
    envMapIntensity: 0.48,
    transparent: translucent,
    opacity,
    side: THREE.DoubleSide,
  });
}

function makeTissueMat(color, tissueTex, opacity = 0.74) {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(color),
    normalMap: tissueTex.normalMap,
    normalScale: new THREE.Vector2(0.32, 0.32),
    roughnessMap: tissueTex.roughnessMap,
    roughness: 0.76,
    sheen: 0.4,
    sheenColor: new THREE.Color('#fff5f7'),
    envMapIntensity: 0.46,
    transparent: true,
    opacity,
    side: THREE.DoubleSide,
  });
}

/**
 * Hand-tied Couture Silk Bow with 3D curved satin loops, pinched knot, waist sash,
 * and gravity-draped flowing ribbon tails.
 */
function CoutureSilkBow({ color, style = 'oversized_double', y = -0.56, zOffset = 0.28, reducedMotion = false }) {
  const tailsRef = useRef();
  const silkTex = useMemo(() => getSilkTextures(), []);

  const ribbonMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(color),
        normalMap: silkTex.normalMap,
        normalScale: new THREE.Vector2(0.45, 0.45),
        roughnessMap: silkTex.roughnessMap,
        roughness: 0.24,
        metalness: 0.2,
        sheen: 0.95,
        sheenRoughness: 0.24,
        sheenColor: new THREE.Color('#FFF4EA'),
        envMapIntensity: 0.8,
        clearcoat: 0.32,
        clearcoatRoughness: 0.25,
        side: THREE.DoubleSide,
      }),
    [color, silkTex]
  );

  const bowGeos = useMemo(() => {
    const isLarge = style === 'oversized_double' || style === 'grand_statement' || style === 'couture_lush';
    const isSleek = style === 'sleek_french' || style === 'tailored_classic';

    const loopW = isSleek ? 0.058 : isLarge ? 0.088 : 0.072;
    const loopX = isSleek ? 0.2 : isLarge ? 0.3 : 0.24;
    const loopY = isSleek ? 0.075 : isLarge ? 0.13 : 0.1;

    const makeLoop = (dir, yTilt = 0.04, zOut = 0.09, twist = 0.28) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(dir * loopX * 0.55, loopY * 0.85 + yTilt, zOut * 0.85),
        new THREE.Vector3(dir * loopX, yTilt * 0.4, zOut * 0.35),
        new THREE.Vector3(dir * loopX * 0.52, -loopY * 0.65 + yTilt * 0.2, zOut * 0.15),
        new THREE.Vector3(0, -0.01, 0),
      ]);
      return createRibbonStripFromCurve(curve, loopW, 40, twist * dir, false);
    };

    const loops = [
      makeLoop(-1, 0.03, 0.09, 0.25),
      makeLoop(1, 0.03, 0.09, 0.25),
    ];

    if (style === 'oversized_double' || style === 'grand_statement' || style === 'couture_lush') {
      loops.push(makeLoop(-1, -0.045, 0.065, -0.2));
      loops.push(makeLoop(1, -0.045, 0.065, -0.2));
    }

    const tailLen = style === 'grand_statement' ? 0.72 : isSleek ? 0.64 : 0.6;
    const tailW = isSleek ? 0.048 : isLarge ? 0.074 : 0.062;

    const leftTailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.015, -0.01, 0.01),
      new THREE.Vector3(-0.09, -tailLen * 0.32, 0.065),
      new THREE.Vector3(-0.15, -tailLen * 0.68, 0.02),
      new THREE.Vector3(-0.19, -tailLen, 0.055),
    ]);
    const rightTailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.015, -0.01, 0.01),
      new THREE.Vector3(0.085, -tailLen * 0.35, 0.05),
      new THREE.Vector3(0.135, -tailLen * 0.72, 0.08),
      new THREE.Vector3(0.175, -tailLen * 1.06, 0.035),
    ]);

    const leftTail = createRibbonStripFromCurve(leftTailCurve, tailW, 36, 0.18, true);
    const rightTail = createRibbonStripFromCurve(rightTailCurve, tailW, 36, -0.22, true);

    return { loops, leftTail, rightTail };
  }, [style]);

  useFrame((state) => {
    if (!tailsRef.current || reducedMotion) return;
    const t = state.clock.elapsedTime;
    tailsRef.current.rotation.x = Math.sin(t * 1.35) * 0.035;
    tailsRef.current.rotation.z = Math.cos(t * 1.05) * 0.025;
  });

  return (
    <group position={[0, y, 0]}>
      {/* Satin waist sash hugging the gathered paper collar */}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={ribbonMat} castShadow receiveShadow>
        <torusGeometry args={[0.265, 0.034, 16, 48]} />
      </mesh>
      <mesh position={[0, -0.028, 0]} rotation={[Math.PI / 2, 0, 0]} material={ribbonMat} castShadow>
        <torusGeometry args={[0.256, 0.022, 12, 48]} />
      </mesh>

      <group position={[0, 0, zOffset]}>
        {/* Sculpted pinched satin knot */}
        <mesh scale={[1.25, 0.88, 0.85]} material={ribbonMat} castShadow>
          <sphereGeometry args={[0.048, 16, 16]} />
        </mesh>

        {/* 3D Curved Satin Loops */}
        {bowGeos.loops.map((geo, idx) => (
          <mesh key={`loop-${idx}`} geometry={geo} material={ribbonMat} castShadow receiveShadow />
        ))}

        {/* Gravity-draped flowing ribbon tails */}
        <group ref={tailsRef}>
          <mesh geometry={bowGeos.leftTail} material={ribbonMat} castShadow receiveShadow />
          <mesh geometry={bowGeos.rightTail} material={ribbonMat} castShadow receiveShadow />
        </group>
      </group>
    </group>
  );
}

/**
 * Six bespoke luxury florist wrapping + ribbon designs, one per bouquet type.
 */
export function BouquetWrapping({ type, palette, reducedMotion = false }) {
  const paperTex = useMemo(() => getPaperTextures(), []);
  const tissueTex = useMemo(() => getTissueTextures(), []);

  // 1. Pink Ranunculus: Dusty-pink translucent wrapping, ivory inner paper, large rose-pink satin bow
  if (type === 'ranunculus') {
    const outerMat = useMemo(
      () => makePaperMat('#D89AA8', paperTex, { translucent: true, opacity: 0.74, sheenColor: '#FFE8EE' }),
      [paperTex]
    );
    const innerIvoryMat = useMemo(() => makePaperMat('#F4ECE4', paperTex), [paperTex]);
    const cuffMat = useMemo(() => makePaperMat('#E6C9D0', paperTex), [paperTex]);

    const outerFlaps = useMemo(
      () => [
        { ang: 0.25, tilt: 0.34, y: -0.62, geo: createPleatedWrapFlapGeometry(0.92, 1.38, 0.3, 2.5, 0.048, 0.018, 0.4) },
        { ang: 1.35, tilt: 0.28, y: -0.58, geo: createPleatedWrapFlapGeometry(0.88, 1.44, 0.26, 2.2, 0.042, 0.016, 1.2) },
        { ang: 2.55, tilt: 0.24, y: -0.56, geo: createPleatedWrapFlapGeometry(0.96, 1.46, 0.24, 2.8, 0.05, 0.02, 2.3) },
        { ang: 3.75, tilt: 0.29, y: -0.59, geo: createPleatedWrapFlapGeometry(0.9, 1.4, 0.28, 2.4, 0.044, 0.018, 3.5) },
        { ang: 5.05, tilt: 0.36, y: -0.64, geo: createPleatedWrapFlapGeometry(0.86, 1.32, 0.32, 2.1, 0.04, 0.016, 4.7) },
      ],
      []
    );
    const innerFlaps = useMemo(
      () => [0.7, 2.0, 3.3, 4.6, 5.7].map((a, i) => ({ ang: a, geo: createPleatedWrapFlapGeometry(0.76, 1.3, 0.2, 1.8, 0.035, 0.012, i * 1.4) })),
      []
    );
    const cuffGeo = useMemo(() => createWrapConeGeometry(0.32, 0.14, 0.72), []);

    return (
      <group>
        {innerFlaps.map((f, i) => (
          <group key={`in-${i}`} rotation={[0, f.ang, 0]} position={[0, -0.6, 0]}>
            <mesh geometry={f.geo} material={innerIvoryMat} position={[0, 0, 0.19]} rotation={[0.24, 0, 0]} castShadow receiveShadow />
          </group>
        ))}
        {outerFlaps.map((f, i) => (
          <group key={`out-${i}`} rotation={[0, f.ang, 0]} position={[0, f.y, 0]}>
            <mesh geometry={f.geo} material={outerMat} position={[0, 0, 0.24]} rotation={[f.tilt, 0, (i % 2 === 0 ? 1 : -1) * 0.05]} castShadow receiveShadow />
          </group>
        ))}
        <mesh geometry={cuffGeo} material={cuffMat} position={[0, -0.78, 0]} castShadow receiveShadow />
        <CoutureSilkBow color={palette.ribbon} style="oversized_double" y={-0.56} zOffset={0.28} reducedMotion={reducedMotion} />
      </group>
    );
  }

  // 2. Ivory Roses: Champagne-beige textured paper, cream tissue layers, elegant champagne silk ribbon
  if (type === 'ivory_roses') {
    const outerMat = useMemo(() => makePaperMat('#DFCBB6', paperTex), [paperTex]);
    const creamTissueMat = useMemo(() => makeTissueMat('#F8F0E3', tissueTex, 0.76), [tissueTex]);
    const cuffMat = useMemo(() => makePaperMat('#CBB39B', paperTex), [paperTex]);

    const collarGeo = useMemo(() => createAsymmetricCollarGeometry(0.76, 0.19, 1.36, 0.36, 5, 0.5), []);
    const envelopeFlaps = useMemo(
      () => [
        { ang: 0.45, tilt: 0.3, rz: 0.12, geo: createPleatedWrapFlapGeometry(0.88, 1.24, 0.2, 1.2, 0.024, 0.008, 0.9) },
        { ang: -0.45, tilt: 0.32, rz: -0.12, geo: createPleatedWrapFlapGeometry(0.88, 1.24, 0.2, 1.2, 0.024, 0.008, 2.1) },
        { ang: 2.3, tilt: 0.2, rz: 0.04, geo: createPleatedWrapFlapGeometry(0.95, 1.44, 0.16, 1.5, 0.03, 0.01, 3.2) },
        { ang: 3.9, tilt: 0.2, rz: -0.04, geo: createPleatedWrapFlapGeometry(0.95, 1.44, 0.16, 1.5, 0.03, 0.01, 4.4) },
      ],
      []
    );
    const tissueFlaps = useMemo(
      () => [0.2, 1.6, 3.1, 4.7].map((a, i) => ({ ang: a, geo: createPleatedWrapFlapGeometry(0.74, 1.3, 0.16, 3.2, 0.03, 0.015, i * 1.7) })),
      []
    );
    const cuffGeo = useMemo(() => createWrapConeGeometry(0.3, 0.13, 0.7), []);

    return (
      <group>
        <mesh geometry={collarGeo} material={outerMat} position={[0, -0.05, 0]} castShadow receiveShadow />
        {tissueFlaps.map((f, i) => (
          <group key={`tis-${i}`} rotation={[0, f.ang, 0]} position={[0, -0.58, 0]}>
            <mesh geometry={f.geo} material={creamTissueMat} position={[0, 0, 0.18]} rotation={[0.2, 0, 0]} castShadow receiveShadow />
          </group>
        ))}
        {envelopeFlaps.map((f, i) => (
          <group key={`env-${i}`} rotation={[0, f.ang, 0]} position={[0, -0.62, 0]}>
            <mesh geometry={f.geo} material={outerMat} position={[0, 0, 0.23]} rotation={[f.tilt, 0, f.rz]} castShadow receiveShadow />
          </group>
        ))}
        <mesh geometry={cuffGeo} material={cuffMat} position={[0, -0.78, 0]} castShadow receiveShadow />
        <CoutureSilkBow color={palette.ribbon} style="tailored_classic" y={-0.55} zOffset={0.27} reducedMotion={reducedMotion} />
      </group>
    );
  }

  // 3. Pink Peonies: Deep blush pink layered wrapping, soft ivory paper flaps, luxurious dusty-rose bow
  if (type === 'peonies') {
    const blushMat = useMemo(() => makePaperMat('#D98A9E', paperTex), [paperTex]);
    const ivoryFlapMat = useMemo(() => makePaperMat('#F6EFE8', paperTex), [paperTex]);
    const tissueMat = useMemo(() => makeTissueMat('#F2C2CE', tissueTex, 0.75), [tissueTex]);
    const cuffMat = useMemo(() => makePaperMat('#C57589', paperTex), [paperTex]);

    const collarGeo = useMemo(() => createAsymmetricCollarGeometry(0.82, 0.2, 1.32, 0.28, 9, 1.2), []);
    const ivoryFlaps = useMemo(
      () =>
        [0.4, 1.45, 2.6, 3.7, 4.9, 5.8].map((ang, i) => ({
          ang,
          tilt: 0.26 + (i % 2) * 0.08,
          geo: createPleatedWrapFlapGeometry(0.84, 1.38, 0.28, 3.0, 0.048, 0.02, i * 1.1),
        })),
      []
    );
    const tissueFlaps = useMemo(
      () => [0.9, 2.2, 3.5, 5.1].map((ang, i) => ({ ang, geo: createPleatedWrapFlapGeometry(0.74, 1.28, 0.22, 3.6, 0.036, 0.018, i * 1.9) })),
      []
    );
    const cuffGeo = useMemo(() => createWrapConeGeometry(0.34, 0.15, 0.72), []);

    return (
      <group>
        <mesh geometry={collarGeo} material={blushMat} position={[0, -0.02, 0]} castShadow receiveShadow />
        {tissueFlaps.map((f, i) => (
          <group key={`tis-${i}`} rotation={[0, f.ang, 0]} position={[0, -0.58, 0]}>
            <mesh geometry={f.geo} material={tissueMat} position={[0, 0, 0.19]} rotation={[0.22, 0, 0]} castShadow receiveShadow />
          </group>
        ))}
        {ivoryFlaps.map((f, i) => (
          <group key={`iv-${i}`} rotation={[0, f.ang, 0]} position={[0, -0.62, 0]}>
            <mesh geometry={f.geo} material={ivoryFlapMat} position={[0, 0, 0.24]} rotation={[f.tilt, 0, (i % 2 === 0 ? 1 : -1) * 0.06]} castShadow receiveShadow />
          </group>
        ))}
        <mesh geometry={cuffGeo} material={cuffMat} position={[0, -0.78, 0]} castShadow receiveShadow />
        <CoutureSilkBow color={palette.ribbon} style="couture_lush" y={-0.55} zOffset={0.28} reducedMotion={reducedMotion} />
      </group>
    );
  }

  // 4. Lavender Tulips: Muted lavender wrapping, pale lilac translucent tissue, delicate lavender satin ribbon
  if (type === 'lavender_tulips') {
    const lavenderMat = useMemo(() => makePaperMat('#B79EC8', paperTex), [paperTex]);
    const lilacTissueMat = useMemo(() => makeTissueMat('#E4D8F0', tissueTex, 0.7), [tissueTex]);
    const cuffMat = useMemo(() => makePaperMat('#9B82AE', paperTex), [paperTex]);

    const tallFlaps = useMemo(
      () =>
        [0.1, 1.15, 2.2, 3.25, 4.3, 5.35].map((ang, i) => ({
          ang,
          tilt: 0.16 + (i % 2) * 0.05,
          geo: createPleatedWrapFlapGeometry(0.68, 1.54, 0.14, 2.0, 0.032, 0.01, i * 1.3),
        })),
      []
    );
    const lilacFlaps = useMemo(
      () => [0.6, 2.1, 3.7, 5.0].map((ang, i) => ({ ang, geo: createPleatedWrapFlapGeometry(0.64, 1.58, 0.12, 3.4, 0.03, 0.014, i * 2.1) })),
      []
    );
    const cuffGeo = useMemo(() => createWrapConeGeometry(0.27, 0.12, 0.78), []);

    return (
      <group>
        {lilacFlaps.map((f, i) => (
          <group key={`lil-${i}`} rotation={[0, f.ang, 0]} position={[0, -0.64, 0]}>
            <mesh geometry={f.geo} material={lilacTissueMat} position={[0, 0, 0.17]} rotation={[0.14, 0, 0]} castShadow receiveShadow />
          </group>
        ))}
        {tallFlaps.map((f, i) => (
          <group key={`lav-${i}`} rotation={[0, f.ang, 0]} position={[0, -0.68, 0]}>
            <mesh geometry={f.geo} material={lavenderMat} position={[0, 0, 0.21]} rotation={[f.tilt, 0, (i % 2 === 0 ? 1 : -1) * 0.03]} castShadow receiveShadow />
          </group>
        ))}
        <mesh geometry={cuffGeo} material={cuffMat} position={[0, -0.8, 0]} castShadow receiveShadow />
        <CoutureSilkBow color={palette.ribbon} style="sleek_french" y={-0.54} zOffset={0.27} reducedMotion={reducedMotion} />
      </group>
    );
  }

  // 5. Champagne Roses: Warm ivory and champagne sculptural paper, peach tissue, golden-champagne ribbon
  if (type === 'champagne_roses') {
    const ivoryMat = useMemo(() => makePaperMat('#F4ECE2', paperTex), [paperTex]);
    const champagneMat = useMemo(() => makePaperMat('#E3C9AE', paperTex), [paperTex]);
    const peachTissueMat = useMemo(() => makeTissueMat('#F4CCB8', tissueTex, 0.74), [tissueTex]);
    const cuffMat = useMemo(() => makePaperMat('#D1B293', paperTex), [paperTex]);

    const fanFlaps = useMemo(
      () =>
        [0.0, 1.05, 2.1, 3.15, 4.2, 5.25].map((ang, i) => ({
          ang,
          isIvory: i % 2 === 0,
          tilt: i % 2 === 0 ? 0.34 : 0.25,
          geo: createPleatedWrapFlapGeometry(0.92, 1.36, 0.28, 2.6, 0.044, 0.015, i * 1.5),
        })),
      []
    );
    const tissueFlaps = useMemo(
      () => [0.5, 2.0, 3.6, 5.1].map((ang, i) => ({ ang, geo: createPleatedWrapFlapGeometry(0.76, 1.32, 0.2, 3.2, 0.032, 0.014, i * 1.8) })),
      []
    );
    const cuffGeo = useMemo(() => createWrapConeGeometry(0.32, 0.14, 0.72), []);

    return (
      <group>
        {tissueFlaps.map((f, i) => (
          <group key={`ptis-${i}`} rotation={[0, f.ang, 0]} position={[0, -0.58, 0]}>
            <mesh geometry={f.geo} material={peachTissueMat} position={[0, 0, 0.18]} rotation={[0.2, 0, 0]} castShadow receiveShadow />
          </group>
        ))}
        {fanFlaps.map((f, i) => (
          <group key={`fan-${i}`} rotation={[0, f.ang, 0]} position={[0, -0.62, 0]}>
            <mesh
              geometry={f.geo}
              material={f.isIvory ? ivoryMat : champagneMat}
              position={[0, 0, f.isIvory ? 0.23 : 0.21]}
              rotation={[f.tilt, 0, (i % 2 === 0 ? 1 : -1) * 0.07]}
              castShadow
              receiveShadow
            />
          </group>
        ))}
        <mesh geometry={cuffGeo} material={cuffMat} position={[0, -0.78, 0]} castShadow receiveShadow />
        <CoutureSilkBow color={palette.ribbon} style="structured_champagne" y={-0.56} zOffset={0.28} reducedMotion={reducedMotion} />
      </group>
    );
  }

  // 6. Mixed Pastel: Multiple layers of blush, ivory and peach paper with an oversized romantic pink silk bow
  const blushMat = useMemo(() => makePaperMat('#EFC0CB', paperTex), [paperTex]);
  const ivoryMat = useMemo(() => makePaperMat('#F6EFE7', paperTex), [paperTex]);
  const peachMat = useMemo(() => makePaperMat('#F2CDB9', paperTex), [paperTex]);
  const tissueMat = useMemo(() => makeTissueMat('#F7D6DF', tissueTex, 0.72), [tissueTex]);
  const cuffMat = useMemo(() => makePaperMat('#DFC0C7', paperTex), [paperTex]);

  const tierMats = [blushMat, ivoryMat, peachMat];
  const outerTier = useMemo(
    () =>
      [0.1, 0.98, 1.88, 2.78, 3.68, 4.58, 5.45].map((ang, i) => ({
        ang,
        matIdx: i % 3,
        tilt: 0.3 + (i % 3) * 0.04,
        geo: createPleatedWrapFlapGeometry(0.88, 1.4, 0.28, 2.7, 0.046, 0.018, i * 1.25),
      })),
    []
  );
  const innerTier = useMemo(
    () =>
      [0.55, 1.65, 2.75, 3.85, 4.95].map((ang, i) => ({
        ang,
        geo: createPleatedWrapFlapGeometry(0.78, 1.36, 0.19, 3.4, 0.034, 0.016, i * 2.0),
      })),
    []
  );
  const cuffGeo = useMemo(() => createWrapConeGeometry(0.35, 0.15, 0.74), []);

  return (
    <group>
      {innerTier.map((f, i) => (
        <group key={`mix-in-${i}`} rotation={[0, f.ang, 0]} position={[0, -0.58, 0]}>
          <mesh geometry={f.geo} material={tissueMat} position={[0, 0, 0.19]} rotation={[0.2, 0, 0]} castShadow receiveShadow />
        </group>
      ))}
      {outerTier.map((f, i) => (
        <group key={`mix-out-${i}`} rotation={[0, f.ang, 0]} position={[0, -0.62, 0]}>
          <mesh
            geometry={f.geo}
            material={tierMats[f.matIdx]}
            position={[0, 0, 0.23 + (i % 2) * 0.018]}
            rotation={[f.tilt, 0, (i % 2 === 0 ? 1 : -1) * 0.06]}
            castShadow
            receiveShadow
          />
        </group>
      ))}
      <mesh geometry={cuffGeo} material={cuffMat} position={[0, -0.78, 0]} castShadow receiveShadow />
      <CoutureSilkBow color={palette.ribbon} style="grand_statement" y={-0.55} zOffset={0.285} reducedMotion={reducedMotion} />
    </group>
  );
}
