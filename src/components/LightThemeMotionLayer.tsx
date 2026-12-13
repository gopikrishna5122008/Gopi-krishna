import type { ReactNode } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import {
  AudioLines,
  Clapperboard,
  Film,
  Play,
  Scissors,
  Sparkles,
  Video,
} from 'lucide-react';
import type { ThemeMode } from '../hooks/useTheme';

interface LightThemeMotionLayerProps {
  theme: ThemeMode;
}

interface ExtrudedSymbolCardProps {
  children: ReactNode;
  backDepthColor?: string;
  midDepthColor?: string;
  frontSurfaceClass?: string;
  sizeClass?: string;
  radiusClass?: string;
}

/**
 * Multi-plane CSS 3D extruded badge so X/Y rotation exposes physical bevel thickness
 * and floating symbol parallax along the Z axis.
 */
function ExtrudedSymbolCard({
  children,
  backDepthColor = 'rgba(180, 83, 9, 0.24)',
  midDepthColor = 'rgba(217, 119, 6, 0.16)',
  frontSurfaceClass = 'border-amber-700/30 bg-white/80',
  sizeClass = 'h-16 w-16 sm:h-20 sm:w-20',
  radiusClass = 'rounded-2xl',
}: ExtrudedSymbolCardProps) {
  return (
    <div className={`relative ${sizeClass}`} style={{ transformStyle: 'preserve-3d' }}>
      {/* Rear extrusion plane */}
      <div
        className={`absolute inset-0 ${radiusClass} border border-amber-800/20`}
        style={{
          backgroundColor: backDepthColor,
          transform: 'translateZ(-12px)',
        }}
      />
      {/* Mid extrusion plane */}
      <div
        className={`absolute inset-0 ${radiusClass} border border-amber-700/20`}
        style={{
          backgroundColor: midDepthColor,
          transform: 'translateZ(-6px)',
        }}
      />
      {/* Frosted studio front bevel */}
      <div
        className={`absolute inset-0 flex items-center justify-center ${radiusClass} border shadow-[0_14px_28px_-12px_rgba(180,83,9,0.28)] ${frontSurfaceClass}`}
        style={{ transform: 'translateZ(0px)' }}
      />
      {/* Elevated foreground symbol floating in front of the bevel */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{ transform: 'translateZ(14px)' }}
      >
        {children}
      </div>
    </div>
  );
}

interface ScrollParallax3DProps {
  scrollProgress: MotionValue<number>;
  yRange: [number, number];
  rotateRange?: [number, number];
  className: string;
  children: ReactNode;
}

function ScrollParallax3D({
  scrollProgress,
  yRange,
  rotateRange = [0, 0],
  className,
  children,
}: ScrollParallax3DProps) {
  const y = useTransform(scrollProgress, [0, 1], yRange);
  const rotateZ = useTransform(scrollProgress, [0, 1], rotateRange);

  return (
    <motion.div
      style={{ y, rotateZ, perspective: 950 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * 3D Symbol Motion Graphics & Studio Atmosphere strictly for Light Theme.
 * Uses GPU-composited 3D transforms & opacity, and respects prefers-reduced-motion.
 */
export default function LightThemeMotionLayer({ theme }: LightThemeMotionLayerProps) {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    mass: 0.4,
  });

  if (theme !== 'light') {
    return null;
  }

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[5] overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Subtle Drifting Warm Studio Amber & Champagne Glows */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={
          prefersReducedMotion
            ? { opacity: 0.55 }
            : {
                opacity: [0.45, 0.72, 0.45],
                x: [0, 32, -16, 0],
                y: [0, 20, -12, 0],
                scale: [1, 1.06, 0.97, 1],
              }
        }
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-28 -right-24 h-[440px] w-[440px] rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.18)_0%,rgba(251,191,36,0.06)_45%,transparent_72%)]"
      />

      <motion.div
        initial={{ opacity: 0 }}
        animate={
          prefersReducedMotion
            ? { opacity: 0.45 }
            : {
                opacity: [0.4, 0.65, 0.4],
                x: [0, -28, 18, 0],
                y: [0, -22, 16, 0],
                scale: [1, 1.07, 0.96, 1],
              }
        }
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[40%] -left-28 h-[400px] w-[400px] rounded-full bg-[radial-gradient(circle,rgba(217,119,6,0.13)_0%,rgba(168,85,247,0.06)_50%,transparent_74%)]"
      />

      {/* 1. Top-Right 3D Extruded Play Triangle Prism with Orbiting Ring */}
      <ScrollParallax3D
        scrollProgress={smoothScroll}
        yRange={[0, 75]}
        rotateRange={[0, 12]}
        className="absolute top-20 right-[3%] sm:top-24 sm:right-[5%]"
      >
        <motion.div
          animate={
            prefersReducedMotion
              ? { rotateX: 14, rotateY: -22, rotateZ: -4 }
              : {
                  rotateX: [12, -16, 14, 12],
                  rotateY: [-24, 22, -18, -24],
                  rotateZ: [-5, 6, -4, -5],
                  y: [0, -10, 4, 0],
                }
          }
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative"
        >
          <ExtrudedSymbolCard sizeClass="h-14 w-14 sm:h-20 sm:w-20" radiusClass="rounded-2xl">
            <Play
              className="ml-0.5 h-6 w-6 fill-amber-600/85 text-amber-700 sm:h-8 sm:w-8"
              strokeWidth={1.8}
            />
          </ExtrudedSymbolCard>

          {/* Tilted 3D Orbital Halo */}
          <div
            className="pointer-events-none absolute -inset-3 rounded-full border border-dashed border-amber-700/35"
            style={{ transform: 'rotateX(68deg) translateZ(4px)' }}
          />
        </motion.div>

        {/* Ground Shadow Pulse */}
        <div className="mx-auto mt-3 h-2.5 w-12 rounded-full bg-[radial-gradient(ellipse,rgba(146,64,14,0.22)_0%,transparent_70%)] sm:w-16" />
      </ScrollParallax3D>

      {/* 2. Upper-Left 3D Keyframe Diamond Sculpture (CapCut Keyframe Symbol) */}
      <ScrollParallax3D
        scrollProgress={smoothScroll}
        yRange={[0, -55]}
        rotateRange={[0, -18]}
        className="absolute top-28 left-[3%] hidden sm:block lg:left-[4%]"
      >
        <motion.div
          animate={
            prefersReducedMotion
              ? { rotateX: 20, rotateY: 26, rotateZ: 45 }
              : {
                  rotateX: [18, -22, 20, 18],
                  rotateY: [0, 180, 360],
                  rotateZ: [45, 45, 45],
                  y: [0, 12, -6, 0],
                }
          }
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative h-12 w-12 lg:h-14 lg:w-14"
        >
          {/* Extruded Keyframe Diamond Slices */}
          <div
            className="absolute inset-0 rounded-lg border border-amber-700/35 bg-amber-600/20"
            style={{ transform: 'translateZ(-10px)' }}
          />
          <div
            className="absolute inset-0 rounded-lg border border-amber-600/35 bg-amber-500/20"
            style={{ transform: 'translateZ(-5px)' }}
          />
          <div
            className="absolute inset-0 flex items-center justify-center rounded-lg border border-amber-700/45 bg-white/85 shadow-[0_10px_22px_-10px_rgba(180,83,9,0.3)]"
            style={{ transform: 'translateZ(0px)' }}
          >
            <div className="h-4 w-4 rounded-[3px] border border-amber-600/50 bg-amber-500/30" />
          </div>
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ transform: 'translateZ(12px) rotate(-45deg)' }}
          >
            <Sparkles className="h-4 w-4 text-amber-700" strokeWidth={2} />
          </div>
        </motion.div>
      </ScrollParallax3D>

      {/* 3. Multi-Depth 3D Viewfinder & Cinema Aperture Rings (Mid-Upper Right) */}
      <ScrollParallax3D
        scrollProgress={smoothScroll}
        yRange={[10, -90]}
        className="absolute top-[28%] right-[2%] hidden md:block lg:right-[3%]"
      >
        <motion.div
          animate={
            prefersReducedMotion
              ? { rotateX: 28, rotateY: -20 }
              : {
                  rotateX: [26, 36, 20, 26],
                  rotateY: [-22, -10, -28, -22],
                }
          }
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative h-44 w-44 lg:h-52 lg:w-52"
        >
          {/* Deep outer dashed ring */}
          <motion.svg
            viewBox="0 0 220 220"
            animate={prefersReducedMotion ? undefined : { rotate: 360 }}
            transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
            style={{ transform: 'translateZ(-16px)' }}
            className="absolute inset-0 h-full w-full text-amber-800/25"
            fill="none"
          >
            <circle cx="110" cy="110" r="100" stroke="currentColor" strokeWidth="1.25" strokeDasharray="6 9" />
            <path d="M110 4V20M110 200V216M4 110H20M200 110H216" stroke="currentColor" strokeWidth="1.4" />
          </motion.svg>

          {/* Mid-plane counter-rotating ring */}
          <motion.svg
            viewBox="0 0 220 220"
            animate={prefersReducedMotion ? undefined : { rotate: -360 }}
            transition={{ duration: 34, repeat: Infinity, ease: 'linear' }}
            style={{ transform: 'translateZ(0px)' }}
            className="absolute inset-0 h-full w-full text-amber-700/30"
            fill="none"
          >
            <circle cx="110" cy="110" r="72" stroke="currentColor" strokeWidth="1.4" strokeDasharray="24 14" />
          </motion.svg>

          {/* Floating center 3D camera lens core */}
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ transform: 'translateZ(18px)' }}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-amber-700/35 bg-white/80 shadow-md">
              <Film className="h-5 w-5 text-amber-700" strokeWidth={1.8} />
            </div>
          </div>
        </motion.div>
      </ScrollParallax3D>

      {/* 4. Mid-Left 3D Sculpted Clapperboard Symbol */}
      <ScrollParallax3D
        scrollProgress={smoothScroll}
        yRange={[40, -65]}
        rotateRange={[-6, 10]}
        className="absolute top-[47%] left-[2.5%] sm:left-[4%]"
      >
        <motion.div
          animate={
            prefersReducedMotion
              ? { rotateX: -12, rotateY: 22 }
              : {
                  rotateX: [-12, 16, -10, -12],
                  rotateY: [20, -18, 24, 20],
                  y: [0, -9, 6, 0],
                }
          }
          transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformStyle: 'preserve-3d' }}
        >
          <ExtrudedSymbolCard
            sizeClass="h-14 w-14 sm:h-18 sm:w-18"
            radiusClass="rounded-2xl"
            backDepthColor="rgba(126, 34, 206, 0.16)"
            midDepthColor="rgba(180, 83, 9, 0.16)"
            frontSurfaceClass="border-zinc-900/15 bg-white/80"
          >
            <Clapperboard className="h-6 w-6 text-zinc-800 sm:h-7 sm:w-7" strokeWidth={1.75} />
          </ExtrudedSymbolCard>
        </motion.div>
      </ScrollParallax3D>

      {/* 5. Mid-Right 3D Extruded Editing Scissors Emblem */}
      <ScrollParallax3D
        scrollProgress={smoothScroll}
        yRange={[-20, 85]}
        rotateRange={[8, -14]}
        className="absolute top-[63%] right-[3%] hidden sm:block lg:right-[4.5%]"
      >
        <motion.div
          animate={
            prefersReducedMotion
              ? { rotateX: 16, rotateY: -24 }
              : {
                  rotateX: [16, -18, 12, 16],
                  rotateY: [-26, 18, -22, -26],
                  rotateZ: [4, -8, 6, 4],
                  y: [0, 10, -5, 0],
                }
          }
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformStyle: 'preserve-3d' }}
        >
          <ExtrudedSymbolCard sizeClass="h-16 w-16 lg:h-18 lg:w-18" radiusClass="rounded-full">
            <Scissors className="h-6 w-6 text-amber-700 lg:h-7 lg:w-7" strokeWidth={1.8} />
          </ExtrudedSymbolCard>
        </motion.div>
      </ScrollParallax3D>

      {/* 6. Lower-Left 3D Video Camera & Audio Beat Pair */}
      <ScrollParallax3D
        scrollProgress={smoothScroll}
        yRange={[30, -50]}
        rotateRange={[-4, 8]}
        className="absolute bottom-24 left-[3%] hidden md:block lg:left-[5%]"
      >
        <motion.div
          animate={
            prefersReducedMotion
              ? { rotateX: 12, rotateY: 20 }
              : {
                  rotateX: [10, -14, 14, 10],
                  rotateY: [18, -22, 16, 18],
                  y: [0, -8, 5, 0],
                }
          }
          transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative"
        >
          <ExtrudedSymbolCard sizeClass="h-16 w-16" radiusClass="rounded-2xl">
            <Video className="h-6 w-6 text-amber-700" strokeWidth={1.8} />
          </ExtrudedSymbolCard>

          {/* Satellite 3D Audio Waveform Symbol */}
          <motion.div
            animate={prefersReducedMotion ? undefined : { y: [0, -6, 0], rotateZ: [-6, 6, -6] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transform: 'translate3d(44px, -16px, 22px)' }}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-700/35 bg-white/90 shadow-md"
          >
            <AudioLines className="h-4 w-4 text-amber-700" strokeWidth={2} />
          </motion.div>
        </motion.div>
      </ScrollParallax3D>

      {/* Perspective 3D Timeline Track & Gliding CapCut Keyframe Diamonds */}
      {!prefersReducedMotion && (
        <>
          <div className="absolute top-32 right-0 left-0 h-px bg-gradient-to-r from-transparent via-amber-700/18 to-transparent">
            <motion.div
              animate={{ x: ['-10vw', '110vw'] }}
              transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
              className="flex items-center gap-2"
            >
              <span className="h-2.5 w-2.5 -translate-y-1 rotate-45 border border-amber-700/55 bg-amber-500/45 shadow-sm" />
              <span className="h-px w-20 -translate-y-1 bg-gradient-to-r from-amber-700/45 to-transparent" />
            </motion.div>
          </div>

          <div className="absolute top-[66%] right-0 left-0 h-px bg-gradient-to-r from-transparent via-zinc-900/12 to-transparent">
            <motion.div
              animate={{ x: ['110vw', '-10vw'] }}
              transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
              className="flex items-center gap-2"
            >
              <span className="h-px w-24 -translate-y-1 bg-gradient-to-l from-amber-700/40 to-transparent" />
              <span className="h-2.5 w-2.5 -translate-y-1 rotate-45 border border-amber-700/50 bg-amber-500/35 shadow-sm" />
            </motion.div>
          </div>
        </>
      )}
    </div>
  );
}
