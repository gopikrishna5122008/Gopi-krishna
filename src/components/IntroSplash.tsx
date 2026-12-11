import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';
import TypewriterText from './TypewriterText';

interface IntroSplashProps {
  isOpen: boolean;
  onComplete: () => void;
}

const openingQuotes = [
  {
    text: 'Every cut has a heartbeat. Every frame tells a story.',
    sub: 'Edit · Create · Inspire',
  },
  {
    text: 'Raw footage holds the moments; the edit gives them rhythm.',
    sub: 'Edit · Create · Inspire',
  },
  {
    text: 'Precision in every transition, emotion in every frame.',
    sub: 'Edit · Create · Inspire',
  },
];

export default function IntroSplash({ isOpen, onComplete }: IntroSplashProps) {
  const prefersReducedMotion = useReducedMotion();
  const [logoError, setLogoError] = useState(false);
  const [quoteIndex, setQuoteIndex] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setQuoteIndex((prev) => (prev + 1) % openingQuotes.length);
    }
  }, [isOpen]);

  const selectedQuote = useMemo(() => openingQuotes[quoteIndex], [quoteIndex]);

  useEffect(() => {
    if (!isOpen) return;

    if (prefersReducedMotion) {
      onComplete();
      return;
    }

    const timer = window.setTimeout(() => {
      onComplete();
    }, 3900);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onComplete();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onComplete, prefersReducedMotion]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="intro-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050507] px-6 text-center"
          role="dialog"
          aria-modal="true"
          aria-label="Opening studio introduction"
        >
          {/* Ambient radial glow behind emblem */}
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(168,85,247,0.16)_0%,rgba(245,158,11,0.06)_38%,transparent_70%)]"
            aria-hidden="true"
          />

          {/* Skip Intro Action */}
          <button
            type="button"
            onClick={onComplete}
            className="absolute top-5 right-5 inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-zinc-300 transition-colors duration-150 hover:border-white/30 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 sm:top-7 sm:right-8"
          >
            <span>Enter Portfolio</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          {/* Animated Logo & Quote Centerpiece */}
          <div className="relative z-10 flex max-w-lg flex-col items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.82 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex items-center justify-center"
            >
              {/* Soft expanding ring */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: [0.25, 0.6, 0.25], scale: [0.97, 1.04, 0.97] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute -inset-3 rounded-full border border-purple-400/35"
                aria-hidden="true"
              />

              {siteConfig.logoUrl && !logoError ? (
                <img
                  src={siteConfig.logoUrl}
                  alt={`${siteConfig.name} studio logo`}
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="h-40 w-40 rounded-full object-cover shadow-2xl ring-2 ring-white/15 sm:h-48 sm:w-48"
                />
              ) : (
                <div className="flex h-40 w-40 items-center justify-center rounded-full border border-amber-400/40 bg-[#101115] font-display text-4xl font-bold text-amber-400 sm:h-48 sm:w-48">
                  GK
                </div>
              )}
            </motion.div>

            {/* Brand Title honoring lowercase 'krishna' */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="mt-7"
            >
              <p className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {siteConfig.name}
              </p>
              <p className="mt-1.5 text-xs font-medium tracking-widest text-amber-400 uppercase">
                {selectedQuote.sub}
              </p>
            </motion.div>

            {/* Opening Quote with Typing Animation */}
            <motion.blockquote
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 min-h-[3.2rem] text-balance text-sm leading-relaxed text-zinc-300 italic sm:text-base"
            >
              &ldquo;
              <TypewriterText
                key={quoteIndex}
                phrases={[selectedQuote.text]}
                typingSpeed={34}
                startDelayMs={550}
                loop={false}
              />
              &rdquo;
            </motion.blockquote>

            {/* Subtle Timeline Progress Indicator */}
            <div
              className="mt-8 h-0.5 w-48 overflow-hidden rounded-full bg-white/10"
              aria-hidden="true"
            >
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 3.6, ease: 'linear' }}
                style={{ transformOrigin: 'left' }}
                className="h-full w-full bg-gradient-to-r from-purple-400 via-amber-400 to-amber-300"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
