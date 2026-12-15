import React, { useState, useEffect, useCallback, useRef, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { ExperienceScene } from './three/ExperienceScene';
import { EditorialOverlay } from './components/EditorialOverlay';
import { BOUQUETS } from './data/bouquets';
import { soundEngine } from './audio/soundEngine';

function LoadingFallback() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FAF2EE] text-[#5D3340]">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#E8C595] border-t-[#B54E6E]" />
      <p className="mt-4 font-editorial text-xl italic tracking-wide">
        Gathering petals for Mom...
      </p>
    </div>
  );
}

export default function App() {
  const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const initialPhase = params?.get('phase') || 'opening';
  const initialBouquet = Number(params?.get('bouquet') || 0);

  const [phase, setPhase] = useState(initialPhase);
  const [bouquetIndex, setBouquetIndex] = useState(Number.isFinite(initialBouquet) ? initialBouquet : 0);
  const [isDissolving, setIsDissolving] = useState(false);
  const [ribbonSweep, setRibbonSweep] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const isTransitioningRef = useRef(false);
  const scrollCooldownRef = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);

    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => {
      mq.removeEventListener('change', handler);
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  useEffect(() => {
    if (phase !== 'bouquet') {
      setRibbonSweep(false);
      return;
    }
    const interval = setInterval(() => {
      setRibbonSweep(true);
      setTimeout(() => setRibbonSweep(false), 2600);
    }, 8500);
    return () => clearInterval(interval);
  }, [phase]);

  const handleToggleMute = useCallback(() => {
    const muted = soundEngine.toggleMute();
    setIsMuted(muted);
  }, []);

  const advanceExperience = useCallback(() => {
    soundEngine.init();
    if (isTransitioningRef.current) return;

    if (phase === 'opening') {
      isTransitioningRef.current = true;
      soundEngine.playPetalWhoosh(1.8);
      soundEngine.playSparkle(0);
      setPhase('dive');

      setTimeout(() => {
        setBouquetIndex(0);
        setPhase('bouquet');
        soundEngine.playTransition(1);
        isTransitioningRef.current = false;
      }, 1750);
      return;
    }

    if (phase === 'bouquet') {
      isTransitioningRef.current = true;
      setIsDissolving(true);
      soundEngine.playPetalWhoosh(1.4);

      setTimeout(() => {
        setIsDissolving(false);
        if (bouquetIndex < BOUQUETS.length - 1) {
          const nextIdx = bouquetIndex + 1;
          setBouquetIndex(nextIdx);
          soundEngine.playTransition(nextIdx + 1);
          setTimeout(() => {
            isTransitioningRef.current = false;
          }, 700);
        } else {
          setPhase('finale_explosion');
          soundEngine.playFinale();
          setTimeout(() => {
            setPhase('finale_message');
            isTransitioningRef.current = false;
          }, 4200);
        }
      }, 1050);
    }
  }, [phase, bouquetIndex]);

  const handleSelectBouquet = useCallback(
    (idx) => {
      soundEngine.init();
      if (isTransitioningRef.current) return;
      if (idx === bouquetIndex && phase === 'bouquet') return;
      isTransitioningRef.current = true;
      setIsDissolving(true);
      soundEngine.playPetalWhoosh(1.1);

      setTimeout(() => {
        setIsDissolving(false);
        setBouquetIndex(idx);
        setPhase('bouquet');
        soundEngine.playTransition(idx + 1);
        setTimeout(() => {
          isTransitioningRef.current = false;
        }, 600);
      }, 650);
    },
    [bouquetIndex, phase]
  );

  const handleReplay = useCallback(() => {
    soundEngine.playSparkle(2);
    setIsDissolving(false);
    setBouquetIndex(0);
    setPhase('opening');
    isTransitioningRef.current = false;
  }, []);

  useEffect(() => {
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) < 18) return;
      const now = Date.now();
      if (now - scrollCooldownRef.current < 1100) return;
      scrollCooldownRef.current = now;
      if (phase === 'opening' || phase === 'bouquet') {
        advanceExperience();
      }
    };

    let touchStartY = 0;
    const onTouchStart = (e) => {
      touchStartY = e.touches[0].clientY;
    };
    const onTouchEnd = (e) => {
      const dy = touchStartY - e.changedTouches[0].clientY;
      if (Math.abs(dy) > 35) {
        const now = Date.now();
        if (now - scrollCooldownRef.current < 900) return;
        scrollCooldownRef.current = now;
        if (phase === 'opening' || phase === 'bouquet') {
          advanceExperience();
        }
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [phase, advanceExperience]);

  const activeBg =
    phase === 'bouquet'
      ? BOUQUETS[bouquetIndex]?.palette
      : { bgTop: '#173B39', bgBottom: '#0A1D1C' };

  const bgStyle =
    phase === 'finale_message' || phase === 'finale_explosion'
      ? 'radial-gradient(circle at 50% 42%, #FFF8F5 0%, #F8E0E6 52%, #EFC8D2 100%)'
      : phase === 'opening' || phase === 'dive'
        ? 'radial-gradient(circle at 50% 38%, #1B4442 0%, #0E2726 55%, #071615 100%)'
        : `radial-gradient(circle at 50% 35%, ${activeBg.bgTop} 0%, ${activeBg.bgBottom} 100%)`;

  return (
    <main
      onClick={() => {
        if (phase === 'opening' || phase === 'bouquet') {
          advanceExperience();
        }
      }}
      className="relative h-screen w-screen overflow-hidden cursor-pointer transition-all duration-1000"
      style={{ background: bgStyle }}
    >
      <Suspense fallback={<LoadingFallback />}>
        <Canvas
          shadows={!isMobile}
          dpr={isMobile ? [1, 1.25] : [1, 1.75]}
          camera={{ position: [0, 0.8, 5.4], fov: 35, near: 0.1, far: 40 }}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 0.96,
          }}
        >
          <ExperienceScene
            phase={phase}
            bouquetIndex={bouquetIndex}
            isDissolving={isDissolving}
            ribbonSweep={ribbonSweep}
            reducedMotion={reducedMotion}
            isMobile={isMobile}
          />
        </Canvas>
      </Suspense>

      <EditorialOverlay
        phase={phase}
        bouquetIndex={bouquetIndex}
        isDissolving={isDissolving}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onNext={advanceExperience}
        onSelectBouquet={handleSelectBouquet}
        onReplay={handleReplay}
      />
    </main>
  );
}
