import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, RotateCcw, Sparkles } from 'lucide-react';
import { BOUQUETS, FINALE_LINES } from '../data/bouquets';

export function EditorialOverlay({
  phase,
  bouquetIndex,
  isDissolving,
  isMuted,
  onToggleMute,
  onNext,
  onSelectBouquet,
  onReplay,
}) {
  const [finaleStep, setFinaleStep] = useState(0);

  useEffect(() => {
    if (phase !== 'finale_message') {
      setFinaleStep(0);
      return;
    }

    const t1 = setTimeout(() => setFinaleStep(1), 2400);
    const t2 = setTimeout(() => setFinaleStep(2), 5200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [phase]);

  const activeBouquet = BOUQUETS[bouquetIndex] || BOUQUETS[0];
  const isLightFinale = phase === 'finale_message' || phase === 'finale_explosion';
  const isLightBackdrop = isLightFinale || (phase === 'bouquet' && activeBouquet.lightBg);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-6 sm:p-10 md:p-12">
      {/* Top Bar: Luxury editorial label + Audio Mute/Unmute */}
      <div className="flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
          className="flex items-center gap-2.5"
        >
          <Sparkles className={`h-3.5 w-3.5 ${isLightBackdrop ? 'text-[#9C6A44]' : 'text-[#E8C696]'}`} />
          <span
            className={`font-sans text-[10px] sm:text-xs uppercase tracking-[0.34em] transition-colors duration-700 ${
              isLightBackdrop ? 'text-[#5A3240]/90' : 'text-[#EFE4DA]/80'
            }`}
          >
            For Mom — With Endless Love
          </span>
        </motion.div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleMute();
          }}
          aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
          className={`pointer-events-auto flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium tracking-wider backdrop-blur-md transition-all duration-300 hover:scale-105 active:scale-95 ${
            isLightBackdrop
              ? 'border border-[#B88968]/45 bg-[#FFF9F6]/70 text-[#522C39] hover:bg-[#FFF9F6]/90'
              : 'border border-[#E8C696]/35 bg-[#0F2423]/60 text-[#FAF3EC] hover:bg-[#163331]/80'
          }`}
        >
          {isMuted ? (
            <>
              <VolumeX className="h-3.5 w-3.5 text-[#E88396]" />
              <span className="hidden sm:inline">Sound Off</span>
            </>
          ) : (
            <>
              <Volume2 className="h-3.5 w-3.5 text-[#E8C696]" />
              <span className="hidden sm:inline">Sound On</span>
            </>
          )}
        </button>
      </div>

      {/* Center Editorial Content */}
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <AnimatePresence mode="wait">
          {/* OPENING SCENE */}
          {phase === 'opening' && (
            <motion.div
              key="opening-title"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.06, filter: 'blur(8px)' }}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
              className="mt-48 sm:mt-56 flex flex-col items-center"
            >
              <span className="mb-1.5 font-sans text-[10px] sm:text-xs uppercase tracking-[0.38em] text-[#E8C696]/90">
                Haute Floral Atelier
              </span>
              <p className="font-editorial text-xl sm:text-2xl italic tracking-wide text-[#F6CFD8] drop-shadow-md">
                A quiet universe of petals, blooming just for you
              </p>
            </motion.div>
          )}

          {/* FINALE STEP TWO — THE MESSAGE (Warm Blush & Champagne Environment) */}
          {phase === 'finale_message' && (
            <motion.div
              key="finale-msg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.5 }}
              className="flex max-w-4xl flex-col items-center px-4"
            >
              <AnimatePresence mode="wait">
                {finaleStep === 0 && (
                  <motion.p
                    key="line-1"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                    className="font-editorial text-2xl sm:text-4xl md:text-5xl font-light italic leading-relaxed text-[#5D2938] text-glow-soft"
                  >
                    {FINALE_LINES[0]}
                  </motion.p>
                )}

                {finaleStep === 1 && (
                  <motion.p
                    key="line-2"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 1.3, ease: 'easeOut' }}
                    className="font-editorial text-2xl sm:text-4xl md:text-5xl font-light italic leading-relaxed text-[#5D2938] text-glow-soft"
                  >
                    {FINALE_LINES[1]}
                  </motion.p>
                )}

                {finaleStep === 2 && (
                  <motion.div
                    key="love-mom"
                    initial={{ opacity: 0, scale: 0.9, y: 18 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
                    className="flex flex-col items-center rounded-3xl bg-[#FFF8F5]/55 px-8 py-7 backdrop-blur-md border border-[#E8C595]/40 shadow-lg"
                  >
                    <span className="mb-2 font-sans text-[10px] sm:text-xs uppercase tracking-[0.38em] text-[#8E5365]">
                      The Complete Six-Bouquet Collection
                    </span>
                    <p className="mb-4 font-editorial text-lg sm:text-2xl italic text-[#6D3244] text-glow-soft">
                      {FINALE_LINES[1]}
                    </p>
                    <h1 className="font-monumental text-5xl sm:text-7xl md:text-8xl font-semibold tracking-[0.06em] leading-[1.06] text-[#6E233A] text-glow-gold">
                      LOVE UUUU
                      <br />
                      MOMMMM !!!
                    </h1>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 1.6, duration: 1.2 }}
                      className="mt-8"
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onReplay();
                        }}
                        className="glass-pill pointer-events-auto flex items-center gap-2.5 rounded-full px-6 py-2.5 text-xs uppercase tracking-[0.22em] text-[#6A3C49] transition-all duration-300 hover:scale-105 hover:bg-white/80 active:scale-95"
                      >
                        <RotateCcw className="h-3.5 w-3.5 text-[#C9966B]" />
                        Experience Again
                      </button>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Area: Bouquet Editorial Caption OR Opening Prompt */}
      <div className="flex flex-col items-center pb-2 sm:pb-4">
        <AnimatePresence mode="wait">
          {phase === 'opening' && (
            <motion.button
              key="touch-magic"
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onNext();
              }}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ delay: 1.2, duration: 1.1 }}
              className="pointer-events-auto group flex items-center gap-3 rounded-full border border-[#E8C696]/40 bg-[#0F2423]/70 px-7 py-3 backdrop-blur-md transition-all duration-500 hover:scale-105 hover:bg-[#163331]/90 active:scale-95 shadow-sm"
            >
              <span className="h-2 w-2 rounded-full bg-[#E88396] animate-pulse" />
              <span className="font-editorial text-lg sm:text-xl italic tracking-wider text-[#FAF3EC]">
                Touch the magic.
              </span>
            </motion.button>
          )}

          {phase === 'bouquet' && !isDissolving && (
            <motion.div
              key={`bouquet-info-${activeBouquet.id}`}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="flex max-w-xl flex-col items-center text-center"
            >
              {/* 6 Interactive Bouquet Collection Pills */}
              <div className="pointer-events-auto mb-3.5 flex items-center gap-2">
                {BOUQUETS.map((b, idx) => (
                  <button
                    key={b.id}
                    type="button"
                    aria-label={`View ${b.title}`}
                    title={b.title}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectBouquet?.(idx);
                    }}
                    className={`rounded-full px-2.5 py-0.5 font-sans text-[10px] tracking-[0.18em] transition-all duration-400 ${
                      idx === bouquetIndex
                        ? isLightBackdrop
                          ? 'bg-[#6E233A] text-[#FFF8F5] shadow-sm scale-105'
                          : 'bg-[#E8C696] text-[#172826] shadow-sm scale-105'
                        : isLightBackdrop
                          ? 'bg-[#FFF9F6]/65 text-[#5C303E]/80 border border-[#C9A477]/35 hover:bg-[#FFF9F6]/90'
                          : 'bg-[#0F2423]/60 text-[#FAF3EC]/80 border border-[#E8C696]/30 hover:bg-[#163331]/85'
                    }`}
                  >
                    0{idx + 1}
                  </button>
                ))}
              </div>

              <span
                className={`font-sans text-[10px] sm:text-xs uppercase tracking-[0.34em] ${
                  isLightBackdrop ? 'text-[#7A4454]' : 'text-[#E8C696]'
                }`}
              >
                {activeBouquet.subtitle}
              </span>
              <h2
                className={`mt-1 font-editorial text-3xl sm:text-4xl md:text-5xl font-medium tracking-wide ${
                  isLightBackdrop ? 'text-[#441E2B] text-glow-soft' : 'text-[#FAF3EC] drop-shadow-md'
                }`}
              >
                {activeBouquet.title}
              </h2>
              <p
                className={`mt-2 max-w-md font-editorial text-lg sm:text-xl italic leading-snug ${
                  isLightBackdrop ? 'text-[#5C303E]/95 text-glow-soft' : 'text-[#F6CFD8]/90'
                }`}
              >
                “{activeBouquet.message}”
              </p>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onNext();
                }}
                className={`mt-4 pointer-events-auto font-sans text-[10px] sm:text-[11px] uppercase tracking-[0.28em] transition-opacity ${
                  isLightBackdrop
                    ? 'text-[#6A3A48]/85 hover:text-[#441E2B]'
                    : 'text-[#E8C696]/80 hover:text-[#FAF3EC]'
                }`}
              >
                Click, tap, or scroll for next bloom →
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
