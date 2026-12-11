import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';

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
    videoOpacityClass: 'opacity-55',
    scrimClass:
      'bg-gradient-to-b from-[#070709]/72 via-[#070709]/48 to-[#070709]/82',
    accentPositionClass:
      'bg-[radial-gradient(circle_at_75%_25%,rgba(245,158,11,0.14),transparent_65%)]',
  },
  about: {
    videoUrl: '/assets/aistudio/Vibe_function_event__edit_fae1412b.mp4',
    startTime: 10,
    playbackRate: 0.85,
    videoOpacityClass: 'opacity-55',
    scrimClass:
      'bg-gradient-to-b from-[#070709]/75 via-[#070709]/52 to-[#070709]/82',
    accentPositionClass:
      'bg-[radial-gradient(circle_at_20%_35%,rgba(245,158,11,0.12),transparent_65%)]',
  },
  services: {
    videoUrl: '/assets/aistudio/Vibe_cutout_and_speed_ramp_51e3775c.mp4',
    startTime: 1,
    playbackRate: 0.9,
    videoOpacityClass: 'opacity-55',
    scrimClass:
      'bg-gradient-to-b from-[#0A0B0F]/75 via-[#0A0B0F]/54 to-[#0A0B0F]/82',
    accentPositionClass:
      'bg-[radial-gradient(circle_at_70%_20%,rgba(168,85,247,0.12),transparent_65%)]',
  },
  portfolio: {
    videoUrl: '/assets/aistudio/Intro_for_person_edit_8489f498.mp4',
    startTime: 6.5,
    playbackRate: 0.8,
    videoOpacityClass: 'opacity-55',
    scrimClass:
      'bg-gradient-to-b from-[#070709]/78 via-[#070709]/56 to-[#070709]/85',
    accentPositionClass:
      'bg-[radial-gradient(circle_at_35%_30%,rgba(168,85,247,0.13),transparent_68%)]',
  },
  'why-me': {
    videoUrl: '/assets/aistudio/Vibe_function_event__edit_fae1412b.mp4',
    startTime: 24,
    playbackRate: 0.85,
    videoOpacityClass: 'opacity-55',
    scrimClass:
      'bg-gradient-to-b from-[#0A0B0F]/78 via-[#0A0B0F]/56 to-[#0A0B0F]/85',
    accentPositionClass:
      'bg-[radial-gradient(circle_at_15%_50%,rgba(245,158,11,0.12),transparent_68%)]',
  },
  contact: {
    videoUrl: '/assets/aistudio/Vibe_cutout_and_speed_ramp_51e3775c.mp4',
    startTime: 11,
    playbackRate: 0.85,
    videoOpacityClass: 'opacity-55',
    scrimClass:
      'bg-gradient-to-b from-[#070709]/75 via-[#070709]/52 to-[#070709]/82',
    accentPositionClass:
      'bg-[radial-gradient(circle_at_80%_30%,rgba(245,158,11,0.13),transparent_68%)]',
  },
  reviews: {
    videoUrl: '/assets/aistudio/Intro_for_person_edit_8489f498.mp4',
    startTime: 2,
    playbackRate: 0.85,
    videoOpacityClass: 'opacity-55',
    scrimClass:
      'bg-gradient-to-b from-[#0A0B0F]/76 via-[#0A0B0F]/54 to-[#0A0B0F]/84',
    accentPositionClass:
      'bg-[radial-gradient(circle_at_25%_40%,rgba(168,85,247,0.13),transparent_68%)]',
  },
};

export default function SectionBackdrop({ variant }: SectionBackdropProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const config = backdropConfigs[variant];

  useEffect(() => {
    if (prefersReducedMotion) return;
    const container = containerRef.current;
    const vid = videoRef.current;
    if (!container || !vid) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            vid.playbackRate = config.playbackRate;
            vid.play().catch(() => {
              // Ignore browser autoplay restrictions if triggered before gesture
            });
          } else {
            vid.pause();
          }
        }
      },
      { rootMargin: '150px 0px' }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, [config.playbackRate, prefersReducedMotion]);

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Ambient Background Video Layer */}
      <video
        ref={videoRef}
        src={config.videoUrl}
        muted
        loop
        playsInline
        autoPlay
        preload="metadata"
        onLoadedMetadata={() => {
          const vid = videoRef.current;
          if (vid) {
            vid.currentTime = config.startTime;
            vid.playbackRate = config.playbackRate;
          }
        }}
        className={`h-full w-full scale-105 object-cover blur-[2px] ${config.videoOpacityClass}`}
      />

      {/* High-Contrast Dark Veil Ensuring Foreground Text Clarity */}
      <div className={`absolute inset-0 ${config.scrimClass}`} />

      {/* Subtle Ambient Studio Glow */}
      <motion.div
        animate={{ opacity: [0.6, 1, 0.6], scale: [0.98, 1.04, 0.98] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute inset-0 ${config.accentPositionClass}`}
      />
    </div>
  );
}
