import React, { useRef, useEffect, useState, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, ContactShadows } from '@react-three/drei';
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
import { Bouquet3D } from './Bouquet3D';
import { BouquetWrapping } from './BouquetWrapping';
import { InstancedPetals } from './InstancedPetals';
import { SilkRibbon } from './SilkRibbon';
import { PollenParticles } from './PollenParticles';
import { createLeafGeometry, createGlowTexture } from './floralGeometry';
import { BOUQUETS } from '../data/bouquets';

/**
 * Grand Finale Gallery displaying ALL SIX distinct luxury bouquets together in a spacious semi-circular arc.
 */
function FinaleCollectionGallery({ reducedMotion, isMobile }) {
  const groupRef = useRef();

  useEffect(() => {
    if (!groupRef.current) return;
    groupRef.current.scale.setScalar(0.15);
    gsap.to(groupRef.current.scale, {
      x: 1,
      y: 1,
      z: 1,
      duration: reducedMotion ? 0.5 : 2.2,
      ease: 'power3.out',
    });
  }, [reducedMotion]);

  useFrame((state) => {
    if (!groupRef.current || reducedMotion) return;
    const t = state.clock.elapsedTime;
    groupRef.current.rotation.y = Math.sin(t * 0.25) * 0.14;
  });

  const slots = isMobile
    ? [
        { pos: [-1.45, 0.72, -1.6], rot: [0.06, 0.28, 0], scale: 0.56 },
        { pos: [0, 0.85, -1.9], rot: [0.08, 0, 0], scale: 0.58 },
        { pos: [1.45, 0.72, -1.6], rot: [0.06, -0.28, 0], scale: 0.56 },
        { pos: [-1.35, -0.78, -0.3], rot: [0.08, 0.22, 0], scale: 0.58 },
        { pos: [0, -0.88, 0.05], rot: [0.08, 0, 0], scale: 0.6 },
        { pos: [1.35, -0.78, -0.3], rot: [0.08, -0.22, 0], scale: 0.58 },
      ]
    : [
        { pos: [-2.75, 0.65, -1.5], rot: [0.06, 0.34, 0], scale: 0.68 },
        { pos: [0, 0.78, -1.95], rot: [0.08, 0, 0], scale: 0.72 },
        { pos: [2.75, 0.65, -1.5], rot: [0.06, -0.34, 0], scale: 0.68 },
        { pos: [-1.85, -0.58, 0.15], rot: [0.08, 0.22, 0], scale: 0.72 },
        { pos: [0, -0.68, 0.55], rot: [0.08, 0, 0], scale: 0.74 },
        { pos: [1.85, -0.58, 0.15], rot: [0.08, -0.22, 0], scale: 0.72 },
      ];

  const renderGalleryBouquet = (b, idx) => {
    const p = b.palette;
    const renderTopFlower = () => {
      if (b.type === 'ranunculus') {
        return (
          <>
            <RanunculusFlower position={[0, 0.78, 0]} scale={1.15} primaryColor={p.primary} secondaryColor={p.secondary} accentColor={p.accent} seed={0.2} />
            <RanunculusFlower position={[-0.36, 0.6, 0.2]} rotation={[0.3, 0.4, 0.35]} scale={0.95} primaryColor={p.primary} secondaryColor={p.secondary} accentColor={p.accent} seed={1.1} />
            <RanunculusFlower position={[0.36, 0.62, 0.14]} rotation={[0.25, -0.35, -0.32]} scale={0.98} primaryColor={p.primary} secondaryColor={p.secondary} accentColor={p.accent} seed={2.3} />
          </>
        );
      }
      if (b.type === 'ivory_roses' || b.type === 'champagne_roses') {
        return (
          <>
            <RoseFlower position={[0, 0.76, 0]} scale={1.14} primaryColor={p.primary} secondaryColor={p.secondary} accentColor={p.accent} seed={idx + 0.4} />
            <RoseFlower position={[-0.35, 0.6, 0.2]} rotation={[0.32, 0.4, 0.32]} scale={0.96} primaryColor={p.primary} secondaryColor={p.secondary} accentColor={p.accent} seed={idx + 1.5} />
            <RoseFlower position={[0.35, 0.58, 0.14]} rotation={[0.26, -0.35, -0.34]} scale={0.96} primaryColor={p.primary} secondaryColor={p.secondary} accentColor={p.accent} seed={idx + 2.6} />
            {b.type === 'ivory_roses' && <BabysBreathSprig position={[0, 0.64, 0.34]} scale={0.95} />}
          </>
        );
      }
      if (b.type === 'peonies') {
        return (
          <>
            <PeonyFlower position={[0, 0.76, 0]} scale={1.16} primaryColor={p.primary} secondaryColor={p.secondary} accentColor={p.accent} seed={0.8} />
            <PeonyFlower position={[-0.38, 0.58, 0.18]} rotation={[0.3, 0.4, 0.35]} scale={0.98} primaryColor={p.primary} secondaryColor={p.secondary} accentColor={p.accent} seed={1.9} />
            <PeonyFlower position={[0.38, 0.6, 0.12]} rotation={[0.25, -0.35, -0.35]} scale={1.0} primaryColor={p.primary} secondaryColor={p.secondary} accentColor={p.accent} seed={2.7} />
          </>
        );
      }
      if (b.type === 'lavender_tulips') {
        return (
          <>
            <TulipFlower position={[0, 0.88, 0]} scale={1.1} primaryColor={p.primary} secondaryColor={p.secondary} accentColor={p.accent} seed={0.5} />
            <TulipFlower position={[-0.3, 0.74, 0.18]} rotation={[0.24, 0.4, 0.26]} scale={0.98} primaryColor={p.primary} secondaryColor={p.secondary} accentColor={p.accent} seed={1.7} />
            <TulipFlower position={[0.3, 0.76, 0.14]} rotation={[0.2, -0.3, -0.24]} scale={1.0} primaryColor={p.primary} secondaryColor={p.secondary} accentColor={p.accent} seed={2.9} />
          </>
        );
      }
      return (
        <>
          <RanunculusFlower position={[0, 0.78, 0]} scale={1.12} primaryColor="#E88396" secondaryColor="#F5B8C4" accentColor="#B84560" seed={0.3} />
          <PeonyFlower position={[-0.36, 0.6, 0.18]} rotation={[0.3, 0.4, 0.35]} scale={0.95} primaryColor="#E6B999" secondaryColor="#F5DEC9" accentColor="#C4815E" seed={1.4} />
          <TulipFlower position={[0.34, 0.68, 0.12]} rotation={[0.22, -0.3, -0.25]} scale={0.96} primaryColor="#B08FD0" secondaryColor="#D9C5EC" accentColor="#7A549E" seed={2.5} />
        </>
      );
    };

    return (
      <group key={b.id} position={slots[idx].pos} rotation={slots[idx].rot} scale={slots[idx].scale}>
        {renderTopFlower()}
        <BotanicalLeaf position={[-0.45, 0.32, 0.22]} rotation={[0.68, 0.8, 0.2]} scale={0.95} color="#416145" seed={idx} />
        <BotanicalLeaf position={[0.45, 0.32, 0.2]} rotation={[0.65, -0.75, -0.18]} scale={0.95} color="#4C6E50" seed={idx + 1} />
        <EucalyptusSprig position={[0, 0.36, -0.28]} rotation={[-0.35, 0, 0]} scale={0.92} seed={idx + 0.5} />
        <BouquetWrapping type={b.type} palette={p} reducedMotion={reducedMotion} />
      </group>
    );
  };

  return <group ref={groupRef}>{BOUQUETS.map((b, idx) => renderGalleryBouquet(b, idx))}</group>;
}

function createSoftRayTexture() {
  const w = 128;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const gradX = ctx.createLinearGradient(0, 0, w, 0);
  gradX.addColorStop(0, 'rgba(255,255,255,0)');
  gradX.addColorStop(0.5, 'rgba(255,255,255,1)');
  gradX.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradX;
  ctx.fillRect(0, 0, w, h);

  ctx.globalCompositeOperation = 'destination-in';
  const gradY = ctx.createLinearGradient(0, 0, 0, h);
  gradY.addColorStop(0, 'rgba(255,255,255,0)');
  gradY.addColorStop(0.25, 'rgba(255,255,255,0.9)');
  gradY.addColorStop(0.75, 'rgba(255,255,255,0.5)');
  gradY.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradY;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Editorial photography backdrop: soft out-of-focus botanical silhouettes, bokeh orbs, and delicate studio light rays.
 */
function StudioAtmosphere({ isOpening = false, palette = null }) {
  const leafGeo = useMemo(() => createLeafGeometry(2.6, 1.05, 0.8), []);
  const glowTex = useMemo(() => createGlowTexture(), []);
  const rayTex = useMemo(() => createSoftRayTexture(), []);

  const silhouettes = [
    { pos: [-4.4, 1.2, -7.8], rot: [0.2, 0.4, 0.35], scale: [1.1, 1.25, 1] },
    { pos: [4.6, 0.9, -8.4], rot: [-0.1, -0.5, -0.32], scale: [1.2, 1.35, 1] },
    { pos: [-2.8, -1.4, -9.2], rot: [0.15, 0.2, 0.22], scale: [1.3, 1.15, 1] },
    { pos: [3.1, -1.1, -8.7], rot: [0.1, -0.3, -0.24], scale: [1.15, 1.25, 1] },
  ];

  const bokehColors = palette?.bokeh || (isOpening ? ['#FAD2DE', '#FFE5C8', '#F2B8C8', '#FCE4D2'] : ['#FFF0D8', '#F6C2CE', '#FCE6E0', '#E8C696']);
  const bokehOrbs = [
    { pos: [-3.2, 2.1, -6.5], scale: 2.0, opacity: isOpening ? 0.24 : 0.34, color: bokehColors[0] },
    { pos: [3.5, 1.8, -7.2], scale: 2.4, opacity: isOpening ? 0.22 : 0.32, color: bokehColors[1] },
    { pos: [-1.8, -1.9, -6.8], scale: 1.8, opacity: isOpening ? 0.18 : 0.28, color: bokehColors[2 % bokehColors.length] },
    { pos: [2.2, -1.5, -7.5], scale: 2.2, opacity: isOpening ? 0.2 : 0.3, color: bokehColors[0] },
  ];

  const silhouetteColor = palette?.silhouette || (isOpening ? '#D18FA2' : '#C28294');
  const rayColor = palette?.ray || (isOpening ? '#FFF2E6' : '#FFF2E2');

  return (
    <group>
      {/* Out-of-focus botanical leaf silhouettes */}
      {silhouettes.map((s, idx) => (
        <mesh key={`sil-${idx}`} geometry={leafGeo} position={s.pos} rotation={s.rot} scale={s.scale}>
          <meshBasicMaterial
            color={silhouetteColor}
            transparent
            opacity={isOpening ? 0.24 : 0.26}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* Soft lens bokeh orbs */}
      {bokehOrbs.map((b, idx) => (
        <mesh key={`bokeh-${idx}`} position={b.pos} scale={[b.scale, b.scale, 1]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            map={glowTex}
            color={b.color}
            transparent
            opacity={b.opacity}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* Delicate soft-feathered diagonal studio light rays */}
      <mesh position={[-1.6, 2.6, -5.8]} rotation={[0, 0, -0.48]}>
        <planeGeometry args={[2.6, 12]} />
        <meshBasicMaterial
          map={rayTex}
          color={rayColor}
          transparent
          opacity={isOpening ? 0.14 : 0.08}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[1.4, 2.8, -6.2]} rotation={[0, 0, -0.35]}>
        <planeGeometry args={[3.2, 12.5]} />
        <meshBasicMaterial
          map={rayTex}
          color="#FFF0DC"
          transparent
          opacity={isOpening ? 0.11 : 0.06}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

export function ExperienceScene({
  phase,
  bouquetIndex,
  isDissolving,
  ribbonSweep,
  reducedMotion,
  isMobile,
}) {
  const { camera } = useThree();
  const formationRef = useRef(0);
  const targetLookAt = useRef(new THREE.Vector3(0, 0.25, 0));
  const currentLookAt = useRef(new THREE.Vector3(0, 0.25, 0));
  const desiredCamPos = useRef(new THREE.Vector3(0, 0.8, 5.4));

  // Opening ranunculus formation + 100mm macro approach (zero React re-renders via formationRef)
  useEffect(() => {
    if (phase !== 'opening') return;
    formationRef.current = 0;
    const obj = { val: 0 };
    const tween = gsap.to(obj, {
      val: 1,
      duration: reducedMotion ? 0.6 : 3.8,
      ease: 'power2.out',
      onUpdate: () => {
        formationRef.current = obj.val;
      },
    });

    desiredCamPos.current.set(0, 0.72, 5.5);
    gsap.to(desiredCamPos.current, {
      x: 0,
      y: 0.45,
      z: 2.35,
      duration: reducedMotion ? 0.6 : 4.5,
      ease: 'power1.inOut',
    });
    targetLookAt.current.set(0, 0.12, 0);

    return () => tween.kill();
  }, [phase, reducedMotion]);

  // Macro dive straight through the layered ranunculus petals
  useEffect(() => {
    if (phase !== 'dive') return;
    gsap.to(desiredCamPos.current, {
      x: 0,
      y: 0.14,
      z: -1.8,
      duration: reducedMotion ? 0.5 : 1.75,
      ease: 'power2.in',
    });
    targetLookAt.current.set(0, 0.1, -4.0);
  }, [phase, reducedMotion]);

  // 85mm Portrait-style bouquet focus
  useEffect(() => {
    if (phase !== 'bouquet') return;
    const b = BOUQUETS[bouquetIndex] || BOUQUETS[0];
    gsap.to(desiredCamPos.current, {
      x: b.cameraPos[0],
      y: b.cameraPos[1],
      z: b.cameraPos[2] + 0.55,
      duration: reducedMotion ? 0.4 : 1.6,
      ease: 'power3.out',
    });
    gsap.to(targetLookAt.current, {
      x: b.cameraTarget[0],
      y: b.cameraTarget[1],
      z: b.cameraTarget[2],
      duration: reducedMotion ? 0.4 : 1.6,
      ease: 'power3.out',
    });
  }, [phase, bouquetIndex, reducedMotion]);

  // Finale pull-back for 6-bouquet collection gallery
  useEffect(() => {
    if (phase === 'finale_explosion') {
      desiredCamPos.current.set(0, 0.4, 2.8);
      gsap.to(desiredCamPos.current, {
        x: 0,
        y: 0.75,
        z: isMobile ? 9.2 : 7.6,
        duration: reducedMotion ? 0.6 : 3.0,
        ease: 'power2.out',
      });
      targetLookAt.current.set(0, 0.05, 0);
    } else if (phase === 'finale_message') {
      gsap.to(desiredCamPos.current, {
        x: 0,
        y: 0.45,
        z: isMobile ? 9.6 : 8.1,
        duration: reducedMotion ? 0.5 : 2.4,
        ease: 'power2.inOut',
      });
      targetLookAt.current.set(0, 0.05, 0);
    }
  }, [phase, reducedMotion, isMobile]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const lerpFactor = 1 - Math.exp(-delta * 4.2);

    const breathX = reducedMotion ? 0 : Math.sin(t * 0.42) * 0.055;
    const breathY = reducedMotion ? 0 : Math.cos(t * 0.33) * 0.035;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, desiredCamPos.current.x + breathX, lerpFactor);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, desiredCamPos.current.y + breathY, lerpFactor);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, desiredCamPos.current.z, lerpFactor);

    currentLookAt.current.lerp(targetLookAt.current, lerpFactor);
    camera.lookAt(currentLookAt.current);
  });

  const activeBouquet = BOUQUETS[bouquetIndex] || BOUQUETS[0];

  const petalMode =
    phase === 'opening'
      ? 'universe'
      : phase === 'dive'
        ? 'tunnel'
        : phase === 'bouquet'
          ? isDissolving
            ? 'storm'
            : 'universe'
          : phase === 'finale_explosion'
            ? 'finaleExplosion'
            : 'finaleSettle';

  const ribbonMode =
    phase === 'opening' || phase === 'dive'
      ? 'hidden'
      : phase === 'finale_explosion' || phase === 'finale_message'
        ? 'finale'
        : ribbonSweep
          ? 'sweep'
          : 'orbit';

  const isLightFinale = phase === 'finale_message' || phase === 'finale_explosion';
  const isOpening = phase === 'opening' || phase === 'dive';
  const isTulipDark = phase === 'bouquet' && activeBouquet.type === 'lavender_tulips';
  const fogColor = isLightFinale ? '#F7E3E7' : isOpening ? '#0D2423' : activeBouquet.palette.fog;
  const envBgColor = isLightFinale ? '#F6E5E8' : isOpening ? '#1B3F3D' : activeBouquet.palette.envBg;

  return (
    <>
      <fog attach="fog" args={[fogColor, 6.8, 18.5]} />

      {/* Studio Softbox IBL Environment calibrated for rich saturated floral colors */}
      <Environment resolution={128}>
        <color attach="background" args={[envBgColor]} />
        <Lightformer
          form="rect"
          intensity={1.55}
          color="#FFF7EE"
          scale={[10, 6, 1]}
          position={[0, 6, 2]}
          rotation={[Math.PI / 2.3, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#FFDCE6"
          scale={[7, 7, 1]}
          position={[-6, 2, 1]}
          rotation={[0, Math.PI / 2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.15}
          color="#FFEED4"
          scale={[6, 7, 1]}
          position={[6, 3, -3]}
          rotation={[0, -Math.PI / 1.5, 0]}
        />
      </Environment>

      {/* Calibrated Editorial Studio Lighting (warm highlights, natural shadows, no wash-out) */}
      <ambientLight intensity={0.48} color="#FFF4EE" />
      <hemisphereLight
        intensity={0.5}
        color="#FFF8F3"
        groundColor={isLightFinale ? '#D9B2BC' : isOpening ? '#0E2423' : activeBouquet.palette.shadow}
      />
      <directionalLight
        position={[3.8, 5.8, 4.2]}
        intensity={1.32}
        color="#FFF0DC"
        castShadow={!isMobile}
        shadow-mapSize-width={isMobile ? 512 : 1024}
        shadow-mapSize-height={isMobile ? 512 : 1024}
        shadow-camera-near={1}
        shadow-camera-far={16}
        shadow-bias={-0.001}
        shadow-normalBias={0.02}
      />
      <directionalLight
        position={[-4.5, 2.8, -3.5]}
        intensity={isTulipDark ? 1.28 : 0.9}
        color={isTulipDark ? '#DEC8FF' : '#F7C4D5'}
      />
      <pointLight
        position={[0, 2.2, 2.6]}
        intensity={isTulipDark ? 0.72 : 0.55}
        color={isTulipDark ? '#F2E4FF' : '#FFE4C2'}
        distance={9}
      />

      {!isLightFinale && <StudioAtmosphere isOpening={isOpening} palette={phase === 'bouquet' ? activeBouquet.palette : null} />}

      {/* Instanced 3D Petals */}
      <InstancedPetals
        count={isMobile ? 420 : 720}
        mode={petalMode}
        stormActive={isDissolving}
        accentColor={phase === 'bouquet' ? activeBouquet.palette.primary : null}
        reducedMotion={reducedMotion}
      />

      {/* Ambient Atmospheric Dust / Pollen */}
      <PollenParticles
        count={isMobile ? 70 : 120}
        color={phase === 'bouquet' ? activeBouquet.palette.pollen : '#F8D49A'}
        spread={5.5}
        size={0.055}
        reducedMotion={reducedMotion}
      />

      {/* Opening Scene Centerpiece Ranunculus */}
      {isOpening && (
        <RanunculusFlower
          position={[0, 0.1, 0]}
          rotation={[0.35, 0, 0]}
          scale={1.85}
          formationRef={formationRef}
          glowCenter
        />
      )}

      {/* Six Bouquet Experience + Grounded Studio Contact Shadow (frames=1 avoids per-frame re-render lag) */}
      {phase === 'bouquet' && (
        <>
          <Bouquet3D
            key={activeBouquet.id}
            bouquet={activeBouquet}
            isDissolving={isDissolving}
            reducedMotion={reducedMotion}
          />
          <ContactShadows
            position={[0, -1.28, 0]}
            opacity={activeBouquet.lightBg ? 0.28 : 0.42}
            scale={5.5}
            blur={2.8}
            far={2.6}
            frames={1}
            resolution={256}
            color={activeBouquet.palette.shadow}
          />
        </>
      )}

      {/* Flowing 3D Silk Ribbon */}
      <SilkRibbon
        color={phase === 'bouquet' ? activeBouquet.palette.ribbon : '#E8C595'}
        mode={ribbonMode}
        reducedMotion={reducedMotion}
      />

      {/* Finale Six-Bouquet Luxury Collection Gallery */}
      {(phase === 'finale_explosion' || phase === 'finale_message') && (
        <FinaleCollectionGallery reducedMotion={reducedMotion} isMobile={isMobile} />
      )}
    </>
  );
}
