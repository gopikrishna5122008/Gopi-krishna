import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

type BackdropVariant =
  | 'hero'
  | 'about'
  | 'services'
  | 'portfolio'
  | 'why-me'
  | 'contact'
  | 'reviews';

interface SectionBackdropProps {
  variant: BackdropVariant;
}

interface BackdropConfig {
  videoUrl: string;
  startTime: number;
  playbackRate: number;
  videoOpacityClass: string;
  scrimClass: string;
  accentPositionClass: string;
}

const backdropConfigs: Record<BackdropVariant, BackdropConfig> = {
  hero: {
    videoUrl: '/assets/aistudio/Intro_for_person_edit_8489f498.mp4',
    startTime: 4,
    playbackRate: 0.85,
    videoOpacityClass: 'opacity-45',
    scrimClass:
      'bg-gradient-to-b from-[#070709]/72 via-[#070709]/50 to-[#070709]/85',
    accentPositionClass:
      'bg-[radial-gradient(circle_at_75%_25%,rgba(245,158,11,0.14),transparent_65%)]',
  },
  about: {
    videoUrl: '/assets/aistudio/Vibe_function_event__edit_fae1412b.mp4',
    startTime: 10,
    playbackRate: 0.85,
    videoOpacityClass: 'opacity-40',
    scrimClass:
      'bg-gradient-to-b from-[#070709]/76 via-[#070709]/54 to-[#070709]/85',
    accentPositionClass:
      'bg-[radial-gradient(circle_at_20%_35%,rgba(245,158,11,0.12),transparent_65%)]',
  },
  services: {
    videoUrl: '/assets/aistudio/Vibe_cutout_and_speed_ramp_51e3775c.mp4',
    startTime: 1,
    playbackRate: 0.9,
    videoOpacityClass: 'opacity-40',
    scrimClass:
      'bg-gradient-to-b from-[#0A0B0F]/76 via-[#0A0B0F]/56 to-[#0A0B0F]/85',
    accentPositionClass:
      'bg-[radial-gradient(circle_at_70%_20%,rgba(168,85,247,0.12),transparent_65%)]',
  },
  portfolio: {
    videoUrl: '/assets/aistudio/Intro_for_person_edit_8489f498.mp4',
    startTime: 6.5,
    playbackRate: 0.8,
    videoOpacityClass: 'opacity-38',
    scrimClass:
      'bg-gradient-to-b from-[#070709]/80 via-[#070709]/58 to-[#070709]/88',
    accentPositionClass:
      'bg-[radial-gradient(circle_at_35%_30%,rgba(168,85,247,0.13),transparent_68%)]',
  },
  'why-me': {
    videoUrl: '/assets/aistudio/Vibe_function_event__edit_fae1412b.mp4',
    startTime: 24,
    playbackRate: 0.85,
    videoOpacityClass: 'opacity-40',
    scrimClass:
      'bg-gradient-to-b from-[#0A0B0F]/78 via-[#0A0B0F]/56 to-[#0A0B0F]/85',
    accentPositionClass:
      'bg-[radial-gradient(circle_at_15%_50%,rgba(245,158,11,0.12),transparent_68%)]',
  },
  contact: {
    videoUrl: '/assets/aistudio/Vibe_cutout_and_speed_ramp_51e3775c.mp4',
    startTime: 11,
    playbackRate: 0.85,
    videoOpacityClass: 'opacity-40',
    scrimClass:
      'bg-gradient-to-b from-[#070709]/76 via-[#070709]/54 to-[#070709]/85',
    accentPositionClass:
      'bg-[radial-gradient(circle_at_80%_30%,rgba(245,158,11,0.13),transparent_68%)]',
  },
  reviews: {
    videoUrl: '/assets/aistudio/Intro_for_person_edit_8489f498.mp4',
    startTime: 2,
    playbackRate: 0.85,
    videoOpacityClass: 'opacity-40',
    scrimClass:
      'bg-gradient-to-b from-[#0A0B0F]/76 via-[#0A0B0F]/54 to-[#0A0B0F]/85',
    accentPositionClass:
      'bg-[radial-gradient(circle_at_25%_40%,rgba(168,85,247,0.13),transparent_68%)]',
  },
};

/**
 * Android 12–optimized ambient section video backdrop:
 * - Lazy-loads metadata only near viewport so initial load stays fast
 * - Plays strictly while the section is visible on screen (limits active hardware decoders)
 * - Uses clean gradient veils instead of CSS blur filters to avoid GPU frame drops
 */
export default function SectionBackdrop({ variant }: SectionBackdropProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const isInViewRef = useRef<boolean>(variant === 'hero');
  const hasInitialSeekRef = useRef<boolean>(false);
  const [shouldPreload, setShouldPreload] = useState(variant === 'hero');
  const config = backdropConfigs[variant];

  const attemptPlay = (vid: HTMLVideoElement) => {
    if (!isInViewRef.current) return;
    vid.muted = true;
    vid.defaultMuted = true;
    vid.playbackRate = config.playbackRate;
    if (vid.paused) {
      vid.play().catch(() => {
        // Ignore browser autoplay restrictions before user gesture
      });
    }
  };

  useEffect(() => {
    if (prefersReducedMotion) return;
    const container = containerRef.current;
    const vid = videoRef.current;
    if (!container || !vid) return;

    const preloadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldPreload(true);
          preloadObserver.disconnect();
        }
      },
      { rootMargin: '140px 0px' }
    );

    const playObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            isInViewRef.current = true;
            setShouldPreload(true);
            vid.muted = true;
            vid.defaultMuted = true;
            vid.playbackRate = config.playbackRate;
            if (vid.paused) {
              vid.play().catch(() => {
                // Ignore browser autoplay restrictions before user gesture
              });
            }
          } else {
            isInViewRef.current = false;
            vid.pause();
          }
        }
      },
      { threshold: 0.02, rootMargin: '0px' }
    );

    preloadObserver.observe(container);
    playObserver.observe(container);

    return () => {
      preloadObserver.disconnect();
      playObserver.disconnect();
    };
  }, [config.playbackRate, prefersReducedMotion]);

  if (prefersReducedMotion) {
    return (
      <div
        className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${config.accentPositionClass}`}
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Ambient Background Video Layer (no CSS blur filter for smooth 60fps Android 12 compositing) */}
      <video
        ref={videoRef}
        src={config.videoUrl}
        autoPlay={shouldPreload}
        muted
        loop
        playsInline
        disablePictureInPicture
        disableRemotePlayback
        preload={shouldPreload ? 'auto' : 'none'}
        onLoadedMetadata={() => {
          const vid = videoRef.current;
          if (!vid) return;
          if (!hasInitialSeekRef.current) {
            hasInitialSeekRef.current = true;
            const safeStart = Number.isFinite(vid.duration)
              ? Math.min(config.startTime, Math.max(0, vid.duration - 0.5))
              : config.startTime;
            vid.currentTime = safeStart;
          }
          attemptPlay(vid);
        }}
        onCanPlay={() => {
          const vid = videoRef.current;
          if (vid) attemptPlay(vid);
        }}
        className={`section-backdrop-video h-full w-full object-cover ${config.videoOpacityClass}`}
      />

      {/* Contrast Veil Ensuring Foreground Text Clarity */}
      <div className={`section-backdrop-scrim absolute inset-0 ${config.scrimClass}`} />

      {/* Static Ambient Studio Glow */}
      <div className={`absolute inset-0 ${config.accentPositionClass}`} />
    </div>
  );
}
